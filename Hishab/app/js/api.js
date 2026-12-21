import * as vault from './vault.js'
import {deviceSession,seedIfEmpty} from './device-store.js'
import {
  generateId,
  getMeta,
  setMeta,
  saveOfflineCredential,
  verifyOfflineCredential,
  getUserCategories,
  replaceUserCategories,
  putCategory,
  deleteCategoryLocal,
  getUserTransactions,
  replaceUserTransactions,
  putTransaction,
  deleteTransactionLocal,
  enqueueMutation,
  getSyncQueue,
  clearSyncQueue
} from './idb.js';

export const DEFAULT_LOCAL_CATEGORIES = [
  { name: 'Food & Dining', type: 'expense', color: '#f97316', icon: '🍽️', monthly_budget: 6000 },
  { name: 'Groceries', type: 'expense', color: '#eab308', icon: '🛒', monthly_budget: 8000 },
  { name: 'Transport', type: 'expense', color: '#3b82f6', icon: '🚌', monthly_budget: 3500 },
  { name: 'Bills & Utilities', type: 'expense', color: '#ef4444', icon: '💡', monthly_budget: 4500 },
  { name: 'Housing & Rent', type: 'expense', color: '#8b5cf6', icon: '🏠', monthly_budget: 15000 },
  { name: 'Shopping', type: 'expense', color: '#ec4899', icon: '🛍️', monthly_budget: 3000 },
  { name: 'Health', type: 'expense', color: '#14b8a6', icon: '🩺', monthly_budget: 2500 },
  { name: 'Education', type: 'expense', color: '#6366f1', icon: '📚', monthly_budget: 2000 },
  { name: 'Entertainment', type: 'expense', color: '#f43f5e', icon: '🎬', monthly_budget: 2000 },
  { name: 'Other Expense', type: 'expense', color: '#64748b', icon: '📦', monthly_budget: 1500 },
  { name: 'Salary', type: 'income', color: '#10b981', icon: '💼', monthly_budget: 0 },
  { name: 'Freelance', type: 'income', color: '#06b6d4', icon: '💻', monthly_budget: 0 },
  { name: 'Business', type: 'income', color: '#22c55e', icon: '📈', monthly_budget: 0 },
  { name: 'Gift & Bonus', type: 'income', color: '#a855f7', icon: '🎁', monthly_budget: 0 },
  { name: 'Other Income', type: 'income', color: '#84cc16', icon: '🪙', monthly_budget: 0 }
];

const INSPIRATION_POOL = {
  healthy: [
    'Every taka saved today buys peace of mind tomorrow. Keep this winning streak alive!',
    'Great discipline! You are well within your monthly budget—your future self will thank you.',
    'Small daily choices build big financial freedom. Stay steady and intentional!'
  ],
  warning: [
    'Heads up! You are nearing your budget limit—pause non-essential spending for 48 hours to stay on track.',
    'You have got this! Try a no-spend day tomorrow to keep your budget green.',
    'Awareness is power: reviewing your categories right now helps you finish the month strong.'
  ],
  exceeded: [
    'Budget limit crossed—do not stress, reset today! Focus only on essentials for the rest of the month.',
    'One over-budget category does not break your plan. Trim a small extra elsewhere to balance it out!',
    'Stay encouraged: tracking every expense is already half the victory. Keep logging and bounce back!'
  ]
};

async function requestJson(url, options = {}) {
  const token = await getMeta('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include'
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function getSession() {
  const user = await getMeta('currentUser');
  if (!user) return null;
  if (user.localOnly) return user;

  const token = await getMeta('token');
  if (navigator.onLine && token) {
    try {
      const me = await requestJson('/api/auth/me');
      await setMeta('currentUser', me.user);
      return me.user;
    } catch (err) {
      if (err.status === 401) {
        await setMeta('currentUser', null);
        await setMeta('token', null);
        return null;
      }
      return user;
    }
  }
  return user;
}

export async function startLocalOnlySession({ name = 'My Device Wallet', currency = 'BDT', monthlySalary = 0, overallBudget = 0 } = {}) {
  return deviceSession({
      id: `local-${generateId()}`,
      name,
      email: 'device@local',
      currency,
      monthlySalary: Number(monthlySalary || 0),
      overallBudget: Number(overallBudget || 0),
      localOnly: true,
      createdAt: new Date().toISOString()
    });
}

export async function registerUser({ name, email, password, currency, monthlySalary = 0, overallBudget = 0 }) {
  const data = await requestJson('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, currency, monthlySalary, overallBudget })
  });
  await setMeta('currentUser', data.user);
  await setMeta('token', data.token);
  await saveOfflineCredential(data.user, password);
  await replaceUserCategories(data.user.id, data.categories || []);
  await replaceUserTransactions(data.user.id, []);
  return data.user;
}

export async function loginUser({ email, password }) {
  if (navigator.onLine) {
    try {
      const data = await requestJson('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      await setMeta('currentUser', data.user);
      await setMeta('token', data.token);
      await saveOfflineCredential(data.user, password);
      await syncNow(data.user.id);
      return { user: data.user, offline: false };
    } catch (err) {
      if (err.status && err.status < 500) {
        throw err;
      }
    }
  }

  const offlineUser = await verifyOfflineCredential(email, password);
  if (!offlineUser) {
    throw new Error('Offline sign-in requires at least one prior online login on this device, or valid credentials.');
  }
  await setMeta('currentUser', offlineUser);
  return { user: offlineUser, offline: true };
}

export async function logoutUser() {
  const user = await getMeta('currentUser');
  if (user && !user.localOnly && navigator.onLine) {
    try {
      await requestJson('/api/auth/logout', { method: 'POST' });
    } catch {}
  }
  await setMeta('currentUser', null);
  await setMeta('token', null);
}

export async function updateProfile(userId, patch) {
  const user = await getMeta('currentUser');
  const updated = { ...user, ...patch };
  await setMeta('currentUser', updated);
  if (updated.localOnly) {
    await setMeta('localDeviceUser', updated);
    return updated;
  }

  if (navigator.onLine) {
    try {
      const res = await requestJson('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify(patch)
      });
      await setMeta('currentUser', res.user);
      return res.user;
    } catch {}
  }
  await enqueueMutation(userId, {
    entity: 'profile',
    op: 'update',
    data: {
      monthlySalary: updated.monthlySalary,
      overallBudget: updated.overallBudget
    },
    updatedAt: new Date().toISOString()
  });
  return updated;
}

export async function loadUserData(userId) {
 if(vault.enabled){
  await vault.ready
  const categories=await seedIfEmpty(userId,DEFAULT_LOCAL_CATEGORIES.map(c=>({...c,id:generateId(),user_id:userId,created_at:new Date().toISOString()})))
  const transactions=vault.rows('transactions').filter(r=>r.user_id===userId&&!r.deleted).sort((a,b)=>(b.date+b.updated_at).localeCompare(a.date+a.updated_at))
  return {categories,transactions,pendingCount:0}
 }
  let categories = await getUserCategories(userId);
  if (categories.length === 0) {
    categories = DEFAULT_LOCAL_CATEGORIES.map((c) => ({
      ...c,
      id: generateId(),
      user_id: userId,
      created_at: new Date().toISOString()
    }));
    categories=await seedIfEmpty(userId,categories);
  }
  const transactions = await getUserTransactions(userId);
  const pendingCount = (await getSyncQueue(userId)).length;
  return { categories, transactions, pendingCount };
}

export async function syncNow(userId) {
  const user = await getMeta('currentUser');
  if (user && user.localOnly) {
    return { synced: false, localOnly: true, pendingCount: 0 };
  }
  if (!navigator.onLine) {
    return { synced: false, pendingCount: (await getSyncQueue(userId)).length };
  }
  const queue = await getSyncQueue(userId);
  const data = await requestJson('/api/sync', {
    method: 'POST',
    body: JSON.stringify({ mutations: queue })
  });
  await clearSyncQueue(userId);
  await replaceUserCategories(userId, data.categories || []);
  await replaceUserTransactions(userId, data.transactions || []);
  await setMeta('lastSyncAt', data.serverTime || new Date().toISOString());
  return {
    synced: true,
    pendingCount: 0,
    categories: data.categories || [],
    transactions: data.transactions || []
  };
}

export async function saveTransaction(userId, txData) {
  const user = await getMeta('currentUser');
  const now = new Date().toISOString();
  const txItem = {
    id: txData.id || generateId(),
    user_id: userId,
    type: txData.type,
    amount: Number(txData.amount),
    category_id: txData.category_id,
    category_name: txData.category_name,
    title: txData.title.trim(),
    note: (txData.note || '').trim(),
    date: txData.date,
    updated_at: now,
    deleted: 0
  };
  await putTransaction(txItem);

  if (!user || !user.localOnly) {
    await enqueueMutation(userId, {
      entity: 'transaction',
      op: 'upsert',
      data: txItem,
      updatedAt: now
    });
    if (navigator.onLine) {
      try {
        await syncNow(userId);
      } catch {}
    }
  }
  return txItem;
}

export async function removeTransaction(userId, txId) {
  const user = await getMeta('currentUser');
  const now = new Date().toISOString();
  await deleteTransactionLocal(txId);
  if (!user || !user.localOnly) {
    await enqueueMutation(userId, {
      entity: 'transaction',
      op: 'delete',
      id: txId,
      updatedAt: now
    });
    if (navigator.onLine) {
      try {
        await syncNow(userId);
      } catch {}
    }
  }
}

export async function createCategory(userId, catData) {
  const user = await getMeta('currentUser');
  const now = new Date().toISOString();
  const cat = {
    id: generateId(),
    user_id: userId,
    name: catData.name.trim(),
    type: catData.type,
    color: catData.color || '#10b981',
    icon: catData.icon || '🏷️',
    monthly_budget: Math.max(0, Number(catData.monthly_budget || 0) || 0),
    created_at: now
  };
  await putCategory(cat);

  if (!user || !user.localOnly) {
    await enqueueMutation(userId, {
      entity: 'category',
      op: 'upsert',
      data: cat,
      updatedAt: now
    });
    if (navigator.onLine) {
      try {
        await syncNow(userId);
      } catch {}
    }
  }
  return cat;
}

export async function updateCategoryBudget(userId, category, monthlyBudget) {
  const user = await getMeta('currentUser');
  const updated = {
    ...category,
    monthly_budget: Math.max(0, Number(monthlyBudget || 0) || 0)
  };
  await putCategory(updated);

  if (!user || !user.localOnly) {
    await enqueueMutation(userId, {
      entity: 'category',
      op: 'upsert',
      data: updated,
      updatedAt: new Date().toISOString()
    });
    if (navigator.onLine) {
      try {
        await syncNow(userId);
      } catch {}
    }
  }
  return updated;
}

export async function removeCategory(userId, catId) {
  const user = await getMeta('currentUser');
  await deleteCategoryLocal(catId);
  if ((!user || !user.localOnly) && navigator.onLine) {
    try {
      await requestJson(`/api/categories/${encodeURIComponent(catId)}`, { method: 'DELETE' });
    } catch {}
  }
}

export function computeBudgetStatus(user, categories, transactions, startDate, endDate) {
  const inPeriod = transactions.filter((t) => t.date >= startDate && t.date <= endDate && t.type === 'expense');
  const spentByCat = new Map();
  let totalSpent = 0;

  for (const tx of inPeriod) {
    totalSpent += tx.amount;
    spentByCat.set(tx.category_id, (spentByCat.get(tx.category_id) || 0) + tx.amount);
  }

  const expenseCategories = categories
    .filter((c) => c.type === 'expense')
    .map((c) => {
      const budget = Number(c.monthly_budget || 0);
      const spent = Number((spentByCat.get(c.id) || 0).toFixed(2));
      const pct = budget > 0 ? Number(((spent / budget) * 100).toFixed(1)) : 0;
      const status = budget <= 0 ? 'unset' : spent > budget ? 'exceeded' : pct >= 80 ? 'warning' : 'healthy';
      return {
        ...c,
        budget,
        spent,
        remaining: Number((budget - spent).toFixed(2)),
        pct,
        status
      };
    });

  const sumCategoryBudgets = expenseCategories.reduce((acc, c) => acc + c.budget, 0);
  const overallBudget = Number(user?.overallBudget || 0) || sumCategoryBudgets;
  const monthlySalary = Number(user?.monthlySalary || 0);
  const overallPct = overallBudget > 0 ? Number(((totalSpent / overallBudget) * 100).toFixed(1)) : 0;

  const alerts = [];
  if (overallBudget > 0 && totalSpent >= overallBudget * 0.8) {
    alerts.push({
      scope: 'overall',
      name: 'Monthly Overall Budget',
      spent: Number(totalSpent.toFixed(2)),
      limit: overallBudget,
      pct: overallPct,
      exceeded: totalSpent > overallBudget
    });
  }
  for (const cat of expenseCategories) {
    if (cat.budget > 0 && cat.spent >= cat.budget * 0.8) {
      alerts.push({
        scope: 'category',
        categoryId: cat.id,
        icon: cat.icon,
        name: cat.name,
        spent: cat.spent,
        limit: cat.budget,
        pct: cat.pct,
        exceeded: cat.spent > cat.budget
      });
    }
  }

  const hasExceeded = alerts.some((a) => a.exceeded);
  const hasWarning = alerts.some((a) => !a.exceeded);
  const mood = hasExceeded ? 'exceeded' : hasWarning ? 'warning' : 'healthy';
  const pool = INSPIRATION_POOL[mood];
  const inspiration = pool[new Date().getDate() % pool.length];

  // Safe daily spend remaining for the current month
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = Math.max(1, daysInMonth - now.getDate() + 1);
  const remainingOverall = Math.max(0, overallBudget - totalSpent);
  const safeDailySpend = Number((remainingOverall / daysLeft).toFixed(2));
  const salaryRemaining = monthlySalary > 0 ? Number((monthlySalary - totalSpent).toFixed(2)) : null;

  const budgetedCats = expenseCategories.filter((c) => c.budget > 0);
  const onTrackCount = budgetedCats.filter((c) => c.status === 'healthy').length;

  return {
    monthlySalary,
    overallBudget,
    sumCategoryBudgets,
    totalSpent: Number(totalSpent.toFixed(2)),
    remainingOverall: Number((overallBudget - totalSpent).toFixed(2)),
    overallPct,
    safeDailySpend,
    daysLeft,
    salaryRemaining,
    expenseCategories,
    alerts,
    mood,
    inspiration,
    onTrackCount,
    budgetedCount: budgetedCats.length
  };
}

export function computeLocalReport(transactions, categories, startDate, endDate) {
  const catColorMap = new Map(categories.map((c) => [c.id, c]));
  const inPeriod = transactions.filter((t) => t.date >= startDate && t.date <= endDate);

  let totalIncome = 0;
  let totalExpense = 0;
  const catTotals = new Map();

  for (const tx of inPeriod) {
    if (tx.type === 'income') totalIncome += tx.amount;
    else totalExpense += tx.amount;

    const key = `${tx.type}:${tx.category_id}`;
    const catMeta = catColorMap.get(tx.category_id);
    const entry = catTotals.get(key) || {
      categoryId: tx.category_id,
      categoryName: tx.category_name,
      icon: catMeta ? catMeta.icon : '🏷️',
      color: catMeta ? catMeta.color : (tx.type === 'income' ? '#10b981' : '#f97316'),
      type: tx.type,
      total: 0,
      count: 0
    };
    entry.total += tx.amount;
    entry.count += 1;
    catTotals.set(key, entry);
  }

  const byCategory = Array.from(catTotals.values())
    .map((item) => {
      const base = item.type === 'expense' ? totalExpense : totalIncome;
      return {
        ...item,
        total: Number(item.total.toFixed(2)),
        percentage: base > 0 ? Number(((item.total / base) * 100).toFixed(1)) : 0
      };
    })
    .sort((a, b) => b.total - a.total);

  const startMs = new Date(`${startDate}T00:00:00Z`).getTime();
  const endMs = new Date(`${endDate}T00:00:00Z`).getTime();
  const days = Math.max(1, Math.round((endMs - startMs) / 86400000) + 1);
  const netBalance = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? Number(((netBalance / totalIncome) * 100).toFixed(1)) : 0;
  const avgDailyExpense = Number((totalExpense / days).toFixed(2));

  const monthMap = new Map();
  for (const tx of transactions) {
    const month = tx.date.slice(0, 7);
    const row = monthMap.get(month) || { month, income: 0, expense: 0, net: 0 };
    if (tx.type === 'income') row.income += tx.amount;
    else row.expense += tx.amount;
    row.net = row.income - row.expense;
    monthMap.set(month, row);
  }
  const monthlyTrend = Array.from(monthMap.values())
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-6);

  return {
    period: { startDate, endDate, days },
    summary: {
      totalIncome: Number(totalIncome.toFixed(2)),
      totalExpense: Number(totalExpense.toFixed(2)),
      netBalance: Number(netBalance.toFixed(2)),
      savingsRate,
      avgDailyExpense,
      transactionCount: inPeriod.length
    },
    byCategory,
    monthlyTrend,
    transactions: inPeriod
  };
}

