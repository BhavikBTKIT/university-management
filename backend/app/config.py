from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    SECRET_KEY: str = "change-me-super-secret"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    SQLITE_URL: str = "sqlite:///./app.db"

    class Config:
        env_file = ".env"

settings = Settings()
