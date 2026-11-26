// Hearth — household budget data store.
// One source of truth: every page computes its numbers from this state,
// so the dashboard, budgets, reports and bills can never disagree.
// State persists in localStorage; "Reset to sample data" restores the
// fictional Alder household below.

export const STORE_KEY = 'hearth-budget-v1';
export const HOUSEHOLD = 'The Alder Household';
export const CURRENT_MONTH = '2026-11';

export const CATEGORIES = [
  'Groceries',
  'Dining Out',
  'Housing',
  'Transport',
  'Utilities',
  'Entertainment',
  'Health',
  'Shopping',
];

export const CATEGORY_COLORS = {
  Groceries: '#2e7d5b',
  'Dining Out': '#c97b1e',
  Housing: '#3b5b7d',
  Transport: '#7d5ba6',
  Utilities: '#4a9a9e',
  Entertainment: '#c65d7b',
  Health: '#8a9a3b',
  Shopping: '#a65d3b',
};

const tx = (date, payee, category, amount, note) => ({
  id: `tx-${date}-${payee.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  date,
  payee,
  category,
  amount, // negative = money out, positive = money in
  note: note || '',
});

export function sampleData() {
  return {
    household: HOUSEHOLD,
    month: CURRENT_MONTH,
    income: [
      { date: '2026-11-01', payee: 'Paycheck — Maya (Northwind Studio)', amount: 3200 },
      { date: '2026-11-15', payee: 'Paycheck — Tom (Harbor Logistics)', amount: 3200 },
      { date: '2026-11-20', payee: 'Freelance illustration — Maya', amount: 450 },
    ],
    transactions: [
      tx('2026-11-01', 'Maple Court Rent', 'Housing', -1750, 'Monthly rent, 3-bed flat'),
      tx('2026-11-02', 'GreenMart', 'Groceries', -148.2, 'Weekly shop'),
      tx('2026-11-03', 'Noodle House', 'Dining Out', -46.5, 'Family dinner'),
      tx('2026-11-04', 'FuelStop', 'Transport', -52.3, 'Petrol, full tank'),
      tx('2026-11-04', 'KidsOutfitters', 'Shopping', -128, 'Winter jackets for June & Leo'),
      tx('2026-11-05', 'HomeGuard Insurance', 'Housing', -96, 'Monthly home insurance'),
      tx('2026-11-05', 'City Pharmacy', 'Health', -28.6, 'Cold medicine & plasters'),
      tx('2026-11-06', 'GreenMart', 'Groceries', -62.4, 'Top-up shop'),
      tx('2026-11-06', 'Riverside Cinema', 'Entertainment', -42, 'Two adult + two child tickets'),
      tx('2026-11-07', 'Corner Cafe', 'Dining Out', -18.2, 'Coffee & pastries'),
      tx('2026-11-08', 'City Power', 'Utilities', -128.4, 'Electricity, October usage'),
      tx('2026-11-09', 'Riverside Farmers Market', 'Groceries', -38.5, 'Vegetables, eggs, bread'),
      tx('2026-11-09', 'BrightSmile Dental', 'Health', -65, 'Check-up for Leo'),
      tx('2026-11-10', 'City Transit', 'Transport', -48, 'Monthly bus passes for the kids'),
      tx('2026-11-10', 'Paper & Pens', 'Shopping', -34.2, 'School supplies'),
      tx('2026-11-11', 'Pizza Napoli', 'Dining Out', -32.9, 'Pizza night'),
      tx('2026-11-12', 'GreenMart', 'Groceries', -152.75, 'Weekly shop'),
      tx('2026-11-12', 'FastNet', 'Utilities', -79, 'Fibre internet'),
      tx('2026-11-13', 'StreamBox', 'Entertainment', -17.99, 'Monthly streaming'),
      tx('2026-11-14', 'FuelStop', 'Transport', -49.8, 'Petrol'),
      tx('2026-11-14', 'Home & Co', 'Shopping', -46.9, 'New kettle'),
      tx('2026-11-15', 'AquaCity Water', 'Utilities', -61.75, 'Water bill'),
      tx('2026-11-15', 'Office Lunch', 'Dining Out', -24.75, 'Tom, lunch with coworkers'),
      tx('2026-11-16', 'Corner Bakery', 'Groceries', -24.6, 'Bread, cheese & deli'),
      tx('2026-11-16', 'Science Museum', 'Entertainment', -36, 'Family tickets'),
      tx('2026-11-17', 'FuelStop', 'Transport', -22.5, 'Car wash & parking'),
      tx('2026-11-17', 'FitLife Gym', 'Health', -45, 'Monthly membership'),
      tx('2026-11-18', 'Burger Barn', 'Dining Out', -38.4, 'Dinner after football practice'),
      tx('2026-11-18', 'WorkWear', 'Shopping', -89, "Tom's work shoes"),
      tx('2026-11-19', 'GreenMart', 'Groceries', -139.9, 'Weekly shop'),
      tx('2026-11-19', 'MobilePlus', 'Utilities', -95, 'Family phone plan'),
      tx('2026-11-20', 'City Pharmacy', 'Health', -19.4, 'Vitamins'),
      tx('2026-11-21', 'Riverside Farmers Market', 'Groceries', -41.25, 'Fruit & vegetables'),
      tx('2026-11-21', 'PageTurner Books', 'Entertainment', -14.5, 'eBook & audiobook'),
      tx('2026-11-22', 'FuelStop', 'Transport', -55.4, 'Petrol'),
      tx('2026-11-22', 'Linen House', 'Shopping', -72.5, 'Bedding set'),
      tx('2026-11-23', 'GreenMart', 'Groceries', -58.3, 'Top-up shop'),
      tx('2026-11-25', 'ToyChest', 'Shopping', -41.3, "Leo's birthday gift"),
      tx('2026-11-26', 'GreenMart', 'Groceries', -146.8, 'Weekly shop'),
      tx('2026-11-24', 'Sushi Go', 'Dining Out', -54.8, 'Sushi takeaway'),
    ],
    budgets: {
      Groceries: 950,
      'Dining Out': 200,
      Housing: 1950,
      Transport: 420,
      Utilities: 380,
      Entertainment: 200,
      Health: 250,
      Shopping: 500,
    },
    history: [
      { month: '2026-06', label: 'Jun', income: 6720, spent: 3980 },
      { month: '2026-07', label: 'Jul', income: 6850, spent: 4215 },
      { month: '2026-08', label: 'Aug', income: 6850, spent: 4090 },
      { month: '2026-09', label: 'Sep', income: 6980, spent: 4380 },
      { month: '2026-10', label: 'Oct', income: 6850, spent: 3965 },
    ],
    goals: [
      { id: 'goal-emergency', name: 'Emergency fund', target: 12000, saved: 8450, note: 'Six months of essential spending, kept in a separate savings account.' },
      { id: 'goal-holiday', name: 'Bali family holiday', target: 2600, saved: 1720, note: 'Flights and a week by the beach next school break.' },
      { id: 'goal-washer', name: 'New washing machine', target: 950, saved: 610, note: 'The old one leaks; replacing it before it floods the kitchen.' },
    ],
    bills: [
      { id: 'bill-rent', name: 'Rent — Maple Court', amount: 1750, due: '2026-11-01', paid: true },
      { id: 'bill-power', name: 'Electricity — City Power', amount: 128.4, due: '2026-11-08', paid: true },
      { id: 'bill-internet', name: 'Internet — FastNet', amount: 79, due: '2026-11-12', paid: true },
      { id: 'bill-water', name: 'Water — AquaCity', amount: 61.75, due: '2026-11-15', paid: false },
      { id: 'bill-phone', name: 'Phone plan — MobilePlus', amount: 95, due: '2026-11-18', paid: true },
      { id: 'bill-gym', name: 'Gym — FitLife', amount: 45, due: '2026-11-20', paid: false },
      { id: 'bill-insurance', name: 'Home insurance — HomeGuard', amount: 96, due: '2026-11-25', paid: false },
      { id: 'bill-stream', name: 'Streaming — StreamBox', amount: 17.99, due: '2026-11-28', paid: false },
    ],
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch (e) {
    // Corrupt storage: fall through to sample data.
  }
  return sampleData();
}

export function saveState(state) {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

export function resetState() {
  const fresh = sampleData();
  saveState(fresh);
  return fresh;
}

// ---- Calculations: every page uses these, so numbers always agree. ----

export function monthIncome(state) {
  return state.income.reduce((sum, row) => sum + row.amount, 0);
}

export function monthSpent(state) {
  return state.transactions.reduce((sum, t) => sum + Math.max(0, -t.amount), 0);
}

export function monthSaved(state) {
  return monthIncome(state) - monthSpent(state);
}

export function budgetTotal(state) {
  return Object.values(state.budgets).reduce((sum, v) => sum + v, 0);
}

export function categoryTotals(state) {
  const totals = {};
  for (const c of CATEGORIES) totals[c] = 0;
  for (const t of state.transactions) {
    if (t.amount < 0 && totals[t.category] !== undefined) totals[t.category] += -t.amount;
  }
  return totals;
}

export function unpaidBills(state) {
  return state.bills.filter((b) => !b.paid);
}

export function unpaidBillsTotal(state) {
  return unpaidBills(state).reduce((sum, b) => sum + b.amount, 0);
}

export function goalsSavedTotal(state) {
  return state.goals.reduce((sum, g) => sum + g.saved, 0);
}

export function historyWithCurrent(state) {
  return [...state.history, { month: state.month, label: 'Nov', income: monthIncome(state), spent: round2(monthSpent(state)) }];
}

export function topPayees(state, limit = 5) {
  const byPayee = {};
  for (const t of state.transactions) {
    if (t.amount >= 0) continue;
    byPayee[t.payee] = (byPayee[t.payee] || 0) + -t.amount;
  }
  return Object.entries(byPayee)
    .map(([payee, total]) => ({ payee, total: round2(total) }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}

export function round2(n) {
  return Math.round(n * 100) / 100;
}

export function money(n) {
  const sign = n < 0 ? '−' : '';
  return `${sign}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function money0(n) {
  return `$${Math.round(n).toLocaleString('en-US')}`;
}

export function pct(numerator, denominator) {
  if (!denominator) return 0;
  return Math.round((numerator / denominator) * 100);
}

export function fmtDate(iso) {
  const [, m, d] = iso.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[Number(m) - 1]} ${Number(d)}`;
}

export function monthLabel(isoMonth) {
  const [y, m] = isoMonth.split('-');
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${months[Number(m) - 1]} ${y}`;
}

export function sortedTransactions(state) {
  return [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}
