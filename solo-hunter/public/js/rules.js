// Regras de progressão: tudo que mexe no save do jogador passa por aqui.
import * as D from './data.js';
import { cleanNeo, card7, derive7 } from './neorules.js';
import { rankName as rankName7, starOf as starOf7 } from './neo.js';
import { EVO, EVO_COST, evoOf } from './evolve.js';
export { evoOf };

const { ITEMS, BOSSES, SKILLS, CLASSES } = D;
let uid = 0;
export const newId = () => Date.now().toString(36) + (uid++ % 1296).toString(36) + Math.floor(Math.random() * 1296).toString(36);
export const rnd = (a, b) => a + Math.random() * (b - a);
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
// Relógio do jogo: a hora do servidor quando existe (app.js acerta `clock.off`), sempre no fuso de Brasília.
export const clock = { off: 0 };
export const now = () => Date.now() + clock.off;
const DAY = 864e5, local = t => new Date(t - 3 * 36e5);
export const today = (t = now()) => { const d = local(t); return `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}`; };
export const week = (t = now()) => Math.floor((t - 3 * 36e5 - 4 * DAY) / (7 * DAY)); // vira toda segunda-feira à meia-noite
export const weekEnd = (t = now()) => (week(t) + 1) * 7 * DAY + 4 * DAY + 3 * 36e5;
export const weekBoss = (w = week()) => D.WEEK_ORDER[w % D.WEEK_ORDER.length];
export const xmas = (t = now()) => { const d = local(t), m = d.getUTCMonth(), n = d.getUTCDate(); return m === 11 && n >= 10 || m === 0 && n <= 6; };
export const seeded = n => { let x = Math.imul(n + 1, 2654435761) >>> 0; return () => { x = Math.imul(x ^ x >>> 15, 2246822519) >>> 0; x = Math.imul(x ^ x >>> 13, 3266489917) >>> 0; x = (x ^ x >>> 16) >>> 0; return x / 4294967296; }; };

export function newSave(name = 'Caçador') {
  return {
    v: 2, name, lvl: 1, exp: 0, rank: 0, cash: 0, gems: 30, ess: 0, pts: 0, sp: 0,
    attr: { str: 0, vit: 0, def: 0, agi: 0, dom: 0 },
    inv: [{ id: 'w0', k: 'faca', star: 0, plus: 0, aff: [] }, { id: 'a0', k: 'trapos', star: 0, plus: 0, aff: [] }],
    eq: { w: 'w0', a: 'a0', s: null, r: null },
    shadows: [], team: [], skills: { giro: 1 }, evo: {}, slots: ['giro', null, null],
    pots: {}, portals: {}, castles: {}, abyss: 0, codex: {},
    stats: { kills: 0, bosses: 0, awake: 0, perfect: 0, floors: 0, fuses: 0, coop: 0, revives: 0, runs: 0, time: 0, weeks: 0, night: 0, fused: 0, aw: 0, evo: 0, miss: 0 },
    daily: null, wk: null, ach: {}, looks: {}, flags: {},
    re: 0, past: null, col: { faca: 1, trapos: 1 }, sets: [null, null, null], ran: [], souls: [], crown: '', fw: 0, // Renascer (e o retrato da primeira vida), coleção, conjuntos salvos, partidas já pagas e almas esperando o "Desperte!"
    look: { skin: 2, hair: 1, hairc: 0, hood: 1, cape: 1, capec: 0, mark: 0, eye: 0, fit: 0, ws: 0, au: 0, gate: 0, shc: 0, tw: '', ta: '' },
    prof: { title: '', emblem: 0, banner: 0, quote: 0, frame: 0, fav: null }, saved: 0
  };
}

const num = (v, a, b, d = a) => Number.isFinite(+v) ? clamp(+v, a, b) : d;
const int = (v, a, b, d = a) => Math.round(num(v, a, b, d));

// Aceita qualquer JSON e devolve um save válido. O servidor roda isto em todo envio.
const cleanLive = i => { if (!ITEMS[i.k].live) return {}; const o = {}, f = Array.isArray(i.f) && Object.hasOwn(ITEMS, i.f[0]) && ITEMS[i.f[0]].t === 'w' && !ITEMS[i.f[0]].live && !ITEMS[i.f[0]].neo ? [ITEMS[i.f[0]].r < D.ULT ? i.f[0] : LAST_FOOD, int(i.f[1], 0, 2, 0)] : null, n = int(i.n, 0, 99, 0), tw = int(i.tw, 0, TWIN_MAX, 0); if (f) { o.f = f; o.n = Math.max(1, n); } if (tw) o.tw = tw; return o; };
// A melhor arma que uma viva ainda pode comer. Quem já tinha comido uma dos últimos ranks fica com a força desta, e a comida volta para a mochila.
const LAST_FOOD = Object.keys(ITEMS).filter(k => ITEMS[k].t === 'w' && !ITEMS[k].live && !ITEMS[k].neo && ITEMS[k].r === D.ULT - 1).sort((a, b) => ITEMS[b].atk - ITEMS[a].atk)[0];
// Arma viva não divide as mãos com ninguém.
export const fixHands = (S, e = S.eq) => { const L = id => { const i = id && S.inv.find(z => z.id === id); return i && ITEMS[i.k].live; }; if (e.s && (L(e.w) || L(e.s))) { if (L(e.s) && !L(e.w)) e.w = e.s; e.s = null; } return e; };
export function cleanSave(raw, name) {
  const S = newSave(name || String(raw?.name || 'Caçador').slice(0, 14));
  if (!raw || typeof raw !== 'object') return S;
  S.re = int(raw.re, 0, D.RE_MAX, 0); S.lvl = int(raw.lvl, 1, S.re > 2 ? D.ULT_LVL : S.re > 1 ? D.RUI_LVL : D.MAX_LVL); S.exp = int(raw.exp, 0, 1e9, 0);
  const f = raw.flags || {}, F = S.flags; // marcas da história: cada uma só existe com a anterior
  if (S.re && (f.limiar || S.re > 1)) F.limiar = 1; S.rank = int(raw.rank, 0, topRank(S.re, f.queda || S.re > 2), 0); fitRank(S);
  if (S.re > 2 || S.re === 2 && S.rank >= D.OUT) F.lado = 1; if (S.re > 2 || F.lado && (S.rank >= D.RUI || f.trono && S.rank === D.LAST)) F.trono = 1;
  if (S.re > 2 || F.trono && (S.rank >= D.RUI || f.coroa)) F.coroa = 1; if (S.re > 2 || S.rank >= D.RUI) F.queda = 1; if (S.re > 2 || S.rank === D.RUI_LAST && f.regente) F.regente = 1; if (S.re > 2 || F.regente && f.ruina) F.ruina = 1; if (S.re > 2 && (S.rank >= D.ULT || S.rank === D.ORI_LAST && f.origem)) F.origem = 1; if (S.rank === D.ULT_LAST && f.lista) F.lista = 1;
  S.lvl = Math.min(S.lvl, maxLvl(S)); if (S.re > 2) { S.crown = Object.hasOwn(D.CROWNS, raw.crown) ? raw.crown : 'sombras'; S.fw = int(raw.fw, 0, 9, 0); }
  for (const k of ['cash', 'gems', 'ess']) S[k] = int(raw[k], 0, 1e15, 0);
  let left = ptsMax(S);
  for (const k in S.attr) { S.attr[k] = int(raw.attr?.[k], 0, left, 0); left -= S.attr[k]; }
  S.pts = left;
  if (Array.isArray(raw.inv)) {
    const seen = new Set();
    S.inv = raw.inv.filter(i => i && Object.hasOwn(ITEMS, i.k) && !ITEMS[i.k].neo && typeof i.id === 'string' && i.id.length < 24 && !seen.has(i.id) && seen.add(i.id)).slice(0, 200).map(i => ({
      id: i.id, k: i.k, star: int(i.star, 0, 2, 0), plus: int(i.plus, 0, 10, 0),
      aff: Array.isArray(i.aff) ? i.aff.filter(a => Array.isArray(a) && Object.hasOwn(D.AFFIX, a[0])).slice(0, 3).map(a => [a[0], int(a[1], 1, D.AFFIX[a[0]][2] * 1.5)]) : [], ...(i.fv ? { fv: 1 } : {}), ...(ITEMS[i.k].t === 'w' && int(i.aw, 0, AW_MAX, 0) ? { aw: int(i.aw, 0, AW_MAX, 0) } : {}), ...cleanLive(i)
    }));
  }
  if (Array.isArray(raw.inv)) for (const i of raw.inv) { const f = i?.f?.[0], id = String(i?.id).slice(0, 21) + '~v'; if (Object.hasOwn(ITEMS, i?.k) && ITEMS[i.k].live && Array.isArray(i.f) && Object.hasOwn(ITEMS, f) && ITEMS[f].t === 'w' && !ITEMS[f].live && !ITEMS[f].neo && ITEMS[f].r >= D.ULT && S.inv.some(z => z.id === i.id) && !S.inv.some(z => z.id === id)) S.inv.push({ id, k: f, star: int(i.f[1], 0, 2, 0), plus: 0, aff: [] }); }
  if (!S.inv.some(i => ITEMS[i.k].t === 'w')) S.inv.push({ id: 'w0', k: 'faca', star: 0, plus: 0, aff: [] });
  if (!S.inv.some(i => ITEMS[i.k].t === 'a')) S.inv.push({ id: 'a0', k: 'trapos', star: 0, plus: 0, aff: [] });
  const own = (id, t) => S.inv.find(i => i.id === id && ITEMS[i.k].t === t)?.id, any = t => S.inv.find(i => ITEMS[i.k].t === t).id;
  S.eq = { w: own(raw.eq?.w, 'w') || any('w'), a: own(raw.eq?.a, 'a') || any('a'), s: own(raw.eq?.s, 'w') || null, r: own(raw.eq?.r, 'r') || null };
  if (S.eq.s === S.eq.w || S.lvl < SECOND_LVL) S.eq.s = null; fixHands(S);
  if (Array.isArray(raw.shadows)) {
    const seen = new Set(); let n = 0; // 200 no máximo, sem contar as únicas: elas nunca ficam de fora
    S.shadows = raw.shadows.filter(s => s && Object.hasOwn(BOSSES, s.b) && typeof s.id === 'string' && s.id.length < 24 && !seen.has(s.id) && seen.add(s.id)).filter(s => BOSSES[s.b].own || n++ < 200).map(s => ({ id: s.id, b: s.b, lv: int(s.lv, 1, shadowMax(S)), star: BOSSES[s.b].own ? 0 : int(s.star, 0, 2, 0) }));
    const one = new Set(); S.shadows = S.shadows.filter(z => !BOSSES[z.b].own || !one.has(z.b) && one.add(z.b) && ownOk(S, z.b));
  }
  S.team = (Array.isArray(raw.team) ? [...new Set(raw.team)] : []).filter(id => S.shadows.some(s => s.id === id)).slice(0, slotsOf(S));
  let sp = S.lvl - 1;
  S.skills = {};
  const had = { ...raw.skills }; for (const o in D.SKILL_OLD) if (had[o] != null) { const n = D.SKILL_OLD[o]; had[n] = Math.max(int(had[o], 1, D.SKILL_MAX, 1), int(had[n], 1, D.SKILL_MAX, 1)); }
  for (const k in SKILLS) if (D.skillOpen(S, k)) { const lv = clamp(int(had[k], 1, D.SKILL_MAX, 1), 1, 1 + Math.max(0, sp)); S.skills[k] = lv; sp -= lv - 1; }
  for (const k in EVO) { const z = raw.evo?.[k]; if (!S.skills[k] || !Array.isArray(z)) continue; let own = 0; for (const b of [1, 2]) if (int(z[1], 0, 3, 0) & b && sp >= EVO_COST) { own |= b; sp -= EVO_COST; } if (own) S.evo[k] = [own & int(z[0], 0, 2, 0) ? +z[0] : 0, own]; }
  S.sp = Math.max(0, sp);
  const used = new Set();
  S.slots = [0, 1, 2].map(i => { const q = raw.slots?.[i], k = Object.hasOwn(D.SKILL_OLD, q) ? D.SKILL_OLD[q] : q; return S.skills[k] && !used.has(k) && used.add(k) ? k : null; });
  if (!S.slots.some(Boolean)) S.slots[0] = 'giro';
  for (const k in D.POTIONS) { const p = raw.pots?.[k]; if (!p) continue; let u, on = 0; // até a 6.1 era [força, usos] e só cabia uma, sempre ligada
    if (Array.isArray(p)) { const m = D.POTIONS[k].opts.find(o => o[0] === +p[0]); if (!m || !(p[1] > 0)) continue; on = D.potLv(k, m[0]); u = [0, 0]; u[on - 1] = int(p[1], 1, POT_MAX); } else { u = [0, 1].map(j => int(p.u?.[j], 0, POT_MAX, 0)); on = int(p.on, 0, 2, 0); }
    if (u[0] + u[1]) S.pots[k] = { u, on: on && u[on - 1] ? on : 0 }; }
  for (let i = 0; i <= D.END; i++) { const p = raw.portals?.[i]; if (p) S.portals[i] = { c: int(p.c, 0, 1e6, 0), n: int(p.n, 0, 1e6, 0), best: int(p.best, 0, 1e5, 0) }; }
  for (const k in D.CASTLES) if (raw.castles?.[k]) S.castles[k] = int(raw.castles[k], 0, D.CASTLES[k].floors, 0);
  S.abyss = int(raw.abyss, 0, 999, 0);
  for (const k in raw.codex || {}) if (Object.hasOwn(D.MOBS, k) || Object.hasOwn(BOSSES, k)) S.codex[k] = int(raw.codex[k], 0, 1e7, 0);
  for (const k in S.stats) S.stats[k] = int(raw.stats?.[k], 0, 1e9, 0); S.stats.night = Math.max(S.stats.night, nightWins(S));
  for (const a of D.ACHS) if (raw.ach?.[a[0]]) S.ach[a[0]] = 1;
  if (raw.daily && typeof raw.daily.d === 'string' && Array.isArray(raw.daily.q)) S.daily = { d: raw.daily.d.slice(0, 12), q: raw.daily.q.filter(q => q && Object.hasOwn(D.QUESTS, q.k)).slice(0, 3).map(q => ({ k: q.k, i: int(q.i, 0, 2, 0), n: int(q.n, 0, 1e5, 0), done: q.done ? 1 : 0 })), bonus: raw.daily.bonus ? 1 : 0 };
  const W = raw.wk; if (W && Number.isInteger(W.w) && Array.isArray(W.q)) S.wk = { w: W.w, q: W.q.filter(q => q && Object.hasOwn(D.WEEKLY, q.k)).slice(0, 3).map(q => ({ k: q.k, n: int(q.n, 0, 1e6, 0), done: q.done ? 1 : 0 })), bonus: W.bonus ? 1 : 0, ms: int(W.ms, 0, 36e5, 0), pay: W.pay ? 1 : 0 };
  for (const k in raw.looks || {}) { const m = /^([a-z]+)(\d{1,2})$/.exec(k); if (m && D.LOOK_REQ[m[1]]?.[+m[2]]) S.looks[k] = 1; }
  for (const k in raw.col || {}) if (Object.hasOwn(ITEMS, k)) S.col[k] = 1; for (const i of S.inv) S.col[i.k] = 1;
  if (Array.isArray(raw.ran)) S.ran = raw.ran.filter(x => typeof x === 'string' && x.length < 40).slice(-20);
  if (Array.isArray(raw.souls)) S.souls = raw.souls.filter(z => z && Object.hasOwn(BOSSES, z.b) && BOSSES[z.b].aura && !BOSSES[z.b].own).slice(0, 5).map(z => ({ b: z.b, n: int(z.n, 1, 3, 3) }));
  S.sets = [0, 1, 2].map(i => { const z = raw.sets?.[i]; if (!z || typeof z !== 'object') return null; const id = v => typeof v === 'string' && v.length < 24 ? v : null; return { n: String(z.n || '').replace(/[<>&"']/g, '').slice(0, 14), eq: Object.fromEntries(['w', 'a', 's', 'r'].map(k => [k, id(z.eq?.[k])])), team: (Array.isArray(z.team) ? z.team : []).map(id).filter(Boolean).slice(0, 6), slots: [0, 1, 2].map(j => Object.hasOwn(SKILLS, z.slots?.[j]) ? z.slots[j] : null), look: z.look ? cleanLook(z.look, S.col) : null }; });
  for (const k in raw.flags || {}) if (/^\w{1,12}$/.test(k)) if (!STORY_FLAGS.has(k)) S.flags[k] = 1;
  const P = raw.past; if (S.re && P && typeof P === 'object') S.past = { look: cleanLook(P.look, S.col), wk: Object.hasOwn(ITEMS, P.wk) && ITEMS[P.wk].t === 'w' ? P.wk : 'faca', ak: Object.hasOwn(ITEMS, P.ak) && ITEMS[P.ak].t === 'a' ? P.ak : 'trapos', wstar: (v => v - v % 10 + Math.min(2, v % 10))(int(P.wstar, 0, 539, 0)) };
  if (raw.neo && S.re > 2 && F.lista) { S.neo = cleanNeo(raw.neo, S); if (S.neo) { S.shadows = []; S.team = []; S.souls = []; if (S.crown === 'sombras') S.crown = 'lamina'; } }
  S.look = cleanLook(raw.look, S.col);
  S.prof = {
    title: titles(S).includes(raw.prof?.title) ? raw.prof.title : '', frame: int(raw.prof?.frame, 0, D.FRAMES.length - 1, 0),
    emblem: int(raw.prof?.emblem, 0, D.EMBLEMS.length - 1, 0), banner: int(raw.prof?.banner, 0, D.BANNERS.length - 1, 0),
    quote: int(raw.prof?.quote, 0, QUOTES.length - 1, 0), fav: S.shadows.some(s => s.id === raw.prof?.fav) ? raw.prof.fav : null
  };
  S.saved = num(raw.saved, 0, 1e14, 0);
  return S;
}
function cleanLook(raw, col) {
  const L = newSave().look; for (const k in L) if (D.LOOK[k]) L[k] = int(raw?.[k], 0, D.LOOK[k].length - 1, L[k]);
  for (const [k, t] of [['tw', 'w'], ['ta', 'a']]) if (typeof raw?.[k] === 'string' && Object.hasOwn(ITEMS, raw[k]) && ITEMS[raw[k]].t === t && col[raw[k]]) L[k] = raw[k];
  return L;
}
export const titles = S => [...D.ACHS.filter(a => S.ach[a[0]] && a[6]).map(a => a[6]), ...D.TITLES.filter((_, i) => S.looks['title' + i])];
export const QUOTES = ['Só mais um portal.', 'Comecei no rank E. E daí?', 'Minhas sombras não tiram férias.', 'Esquivar é uma arte.', 'Caço por esporte, luto por honra.', 'Boss bom é boss desperto.', 'Procuro grupo para o Castelo.', 'Não corro. Reposiciono.', 'Quem dorme é sombra.', 'O Nada que me aguarde.'];

export const SECOND_LVL = 30;
export const item = (S, id) => S.inv.find(i => i.id === id);
export const maxLvl = S => S.re > 2 ? S.rank >= D.ULT ? D.ULT_LVL : D.ORI_LVL : S.re > 1 ? S.flags?.coroa ? D.RUI_LVL : D.OUT_LVL : D.MAX_LVL;
const STORY_FLAGS = new Set(['limiar', 'lado', 'trono', 'coroa', 'queda', 'regente', 'ruina', 'origem', 'lista']);
// O maior rank de cada vida. Na quarta não existe Outro Lado: do rank N ela pula para a Origem.
export const topRank = (re, fall) => re < 2 ? D.TOP : re === 2 ? fall ? D.RUI_LAST : D.LAST : D.END;
export const fitRank = S => { if (S.re > 2) { if (S.rank > D.TOP && S.rank < D.ORI) S.rank = D.TOP; while (S.rank >= D.ORI && S.lvl < D.RANK_LVL[S.rank]) S.rank = S.rank === D.ORI ? D.TOP : S.rank - 1; } while (S.rank > 0 && S.lvl < D.RANK_LVL[S.rank]) S.rank--; return S; };
// As sombras únicas: quando cada uma pode existir. A sombra "Você" se perde na Queda e não volta mais.
export const ownOk = (S, b) => b === 'guardiao' ? S.re >= 2 : b === 'voce' ? !!S.flags.trono && !S.flags.queda : b === 'ruina' ? !!S.flags.ruina : b === 'origem' ? !!S.flags.origem : b === 'numeroum' && !!S.flags.lista;
export const slotsOf = S => D.TEAM_SLOTS[S.rank] + (S.crown === 'sombras' ? 2 : 0);
// Pedaços da coroa: 5 antes da Queda, nenhum logo depois, um por general.
export const pieces = S => S.flags.ruina ? 5 : S.flags.queda ? Math.min(4, Math.max(0, S.rank - D.RUI)) + (S.flags.regente ? 1 : 0) : S.flags.coroa ? 5 : 0;
export const formOf = S => S.flags.coroa ? 1 + pieces(S) : 0; // 0: ainda não tem a Forma de Imperador
export const ptsMax = S => 3 * (S.lvl - 1);
export const equipped = (S, id) => Object.values(S.eq).includes(id);
export const itemName = i => (i.star ? ['', 'Dourado: ', 'Prismático: '][i.star] : '') + ITEMS[i.k].n + (i.plus ? ` +${i.plus}` : '');
const rawPow = i => (ITEMS[i.k].atk || ITEMS[i.k].def || 0) * Math.pow(1.5, i.star) * (1 + 0.07 * i.plus);
// Arma viva. f: [arma, estrela] do que ela comeu por último; n: refeições; tw: gêmeas engolidas.
// A força dela é a do que comeu, com 15% a mais. O aprimoramento passa junto (plus) e continua de onde parou.
export const LIVE_UP = 1.15, TWIN_MAX = 5, AW_MAX = 5, AW_UP = 0.08, POT_MAX = 999;
const fed = i => i.f ? { k: i.f[0], star: i.f[1], plus: i.plus } : i, twinK = i => (1 + 0.04 * (i.tw || 0)) * (1 + AW_UP * (i.aw || 0));
export const itemPow = i => Math.round((i.f ? Math.max(rawPow(fed(i)) * LIVE_UP, rawPow(i)) : rawPow(i)) * twinK(i));
export const itemRank = i => Math.max(ITEMS[i.k].r, i.f ? ITEMS[i.f[0]].r : 0);
// Quanto ela já mudou por fora: 0 a 3.
export const growth = i => !ITEMS[i.k].live ? 0 : (n => n > 5 ? 3 : n > 2 ? 2 : n ? 1 : 0)((i.n || 0) + (i.tw || 0));
export const itemLook = i => i.star + 10 * growth(i) + 100 * (i.aw || 0); // estrela, crescimento e despertar num número só: é o que os desenhos recebem
// A força do poder dela na luta.
export const liveK = i => 1 + 0.1 * (i.tw || 0) + 0.15 * i.star;
// O que ela pode comer: arma comum que a deixe mais forte, ou outra igual a ela. As dos últimos ranks (D.ULT em diante) ela não digere: dali em diante cresce sozinha, com o rank do dono (liveGrow).
export const canEat = (S, i, o) => !!i && !!o && i !== o && ITEMS[i.k].live && ITEMS[o.k].t === 'w' && !o.fv && (o.k === i.k ? (i.tw || 0) < TWIN_MAX : !ITEMS[o.k].live && ITEMS[o.k].r < D.ULT && rawPow(o) * LIVE_UP > (i.f ? Math.max(rawPow(fed(i)) * LIVE_UP, rawPow(i)) : rawPow(i)));
// Como ela fica depois de comer. A arma comida some para sempre; se estava em uso, a viva toma o lugar dela.
export function ate(i, o) {
  const z = { ...i, aff: i.aff.map(a => [...a]) }; if ((o.aw || 0) > (i.aw || 0)) z.aw = o.aw;
  if (o.k === i.k) { z.tw = Math.min(TWIN_MAX, (i.tw || 0) + 1 + 2 * (o.star || 0) + (o.tw || 0)); if (itemPow({ ...o, tw: 0 }) > itemPow({ ...i, tw: 0 })) { z.plus = o.plus; delete z.f; if (o.f) { z.f = [...o.f]; z.n = Math.max(z.n || 0, o.n || 1); } } }
  else { z.f = [o.k, o.star]; z.plus = o.plus; z.n = Math.min(99, (i.n || 0) + 1); }
  return z;
}
export function devour(S, id, food) {
  const i = item(S, id), o = item(S, food); if (!canEat(S, i, o)) return null;
  const z = ate(i, o); if (!z.f) delete i.f; Object.assign(i, z); S.inv = S.inv.filter(z => z !== o);
  for (const E of [S.eq, ...S.sets.filter(Boolean).map(z => z.eq)]) for (const s of ['w', 's']) if (E[s] === food) E[s] = E.w === id || E.s === id ? null : id;
  if (!S.eq.w) { S.eq.w = id; if (S.eq.s === id) S.eq.s = null; }
  for (const z of S.sets) if (z && !z.eq.w && z.eq.s) { z.eq.w = z.eq.s; z.eq.s = null; } fixHands(S);
  return i;
}
// Peça herdada da vida passada: fica selada até a Origem e, enquanto isso, acompanha o rank do dono.
const REF = { w: [], a: [] }; for (let q = 0; q <= D.END; q++) for (const t of ['w', 'a']) REF[t][q] = Math.max(REF[t][q - 1] || 0, ...Object.values(ITEMS).filter(i => i.t === t && i.r === q && !i.live).map(i => i.atk || i.def));
// ---------- Despertar ----------
// A arma de que o caçador gosta muda de forma até cinco vezes. Cada estágio dá mais 8% de força. O quanto dá para despertar cresce com a história.
export const awMax = S => S.re > 2 ? S.rank >= D.ULT ? 5 : 4 : S.re > 1 ? 3 : S.re ? 2 : S.rank >= 4 ? 1 : 0;
export const AW_OPEN = ['Chegue ao rank A', 'Renasça uma vez', 'Renasça duas vezes', 'Renasça três vezes', 'Entre na Cidade Sem Portais'];
export const awCost = (i, n = (i.aw || 0) + 1) => ({ cash: Math.round(D.curve(D.PRICE, itemRank(i)) * [1.5, 4, 10, 25, 60][n - 1]), ess: (itemRank(i) + 1) * 22 * n });
export function rouse(S, id) { const i = item(S, id), n = (i?.aw || 0) + 1; if (!i || ITEMS[i.k].t !== 'w' || n > awMax(S) || !spend(S, awCost(i, n))) return false; i.aw = n; S.stats.aw = Math.max(S.stats.aw, n); track(S, 'upgrade', 1); return true; }
// Passar o despertar para outra arma: custa 40% do que ela custaria do zero, e a antiga volta ao normal.
export const passCost = (i, o) => { const c = { cash: 0, ess: 0 }; for (let n = (o.aw || 0) + 1; n <= (i.aw || 0); n++) { const z = awCost(o, n); c.cash += Math.round(z.cash * 0.4); c.ess += Math.round(z.ess * 0.4); } return c; };
export function passAw(S, from, to) { const i = item(S, from), o = item(S, to); if (!i || !o || i === o || ITEMS[o.k].t !== 'w' || (i.aw || 0) <= (o.aw || 0) || !spend(S, passCost(i, o))) return false; o.aw = i.aw; delete i.aw; return true; }
export const sealed = (S, i) => S.re > 2 && S.rank < D.ORI && ITEMS[i.k].t !== 'r' && itemRank(i) > S.rank + 1;
export const liveGrow = (S, i) => ITEMS[i.k].live && S.rank >= D.ULT ? Math.pow(REF.w[S.rank] / REF.w[D.ULT - 1], 0.92) : 1;
export const powOf = (S, i) => sealed(S, i) ? Math.round(REF[ITEMS[i.k].t][S.rank] * 1.3 * (1 + 0.03 * i.plus) * twinK(i)) : Math.round(itemPow(i) * liveGrow(S, i));
// Quanto a arma rende na mão principal: o poder da arma viva só acorda ali, e conta junto.
export const mainPow = (S, i) => { const g = D.gripOf(i.k); return powOf(S, i) * (g ? (1 + 0.1 * liveK(i)) * g.atk * g.aspd : 1); };
// Até onde a arma viva pode chegar no rank de hoje: a melhor arma comum, prismática e +10, com os 15%, as cinco gêmeas e o despertar aberto.
export const liveCap = (S, i) => Math.max(powOf(S, i), Math.round(liveGrow(S, i) * REF.w[Math.min(D.ULT - 1, Math.max(S.rank, itemRank(i)))] * 2.25 * 1.7 * LIVE_UP * twinK({ tw: TWIN_MAX, aw: Math.max(awMax(S), i.aw || 0) })));
export const itemPrice = i => Math.max(20, ITEMS[i.k].price) * Math.pow(3, i.star);
export const sellPrice = i => Math.round(itemPrice(i) * 0.25);
// Relíquia não se vende na loja, então o aprimoramento dela segue o que uma partida do rank rende, como nas armas.
export const enhanceCost = i => ({ cash: Math.round(Math.max(60, itemPrice(i), ITEMS[i.k].t === 'r' ? 6 * D.PRICE[ITEMS[i.k].r] : 0, i.f ? itemPrice(fed(i)) : 0) * 0.1 * Math.pow(i.plus + 1, 1.2)), ess: i.plus >= 5 ? (itemRank(i) + 1) * 6 * (i.plus - 4) : 0 });
export const shadowMax = S => 10 + 5 * S.rank;
export const shadowCost = s => Math.round(6 * Math.pow(Math.floor(BOSSES[s.b].t) + 1, 1.25) * Math.pow(s.lv, 1.15));
export const shadowName = s => 'Sombra: ' + BOSSES[s.b].n;
export const auraVal = s => Math.round(BOSSES[s.b].aura[1] * (1 + 0.5 * s.star));

// Quem renasceu recomeça com as sombras no nível 1, e a força delas acompanha o rank dele até voltar ao que era. As únicas (own) vão bem mais longe.
export const shadowTier = (S, b) => S.re ? Math.min(BOSSES[b].t, S.rank + (BOSSES[b].own ? 3.2 : 1.4)) : BOSSES[b].t;
export function shadowStats(S, s) {
  const b = BOSSES[s.b], T = shadowTier(S, s.b), pw = Math.pow(1.55, s.star) * (1 + 0.07 * (Math.min(s.lv, shadowMax(S)) - 1)) * (1 + 0.016 * S.attr.dom);
  const role = b.role, atk = D.curve(D.SHADOW_ATK, T) * pw * (role === 'tank' ? 0.8 : role === 'ranged' ? 0.9 : 1.15);
  return { atk: Math.round(atk), hp: Math.round(D.curve(D.MOB_ATK, T) * 11 * pw * (role === 'tank' ? 2 : 1)), role, q: Math.round(T * 10) / 10 };
}

// Tudo que a luta precisa saber sobre um jogador.
export function derive(S) {
  const w = item(S, S.eq.w), a = item(S, S.eq.a), s0 = S.eq.s && item(S, S.eq.s), s2 = s0 && !ITEMS[w.k].live && !ITEMS[s0.k].live ? s0 : null, r = S.eq.r && item(S, S.eq.r);
  const x = { atk: 0, crit: 0, critd: 0, aspd: 0, hp: 0, cdr: 0, shadow: 0, spd: 0, cash: 0, exp: 0, ls: 0, def: 0, taken: 0, regen: 0, dodge: 0, boon: 0 };
  for (const i of [w, a, s2, r]) if (i) for (const [k, v] of i.aff) x[k] += v;
  if (r) for (const k in ITEMS[r.k].fx) x[k] += ITEMS[r.k].fx[k] * (k === 'dodge' || k === 'boon' || k === 'taken' ? 1 : 1 + 0.06 * r.plus);
  if (w) for (const k in ITEMS[w.k].fx || {}) x[k] += ITEMS[w.k].fx[k];
  const set = setBonus(S); for (const q of set) for (const b of q.on) for (const k in b) x[k] += b[k];
  const re = D.RE[S.re || 0];
  const team = S.team.map(id => S.shadows.find(z => z.id === id)).filter(Boolean);
  for (const z of team) x[BOSSES[z.b].aura[0]] += auraVal(z);
  // cada 100 abates de um tipo no bestiário valem +0,5% de dano, até 10%
  let codex = 0; for (const k in S.codex) codex += Math.min(2, Math.floor(S.codex[k] / (BOSSES[k] ? 10 : 100)));
  x.atk += Math.min(10, codex * 0.5);
  const cw = ITEMS[w.k], cls = CLASSES[cw.cls], t = S.attr, L = S.lvl;
  const atk = (9 + 2 * L + powOf(S, w) + (s2 ? powOf(S, s2) * 0.18 : 0)) * (1 + 0.012 * t.str) * (1 + x.atk / 100);
  const def = (L + powOf(S, a)) * (1 + 0.014 * t.def) * (1 + x.def / 100);
  const hp = (100 + 10 * L + powOf(S, a) * 2) * (1 + 0.013 * t.vit) * (1 + x.hp / 100);
  const soft = 60 * t.agi / (t.agi + 120);
  const st = {
    lvl: L, rank: S.rank, atk, def: Math.round(def), hp: Math.round(hp),
    crit: 5 + (cls.crit || 0) + soft * 0.35 + x.crit, critd: 60 + (cls.critd || 0) + x.critd,
    aspd: 1 + soft * 0.008 + x.aspd / 100, spd: 132 * (1 + soft * 0.0035 + x.spd / 100),
    cdr: Math.min(45, x.cdr) / 100, shadow: 1 + x.shadow / 100, cash: (1 + x.cash / 100) * re.cash, exp: (1 + x.exp / 100) * re.exp, ls: x.ls / 100,
    taken: 1 + x.taken / 100, regen: x.regen / 100, dodge: 1 + x.dodge, boon: x.boon,
    cls: cw.cls, wk: w.k, ak: a.k, c1: cw.c1, c2: cw.c2, wstar: itemLook(w), w2: s2 ? { k: s2.k, star: itemLook(s2), cls: ITEMS[s2.k].cls, c1: ITEMS[s2.k].c1, c2: ITEMS[s2.k].c2 } : null,
    ac1: ITEMS[a.k].c1, ac2: ITEMS[a.k].c2,
    skills: S.slots.map(k => { if (!k) return null; const e = evoOf(S, k); return { k, lv: S.skills[k] || 1, ...(e ? { ev: { ...e.z, c: e.c } } : {}) }; }), aw: w.aw || 0, lv: S.lvl,
    team: team.map(z => ({ b: z.b, star: z.star, ...shadowStats(S, z) }))
  };
  if (cw.live) { const g = D.gripOf(w.k); st.live = { k: w.k, m: liveK(w) }; st.atk *= g.atk; st.aspd *= g.aspd; st.dodge += g.dodge; }
  st.form = formOf(S); const cr = S.re > 2 ? S.crown : ''; if (cr) st.crown = cr;
  if (cr === 'sombras') { st.shadow *= 1.6; st.legion = 1.45; } else if (cr === 'lamina') { st.aspd += 0.25; st.dodge += 2; } else if (cr === 'ruina') { st.hp = Math.round(st.hp * 1.45); st.atk *= 1.2; }
  // o que não é dano direto também conta: recarga, cura, esquiva, vida e defesa a mais. Os pesos saíram de lutas medidas.
  const more = st.cdr + (x.spd + x.hp + x.def) * 1e-3 + st.ls + st.regen * 3 + (st.dodge - 1) * 0.03 - x.taken * 2e-3;
  st.power = Math.round(st.atk * (1 + st.crit * st.critd / 1e4) * st.aspd * (st.live ? 3 + 0.3 * st.live.m : 3) * (1 + more) + st.hp * 0.5 + st.def * 2 + st.team.reduce((p, z) => p + z.atk * 1.6, 0) * st.shadow);
  return st;
}

// Peças do mesmo conjunto que estão em uso, e os bônus que elas acendem.
export function setBonus(S, eq = S.eq) {
  const on = ['w', 's', 'a', 'r'].map(k => eq[k] && item(S, eq[k])).filter(Boolean), out = [];
  for (const z of D.SETS) { const t = new Set(on.filter(i => z.p.includes(i.k)).map(i => ITEMS[i.k].t)); if (t.size > 1) out.push({ z, n: t.size, on: t.size > 2 ? [z.b2, z.b3] : [z.b2] }); }
  return out;
}

// ---------- Renascer ----------
// Três vezes, no máximo. A segunda só abre depois do Guardião do Limiar (flag limiar) e a terceira, depois da Ruína (flag ruina).
export const reReady = S => S.re < D.RE_MAX && S.lvl >= D.RE_LVL[S.re] && S.rank === (S.re > 1 ? D.RUI_LAST : D.TOP);
export const canRe = S => reReady(S) && (S.re === 0 || !!S.flags[S.re > 1 ? 'ruina' : 'limiar']);
// O que atravessa o terceiro Renascer: a arma, a armadura e a relíquia que estão no corpo.
export const heirs = S => ['w', 'a', 'r'].map(k => S.eq[k] && item(S, S.eq[k])).filter(Boolean);
// Volta tudo ao começo. Ficam sombras (no nível 1), gems, poções, visuais, títulos, coleção e recordes.
export function reborn(S, crown = 'sombras') {
  if (!canRe(S)) return false; const st = derive(S), N = newSave(), H = S.re === 2 ? heirs(S).map(i => ({ ...i })) : [];
  if (!S.re) S.past = { look: { ...S.look }, wk: st.wk, ak: st.ak, wstar: st.wstar };
  S.re++; for (const k of ['lvl', 'exp', 'rank', 'cash', 'ess', 'pts', 'sp', 'attr', 'inv', 'eq', 'skills', 'evo', 'slots', 'portals', 'castles']) S[k] = N[k];
  for (const z of S.shadows) z.lv = 1; for (const z of S.sets) if (z) z.eq = { w: null, a: null, s: null, r: null };
  if (S.re === 2) S.shadows.push({ id: newId(), b: 'guardiao', lv: 1, star: 0 }); if (S.re === 3) { S.crown = Object.hasOwn(D.CROWNS, crown) ? crown : 'sombras'; S.fw = 0; for (const i of H) { S.inv.push(i); S.eq[ITEMS[i.k].t] = i.id; } learn(S); equipBestSkills(S); }
  S.team = []; S.team = bestTeam(S); if (S.re === 2) S.team = [S.shadows.at(-1).id];
  for (const [k, i] of D.RE_GIFT[S.re]) if (['fit', 'cape', 'ws', 'au', 'gate', 'shc'].includes(k)) S.look[k] = i; else S.prof[k] = i;
  S.look.tw = S.look.ta = ''; return true;
}
// O próximo grande passo do caçador. k: exam (prova de rank), fuse (portal fundido), re (Renascer), porta (Guardião), cross (Outro Lado ou Origem), lord (senhor da região), throne (a primeira vida),
// coroa (Coroação), queda (a festa que dá errado), ruina e origem (as duas grandes lutas finais). null: acabou.
export function nextStep(S) {
  const q = S.rank, N = D.CONQ_N(q), n = Math.min(N, S.portals[q]?.c || 0), out = o => ({ ...o, ok: S.lvl >= o.lvl && (o.n == null || o.n >= (o.of || N)) });
  if (q < D.TOP) return S.re > 2 ? out({ k: 'fuse', lvl: D.RANK_LVL[q + 1], n: Math.min(D.FUSE_WINS(q), S.fw), of: D.FUSE_WINS(q) }) : out({ k: 'exam', lvl: D.RANK_LVL[q + 1], n: Math.min(D.EXAM_WINS, (S.portals[q]?.c || 0) + (S.portals[q]?.n || 0)), of: D.EXAM_WINS });
  if (q === D.TOP) return S.re > 2 ? out({ k: 'cross', lvl: D.RANK_LVL[D.ORI], n: Math.min(D.FUSE_WINS(q), S.fw), of: D.FUSE_WINS(q) }) : out({ k: S.re === 2 ? 'cross' : S.re && !S.flags.limiar ? 'porta' : 're', lvl: D.RE_LVL[S.re === 2 ? 1 : S.re] });
  if (q === D.LAST) return !S.flags.trono ? out({ k: 'throne', lvl: D.OUT_LVL, n, of: N, b: 'voce' }) : S.flags.coroa ? { k: 'queda', lvl: D.OUT_LVL, ok: true } : { k: 'coroa', lvl: D.OUT_LVL, ok: true };
  if (q === D.RUI_LAST && S.flags.regente) return S.flags.ruina ? { k: 're', lvl: D.RE_LVL[2], ok: S.lvl >= D.RE_LVL[2] } : { k: 'ruina', lvl: D.RUI_LVL, b: 'ruina', ok: S.lvl >= D.RUI_LVL };
  if (q === D.ORI_LAST && S.flags.origem) return out({ k: 'bate', lvl: D.ORI_LVL }); // alguém bate do outro lado da última porta
  if (q === D.ULT_LAST) return S.flags.lista ? null : out({ k: 'lord', lvl: D.ULT_LVL, n, of: N, b: 'numeroum' });
  if (q === D.ORI_LAST) return out({ k: 'origem', lvl: D.ORI_LVL, n, of: N, b: 'origem' });
  return out({ k: 'lord', lvl: q === D.RUI_LAST ? 245 : D.RANK_LVL[q + 1], n, of: N, b: D.LORDS[q - D.OUT] });
}
export const cross = S => { const z = nextStep(S); if (z?.k !== 'cross' || !z.ok) return false; S.rank = S.re > 2 ? D.ORI : D.OUT; S.flags.lado = 1; if (S.re > 2) { S.fw = 0; learn(S); S.team = bestTeam(S); for (const t of ['w', 'a']) { const b = S.inv.filter(i => ITEMS[i.k].t === t).sort((a, b) => itemPow(b) - itemPow(a))[0]; if (b && S.eq.s !== b.id) S.eq[t] = b.id; } } return true; };
// Abrir a última porta de novo: o caçador perde o rank e entra na Cidade Sem Portais.
export function answer(S) { const z = nextStep(S); if (z?.k !== 'bate' || !z.ok) return false; S.rank = D.ULT; learn(S); if (S.team.length < slotsOf(S)) S.team = bestTeam(S); return true; }
const ownShadow = (S, b) => { if (!S.shadows.some(z => z.b === b)) S.shadows.push({ id: newId(), b, lv: 1, star: 0 }); };
// Vencer a primeira vida: ela para de esperar e passa a andar ao seu lado.
export function crown(S) { if (S.flags.trono || S.rank !== D.LAST) return false; S.flags.trono = 1; ownShadow(S, 'voce'); return true; }
// A Coroação: traje, manto e coroa no corpo, a Forma de Imperador liberada e o nível máximo passa a ser 250.
export function coronate(S) { if (nextStep(S)?.k !== 'coroa') return false; S.flags.coroa = 1; Object.assign(S.look, { fit: 9, cape: 12, hood: 7, ta: '' }); return true; }
// A Queda: o que foi ganho na Coroação quebra e a sombra "Você" se perde para sempre. A essência gasta nela volta, e fica a luva.
export function fall(S) {
  if (nextStep(S)?.k !== 'queda') return null; const v = S.shadows.find(z => z.b === 'voce'); let ess = 0; if (v) for (let l = 1; l < v.lv; l++) ess += shadowCost({ b: 'voce', lv: l });
  S.flags.queda = 1; S.rank = D.RUI; S.ess += ess; S.shadows = S.shadows.filter(z => z !== v); S.team = S.team.filter(id => id !== v?.id); if (S.prof.fav === v?.id) S.prof.fav = null; for (const z of S.sets) if (z) z.team = z.team.filter(id => id !== v?.id);
  if (!S.inv.some(i => i.k === 'luva')) gain(S, makeItem('luva', 2)); if (S.look.fit === 9) S.look.fit = 10; if (S.look.hood === 7) S.look.hood = 0; if (S.look.cape === 12) S.look.cape = 1; if (S.team.length < slotsOf(S)) S.team = bestTeam(S); return { ess };
}
// Uma luta única vencida. Devolve true quando ela mudou alguma coisa.
export function lordWin(S, b) {
  if (b === 'guardiao') { if (S.flags.limiar) return false; S.flags.limiar = 1; return true; } if (b === 'voce') { const k = crown(S); learn(S); return k; }
  const q = S.rank; if (D.lordOf(q, S) !== b || q < D.OUT) return false;
  if (b === 'ruina') { if (S.flags.ruina) return false; S.flags.ruina = 1; if (S.look.fit === 10) Object.assign(S.look, { fit: 11, hood: 7, cape: 12 }); ownShadow(S, b); gain(S, makeItem('coroacaida', 2)); } else if (b === 'origem') { if (S.flags.origem) return false; S.flags.origem = 1; ownShadow(S, b); gain(S, makeItem('primeiraluz', 2)); }
  else if (b === 'numeroum') { if (S.flags.lista) return false; S.flags.lista = 1; ownShadow(S, b); gain(S, makeItem('ultimorank', 2)); }
  else if (b === 'regente') { if (S.flags.regente) return false; S.flags.regente = 1; } else S.rank++;
  learn(S); return true;
}
// Portal fundido vencido: conta para o rank e, com o nível em dia, o rank sobe na hora, sem prova.
export function fuseWin(S) { if (S.re < 3 || S.rank > D.TOP) return 0; S.fw = Math.min(9, S.fw + 1); S.stats.fused++; return fuseUp(S); }
export function fuseUp(S) { const z = nextStep(S); if (z?.k !== 'fuse' || !z.ok) return 0; S.rank++; S.fw = 0; learn(S); return 1; }
export function swapCrown(S, k) { if (S.re < 3 || !Object.hasOwn(D.CROWNS, k) || k === S.crown || !spend(S, { gems: D.CROWN_SWAP })) return false; S.crown = k; S.team = S.team.slice(0, slotsOf(S)); if (S.team.length < slotsOf(S)) S.team = bestTeam(S); return true; }

// Boss da semana: todo mundo entra com os mesmos números. Só a classe da arma e as habilidades são suas.
// As do Outro Lado entram na força das melhores comuns (q), senão quem já passou por lá sairia na frente.
export function weekStats(S) {
  const st = S.neo ? derive7(S) : derive(S), N = newSave(), c = CLASSES[st.cls], Q = S.neo ? S.neo.slots : S.slots; N.lvl = 40; N.rank = D.WEEK_TIER; for (const k in N.attr) N.attr[k] = 23;
  N.inv = [{ id: 'w', k: 'espectral', star: 0, plus: 3, aff: [] }, { id: 'a', k: 'flamejantea', star: 0, plus: 3, aff: [] }]; N.eq = { w: 'w', a: 'a', s: null, r: null };
  const b = derive(N); return { ...b, crit: b.crit + (c.crit || 0), critd: b.critd + (c.critd || 0), cls: st.cls, wk: st.wk, ak: st.ak, c1: st.c1, c2: st.c2, wstar: st.wstar, ac1: st.ac1, ac2: st.ac2, w2: null, ...(S.neo ? { hk: st.hk, gk: st.gk, lvl: Math.min(400, st.lvl) } : {}), skills: Q.map(k => k && { k, lv: 5, ...(SKILLS[k].rg ? { q: SKILLS.dragao.rt[1] / Math.max(SKILLS.dragao.rt[1], SKILLS[k].rt[1]) } : {}) }), team: [], lvl: S.neo ? S.neo.lvl : S.lvl, rank: S.rank };
}

// Entrega as habilidades que o nível e as regiões vencidas já liberaram.
export function learn(S) { for (const k in SKILLS) if (!S.skills[k] && D.skillOpen(S, k)) { S.skills[k] = 1; const f = S.slots.indexOf(null); if (f >= 0) S.slots[f] = k; } }
export function addExp(S, n) {
  const top = maxLvl(S); if (S.lvl >= top) return 0;
  S.exp += Math.round(n);
  let up = 0;
  while (S.lvl < top && S.exp >= D.expNeed(S.lvl)) {
    S.exp -= D.expNeed(S.lvl); S.lvl++; S.pts += 3; S.sp++; S.gems += 3; up++;
    learn(S);
  }
  if (S.lvl >= top) S.exp = 0;
  return up;
}

const spend = (S, c) => { if ((c.cash || 0) > S.cash || (c.gems || 0) > S.gems || (c.ess || 0) > S.ess) return false; S.cash -= c.cash || 0; S.gems -= c.gems || 0; S.ess -= c.ess || 0; return true; };
export const canPay = (S, c) => (c.cash || 0) <= S.cash && (c.gems || 0) <= S.gems && (c.ess || 0) <= S.ess;

export function makeItem(k, affN = 0, star = 0) {
  const pool = Object.keys(D.AFFIX), aff = [], t = ITEMS[k].t;
  while (aff.length < affN) { const a = pick(pool); if (!aff.some(z => z[0] === a) && !(t === 'a' && a === 'crit')) aff.push([a, Math.round(rnd(D.AFFIX[a][1], D.AFFIX[a][2]))]); }
  return { id: newId(), k, star, plus: 0, aff };
}
export function gain(S, i) { S.inv.push(i); S.col[i.k] = 1; return i; }
export function buy(S, k) {
  const it = ITEMS[k];
  if (S.rank < it.r) return 'Exige ' + D.rankName(it.r);
  if (S.inv.length >= 200) return 'Inventário cheio. Venda ou funda algo antes';
  if (!spend(S, { cash: it.price })) return 'Cash insuficiente';
  gain(S, makeItem(k)); return null;
}
// O melhor para cada mão e para o corpo. No empate fica o que já está em uso.
export function bestGear(S) {
  const L = (t, f, X) => S.inv.filter(i => ITEMS[i.k].t === t && i !== X).sort((a, b) => f(S, b) - f(S, a) || (S.eq.w === b.id) - (S.eq.w === a.id) || (S.eq.s === b.id) - (S.eq.s === a.id) || (S.eq.a === b.id) - (S.eq.a === a.id)), W = L('w', mainPow), v = W.find(i => ITEMS[i.k].live), w = W.find(i => !ITEMS[i.k].live), s = S.lvl >= SECOND_LVL && w && L('w', powOf, w).find(i => !ITEMS[i.k].live), a = L('a', powOf)[0].id;
  const one = v && { w: v.id, s: null, a }, two = w && { w: w.id, s: s ? s.id : null, a }; if (!one || !two) return one || two; // a viva sozinha ou as duas comuns: vence quem dá mais poder
  const P = e => derive({ ...S, eq: { ...S.eq, ...e } }).power, x = P(one), y = P(two); return x > y || x === y && S.eq.w === v.id ? one : two;
}
export const canBetter = S => { const b = bestGear(S); return ['w', 's', 'a'].some(k => b[k] !== (S.eq[k] || null)); };
export const equipBest = S => Object.assign(S.eq, bestGear(S));
// Fraco: dois ranks ou mais abaixo de tudo o que está equipado daquele tipo. Ficam os favoritos, as armas vivas,
// o que faz parte de um conjunto salvo e o que, mesmo de rank baixo, ainda é mais forte que o equipado.
export function weakGear(S) {
  const keep = new Set(S.sets.flatMap(z => z ? Object.values(z.eq) : []));
  return S.inv.filter(i => {
    const it = ITEMS[i.k]; if (it.t === 'r' || i.fv || i.aw || it.live || equipped(S, i.id) || keep.has(i.id)) return false;
    const on = (it.t === 'w' ? [S.eq.w, S.eq.s] : [S.eq.a]).map(id => id && item(S, id)).filter(Boolean);
    return on.every(e => it.r <= ITEMS[e.k].r - 2 && powOf(S, i) < powOf(S, e));
  });
}
export function sell(S, id) {
  const i = item(S, id);
  if (!i || i.fv || equipped(S, id)) return 0;
  const v = sellPrice(i); S.cash += v; S.inv = S.inv.filter(z => z !== i); return v;
}
export function equip(S, id, slot) {
  const i = item(S, id); if (!i) return;
  const t = ITEMS[i.k].t; slot = slot || t;
  if (ITEMS[i.k].live && slot === 's') slot = 'w'; if (slot === 's' && (S.lvl < SECOND_LVL || ITEMS[item(S, S.eq.w)?.k]?.live)) return;
  if (S.eq[slot] === id) { if (slot === 's' || slot === 'r') S.eq[slot] = null; return; }
  if (slot === 'w' && S.eq.s === id) S.eq.s = S.eq.w;
  else if (slot === 's' && S.eq.w === id) { if (!S.eq.s) return; S.eq.w = S.eq.s; }
  S.eq[slot] = id; fixHands(S);
}
export function enhance(S, id) {
  const i = item(S, id);
  if (!i || i.plus >= 10 || !spend(S, enhanceCost(i))) return false;
  i.plus++; track(S, 'upgrade', 1); return true;
}
// Fusão: 3 iguais viram uma versão superior. Mantém o melhor aprimoramento e o item equipado.
export function fuseGroups(S, kind) {
  const src = kind === 'shadow' ? S.shadows : S.inv.filter(i => ITEMS[i.k].t !== 'r' && !ITEMS[i.k].live), g = {}; // viva não se funde: engole a igual
  for (const i of src) if (i.star < 2 && !BOSSES[i.b]?.own) (g[(i.b || i.k) + '|' + i.star] ||= []).push(i);
  return Object.values(g).filter(a => a.length > 1).sort((a, b) => b.length - a.length);
}
export function fuse(S, kind, key) {
  const grp = fuseGroups(S, kind).find(g => (g[0].b || g[0].k) + '|' + g[0].star === key);
  if (!grp || grp.length < 3) return null;
  const on = kind === 'shadow' ? i => S.team.includes(i.id) : i => equipped(S, i.id);
  grp.sort((a, b) => (on(b) - on(a)) || (b.fv || 0) - (a.fv || 0) || (b.plus || b.lv || 0) - (a.plus || a.lv || 0));
  const three = grp.slice(0, 3), keep = three[0], gone = new Set([three[1].id, three[2].id]);
  keep.star++;
  if (kind === 'shadow') {
    keep.lv = Math.max(...three.map(z => z.lv)); S.shadows = S.shadows.filter(z => !gone.has(z.id)); const had = S.team.length; S.team = S.team.filter(id => !gone.has(id));
    while (S.team.length < had) { const b = S.shadows.filter(z => !S.team.includes(z.id)).sort((x, y) => shadowStats(S, y).atk - shadowStats(S, x).atk)[0]; if (!b) break; S.team.push(b.id); } // a vaga que a fusão abriu não fica vazia
  } else {
    keep.plus = Math.max(...three.map(z => z.plus)); const aw = Math.max(...three.map(z => z.aw || 0)); if (aw) keep.aw = aw; if (!keep.aff.length) keep.aff = three.find(z => z.aff.length)?.aff || makeItem(keep.k, 1).aff;
    S.inv = S.inv.filter(z => !gone.has(z.id)); for (const s of ['w', 'a', 's', 'r']) if (gone.has(S.eq[s])) S.eq[s] = null;
  }
  S.stats.fuses++; return keep;
}
export function levelShadow(S, id) {
  const s = S.shadows.find(z => z.id === id);
  if (!s || s.lv >= shadowMax(S) || !spend(S, { ess: shadowCost(s) })) return false;
  s.lv++; return true;
}
// Gasta a essência na equipe, sempre na sombra que mais ganha dano por ponto gasto. Com dry, só conta.
export function levelTeam(S, dry) {
  const L = S.team.map(id => S.shadows.find(z => z.id === id)).filter(Boolean).map(z => dry ? { ...z } : z); let left = S.ess, n = 0, cost = 0;
  for (;;) {
    let b = null, bv = 0; for (const z of L) { if (z.lv >= shadowMax(S)) continue; const c = shadowCost(z); if (c > left) continue; const v = (shadowStats(S, { ...z, lv: z.lv + 1 }).atk - shadowStats(S, z).atk + 0.01) / c; if (v > bv) { bv = v; b = z; } }
    if (!b) break; const c = shadowCost(b); b.lv++; left -= c; cost += c; n++;
  } if (!dry) S.ess = left; return { n, cost };
}
// As repetidas que estão na reserva: a melhor fica, o resto pode virar essência. As únicas e as que lutam nunca entram.
export const spares = (S, b, star) => { const L = S.shadows.filter(z => z.b === b && z.star === star && !BOSSES[b].own).sort((x, y) => S.team.includes(y.id) - S.team.includes(x.id) || y.lv - x.lv); return L.slice(1).filter(z => !S.team.includes(z.id)); };
export function toggleTeam(S, id) {
  if (S.team.includes(id)) { S.team = S.team.filter(z => z !== id); return true; }
  if (S.team.length >= slotsOf(S)) return false;
  S.team.push(id); return true;
}
// Quanto uma equipe vale: o poder do caçador com ela. Cash e EXP não ajudam a vencer, então só desempatam.
export const teamValue = (S, team) => { const d = derive({ ...S, team }); return d.power * (1 + (d.cash + d.exp) * 1e-5); };
// As melhores são as que deixam o caçador mais forte, somando o dano delas e a aura.
// Começa pelas que mais somam e troca uma por uma enquanto o poder subir.
export function bestTeam(S) {
  const n = slotsOf(S), A = new Map(S.shadows.map(z => [z.id, shadowStats(S, z).atk])), by = (a, b) => A.get(b) - A.get(a), G = {};
  if (S.shadows.length <= n) return S.team.length === S.shadows.length ? [...S.team] : S.shadows.map(z => z.id).sort(by);
  for (const z of [...S.shadows].sort((a, b) => by(a.id, b.id) || S.team.includes(b.id) - S.team.includes(a.id))) (G[z.b + z.star] ||= []).push(z.id);
  // das iguais, só a próxima de mais dano pode entrar; é o que mantém a conta curta
  const next = T => Object.values(G).map(L => L.find(i => !T.includes(i))).filter(Boolean), climb = T => {
    while (T.length < n) { let b, bv = -1; for (const i of next(T)) { const v = teamValue(S, [...T, i]); if (v > bv) { bv = v; b = i; } } T.push(b); }
    let v = teamValue(S, T); for (let k = 0; k < 3 * n; k++) { let b, bv = v * 1.00001; for (let i = 0; i < n; i++) for (const z of next(T)) { const Q = T.map((t, j) => j === i ? z : t), q = teamValue(S, Q); if (q > bv) { bv = q; b = Q; } } if (!b) break; T = b; v = bv; } return [T, v];
  };
  const L = [climb([]), climb([...S.shadows].map(z => z.id).sort(by).slice(0, n))]; if (S.team.length === n) L.unshift(climb([...S.team]));
  const [T, v] = L.reduce((a, b) => b[1] > a[1] * 1.00001 ? b : a); if (S.team.length === n && teamValue(S, S.team) >= v / 1.00001) return [...S.team]; return T.sort(by);
}
// Quanto cada sombra soma de poder: as da equipe, no lugar em que estão; as da reserva, no lugar da que menos soma.
export function teamWorth(S) {
  const p = T => derive({ ...S, team: T }).power, T = S.team, all = p(T), W = {}; for (const i of T) W[i] = all - p(T.filter(z => z !== i));
  const low = T.length < slotsOf(S) ? null : T.reduce((a, b) => W[b] < W[a] ? b : a), Q = T.filter(i => i !== low), v = p(Q);
  for (const z of S.shadows) if (!T.includes(z.id)) W[z.id] = p([...Q, z.id]) - v; return W;
}
export function swapTeam(S, out, id) { const i = S.team.indexOf(out); if (i < 0 || S.team.includes(id) || !S.shadows.some(z => z.id === id)) return false; S.team[i] = id; return true; }
export const absorbGain = b => ({ gems: 4 + 3 * Math.floor(BOSSES[b].t), ess: Math.round(18 * Math.pow(Math.floor(BOSSES[b].t) + 1, 1.35)) });
export function absorb(S, b) { const g = absorbGain(b); S.gems += g.gems; S.ess += g.ess; track(S, 'shadow', 1); return g; }
export function releaseShadow(S, id) {
  const s = S.shadows.find(z => z.id === id); if (!s || BOSSES[s.b].own || S.team.includes(id)) return null;
  S.shadows = S.shadows.filter(z => z !== s); const g = absorbGain(s.b); g.gems = 0; S.ess += g.ess; return g;
}
export function awaken(S, b) {
  const s = { id: newId(), b, lv: 1, star: 0 }; S.shadows.push(s); S.stats.awake++; track(S, 'shadow', 1);
  if (S.team.length < slotsOf(S)) S.team.push(s.id);
  return s;
}
export const awakenChance = (S, b) => clamp(0.55 + 0.06 * (S.rank - Math.floor(BOSSES[b].t)) + 0.02 * S.rank, 0.3, 0.9);
// As poções ficam guardadas. Cada tipo tem duas forças, e o jogador escolhe antes da luta qual fica ligada (on: 0 nenhuma, 1 fraca, 2 forte).
export function buyPotion(S, kind, i) {
  const [m, n, g] = D.POTIONS[kind].opts[i], lv = D.potLv(kind, m), p = S.pots[kind];
  if (p && p.u[lv - 1] + n > POT_MAX) return 'Você já guardou o máximo desta poção';
  if (!spend(S, { gems: g })) return 'Gems insuficientes';
  (S.pots[kind] ||= { u: [0, 0], on: 0 }).u[lv - 1] += n; return null;
}
export const usePot = (S, k, lv) => { const p = S.pots[k]; if (!p || lv && !p.u[lv - 1]) return false; p.on = p.on === lv ? 0 : lv; return true; };
export const potion = (S, k) => { const p = S.pots[k]; return p?.on ? D.potMul(k, p.on) : 1; };
// Em luta única não existe cash nem EXP para multiplicar: só a de Força entra e só ela gasta.
export const potKinds = mode => ['exam', 'lord', 'queda'].includes(mode) ? ['forca'] : mode === 'week' ? [] : Object.keys(D.POTIONS);
export const potOn = (S, mode) => potKinds(mode).filter(k => S.pots[k]?.on);
// Cada partida gasta um uso; em castelo e Abismo, mais um a cada 10 andares vencidos (engine.js, next).
export function drink(S, p, mode) { p.pot = {}; for (const k of potOn(S, mode)) p.pot[k] = [potion(S, k), S.pots[k].u[S.pots[k].on - 1]]; const m = k => p.pot[k]?.[0] || 1; p.kCash = m('cash'); p.kExp = m('exp'); p.st.atk *= m('forca'); return p; }
// Devolve o que foi gasto: [tipo, força, quanto sobrou].
export function usePotions(S, n = 1, mode) {
  return potOn(S, mode).map(k => { const p = S.pots[k], lv = p.on, left = p.u[lv - 1] = Math.max(0, p.u[lv - 1] - n); if (!left) p.on = 0; if (!p.u[0] && !p.u[1]) delete S.pots[k]; return [k, D.potMul(k, lv), left]; });
}
export const upSkill = (S, k) => { if (!S.skills[k] || S.skills[k] >= D.SKILL_MAX || S.sp < 1) return false; S.sp--; S.skills[k]++; return true; };
// Força de cada habilidade: vem dos testes do motor (data.js, rt) e só sobe, na ordem em que elas liberam.
export const skillPow = k => Math.round(SKILLS[k].rt[0] * 0.55 + SKILLS[k].rt[1] * 0.45);
export function skillDmg(st, k, lv) { const z = SKILLS[k]; return Math.round(st.atk * z.m * z.x * D.skillMul(lv) * (k === 'passo' ? 1 + st.critd / 100 : 1)); }
const swapLv = (S, a, b) => { if (S.skills[a] > S.skills[b]) [S.skills[a], S.skills[b]] = [S.skills[b], S.skills[a]]; }; // quem entra na luta herda o nível de quem sai
export const rankSkills = S => Object.keys(S.skills).sort((a, b) => skillPow(b) - skillPow(a));
export const bestSkills = S => rankSkills(S).slice(0, 3);
export function equipBestSkills(S) { for (const k of bestSkills(S)) if (!S.slots.includes(k)) setSlot(S, weakSlot(S), k); }
// Espaço livre, ou o da mais fraca em uso
export const weakSlot = S => { const f = S.slots.indexOf(null); return f >= 0 ? f : [0, 1, 2].sort((a, b) => skillPow(S.slots[a]) - skillPow(S.slots[b]))[0]; };
export function spendSkill(S) { let n = 0; for (const k of rankSkills(S).filter(q => S.slots.includes(q))) while (upSkill(S, k)) n++; return n; }
export function setSlot(S, i, k) { const j = S.slots.indexOf(k), q = S.slots[i]; if (j >= 0) S.slots[j] = q; else if (q) swapLv(S, q, k); S.slots[i] = k; }
export function respec(S) { if (!spend(S, { gems: 50 })) return false; S.pts = ptsMax(S); for (const k in S.attr) S.attr[k] = 0; S.sp = S.lvl - 1; for (const k in S.skills) S.skills[k] = 1; S.evo = {}; return true; }
// Evoluções: abrem com a habilidade no nível 10. Cada caminho custa 30 pontos e fica comprado; trocar entre os dois é de graça.
export const canEvo = (S, k) => S.skills[k] >= D.SKILL_MAX && S.sp >= EVO_COST;
export function evolve(S, k, n) { const z = S.evo[k] || [0, 0]; if (z[1] & n) { S.evo[k] = [z[0] === n ? 0 : n, z[1]]; return true; } if (!canEvo(S, k)) return false; S.sp -= EVO_COST; S.evo[k] = [n, z[1] | n]; S.stats.evo++; return true; }
// Há ponto para gastar de verdade nas que estão em uso? 'lv': subir de nível. 'evo': abrir um caminho.
export const skillTodo = S => { const L = S.slots.filter(Boolean); return S.sp > 0 && L.some(k => S.skills[k] < D.SKILL_MAX) ? 'lv' : L.some(k => canEvo(S, k) && !S.evo[k]?.[1]) ? 'evo' : ''; };
export const canRank = S => { const z = nextStep(S); return !!z?.ok && ['exam', 'lord', 'ruina', 'origem'].includes(z.k); };

// ---------- Visual ----------
// l = o que falta; l.g = preço em gems (0 = grátis nesta época)
export function lookLock(S, kind, i) {
  const q = D.LOOK_REQ[kind]?.[i];
  if (!q || S.looks[kind + i]) return null;
  if (q.r != null) return S.rank >= q.r || S.re > 0 ? null : { t: 'Rank ' + D.RANKS[q.r] };
  if (q.a) return S.ach[q.a] || achVal(S, D.ACHS.find(a => a[0] === q.a)) >= D.ACHS.find(a => a[0] === q.a)[4] ? null : { t: D.ACHS.find(a => a[0] === q.a)[2] };
  if (q.w) return S.stats.weeks >= q.w ? null : { t: 'Vença o boss da semana' };
  if (q.fl) return q.fl === 'coroa' ? S.flags.coroa && pieces(S) >= 5 ? null : { t: S.flags.queda ? 'Recupere os cinco pedaços da coroa' : 'Seja coroado Imperador' } : S.flags[q.fl] ? null : { t: { queda: 'Sobreviva à Queda', ruina: 'Derrote a Ruína', origem: 'Vença a Origem', lista: 'Apague a lista' }[q.fl] };
  if (q.nk) return S.neo?.rk >= q.nk ? null : { t: S.neo ? 'Rank ' + rankName7(q.nk) : 'Reencarne' }; // o nome do rank vem do mundo novo
  if (q.neo && !S.neo) return { t: 'Reencarne' };
  if (q.re) return S.re >= q.re ? null : { t: ['Primeiro', 'Segundo', 'Terceiro'][q.re - 1] + ' Renascer' };
  if (q.tr) return S.flags.trono ? null : { t: 'Vença a sua primeira vida' };
  if (q.x) return xmas() ? { t: 'Grátis', g: 0 } : { t: 'Volta em dezembro' };
  const g = lookPrice(kind, i); return { t: g + ' gems', g, was: g < q.g ? q.g : 0 };
}
export const LOOK_BUY = Object.entries(D.LOOK_REQ).flatMap(([k, o]) => Object.entries(o).filter(([, q]) => q.g >= 200 && !q.neo).map(([i]) => [k, +i]));
// Vitrine: quatro visuais por semana com 30% de desconto, os mesmos para todos.
export const shopWeek = (w = week()) => { const r = seeded(w * 7 + 3), L = [...LOOK_BUY], out = []; while (out.length < 4) out.push(L.splice(Math.floor(r() * L.length), 1)[0]); return out; };
export const lookPrice = (kind, i, w = week()) => { const g = D.LOOK_REQ[kind]?.[i]?.g || 0; return g >= 200 && shopWeek(w).some(z => z[0] === kind && z[1] === i) ? Math.round(g * 0.7 / 10) * 10 : g; };
export function buyLook(S, kind, i) { const l = lookLock(S, kind, i); if (l?.g == null || !spend(S, { gems: l.g })) return false; S.looks[kind + i] = 1; return true; }

// ---------- Conjuntos salvos ----------
export const saveSet = (S, i, n) => { S.sets[i] = structuredClone({ n: n || S.sets[i]?.n || 'Conjunto ' + (i + 1), eq: S.eq, team: S.team, slots: S.slots, look: S.look }); };
export function useSet(S, i) {
  const z = S.sets[i]; if (!z) return false; const ok = id => { const q = id && item(S, id); return !!q; };
  for (const k of ['w', 'a']) if (ok(z.eq[k])) S.eq[k] = z.eq[k]; S.eq.s = S.lvl >= SECOND_LVL && ok(z.eq.s) && z.eq.s !== S.eq.w ? z.eq.s : null; fixHands(S); S.eq.r = ok(z.eq.r) ? z.eq.r : null;
  const T = z.team.filter(id => S.shadows.some(q => q.id === id)).slice(0, slotsOf(S)); if (T.length) S.team = T;
  const L = z.slots.map(k => k && S.skills[k] ? k : null); if (L.some(Boolean)) S.slots = L;
  if (z.look) S.look = cleanLook(z.look, S.col); return true;
}

// ---------- Missões ----------
export function rollDaily(S, coop = true) {
  const d = today(); if (S.daily?.d === d) return;
  const pool = Object.keys(D.QUESTS).filter(k => (k !== 'coop' || coop) && (k !== 'floor' || S.rank >= 1)), q = [];
  while (q.length < 3) { const k = pick(pool); if (!q.some(z => z.k === k)) q.push({ k, i: S.rank < 2 ? 0 : S.rank < 5 ? 1 : 2, n: 0, done: 0 }); }
  S.daily = { d, q, bonus: 0 };
}
export function rollWeek(S, coop = true) {
  const w = week(); if (S.wk?.w === w) return;
  const r = seeded(w * 13 + 5), L = Object.keys(D.WEEKLY), q = []; while (q.length < 3) q.push({ k: L.splice(Math.floor(r() * L.length), 1)[0], n: 0, done: 0 });
  S.wk = { w, q, bonus: 0, ms: 0, pay: 0 };
}
const payEss = (S, n, k) => { if (S.neo) S.neo.eter += D.NEO_ETER[k]; else S.ess += n * (S.rank + 1); };
export function claimWeek(S, i) {
  const q = S.wk?.q[i]; if (!q || q.done || q.n < D.WEEKLY[q.k][1]) return 0;
  q.done = 1; S.gems += D.WEEK_PAY.quest; payEss(S, 80, 'quest'); if (!S.wk.bonus && S.wk.q.every(z => z.done)) { S.wk.bonus = 1; S.gems += D.WEEK_PAY.bonus; } return D.WEEK_PAY.quest;
}
// Primeira vitória da semana paga; as outras só melhoram o tempo.
export function weekWin(S, ms) { rollWeek(S); const first = !S.wk.pay, best = !S.wk.ms || ms < S.wk.ms; if (first) { S.wk.pay = 1; S.gems += D.WEEK_PAY.boss; payEss(S, 150, 'boss'); S.stats.weeks++; } if (best) S.wk.ms = Math.round(ms); return { first, best }; }
export function track(S, k, n) { for (const L of [S.daily, S.wk]) if (L) for (const q of L.q) if (q.k === k) q.n += n; }
export const questGoal = q => D.QUESTS[q.k][1][q.i];
export function claimQuest(S, i) {
  const q = S.daily?.q[i]; if (!q || q.done || q.n < questGoal(q)) return 0;
  q.done = 1; const g = D.QUESTS[q.k][2] + 5 * q.i; S.gems += g; payEss(S, 20, 'daily');
  if (!S.daily.bonus && S.daily.q.every(z => z.done)) { S.daily.bonus = 1; S.gems += 30; }
  return g;
}
// ---------- Pesadelo ----------
export const nightWins = S => Object.values(S.portals).reduce((a, p) => a + (p.n || 0), 0);
// Luta automática: só sozinho, em portal vencido no Normal, castelo completo ou no Abismo. Pesadelo e portal instável são na mão.
export const canAuto = (S, o) => (!o.night || S.re > 0) && !o.mod && (o.mode === 'abyss' || (o.mode === 'fuse' ? S.re > 2 && (S.rank > o.tier || S.fw > 0) : o.mode === 'portal' ? (S.portals[o.tier]?.c || 0) > 0 : o.mode === 'castle' && (S.castles[o.castle] || 0) >= D.CASTLES[o.castle].floors));
export const canNight = (S, i) => i < D.RUI && (S.portals[i]?.c || 0) > 0; // só depois de vencer a região acordado
export const hasLive = (S, i) => S.inv.some(z => z.k === D.NIGHT[i]);
export const nightLeft = (S, i) => { const n = S.portals[i]?.n || 0; return n >= D.NIGHT_SURE && !S.col[D.NIGHT[i]] && !hasLive(S, i) ? 1 : D.NIGHT_SURE - n % D.NIGHT_SURE; }; // vitórias até a arma garantida
export const nightOwe = (S, i) => nightLeft(S, i) === 1 && !hasLive(S, i);
export const nights = S => Object.keys(S.portals).filter(i => canNight(S, i)).map(Number);
// Conquistas do mundo novo. Fora dele, todas valem zero e não aparecem.
const ach7 = (S, k) => { const Z = S.neo; if (!Z) return 0; switch (k) { case 'pw': return Object.keys(Z.pw).length; case 'star': return Object.values(Z.pw).filter(p => starOf7(p.n) >= 5).length; case 'pass': return [0, 1, 2, 3, 4, 5].filter(i => Z.fl['pass' + i]).length; case 'col': return Object.keys(Z.col).length; case 'div': return Object.values(Z.col).filter(v => v > 5).length; case 'veins': case 'jobs': case 'wins': return Z.st[k]; case 'lvl': case 'rk': case 'king': return Z[k]; default: return Z.best[k] || 0; } };
const OLD_ONLY = new Set(['awake', 'floors', 'fuses', 'abyss', 'night', 'live', 'col', 'fused', 'aw', 'evo', 'miss']);
export const achOn = (S, a) => a[3][0] === '7' ? !!S.neo : !S.neo || !!S.ach[a[0]] || !OLD_ONLY.has(a[3]) || achVal(S, a) >= a[4]; // o que não dá mais para fazer some da lista
export const achVal = (S, a) => a[3][0] === '7' ? ach7(S, a[3].slice(2)) : a[3] === 'rank' ? S.re > 2 ? Math.max(D.LAST, S.rank) : S.re ? Math.max(D.TOP, S.rank) : S.rank : STORY_FLAGS.has(a[3]) ? S.flags[a[3]] ? 1 : 0 : a[3] === 'pieces' ? S.flags.queda ? pieces(S) : 0 : a[3] === 'ori' ? Math.max(0, S.rank - D.ORI + 1) : a[3] === 'ult' ? Math.max(0, S.rank - D.ULT + 1) : a[3] === 'abyss' ? S.abyss : a[3] === 're' ? S.re : a[3] === 'live' ? D.NIGHT.filter(k => S.col[k]).length : a[3] === 'col' ? Object.keys(S.col).length : S.stats[a[3]];
export function claimAch(S, k) { const a = D.ACHS.find(z => z[0] === k); if (!a || S.ach[k] || achVal(S, a) < a[4]) return 0; S.ach[k] = 1; S.gems += a[5]; return a[5]; }
export const pending = S => (S.daily?.q.filter(q => !q.done && q.n >= questGoal(q)).length || 0) + (S.wk?.q.filter(q => !q.done && q.n >= D.WEEKLY[q.k][1]).length || 0) + D.ACHS.filter(a => !S.ach[a[0]] && achVal(S, a) >= a[4]).length;

// Ficha pública que outros jogadores veem.
export function publicCard(S) {
  if (S.neo) return card7(S);
  const st = derive(S), w = item(S, S.eq.w);
  const fav = S.shadows.find(z => z.id === S.prof.fav) || S.shadows.find(z => z.id === S.team[0]);
  return { name: S.name, lvl: S.lvl, rank: S.rank, re: S.re, power: st.power, look: S.look, prof: { ...S.prof, fav: undefined }, w: itemName(w), a: itemName(item(S, S.eq.a)), wk: w.k, wstar: itemLook(w), w2: st.w2 && { k: st.w2.k, star: st.w2.star }, ak: st.ak, wcls: st.cls, fav: fav ? { b: fav.b, star: fav.star, lv: fav.lv } : null, stats: { kills: S.stats.kills, bosses: S.stats.bosses, awake: S.stats.awake, coop: S.stats.coop }, abyss: S.abyss };
}
const UN = [[1e33, ' dec'], [1e30, ' non'], [1e27, ' oct'], [1e24, ' sep'], [1e21, ' sex'], [1e18, ' qui'], [1e15, ' qua'], [1e12, ' tri'], [1e9, ' bi'], [1e6, ' mi'], [1e3, ' mil']];
export const fmt = n => { n = Math.round(n); if (n < 1e4) return n.toLocaleString('pt-BR'); if (n >= 1e36) { const e = Math.floor(Math.log10(n)); return (Math.floor(n / 10 ** e * 10) / 10).toLocaleString('pt-BR') + 'e' + e; } for (const [v, s] of UN) if (n >= v) { const q = n / v; return (q >= 100 ? Math.floor(q) : Math.floor(q * 10) / 10).toLocaleString('pt-BR') + s; } };
