import { state, supabase, supabaseUrl } from './state.js';
import { showToast, switchNav } from './ui.js';

export function setupAuth() {
  let isSignUp = false;
  let isForgotPass = false;
  const authHeader = document.getElementById('auth-header');
  const authSubmitBtn = document.getElementById('auth-submit-btn');
  const toggleAuthModeBtn = document.getElementById('toggle-auth-mode');
  const toggleForgotBtn = document.getElementById('toggle-forgot-mode');
  const passwordGroup = document.getElementById('password-group');
  const loginPassInput = document.getElementById('login-password');

  if(!authHeader) return;

  // Guest access — view-only mode, no account required
  const guestBtn = document.getElementById('guest-access-btn');
  if(guestBtn) {
    guestBtn.addEventListener('click', () => {
      showToast('GUEST_MODE: View-only access granted. Login to report incidents.', 'success');
      state.user = { email: 'guest@resq.io', isGuest: true };
      unlockDashboard(true);
    });
  }

  toggleAuthModeBtn.addEventListener('click', () => {
    isSignUp = !isSignUp;
    isForgotPass = false;
    passwordGroup.classList.remove('hidden');
    loginPassInput.required = true;
    
    if (isSignUp) {
      authHeader.innerHTML = 'REGISTER_NEW_NODE <span class="help-text" style="display:block; font-size:0.8rem; margin-top:0.5rem; color:var(--text-muted);">(Sign up account)</span>';
      authSubmitBtn.innerHTML = 'INITIALIZE_ACCOUNT <span class="help-text">(Sign Up)</span>';
      toggleAuthModeBtn.innerHTML = '[REVERT_TO_LOGIN] <span class="help-text">(Login)</span>';
    } else {
      authHeader.innerHTML = 'SECURE_UPLINK <span class="help-text" style="display:block; font-size:0.8rem; margin-top:0.5rem; color:var(--text-muted);">(Login to Dashboard)</span>';
      authSubmitBtn.innerHTML = 'ESTABLISH_CONNECTION <span class="help-text">(Login)</span>';
      toggleAuthModeBtn.innerHTML = '[CREATE_NEW_NODE] <span class="help-text">(Sign Up)</span>';
    }
  });

  toggleForgotBtn.addEventListener('click', () => {
    isForgotPass = !isForgotPass;
    if (isForgotPass) {
      isSignUp = false;
      passwordGroup.classList.add('hidden');
      loginPassInput.required = false;
      authHeader.innerHTML = 'OVERRIDE_CODE <span class="help-text" style="display:block; font-size:0.8rem; margin-top:0.5rem; color:var(--text-muted);">(Reset Password)</span>';
      authSubmitBtn.innerHTML = 'TRANSMIT_RESET_LINK <span class="help-text">(Send Email)</span>';
      toggleAuthModeBtn.innerHTML = '[REVERT_TO_LOGIN] <span class="help-text">(Cancel)</span>';
    } else {
      passwordGroup.classList.remove('hidden');
      loginPassInput.required = true;
      authHeader.innerHTML = 'SECURE_UPLINK <span class="help-text" style="display:block; font-size:0.8rem; margin-top:0.5rem; color:var(--text-muted);">(Login to Dashboard)</span>';
      authSubmitBtn.innerHTML = 'ESTABLISH_CONNECTION <span class="help-text">(Login)</span>';
      toggleAuthModeBtn.innerHTML = '[CREATE_NEW_NODE] <span class="help-text">(Sign Up)</span>';
    }
  });

  document.getElementById('login-form').addEventListener('submit', async e => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const pass = document.getElementById('login-password').value;
    
    authSubmitBtn.disabled = true;
    const originalText = authSubmitBtn.innerHTML;
    authSubmitBtn.innerHTML = '⚡ TRANSMITTING...';

    try {
      let data, error;
      if (isForgotPass) {
         const result = await supabase.auth.resetPasswordForEmail(email);
         if (result.error) {
           showToast('OVERRIDE_FAILED: ' + result.error.message + '. Check email formatting.', 'error');
         } else {
           showToast('TRANSMITTED: Reset coordinates sent to ' + email, 'success');
           toggleForgotBtn.click();
         }
         return;
      } else if (isSignUp) {
        const result = await supabase.auth.signUp({ email, password: pass });
        data = result.data;
        error = result.error;
      } else {
        const result = await supabase.auth.signInWithPassword({ email, password: pass });
        data = result.data;
        error = result.error;
      }

      if(error) {
        showToast('ACCESS_DENIED: ' + error.message + '. Verify credentials.', 'error');
      } else {
        if (isSignUp && !data.session) {
          showToast('NODE_STANDBY: Check your email to verify identity.', 'success');
        } else {
          state.user = data.user;
          showToast('UPLINK_ESTABLISHED: Welcome, node ' + data.user.email);
          unlockDashboard();
        }
      }
    } catch (err) {
      console.error('AUTH_CRITICAL_ERROR:', err);
      showToast('COMMS_FAILURE: Could not reach auth server. Check your connection.', 'error');
    } finally {
      authSubmitBtn.disabled = false;
      authSubmitBtn.innerHTML = originalText;
    }
  });
}

function unlockDashboard(isGuest = false) {
  document.getElementById('view-login').classList.add('hidden');
  document.getElementById('view-login').classList.remove('active');
  document.getElementById('main-header').classList.remove('hidden');

  if(isGuest) {
    // Hide write-action nav items for guests
    document.getElementById('nav-ingest').style.display = 'none';
    document.getElementById('nav-volunteer').style.display = 'none';
  }

  document.getElementById('nav-dashboard').click();
}
