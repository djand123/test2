// ========================================
// 전역 변수
// ========================================
export let allPorts = [];
export let allServers = {}; // ⭐ 추가
export let currentPage = 1;
export let itemsPerPage = 50;
export let barChart = null;
export let doughnutChart = null;
export let serverChart = null;
export let currentSortField = 'port';
export let currentSortOrder = 'asc';
export let currentPortSelectorMode = 'add';
export let availablePortsList = [];

// ========================================
// Setter 함수들 (외부에서 값 변경용)
// ========================================
export function setAllPorts(ports) {
    allPorts = ports;
}

export function setAllServers(servers) {
    allServers = servers;
}

export function setCurrentPage(page) {
    currentPage = page;
}

export function setBarChart(chart) {
    barChart = chart;
}

export function setDoughnutChart(chart) {
    doughnutChart = chart;
}

export function setServerChart(chart) {
    serverChart = chart;
}

export function setCurrentSortField(field) {
    currentSortField = field;
}

export function setCurrentSortOrder(order) {
    currentSortOrder = order;
}

export function setCurrentPortSelectorMode(mode) {
    currentPortSelectorMode = mode;
}

export function setAvailablePortsList(list) {
    availablePortsList = list;
}