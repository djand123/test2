// ========================================
// API 호출 함수들
// ========================================

export async function fetchAvailablePorts() {
    const response = await fetch('/available-ports');
    return await response.json();
}

export async function fetchListConfigs() {
    const response = await fetch('/list-configs');
    return await response.json();
}

export async function fetchNextAvailablePort() {
    const response = await fetch('/next-available-port');
    return await response.json();
}

export async function addPortConfig(data) {
    const response = await fetch('/add-rdp-config', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    });
    return { response, data: await response.json() };
}

export async function updatePortConfig(data) {
    const response = await fetch('/update-rdp-config', {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    });
    return { response, data: await response.json() };
}

export async function deletePortConfig(port) {
    const response = await fetch('/remove-rdp-config', {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ port })
    });
    return { response, data: await response.json() };
}

// ========================================
// 서버 관리 API
// ========================================
export async function fetchServers() {
    const response = await fetch('/list-servers');
    return await response.json();
}

export async function addServerConfig(data) {
    const response = await fetch('/add-server', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    });
    return { response, data: await response.json() };
}

export async function deleteServerConfig(serverId) {
    const response = await fetch('/remove-server', {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ server_id: serverId })
    });
    return { response, data: await response.json() };
}

export async function updateServerConfig(data) {
    const response = await fetch('/update-server', {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    });
    return { response, data: await response.json() };
}