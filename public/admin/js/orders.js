import { canDelete } from './auth.js';
import { escapeHtml, supabase } from './config.js';
import {
  closeModal,
  confirmDialog,
  exportCsvRows,
  getDict,
  openModal,
  renderSkeletons,
  showToast,
} from './ui.js';

let ordersCache = [];

function generateOrderCode() {
  const year = new Date().getFullYear();
  const suffix = Math.floor(100 + Math.random() * 900);
  return `OF-${year}-${suffix}`;
}

function getStageLabel(stage, dict) {
  switch (stage) {
    case 'development':
      return dict.stageDevelopment || 'Development';
    case 'delivery':
      return dict.stageDelivery || 'Delivery';
    case 'design':
    default:
      return dict.stageDesign || 'Design';
  }
}

function getOfferTierLabel(tier, dict) {
  switch (tier) {
    case 'starter':
      return dict.tierStarter || 'Starter';
    case 'premium':
      return dict.tierPremium || 'Premium';
    case 'custom':
      return dict.tierCustom || 'Custom';
    case 'pro':
    default:
      return dict.tierPro || 'Pro';
  }
}

function getFilteredOrders() {
  const search = (document.getElementById('orders-search')?.value || '').trim().toLowerCase();
  const stageFilter = document.getElementById('orders-filter-stage')?.value || 'all';

  return ordersCache.filter((ord) => {
    if (stageFilter !== 'all' && ord.stage !== stageFilter) return false;
    if (!search) return true;
    const haystack = [
      ord.order_code || '',
      ord.client_name || '',
      ord.project_title || '',
      ord.offer_tier || '',
      ord.stage || '',
      ord.client_note || '',
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(search);
  });
}

export async function loadOrders() {
  const listEl = document.getElementById('orders-list');
  if (!listEl) return;

  renderSkeletons(listEl, 3);
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    const dict = getDict();
    const isMissingTable = error.code === '42P01' || /orders/i.test(error.message || '');
    listEl.innerHTML = `<div class="glass-card empty-state">${escapeHtml(
      isMissingTable ? dict.ordersNotReady : error.message,
    )}</div>`;
    return;
  }

  ordersCache = Array.isArray(data) ? data : [];
  renderOrders();
}

export function renderOrders() {
  const listEl = document.getElementById('orders-list');
  if (!listEl) return;

  const dict = getDict();
  const allowDelete = canDelete();
  const filtered = getFilteredOrders();

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="glass-card empty-state">${escapeHtml(dict.emptyOrders)}</div>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((ord) => {
      const stage = ord.stage || 'design';
      const stageLabel = getStageLabel(stage, dict);
      const tierLabel = getOfferTierLabel(ord.offer_tier || 'pro', dict);
      const updatedStr = ord.updated_at ? new Date(ord.updated_at).toLocaleDateString() : '';

      return `
        <article class="glass-card record-card" data-order-id="${escapeHtml(ord.id)}">
          <div class="record-card-header">
            <div>
              <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
                <span class="index-badge" dir="ltr">${escapeHtml(ord.order_code)}</span>
                <span class="badge badge-tier">${escapeHtml(tierLabel)}</span>
                <span class="badge badge-stage-${escapeHtml(stage)}">${escapeHtml(stageLabel)}</span>
              </div>
              <h3 style="margin-top:8px;font-size:16px;color:var(--text)">${escapeHtml(ord.project_title)}</h3>
              <p style="margin:4px 0 0;font-size:13px;color:var(--muted)">
                <strong style="color:var(--text)">${escapeHtml(ord.client_name)}</strong>
                ${ord.estimated_delivery ? ` &bull; ${escapeHtml(dict.estDelivery)}: ${escapeHtml(ord.estimated_delivery)}` : ''}
                ${updatedStr ? ` &bull; ${escapeHtml(updatedStr)}` : ''}
              </p>
            </div>
          </div>

          ${
            ord.client_note
              ? `<p class="record-body" style="margin:0;padding:10px 12px;border-radius:10px;background:var(--surface-elevated);border:1px solid var(--border)">${escapeHtml(ord.client_note)}</p>`
              : ''
          }

          <div class="row-actions" style="justify-content:space-between">
            <div class="row-actions">
              <select class="select order-stage-select" style="width:auto;min-width:160px" aria-label="${escapeHtml(dict.orderStage)}">
                <option value="design" ${stage === 'design' ? 'selected' : ''}>${escapeHtml(dict.stageDesign)}</option>
                <option value="development" ${stage === 'development' ? 'selected' : ''}>${escapeHtml(dict.stageDevelopment)}</option>
                <option value="delivery" ${stage === 'delivery' ? 'selected' : ''}>${escapeHtml(dict.stageDelivery)}</option>
              </select>
              <a
                href="/track?code=${encodeURIComponent(ord.order_code || '')}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-secondary btn-icon"
              >&#8599; /track</a>
            </div>

            <div class="row-actions">
              <button type="button" class="btn btn-secondary btn-icon order-edit-btn">
                ${escapeHtml(dict.edit)}
              </button>
              ${
                allowDelete
                  ? `<button type="button" class="btn btn-danger btn-icon order-delete-btn">${escapeHtml(dict.delete)}</button>`
                  : ''
              }
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  listEl.querySelectorAll('[data-order-id]').forEach((card) => {
    const id = card.getAttribute('data-order-id');
    const stageSel = card.querySelector('.order-stage-select');
    const editBtn = card.querySelector('.order-edit-btn');
    const delBtn = card.querySelector('.order-delete-btn');

    stageSel?.addEventListener('change', async () => {
      const nextStage = stageSel.value;
      const { error } = await supabase
        .from('orders')
        .update({ stage: nextStage })
        .eq('id', id);
      if (error) {
        showToast(error.message, 'error');
        return;
      }
      showToast(dict.savedSuccess, 'success');
      loadOrders();
    });

    editBtn?.addEventListener('click', () => {
      const ord = ordersCache.find((o) => String(o.id) === String(id));
      if (ord) openOrderModal(ord, editBtn);
    });

    delBtn?.addEventListener('click', async () => {
      if (!canDelete()) {
        showToast(getDict().roleRestricted, 'error');
        return;
      }
      const confirmed = await confirmDialog({});
      if (!confirmed) return;
      const { error } = await supabase.from('orders').delete().eq('id', id);
      if (error) {
        showToast(error.message, 'error');
        return;
      }
      showToast(dict.deletedSuccess, 'success');
      loadOrders();
    });
  });
}

function openOrderModal(order = null, triggerEl = null) {
  const modal = document.getElementById('order-modal');
  const form = document.getElementById('order-form');
  const titleEl = document.getElementById('order-modal-title');
  const dict = getDict();

  form.reset();
  document.getElementById('order-id').value = order ? order.id : '';
  document.getElementById('order-code-input').value = order?.order_code || '';
  document.getElementById('order-client-input').value = order?.client_name || '';
  document.getElementById('order-project-input').value = order?.project_title || '';
  document.getElementById('order-offer-tier').value = order?.offer_tier || 'pro';
  document.getElementById('order-stage-input').value = order?.stage || 'design';
  document.getElementById('order-eta-input').value = order?.estimated_delivery || '';
  document.getElementById('order-note-input').value = order?.client_note || '';

  if (titleEl) {
    titleEl.textContent = order ? dict.editOrder : dict.addOrder;
  }
  openModal(modal, triggerEl);
}

export function initOrdersSection() {
  const searchEl = document.getElementById('orders-search');
  const filterEl = document.getElementById('orders-filter-stage');
  const addBtn = document.getElementById('add-order-btn');
  const exportBtn = document.getElementById('export-orders-csv');

  searchEl?.addEventListener('input', renderOrders);
  filterEl?.addEventListener('change', renderOrders);
  addBtn?.addEventListener('click', () => openOrderModal(null, addBtn));

  exportBtn?.addEventListener('click', () => {
    const filtered = getFilteredOrders();
    const today = new Date().toISOString().slice(0, 10);
    exportCsvRows(
      `omniflare-orders-${today}.csv`,
      ['Order Code', 'Client', 'Project Title', 'Offer Tier', 'Stage', 'Estimated Delivery', 'Client Note', 'Updated At'],
      filtered.map((o) => [
        o.order_code || '',
        o.client_name || '',
        o.project_title || '',
        o.offer_tier || 'pro',
        o.stage || 'design',
        o.estimated_delivery || '',
        o.client_note || '',
        o.updated_at || '',
      ]),
    );
  });

  const modal = document.getElementById('order-modal');
  const closeBtn = document.getElementById('order-modal-close');
  const cancelBtn = document.getElementById('order-modal-cancel');

  closeBtn?.addEventListener('click', () => closeModal(modal));
  cancelBtn?.addEventListener('click', () => closeModal(modal));
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal(modal);
  });

  const form = document.getElementById('order-form');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('order-id').value;
    const rawCode = document.getElementById('order-code-input').value.trim().toUpperCase();
    const orderCode = rawCode || generateOrderCode();
    const clientName = document.getElementById('order-client-input').value.trim();
    const projectTitle = document.getElementById('order-project-input').value.trim();

    if (!clientName || !projectTitle) {
      showToast('Client name and project title are required.', 'error');
      return;
    }

    const payload = {
      order_code: orderCode,
      client_name: clientName,
      project_title: projectTitle,
      offer_tier: document.getElementById('order-offer-tier').value || 'pro',
      stage: document.getElementById('order-stage-input').value || 'design',
      estimated_delivery: document.getElementById('order-eta-input').value.trim(),
      client_note: document.getElementById('order-note-input').value.trim(),
    };

    const saveBtn = document.getElementById('order-save-btn');
    saveBtn.disabled = true;

    try {
      const query = id
        ? supabase.from('orders').update(payload).eq('id', id).select()
        : supabase.from('orders').insert([payload]).select();
      const { error } = await query;
      if (error) throw error;

      showToast(getDict().savedSuccess, 'success');
      closeModal(modal);
      loadOrders();
    } catch (err) {
      showToast(err.message || 'Failed to save order.', 'error');
    } finally {
      saveBtn.disabled = false;
    }
  });
}
