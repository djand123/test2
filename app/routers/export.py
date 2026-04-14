# 내보내기 API
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
import io
import csv
from app.utils.parser import parse_haproxy_config

router = APIRouter(prefix="", tags=["Export"])


@router.get("/export/csv")
def export_csv():
    """CSV로 내보내기 (비고 포함)"""
    configs = parse_haproxy_config()
    
    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=["port", "server_name", "server_address", "note"])
    writer.writeheader()
    
    for c in configs:
        writer.writerow({
            "port": c["port"],
            "server_name": c["server_name"],
            "server_address": f"=\"{c['server_address']}\"",
            "note": c.get("note", "")
        })
    
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=ports.csv"}
    )