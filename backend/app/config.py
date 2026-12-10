from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_server: str = "lpc:DESKTOP-F57BNHL"
    database_name: str = "QAMentorAI_QA"
    database_driver: str = "ODBC Driver 18 for SQL Server"
    database_encrypt: bool = True
    database_trust_server_certificate: bool = True
    database_pool_size: int = 2
    database_max_overflow: int = 2
    frontend_origin: str = "http://localhost:5191"
    admin_origin: str = "http://localhost:5195"
    openrouter_api_key: str = ""
    openrouter_model: str = ""
    max_ai_requests_per_day: int = 30
    external_ai_enabled: bool = False
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    def validate_database_target(self):
        if self.database_name != "QAMentorAI_QA":
            raise RuntimeError("Database target rejected; only QAMentorAI_QA is allowed.")
        if self.database_server != "lpc:DESKTOP-F57BNHL":
            raise RuntimeError("Only the approved local Shared Memory SQL Server is allowed.")


settings = Settings()
settings.validate_database_target()
