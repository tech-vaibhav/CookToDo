import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routes.planner import router as planner_router

# Create database tables if they do not exist (useful for auto-migrations / SQLite fallback)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CookToDo API", 
    description="AI Cooking To-Do and Meal Planner API",
    version="1.0.0"
)

# Setup CORS middleware for frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register endpoints router
app.include_router(planner_router)

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "CookToDo Backend"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
