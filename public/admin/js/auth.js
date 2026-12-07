import { supabase } from './config.js';
import { getDict, initLanguageSwitcher, showToast } from './ui.js';

const ALLOWED_ROLES = new Set(['admin', 'editor']);
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 30000;

let currentAdminRole = null;
let authListenerBound = false;

export function getAdminRole() {
  return currentAdminRole;
}

export function canDelete() {
  return currentAdminRole === 'admin';
}

async function fetchAdminRecord(userId) {
  if (!userId) return null;
  const { data, error } = await supabase
    .from('admins')
    .select('user_id, role')
    .eq('user_id', userId)
    .maybeSingle();

  if (error || !data) return null;
  const role = String(data.role || 'admin').toLowerCase();
  if (!ALLOWED_ROLES.has(role)) return null;
  return { user_id: data.user_id, role };
}

export async function requireAdmin() {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error || !session || !session.user) {
    currentAdminRole = null;
    window.location.replace('./login.html');
    return null;
  }

  const adminRecord = await fetchAdminRecord(session.user.id);
  if (!adminRecord) {
    currentAdminRole = null;
    await supabase.auth.signOut();
    window.location.replace('./login.html?reason=unauthorized');
    return null;
  }

  currentAdminRole = adminRecord.role;

  if (!authListenerBound) {
    authListenerBound = true;
    supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'SIGNED_OUT' || !nextSession?.user) {
        currentAdminRole = null;
        window.location.replace('./login.html');
      }
    });
  }

  return { session, role: adminRecord.role };
}

export async function logout() {
  currentAdminRole = null;
  await supabase.auth.signOut();
  window.location.replace('./login.html');
}

export async function initLoginPage() {
  initLanguageSwitcher();

  const form = document.getElementById('login-form');
  const errorBox = document.getElementById('login-error');
  const submitBtn = document.getElementById('login-submit');
  if (!form) return;

  const params = new URLSearchParams(window.location.search);
  if (params.get('reason') === 'unauthorized' && errorBox) {
    errorBox.textContent = getDict().authNotAdmin;
    errorBox.classList.remove('hidden');
  }

  // If already logged in with a verified admin/editor role, redirect straight to dashboard
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (session?.user) {
    const record = await fetchAdminRecord(session.user.id);
    if (record) {
      window.location.replace('./index.html');
      return;
    }
    await supabase.auth.signOut();
  }

  let failedAttempts = 0;
  let lockedUntil = 0;

  const showError = (msg) => {
    if (!errorBox) return;
    errorBox.textContent = msg;
    errorBox.classList.remove('hidden');
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const dict = getDict();
    if (errorBox) errorBox.classList.add('hidden');

    if (Date.now() < lockedUntil) {
      const waitSec = Math.ceil((lockedUntil - Date.now()) / 1000);
      showError(`${dict.authRateLimited} (${waitSec}s)`);
      return;
    }

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    if (!email || !password) {
      showError(dict.authRequired);
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = dict.signingIn;

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data?.user) {
        failedAttempts += 1;
        if (failedAttempts >= MAX_ATTEMPTS) {
          lockedUntil = Date.now() + LOCKOUT_MS;
          failedAttempts = 0;
          showError(dict.authRateLimited);
        } else {
          showError(dict.authInvalid);
        }
        return;
      }

      const record = await fetchAdminRecord(data.user.id);
      if (!record) {
        await supabase.auth.signOut();
        showError(dict.authNotAdmin);
        return;
      }

      failedAttempts = 0;
      showToast(dict.signIn, 'success');
      window.location.replace('./index.html');
    } catch {
      showError(dict.authInvalid);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = getDict().signIn;
    }
  });
}
