import os

import uvicorn
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.api.admin import router as admin_router
from src.api.auth import router as auth_router
from src.api.chat import router as chat_router

load_dotenv()


class API:
    def __init__(self):
        self.app = FastAPI(title="Simple Chat API")
        self._setup_routes()

    def _setup_routes(self):
        # Include routers
        self.app.include_router(auth_router)
        self.app.include_router(chat_router)
        self.app.include_router(admin_router)

        @self.app.get("/")
        async def root():
            return {"message": "Simple Chat API with LLM + Vector Search"}


if __name__ == "__main__":
    os.makedirs("./data", exist_ok=True)

    # Create API instance
    api = API()
    app = api.app

    # Add CORS middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],  # Allow all origins
        allow_credentials=True,
        allow_methods=["*"],  # Allow all methods
        allow_headers=["*"],  # Allow all headers
    )

    uvicorn.run(app, host="0.0.0.0", port=8000)
