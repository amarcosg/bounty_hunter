from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # Database
    database_url: str = "postgresql://postgres:postgres@localhost:5432/bugbounty"

    # Security
    secret_key: str = "your-secret-key-here-change-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30

    # File Storage
    upload_dir: str = "./uploads"
    max_file_size: int = 10485760  # 10MB

    # GitLab
    gitlab_api_url: str = "https://gitlab.com/api/v4"

    # CORS
    cors_origins: List[str] = [
        "http://localhost:5173",
        "chrome-extension://*"
    ]

    class Config:
        env_file = ".env"


settings = Settings()
