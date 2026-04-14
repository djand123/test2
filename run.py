# ~/haproxy-api/run.py
import uvicorn
from app.config import HAPROXY_CONFIG_PATH, NOTES_PATH

if __name__ == "__main__":
    print("=" * 60)
    print("🚀 HAProxy API - Production Server")
    print(f"📁 Config file: {HAPROXY_CONFIG_PATH}")
    print(f"📝 Notes file: {NOTES_PATH}")
    print("📍 Swagger UI: http://0.0.0.0:8000/docs")
    print("=" * 60)
    
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",      # 외부 접속 허용
        port=8000,
        reload=False         # 프로덕션에서는 False
    )