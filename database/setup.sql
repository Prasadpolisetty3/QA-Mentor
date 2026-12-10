/* Run once against master on DESKTOP-F57BNHL using an account allowed to create databases. */
IF DB_ID(N'QAMentorAI') IS NULL
BEGIN
    CREATE DATABASE [QAMentorAI];
END;
GO

/* Application tables are created by SQLAlchemy after the application connects.
   This script does not drop or modify any existing database. */
