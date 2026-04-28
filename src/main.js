import './style.css';
import { state, initDb, setupRealtime } from './state.js';
import { showToast, switchNav, navBtns } from './ui.js';
import { initMap, updateMap, flyToRegion, mapInstance } from './map.js';
import { initChart, initTimeChart, initLocationChart } from './charts.js';
import { setupAuth } from './auth.js';
import { setupForms } from './forms.js';
import { renderDashboard, renderDirectory } from './renderer.js';
import { closeModal } from './aiMatcher.js';

// Application Bootstrap
async function init() {
  try {
    setupNav();
    setupForms();
    setupAuth();

    await initDb();
    
    // Setup realtime sync
    setupRealtime(
      () => renderDashboard(),
      () => renderDirectory()
    );

    // Staggering heavy UI renders until after initial paint
    setTimeout(() => {
      try {
        initMap();
        initChart((skillFilter) => renderDashboard(skillFilter));
        initTimeChart();
        initLocationChart((regionFilter) => {
          flyToRegion(regionFilter);
          renderDashboard(null, regionFilter);
        });
        renderDashboard();
      } catch (uiErr) {
        console.error('UI_INITIALIZATION_ERROR:', uiErr);
        showToast('SYSTEM_WARNING: Some visual modules failed to load. Try refreshing.', 'error');
      }
    }, 100);

    const closeBtn = document.querySelector('.close-btn');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
  } catch (err) {
    console.error('CRITICAL_BOOT_ERROR:', err);
    showToast('CRITICAL_FAILURE: System initialization failed. Check connection or console.', 'error');
  }
}

// Top Level Navigation Setup
function setupNav() {
  Object.keys(navBtns).forEach(key => {
    if (navBtns[key]) {
      navBtns[key].addEventListener('click', () => {
        switchNav(key, mapInstance, renderDirectory);
      });
    }
  });

  document.getElementById('toggle-live')?.addEventListener('click', (e) => {
    state.mapMode = 'live';
    e.target.classList.add('active');
    document.getElementById('toggle-predictive')?.classList.remove('active');
    updateMap();
  });

  document.getElementById('toggle-predictive')?.addEventListener('click', (e) => {
    state.mapMode = 'predictive';
    e.target.classList.add('active');
    document.getElementById('toggle-live')?.classList.remove('active');
    updateMap();
  });
}

// Execute 
init();
