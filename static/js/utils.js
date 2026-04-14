// ========================================
// IP 주소 조합/분리 함수
// ========================================
export function getServerAddress(prefix) {
    const ip1 = document.getElementById(`${prefix}Ip1`).value;
    const ip2 = document.getElementById(`${prefix}Ip2`).value;
    const ip3 = document.getElementById(`${prefix}Ip3`).value;
    const ip4 = document.getElementById(`${prefix}Ip4`).value;
    const port = document.getElementById(`${prefix}Port2`).value;
    
    if (!ip1 || !ip2 || !ip3 || !ip4 || !port) {
        return null;
    }
    
    return `${ip1}.${ip2}.${ip3}.${ip4}:${port}`;
}

export function setServerAddress(prefix, address) {
    if (!address || !address.includes(':')) {
        return;
    }
    
    const [ip, port] = address.split(':');
    const ipParts = ip.split('.');
    
    if (ipParts.length === 4) {
        document.getElementById(`${prefix}Ip1`).value = ipParts[0];
        document.getElementById(`${prefix}Ip2`).value = ipParts[1];
        document.getElementById(`${prefix}Ip3`).value = ipParts[2];
        document.getElementById(`${prefix}Ip4`).value = ipParts[3];
        document.getElementById(`${prefix}Port2`).value = port;
    }
}

// ========================================
// 자동 포커스 이동
// ========================================
export function setupAutoFocus(prefix) {
    const fields = ['Ip1', 'Ip2', 'Ip3', 'Ip4', 'Port2'];
    
    fields.forEach((field, index) => {
        const input = document.getElementById(`${prefix}${field}`);
        if (!input) return;
        
        input.addEventListener('input', function() {
            if (field.startsWith('Ip') && this.value.length === 3) {
                if (index < fields.length - 1) {
                    document.getElementById(`${prefix}${fields[index + 1]}`).focus();
                }
            }
        });
        
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Backspace' && this.value === '' && index > 0) {
                document.getElementById(`${prefix}${fields[index - 1]}`).focus();
            }
            if (e.key === '.' && index < 3) {
                e.preventDefault();
                document.getElementById(`${prefix}${fields[index + 1]}`).focus();
            }
        });
    });
}