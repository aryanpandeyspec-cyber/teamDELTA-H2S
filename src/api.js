import { geminiKey } from './state.js';

export async function geocodeLocation(locationStr) {
  let lat = Math.random() * 140 - 70;
  let lng = Math.random() * 360 - 180;
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(locationStr)}&format=json&limit=1`);
    const json = await res.json();
    if(json && json.length > 0) {
      lat = parseFloat(json[0].lat);
      lng = parseFloat(json[0].lon);
      return { lat, lng, success: true };
    }
  } catch(err) {
    console.warn('Geocode error', err);
  }
  return { lat, lng, success: false }; // fallback
}

export async function analyzeCrisisWithGemini(title, desc) {
  let aiExplanation = "New real-time reported incident. Gemini AI suggests rapid asset allocation to stabilize the local node.";
  let contacts = [];
  let callAuthorities = false;
  
  try {
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`;
    const systemPrompt = "You are an AI crisis router for the ResQ project. Analyze the incident. You MUST return exactly a JSON object with: 1. `explanation` (1 paragraph rationale of the deployment priority). 2. `contacts` (array of 2 objects: [{name:'Service Name', number:'911'}]). 3. `call_authorities` (boolean, true ONLY if severe emergency like active fire, severe bleeding, or structural collapse requiring immediate state intervention).";
    
    const geminiRes = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: `${systemPrompt}\n\nINCIDENT_TITLE: ${title}\nINCIDENT_DESC: ${desc}\n\nReturn JSON ONLY.` }]
        }],
        generationConfig: { response_mime_type: "application/json" }
      })
    });
    
    const data = await geminiRes.json();
    if(data.candidates && data.candidates[0].content.parts[0].text) {
       const parsed = JSON.parse(data.candidates[0].content.parts[0].text);
       aiExplanation = parsed.explanation || aiExplanation;
       contacts = parsed.contacts || [];
       callAuthorities = parsed.call_authorities || false;
       return { success: true, aiExplanation, contacts, callAuthorities };
    }
  } catch(err) { 
    console.error("Gemini Analysis Failed fallback to default.", err); 
    // Not importing showToast here to avoid circular dependency if api.js is used by ui.js, 
    // but in this project ui.js is safe. Actually, better to just log and let forms.js handle it.
    // forms.js already has a check for aiResult.success.
  }
  
  return { success: false, aiExplanation, contacts, callAuthorities };
}

export async function analyzeResumeWithGemini(skill, resumeText) {
  // Default fallbacks based on skill
  let bio = "Registered community volunteer ready for deployment.";
  let icon = "👤";
  
  if(skill === 'medical') icon = "🩺";
  else if(skill === 'logistics') icon = "🚛";
  else if(skill === 'labor') icon = "🪓";
  else if(skill === 'counseling') icon = "🧠";
  else if(skill === 'engineering') icon = "⚙️";

  try {
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`;
    const systemPrompt = `You are a profile generator for emergency volunteers. Analyze the submitted achievements/resume and their requested skill category. 
You MUST return a JSON object with: 
1. \`bio\` (A punchy, professional 2-sentence summary of their capability and readiness).
2. \`icon\` (A single relevant emoji representing their exact specialty).`;
    
    const res = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: `${systemPrompt}\n\nSKILL_CATEGORY: ${skill}\nRESUME/ACHIEVEMENTS: ${resumeText}\n\nReturn JSON ONLY.` }]
        }],
        generationConfig: { response_mime_type: "application/json" }
      })
    });
    
    const data = await res.json();
    if(data.candidates && data.candidates[0].content.parts[0].text) {
       const parsed = JSON.parse(data.candidates[0].content.parts[0].text);
       return { success: true, bio: parsed.bio || bio, icon: parsed.icon || icon };
    }
  } catch(err) {
    console.error("Gemini Resume Parsing Failed.", err);
  }
  return { success: false, bio, icon };
}
