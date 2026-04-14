import { allPorts, currentPage, itemsPerPage, currentSortField, currentSortOrder, setAllPorts, setCurrentPage, setCurrentSortField, setCurrentSortOrder } from './config.js';
import { fetchListConfigs, deletePortConfig } from './api.js';
import { loadDashboardData } from './dashboard.js';
import { openEditModal } from './modal.js';

// ========================================
// 포트 목록 로드
// ========================================
export async function loadPorts() {
    try {
        const ports = await fetchListConfigs();
        setAllPorts(ports);
        
        updateSortIcons();
        sortAndDisplay();
        
    } catch (error) {
        console.error('포트 목록 로드 실패:', error);
        alert('포트 목록을 불러오는데 실패했습니다.');
    }
}

// ========================================
// 포트 목록 표시
// ========================================
export function displayPorts(filteredPorts = null) {
    const ports = filteredPorts || allPorts;
    const tbody = document.getElementById('portTableBody');
    tbody.innerHTML = '';
    
    if (ports.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:30px;">등록된 포트가 없습니다.</td></tr>';
        document.getElementById('pagination').innerHTML = '';
        return;
    }
    
    // 페이지네이션 계산
    const totalPages = Math.ceil(ports.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentPorts = ports.slice(startIndex, endIndex);
    
    // 테이블 행 생성
    currentPorts.forEach(port => {
        const row = document.createElement('tr');
        const noteText = port.note || '';
        const displayNote = noteText.length > 30 ? noteText.substring(0, 30) + '...' : noteText;
        
        // 날짜 포맷팅 (YYYY-MM-DD)
        const createdDate = port.created_at ? port.created_at.split(' ')[0] : '-';
        
        row.innerHTML = `
            <td>
                <span class="server-badge">${port.server_name_display || 'Unknown'}</span>
            </td>
            <td><strong>${port.port}번</strong></td>
            <td><span class="date-cell">${createdDate}</span></td>
            <td><span class="ip-display">${port.server_ip || '-'}</span></td>
            <td><span class="port-display">${port.server_port || '-'}</span></td>
            <td>
                <span class="note-text" title="${noteText}">${displayNote || '-'}</span>
                <div class="row-actions">
                    <button class="action-btn edit" onclick="window.openEditModal(${port.port})" title="수정하기">
                        <img src="/static/images/update.png" alt="수정">
                    </button>
                    <button class="action-btn delete" onclick="window.deletePort(${port.port})" title="삭제하기">
                        <img src="/static/images/delete.png" alt="삭제">
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
    
    createPagination(totalPages);
}

// ========================================
// 페이지네이션 생성
// ========================================
function createPagination(totalPages) {
    const paginationDiv = document.getElementById('pagination');
    paginationDiv.innerHTML = '';
    
    if (totalPages <= 1) return;
    
    // 이전 버튼
    if (currentPage > 1) {
        const prevBtn = document.createElement('button');
        prevBtn.className = 'page-btn';
        prevBtn.textContent = '‹';
        prevBtn.onclick = () => {
            setCurrentPage(currentPage - 1);
            displayPorts();
        };
        paginationDiv.appendChild(prevBtn);
    }
    
    // 페이지 번호
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
            const pageBtn = document.createElement('button');
            pageBtn.className = 'page-btn' + (i === currentPage ? ' active' : '');
            pageBtn.textContent = i;
            pageBtn.onclick = () => {
                setCurrentPage(i);
                displayPorts();
            };
            paginationDiv.appendChild(pageBtn);
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            const dots = document.createElement('span');
            dots.textContent = '...';
            dots.style.padding = '0 8px';
            paginationDiv.appendChild(dots);
        }
    }
    
    // 다음 버튼
    if (currentPage < totalPages) {
        const nextBtn = document.createElement('button');
        nextBtn.className = 'page-btn';
        nextBtn.textContent = '›';
        nextBtn.onclick = () => {
            setCurrentPage(currentPage + 1);
            displayPorts();
        };
        paginationDiv.appendChild(nextBtn);
    }
}

// ========================================
// 검색/필터
// ========================================
export function filterPorts() {
    const searchText = document.getElementById('searchInput').value.toLowerCase();
    
    const filtered = allPorts.filter(port => {
        const note = port.note || '';
        return port.port.toString().includes(searchText) ||
               port.server_name.toLowerCase().includes(searchText) ||
               port.server_address.toLowerCase().includes(searchText) ||
               note.toLowerCase().includes(searchText);
    });
    
    const sorted = [...filtered].sort((a, b) => {
        let aValue = a[currentSortField];
        let bValue = b[currentSortField];
        
        if (currentSortField === 'port') {
            aValue = parseInt(aValue);
            bValue = parseInt(bValue);
        } else {
            aValue = String(aValue).toLowerCase();
            bValue = String(bValue).toLowerCase();
        }
        
        if (aValue < bValue) {
            return currentSortOrder === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
            return currentSortOrder === 'asc' ? 1 : -1;
        }
        return 0;
    });
    
    setCurrentPage(1);
    displayPorts(sorted);
}

// ========================================
// 테이블 정렬
// ========================================
export function sortTable(field) {
    if (currentSortField === field) {
        // 같은 필드를 클릭한 경우
        if (currentSortOrder === 'asc') {
            setCurrentSortOrder('desc');
        } else if (currentSortOrder === 'desc') {
            // 정렬 해제
            setCurrentSortField(null);
            setCurrentSortOrder(null);
        }
    } else {
        // 다른 필드를 클릭한 경우 - 오름차순으로 시작
        setCurrentSortField(field);
        setCurrentSortOrder('asc');
    }
    
    updateSortIcons();
    sortAndDisplay();
}

function updateSortIcons() {
    // 모든 span 요소 찾아서 초기화
    const allSortIcons = [
        'sort-server_name_display',
        'sort-port', 
        'sort-created_at',
        'sort-server_ip',
        'sort-server_port'
    ];
    
    allSortIcons.forEach(id => {
        const icon = document.getElementById(id);
        if (icon) {
            icon.textContent = '';
        }
    });
    
    // 현재 정렬 필드가 있을 때만 아이콘 표시
    if (currentSortField && currentSortOrder) {
        const currentIcon = document.getElementById(`sort-${currentSortField}`);
        if (currentIcon) {
            currentIcon.textContent = currentSortOrder === 'asc' ? '▲' : '▼';
        }
    }
}

function sortAndDisplay() {
    let sortedPorts;
    
    // 정렬이 해제된 경우 원본 순서로
    if (!currentSortField || !currentSortOrder) {
        sortedPorts = [...allPorts];
    } else {
        // 정렬 적용
        sortedPorts = [...allPorts].sort((a, b) => {
            let aValue = a[currentSortField];
            let bValue = b[currentSortField];
            
            // 숫자 필드 처리
            if (currentSortField === 'port' || currentSortField === 'server_port') {
                aValue = parseInt(aValue);
                bValue = parseInt(bValue);
            } else if (currentSortField === 'created_at') {
                // 날짜 필드 처리
                aValue = new Date(aValue).getTime();
                bValue = new Date(bValue).getTime();
            } else {
                // 문자열 필드 처리
                aValue = String(aValue).toLowerCase();
                bValue = String(bValue).toLowerCase();
            }
            
            if (aValue < bValue) {
                return currentSortOrder === 'asc' ? -1 : 1;
            }
            if (aValue > bValue) {
                return currentSortOrder === 'asc' ? 1 : -1;
            }
            return 0;
        });
    }
    
    displayPorts(sortedPorts);
}

// ========================================
// 포트 삭제
// ========================================
export async function deletePort(port) {
    if (!confirm(`포트 ${port}를 정말 삭제하시겠습니까?`)) {
        return;
    }
    
    try {
        const { response, data } = await deletePortConfig(port);
        
        if (response.ok) {
            alert('포트가 삭제되었습니다!');
            loadPorts();
            loadDashboardData();
        } else {
            alert('오류: ' + data.detail);
        }
        
    } catch (error) {
        console.error('포트 삭제 실패:', error);
        alert('포트 삭제에 실패했습니다.');
    }
}

// ========================================
// 드롭다운 & Export
// ========================================
export function toggleDropdown() {
    const dropdown = document.getElementById('exportDropdown');
    dropdown.classList.toggle('show');
}

export function exportCSV() {
    const dropdown = document.getElementById('exportDropdown');
    dropdown.classList.remove('show');
    window.open('/export/csv', '_blank');
}