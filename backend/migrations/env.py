from logging.config import fileConfig
from alembic import context
from sqlalchemy import create_engine, text
from sqlalchemy.pool import NullPool

from app.config import settings
from app.database import Base, database_url
from app import schema_models  # noqa: F401

config = context.config
if config.config_file_name:
    fileConfig(config.config_file_name)
settings.validate_database_target()
target_metadata = Base.metadata


def include_name(name, type_, parent_names):
    if type_ == "schema":
        return name == "qa"
    if type_ == "table":
        return parent_names.get("schema_name") == "qa" and name != "alembic_version"
    return True


def include_object(obj, name, type_, reflected, compare_to):
    return name != "alembic_version"


def run_migrations_offline():
    raise RuntimeError("Offline migrations are disabled; the live database target must be verified.")


def run_migrations_online():
    engine = create_engine(database_url(), poolclass=NullPool, future=True)
    with engine.connect() as connection:
        if connection.scalar(text("SELECT DB_NAME()")) != "QAMentorAI_QA":
            raise RuntimeError("Migration target rejected; expected QAMentorAI_QA.")
        connection.exec_driver_sql("EXECUTE AS USER = N'qa_migrator_principal'")
        if connection.scalar(text("SELECT USER_NAME()")) != "qa_migrator_principal":
            raise RuntimeError("Restricted migration principal impersonation failed.")
        if connection.scalar(text("SELECT DB_NAME()")) != "QAMentorAI_QA":
            raise RuntimeError("Migration target changed after impersonation.")
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            include_schemas=True,
            include_name=include_name,
            include_object=include_object,
            version_table="alembic_version",
            version_table_schema="qa",
            compare_type=True,
            compare_server_default=True,
            transaction_per_migration=True,
        )
        with context.begin_transaction():
            context.run_migrations()
    engine.dispose()


run_migrations_online()
