from pydantic import BaseModel
from typing import Optional


class HAProxyProps(BaseModel):
    frontend_name: str
    port: int
    backend_name: str
    server_name: str
    server_address: str
    server_id: str  # 추가
    server_ip: str  # 추가
    server_port: str  # 추가
    note: Optional[str] = ""


class UpdateProps(BaseModel):
    old_port: int
    new_port: Optional[int] = None
    server_name: Optional[str] = None
    server_address: Optional[str] = None
    server_id: Optional[str] = None  # 추가
    server_ip: Optional[str] = None  # 추가
    server_port: Optional[str] = None  # 추가
    note: Optional[str] = None


class PortRequest(BaseModel):
    port: int