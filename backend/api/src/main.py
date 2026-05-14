from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from src.core.config import settings
from src.core.database import init_db, close_db
from src.core.dependencies import init_redis, close_redis, init_elastic, close_elastic

from src.routers import (
    health,
    auth,
    products,
    cart,
    search,
    recommendations,
    chat,
    budget,
    location,
    receipts,
    wallet,
    users,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    try:
        await init_redis()
    except Exception:
        pass
    try:
        await init_elastic()
    except Exception:
        pass
    yield
    await close_db()
    await close_redis()
    await close_elastic()


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(health.router)
    app.include_router(auth.router)
    app.include_router(products.router)
    app.include_router(cart.router)
    app.include_router(search.router)
    app.include_router(recommendations.router)
    app.include_router(chat.router)
    app.include_router(budget.router)
    app.include_router(location.router)
    app.include_router(receipts.router)
    app.include_router(wallet.router)
    app.include_router(users.router)

    @app.get("/")
    async def root():
        return {
            "service": settings.app_name,
            "version": settings.app_version,
            "status": "ok",
        }

    return app


app = create_app()
