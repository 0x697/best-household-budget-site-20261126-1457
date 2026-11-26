// Hearth — Budgets view: per-category plan vs actual, editable amounts,
// and a month picker that compares November with the months before it.
import {
  CATEGORIES, CATEGORY_COLORS, categoryTotals, money, pct,
  monthLabel, historyWithCurrent, saveState, round2,
} from '../data.js';

let pickedMonth = '2026-11';

export function render(state) {
  const totals = categoryTotals(state);
  const isCurrent = pickedMonth === state.month;
  // Earlier months have no per-category detail in the sample history, so the
  // picker shows their month totals from history; November shows live data.
  const history = historyWithCurrent(state);
  const picked = history.find((h) => h.month === pickedMonth) || history[history.length - 1];

  const rows = CATEGORIES.map((c) => {
    const cap = state.budgets[c];
    const used = isCurrent ? totals[c] : null;
    const p = isCurrent ? pct(used, cap) : null;
    const cls = p !== null && p > 100 ? 'over' : p !== null && p > 85 ? 'warm' : '';
    return `<li class="budget-row big">
      <div class="budget-row-head">
        <span><i class="dot" style="background:${CATEGORY_COLORS[c]}"></i>${c}</span>
        <span>${isCurrent ? `<strong>${money(used)}</strong> of ` : ''}<span class="budget-amount" data-cat="${c}" title="Click to edit">${money(cap)}</span> / month</span>
      </div>
      <div class="bar"><span class="${cls}" style="width:${isCurrent ? Math.min(p, 100) : 0}%"></span></div>
      <div class="budget-row-foot">
        ${isCurrent
          ? p > 100
            ? `<span class="over-text">${money(used - cap)} over budget — trim next week or move money from another category.</span>`
            : `<span>${money(cap - used)} left · ${100 - p}% of the budget unused</span>`
          : '<span>Category detail is kept for the current month only.</span>'}
        <span>${isCurrent ? `${p}% used` : ''}</span>
      </div>
    </li>`;
  }).join('');

  const totalCap = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const totalUsed = isCurrent ? Object.values(totals).reduce((s, v) => s + v, 0) : picked.spent;

  return `
  <section class="page-head">
    <div>
      <p class="eyebrow">Plan vs actual</p>
      <h1>Budgets</h1>
      <p class="lede">November's plan is ${money(totalCap)}. You have spent ${money(totalUsed)} — ${money(totalCap - totalUsed)} still in the plan. Click any budget amount to change it; it saves straight away.</p>
    </div>
    <label class="month-picker">Month
      <select id="month-pick">
        ${history.map((h) => `<option value="${h.month}" ${h.month === pickedMonth ? 'selected' : ''}>${monthLabel(h.month)}</option>`).join('')}
      </select>
    </label>
  </section>

  <section class="cards" aria-label="Budget summary">
    <article class="card stat"><span class="stat-label">Planned</span><strong class="stat-value">${money(totalCap)}</strong><span class="stat-sub">8 categories</span></article>
    <article class="card stat"><span class="stat-label">Spent in ${monthLabel(pickedMonth).split(' ')[0]}</span><strong class="stat-value">${money(totalUsed)}</strong><span class="stat-sub">${pct(totalUsed, totalCap)}% of plan</span></article>
    <article class="card stat"><span class="stat-label">Left in plan</span><strong class="stat-value good">${money(totalCap - totalUsed)}</strong><span class="stat-sub">${isCurrent ? 'updates as you spend' : 'month closed'}</span></article>
  </section>

  <section class="card">
    <div class="card-head"><h2>By category — ${monthLabel(pickedMonth)}</h2><span class="muted">Click a budget amount to edit it</span></div>
    <ul class="budget-list">${rows}</ul>
    <p class="card-foot">Tip: a category over budget is not a failure — move money between categories here instead of pretending the plan still holds. Dining Out is ${money(categoryTotals(state)['Dining Out'] - state.budgets['Dining Out'])} over this month; Groceries has ${money(state.budgets.Groceries - categoryTotals(state).Groceries)} spare.</p>
  </section>`;
}

export function mount(state, rerender) {
  document.getElementById('month-pick').addEventListener('change', (ev) => {
    pickedMonth = ev.target.value;
    rerender();
  });
  document.querySelectorAll('.budget-amount').forEach((el) => {
    el.addEventListener('click', () => {
      const cat = el.getAttribute('data-cat');
      const current = state.budgets[cat];
      const input = document.createElement('input');
      input.type = 'number';
      input.min = '0';
      input.step = '10';
      input.value = String(current);
      input.className = 'budget-edit';
      input.setAttribute('aria-label', `Budget for ${cat}`);
      el.replaceWith(input);
      input.focus();
      input.select();
      const commit = () => {
        const value = Number(input.value);
        if (!Number.isNaN(value) && value >= 0) {
          state.budgets[cat] = round2(value);
          saveState(state);
        }
        rerender();
      };
      input.addEventListener('blur', commit);
      input.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') commit();
        if (ev.key === 'Escape') rerender();
      });
    });
  });
  window.__shotReady = true;
}
