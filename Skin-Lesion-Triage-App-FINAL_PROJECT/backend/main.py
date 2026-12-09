import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles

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

frontend_origins = [
    "http://127.0.0.1:5501",
    "http://localhost:5501",
    "http://127.0.0.1:5500",
    "http://localhost:5500",
]
frontend_origins.extend(
    origin.strip()
    for origin in os.getenv("FRONTEND_ORIGINS", "").split(",")
    if origin.strip()
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=frontend_origins,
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
PUBLIC_DIR = PROJECT_DIR / "public"
app.mount("/", StaticFiles(directory=PUBLIC_DIR, html=True), name="frontend")