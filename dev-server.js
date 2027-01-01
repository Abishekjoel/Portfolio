/**
 * Lightweight zero-dependency local dev server for the portfolio + /api/chat.
 * Loads .env.local automatically so Joe works locally without Vercel CLI.
 * Usage: node dev-server.js
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;

// Load .env.local into process.env if present
const envPath = path.join(ROOT, '.env.local');
if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eq = trimmed.indexOf('=');
        if (eq > 0) {
            const key = trimmed.slice(0, eq).trim();
            const val = trimmed.slice(eq + 1).trim();
            if (!process.env[key]) process.env[key] = val;
        }
    }
}

const apiRoutes = {
    '/api/chat': require('./api/chat.js'),
    '/api/contact': require('./api/contact.js')
};

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
    '.mp4': 'video/mp4',
    '.woff2': 'font/woff2',
    '.ico': 'image/x-icon'
};

function makeVercelRes(nodeRes) {
    return {
        status(code) {
            nodeRes.statusCode = code;
            return this;
        },
        setHeader(k, v) {
            nodeRes.setHeader(k, v);
        },
        json(data) {
            if (!nodeRes.getHeader('Content-Type')) {
                nodeRes.setHeader('Content-Type', 'application/json; charset=utf-8');
            }
            nodeRes.end(JSON.stringify(data));
            return this;
        },
        end(body) {
            nodeRes.end(body);
            return this;
        }
    };
}

const server = http.createServer((req, res) => {
    const reqUrl = (req.url || '/').split('?')[0];

    if (Object.hasOwn(apiRoutes, reqUrl)) {
        // the page may be open in VS Code Live Server (another port on this computer)
        const origin = req.headers.origin || '';
        if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
            res.setHeader('Access-Control-Allow-Origin', origin);
            res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
            res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
            res.setHeader('Vary', 'Origin');
        }
        let raw = '';
        req.on('data', (chunk) => {
            raw += chunk;
            if (raw.length > 64 * 1024) req.destroy();
        });
        req.on('end', () => {
            req.body = raw;
            apiRoutes[reqUrl](req, makeVercelRes(res));
        });
        return;
    }

    let relPath;
    try {
        relPath = reqUrl === '/' ? 'index.html' : decodeURIComponent(reqUrl).replace(/^\/+/, '');
    } catch {
        res.writeHead(400);
        res.end('Bad request');
        return;
    }
    const filePath = path.resolve(ROOT, relPath);
    // never hand out private files (.env.local holds the API key) or server code
    const parts = path.relative(ROOT, filePath).split(path.sep);
    const isPrivate = parts.some((p) => p.startsWith('.')) || /^(api|node_modules|dev-server\.js|package(-lock)?\.json)$/i.test(parts[0]);
    if (isPrivate || !filePath.startsWith(ROOT + path.sep)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }

    fs.stat(filePath, (err, stat) => {
        if (err || !stat.isFile()) {
            res.writeHead(404);
            res.end('Not found');
            return;
        }

        const ext = path.extname(filePath).toLowerCase();
        const mime = MIME_TYPES[ext] || 'application/octet-stream';

        // Support Range requests so HTML5 <video> seeking/playback works smoothly
        const range = req.headers.range;
        if (range && ext === '.mp4') {
            const parts = range.replace(/bytes=/, '').split('-');
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
            const chunkSize = end - start + 1;
            res.writeHead(206, {
                'Content-Range': `bytes ${start}-${end}/${stat.size}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunkSize,
                'Content-Type': mime
            });
            fs.createReadStream(filePath, { start, end }).pipe(res);
            return;
        }

        // compressed text, as on the live site
        if (/\.(html|css|js|json|svg)$/.test(ext) && /gzip/.test(req.headers['accept-encoding'] || '')) {
            res.writeHead(200, { 'Content-Type': mime, 'Content-Encoding': 'gzip' });
            fs.createReadStream(filePath).pipe(zlib.createGzip()).pipe(res);
            return;
        }

        res.writeHead(200, {
            'Content-Length': stat.size,
            'Content-Type': mime
        });
        fs.createReadStream(filePath).pipe(res);
    });
});

server.listen(PORT, process.env.HOST, () => {
    console.log(`Portfolio dev server running at http://localhost:${PORT}`);
});
