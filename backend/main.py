import uvicorn
from dotenv import load_dotenv
from chat_api import ChatAPI

# Load environment variables
load_dotenv()

# Create API instance
api = ChatAPI()
app = api.app

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)