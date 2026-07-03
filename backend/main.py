from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import ideas, chat

app = FastAPI(title="IdeaBox API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ideas.router)
app.include_router(chat.router)

@app.get("/")
def root():
    return {"message": "IdeaBox API is running"}
