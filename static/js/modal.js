import { allPorts, currentPortSelectorMode, availablePortsList, setCurrentPortSelectorMode, setAvailablePortsList } from './config.js';
import { fetchNextAvailablePort, fetchAvailablePorts, addPortConfig, updatePortConfig } from './api.js';
import { getServerAddress, setServerAddress, setupAutoFocus } from './utils.js';
import { loadPorts } from './portManagement.js';
import { loadDashboardData } from './dashboard.js';

// ========================================
// 추가 모달
// ========================================
export async function showAddModal() {
    try {
        const data = await fetchNextAvailablePort();
        document.getElementById('addPort').value = data.next_available_port;
    } catch (error) {
        console.error('다음 포트 가져오기 실패:', error);
    }
    
    document.getElementById('addModal').style.display = 'block';
}

export function closeAddModal() {
    document.getElementById('addModal').style.display = 'none';
    document.getElementById('addPort').value = '';
    document.getElementById('addServerSelect').value = '';
    document.getElementById('addIp1').value = '';
    document.getElementById('addIp2').value = '';
    document.getElementById('addIp3').value = '';
    document.getElementById('addIp4').value = '';
    document.getElementById('addServerPort').value = '';
    document.getElementById('addNote').value = '';
}

// ========================================
// 다음 사용 가능한 포트
// ========================================
export async function getNextPort() {
    try {
        const data = await fetchNextAvailablePort();
        document.getElementById('addPort').value = data.next_available_port;
    } catch (error) {
        console.error('다음 포트 가져오기 실패:', error);
    }
}

// ========================================
// 포트 추가
// ========================================
export async function addPort() {
    const port = parseInt(document.getElementById('addPort').value);
    const serverId = document.getElementById('addServerSelect').value;
    const serverPort = document.getElementById('addServerPort').value.trim();
    const note = document.getElementById('addNote').value.trim();
    
    // IP 조합
    const ip1 = document.getElementById('addIp1').value;
    const ip2 = document.getElementById('addIp2').value;
    const ip3 = document.getElementById('addIp3').value;
    const ip4 = document.getElementById('addIp4').value;
    
    // 유효성 검사
    if (!port || port < 50000 || port > 50300) {
        alert('HAProxy 포트 번호는 50000~50300 사이여야 합니다.');
        return;
    }
    
    if (!serverId) {
        alert('서버를 선택해주세요.');
        return;
    }
    
    if (!ip1 || !ip2 || !ip3 || !ip4) {
        alert('Server IP를 모두 입력해주세요.');
        return;
    }
    
    if (!serverPort) {
        alert('Server Port를 입력해주세요.');
        return;
    }
    
    const serverIp = `${ip1}.${ip2}.${ip3}.${ip4}`;
    const serverAddress = `${serverIp}:${serverPort}`;
    
    try {
        const { response, data } = await addPortConfig({
            frontend_name: `port_${port}_frontend`,
            port: port,
            backend_name: `port_${port}_backend`,
            server_name: `server_${port}`, // 자동 생성
            server_address: serverAddress,
            server_id: serverId,
            server_ip: serverIp,
            server_port: serverPort,
            note: note
        });
        
        if (response.ok) {
            alert('포트가 추가되었습니다!');
            closeAddModal();
            loadPorts();
            loadDashboardData();
        } else {
            alert('오류: ' + data.detail);
        }
        
    } catch (error) {
        console.error('포트 추가 실패:', error);
        alert('포트 추가에 실패했습니다.');
    }
}

// ========================================
// 수정 모달
// ========================================
export function openEditModal(port) {
    const portData = allPorts.find(p => p.port === port);
    
    if (!portData) {
        alert('포트 정보를 찾을 수 없습니다.');
        return;
    }
    
    document.getElementById('editOldPort').value = portData.port;
    document.getElementById('editNewPort').value = portData.port;
    
    // 서버 선택
    if (portData.server_id) {
        document.getElementById('editServerSelect').value = portData.server_id;
    }
    
    // IP 입력
    if (portData.server_ip) {
        const ipParts = portData.server_ip.split('.');
        if (ipParts.length === 4) {
            document.getElementById('editIp1').value = ipParts[0];
            document.getElementById('editIp2').value = ipParts[1];
            document.getElementById('editIp3').value = ipParts[2];
            document.getElementById('editIp4').value = ipParts[3];
        }
    }
    
    // Server Port
    document.getElementById('editServerPort').value = portData.server_port || '';
    
    // 비고
    document.getElementById('editNote').value = portData.note || '';
    
    document.getElementById('editModal').style.display = 'block';
}

export function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
}

// ========================================
// 포트 수정
// ========================================
export async function updatePort() {
    const oldPort = parseInt(document.getElementById('editOldPort').value);
    const newPort = parseInt(document.getElementById('editNewPort').value);
    const serverId = document.getElementById('editServerSelect').value;
    const serverPort = document.getElementById('editServerPort').value.trim();
    const note = document.getElementById('editNote').value.trim();
    
    // IP 조합
    const ip1 = document.getElementById('editIp1').value;
    const ip2 = document.getElementById('editIp2').value;
    const ip3 = document.getElementById('editIp3').value;
    const ip4 = document.getElementById('editIp4').value;
    
    // 유효성 검사
    if (!newPort || newPort < 50000 || newPort > 50300) {
        alert('HAProxy 포트 번호는 50000~50300 사이여야 합니다.');
        return;
    }
    
    if (!serverId) {
        alert('서버를 선택해주세요.');
        return;
    }
    
    if (!ip1 || !ip2 || !ip3 || !ip4) {
        alert('Server IP를 모두 입력해주세요.');
        return;
    }
    
    if (!serverPort) {
        alert('Server Port를 입력해주세요.');
        return;
    }
    
    const serverIp = `${ip1}.${ip2}.${ip3}.${ip4}`;
    const serverAddress = `${serverIp}:${serverPort}`;
    
    try {
        const { response, data } = await updatePortConfig({
            old_port: oldPort,
            new_port: newPort,
            server_name: `server_${newPort}`,
            server_address: serverAddress,
            server_id: serverId,
            server_ip: serverIp,
            server_port: serverPort,
            note: note
        });
        
        if (response.ok) {
            alert('포트가 수정되었습니다!');
            closeEditModal();
            loadPorts();
            loadDashboardData();
        } else {
            alert('오류: ' + data.detail);
        }
        
    } catch (error) {
        console.error('포트 수정 실패:', error);
        alert('포트 수정에 실패했습니다.');
    }
}

// ========================================
// 포트 선택 모달
// ========================================
export async function showPortSelector(mode) {
    setCurrentPortSelectorMode(mode);
    
    try {
        const data = await fetchAvailablePorts();
        let portsList = data.available_ports;
        
        if (mode === 'edit') {
            const currentPort = parseInt(document.getElementById('editOldPort').value);
            if (!portsList.includes(currentPort)) {
                portsList.unshift(currentPort);
            }
        }
        
        setAvailablePortsList(portsList);
        renderPortList(portsList);
        document.getElementById('portSelectorModal').style.display = 'block';
        
    } catch (error) {
        console.error('포트 목록 로드 실패:', error);
        alert('사용 가능한 포트를 불러올 수 없습니다.');
    }
}

function renderPortList(ports) {
    const portList = document.getElementById('portList');
    portList.innerHTML = '';
    
    if (ports.length === 0) {
        portList.innerHTML = '<div style="padding: 20px; text-align: center; color: #7f8c8d;">사용 가능한 포트가 없습니다.</div>';
        return;
    }
    
    let selectedPort;
    if (currentPortSelectorMode === 'add') {
        selectedPort = parseInt(document.getElementById('addPort').value);
    } else {
        selectedPort = parseInt(document.getElementById('editNewPort').value);
    }
    
    ports.forEach(port => {
        const item = document.createElement('div');
        item.className = 'port-item';
        if (port === selectedPort) {
            item.classList.add('selected');
        }
        
        item.innerHTML = `
            <span class="port-number">${port}</span>
            <span class="port-status">사용 가능</span>
        `;
        
        item.onclick = () => selectPort(port);
        portList.appendChild(item);
    });
}

export function selectPort(port) {
    if (currentPortSelectorMode === 'add') {
        document.getElementById('addPort').value = port;
    } else {
        document.getElementById('editNewPort').value = port;
    }
    
    closePortSelector();
}

export function closePortSelector() {
    document.getElementById('portSelectorModal').style.display = 'none';
    document.getElementById('portSearchInput').value = '';
}

export function filterPortList() {
    const searchText = document.getElementById('portSearchInput').value.toLowerCase();
    const filtered = availablePortsList.filter(port => 
        port.toString().includes(searchText)
    );
    renderPortList(filtered);
}