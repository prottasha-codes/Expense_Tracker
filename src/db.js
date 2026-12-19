const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');

const DEFAULT_CATEGORIES = [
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

function ensureColumn(db, table, column, definition) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

function createDatabase(dbPath) {
  if (dbPath && dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath || ':memory:');
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      currency TEXT NOT NULL DEFAULT 'BDT',
      monthly_salary REAL NOT NULL DEFAULT 0,
      overall_budget REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
      color TEXT NOT NULL,
      icon TEXT NOT NULL,
      monthly_budget REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
      amount REAL NOT NULL CHECK(amount >= 0),
      category_id TEXT NOT NULL,
      category_name TEXT NOT NULL,
      title TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      date TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_categories_user ON categories(user_id);
    CREATE INDEX IF NOT EXISTS idx_tx_user_date ON transactions(user_id, date);
    CREATE INDEX IF NOT EXISTS idx_tx_user_deleted ON transactions(user_id, deleted);
  `);

  // Safe migrations for existing DBs
  ensureColumn(db, 'users', 'monthly_salary', 'REAL NOT NULL DEFAULT 0');
  ensureColumn(db, 'users', 'overall_budget', 'REAL NOT NULL DEFAULT 0');
  ensureColumn(db, 'categories', 'monthly_budget', 'REAL NOT NULL DEFAULT 0');

  function seedUserCategories(userId) {
    const insert = db.prepare(`
      INSERT INTO categories (id, user_id, name, type, color, icon, monthly_budget, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const now = new Date().toISOString();
    const created = [];
    for (const cat of DEFAULT_CATEGORIES) {
      const id = crypto.randomUUID();
      insert.run(id, userId, cat.name, cat.type, cat.color, cat.icon, cat.monthly_budget, now);
      created.push({ id, user_id: userId, ...cat, created_at: now });
    }
    return created;
  }

  return { db, seedUserCategories };
}

module.exports = { createDatabase, DEFAULT_CATEGORIES };
