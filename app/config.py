import os
from pathlib import Path
from dotenv import load_dotenv, set_key

ENV_PATH = Path(__file__).parent.parent / ".env"

load_dotenv(ENV_PATH)


class Settings:
    AWS_REGION: str = os.getenv("AWS_REGION", "us-east-1")
    AWS_PROFILE: str | None = os.getenv("AWS_PROFILE")
    CONNECT_INSTANCE_ID: str = os.getenv("CONNECT_INSTANCE_ID", "")

    def save(self):
        ENV_PATH.touch(exist_ok=True)
        set_key(str(ENV_PATH), "CONNECT_INSTANCE_ID", self.CONNECT_INSTANCE_ID)
        set_key(str(ENV_PATH), "AWS_REGION", self.AWS_REGION)
        if self.AWS_PROFILE:
            set_key(str(ENV_PATH), "AWS_PROFILE", self.AWS_PROFILE)


settings = Settings()
