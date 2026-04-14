import json
from datetime import datetime
from app.config import PORT_METADATA_PATH


def load_port_metadata():
    """포트 메타데이터 로드"""
    try:
        with open(PORT_METADATA_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return {}
    except Exception as e:
        print(f"Error loading port metadata: {e}")
        return {}


def save_port_metadata(metadata):
    """포트 메타데이터 저장"""
    try:
        with open(PORT_METADATA_PATH, "w", encoding="utf-8") as f:
            json.dump(metadata, f, indent=2, ensure_ascii=False)
    except Exception as e:
        print(f"Error saving port metadata: {e}")


def get_port_metadata(port):
    """특정 포트의 메타데이터 가져오기"""
    metadata = load_port_metadata()
    return metadata.get(str(port), {})


def set_port_metadata(port, server_id, server_ip, server_port, note=""):
    """포트 메타데이터 저장"""
    metadata = load_port_metadata()
    
    metadata[str(port)] = {
        "server_id": server_id,
        "server_ip": server_ip,
        "server_port": server_port,
        "created_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "note": note
    }
    
    save_port_metadata(metadata)


def update_port_metadata(port, **kwargs):
    """포트 메타데이터 업데이트"""
    metadata = load_port_metadata()
    
    if str(port) in metadata:
        for key, value in kwargs.items():
            if value is not None:
                metadata[str(port)][key] = value
    
    save_port_metadata(metadata)


def delete_port_metadata(port):
    """포트 메타데이터 삭제"""
    metadata = load_port_metadata()
    metadata.pop(str(port), None)
    save_port_metadata(metadata)