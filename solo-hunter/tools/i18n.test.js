// Tradução: dicionário coerente e todo texto fixo dos dados com versão em inglês.
import test from 'node:test'; import assert from 'node:assert/strict';
globalThis.document = { documentElement: {}, createTreeWalker: () => ({ nextNode: () => null }), body: { getAttribute() {}, nodeType: 1 } }; globalThis.MutationObserver = class { observe() {} disconnect() {} };
const I = await import('../public/js/i18n.js'), D = await import('../public/js/data.js'), { NEWS } = await import('../public/js/version.js'), { POWER, HOW } = await import('../public/js/legion.js'), dict = (await import('../public/js/en.js')).default;
test('dicionário: uma tradução por texto, com as mesmas lacunas', () => {
  const seen = new Set(); for (const l of dict.split('\n').filter(Boolean)) { const p = l.split('|'); assert.equal(p.length, 2, l); assert.ok(p[1].trim(), l); assert.ok(!seen.has(p[0]), 'repetido: ' + p[0]); seen.add(p[0]); const n = p[0].match(/\{\}/g)?.length || 0; for (const m of p[1].matchAll(/\{(\d)\}/g)) assert.ok(+m[1] <= n, l); assert.ok((p[1].match(/\{=?\}/g)?.length || 0) <= n, l); }
});
test('tudo o que está nos dados e nas novidades sai em inglês', async () => {
  await I.setLang('en'); const all = new Set(), KEY = /^(n|d|w|t|say|lore|sub|q|txt|l)$/, walk = (o, k) => { if (typeof o === 'string') { if (/[a-zà-ú]{3}/.test(o) && /[A-ZÀ-Ú À-ú]/.test(o) && !/^[#a-z0-9_]+$|^M\d/.test(o)) all.add(o); } else if (o && typeof o === 'object') for (const x in o) walk(o[x], x); };
  for (const k of ['ITEMS', 'BOSSES', 'MOBS', 'SKILLS', 'BIOMES', 'CASTLES', 'TITLES', 'SERVERS', 'PHRASES', 'POTIONS', 'FAMILY']) if (D[k]) walk(D[k]); for (const z of Object.values(POWER)) all.add(z.n); for (const h of Object.values(HOW)) all.add(h); for (const v of NEWS) { all.add(v.t); v.l.forEach(q => all.add(q[1])); }
  assert.ok(all.size > 400, 'textos: ' + all.size); I.missing.clear(); for (const s of all) I.t(s); assert.deepEqual([...I.missing], []);
});
test('números, datas e nomes', () => {
  assert.equal(I.t('87,2 mil'), '87.2K'); assert.equal(I.t('1.234'), '1,234'); assert.equal(I.t('25/12/2026'), 'Dec 25, 2026'); assert.equal(I.t('Nível 7'), 'Level 7'); assert.equal(I.t('Lobo ainda não é rank B'), "Lobo isn't rank B yet"); assert.equal(I.t('+12% de vida e +20% de dano'), '+12% health and +20% damage');
});
