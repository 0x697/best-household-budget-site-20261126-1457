// Hearth — Transactions view: full table, filter, search, add/edit/delete.
import {
  CATEGORIES, CATEGORY_COLORS, money, fmtDate, sortedTransactions,
  monthSpent, monthIncome, saveState,
} from '../data.js';

let filterCategory = 'All';
let searchText = '';

export function render(state) {
  const rows = sortedTransactions(state).filter((t) => {
    const okCat = filterCategory === 'All' || t.category === filterCategory;
    const q = searchText.trim().toLowerCase();
    const okSearch = !q || t.payee.toLowerCase().includes(q) || (t.note || '').toLowerCase().includes(q);
    return okCat && okSearch;
  });
  const spent = rows.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0);

  return `
  <section class="page-head">
    <div>
      <p class="eyebrow">November 2026</p>
      <h1>Transactions</h1>
      <p class="lede">${state.transactions.length} transactions this month · ${money(monthSpent(state))} out · ${money(monthIncome(state))} in.</p>
    </div>
    <button class="btn ghost" id="reset-data" type="button">Reset to sample data</button>
  </section>

  <section class="card">
    <form id="add-form" class="add-form">
      <h2>Add a transaction</h2>
      <div class="form-grid">
        <label>Date <input type="date" name="date" value="2026-11-26" required></label>
        <label>Payee <input type="text" name="payee" placeholder="e.g. GreenMart" required></label>
        <label>Category
          <select name="category">${CATEGORIES.map((c) => `<option>${c}</option>`).join('')}</select>
        </label>
        <label>Amount ($) <input type="number" name="amount" step="0.01" min="0.01" placeholder="42.50" required></label>
        <label>Type
          <select name="direction"><option value="out">Spending</option><option value="in">Income</option></select>
        </label>
        <label class="wide">Note <input type="text" name="note" placeholder="What was it for? (optional)"></label>
      </div>
      <button class="btn primary" type="submit">Add transaction</button>
      <p class="form-note" id="add-msg" role="status"></p>
    </form>
  </section>

  <section class="card">
    <div class="filter-row">
      <label>Category
        <select id="filter-cat">
          <option ${filterCategory === 'All' ? 'selected' : ''}>All</option>
          ${CATEGORIES.map((c) => `<option ${filterCategory === c ? 'selected' : ''}>${c}</option>`).join('')}
        </select>
      </label>
      <label class="grow">Search
        <input type="search" id="filter-search" placeholder="Payee or note…" value="${searchText.replace(/"/g, '&quot;')}">
      </label>
      <p class="filter-summary">Showing <strong>${rows.length}</strong> of ${state.transactions.length} · out ${money(spent)}</p>
    </div>
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>Date</th><th>Payee</th><th>Category</th><th>Note</th><th class="num">Amount</th><th></th></tr></thead>
        <tbody>
          ${rows.length === 0
            ? '<tr><td colspan="6" class="empty">No transactions match. Try clearing the search.</td></tr>'
            : rows.map((t) => `<tr>
              <td>${fmtDate(t.date)}</td>
              <td>${escapeHtml(t.payee)}</td>
              <td><span class="chip" style="--chip:${CATEGORY_COLORS[t.category]}">${t.category}</span></td>
              <td class="muted">${escapeHtml(t.note || '—')}</td>
              <td class="num ${t.amount < 0 ? '' : 'good'}">${money(t.amount)}</td>
              <td class="num"><button class="link-btn danger" type="button" data-delete="${t.id}">Delete</button></td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>
    <p class="card-foot">Running balance for November: <strong>${money(monthIncome(state) - monthSpent(state))}</strong> left of income after spending. Deleting a row updates every page at once.</p>
  </section>`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function mount(state, rerender) {
  const form = document.getElementById('add-form');
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const data = new FormData(form);
    const amount = Math.abs(Number(data.get('amount')));
    if (!amount || Number.isNaN(amount)) return;
    const signed = data.get('direction') === 'in' ? amount : -amount;
    const date = String(data.get('date'));
    const payee = String(data.get('payee')).trim();
    const category = String(data.get('category'));
    state.transactions.push({
      id: `tx-${Date.now()}`,
      date,
      payee,
      category,
      amount: Math.round(signed * 100) / 100,
      note: String(data.get('note') || '').trim(),
    });
    saveState(state);
    document.getElementById('add-msg').textContent = `Added ${payee} — ${money(signed)}. Totals updated everywhere.`;
    form.reset();
    form.querySelector('[name="date"]').value = '2026-11-26';
    rerender();
  });

  document.getElementById('filter-cat').addEventListener('change', (ev) => {
    filterCategory = ev.target.value;
    rerender();
  });
  document.getElementById('filter-search').addEventListener('input', (ev) => {
    searchText = ev.target.value;
    rerender();
  });
  document.getElementById('reset-data').addEventListener('click', () => {
    if (window.confirm('Reset all transactions, budgets, goals and bills back to the sample household?')) {
      localStorage.removeItem('hearth-budget-v1');
      window.location.reload();
    }
  });
  document.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-delete');
      const idx = state.transactions.findIndex((t) => t.id === id);
      if (idx >= 0) {
        state.transactions.splice(idx, 1);
        saveState(state);
        rerender();
      }
    });
  });
  window.__shotReady = true;
}
