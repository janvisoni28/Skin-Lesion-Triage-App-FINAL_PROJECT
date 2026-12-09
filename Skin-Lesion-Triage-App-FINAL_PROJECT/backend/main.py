from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles
from pathlib import Path

try:
    from .routes.auth import router as auth_router
    from .routes.prediction import router as prediction_router
    from .database.database import Base, engine
    from .database import models
except ImportError:
    from routes.auth import router as auth_router
    from routes.prediction import router as prediction_router
    from database.database import Base, engine
    from database import models


app = FastAPI()

Base.metadata.create_all(bind=engine)


# ================================
# CORS
# ================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5501",
        "http://localhost:5501",
        "http://127.0.0.1:5500",
        "http://localhost:5500",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ================================
# AUTHENTICATION ROUTES
# ================================

app.include_router(auth_router)


# ================================
# PREDICTION ROUTES
# ================================

app.include_router(prediction_router)


# ================================
# HOME ROUTE
# ================================

@app.get("/")
def home():
    return RedirectResponse(url="/LandingPage/index.html")


PROJECT_DIR = Path(__file__).resolve().parent.parent

for folder_name in ("LandingPage", "Authentication", "Dashboard"):
    folder = PROJECT_DIR / folder_name
    if folder.exists():
        app.mount(f"/{folder_name}", StaticFiles(directory=folder, html=True), name=folder_name)