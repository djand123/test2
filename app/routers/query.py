# 조회 API
from fastapi import APIRouter, HTTPException
from app.utils.parser import parse_haproxy_config
from app.config import DEFAULT_PORT_START, DEFAULT_PORT_END

router = APIRouter(prefix="", tags=["Query"])


@router.get("/list-configs")
def list_configs():
    """haproxy.cfg 파일을 읽어서 파싱 + 비고 합치기"""
    return parse_haproxy_config()


@router.get("/lookup-by-port/{port}")
def lookup_by_port(port: int):
    """포트 번호로 서버 주소 조회"""
    configs = parse_haproxy_config()
    
    for config in configs:
        if config["port"] == port:
            return {
                "port": port,
                "server_name": config["server_name"],
                "server_address": config["server_address"],
                "frontend_name": config["frontend_name"],
                "backend_name": config["backend_name"],
                "note": config.get("note", "")
            }
    
    raise HTTPException(
        status_code=404,
        detail=f"포트 {port}을(를) 찾을 수 없습니다"
    )


@router.get("/lookup-by-server")
def lookup_by_server(server_address: str = None, server_ip: str = None):
    """서버 주소로 포트 조회"""
    configs = parse_haproxy_config()
    results = []
    
    for config in configs:
        if server_address and config["server_address"] == server_address:
            results.append({
                "port": config["port"],
                "server_name": config["server_name"],
                "server_address": config["server_address"],
                "note": config.get("note", "")
            })
        elif server_ip and server_ip in config["server_address"]:
            results.append({
                "port": config["port"],
                "server_name": config["server_name"],
                "server_address": config["server_address"],
                "note": config.get("note", "")
            })
    
    if not results:
        raise HTTPException(
            status_code=404,
            detail=f"서버를 찾을 수 없습니다"
        )
    
    return {
        "count": len(results),
        "results": results
    }


@router.get("/available-ports")
def get_available_ports(start: int = DEFAULT_PORT_START, end: int = DEFAULT_PORT_END):
    """사용 가능한 포트 목록 반환"""
    try:
        configs = parse_haproxy_config()
        used_ports = set(c["port"] for c in configs if c["port"] is not None)
        
        available_ports = [
            port for port in range(start, end + 1) 
            if port not in used_ports
        ]
        
        return {
            "range": f"{start}-{end}",
            "total_ports": end - start + 1,
            "used_count": len(used_ports),
            "available_count": len(available_ports),
            "available_ports": available_ports,
            "first_available": available_ports[0] if available_ports else None
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/next-available-port")
def get_next_available_port(start: int = DEFAULT_PORT_START, end: int = DEFAULT_PORT_END):
    """다음 사용 가능한 포트 1개 반환"""
    try:
        configs = parse_haproxy_config()
        used_ports = set(c["port"] for c in configs if c["port"] is not None)
        
        for port in range(start, end + 1):
            if port not in used_ports:
                return {
                    "next_available_port": port,
                    "message": "Available"
                }
        
        raise HTTPException(
            status_code=404, 
            detail=f"No available ports in range {start}-{end}"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))