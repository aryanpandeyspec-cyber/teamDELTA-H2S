import { state } from './state.js';

// DOM Cache
export const views = {
  mission: document.getElementById('view-mission'),
  dashboard: document.getElementById('view-dashboard'),
  stats: document.getElementById('view-stats'),
  ingest: document.getElementById('view-ingest'),
  volunteer: document.getElementById('view-volunteer'),
  directory: document.getElementById('view-directory')
};

export const navBtns = {
  mission: document.getElementById('nav-mission'),
  dashboard: document.getElementById('nav-dashboard'),
  stats: document.getElementById('nav-stats'),
  ingest: document.getElementById('nav-ingest'),
  volunteer: document.getElementById('nav-volunteer'),
  directory: document.getElementById('nav-directory')
};

export function showToast(msg, type='success') {
  const container = document.getElementById('toast-container');
  if(!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.3s forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Global Nav Switcher
export function switchNav(key, mapInstance, renderDirectoryCallback) {
  Object.values(navBtns).forEach(b => b?.classList.remove('active'));
  if(navBtns[key]) navBtns[key].classList.add('active');
  
  Object.values(views).forEach(v => v?.classList.remove('active', 'hidden'));
  Object.values(views).forEach(v => { if(v !== views[key]) v?.classList.add('hidden'); });
  if(views[key]) views[key].classList.add('active');
  
  if(key === 'dashboard' && mapInstance) {
    setTimeout(() => mapInstance.invalidateSize(), 50);
  }
  if(key === 'directory' && renderDirectoryCallback) {
    renderDirectoryCallback();
  }
}
