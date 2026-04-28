import { state } from './state.js';
import { showToast } from './ui.js';

export let chartInstance = null;
export let timeChartInstance = null;
export let locationChartInstance = null;
export let dashboardPieInstance = null;
export let historicalChartInstance = null;
export let historicalTimeChartInstance = null;
export let historicalLocationChartInstance = null;

// Telemetry Chart
export function initChart(onSliceClickCallback) {
  const ctx = document.getElementById('skillsChart');
  if(!ctx) return;
  
  chartInstance = new Chart(ctx.getContext('2d'), {
    type: 'doughnut',
    data: {
      labels: ['Medical', 'Logistics', 'Labor', 'Counseling'],
      datasets: [{
        data: [0, 0, 0, 0],
        backgroundColor: ['#ff003c', '#00f0ff', '#facc15', '#b026ff'],
        borderColor: '#050b14',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right', labels: { color: '#64748b', font: { family: 'Share Tech Mono' } } }
      },
      onClick: (e, elements) => {
        if(elements.length > 0) {
          const index = elements[0].index;
          const label = chartInstance.data.labels[index];
          const value = chartInstance.data.datasets[0].data[index];
          showToast(`INTERACTIVE: ${value} active incidents requiring ${label} units.`, 'success');
          if(onSliceClickCallback) onSliceClickCallback(label.toLowerCase());
        }
      }
    }
  });

  const histCtx = document.getElementById('historicalSkillsChart');
  if(histCtx) {
    historicalChartInstance = new Chart(histCtx.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: ['Medical', 'Logistics', 'Labor', 'Counseling'],
        datasets: [{
          data: [0, 0, 0, 0],
          backgroundColor: ['#ff003c', '#00f0ff', '#facc15', '#b026ff'],
          borderColor: '#050b14',
          borderWidth: 2
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: '#64748b', font: { family: 'Share Tech Mono' } } } } }
    });
  }
  
  updateChart();
  initDashboardPie();
}

function initDashboardPie() {
  const ctx = document.getElementById('dashboardPieChart');
  if(!ctx) return;
  
  dashboardPieInstance = new Chart(ctx.getContext('2d'), {
    type: 'pie',
    data: {
      labels: ['Critical', 'Medium', 'Low'],
      datasets: [{
        data: [0, 0, 0],
        backgroundColor: ['#ff003c', '#facc15', '#4ade80'],
        borderColor: '#050b14',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      }
    }
  });
}

export function updateChart() {
  if(!chartInstance) return;
  const activeCounts = { medical: 0, logistics: 0, labor: 0, counseling: 0 };
  const allCounts = { medical: 0, logistics: 0, labor: 0, counseling: 0 };
  let activeNodes = 0;
  let activeCritical = 0;
  let totalResolved = 0;

  state.needs.forEach(n => { 
    if(allCounts[n.skill] !== undefined) allCounts[n.skill]++; 
    if(n.status !== 'resolved') {
      if(activeCounts[n.skill] !== undefined) activeCounts[n.skill]++; 
      activeNodes++;
      if(n.urgency === 'high') activeCritical++;
    } else {
      totalResolved++;
    }
  });

  chartInstance.data.datasets[0].data = [activeCounts.medical, activeCounts.logistics, activeCounts.labor, activeCounts.counseling];
  chartInstance.update();
  
  if(historicalChartInstance) {
    historicalChartInstance.data.datasets[0].data = [allCounts.medical, allCounts.logistics, allCounts.labor, allCounts.counseling];
    historicalChartInstance.update();
  }

  // Also update mini dashboard pie
  if(dashboardPieInstance) {
    const urgencies = { high: 0, medium: 0, low: 0 };
    state.needs.forEach(n => { if(n.status !== 'resolved') urgencies[n.urgency]++; });
    dashboardPieInstance.data.datasets[0].data = [urgencies.high, urgencies.medium, urgencies.low];
    dashboardPieInstance.update();
  }

  // Update Stats in UI
  const totalEl = document.getElementById('total-nodes');
  const critEl = document.getElementById('critical-alerts');
  const histTotalEl = document.getElementById('historical-total-nodes');
  const histResEl = document.getElementById('historical-resolved-alerts');
  
  if(totalEl) totalEl.textContent = activeNodes < 10 ? '0'+activeNodes : activeNodes;
  if(critEl) critEl.textContent = activeCritical < 10 ? '0'+activeCritical : activeCritical;
  if(histTotalEl) histTotalEl.textContent = state.volunteers.length < 10 ? '0'+state.volunteers.length : state.volunteers.length;
  if(histResEl) histResEl.textContent = totalResolved < 10 ? '0'+totalResolved : totalResolved;
}

// Incident Timeline Bar Chart
export function initTimeChart() {
  timeChartInstance = createBarChart('timeChart', 'rgba(0,240,255,0.5)', 'rgba(0,240,255,0.9)');
  historicalTimeChartInstance = createBarChart('historicalTimeChart', 'rgba(176,38,255,0.5)', 'rgba(176,38,255,0.9)');
  updateTimeChart();
}

function createBarChart(id, bgColor, borderColor) {
  const ctx = document.getElementById(id);
  if(!ctx) return null;
  return new Chart(ctx.getContext('2d'), {
    type: 'bar',
    data: {
      labels: [],
      datasets: [{
        label: 'Incidents',
        data: [],
        backgroundColor: (ctx) => { return ctx.raw >= 2 ? 'rgba(255,0,60,0.7)' : bgColor; },
        borderColor: borderColor,
        borderWidth: 1,
        borderRadius: 2,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: '#64748b', font: { family: 'Share Tech Mono', size: 9 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
        y: { ticks: { color: '#64748b', font: { family: 'Share Tech Mono', size: 9 }, stepSize: 1 }, grid: { color: 'rgba(255,255,255,0.06)' }, beginAtZero: true }
      }
    }
  });
}

export function updateTimeChart() {
  const bins = [
    { label: '<1h',  maxMs: 1 * 3600000 },
    { label: '1-3h', maxMs: 3 * 3600000 },
    { label: '3-6h', maxMs: 6 * 3600000 },
    { label: '6-12h',maxMs: 12 * 3600000 },
    { label: '12-24h',maxMs: 24 * 3600000 },
    { label: '>24h', maxMs: Infinity }
  ];
  const activeCounts = new Array(bins.length).fill(0);
  const allCounts = new Array(bins.length).fill(0);
  const now = Date.now();
  
  state.needs.forEach(n => {
    const age = now - new Date(n.timestamp).getTime();
    for(let i = 0; i < bins.length; i++) {
      if(age <= bins[i].maxMs) { 
        allCounts[i]++;
        if(n.status !== 'resolved') activeCounts[i]++; 
        break; 
      }
    }
  });
  
  if(timeChartInstance) {
    timeChartInstance.data.labels = bins.map(b => b.label);
    timeChartInstance.data.datasets[0].data = activeCounts;
    timeChartInstance.update();
  }
  if(historicalTimeChartInstance) {
    historicalTimeChartInstance.data.labels = bins.map(b => b.label);
    historicalTimeChartInstance.data.datasets[0].data = allCounts;
    historicalTimeChartInstance.update();
  }
}

// Location Density Chart
export function initLocationChart(onRegionClickCallback) {
  locationChartInstance = createLocationChart('locationChart', onRegionClickCallback);
  historicalLocationChartInstance = createLocationChart('historicalLocationChart', null);
  updateLocationChart();
}

function createLocationChart(id, onClickCallback) {
  const ctx = document.getElementById(id);
  if(!ctx) return null;
  return new Chart(ctx.getContext('2d'), {
    type: 'pie',
    data: {
      labels: [],
      datasets: [{
        data: [],
        backgroundColor: ['#ff003c', '#b026ff', '#00f0ff', '#facc15', '#4ade80', '#64748b'],
        borderColor: '#050b14',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right', labels: { color: '#64748b', font: { family: 'Share Tech Mono', size:10 } } }
      },
      onClick: (e, elements) => {
        if(elements.length > 0 && onClickCallback) {
          const index = elements[0].index;
          if(e.chart && e.chart.data.labels) {
             const label = e.chart.data.labels[index];
             showToast(`INTERACTIVE: Focusing map on ${label} region.`, 'success');
             onClickCallback(label);
          }
        }
      }
    }
  });
}

export function updateLocationChart() {
  const activeRegionCounts = {};
  const allRegionCounts = {};
  
  state.needs.forEach(n => {
    let region = n.location.split(',').pop().trim();
    if(!region) region = "Unknown";
    allRegionCounts[region] = (allRegionCounts[region] || 0) + 1;
    if(n.status !== 'resolved') {
      activeRegionCounts[region] = (activeRegionCounts[region] || 0) + 1;
    }
  });
  
  if(locationChartInstance) {
    locationChartInstance.data.labels = Object.keys(activeRegionCounts);
    locationChartInstance.data.datasets[0].data = Object.values(activeRegionCounts);
    locationChartInstance.update();
  }
  
  if(historicalLocationChartInstance) {
    historicalLocationChartInstance.data.labels = Object.keys(allRegionCounts);
    historicalLocationChartInstance.data.datasets[0].data = Object.values(allRegionCounts);
    historicalLocationChartInstance.update();
  }
}
