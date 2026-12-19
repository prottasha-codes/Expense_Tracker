const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { createAppServer } = require('../server');

async function startTestServer() {
  const { server } = createAppServer({
    dbPath: ':memory:',
    secret: 'test-secret-key-for-expense-tracker'
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    server,
    baseUrl: `http://127.0.0.1:${port}`
  };
}

test('Static PWA assets and manifest are served properly', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const htmlRes = await fetch(`${baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    assert.match(htmlRes.headers.get('content-type'), /text\/html/);
    const html = await htmlRes.text();
    assert.match(html, /manifest\.webmanifest/);

    const manifestRes = await fetch(`${baseUrl}/manifest.webmanifest`);
    assert.equal(manifestRes.status, 200);
    assert.match(manifestRes.headers.get('content-type'), /application\/manifest\+json/);
    const manifest = await manifestRes.json();
    assert.equal(manifest.display, 'standalone');
    assert.ok(manifest.icons.length >= 2);

    const swRes = await fetch(`${baseUrl}/sw.js`);
    assert.equal(swRes.status, 200);
    assert.match(swRes.headers.get('content-type'), /application\/javascript/);

    const iconRes = await fetch(`${baseUrl}/icons/icon-192.png`);
    assert.equal(iconRes.status, 200);
    assert.equal(iconRes.headers.get('content-type'), 'image/png');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('Auth, transactions CRUD, offline sync, and reporting work end-to-end', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    // 1. Register user
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Ayesha Rahman',
        email: 'ayesha@example.com',
        password: 'password123',
        currency: 'BDT'
      })
    });
    assert.equal(regRes.status, 201);
    const regData = await regRes.json();
    assert.equal(regData.user.email, 'ayesha@example.com');
    assert.ok(regData.token);
    assert.ok(regData.categories.length >= 10);

    // Duplicate registration rejected
    const dupRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Ayesha',
        email: 'ayesha@example.com',
        password: 'password123'
      })
    });
    assert.equal(dupRes.status, 409);

    // Login with wrong password fails
    const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'ayesha@example.com', password: 'wrong' })
    });
    assert.equal(badLogin.status, 401);

    // Login with right password succeeds
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'ayesha@example.com', password: 'password123' })
    });
    assert.equal(loginRes.status, 200);
    const { token } = await loginRes.json();
    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    };

    // 2. Create transactions via REST API
    const foodCat = regData.categories.find((c) => c.name === 'Food & Dining');
    const salaryCat = regData.categories.find((c) => c.name === 'Salary');

    const incRes = await fetch(`${baseUrl}/api/transactions`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        type: 'income',
        amount: 50000,
        category_id: salaryCat.id,
        category_name: salaryCat.name,
        title: 'Monthly Salary',
        date: '2026-12-01'
      })
    });
    assert.equal(incRes.status, 201);

    const expRes = await fetch(`${baseUrl}/api/transactions`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        type: 'expense',
        amount: 1200,
        category_id: foodCat.id,
        category_name: foodCat.name,
        title: 'Dinner',
        date: '2026-12-05'
      })
    });
    assert.equal(expRes.status, 201);
    const expCreated = (await expRes.json()).transaction;

    // 3. Offline sync batch mutation (add another expense + update first)
    const offlineTxId = crypto.randomUUID();
    const syncRes = await fetch(`${baseUrl}/api/sync`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        mutations: [
          {
            entity: 'transaction',
            op: 'upsert',
            data: {
              id: offlineTxId,
              type: 'expense',
              amount: 3800,
              category_id: foodCat.id,
              category_name: foodCat.name,
              title: 'Team Lunch Offline',
              note: 'Saved while offline',
              date: '2026-12-10',
              updated_at: '2026-12-10T10:00:00.000Z'
            }
          }
        ]
      })
    });
    assert.equal(syncRes.status, 200);
    const syncData = await syncRes.json();
    assert.equal(syncData.transactions.length, 3);

    // 4. Update salary, overall budget & category budget, then verify Reporting + Alerts
    const profRes = await fetch(`${baseUrl}/api/auth/profile`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ monthlySalary: 50000, overallBudget: 4500 })
    });
    assert.equal(profRes.status, 200);
    const profData = await profRes.json();
    assert.equal(profData.user.monthlySalary, 50000);
    assert.equal(profData.user.overallBudget, 4500);

    const catPatchRes = await fetch(`${baseUrl}/api/categories/${foodCat.id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ monthly_budget: 4000 })
    });
    assert.equal(catPatchRes.status, 200);

    const repRes = await fetch(
      `${baseUrl}/api/reports/summary?startDate=2026-12-01&endDate=2026-12-31`,
      { headers: authHeaders }
    );
    assert.equal(repRes.status, 200);
    const report = await repRes.json();
    assert.equal(report.summary.totalIncome, 50000);
    assert.equal(report.summary.totalExpense, 5000);
    assert.equal(report.summary.netBalance, 45000);
    assert.equal(report.summary.savingsRate, 90);
    assert.equal(report.summary.transactionCount, 3);
    assert.equal(report.summary.monthlySalary, 50000);
    assert.equal(report.summary.overallBudget, 4500);
    assert.ok(report.budgetAlerts.some((a) => a.scope === 'overall' && a.exceeded === true));
    assert.ok(report.budgetAlerts.some((a) => a.scope === 'category' && a.categoryId === foodCat.id && a.exceeded === true));

    const foodReport = report.byCategory.find((c) => c.categoryId === foodCat.id);
    assert.equal(foodReport.total, 5000);
    assert.equal(foodReport.percentage, 100);

    // 5. Delete transaction
    const delRes = await fetch(`${baseUrl}/api/transactions/${expCreated.id}`, {
      method: 'DELETE',
      headers: authHeaders
    });
    assert.equal(delRes.status, 200);

    const listRes = await fetch(`${baseUrl}/api/transactions`, { headers: authHeaders });
    const listData = await listRes.json();
    assert.equal(listData.transactions.length, 2);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
