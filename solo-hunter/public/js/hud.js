// Botões da luta: onde cada um fica, de que tamanho, e a tela de arrumar tudo arrastando.
import { A, applySet } from './app.js';
import * as K from './kit.js';

const { $, btn } = K, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const IDS = { joy: 'Direcional', dg: 'Esquivar', s0: 'Habilidade 1', s1: 'Habilidade 2', s2: 'Habilidade 3', ul: 'Legião', hp: 'Vida', pz: 'Pausa' };
const side = e => e.clientWidth > e.clientHeight ? 'l' : 'p'; // em pé e deitado têm arrumações separadas
export const layoutOf = box => A.set.hud[side(box)] || null;
export const moveKind = () => A.set.move;

// Posição guardada como fração da tela (centro do botão) e escala: serve em qualquer aparelho.
export function place(box, L = layoutOf(box)) {
  box.classList.toggle('cust', !!L); box.style.setProperty('--ha', A.set.hudA); const W = box.clientWidth, H = box.clientHeight;
  for (const id in IDS) {
    const e = box.querySelector('.' + id), s = e?.style; if (!e) continue; const q = L?.[id];
    if (id === 'joy') { s.scale = q ? q[2] : ''; if (q) at(e, q, W, H); else { const f = W > H ? 0.15 : 0.24; s.left = W * (A.set.left ? 1 - f : f) + 'px'; s.top = H - 118 * Math.max(1, e.offsetWidth / 122) + 'px'; } continue; }
    if (!q) { s.left = s.top = s.right = s.bottom = s.translate = s.scale = ''; continue; }
    s.right = s.bottom = 'auto'; s.translate = '-50% -50%'; s.scale = q[2]; at(e, q, W, H);
  }
}
function at(e, [x, y, s], W, H) { const w = Math.min(W, e.offsetWidth * s) / 2, h = Math.min(H, e.offsetHeight * s) / 2; e.style.left = clamp(x * W, w, W - w) + 'px'; e.style.top = clamp(y * H, h, H - h) + 'px'; }
const measure = box => { const b = box.getBoundingClientRect(), L = {}; for (const id in IDS) { const e = box.querySelector('.' + id); if (!e?.offsetWidth) continue; const r = e.getBoundingClientRect(); L[id] = [(r.left + r.width / 2 - b.left) / b.width, (r.top + r.height / 2 - b.top) / b.height, Math.round(r.width / e.offsetWidth * 100) / 100]; } return L; };
// Trocar de mão espelha também o que o jogador arrumou.
export function mirror() { for (const k of ['p', 'l']) { const L = A.set.hud[k]; if (L) for (const id in L) if (!['hp', 'pz'].includes(id)) L[id][0] = 1 - L[id][0]; } }

export function editHud(html, done) {
  $('#hued')?.remove(); const e = document.createElement('div'); e.id = 'hued';
  e.innerHTML = `<div class="hb">${html}</div><div class="pan"><h2>Arrume os botões</h2><p class="dim" id="hsel">Arraste para mudar de lugar. Toque em um para mudar o tamanho.</p><label class="sl" id="hsz"><span>Tamanho</span><input type="range" min="0.6" max="1.7" step="0.05" value="1" disabled aria-label="Tamanho do botão"></label><label class="sl" id="hop"><span>Visibilidade</span><input type="range" min="0.25" max="1" step="0.05" value="${A.set.hudA}" aria-label="Visibilidade dos botões"></label><div class="row">${btn('Padrão', 'hudDef', { k: 'sm' })}${btn('Cancelar', 'hudNo', { k: 'sm' })}${btn('Salvar', 'hudOk', { c: 'mint', k: 'sm' })}</div><p class="dim" style="font-size:.85rem;margin-top:.4rem">Toque no vazio para esconder este painel.</p></div>`;
  $('#stage').append(e); const box = e.firstChild, pan = e.lastChild, sz = $('#hsz input', e), k = side(box); K.paint(box);
  const oldA = A.set.hudA; let own = !!A.set.hud[k], L, sel = null, drag = null;
  place(box); L = own ? { ...measure(box), ...structuredClone(A.set.hud[k]) } : measure(box); const show = () => place(box, L); show();
  const pick = id => { sel = id; for (const q in IDS) box.querySelector('.' + q)?.classList.toggle('sel', q === id); sz.disabled = !id; if (id) { sz.value = L[id][2]; $('#hsel', e).innerHTML = `<b class="mint">${IDS[id]}</b>`; } };
  const pos = ev => { const b = box.getBoundingClientRect(); return [ev.clientX - b.left, ev.clientY - b.top]; };
  box.addEventListener('pointerdown', ev => {
    const [x, y] = pos(ev), b = box.getBoundingClientRect(); let id = null, ba = 1e9;
    for (const q in L) { const r = box.querySelector('.' + q)?.getBoundingClientRect(); if (!r?.width) continue; const X = r.left - b.left, Y = r.top - b.top; if (x > X - 8 && x < X + r.width + 8 && y > Y - 8 && y < Y + r.height + 8 && r.width * r.height < ba) { ba = r.width * r.height; id = q; } }
    if (!id) { pan.classList.toggle('off'); return; } ev.preventDefault(); pick(id); const n = box.querySelector('.' + id); drag = { id, p: ev.pointerId, dx: x - parseFloat(n.style.left), dy: y - parseFloat(n.style.top), m: 0 }; box.setPointerCapture(ev.pointerId);
  });
  box.addEventListener('pointermove', ev => { if (drag?.p !== ev.pointerId) return; const [x, y] = pos(ev), n = box.querySelector('.' + drag.id); at(n, [(x - drag.dx) / box.clientWidth, (y - drag.dy) / box.clientHeight, L[drag.id][2]], box.clientWidth, box.clientHeight); L[drag.id][0] = parseFloat(n.style.left) / box.clientWidth; L[drag.id][1] = parseFloat(n.style.top) / box.clientHeight; own = true; pan.classList.add('ghost'); });
  const up = ev => { if (drag?.p === ev.pointerId) { drag = null; pan.classList.remove('ghost'); } }; box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  sz.addEventListener('input', () => { if (!sel) return; L[sel][2] = +sz.value; own = true; show(); });
  $('#hop input', e).addEventListener('input', ev => { A.set.hudA = +ev.target.value; box.style.setProperty('--ha', A.set.hudA); });
  const end = () => { removeEventListener('resize', no); e.remove(); done?.(); }, no = () => { A.set.hudA = oldA; end(); }; addEventListener('resize', no); // virou a tela: a arrumação era da outra posição
  K.actions.hudDef = () => { own = false; A.set.hudA = 1; $('#hop input', e).value = 1; box.style.setProperty('--ha', 1); pick(null); place(box, null); L = measure(box); show(); $('#hsel', e).textContent = 'Tudo no lugar de fábrica.'; };
  K.actions.hudNo = no; K.actions.hudOk = () => { if (own) A.set.hud[k] = L; else delete A.set.hud[k]; applySet(); end(); K.toast('Botões salvos'); };
}
