from fastapi import APIRouter, HTTPException
import os
from app.models import HAProxyProps, UpdateProps, PortRequest
from app.config import HAPROXY_CONFIG_PATH, BACKUP_PATH
from app.utils.parser import parse_haproxy_config, check_port_duplicate, remove_port_from_cfg
from app.utils.metadata import set_port_metadata, delete_port_metadata, update_port_metadata
from app.utils.haproxy import reload_haproxy

router = APIRouter(prefix="", tags=["CRUD"])


@router.post("/add-rdp-config")
def add_rdp_config(props: HAProxyProps):
    """새 포트 설정 추가"""
    if check_port_duplicate(props.port):
        raise HTTPException(
            status_code=400,
            detail=f"포트 {props.port}은(는) 이미 사용 중입니다"
        )
    
    tcp_frontend_block = f"""
frontend {props.frontend_name}
    bind *:{props.port}
    default_backend {props.backend_name}
""".strip()
    
    tcp_backend_block = f"""
backend {props.backend_name}
    option tcpka
    balance leastconn
    server {props.server_name} {props.server_address}
""".strip()
    
    config_block = "\n\n".join([tcp_frontend_block, tcp_backend_block])

    try:
        with open(HAPROXY_CONFIG_PATH, "r", encoding="utf-8") as f:
            original_content = f.read()
        
        with open(BACKUP_PATH, "w", encoding="utf-8") as f:
            f.write(original_content)

        with open(HAPROXY_CONFIG_PATH, "a", encoding="utf-8") as f:
            f.write("\n\n" + config_block + "\n")

        # 메타데이터 저장
        set_port_metadata(
            port=props.port,
            server_id=props.server_id,
            server_ip=props.server_ip,
            server_port=props.server_port,
            note=props.note
        )

        if not reload_haproxy():
            with open(BACKUP_PATH, "r", encoding="utf-8") as f:
                backup_content = f.read()
            with open(HAPROXY_CONFIG_PATH, "w", encoding="utf-8") as f:
                f.write(backup_content)
            delete_port_metadata(props.port)
            raise HTTPException(status_code=500, detail="HAProxy reload 실패. 변경사항이 롤백되었습니다.")

        print(f"[LOCAL TEST] Added port {props.port}")
        
        return {
            "status": "success",
            "message": f"포트 {props.port} 추가 완료",
            "port": props.port
        }
    
    except Exception as e:
        if os.path.exists(BACKUP_PATH):
            with open(BACKUP_PATH, "r", encoding="utf-8") as f:
                backup_content = f.read()
            with open(HAPROXY_CONFIG_PATH, "w", encoding="utf-8") as f:
                f.write(backup_content)
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")


@router.put("/update-rdp-config")
def update_rdp_config(props: UpdateProps):
    """포트 설정 업데이트"""
    configs = parse_haproxy_config()
    old_config = None
    
    for config in configs:
        if config["port"] == props.old_port:
            old_config = config
            break
    
    if not old_config:
        raise HTTPException(
            status_code=404,
            detail=f"포트 {props.old_port}을(를) 찾을 수 없습니다"
        )
    
    if props.new_port and props.new_port != props.old_port:
        if check_port_duplicate(props.new_port):
            raise HTTPException(
                status_code=400,
                detail=f"포트 {props.new_port}은(는) 이미 사용 중입니다"
            )
    
    try:
        remove_port_from_cfg(props.old_port)
        
        new_port = props.new_port if props.new_port else props.old_port
        new_server_name = props.server_name if props.server_name else old_config["server_name"]
        new_server_address = props.server_address if props.server_address else old_config["server_address"]
        
        tcp_frontend_block = f"""
frontend {old_config["frontend_name"]}
    bind *:{new_port}
    default_backend {old_config["backend_name"]}
""".strip()
        
        tcp_backend_block = f"""
backend {old_config["backend_name"]}
    option tcpka
    balance leastconn
    server {new_server_name} {new_server_address}
""".strip()
        
        config_block = "\n\n".join([tcp_frontend_block, tcp_backend_block])
        
        with open(HAPROXY_CONFIG_PATH, "a", encoding="utf-8") as f:
            f.write("\n\n" + config_block + "\n")
        
        # 메타데이터 업데이트
        if props.new_port and props.new_port != props.old_port:
            # 포트가 바뀌면 메타데이터 이동
            delete_port_metadata(props.old_port)
            set_port_metadata(
                port=new_port,
                server_id=props.server_id if props.server_id else old_config.get("server_id", ""),
                server_ip=props.server_ip if props.server_ip else old_config.get("server_ip", ""),
                server_port=props.server_port if props.server_port else old_config.get("server_port", ""),
                note=props.note if props.note is not None else old_config.get("note", "")
            )
        else:
            # 포트가 안 바뀌면 메타데이터만 업데이트
            update_port_metadata(
                port=new_port,
                server_id=props.server_id,
                server_ip=props.server_ip,
                server_port=props.server_port,
                note=props.note
            )

        if not reload_haproxy():
            raise HTTPException(status_code=500, detail="HAProxy reload 실패")
        
        print(f"[LOCAL TEST] Updated port {props.old_port} → {new_port}")
        
        return {
            "status": "success",
            "message": f"포트 {props.old_port} → {new_port} 업데이트 완료"
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Update failed: {str(e)}")


@router.delete("/remove-rdp-config")
def remove_by_port(req: PortRequest):
    """포트 설정 삭제"""
    try:
        with open(HAPROXY_CONFIG_PATH, "r", encoding="utf-8") as f:
            lines = f.readlines()
        
        with open(BACKUP_PATH, "w", encoding="utf-8") as f:
            f.writelines(lines)

        new_lines = []
        i = 0

        frontends_to_remove = set()
        backends_to_remove = set()

        while i < len(lines):
            line = lines[i]
            stripped = line.strip()

            if stripped.startswith("frontend"):
                frontend_name = stripped.split()[1]
                bind_port = None
                backend_name = None
                j = i + 1
                while j < len(lines):
                    inner_line = lines[j].strip()
                    if inner_line == "" or inner_line.startswith("frontend") or inner_line.startswith("backend"):
                        break
                    if inner_line.startswith("bind"):
                        parts = inner_line.split()
                        if len(parts) >= 2:
                            bind_addr = parts[1]
                            if ":" in bind_addr:
                                port_part = bind_addr.split(":")[1]
                                port_str = port_part.replace("udp", "").strip()
                                try:
                                    bind_port = int(port_str)
                                except ValueError:
                                    pass
                    if inner_line.startswith("default_backend"):
                        backend_name = inner_line.split()[1]
                    j += 1

                if bind_port == req.port:
                    frontends_to_remove.add(frontend_name)
                    if backend_name:
                        backends_to_remove.add(backend_name)
            i += 1

        if not frontends_to_remove:
            raise HTTPException(status_code=404, detail=f"Port {req.port} not found")

        i = 0
        while i < len(lines):
            line = lines[i]
            stripped = line.strip()

            if stripped.startswith("frontend") and stripped.split()[1] in frontends_to_remove:
                i += 1
                while i < len(lines):
                    if lines[i].strip() == "" or lines[i].strip().startswith(("frontend", "backend")):
                        break
                    i += 1
                continue

            if stripped.startswith("backend") and stripped.split()[1] in backends_to_remove:
                i += 1
                while i < len(lines):
                    if lines[i].strip() == "" or lines[i].strip().startswith(("frontend", "backend")):
                        break
                    i += 1
                continue

            new_lines.append(line)
            i += 1

        with open(HAPROXY_CONFIG_PATH, "w", encoding="utf-8") as f:
            f.writelines(new_lines)

        delete_port_metadata(req.port)

        if not reload_haproxy():
            with open(BACKUP_PATH, "r", encoding="utf-8") as f:
                backup_content = f.read()
            with open(HAPROXY_CONFIG_PATH, "w", encoding="utf-8") as f:
                f.write(backup_content)
            raise HTTPException(status_code=500, detail="HAProxy reload 실패. 변경사항이 롤백되었습니다.")

        print(f"[LOCAL TEST] Removed port {req.port}")

        return {
            "status": "success",
            "message": f"포트 {req.port} 삭제 완료"
        }

    except Exception as e:
        if os.path.exists(BACKUP_PATH):
            with open(BACKUP_PATH, "r", encoding="utf-8") as f:
                backup_content = f.read()
            with open(HAPROXY_CONFIG_PATH, "w", encoding="utf-8") as f:
                f.write(backup_content)
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")


@router.post("/reload-self")
def reload_self():
    """서버 재시작 시뮬레이션"""
    print("[LOCAL TEST] Would restart FastAPI service (simulated)")
    return {"status": "success", "message": "Restart simulated (LOCAL TEST)"}