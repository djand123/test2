from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from app.routers import query, crud, export, servers

app = FastAPI(
    title="HAProxy Management API",
    description="HAProxy 설정 관리를 위한 API",
    version="1.0.0"
)

# 정적 파일 & 템플릿 설정
app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

# 라우터 등록
app.include_router(query.router)
app.include_router(crud.router)
app.include_router(export.router)
app.include_router(servers.router)


@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    """메인 웹 페이지"""
    return templates.TemplateResponse("index.html", {"request": request})