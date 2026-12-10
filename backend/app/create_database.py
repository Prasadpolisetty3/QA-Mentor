import pyodbc

from .config import settings
from .database import connection_string

TARGET = "QAMentorAI_QA"
COLLATION = "SQL_Latin1_General_CP1_CI_AS"


def connect(database):
    value = connection_string().replace(f"DATABASE={settings.database_name};", f"DATABASE={database};")
    return pyodbc.connect(value, autocommit=True)


def checked_execute(cursor, sql):
    cursor.execute("SELECT DB_NAME()")
    active = cursor.fetchone()[0]
    if active != TARGET:
        raise RuntimeError(f"DDL target rejected; active database is {active!r}.")
    cursor.execute(sql)


def main():
    settings.validate_database_target()
    master = connect("master")
    cur = master.cursor()
    if cur.execute("SELECT DB_NAME()").fetchone()[0] != "master":
        raise RuntimeError("Database creation must run from master.")
    server, target_id, data_path, log_path, model_level = cur.execute(
        "SELECT @@SERVERNAME, DB_ID(?), SERVERPROPERTY('InstanceDefaultDataPath'), "
        "SERVERPROPERTY('InstanceDefaultLogPath'), (SELECT compatibility_level FROM sys.databases WHERE name=N'model')",
        TARGET,
    ).fetchone()
    if target_id is not None:
        raise RuntimeError("QAMentorAI_QA already exists; refusing to overwrite or reset it.")
    if not data_path or not str(data_path).upper().startswith("D:\\"):
        raise RuntimeError("SQL Server default data path is not on D:; database creation stopped.")
    if log_path and not str(log_path).upper().startswith("D:\\"):
        raise RuntimeError("SQL Server default log path is not on D:; database creation stopped.")
    print(f"Server={server}; target={TARGET}; data path verified on D:; model compatibility={model_level}")
    cur.execute(f"CREATE DATABASE [{TARGET}] COLLATE {COLLATION}")
    master.close()

    db = connect(TARGET)
    cur = db.cursor()
    if cur.execute("SELECT DB_NAME()").fetchone()[0] != TARGET:
        raise RuntimeError("New database connection did not resolve to QAMentorAI_QA.")
    statements = [
        "CREATE USER [qa_migrator_principal] WITHOUT LOGIN",
        "CREATE ROLE [qa_migrator_role]",
        "ALTER ROLE [qa_migrator_role] ADD MEMBER [qa_migrator_principal]",
        "GRANT CREATE SCHEMA, CREATE TABLE, CREATE VIEW, CREATE PROCEDURE, CREATE FUNCTION, CREATE TYPE TO [qa_migrator_role]",
        "CREATE SCHEMA [qa] AUTHORIZATION [qa_migrator_principal]", "GRANT ALTER ON SCHEMA::[qa] TO [qa_migrator_role]",
        "CREATE USER [qa_runtime_principal] WITHOUT LOGIN",
        "CREATE ROLE [qa_runtime_role]",
        "ALTER ROLE [qa_runtime_role] ADD MEMBER [qa_runtime_principal]",
    ]
    for statement in statements:
        checked_execute(cur, statement)
    info = cur.execute(
        "SELECT name,state_desc,compatibility_level,collation_name,recovery_model_desc "
        "FROM sys.databases WHERE name=?",
        TARGET,
    ).fetchone()
    if info is None or info[0] != TARGET or info[1] != "ONLINE":
        raise RuntimeError("QAMentorAI_QA was created but did not pass the online-state check.")
    print(f"Created {info[0]}; state={info[1]}; compatibility={info[2]}; collation={info[3]}; recovery={info[4]}")
    db.close()


if __name__ == "__main__":
    main()

