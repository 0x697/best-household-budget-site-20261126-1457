// Hearth — Reports view: six-month trend, category breakdown, top payees
// and insights computed from the household's own numbers.
import {
  CATEGORIES, CATEGORY_COLORS, categoryTotals, historyWithCurrent,
  monthIncome, monthSpent, money, money0, pct, topPayees, round2,
} from '../data.js';
import { drawBars } from '../charts.js';

export function render(state) {
  const months = historyWithCurrent(state);
  const totals = categoryTotals(state);
  const spent = monthSpent(state);
  const income = monthIncome(state);
  const top = topPayees(state, 5);
  const sortedCats = CATEGORIES.map((c) => ({ name: c, total: totals[c] }))
    .sort((a, b) => b.total - a.total);

  const biggest = sortedCats[0];
  const prev = months[months.length - 2];
  const current = months[months.length - 1];
  const mom = pct(current.spent - prev.spent, prev.spent);
  const momDir = current.spent > prev.spent ? 'up' : 'down';
  const avgSpent = round2(months.reduce((s, m) => s + m.spent, 0) / months.length);
  const bestMonth = months.reduce((best, m) => (m.spent < best.spent ? m : best), months[0]);
  const savingsRate = pct(income - spent, income);

  return `
  <section class="page-head">
    <div>
      <p class="eyebrow">June – November 2026</p>
      <h1>Reports</h1>
      <p class="lede">Six months of the Alder household's money, computed from the same transactions and budgets as every other page.</p>
    </div>
  </section>

  <section class="grid-2">
    <article class="card">
      <div class="card-head"><h2>Income vs spending</h2><span class="muted">6 months</span></div>
      <canvas id="trend" width="560" height="300" aria-label="Monthly income versus spending bar chart"></canvas>
      <p class="card-foot">November so far: ${money(income)} in, ${money(spent)} out — a ${savingsRate}% savings rate.</p>
    </article>

    <article class="card">
      <div class="card-head"><h2>What November's spending is made of</h2><a href="#/budgets">Budgets →</a></div>
      <ul class="budget-list">
        ${sortedCats.map((c) => `<li class="budget-row">
          <div class="budget-row-head"><span><i class="dot" style="background:${CATEGORY_COLORS[c.name]}"></i>${c.name}</span><span><strong>${money(c.total)}</strong> · ${pct(c.total, spent)}%</span></div>
          <div class="bar"><span style="width:${pct(c.total, spent)}%;background:${CATEGORY_COLORS[c.name]}"></span></div>
        </li>`).join('')}
      </ul>
    </article>
  </section>

  <section class="grid-2">
    <article class="card">
      <div class="card-head"><h2>Top payees in November</h2><span class="muted">by amount spent</span></div>
      <table class="table">
        <thead><tr><th>Payee</th><th class="num">Spent</th><th class="num">Share</th></tr></thead>
        <tbody>
          ${top.map((t) => `<tr><td>${t.payee}</td><td class="num">${money(t.total)}</td><td class="num">${pct(t.total, spent)}%</td></tr>`).join('')}
        </tbody>
      </table>
      <p class="card-foot">GreenMart is the household's biggest single payee — four weekly shops plus top-ups.</p>
    </article>

    <article class="card">
      <div class="card-head"><h2>What the numbers say</h2></div>
      <ul class="insights">
        <li><strong>Biggest category:</strong> ${biggest.name} at ${money(biggest.total)} — ${pct(biggest.total, spent)}% of November's spending. Rent and insurance are fixed, so the lever is elsewhere.</li>
        <li><strong>Month over month:</strong> spending is ${momDir} ${Math.abs(mom)}% against October (${money(prev.spent)} → ${money(current.spent)}).</li>
        <li><strong>Average month:</strong> ${money(avgSpent)} spent over the last six months. November is ${current.spent > avgSpent ? money(current.spent - avgSpent) + ' above' : money(avgSpent - current.spent) + ' below'} that average.</li>
        <li><strong>Cheapest month:</strong> ${bestMonth.label} at ${money(bestMonth.spent)} — the month with the fewest one-off purchases.</li>
        <li><strong>Savings rate:</strong> ${savingsRate}% of income kept this month, against a household target of 25%. On track.</li>
      </ul>
    </article>
  </section>`;
}

export function mount(state) {
  const canvas = document.getElementById('trend');
  if (canvas) drawBars(canvas, historyWithCurrent(state));
  window.__shotReady = true;
}
