from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db
from app.api.routes import router

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield

app = FastAPI(
    title="CLAUSEX AI Backend",
    description="Multi-agent freelance contract and scope auditor API.",
    version="1.0.0",
    lifespan=lifespan
)

# Development default. Restrict allow_origins to the deployed frontend URL before production.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health", tags=["System"])
def health():
    return {"status": "ok", "service": "CLAUSEX AI Backend", "version": "1.0.0"}

app.include_router(router)
