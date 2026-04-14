# reload_haproxy()
import subprocess
import os
from app.config import SYSTEMCTL_PATH, IS_LOCAL


def reload_haproxy():
    """HAProxy 서비스 reload"""
    try:
        if IS_LOCAL:
            print("[LOCAL TEST] 🔄 Would reload HAProxy (simulated)")
            return True
        else:
            result = subprocess.run(
                [SYSTEMCTL_PATH, "reload", "haproxy"],
                check=True,
                capture_output=True,
                text=True
            )
            print("✅ HAProxy reloaded successfully")
            return True
            
    except subprocess.CalledProcessError as e:
        print(f"❌ HAProxy reload failed: {e.stderr}")
        return False
    except Exception as e:
        print(f"❌ Error reloading HAProxy: {str(e)}")
        return False