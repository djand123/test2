import json
from app.config import SERVERS_PATH


def load_servers():
    """서버 정보 로드"""
    try:
        with open(SERVERS_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return {}
    except Exception as e:
        print(f"Error loading servers: {e}")
        return {}


def save_servers(servers):
    """서버 정보 저장"""
    try:
        with open(SERVERS_PATH, "w", encoding="utf-8") as f:
            json.dump(servers, f, indent=2, ensure_ascii=False)
    except Exception as e:
        print(f"Error saving servers: {e}")


def get_server(server_id):
    """특정 서버 정보 가져오기"""
    servers = load_servers()
    return servers.get(server_id, None)


def add_server(server_id, name, ip_prefix, ip_start, ip_end):
    """서버 추가"""
    servers = load_servers()
    from datetime import datetime
    
    servers[server_id] = {
        "name": name,
        "ip_prefix": ip_prefix,
        "ip_start": ip_start,
        "ip_end": ip_end,
        "created_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }
    save_servers(servers)


def delete_server(server_id):
    """서버 삭제"""
    servers = load_servers()
    servers.pop(server_id, None)
    save_servers(servers)


def get_all_servers():
    """모든 서버 목록"""
    return load_servers()

def update_server(server_id, name, ip_prefix, ip_start, ip_end):
    """서버 정보 수정"""
    servers = load_servers()
    if server_id not in servers:
        raise ValueError("해당 서버를 찾을 수 없습니다.")

    servers[server_id].update({
        "name": name,
        "ip_prefix": ip_prefix,
        "ip_start": ip_start,
        "ip_end": ip_end
    })

    save_servers(servers)