import { canDelete } from './auth.js';
import { escapeHtml, sanitizeUrl, supabase } from './config.js';
import {
  closeModal,
  confirmDialog,
  getDict,
  getLang,
  openModal,
  renderSkeletons,
  showToast,
  uploadWebPImage,
} from './ui.js';

let projectsCache = [];
let draggedProjectId = null;
const expandedProjects = new Set();
const PAGE_STEP = 6;
let visibleLimit = PAGE_STEP;

// Modal transient state
let activeLocale = 'en';
let localeBuffer = {
  title: { en: '', fr: '', ar: '' },
  description: { en: '', fr: '', ar: '' },
};
let galleryBuffer = [];
let tagsBuffer = [];

function normalizeLocalized(val) {
  let parsed = val;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (trimmed.startsWith('{')) {
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        parsed = val;
      }
    }
  }

  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    return {
      en: typeof parsed.en === 'string' ? parsed.en : '',
      fr: typeof parsed.fr === 'string' ? parsed.fr : '',
      ar: typeof parsed.ar === 'string' ? parsed.ar : '',
    };
  }
  if (typeof parsed === 'string') {
    return { en: parsed, fr: '', ar: '' };
  }
  return { en: '', fr: '', ar: '' };
}

function getLocalizedText(jsonObj, lang = getLang()) {
  const norm = normalizeLocalized(jsonObj);
  return norm[lang] || norm.en || norm.fr || norm.ar || '';
}

function getCategoryLabel(category, dict) {
  switch (category) {
    case 'ai':
      return dict.catAi || 'AI';
    case 'mobile':
      return dict.catMobile || 'Mobile';
    case 'desktop':
      return dict.catDesktop || 'Desktop App';
    case 'design':
      return dict.catDesign || 'Design';
    default:
      return dict.catWeb || 'Web';
  }
}

function updateProjectStats() {
  const totalEl = document.getElementById('stat-projects-total');
  const publishedEl = document.getElementById('stat-projects-published');
  const draftEl = document.getElementById('stat-projects-draft');
  if (totalEl) totalEl.textContent = String(projectsCache.length);
  if (publishedEl) {
    const count = projectsCache.filter((p) => p.status === 'published').length;
    publishedEl.textContent = String(count);
  }
  if (draftEl) {
    const count = projectsCache.filter((p) => p.status === 'draft').length;
    draftEl.textContent = String(count);
  }
}

export async function loadProjects() {
  const listEl = document.getElementById('projects-list');
  if (!listEl) return;

  renderSkeletons(listEl, 4);
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    listEl.innerHTML = `<div class="glass-card empty-state">${escapeHtml(error.message)}</div>`;
    showToast(error.message, 'error');
    return;
  }

  projectsCache = (Array.isArray(data) ? data : []).map((item, idx) => ({
    ...item,
    serialIndex: idx + 1,
  }));
  updateProjectStats();
  renderProjects();
}

function getFilteredProjects() {
  const searchVal = (document.getElementById('projects-search')?.value || '').trim().toLowerCase();
  const statusVal = document.getElementById('projects-filter-status')?.value || 'all';
  const categoryVal = document.getElementById('projects-filter-category')?.value || 'all';

  return projectsCache.filter((proj) => {
    if (statusVal !== 'all' && proj.status !== statusVal) return false;
    if (categoryVal !== 'all' && proj.category !== categoryVal) return false;

    if (!searchVal) return true;
    const titleNorm = normalizeLocalized(proj.title);
    const descNorm = normalizeLocalized(proj.description);
    const tags = Array.isArray(proj.tags) ? proj.tags.join(' ') : '';
    const idxNum = String(proj.serialIndex ?? '');
    const idxPadded = idxNum.padStart(2, '0');
    const haystack = [
      idxNum,
      idxPadded,
      `#${idxNum}`,
      `#${idxPadded}`,
      titleNorm.en,
      titleNorm.fr,
      titleNorm.ar,
      descNorm.en,
      descNorm.fr,
      descNorm.ar,
      proj.category || '',
      proj.category === 'desktop' ? 'desktop app' : '',
      tags,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(searchVal);
  });
}

async function persistProjectOrder(nextList) {
  projectsCache = nextList.map((item, idx) => ({
    ...item,
    sort_order: idx,
    serialIndex: idx + 1,
  }));
  renderProjects();

  try {
    const updates = projectsCache.map((item) =>
      supabase.from('projects').update({ sort_order: item.sort_order }).eq('id', item.id),
    );
    const results = await Promise.all(updates);
    const failed = results.find((r) => r.error);
    if (failed?.error) throw failed.error;
    showToast(getDict().reorderedSuccess, 'success');
  } catch (err) {
    showToast(err.message || 'Failed to save order.', 'error');
    loadProjects();
  }
}

function moveProject(sourceId, targetId) {
  if (!sourceId || !targetId || String(sourceId) === String(targetId)) return;
  const fromIdx = projectsCache.findIndex((p) => String(p.id) === String(sourceId));
  const toIdx = projectsCache.findIndex((p) => String(p.id) === String(targetId));
  if (fromIdx === -1 || toIdx === -1) return;

  const copy = [...projectsCache];
  const [moved] = copy.splice(fromIdx, 1);
  copy.splice(toIdx, 0, moved);
  persistProjectOrder(copy);
}

function nudgeProject(id, delta) {
  const filtered = getFilteredProjects();
  const filteredIdx = filtered.findIndex((p) => String(p.id) === String(id));
  const targetFiltered = filtered[filteredIdx + delta];
  if (!targetFiltered) return;
  moveProject(id, targetFiltered.id);
}

export function renderProjects() {
  const listEl = document.getElementById('projects-list');
  if (!listEl) return;

  const dict = getDict();
  const lang = getLang();
  const filtered = getFilteredProjects();

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="glass-card empty-state">${escapeHtml(dict.emptyProjects)}</div>`;
    return;
  }

  const visibleItems = filtered.slice(0, visibleLimit);
  const remainingCount = Math.max(0, filtered.length - visibleItems.length);

  const cardsHtml = visibleItems
    .map((proj, index) => {
      const idStr = String(proj.id);
      const isExpanded = expandedProjects.has(idStr);
      const title = getLocalizedText(proj.title, lang) || 'Untitled';
      const desc = getLocalizedText(proj.description, lang);
      const safeCover = sanitizeUrl(proj.cover_url);
      const safeLive = sanitizeUrl(proj.live_url);
      const safeRepo = sanitizeUrl(proj.repo_url);
      const status = proj.status || 'draft';
      const category = proj.category || 'web';
      const categoryLabel = getCategoryLabel(category, dict);
      const tags = Array.isArray(proj.tags) ? proj.tags : [];
      const serialText = `#${String(proj.serialIndex ?? index + 1).padStart(2, '0')}`;

      const statusLabel =
        status === 'published'
          ? dict.statusPublished
          : status === 'hidden'
            ? dict.statusHidden
            : dict.statusDraft;

      return `
        <article
          class="glass-card project-row"
          draggable="true"
          data-project-id="${escapeHtml(proj.id)}"
        >
          <div class="project-card-top">
            <div class="project-card-badges">
              <span class="index-badge" title="Index ${escapeHtml(serialText)}">${escapeHtml(serialText)}</span>
              <span class="badge badge-${escapeHtml(status)}">${escapeHtml(statusLabel)}</span>
              <span class="badge badge-archived">${escapeHtml(categoryLabel)}</span>
              ${proj.featured ? `<span class="badge badge-featured">${escapeHtml(dict.featured)}</span>` : ''}
            </div>
            <button
              type="button"
              class="drag-handle"
              aria-label="Drag to reorder ${escapeHtml(title)}"
              title="${escapeHtml(dict.dragHint)}"
            >&#8942;&#8942;</button>
          </div>

          <div class="project-row-main">
            <div style="min-width:0;display:flex;flex-direction:column;gap:10px">
              <div class="project-head">
                ${
                  safeCover
                    ? `<img class="project-thumb" src="${escapeHtml(safeCover)}" alt="${escapeHtml(title)}">`
                    : `<div class="project-thumb project-thumb-empty">No Img</div>`
                }
                <div style="min-width:0;flex:1">
                  <div class="project-title">${escapeHtml(title)}</div>
                  <div class="project-meta project-desktop-tags">
                    <span class="index-badge" title="Index ${escapeHtml(serialText)}">${escapeHtml(serialText)}</span>
                    <span class="badge badge-${escapeHtml(status)}">${escapeHtml(statusLabel)}</span>
                    <span class="badge badge-archived">${escapeHtml(categoryLabel)}</span>
                    ${proj.featured ? `<span class="badge badge-featured">${escapeHtml(dict.featured)}</span>` : ''}
                    ${tags
                      .slice(0, 4)
                      .map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`)
                      .join('')}
                    ${tags.length > 4 ? `<span class="tag-chip">+${tags.length - 4}</span>` : ''}
                  </div>
                </div>
              </div>

              <button
                type="button"
                class="btn btn-secondary project-more-btn"
                aria-expanded="${isExpanded ? 'true' : 'false'}"
              >
                ${escapeHtml(isExpanded ? dict.viewLess : dict.viewMore)} ${isExpanded ? '&#9652;' : '&#9662;'}
              </button>

              ${
                isExpanded
                  ? `
                  <div class="project-more-panel">
                    <p class="project-more-desc">${escapeHtml(desc || dict.noDescription)}</p>
                    ${
                      tags.length > 0
                        ? `<div class="row-actions">${tags.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join('')}</div>`
                        : ''
                    }
                    <div class="row-actions">
                      <button
                        type="button"
                        class="btn btn-secondary btn-icon proj-up-btn-mobile"
                        ${index === 0 ? 'disabled' : ''}
                      >&uarr; ${escapeHtml(dict.moveUp)}</button>
                      <button
                        type="button"
                        class="btn btn-secondary btn-icon proj-down-btn-mobile"
                        ${index === filtered.length - 1 ? 'disabled' : ''}
                      >&darr; ${escapeHtml(dict.moveDown)}</button>
                      ${
                        safeLive
                          ? `<a class="btn btn-secondary btn-icon" href="${escapeHtml(safeLive)}" target="_blank" rel="noopener noreferrer">&#8599; ${escapeHtml(dict.openLive)}</a>`
                          : ''
                      }
                      ${
                        safeRepo
                          ? `<a class="btn btn-secondary btn-icon" href="${escapeHtml(safeRepo)}" target="_blank" rel="noopener noreferrer">&#8599; Repo</a>`
                          : ''
                      }
                    </div>
                  </div>
                `
                  : ''
              }
            </div>

            <div class="project-actions-footer">
              <div class="project-desktop-actions">
                <button
                  type="button"
                  class="btn btn-secondary btn-icon proj-up-btn"
                  aria-label="${escapeHtml(dict.moveUp)}"
                  ${index === 0 ? 'disabled' : ''}
                >&uarr;</button>
                <button
                  type="button"
                  class="btn btn-secondary btn-icon proj-down-btn"
                  aria-label="${escapeHtml(dict.moveDown)}"
                  ${index === filtered.length - 1 ? 'disabled' : ''}
                >&darr;</button>
                ${
                  safeLive
                    ? `<a class="btn btn-secondary btn-icon" href="${escapeHtml(safeLive)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(dict.openLive)}">&#8599;</a>`
                    : ''
                }
              </div>

              <div class="project-primary-actions" ${canDelete() ? '' : 'style="grid-template-columns:1fr"'}>
                <button type="button" class="btn btn-secondary btn-icon proj-edit-btn">
                  ${escapeHtml(dict.edit)}
                </button>
                ${
                  canDelete()
                    ? `<button type="button" class="btn btn-danger btn-icon proj-delete-btn">${escapeHtml(dict.delete)}</button>`
                    : ''
                }
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  const showMoreHtml =
    remainingCount > 0
      ? `
      <div class="show-more-wrap">
        <button id="projects-show-more-btn" type="button" class="btn btn-secondary">
          ${escapeHtml(dict.showMoreProjects)} (+${remainingCount})
        </button>
      </div>
    `
      : '';

  listEl.innerHTML = cardsHtml + showMoreHtml;

  document.getElementById('projects-show-more-btn')?.addEventListener('click', () => {
    visibleLimit += PAGE_STEP;
    renderProjects();
  });

  listEl.querySelectorAll('[data-project-id]').forEach((row) => {
    const id = row.getAttribute('data-project-id');
    const editBtn = row.querySelector('.proj-edit-btn');
    const delBtn = row.querySelector('.proj-delete-btn');
    const upBtn = row.querySelector('.proj-up-btn');
    const downBtn = row.querySelector('.proj-down-btn');
    const upMobileBtn = row.querySelector('.proj-up-btn-mobile');
    const downMobileBtn = row.querySelector('.proj-down-btn-mobile');
    const moreBtn = row.querySelector('.project-more-btn');

    moreBtn?.addEventListener('click', () => {
      const key = String(id);
      if (expandedProjects.has(key)) {
        expandedProjects.delete(key);
      } else {
        expandedProjects.add(key);
      }
      renderProjects();
    });

    editBtn?.addEventListener('click', () => {
      const item = projectsCache.find((p) => String(p.id) === String(id));
      if (item) openProjectModal(item, editBtn);
    });

    delBtn?.addEventListener('click', async () => {
      if (!canDelete()) {
        showToast(getDict().roleRestricted, 'error');
        return;
      }
      const confirmed = await confirmDialog({});
      if (!confirmed) return;
      const { error } = await supabase.from('projects').delete().eq('id', id);
      if (error) {
        showToast(error.message, 'error');
        return;
      }
      showToast(dict.deletedSuccess, 'success');
      loadProjects();
    });

    upBtn?.addEventListener('click', () => nudgeProject(id, -1));
    downBtn?.addEventListener('click', () => nudgeProject(id, 1));
    upMobileBtn?.addEventListener('click', () => nudgeProject(id, -1));
    downMobileBtn?.addEventListener('click', () => nudgeProject(id, 1));

    // Drag & Drop Reordering
    row.addEventListener('dragstart', (e) => {
      draggedProjectId = id;
      row.classList.add('dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(id));
      }
    });

    row.addEventListener('dragend', () => {
      draggedProjectId = null;
      row.classList.remove('dragging');
      listEl.querySelectorAll('.project-row').forEach((r) => r.classList.remove('drag-over'));
    });

    row.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (draggedProjectId && draggedProjectId !== id) {
        row.classList.add('drag-over');
      }
    });

    row.addEventListener('dragleave', () => {
      row.classList.remove('drag-over');
    });

    row.addEventListener('drop', (e) => {
      e.preventDefault();
      row.classList.remove('drag-over');
      const sourceId = draggedProjectId || e.dataTransfer?.getData('text/plain');
      if (sourceId && sourceId !== id) {
        moveProject(sourceId, id);
      }
    });
  });
}

// =========================================================================
// Project Add/Edit Modal Helpers (EN | FR | AR tabs, Cover, Gallery, Tags)
// =========================================================================
function syncCurrentLocaleInputs() {
  const titleInput = document.getElementById('project-title-input');
  const descInput = document.getElementById('project-desc-input');
  if (titleInput) localeBuffer.title[activeLocale] = titleInput.value;
  if (descInput) localeBuffer.description[activeLocale] = descInput.value;
}

function applyLocaleInputs(locale) {
  activeLocale = locale;
  const titleInput = document.getElementById('project-title-input');
  const descInput = document.getElementById('project-desc-input');
  const isRtl = locale === 'ar';

  if (titleInput) {
    titleInput.value = localeBuffer.title[locale] || '';
    titleInput.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
    titleInput.placeholder = `Project title (${locale.toUpperCase()})`;
  }
  if (descInput) {
    descInput.value = localeBuffer.description[locale] || '';
    descInput.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
    descInput.placeholder = `Project description (${locale.toUpperCase()})`;
  }

  document.querySelectorAll('[data-project-locale]').forEach((btn) => {
    const active = btn.getAttribute('data-project-locale') === locale;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
}

function switchProjectLocale(nextLocale) {
  syncCurrentLocaleInputs();
  applyLocaleInputs(nextLocale);
}

function renderCoverPreview(url) {
  const wrap = document.getElementById('project-cover-preview-wrap');
  const img = document.getElementById('project-cover-preview');
  const hiddenInput = document.getElementById('project-cover-url');
  const safe = sanitizeUrl(url);

  if (hiddenInput) hiddenInput.value = safe;
  if (!wrap || !img) return;
  if (safe) {
    img.src = safe;
    wrap.classList.remove('hidden');
  } else {
    img.removeAttribute('src');
    wrap.classList.add('hidden');
  }
}

function renderGalleryPreview() {
  const grid = document.getElementById('project-gallery-grid');
  if (!grid) return;

  if (galleryBuffer.length === 0) {
    grid.innerHTML = '';
    return;
  }

  grid.innerHTML = galleryBuffer
    .map((url, idx) => {
      const safe = sanitizeUrl(url);
      if (!safe) return '';
      return `
        <div class="gallery-item">
          <img src="${escapeHtml(safe)}" alt="Gallery image ${idx + 1}">
          <button
            type="button"
            class="gallery-remove"
            data-remove-gallery="${idx}"
            aria-label="Remove gallery image ${idx + 1}"
          >&times;</button>
        </div>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-remove-gallery]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-remove-gallery'));
      galleryBuffer.splice(idx, 1);
      renderGalleryPreview();
    });
  });
}

function renderTagChips() {
  const container = document.getElementById('project-tags-chips');
  if (!container) return;

  container.innerHTML = tagsBuffer
    .map(
      (tag, idx) => `
      <span class="tag-chip">
        ${escapeHtml(tag)}
        <button type="button" data-remove-tag="${idx}" aria-label="Remove tag ${escapeHtml(tag)}">&times;</button>
      </span>
    `,
    )
    .join('');

  container.querySelectorAll('[data-remove-tag]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-remove-tag'));
      tagsBuffer.splice(idx, 1);
      renderTagChips();
    });
  });
}

function addTag(raw) {
  const cleaned = String(raw || '')
    .replace(/,/g, '')
    .trim();
  if (!cleaned) return;
  if (!tagsBuffer.some((t) => t.toLowerCase() === cleaned.toLowerCase())) {
    tagsBuffer.push(cleaned);
    renderTagChips();
  }
}

async function handleCoverUpload(file) {
  if (!file) return;
  const statusEl = document.getElementById('cover-upload-status');
  try {
    if (statusEl) statusEl.textContent = 'Compressing to WebP & uploading...';
    const url = await uploadWebPImage(file, 'covers');
    renderCoverPreview(url);
    showToast(getDict().uploadSuccess, 'success');
  } catch (err) {
    showToast(err.message || 'Cover upload failed.', 'error');
  } finally {
    if (statusEl) statusEl.textContent = '';
  }
}

async function handleGalleryUpload(files) {
  const list = Array.from(files || []).filter((f) => f.type.startsWith('image/'));
  if (list.length === 0) return;

  const statusEl = document.getElementById('gallery-upload-status');
  try {
    if (statusEl) statusEl.textContent = `Compressing & uploading ${list.length} image(s)...`;
    for (const file of list) {
      const url = await uploadWebPImage(file, 'gallery');
      galleryBuffer.push(url);
    }
    renderGalleryPreview();
    showToast(getDict().uploadSuccess, 'success');
  } catch (err) {
    showToast(err.message || 'Gallery upload failed.', 'error');
  } finally {
    if (statusEl) statusEl.textContent = '';
  }
}

function openProjectModal(project = null, triggerEl = null) {
  const modal = document.getElementById('project-modal');
  const form = document.getElementById('project-form');
  const titleEl = document.getElementById('project-modal-title');
  const dict = getDict();

  form.reset();
  document.getElementById('project-id').value = project ? project.id : '';

  const tNorm = normalizeLocalized(project?.title);
  const dNorm = normalizeLocalized(project?.description);
  localeBuffer = {
    title: { en: tNorm.en, fr: tNorm.fr, ar: tNorm.ar },
    description: { en: dNorm.en, fr: dNorm.fr, ar: dNorm.ar },
  };

  galleryBuffer = Array.isArray(project?.gallery)
    ? project.gallery.map((u) => sanitizeUrl(u)).filter(Boolean)
    : [];
  tagsBuffer = Array.isArray(project?.tags) ? [...project.tags] : [];

  document.getElementById('project-category').value = project?.category || 'web';
  document.getElementById('project-status').value = project?.status || 'draft';
  document.getElementById('project-live-url').value = project?.live_url || '';
  document.getElementById('project-repo-url').value = project?.repo_url || '';
  document.getElementById('project-featured').checked = Boolean(project?.featured);

  renderCoverPreview(project?.cover_url || '');
  renderGalleryPreview();
  renderTagChips();

  // Populate inputs directly without calling syncCurrentLocaleInputs() on the reset form
  const initialLocale =
    localeBuffer.title[getLang()] || localeBuffer.description[getLang()] ? getLang() : 'en';
  applyLocaleInputs(initialLocale);

  titleEl.textContent = project ? dict.editProject : dict.addProject;
  openModal(modal, triggerEl);
}

function setupDropzone(zoneEl, inputEl, onFiles) {
  if (!zoneEl || !inputEl) return;

  zoneEl.addEventListener('click', () => inputEl.click());
  zoneEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      inputEl.click();
    }
  });

  zoneEl.addEventListener('dragover', (e) => {
    e.preventDefault();
    zoneEl.classList.add('drag-active');
  });

  zoneEl.addEventListener('dragleave', () => {
    zoneEl.classList.remove('drag-active');
  });

  zoneEl.addEventListener('drop', (e) => {
    e.preventDefault();
    zoneEl.classList.remove('drag-active');
    if (e.dataTransfer?.files?.length) {
      onFiles(e.dataTransfer.files);
    }
  });

  inputEl.addEventListener('change', () => {
    if (inputEl.files?.length) {
      onFiles(inputEl.files);
      inputEl.value = '';
    }
  });
}

export function initProjectsSection() {
  const searchEl = document.getElementById('projects-search');
  const statusEl = document.getElementById('projects-filter-status');
  const catEl = document.getElementById('projects-filter-category');
  const addBtn = document.getElementById('add-project-btn');

  const resetAndRender = () => {
    visibleLimit = PAGE_STEP;
    renderProjects();
  };

  searchEl?.addEventListener('input', resetAndRender);
  statusEl?.addEventListener('change', resetAndRender);
  catEl?.addEventListener('change', resetAndRender);
  addBtn?.addEventListener('click', () => openProjectModal(null, addBtn));

  const modal = document.getElementById('project-modal');
  const closeBtn = document.getElementById('project-modal-close');
  const cancelBtn = document.getElementById('project-modal-cancel');

  closeBtn?.addEventListener('click', () => closeModal(modal));
  cancelBtn?.addEventListener('click', () => closeModal(modal));
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal(modal);
  });

  // Keep localeBuffer synchronized live as user types
  document.getElementById('project-title-input')?.addEventListener('input', syncCurrentLocaleInputs);
  document.getElementById('project-desc-input')?.addEventListener('input', syncCurrentLocaleInputs);

  // Locale tabs EN | FR | AR
  document.querySelectorAll('[data-project-locale]').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchProjectLocale(btn.getAttribute('data-project-locale'));
    });
  });

  // Cover & Gallery Dropzones
  setupDropzone(
    document.getElementById('cover-dropzone'),
    document.getElementById('project-cover-file'),
    (files) => handleCoverUpload(files[0]),
  );

  document.getElementById('project-cover-remove')?.addEventListener('click', () => {
    renderCoverPreview('');
  });

  setupDropzone(
    document.getElementById('gallery-dropzone'),
    document.getElementById('project-gallery-file'),
    (files) => handleGalleryUpload(files),
  );

  // Chip Tag Input
  const tagInput = document.getElementById('project-tag-input');
  const tagBox = document.getElementById('project-tags-box');
  tagBox?.addEventListener('click', () => tagInput?.focus());

  tagInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(tagInput.value);
      tagInput.value = '';
    } else if (e.key === 'Backspace' && !tagInput.value && tagsBuffer.length > 0) {
      tagsBuffer.pop();
      renderTagChips();
    }
  });

  tagInput?.addEventListener('blur', () => {
    if (tagInput.value.trim()) {
      addTag(tagInput.value);
      tagInput.value = '';
    }
  });

  // Form Submit
  const form = document.getElementById('project-form');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    syncCurrentLocaleInputs();

    const enTitle = localeBuffer.title.en.trim();
    const frTitle = localeBuffer.title.fr.trim();
    const arTitle = localeBuffer.title.ar.trim();
    if (!enTitle && !frTitle && !arTitle) {
      showToast('Please enter at least one project title (EN, FR, or AR).', 'error');
      return;
    }

    const rawLive = document.getElementById('project-live-url').value.trim();
    const rawRepo = document.getElementById('project-repo-url').value.trim();
    const liveUrl = rawLive ? sanitizeUrl(rawLive) : null;
    const repoUrl = rawRepo ? sanitizeUrl(rawRepo) : null;

    if (rawLive && !liveUrl) {
      showToast('Live URL must start with http:// or https://', 'error');
      return;
    }
    if (rawRepo && !repoUrl) {
      showToast('Repo URL must start with http:// or https://', 'error');
      return;
    }

    if (tagInput?.value.trim()) {
      addTag(tagInput.value);
      tagInput.value = '';
    }

    const id = document.getElementById('project-id').value;
    const existing = id ? projectsCache.find((p) => String(p.id) === String(id)) : null;

    const payload = {
      title: {
        en: enTitle,
        fr: frTitle,
        ar: arTitle,
      },
      description: {
        en: localeBuffer.description.en.trim(),
        fr: localeBuffer.description.fr.trim(),
        ar: localeBuffer.description.ar.trim(),
      },
      cover_url: sanitizeUrl(document.getElementById('project-cover-url').value) || null,
      gallery: [...galleryBuffer],
      tags: [...tagsBuffer],
      category: document.getElementById('project-category').value,
      live_url: liveUrl,
      repo_url: repoUrl,
      featured: document.getElementById('project-featured').checked,
      status: document.getElementById('project-status').value,
      sort_order: existing?.sort_order ?? projectsCache.length,
    };

    const saveBtn = document.getElementById('project-save-btn');
    saveBtn.disabled = true;

    try {
      const query = id
        ? supabase.from('projects').update(payload).eq('id', id).select()
        : supabase.from('projects').insert([payload]).select();
      const { error } = await query;
      if (error) throw error;

      showToast(getDict().savedSuccess, 'success');
      closeModal(modal);
      loadProjects();
    } catch (err) {
      showToast(err.message || 'Failed to save project.', 'error');
    } finally {
      saveBtn.disabled = false;
    }
  });
}
