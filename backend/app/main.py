from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from api.v1.categories import router as categories_router
from api.v1.products import router as products_router

app = FastAPI(
    title="ComputerShop API",
    description="REST API для интернет-магазина компьютерной техники",
    version="1.0.0",
)

# ─── CORS ────────────────────────────────────────────────────────────────────
# Разрешаем запросы с фронтенда. В продакшене замени * на конкретный домен.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",   # Vite dev server
        "http://localhost:5174",   # Vite (запасной порт)
        "http://localhost:3000",   # (на будущее)
    ],
    allow_credentials=True,
    allow_methods=["*"],           # GET, POST, PATCH, DELETE, OPTIONS
    allow_headers=["*"],           # Content-Type, Authorization, ...
)

app.include_router(categories_router, prefix="/api/v1")
app.include_router(products_router, prefix="/api/v1")


@app.get("/", tags=["Health"])
async def root():
    """Проверка работоспособности сервера"""
    return {"status": "ok", "message": "ComputerShop API is running"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
