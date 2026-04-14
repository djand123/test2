from fastapi import HTTPException
from app.config import HAPROXY_CONFIG_PATH
from app.utils.metadata import load_port_metadata
from app.utils.servers import get_server


def parse_haproxy_config():
    """haproxy.cfg 파일을 읽어서 파싱"""
    try:
        with open(HAPROXY_CONFIG_PATH, "r", encoding="utf-8") as f:
            lines = f.readlines()

        configs = []
        i = 0

        while i < len(lines):
            line = lines[i].strip()

            if line.startswith("frontend"):
                frontend_name = line.split()[1]
                port = None
                protocol = "tcp"
                backend_name = None
                i += 1

                while i < len(lines):
                    current_line = lines[i].strip()
                    if current_line == "" or not lines[i].startswith(" "):
                        break

                    if current_line.startswith("bind"):
                        parts = current_line.split()
                        if len(parts) >= 2:
                            bind_part = parts[1]
                            if ":" in bind_part:
                                port_str = bind_part.split(":")[1]
                                port_str = port_str.replace("udp", "").strip()
                                try:
                                    port = int(port_str)
                                except ValueError:
                                    pass
                        if "udp" in current_line:
                            protocol = "udp"

                    if current_line.startswith("default_backend"):
                        backend_name = current_line.split()[1]

                    i += 1

                if backend_name:
                    j = 0
                    while j < len(lines):
                        backend_line = lines[j].strip()
                        if backend_line == f"backend {backend_name}":
                            j += 1
                            while j < len(lines):
                                server_line = lines[j].strip()
                                if server_line.startswith("server"):
                                    parts = server_line.split()
                                    if len(parts) >= 3:
                                        server_name = parts[1]
                                        server_address = parts[2]

                                        configs.append({
                                            "frontend_name": frontend_name,
                                            "port": port,
                                            "protocol": protocol,
                                            "backend_name": backend_name,
                                            "server_name": server_name,
                                            "server_address": server_address
                                        })
                                    break
                                elif server_line == "" or not lines[j].startswith(" "):
                                    break
                                j += 1
                            break
                        j += 1
            else:
                i += 1

        configs.sort(key=lambda x: x["port"] if x["port"] is not None else 0)
        
        # 메타데이터 병합
        metadata = load_port_metadata()
        for config in configs:
            port_meta = metadata.get(str(config["port"]), {})
            config["server_id"] = port_meta.get("server_id", "")
            
            # server_address에서 IP와 Port 분리
            if config.get("server_address"):
                server_addr = config["server_address"]
                if ":" in server_addr:
                    # IP:Port 형식
                    ip_port = server_addr.split(":")
                    config["server_ip"] = port_meta.get("server_ip", ip_port[0])
                    config["server_port"] = port_meta.get("server_port", ip_port[1] if len(ip_port) > 1 else "")
                else:
                    # IP만 있는 경우 (포트 없음)
                    config["server_ip"] = port_meta.get("server_ip", server_addr)
                    config["server_port"] = port_meta.get("server_port", "")
            else:
                config["server_ip"] = port_meta.get("server_ip", "")
                config["server_port"] = port_meta.get("server_port", "")
            
            config["created_at"] = port_meta.get("created_at", "")
            config["note"] = port_meta.get("note", "")
            
            # 서버 이름 추가
            server_id = config.get("server_id")
            if server_id:
                server = get_server(server_id)
                config["server_name_display"] = server["name"] if server else "Unknown"
            else:
                # 메타데이터가 없는 경우 기존 server_name 사용
                config["server_name_display"] = config.get("server_name", "Unknown")
        
        return configs

    except FileNotFoundError:
        raise HTTPException(
            status_code=500, 
            detail=f"Config file not found: {HAPROXY_CONFIG_PATH}"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(e)}")


def check_port_duplicate(port: int, exclude_port: int = None) -> bool:
    """포트 중복 확인"""
    configs = parse_haproxy_config()
    
    for config in configs:
        if config["port"] == port:
            if exclude_port and config["port"] == exclude_port:
                continue
            return True
    
    return False


def remove_port_from_cfg(port: int):
    """cfg 파일에서만 포트 삭제"""
    with open(HAPROXY_CONFIG_PATH, "r", encoding="utf-8") as f:
        lines = f.readlines()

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

            if bind_port == port:
                frontends_to_remove.add(frontend_name)
                if backend_name:
                    backends_to_remove.add(backend_name)
        i += 1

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