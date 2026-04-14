# app/config.py
import os

# 서버 환경 경로
HAPROXY_CONFIG_PATH = "/etc/haproxy/haproxy.cfg"
BACKUP_PATH = "/etc/haproxy/haproxy.cfg.bak"
NOTES_PATH = "/home/frp-user/haproxy-api/port_notes.json"
SERVERS_PATH = "/home/frp-user/haproxy-api/servers.json"
PORT_METADATA_PATH = "/home/frp-user/haproxy-api/port_metadata.json"

# 시스템 명령어 전체 경로
CP_PATH = "/usr/bin/cp"
SYSTEMCTL_PATH = "/usr/bin/systemctl"

# 포트 범위 설정
DEFAULT_PORT_START = 50000
DEFAULT_PORT_END = 50300