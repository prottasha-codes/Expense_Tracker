const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createDatabase } = require('./src/db');
const { resolveSecret, createAuthHelpers } = require('./src/auth');
const { createApiRouter } = require('./src/routes');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function getLocalNetworkIps() {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        ips.push(net.address);
      }
    }
  }
  return ips;
}

function createAppServer(options = {}) {
  const rootDir = __dirname;
  const dataDir = options.dataDir || path.join(rootDir, 'data');
  const dbPath = options.dbPath || process.env.DB_PATH || path.join(dataDir, 'expense_tracker.db');
  const publicDir = options.publicDir || path.join(rootDir, 'public');

  const { db, seedUserCategories } = createDatabase(dbPath);
  const secret = resolveSecret(options.secret, dataDir);
  const auth = createAuthHelpers(secret);
  const handleApiRequest = createApiRouter({ db, seedUserCategories, auth });

  const server = http.createServer(async (req, res) => {
    try {
      const hostHeader = req.headers.host || 'localhost';
      const url = new URL(req.url, `http://${hostHeader}`);

      if (url.pathname.startsWith('/api/')) {
        await handleApiRequest(req, res, url);
        return;
      }

      // Static file serving with path traversal protection
      let reqPath = decodeURIComponent(url.pathname);
      if (reqPath === '/') reqPath = '/index.html';
      const safeRelPath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
      let filePath = path.join(publicDir, safeRelPath);

      if (!filePath.startsWith(publicDir)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Forbidden');
        return;
      }

      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(publicDir, 'index.html');
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      const headers = { 'Content-Type': contentType };
      if (ext === '.js' && path.basename(filePath) === 'sw.js') {
        headers['Cache-Control'] = 'no-cache';
      }

      res.writeHead(200, headers);
      fs.createReadStream(filePath).pipe(res);
    } catch (err) {
      console.error('Server error:', err);
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      }
      res.end(JSON.stringify({ error: 'Internal server error.' }));
    }
  });

  server.on('close', () => {
    try {
      db.close();
    } catch {}
  });

  return { server, db };
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '0.0.0.0';
  const { server } = createAppServer();
  server.listen(port, host, () => {
    const lanIps = getLocalNetworkIps();
    console.log(`Expense Tracker server listening on ${host}:${port}`);
    console.log(`  Local:   http://localhost:${port}`);
    if (lanIps.length > 0) {
      for (const ip of lanIps) {
        console.log(`  Network: http://${ip}:${port}`);
      }
    } else {
      console.log('  Network: No external IPv4 interface detected');
    }
  });
}

module.exports = { createAppServer, getLocalNetworkIps };
