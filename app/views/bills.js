// Hearth — Bills view: recurring bills with due dates and a paid/unpaid
// toggle that updates the dashboard's upcoming-bills list and totals.
import { money, fmtDate, saveState, unpaidBillsTotal } from '../data.js';

export function render(state) {
  const paid = state.bills.filter((b) => b.paid);
  const unpaid = state.bills.filter((b) => !b.paid);
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);
  const sorted = [...state.bills].sort((a, b) => (a.due < b.due ? -1 : 1));

  return `
  <section class="page-head">
    <div>
      <p class="eyebrow">Recurring, every month</p>
      <h1>Bills</h1>
      <p class="lede">Eight recurring bills in November totalling ${money(paidTotal + unpaidBillsTotal(state))}. Mark one paid and the dashboard's upcoming-bills list updates at once.</p>
    </div>
  </section>

  <section class="cards" aria-label="Bills summary">
    <article class="card stat"><span class="stat-label">Paid this month</span><strong class="stat-value good">${money(paidTotal)}</strong><span class="stat-sub">${paid.length} of ${state.bills.length} bills</span></article>
    <article class="card stat"><span class="stat-label">Still to pay</span><strong class="stat-value">${money(unpaidBillsTotal(state))}</strong><span class="stat-sub">${unpaid.length} bills unpaid</span></article>
    <article class="card stat"><span class="stat-label">Next due</span><strong class="stat-value">${unpaid.length ? `${fmtDate(unpaid[0].due)} · ${money(unpaid[0].amount)}` : 'Nothing left'}</strong><span class="stat-sub">${unpaid.length ? unpaid[0].name : 'All bills paid'}</span></article>
  </section>

  <section class="card">
    <div class="card-head"><h2>November bills</h2><span class="muted">Toggle a bill when you pay it</span></div>
    <ul class="bill-list">
      ${sorted.map((b) => `<li class="bill-row ${b.paid ? 'is-paid' : ''}">
        <label class="bill-check">
          <input type="checkbox" data-bill="${b.id}" ${b.paid ? 'checked' : ''}>
          <span class="bill-name">${b.name}</span>
        </label>
        <span class="bill-due">Due ${fmtDate(b.due)}</span>
        <strong class="bill-amount">${money(b.amount)}</strong>
        <span class="bill-status ${b.paid ? 'paid' : 'due'}">${b.paid ? 'Paid' : 'Unpaid'}</span>
      </li>`).join('')}
    </ul>
    <p class="card-foot">Rent is the household's biggest bill at ${money(1750)} — it leaves the account on the 1st, the same day Maya's paycheck lands, so it is never late. Streaming at ${money(17.99)} is the smallest; it is also the easiest to cancel if money gets tight.</p>
  </section>`;
}

export function mount(state, rerender) {
  document.querySelectorAll('[data-bill]').forEach((box) => {
    box.addEventListener('change', () => {
      const bill = state.bills.find((b) => b.id === box.getAttribute('data-bill'));
      if (!bill) return;
      bill.paid = box.checked;
      saveState(state);
      rerender();
    });
  });
  window.__shotReady = true;
}
