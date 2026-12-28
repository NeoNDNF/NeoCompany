// Sons do Último Rank: a cidade, a estrada, o arquivo, o coliseu e o trono dos Juízes.
// Mesmo combinado de foley-ruin.js: recebe as ferramentas da oficina e devolve cada peça no seu grupo.
export function lastSounds({ MAT, VOICE, STEEL, BELL, GLASS, WOOD, STONE, BONE, COIN, chord, thud, pluck, brass }) {
  const choir = (s, L, l, v, t = 0, m = ['o', 'a']) => { for (const f of L) for (const d of [0.996, 1.005]) s.vox(f * d, l, v, { t, m, gr: 0.05, br: 0.18, vb: [5, 0.01], arch: 1, pk: 0.35 }); return s; };
  const crowd = (s, l, v, t = 0) => { for (let i = 0; i < 9; i++) s.vox([s.r(180, 380), s.r(260, 520), s.r(170, 330)], l * s.r(0.6, 1), v * 0.3, { t: t + s.r(0, l * 0.3), m: [i % 2 ? 'a' : 'e', 'a'], gr: 0.4, br: 0.35, sz: s.r(0.85, 1.15), arch: 1 }); s.air([900, 1900, 1100], l * 1.1, v * 0.5, { t, q: 0.7, arch: 1, am: [9, 0.3] }); return s; };
  const leaf = (s, t, v = 1, p = 1) => s.air([2200 * p, 5600 * p, 1500 * p], 0.11, v, { t, q: 2.2, am: [58, 0.8], arch: 1 });
  const horn = (s, L, l, v, t = 0) => { for (const f of L) s.osc([f * 0.97, f, f, f * 0.985], l, v, { t, w: 'saw', hold: 1, at: 0.03, rel: 0.25 }).osc(f * 1.006, l, v * 0.7, { t, w: 'sq', hold: 1, at: 0.03, rel: 0.25 }); return s; };
  const motor = (s, f, l, v, t = 0) => { s.osc(f, l, v, { t, w: 'saw', hold: 1, at: 0.08, vb: [27, 0.05] }).osc(Array.isArray(f) ? f.map(q => q * 1.5) : f * 1.5, l, v * 0.5, { t, w: 'sq', hold: 1, at: 0.08, vb: [31, 0.04] }); s.air([180, 420, 200], l, v * 1.4, { t, ty: 'lp', hold: 1, at: 0.08, am: [26, 0.7] }); return s; };
  const knock = (s, t, v = 1, p = 1) => { s.ring(168 * p, 0.3, v, WOOD, { t, hit: 1.9 }).ring(420 * p, 0.12, v * 0.5, STONE, { t: t + 0.004, hit: 1 }); thud(s, 58 * p, 0.45, v * 1.3, t); };

  const voices = {
    crier: (s, l, p) => { s.vox([260 * p, 420 * p, 390 * p, 240 * p], l * 0.8, 0.9, { m: ['a', 'i'], gr: 0.35, br: 0.3, hold: 1, at: 0.03 }); for (let i = 0; i < 3; i++) leaf(s, i * l * 0.22, 0.7, p); },
    hound: (s, l, p, sz) => { for (const t of [0, 0.36]) s.vox([150 * p, 330 * p, 120 * p], l * 0.34, 1.1, { t: t * l, m: ['o', 'a'], gr: 0.75, br: 0.35, sz: sz * 1.05, at: 0.01 }); s.vox([95 * p, 130 * p, 88 * p], l, 0.6, { t: l * 0.1, m: ['r', 'a'], gr: 0.95, br: 0.3, sz: sz * 1.2, hold: 1, at: 0.05 }); },
    suit: (s, l, p) => { for (let i = 0; i < 5; i++) s.vox([230 * p, 180 * p], l * 0.13, 0.9, { t: i * l * 0.16, m: ['e', 'a'], gr: 0.15, br: 0.4 }); s.osc([784 * p, 932 * p, 740 * p], l * 1.2, 0.14, { fm: [2, 1.4], vb: [6, 0.02], arch: 1 }); leaf(s, l * 0.7, 0.8); },
    signal: (s, l, p) => { for (let i = 0; i < 4; i++) s.osc(880 * p, l * 0.1, 0.4, { t: i * l * 0.2, w: 'sq', hold: 1, at: 0.004 }); s.osc([120 * p, 118 * p], l, 0.4, { w: 'saw', hold: 1, at: 0.05, vb: [50, 0.03] }).ring(420 * p, 0.3, 0.6, STEEL, { t: l * 0.6, hit: 1 }); },
    road: (s, l, p) => { horn(s, [233 * p, 294 * p, 349 * p], l * 0.7, 0.16); motor(s, [52 * p, 88 * p, 60 * p], l, 0.5); },
    tyre: (s, l, p) => { s.osc([900 * p, 1500 * p, 1100 * p, 1700 * p], l * 0.7, 0.3, { w: 'saw', vb: [33, 0.05], arch: 1 }).air([1800, 4200, 2400], l * 0.8, 0.9, { q: 2.4, am: [41, 0.6], arch: 1 }); thud(s, 62, 0.2, 0.9, l * 0.6); },
    throat: (s, l, p) => { for (const [f, v] of [[41, 1.3], [58, 0.9], [83, 0.5]]) s.vox([f * p, f * 1.7 * p, f * 0.8 * p], l * 1.3, v, { m: ['o', 'a'], gr: 0.9, br: 0.5, sz: 1.6, hold: 1, at: 0.1 }); s.air([90, 500, 110], l * 1.3, 1.1, { ty: 'lp', am: [13, 0.5], arch: 1 }); for (let i = 0; i < 4; i++) MAT.rock(s, { t: l * (0.3 + i * 0.15), v: 0.4, p: 0.7 }); },
    shelves: (s, l, p) => { s.osc([150 * p, 230 * p, 130 * p], l, 0.45, { w: 'saw', vb: [19, 0.06], arch: 1 }); for (let i = 0; i < 6; i++) s.ring(s.r(150, 260) * p, 0.16, 0.8, WOOD, { t: i * l * 0.12, hit: 1.5 }); for (let i = 0; i < 5; i++) leaf(s, 0.1 + i * l * 0.14, 0.6, p); },
    flutter: (s, l, p) => { s.air([900 * p, 1600 * p, 1000 * p], l, 1, { q: 2, am: [34, 0.9], arch: 1 }).osc([1900 * p, 2700 * p, 1700 * p], l * 0.7, 0.18, { vb: [28, 0.06], fm: [1.5, 1], arch: 1 }); },
    quill: (s, l, p) => { s.vox([115 * p, 145 * p, 98 * p], l, 0.9, { m: ['u', 'o'], gr: 0.45, br: 0.6, hold: 1, at: 0.05 }); for (let i = 0; i < 9; i++) s.air([3600, 5200, 3000], 0.05, 0.5, { t: i * l * 0.1, q: 3, arch: 1 }); s.ring(330 * p, l, 0.2, BELL, { t: l * 0.2 }); },
    stampy: (s, l, p) => { for (const t of [0, 0.4]) { thud(s, 74 * p, 0.2, 1.3, t * l); s.ring(260 * p, 0.12, 0.8, WOOD, { t: t * l, hit: 2.2 }); } },
    roarbr: (s, l, p, sz) => { s.vox([120 * p, 260 * p, 190 * p, 80 * p], l * 1.1, 1.2, { m: ['r', 'a'], gr: 0.8, br: 0.35, sz: sz * 1.25, hold: 1, at: 0.04 }); s.ring(196 * p, l * 1.3, 0.4, STEEL, { t: 0.03, hit: 0.6 }); },
    trumpet: (s, l, p) => { s.osc([330 * p, 620 * p, 540 * p, 760 * p, 420 * p], l, 0.45, { w: 'saw', vb: [17, 0.03], hold: 1, at: 0.03 }).vox([330 * p, 620 * p, 420 * p], l, 0.7, { m: ['i', 'a'], gr: 0.5, sz: 1.3, hold: 1, at: 0.03 }); thud(s, 40, 0.5, 1.3, l * 0.7); },
    champ: (s, l, p) => { s.vox([290 * p, 520 * p, 480 * p, 250 * p], l, 1.1, { m: ['e', 'a'], gr: 0.4, br: 0.2, hold: 1, at: 0.015 }); s.ring(392 * p, l, 0.24, COIN, { t: 0.02 }); },
    judge: (s, l, p) => { s.vox([62 * p, 78 * p, 52 * p], l * 1.3, 1.3, { m: ['o', 'u'], gr: 0.6, br: 0.2, sz: 1.7, hold: 1, at: 0.1 }); s.ring(98 * p, l * 2, 0.7, BELL, { hit: 0.8 }); for (let i = 0; i < 4; i++) MAT.rock(s, { t: 0.1 + i * l * 0.18, v: 0.6, p: 0.6 }); },
    first1: (s, l, p) => { for (const f of [98, 147, 196]) s.vox([f * p, f * 1.06 * p, f * 0.94 * p], l * 1.3, 0.55, { m: ['o', 'e'], gr: 0.2, br: 0.2, sz: 1.15, hold: 1, at: 0.05 }); s.ring(587 * p, l * 1.6, 0.35, BELL, { hit: 0.6 }).ring(880 * p, l * 1.3, 0.2, BELL, { t: l * 0.2 }); s.osc([49 * p, 48 * p], l * 1.2, 0.5, { arch: 1 }); },
    digits: (s, l, p) => { for (let i = 0; i < 5; i++) s.ring((620 + (i * 3 % 5) * 170) * p, 0.14, 0.7, COIN, { t: i * l * 0.13, hit: 1.2 }); s.vox([330 * p, 250 * p], l * 0.6, 0.5, { t: l * 0.1, m: ['u', 'i'], br: 0.4, gr: 0.1 }); }
  };
  const fam = {
    queuer: ['paper', 'crier'], hound: ['flesh', 'hound'], mailman: ['paper', 'crier'], trafficlight: ['metal', 'signal'], recruiter: ['paper', 'suit'], hiker: ['flesh', 'crier'], tire: ['shell', 'tyre'], roadsign: ['metal', 'signal'], tollbooth: ['metal', 'road'], convoy: ['metal', 'road'], roadmaw: ['rock', 'throat'],
    card: ['paper', 'quill'], moth: ['paper', 'flutter'], scribe: ['paper', 'quill'], stamp: ['wood', 'stampy'], bookcase: ['wood', 'shelves'], archivist: ['paper', 'quill'], glad: ['metal', 'champ'], lion: ['metal', 'roarbr'], gambler: ['gold', 'laugh'], elephant: ['metal', 'trumpet'], champion: ['gold', 'champ'],
    scoreguard: ['metal', 'judge'], numeral: ['gold', 'digits'], judge: ['soul', 'judge'], plinth: ['rock', 'golem'], colossusj: ['rock', 'judge'], numberone: ['holy', 'first1']
  };
  const land = ['bolt', 'metal', 'paper', 'sand', 'gold'];
  const sk = {
    marca: s => { s.air([500, 3600, 700], 0.34, 1, { q: 1.4, arch: 1, pk: 0.6 }); thud(s, 60, 0.3, 1.3, 0.3); s.ring(1568, 0.5, 0.5, BELL, { t: 0.32, hit: 0.7 }); for (let i = 0; i < 3; i++) s.osc(980 + i * 160, 0.06, 0.35, { t: 0.45 + i * 0.13, w: 'sq', at: 0.004 }); thud(s, 44, 0.7, 1.6, 0.86); MAT.bolt(s, { t: 0.86, v: 1.1, big: 1 }); },
    pagina: s => { s.air([260, 5200, 900], 0.7, 1.2, { q: 1.3, am: [46, 0.6], arch: 1, pk: 0.7 }); for (let i = 0; i < 7; i++) leaf(s, 0.05 + i * 0.07, 0.8, 0.8 + i * 0.06); thud(s, 50, 0.6, 1.6, 0.72); s.ring(196, 0.4, 0.8, WOOD, { t: 0.72, hit: 2.4 }); MAT.paper(s, { t: 0.76, v: 0.9, big: 1 }); },
    posto: s => { s.air([9000, 240], 0.62, 0.9, { q: 1.1 }).osc([1175, 98], 0.62, 0.3, { arch: 1, pk: 0.8 }); brass(s, [147, 220, 294, 370, 587], 1.6, 0.09, 0.6); thud(s, 30, 1.8, 2, 0.62); MAT.rock(s, { t: 0.63, v: 1.1, big: 1, p: 0.7 }); MAT.gold(s, { t: 0.66, v: 1, big: 1, p: 0.8 }); s.ring(294, 2.6, 0.7, BELL, { t: 0.62, hit: 1.4 }); choir(s, [294, 440, 587], 1.4, 0.3, 0.7); }
  };
  const q = {
    knock: s => { knock(s, 0, 1.2); s.echo(0.19, 0.22, 3); },
    stamp: s => { thud(s, 56, 0.34, 1.6); s.ring(210, 0.16, 1, WOOD, { hit: 2.6 }); leaf(s, 0.05, 0.6); },
    bolt: s => { MAT.bolt(s, { v: 1.3, big: 1 }); s.air([9000, 200], 0.5, 1.1, { q: 0.6 }); thud(s, 40, 1, 1.3, 0.05); },
    rip: s => { for (let i = 0; i < 9; i++) leaf(s, i * 0.035, 1, 0.75 + i * 0.09); s.air([700, 7000], 0.4, 1, { q: 1.2, am: [70, 0.7] }); },
    page: s => { leaf(s, 0, 1.1, 0.7); s.air([500, 2600, 600], 0.3, 0.9, { q: 1.2, arch: 1 }); },
    fold: s => { leaf(s, 0, 0.8, 0.6); thud(s, 62, 0.3, 1.4, 0.05); s.ring(170, 0.2, 0.9, WOOD, { t: 0.05, hit: 2.2 }); },
    arm: s => { MAT.rock(s, { v: 1.2, big: 1, p: 0.6 }); s.air([120, 900, 160], 0.7, 1.2, { ty: 'lp', arch: 1 }); VOICE.throat(s, 0.5, 1.2, 1.4); },
    cones: s => { for (let i = 0; i < 6; i++) s.ring(s.r(300, 460), 0.09, 0.7, BONE, { t: i * 0.05, hit: 1.6 }); s.osc([700, 1300, 500], 0.3, 0.25, { w: 'saw', arch: 1 }); },
    jab: s => { s.air([400, 2400, 300], 0.13, 1.1, { q: 1, arch: 1, pk: 0.7 }); thud(s, 86, 0.18, 1.5, 0.05); s.ring(700, 0.1, 0.5, STEEL, { t: 0.05, hit: 1.6 }); },
    aw: s => { s.ring(1318, 0.5, 0.4, STEEL, { hit: 0.8 }).air([1800, 7800, 2400], 0.24, 0.9, { q: 1.4, arch: 1, pk: 0.3 }); MAT.star(s, { t: 0.03, v: 0.4 }); },
    true: s => { s.air([8000, 300], 0.32, 1, { q: 1.1 }); thud(s, 38, 1, 1.7, 0.28); s.ring(587, 1.6, 0.6, STEEL, { t: 0.28, hit: 1.4, dt: 0.003 }).ring(1175, 1.6, 0.4, BELL, { t: 0.3 }); choir(s, [294, 440, 587], 0.9, 0.24, 0.3); },
    mark: s => { s.osc([660, 1320], 0.09, 0.5, { at: 0.004 }).ring(1568, 0.4, 0.4, BELL, { t: 0.05, hit: 0.6 }); thud(s, 82, 0.18, 1); },
    burst: s => { thud(s, 48, 0.6, 1.6); MAT.bolt(s, { v: 0.9, big: 1 }); s.ring(520, 0.5, 0.5, STEEL, { hit: 1.5 }); },
    one: s => { thud(s, 28, 2, 2); MAT.rock(s, { v: 1.1, big: 1, p: 0.6 }); s.ring(294, 2.4, 0.8, BELL, { hit: 1.4 }); MAT.gold(s, { t: 0.04, v: 0.9, big: 1 }); },
    arena: s => { s.air([200, 2800, 300], 0.8, 1, { q: 1, arch: 1 }); thud(s, 52, 0.5, 1.2, 0.5); MAT.rock(s, { t: 0.5, v: 0.6 }); },
    flee: s => { for (let i = 0; i < 6; i++) thud(s, 78, 0.12, 0.9 - i * 0.12, i * 0.09); s.air([900, 3600, 400], 0.6, 0.8, { q: 1.1, arch: 1 }); },
    roar: s => { VOICE.throat(s, 1.2, 1, 1.5); motor(s, [50, 92, 54], 1.2, 0.35); },
    bite: s => { for (const [t, v] of [[0, 1], [0.02, 1]]) s.ring(260 + t * 900, 0.16, 1.2 * v, BONE, { t, hit: 2.8 }); thud(s, 42, 0.6, 1.9, 0.01); MAT.rock(s, { t: 0.03, v: 0.9, big: 1 }); VOICE.throat(s, 0.6, 1.1, 1.4); },
    crowd: s => { crowd(s, 2, 1.1); horn(s, [294, 370, 440], 0.8, 0.07, 0.05); for (let i = 0; i < 22; i++) s.air(s.r(1300, 3000), 0.02, s.r(0.3, 0.8), { t: s.r(0.2, 1.8), q: 1.2 }); },
    open: s => { MAT.rock(s, { v: 1.2, big: 1, p: 0.7 }); s.air([180, 260, 150], 0.8, 1.2, { q: 1.3, am: [34, 0.7], hold: 1, at: 0.05 }); choir(s, [294, 440, 587], 1.2, 0.3, 0.3); s.ring(880, 1.4, 0.5, BELL, { t: 0.35, hit: 0.6 }); },
    camp: s => { MAT.fire(s, { v: 0.8 }); pluck(s, [294, 370, 440, 587], 0.12, 1, 0.4); s.air([400, 1800, 500], 0.6, 0.3, { t: 0.1, arch: 1 }); },
    chest: s => { s.osc([220, 340, 200], 0.24, 0.3, { w: 'saw', vb: [21, 0.05], arch: 1 }).ring(210, 0.16, 0.8, WOOD, { t: 0.22, hit: 1.5 }); MAT.gold(s, { t: 0.26, v: 1, big: 1 }); pluck(s, [587, 740, 880, 1175], 0.06, 0.7, 0.3); },
    path: s => { s.osc([210, 330, 190], 0.34, 0.3, { w: 'saw', vb: [21, 0.05], arch: 1 }); thud(s, 60, 0.4, 1.2, 0.3); s.ring(440, 0.9, 0.3, BELL, { t: 0.3 }); },
    letters: s => { for (let i = 0; i < 6; i++) leaf(s, i * 0.06, 0.9, 0.9 + (i % 3) * 0.15); s.ring(980, 0.5, 0.25, BELL, { t: 0.1 }); }
  };
  const bed = (s, f, v, o = {}) => s.air(f, 8, v, { q: 2, hold: 1, at: 0.5, rel: 0.06, ...o });
  const air = [
    // cidade: chuva, um poste zumbindo, um carro longe
    s => { bed(s, [2600, 3400, 2500, 3200, 2600], 0.3, { q: 0.7 }); s.osc([120, 120.4, 120], 8, 0.1, { w: 'saw', hold: 1, at: 0.6, rel: 0.1 }); for (let i = 0; i < 18; i++) s.osc([s.r(900, 1600), s.r(1800, 2600)], 0.04, s.r(0.06, 0.16), { t: s.r(0.2, 7.7), at: 0.004 }); for (const t of [1.5, 5.2]) s.air([200, 640, 180], 2, 0.5, { t, q: 1.2, arch: 1 }); },
    // estrada: asfalto passando, vento e a barriga dela
    s => { bed(s, [320, 520, 300, 460, 320], 0.7, { q: 0.8, am: [6, 0.3] }); for (let i = 0; i < 16; i++) thud(s, 70, 0.09, 0.3, 0.1 + i * 0.49); s.osc([46, 44, 46], 8, 0.4, { hold: 1, at: 0.8, rel: 0.12, vb: [0.5, 0.04] }); s.osc([294, 262], 1.4, 0.05, { t: 4.2, w: 'saw', arch: 1 }); },
    // arquivo: papel, pena e um relógio de parede
    s => { bed(s, [220, 300, 210, 220], 0.35, { q: 3 }); for (let i = 0; i < 12; i++) leaf(s, s.r(0.2, 7.4), s.r(0.1, 0.32), s.r(0.7, 1.2)); for (let i = 0; i < 8; i++) s.ring(i % 2 ? 900 : 1200, 0.04, 0.14, WOOD, { t: 0.1 + i, hit: 0.7 }); for (let i = 0; i < 10; i++) s.air([3400, 4800, 3000], 0.06, 0.12, { t: 2.2 + i * 0.12, q: 3, arch: 1 }); },
    // coliseu: a plateia nunca para
    s => { bed(s, [700, 1100, 650, 1000, 700], 0.4, { q: 0.8, am: [1.3, 0.3] }); for (let i = 0; i < 16; i++) s.vox([s.r(170, 340), s.r(200, 420), s.r(160, 300)], s.r(0.5, 1.1), 0.12, { t: s.r(0.1, 6.8), m: [i % 2 ? 'a' : 'e', 'a'], br: 0.5, gr: 0.3, arch: 1 }); for (const t of [0.6, 0.95, 1.3, 4.6, 4.95, 5.3]) thud(s, 64, 0.2, 0.4, t); },
    // trono: pedra, um sino e alguém contando baixinho
    s => { for (const [f, v] of [[73.4, 0.3], [110, 0.2], [147, 0.12]]) s.osc([f, f * 1.004, f], 8, v, { hold: 1, at: 1, rel: 0.14 }); bed(s, [300, 520, 280, 300], 0.2, { q: 3 }); s.ring(294, 3.4, 0.12, BELL, { t: 0.6 }); for (let i = 0; i < 5; i++) s.vox([130, 112], 0.3, 0.14, { t: 3.4 + i * 0.7, m: ['u', 'e'], br: 0.7, gr: 0.2 }); }
  ];
  return { voices, fam, sk, q, land, air };
}
