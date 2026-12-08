import { canDelete } from './auth.js';
import { ADMIN_I18N, STORAGE_BUCKET, escapeHtml, supabase } from './config.js';

const LANG_KEY = 'omniflare-admin-lang';
const THEME_KEY = 'omniflare-theme';
const EMAIL_LANG_KEY = 'omniflare-admin-email-lang';
const ALLOWED_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/avif',
]);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

const SUN_SVG =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg>';
const MOON_SVG =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>';

export function getTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  } catch {
    return 'dark';
  }
}

export function applyTheme(theme) {
  const safe = theme === 'light' ? 'light' : 'dark';
  document.documentElement.classList.toggle('dark', safe === 'dark');
  try {
    window.localStorage.setItem(THEME_KEY, safe);
  } catch {}
  const btn = document.getElementById('theme-toggle-btn');
  if (btn) {
    const dict = getDict();
    const label = safe === 'dark' ? dict.themeToLight : dict.themeToDark;
    btn.innerHTML = safe === 'dark' ? SUN_SVG : MOON_SVG;
    btn.setAttribute('aria-label', label || 'Toggle theme');
    btn.setAttribute('title', label || 'Toggle theme');
  }
  return safe;
}

export function initThemeSwitcher() {
  applyTheme(getTheme());
  const btn = document.getElementById('theme-toggle-btn');
  btn?.addEventListener('click', () => {
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });
}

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
  applyTheme(getTheme());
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

// Safe CSV Export (UTF-8 BOM + RFC4180 quoting + formula injection neutralization)
function sanitizeCsvCell(value) {
  if (value === null || value === undefined) return '';
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportCsvRows(filename, headers, rows) {
  const dict = getDict();
  if (!Array.isArray(rows) || rows.length === 0) {
    showToast(dict.csvEmpty || 'No records to export.', 'info');
    return;
  }

  const lines = [
    headers.map((h) => sanitizeCsvCell(h)).join(','),
    ...rows.map((row) => row.map((cell) => sanitizeCsvCell(cell)).join(',')),
  ];
  const csvContent = `\uFEFF${lines.join('\r\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  showToast(dict.csvExported || 'CSV exported successfully.', 'success');
}

// =========================================================================
// MESSAGES SECTION (Mini-CRM: Statuses, Internal Notes, CSV Export)
// =========================================================================
let messagesCache = [];

function getFilteredMessages(statusFilter = 'all') {
  return statusFilter === 'all'
    ? messagesCache
    : messagesCache.filter((m) => (m.status || 'new') === statusFilter);
}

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
  const filtered = getFilteredMessages(statusFilter);

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="glass-card empty-state">${escapeHtml(dict.emptyMessages)}</div>`;
    return;
  }

  const statusLabelMap = {
    new: dict.msgNew,
    replied: dict.msgReplied,
    negotiation: dict.msgNegotiation,
    won: dict.msgWon,
    lost: dict.msgLost,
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
      const notesVal = msg.notes || '';
      const notesInputId = `crm-notes-${String(msg.id).replace(/[^a-zA-Z0-9_-]/g, '')}`;

      return `
        <article class="glass-card record-card ${isNew ? 'record-card-new' : ''}" data-msg-id="${escapeHtml(msg.id)}">
          <div class="record-card-header">
            <div>
              <h3 style="font-size:15px;display:flex;align-items:center;gap:8px">
                ${isNew ? '<span class="msg-unread-dot" aria-hidden="true"></span>' : ''}
                <span>${escapeHtml(msg.subject || 'No Subject')}</span>
              </h3>
              <p style="margin:4px 0 0;font-size:13px;color:var(--muted)">
                <strong style="color:var(--text)">${escapeHtml(msg.name)}</strong>
                &bull; <a href="mailto:${escapeHtml(msg.email)}" style="color:var(--accent-ink);text-decoration:none">${escapeHtml(msg.email)}</a>
                ${msg.phone ? `&bull; <a href="tel:${escapeHtml(msg.phone)}" style="color:var(--text);text-decoration:none" dir="ltr">${escapeHtml(msg.phone)}</a>` : ''}
                ${dateStr ? `&bull; <span>${escapeHtml(dateStr)}</span>` : ''}
              </p>
              ${
                msg.project_type || msg.budget
                  ? `<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px">
                      ${msg.project_type ? `<span class="badge badge-new">${escapeHtml(msg.project_type)}</span>` : ''}
                      ${msg.budget ? `<span class="badge badge-replied">${escapeHtml(msg.budget)}</span>` : ''}
                    </div>`
                  : ''
              }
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

          <div class="crm-notes-box">
            <div class="crm-notes-header">
              <label for="${escapeHtml(notesInputId)}" class="field-label" style="font-size:12px;color:var(--muted)">
                ${escapeHtml(dict.msgNotesLabel)}
              </label>
              <button type="button" class="btn btn-secondary btn-icon crm-save-note-btn" style="font-size:12px;min-height:30px;padding:0 12px">
                ${escapeHtml(dict.saveNote)}
              </button>
            </div>
            <textarea
              id="${escapeHtml(notesInputId)}"
              class="textarea crm-notes-input"
              placeholder="${escapeHtml(dict.msgNotesPlaceholder)}"
            >${escapeHtml(notesVal)}</textarea>
          </div>

          <div class="row-actions" style="justify-content:space-between">
            <div class="row-actions">
              <select class="select msg-status-select" style="width:auto;min-width:155px" aria-label="Message status">
                <option value="new" ${status === 'new' ? 'selected' : ''}>${escapeHtml(dict.msgNew)}</option>
                <option value="replied" ${status === 'replied' ? 'selected' : ''}>${escapeHtml(dict.msgReplied)}</option>
                <option value="negotiation" ${status === 'negotiation' ? 'selected' : ''}>${escapeHtml(dict.msgNegotiation)}</option>
                <option value="won" ${status === 'won' ? 'selected' : ''}>${escapeHtml(dict.msgWon)}</option>
                <option value="lost" ${status === 'lost' ? 'selected' : ''}>${escapeHtml(dict.msgLost)}</option>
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
    const noteInput = card.querySelector('.crm-notes-input');
    const saveNoteBtn = card.querySelector('.crm-save-note-btn');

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

    saveNoteBtn?.addEventListener('click', async () => {
      const notes = noteInput ? noteInput.value.trim() : '';
      saveNoteBtn.disabled = true;
      const { error } = await supabase
        .from('messages')
        .update({ notes })
        .eq('id', id);
      saveNoteBtn.disabled = false;
      if (error) {
        showToast(error.message, 'error');
        return;
      }
      const cached = messagesCache.find((m) => String(m.id) === String(id));
      if (cached) cached.notes = notes;
      showToast(dict.noteSaved || dict.savedSuccess, 'success');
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
  const exportBtn = document.getElementById('export-messages-csv');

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

  exportBtn?.addEventListener('click', () => {
    const statusFilter = filterEl ? filterEl.value : 'all';
    const filtered = getFilteredMessages(statusFilter);
    const today = new Date().toISOString().slice(0, 10);
    exportCsvRows(
      `omniflare-messages-${today}.csv`,
      [
        'ID',
        'Created At',
        'Status',
        'Name',
        'Email',
        'Phone / WhatsApp',
        'Project Type',
        'Budget',
        'Subject',
        'Message',
        'Internal Notes',
      ],
      filtered.map((m) => [
        m.id || '',
        m.created_at || '',
        m.status || 'new',
        m.name || '',
        m.email || '',
        m.phone || '',
        m.project_type || '',
        m.budget || '',
        m.subject || '',
        m.message || '',
        m.notes || '',
      ]),
    );
  });
}
