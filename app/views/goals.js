// Hearth — Goals view: savings goals with add-funds controls that move
// money and update the totals shown on every page.
import { money, money0, pct, saveState, round2 } from '../data.js';

export function render(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);

  const cards = state.goals.map((g) => {
    const p = pct(g.saved, g.target);
    const remaining = Math.max(0, g.target - g.saved);
    return `<article class="card goal-card">
      <div class="card-head"><h2>${g.name}</h2><span class="goal-pct">${p}%</span></div>
      <p class="muted">${g.note}</p>
      <div class="goal-numbers"><strong>${money0(g.saved)}</strong><span>saved of ${money0(g.target)}</span></div>
      <div class="bar big"><span style="width:${Math.min(p, 100)}%"></span></div>
      <p class="goal-remaining">${remaining > 0 ? `${money0(remaining)} to go` : 'Goal reached — well done!'}</p>
      <form class="add-funds" data-goal="${g.id}">
        <label>Add funds ($)
          <input type="number" name="amount" min="1" step="1" placeholder="50" required>
        </label>
        <button class="btn primary" type="submit">Add to goal</button>
      </form>
      <p class="form-note" data-msg="${g.id}" role="status"></p>
    </article>`;
  }).join('');

  return `
  <section class="page-head">
    <div>
      <p class="eyebrow">Saving with a purpose</p>
      <h1>Savings goals</h1>
      <p class="lede">Three goals, ${money0(totalSaved)} saved toward ${money0(totalTarget)} in total. Adding funds moves money out of this month's spare cash and into the goal — the dashboard and reports update with it.</p>
    </div>
  </section>

  <section class="cards" aria-label="Goals summary">
    <article class="card stat"><span class="stat-label">Saved across goals</span><strong class="stat-value">${money0(totalSaved)}</strong><span class="stat-sub">${state.goals.length} goals</span></article>
    <article class="card stat"><span class="stat-label">Still to save</span><strong class="stat-value">${money0(totalTarget - totalSaved)}</strong><span class="stat-sub">across all goals</span></article>
    <article class="card stat"><span class="stat-label">Overall progress</span><strong class="stat-value good">${pct(totalSaved, totalTarget)}%</strong><span class="stat-sub">of all targets</span></article>
  </section>

  <section class="grid-3">${cards}</section>

  <section class="card">
    <h2>How the Alder household saves</h2>
    <p>Payday comes twice a month. On each payday, $400 moves to the emergency fund before anything else is spent — pay yourself first, then live on what is left. The holiday fund gets whatever is left in Dining Out's budget at month end, and the washing-machine fund gets $50 a month. At the current pace the emergency fund reaches its $12,000 target in about nine months.</p>
  </section>`;
}

export function mount(state, rerender) {
  document.querySelectorAll('.add-funds').forEach((form) => {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const id = form.getAttribute('data-goal');
      const amount = Math.abs(Number(new FormData(form).get('amount')));
      if (!amount || Number.isNaN(amount)) return;
      const goal = state.goals.find((g) => g.id === id);
      if (!goal) return;
      goal.saved = round2(goal.saved + amount);
      saveState(state);
      const msg = document.querySelector(`[data-msg="${id}"]`);
      if (msg) msg.textContent = `Added ${money(amount)} to ${goal.name}. New total: ${money(goal.saved)}.`;
      rerender();
    });
  });
  window.__shotReady = true;
}
