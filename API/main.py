from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.config import settings

app = FastAPI(
    title="Context-Lens API",
    description="Knowledge-Augmented Prompt System Backend",
    version="0.1.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOW_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from core.database import engine, Base
from features.projects.router import router as project_router
from features.documents.router import router as document_router
from features.orchestration.router import router as enhance_router

# Initialize database tables
Base.metadata.create_all(bind=engine)

app.include_router(project_router, prefix=settings.API_V1_STR)
app.include_router(document_router, prefix=settings.API_V1_STR)
app.include_router(enhance_router, prefix=settings.API_V1_STR)

@app.get("/")
async def root():
    return {"message": "Context-Lens API is running", "status": "healthy"}

@app.get("/health")
async def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=settings.HOST, port=settings.PORT, reload=True)
