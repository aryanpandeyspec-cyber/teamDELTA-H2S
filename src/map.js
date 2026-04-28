import { state } from './state.js';
import { showToast } from './ui.js';
import { initAiMatch } from './aiMatcher.js';

export let mapInstance = null;
export let mapMarkers = [];

export function initMap() {
  mapInstance = L.map('leaflet-map').setView([20.0, 0.0], 2);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
    subdomains: 'abcd',
    maxZoom: 20
  }).addTo(mapInstance);
}

export function updateMap() {
  if(!mapInstance) return;
  mapMarkers.forEach(m => mapInstance.removeLayer(m));
  mapMarkers = [];
  
  state.needs.forEach(need => {
    if(need.lat && need.lng && need.status !== 'resolved') {
      const urgency = need.urgency || 'low';
      const urgencyLetter = urgency === 'high' ? 'H' : urgency === 'medium' ? 'M' : 'L';
      const iconMap = { medical: '🏥', food: '🍱', rescue: '🚒', shelter: '🏠', logistics: '🚛', labor: '⚒️', counseling: '🧠', engineering: '⚙️' };
      const icon = iconMap[need.skill] || '📍';
      const iconHtml = `
        <div class="map-marker ${urgency}" title="[${urgency.toUpperCase()}] ${need.title}">
          <span style="position:absolute;font-size:9px;top:50%;left:50%;transform:translate(-50%,-50%);line-height:1;">${icon}</span>
          <span style="position:absolute;font-size:6px;bottom:-2px;right:-2px;background:#000;color:#fff;padding:0 1px;border-radius:1px;font-weight:bold;border:0.5px solid #fff;">${urgencyLetter}</span>
        </div>`;
      const customIcon = L.divIcon({ html: iconHtml, className: '', iconSize: [20, 20], iconAnchor: [10, 10] });
      const marker = L.marker([need.lat, need.lng], { icon: customIcon }).addTo(mapInstance);
      marker.bindPopup(`<b>${icon} ${need.title}</b><br><span style="color:#555">📍 ${need.location}</span><br><span style="color:#888">Severity: ${need.urgency.toUpperCase()}</span>`);
      marker.on('click', () => {
        mapInstance.flyTo([need.lat, need.lng], 10, { duration: 1 });
        initAiMatch(need.id);
      });
      mapMarkers.push(marker);
    } else if (need.lat && need.lng && need.status === 'resolved') {
      const iconHtml = `<div class="map-marker resolved"><div class="core"></div></div>`;
      const customIcon = L.divIcon({ html: iconHtml, className: '', iconSize: [10, 10], iconAnchor: [5, 5] });
      const marker = L.marker([need.lat, need.lng], { icon: customIcon }).addTo(mapInstance);
      mapMarkers.push(marker);
    }
  });

  if(state.mapMode === 'predictive') {
    const predictivePoints = [
      { lat: 35.6895, lng: 139.6917, label: 'PREDICTED: Tokyo Infrastructure Overload' },
      { lat: -23.5505, lng: -46.6333, label: 'PREDICTED: Sao Paulo Supply Shortage' },
      { lat: 48.8566, lng: 2.3522, label: 'PREDICTED: Paris Traffic Gridlock' }
    ];
    predictivePoints.forEach(pt => {
      const pColor = '#b026ff';
      const pIcon = `<div class="cyber-marker predictive" style="border-color:${pColor};"><div style="background:${pColor};width:100%;height:100%;border-radius:50%;opacity:0.5;"></div></div>`;
      const pLIcon = L.divIcon({ html: pIcon, className: 'custom-leaflet-icon', iconSize: [30, 30], iconAnchor: [15, 15] });
      const pMarker = L.marker([pt.lat, pt.lng], { icon: pLIcon }).addTo(mapInstance);
      pMarker.bindPopup(`<b style="color:black">${pt.label}</b>`);
      mapMarkers.push(pMarker);
    });
    showToast('AI PREDICTION LAYER ENGAGED', 'success');
  }
}

export function flyToRegion(regionName) {
   if(!mapInstance) return;
   const target = state.needs.find(n => n.location.includes(regionName));
   if (target && target.lat) {
       mapInstance.flyTo([target.lat, target.lng], 6, { duration: 1.5 });
       const idx = state.needs.filter(n => n.lat && n.lng && n.status !== 'resolved').findIndex(n => n.id === target.id);
       if (idx !== -1 && mapMarkers[idx] && mapMarkers[idx]._icon) {
         mapMarkers[idx]._icon.classList.add('marker-focus');
         setTimeout(() => mapMarkers[idx]._icon.classList.remove('marker-focus'), 1500);
       }
   }
}
