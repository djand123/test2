from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.utils.servers import (
    get_all_servers, 
    add_server, 
    delete_server, 
    get_server,
    update_server
)
import uuid

router = APIRouter(prefix="", tags=["Server Management"])


class ServerProps(BaseModel):
    name: str
    ip_prefix: str  # "10.1.1"
    ip_start: int   # 0
    ip_end: int     # 200


class ServerIdRequest(BaseModel):
    server_id: str

# ✅ 수정 요청용 모델 (server_id 포함)
class ServerUpdateRequest(ServerProps):
    server_id: str
    

@router.get("/list-servers")
def list_servers():
    """등록된 서버 목록"""
    return get_all_servers()


@router.post("/add-server")
def add_new_server(props: ServerProps):
    """서버 등록"""
    try:
        # 유효성 검사
        if not props.name.strip():
            raise HTTPException(status_code=400, detail="서버 이름을 입력해주세요")
        
        if props.ip_start < 0 or props.ip_end > 255:
            raise HTTPException(status_code=400, detail="IP 범위는 0~255 사이여야 합니다")
        
        if props.ip_start > props.ip_end:
            raise HTTPException(status_code=400, detail="시작 IP가 종료 IP보다 클 수 없습니다")
        
        # UUID로 서버 ID 생성
        server_id = str(uuid.uuid4())
        
        add_server(
            server_id=server_id,
            name=props.name,
            ip_prefix=props.ip_prefix,
            ip_start=props.ip_start,
            ip_end=props.ip_end
        )
        
        return {
            "status": "success",
            "message": f"서버 '{props.name}' 등록 완료",
            "server_id": server_id
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"서버 등록 실패: {str(e)}")




# ========================================
# 서버 수정
# ========================================
@router.put("/update-server")
def update_server_info(props: ServerUpdateRequest):
    """서버 정보 수정"""
    try:
        server = get_server(props.server_id)
        if not server:
            raise HTTPException(status_code=404, detail="해당 서버를 찾을 수 없습니다")

        if not props.name.strip():
            raise HTTPException(status_code=400, detail="서버 이름을 입력해주세요")

        if props.ip_start < 0 or props.ip_end > 255:
            raise HTTPException(status_code=400, detail="IP 범위는 0~255 사이여야 합니다")
        if props.ip_start > props.ip_end:
            raise HTTPException(status_code=400, detail="시작 IP가 종료 IP보다 클 수 없습니다")

        update_server(
            server_id=props.server_id,
            name=props.name,
            ip_prefix=props.ip_prefix,
            ip_start=props.ip_start,
            ip_end=props.ip_end
        )

        return {
            "status": "success",
            "message": f"서버 '{props.name}' 수정 완료"
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"서버 수정 실패: {str(e)}")


# ========================================
# 서버 삭제
# ========================================
@router.delete("/remove-server")
def remove_server(req: ServerIdRequest):
    """서버 삭제"""
    try:
        server = get_server(req.server_id)
        if not server:
            raise HTTPException(status_code=404, detail="해당 서버를 찾을 수 없습니다")

        delete_server(req.server_id)

        return {
            "status": "success",
            "message": f"서버 '{server['name']}' 삭제 완료"
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"서버 삭제 실패: {str(e)}")