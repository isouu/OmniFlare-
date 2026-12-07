import { canDelete } from './auth.js';
import { ADMIN_I18N, STORAGE_BUCKET, escapeHtml, supabase } from './config.js';

const LANG_KEY = 'omniflare-admin-lang';
const EMAIL_LANG_KEY = 'omniflare-admin-email-lang';
const ALLOWED_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/avif',
]);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export function getLang() {
  try {
    const saved = window.localStorage.getItem(LANG_KEY);
    return saved === 'fr' || saved === 'ar' || saved === 'en' ? saved : 'en';
  } catch {
    return 'en';
  }
}

export function getEmailLang() {
  try {
    const saved = window.localStorage.getItem(EMAIL_LANG_KEY);
    return saved === 'fr' || saved === 'ar' || saved === 'en' ? saved : getLang();
  } catch {
    return getLang();
  }
}

export function setEmailLang(lang) {
  const safe = lang === 'fr' || lang === 'ar' ? lang : 'en';
  try {
    window.localStorage.setItem(EMAIL_LANG_KEY, safe);
  } catch {}
  return safe;
}

export function getDict(lang = getLang()) {
  return ADMIN_I18N[lang] || ADMIN_I18N.en;
}

export function applyLanguage(lang) {
  const safe = lang === 'fr' || lang === 'ar' ? lang : 'en';
  document.documentElement.lang = safe;
  document.documentElement.dir = safe === 'ar' ? 'rtl' : 'ltr';
  try {
    window.localStorage.setItem(LANG_KEY, safe);
  } catch {}

  const dict = getDict(safe);
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (dict[key]) el.setAttribute('placeholder', dict[key]);
  });
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    const active = btn.getAttribute('data-lang-btn') === safe;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  document.querySelectorAll('[data-lang-select]').forEach((sel) => {
    sel.value = safe;
  });
}

export function initLanguageSwitcher(onChange) {
  applyLanguage(getLang());
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-lang-btn');
      applyLanguage(next);
      if (typeof onChange === 'function') onChange(next);
    });
  });
  document.querySelectorAll('[data-lang-select]').forEach((sel) => {
    sel.addEventListener('change', () => {
      const next = sel.value;
      applyLanguage(next);
      if (typeof onChange === 'function') onChange(next);
    });
  });
}

// Toast Notifications
export function showToast(message, variant = 'success') {
  const stack = document.getElementById('toast-stack');
  if (!stack) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${variant}`;
  toast.setAttribute('role', 'status');

  const text = document.createElement('span');
  text.textContent = message;

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'btn-icon';
  closeBtn.style.background = 'transparent';
  closeBtn.style.border = '0';
  closeBtn.style.color = '#94a3b8';
  closeBtn.style.cursor = 'pointer';
  closeBtn.setAttribute('aria-label', 'Dismiss');
  closeBtn.textContent = '×';

  const remove = () => toast.remove();
  closeBtn.addEventListener('click', remove);

  toast.appendChild(text);
  toast.appendChild(closeBtn);
  stack.appendChild(toast);

  window.setTimeout(remove, 4000);
}

// Loading Skeletons
export function renderSkeletons(container, count = 4) {
  if (!container) return;
  const rows = Array.from({ length: count })
    .map(() => '<div class="skeleton skeleton-row" aria-hidden="true"></div>')
    .join('');
  container.innerHTML = rows;
}

// Keyboard-accessible Modal Manager (Focus trap + Esc + Restore focus)
const modalStack = [];

function getFocusable(root) {
  return Array.from(
    root.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((el) => el.offsetParent !== null);
}

export function openModal(modalEl, triggerEl = document.activeElement) {
  if (!modalEl) return;
  modalEl.classList.remove('hidden');
  modalEl.setAttribute('aria-hidden', 'false');
  modalStack.push({ modalEl, triggerEl });

  const focusable = getFocusable(modalEl);
  if (focusable[0]) {
    window.requestAnimationFrame(() => focusable[0].focus());
  }
}

export function closeModal(modalEl) {
  if (!modalEl) return;
  modalEl.classList.add('hidden');
  modalEl.setAttribute('aria-hidden', 'true');

  const idx = modalStack.findIndex((item) => item.modalEl === modalEl);
  if (idx !== -1) {
    const [entry] = modalStack.splice(idx, 1);
    if (entry.triggerEl && typeof entry.triggerEl.focus === 'function') {
      entry.triggerEl.focus();
    }
  }
}

document.addEventListener('keydown', (e) => {
  const top = modalStack[modalStack.length - 1];
  if (!top) return;

  if (e.key === 'Escape') {
    e.preventDefault();
    closeModal(top.modalEl);
    return;
  }

  if (e.key === 'Tab') {
    const focusable = getFocusable(top.modalEl);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

// Accessible Confirmation Modal
export function confirmDialog({ title, message, confirmText }) {
  return new Promise((resolve) => {
    const modal = document.getElementById('confirm-modal');
    const titleEl = document.getElementById('confirm-title');
    const msgEl = document.getElementById('confirm-message');
    const okBtn = document.getElementById('confirm-ok');
    const cancelBtn = document.getElementById('confirm-cancel');
    const closeBtn = document.getElementById('confirm-close');

    const dict = getDict();
    titleEl.textContent = title || dict.confirmDeleteTitle;
    msgEl.textContent = message || dict.confirmDeleteBody;
    okBtn.textContent = confirmText || dict.confirmDeleteBtn;

    const cleanup = (result) => {
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      closeBtn.removeEventListener('click', onCancel);
      modal.removeEventListener('click', onBackdrop);
      closeModal(modal);
      resolve(result);
    };

    const onOk = () => cleanup(true);
    const onCancel = () => cleanup(false);
    const onBackdrop = (e) => {
      if (e.target === modal) cleanup(false);
    };

    okBtn.addEventListener('click', onOk);
    cancelBtn.addEventListener('click', onCancel);
    closeBtn.addEventListener('click', onCancel);
    modal.addEventListener('click', onBackdrop);

    openModal(modal);
  });
}

// Browser Canvas WebP Compression + Strict File Validation + Upload to Supabase Bucket
export async function compressToWebP(file, maxWidth = 1600, quality = 0.82) {
  if (!file || !ALLOWED_IMAGE_MIMES.has(file.type)) {
    throw new Error('Please choose a PNG, JPG, WebP, GIF, or AVIF image.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Image exceeds the 10 MB size limit.');
  }
  const bitmap = await createImageBitmap(file);
  const scale = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('WebP compression failed.'))),
      'image/webp',
      quality,
    );
  });
  return blob;
}

export async function uploadWebPImage(file, folder = 'covers') {
  const webpBlob = await compressToWebP(file);
  const safeFolder = folder === 'gallery' ? 'gallery' : 'covers';
  const randomId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `${safeFolder}/${randomId}.webp`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, webpBlob, {
      contentType: 'image/webp',
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

// =========================================================================
// MESSAGES SECTION (Contact messages + selectable Admin Email Language)
// =========================================================================
let messagesCache = [];

function buildMailtoHref(msg, emailLang) {
  const emailDict = ADMIN_I18N[emailLang] || ADMIN_I18N.en;
  const subject = encodeURIComponent(`Re: ${msg.subject || 'OmniFlare Inquiry'}`);
  const body = encodeURIComponent(
    `${emailDict.emailGreeting} ${msg.name || ''},\n\n\n\n${emailDict.emailClosing}`,
  );
  return `mailto:${encodeURIComponent(msg.email || '')}?subject=${subject}&body=${body}`;
}

export async function loadMessages() {
  const listEl = document.getElementById('messages-list');
  const badgeEl = document.getElementById('messages-badge');
  const filterEl = document.getElementById('messages-filter');
  if (!listEl) return;

  renderSkeletons(listEl, 3);
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    listEl.innerHTML = `<div class="glass-card empty-state">${escapeHtml(error.message)}</div>`;
    showToast(error.message, 'error');
    return;
  }

  messagesCache = data || [];
  const newCount = messagesCache.filter((m) => (m.status || 'new') === 'new').length;
  if (badgeEl) {
    badgeEl.textContent = String(newCount);
    badgeEl.classList.toggle('hidden', newCount === 0);
  }
  const topbarBtn = document.getElementById('topbar-msg-btn');
  const topbarCount = document.getElementById('topbar-msg-count');
  if (topbarBtn && topbarCount) {
    topbarBtn.classList.toggle('has-unread', newCount > 0);
    topbarCount.textContent = newCount > 99 ? '99+' : String(newCount);
    topbarCount.classList.toggle('hidden', newCount === 0);
    const dict = getDict();
    const label = newCount > 0 ? `${dict.statNewMessages}: ${newCount}` : dict.navMessages;
    topbarBtn.setAttribute('aria-label', label);
    topbarBtn.setAttribute('title', label);
  }
  const statNew = document.getElementById('stat-messages-new');
  if (statNew) statNew.textContent = String(newCount);

  renderMessages(filterEl ? filterEl.value : 'all');
}

function renderMessages(statusFilter = 'all') {
  const listEl = document.getElementById('messages-list');
  if (!listEl) return;

  const dict = getDict();
  const allowDelete = canDelete();
  const emailLang = document.getElementById('email-lang-select')?.value || getEmailLang();
  const filtered =
    statusFilter === 'all'
      ? messagesCache
      : messagesCache.filter((m) => (m.status || 'new') === statusFilter);

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="glass-card empty-state">${escapeHtml(dict.emptyMessages)}</div>`;
    return;
  }

  const statusLabelMap = {
    new: dict.msgNew,
    replied: dict.msgReplied,
    archived: dict.msgArchived,
  };

  listEl.innerHTML = filtered
    .map((msg) => {
      const status = msg.status || 'new';
      const isNew = status === 'new';
      const statusLabel = statusLabelMap[status] || status;
      const dateStr = msg.created_at
        ? new Date(msg.created_at).toLocaleString()
        : '';
      const mailHref = buildMailtoHref(msg, emailLang);

      return `
        <article class="glass-card record-card ${isNew ? 'record-card-new' : ''}" data-msg-id="${escapeHtml(msg.id)}">
          <div class="record-card-header">
            <div>
              <h3 style="font-size:15px;display:flex;align-items:center;gap:8px">
                ${isNew ? '<span class="msg-unread-dot" aria-hidden="true"></span>' : ''}
                <span>${escapeHtml(msg.subject || 'No Subject')}</span>
              </h3>
              <p style="margin:4px 0 0;font-size:13px;color:#94a3b8">
                <strong style="color:#f8fafc">${escapeHtml(msg.name)}</strong>
                &bull; <a href="mailto:${escapeHtml(msg.email)}" style="color:#39ff14;text-decoration:none">${escapeHtml(msg.email)}</a>
                ${dateStr ? `&bull; <span>${escapeHtml(dateStr)}</span>` : ''}
              </p>
            </div>
            <span class="badge badge-${escapeHtml(status)}" style="gap:5px">
              ${
                isNew
                  ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>'
                  : ''
              }
              <span>${escapeHtml(statusLabel)}</span>
            </span>
          </div>
          <p class="record-body" style="margin:0">${escapeHtml(msg.message)}</p>
          <div class="row-actions" style="justify-content:space-between">
            <div class="row-actions">
              <select class="select msg-status-select" style="width:auto;min-width:140px" aria-label="Message status">
                <option value="new" ${status === 'new' ? 'selected' : ''}>${escapeHtml(dict.msgNew)}</option>
                <option value="replied" ${status === 'replied' ? 'selected' : ''}>${escapeHtml(dict.msgReplied)}</option>
                <option value="archived" ${status === 'archived' ? 'selected' : ''}>${escapeHtml(dict.msgArchived)}</option>
              </select>
              <a
                href="${escapeHtml(mailHref)}"
                class="btn btn-secondary btn-icon msg-reply-link"
              >
                ${escapeHtml(dict.replyEmail)} (${escapeHtml(emailLang.toUpperCase())})
              </a>
            </div>
            ${
              allowDelete
                ? `<button type="button" class="btn btn-danger btn-icon msg-delete-btn">${escapeHtml(dict.delete)}</button>`
                : ''
            }
          </div>
        </article>
      `;
    })
    .join('');

  listEl.querySelectorAll('[data-msg-id]').forEach((card) => {
    const id = card.getAttribute('data-msg-id');
    const select = card.querySelector('.msg-status-select');
    const delBtn = card.querySelector('.msg-delete-btn');

    select.addEventListener('change', async () => {
      const nextStatus = select.value;
      const { error } = await supabase
        .from('messages')
        .update({ status: nextStatus })
        .eq('id', id);
      if (error) {
        showToast(error.message, 'error');
        return;
      }
      showToast(dict.savedSuccess, 'success');
      loadMessages();
    });

    delBtn?.addEventListener('click', async () => {
      if (!canDelete()) {
        showToast(getDict().roleRestricted, 'error');
        return;
      }
      const confirmed = await confirmDialog({});
      if (!confirmed) return;
      const { error } = await supabase.from('messages').delete().eq('id', id);
      if (error) {
        showToast(error.message, 'error');
        return;
      }
      showToast(dict.deletedSuccess, 'success');
      loadMessages();
    });
  });
}

export function initMessagesSection() {
  const filterEl = document.getElementById('messages-filter');
  const emailLangEl = document.getElementById('email-lang-select');

  if (emailLangEl) {
    emailLangEl.value = getEmailLang();
    emailLangEl.addEventListener('change', () => {
      setEmailLang(emailLangEl.value);
      renderMessages(filterEl ? filterEl.value : 'all');
    });
  }

  if (filterEl) {
    filterEl.addEventListener('change', () => renderMessages(filterEl.value));
  }
}
