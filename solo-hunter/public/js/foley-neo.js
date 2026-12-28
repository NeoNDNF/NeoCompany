// Sons do mundo novo: os seis reinos, a mina, o vale dos gigantes, o túmulo, e o que se ouve quando um poder é arrancado.
// Mesmo combinado de foley-last.js: recebe as ferramentas da oficina e devolve cada peça no seu grupo.
export function neoSounds({ MAT, VOICE, STEEL, BELL, GLASS, WOOD, STONE, BONE, COIN, chord, thud, pluck, brass }) {
  const { floor } = Math, bed = (s, f, v, o = {}) => s.air(f, 8, v, { hold: 1, at: 0.5, rel: 0.06, ...o });
  const choir = (s, L, l, v, t = 0, m = ['o', 'a']) => { for (const f of L) for (const d of [0.996, 1.005]) s.vox(f * d, l, v, { t, m, gr: 0.05, br: 0.2, vb: [5, 0.01], arch: 1, pk: 0.4 }); };
  const snip = (s, t, v = 1, p = 1) => { s.air([7200, 3000], 0.05, v, { t, q: 1.4 }).ring(1500 * p, 0.2, v * 0.4, STEEL, { t: t + 0.04, hit: 0.9 }).air([8200, 4200], 0.04, v * 0.8, { t: t + 0.07, q: 1.8 }); };
  const heart = (s, t, v = 1) => { thud(s, 56, 0.2, v * 1.4, t); thud(s, 44, 0.26, v, t + 0.17); };
  const drip = (s, t, v, p = 1) => s.osc([900 * p, 2100 * p], 0.05, v, { t, at: 0.004 }).osc([1500 * p, 700 * p], 0.3, v * 0.25, { t: t + 0.05 });
  const pick = (s, t, v = 1, p = 1) => { s.ring(980 * p, 0.42, v * 0.7, STEEL, { t, hit: 2 }); MAT.rock(s, { t: t + 0.01, v: v * 0.8 }); };

  const voices = {
    shutter: (s, l, p) => { for (let i = 0; i < 6; i++) s.ring((260 + i * 34) * p, 0.07, 0.8, WOOD, { t: i * l * 0.07, hit: 1.6 }); s.vox([520 * p, 690 * p, 470 * p], l * 0.5, 0.5, { t: l * 0.4, m: ['i', 'e'], gr: 0.2, br: 0.6 }); },
    peeper: (s, l, p) => { s.vox([210 * p, 340 * p, 300 * p, 190 * p], l, 0.9, { m: ['u', 'i'], gr: 0.35, br: 0.4, hold: 1, at: 0.04, vb: [7, 0.03] }); s.osc([1240 * p, 1660 * p, 1180 * p], l * 0.8, 0.12, { fm: [2, 1.2], arch: 1 }); for (let i = 0; i < 3; i++) s.ring(1750 * p, 0.12, 0.4, GLASS, { t: l * (0.2 + i * 0.2), hit: 1 }); },
    wall: (s, l, p) => { s.vox([82 * p, 104 * p, 70 * p], l * 1.2, 1.2, { m: ['o', 'u'], gr: 0.6, br: 0.2, sz: 1.5, hold: 1, at: 0.06 }); for (let i = 0; i < 3; i++) { thud(s, 58 * p, 0.26, 1.1, i * l * 0.28); s.ring(210 * p, 0.3, 0.7, STEEL, { t: i * l * 0.28, hit: 1.8 }); } },
    drill: (s, l, p) => { s.vox([170 * p, 240 * p, 150 * p], l * 0.5, 1, { m: ['a', 'o'], gr: 0.4, hold: 1, at: 0.01 }); for (const t of [0.4, 0.62]) s.ring(470 * p, 0.24, 0.8, STEEL, { t: t * l, hit: 2 }); },
    seam: (s, l, p) => { s.osc([240 * p, 520 * p, 210 * p], l * 0.6, 0.24, { w: 'tri', vb: [24, 0.08], arch: 1 }); for (let i = 0; i < 5; i++) s.air([5200, 7600, 4200], 0.06, 0.7, { t: i * l * 0.12, q: 3, arch: 1 }); snip(s, l * 0.6, 0.9, p); },
    shroudy: (s, l, p) => { s.vox([420 * p, 520 * p, 360 * p, 300 * p], l * 1.1, 0.8, { m: ['u', 'o'], gr: 0.05, br: 0.7, vb: [4, 0.03], arch: 1 }); s.air([1200, 3600, 900], l, 0.7, { q: 1.2, am: [9, 0.6], arch: 1 }); },
    hush: (s, l, p) => { s.air([2600, 5200, 2200], l * 0.7, 1.1, { q: 1.6, arch: 1, pk: 0.3 }); s.vox([160 * p, 158 * p, 162 * p], l * 0.9, 0.5, { t: l * 0.15, m: ['u', 'u'], gr: 0.05, br: 0.5, hold: 1, at: 0.1 }); s.ring(294 * p, l * 1.4, 0.4, BELL, { t: l * 0.3, hit: 0.3 }); },
    wick: (s, l, p) => { MAT.fire(s, { v: 0.9, p: 1.3 }); s.vox([540 * p, 700 * p, 500 * p], l * 0.5, 0.6, { t: l * 0.12, m: ['i', 'u'], br: 0.5, gr: 0.1, arch: 1 }); },
    howlb: (s, l, p, sz) => { s.vox([180 * p, 420 * p, 460 * p, 300 * p], l * 1.2, 1, { m: ['u', 'o'], gr: 0.35, br: 0.3, sz: sz * 1.1, hold: 1, at: 0.08, vb: [5, 0.02] }); for (let i = 0; i < 4; i++) s.ring(s.r(420, 760) * p, 0.08, 0.7, BONE, { t: i * l * 0.12, hit: 1.3 }); },
    ribs: (s, l, p) => { for (let i = 0; i < 9; i++) s.ring((300 + i * 58) * p, 0.1, 0.8, BONE, { t: i * l * 0.06, hit: 1.4 }); s.vox([90 * p, 130 * p, 74 * p], l, 1.1, { t: l * 0.2, m: ['r', 'o'], gr: 0.8, br: 0.4, sz: 1.3, hold: 1, at: 0.05 }); },
    regal: (s, l, p) => { s.vox([196 * p, 262 * p, 233 * p, 175 * p], l * 0.9, 1, { m: ['e', 'a'], gr: 0.2, br: 0.15, hold: 1, at: 0.02 }); s.ring(392 * p, l, 0.3, COIN, { t: 0.05, hit: 0.6 }); s.osc([98 * p, 92 * p], l, 0.3, { arch: 1 }); },
    brat: (s, l, p) => { for (let i = 0; i < 4; i++) s.vox([(480 + i * 40) * p, (620 + i * 30) * p, 420 * p], l * 0.2, 0.9, { t: i * l * 0.2, m: ['a', 'i'], gr: 0.15, br: 0.2, sz: 0.8 }); },
    cough: (s, l, p) => { for (const t of [0, 0.24, 0.52]) s.vox([170 * p, 120 * p], l * 0.18, 1, { t: t * l, m: ['r', 'a'], gr: 0.8, br: 0.7 }); pick(s, l * 0.7, 0.7, p); },
    rails: (s, l, p) => { for (let i = 0; i < 7; i++) s.ring((330 + (i % 2) * 90) * p, 0.12, 0.7, STEEL, { t: i * l * 0.1, hit: 1.4 }); s.osc([1400 * p, 2100 * p, 1500 * p], l * 0.7, 0.16, { w: 'saw', vb: [26, 0.04], arch: 1 }); },
    ore: (s, l, p) => { MAT.gold(s, { v: 0.8, p }); MAT.rock(s, { t: 0.04, v: 0.7 }); },
    thousand: (s, l, p) => { for (let i = 0; i < 6; i++) s.vox([(150 + i * 44) * p, (240 + i * 60) * p, (130 + i * 38) * p], l * s.r(0.8, 1.2), 0.4, { t: i * 0.04, m: [i % 2 ? 'i' : 'u', 'a'], gr: 0.3, br: 0.45, vb: [6 + i, 0.03], hold: 1, at: 0.05 }); for (let i = 0; i < 8; i++) s.ring(s.r(1300, 2300) * p, 0.1, 0.3, GLASS, { t: i * l * 0.12, hit: 1 }); },
    gatekeep: (s, l, p) => { VOICE.golem(s, l * 1.1, p * 0.86); s.vox([66 * p, 92 * p, 58 * p], l * 1.3, 1.2, { m: ['o', 'a'], gr: 0.5, br: 0.15, sz: 1.7, hold: 1, at: 0.08 }); s.ring(147 * p, l * 1.6, 0.6, STEEL, { t: 0.05, hit: 1.6 }); thud(s, 40, 0.6, 1.6, l * 0.62); },
    bride: (s, l, p) => { for (const f of [392, 466, 587]) s.vox([f * p, f * 1.12 * p, f * 0.84 * p], l * 1.2, 0.45, { m: ['u', 'a'], gr: 0.08, br: 0.4, vb: [5, 0.03], hold: 1, at: 0.08 }); snip(s, l * 0.3, 1.1, p); snip(s, l * 0.62, 1.1, p * 0.9); },
    silent: (s, l, p) => { s.air([90, 420, 80], l * 1.2, 1.4, { ty: 'lp', arch: 1, pk: 0.7 }); s.ring(110 * p, l * 2.2, 1, BELL, { t: l * 0.5, hit: 0.9 }).ring(165 * p, l * 1.8, 0.5, BELL, { t: l * 0.52 }); choir(s, [147 * p, 175 * p, 220 * p], l * 1.2, 0.32, l * 0.4, ['u', 'u']); },
    feral: (s, l, p) => { s.vox([70 * p, 190 * p, 160 * p, 56 * p], l * 1.2, 1.4, { m: ['r', 'a'], gr: 0.95, br: 0.4, sz: 1.7, hold: 1, at: 0.03 }).vox([140 * p, 380 * p, 120 * p], l * 0.9, 0.7, { t: 0.05, m: ['a', 'e'], gr: 0.8, br: 0.3, sz: 1.3, hold: 1, at: 0.03 }); for (let i = 0; i < 6; i++) s.ring(s.r(260, 640) * p, 0.12, 0.8, BONE, { t: l * 0.5 + i * 0.05, hit: 1.6 }); },
    usurper: (s, l, p) => { for (const f of [98, 104, 147]) s.vox([f * p, f * 1.3 * p, f * 0.88 * p], l * 1.3, 0.7, { m: ['a', 'o'], gr: 0.4, br: 0.2, sz: 1.35, hold: 1, at: 0.05 }); s.ring(294 * p, l * 1.6, 0.4, BELL, { hit: 0.8 }).ring(311 * p, l * 1.4, 0.3, BELL, { t: 0.1 }); s.osc([392 * p, 370 * p, 311 * p], l, 0.18, { t: l * 0.2, w: 'saw', arch: 1 }); },
    foreman: (s, l, p) => { s.vox([140 * p, 220 * p, 200 * p, 110 * p], l, 1.3, { m: ['e', 'o'], gr: 0.75, br: 0.25, sz: 1.3, hold: 1, at: 0.02 }); for (const t of [0.35, 0.6]) pick(s, t * l, 1, p * 0.8); s.air([5000, 1800], 0.12, 1.4, { t: l * 0.86, q: 0.8 }); },
    giantm: (s, l, p) => { s.vox([36 * p, 52 * p, 30 * p], l * 1.6, 1.6, { m: ['o', 'u'], gr: 0.7, br: 0.3, sz: 2, hold: 1, at: 0.15 }); s.air([80, 260, 70], l * 1.6, 1.4, { ty: 'lp', arch: 1 }); for (let i = 0; i < 6; i++) MAT.rock(s, { t: 0.1 + i * l * 0.2, v: 0.8, p: 0.55, big: i % 2 }); },
    stormm: (s, l, p) => { for (let i = 0; i < 3; i++) MAT.bolt(s, { t: i * l * 0.3, v: 0.9, big: 1 }); s.vox([60 * p, 140 * p, 52 * p], l * 1.3, 1.2, { m: ['u', 'a'], gr: 0.6, br: 0.7, sz: 1.6, hold: 1, at: 0.1 }); s.air([260, 900, 200], l * 1.4, 1, { q: 0.9, am: [7, 0.5], arch: 1 }); },
    furnace: (s, l, p) => { MAT.fire(s, { v: 1.3, big: 1, p: 0.7 }); s.vox([74 * p, 120 * p, 62 * p], l * 1.2, 1.3, { m: ['r', 'o'], gr: 0.85, br: 0.4, sz: 1.6, hold: 1, at: 0.06 }); for (const t of [0.3, 0.66]) { s.ring(196 * p, 0.7, 0.9, STEEL, { t: t * l, hit: 2.4 }); thud(s, 46, 0.4, 1.4, t * l); } }
  };
  const fam = {
    'n:window': ['wood', 'shutter'], 'n:lamper': ['glass', 'peeper'], 'n:roofcat': ['flesh', 'peeper'], 'n:pikeman': ['metal', 'drill'], 'n:shieldman': ['metal', 'wall'], 'n:ram': ['metal', 'wall'], 'n:spool': ['wood', 'seam'], 'n:needler': ['blade', 'seam'], 'n:shroud': ['paper', 'shroudy'],
    'n:acolyte': ['soul', 'hush'], 'n:candle': ['fire', 'wick'], 'n:bell': ['metal', 'silent'], 'n:bonewolf': ['bone', 'howlb'], 'n:antler': ['bone', 'howlb'], 'n:ribcage': ['bone', 'ribs'], 'n:royalguard': ['metal', 'regal'], 'n:heir': ['gold', 'brat'], 'n:courtier': ['gold', 'regal'], 'n:miner': ['flesh', 'cough'], 'n:cart': ['metal', 'rails'], 'n:vein': ['gold', 'ore'],
    'n:vesga': ['eye', 'thousand'], 'n:zelador': ['metal', 'peeper'], 'n:bastiao': ['metal', 'gatekeep'], 'n:portasete': ['metal', 'wall'], 'n:linho': ['paper', 'bride'], 'n:alfaiate': ['blade', 'seam'], 'n:mudo': ['soul', 'silent'], 'n:sacristao': ['soul', 'hush'], 'n:fera': ['bone', 'feral'], 'n:matilhao': ['bone', 'howlb'], 'n:caim': ['void', 'usurper'], 'n:mordomo': ['gold', 'regal'],
    'n:capataz': ['rock', 'foreman'], 'n:tita': ['rock', 'giantm'], 'n:tormenta': ['bolt', 'stormm'], 'n:forja': ['fire', 'furnace']
  };
  // casa, muro, costura, cera, osso, sombra, ouro, pedra, alma
  const land = ['glass', 'metal', 'rose', 'holy', 'bone', 'void', 'gold', 'rock', 'soul'];
  const air = [
    // vila que espia: persianas, cochicho, um cachorro longe
    s => { bed(s, [420, 700, 380, 620, 420], 0.4, { q: 2 }); for (let i = 0; i < 9; i++) s.ring(s.r(260, 420), 0.07, 0.24, WOOD, { t: s.r(0.3, 7.4), hit: 1.2 }); for (let i = 0; i < 7; i++) s.vox([s.r(260, 420), s.r(280, 460)], 0.24, 0.12, { t: s.r(0.3, 7.2), m: ['i', 'u'], br: 0.95, gr: 0 }); },
    // muralha: vento alto, bandeira batendo, passos de ronda
    s => { bed(s, [240, 480, 220, 420, 240], 0.8, { q: 1.4 }); for (let i = 0; i < 16; i++) s.air([900, 500], 0.06, 0.2, { t: 0.1 + i * 0.48, q: 1 }); for (const t of [1.6, 4.9]) for (let i = 0; i < 5; i++) s.air([1800, 900], 0.06, 0.24, { t: t + i * 0.11, q: 1.2 }); },
    // mortalhas: tecido no vento, tesoura longe, caixinha de música
    s => { bed(s, [1400, 2400, 1300, 2100, 1400], 0.32, { q: 1.2, am: [0.5, 0.5] }); for (const [i, f] of [587, 698, 880, 784, 698, 587].entries()) s.osc(f, 0.9, 0.1, { t: 1 + i * 0.62, fm: [2, 0.7], fs: 1 }); for (const t of [2.2, 6.1]) snip(s, t, 0.16); },
    // catedral: sino que não bate, coro com a boca fechada, vela
    s => { bed(s, [110, 150, 110], 0.7, { ty: 'lp' }); choir(s, [147, 220, 262], 6.4, 0.09, 0.8, ['u', 'u']); for (let i = 0; i < 30; i++) s.air(s.r(2200, 5200), 0.012, s.r(0.1, 0.3), { t: s.r(0.1, 7.8), q: 2 }); },
    // mata de ossos: galho estalando, uivo, respiração
    s => { bed(s, [200, 360, 190, 200], 0.6, { q: 1.6 }); for (let i = 0; i < 12; i++) s.ring(s.r(380, 860), 0.06, 0.26, BONE, { t: s.r(0.2, 7.5), hit: 1 }); s.vox([190, 420, 450, 300], 2.2, 0.16, { t: 2.6, m: ['u', 'o'], gr: 0.2, br: 0.4, arch: 1 }); for (const t of [0.4, 4.4]) s.air([160, 420, 140], 2.4, 0.7, { t, q: 1.2, arch: 1 }); },
    // trono herdado: sussurro de uma corte inteira
    s => { bed(s, [90, 130, 88, 90], 0.9, { ty: 'lp', am: [0.4, 0.4] }); for (let i = 0; i < 16; i++) s.vox([s.r(120, 260), s.r(130, 300)], s.r(0.3, 0.8), 0.12, { t: s.r(0.2, 7), m: ['e', 'a'], br: 0.85, gr: 0.05 }); s.osc([98, 104, 98], 8, 0.2, { hold: 1, at: 1, rel: 0.1 }); },
    // mina: picareta longe, goteira, madeira gemendo
    s => { bed(s, [80, 110, 78, 80], 0.8, { ty: 'lp' }); for (const t of [0.5, 1.7, 2.9, 4.1, 5.3, 6.5]) s.ring(1040, 0.4, 0.09, STEEL, { t, hit: 1.4 }); for (let i = 0; i < 7; i++) drip(s, s.r(0.3, 7.3), 0.16, s.r(0.7, 1.2)); s.osc([130, 170, 118], 1.4, 0.14, { t: 3.3, w: 'saw', vb: [16, 0.05], arch: 1 }); },
    // vale dos gigantes: um passo a cada quatro segundos
    s => { bed(s, [300, 560, 280, 480, 300], 0.6, { q: 1.8 }); for (const t of [0.6, 4.6]) { thud(s, 34, 0.9, 1.2, t); s.air([110, 60], 1.4, 0.9, { t: t + 0.05, ty: 'lp' }); } for (let i = 0; i < 6; i++) s.osc([s.r(1500, 2100), s.r(2200, 3000)], 0.08, 0.08, { t: s.r(1.5, 4.2), at: 0.005 }); },
    // túmulo: silêncio com chuva fina e uma nota só
    s => { bed(s, [3200, 4000, 3000, 3200], 0.16, { q: 0.7 }); bed(s, [90, 100, 90], 0.5, { ty: 'lp' }); s.ring(196, 5, 0.24, BELL, { t: 1.2 }); s.vox([220, 262, 220], 3.4, 0.09, { t: 3.4, m: ['u', 'o'], br: 0.5, gr: 0, arch: 1, vb: [4, 0.02] }); }
  ];
  const ui = {
    // arrancar o poder: rasga, puxa, engole, e o coração dispara
    devour: s => { s.air([400, 5200, 300], 0.5, 1.4, { q: 1, am: [44, 0.6], arch: 1, pk: 0.7 }); s.vox([92, 230, 60], 0.6, 1.3, { t: 0.05, m: ['r', 'a'], gr: 0.9, br: 0.4, sz: 1.4, hold: 1, at: 0.04 }); for (let i = 0; i < 7; i++) s.air([2400, 5200, 1400], 0.05, 0.9, { t: 0.1 + i * 0.05, q: 2 }); s.osc([700, 60], 0.5, 0.8, { t: 0.52, fm: [1.41, 2.4], fs: 1 }); thud(s, 42, 0.8, 2, 0.62); heart(s, 1.1, 1.1); heart(s, 1.62, 0.8); },
    pow: s => { s.air([600, 2600, 500], 0.24, 1, { q: 1, arch: 1, pk: 0.6 }); s.osc([110, 220, 90], 0.3, 0.6, { w: 'saw', arch: 1 }); thud(s, 62, 0.24, 1.1, 0.12); },
    mixup: s => { for (const [f, t] of [[196, 0], [294, 0.09], [440, 0.18]]) s.osc([f, f * 1.5], 0.4, 0.34, { t, w: 'tri', fm: [2, 1.4], fs: 1 }); s.air([300, 6400, 400], 0.6, 1.2, { q: 0.9, arch: 1, pk: 0.5 }); thud(s, 40, 0.9, 1.8, 0.34); s.ring(587, 1, 0.4, BELL, { t: 0.34, hit: 1 }); },
    furyup: s => { heart(s, 0, 1.2); s.vox([70, 240, 210, 64], 1.3, 1.6, { t: 0.24, m: ['r', 'a'], gr: 0.95, br: 0.35, sz: 1.5, hold: 1, at: 0.03 }); s.air([90, 3600, 140], 1.1, 1.4, { t: 0.2, q: 0.6, arch: 1, pk: 0.3 }); thud(s, 32, 1.4, 2.2, 0.36); MAT.fire(s, { t: 0.36, v: 1.2, big: 1, p: 0.7 }); },
    deep: s => { s.air([70, 200, 60], 1.4, 1.6, { ty: 'lp', arch: 1 }); for (let i = 0; i < 5; i++) MAT.rock(s, { t: 0.1 + i * 0.17, v: 0.8, p: 0.6, big: i % 2 }); s.osc([140, 210, 120], 0.8, 0.3, { t: 0.2, w: 'saw', vb: [18, 0.06], arch: 1 }); },
    veinup: s => { s.ring(1100, 0.3, 0.5, STEEL, { hit: 2 }); MAT.rock(s, { v: 0.9, big: 1 }); MAT.gold(s, { t: 0.05, v: 1.1, big: 1 }); },
    // peça nova caindo, da comum à perfeita
    loot0: s => { s.ring(620, 0.2, 0.7, STEEL, { hit: 1 }); pluck(s, [392, 587], 0.06, 0.3, 0.4); }, loot1: s => { chord(s, [587, 880], 0.5, 0.3, { st: 0.07, w: 'tri' }); s.ring(780, 0.3, 0.4, STEEL, { hit: 1 }); },
    loot2: s => { chord(s, [587, 740, 1175], 0.8, 0.28, { st: 0.07, w: 'tri' }); s.ring(1175, 1, 0.4, BELL, { t: 0.14, hit: 0.6 }); MAT.star(s, { t: 0.16, v: 0.7 }); }, loot3: s => { thud(s, 48, 0.7, 1.4); brass(s, [294, 440, 587, 740], 1, 0.1, 0.05); s.ring(1175, 1.6, 0.5, BELL, { t: 0.1, hit: 0.8 }); MAT.star(s, { t: 0.2, v: 1, big: 1 }); },
    loot4: s => { s.air([200, 7000], 0.5, 1, { q: 1, arch: 1, pk: 0.9 }); thud(s, 36, 1.3, 2, 0.5); brass(s, [294, 370, 440, 587, 880], 1.6, 0.1, 0.5); choir(s, [587, 740, 880], 1.5, 0.3, 0.52, ['a', 'a']); s.ring(1175, 2.4, 0.6, BELL, { t: 0.5, hit: 1 }); MAT.star(s, { t: 0.7, v: 1.2, big: 1 }); },
    reroll: s => { for (let i = 0; i < 10; i++) s.ring(900 + i * 90, 0.05, 0.6, WOOD, { t: i * 0.035 + i * i * 0.003, hit: 1.1 }); s.ring(1568, 0.7, 0.5, BELL, { t: 0.64, hit: 0.7 }); }, perfect7: s => { chord(s, [784, 988, 1175, 1568, 1976], 1.2, 0.2, { st: 0.055, w: 'tri' }); s.ring(1568, 2, 0.5, BELL, { t: 0.25, hit: 0.8 }); MAT.star(s, { t: 0.3, v: 1.1, big: 1 }); },
    melted: s => { MAT.fire(s, { v: 0.9, big: 1 }); s.osc([420, 120], 0.5, 0.4, { w: 'tri' }); MAT.gold(s, { t: 0.2, v: 0.7 }); },
    rankup7: s => { heart(s, 0, 1); heart(s, 0.5, 1.3); s.air([90, 6200], 0.8, 1.2, { t: 0.2, q: 0.8, arch: 1, pk: 0.9 }); thud(s, 30, 1.8, 2.2, 1); brass(s, [147, 220, 294, 349, 440, 587], 2, 0.1, 1); choir(s, [294, 440, 587], 2.2, 0.3, 1.02, ['o', 'a']); s.ring(294, 3, 0.8, BELL, { t: 1, hit: 1.4 }); },
    swordin: s => { s.air([5200, 1400], 0.12, 1.4, { q: 0.8 }).ring(740, 0.8, 0.5, STEEL, { hit: 1.6 }); thud(s, 60, 0.3, 1.8, 0.04); s.air([900, 260], 0.3, 1.2, { t: 0.06, q: 0.8 }); s.vox([210, 150, 90], 0.7, 0.9, { t: 0.1, m: ['a', 'u'], gr: 0.6, br: 0.6 }); }, beat: s => heart(s, 0, 1.4),
    breath: s => { s.air([500, 1500, 420], 0.9, 1, { q: 1, arch: 1 }).air([900, 360], 1, 0.8, { t: 1, q: 1, arch: 1 }); s.vox([130, 120, 96], 0.7, 0.35, { t: 1.05, m: ['a', 'u'], br: 0.8, gr: 0.7 }); }, kneel: s => { thud(s, 50, 0.4, 1.5); s.ring(196, 1.2, 0.7, STEEL, { t: 0.02, hit: 2 }); s.ring(330, 0.5, 0.4, STEEL, { t: 0.14, hit: 1.4 }); },
    thronebreak: s => { thud(s, 30, 1.6, 2.2); for (let i = 0; i < 10; i++) MAT.rock(s, { t: i * 0.06, v: 1.1 - i * 0.06, big: i < 5, p: 0.6 + i * 0.05 }); s.ring(147, 2.8, 0.8, BELL, { t: 0.05, hit: 1.6 }); MAT.gold(s, { t: 0.4, v: 0.9, big: 1 }); }
  };
  return { voices, fam, land, air, ui };
}
