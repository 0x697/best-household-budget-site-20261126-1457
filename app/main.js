// Hearth — router and app shell. Hash routes, one per page, all linked
// from the persistent nav and footer. State lives in data.js and is shared
// by every view, so all pages show the same numbers.
import { loadState, HOUSEHOLD } from './data.js';
import * as Dashboard from './views/dashboard.js';
import * as Transactions from './views/transactions.js';
import * as Budgets from './views/budgets.js';
import * as Goals from './views/goals.js';
import * as Reports from './views/reports.js';
import * as Bills from './views/bills.js';

const ROUTES = [
  { path: '/', label: 'Dashboard', view: Dashboard },
  { path: '/transactions', label: 'Transactions', view: Transactions },
  { path: '/budgets', label: 'Budgets', view: Budgets },
  { path: '/goals', label: 'Goals', view: Goals },
  { path: '/reports', label: 'Reports', view: Reports },
  { path: '/bills', label: 'Bills', view: Bills },
];

const NAV_LINKS = ROUTES.map(
  (r) => `<a href="#${r.path === '/' ? '/' : r.path}" data-route="${r.path}">${r.label}</a>`,
).join('');

const state = loadState();

function currentRoute() {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  return ROUTES.find((r) => r.path === hash) || ROUTES[0];
}

function render() {
  window.__shotReady = false;
  const route = currentRoute();
  const view = document.getElementById('view');
  view.innerHTML = route.view.render(state);
  document.querySelectorAll('[data-route]').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('data-route') === route.path);
  });
  document.title = `${route.label} · Hearth — ${HOUSEHOLD}`;
  if (typeof route.view.mount === 'function') {
    route.view.mount(state, render);
  } else {
    window.__shotReady = true;
  }
  window.scrollTo(0, 0);
}

document.getElementById('nav').innerHTML = NAV_LINKS;
document.getElementById('foot-nav').innerHTML = NAV_LINKS;
document.getElementById('year').textContent = String(new Date().getFullYear());

window.addEventListener('hashchange', render);
render();
