from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager

from app.config import settings
from app.database import engine, Base
from app.routes import (
    auth_routes, agency_routes, client_routes, project_routes,
    file_routes, chat_routes, invoice_routes, notification_routes,
    analytics_routes, webhook_routes
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title=settings.APP_NAME,
    description="White-Label Client Portal Builder SaaS API",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

PREFIX = settings.API_V1_STR

app.include_router(auth_routes.router, prefix=PREFIX)
app.include_router(agency_routes.router, prefix=PREFIX)
app.include_router(client_routes.router, prefix=PREFIX)
app.include_router(project_routes.router, prefix=PREFIX)
app.include_router(file_routes.router, prefix=PREFIX)
app.include_router(chat_routes.router, prefix=PREFIX)
app.include_router(invoice_routes.router, prefix=PREFIX)
app.include_router(notification_routes.router, prefix=PREFIX)
app.include_router(analytics_routes.router, prefix=PREFIX)
app.include_router(webhook_routes.router, prefix=PREFIX)


@app.get("/health")
async def health_check():
    return {"status": "healthy", "app": settings.APP_NAME}
