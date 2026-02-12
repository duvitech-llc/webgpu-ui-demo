from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.responses import HTMLResponse
import os

app = FastAPI(title="Cyberpunk Demo UI Backend", version="1.0")

# Create directories
os.makedirs("static", exist_ok=True)
os.makedirs("static/js", exist_ok=True)
os.makedirs("static/css", exist_ok=True)

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

# Templates
templates = Jinja2Templates(directory="templates")

@app.get("/", response_class=HTMLResponse)
async def read_root(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "message": "Cyberpunk API is running"}

@app.get("/api/data")
async def get_data():
    return {
        "title": "Cyberpunk Dashboard",
        "subtitle": "WebGL Enabled Frontend",
        "features": ["Real-time tracking", "Neon animations", "Three.js integration"],
        "stats": {
            "projects": 12,
            "tasks": 45,
            "velocity": 87
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)