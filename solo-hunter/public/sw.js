// Deixa o jogo abrir na hora e sem internet. Online, a versão do servidor sempre vence.
const C = 'solo-hunter', FILES = ['./', 'css/style.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-mask.png',
  ...['aim', 'app', 'arcana', 'audio', 'beat', 'beyond', 'bot', 'coop', 'data', 'dream', 'en', 'engine', 'feats', 'foley', 'foley-work', 'foley-ruin', 'forge', 'gear', 'hud', 'i18n', 'input', 'kit', 'lands', 'legion', 'legionfx', 'living', 'livingfx', 'lives', 'main', 'night', 'play', 'profile', 'rules', 'scenes', 'screens', 'skills', 'sprites', 'style', 'throne', 'version', 'guard', 'view', 'ruin', 'ruinart', 'ruinfilm', 'ruinforge', 'ruinlands', 'ruinstyle', 'ruintale', 'ruinview', 'evolve', 'quest', 'lastart', 'lastfilm', 'lastforge', 'lastlands', 'lastnote', 'laststyle', 'lastui', 'lastview', 'foley-last', 'neo', 'neorules', 'neofight', 'neoguard', 'power', 'neokit', 'neoart', 'neoboss', 'neolands', 'neoforge', 'foley-neo', 'neoview', 'neomap', 'neoui', 'neobag', 'neofilm', 'neostyle', 'neonote'].map(f => `js/${f}.js`),
  'fonts/barlow-semi-condensed-latin-500-normal.woff2', 'fonts/barlow-semi-condensed-latin-600-normal.woff2', 'fonts/barlow-semi-condensed-latin-700-normal.woff2', 'fonts/grenze-gotisch-latin-700-normal.woff2', 'fonts/grenze-gotisch-latin-800-normal.woff2'];
let offline = 0; // decidido na abertura da página, para não misturar arquivos de versões diferentes
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const net = async (q, key) => { const r = await fetch(q); if (r.ok && r.status === 200) { const c = await caches.open(C); await c.put(key, r.clone()); } return r; };
const late = ms => new Promise((_, no) => setTimeout(no, ms));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  const page = q.mode === 'navigate', key = page ? './' : q;
  e.respondWith((async () => {
    const old = await caches.match(key); if (!old) return net(q, key);
    if (!page && Date.now() < offline) return old;
    try { const r = await Promise.race([net(q, key), late(page ? 2500 : 6000)]); if (page) offline = 0; return r.ok || r.status === 304 ? r : old; } catch { if (page) offline = Date.now() + 30000; return old; }
  })());
});
