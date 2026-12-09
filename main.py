import sys
from pathlib import Path


APP_DIR = Path(__file__).resolve().parent / "Skin-Lesion-Triage-App-FINAL_PROJECT"
sys.path.insert(0, str(APP_DIR))

from backend.main import app

__all__ = ["app"]
