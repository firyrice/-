from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    """Application settings"""

    # LLM API Configuration
    LLM_API_KEY: str
    LLM_BASE_URL: str = "http://llmapi.bilibili.co/v1"

    # Database Configuration
    DATABASE_URL: str = "sqlite+aiosqlite:///./chat.db"

    # File Upload Configuration
    UPLOAD_DIR: str = "./uploads"
    MAX_IMAGE_SIZE: int = 10485760  # 10MB
    MAX_VIDEO_SIZE: int = 104857600  # 100MB
    ALLOWED_IMAGE_TYPES: str = "image/jpeg,image/png,image/gif,image/webp"
    ALLOWED_VIDEO_TYPES: str = "video/mp4,video/mpeg,video/quicktime"

    # Available Models
    AVAILABLE_MODELS: List[str] = [
        "gemini-3.0-pro",
        "gemini-3.0-flash",
        "gemini-2.5-pro",
        "gemini-2.5-flash",
        "nano-banana"
    ]

    # Image Generation Models
    IMAGE_GENERATION_MODELS: List[str] = [
        "nano-banana"
    ]

    # CORS Configuration
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000"
    ]

    class Config:
        env_file = ".env"
        case_sensitive = True

    @property
    def allowed_image_types_list(self) -> List[str]:
        return self.ALLOWED_IMAGE_TYPES.split(",")

    @property
    def allowed_video_types_list(self) -> List[str]:
        return self.ALLOWED_VIDEO_TYPES.split(",")


settings = Settings()
