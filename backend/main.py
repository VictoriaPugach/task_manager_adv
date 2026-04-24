from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from db import wait_for_db
from routes.tasks import router as tasks_router

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_methods=["*"], 
    allow_headers=["*"], 
)

app.include_router(tasks_router)


@app.on_event("startup")
def _startup_wait_for_db():
    wait_for_db()