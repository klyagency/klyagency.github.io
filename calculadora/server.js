'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 3000);
const CACHE_NAME = 'calculadora-pwa-v2';

const iconSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192">
  <rect width="192" height="192" rx="42" fill="#111113"/>
  <path d="M49 37h67a29 29 0 0 1 0 58H78a29 29 0 0 0 0 58h70" fill="none" stroke="#ff6900" stroke-linecap="round" stroke-width="14"/>
  <path d="M49 37v116" fill="none" stroke="#ff6900" stroke-linecap="round" stroke-opacity=".72" stroke-width="14"/>
</svg>`;

const serviceWorker = `
'use strict';
const CACHE_NAME = '${CACHE_NAME}';
const APP_SHELL = ['/', '/manifest.json', '/icon.svg'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('calculadora-pwa-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put('/', response.clone());
        }
        return response;
      } catch {
        return (await caches.match('/')) || Response.error();
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response && response.ok && response.type === 'basic') {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      }
      return response;
    } catch {
      return Response.error();
    }
  })());
});
`;

const routeManifest = JSON.stringify({ routes: [{ path: '/', title: 'Calculadora' }] });

function buildStatic() {
  const outputDirectory = path.join(ROOT, 'dist');
  fs.rmSync(outputDirectory, { recursive: true, force: true });
  fs.mkdirSync(outputDirectory, { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(outputDirectory, 'index.html'));
  fs.copyFileSync(path.join(ROOT, 'manifest.json'), path.join(outputDirectory, 'manifest.json'));
  fs.writeFileSync(path.join(outputDirectory, 'sw.js'), serviceWorker.trimStart());
  fs.writeFileSync(path.join(outputDirectory, 'icon.svg'), iconSvg);
  fs.writeFileSync(path.join(outputDirectory, 'manus-routes.json'), routeManifest);
  console.log(`PWA estática generada en ${outputDirectory}`);
}

if (process.argv.includes('--build')) {
  buildStatic();
  process.exit(0);
}

function send(res, status, type, body, cacheControl = 'no-store') {
  res.writeHead(status, {
    'Content-Type': type,
    'Cache-Control': cacheControl,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer'
  });
  res.end(body);
}

function readAppFile(fileName, res, type) {
  try {
    const body = fs.readFileSync(path.join(ROOT, fileName));
    send(res, 200, type, body);
  } catch (error) {
    console.error(`No se pudo leer ${fileName}:`, error.message);
    send(res, 500, 'text/plain; charset=utf-8', 'No se pudo cargar la aplicación.');
  }
}

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url || '/', 'http://localhost').pathname;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    send(res, 405, 'text/plain; charset=utf-8', 'Método no permitido.');
    return;
  }
  if (pathname === '/') {
    readAppFile('index.html', res, 'text/html; charset=utf-8');
  } else if (pathname === '/manifest.json') {
    readAppFile('manifest.json', res, 'application/manifest+json; charset=utf-8');
  } else if (pathname === '/sw.js') {
    send(res, 200, 'text/javascript; charset=utf-8', serviceWorker, 'no-cache');
  } else if (pathname === '/icon.svg') {
    send(res, 200, 'image/svg+xml; charset=utf-8', iconSvg, 'public, max-age=86400');
  } else if (pathname === '/manus-routes.json') {
    send(res, 200, 'application/json; charset=utf-8', routeManifest);
  } else {
    send(res, 404, 'text/plain; charset=utf-8', 'No encontrado.');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Calculadora PWA lista en http://0.0.0.0:${PORT}`);
});