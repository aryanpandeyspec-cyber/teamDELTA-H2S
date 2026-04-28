import { state, supabase } from './state.js';
import { geocodeLocation, analyzeCrisisWithGemini, analyzeResumeWithGemini } from './api.js';
import { showToast, navBtns } from './ui.js';
import { renderDashboard } from './renderer.js';

export function setupForms() {
  document.getElementById('need-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const submitBtn = e.target.querySelector('[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '⏳ PROCESSING...';

    try {
      const titleInput = document.getElementById('need-title').value;
      const descInput = document.getElementById('need-description').value;
      const locationInput = document.getElementById('need-location').value;
      
      showToast('SYSTEM: Geocoding location data...', 'success');
      const {lat, lng} = await geocodeLocation(locationInput);
      if(!lat || !lng) {
        showToast('WARNING: Geocode accuracy potentially degraded.', 'error');
      }
      
      showToast('GOOGLE_GEMINI: Analyzing crisis data for deployment path...', 'success');
      submitBtn.innerHTML = '🤖 AI ANALYZING...';
      const aiResult = await analyzeCrisisWithGemini(titleInput, descInput);
      
      if(aiResult.callAuthorities) {
         showToast('🚨 CRITICAL: AI determined severe emergency. Authorities notified!', 'error');
      } else if (aiResult.success) {
         showToast('GEMINI_AI: Intelligence routing matrix confirmed.', 'success');
      } else {
         showToast('WARNING: Google AI service currently unresponsive. Using local fallback.', 'error');
      }

      const newNeed = {
        id: 'n'+Date.now(),
        title: titleInput,
        description: descInput,
        urgency: document.getElementById('need-urgency').value,
        skill: document.getElementById('need-skill').value,
        location: locationInput,
        lat: lat,
        lng: lng,
        status: 'active',
        contacts: aiResult.contacts,
        authorities_dispatched: aiResult.callAuthorities,
        timestamp: new Date().toISOString(),
        aiExplanation: aiResult.aiExplanation
      };
      
      const { error } = await supabase.from('needs').insert([newNeed]);
      if(error) {
        showToast('DB ERROR: Failed to write to global ledger.', 'error');
        console.error(error);
        return;
      }

      if (!state.needs.find(n => n.id === newNeed.id)) {
        state.needs.push(newNeed);
      }
      document.getElementById('need-form').reset();
      showToast('✅ INCIDENT LOGGED: Anomaly registered in global grid. Redirecting to dashboard...');
      
      setTimeout(() => {
        if(navBtns.dashboard) navBtns.dashboard.click();
        renderDashboard();
      }, 800);
    } catch (err) {
      console.error('INCIDENT_REPORT_ERROR:', err);
      showToast('FAILED_TO_LOG_INCIDENT: ' + err.message + '. Please verify internet and try again.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });

  // Drag & Drop Resume Logic
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('vol-resume-file');
  const hiddenText = document.getElementById('vol-resume-text');
  const dropText = document.getElementById('drop-text');

  if(dropZone && fileInput) {
    dropZone.addEventListener('click', () => fileInput.click());

    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.style.background = 'rgba(0, 240, 255, 0.15)';
      dropZone.style.borderColor = '#fff';
    });

    dropZone.addEventListener('dragleave', (e) => {
      e.preventDefault();
      dropZone.style.background = 'rgba(0, 240, 255, 0.05)';
      dropZone.style.borderColor = 'var(--brand-cyan)';
    });

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.style.background = 'rgba(0, 240, 255, 0.05)';
      dropZone.style.borderColor = 'var(--brand-cyan)';
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        handleFile(e.dataTransfer.files[0]);
      }
    });

    fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files.length > 0) {
        handleFile(e.target.files[0]);
      }
    });

    async function handleFile(file) {
      if(file.type === "application/pdf") {
        dropText.innerHTML = `<span style="color:var(--brand-cyan);">Parsing PDF: ${file.name}...</span>`;
        try {
          if(!window.pdfjsLib) {
             showToast('ERROR: PDF Reader Library failed to load.', 'error');
             return;
          }
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
          
          const arrayBuffer = await file.arrayBuffer();
          const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          let fullText = "";
          
          // Loop through all pages
          for(let i = 1; i <= pdf.numPages; i++) {
             const page = await pdf.getPage(i);
             const textContent = await page.getTextContent();
             const pageStrings = textContent.items.map(item => item.str);
             fullText += pageStrings.join(" ") + "\n";
          }
          
          hiddenText.value = fullText;
          dropText.innerHTML = `<span style="color:var(--brand-cyan);">Loaded PDF: ${file.name}</span><br>AI is ready to process ${pdf.numPages} pages.`;
          showToast('DOCUMENT_PARSED: PDF successfully converted to tensor string.', 'success');
        } catch (err) {
          console.error(err);
          showToast('FILE ERROR: Corrupt or unreadable PDF.', 'error');
        }
      } 
      else if(file.type === "text/plain") {
        dropText.innerHTML = `<span style="color:var(--brand-cyan);">Loaded file: ${file.name}</span><br>AI is ready to process.`;
        const reader = new FileReader();
        reader.onload = function(e) {
          hiddenText.value = e.target.result;
        };
        reader.readAsText(file);
      } 
      else {
         showToast('FILE ERROR: Only .TXT and .PDF files are supported.', 'error');
      }
    }
  }

  document.getElementById('volunteer-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const submitBtn = e.target.querySelector('[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '⏳ REGISTERING...';

    try {
      const locInput = document.getElementById('vol-location').value;
      const skillInput = document.getElementById('vol-skill').value;
      const resumeInput = hiddenText.value || "Community volunteer eager to help.";
      
      showToast('SYSTEM: Verifying Node credentials and location...', 'success');
      const {lat, lng} = await geocodeLocation(locInput);
      
      showToast('GEMINI_AI: Analyzing node historical achievements...', 'success');
      submitBtn.innerHTML = '🤖 AI PROFILING...';
      const profile = await analyzeResumeWithGemini(skillInput, resumeInput);

      const newVol = {
        id: 'v'+Date.now(),
        name: document.getElementById('vol-name').value,
        contact: document.getElementById('vol-contact').value,
        skill: skillInput,
        location: locInput,
        lat: lat,
        lng: lng,
        availability: 'Available',
        bio: profile.bio,
        icon: profile.icon
      };
      
      const { error } = await supabase.from('volunteers').insert([newVol]);
      if(error) {
         showToast('DB ERROR: Node registration failed.', 'error');
         console.error(error);
         return;
      }

      if (!state.volunteers.find(v => v.id === newVol.id)) {
        state.volunteers.push(newVol);
      }
      document.getElementById('volunteer-form').reset();
      if(dropText) dropText.innerHTML = `Drag & Drop .TXT or .PDF Resume File Here<br>or Click to Browse`;
      hiddenText.value = "";
      showToast('✅ NODE REGISTERED: Welcome to the ResQ deployment roster! Redirecting to directory...');
      
      // Redirect to directory after short delay so user sees success toast
      setTimeout(() => {
        if(navBtns.directory) navBtns.directory.click();
      }, 1200);
    } catch (err) {
      console.error('VOLUNTEER_REG_ERROR:', err);
      showToast('REGISTRATION_FAILED: ' + err.message + '. Ensure all fields are valid and try again.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });
}
