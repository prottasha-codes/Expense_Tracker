const crypto = require('crypto');
const { hashPassword, verifyPassword } = require('./auth');

function sendJson(res, statusCode, data, extraHeaders = {}) {
  const payload = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(payload);
}

function readJsonBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(JSON.parse(text));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    currency: row.currency,
    monthlySalary: Number(row.monthly_salary || 0),
    overallBudget: Number(row.overall_budget || 0),
    createdAt: row.created_at
  };
}

function isValidDateStr(dateStr) {
  return typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
}

function getDefaultMonthRange() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const startDate = `${y}-${m}-01`;
  const lastDay = new Date(y, now.getMonth() + 1, 0).getDate();
  const endDate = `${y}-${m}-${String(lastDay).padStart(2, '0')}`;
  return { startDate, endDate };
}

function createApiRouter({ db, seedUserCategories, auth }) {
  function authenticate(req) {
    const token = auth.extractToken(req);
    const payload = auth.verifyToken(token);
    if (!payload) return null;
    const user = db.prepare(
      'SELECT id, name, email, currency, monthly_salary, overall_budget, created_at FROM users WHERE id = ?'
    ).get(payload.sub);
    return user || null;
  }

  function buildReport(user, startDate, endDate) {
    const periodRows = db.prepare(`
      SELECT id, type, amount, category_id, category_name, title, date
      FROM transactions
      WHERE user_id = ? AND deleted = 0 AND date >= ? AND date <= ?
      ORDER BY date ASC
    `).all(user.id, startDate, endDate);

    const categories = db.prepare(
      'SELECT id, name, type, color, icon, monthly_budget FROM categories WHERE user_id = ?'
    ).all(user.id);
    const catMetaMap = new Map(categories.map((c) => [c.id, c]));

    let totalIncome = 0;
    let totalExpense = 0;
    const categoryMap = new Map();
    const dailyMap = new Map();

    for (const tx of periodRows) {
      if (tx.type === 'income') {
        totalIncome += tx.amount;
      } else {
        totalExpense += tx.amount;
      }
      const catKey = `${tx.type}:${tx.category_id}`;
      const meta = catMetaMap.get(tx.category_id);
      const existing = categoryMap.get(catKey) || {
        categoryId: tx.category_id,
        categoryName: tx.category_name,
        type: tx.type,
        budget: meta ? Number(meta.monthly_budget || 0) : 0,
        total: 0,
        count: 0
      };
      existing.total += tx.amount;
      existing.count += 1;
      categoryMap.set(catKey, existing);

      const dayEntry = dailyMap.get(tx.date) || { date: tx.date, income: 0, expense: 0 };
      if (tx.type === 'income') dayEntry.income += tx.amount;
      else dayEntry.expense += tx.amount;
      dailyMap.set(tx.date, dayEntry);
    }

    const byCategory = Array.from(categoryMap.values())
      .map((item) => {
        const base = item.type === 'expense' ? totalExpense : totalIncome;
        return {
          ...item,
          total: Number(item.total.toFixed(2)),
          percentage: base > 0 ? Number(((item.total / base) * 100).toFixed(1)) : 0,
          budgetUsedPct: item.budget > 0 ? Number(((item.total / item.budget) * 100).toFixed(1)) : 0
        };
      })
      .sort((a, b) => b.total - a.total);

    const startMs = new Date(`${startDate}T00:00:00Z`).getTime();
    const endMs = new Date(`${endDate}T00:00:00Z`).getTime();
    const daysInRange = Math.max(1, Math.round((endMs - startMs) / 86400000) + 1);
    const netBalance = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? Number((((totalIncome - totalExpense) / totalIncome) * 100).toFixed(1)) : 0;
    const avgDailyExpense = Number((totalExpense / daysInRange).toFixed(2));

    const monthlyRows = db.prepare(`
      SELECT substr(date, 1, 7) AS month, type, SUM(amount) AS total
      FROM transactions
      WHERE user_id = ? AND deleted = 0
      GROUP BY month, type
      ORDER BY month ASC
    `).all(user.id);

    const monthMap = new Map();
    for (const row of monthlyRows) {
      const entry = monthMap.get(row.month) || { month: row.month, income: 0, expense: 0, net: 0 };
      if (row.type === 'income') entry.income = Number(row.total.toFixed(2));
      else entry.expense = Number(row.total.toFixed(2));
      entry.net = Number((entry.income - entry.expense).toFixed(2));
      monthMap.set(row.month, entry);
    }
    const monthlyTrend = Array.from(monthMap.values()).slice(-6);

    const monthlySalary = Number(user.monthly_salary || 0);
    const overallBudget = Number(user.overall_budget || 0);
    const budgetAlerts = [];
    if (overallBudget > 0 && totalExpense >= overallBudget * 0.8) {
      budgetAlerts.push({
        scope: 'overall',
        name: 'Total Monthly Budget',
        spent: Number(totalExpense.toFixed(2)),
        limit: overallBudget,
        percent: Number(((totalExpense / overallBudget) * 100).toFixed(1)),
        exceeded: totalExpense > overallBudget
      });
    }
    for (const cat of byCategory) {
      if (cat.type === 'expense' && cat.budget > 0 && cat.total >= cat.budget * 0.8) {
        budgetAlerts.push({
          scope: 'category',
          categoryId: cat.categoryId,
          name: cat.categoryName,
          spent: cat.total,
          limit: cat.budget,
          percent: cat.budgetUsedPct,
          exceeded: cat.total > cat.budget
        });
      }
    }

    return {
      period: { startDate, endDate, days: daysInRange },
      summary: {
        totalIncome: Number(totalIncome.toFixed(2)),
        totalExpense: Number(totalExpense.toFixed(2)),
        netBalance: Number(netBalance.toFixed(2)),
        savingsRate,
        avgDailyExpense,
        transactionCount: periodRows.length,
        monthlySalary,
        overallBudget
      },
      budgetAlerts,
      byCategory,
      dailyTrend: Array.from(dailyMap.values()),
      monthlyTrend
    };
  }

  return async function handleApiRequest(req, res, url) {
    const pathname = url.pathname;
    const method = req.method;

    if (pathname === '/api/health' && method === 'GET') {
      return sendJson(res, 200, { ok: true, timestamp: new Date().toISOString() });
    }

    if (pathname === '/api/auth/register' && method === 'POST') {
      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
      const name = String(body.name || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const currency = String(body.currency || 'BDT').trim().toUpperCase().slice(0, 6) || 'BDT';
      const monthlySalary = Math.max(0, Number(body.monthlySalary || 0) || 0);
      const overallBudget = Math.max(0, Number(body.overallBudget || 0) || 0);

      if (!name || name.length < 2) {
        return sendJson(res, 400, { error: 'Name must be at least 2 characters.' });
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return sendJson(res, 400, { error: 'Valid email address is required.' });
      }
      if (password.length < 6) {
        return sendJson(res, 400, { error: 'Password must be at least 6 characters.' });
      }

      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      if (existing) {
        return sendJson(res, 409, { error: 'An account with this email already exists.' });
      }

      const userId = crypto.randomUUID();
      const now = new Date().toISOString();
      const passwordHash = hashPassword(password);

      db.prepare(`
        INSERT INTO users (id, name, email, password_hash, currency, monthly_salary, overall_budget, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(userId, name, email, passwordHash, currency, monthlySalary, overallBudget, now);

      const categories = seedUserCategories(userId);
      const user = sanitizeUser({
        id: userId,
        name,
        email,
        currency,
        monthly_salary: monthlySalary,
        overall_budget: overallBudget,
        created_at: now
      });
      const token = auth.signToken({ sub: userId, email });

      return sendJson(
        res,
        201,
        { user, token, categories },
        { 'Set-Cookie': auth.buildSessionCookie(token) }
      );
    }

    if (pathname === '/api/auth/login' && method === 'POST') {
      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
      if (!row || !verifyPassword(password, row.password_hash)) {
        return sendJson(res, 401, { error: 'Invalid email or password.' });
      }

      const user = sanitizeUser(row);
      const token = auth.signToken({ sub: user.id, email: user.email });

      return sendJson(
        res,
        200,
        { user, token },
        { 'Set-Cookie': auth.buildSessionCookie(token) }
      );
    }

    if (pathname === '/api/auth/logout' && method === 'POST') {
      return sendJson(res, 200, { ok: true }, { 'Set-Cookie': auth.buildClearCookie() });
    }

    const currentUser = authenticate(req);
    if (!currentUser) {
      return sendJson(res, 401, { error: 'Authentication required.' });
    }

    if (pathname === '/api/auth/me' && method === 'GET') {
      return sendJson(res, 200, { user: sanitizeUser(currentUser) });
    }

    if (pathname === '/api/auth/profile' && method === 'PATCH') {
      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
      const name = body.name !== undefined ? String(body.name).trim() : currentUser.name;
      const currency = body.currency !== undefined
        ? String(body.currency).trim().toUpperCase().slice(0, 6)
        : currentUser.currency;
      const monthlySalary = body.monthlySalary !== undefined
        ? Math.max(0, Number(body.monthlySalary) || 0)
        : Number(currentUser.monthly_salary || 0);
      const overallBudget = body.overallBudget !== undefined
        ? Math.max(0, Number(body.overallBudget) || 0)
        : Number(currentUser.overall_budget || 0);

      if (!name || name.length < 2) {
        return sendJson(res, 400, { error: 'Name must be at least 2 characters.' });
      }

      db.prepare(`
        UPDATE users SET name = ?, currency = ?, monthly_salary = ?, overall_budget = ? WHERE id = ?
      `).run(name, currency || 'BDT', monthlySalary, overallBudget, currentUser.id);

      const updated = db.prepare(
        'SELECT id, name, email, currency, monthly_salary, overall_budget, created_at FROM users WHERE id = ?'
      ).get(currentUser.id);
      return sendJson(res, 200, { user: sanitizeUser(updated) });
    }

    // Categories
    if (pathname === '/api/categories' && method === 'GET') {
      const categories = db.prepare(
        'SELECT id, user_id, name, type, color, icon, monthly_budget, created_at FROM categories WHERE user_id = ? ORDER BY type ASC, name ASC'
      ).all(currentUser.id);
      return sendJson(res, 200, { categories });
    }

    if (pathname === '/api/categories' && method === 'POST') {
      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
      const id = body.id && typeof body.id === 'string' ? body.id : crypto.randomUUID();
      const name = String(body.name || '').trim();
      const type = body.type === 'income' ? 'income' : body.type === 'expense' ? 'expense' : null;
      const color = String(body.color || '#10b981').trim();
      const icon = String(body.icon || '🏷️').trim();
      const monthlyBudget = Math.max(0, Number(body.monthly_budget ?? body.monthlyBudget ?? 0) || 0);

      if (!name || !type) {
        return sendJson(res, 400, { error: 'Category name and valid type (income|expense) are required.' });
      }

      const now = new Date().toISOString();
      db.prepare(`
        INSERT OR REPLACE INTO categories (id, user_id, name, type, color, icon, monthly_budget, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, currentUser.id, name, type, color, icon, monthlyBudget, now);

      const category = db.prepare(
        'SELECT id, user_id, name, type, color, icon, monthly_budget, created_at FROM categories WHERE id = ?'
      ).get(id);
      return sendJson(res, 201, { category });
    }

    if (pathname.startsWith('/api/categories/') && method === 'PATCH') {
      const id = decodeURIComponent(pathname.slice('/api/categories/'.length));
      const existing = db.prepare('SELECT * FROM categories WHERE id = ? AND user_id = ?').get(id, currentUser.id);
      if (!existing) {
        return sendJson(res, 404, { error: 'Category not found.' });
      }
      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
      const monthlyBudget = body.monthly_budget !== undefined || body.monthlyBudget !== undefined
        ? Math.max(0, Number(body.monthly_budget ?? body.monthlyBudget) || 0)
        : existing.monthly_budget;
      const name = body.name !== undefined ? String(body.name).trim() : existing.name;
      const color = body.color !== undefined ? String(body.color).trim() : existing.color;
      const icon = body.icon !== undefined ? String(body.icon).trim() : existing.icon;

      db.prepare(`
        UPDATE categories SET name = ?, color = ?, icon = ?, monthly_budget = ? WHERE id = ? AND user_id = ?
      `).run(name || existing.name, color, icon, monthlyBudget, id, currentUser.id);

      const category = db.prepare(
        'SELECT id, user_id, name, type, color, icon, monthly_budget, created_at FROM categories WHERE id = ?'
      ).get(id);
      return sendJson(res, 200, { category });
    }

    if (pathname.startsWith('/api/categories/') && method === 'DELETE') {
      const id = decodeURIComponent(pathname.slice('/api/categories/'.length));
      const info = db.prepare('DELETE FROM categories WHERE id = ? AND user_id = ?').run(id, currentUser.id);
      if (info.changes === 0) {
        return sendJson(res, 404, { error: 'Category not found.' });
      }
      return sendJson(res, 200, { ok: true, id });
    }

    // Transactions
    if (pathname === '/api/transactions' && method === 'GET') {
      const conditions = ['user_id = ?', 'deleted = 0'];
      const params = [currentUser.id];

      const startDate = url.searchParams.get('startDate');
      const endDate = url.searchParams.get('endDate');
      const type = url.searchParams.get('type');
      const categoryId = url.searchParams.get('categoryId');
      const search = url.searchParams.get('search');

      if (startDate && isValidDateStr(startDate)) {
        conditions.push('date >= ?');
        params.push(startDate);
      }
      if (endDate && isValidDateStr(endDate)) {
        conditions.push('date <= ?');
        params.push(endDate);
      }
      if (type === 'income' || type === 'expense') {
        conditions.push('type = ?');
        params.push(type);
      }
      if (categoryId) {
        conditions.push('category_id = ?');
        params.push(categoryId);
      }
      if (search && search.trim()) {
        conditions.push('(LOWER(title) LIKE ? OR LOWER(note) LIKE ? OR LOWER(category_name) LIKE ?)');
        const q = `%${search.trim().toLowerCase()}%`;
        params.push(q, q, q);
      }

      const sql = `
        SELECT id, user_id, type, amount, category_id, category_name, title, note, date, updated_at, deleted
        FROM transactions
        WHERE ${conditions.join(' AND ')}
        ORDER BY date DESC, updated_at DESC
      `;
      const transactions = db.prepare(sql).all(...params);
      return sendJson(res, 200, { transactions });
    }

    if (pathname === '/api/transactions' && method === 'POST') {
      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
      const id = body.id && typeof body.id === 'string' ? body.id : crypto.randomUUID();
      const type = body.type === 'income' ? 'income' : body.type === 'expense' ? 'expense' : null;
      const amount = Number(body.amount);
      const categoryId = String(body.category_id || body.categoryId || '').trim();
      const categoryName = String(body.category_name || body.categoryName || 'General').trim();
      const title = String(body.title || '').trim();
      const note = String(body.note || '').trim();
      const date = String(body.date || new Date().toISOString().slice(0, 10));
      const updatedAt = String(body.updated_at || body.updatedAt || new Date().toISOString());

      if (!type || !Number.isFinite(amount) || amount <= 0 || !title || !isValidDateStr(date)) {
        return sendJson(res, 400, { error: 'Valid type, positive amount, title, and YYYY-MM-DD date are required.' });
      }

      db.prepare(`
        INSERT INTO transactions (id, user_id, type, amount, category_id, category_name, title, note, date, updated_at, deleted)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
        ON CONFLICT(id) DO UPDATE SET
          type = excluded.type,
          amount = excluded.amount,
          category_id = excluded.category_id,
          category_name = excluded.category_name,
          title = excluded.title,
          note = excluded.note,
          date = excluded.date,
          updated_at = excluded.updated_at,
          deleted = 0
        WHERE transactions.user_id = excluded.user_id
      `).run(id, currentUser.id, type, amount, categoryId || 'general', categoryName, title, note, date, updatedAt);

      const transaction = db.prepare('SELECT * FROM transactions WHERE id = ? AND user_id = ?').get(id, currentUser.id);
      return sendJson(res, 201, { transaction });
    }

    if (pathname.startsWith('/api/transactions/') && method === 'PUT') {
      const id = decodeURIComponent(pathname.slice('/api/transactions/'.length));
      const existing = db.prepare('SELECT * FROM transactions WHERE id = ? AND user_id = ?').get(id, currentUser.id);
      if (!existing) {
        return sendJson(res, 404, { error: 'Transaction not found.' });
      }

      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }

      const type = body.type === 'income' ? 'income' : body.type === 'expense' ? 'expense' : existing.type;
      const amount = body.amount !== undefined ? Number(body.amount) : existing.amount;
      const categoryId = String(body.category_id || body.categoryId || existing.category_id);
      const categoryName = String(body.category_name || body.categoryName || existing.category_name);
      const title = body.title !== undefined ? String(body.title).trim() : existing.title;
      const note = body.note !== undefined ? String(body.note).trim() : existing.note;
      const date = body.date !== undefined ? String(body.date) : existing.date;
      const updatedAt = new Date().toISOString();

      if (!Number.isFinite(amount) || amount <= 0 || !title || !isValidDateStr(date)) {
        return sendJson(res, 400, { error: 'Invalid transaction fields.' });
      }

      db.prepare(`
        UPDATE transactions
        SET type = ?, amount = ?, category_id = ?, category_name = ?, title = ?, note = ?, date = ?, updated_at = ?, deleted = 0
        WHERE id = ? AND user_id = ?
      `).run(type, amount, categoryId, categoryName, title, note, date, updatedAt, id, currentUser.id);

      const transaction = db.prepare('SELECT * FROM transactions WHERE id = ? AND user_id = ?').get(id, currentUser.id);
      return sendJson(res, 200, { transaction });
    }

    if (pathname.startsWith('/api/transactions/') && method === 'DELETE') {
      const id = decodeURIComponent(pathname.slice('/api/transactions/'.length));
      const now = new Date().toISOString();
      const info = db.prepare('UPDATE transactions SET deleted = 1, updated_at = ? WHERE id = ? AND user_id = ?').run(now, id, currentUser.id);
      if (info.changes === 0) {
        return sendJson(res, 404, { error: 'Transaction not found.' });
      }
      return sendJson(res, 200, { ok: true, id });
    }

    // Offline sync endpoint
    if (pathname === '/api/sync' && method === 'POST') {
      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
      const mutations = Array.isArray(body.mutations) ? body.mutations : [];

      for (const m of mutations) {
        if (!m || !m.entity || !m.op) continue;
        if (m.entity === 'category' && m.op === 'upsert' && m.data) {
          const c = m.data;
          if (!c.id || !c.name || (c.type !== 'income' && c.type !== 'expense')) continue;
          const budget = Math.max(0, Number(c.monthly_budget || 0) || 0);
          db.prepare(`
            INSERT INTO categories (id, user_id, name, type, color, icon, monthly_budget, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              name = excluded.name,
              color = excluded.color,
              icon = excluded.icon,
              monthly_budget = excluded.monthly_budget
            WHERE categories.user_id = excluded.user_id
          `).run(
            c.id,
            currentUser.id,
            String(c.name).trim(),
            c.type,
            String(c.color || '#10b981'),
            String(c.icon || '🏷️'),
            budget,
            c.created_at || new Date().toISOString()
          );
        } else if (m.entity === 'transaction' && m.op === 'upsert' && m.data) {
          const t = m.data;
          const amount = Number(t.amount);
          if (!t.id || (t.type !== 'income' && t.type !== 'expense') || !Number.isFinite(amount) || amount <= 0 || !t.title || !isValidDateStr(t.date)) {
            continue;
          }
          const updatedAt = t.updated_at || m.updatedAt || new Date().toISOString();
          const existing = db.prepare('SELECT updated_at FROM transactions WHERE id = ? AND user_id = ?').get(t.id, currentUser.id);
          if (!existing || existing.updated_at <= updatedAt) {
            db.prepare(`
              INSERT INTO transactions (id, user_id, type, amount, category_id, category_name, title, note, date, updated_at, deleted)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
              ON CONFLICT(id) DO UPDATE SET
                type = excluded.type,
                amount = excluded.amount,
                category_id = excluded.category_id,
                category_name = excluded.category_name,
                title = excluded.title,
                note = excluded.note,
                date = excluded.date,
                updated_at = excluded.updated_at,
                deleted = 0
              WHERE transactions.user_id = excluded.user_id
            `).run(
              t.id,
              currentUser.id,
              t.type,
              amount,
              String(t.category_id || 'general'),
              String(t.category_name || 'General'),
              String(t.title).trim(),
              String(t.note || '').trim(),
              t.date,
              updatedAt
            );
          }
        } else if (m.entity === 'transaction' && m.op === 'delete' && m.id) {
          const updatedAt = m.updatedAt || new Date().toISOString();
          db.prepare('UPDATE transactions SET deleted = 1, updated_at = ? WHERE id = ? AND user_id = ? AND updated_at <= ?').run(updatedAt, m.id, currentUser.id, updatedAt);
        } else if (m.entity === 'profile' && m.op === 'update' && m.data) {
          const salary = Math.max(0, Number(m.data.monthlySalary || 0) || 0);
          const overall = Math.max(0, Number(m.data.overallBudget || 0) || 0);
          db.prepare('UPDATE users SET monthly_salary = ?, overall_budget = ? WHERE id = ?').run(salary, overall, currentUser.id);
        }
      }

      const categories = db.prepare(
        'SELECT id, user_id, name, type, color, icon, monthly_budget, created_at FROM categories WHERE user_id = ? ORDER BY type ASC, name ASC'
      ).all(currentUser.id);
      const transactions = db.prepare(
        'SELECT id, user_id, type, amount, category_id, category_name, title, note, date, updated_at, deleted FROM transactions WHERE user_id = ? AND deleted = 0 ORDER BY date DESC, updated_at DESC'
      ).all(currentUser.id);

      return sendJson(res, 200, {
        categories,
        transactions,
        serverTime: new Date().toISOString()
      });
    }

    if (pathname === '/api/reports/summary' && method === 'GET') {
      const defaults = getDefaultMonthRange();
      const startDate = isValidDateStr(url.searchParams.get('startDate')) ? url.searchParams.get('startDate') : defaults.startDate;
      const endDate = isValidDateStr(url.searchParams.get('endDate')) ? url.searchParams.get('endDate') : defaults.endDate;
      return sendJson(res, 200, buildReport(currentUser, startDate, endDate));
    }

    return sendJson(res, 404, { error: 'API route not found.' });
  };
}

module.exports = { createApiRouter };
