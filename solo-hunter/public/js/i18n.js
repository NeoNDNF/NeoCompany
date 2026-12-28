// Idiomas. O jogo é escrito em português; em outro idioma, cada texto é trocado antes de a tela ser pintada.
// O dicionário (en.js) tem uma linha por texto: português|inglês. {} marca o que muda: números, nomes, outros textos.
// {=} no começo é nome de jogador: fica como está.
// Nomes digitados pelos jogadores vêm dentro de <bdi> e nunca são traduzidos.
export let lang = 'pt';
export const LANGS = { pt: ['Português', 'BR'], en: ['English', 'EN'] };
export const loc = () => lang === 'en' ? 'en-US' : 'pt-BR';
let exact = new Map(), rules = [], cache = new Map(), eye = null;
export const missing = new Set(); // textos sem tradução, para os testes
const NUM = /\d+(?:\.\d{3})+(?:,\d+)?(?: (?:mil|mi|bi|tri|qua|qui|sex|sep|oct|non|dec)(?![\wà-ú]))?|\d+(?:,\d+)?(?: (?:mil|mi|bi|tri|qua|qui|sex|sep|oct|non|dec)(?![\wà-ú]))?/g, UNIT = { mil: 'K', mi: 'M', bi: 'B', tri: 'T', qua: 'Qa', qui: 'Qi', sex: 'Sx', sep: 'Sp', oct: 'Oc', non: 'No', dec: 'Dc' };
const num = s => { const [n, u] = s.split(' '); return n.replace(/[.,]/g, c => c === '.' ? ',' : '.') + (u ? UNIT[u] : ''); };
const DATE = /\b(\d\d)\/(\d\d)\/(\d{4})\b/g, date = (_, d, m, y) => `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${+d}, ${y}`;
const ONE = /(^|[^\d.,])1 (wins|floors|uses|kills|levels|hunters|points|bosses|hits|enemies|hours|days|pieces)\b/g, one = (_, a, w) => `${a}1 ${w === 'enemies' ? 'enemy' : w === 'bosses' ? 'boss' : w.slice(0, -1)}`;
const quote = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), WORD = /[A-Za-zÀ-ú]{2}/;
const fill = (e, a) => { let i = 0; return e.replace(/\{=?(\d?)\}/g, (_, k) => a[k ? k - 1 : i++] ?? ''); };

function learn(text) {
  exact = new Map(); rules = []; cache = new Map();
  for (const l of text.split('\n')) {
    const i = l.indexOf('|'); if (i < 0) continue; const p = l.slice(0, i).replace(/\{n\}/g, '{}'), e = l.slice(i + 1).replace(/\{n\}/g, '{}'); exact.set(p, e);
    if (p.includes('{}')) { const q = p.replace(/\{\}/g, ''), w = q.replace(/[^A-Za-zÀ-ú]/g, '').length; if (w >= 4) rules.push([w, new RegExp('^' + p.split('{}').map(quote).join('(.+?)') + '$'), e]); }
  }
  rules.sort((a, b) => b[0] - a[0]);
}
function find(s, deep) {
  let e = exact.get(s); if (e != null) return e;
  const n = []; const k = s.replace(NUM, m => { n.push(num(m)); return '{}'; }); if (n.length && (e = exact.get(k)) != null) return fill(e, n);
  for (const [, r, x] of rules) { const m = r.exec(s); if (m) return fill(x, x.startsWith('{=}') ? [m[1], ...m.slice(2).map(q => tr(q, deep + 1))] : m.slice(1).map(q => tr(q, deep + 1))); }
  let m = /^“(.+)”$/.exec(s); if (m && (e = find(m[1], deep + 1)) != null) return '“' + e + '”';
  m = /^(.+) \((\d+) gems\)$/.exec(s); if (m && (e = find(m[1], deep + 1)) != null) return `${e} (${m[2]} gems)`;
  m = /^· (.+)$/.exec(s); if (m && (e = find(m[1], deep + 1)) != null) return '· ' + e;
  m = /^(.*\S) ·$/.exec(s) || /^(.+[^.])\.$/.exec(s); if (m && (e = find(m[1], deep + 1)) != null) return e + s.slice(m[1].length);
  m = /^([+−×-]?\d[\d.,]*%?(?: (?:mil|mi|bi|tri|qua|qui|sex|sep|oct|non|dec)(?= ))?) (?:de )?(\D.*)$/.exec(s); if (m && !/ e [+c]/.test(s) && (e = find(m[2], deep + 1)) != null) return m[1].replace(NUM, num) + ' ' + e;
  m = /^(\D.*?) ([+(]?\d[\d.,)]*)$/.exec(s); if (m && (e = find(m[1], deep + 1)) != null) return e + ' ' + m[2];
  for (const c of [' · ', ' + ', '. ', ', ', ': ', ' e ']) if (s.includes(c)) { const a = s.split(c), b = a.map(q => WORD.test(q.replace(NUM, '')) ? find(q.trim(), deep + 1) : q.replace(NUM, num)); if (b.every(q => q != null)) return b.join(c === ' e ' ? ' and ' : c); }
  if (/^[A-ZÀ-Ú]/.test(s) && (e = exact.get(s[0].toLowerCase() + s.slice(1))) != null) return e[0].toUpperCase() + e.slice(1);
  if ((e = exact.get(s[0].toUpperCase() + s.slice(1))) != null && /^[a-zà-ú]/.test(s)) return e[0].toLowerCase() + e.slice(1);
  return null;
}
function tr(s, deep = 0) {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s); let c = m[2]; if (!c) return s; let r = cache.get(c);
  if (r == null) { const k = c.replace(/\s+/g, ' ').replace(DATE, date); if (exact.has(k)) r = exact.get(k); else if (!WORD.test(k.replace(NUM, ''))) r = k.replace(NUM, num); else { r = find(k, deep); if (r == null) { missing.add((deep ? '> ' : '') + k); r = k.replace(NUM, num); } } r = r.replace(ONE, one); if (cache.size > 6000) cache.clear(); cache.set(c, r); }
  return m[1] + r + m[3];
}
// Para textos desenhados no canvas.
export const t = s => lang === 'pt' || !s ? s : tr(String(s));

// ---------- página ----------
const was = new WeakMap(), ATTR = ['aria-label', 'placeholder', 'title']; // o que cada pedaço dizia em português e o que ficou
function node(n) { const p = n.parentNode; if (!p || /^(BDI|SCRIPT|STYLE)$/.test(p.nodeName)) return; const w = was.get(n), d = n.data; if (w && w[1] === d) return; if (!/\S/.test(d)) return; const e = tr(d); was.set(n, [d, e]); if (e !== d) n.data = e; }
function attrs(e) { for (const k of ATTR) { const v = e.getAttribute?.(k); if (!v) continue; const o = was.get(e) || {}; if (o[k]?.[1] === v) continue; const q = tr(v); o[k] = [v, q]; was.set(e, o); if (q !== v) e.setAttribute(k, q); } }
function sweep(root) { if (root.nodeType === 3) return node(root); if (root.nodeType !== 1) return; attrs(root); const w = document.createTreeWalker(root, 5); while (w.nextNode()) { const n = w.currentNode; if (n.nodeType === 3) node(n); else if (n.hasAttributes()) attrs(n); } }
function restore(root) { const w = document.createTreeWalker(root, 5); while (w.nextNode()) { const n = w.currentNode, o = was.get(n); if (!o) continue; if (n.nodeType === 3) { if (o[1] === n.data) n.data = o[0]; } else for (const k in o) if (n.getAttribute(k) === o[k][1]) n.setAttribute(k, o[k][0]); was.delete(n); } }

export async function setLang(l) {
  if (!LANGS[l]) l = 'pt'; if (l !== 'pt') { const m = await import('./en.js'); if (!exact.size) learn(m.default); }
  const old = lang; lang = l; document.documentElement.lang = l === 'pt' ? 'pt-BR' : l; eye?.disconnect(); if (old !== 'pt') restore(document.body); if (l === 'pt') return;
  eye ||= new MutationObserver(L => { for (const m of L) if (m.type === 'childList') m.addedNodes.forEach(sweep); else if (m.type === 'characterData') node(m.target); else attrs(m.target); });
  eye.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR }); sweep(document.body);
}
export const guess = () => /^pt\b/i.test(globalThis.navigator?.language || 'pt') ? 'pt' : 'en';

// ---------- desenhos ----------
const star = (x, y, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.42 : r; d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; } return d + 'z'; };
const PLATE = 'M8 2H64L70 8V40L64 46H8L2 40V8Z', FLAG = {
  pt: `<path fill="#159a4c" d="M0 0h72v48H0z"/><path fill="#0f7d3d" d="M0 34h72v14H0z"/><path fill="#ffcf2e" d="M36 6L63 24 36 42 9 24z"/><path fill="#f2b51c" d="M36 42L9 24h54z"/><circle cx="36" cy="24" r="10.4" fill="#24458f"/><path d="M26.2 21.4C32 19.6 40.5 21.8 46 27.2" fill="none" stroke="#fff" stroke-width="2.6"/><path fill="#fff" d="${star(31, 28, 1.5)}${star(35.5, 30.6, 1.3)}${star(39.5, 29.2, 1.5)}${star(35, 26.6, 1.1)}${star(38.4, 18.4, 1.2)}"/>`,
  en: `<path fill="#f6f1e6" d="M0 0h72v48H0z"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<path fill="#d8323f" d="M0 ${(i * 48 / 6.5).toFixed(1)}h72v3.7H0z"/>`).join('')}<path fill="#2a417f" d="M0 0h34v25.9H0z"/><path fill="#fff" d="${[0, 1, 2, 3].map(y => [0, 1, 2, 3].map(x => star(6 + x * 7.8 + (y % 2) * 1.6, 5 + y * 5.6, 2.1)).join('')).join('')}"/>`
};
export const flag = (l, k = '') => `<svg class="flag ${k}" viewBox="0 0 72 48" aria-hidden="true"><defs><clipPath id="fl-${l}"><path d="${PLATE}"/></clipPath><linearGradient id="fg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".42" stop-color="#fff" stop-opacity=".08"/><stop offset=".43" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs><g clip-path="url(#fl-${l})">${FLAG[l]}<path fill="url(#fg)" d="M0 0h72v48H0z"/></g><path d="${PLATE}" fill="none" stroke="#060b0e" stroke-width="4"/><path d="${PLATE}" fill="none" stroke="#d9b36a" stroke-width="2"/></svg>`;
export const globe = `<svg class="globe" viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="gb" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#c9fff0"/><stop offset=".45" stop-color="#4fd3ae"/><stop offset="1" stop-color="#0f4f4a"/></radialGradient></defs><path d="M9 40c4 4 10 6 16 6 11 0 20-8 21-19" fill="none" stroke="#060b0e" stroke-width="6" stroke-linecap="round"/><path d="M9 40c4 4 10 6 16 6 11 0 20-8 21-19" fill="none" stroke="#ffc24d" stroke-width="2.6" stroke-linecap="round"/><circle cx="23" cy="22" r="18.6" fill="url(#gb)" stroke="#060b0e" stroke-width="3"/><g fill="none" stroke="#08332f" stroke-width="1.9" opacity=".8"><ellipse cx="23" cy="22" rx="8" ry="18"/><path d="M23 4v36M5 22h36M8 12.5c9 4 21 4 30 0M8 31.500c9-4 21-4 30 0"/></g><path d="M11.500 14.500C13.500 10.500 17 8 21 7.200" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".9"/><path d="M40 3l1.700 4.300L46 9l-4.300 1.700L40 15l-1.700-4.300L34 9l4.300-1.700z" fill="#ffe39a" stroke="#060b0e" stroke-width="1.300"/></svg>`;
