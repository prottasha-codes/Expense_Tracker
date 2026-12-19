import {commit as commitLocal} from './device-store.js'
import {prepareEntry} from './ledger.js'
import {
  getSession,
  startLocalOnlySession,
  registerUser,
  loginUser,
  logoutUser,
  updateProfile,
  loadUserData,
  syncNow,
  saveTransaction,
  removeTransaction,
  createCategory,
  updateCategoryBudget,
  removeCategory,
  computeBudgetStatus,
  computeLocalReport
} from './api.js';
import { renderDonutChart, renderMonthlyBarChart } from './charts.js';

const CURRENCY_SYMBOLS = {
  BDT: '৳',
  USD: '$',
  EUR: '€',
  GBP: '£',
  INR: '₹'
};

const I18N = {
  en: {
    authSubtitle: 'Simple, private & offline-first personal finance',
    useLocalDevice: 'Use Privately on This Device (No Login)',
    localDeviceHint: 'All data stays 100% on your own phone/PC — zero account needed',
    orCloudSync: 'OR SYNC ACROSS DEVICES',
    signIn: 'Sign In',
    createAccount: 'Create Account',
    fullName: 'Full Name',
    currency: 'Currency',
    monthlySalary: 'Monthly Salary',
    email: 'Email',
    password: 'Password',
    dashboard: 'Dashboard',
    budgets: 'Budgets & Alerts',
    transactions: 'Transactions',
    reports: 'Reports',
    settings: 'Settings',
    logout: 'Switch / Sign Out',
    syncNow: 'Sync',
    installApp: 'Install App',
    addTransaction: 'Add Expense / Income',
    monthIncome: 'This Month Income',
    monthExpense: 'This Month Expense',
    safeDailySpend: 'Safe Daily Spend Left',
    budgetHealth: 'Categories On Track',
    expenseByCategory: 'Expense by Category',
    clickSliceHint: 'Click a category to inspect',
    monthlyCashflow: 'Monthly Cashflow',
    recentTransactions: 'Recent Transactions',
    viewAll: 'View All',
    overallBudget: 'Monthly Budget Cap',
    remainingBudget: 'Remaining Budget',
    salaryAndCapSetup: 'Monthly Salary & Overall Budget Cap',
    categoryBudgets: 'Per-Category Monthly Budgets',
    allTypes: 'All Types',
    expense: 'Expense',
    income: 'Income',
    allCategories: 'All Categories',
    thisMonth: 'This Month',
    lastMonth: 'Last Month',
    last3Months: 'Last 3 Months',
    thisYear: 'This Year',
    allTime: 'All Time',
    customRange: 'Custom Range',
    printReport: 'Print / PDF',
    totalIncome: 'Total Income',
    totalExpense: 'Total Expense',
    avgDailySpend: 'Daily Avg Spend',
    topCategory: 'Top Expense Category',
    spendingShare: 'Spending Share',
    categoryBreakdown: 'Category Breakdown',
    category: 'Category',
    type: 'Type',
    count: 'Txns',
    amount: 'Amount',
    share: 'Share',
    profileSettings: 'Profile & Currency',
    saveProfile: 'Save Profile',
    addCategory: 'Add Custom Category',
    categoryName: 'Category Name',
    monthlyBudget: 'Monthly Budget',
    icon: 'Icon',
    color: 'Color',
    createCategory: 'Create Category',
    manageCategories: 'Categories',
    title: 'Title',
    date: 'Date',
    note: 'Note (optional)',
    cancel: 'Cancel',
    save: 'Save'
  },
  bn: {
    authSubtitle: 'সহজ, ব্যক্তিগত ও অফলাইন-ফার্স্ট খরচ ট্র্যাকার',
    useLocalDevice: 'লগইন ছাড়াই নিজের ডিভাইসে ব্যবহার করুন',
    localDeviceHint: 'আপনার সব ডেটা শুধু আপনার ডিভাইসেই থাকবে — কোনো অ্যাকাউন্ট লাগবে না',
    orCloudSync: 'অথবা অনলাইন অ্যাকাউন্টে সিঙ্ক করুন',
    signIn: 'লগইন করুন',
    createAccount: 'নতুন অ্যাকাউন্ট',
    fullName: 'পূর্ণ নাম',
    currency: 'মুদ্রা',
    monthlySalary: 'মাসিক বেতন',
    email: 'ইমেইল',
    password: 'পাসওয়ার্ড',
    dashboard: 'ড্যাশবোর্ড',
    budgets: 'বাজেট ও সতর্কতা',
    transactions: 'লেনদেন',
    reports: 'রিপোর্ট',
    settings: 'সেটিংস',
    logout: 'অ্যাকাউন্ট পরিবর্তন / লগআউট',
    syncNow: 'সিঙ্ক',
    installApp: 'অ্যাপ ইনস্টল',
    addTransaction: 'খরচ / আয় যোগ করুন',
    monthIncome: 'এই মাসের আয়',
    monthExpense: 'এই মাসের খরচ',
    safeDailySpend: 'দৈনিক নিরাপদ খরচ বাকি',
    budgetHealth: 'বাজেটের ভেতরে খাত',
    expenseByCategory: 'ক্যাটাগরি অনুযায়ী খরচ',
    clickSliceHint: 'বিস্তারিত দেখতে খাতে ক্লিক করুন',
    monthlyCashflow: 'মাসিক আয় ও খরচ',
    recentTransactions: 'সাম্প্রতিক লেনদেন',
    viewAll: 'সব দেখুন',
    overallBudget: 'মোট মাসিক বাজেট সীমা',
    remainingBudget: 'বাকি বাজেট',
    salaryAndCapSetup: 'মাসিক বেতন ও মোট বাজেট সেটআপ',
    categoryBudgets: 'প্রতিটি খাতের মাসিক বাজেট',
    allTypes: 'সব ধরন',
    expense: 'খরচ',
    income: 'আয়',
    allCategories: 'সব ক্যাটাগরি',
    thisMonth: 'এই মাস',
    lastMonth: 'গত মাস',
    last3Months: 'গত ৩ মাস',
    thisYear: 'এই বছর',
    allTime: 'সব সময়',
    customRange: 'কাস্টম তারিখ',
    printReport: 'প্রিন্ট / PDF',
    totalIncome: 'মোট আয়',
    totalExpense: 'মোট খরচ',
    avgDailySpend: 'দৈনিক গড় খরচ',
    topCategory: 'সর্বোচ্চ খরচের খাত',
    spendingShare: 'খরচের অনুপাত',
    categoryBreakdown: 'ক্যাটাগরি ভিত্তিক বিশ্লেষণ',
    category: 'ক্যাটাগরি',
    type: 'ধরন',
    count: 'সংখ্যা',
    amount: 'পরিমাণ',
    share: 'শতাংশ',
    profileSettings: 'প্রোফাইল ও মুদ্রা',
    saveProfile: 'সংরক্ষণ করুন',
    addCategory: 'নতুন ক্যাটাগরি যোগ করুন',
    categoryName: 'ক্যাটাগরির নাম',
    monthlyBudget: 'মাসিক বাজেট',
    icon: 'আইকন',
    color: 'রং',
    createCategory: 'তৈরি করুন',
    manageCategories: 'ক্যাটাগরি তালিকা',
    title: 'বিবরণ',
    date: 'তারিখ',
    note: 'নোট (ঐচ্ছিক)',
    cancel: 'বাতিল',
    save: 'সংরক্ষণ'
  }
};

const state = {
  user: null,
  categories: [],
  transactions: [],
  pendingCount: 0,
  authMode: 'login',
  activeView: 'dashboard',
  txModalType: 'expense',
  lang: localStorage.getItem('et_lang') || 'en',
  theme: localStorage.getItem('et_theme') || 'dark',
  deferredInstallPrompt: null,
  lastAlertKey: ''
};

const $ = (id) => document.getElementById(id);

function formatMoney(amount) {
  const code = (state.user && state.user.currency) || 'BDT';
  const sym = CURRENCY_SYMBOLS[code] || `${code} `;
  const val = Number(amount || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return `${sym}${val}`;
}

function getMonthBounds(offsetMonths = 0) {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() + offsetMonths, 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const lastDay = new Date(y, d.getMonth() + 1, 0).getDate();
  return {
    startDate: `${y}-${m}-01`,
    endDate: `${y}-${m}-${String(lastDay).padStart(2, '0')}`
  };
}

function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => el.classList.add('hidden'), 3500);
}

function applyTheme() {
  document.body.classList.toggle('light', state.theme === 'light');
}

function applyTranslations() {
  const dict = I18N[state.lang] || I18N.en;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });
  const heading = $('view-heading');
  if (heading && dict[state.activeView]) {
    heading.textContent = dict[state.activeView];
  }
}

function updateConnectivityPill() {
  const pill = $('status-pill');
  const text = $('status-text');
  if (state.user && state.user.localOnly) {
    pill.classList.remove('offline');
    text.textContent = 'Device-Only • Private';
    return;
  }
  if (!navigator.onLine) {
    pill.classList.add('offline');
    text.textContent = state.pendingCount > 0
      ? `Offline • ${state.pendingCount} pending`
      : 'Offline • Saved Locally';
  } else if (state.pendingCount > 0) {
    pill.classList.add('offline');
    text.textContent = `Online • ${state.pendingCount} pending`;
  } else {
    pill.classList.remove('offline');
    text.textContent = 'Online • Synced';
  }
}

function switchView(view) {
  state.activeView = view;
  document.querySelectorAll('.view-pane').forEach((el) => el.classList.add('hidden'));
  $(`view-${view}`).classList.remove('hidden');

  document.querySelectorAll('.nav-btn, #mobile-nav button').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-view') === view);
  });

  const dict = I18N[state.lang] || I18N.en;
  $('view-heading').textContent = dict[view] || view;
  renderAll();
}

function getCategoryMeta(catId) {
  return state.categories.find((c) => c.id === catId) || { icon: '🏷️', color: '#64748b' };
}

function sendBrowserAlert(title, body) {
  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, { body, icon: '/icons/icon-192.png' });
    } catch {}
  }
}

function renderInspirationAndAlerts(notifyIfTriggered = false) {
  const { startDate, endDate } = getMonthBounds(0);
  const budgetStatus = computeBudgetStatus(
    state.user,
    state.categories,
    state.transactions,
    startDate,
    endDate
  );

  const banner = $('inspiration-banner');
  const titleEl = $('banner-title');
  const textEl = $('banner-text');

  banner.classList.remove('warning', 'exceeded');
  if (budgetStatus.mood === 'exceeded') {
    banner.classList.add('exceeded');
    const first = budgetStatus.alerts.find((a) => a.exceeded);
    titleEl.textContent = `⚠️ Budget Exceeded: ${first.name} (${first.pct}% used)`;
    textEl.textContent = `${formatMoney(first.spent)} / ${formatMoney(first.limit)} — ${budgetStatus.inspiration}`;
    if (notifyIfTriggered) {
      const key = `${first.name}:${first.spent}`;
      if (key !== state.lastAlertKey) {
        state.lastAlertKey = key;
        showToast(`⚠️ Budget Alert: ${first.name} exceeded!`);
        sendBrowserAlert('Budget Exceeded Alert', `${first.name}: ${formatMoney(first.spent)} / ${formatMoney(first.limit)}. ${budgetStatus.inspiration}`);
      }
    }
  } else if (budgetStatus.mood === 'warning') {
    banner.classList.add('warning');
    const first = budgetStatus.alerts[0];
    titleEl.textContent = `🔔 Approaching Limit: ${first.name} (${first.pct}% used)`;
    textEl.textContent = `${formatMoney(first.spent)} / ${formatMoney(first.limit)} — ${budgetStatus.inspiration}`;
    if (notifyIfTriggered) {
      const key = `${first.name}:${first.spent}`;
      if (key !== state.lastAlertKey) {
        state.lastAlertKey = key;
        showToast(`🔔 Heads up: ${first.name} at ${first.pct}% of budget`);
        sendBrowserAlert('Budget Warning', `${first.name} is at ${first.pct}% of your monthly limit. ${budgetStatus.inspiration}`);
      }
    }
  } else {
    titleEl.textContent = `✨ On Track (${budgetStatus.onTrackCount}/${budgetStatus.budgetedCount} categories healthy)`;
    textEl.textContent = budgetStatus.inspiration;
  }

  return budgetStatus;
}

function renderTxRows(container, list) {
  if (list.length === 0) {
    container.innerHTML = `<div class="chart-empty">No transactions found. Tap a quick chip or "+ Add Expense / Income" to start!</div>`;
    return;
  }

  container.innerHTML = list
    .map((tx) => {
      const cat = getCategoryMeta(tx.category_id);
      const sign = tx.type === 'income' ? '+' : '-';
      return `
        <div class="tx-row">
          <div class="tx-left">
            <div class="tx-icon" style="background:${cat.color}22; border:1px solid ${cat.color}55;">${escapeHtml(cat.icon)}</div>
            <div style="min-width:0;">
              <div class="tx-title">${escapeHtml(tx.title)}</div>
              <div class="tx-meta">${escapeHtml(tx.category_name)} • ${tx.date}${tx.note ? ` • ${escapeHtml(tx.note)}` : ''}</div>
            </div>
          </div>
          <div class="tx-right">
            <span class="tx-amount ${tx.type}">${sign}${formatMoney(tx.amount)}</span>
            <button class="icon-btn" data-edit-id="${tx.id}" title="Edit">✏️</button>
            <button class="icon-btn" data-del-id="${tx.id}" title="Delete">🗑️</button>
          </div>
        </div>
      `;
    })
    .join('');

  container.querySelectorAll('[data-edit-id]').forEach((btn) => {
    btn.addEventListener('click', () => openTxModal(btn.getAttribute('data-edit-id')));
  });
  container.querySelectorAll('[data-del-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-del-id');
      if(state.user.localOnly){
        const previous=state.transactions.find(t=>t.id===id)
        if(!previous||!confirm('Delete this entry?'))return
        try{await commitLocal(state.user.id,[previous],[])}catch(e){showToast(e.message);return}
      }else await removeTransaction(state.user.id, id);
      await refreshData();
      showToast('Transaction deleted');
    });
  });
}

function inspectCategoryTransactions(catId) {
  switchView('transactions');
  $('tx-filter-cat').value = catId;
  renderTransactionsView();
}

function renderDashboard(budgetStatus) {
  const { startDate, endDate } = getMonthBounds(0);
  const report = computeLocalReport(state.transactions, state.categories, startDate, endDate);

  $('dash-income').textContent = formatMoney(report.summary.totalIncome);
  $('dash-expense').textContent = formatMoney(report.summary.totalExpense);
  $('dash-safe-daily').textContent = formatMoney(budgetStatus.safeDailySpend);
  $('dash-discipline').textContent = `${budgetStatus.onTrackCount} / ${budgetStatus.budgetedCount}`;

  const expCats = report.byCategory.filter((c) => c.type === 'expense');
  renderDonutChart(
    $('dash-donut'),
    expCats,
    report.summary.totalExpense,
    formatMoney,
    'No expenses this month yet',
    inspectCategoryTransactions
  );
  renderMonthlyBarChart($('dash-bar'), report.monthlyTrend, formatMoney);
  renderTxRows($('dash-recent-list'), state.transactions.slice(0, 6));
}

function renderBudgetsView(budgetStatus) {
  $('bud-salary').textContent = formatMoney(budgetStatus.monthlySalary);
  $('bud-cap').textContent = formatMoney(budgetStatus.overallBudget);
  $('bud-spent').textContent = formatMoney(budgetStatus.totalSpent);
  $('bud-remaining').textContent = formatMoney(budgetStatus.remainingOverall);
  $('bud-remaining').className = `stat-value ${budgetStatus.remainingOverall < 0 ? 'expense' : 'income'}`;

  $('bud-input-salary').value = state.user.monthlySalary || 0;
  $('bud-input-cap').value = state.user.overallBudget || 0;

  const container = $('bud-category-list');
  container.innerHTML = budgetStatus.expenseCategories
    .map((cat) => {
      const barColor = cat.status === 'exceeded' ? '#f43f5e' : cat.status === 'warning' ? '#f59e0b' : '#10b981';
      const widthPct = Math.min(100, cat.pct);
      return `
        <div class="budget-card">
          <div class="budget-card-top">
            <div>
              <strong>${escapeHtml(cat.icon)} ${escapeHtml(cat.name)}</strong>
              <div class="tx-meta">
                Spent ${formatMoney(cat.spent)} of ${formatMoney(cat.budget)}
                ${cat.budget > 0 ? `(${cat.pct}% • ${cat.remaining >= 0 ? `${formatMoney(cat.remaining)} left` : `Over by ${formatMoney(Math.abs(cat.remaining))}`})` : '(No limit set)'}
              </div>
            </div>
            <div style="display:flex; align-items:center; gap:6px;">
              <input class="budget-inline-input" type="number" min="0" step="100" value="${cat.budget}" data-budget-input="${cat.id}" />
              <button class="btn btn-secondary" type="button" data-save-budget="${cat.id}">Save</button>
            </div>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${widthPct}%; background:${barColor};"></div>
          </div>
        </div>
      `;
    })
    .join('');

  container.querySelectorAll('[data-save-budget]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const catId = btn.getAttribute('data-save-budget');
      const input = container.querySelector(`[data-budget-input="${catId}"]`);
      const cat = state.categories.find((c) => c.id === catId);
      if (!cat) return;
      await updateCategoryBudget(state.user.id, cat, Number(input.value || 0));
      await refreshData();
      showToast(`Budget updated for ${cat.name}`);
    });
  });
}

function renderTransactionsView() {
  const catSelect = $('tx-filter-cat');
  const prevCat = catSelect.value;
  catSelect.innerHTML = `<option value="all">${(I18N[state.lang] || I18N.en).allCategories}</option>` +
    state.categories.map((c) => `<option value="${c.id}">${escapeHtml(c.icon)} ${escapeHtml(c.name)}</option>`).join('');
  if (prevCat) catSelect.value = prevCat;

  const q = $('tx-search').value.trim().toLowerCase();
  const type = $('tx-filter-type').value;
  const catId = $('tx-filter-cat').value;
  const start = $('tx-filter-start').value;
  const end = $('tx-filter-end').value;

  const filtered = state.transactions.filter((tx) => {
    if (type !== 'all' && tx.type !== type) return false;
    if (catId !== 'all' && tx.category_id !== catId) return false;
    if (start && tx.date < start) return false;
    if (end && tx.date > end) return false;
    if (q) {
      const hay = `${tx.title} ${tx.note} ${tx.category_name}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  renderTxRows($('tx-full-list'), filtered);
}

function getReportDatesFromPreset() {
  const preset = $('rep-preset').value;
  const now = new Date();
  if (preset === 'this-month') return getMonthBounds(0);
  if (preset === 'last-month') return getMonthBounds(-1);
  if (preset === 'last-3-months') {
    return { startDate: getMonthBounds(-2).startDate, endDate: getMonthBounds(0).endDate };
  }
  if (preset === 'this-year') {
    const y = now.getFullYear();
    return { startDate: `${y}-01-01`, endDate: `${y}-12-31` };
  }
  if (preset === 'all-time') {
    return { startDate: '2000-01-01', endDate: '2099-12-31' };
  }
  return {
    startDate: $('rep-start').value || getMonthBounds(0).startDate,
    endDate: $('rep-end').value || getMonthBounds(0).endDate
  };
}

function renderReportsView() {
  const { startDate, endDate } = getReportDatesFromPreset();
  if ($('rep-preset').value !== 'custom') {
    $('rep-start').value = startDate;
    $('rep-end').value = endDate;
  }

  const report = computeLocalReport(state.transactions, state.categories, startDate, endDate);
  $('rep-income').textContent = formatMoney(report.summary.totalIncome);
  $('rep-expense').textContent = formatMoney(report.summary.totalExpense);
  $('rep-daily-avg').textContent = formatMoney(report.summary.avgDailyExpense);

  const expCats = report.byCategory.filter((c) => c.type === 'expense');
  $('rep-top-cat').textContent = expCats[0]
    ? `${expCats[0].icon} ${expCats[0].categoryName} (${expCats[0].percentage}%)`
    : '—';

  renderDonutChart($('rep-donut'), expCats, report.summary.totalExpense, formatMoney, 'No expenses in this period', inspectCategoryTransactions);
  renderMonthlyBarChart($('rep-bar'), report.monthlyTrend, formatMoney);

  const tbody = $('rep-table-body');
  if (report.byCategory.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--muted); padding:24px;">No transactions in this period.</td></tr>`;
  } else {
    tbody.innerHTML = report.byCategory
      .map(
        (c) => `
      <tr>
        <td>${escapeHtml(c.icon)} ${escapeHtml(c.categoryName)}</td>
        <td><span class="tx-amount ${c.type}">${c.type}</span></td>
        <td>${c.count}</td>
        <td><strong>${formatMoney(c.total)}</strong></td>
        <td style="min-width:130px;">
          <div style="display:flex; align-items:center; gap:8px;">
            <div class="progress-track">
              <div class="progress-fill" style="width:${c.percentage}%; background:${c.color};"></div>
            </div>
            <span>${c.percentage}%</span>
          </div>
        </td>
      </tr>`
      )
      .join('');
  }
}

function renderSettingsView() {
  $('prof-name').value = state.user.name || '';
  $('prof-currency').value = state.user.currency || 'BDT';

  const container = $('settings-cat-list');
  container.innerHTML = state.categories
    .map(
      (c) => `
      <div class="tx-row">
        <div class="tx-left">
          <div class="tx-icon" style="background:${c.color}22; border:1px solid ${c.color}55;">${escapeHtml(c.icon)}</div>
          <div>
            <div class="tx-title">${escapeHtml(c.name)}</div>
            <div class="tx-meta">${c.type}${c.type === 'expense' ? ` • Budget: ${formatMoney(c.monthly_budget || 0)}` : ''}</div>
          </div>
        </div>
        <button class="icon-btn" data-del-cat="${c.id}" title="Delete Category">🗑️</button>
      </div>`
    )
    .join('');

  container.querySelectorAll('[data-del-cat]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await removeCategory(state.user.id, btn.getAttribute('data-del-cat'));
      await refreshData();
      showToast('Category removed');
    });
  });
}

function renderAll(notifyAlerts = false) {
  if (!state.user) return;
  $('sidebar-user').textContent = `${state.user.name} (${state.user.currency})`;
  $('btn-sync').classList.toggle('hidden', Boolean(state.user.localOnly));
  updateConnectivityPill();

  const budgetStatus = renderInspirationAndAlerts(notifyAlerts);
  if (state.activeView === 'dashboard') renderDashboard(budgetStatus);
  if (state.activeView === 'budgets') renderBudgetsView(budgetStatus);
  if (state.activeView === 'transactions') renderTransactionsView();
  if (state.activeView === 'reports') renderReportsView();
  if (state.activeView === 'settings') renderSettingsView();
}

async function refreshData(notifyAlerts = false) {
  if (!state.user) return;
  const data = await loadUserData(state.user.id);
  state.categories = data.categories;
  state.transactions = data.transactions;
  state.pendingCount = data.pendingCount;
  renderAll(notifyAlerts);
}

function populateModalCategories(type, selectedId = null) {
  const list = state.categories.filter((c) => c.type === type);
  const sel = $('tx-category');
  sel.innerHTML = list
    .map((c) => `<option value="${c.id}">${escapeHtml(c.icon)} ${escapeHtml(c.name)}</option>`)
    .join('');
  if (selectedId && list.some((c) => c.id === selectedId)) {
    sel.value = selectedId;
  }
}

function setModalType(type, selectedCatId = null) {
  state.txModalType = type;
  $('type-expense-btn').className = `type-pill ${type === 'expense' ? 'active-expense' : ''}`;
  $('type-income-btn').className = `type-pill ${type === 'income' ? 'active-income' : ''}`;
  populateModalCategories(type, selectedCatId);
}

function openTxModal(editId = null, preset = null) {
  const existing = editId ? state.transactions.find((t) => t.id === editId) : null;
  state.originalEntry=existing
  state.entryOperation={id:crypto.randomUUID(),at:new Date().toISOString()}
  $('tx-id').value = existing ? existing.id : '';
  $('tx-amount').value = existing ? existing.amount : '';
  $('tx-title').value = existing ? existing.title : (preset ? preset.title : '');
  $('tx-date').value = existing ? existing.date : new Date().toISOString().slice(0, 10);
  $('tx-note').value = existing ? existing.note || '' : '';

  const type = existing ? existing.type : (preset && preset.type ? preset.type : 'expense');
  let selectedCatId = existing ? existing.category_id : null;
  if (!selectedCatId && preset && preset.catName) {
    const match = state.categories.find((c) => c.type === type && c.name === preset.catName);
    if (match) selectedCatId = match.id;
  }

  setModalType(type, selectedCatId);
  $('tx-modal').classList.remove('hidden');
  setTimeout(() => $('tx-amount').focus(), 20);
}

function closeTxModal() {
  $('tx-modal').classList.add('hidden');
}

function exportCsv() {
  const { startDate, endDate } = getReportDatesFromPreset();
  const report = computeLocalReport(state.transactions, state.categories, startDate, endDate);
  const header = ['Date', 'Type', 'Category', 'Title', 'Amount', 'Note'];
  const rows = report.transactions.map((t) => [
    t.date,
    t.type,
    `"${String(t.category_name).replace(/"/g, '""')}"`,
    `"${String(t.title).replace(/"/g, '""')}"`,
    t.amount,
    `"${String(t.note || '').replace(/"/g, '""')}"`
  ]);
  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `expense-report-${startDate}-to-${endDate}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function enterApp(user) {
  state.user = user;
  $('auth-screen').classList.add('hidden');
  $('app-shell').classList.remove('hidden');
  $('mobile-nav').classList.remove('hidden');
  refreshData(false).then(() => {
    if (!user.localOnly && navigator.onLine) {
      syncNow(user.id).then(() => refreshData(false)).catch(() => {});
    }
  });
}

function exitApp() {
  state.user = null;
  state.categories = [];
  state.transactions = [];
  $('app-shell').classList.add('hidden');
  $('mobile-nav').classList.add('hidden');
  $('auth-screen').classList.remove('hidden');
}

function bindEvents() {
  $('btn-local-mode').addEventListener('click', async () => {
    const user = await startLocalOnlySession();
    enterApp(user);
    showToast('Private device mode ready!');
  });

  $('tab-login').addEventListener('click', () => {
    state.authMode = 'login';
    $('tab-login').classList.add('active');
    $('tab-register').classList.remove('active');
    $('register-fields').classList.add('hidden');
    $('auth-submit').textContent = (I18N[state.lang] || I18N.en).signIn;
    $('auth-error').classList.add('hidden');
  });

  $('tab-register').addEventListener('click', () => {
    state.authMode = 'register';
    $('tab-register').classList.add('active');
    $('tab-login').classList.remove('active');
    $('register-fields').classList.remove('hidden');
    $('auth-submit').textContent = (I18N[state.lang] || I18N.en).createAccount;
    $('auth-error').classList.add('hidden');
  });

  $('auth-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errBox = $('auth-error');
    errBox.classList.add('hidden');
    try {
      const email = $('auth-email').value.trim();
      const password = $('auth-password').value;
      if (state.authMode === 'register') {
        const name = $('auth-name').value.trim();
        const currency = $('auth-currency').value;
        const monthlySalary = Number($('auth-salary').value || 0);
        const user = await registerUser({ name, email, password, currency, monthlySalary });
        enterApp(user);
        showToast('Account created & synced!');
      } else {
        const { user, offline } = await loginUser({ email, password });
        enterApp(user);
        showToast(offline ? 'Signed in (Offline Mode)' : 'Signed in!');
      }
    } catch (err) {
      errBox.textContent = err.message;
      errBox.classList.remove('hidden');
    }
  });

  document.querySelectorAll('.nav-btn, #mobile-nav button').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.getAttribute('data-view')));
  });

  $('btn-banner-budgets').addEventListener('click', () => switchView('budgets'));
  $('btn-view-all-tx').addEventListener('click', () => switchView('transactions'));
  $('btn-add-tx').addEventListener('click', () => openTxModal());
  $('btn-close-modal').addEventListener('click', closeTxModal);
  $('btn-cancel-modal').addEventListener('click', closeTxModal);

  document.querySelectorAll('[data-quick-title]').forEach((chip) => {
    chip.addEventListener('click', () => {
      openTxModal(null, {
        title: chip.getAttribute('data-quick-title'),
        catName: chip.getAttribute('data-quick-cat'),
        type: chip.getAttribute('data-quick-type') || 'expense'
      });
    });
  });

  $('type-expense-btn').addEventListener('click', () => setModalType('expense'));
  $('type-income-btn').addEventListener('click', () => setModalType('income'));

  $('tx-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const catId = $('tx-category').value;
    const cat = state.categories.find((c) => c.id === catId);
    if(state.user.localOnly){
      const previous=state.originalEntry
      try{
        const item=prepareEntry(state.user.id,{
          amount:$('tx-amount').value,title:$('tx-title').value,date:$('tx-date').value,
          wallet:previous?(previous.wallet||'Unassigned'):'Cash'
        },cat,previous,state.entryOperation)
        item.note=$('tx-note').value
        await commitLocal(state.user.id,previous?[previous]:[],[item])
      }catch(e){showToast(e.message);return}
    }else await saveTransaction(state.user.id, {
      id: $('tx-id').value || undefined,
      type: state.txModalType,
      amount: Number($('tx-amount').value),
      title: $('tx-title').value,
      category_id: catId,
      category_name: cat ? cat.name : 'General',
      date: $('tx-date').value,
      note: $('tx-note').value
    });
    closeTxModal();
    await refreshData(true);
    if (state.user.localOnly) {
      showToast('Saved privately on this device');
    } else {
      showToast(navigator.onLine ? 'Saved & synced' : 'Saved offline (will auto-sync)');
    }
  });

  $('budget-salary-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    state.user = await updateProfile(state.user.id, {
      monthlySalary: Number($('bud-input-salary').value || 0),
      overallBudget: Number($('bud-input-cap').value || 0)
    });
    renderAll(true);
    showToast('Salary & monthly budget updated!');
  });

  ['tx-search', 'tx-filter-type', 'tx-filter-cat', 'tx-filter-start', 'tx-filter-end'].forEach((id) => {
    $(id).addEventListener('input', renderTransactionsView);
    $(id).addEventListener('change', renderTransactionsView);
  });

  $('rep-preset').addEventListener('change', renderReportsView);
  $('rep-start').addEventListener('change', () => { $('rep-preset').value = 'custom'; renderReportsView(); });
  $('rep-end').addEventListener('change', () => { $('rep-preset').value = 'custom'; renderReportsView(); });
  $('btn-export-csv').addEventListener('click', exportCsv);
  $('btn-print-report').addEventListener('click', () => window.print());

  $('profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    state.user = await updateProfile(state.user.id, {
      name: $('prof-name').value.trim(),
      currency: $('prof-currency').value
    });
    renderAll();
    showToast('Profile updated');
  });

  $('category-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await createCategory(state.user.id, {
      name: $('cat-name').value,
      type: $('cat-type').value,
      monthly_budget: Number($('cat-budget').value || 0),
      icon: $('cat-icon').value || '🏷️',
      color: $('cat-color').value || '#10b981'
    });
    $('cat-name').value = '';
    $('cat-budget').value = '0';
    await refreshData();
    showToast('Category added');
  });

  const doLogout = async () => {
    await logoutUser();
    exitApp();
  };
  $('btn-logout-side').addEventListener('click', doLogout);
  $('btn-logout-mobile').addEventListener('click', doLogout);

  $('btn-alerts-perm').addEventListener('click', async () => {
    if (!('Notification' in window)) {
      showToast('Browser notifications not supported here; in-app alerts are active!');
      return;
    }
    const perm = await Notification.requestPermission();
    showToast(perm === 'granted' ? 'Browser budget alerts enabled!' : 'Using in-app budget alerts.');
  });

  $('btn-sync').addEventListener('click', async () => {
    if (!state.user || state.user.localOnly) return;
    if (!navigator.onLine) {
      showToast('You are offline. Changes are safely saved locally.');
      return;
    }
    try {
      await syncNow(state.user.id);
      await refreshData();
      showToast('Synced with server!');
    } catch {
      showToast('Sync failed. Will retry when server is reachable.');
    }
  });

  $('btn-theme').addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('et_theme', state.theme);
    applyTheme();
  });

  $('btn-lang').addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'bn' : 'en';
    localStorage.setItem('et_lang', state.lang);
    applyTranslations();
  });

  $('btn-install').addEventListener('click', async () => {
    if (!state.deferredInstallPrompt) return;
    state.deferredInstallPrompt.prompt();
    await state.deferredInstallPrompt.userChoice;
    state.deferredInstallPrompt = null;
    $('btn-install').classList.add('hidden');
  });

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredInstallPrompt = e;
    $('btn-install').classList.remove('hidden');
  });

  window.addEventListener('online', async () => {
    updateConnectivityPill();
    if (state.user && !state.user.localOnly) {
      try {
        await syncNow(state.user.id);
        await refreshData();
        showToast('Back online — synced pending changes!');
      } catch {}
    }
  });

  window.addEventListener('offline', () => {
    updateConnectivityPill();
    showToast('Offline mode active — data saved locally');
  });
}

async function init() {
  applyTheme();
  applyTranslations();
  bindEvents();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  const user = await startLocalOnlySession();
  if (user) {
    enterApp(user);
  }
}

init();
