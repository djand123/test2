import { loadDashboardData, refreshDashboard } from './dashboard.js';
import { loadPorts, filterPorts, sortTable, deletePort, toggleDropdown, exportCSV } from './portManagement.js';
import { showAddModal, closeAddModal, getNextPort, addPort, openEditModal, closeEditModal, updatePort, showPortSelector, selectPort, closePortSelector, filterPortList } from './modal.js';
import { loadServers, showServerModal, closeServerModal, addServer, onServerChange, openServerEditModal, closeServerEditModal, updateServer, deleteServer } from './serverManagement.js';

// ========================================
// 전역 함수 등록 (HTML onclick 등에서 사용)
// ========================================
window.showPage = showPage;
window.refreshDashboard = refreshDashboard;
window.filterPorts = filterPorts;
window.sortTable = sortTable;
window.showAddModal = showAddModal;
window.closeAddModal = closeAddModal;
window.getNextPort = getNextPort;
window.addPort = addPort;
window.openEditModal = openEditModal;
window.closeEditModal = closeEditModal;
window.updatePort = updatePort;
window.deletePort = deletePort;
window.showPortSelector = showPortSelector;
window.selectPort = selectPort;
window.closePortSelector = closePortSelector;
window.filterPortList = filterPortList;
window.toggleDropdown = toggleDropdown;
window.exportCSV = exportCSV;
// ⭐ 서버 관리 함수 등록
window.showServerModal = showServerModal;
window.closeServerModal = closeServerModal;
window.addServer = addServer;
window.onServerChange = onServerChange;
window.openServerEditModal = openServerEditModal;
window.closeServerEditModal = closeServerEditModal;
window.updateServer = updateServer;
window.deleteServer = deleteServer;

// ========================================
// 페이지 로드 시 실행
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    loadDashboardData();
    loadPorts();
    loadServers(); // ⭐ 서버 목록 로드
});

// ========================================
// 페이지 전환
// ========================================
function showPage(pageName) {
    // 모든 페이지 숨기기
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // 모든 네비게이션 아이템 비활성화
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // 선택된 페이지 표시
    if (pageName === 'dashboard') {
        document.getElementById('dashboard-page').classList.add('active');
        document.querySelectorAll('.nav-item')[0].classList.add('active');
        loadDashboardData();
    } else if (pageName === 'server-management') {
        document.getElementById('server-management-page').classList.add('active');
        document.querySelectorAll('.nav-item')[1].classList.add('active');
        loadServers();
    } else if (pageName === 'port-management') {
        document.getElementById('port-management-page').classList.add('active');
        document.querySelectorAll('.nav-item')[2].classList.add('active');
        loadPorts();
    }
}

// ========================================
// 모달 외부 클릭 시 닫기
// ========================================
window.onclick = function(event) {
    const addModal = document.getElementById('addModal');
    const editModal = document.getElementById('editModal');
    const portSelectorModal = document.getElementById('portSelectorModal');
    const serverModal = document.getElementById('serverModal');
    const serverEditModal = document.getElementById('serverEditModal'); // ⭐ 추가
    
    if (event.target == addModal) {
        closeAddModal();
    }
    if (event.target == editModal) {
        closeEditModal();
    }
    if (event.target == portSelectorModal) {
        closePortSelector();
    }
    if (event.target == serverModal) {
        closeServerModal();
    }
    if (event.target == serverEditModal) { // ⭐ 추가
        closeServerEditModal();
    }
}

// ========================================
// 드롭다운 외부 클릭 시 닫기
// ========================================
window.addEventListener('click', function(event) {
    if (!event.target.matches('.btn')) {
        const dropdowns = document.getElementsByClassName('dropdown-content');
        for (let i = 0; i < dropdowns.length; i++) {
            const openDropdown = dropdowns[i];
            if (openDropdown.classList.contains('show')) {
                openDropdown.classList.remove('show');
            }
        }
    }
});