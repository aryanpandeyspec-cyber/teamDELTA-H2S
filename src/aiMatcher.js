import { state } from './state.js';
import { showToast } from './ui.js';

let scanInterval = null;
let typingTimeout = null;

function ensureModal() {
  let modal = document.getElementById('matching-modal');

  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'matching-modal';
    modal.className = 'modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'modal-title');
    document.body.appendChild(modal);

    // Global escape key listener for modal
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) {
        modal.querySelector('#close-modal-btn').click();
      }
    });
  }

  // Always enforce highest z-index (especially important when triggered from map)
  modal.style.zIndex = '99999';

  // Always rebuild content — guarantees content exists after hot-reload or repeat calls
  modal.innerHTML = `
    <div style="max-width:700px; width:90%; position:relative; background:#0a0a0f; border:1px solid #00f0ff; padding:2rem; border-radius:4px; box-shadow:0 0 30px rgba(0,240,255,0.3);">
      <button id="close-modal-btn" aria-label="Close Modal" style="position:absolute; top:1rem; right:1rem; background:transparent; border:1px solid #ff003c; color:#ff003c; font-family:'Share Tech Mono',monospace; padding:0.2rem 0.6rem; cursor:pointer; font-size:0.9rem;">[X] CLOSE</button>

      <div id="scanner-view">
        <h2 id="modal-title" style="color:#00f0ff; letter-spacing:3px; margin-bottom:1.5rem; font-size:1.4rem; font-family:'Share Tech Mono',monospace;">AI_MATCH_PROTOCOL</h2>
        <div style="border:1px solid rgba(0,240,255,0.2); padding:1.5rem; background:rgba(0,0,0,0.5);">
          <div style="color:#ff003c; margin-bottom:0.5rem; font-family:'Share Tech Mono',monospace;">&gt; SCANNING_VOLUNTEER_DATABASE...</div>
          <div id="ai-typing-text" style="color:#00f0ff; min-height:1.4em; font-family:'Share Tech Mono',monospace;"></div>
          <div style="margin-top:1.2rem; height:3px; background:rgba(0,240,255,0.1); overflow:hidden; border-radius:2px;">
            <div style="height:100%; width:40%; background:#00f0ff; box-shadow:0 0 10px #00f0ff; animation:scanBar 1.2s ease-in-out infinite;"></div>
          </div>
        </div>
      </div>

      <div id="results-view" class="hidden">
        <h2 style="color:#00f0ff; letter-spacing:3px; margin-bottom:0.75rem; font-size:1.4rem; font-family:'Share Tech Mono',monospace;">MATCH_RESULTS</h2>
        <div id="match-target-details" style="color:#94a3b8; font-size:0.85rem; margin-bottom:1rem; padding:0.5rem 0.75rem; border-left:3px solid #ff003c; background:rgba(255,0,60,0.05);"></div>
        <div style="background:rgba(0,0,0,0.5); border:1px solid rgba(0,240,255,0.15); padding:1rem; margin-bottom:1rem; min-height:60px; border-radius:4px;">
          <div style="font-size:0.65rem; color:#00f0ff; letter-spacing:2px; margin-bottom:0.5rem; font-family:'Share Tech Mono',monospace;">GEMINI_AI_RATIONALE</div>
          <div id="ai-explanation-box" style="font-size:0.82rem; color:#cbd5e1; line-height:1.6;"></div>
        </div>
        <div style="font-size:0.7rem; color:#00f0ff; letter-spacing:1px; margin-bottom:0.75rem; font-family:'Share Tech Mono',monospace; border-bottom:1px solid rgba(0,240,255,0.1); padding-bottom:0.4rem;">TOP_MATCHED_NODES</div>
        <div id="volunteers-list" style="display:flex; flex-direction:column; gap:0.75rem;"></div>
      </div>
    </div>
  `;

  // Always reattach close button after rebuilding innerHTML
  modal.querySelector('#close-modal-btn').onclick = () => {
    modal.classList.remove('active');
    modal.classList.add('hidden');
    if (scanInterval) clearInterval(scanInterval);
    if (typingTimeout) clearTimeout(typingTimeout);
  };

  return modal;
}

export function initAiMatch(needId) {
  console.log("🧠 [DEBUG] initAiMatch called for ID:", needId);
  try {
    const modal = ensureModal();
    const scannerView = modal.querySelector('#scanner-view');
    const resultsView = modal.querySelector('#results-view');
    const aiTypingText = modal.querySelector('#ai-typing-text');

    const target = state.needs.find(n => String(n.id) === String(needId));
    if (!target) {
      console.error("❌ [DEBUG] Target not found for ID:", needId);
      showToast("Target not found", "error");
      return;
    }

    console.log("✅ [DEBUG] Target found! Showing modal...");

    // Class-based toggle — no inline style conflicts
    modal.classList.remove('hidden');
    modal.classList.add('active');
    scannerView.classList.remove('hidden');
    resultsView.classList.add('hidden');

    if (scanInterval) clearInterval(scanInterval);

    const texts = [
      "Uplinking neural net...",
      "Bypassing geo-firewall...",
      "Predicting optimal nodes...",
      "Validating skill vectors...",
      "Finalizing deployment roster..."
    ];

    let i = 0;
    aiTypingText.textContent = texts[0];

    scanInterval = setInterval(() => {
      i++;
      if (texts[i]) {
        aiTypingText.textContent = texts[i];
      } else {
        clearInterval(scanInterval);
        scanInterval = null;
        showMatchResults(modal, target);
      }
    }, 500);

  } catch (err) {
    console.error('AI_MATCH_ENGINE_ERROR:', err);
    showToast("AI_MATCH_FAILED: " + err.message + ". Try clearing filters or refreshing.", "error");
  }
}

function showMatchResults(modal, target) {
  const scannerView = modal.querySelector('#scanner-view');
  const resultsView = modal.querySelector('#results-view');
  const explanationBox = modal.querySelector('#ai-explanation-box');
  const matchDetails = modal.querySelector('#match-target-details');
  const list = modal.querySelector('#volunteers-list');

  scannerView.classList.add('hidden');
  resultsView.classList.remove('hidden');

  if (typingTimeout) clearTimeout(typingTimeout);
  explanationBox.innerHTML = '';

  let i = 0;
  const text = target.aiExplanation || "AI routing optimized. Volunteers selected based on skill compatibility, geographic proximity, and real-time availability index.";

  function typeWriter() {
    if (i < text.length) {
      explanationBox.innerHTML += text[i];
      i++;
      typingTimeout = setTimeout(typeWriter, 15);
    }
  }
  typeWriter();

  matchDetails.innerHTML = `<strong>${target.icon || '📍'} ${target.title}</strong> &nbsp;|&nbsp; SKILL: ${target.skill.toUpperCase()} &nbsp;|&nbsp; URGENCY: ${target.urgency.toUpperCase()}`;

  const matches = state.volunteers.map(vol => {
    let score = vol.skill === target.skill ? 85 : 10;

    if (target.lat && vol.lat) {
      const dist = Math.sqrt(
        (target.lat - vol.lat) ** 2 +
        (target.lng - vol.lng) ** 2
      );
      if (dist < 0.05) score += 14;
      else if (dist < 5) score += 7;
    }

    if (vol.availability === 'Available') score += 5;
    return { ...vol, matchScore: Math.min(score, 99) };
  })
    .filter(m => m.matchScore > 50)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 5);

  list.innerHTML = '';

  if (matches.length === 0) {
    list.innerHTML = `<div style="color:#94a3b8; font-size:0.85rem; padding:1rem; text-align:center;">No available volunteers matched for this skill category.</div>`;
    return;
  }

  matches.forEach(m => {
    const el = document.createElement('div');
    el.style.cssText = 'background:rgba(0,0,0,0.4); border:1px solid rgba(0,240,255,0.15); padding:0.85rem 1rem; border-radius:4px; display:flex; flex-direction:column; gap:0.6rem;';

    const contactDisplay = m.contact
      ? `<a href="mailto:${m.contact}" style="color:#00f0ff; text-decoration:none; font-size:0.78rem;">✉️ ${m.contact}</a>`
      : `<span style="color:#64748b; font-size:0.78rem;">No contact info</span>`;

    el.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div>
          <div style="color:#e2e8f0; font-family:'Share Tech Mono',monospace; font-size:0.92rem;">${m.icon || '👤'} ${m.name}</div>
          <div style="color:#64748b; font-size:0.75rem; margin-top:0.2rem;">📍 ${m.location} &nbsp;|&nbsp; ${m.skill.toUpperCase()}</div>
        </div>
        <div style="color:#00f0ff; font-family:'Share Tech Mono',monospace; font-weight:bold; font-size:1.3rem; text-shadow:0 0 10px rgba(0,240,255,0.6);">${m.matchScore}%</div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid rgba(255,255,255,0.06); padding-top:0.5rem;">
        <div>${contactDisplay}</div>
        <button class="deploy-btn" data-name="${m.name}" aria-label="Deploy ${m.name}" style="
          background: transparent;
          border: 1px solid #00f0ff;
          color: #00f0ff;
          font-family: 'Share Tech Mono', monospace;
          font-size: 0.78rem;
          padding: 0.3rem 0.8rem;
          cursor: pointer;
          letter-spacing: 1px;
          transition: all 0.2s;
        ">⚡ DEPLOY</button>
      </div>
    `;

    // Deploy button logic
    el.querySelector('.deploy-btn').addEventListener('click', function() {
      this.textContent = '✅ DEPLOYED';
      this.style.borderColor = '#4ade80';
      this.style.color = '#4ade80';
      this.disabled = true;
      showToast(`DEPLOYED: ${m.name} dispatched to incident.`, 'success');
    });

    list.appendChild(el);
  });
}

export function closeModal() {
  const modal = document.getElementById('matching-modal');
  if (modal) {
    modal.classList.remove('active');
    modal.classList.add('hidden');
  }
}