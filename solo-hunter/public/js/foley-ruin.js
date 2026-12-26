// Sons do Tempo da Ruína e da Origem: lugares, criaturas, regras, habilidades e as quatro cenas.
// Recebe as ferramentas da oficina (foley.js) e devolve cada peça no seu grupo.
export function ruinSounds({ MAT, VOICE, STEEL, BELL, GLASS, WOOD, STONE, BONE, COIN, chord, thud, pluck, brass }) {
  const drum = (s, t, v = 1, f = 48) => { thud(s, f, 0.5, 1.3 * v, t); s.air([700, 180], 0.2, 0.5 * v, { t, ty: 'lp' }); };
  const choir = (s, L, l, v, t = 0, m = ['o', 'a']) => { for (const f of L) for (const d of [0.996, 1.005]) s.vox(f * d, l, v, { t, m, gr: 0.05, br: 0.18, vb: [5, 0.01], arch: 1, pk: 0.35 }); return s; };
  const crowd = (s, l, v, t = 0) => { for (let i = 0; i < 9; i++) s.vox([s.r(180, 380), s.r(260, 520), s.r(170, 330)], l * s.r(0.6, 1), v * 0.3, { t: t + s.r(0, l * 0.3), m: [i % 2 ? 'a' : 'e', 'a'], gr: 0.4, br: 0.35, sz: s.r(0.85, 1.15), arch: 1 }); s.air([900, 1900, 1100], l * 1.1, v * 0.5, { t, q: 0.7, arch: 1, am: [9, 0.3] }); return s; };
  const crk = (s, t, v = 1) => { s.ring(320, 0.12, v, STONE, { t, hit: 2.4 }).air([6000, 1200], 0.1, v, { t, q: 0.8 }); s.bits(12, t + 0.02, 0.5, (q, k) => s.ring(s.r(400, 2600), 0.06, 0.5 * v * k, STONE, { t: q, hit: 1 })); };

  // ---------- gargantas que só existem aqui ----------
  const voices = {
    tree: (s, l, p) => { for (let i = 0; i < 3; i++) s.osc([(70 + i * 9) * p, (54 + i * 7) * p, (92 + i * 6) * p, 48 * p], l, 0.4, { w: 'saw', hold: 1, at: 0.06, vb: [7 + i * 2, 0.06] }); s.air([260, 480, 210], l, 1, { q: 7, am: [21, 0.85], hold: 1 }).bits(Math.floor(5 + l * 9), 0, l, (t, k) => s.ring(s.r(190, 560) * p, 0.08, 0.6 * k, WOOD, { t, hit: 1.2 })); },
    shroom: (s, l, p) => { for (let i = 0; i < 4; i++) s.vox([(260 + i * 65) * p, (390 + i * 80) * p, (300 + i * 60) * p], l * 0.8, 0.5, { t: i * l * 0.07, m: ['u', 'o'], gr: 0.02, br: 0.25, vb: [4 + i, 0.02], arch: 1 }); s.bits(6, 0, l, (t, k) => s.osc([s.r(200, 340), s.r(520, 900)], 0.06, 0.35 * k, { t, at: 0.008 })); },
    deer: (s, l, p, sz) => s.vox([420 * p, 980 * p, 760 * p, 300 * p], l, 1, { m: ['i', 'a'], gr: 0.25, br: 0.3, sz: sz * 0.9, vb: [9, 0.03], at: 0.05, hold: 1 }).air([1500, 3000, 1200], l * 0.7, 0.3, { t: l * 0.2, arch: 1 }),
    shark: (s, l, p) => { s.vox([64 * p, 96 * p, 48 * p], l, 1.1, { m: ['u', 'o'], gr: 0.8, br: 0.4, sz: 1.5, hold: 1, at: 0.05 }); s.bits(Math.floor(8 + l * 12), 0, l, (t, k) => s.osc([s.r(240, 500), s.r(700, 1300)], 0.05, 0.3 * k, { t, at: 0.006 })); },
    whale: (s, l, p) => { s.osc([180 * p, 420 * p, 300 * p, 520 * p, 150 * p], l * 1.5, 0.6, { vb: [3.5, 0.03], fm: [0.5, 0.8], arch: 1 }).osc([90 * p, 210 * p, 150 * p, 260 * p, 75 * p], l * 1.5, 0.6, { t: 0.05, arch: 1 }).osc([720 * p, 1240 * p, 880 * p], l, 0.12, { t: l * 0.4, vb: [5, 0.02], arch: 1 }); },
    comet: (s, l, p) => { s.air([9000, 1400, 600], l, 0.8, { q: 1.1, at: 0.01 }).osc([2400 * p, 700 * p, 1300 * p], l * 0.8, 0.35, { fm: [2, 1], vb: [12, 0.03] }); MAT.star(s, { t: l * 0.2, v: 0.6, p }); },
    cloud: (s, l, p) => { s.air([90, 220, 70], l * 1.2, 1.4, { ty: 'lp', am: [15, 0.6], at: 0.05 }).air([400, 1300, 500], l, 0.4, { arch: 1 }).vox([150 * p, 210 * p, 120 * p], l, 0.4, { m: ['u', 'o'], br: 0.8, gr: 0.1, sz: 1.3, arch: 1 }); },
    paper: (s, l, p) => { for (let i = 0; i < 5; i++) s.air([2600 * p, 5200 * p, 1800 * p], l * 0.18, 0.9, { t: i * l * 0.17, q: 2.4, am: [60, 0.8], arch: 1 }); s.vox([240 * p, 330 * p, 180 * p], l, 0.45, { m: ['e', 'o'], br: 0.75, gr: 0.3, hold: 1 }); },
    keys: (s, l, p) => { for (let i = 0; i < 8; i++) s.ring((1700 + (i * 7 % 5) * 310) * p, 0.12, 0.5, COIN, { t: i * l * 0.09, hit: 0.8 }); s.vox([250 * p, 340 * p, 220 * p], l * 0.7, 0.6, { t: l * 0.1, m: ['e', 'a'], gr: 0.4 }); },
    hinge: (s, l, p) => { s.osc([310 * p, 520 * p, 280 * p, 610 * p], l, 0.4, { w: 'saw', vb: [23, 0.05], arch: 1 }).osc([470 * p, 760 * p, 430 * p, 880 * p], l, 0.2, { w: 'sq', vb: [19, 0.05], arch: 1 }); thud(s, 66, 0.3, 1.1, l * 0.8); s.ring(210 * p, 0.2, 0.8, WOOD, { t: l * 0.8, hit: 1.5 }); },
    tolls: (s, l, p) => { s.ring(165 * p, l * 1.7, 0.8, BELL, { hit: 0.9 }).ring(247 * p, l, 0.35, BELL, { t: l * 0.35, hit: 0.5 }); s.vox([95 * p, 130 * p, 80 * p], l, 0.8, { m: ['o', 'a'], gr: 0.5, sz: 1.3, hold: 1, at: 0.05 }); },
    chirp: (s, l, p) => { for (const t of [0, 0.42]) { s.osc([1080 * p, 1100 * p], l * 0.22, 0.6, { t: t * l, at: 0.01, hold: 1 }).osc([840 * p, 830 * p], l * 0.28, 0.6, { t: t * l + l * 0.2, at: 0.01, hold: 1 }).ring(1500 * p, 0.04, 0.6, WOOD, { t: t * l, hit: 1.2 }); } },
    embers: (s, l, p, sz) => { s.vox([210 * p, 300 * p, 150 * p], l, 0.8, { m: ['a', 'o'], br: 0.75, gr: 0.6, sz, hold: 1, at: 0.02 }); MAT.fire(s, { v: 0.8, p: 1.2 }); },
    maw: (s, l, p) => { s.vox([130 * p, 95 * p, 170 * p], l * 0.7, 1, { m: ['o', 'a'], gr: 0.9, sz: 1.2, hold: 1, at: 0.02 }); for (const t of [0.35, 0.7]) s.ring(520 * p, 0.12, 0.7, STEEL, { t: l * t, hit: 1.6 }).ring(760 * p, 0.08, 0.5, BONE, { t: l * t }); },
    grief: (s, l, p, sz) => s.vox([430 * p, 520 * p, 470 * p, 290 * p], l * 1.1, 1, { m: ['o', 'a'], gr: 0.12, br: 0.3, sz: sz * 0.88, vb: [6.5, 0.04], arch: 1, pk: 0.3 }).vox([645 * p, 780 * p, 440 * p], l, 0.35, { t: 0.05, m: ['u', 'i'], br: 0.5, gr: 0.05, vb: [6, 0.04], arch: 1 }),
    buried: (s, l, p, sz) => { s.vox([88 * p, 120 * p, 70 * p], l, 1, { m: ['u', 'a'], gr: 0.85, br: 0.45, sz: sz * 1.15, hold: 1, at: 0.05 }).air([1600, 700, 1300], l * 0.8, 0.5, { am: [27, 0.7], q: 0.9, arch: 1 }); },
    // a Ruína: três vozes que não combinam, e o chão respondendo
    ruin: (s, l, p) => { for (const [f, v] of [[46, 1.2], [65, 0.8], [98, 0.5], [139, 0.35]]) s.vox([f * p, f * 1.42 * p, f * 0.8 * p], l * 1.25, v, { m: ['r', 'a'], gr: 0.95, br: 0.25, sz: 1.5, hold: 1, at: 0.09 }); s.air([120, 900, 90], l * 1.2, 0.9, { am: [17, 0.6], arch: 1 }).osc([311 * p, 294 * p], l, 0.12, { fm: [1.41, 3], arch: 1 }); crk(s, l * 0.35, 0.7); },
    // a Origem: um acorde respirando
    first: (s, l, p) => { choir(s, [196 * p, 294 * p, 392 * p, 588 * p, 784 * p], l * 1.4, 0.36, 0, ['u', 'a']); s.ring(784 * p, l * 1.6, 0.25, BELL, { t: 0.05 }).air([2000, 8000, 3000], l * 1.2, 0.2, { arch: 1 }).osc([49 * p, 98 * p, 49 * p], l * 1.3, 0.5, { arch: 1 }); },
    unborn: (s, l, p) => { for (let i = 0; i < 4; i++) thud(s, 58, 0.16, 0.9, i * l * 0.24 + (i % 2) * -0.05 * l); s.osc([330 * p, 620 * p, 240 * p], l, 0.35, { vb: [8, 0.05], arch: 1 }).vox([380 * p, 560 * p, 300 * p], l, 0.4, { m: ['u', 'u'], br: 0.5, gr: 0, sz: 1.3, arch: 1 }); }
  };
  // de que é feito o corpo e que garganta tem
  const fam = {
    risen: ['bone', 'buried'], gravehand: ['bone', 'buried'], widow: ['soul', 'grief'], tomb: ['rock', 'golem'], gravedigger: ['bone', 'buried'], debtor: ['paper', 'man'], coins: ['gold', 'keys'], safe: ['metal', 'maw'], scales: ['gold', 'warden'], collector: ['paper', 'laugh'],
    shark: ['glass', 'shark'], siren: ['glass', 'grief'], castaway: ['water', 'ghost'], anchor: ['metal', 'shark'], drowned: ['water', 'buried'], late: ['clock', 'man'], clockhand: ['blade', 'clock'], cuckoo: ['wood', 'chirp'], bell: ['metal', 'tolls'], bellringer: ['metal', 'tolls'],
    ashling: ['fire', 'embers'], charred: ['fire', 'demon'], crownmaw: ['gold', 'maw'], regent: ['fire', 'warden'], ruin: ['void', 'ruin'], sprout: ['thorn', 'frog'], stag: ['wood', 'deer'], shroom: ['slime', 'shroom'], stump: ['wood', 'tree'], rootmother: ['wood', 'tree'],
    signo: ['star', 'crystal'], comet: ['star', 'comet'], cloud: ['feather', 'cloud'], planet: ['rock', 'whale'], skywhale: ['star', 'whale'], unborn: ['star', 'unborn'], keys: ['gold', 'keys'], sketch: ['paper', 'paper'], lock: ['metal', 'hinge'], walkdoor: ['wood', 'hinge'], origin: ['holy', 'first']
  };
  // matéria do chão, dos tiros e das explosões, da Cova até a Primeira Porta
  const land = ['bone', 'gold', 'water', 'clock', 'fire', 'thorn', 'star', 'paper'];

  const sk = {
    covas: s => { s.air([110, 60, 160], 1.6, 1.3, { ty: 'lp', am: [13, 0.6], at: 0.05 }); crk(s, 0.04, 0.9); VOICE.buried?.(s, 1.3, 0.8, 1.4); for (let i = 0; i < 5; i++) MAT.sand(s, { t: 0.18 + i * 0.13, v: 0.5, p: 0.8 }); thud(s, 40, 0.8, 1.3, 0.1); },
    correntes: s => { for (let i = 0; i < 14; i++) s.ring(s.r(900, 1500), 0.07, 0.5, STEEL, { t: 0.02 + i * 0.045, hit: 1.2 }); s.air([400, 3200, 600], 0.5, 0.9, { q: 1.4, arch: 1, pk: 0.4 }); MAT.metal(s, { t: 0.62, v: 1, big: 1, p: 0.75 }); MAT.water(s, { t: 0.6, v: 0.7, big: 1 }); },
    ruinas: s => { s.ring(3100, 1.2, 0.2, GLASS, { hit: 1.5 }); crk(s, 0, 1.2); crk(s, 0.3, 1); s.osc([90, 38], 1.8, 0.9, { at: 0.2, arch: 1 }); for (let i = 0; i < 6; i++) { thud(s, 44 + i * 4, 0.35, 0.9, 0.55 + i * 0.15); MAT.glass(s, { t: 0.55 + i * 0.15, v: 0.45, p: 0.7 + i * 0.06 }); } brass(s, [73, 110, 155], 1.6, 0.08, 0.4); },
    floresta: s => { s.air([200, 900, 2400], 1.2, 0.6, { arch: 1, pk: 0.8, am: [18, 0.4] }); for (let i = 0; i < 9; i++) s.ring(s.r(200, 480), 0.1, 0.55, WOOD, { t: i * 0.09, hit: 1 }); pluck(s, [294, 370, 440, 587, 740, 880], 0.1, 0.9, 0.35); MAT.feather(s, { t: 0.5, v: 0.5, big: 1 }); s.osc([55, 82], 1.2, 0.5, { arch: 1 }); },
    primluz: s => { s.air([9000, 120], 0.34, 0.9, { q: 1.3 }).osc([392, 24], 0.4, 0.4); choir(s, [294, 440, 587, 880], 1.5, 0.34, 0.42, ['u', 'a']); s.ring(1175, 1.9, 0.4, STEEL, { t: 0.72, hit: 1.4, dt: 0.002 }).air([1200, 9000, 2000], 0.4, 1, { t: 0.7, q: 1.5, arch: 1, pk: 0.2 }); thud(s, 42, 1.1, 1.4, 0.74); }
  };
  const ki = {
    grave: s => { MAT.sand(s, { v: 0.9, big: 1, p: 0.8 }); MAT.bone(s, { t: 0.08, v: 0.8, big: 1, p: 0.8 }); s.vox([120, 190, 90], 0.6, 0.6, { t: 0.06, m: ['u', 'a'], gr: 0.7, br: 0.5, sz: 1.2, arch: 1 }); },
    coin: s => { s.ring(2250, 0.34, 0.6, COIN, { hit: 0.4 }).ring(3000, 0.3, 0.4, COIN, { t: 0.06 }); }, root: s => { MAT.thorn(s, { v: 1, big: 1, p: 0.8 }); s.air([180, 700, 200], 0.5, 0.8, { q: 3, am: [27, 0.8], arch: 1 }); },
    tick: s => s.ring(1850, 0.05, 0.9, WOOD, { hit: 1.4 }).ring(620, 0.12, 0.3, BELL), star: s => MAT.star(s, { v: 1, big: 1, p: 1.1 }), chain: s => { for (let i = 0; i < 9; i++) s.ring(s.r(800, 1400), 0.09, 0.6, STEEL, { t: i * 0.05, hit: 1.4 }); thud(s, 80, 0.2, 0.8, 0.42); s.ring(330, 0.5, 0.4, STEEL, { t: 0.42, hit: 1.6 }); },
    crown: s => { brass(s, [294, 370, 440, 587], 1.2, 0.09); s.ring(1175, 1.8, 0.4, BELL, { t: 0.04, hit: 0.5 }); MAT.gold(s, { t: 0.05, v: 0.6 }); }, crack: s => { crk(s, 0, 1.2); s.ring(1700, 0.8, 0.18, GLASS, { t: 0.01 }); }, anchor: s => { MAT.metal(s, { v: 1.1, big: 1, p: 0.6 }); thud(s, 40, 0.9, 1.4); MAT.water(s, { t: 0.05, v: 0.6, big: 1 }); },
    sky: s => { s.air([7000, 300], 0.5, 0.9, { q: 1 }); MAT.glass(s, { t: 0.4, v: 0.9, big: 1, p: 0.75 }); thud(s, 42, 0.9, 1.4, 0.42); }, dawn: s => { pluck(s, [294, 440, 587, 740, 880, 1175], 0.09, 1.4, 0.4); choir(s, [294, 440, 587], 1.8, 0.28, 0.2, ['u', 'a']); s.air([1500, 7000, 3000], 1.8, 0.2, { arch: 1 }); },
    peace: s => { s.ring(587, 1.8, 0.4, BELL, { hit: 0.3 }); choir(s, [294, 370, 440], 1.4, 0.24, 0.05, ['u', 'o']); s.air([4000, 1200], 0.9, 0.24, { arch: 1 }); }, bell: s => s.ring(220, 2.4, 0.9, BELL, { hit: 0.8 }).ring(331, 1.6, 0.3, BELL), fire: s => { MAT.fire(s, { v: 1.1, big: 1, p: 0.9 }); s.air([300, 2600], 0.5, 0.6, { arch: 1, pk: 0.8 }); },
    rewind: s => { for (let i = 0; i < 9; i++) s.ring(i % 2 ? 1400 : 1950, 0.05, 0.3 + i * 0.07, WOOD, { t: i * i * 0.007, hit: 1.2 }); s.osc([120, 900, 300], 0.7, 0.35, { w: 'tri', arch: 1, pk: 0.8 }); s.back(); }, grav: s => s.osc([380, 90, 380], 0.8, 0.5, { fm: [0.5, 3], arch: 1 }).osc([52, 30, 60], 0.9, 0.8, { arch: 1 }).air([300, 1500, 260], 0.8, 0.4, { q: 2, arch: 1 }),
    reign: s => { brass(s, [147, 220, 294, 370, 440], 1.5, 0.085, 0.05); choir(s, [147, 220, 294], 1.5, 0.35, 0.05, ['o', 'a']); drum(s, 0, 1.2, 42); s.ring(294, 2.2, 0.5, BELL, { hit: 1 }).air([400, 8000], 0.9, 0.45, { arch: 1, pk: 0.6 }); MAT.gold(s, { t: 0.1, v: 0.6 }); }, reignend: s => { brass(s, [294, 220, 175], 0.7, 0.05); s.air([6000, 500], 0.7, 0.5).ring(440, 1, 0.24, BELL, { t: 0.1 }); },
    debt: s => { s.ring(180, 0.2, 0.9, WOOD, { hit: 2 }).osc([196, 185], 0.7, 0.35, { w: 'saw' }).osc([233, 220], 0.7, 0.2, { w: 'saw' }); MAT.gold(s, { t: 0.06, v: 0.7, p: 0.6 }); }, pick: s => { s.ring(1568, 1, 0.45, GLASS, { hit: 0.4 }); pluck(s, [784, 1175, 1568], 0.06, 0.7, 0.3); }, pay: s => { MAT.gold(s, { v: 1, big: 1, p: 1.1 }); pluck(s, [587, 740, 880], 0.07, 0.6, 0.35); },
    back: s => { s.air([600, 3800], 0.34, 0.7, { arch: 1, pk: 0.9 }); s.ring(880, 0.6, 0.3, BELL, { t: 0.28 }); }, door: s => { s.osc([210, 330, 190], 0.32, 0.3, { w: 'saw', vb: [21, 0.05], arch: 1 }); thud(s, 60, 0.3, 1.1, 0.28); s.ring(240, 0.16, 0.9, WOOD, { t: 0.28, hit: 1.6 }); MAT.holy(s, { t: 0.3, v: 0.35 }); },
    step6: s => { thud(s, 74, 0.16, 0.9); s.air([1800, 600], 0.08, 0.5, { ty: 'lp' }).ring(1300, 0.2, 0.08, STEEL, { t: 0.02 }); }
  };
  const ui = {
    kneel: s => { for (let i = 0; i < 7; i++) { const t = i * 0.055 + s.r(0, 0.03); thud(s, s.r(58, 82), 0.22, 0.9, t); MAT.metal(s, { t, v: 0.35, p: s.r(0.6, 0.9) }); } s.vox([82, 70], 1, 0.5, { t: 0.3, m: ['u', 'o'], br: 0.6, gr: 0.3, sz: 1.4, arch: 1 }); },
    cheer: s => { crowd(s, 2.4, 1); for (let i = 0; i < 40; i++) s.air(s.r(1300, 3000), 0.02, s.r(0.3, 0.8), { t: s.r(0.2, 2.2), q: 1.2 }); brass(s, [294, 370, 440], 1, 0.05, 0.2); },
    hush: s => { crowd(s, 0.5, 0.6); s.air([1800, 160], 1.2, 0.5, { t: 0.3, q: 1 }).osc([62, 41], 1.6, 0.7, { t: 0.4, arch: 1 }); },
    skybreak: s => { s.ring(2600, 1.4, 0.3, GLASS, { hit: 2 }); crk(s, 0, 1.3); MAT.glass(s, { t: 0.05, v: 1.1, big: 1, p: 0.6 }); MAT.glass(s, { t: 0.35, v: 0.8, big: 1, p: 0.85 }); thud(s, 32, 2, 1.8, 0.04); s.air([90, 40], 2.4, 1.4, { ty: 'lp', am: [9, 0.4], at: 0.05 }); VOICE.ruin(s, 1.4, 0.8, 1.5); },
    ruinvoice: s => { VOICE.ruin(s, 1.7, 0.9, 1.5); s.ring(78, 2.6, 0.5, BELL); },
    crownbreak: s => { s.ring(1175, 1.6, 0.5, BELL, { hit: 1.5 }); MAT.glass(s, { t: 0.02, v: 1, big: 1, p: 0.9 }); MAT.gold(s, { t: 0.05, v: 1, big: 1, p: 0.8 }); thud(s, 36, 1.6, 1.7); s.osc([587, 73], 1.5, 0.3, { t: 0.1, w: 'tri' }); },
    door6: s => { s.osc([70, 130, 90], 1.4, 0.6, { arch: 1 }).air([300, 2600, 500], 1.3, 0.7, { q: 1.5, arch: 1 }); MAT.void(s, { t: 0.1, v: 0.7, big: 1, p: 1.3 }); s.ring(494, 1.6, 0.2, GLASS, { t: 0.3 }); },
    dissolve: s => { s.vox([220, 165, 110], 2, 0.6, { m: ['a', 'u'], br: 0.8, gr: 0.1, arch: 1, pk: 0.2 }).air([2200, 6000, 9000], 2, 0.4, { q: 0.9, am: [31, 0.6], arch: 1 }); pluck(s, [587, 440, 349, 294], 0.34, 1.4, 0.3); },
    comet: s => { s.air([9000, 900], 0.8, 0.8, { q: 1.2, at: 0.02 }).osc([2600, 520], 0.8, 0.24, { fm: [2, 0.8] }); MAT.star(s, { t: 0.05, v: 0.5 }); },
    gate6: s => { s.osc([49, 73, 98], 1.6, 0.6, { arch: 1, pk: 0.6 }); choir(s, [147, 220, 330], 1.7, 0.26, 0.1, ['u', 'a']); s.air([200, 3000, 600], 1.5, 0.5, { q: 1.2, arch: 1 }); for (let i = 0; i < 3; i++) MAT.void(s, { t: 0.2 + i * 0.3, v: 0.35, p: 1 + i * 0.3 }); },
    stoneslide: s => { s.air([190, 260, 150], 2.2, 1.5, { q: 1.3, am: [34, 0.7], hold: 1, at: 0.1 }).osc([48, 42], 2.2, 0.6, { hold: 1, at: 0.1, vb: [17, 0.05] }).bits(22, 0, 2, (t, k) => s.ring(s.r(160, 600), 0.07, 0.4 * k, STONE, { t, hit: 0.8 })); },
    doorshut: s => { thud(s, 30, 2.2, 2); MAT.rock(s, { v: 1.2, big: 1, p: 0.7 }); s.ring(98, 3, 0.7, BELL, { t: 0.03, hit: 1 }); s.air([600, 60], 1.6, 0.8, { t: 0.05, ty: 'lp' }); s.echo(0.42, 0.3, 2); }
  };
  // Amanhecer: a oitava chegada
  const gate = s => { pluck(s, [294, 440, 587, 880], 0.08, 1, 0.4); s.air([700, 7000], 0.7, 0.4, { arch: 1, pk: 0.7 }); s.ring(880, 1.2, 0.34, BELL, { t: 0.32 }); choir(s, [440, 587], 1, 0.26, 0.2, ['u', 'a']); };

  const bed = (s, f, v, o = {}) => s.air(f, 8, v, { q: 2, hold: 1, at: 0.5, rel: 0.06, ...o });
  const air = [
    s => { bed(s, [180, 300, 170, 260, 180], 0.8); for (let i = 0; i < 6; i++) s.ring(s.r(280, 620), 0.07, 0.3, WOOD, { t: s.r(0.4, 7.4), hit: 0.8 }); for (const t of [1.6, 5.4]) s.vox([110, 150, 90], 1.4, 0.2, { t, m: ['u', 'o'], br: 0.8, gr: 0.3, sz: 1.3, arch: 1 }); s.ring(147, 2.6, 0.2, BELL, { t: 3.6 }); },
    s => { bed(s, [300, 420, 280, 300], 0.35); for (let i = 0; i < 15; i++) s.ring(s.r(1900, 3400), 0.22, s.r(0.06, 0.2), COIN, { t: s.r(0.2, 7.4) }); for (let i = 0; i < 6; i++) s.air([2600, 4200], 0.1, 0.16, { t: s.r(0.3, 7.4), q: 2, am: [50, 0.8] }); s.osc([98, 96, 98], 8, 0.14, { hold: 1, at: 0.8, rel: 0.1, w: 'saw' }); },
    s => { bed(s, [260, 900, 300, 1100, 260], 0.8, { q: 0.7 }); for (let i = 0; i < 12; i++) s.ring(s.r(1700, 4400), 0.5, s.r(0.03, 0.1), GLASS, { t: s.r(0.2, 7.2) }); for (const t of [2.2, 6]) s.osc([210, 330, 180], 1.4, 0.12, { t, arch: 1, vb: [4, 0.03] }); },
    s => { for (let i = 0; i < 19; i++) s.ring(i % 3 ? 1280 : 1760, 0.04, 0.2, WOOD, { t: 0.04 + i * 0.41 + (i % 2) * 0.07, hit: 0.7 }); bed(s, [220, 340, 220], 0.35, { q: 4 }); s.ring(196, 3, 0.24, BELL, { t: 1.2 }).ring(185, 3, 0.2, BELL, { t: 4.7 }); },
    s => { bed(s, [130, 210, 120, 180, 130], 1, { ty: 'lp', q: 1, am: [0.8, 0.4] }); for (let i = 0; i < 46; i++) s.air(s.r(1600, 5600), 0.014, s.r(0.2, 0.7), { t: s.r(0.1, 7.8), q: 2 }); s.osc([55, 52, 55], 8, 0.3, { hold: 1, at: 0.8, rel: 0.1 }); s.vox([73, 98, 65], 2.4, 0.16, { t: 3.2, m: ['o', 'r'], gr: 0.8, sz: 1.5, br: 0.5, arch: 1 }); },
    s => { bed(s, [700, 1400, 800, 1200, 700], 0.3, { am: [0.5, 0.5] }); for (let i = 0; i < 9; i++) { const f = s.r(1500, 2600), t = s.r(0.3, 7); for (let j = 0; j < 3; j++) s.osc([f, f * 1.3], 0.06, 0.12, { t: t + j * 0.09, at: 0.01 }); } for (const t of [1.4, 4.8]) s.ring(s.r(220, 300), 0.3, 0.2, WOOD, { t }); s.osc([73, 74, 73], 8, 0.24, { hold: 1, at: 1, rel: 0.12 }); },
    s => { bed(s, [400, 700, 380, 620, 400], 0.24, { q: 5 }); [587, 880, 1175, 740, 988, 1319].forEach((f, i) => s.osc(f, 2.4, 0.06, { t: 0.4 + i * 1, arch: 1, vb: [5, 0.01] })); s.osc([49, 50, 49], 8, 0.34, { hold: 1, at: 1, rel: 0.12 }); s.osc([170, 340, 240, 150], 2.8, 0.1, { t: 2.6, vb: [3, 0.03], arch: 1 }); },
    s => { bed(s, [900, 1500, 900], 0.14); for (const [f, t] of [[294, 0.2], [440, 2.6], [370, 5]]) for (const d of [0.997, 1.004]) s.vox(f * d, 2.8, 0.12, { t, m: ['u', 'a'], gr: 0, br: 0.3, vb: [5, 0.01], arch: 1 }); for (const t of [1.7, 6.3]) { s.osc([240, 380, 220], 0.4, 0.06, { t, w: 'saw', arch: 1, vb: [20, 0.05] }); thud(s, 60, 0.3, 0.24, t + 0.4); } }
  ];
  return { voices, fam, land, sk, ki, ui, gate, air };
}
