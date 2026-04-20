from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Dict
import openai

openai.api_key = "YOUR_OPENAI_API_KEY"  # Replace with your key

app = FastAPI(title="BrainMesh.ai Backend")

users: Dict[str, Dict] = {}

class UserProfile(BaseModel):
    username: str
    preferred_model: str = "gpt-4"
    history: list = []

@app.post("/create_user")
async def create_user(profile: UserProfile):
    if profile.username in users:
        return {"message": "User already exists."}
    users[profile.username] = profile.dict()
    return {"message": "User created."}

class AIRequest(BaseModel):
    username: str
    prompt: str
    task_type: str

def select_model(task_type: str, preferred_model: str = "gpt-4"):
    if task_type == "answer":
        return preferred_model
    elif task_type == "summarize":
        return "gpt-3.5-turbo"
    elif task_type == "image":
        return "dall-e"
    else:
        return preferred_model

@app.post("/brainmesh")
async def brainmesh(request: AIRequest):
    if request.username not in users:
        raise HTTPException(status_code=400, detail="User does not exist")

    model = select_model(request.task_type, users[request.username]["preferred_model"])

    if request.task_type in ["answer", "summarize"]:
        try:
            response = openai.ChatCompletion.create(
                model=model,
                messages=[{"role": "user", "content": request.prompt}]
            )
            output = response['choices'][0]['message']['content']
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    users[request.username]["history"].append({"prompt": request.prompt, "output": output})

    return {"output": output, "history": users[request.username]["history"]}
