// Teclado, controle de videogame e navegação pelos menus sem toque.
import { A, applySet } from './app.js';
import { $, actions } from './kit.js';

// Computador é quem tem mouse como ponteiro principal. Alguns Android dizem ter: o nome do sistema desempata.
export const desk = () => matchMedia('(hover:hover) and (pointer:fine)').matches && !/Android|iPhone|iPad/i.test(navigator.userAgent);
export const ACTS = [['u', 'Andar para cima', 'KeyW'], ['l', 'Andar para a esquerda', 'KeyA'], ['d', 'Andar para baixo', 'KeyS'], ['r', 'Andar para a direita', 'KeyD'], ['dg', 'Esquivar', 'Space'], ['s0', 'Habilidade 1', 'Digit1'], ['s1', 'Habilidade 2', 'Digit2'], ['s2', 'Habilidade 3', 'Digit3'], ['ul', 'Legião', 'KeyQ'], ['auto', 'Luta automática', 'KeyT'], ['pause', 'Pausar', 'KeyP']];
// Atalhos que continuam valendo enquanto o jogador não der outro uso a eles.
const EXTRA = { ArrowUp: 'u', ArrowLeft: 'l', ArrowDown: 'd', ArrowRight: 'r', ShiftLeft: 'dg', KeyJ: 's0', KeyK: 's1', KeyL: 's2', KeyR: 'ul', Escape: 'pause' };
export const keyOf = a => A.set.keys[a] || ACTS.find(q => q[0] === a)[2];
export const actOf = code => ACTS.find(q => keyOf(q[0]) === code)?.[0] || EXTRA[code] || null;
const NAMES = { Space: 'Espaço', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', ShiftLeft: 'Shift', ShiftRight: 'Shift dir.', ControlLeft: 'Ctrl', ControlRight: 'Ctrl dir.', AltLeft: 'Alt', AltRight: 'Alt Gr', Tab: 'Tab', CapsLock: 'Caps', Backspace: 'Apagar', Enter: 'Enter', Comma: ',', Period: '.', Slash: ';', Semicolon: 'Ç', Quote: '~', Backquote: "'", Minus: '-', Equal: '=', BracketLeft: '´', BracketRight: '[', Backslash: ']', IntlRo: '/', IntlBackslash: '\\' };
export const keyName = c => NAMES[c] || c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
// Trocar por uma tecla já usada faz as duas ações trocarem de tecla entre si.
export function bindKey(a, code) { const was = keyOf(a), o = ACTS.find(q => q[0] !== a && keyOf(q[0]) === code); if (o) A.set.keys[o[0]] = was; A.set.keys[a] = code; applySet(); }

// play.js e main.js preenchem: busy = lutando sem nada aberto por cima.
export const input = { busy: () => false, down() {}, up() {}, back() {}, choose: () => false, resume: () => false, listen: null, x: 0, y: 0 };
let fought = -1e4;

// ---------- menus: setas andam entre os botões, Enter confirma ----------
const layer = () => $('#hued') || ($('#sheet').className ? $('#sheet .card') : $('#full').className ? $('#full') : $('#stage').classList.contains('play') ? null : $('#screen'));
const seen = L => [...L.querySelectorAll('button:not(:disabled),input')].filter(b => b.offsetWidth && b.getAttribute('aria-hidden') !== 'true');
export function nav(dx, dy) {
  const L = layer(); if (!L) return; $('#stage').classList.add('kb'); const B = seen(L), cur = document.activeElement; if (!B.length) return;
  let to = null; if (!L.contains(cur) || cur === L) to = B.find(b => b.matches('.red,.mint,.gold')) || B[0];
  else {
    const c = cur.getBoundingClientRect(); let bs = 1e9;
    for (const b of B) if (b !== cur) {
      const q = b.getBoundingClientRect(), along = dx ? (dx > 0 ? q.left - c.right : c.left - q.right) : (dy > 0 ? q.top - c.bottom : c.top - q.bottom), far = dx ? (q.left + q.right - c.left - c.right) * dx : (q.top + q.bottom - c.top - c.bottom) * dy;
      if (along < -6 || far <= 0) continue; const gap = dx ? Math.max(0, q.top - c.bottom, c.top - q.bottom) : Math.max(0, q.left - c.right, c.left - q.right), mid = Math.abs(dx ? q.top + q.bottom - c.top - c.bottom : q.left + q.right - c.left - c.right) / 2, s = Math.max(0, along) + gap * 3 + mid * 0.35; if (s < bs) { bs = s; to = b; }
    }
  }
  if (to) { to.focus({ preventScroll: true }); to.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
}
// Confirmar sem nada escolhido só vale quando há uma resposta óbvia, nunca numa pergunta de sim ou não.
function confirm() {
  const L = layer(), cur = document.activeElement; if (!L) return; if (L.contains(cur) && cur !== L && cur.matches('button')) return cur.click(); if (performance.now() - fought < 700) return;
  if (L.id === 'full' || L.querySelector('.title')) return L.querySelector('.btn.gold:not(:disabled),.btn.mint:not(:disabled),.btn.red:not(:disabled)')?.click();
  const B = L.querySelectorAll('.btn'); if (L.matches('.card') && B.length === 1) B[0].click();
}

addEventListener('keydown', e => {
  if (input.listen) { e.preventDefault(); if (!e.repeat) input.listen(e.code); return; }
  const t = e.target, typing = t.matches?.('input:not([type=range])'); if (typing || e.ctrlKey && e.code !== 'ControlLeft' && e.code !== 'ControlRight' || e.metaKey) return;
  const a = actOf(e.code), stop = () => { e.preventDefault(); if (t !== document.body) t.blur?.(); };
  if (input.busy()) { if (a) { stop(); if (!e.repeat) input.down(a); } else if (e.code === 'KeyF' && !e.repeat) actions.full(); return; }
  if (e.code === 'Escape') return void (e.repeat || input.back()); if (a === 'pause' && input.resume()) return;
  const n = /^(?:Digit|Numpad)([1-3])$/.exec(e.code); if (n && !e.repeat && input.choose(n[1] - 1)) return;
  const v = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.code]; if (v) { if (v[0] && t.matches?.('input')) return; e.preventDefault(); return nav(...v); }
  if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); if (!e.repeat) confirm(); } else if (e.code === 'KeyF' && !e.repeat) actions.full();
});
addEventListener('keyup', e => { if (e.code === 'Space' && !e.target.matches?.('input')) e.preventDefault(); const a = actOf(e.code); if (a) input.up(a); });
addEventListener('blur', () => { for (const [a] of ACTS) input.up(a); });
addEventListener('pointerdown', () => $('#stage').classList.remove('kb'), true);

// ---------- controle de videogame (posições do padrão Xbox/PlayStation) ----------
const PAD = { 0: 'dg', 1: 's2', 2: 's0', 3: 's1', 4: 'dg', 5: 'ul', 6: 'ul', 7: 'ul', 8: 'auto', 9: 'pause' };
let was = [], rep = 0;
export function poll() {
  const now = performance.now(), busy = input.busy(); if (busy) fought = now;
  const g = navigator.getGamepads ? [...navigator.getGamepads()].find(q => q?.connected) : null; if (!g) { input.x = input.y = 0; return; }
  const on = g.buttons.map(b => b.pressed), hit = i => on[i] && !was[i]; let x = g.axes[0] || 0, y = g.axes[1] || 0; if (Math.hypot(x, y) < 0.22) x = y = 0; if (on[14]) x = -1; if (on[15]) x = 1; if (on[12]) y = -1; if (on[13]) y = 1;
  const m = Math.hypot(x, y); if (m > 0.8) { x /= m; y /= m; } input.x = busy ? x : 0; input.y = busy ? y : 0;
  if (busy) { for (const i in PAD) if (hit(i)) input.down(PAD[i]); }
  else {
    if (m > 0.5) { if (now > rep) { Math.abs(x) > Math.abs(y) ? nav(Math.sign(x), 0) : nav(0, Math.sign(y)); rep = now + (rep ? 170 : 340); } } else rep = 0;
    if (hit(0)) confirm(); if (hit(1)) input.back(); if (hit(9)) input.resume();
  }
  was = on;
}
