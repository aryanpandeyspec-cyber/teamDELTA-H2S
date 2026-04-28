import { createClient } from '@supabase/supabase-js';
import { communityNeeds, registeredVolunteers } from './mockData.js';

// Configuration
export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
export const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase = createClient(supabaseUrl, supabaseKey);
export const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;

// App State
export const state = {
  needs: [...communityNeeds],
  volunteers: [...registeredVolunteers],
  mapMode: 'live', // 'live' or 'predictive'
  user: null
};

export async function initDb() {
  try {
    const { data: needsData, error: needsErr } = await supabase.from('needs').select('*');
    if(!needsErr && needsData) {
      // Merge unique needs from DB
      needsData.forEach(dbNeed => {
        if(!state.needs.find(n => n.id === dbNeed.id)) state.needs.push(dbNeed);
      });
    }
    
    const { data: volData, error: volErr } = await supabase.from('volunteers').select('*');
    if(!volErr && volData) {
      // Merge unique volunteers from DB
      volData.forEach(dbVol => {
        if(!state.volunteers.find(v => v.id === dbVol.id)) state.volunteers.push(dbVol);
      });
    }
    
    return true;
  } catch (err) {
    console.error("Database connection failed", err);
    return false;
  }
}

export function setupRealtime(onNeedsChange, onVolunteersChange) {
  supabase
    .channel('public:needs')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'needs' }, payload => {
      console.log('Realtime change received for needs:', payload);
      if (payload.eventType === 'INSERT') {
        if (!state.needs.find(n => String(n.id) === String(payload.new.id))) {
          state.needs.push(payload.new);
        }
      } else if (payload.eventType === 'UPDATE') {
        const idx = state.needs.findIndex(n => String(n.id) === String(payload.new.id));
        if (idx > -1) {
          state.needs[idx] = payload.new;
        }
      } else if (payload.eventType === 'DELETE') {
        state.needs = state.needs.filter(n => String(n.id) !== String(payload.old.id));
      }
      if (onNeedsChange) onNeedsChange();
    })
    .subscribe();

  supabase
    .channel('public:volunteers')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'volunteers' }, payload => {
      console.log('Realtime change received for volunteers:', payload);
      if (payload.eventType === 'INSERT') {
        if (!state.volunteers.find(v => String(v.id) === String(payload.new.id))) {
          state.volunteers.push(payload.new);
        }
      } else if (payload.eventType === 'UPDATE') {
        const idx = state.volunteers.findIndex(v => String(v.id) === String(payload.new.id));
        if (idx > -1) {
          state.volunteers[idx] = payload.new;
        }
      } else if (payload.eventType === 'DELETE') {
        state.volunteers = state.volunteers.filter(v => String(v.id) !== String(payload.old.id));
      }
      if (onVolunteersChange) onVolunteersChange();
    })
    .subscribe();
}
