// Hearth — Dashboard view: the month at a glance.
import {
  CATEGORIES, CATEGORY_COLORS, monthIncome, monthSpent, monthSaved,
  budgetTotal, categoryTotals, unpaidBills, money, money0, pct,
  monthLabel, sortedTransactions, fmtDate,
} from '../data.js';
import { drawDonut } from '../charts.js';

export function render(state) {
  const income = monthIncome(state);
  const spent = monthSpent(state);
  const saved = monthSaved(state);
  const budget = budgetTotal(state);
  const totals = categoryTotals(state);
  const bills = unpaidBills(state);
  const recent = sortedTransactions(state).slice(0, 7);
  const over = CATEGORIES.filter((c) => totals[c] > state.budgets[c]);

  const donutSlices = CATEGORIES.map((c) => ({ label: c, value: totals[c], color: CATEGORY_COLORS[c] }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);

  const budgetBars = CATEGORIES.map((c) => {
    const used = totals[c];
    const cap = state.budgets[c];
    const p = pct(used, cap);
    const cls = p > 100 ? 'over' : p > 85 ? 'warm' : '';
    return `<li class="budget-row">
      <div class="budget-row-head"><span>${c}</span><span><strong>${money(used)}</strong> of ${money(cap)}</span></div>
      <div class="bar"><span class="${cls}" style="width:${Math.min(p, 100)}%"></span></div>
      <div class="budget-row-foot">${p > 100 ? `<span class="over-text">${money(used - cap)} over budget</span>` : `<span>${money(cap - used)} left</span>`}<span>${p}%</span></div>
    </li>`;
  }).join('');

  const goalCards = state.goals.map((g) => {
    const p = pct(g.saved, g.target);
    return `<li class="goal-mini">
      <div class="goal-mini-head"><span>${g.name}</span><span><strong>${money0(g.saved)}</strong> / ${money0(g.target)}</span></div>
      <div class="bar"><span style="width:${Math.min(p, 100)}%"></span></div>
      <div class="goal-mini-foot"><span>${p}% saved</span><span>${money0(g.target - g.saved)} to go</span></div>
    </li>`;
  }).join('');

  return `
  <section class="page-head">
    <div>
      <p class="eyebrow">November 2026 · ${state.household}</p>
      <h1>Good evening, Maya &amp; Tom</h1>
      <p class="lede">Your household spent ${money(spent)} of ${money(income)} so far this month — ${money(saved)} set aside, and every category still inside its budget except Dining Out.</p>
    </div>
    <a class="btn primary" href="#/transactions">+ Add transaction</a>
  </section>

  <section class="cards" aria-label="Month summary">
    <article class="card stat"><span class="stat-label">Income</span><strong class="stat-value">${money(income)}</strong><span class="stat-sub">3 paydays in November</span></article>
    <article class="card stat"><span class="stat-label">Spent</span><strong class="stat-value">${money(spent)}</strong><span class="stat-sub">${pct(spent, income)}% of income</span></article>
    <article class="card stat"><span class="stat-label">Saved</span><strong class="stat-value good">${money(saved)}</strong><span class="stat-sub">${pct(saved, income)}% savings rate</span></article>
    <article class="card stat"><span class="stat-label">Budget left</span><strong class="stat-value">${money(budget - spent)}</strong><span class="stat-sub">of ${money(budget)} planned</span></article>
  </section>

  <section class="grid-2">
    <article class="card">
      <div class="card-head"><h2>Where the money went</h2><a href="#/reports">Full report →</a></div>
      <div class="donut-wrap">
        <canvas id="donut" width="260" height="260" aria-label="Spending by category chart"></canvas>
        <ul class="legend">
          ${donutSlices.map((s) => `<li><i style="background:${s.color}"></i>${s.label}<b>${money(s.value)}</b></li>`).join('')}
        </ul>
      </div>
      ${over.length ? `<p class="callout warn">Over budget: ${over.map((c) => `${c} by ${money(totals[c] - state.budgets[c])}`).join('; ')}.</p>` : ''}
    </article>

    <article class="card">
      <div class="card-head"><h2>Budgets</h2><a href="#/budgets">Manage budgets →</a></div>
      <ul class="budget-list compact">${budgetBars}</ul>
    </article>
  </section>

  <section class="grid-2">
    <article class="card">
      <div class="card-head"><h2>Recent transactions</h2><a href="#/transactions">See all →</a></div>
      <table class="table">
        <thead><tr><th>Date</th><th>Payee</th><th>Category</th><th class="num">Amount</th></tr></thead>
        <tbody>
          ${recent.map((t) => `<tr><td>${fmtDate(t.date)}</td><td>${t.payee}</td><td><span class="chip" style="--chip:${CATEGORY_COLORS[t.category]}">${t.category}</span></td><td class="num">${money(t.amount)}</td></tr>`).join('')}
        </tbody>
      </table>
    </article>

    <div class="stack">
      <article class="card">
        <div class="card-head"><h2>Upcoming bills</h2><a href="#/bills">All bills →</a></div>
        ${bills.length === 0
          ? '<p class="empty">All bills paid for November. Nice work.</p>'
          : `<ul class="bill-mini">${bills.slice(0, 4).map((b) => `<li><span>${b.name}</span><span><strong>${money(b.amount)}</strong> · due ${fmtDate(b.due)}</span></li>`).join('')}</ul>
             <p class="card-foot">${bills.length} unpaid · ${money(bills.reduce((s, b) => s + b.amount, 0))} still to pay in November</p>`}
      </article>
      <article class="card">
        <div class="card-head"><h2>Savings goals</h2><a href="#/goals">All goals →</a></div>
        <ul class="goal-list">${goalCards}</ul>
      </article>
    </div>
  </section>`;
}

export function mount(state) {
  const canvas = document.getElementById('donut');
  if (!canvas) return;
  const totals = categoryTotals(state);
  const slices = CATEGORIES.map((c) => ({ label: c, value: totals[c], color: CATEGORY_COLORS[c] }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  drawDonut(canvas, slices);
  window.__shotReady = true;
}
