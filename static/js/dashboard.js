import { barChart, doughnutChart, serverChart, setBarChart, setDoughnutChart, setServerChart } from './config.js';
import { fetchAvailablePorts, fetchListConfigs, fetchServers } from './api.js';

// ========================================
// 대시보드 데이터 로드
// ========================================
export async function loadDashboardData() {
    try {
        const data = await fetchAvailablePorts();
        
        // 통계 카드 업데이트
        document.getElementById('dash-total').textContent = data.total_ports;
        document.getElementById('dash-used').textContent = data.used_count;
        document.getElementById('dash-available').textContent = data.available_count;
        
        const usagePercent = ((data.used_count / data.total_ports) * 100).toFixed(2);
        document.getElementById('dash-usage').textContent = usagePercent + '%';
        
        // ⭐ 서버 개수 표시
        const servers = await fetchServers();
        const serverCount = Object.keys(servers).length;
        const serverTotalElement = document.getElementById('server-total');
        if (serverTotalElement) {
            serverTotalElement.textContent = serverCount;
        }
        
        // 포트 목록 가져오기
        const ports = await fetchListConfigs();
        
        // 범위별 분석
        const range50000 = ports.filter(p => p.port >= 50000 && p.port < 50100).length;
        const range50100 = ports.filter(p => p.port >= 50100 && p.port < 50200).length;
        const range50200 = ports.filter(p => p.port >= 50200 && p.port <= 50300).length;
        
        // 서버별 포트 개수 계산
        const serverPortCounts = {};
        ports.forEach(port => {
            const serverName = port.server_name_display || 'Unknown';
            if (!serverPortCounts[serverName]) {
                serverPortCounts[serverName] = 0;
            }
            serverPortCounts[serverName]++;
        });
        
        // 차트 그리기
        drawServerChart(serverPortCounts);
        drawBarChart(range50000, range50100, range50200);
        drawDoughnutChart(data.used_count, data.available_count);
        
    } catch (error) {
        console.error('대시보드 데이터 로드 실패:', error);
    }
}

// ========================================
// 서버별 사용률 차트
// ========================================
function drawServerChart(serverPortCounts) {
    const ctx = document.getElementById('serverChart');

    if (serverChart) {
        serverChart.destroy();
    }

    // 서버 이름과 포트 수를 [서버이름, 포트수] 쌍으로 변환
    let entries = Object.entries(serverPortCounts);

    // 포트 수 기준으로 내림차순 정렬 후 상위 5개만 추출
    entries = entries.sort((a, b) => b[1] - a[1]).slice(0, 5);

    // 서버명과 포트 수 배열 분리
    const serverNames = entries.map(e => e[0]);
    const portCounts = entries.map(e => e[1]);

    // 색상 배열
    const colors = [
        'rgba(130, 182, 229, 0.7)',
        'rgba(119, 217, 167, 0.7)',
        'rgba(242, 175, 173, 0.7)',
        'rgba(255, 206, 86, 0.7)',
        'rgba(153, 102, 255, 0.7)',
        'rgba(255, 159, 64, 0.7)'
    ];

    const borderColors = [
        'rgba(130, 182, 229, 1)',
        'rgba(119, 217, 167, 1)',
        'rgba(242, 175, 173, 1)',
        'rgba(255, 206, 86, 1)',
        'rgba(153, 102, 255, 1)',
        'rgba(255, 159, 64, 1)'
    ];

    const newChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: serverNames,
            datasets: [{
                label: '사용 중인 포트 수',
                data: portCounts,
                backgroundColor: colors.slice(0, serverNames.length),
                borderColor: borderColors.slice(0, serverNames.length),
                borderWidth: 2,
                // ✅ 막대 두께 줄이기
                barThickness: 25,       // 기존 40 → 25
                maxBarThickness: 30
            }]
        },
        options: {
            indexAxis: 'y', // ✅ 가로 막대그래프
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    // ✅ 최대값에 여유 주기 (최댓값의 1.1배)
                    // max: Math.max(...portCounts) * 1.1,
                    ticks: {
                        stepSize: 1
                    }
                },
                y: {
                    grid: {
                        display: false
                    },
                    // ✅ 막대 사이 여백 조절 (두께와 함께 효과)
                    categoryPercentage: 0.6, // 전체 높이 대비 카테고리 폭
                    barPercentage: 0.7       // 각 막대가 차지하는 비율
                }
            }
        }
    });

    setServerChart(newChart);
}

// ========================================
// 막대 그래프
// ========================================
function drawBarChart(range50000, range50100, range50200) {
    const ctx = document.getElementById('barChart');
    
    if (barChart) {
        barChart.destroy();
    }
    
    const newChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['50000 ~ 50099', '50100 ~ 50199', '50200 ~ 50300'],
            datasets: [{
                label: '사용 중인 포트 수',
                data: [range50000, range50100, range50200],
                backgroundColor: [
                    'rgba(130, 182, 229, 0.7)',
                    'rgba(119, 217, 167, 0.7)',
                    'rgba(242, 175, 173, 0.7)'
                ],
                borderColor: [
                    'rgba(130, 182, 229, 1)',
                    'rgba(119, 217, 167, 1)',
                    'rgba(242, 175, 173, 1)'
                ],
                borderWidth: 2,
                barThickness: 40,
                maxBarThickness: 50
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 5
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
    
    setBarChart(newChart);
}

// ========================================
// 도넛 차트
// ========================================
function drawDoughnutChart(used, available) {
    const ctx = document.getElementById('doughnutChart');
    
    if (doughnutChart) {
        doughnutChart.destroy();
    }
    
    const newChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['사용 중', '사용 가능'],
            datasets: [{
                data: [used, available],
                backgroundColor: [
                    'rgba(247, 166, 167, 0.6)',
                    'rgba(142, 200, 255, 0.6)'
                ],
                borderColor: [
                    'rgba(247, 166, 167, 0.3)',
                    'rgba(142, 200, 255, 0.3)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
    
    setDoughnutChart(newChart);
}

// ========================================
// 대시보드 새로고침
// ========================================
export function refreshDashboard() {
    loadDashboardData();
}