const copyKey=new URLSearchParams(globalThis.location?.search||'').get('copy')
export const recovered=/^[a-f0-9-]{36}$/.test(copyKey)
const DB_NAME = recovered?'hishab-copy-'+copyKey:'prottasha_expense_tracker_pages_v1';
const DB_VERSION = 1;

export function openOfflineDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta', { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains('offlineAuth')) {
        db.createObjectStore('offlineAuth', { keyPath: 'email' });
      }
      if (!db.objectStoreNames.contains('categories')) {
        const store = db.createObjectStore('categories', { keyPath: 'id' });
        store.createIndex('user_id', 'user_id', { unique: false });
      }
      if (!db.objectStoreNames.contains('transactions')) {
        const store = db.createObjectStore('transactions', { keyPath: 'id' });
        store.createIndex('user_id', 'user_id', { unique: false });
      }
      if (!db.objectStoreNames.contains('syncQueue')) {
        const store = db.createObjectStore('syncQueue', { keyPath: 'qid' });
        store.createIndex('user_id', 'user_id', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function withStore(storeName, mode, fn) {
  const db = await openOfflineDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const result = fn(store, tx);
    tx.oncomplete = () => {
      db.close();
      resolve(result && 'result' in result ? result.result : result);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function getMeta(key) {
  if(globalThis.window?.HishabVault&&!recovered&&/^(plan:|pending:|archive:|currentUser$|localDeviceUser$)/.test(key)){
    const v=await import('./vault.js');await v.ready;return v.rows('meta').find(x=>x.key===key)?.value
  }
  const row = await withStore('meta', 'readonly', (s) => s.get(key));
  return row ? row.value : null;
}

export async function setMeta(key, value) {
  await withStore('meta', 'readwrite', (s) => s.put({ key, value }));
}

export function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export async function hashOfflinePassword(password, salt) {
  const input = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof crypto.subtle.digest === 'function') {
    const enc = new TextEncoder();
    const digest = await crypto.subtle.digest('SHA-256', enc.encode(input));
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback FNV-1a double hash for non-HTTPS LAN HTTP origins where crypto.subtle is unavailable
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193);
    h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export async function saveOfflineCredential(user, password) {
  const salt = generateId();
  const verifier = await hashOfflinePassword(password, salt);
  await withStore('offlineAuth', 'readwrite', (s) =>
    s.put({ email: user.email.toLowerCase(), user, salt, verifier })
  );
}

export async function verifyOfflineCredential(email, password) {
  const record = await withStore('offlineAuth', 'readonly', (s) =>
    s.get(email.trim().toLowerCase())
  );
  if (!record) return null;
  const check = await hashOfflinePassword(password, record.salt);
  return check === record.verifier ? record.user : null;
}

export async function getUserCategories(userId) {
  const db = await openOfflineDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('categories', 'readonly');
    const idx = tx.objectStore('categories').index('user_id');
    const req = idx.getAll(userId);
    req.onsuccess = () => {
      db.close();
      resolve(req.result || []);
    };
    req.onerror = () => {
      db.close();
      reject(req.error);
    };
  });
}

export async function replaceUserCategories(userId, categories) {
  const db = await openOfflineDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('categories', 'readwrite');
    const store = tx.objectStore('categories');
    const idx = store.index('user_id');
    const keysReq = idx.getAllKeys(userId);
    keysReq.onsuccess = () => {
      for (const k of keysReq.result) store.delete(k);
      for (const cat of categories) store.put({ ...cat, user_id: userId });
    };
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

export async function putCategory(cat) {
  await withStore('categories', 'readwrite', (s) => s.put(cat));
}

export async function deleteCategoryLocal(id) {
  await withStore('categories', 'readwrite', (s) => s.delete(id));
}

export async function getUserTransactions(userId) {
  const db = await openOfflineDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('transactions', 'readonly');
    const idx = tx.objectStore('transactions').index('user_id');
    const req = idx.getAll(userId);
    req.onsuccess = () => {
      db.close();
      const rows = (req.result || []).filter((t) => !t.deleted);
      rows.sort((a, b) => (b.date + b.updated_at).localeCompare(a.date + a.updated_at));
      resolve(rows);
    };
    req.onerror = () => {
      db.close();
      reject(req.error);
    };
  });
}

export async function replaceUserTransactions(userId, transactions) {
  const db = await openOfflineDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('transactions', 'readwrite');
    const store = tx.objectStore('transactions');
    const idx = store.index('user_id');
    const keysReq = idx.getAllKeys(userId);
    keysReq.onsuccess = () => {
      for (const k of keysReq.result) store.delete(k);
      for (const item of transactions) store.put({ ...item, user_id: userId, deleted: 0 });
    };
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

export async function putTransaction(txItem) {
  await withStore('transactions', 'readwrite', (s) => s.put(txItem));
}

export async function deleteTransactionLocal(id) {
  await withStore('transactions', 'readwrite', (s) => s.delete(id));
}

export async function enqueueMutation(userId, mutation) {
  const item = {
    qid: generateId(),
    user_id: userId,
    createdAt: Date.now(),
    ...mutation
  };
  await withStore('syncQueue', 'readwrite', (s) => s.put(item));
  return item;
}

export async function getSyncQueue(userId) {
  const db = await openOfflineDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('syncQueue', 'readonly');
    const idx = tx.objectStore('syncQueue').index('user_id');
    const req = idx.getAll(userId);
    req.onsuccess = () => {
      db.close();
      const rows = req.result || [];
      rows.sort((a, b) => a.createdAt - b.createdAt);
      resolve(rows);
    };
    req.onerror = () => {
      db.close();
      reject(req.error);
    };
  });
}

export async function clearSyncQueue(userId) {
  const db = await openOfflineDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('syncQueue', 'readwrite');
    const store = tx.objectStore('syncQueue');
    const idx = store.index('user_id');
    const keysReq = idx.getAllKeys(userId);
    keysReq.onsuccess = () => {
      for (const k of keysReq.result) store.delete(k);
    };
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

export async function batch(rows,remove){
 const db=await openOfflineDb();
 return new Promise((resolve,reject)=>{
  const tr=db.transaction('transactions','readwrite'), store=tr.objectStore('transactions');
  tr.oncomplete=()=>{db.close();resolve()};
  tr.onabort=()=>{db.close();reject(tr.error)};
  for(const id of remove)store.delete(id);
  for(const row of rows)store.put(row);
 })
}
