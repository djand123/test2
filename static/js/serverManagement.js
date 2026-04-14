import { allServers, setAllServers } from './config.js';
import { fetchServers, addServerConfig, deleteServerConfig,  updateServerConfig} from './api.js';

// ========================================
// 서버 목록 표시
// ========================================
export function displayServers() {
    const tbody = document.getElementById('serverTableBody');
    if (!tbody) return; // 서버 관리 페이지가 아니면 무시
    
    tbody.innerHTML = '';
    
    const serverEntries = Object.entries(allServers);
    
    if (serverEntries.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:30px;">등록된 서버가 없습니다.</td></tr>';
        return;
    }
    
    serverEntries.forEach(([serverId, server]) => {
        const row = document.createElement('tr');
        const ipRange = `${server.ip_prefix}.${server.ip_start} ~ ${server.ip_prefix}.${server.ip_end}`;
        const createdDate = server.created_at ? server.created_at.split(' ')[0] : '-';
        
        row.innerHTML = `
            <td><strong>${server.name}</strong></td>
            <td><span class="ip-display">${ipRange}</span></td>
            <td><span class="date-cell">${createdDate}</span></td>
            <td>
                <div class="row-actions">
                    <button class="action-btn edit" onclick="window.openServerEditModal('${serverId}')" title="수정하기">
                        <img src="/static/images/update.png" alt="수정">
                    </button>
                    <button class="action-btn delete" onclick="window.deleteServer('${serverId}')" title="삭제하기">
                        <img src="/static/images/delete.png" alt="삭제">
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// ========================================
// 서버 목록 로드
// ========================================
export async function loadServers() {
    try {
        const servers = await fetchServers();
        setAllServers(servers);
        updateServerSelects();
        displayServers(); // 서버 목록 테이블 업데이트
        return servers;
    } catch (error) {
        console.error('서버 목록 로드 실패:', error);
        return {};
    }
}

// ========================================
// 서버 선택 드롭다운 업데이트
// ========================================
function updateServerSelects() {
    const addSelect = document.getElementById('addServerSelect');
    const editSelect = document.getElementById('editServerSelect');
    
    const optionsHtml = Object.entries(allServers).map(([id, server]) => {
        return `<option value="${id}">${server.name}</option>`;
    }).join('');
    
    if (addSelect) {
        addSelect.innerHTML = '<option value="">서버를 선택하세요</option>' + optionsHtml;
    }
    
    if (editSelect) {
        editSelect.innerHTML = '<option value="">서버를 선택하세요</option>' + optionsHtml;
    }
}

// ========================================
// 서버 등록 모달
// ========================================
export function showServerModal() {
    document.getElementById('serverModal').style.display = 'block';
}

export function closeServerModal() {
    document.getElementById('serverModal').style.display = 'none';
    // 입력 필드 초기화
    document.getElementById('serverName').value = '';
    document.getElementById('serverIpStart1').value = '';
    document.getElementById('serverIpStart2').value = '';
    document.getElementById('serverIpStart3').value = '';
    document.getElementById('serverIpStart4').value = '';
    document.getElementById('serverIpEnd1').value = '';
    document.getElementById('serverIpEnd2').value = '';
    document.getElementById('serverIpEnd3').value = '';
    document.getElementById('serverIpEnd4').value = '';
}

// ========================================
// 서버 등록
// ========================================
export async function addServer() {
    const name = document.getElementById('serverName').value.trim();
    
    const start1 = document.getElementById('serverIpStart1').value;
    const start2 = document.getElementById('serverIpStart2').value;
    const start3 = document.getElementById('serverIpStart3').value;
    const start4 = document.getElementById('serverIpStart4').value;
    
    const end1 = document.getElementById('serverIpEnd1').value;
    const end2 = document.getElementById('serverIpEnd2').value;
    const end3 = document.getElementById('serverIpEnd3').value;
    const end4 = document.getElementById('serverIpEnd4').value;
    
    // 유효성 검사
    if (!name) {
        alert('서버 이름을 입력해주세요.');
        return;
    }
    
    if (!start1 || !start2 || !start3 || !start4) {
        alert('시작 IP를 모두 입력해주세요.');
        return;
    }
    
    if (!end1 || !end2 || !end3 || !end4) {
        alert('종료 IP를 모두 입력해주세요.');
        return;
    }
    
    // IP 앞 3자리가 같은지 확인
    if (start1 !== end1 || start2 !== end2 || start3 !== end3) {
        alert('시작 IP와 종료 IP의 앞 3자리는 동일해야 합니다.');
        return;
    }
    
    const ipStart = parseInt(start4);
    const ipEnd = parseInt(end4);
    
    if (ipStart > ipEnd) {
        alert('시작 IP가 종료 IP보다 클 수 없습니다.');
        return;
    }
    
    try {
        const { response, data } = await addServerConfig({
            name: name,
            ip_prefix: `${start1}.${start2}.${start3}`,
            ip_start: ipStart,
            ip_end: ipEnd
        });
        
        if (response.ok) {
            alert('서버가 등록되었습니다!');
            closeServerModal();
            await loadServers(); // 서버 목록 새로고침
        } else {
            alert('오류: ' + data.detail);
        }
        
    } catch (error) {
        console.error('서버 등록 실패:', error);
        alert('서버 등록에 실패했습니다.');
    }
}

// ========================================
// 서버 선택 시 IP 앞 3자리만 자동 입력
// ========================================
export async function onServerChange(mode) {
    const selectId = mode === 'add' ? 'addServerSelect' : 'editServerSelect';
    const serverId = document.getElementById(selectId).value;
    
    if (!serverId) {
        // 서버 선택 해제 시 초기화
        clearIpFields(mode);
        return;
    }
    
    const server = allServers[serverId];
    if (!server) return;
    
    // IP 앞 3자리만 자동 입력
    const [ip1, ip2, ip3] = server.ip_prefix.split('.');
    
    const prefix = mode === 'add' ? 'add' : 'edit';
    document.getElementById(`${prefix}Ip1`).value = ip1;
    document.getElementById(`${prefix}Ip2`).value = ip2;
    document.getElementById(`${prefix}Ip3`).value = ip3;
    
    // 마지막 자리는 비워두고 사용자가 입력하도록
    document.getElementById(`${prefix}Ip4`).value = '';
}

function clearIpFields(mode) {
    const prefix = mode === 'add' ? 'add' : 'edit';
    document.getElementById(`${prefix}Ip1`).value = '';
    document.getElementById(`${prefix}Ip2`).value = '';
    document.getElementById(`${prefix}Ip3`).value = '';
    document.getElementById(`${prefix}Ip4`).value = '';
}

// ========================================
// 서버 수정 모달
// ========================================
export function openServerEditModal(serverId) {
    const server = allServers[serverId];
    
    if (!server) {
        alert('서버 정보를 찾을 수 없습니다.');
        return;
    }
    
    document.getElementById('editServerId').value = serverId;
    document.getElementById('editServerName').value = server.name;
    
    // IP 시작
    const [start1, start2, start3] = server.ip_prefix.split('.');
    document.getElementById('editServerIpStart1').value = start1;
    document.getElementById('editServerIpStart2').value = start2;
    document.getElementById('editServerIpStart3').value = start3;
    document.getElementById('editServerIpStart4').value = server.ip_start;
    
    // IP 종료
    document.getElementById('editServerIpEnd1').value = start1;
    document.getElementById('editServerIpEnd2').value = start2;
    document.getElementById('editServerIpEnd3').value = start3;
    document.getElementById('editServerIpEnd4').value = server.ip_end;
    
    document.getElementById('serverEditModal').style.display = 'block';
}

export function closeServerEditModal() {
    document.getElementById('serverEditModal').style.display = 'none';
}

export async function updateServer() {
    const serverId = document.getElementById('editServerId').value;
    const name = document.getElementById('editServerName').value.trim();
    
    const start1 = document.getElementById('editServerIpStart1').value;
    const start2 = document.getElementById('editServerIpStart2').value;
    const start3 = document.getElementById('editServerIpStart3').value;
    const start4 = document.getElementById('editServerIpStart4').value;
    
    const end1 = document.getElementById('editServerIpEnd1').value;
    const end2 = document.getElementById('editServerIpEnd2').value;
    const end3 = document.getElementById('editServerIpEnd3').value;
    const end4 = document.getElementById('editServerIpEnd4').value;
    
    // 유효성 검사
    if (!name) {
        alert('서버 이름을 입력해주세요.');
        return;
    }
    
    if (!start1 || !start2 || !start3 || !start4) {
        alert('시작 IP를 모두 입력해주세요.');
        return;
    }
    
    if (!end1 || !end2 || !end3 || !end4) {
        alert('종료 IP를 모두 입력해주세요.');
        return;
    }
    
    if (start1 !== end1 || start2 !== end2 || start3 !== end3) {
        alert('시작 IP와 종료 IP의 앞 3자리는 동일해야 합니다.');
        return;
    }
    
    const ipStart = parseInt(start4);
    const ipEnd = parseInt(end4);
    
    if (ipStart > ipEnd) {
        alert('시작 IP가 종료 IP보다 클 수 없습니다.');
        return;
    }
    
      try {
        const { response, data } = await updateServerConfig({
            server_id: serverId,
            name: name,
            ip_prefix: `${start1}.${start2}.${start3}`,
            ip_start: ipStart,
            ip_end: ipEnd
        });

        if (response.ok) {
            alert(data.message);
            closeServerEditModal();
            await loadServers(); // 서버 목록 새로고침
        } else {
            alert('오류: ' + data.detail);
        }

    } catch (error) {
        console.error("서버 수정 실패:", error);
        alert(`서버 수정에 실패했습니다: ${error.message}`);
    }
}

// ========================================
// 서버 삭제
// ========================================
export async function deleteServer(serverId) {
    const server = allServers[serverId];
    
    if (!server) {
        alert('서버를 찾을 수 없습니다.');
        return;
    }
    
    if (!confirm(`서버 "${server.name}"을(를) 정말 삭제하시겠습니까?`)) {
        return;
    }
    
    try {
        const { response, data } = await deleteServerConfig(serverId);
        
        if (response.ok) {
            alert('서버가 삭제되었습니다!');
            await loadServers(); // 서버 목록 새로고침
        } else {
            alert('오류: ' + data.detail);
        }
        
    } catch (error) {
        console.error('서버 삭제 실패:', error);
        alert('서버 삭제에 실패했습니다.');
    }
}