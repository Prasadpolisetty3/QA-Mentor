from sqlalchemy import MetaData, create_engine, text
from sqlalchemy.engine import URL
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from .config import settings

NAMING = {
    "ix": "ix_%(table_name)s_%(column_0_N_name)s",
    "uq": "uq_%(table_name)s_%(column_0_N_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_N_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}


class Base(DeclarativeBase):
    metadata = MetaData(schema="qa", naming_convention=NAMING)


def connection_string():
    encrypt = "yes" if settings.database_encrypt else "no"
    trust = "yes" if settings.database_trust_server_certificate else "no"
    return (
        f"DRIVER={{{settings.database_driver}}};SERVER={settings.database_server};"
        f"DATABASE={settings.database_name};Trusted_Connection=yes;"
        f"Encrypt={encrypt};TrustServerCertificate={trust};Connection Timeout=5;"
    )


def database_url():
    return URL.create("mssql+pyodbc", query={"odbc_connect": connection_string()})


engine = create_engine(database_url(), pool_pre_ping=True,
                       pool_size=settings.database_pool_size,
                       max_overflow=settings.database_max_overflow,
                       pool_timeout=10, pool_recycle=1800, future=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session


def get_db():
    """Yield one request-scoped session, roll back failures, and always close."""
    db: Session = SessionLocal()
    try:
        yield db
    except BaseException:
        try:
            db.rollback()
        except SQLAlchemyError:
            pass
        raise
    finally:
        try:
            if db.in_transaction():
                db.rollback()
        except SQLAlchemyError:
            pass
        finally:
            db.close()

def assert_target(conn):
    if conn.scalar(text("SELECT DB_NAME()")) != "QAMentorAI_QA":
        raise RuntimeError("Active database target rejected; expected QAMentorAI_QA.")


def validate_schema(conn):
    assert_target(conn)
    if conn.scalar(text("SELECT SCHEMA_ID(N'qa')")) is None:
        raise RuntimeError("Required 'qa' schema is missing; run reviewed migrations.")
    names=("users","courses","lesson_versions","exercise_versions","assessment_versions")
    if any(conn.scalar(text("SELECT OBJECT_ID(:n,N'U')"), {"n":"qa."+n}) is None for n in names):
        raise RuntimeError("Required tables are missing; run reviewed migrations.")
    if conn.scalar(text("SELECT TOP (1) version_num FROM qa.alembic_version")) is None:
        raise RuntimeError("Alembic revision is missing; run reviewed migrations.")
