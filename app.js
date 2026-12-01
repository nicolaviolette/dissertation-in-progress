(function () {

const IMG = n => `img/${n}.jpg`;
const BACK = 'img/98_rueckseite_spielkarten.jpg', RBACK = 'img/99_rueckseite_rollen.jpg';
const D = {
  q:{n:'Q.E.D.',img:'01_plus1_qed',v:1}, k:{n:'Kaffeepause',img:'02_null_kaffeepause',v:0}, m:{n:'Nichts aufgeschrieben',img:'03_minus2_nichts_aufgeschrieben',v:-2},
  abm:{n:'Abmahnung',img:'04_abmahnung',fx:'abm'},
  chR:{n:'Kontrolle von Rainer',img:'05_chefkontrolle_1',fx:'chef'}, chM:{n:'Kontrolle von Magnus',img:'05_chefkontrolle_2',fx:'chef'}, chN:{n:'Kontrolle von Norbert',img:'05_chefkontrolle_3',fx:'chef'},
  rump:{n:'Rumpimmeln',img:'06_rumpimmeln',fx:'rump'}, ki:{n:'Jasper fragt die KI',img:'07_fragt_die_ki',fx:'ki'}, gec:{n:'Gecarried',img:'08_gecarried',fx:'gec'},
  kids:{n:'Kids Dinner',img:'09_kids_dinner',fx:'kids'}, war:{n:'Ich war’s nicht!',img:'10_das_war_ich_nicht',fx:'war'}, kurz:{n:'Kurze Frage',img:'11_was_ist_ein_tangle',fx:'kurz'},
  gelb:{n:'Gelber Schein',img:'12_gelber_schein',fx:'gelb'}, lit:{n:'Literaturrecherche',img:'13_literaturrecherche',fx:'lit'}, vord:{n:'Vorgedrängelt?',img:'14_vorgedraengelt',fx:'vord'},
  flur:{n:'Flurfunk',img:'15_flurfunk',fx:'flur'}, kopf:{n:'In Jesus’ Kopf',img:'16_im_kopf',fx:'free'}, res:{n:'Research Stay',img:'17_research_stay',fx:'free'}
};
const FXNAME = {abm:'Abmahnung',chef:'Chefkontrolle',rump:'Rumpimmeln',ki:'Jasper fragt die KI',gec:'Gecarried',kids:'Kids Dinner',war:'Ich war’s nicht!',kurz:'Kurze Frage',gelb:'Gelber Schein',lit:'Literaturrecherche',vord:'Vorgedrängelt?',flur:'Flurfunk',free:'Kreativ-Karte'};
const TABLE = {1:[1,0,6,5],2:[1,1,4,6],3:[2,1,10,6],4:[3,1,14,8],5:[4,1,16,11],6:[4,2,18,6],7:[5,2,20,9],8:[6,2,22,12]};
const CFG = [
  { g: 'Rollen & Ziel', items: [
    { k: 'B', n: 'Betrüger:innen', sub: 'der Rest sind Promovierende', dep: 1, min: 1 },
    { k: 'target', n: 'Ziel der Diss', sub: 'Punkte zum Einreichen', dep: 3, min: 1 },
    { k: 'fireAt', n: 'Abmahnungen bis zur Kündigung', dep: 4, min: 1 },
    { k: 'hand', n: 'Handkarten', sub: 'auf so viele wird nachgezogen', def: 3, min: 1 } ] },
  { g: 'Diss-Karten', items: [ { k: 'q', def: 20 }, { k: 'k', def: 10 }, { k: 'm', def: 12 } ] },
  { g: 'Aktionskarten', items: [ { k: 'abm', dep: 2 }, { k: 'chR', def: 1 }, { k: 'chM', def: 1 }, { k: 'chN', def: 1 },
    { k: 'rump', def: 3 }, { k: 'ki', def: 3 }, { k: 'gec', def: 3 }, { k: 'kids', def: 2 }, { k: 'war', def: 2 }, { k: 'kurz', def: 2 },
    { k: 'gelb', def: 2 }, { k: 'lit', def: 2 }, { k: 'vord', def: 2 }, { k: 'flur', def: 2 } ] },
  { g: 'Kreativ-Karten (eigene Regeln)', items: [ { k: 'kopf', def: 0 }, { k: 'res', def: 0 } ] }
];
const CFG_ITEMS = CFG.flatMap(x => x.items);
// 3 players: balanced by simulation (Nov 2026) – easier Diss, more Q.E.D., fewer −2 and fewer action cards
const N3 = { q: 24, m: 6, rump: 2, ki: 2, gec: 2, kids: 1, war: 1, kurz: 1, gelb: 1, lit: 1, vord: 1, flur: 1 };
// 2 players (hidden-role mode): balanced by simulation – more Q.E.D., few −2, more checks, few Abmahnungen
const N2 = { q: 28, m: 4, chR: 2, chM: 2, chN: 1, rump: 2, ki: 2, gec: 2, kids: 1, war: 1, kurz: 1, gelb: 1, lit: 1, vord: 1, flur: 1 };
// Duell (2 players, each with an own Diss, mandatory 'Wichteln'): tuned by simulation
const DUEL = { target: 5, fireAt: 3, q: 24, k: 6, m: 8, abm: 2, chR: 2, chM: 1, chN: 1, rump: 2, ki: 2, gec: 2, kids: 1, war: 1, kurz: 1, gelb: 1, lit: 1, vord: 1, flur: 1 };
// Koop „Gemeinsam gegen die Chefs“ (1–2 players): tuned by simulation
const COOP = n => ({ target: n === 1 ? 5 : 7, fireAt: 3, q: 24, k: 8, m: 8, abm: 6, chR: 2, chM: 1, chN: 1, ki: 3, vord: 2, gelb: 2, war: 2, rump: 1, kids: 1, kurz: 1, lit: 2, gec: 2, flur: 2 });
const BOSS = {
  norbert: { w: 'w3', n: 'Norbert', rate: 2, open: 1, lines: ['Ich schau ganz genau hin. 👀', 'Interessant …', 'Klopf, klopf.', 'Was habt ihr denn heute schon aufgeschrieben?'] },
  rainer: { w: 'w1', n: 'Rainer', lines: ['Ich schau nur mal kurz rein …', 'Na, wie läuft die Diss?', 'Steht doch alles im Buch.', 'Danach mache ich einen Mittagsschlaf.'] },
  matheo: { w: 'w4', n: 'Matheo', steal: 1, lines: ['Ich hab da mal eine kurze Frage …', 'Na, wieder fleißig?', 'Wo ist eigentlich mein Kaffee?'] },
  magnus: { w: 'w2', n: 'Magnus', burnQ: 1, lines: ['Rot ist eine sehr schöne Farbe.', 'Habt ihr kurz 5 Minuten?', 'Version 17 ist fast gut.', 'Hier fehlt noch \\cite{mein Buch}!'] }
};
const BRATE = { schlaf: 1 / 3, normal: 1 / 2, kaffee: 2 / 3 };
const NOVR = n => n === 3 ? N3 : n === 2 ? N2 : n === 1 ? COOP(1) : {};
const cfgDefault = (it, n) => it.dep ? (it.dep === 1 ? TABLE[n][1] : it.dep === 2 ? TABLE[n][2] : it.dep === 4 ? (n === 3 ? 4 : 3) : TABLE[n][3]) : (NOVR(n)[it.k] !== undefined ? NOVR(n)[it.k] : it.def);
const PERS = ['p1','p2','p3','p4','p5','p6'];
const DEFNAMES = ['Nanni','Rico','Leon','Hugo','Matéo','Simon','Mona','Finn'];
const AVS = ['a01','a02','a03','a04','a05','a06','a07','a08','a09','a10','a11','a12','a13','a14','a15','a16','a17','a18','gast'];
const AVNAME = { a01: 'Nanni', a02: 'Rico', a03: 'Leon', a04: 'Hugo', a05: 'Matéo', a06: 'Simon', a07: 'Mona', a08: 'Finn', a09: 'Jasper', a10: 'Jesus', a11: 'Clemens', a12: 'Isa', a13: 'Matteo', a14: 'Hanni', a15: 'Rainer', a16: 'Magnus', a17: 'Norbert', a18: 'Matheo', gast: 'Gast' };
const AVALIAS = { nanni: 'a01', rico: 'a02', leon: 'a03', hugo: 'a04', mateo: 'a05', simon: 'a06', mona: 'a07', finn: 'a08', jasper: 'a09', jesus: 'a10', clemens: 'a11', isa: 'a12', matteo: 'a13', hanni: 'a14', rainer: 'a15', magnus: 'a16', norbert: 'a17', matheo: 'a18' };
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
// Easter egg: your own first name gives your own avatar. Only salted hashes are stored here, never names.
const AVH = {'c11e4e14':'a01','f3159185':'a02','877cbc90':'a03','590888c4':'a04','5b81c6e9':'a05','b5d87c54':'a06','4cbb8541':'a07','9b210b3d':'a08','07cf7289':'a09','1f4aacf7':'a10','af4c6be7':'a11','87d52e4b':'a12','ccc758e9':'a13','51febef2':'a14','c82c4ad3':'a15','3bbb6a7e':'a16','232fe5a6':'a17','a1d1db0d':'a18'};
const fnv = s => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(s)) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
const avKey = name => { const n = norm(name); const al = Object.keys(AVALIAS).sort((x, y) => y.length - x.length).find(k => n === k || n.startsWith(k)); if (al) return AVALIAS[al]; for (let k = Math.min(n.length, 12); k >= 3; k--) { const v = AVH[fnv('dip26:' + n.slice(0, k))]; if (v) return v; } return null; };
const isTh = c => D[c.k].v !== undefined;
const val = k => (D[k].v === undefined ? 0 : D[k].v);
const esc = s => String(s).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const fmt = v => v > 0 ? '+' + v : v < 0 ? '−' + (-v) : '0';
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let S = null, sel = null, uid = 0;
const $ = id => document.getElementById(id);
const save = () => { try { localStorage.setItem('dip-save', JSON.stringify(S)); } catch (e) {} };
const P = () => S.players[S.turn];
const alive = () => S.players.filter(p => !p.fired);
const others = p => alive().filter(q => q !== p);
const log = t => { S.log.unshift(t); S.log.length = Math.min(S.log.length, 80); };

/* ---------- timing, sound, effects ---------- */
const FASTM = location.hash === '#test' || /[?&]test/.test(location.search);
const FX = ms => FASTM ? Math.min(30, ms * .02) : ms;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let AC = null, muted = false; try { muted = localStorage.getItem('dip-mute') === '1'; } catch (e) {}
const ac = () => { if (FASTM) return null; try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return null; } return AC; };
document.addEventListener('pointerdown', () => { if (!muted) ac(); }, { passive: true });
function noise(t0, dur, f, q, vol, type = 'bandpass', f2, att = 0) {
  const a = AC; const n = Math.ceil(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  const an = Math.max(1, Math.floor(a.sampleRate * att)); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2) * Math.min(1, i / an);
  const s = a.createBufferSource(); s.buffer = b; const fl = a.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t0);
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + dur); fl.Q.value = q;
  const g = a.createGain(); g.gain.value = vol; s.connect(fl).connect(g).connect(a.destination); s.start(t0);
}
function tone(t0, f, dur, type = 'sine', vol = .2, f2, lp) {
  const a = AC, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  let node = o.connect(g); if (lp) { const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; node = node.connect(fl); }
  node.connect(a.destination); o.start(t0); o.stop(t0 + dur + .05);
}
const flick = (t, p = 1, v = 1) => { noise(t, .035, 2600 * p, .9, .2 * v, 'bandpass', 4300 * p); noise(t, .022, 650 * p, 1, .12 * v, 'lowpass'); };
const thock = t => { noise(t, .14, 340, 1, .55, 'lowpass', 160); tone(t, 150, .14, 'sine', .22, 85); noise(t + .005, .05, 2400, .7, .08, 'bandpass'); };
const snd = fn => () => { if (muted) return; const a = ac(); if (!a) return; try { fn(a.currentTime); } catch (e) {} };
const SFX = {
  card: snd(t => noise(t, .32, 3800, .5, .16, 'bandpass', 6500, .12)),
  place: snd(t => tone(t, 520, .12, 'sine', .06, 380)),
  draw: snd(t => { for (let i = 0; i < 3; i++) noise(t + i * .13, .22, 4200, .5, .12, 'bandpass', 6000, .08); }),
  shuffle: snd(t => { for (let i = 0; i < 30; i++) noise(t + .35 + i * .028 + Math.random() * .008, .03, 2300 + Math.random() * 1800, 1.2, .4); noise(t + 1.3, .35, 900, .6, .5, 'bandpass', 4500); }),
  riffle: snd(t => { let d = 0; for (let i = 0; i < 18; i++) { flick(t + d, .75 + i * .028, .55 + i * .02); d += .026 - i * .0009; } }),
  flick: (p, v) => { if (muted) return; const a = ac(); if (!a) return; try { flick(a.currentTime, p, v); } catch (e) {} },
  cascade: (n, st) => { if (muted) return; const a = ac(); if (!a) return; try { const t = a.currentTime, k = Math.min(n, 36);
    for (let j = 0; j < k; j++) { const i = Math.round(j * (n - 1) / Math.max(1, k - 1)); flick(t + (380 + i * st) / 1000, 1.25 - j / k * .45, .35 + j / k * .4); }
    thock(t + (420 + n * st) / 1000); } catch (e) {} },
  tick: snd(t => tone(t, 1250, .05, 'square', .05)),
  ding: snd(t => { tone(t, 880, .6, 'sine', .2); tone(t + .08, 1320, .5, 'sine', .09); }),
  stamp: snd(t => { noise(t, .14, 380, .7, 1, 'lowpass'); tone(t, 95, .3, 'sine', .55, 40); }),
  siren: snd(t => { for (let i = 0; i < 4; i++) tone(t + i * .2, i % 2 ? 660 : 880, .19, 'square', .06, null, 2500); }),
  bounce: snd(t => { tone(t, 300, .25, 'triangle', .25, 900); tone(t + .25, 900, .25, 'triangle', .2, 300); }),
  fanfare: snd(t => { [523, 659, 784, 1047].forEach((f, i) => tone(t + i * .14, f, i === 3 ? .9 : .2, 'triangle', .22)); tone(t + .56, 659, .9, 'triangle', .1); tone(t + .56, 784, .9, 'triangle', .1); }),
  fail: snd(t => { [392, 370, 349].forEach((f, i) => tone(t + i * .42, f, .4, 'sawtooth', .14, null, 1400)); tone(t + 1.26, 330, 1.3, 'sawtooth', .14, 250, 1100); }),
  doom: snd(t => { [110, 104, 82].forEach((f, i) => { tone(t + i * .55, f, .7, 'sawtooth', .2, null, 700); tone(t + i * .55, f * 1.5, .7, 'sawtooth', .08, null, 700); }); }),
  clock: snd(t => { for (let i = 0; i < 12; i++) tone(t + i * .11, i % 2 ? 1500 : 1100, .03, 'square', .05); for (let i = 0; i < 8; i++) tone(t + 1.4 + i * .09, 1050, .07, 'square', .07, null, 3000); }),
  pass: snd(t => tone(t, 520, .18, 'sine', .08, 780)),
  pop: snd(t => { tone(t, 700, .09, 'sine', .12, 1100); tone(t + .05, 1300, .08, 'sine', .06, 1700); }),
  laugh: snd(t => { [620, 590, 560, 530, 500].forEach((f, i) => { tone(t + i * .11, f, .09, 'triangle', .14, f * .8, 2400); noise(t + i * .11, .06, 1800, 1, .08); }); }),
  shock: snd(t => { tone(t, 280, .45, 'sine', .16, 1300); noise(t + .02, .3, 2500, .7, .12, 'bandpass', 5000, .05); }),
  angry: snd(t => { tone(t, 95, .6, 'sawtooth', .16, 80, 600); tone(t, 101, .6, 'sawtooth', .12, 84, 600); for (let i = 0; i < 6; i++) noise(t + i * .09, .06, 300, 1, .25, 'lowpass'); }),
  sad: snd(t => { tone(t, 466, .45, 'sawtooth', .1, 440, 900); tone(t + .45, 415, .8, 'sawtooth', .1, 330, 800); }),
  think: snd(t => { const a = AC, o = a.createOscillator(), g = a.createGain(), l = a.createOscillator(), lg = a.createGain(); o.type = 'sine'; o.frequency.value = 210; l.frequency.value = 5.5; lg.gain.value = 6; l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .08); g.gain.setValueAtTime(.16, t + .7); g.gain.exponentialRampToValueAtTime(.0001, t + 1.1); o.connect(g).connect(a.destination); o.start(t); l.start(t); o.stop(t + 1.2); l.stop(t + 1.2); }),
  sly: snd(t => { tone(t, 700, .08, 'triangle', .12); tone(t + .12, 820, .08, 'triangle', .12); tone(t + .26, 400, .5, 'sine', .12, 1400); }),
  wink: snd(t => { tone(t, 1760, .35, 'sine', .1); tone(t + .07, 2640, .3, 'sine', .06); tone(t + .14, 3520, .25, 'sine', .04); }),
  happy: snd(t => { for (let i = 0; i < 9; i++) noise(t + i * .085 + Math.random() * .02, .05, 1400 + Math.random() * 900, .8, .5); }),
  slurp: snd(t => { noise(t, .5, 600, 2, .35, 'bandpass', 2400, .05); tone(t + .5, 300, .12, 'sine', .1, 200); tone(t + .62, 260, .12, 'sine', .08, 180); }),
  detector: snd(t => { for (let i = 0; i < 10; i++) tone(t + i * .16, i % 2 ? 990 : 1320, .07, 'square', .05, null, 3000); }),
  alarm: snd(t => { for (let i = 0; i < 36; i++) tone(t + i * .083, i % 2 ? 1900 : 2300, .07, 'square', .07, null, 4000); }),
  whoosh: snd(t => { noise(t, .7, 900, 1.2, .22, 'bandpass', 2600, .05); }),
  paper: snd(t => { for (let i = 0; i < 5; i++) noise(t + i * .05 + Math.random() * .03, .05, 3000 + Math.random() * 2000, 1, .25, 'highpass'); }),
  bonk: snd(t => { tone(t, 190, .22, 'sine', .3, 70); noise(t, .12, 2400, 1, .3, 'bandpass'); for (let i = 1; i < 5; i++) noise(t + .1 + i * .04, .04, 3500, 1, .15, 'highpass'); }),
  chomp: snd(t => { [0, .17, .31, .52, .66].forEach((d, i) => { noise(t + d, .07, 1400 + Math.random() * 900, 1.4, .45, 'bandpass'); noise(t + d + .01, .05, 3600, 1, .18, 'highpass'); noise(t + d, .06, 300, 1, .25, 'lowpass'); }); tone(t + .85, 220, .35, 'sine', .08, 260); tone(t + .85, 330, .35, 'sine', .05, 390); }),
  cake: snd(t => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(t + i * .11, f, .18, 'triangle', .13)); }),
  scare: snd(t => { tone(t, 60, .5, 'sawtooth', .35, 40, 900); noise(t, .35, 1200, .6, .5, 'lowpass'); [880, 932, 1245].forEach(f => tone(t, f, .45, 'sawtooth', .07, f * 1.3, 5000)); }),
  chime: snd(t => { [0, .9, 1.8].forEach(d => { tone(t + d, 659, 1.4, 'sine', .14); tone(t + d, 1318, 1, 'sine', .04); }); }),
  steps: snd(t => { for (let i = 0; i < 8; i++) { noise(t + i * .42, .05, 260, 1, .3, 'lowpass'); tone(t + i * .42, 90, .06, 'sine', .08, 60); } })
};
const fxEl = $('fx');
function fxShow(html, cls = '') { fxEl.innerHTML = `<div class="fxbox ${cls}" id="fxb">${html}</div>`; fxEl.classList.add('on'); }
function fxHide() { fxEl.classList.remove('on'); fxEl.innerHTML = ''; fxEl.onclick = null; }
const tapOrWait = ms => new Promise(r => { let done = false; const fin = () => { if (done) return; done = true; clearTimeout(tm); fxEl.onclick = null; r(); }; const tm = setTimeout(fin, FX(ms)); setTimeout(() => fxEl.onclick = fin, FX(250)); });
const selEl = () => document.querySelector('.hand .card.sel');
function flyCard(fromEl, toEl, src, ms = 520, rot) {
  if (!fromEl || !toEl || FASTM) return sleep(FX(ms));
  const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
  const im = document.createElement('img'); im.src = src; im.className = 'fly';
  Object.assign(im.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', transitionDuration: ms + 'ms' });
  document.body.appendChild(im); if (fromEl.closest('.hand')) fromEl.style.visibility = 'hidden';
  const sc = Math.max(.25, b.height / a.height), dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  requestAnimationFrame(() => requestAnimationFrame(() => { im.style.transform = `translate(${dx}px,${dy}px) scale(${sc}) rotate(${rot !== undefined && rot !== null ? rot : (Math.random() * 20 - 10)}deg)`; }));
  return sleep(ms + 30).then(() => im.remove());
}
function confetti(cols, ms = 3200, emoji) {
  if (FASTM || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas'); cv.id = 'confetti'; document.body.appendChild(cv);
  const W = cv.width = innerWidth, H = cv.height = innerHeight, x = cv.getContext('2d');
  const ps = Array.from({ length: 160 }, () => ({ x: Math.random() * W, y: -20 - Math.random() * H * .6, vx: Math.random() * 4 - 2, vy: 2 + Math.random() * 4, r: Math.random() * 6.28, vr: Math.random() * .3 - .15, s: 6 + Math.random() * 8, c: cols[Math.floor(Math.random() * cols.length)] }));
  const t0 = performance.now();
  (function fr(t) { x.clearRect(0, 0, W, H); ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .05; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); if (emoji && p.s > 9) { x.font = (p.s * 2.4) + 'px serif'; x.fillText(emoji, -p.s, p.s); } else { x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); } x.restore(); });
    if (t - t0 < ms) requestAnimationFrame(fr); else cv.remove(); })(t0);
}
const gradeOf = (sum, tg) => { const d = sum - tg;
  return d >= 5 ? { t: 'summa cum laude – mit Sternchen ⭐', n: '0,7', top: 2, note: 'Die Kommission empfiehlt den Preis für die beste Dissertation des Jahrgangs. Rainer schreibt dir persönlich ein Gutachten.' }
    : d >= 3 ? { t: 'summa cum laude', n: '0,7', top: 1, note: 'Ausgezeichnet! Die Kommission ist sprachlos.' }
    : d === 2 ? { t: 'magna cum laude', n: '1,0', top: 0, note: 'Sehr gut! Fast schon verdächtig gut.' }
    : d === 1 ? { t: 'cum laude', n: '2,0', top: 0, note: 'Gut! Ein Punkt Puffer – sauber gearbeitet.' }
    : { t: 'rite', n: '4,0', top: 0, note: 'Punktlandung! Exakt die Oubornsche Konstante: 4,0 – vier gewinnt, bestanden ist bestanden.' }; };
const AVCOL = ['#6a1f3a', '#1f5f6a', '#3d6a1f', '#6a4a1f', '#4a1f6a', '#1f3d6a', '#8a3a1a', '#2d2d6a'];
const avHtml = (key, name) => key ? `<img src="img/av/${key}.png" alt="">` : `<span class="ini" style="background:${AVCOL[[...norm(name || '?')].reduce((a, ch) => a + ch.charCodeAt(0), 0) % AVCOL.length]}">${esc((name || '?').trim().slice(0, 1).toUpperCase())}</span>`;
const avOf = p => `<div class="av">${avHtml(p.av, p.name)}</div>`;
const EMOTES = [['😂', 'laugh'], ['😱', 'shock'], ['😡', 'angry'], ['😢', 'sad'], ['🤔', 'think'], ['😏', 'sly'], ['😉', 'wink'], ['👏', 'happy']];
const EMO = {};
const moodOf = pi => { const e = EMO[pi]; return e && e.until > Date.now() ? e.m : null; };
const avOfPi = (q, pi) => { const m = moodOf(pi); return m && q.av && q.av !== 'gast' ? `<div class="av emo-on"><img src="img/av/${q.av}__${m}.png" alt=""></div>` : avOf(q); };

/* ---------- modes & networking state ---------- */
let MODE = 'local', ME = -1, VW = null, KNOWN = {}, LASTTURN = null;
const QS = new URLSearchParams(location.search);
const USE_BC = QS.has('bc');
const PFX = 'dissprog-26-';
const NET = { code: null, room: null, conn: null, byToken: {}, lobby: [], left: false, settings: null, chat: [], spect: {} };
const myProfile = () => { if (USE_BC && QS.get('name')) return { name: QS.get('name') }; try { return JSON.parse(localStorage.getItem('dip-me')) || {}; } catch (e) { return {}; } };
const saveProfile = p => { try { localStorage.setItem('dip-me', JSON.stringify(p)); } catch (e) {} };
const myToken = () => { if (USE_BC && QS.get('tok')) return QS.get('tok'); let t = null; try { t = localStorage.getItem('dip-token'); } catch (e) {} if (!t) { t = Math.random().toString(36).slice(2) + Date.now().toString(36); try { localStorage.setItem('dip-token', t); } catch (e) {} } return t; };
const roomFromUrl = () => { const m = (location.hash + '&' + location.search).match(/raum=([A-Za-z0-9]+)/); return m ? m[1].toUpperCase() : ''; };
const newCode = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.floor(Math.random() * 23)]).join('');
const inviteLink = code => location.origin + location.pathname + (USE_BC ? '?bc' : '') + '#raum=' + code;

/* ---------- transports: PeerJS (online) and BroadcastChannel (tabs, for testing) ---------- */
function loadPeer() {
  if (window.Peer) return Promise.resolve();
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'; s.onload = res; s.onerror = () => rej(new Error('nolib')); document.head.appendChild(s); });
}
let ICE = null;
async function iceServers() {
  if (ICE) return ICE;
  const base = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.relay.metered.ca:80' }];
  try {
    const user = Math.floor(Date.now() / 1000 + 24 * 3600) + ':dip';
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode('openrelayprojectsecret'), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
    const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(user)));
    const credential = btoa(String.fromCharCode(...sig));
    ICE = [...base, { urls: ['turn:staticauth.openrelay.metered.ca:80', 'turn:staticauth.openrelay.metered.ca:80?transport=tcp', 'turn:staticauth.openrelay.metered.ca:443', 'turns:staticauth.openrelay.metered.ca:443?transport=tcp'], username: user, credential }];
  } catch (e) { ICE = base; }
  return ICE;
}
function wrapPJ(c, extraClose) {
  let closed = false; const cs = [];
  const fire = () => { if (closed) return; closed = true; cs.forEach(f => f()); };
  c.on('close', fire); c.on('error', fire);
  return { meta: c.metadata, send: m => { try { c.send(m); } catch (e) {} }, onData: f => c.on('data', f), onClose: f => cs.push(f), close: () => { closed = true; try { c.close(); } catch (e) {} if (extraClose) extraClose(); } };
}
const PJT = {
  async host(code, onConn) {
    await loadPeer(); const iceS = await iceServers();
    return new Promise((res, rej) => {
      const peer = new Peer(PFX + code, { debug: 1, config: { iceServers: iceS } }); let opened = false;
      peer.on('open', () => { opened = true; res({ close: () => { try { peer.destroy(); } catch (e) {} } }); });
      peer.on('connection', c => c.on('open', () => onConn(wrapPJ(c))));
      peer.on('disconnected', () => { if (!peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch (e) {} }, 1500); });
      peer.on('error', e => { if (!opened) { try { peer.destroy(); } catch (x) {} rej(e); } });
    });
  },
  async join(code, meta) {
    await loadPeer(); const iceS = await iceServers();
    return new Promise((res, rej) => {
      const peer = new Peer({ debug: 1, config: { iceServers: iceS } }); let done = false;
      const fail = e => { if (done) return; done = true; clearTimeout(to); try { peer.destroy(); } catch (x) {} rej(e); };
      const to = setTimeout(() => fail(new Error('timeout')), 25000);
      peer.on('open', () => {
        const c = peer.connect(PFX + code, { metadata: meta, serialization: 'json', reliable: true });
        c.on('open', () => { if (done) return; done = true; clearTimeout(to); res(wrapPJ(c, () => { try { peer.destroy(); } catch (e) {} })); });
      });
      peer.on('error', fail);
    });
  }
};
function mkBC(ch, me, to, meta) {
  const ds = [], cs = []; let closed = false;
  return { meta, send: d => { if (!closed) ch.postMessage({ type: 'msg', from: me, to, data: d }); }, onData: f => ds.push(f), onClose: f => cs.push(f),
    close: () => { if (closed) return; closed = true; ch.postMessage({ type: 'bye', from: me, to }); },
    _data: d => ds.forEach(f => f(JSON.parse(JSON.stringify(d)))), _close: () => { if (closed) return; closed = true; cs.forEach(f => f()); } };
}
const BCT = {
  async host(code, onConn) {
    const ch = new BroadcastChannel('dip-' + code), conns = {};
    ch.onmessage = ({ data: m }) => {
      if (m.to !== 'host') return;
      if (m.type === 'hello') { const c = mkBC(ch, 'host', m.from, m.meta); conns[m.from] = c; ch.postMessage({ type: 'welcome', from: 'host', to: m.from }); onConn(c); }
      else if (m.type === 'msg' && conns[m.from]) conns[m.from]._data(m.data);
      else if (m.type === 'bye' && conns[m.from]) { conns[m.from]._close(); delete conns[m.from]; }
    };
    addEventListener('pagehide', () => Object.keys(conns).forEach(id => ch.postMessage({ type: 'bye', from: 'host', to: id })));
    return { close: () => { Object.keys(conns).forEach(id => ch.postMessage({ type: 'bye', from: 'host', to: id })); ch.close(); } };
  },
  join(code, meta) {
    return new Promise((res, rej) => {
      const ch = new BroadcastChannel('dip-' + code), id = 'g' + Math.random().toString(36).slice(2, 9);
      const c = mkBC(ch, id, 'host', meta); let ok = false;
      ch.onmessage = ({ data: m }) => { if (m.to !== id) return; if (m.type === 'welcome') { ok = true; res(c); } else if (m.type === 'msg') c._data(m.data); else if (m.type === 'bye') c._close(); };
      addEventListener('pagehide', () => c.close());
      ch.postMessage({ type: 'hello', from: id, to: 'host', meta });
      setTimeout(() => { if (!ok) { ch.close(); const e = new Error('peer-unavailable'); e.type = 'peer-unavailable'; rej(e); } }, 1500);
    });
  }
};
const T = USE_BC ? BCT : PJT;
const netErr = e => (e && e.message === 'nolib') ? 'Der Online-Modus braucht eine Internetverbindung zum Verbindungsdienst (PeerJS). In dieser Vorschau ist das blockiert – bitte die GitHub-Version öffnen.'
  : (e && (e.type === 'peer-unavailable')) ? 'Diesen Raum gibt es nicht (mehr). Stimmt der Code? Ist die Gastgeber:in noch online?'
  : (e && e.type === 'unavailable-id') ? 'Dieser Raum-Code ist gerade belegt.'
  : (e && e.message === 'timeout') ? 'Die Verbindung hat zu lange gedauert. Bitte nochmal auf „Beitreten“ tippen. Hilft das nicht: am Handy WLAN aus- oder einschalten (mobile Daten ↔ WLAN wechseln) und den Link im normalen Browser (Safari/Chrome) öffnen, nicht in WhatsApp.'
  : 'Verbindung fehlgeschlagen' + (e && e.type ? ` (${e.type})` : '') + '.';

/* ---------- client-side dialogs ---------- */
const veil = $('veil'), sheet = $('sheet');
function show(html) { sheet.innerHTML = html; veil.hidden = false; sheet.scrollTop = 0; }
function hide() { veil.hidden = true; sheet.innerHTML = ''; sheet.classList.remove('wide'); }
const cardBtn = (c, tag = '', i = '') => `<button class="card" data-i="${i}" data-cid="${c.id !== undefined ? c.id : ''}"><img src="${IMG(D[c.k].img)}" alt="${esc(D[c.k].n)}"></button>${tag ? `<span class="tag">${tag}</span>` : ''}`;
function dlg(spec) {
  return new Promise(res => {
    if (spec.t === 'choose') {
      show(`<h2>${spec.title}</h2><p>${spec.text}</p><div class="opts">${spec.items.map((it, i) => `<button data-i="${i}" ${it.dis ? 'disabled' : ''}>${esc(it.label)}</button>`).join('')}</div>${spec.cancel ? '<div class="row"><button data-x>Abbrechen</button></div>' : ''}`);
      sheet.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-x')) { hide(); res(null); } else if (b.dataset.i !== undefined) { hide(); res(+b.dataset.i); } };
    } else if (spec.t === 'pick') {
      let chosen = [];
      const draw = () => show(`<h2>${spec.title}</h2><p>${spec.text}</p><div class="opts">${spec.cards.map((c, i) => `<div style="text-align:center">${cardBtn(c, chosen.includes(i) ? '✓ ' + (chosen.indexOf(i) + 1) : ((spec.tags || [])[i] || ''), i).replace('class="card"', `class="card${chosen.includes(i) ? ' sel' : ''}"`)}<button class="zbtn" data-z="${IMG(D[c.k].img)}">🔍</button></div>`).join('')}</div>
        <div class="row">${spec.cancel ? '<button data-x>Abbrechen</button>' : ''}<button class="pri" data-ok ${chosen.length === spec.n ? '' : 'disabled'}>Bestätigen</button></div>`);
      draw();
      sheet.onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.hasAttribute('data-x')) { hide(); return res(null); }
        if (b.hasAttribute('data-ok')) { hide(); return res(chosen); }
        const i = +b.dataset.i; if (Number.isNaN(i)) return;
        chosen = chosen.includes(i) ? chosen.filter(x => x !== i) : chosen.length < spec.n ? [...chosen, i] : chosen; draw();
      };
    } else if (spec.t === 'role') {
      show(`<h2>${spec.title}</h2><div class="flip big" id="rflip"><img src="${RBACK}" alt=""><img class="f" src="${spec.img}" alt=""></div><p>Merk dir deine Rolle und verrate sie niemandem.</p><div class="row"><button class="pri" data-ok>Verstanden</button></div>`);
      setTimeout(() => { const r = $('rflip'); if (r) { r.classList.add('on'); SFX.card(); } }, FX(450));
      sheet.onclick = e => { if (e.target.closest('[data-ok]')) { hide(); res(true); } };
    } else {
      show(`<h2>${spec.title}</h2>${spec.html}<div class="row"><button class="pri" data-ok>${spec.btn || 'Weiter'}</button></div>`);
      sheet.onclick = e => { if (e.target.closest('[data-ok]')) { hide(); res(true); } };
    }
  });
}
const localInfo = (title, html, btn) => dlg({ t: 'info', title, html, btn });
function pickAvatar(cur, name) {
  return new Promise(res => {
    show(`<h2>Bild für ${esc(name || 'dich')}</h2><div class="avgrid">${AVS.map(a => `<button data-a="${a}" ${cur === a ? 'style="border-color:var(--gold);box-shadow:0 0 0 2px var(--gold)"' : ''}><div class="av"><img src="img/av/${a}.png" alt=""></div>${AVNAME[a] || a[0].toUpperCase() + a.slice(1)}</button>`).join('')}</div><div class="row"><button data-x>Abbrechen</button></div>`);
    sheet.onclick = ev => { const t = ev.target.closest('button'); if (!t) return; hide(); res(t.dataset.a || null); };
  });
}

/* ---------- engine-side prompts: routed to the right player ---------- */
const PEND = {}; let askSeq = 0;
const who = () => S.turn;
function ask(pi, spec) {
  if (MODE !== 'host' || pi === ME) return dlg(spec);
  return new Promise(res => { const id = ++askSeq; PEND[id] = { pi, spec, res }; sendTo(pi, { t: 'ask', id, spec }); });
}
async function choose(title, text, items, cancel = true, pi) {
  if (pi === undefined) pi = who();
  const spec = { t: 'choose', title, text, items: items.map(i => ({ label: i.label, dis: !!i.dis })), cancel };
  for (let tries = 0; tries < 5; tries++) {
    const r = await ask(pi, spec);
    if ((r === null || r === undefined) && cancel) return null;
    if (Number.isInteger(r) && r >= 0 && r < items.length && !items[r].dis) return items[r].value;
  }
  if (cancel) return null; const ok = items.find(i => !i.dis); return ok ? ok.value : null;
}
async function pickCards(title, text, cards, n, cancel = false, tags = []) {
  const spec = { t: 'pick', title, text, cards: cards.map(c => ({ id: c.id, k: c.k })), n, cancel, tags };
  const valid = r => Array.isArray(r) && r.length === n && new Set(r).size === n && r.every(i => Number.isInteger(i) && i >= 0 && i < cards.length);
  for (let tries = 0; tries < 5; tries++) {
    const r = await ask(who(), spec);
    if (!r && cancel) return null;
    if (valid(r)) return r.map(i => cards[i]);
  }
  return cancel ? null : cards.slice(0, n);
}
const info = (title, html, btn = 'Weiter') => ask(who(), { t: 'info', title, html, btn });
const choosePlayer = (title, text, list, cancel = true) => S && (S.duel || S.coop) && list.length === 1 ? Promise.resolve(list[0]) : choose(title, text, list.map(p => ({ label: p.name, value: p })), cancel);
const claimAsk = async () => { const v = await choose('Was sagst du an?', 'Die Karte kommt verdeckt in die Diss. Du darfst lügen – oder gar nichts sagen. Mit „Abbrechen“ bleibt die Karte auf deiner Hand.', [...[1, 0, -2].map(v => ({ label: fmt(v), value: v })), { label: 'Nichts sagen', value: 'x' }], true); if (v === null) return undefined; return v === 'x' ? null : v; };
const cl = v => v === null ? '?' : fmt(v);
const idx = p => S.players.indexOf(p);

/* ---------- effects: played on every screen ---------- */
let fxQ = Promise.resolve();
function fx(name, a = {}) {
  if (MODE === 'host') {
    const own = a.from && typeof a.from === 'object' && a.from.cid !== undefined ? a.from.h : null;
    if (own === null) bcast({ t: 'fx', name, a });
    else { const plain = { ...a, from: { h: a.from.h } }; Object.entries(NET.byToken).forEach(([tok, c]) => { const pi = S ? S.players.findIndex(q => q.token === tok) : -1; c.send({ t: 'fx', name, a: pi === own ? a : plain }); }); }
  }
  return playFx(name, a);
}
function playFx(name, a) { const f = FXP[name]; return f ? f(a).catch(e => console.warn(e)) : Promise.resolve(); }
const PV = i => (VW && VW.players[i]) || { name: '?', av: 'gast' };
function refEl(r) {
  if (!r || !VW) return null;
  if (r.pile) return $(r.pile);
  const i = r.h !== undefined ? r.h : r.p;
  if (r.h !== undefined && i === VW.v) { const e = document.querySelector(`.hand .card[data-cid="${r.cid}"]`); if (e) return e; }
  if (i === VW.v) return $('meWho');
  return document.querySelector(`.seat[data-pi="${i}"] .av`);
}
function toast(text, ms = 3200) { const box = $('toasts'); if (!box) return; const d = document.createElement('div'); d.className = 'toast'; d.textContent = text; box.appendChild(d); setTimeout(() => d.remove(), ms); }
const hdOf = src => /^img\/[^/]+\.jpg$/.test(src) && !/buero|9[789]_/.test(src) ? src.replace('img/', 'img/hd/') : src;
function zoom(src) {
  const z = document.createElement('div'); z.id = 'zoom';
  z.innerHTML = `<img src="${esc(hdOf(src))}" alt=""><p>Tippen zum Schließen</p>`;
  z.querySelector('img').onerror = function () { this.onerror = null; this.src = src; };
  z.onclick = () => z.remove(); document.body.appendChild(z);
}
document.addEventListener('click', e => {
  const zb = e.target.closest('[data-z]');
  if (zb) { e.stopPropagation(); e.preventDefault(); return zoom(zb.dataset.z); }
  const im = e.target.closest('#sheet div.card img, #sheet .cimg, #sheet .flip.big.on .f, #fx .showcard img');
  if (im && !im.closest('button')) { e.stopPropagation(); e.preventDefault(); zoom(im.getAttribute('src')); }
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const z = $('zoom'); if (z) z.remove(); } });
function startSnake(stack, ev) {
  if (FASTM || !stack || !VW) return;
  const id = stack.id, N = Math.min(120, { pDraw: VW.draw, pDiss: VW.thesis, pAbl: VW.discard }[id] || 0);
  if (!N) return;
  ev.preventDefault();
  const r = stack.getBoundingClientRect(), w = r.width, hh = r.height, home = { x: r.left, y: r.top }, gap = Math.max(14, w * .3);
  const mark = () => { const s = document.getElementById(id); if (s) s.classList.add('snaking'); };
  mark();
  const parts = Array.from({ length: N }, (_, i) => { const im = document.createElement('img'); im.src = BACK; im.className = 'snake'; Object.assign(im.style, { width: w + 'px', height: hh + 'px', zIndex: 230 - Math.min(i, 200) }); im.style.transform = `translate(${home.x}px,${home.y}px)`; document.body.appendChild(im); return { el: im }; });
  let px = ev.clientX - w / 2, py = ev.clientY - hh / 2, hx = home.x, hy = home.y, alive = true, last = 0;
  const trail = [{ x: home.x, y: home.y }];
  SFX.riffle();
  let travel = 0, lx = ev.clientX, ly = ev.clientY;
  const move = e => { const dd = Math.hypot(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY; travel += dd; px = e.clientX - w / 2; py = e.clientY - hh / 2;
    const now = performance.now(); if (travel > gap * 1.6 && now - last > 38) { const sp = Math.min(3, travel / Math.max(16, now - last)); travel = 0; last = now; SFX.flick(.8 + sp * .18 + Math.random() * .06, .45 + sp * .12); } };
  const tick = () => {
    if (!alive) return;
    mark();
    hx += (px - hx) * .5; hy += (py - hy) * .5;
    const h0 = trail[trail.length - 1]; if (Math.hypot(hx - h0.x, hy - h0.y) > 2) { trail.push({ x: hx, y: hy }); if (trail.length > 6000) trail.splice(0, trail.length - 6000); }
    // walk back along the trail, placing card i at arc length i*gap behind the head
    let j = trail.length - 1, acc = 0, need = 0, i = 0;
    const put = (x, y, a) => { parts[i].el.style.transform = `translate(${x}px,${y}px) rotate(${a}deg)`; i++; need = i * gap; };
    while (i < N && j > 0) {
      const p = trail[j], q = trail[j - 1], seg = Math.hypot(p.x - q.x, p.y - q.y), ang = Math.max(-40, Math.min(40, Math.atan2(p.y - q.y, p.x - q.x) * 180 / Math.PI * .25));
      while (i < N && acc + seg >= need) { const t = seg ? (need - acc) / seg : 0; put(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t, ang); }
      acc += seg; j--;
    }
    while (i < N) put(trail[0].x, trail[0].y, 0); // the rest still lies on the pile and unspools from there
    requestAnimationFrame(tick);
  };
  const end = () => {
    alive = false; removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end);
    const st = Math.min(45, 900 / N);
    parts.forEach((p, i) => { p.el.style.transition = `transform ${380 + i * st}ms cubic-bezier(.5,0,.3,1)`; requestAnimationFrame(() => { p.el.style.transform = `translate(${home.x}px,${home.y}px) rotate(0deg)`; }); setTimeout(() => p.el.remove(), 420 + i * st + 60); });
    const done = 420 + N * st;
    SFX.cascade(N, st); setTimeout(() => { const s = document.getElementById(id); if (s) s.classList.remove('snaking'); }, done);
  };
  addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  requestAnimationFrame(tick);
}
document.addEventListener('pointerdown', e => { const s = e.target.closest('#app .stack'); if (s && !e.target.closest('button')) startSnake(s, e); });
setInterval(() => {
  if (FASTM || document.hidden) return;
  document.querySelectorAll('.av:not(.emo-on) img').forEach(im => {
    if (Math.random() > .07) return;
    const s = im.getAttribute('src') || ''; const m = s.match(/^img\/av\/([a-z0-9]+)\.png$/); if (!m || m[1] === 'gast') return;
    im.setAttribute('src', `img/av/${m[1]}__blink.png`); setTimeout(() => { if (im.getAttribute('src') === `img/av/${m[1]}__blink.png`) im.setAttribute('src', s); }, 150);
  });
}, 600);
/* ---------- toys: coffee, alarm clock, chefs walking by ---------- */
const WALKERS = {
  w1: { n: 'Rainer', chef: 1, l: ['Ich schau nur mal kurz rein …', 'Danach mache ich einen Mittagsschlaf.', 'Na, wie läuft die Diss?', 'Hier fehlt noch \\cite{mein Buch}!', 'Steht doch alles im Buch.'] },
  w2: { n: 'Magnus', chef: 1, l: ['Habt ihr kurz 5 Minuten?', 'Rot ist eine sehr schöne Farbe.', 'Ich sehe was, was du nicht geschrieben hast.', 'Version 17 ist fast gut.'] },
  w3: { n: 'Norbert', chef: 1, l: ['Ich schau ganz genau hin. 👀', 'Was habt ihr denn heute schon aufgeschrieben?', 'Interessant …', 'Klopf, klopf.'] },
  w4: { n: 'Matheo', chef: 1, l: ['Na, wieder fleißig?', 'Ich hab da mal eine kurze Frage …', 'Wo ist eigentlich mein Kaffee?'] },
  w5: { n: 'Hanni', chef: 1, l: ['Das Papier ist schon wieder alle!', 'Wer hat den Drucker kaputt gemacht?', 'Die Formulare bitte bis gestern!'] },
  w6: { n: 'Nanni', l: ['Ich geh kurz bouldern.', 'Normale Spannbäume sind auch nur Bäume.', 'Wer kommt mit in die Mensa?'] },
  w7: { n: 'Rico', l: ['Bin im Meeting!', 'Ich hab da einen Plan …', 'Schach. Ich meine: matt.'] },
  w8: { n: 'Leon', l: ['Hab ein Paper gelesen. Gründlich.', 'Ich bin 100 % Pirat!', 'Spieltheorie sagt: Lügen lohnt sich.'] },
  w9: { n: 'Hugo', l: ['Ich bin krank. Wirklich. Ehrlich.', 'Wer spielt ’ne Runde Dudo?', 'def tangles(G, k): …'] },
  w10: { n: 'Matéo', l: ['Hola, soy profesional.', 'Ich bin gleich auf Dienstreise.', '„Perro pequeño“ heißt …?!'] },
  w11: { n: 'Simon', l: ['Der Doktorhut passt schon mal.', 'Was machen Piraten mit π? Pi-raten!', 'Hätte ein Calzo sein können.'] },
  w12: { n: 'Mona', l: ['Kids Dinner heute?', 'Psst … habt ihr das gehört?', 'Wer hat meinen Tee getrunken?'] },
  w13: { n: 'Finn', l: ['Hat jemand meinen Kaffee gesehen?', 'Mensa in 5?', 'Ich muss nur noch kurz was beweisen.'] },
  w14: { n: 'Jasper', l: ['Ich hab mal die KI gefragt.', 'Ich nehm die kürzere Schlange.', 'WOR KI HARDER'] },
  w15: { n: 'Jesus', l: ['Ich hab schon wieder ein Paper.', 'Big brain move.', 'Hab’s mir im Kopf schon bewiesen.'] },
  w16: { n: 'Clemens', l: ['Hmm. Stimmt sogar.', 'Ich prüf das mal kurz.', 'Wer hat den Beweis geschrieben?'] },
  w17: { n: 'Isa', l: ['Unbefristet. Ich hab Zeit.', 'Tiefenentspannt.', 'Eure Regeln, nicht meine.'] },
  w18: { n: 'Matteo', l: ['*raschel*', 'Zusammenhängend, kreisfrei.', 'Ich wachse noch.'] }
};
const KL = {
  run: ['Bin zu spät zum Talk!', 'Die Mensa macht gleich zu!', 'Der Drucker brennt!', 'Deadline in 5 Minuten!'],
  phone: ['Ja … ja … nein … ja.', 'Ich bin gerade im Büro, ja!', 'Kann ich zurückrufen?', 'Nein, die Diss ist noch nicht fertig, Mama.'],
  coffee: ['Erstmal Kaffee.', 'Das ist schon der fünfte heute.', 'Kaffee ist auch eine Methode.'],
  sneak: ['Psst … 🤫', 'Ich bin gar nicht da.', 'Nur kurz gucken …'],
  wave: ['Hallo zusammen! 👋', 'Na, ihr? 👋', 'Schönen Feierabend! 👋'],
  chase: ['Die KI will mit mir reden!', 'Ich hab sie nur was gefragt!', 'Hilfeee!'],
  group: ['Mensa!', 'Kickern?', 'Kaffeeküche, jetzt!', 'Wer kommt mit?']
};
const WLINE = (who, li, k) => li === 99 ? 'Ihr seid ja noch da?!' : li === 98 ? 'Oh, Kuchen! 😋' : KL[k] ? KL[k][li % KL[k].length] : (WALKERS[who].l[li % WALKERS[who].l.length] || '');
const WKINDS = ['walk', 'pair', 'peek', 'nap', 'stack', 'tree', 'steal', 'run', 'phone', 'coffee', 'sneak', 'wave', 'chase', 'group'];
let TIMER = null;
const toysHtml = () => MODE === 'local' && !S ? '' : `<button type="button" class="toy" data-toy="coffee" title="Kaffee trinken" aria-label="Kaffee trinken"><svg class="mug" viewBox="0 0 56 52"><ellipse cx="26" cy="45" rx="22" ry="5" fill="#e9e2d2" stroke="#b9ab8e" stroke-width="1.2"/><path d="M38 21c9-1 10 13 0 13" fill="none" stroke="#b9ab8e" stroke-width="6.5" stroke-linecap="round"/><path d="M38 21c9-1 10 13 0 13" fill="none" stroke="#fffdf7" stroke-width="3.8" stroke-linecap="round"/><path d="M11 16h30v17a9 9 0 0 1-9 9H20a9 9 0 0 1-9-9z" fill="#fffdf7" stroke="#b9ab8e" stroke-width="1.4"/><path d="M13 18h3v15a7 7 0 0 0 3 5.6" fill="none" stroke="#fff" stroke-width="2" opacity=".9"/><ellipse cx="26" cy="16" rx="15" ry="3.6" fill="#5b3418" stroke="#b9ab8e" stroke-width="1.4"/><ellipse cx="23" cy="15.4" rx="5" ry="1.1" fill="#8a5a33" opacity=".7"/><text x="26" y="33" text-anchor="middle" font-family="LM,serif" font-size="12" font-weight="700" fill="#c99a5c">∀</text></svg><span class="steam"><i></i><i></i><i></i></span></button><button type="button" class="toy tbtn" data-toy="timer" title="1-Minuten-Wecker für die Person am Zug" aria-label="Wecker stellen"><svg class="clock" viewBox="0 0 56 56"><path d="M8 17a9 9 0 0 1 13-11z" fill="#c8102e" stroke="#7a0a1c" stroke-width="1.4"/><path d="M48 17a9 9 0 0 0-13-11z" fill="#c8102e" stroke="#7a0a1c" stroke-width="1.4"/><path d="M15 9l6 4M41 9l-6 4" stroke="#7a0a1c" stroke-width="1.6"/><path d="M28 6v4" stroke="#7a0a1c" stroke-width="2.4" stroke-linecap="round"/><path d="M16 46l-4 6M40 46l4 6" stroke="#5a0816" stroke-width="3" stroke-linecap="round"/><circle cx="28" cy="30" r="18" fill="#c8102e" stroke="#7a0a1c" stroke-width="1.4"/><circle cx="28" cy="30" r="14" fill="#fffdf7" stroke="#e7d9bd" stroke-width="1"/><g stroke="#22180a" stroke-width="1.4" stroke-linecap="round"><path d="M28 18.5v2.4M39.5 30h-2.4M28 41.5v-2.4M16.5 30h2.4"/></g><path d="M28 30l-5-5" stroke="#22180a" stroke-width="2" stroke-linecap="round"/><path class="hand" d="M28 31.5V19.5" stroke="#c8102e" stroke-width="1.4" stroke-linecap="round"/><circle cx="28" cy="30" r="1.8" fill="#22180a"/><ellipse cx="21" cy="21" rx="4" ry="2" fill="#fff" opacity=".5" transform="rotate(-35 21 21)"/></svg><span class="tleft"></span></button>`;
function toyClick(kind) {
  if (kind === 'coffee') { if (MODE === 'guest') { if (NET.conn) NET.conn.send({ t: 'coffee' }); } else hostCoffee(MODE === 'host' ? ME : (S ? S.turn : -1)); }
  if (kind === 'timer') { if (MODE === 'guest') { if (NET.conn) NET.conn.send({ t: 'timer' }); } else hostTimer(MODE === 'host' ? ME : (S ? S.turn : -1)); }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-toy]'); if (b) toyClick(b.dataset.toy); });
let lastCoffee = 0;
function hostCoffee(pi) { if (Date.now() - lastCoffee < 1500) return; lastCoffee = Date.now(); stI('coffee', pi); if (MODE === 'host') bcast({ t: 'coffee', pi }); playCoffee(pi); }
function playCoffee(pi) {
  document.querySelectorAll('.toy[data-toy="coffee"]').forEach(b => { b.classList.remove('sip'); void b.offsetWidth; b.classList.add('sip'); });
  SFX.slurp(); const q = VW && VW.players[pi]; if (q) toast(`☕ ${q.name} holt sich erstmal einen Kaffee.`, 2600);
}
function hostTimer(pi) {
  if (!S || S.phase !== 'play' || S.winner || NET.timer) return;
  stI('timer', pi); const tn = S.turnNo; NET.timer = { tn, to: setTimeout(() => { const t = NET.timer; NET.timer = null; if (!S || S.turnNo !== tn || S.acted || S.busy || S.winner) return stopTimerAll(); stI('alarm', S.turn); if (MODE === 'host') bcast({ t: 'alarm', pi: S.turn }); playAlarm(S.turn); }, FX(60000)) };
  if (MODE === 'host') bcast({ t: 'timer', ms: 60000, pi }); playTimer(60000, pi);
}
function stopTimerAll() { if (NET.timer) { clearTimeout(NET.timer.to); NET.timer = null; } if (MODE === 'host') bcast({ t: 'timer', ms: 0 }); playTimer(0); }
function playTimer(ms, pi) {
  TIMER = ms > 0 ? Date.now() + ms : null;
  if (ms > 0) { SFX.tick(); const q = VW && VW.players[pi]; toast(`⏰ ${q ? q.name : 'Jemand'} hat den Wecker gestellt: noch 1 Minute!`, 2600); }
  updTimer();
}
function updTimer() {
  const left = TIMER ? Math.max(0, Math.ceil((TIMER - Date.now()) / 1000)) : 0;
  document.querySelectorAll('.tbtn').forEach(b => { b.classList.toggle('running', !!TIMER); const s = b.querySelector('.tleft'); if (s) s.textContent = TIMER ? left : ''; const hd = b.querySelector('.hand'); if (hd) hd.style.transform = `rotate(${TIMER ? (60 - left) * 6 : 0}deg)`; });
}
setInterval(() => { if (TIMER) { if (Date.now() > TIMER + 4000) TIMER = null; updTimer(); } }, 250);
function playAlarm(pi) {
  TIMER = null; updTimer(); SFX.alarm();
  const q = VW && VW.players[pi];
  const d = document.createElement('div'); d.id = 'alarmpop'; d.innerHTML = `<div>⏰</div><b>${q ? esc(q.name) : ''}, die Zeit ist um!</b>`; document.body.appendChild(d); setTimeout(() => d.remove(), 3000);
  try { navigator.vibrate && navigator.vibrate([200, 100, 200, 100, 200]); } catch (e) {}
}
const stI = (key, pi) => { if (!S || !Number.isInteger(pi) || pi < 0 || pi >= S.players.length) return; S.st = S.st || {}; S.st[key] = S.st[key] || []; S.st[key][pi] = (S.st[key][pi] || 0) + 1; };
/* cake */
let cakeT = null;
function scheduleCake() {
  clearTimeout(cakeT);
  cakeT = setTimeout(() => {
    if (S && S.phase === 'play' && !S.winner && (MODE === 'host' || MODE === 'local') && !S.cakeOn) {
      S.cakeOn = true; if (MODE === 'host') bcast({ t: 'cake' }); playCake();
      setTimeout(() => { if (S && S.cakeOn) { S.cakeOn = false; const keys = Object.keys(WALKERS), who = keys[Math.floor(Math.random() * keys.length)]; if (MODE === 'host') bcast({ t: 'cakegone', who }); playCakeGone(who); } }, 75000);
    }
    if (S && !S.winner) scheduleCake();
  }, FASTM ? 999999 : 240000 + Math.random() * 360000);
}
function hostCakeClaim(pi) {
  if (!S || !S.cakeOn || pi < 0 || !S.players[pi]) return;
  S.cakeOn = false; stI('cake', pi); if (MODE === 'host') bcast({ t: 'cakewin', pi }); playCakeWin(pi); sync(MODE === 'local'); render();
}
function playCake() {
  if (document.getElementById('cake')) return;
  // quietly appears somewhere on the table – no banner, no sound. Whoever notices it first gets it.
  const d = document.createElement('button'); d.type = 'button'; d.id = 'cake'; d.title = 'Kuchen!'; d.setAttribute('aria-label', 'Kuchen'); d.textContent = '🍰';
  const rx = Math.random() < .5 ? .26 + Math.random() * .12 : .62 + Math.random() * .12, ry = .3 + Math.random() * .45;
  const place = () => { if (!d.isConnected) return clearInterval(iv); const f = document.querySelector('#app .felt') || document.querySelector('#app .mpiles'); if (!f) { d.style.display = 'none'; return; }
    const r = f.getBoundingClientRect(); d.style.display = ''; d.style.left = (r.left + r.width * (f.classList.contains('felt') ? rx : .3 + rx * .5)) + 'px'; d.style.top = (r.top + r.height * (f.classList.contains('felt') ? ry : .55)) + 'px'; };
  const iv = setInterval(place, 400);
  d.onclick = () => { if (MODE === 'guest') { if (NET.conn) NET.conn.send({ t: 'cake' }); } else hostCakeClaim(MODE === 'host' ? ME : (S ? S.turn : -1)); };
  document.body.appendChild(d); place();
}
function playCakeGone(who) { if (WALKERS[who] && !document.querySelector('.walker')) { playWalk(who, 98, 'steal'); setTimeout(() => { const c = $('cake'); if (c) c.remove(); SFX.pop(); toast(`🍰 Zu langsam – ${WALKERS[who].n} hat den Kuchen geklaut!`, 3200); }, 2300); } else { const c = $('cake'); if (c) c.remove(); toast('🍰 Zu langsam – Rainer hat den Kuchen gegessen.', 3000); } }
function playCakeWin(pi) { const c = $('cake'); if (c) c.remove(); const q = VW && VW.players[pi]; SFX.chomp ? SFX.chomp() : SFX.pop(); toast(`🍰 ${q ? q.name : 'Jemand'} hat sich das Stück Kuchen geschnappt!`, 3200); }
/* paper plane & paper ball */
const PLANE = '<svg viewBox="0 0 24 24" class="pp"><path d="M2 11.5 22 3l-6.5 18-3.8-7.2z" fill="#fff" stroke="#9a8a70" stroke-width=".9" stroke-linejoin="round"/><path d="M22 3 11.7 13.8l.9 6.6" fill="none" stroke="#9a8a70" stroke-width=".9"/></svg>';
const BALL = '<svg viewBox="0 0 24 24" class="pp"><path d="M12 2.5 17 4l3.6 4.2.9 5-2 4.8-4.3 3.2-5 .3-4.6-2.6L3 14.1l.4-5.2L6.6 4.6z" fill="#fbf8f0" stroke="#9a8a70" stroke-width=".9" stroke-linejoin="round"/><path d="M7 6.5l4 3.2 5-2.2M11 9.7l.6 5.4-4.4 2.1M11.6 15.1l5.6 1.8M16 7.5l2.6 4.3M6 11.2l5-1.5" fill="none" stroke="#b3a487" stroke-width=".8"/></svg>';
const NCOL = ['#1d1d1f', '#c8102e', '#1f5fbf', '#1d7a3a'], NW = [4, 10];
function drawStrokes(ctx, st, W, H, upto) {
  const sc = W / 1000; let left = upto === undefined ? Infinity : upto;
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const s of st) { if (left <= 0) break; const c = s[0], w = s[1], n = (s.length - 2) / 2;
    ctx.strokeStyle = NCOL[c] || NCOL[0]; ctx.lineWidth = NW[w] * sc * 1.6; ctx.beginPath(); ctx.moveTo(s[2] * sc, s[3] * H / 750);
    if (n === 1) ctx.lineTo(s[2] * sc + .1, s[3] * H / 750);
    for (let k = 1; k < n && left > 0; k++, left--) ctx.lineTo(s[2 + k * 2] * sc, s[3 + k * 2] * H / 750);
    ctx.stroke(); left--; }
}
function noteThumb(st) { const c = document.createElement('canvas'); c.width = 240; c.height = 180; const x = c.getContext('2d'); x.fillStyle = '#fffdf7'; x.fillRect(0, 0, 240, 180); drawStrokes(x, st, 240, 180); return c.toDataURL('image/png'); }
let PAD = null;
function openPad(to) {
  if (!VW || VW.phase !== 'play' || MODE === 'local') { toast('✉️ Zettel kann man erst im laufenden Online-Spiel werfen.', 2600); return; }
  closePad();
  const ps = VW.players.map((q, i) => [q, i]).filter(([q, i]) => i !== ME && !q.off);
  const d = document.createElement('div'); d.id = 'pad';
  d.innerHTML = `<div class="padbox"><div class="padhead"><b>✏️ Zettel an</b><div class="padto">${ps.map(([q, i]) => `<button type="button" data-pto="${i}">${avHtml(q.av, q.name)}<span>${esc(q.name)}</span></button>`).join('')}</div><button type="button" class="padx" data-padx aria-label="Schließen">✕</button></div>
    <div class="padpaper"><canvas></canvas><div class="padhint">Hier mit Finger oder Maus zeichnen …<br><small>Alle sehen den Zettel im Chat – aber nur die Empfänger:in kriegt ihn ins Gesicht.</small></div></div>
    <div class="padtools">${NCOL.map((c, i) => `<button type="button" class="pcol ${i ? '' : 'on'}" data-pc="${i}" style="--c:${c}" aria-label="Farbe"></button>`).join('')}<button type="button" data-pw title="Stiftdicke">✏️ dünn</button><button type="button" data-pu title="Rückgängig">↶</button><button type="button" data-pclr title="Alles löschen">🗑</button></div>
    <div class="padsend"><button type="button" class="pri" data-ps="fly" disabled>${PLANE}<span>Flieger falten</span></button><button type="button" class="pri" data-ps="ball" disabled>${BALL}<span>Zerknüllen &amp; werfen</span></button></div></div>`;
  document.body.appendChild(d);
  const cv = d.querySelector('canvas'), ctx = cv.getContext('2d');
  PAD = { el: d, to: null, st: [], c: 0, w: 0, cv, ctx };
  const fit = () => { const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.width * .75 * dpr); redraw(); };
  const redraw = () => { ctx.clearRect(0, 0, cv.width, cv.height); drawStrokes(ctx, PAD.st, cv.width, cv.height); d.querySelector('.padhint').hidden = PAD.st.length > 0; upd(); };
  const upd = () => { const ok = PAD.to !== null && PAD.st.length > 0; d.querySelectorAll('[data-ps]').forEach(b => { b.disabled = !ok; }); d.querySelectorAll('[data-pto]').forEach(b => b.classList.toggle('on', +b.dataset.pto === PAD.to)); };
  PAD.redraw = redraw; PAD.upd = upd;
  requestAnimationFrame(fit);
  let cur = null, pts = 0;
  const pos = e => { const r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(1000, Math.round((e.clientX - r.left) / r.width * 1000))), Math.max(0, Math.min(750, Math.round((e.clientY - r.top) / r.width * 1000)))]; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); pts = PAD.st.reduce((a, s) => a + s.length, 0); if (pts > 7000 || PAD.st.length >= 300) { toast('Der Zettel ist voll! 📝', 1500); return; } cur = [PAD.c, PAD.w, ...pos(e)]; PAD.st.push(cur); redraw(); });
  cv.addEventListener('pointermove', e => { if (!cur) return; const [x, y] = pos(e), n = cur.length; if (Math.abs(x - cur[n - 2]) + Math.abs(y - cur[n - 1]) < 4 || pts + cur.length > 7800) return; cur.push(x, y); redraw(); });
  const up = () => { cur = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  if (Number.isInteger(to) && to !== ME && VW.players[to]) PAD.to = to; else if (ps.length === 1) PAD.to = ps[0][1];
  upd();
}
function closePad() { if (PAD) { PAD.el.remove(); PAD = null; } }
document.addEventListener('click', e => {
  if (!PAD) return; const t = e.target;
  if (t.closest('[data-padx]') || t === PAD.el) { closePad(); return; }
  const p = t.closest('[data-pto]'); if (p) { PAD.to = +p.dataset.pto; PAD.upd(); return; }
  const c = t.closest('[data-pc]'); if (c) { PAD.c = +c.dataset.pc; PAD.el.querySelectorAll('[data-pc]').forEach(b => b.classList.toggle('on', b === c)); return; }
  const w = t.closest('[data-pw]'); if (w) { PAD.w = 1 - PAD.w; w.textContent = PAD.w ? '🖍️ dick' : '✏️ dünn'; return; }
  if (t.closest('[data-pu]')) { PAD.st.pop(); PAD.redraw(); return; }
  if (t.closest('[data-pclr]')) { PAD.st = []; PAD.redraw(); return; }
  const s = t.closest('[data-ps]'); if (s && !s.disabled) { const kind = s.dataset.ps, to = PAD.to, d = PAD.st; closePad();
    if (MODE === 'guest') { if (NET.conn) NET.conn.send({ t: 'note', to, kind, d }); }
    else if (MODE === 'host') { const me = (S && S.players[ME]) || NET.lobby[0]; hostNote({ name: me.name, av: me.av }, ME, to, kind, d, null); } }
});
function hostNote(snd, from, to, kind, d, tok) {
  if (!S || S.phase !== 'play' || !Number.isInteger(to) || to < 0 || to >= S.players.length || to === from || !['fly', 'ball'].includes(kind)) return;
  const st = sStrokes(d); if (!st.length) return;
  const now = Date.now(); NET.lastNote = NET.lastNote || {}; if (now - (NET.lastNote[tok || 'host'] || 0) < 2500) return; NET.lastNote[tok || 'host'] = now;
  const m = { name: snd.name, av: snd.av, kind, from, d: st, ts: now };
  if (kind === 'ball') { stI('ball', from); stI('hit', to); } else stI('fly', from);
  bcast({ t: 'throw', from, to, kind }); playThrow(from, to, kind);
  if (to === ME) gotNote(m); else sendTo(to, { t: 'note', m });
  const ack = { ...m, toName: S.players[to].name };
  if (tok) { const c = NET.byToken[tok]; if (c) c.send({ t: 'noteack', m: ack }); } else sentNote(ack);
  // everyone else sees the drawing in the chat too – nothing is gatekept, only the jumpscare is personal
  Object.entries(NET.byToken).forEach(([t, c]) => { if (t !== tok && t !== S.players[to].token) c.send({ t: 'notepub', m: ack }); });
  if (tok && to !== ME) pubNote(ack);
}
const NOTES = [];
function logNote(m, label) { NOTES.push(m); addChat({ name: m.name, av: m.av, ts: m.ts, text: '', priv: label, img: noteThumb(m.d), nid: NOTES.length - 1 }, true); }
function gotNote(m) { logNote(m, (m.kind === 'ball' ? '🗞️' : '✈️') + ' an dich'); showNote(m, true); }
function pubNote(m) { logNote(m, (m.kind === 'ball' ? '🗞️' : '✈️') + ' an ' + (m.toName || '')); }
function sentNote(m) { logNote(m, (m.kind === 'ball' ? '🗞️' : '✈️') + ' an ' + (m.toName || '')); toast(m.kind === 'ball' ? `🗞️ Zettel an ${m.toName} geworfen!` : `✈️ Flieger an ${m.toName} ist unterwegs!`, 2200); }
document.addEventListener('click', e => { const t = e.target.closest('[data-nid]'); if (t && NOTES[+t.dataset.nid]) showNote(NOTES[+t.dataset.nid], false); });
async function showNote(m, scare) {
  const old = $('scare'); if (old) old.remove();
  const box = document.createElement('div'); box.id = 'scare'; document.body.appendChild(box);
  const ball = m.kind === 'ball';
  if (scare && !FASTM) {
    const src = m.from >= 0 ? avEls(m.from).find(e => e.getBoundingClientRect().width > 0) : null, r = src ? src.getBoundingClientRect() : { left: innerWidth - 60, top: innerHeight - 60, width: 0, height: 0 };
    const ob = document.createElement('div'); ob.className = 'scobj'; ob.innerHTML = ball ? BALL : PLANE; box.appendChild(ob);
    const x0 = r.left + r.width / 2 - 30, y0 = r.top + r.height / 2 - 30, x1 = innerWidth / 2 - 30, y1 = innerHeight / 2 - 30;
    SFX.whoosh();
    await new Promise(res => { ob.animate([{ transform: `translate(${x0}px,${y0}px) scale(.7) rotate(0deg)` }, { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 80}px) scale(2) rotate(${ball ? 400 : 20}deg)`, offset: .55 }, { transform: `translate(${x1}px,${y1}px) scale(${Math.max(innerWidth, innerHeight) / 34}) rotate(${ball ? 720 : -10}deg)` }], { duration: 750, easing: 'cubic-bezier(.6,0,.9,.6)', fill: 'forwards' }).onfinish = res; });
    SFX.scare(); box.classList.add('flash'); document.body.classList.add('shake'); setTimeout(() => document.body.classList.remove('shake'), 500);
    try { navigator.vibrate && navigator.vibrate(250); } catch (e) {}
    ob.remove();
  }
  const pp = document.createElement('div'); pp.className = 'notebig ' + (ball ? 'ball' : 'fly');
  pp.innerHTML = `<div class="nh">${avHtml(m.av, m.name)}<div><b>${esc(m.name)}</b><small>${ball ? 'hat dich mit einem Zettel abgeworfen!' : 'hat dir einen Papierflieger geschickt'}</small></div></div><canvas></canvas><div class="crease"></div><small class="nx">tippen zum Schließen</small>`;
  box.appendChild(pp); box.onclick = () => box.remove();
  const cv = pp.querySelector('canvas'); SFX.paper();
  await sleep(scare ? FX(650) : 0);
  if (!cv.isConnected) return;
  const rr = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(rr.width * dpr); cv.height = Math.round(rr.width * .75 * dpr);
  const ctx = cv.getContext('2d'), tot = m.d.reduce((a, s) => a + (s.length - 2) / 2 + 1, 0), dur = scare ? Math.min(2600, 500 + tot * 6) : 0, t0 = performance.now();
  const step = () => { if (!cv.isConnected) return; const k = dur ? Math.min(1, (performance.now() - t0) / dur) : 1; ctx.clearRect(0, 0, cv.width, cv.height); drawStrokes(ctx, m.d, cv.width, cv.height, Math.ceil(tot * k)); if (k < 1) requestAnimationFrame(step); };
  step();
  if (scare) setTimeout(() => box.remove(), 30000);
}
function playThrow(from, to, kind) {
  if (to === ME) return;
  const vis = els => els.find(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight; });
  const fe = from >= 0 ? vis(avEls(from)) : null, te = vis(avEls(to));
  const q = VW && VW.players, fn = from >= 0 && q && q[from] ? q[from].name : 'Jemand', tn = q && q[to] ? q[to].name : '';
  const hit = () => { if (kind === 'ball') { SFX.bonk(); const si = EMOTES.findIndex(e => e[1] === 'shock'); if (si >= 0) playReact(to, si); } else SFX.paper(); };
  if (FASTM || !te) { hit(); return; }
  const fr = fe ? fe.getBoundingClientRect() : { left: innerWidth - 80, top: innerHeight - 80, width: 0, height: 0 }, tr = te.getBoundingClientRect();
  const x0 = fr.left + fr.width / 2, y0 = fr.top + fr.height / 2, x1 = tr.left + tr.width / 2, y1 = tr.top + tr.height / 2;
  const cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - (kind === 'ball' ? 220 : 130);
  const el = document.createElement('div'); el.className = 'flyer ' + kind; el.innerHTML = kind === 'ball' ? BALL : PLANE; document.body.appendChild(el);
  const N = 24, kf = [];
  for (let i = 0; i <= N; i++) { const t = i / N, x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1 + (kind === 'fly' ? Math.sin(t * Math.PI * 3) * 14 : 0);
    const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy), ang = kind === 'ball' ? t * 900 : Math.atan2(dy, dx) * 180 / Math.PI + 30;
    kf.push({ transform: `translate(${x - 22}px,${y - 22}px) rotate(${ang}deg) scale(${kind === 'ball' ? 1 + Math.sin(t * Math.PI) * .5 : 1 + Math.sin(t * Math.PI) * .25})` }); }
  if (kind === 'fly') SFX.whoosh();
  el.animate(kf, { duration: kind === 'ball' ? 850 : 1500, easing: kind === 'ball' ? 'linear' : 'ease-in-out', fill: 'forwards' }).onfinish = () => {
    hit(); if (kind === 'ball') { el.animate([{ transform: kf[N].transform, opacity: 1 }, { transform: `translate(${x1 - 22 + 40}px,${y1 + 70}px) rotate(1100deg) scale(.8)`, opacity: 0 }], { duration: 600, easing: 'ease-in', fill: 'forwards' }).onfinish = () => el.remove(); }
    else setTimeout(() => el.remove(), 300); };
}
document.addEventListener('click', e => {
  const s = e.target.closest('#app .seat[data-pi]');
  if (s && MODE !== 'local' && VW && VW.phase === 'play') { const i = +s.dataset.pi; if (i === ME || (VW.players[i] && VW.players[i].off)) return; openPad(i); }
});
$('toBtn').onclick = () => openPad(null);
/* office clock & night */
let GT0 = null, NIGHTADD = 0, LAMP0 = null;
const DAYSTART = 16 * 60, CLOCKSPEED = 15; // Mitternacht nach 32 Minuten
const clockSvg = (h, m) => `<svg class="clki" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="#fffdf7" stroke="currentColor" stroke-width="1.6"/><path d="M10 10V5.5" transform="rotate(${(h % 12) * 30 + m / 2} 10 10)" stroke="#22180a" stroke-width="1.8" stroke-linecap="round"/><path d="M10 10V3.8" transform="rotate(${m * 6} 10 10)" stroke="#c8102e" stroke-width="1.2" stroke-linecap="round"/></svg>`;
function gameEl() { if (!document.querySelector('#app .felt, #app .mpiles')) return null; const t0 = MODE === 'guest' ? GT0 : S && S.t0; return t0 ? Date.now() - t0 + NIGHTADD : null; }
function updNight() {
  const el = gameEl(), n = $('night');
  if (el === null) { n.style.opacity = 0; document.body.classList.remove('lamp'); document.querySelectorAll('.clk').forEach(c => { c.innerHTML = ''; }); $('clockPill').hidden = true; return; }
  const m = DAYSTART + el / 60000 * CLOCKSPEED, hh = Math.floor(m / 60) % 24, mm = Math.floor(m % 60);
  const m5 = Math.floor(mm / 5) * 5, txt = `${clockSvg(hh, m5)}<span>Büro ${String(hh).padStart(2, '0')}:${String(m5).padStart(2, '0')}</span>`;
  document.querySelectorAll('.clk').forEach(c => { if (c.innerHTML !== txt) c.innerHTML = txt; c.title = 'Uhrzeit im Büro: 1 Spielminute = 15 Büro-Minuten. Ab 18 Uhr wird es dunkel, um Mitternacht geht die Lampe an.'; }); $('clockPill').hidden = false;
  const x = m / 60, al = x < 18 ? 0 : x < 21 ? (x - 18) / 3 * .5 : x < 24 ? .5 + (x - 21) / 3 * .22 : .72;
  n.style.opacity = al.toFixed(3);
  const lamp = x >= 24; document.body.classList.toggle('lamp', lamp);
  const key = MODE === 'guest' ? GT0 : S && S.t0;
  if (lamp && LAMP0 !== key) { LAMP0 = key; if (el < 60 * 60000 + NIGHTADD) { SFX.chime(); toast('🕛 Mitternacht im Büro. Die Schreibtischlampe geht an. 🦉', 4000); } }
}
setInterval(updNight, 1000);
let walkT = null;
const officeHour = () => { const el = gameEl(); return el === null ? 0 : (DAYSTART + el / 60000 * CLOCKSPEED) / 60; };
function pickWalk() {
  const keys = Object.keys(WALKERS), rnd = arr => arr[Math.floor(Math.random() * arr.length)], chefs = keys.filter(k => WALKERS[k].chef), phds = keys.filter(k => !WALKERS[k].chef);
  const W = [['walk', 24], ['pair', 9], ['peek', 7], ['nap', 6], ['stack', 6], ['tree', 5], ['run', 8], ['phone', 7], ['coffee', 6], ['sneak', 6], ['wave', 6], ['chase', 5], ['group', 5]];
  let r = Math.random() * W.reduce((s, x) => s + x[1], 0), k = 'walk'; for (const [n, w] of W) { if ((r -= w) < 0) { k = n; break; } }
  const who = k === 'nap' ? 'w1' : k === 'stack' ? 'w5' : k === 'tree' ? 'w18' : k === 'peek' ? (Math.random() < .5 ? 'w3' : rnd(chefs)) : k === 'sneak' ? rnd(chefs)
    : k === 'chase' ? (Math.random() < .6 ? 'w14' : rnd(phds)) : (k === 'run' || k === 'group') ? rnd(phds) : rnd(keys);
  const lineOf = w => KL[k] ? Math.floor(Math.random() * KL[k].length) : (WALKERS[w].chef && k === 'walk' && officeHour() >= 21 && Math.random() < .5) ? 99 : Math.floor(Math.random() * WALKERS[w].l.length);
  const other = pool => { let x; do { x = rnd(pool); } while (x === who); return x; };
  const who2 = k === 'pair' ? other(keys) : k === 'group' ? other(phds) : null;
  let who3 = null; if (k === 'group') { do { who3 = rnd(phds); } while (who3 === who || who3 === who2); }
  return { who, li: lineOf(who), k, who2, li2: who2 ? (k === 'pair' ? Math.floor(Math.random() * WALKERS[who2].l.length) : 0) : 0, who3 };
}
function scheduleWalk(first) {
  clearTimeout(walkT);
  walkT = setTimeout(() => {
    if (S && S.phase === 'play' && !S.winner && (MODE === 'host' || MODE === 'local')) { const w = pickWalk(); if (MODE === 'host') bcast({ t: 'walk', ...w }); playWalk(w.who, w.li, w.k, w.who2, w.li2, w.who3); }
    if (S && !S.winner) scheduleWalk(false);
  }, FASTM ? 999999 : (first ? 70000 + Math.random() * 60000 : 120000 + Math.random() * 180000));
}
function walkerEl(who, li, cls, dur, k) {
  const d = document.createElement('div'); d.className = 'walker ' + cls; d.dataset.who = who;
  d.innerHTML = `<div class="wb">${esc(WLINE(who, li, k))}</div><span class="wf"><img src="img/walk/${who}.png" alt=""></span>`;
  const rightEdge = (document.body.classList.contains('chatdock') && !document.body.classList.contains('chatoff') && !isMob()) ? ($('chat').getBoundingClientRect().width + 10) : 0;
  d.style.setProperty('--wend', (innerWidth - rightEdge + 40) + 'px'); d.style.setProperty('--dur', dur + 's');
  document.body.appendChild(d); setTimeout(() => d.remove(), dur * 1000 + 1900); return d;
}
// tap a walker: they either say something else or get startled and turn around (only on your own screen)
const STARTLE = ['Huch! 😳', 'Ich hab nix gesehen!', 'Oh – ihr seid ja auch da!', 'Ich war gar nicht hier.', 'Nicht kitzeln!'];
document.addEventListener('click', e => {
  const f = e.target.closest('.walker .wf'); if (!f) return;
  const d = f.closest('.walker'), who = d.dataset.who, wb = d.querySelector('.wb'); if (!WALKERS[who] || !wb) return;
  if (d._tapT && Date.now() - d._tapT < 700) return; d._tapT = Date.now();
  const startle = Math.random() < .5;
  if (startle) { d.classList.remove('startle'); void d.offsetWidth; d.classList.add('startle'); SFX.shock(); wb.textContent = STARTLE[Math.floor(Math.random() * STARTLE.length)]; }
  else { const ls = WALKERS[who].l, cur = wb.textContent; let t = cur; for (let i = 0; i < 6 && t === cur; i++) t = ls[Math.floor(Math.random() * ls.length)]; wb.textContent = t; SFX.pop(); }
  wb.style.animation = 'none'; wb.style.opacity = '1'; wb.style.transform = 'none';
  clearTimeout(d._hideT); d._hideT = setTimeout(() => { wb.style.transition = 'opacity .4s'; wb.style.opacity = '0'; }, 2600);
});
function playWalk(who, li, k, who2, li2, who3) {
  if (!WALKERS[who] || document.querySelector('.walker')) return;
  k = WKINDS.includes(k) ? k : 'walk';
  SFX.steps();
  if (k === 'run' || k === 'chase') { const d = walkerEl(who, li, 'k-walk k-run', k === 'chase' ? 4.6 : 3.6, k); if (k === 'chase') { const r = walkerEl(who, 0, 'k-walk k-run k-robot', 4.6, k); r.querySelector('.wf').innerHTML = '<span class="robot">🤖</span>'; r.querySelector('.wb').remove(); r.style.animationDelay = '.55s'; r.style.opacity = '0'; setTimeout(() => { r.style.opacity = '1'; }, 560); } return; }
  if (k === 'phone' || k === 'coffee') { const d = walkerEl(who, li, 'k-walk k-prop', 8, k); d.insertAdjacentHTML('beforeend', `<span class="prop ${k}">${k === 'phone' ? '📱' : '☕'}</span>`); return; }
  if (k === 'sneak') { walkerEl(who, li, 'k-walk k-sneak', 11, k); return; }
  if (k === 'wave') { const d = walkerEl(who, li, 'k-nap k-wave', 9, k); d.insertAdjacentHTML('beforeend', '<span class="hand">👋</span>'); return; }
  if (k === 'group') { [who, who2, who3].forEach((w, i) => { if (!WALKERS[w]) return; const d = walkerEl(w, li, 'k-walk', 9.5, k); d.style.animationDelay = (i * 1.15) + 's'; d.style.transform = 'translateX(-240px)'; const b = d.querySelector('.wb'); if (i !== 1) b.remove(); else b.style.animationDelay = '1.15s'; }); return; }
  if (k === 'walk' || k === 'steal') walkerEl(who, li, 'k-walk', 8);
  else if (k === 'pair') { walkerEl(who, li, 'k-walk', 9); if (WALKERS[who2]) { const b = walkerEl(who2, li2, 'k-back k-hi', 9); b.querySelector('.wb').style.animationDelay = '1.1s'; } }
  else if (k === 'peek') { const d = walkerEl(who, li, 'k-peek', 5.5); d.insertAdjacentHTML('beforeend', '<span class="mag">🔍</span>'); }
  else if (k === 'stack') { const d = walkerEl(who, li, 'k-walk k-stack', 9); d.insertAdjacentHTML('beforeend', '<span class="papers"><i></i><i></i><i></i><i></i><i></i><i></i></span>'); }
  else if (k === 'tree') { const d = walkerEl(who, li, 'k-walk k-tree', 14); let n = 0; const iv = setInterval(() => { if (!d.isConnected || ++n > 22) return clearInterval(iv); const r = d.querySelector('img').getBoundingClientRect(), lf = document.createElement('span'); lf.className = 'leaf'; lf.textContent = Math.random() < .5 ? '🍃' : '🍂'; lf.style.left = (r.left + r.width * (.3 + Math.random() * .4)) + 'px'; lf.style.top = (r.top + 20) + 'px'; document.body.appendChild(lf); setTimeout(() => lf.remove(), 2600); }, 600); }
  else if (k === 'nap') { const d = walkerEl(who, li, 'k-nap', 12), wb = d.querySelector('.wb');
    setTimeout(() => { d.classList.add('sleep'); wb.textContent = 'Zzz … 💤'; }, 2600);
    setTimeout(() => { d.classList.remove('sleep'); wb.textContent = 'Oh! Bin gar nicht eingeschlafen.'; }, 8200); }
}
function turnPop() {
  const t = document.createElement('div'); t.id = 'turnpop'; t.innerHTML = '<div>Du bist dran!</div>'; document.body.appendChild(t); setTimeout(() => t.remove(), 1900);
  try { navigator.vibrate && navigator.vibrate([120, 60, 120]); } catch (e) {}
}
const FXP = {
  async fly(a) { SFX.card(); await flyCard(refEl(a.from), refEl(a.to), a.img, a.ms || 520, a.rot); if (a.place) SFX.place(); },
  async shuffle(a) {
    fxShow(`<h2>Karten werden gemischt …</h2><div class="shuf">${Array.from({ length: 8 }, (_, i) => `<img src="${BACK}" alt="" style="animation-delay:${i * 0.03}s">`).join('')}</div><p>${a.total} Karten · ${a.np} Promovierende (angeblich)</p>`);
    SFX.shuffle(); await sleep(FX(1900)); fxHide();
  },
  async announce(a) {
    const p = PV(a.pi), claim = a.claim; SFX.ding();
    const cls = claim === null ? 'x' : claim > 0 ? 'p' : claim < 0 ? 'm' : 'z';
    fxShow(`${avOf(p)}<div class="who">${a.gto ? `${esc(p.name)} wichtelt ${a.gto} eine Karte zu 🎁 und sagt:` : `${esc(p.name)} schreibt${a.sunk ? ' ganz unten' : ''} in ${a.own ? 'die eigene' : 'die'} Diss${a.hid ? ' – offen' : ''}:`}</div>
      <div class="val ${cls}">${claim === null ? '… sagt nichts.' : fmt(claim)}</div>
      <div class="timer"><i style="animation-duration:${FX(5000)}ms"></i></div><p>${a.gto ? 'Gleich wird entschieden: annehmen oder zurückschieben?' : a.hid ? 'Offen für alle – zählt zu „bekannt“.' : 'Gut merken – die Ansage wird nirgends notiert.'} <span style="opacity:.7">(Tippen zum Überspringen)</span></p>`, 'ann');
    await tapOrWait(a.hid ? 2200 : 5000); fxHide();
  },
  async played(a) {
    if (MODE !== 'local' && a.pi === VW.v) return;
    const p = PV(a.pi); SFX.card();
    fxShow(`<div class="pshow">${avOf(p)}<div><div class="who">${esc(p.name)} spielt</div><h2>${esc(D[a.k].n)}</h2></div></div>
      <div class="showcard"><img src="${IMG(D[a.k].img)}" alt="${esc(D[a.k].n)}"></div>${a.text ? `<p class="ptext">${esc(a.text)}</p>` : ''}<p style="opacity:.7;font-size:14px">Tippen zum Weiterspielen · Karte antippen zum Vergrößern</p>`, 'play');
    await tapOrWait(a.ms || 3800); fxHide();
  },
  async toast(a) { toast(a.text); },
  async boss(a) {
    if (!a.who) return; SFX.steps();
    fxShow(`<div class="bossv"><img src="img/walk/${a.who}.png" alt=""><div class="bb">${esc(a.line || '')}</div></div>${a.k ? `<div class="card bosscard"><img src="${IMG(D[a.k].img)}" alt=""></div>` : a.hid ? `<div class="card bosscard"><img src="${BACK}" alt=""></div>` : ''}<p class="bosstext">${esc(a.text || '')}</p><p style="opacity:.7">(Tippen zum Überspringen)</p>`, 'boss');
    await tapOrWait(a.k || a.hid ? 3200 : 4200); fxHide();
  },
  async abm(a) {
    const tEl = refEl({ p: a.to }); SFX.card(); await flyCard(refEl(a.from) || $('pAbl'), tEl, IMG(D.abm.img), 600, 0);
    if (tEl && tEl.classList.contains('av')) { tEl.classList.remove('hit'); void tEl.offsetWidth; tEl.classList.add('hit'); }
    SFX.siren();
  },
  async bounce(a) {
    fxShow(`${avOf(PV(a.pi))}<h2>Gelber Schein!</h2><div class="stamp gold">Abgeprallt</div><p>Die Abmahnung fliegt zurück zu ${esc(PV(a.from).name)}.</p>`); SFX.bounce();
    await sleep(FX(2000)); fxHide();
  },
  async unkuendbar(a) {
    const p = PV(a.pi);
    fxShow(`${avOf(p)}<h2>${esc(p.name)} ist arbeitslos</h2><div class="stamp gold">Unkündbar</div><p>Kann nicht gefeuert werden – aber ab jetzt versinken alle Diss-Karten ganz unten.</p>`); SFX.stamp(); await tapOrWait(3000); fxHide();
  },
  async fired(a) {
    const p = PV(a.pi);
    fxShow(`${avOf(p)}<h2>${esc(p.name)}</h2><div id="fst"></div><div class="flip big" id="ffl" style="margin-top:16px;width:min(190px,45vw)"><img src="${RBACK}" alt=""><img class="f" src="${esc(a.img)}" alt=""></div><p id="frl" style="min-height:26px"></p>`);
    await sleep(FX(350)); $('fst').innerHTML = '<div class="stamp bad">Gefeuert!</div>'; SFX.stamp(); $('fxb').classList.add('shake');
    await sleep(FX(900)); $('ffl').classList.add('on'); SFX.card();
    await sleep(FX(500)); $('frl').innerHTML = `war <b style="color:var(--chalk)">${esc(a.rn).replace(/&amp;/g, '&')}</b>`;
    await tapOrWait(3200); fxHide();
  },
  async submit(a) {
    const th = a.cards, tg = a.target;
    fxShow(`<h2>Die Prüfungskommission tagt …</h2><p>${esc(PV(a.pi).name)} zeigt die Rolle (${a.rn}) und reicht ein.</p>
      <div class="rev">${th.map((t, i) => `<div class="flip" id="fl${i}"><img src="${BACK}" alt=""><img class="f" src="${IMG(D[t.k].img)}" alt=""></div>`).join('') || '<p>Die Diss ist … leer.</p>'}</div>
      <div class="count" id="cnt"><span>0</span><small> / ${tg}</small></div><div class="meter"><i id="mtr" style="width:0"></i></div><div class="verdict" id="vd"></div>`);
    await sleep(FX(1100));
    let run = 0; const step = Math.max(140, Math.min(650, 7000 / Math.max(1, th.length)));
    for (let i = 0; i < th.length; i++) {
      const t = th[i], v = val(t.k); $('fl' + i).classList.add('on'); SFX.card(); run += v;
      if (t.claim !== null && t.claim !== v) setTimeout(() => { const e = $('fl' + i); if (e) e.classList.add('lie'); }, FX(300));
      const c = $('cnt'); c.firstElementChild.textContent = fmt(run); c.style.color = run >= tg ? '#7fd88f' : run < 0 ? '#ff7b7b' : '';
      const m = $('mtr'); m.style.width = Math.max(0, Math.min(100, run / tg * 100)) + '%'; m.style.background = run >= tg ? '#7fd88f' : '';
      await sleep(FX(step));
    }
    await sleep(FX(700));
    const sum = a.sum, g = gradeOf(sum, tg);
    $('vd').innerHTML = a.ok ? `<div class="stamp ${g.top ? 'gold' : 'ok'}">${g.top ? 'Summa cum laude!' : 'Bestanden!'}</div><p class="grade">Note ${g.n} · <i>${g.t}</i></p><p style="margin:2px 0">${g.note}</p>`
      : `<div class="stamp bad">Durchgefallen</div><p style="font-size:20px;font-style:italic">${sum < 0 ? 'Note 5,0 – die Kommission vermutet Arbeitszeitbetrug.' : `Note 5,0 – es fehlen ${tg - sum} Punkte.`}</p>`;
    SFX.stamp();
    if (a.ok) { setTimeout(SFX.fanfare, FX(350)); confetti(['#f2c94c', '#7fd88f', '#f3efe6', '#6a1f3a'], g.top ? 5200 : 3200, g.top ? '🎓' : null); if (g.top) setTimeout(SFX.fanfare, FX(1500)); if (g.top > 1) setTimeout(() => confetti(['#f2c94c', '#ffffff'], 4000, '⭐'), FX(900)); }
    else { $('fxb').classList.add('shake'); setTimeout(SFX.fail, FX(400)); }
    await tapOrWait(4500); fxHide();
  },
  async end(a) {
    if (a.kind === 'fired') {
      fxShow(`<h2>Alle Arbeitszeitbetrüger:innen sind gefeuert!</h2><div id="vd" class="verdict"></div><p>Das Büro ist wieder ein Ort der Wissenschaft.</p>`);
      await sleep(FX(500)); $('vd').innerHTML = '<div class="stamp gold">Q.E.D.</div>'; SFX.stamp(); setTimeout(SFX.fanfare, FX(300)); confetti(['#f2c94c', '#7fd88f', '#f3efe6']);
    } else if (a.kind === 'nobody') {
      fxShow(`<div class="bigsym">¬∃</div><h2>Es gab gar keine:n Betrüger:in!</h2><div id="vd" class="verdict"></div><p>Ihr habt euch gegenseitig verdächtigt – und jemand Unschuldiges gefeuert.</p>`);
      SFX.doom(); await sleep(FX(1300)); $('vd').innerHTML = '<div class="stamp bad">Niemand gewinnt</div>'; SFX.stamp();
    } else if (a.kind === 'majority') {
      fxShow(`<div class="bigsym">∅</div><h2>Machtübernahme im Büro</h2><div id="vd" class="verdict"></div><p>Die Arbeitszeitbetrüger:innen sind nicht mehr in der Unterzahl. Die Kaffeemaschine gehört jetzt ihnen.</p>`);
      SFX.doom(); await sleep(FX(1300)); $('vd').innerHTML = '<div class="stamp bad">Überzahl</div>'; SFX.stamp();
    } else if (a.kind === 'deck') {
      fxShow(`<svg class="clock" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#f3efe6" stroke="#c99a5c" stroke-width="6"/>${Array.from({ length: 12 }, (_, i) => `<line x1="50" y1="11" x2="50" y2="17" stroke="#3a0f20" stroke-width="3" transform="rotate(${i * 30} 50 50)"/>`).join('')}<line class="hh" x1="50" y1="50" x2="50" y2="28" stroke="#3a0f20" stroke-width="5" stroke-linecap="round"/><line class="hm" x1="50" y1="50" x2="50" y2="16" stroke="#c8102e" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="#3a0f20"/></svg>
        <h2>Der Nachziehstapel ist leer</h2><div id="vd" class="verdict"></div><p>Die Promotionsstelle ist ausgelaufen. Leider.</p>`);
      SFX.clock(); await sleep(FX(1500)); $('vd').innerHTML = '<div class="stamp bad">Deadline verstrichen</div>'; SFX.stamp(); $('fxb').classList.add('shake');
    } else return;
    await tapOrWait(4200); fxHide();
  }
};

/* ---------- views: what each player is allowed to see ---------- */
const viewFor = v => ({
  v, players: S.players.map((q, i) => ({ name: q.name, av: q.av, fired: q.fired, sunk: q.sunk, n: q.hand.length, abm: q.abm.length, role: (q.fired || i === v) ? q.role : null, pers: i === v ? q.pers : null, off: MODE === 'host' && i !== ME && !NET.byToken[q.token] })),
  turn: S.turn, draw: S.draw.length, thesis: S.thesis.length, discard: S.discard.length, target: S.target, house: S.house, log: S.log.slice(0, 40),
  fireAt: S.fireAt || 3, acted: !!S.acted, busy: !!S.busy, phase: S.phase, over: !!S.winner, hand: v >= 0 && S.players[v] ? S.players[v].hand.map(c => ({ id: c.id, k: c.k })) : [],
  cakes: S.st && S.st.cake ? S.players.map((q, i) => S.st.cake[i] || 0) : [], el: S.t0 ? Date.now() - S.t0 : 0,
  coop: S.coop ? { boss: S.coop.boss, lvl: S.coop.lvl, known: S.thesis.reduce((s, e) => s + (!e.boss || e.open ? val(e.c.k) : 0), 0), unk: S.thesis.filter(e => e.boss && !e.open).length, soon: S.coop.acc + BRATE[S.coop.lvl] * (BOSS[S.coop.boss].rate || 1) >= 1 - 1e-9 } : null,
  duel: !!S.duel, dth: S.duel ? S.dth.map(d => ({ n: d.length, cs: d.reduce((s, e) => s + (e.claim || 0), 0) })) : null
});
function sync(hiddenLocal) {
  if (!S) return;
  if (MODE === 'host') { S.players.forEach((q, i) => { if (i !== ME) sendTo(i, { t: 'view', v: viewFor(i) }); }); const sv = Object.keys(NET.spect).length ? viewFor(-1) : null; Object.keys(NET.spect).forEach(t => { const c = NET.byToken[t]; if (c) c.send({ t: 'view', v: sv }); }); VW = viewFor(ME); }
  else VW = viewFor(hiddenLocal || S._hide ? -1 : S.turn);
  render();
}

/* ---------- local setup ---------- */
function mountCfg(getN, memFn) {
  const vals = {}; let lastN = null, memOff = false;
  const fillCfg = keepUser => { const n = getN(), cn = Math.max(1, Math.min(8, n)), mem = memOff ? {} : memFn(cn), nCh = cn !== lastN; lastN = cn; CFG_ITEMS.forEach(it => { if (!keepUser || it.dep || nCh || vals[it.k] === undefined) vals[it.k] = it.dep ? cfgDefault(it, cn) : (keepUser && mem[it.k] !== undefined ? mem[it.k] : cfgDefault(it, cn)); }); };
  const sum = () => {
    const n = getN(), deck = CFG_ITEMS.filter(it => D[it.k]).reduce((a, it) => a + vals[it.k], 0), warn = [];
    if (n >= 3 && vals.B >= n) warn.push('Es braucht mindestens eine:n Promovierende:n.');
    if (deck < n * vals.hand + 1) warn.push('Zu wenige Karten für alle Starthände.');
    if (vals.target > vals.q) warn.push('Das Ziel ist höher als alle Q.E.D.-Karten zusammen.');
    $('cfgSum').innerHTML = `Nachziehstapel: <b>${deck} Karten</b> · ${$('optCoop') && $('optCoop').checked ? (n === 1 ? 'solo gegen einen Chef' : 'zu zweit gemeinsam gegen einen Chef') : n === 2 ? 'zu zweit: 2 Rollen aus ∀ ∀ ∅, die dritte bleibt verdeckt – vielleicht gibt es gar keine:n Betrüger:in' : `${Math.max(0, n - vals.B)} Promovierende, ${vals.B} Betrüger:innen`}${warn.length ? '<br><span class="warn">' + warn.join(' ') + '</span>' : ''}`;
    $('kreativ').hidden = !(vals.kopf || vals.res);
    return !(n >= 3 && vals.B >= n);
  };
  const draw = () => {
    const n = getN();
    $('cfgBody').innerHTML = CFG.map(grp => `<h4>${grp.g}</h4><div class="cgrid">${grp.items.map(it => {
      const nm = it.n || D[it.k].n, im = D[it.k] ? `<img src="${IMG(D[it.k].img)}" alt="">` : '';
      const sub = it.sub || (it.dep ? `für ${n} Spieler:innen voreingestellt` : '');
      return `<div class="crow">${im}<span>${esc(nm)}${sub ? `<small>${esc(sub)}</small>` : ''}</span><span class="step"><button type="button" data-d="-1" data-k="${it.k}">−</button><input type="number" inputmode="numeric" min="0" data-k="${it.k}" value="${vals[it.k]}"><button type="button" data-d="1" data-k="${it.k}">+</button></span></div>`; }).join('')}</div>`).join('');
    sum();
  };
  const setV = (k, v) => { const it = CFG_ITEMS.find(x => x.k === k); vals[k] = Math.max(it.min || 0, Math.min(99, Math.round(+v || 0))); };
  $('cfgBody').onclick = e => { const b = e.target.closest('button[data-d]'); if (!b) return; setV(b.dataset.k, vals[b.dataset.k] + +b.dataset.d); b.parentNode.querySelector('input').value = vals[b.dataset.k]; sum(); };
  $('cfgBody').onchange = e => { const x = e.target.closest('input[data-k]'); if (!x) return; setV(x.dataset.k, x.value); x.value = vals[x.dataset.k]; sum(); };
  $('cfgReset').onclick = () => { memOff = true; try { const all = JSON.parse(localStorage.getItem('dip-cfg2')) || {}; delete all[Math.max(1, Math.min(8, getN()))]; localStorage.setItem('dip-cfg2', JSON.stringify(all)); } catch (e) {} fillCfg(false); draw(); };
  fillCfg(true); draw();
  return {
    vals, sum, refresh: () => { fillCfg(true); draw(); },
    kreativ: () => (vals.kopf || vals.res) ? [$('tJ').value.trim() || 'Eigene Aktion – gemeinsam festlegen.', $('tR').value.trim() || 'Eigene Aktion – gemeinsam festlegen.'] : null,
    apply: o => { Object.keys(o).forEach(k => { if (k in vals) vals[k] = o[k]; }); draw(); }, defaults: () => { fillCfg(false); draw(); },
    remember: () => { if ($('optDuel') && ($('optDuel').checked || $('optCoop').checked)) return; try { const m = {}; CFG_ITEMS.forEach(it => { if (!it.dep) m[it.k] = vals[it.k]; }); const all = JSON.parse(localStorage.getItem('dip-cfg2')) || {}; all[Math.max(1, Math.min(8, getN()))] = m; localStorage.setItem('dip-cfg2', JSON.stringify(all)); } catch (e) {} }
  };
}
function wireDuel(C, getN, online) {
  const upd = (nChanged) => { const n = getN(), solo = n === 1 && !online;
    $('duelRow').hidden = n !== 2; if (n !== 2) $('optDuel').checked = false;
    $('coopRow').hidden = n > 2; if (n > 2) $('optCoop').checked = false;
    if (solo) $('optCoop').checked = true; $('optCoop').disabled = solo;
    $('coopOpts').hidden = !$('optCoop').checked; $('optL').closest('label').hidden = n <= 2;
    if (nChanged && $('optCoop').checked) C.apply(COOP(n)); else if (nChanged && $('optDuel').checked) C.apply(DUEL); if (online && $('go')) drawGo(); };
  $('optDuel').onchange = () => { if ($('optDuel').checked) { $('optCoop').checked = false; $('coopOpts').hidden = true; C.apply(DUEL); } else C.defaults(); };
  $('optCoop').onchange = () => { $('coopOpts').hidden = !$('optCoop').checked; if ($('optCoop').checked) { $('optDuel').checked = false; C.apply(COOP(getN())); } else C.defaults(); if (online && $('go')) drawGo(); };
  if (online) $('coopBoss').onchange = () => { if ($('go')) drawGo(); };
  upd(); return () => upd(true);
}
const modeOf = n => ({ duel: n === 2 && $('optDuel').checked, coop: n <= 2 && $('optCoop').checked || n === 1, boss: $('coopBoss').value, lvl: $('coopLvl').value });
const cfgHtml = `<div id="coopRow" hidden class="coopbox"><label class="chk"><input type="checkbox" id="optCoop"> <b>Gemeinsam gegen die Chefs</b> – kooperativ: Ein Chef schmuggelt Karten in eure Diss</label>
    <div id="coopOpts" hidden class="coopopts"><label>Chef <select id="coopBoss"><option value="norbert">Norbert – legt offen hin (zum Reinkommen)</option><option value="rainer" selected>Rainer – schmuggelt verdeckt</option><option value="matheo">Matheo – klaut Handkarten</option><option value="magnus">Magnus – wirft Q.E.D.s weg</option></select></label>
    <label>Stufe <select id="coopLvl"><option value="schlaf">Mittagsschlaf (leicht)</option><option value="normal" selected>Normal</option><option value="kaffee">Kaffee getrunken (schwer)</option></select></label></div></div>
  <label class="chk" id="duelRow" hidden><input type="checkbox" id="optDuel"> <b>Duell-Modus</b> – jede:r schreibt eine eigene Diss, Karten werden gewichtelt (statt verdeckter Rolle)</label>
  <label class="chk"><input type="checkbox" id="optL"> Spezialrolle „Arbeitslos“ (ersetzt eine Promovierenden-Rolle)</label>
  <label>Unbefristete Stelle – eure Hausregel (optional)<input id="optU" placeholder="z. B. Wer Kaffee holt, muss allen einen mitbringen."></label>
  <details class="cfg" id="cfg"><summary>Kartenanzahl &amp; Zahlen anpassen</summary><div id="cfgBody"></div>
    <div id="kreativ" hidden class="names" style="margin-top:8px"><input id="tJ" placeholder="Regel für „In Jesus’ Kopf“"><input id="tR" placeholder="Regel für „Research Stay“"></div>
    <div class="cfgsum" id="cfgSum"></div>
    <div class="row" style="justify-content:flex-start;margin:4px 0 8px"><button id="cfgReset" type="button">Auf Standard zurücksetzen</button></div></details>`;
// remembered card counts, per player count (v2: the old single memory is ignored so the new defaults apply)
const loadMem = n => { try { const all = JSON.parse(localStorage.getItem('dip-cfg2')) || {}; return all && typeof all[n] === 'object' && all[n] ? all[n] : {}; } catch (e) { return {}; } };
let chatUnread = 0;
const rbarHtml = () => `<div class="rbar">${EMOTES.map((x, i) => `<button type="button" data-r="${i}" title="Reagieren">${x[0]}</button>`).join('')}</div>`;
let lastReact = 0;
function react(i) {
  if (Date.now() - lastReact < 900) return; lastReact = Date.now();
  if (MODE === 'host') { if (ME >= 0 && S) hostReact(ME, i); }
  else if (MODE === 'guest' && NET.conn) NET.conn.send({ t: 'react', i });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; react(+b.dataset.r); });
function hostReact(pi, i) {
  if (!S || !S.players[pi] || !Number.isInteger(i) || i < 0 || i >= EMOTES.length) return;
  stI('react', pi); bcast({ t: 'react', pi, i }); playReact(pi, i);
}
function avEls(pi) {
  const out = [...document.querySelectorAll(`.seat[data-pi="${pi}"] .av`)];
  if (VW && pi === VW.v) { const m = document.querySelector('#meWho .av') || $('meWho'); if (m) out.push(m); }
  return out;
}
function playReact(pi, i) {
  const [emo, mood] = EMOTES[i] || []; if (!emo) return;
  const q = VW && VW.players[pi];
  EMO[pi] = { m: mood, until: Date.now() + 4200 };
  avEls(pi).forEach(el => {
    if (q && q.av && q.av !== 'gast' && el.classList.contains('av')) { el.innerHTML = `<img src="img/av/${q.av}__${mood}.png" alt="">`; el.classList.add('emo-on'); EMOTES.forEach(x => el.classList.remove('mv-' + x[1])); void el.offsetWidth; el.classList.add('mv-' + mood); setTimeout(() => el.classList.remove('mv-' + mood), 2600); }
    const r = el.getBoundingClientRect(); if (!r.width) return;
    const b = document.createElement('div'); b.className = 'emo-bubble'; b.textContent = emo;
    b.style.left = (r.left + r.width * .78) + 'px'; b.style.top = (r.top - 6) + 'px';
    document.body.appendChild(b); setTimeout(() => b.remove(), 2600);
  });
  SFX.pop(); setTimeout(() => (SFX[mood] || (() => {}))(), 120);
  clearTimeout(EMO[pi].t); EMO[pi].t = setTimeout(() => { if (moodOf(pi)) return; avEls(pi).forEach(el => { if (el.classList.contains('emo-on') && q) { el.innerHTML = avHtml(q.av, q.name); el.classList.remove('emo-on'); } }); }, 4300);
}
function drawSpect() {
  const el = $('spectList'); if (!el) return;
  const list = MODE === 'host' ? Object.entries(NET.spect).filter(([t]) => NET.byToken[t]) : [];
  el.hidden = !list.length;
  el.innerHTML = list.length ? '👀 Zuschauer:innen: ' + list.map(([t, s]) => `<span class="sp">${esc(s.name)} <button data-kick="${esc(t)}" title="Entfernen">✕</button></span>`).join(' ') : '';
  el.onclick = e => { const b = e.target.closest('[data-kick]'); if (!b) return; const t = b.dataset.kick, c = NET.byToken[t]; NET.banned = NET.banned || {}; NET.banned[t] = 1;
    if (c) { c.send({ t: 'deny', msg: 'Die Gastgeber:in hat dich aus dem Raum entfernt.' }); setTimeout(() => c.close(), 300); delete NET.byToken[t]; }
    const nm = NET.spect[t] && NET.spect[t].name; delete NET.spect[t]; drawSpect(); if (nm) hostChat({ sys: 1, text: `${nm} wurde entfernt.` }); };
}
function chatPop(m) {
  let box = $('chatpops'); if (!box) { box = document.createElement('div'); box.id = 'chatpops'; document.body.appendChild(box); }
  const d = document.createElement('div'); d.className = 'cpop';
  d.innerHTML = `<div class="av">${avHtml(m.av, m.name)}</div><div><b>${esc(m.name)}</b><div>${esc(m.text)}</div></div>`;
  d.onclick = () => { d.remove(); $('chatBtn').click(); };
  box.appendChild(d); while (box.children.length > 4) box.firstChild.remove();
  setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 400); }, 6500);
}
function addChat(m, quiet) {
  const log = $('chatLog'); if (!log) return;
  const t = new Date(m.ts || Date.now()), hh = String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
  const d = document.createElement('div');
  if (m.sys) { d.className = 'cm sys'; d.textContent = m.text; }
  else { d.className = 'cm' + (m.priv ? ' priv' : ''); d.innerHTML = `<div class="av">${avHtml(m.av, m.name)}</div><div><b>${esc(m.name)}</b><small>${m.priv ? `<span class="pv">${esc(m.priv)}</span> · ` : ''}${m.tag ? esc(m.tag) + ' · ' : ''}${hh}</small><div>${m.img ? `<img class="nthumb" src="${m.img}" data-nid="${m.nid}" alt="Zettel" title="Zettel nochmal ansehen">` : esc(m.text)}</div></div>`; }
  log.appendChild(d); log.scrollTop = log.scrollHeight;
  if (!quiet && !chatVisible()) { chatUnread++; $('chatN').hidden = false; $('chatN').textContent = chatUnread; if (!m.sys) { chatPop(m); SFX.tick(); } }
}
const chatVisible = () => document.body.classList.contains('chatdock') && !document.body.classList.contains('chatoff');
function chatToggle() {
  const b = document.body;
  b.classList.toggle('chatoff');
  if (chatVisible()) { chatUnread = 0; $('chatN').hidden = true; $('chatLog').scrollTop = 1e9; const cp = $('chatpops'); if (cp) cp.innerHTML = ''; }
  $('chatX').textContent = isMob() ? '▾' : '✕';
  if (isMob() && chatVisible()) setTimeout(() => $('chatIn').focus(), 60);
}
function chatDock() {
  const on = MODE !== 'local';
  const was = document.body.classList.contains('chatdock');
  document.body.classList.toggle('chatdock', on);
  if (on && !was && isMob()) document.body.classList.add('chatoff');
  $('chat').hidden = !on;
  $('chatX').textContent = isMob() ? '▾' : '✕';
  if (on) setTimeout(() => { $('chatLog').scrollTop = 1e9; }, 0);
}
$('chatBtn').onclick = chatToggle;
$('chatX').onclick = chatToggle;
$('chatForm').onsubmit = e => { e.preventDefault(); const text = $('chatIn').value.trim(); if (!text) return; $('chatIn').value = '';
  if (MODE === 'host') { const me = (S && S.players[ME]) || NET.lobby[0]; hostChat({ name: me.name, av: me.av, tag: S && S.players[ME] && S.players[ME].fired ? 'gefeuert' : 'Gastgeber:in', text: text.slice(0, 240) }); }
  else if (MODE === 'guest' && NET.conn) NET.conn.send({ t: 'chat', text }); };
function setFirePill(n) { const t = $('target'); if (!t) return; t.hidden = !n; t.textContent = n ? `⚠ Kündigung bei ${n} Abmahnungen` : ''; }
function setHeader() {
  const rb = $('rbarChat'); if (rb) { rb.innerHTML = rbarHtml().replace(/^<div class="rbar">|<\/div>$/g, ''); rb.hidden = !(MODE !== 'local'); }
  $('chatBtn').hidden = MODE === 'local'; chatDock();
  const mob = typeof isMob === 'function' && isMob();
  $('btnNew').textContent = MODE === 'host' ? (mob ? 'Schließen' : 'Raum schließen') : MODE === 'guest' ? (mob ? 'Verlassen' : 'Raum verlassen') : (mob ? 'Neu' : 'Neues Spiel');
  $('btnRules').textContent = mob ? '?' : 'Regeln';
  $('roomTag').textContent = (MODE !== 'local' && NET.code) ? `Raum ${NET.code}` : '';
}
function localSetup() {
  MODE = 'local'; ME = -1; setHeader();
  setFirePill(0);
  $('app').innerHTML = `<div class="sheet" style="margin:10px auto;max-height:none"><h2>An einem Gerät spielen</h2>
  <p>Das Handy oder der Laptop wird nach jedem Zug weitergereicht. Rollen und Karten sieht nur, wer dran ist.</p>
  <div class="setup"><label>Anzahl Spieler:innen <select id="np">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option ${n === 5 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <div class="names" id="names"></div>${cfgHtml}
  <div class="row"><button id="back">Zurück</button><button class="pri" id="go">Los geht’s</button></div></div></div>`;
  const avSel = [];
  const curNames = () => [...$('names').querySelectorAll('input')].map(x => x.value);
  const avFor = (i, nm) => avSel[i] || avKey(nm || '') || 'gast';
  const names = () => { const n = +$('np').value, old = curNames();
    $('names').innerHTML = Array.from({ length: n }, (_, i) => { const nm = old[i] !== undefined ? old[i] : DEFNAMES[i]; return `<div class="nm"><button type="button" class="avb" data-i="${i}" title="Bild wählen">${avHtml(avFor(i, nm), nm)}</button><input value="${esc(nm)}" data-i="${i}" aria-label="Name ${i + 1}"></div>`; }).join(''); };
  $('names').oninput = e => { const x = e.target.closest('input'); if (!x) return; if (avKey(x.value) && avKey(x.value) !== 'gast') avSel[+x.dataset.i] = undefined; const b = $('names').querySelector(`.avb[data-i="${x.dataset.i}"]`); b.innerHTML = avHtml(avFor(+x.dataset.i, x.value), x.value); };
  $('names').onclick = async e => { const b = e.target.closest('.avb'); if (!b) return; const i = +b.dataset.i, nm = curNames()[i]; const a = await pickAvatar(avFor(i, nm), nm); if (a) { avSel[i] = a; b.innerHTML = avHtml(a, nm); } };
  names();
  const C = mountCfg(() => +$('np').value, n => loadMem(n));
  const updDuel = wireDuel(C, () => +$('np').value);
  $('np').onchange = () => { names(); C.refresh(); updDuel(); };
  $('back').onclick = startScreen;
  $('go').onclick = () => {
    if (!C.sum()) return;
    const nm = curNames().map((x, i) => x.trim() || DEFNAMES[i]);
    C.remember();
    start(nm, $('optL').checked, $('optU').value.trim(), C.kreativ(), { ...C.vals, ...modeOf(nm.length) }, nm.map((x, i) => avFor(i, x)));
  };
}
function start(names, optL, house, kreativ, cfg, avs, tokens) {
  const n = names.length;
  cfg = cfg || Object.fromEntries(CFG_ITEMS.map(it => [it.k, cfgDefault(it, n)]));
  const nb = Math.max(1, Math.min(cfg.B, n - 1)), na = n - nb, target = cfg.target;
  const coop = n === 1 || (n === 2 && !!cfg.coop), duel = n === 2 && !!cfg.duel && !coop, two = n === 2 && !duel && !coop;
  let roles = shuffle([...Array(na).fill('A'), ...Array(nb).fill('B')]), hiddenRole = null;
  if (two) { roles = shuffle(['A', 'A', 'B']); hiddenRole = roles.pop(); optL = false; }
  if (duel || coop) { roles = Array(n).fill('A'); hiddenRole = null; optL = false; }
  if (optL) roles[roles.indexOf('A')] = 'L';
  const mk = k => ({ id: ++uid, k });
  const deck = [];
  CFG_ITEMS.filter(it => D[it.k]).forEach(it => { for (let i = 0; i < cfg[it.k]; i++) deck.push(mk(it.k)); });
  shuffle(deck);
  { const used = new Set(); deck.forEach(c => { let id; do { id = 100000 + Math.floor(Math.random() * 900000); } while (used.has(id)); used.add(id); c.id = id; }); }
  const pp = shuffle([...PERS]);
  const setupArgs = { names, optL, house, kreativ, cfg, avs, tokens };
  S = { setupArgs, roomKey: MODE === 'host' ? roomKey() : null, online: MODE === 'host', code: NET.code, hostTok: MODE === 'host' ? myToken() : null, uid0: uid,
        players: names.map((name, i) => ({ name, token: tokens ? tokens[i] : null, role: roles[i], pers: pp[i % pp.length], av: (avs && avs[i]) || avKey(name) || 'gast', hand: deck.splice(0, cfg.hand), abm: [], shields: 0, fired: false, sunk: false })),
        cfg, fireAt: cfg.fireAt, handN: cfg.hand, draw: deck, thesis: [], discard: [], turn: Math.floor(Math.random() * n), target, house, kreativ, log: [], winner: null, phase: duel || coop ? 'play' : 'roles', ri: 0, two, hiddenRole, duel, dth: duel ? [[], []] : null, coop: coop ? { boss: BOSS[cfg.boss] ? cfg.boss : 'rainer', lvl: BRATE[cfg.lvl] ? cfg.lvl : 'normal', acc: 0 } : null };
  log(`Neues Spiel mit ${n} ${n === 1 ? 'Person' : 'Personen'}. Ziel der Diss: ${target}.`);
  if (coop) log(`Gemeinsam gegen ${BOSS[S.coop.boss].n}! Ziel der Diss: ${target}.`);
  if (two) log('Zu zweit: Eine dritte Rolle liegt verdeckt in der Mitte – vielleicht gibt es gar keine:n Betrüger:in.');
  if (duel) log('Duell! Jede:r schreibt eine eigene Diss. Am Ende jedes Zuges wird eine Diss-Karte gewichtelt.');
  KNOWN = {}; LASTTURN = null;
  loop();
}
const roleImg = p => p.role === 'L' ? 'S2_arbeitslos' : `R${PERS.indexOf(p.pers) + 1}_${p.role === 'A' ? 'angestellt' : 'betrueger'}`;
const roleName = p => p.role === 'A' ? 'Promovierende:r (∀)' : p.role === 'B' ? 'Arbeitszeitbetrüger:in (∅)' : 'Arbeitslos (♣)';
const roleSpec = p => ({ t: 'role', title: roleName(p), img: IMG(roleImg(p)) });

/* ---------- main loop (runs on the host / the single device) ---------- */
function passTo(p, why) {
  SFX.pass();
  return new Promise(res => {
    show(`<div class="pass"><p>${why}</p><div class="big">${esc(p.name)}</div><p>Gib das Gerät an ${esc(p.name)}. Alle anderen bitte wegschauen.</p><div class="row" style="justify-content:center"><button class="pri" data-ok>Ich bin ${esc(p.name)}</button></div></div>`);
    sheet.onclick = e => { if (e.target.closest('[data-ok]')) { hide(); res(); } };
  });
}
async function loop() {
  const myS = S;
  setFirePill(S.fireAt || 3);
  S.busy = false;
  if (S.phase === 'roles') {
    if (S.ri === 0) { sync(true); await fx('shuffle', { total: S.draw.length + S.players.length * (S.handN || 3), np: S.players.length }); }
    if (MODE === 'local') {
      while (S.ri < S.players.length) { const p = S.players[S.ri]; sync(true); await passTo(p, 'Geheime Rolle ansehen'); await ask(S.ri, roleSpec(p)); S.ri++; save(); }
    } else {
      sync(); S.players.forEach((p, i) => { ask(i, roleSpec(p)); }); S.ri = S.players.length;
    }
  }
  if (S !== myS) return;
  if (S.coop && !S.turnNo) { sync(true); await fx('shuffle', { total: S.draw.length + S.players.length * 3, np: S.players.length }); const B = BOSS[S.coop.boss]; await fx('boss', { who: B.w, line: 'Ich schau dann später mal rein …', text: `${S.players.length === 1 ? 'Du spielst' : 'Ihr spielt'} gemeinsam gegen ${B.n}. Er kommt regelmäßig vorbei und mischt Karten in eure Diss. Reicht eine Diss mit mindestens ${S.target} ein, bevor der Stapel leer ist!` }); }
  if (S.duel && !S.turnNo) { sync(true); await fx('shuffle', { total: S.draw.length + 6, np: 2 }); fx('toast', { text: '⚔️ Duell! Wer zuerst eine bestandene Diss einreicht, bekommt die Stelle. Am Ende jedes Zuges wird gewichtelt.' }); }
  if (S.phase === 'roles' && S.two) fx('toast', { text: '🂠 Zu zweit: Die dritte Rolle liegt verdeckt in der Mitte – vielleicht gibt es gar keine:n Betrüger:in!' });
  S.phase = 'play'; if (!S.t0) S.t0 = Date.now(); S.st = S.st || {}; scheduleCake();
  if (!S.coop) scheduleWalk(true);
  while (!S.winner) {
    sel = null; S.acted = false; S.noDraw = false; S.busy = false; S._hide = false; S.turnNo = (S.turnNo || 0) + 1; if (NET.timer || TIMER) stopTimerAll(); save();
    if (MODE === 'local' && S.players.length > 1) { sync(true); await passTo(P(), 'Als Nächstes ist dran'); }
    sync();
    await new Promise(r => S._done = r);
    if (S !== myS) return;
    if (S.winner) break;
    if (S.coop) { await bossTick(); if (S !== myS) return; if (S.winner) break; }
    do { S.turn = (S.turn + 1) % S.players.length; } while (S.players[S.turn].fired);
    save();
  }
  S.busy = true; S.cakeOn = false; { const c = $('cake'); if (c) c.remove(); } S.dur = S.t0 ? Date.now() - S.t0 : 0; sync(MODE === 'local'); save();
  await fx('end', { kind: S.winner.kind });
  if (S !== myS) return;
  const E = endData();
  if (MODE === 'host') bcast({ t: 'end', S: E });
  endScreen(E);
}
const endData = () => JSON.parse(JSON.stringify({ ...S, setupArgs: { ...S.setupArgs, tokens: undefined }, players: S.players.map(q => ({ ...q, token: undefined })), _done: undefined }));

/* ---------- table rendering (from a view) ---------- */
const MQ = matchMedia('(max-width: 700px)');
const isMob = () => MQ.matches;
try { MQ.addEventListener('change', () => { document.body.classList.toggle('chatoff', isMob()); setHeader(); render(); }); } catch (e) {}
function cardSheet(c, canAct) {
  const d = D[c.k];
  show(`<div class="csheet"><img src="${hdOf(IMG(d.img))}" alt="${esc(d.n)}"></div>
    <div class="row csrow">${canAct ? (isTh(c) ? '<button class="pri" data-a="th">In die Diss schreiben</button>' : '<button class="pri" data-a="act">Ausspielen</button>') : ''}<button data-x>${canAct ? 'Abbrechen' : 'Schließen'}</button></div>`);
  const im = sheet.querySelector('.csheet img'); if (im) im.onerror = () => { im.onerror = null; im.src = IMG(d.img); };
  sheet.onclick = e => { const b = e.target.closest('button'); if (!b) return; hide(); if (b.dataset.a) { sel = c.id; intent({ a: b.dataset.a, cid: c.id }); } };
}
const coopInfoOf = V => V.coop ? `<span class="coopinfo">🔎 bekannt <b>${fmt(V.coop.known)}</b>${V.coop.unk ? ` · 🂠 ${V.coop.unk} verdeckt` : ''}${V.coop.soon ? ` · ⏳ ${BOSS[V.coop.boss].n} kommt gleich` : ''}</span>` : '';
function renderMobile(V, o) {
  const coopInfo = coopInfoOf(V);
  const { me, mine, tp, seatsOthers, myTurn, showMe } = o;
  const chip = qi => { const q = V.players[qi]; return `<div class="seat chip ${qi === V.turn && V.phase === 'play' ? 'on' : ''} ${q.fired ? 'out' : ''} ${q.off ? 'off' : ''}" data-pi="${qi}">
    ${avOfPi(q, qi)}${(V.cakes || [])[qi] ? `<span class="cakeb">🍰${V.cakes[qi] > 1 ? '×' + V.cakes[qi] : ''}</span>` : ''}<b>${esc(q.name)}</b><small>${q.off ? 'offline' : q.fired ? 'gefeuert ' + (q.role === 'B' ? '∅' : '∀') : q.sunk ? 'versinkt' : `${q.n} Karte${q.n === 1 ? '' : 'n'}`}</small>
    <div class="marks">${Array.from({ length: q.abm }, () => '<span class="abm">!</span>').join('')}</div></div>`; };
  const status = V.over ? 'Spiel vorbei' : V.phase !== 'play' ? 'Rollen werden verteilt …' : myTurn ? (MODE === 'local' ? `${esc(tp.name)} ist dran` : '⭐ Du bist dran!') : `${esc(tp.name)} ist am Zug …`;
  const pile = (id, n, lbl, rot) => `<div class="mp"><div class="stack ${rot ? '' : 'deep'}" id="${id}">${n ? `<img src="${BACK}" alt=""${rot ? ' style="transform:rotate(8deg)"' : ''}>` : '<div class="empty"></div>'}<span class="n">${n}</span></div><span>${lbl}</span></div>`;
  $('app').innerHTML = `
  <section class="mtop">
    <div class="mplayers">${seatsOthers.map(chip).join('')}</div>
    <div class="mpiles">${pile('pDraw', V.draw, 'Stapel')}${V.duel && V.dth ? [me >= 0 ? 1 - me : 1, me >= 0 ? me : 0].map(i => pile('pD' + i, V.dth[i].n, `${i === me ? 'Du' : esc(V.players[i].name).slice(0, 8)} ${fmt(V.dth[i].cs)}`)).join('') : pile('pDiss', V.thesis, 'Diss')}${pile('pAbl', V.discard, 'Ablage', 1)}<div class="mgoal"><small>Ziel</small><b>${V.target}</b></div><span class="clk mclock"></span><div class="mgoal mfire" title="Abmahnungen bis zur Kündigung"><small>Kündigung</small><b>${V.fireAt || 3}<span class="abm">!</span></b></div></div>
    <div class="mrow">${toysHtml().replace('data-toy="timer"', 'data-toy="timer" style="order:3"')}<div class="mstatus ${myTurn && MODE !== 'local' ? 'mine' : ''}">${status}${V.coop ? '<br>' + coopInfo : ''}</div></div>
    ${MODE !== 'local' && me >= 0 ? rbarHtml() : ''}
    ${MODE === 'guest' && me < 0 ? '<div class="mstatus">👀 Du schaust zu – über 💬 oben kannst du mitchatten.</div>' : ''}
    ${V.house ? `<div class="house" style="text-align:center">∞ Unbefristete Stelle: ${esc(V.house)}</div>` : ''}
  </section>
  ${showMe ? `<section class="me mme ${myTurn && MODE !== 'local' ? 'myturn' : ''}">
    <div class="who" id="meWho">${avOfPi(mine, me)}<b>${esc(mine.name)}</b>${Array.from({ length: mine.abm }, () => '<span class="abm" style="display:inline-block">!</span>').join('')}${V.duel || V.coop ? '' : `<button id="btnRole">Meine Rolle</button>`}</div>
    <div class="hand">${V.hand.map((c, i) => cardBtn(c, '', i).replace('class="card"', `class="card${KNOWN[me] && !KNOWN[me].includes(c.id) ? ' new' : ''}"`)).join('')}</div>
    <div class="actions" id="acts"></div></section>` : ''}
  <details class="mlog"><summary>Spielverlauf</summary><div class="log">${V.log.map(t => `<div>${esc(t)}</div>`).join('')}</div></details>`;
  if (!showMe) return;
  if (KNOWN[me] && V.hand.some(c => !KNOWN[me].includes(c.id))) SFX.draw();
  KNOWN[me] = V.hand.map(c => c.id);
  const canAct = myTurn && !V.busy && !(mine && mine.fired);
  if ($('btnRole')) $('btnRole').onclick = () => mine.role ? localInfo(roleName(mine), `<div class="opts" style="justify-content:center"><div class="card" style="width:min(240px,60vw)"><img src="${IMG(roleImg(mine))}" alt=""></div></div>`, 'Schließen') : null;
  $('app').querySelectorAll('.hand .card').forEach(b => b.onclick = () => { const c = V.hand.find(x => x.id === +b.dataset.cid); if (!c) return; SFX.tick(); cardSheet(c, canAct); });
  const acts = [];
  if (mine && mine.fired) acts.push(`<div class="who">Du bist gefeuert 😢 – schau weiter zu und rede oben im Chat 💬 mit.</div>`);
  else if (V.phase !== 'play') acts.push(`<div class="who">Schau dir deine Rolle an – gleich geht’s los …</div>`);
  else if (!myTurn) acts.push(`<div class="who">Tippe eine Karte an, um sie groß zu sehen.</div>`);
  else if (V.busy) acts.push(`<div class="who">Zug läuft …</div>`);
  else {
    acts.push(`<div class="who">Tippe eine Karte an – groß ansehen und ausspielen.</div>`);
    if (!V.acted && mine.role !== 'B') acts.push(`<button id="aSub" class="subbtn">${V.duel ? 'Eigene Diss einreichen' : V.coop ? 'Diss einreichen' : 'Rolle zeigen &amp; Diss einreichen'}</button>`);
  }
  $('acts').innerHTML = acts.join('');
  if ($('aSub')) $('aSub').onclick = () => intent({ a: 'sub' });
}
function render() {
  const V = VW; if (!V || !$('app')) return;
  const n = V.players.length, me = V.v, mine = me >= 0 ? V.players[me] : null, tp = V.players[V.turn];
  const base = me >= 0 ? me : V.turn;
  const order = []; for (let k = 1; k <= n; k++) order.push((base + k) % n);
  const seatsOthers = me >= 0 ? order.slice(0, n - 1) : order;
  const pos = (i, k) => { const th = Math.PI - (i + 1) * Math.PI / (k + 1); return [50 + 45 * Math.cos(th), 52 - 46 * Math.sin(th)]; };
  const seat = (qi, x, y) => { const q = V.players[qi]; return `<div class="seat ${qi === V.turn && V.phase === 'play' ? 'on' : ''} ${q.fired ? 'out' : ''} ${q.off ? 'off' : ''}" data-pi="${qi}" style="left:${x}%;top:${y}%">
     ${avOfPi(q, qi)}${(V.cakes || [])[qi] ? `<span class="cakeb">🍰${V.cakes[qi] > 1 ? '×' + V.cakes[qi] : ''}</span>` : ''}<b>${esc(q.name)}</b><small>${q.off ? 'offline · ' : ''}${q.fired ? 'gefeuert · ' + (q.role === 'B' ? '∅' : '∀') : q.sunk ? 'versinkt' : ''}</small>
     <div class="mini">${q.fired ? '' : Array.from({ length: q.n }, () => `<img src="${BACK}" alt="">`).join('')}</div>
     <div class="marks">${Array.from({ length: q.abm }, () => '<span class="abm">!</span>').join('')}</div></div>`; };
  const myTurn = me >= 0 && V.turn === me && V.phase === 'play' && !V.over;
  if (me >= 0 && V.phase === 'play' && !V.over && LASTTURN !== V.turn && myTurn && MODE !== 'local') { SFX.pass(); turnPop(); }
  document.title = (myTurn && MODE !== 'local' ? '● Du bist dran – ' : '') + 'Dissertation in Progress';
  LASTTURN = V.turn;
  if (sel !== null && !V.hand.some(c => c.id === sel)) sel = null;
  const showMe = mine && !V.over;
  if (isMob()) return renderMobile(V, { n, me, mine, tp, order, seatsOthers, myTurn, showMe });
  $('app').innerHTML = `
  <section class="arena"><div class="felt"></div>
    ${seatsOthers.map((qi, i) => { const [x, y] = pos(i, seatsOthers.length); return seat(qi, x, y); }).join('')}
    ${me >= 0 && mine ? seat(me, 50, 104).replace('class="seat ', 'class="seat self ') : ''}
    <div class="center">
      <div class="pile"><div class="stack deep" id="pDraw">${V.draw ? `<img src="${BACK}" alt="">` : '<div class="empty"></div>'}<span class="n">${V.draw}</span></div><div class="lbl">Stapel</div></div>
      ${V.duel && V.dth ? [me >= 0 ? 1 - me : 1, me >= 0 ? me : 0].map(i => `<div class="pile dpile"><div class="stack deep" id="pD${i}">${V.dth[i].n ? `<img src="${BACK}" alt="">` : '<div class="empty"></div>'}<span class="n">${V.dth[i].n}</span></div><div class="lbl">${i === me ? 'Deine Diss' : 'Diss ' + esc(V.players[i].name)}<small>Ansagen ${fmt(V.dth[i].cs)}</small></div></div>`).join('')
        : `<div class="pile"><div class="stack deep" id="pDiss">${V.thesis ? `<img src="${BACK}" alt="">` : '<div class="empty"></div>'}<span class="n">${V.thesis}</span></div><div class="lbl">Diss</div></div>`}
      <div class="pile"><div class="stack" id="pAbl">${V.discard ? `<img src="${BACK}" alt="" style="transform:rotate(8deg)">` : '<div class="empty"></div>'}<span class="n">${V.discard}</span></div><div class="lbl">Ablage</div></div>
      <div class="ledger"><h3 class="chalk">Ziel der Diss: <span class="sum" style="font-size:inherit">${V.target}</span></h3>${coopInfoOf(V) ? `<div class="sum">${coopInfoOf(V)}</div>` : ''}${MODE !== 'local' && V.phase === 'play' && !myTurn ? `<div class="sum" style="color:var(--dim)">${esc(tp.name)} ist am Zug …</div>` : ''}${MODE === 'guest' && me < 0 ? '<div class="sum">👀 Du schaust zu – oben über 💬 kannst du mitchatten.</div>' : ''}</div>
      ${V.house ? `<div class="house">∞ Unbefristete Stelle: ${esc(V.house)}</div>` : ''}
    </div>
    <div class="toys">${toysHtml()}</div>
  </section>
  ${showMe ? `<section class="me ${myTurn && MODE !== 'local' ? 'myturn' : ''}">
    <div><div class="who" id="meWho" style="text-align:center">${myTurn ? 'Du bist dran,' : 'Du bist'} <b>${esc(mine.name)}</b> ${Array.from({ length: mine.abm }, () => '<span class="abm" style="display:inline-block">!</span>').join('')} · ${V.duel || V.coop ? '' : `<button id="btnRole" style="min-height:36px;padding:4px 12px">Meine Rolle</button>`}</div>
      <div class="hand">${V.hand.map((c, i) => cardBtn(c, '', i).replace('class="card"', `class="card${sel === c.id ? ' sel' : ''}${KNOWN[me] && !KNOWN[me].includes(c.id) ? ' new' : ''}"`)).join('')}</div></div>
    <div class="actions" id="acts"></div></section>` : ''}
  <div class="log">${V.log.map(t => `<div>${esc(t)}</div>`).join('')}</div>`;
  if (!showMe) return;
  if (KNOWN[me] && V.hand.some(c => !KNOWN[me].includes(c.id))) SFX.draw();
  KNOWN[me] = V.hand.map(c => c.id);
  if ($('btnRole')) $('btnRole').onclick = () => mine.role ? localInfo(roleName(mine), `<div class="opts" style="justify-content:center"><div class="card" style="width:min(240px,60vw)"><img src="${IMG(roleImg(mine))}" alt=""></div></div>`, 'Schließen') : null;
  $('app').querySelectorAll('.hand .card').forEach(b => b.onclick = () => { const id = +b.dataset.cid; sel = sel === id ? null : id; SFX.tick(); render(); });
  const c = sel !== null ? V.hand.find(x => x.id === sel) : null, d = c && D[c.k];
  const acts = [];
  if (mine && mine.fired) acts.push(`<div class="who">Du bist gefeuert 😢 – du kannst weiter zuschauen und oben im Chat 💬 mitreden.</div>`);
  else if (V.phase !== 'play') acts.push(`<div class="who">Schau dir deine Rolle an – gleich geht’s los …</div>`);
  else if (!myTurn) {}
  else if (V.busy) acts.push(`<div class="who">Zug läuft …</div>`);
  else {
    if (!c) acts.push(`<div class="who">Tippe eine Karte an.</div>`);
    else if (isTh(c)) acts.push(`<button class="pri" id="aTh">„${esc(d.n)}“ in die Diss schreiben</button>`);
    else acts.push(`<button class="pri" id="aAct">„${esc(d.n)}“ ausspielen</button>`);
    if (!V.acted && mine.role !== 'B') acts.push(`<button id="aSub" style="margin-top:14px;font-size:14px;opacity:.85">${V.duel ? 'Eigene Diss einreichen' : V.coop ? 'Diss einreichen' : 'Rolle zeigen &amp; Diss einreichen'}</button>`);
  }
  if (c) acts.push(`<button class="zbtn" data-z="${IMG(d.img)}" style="align-self:flex-start">🔍 Karte groß ansehen</button>`);
  $('acts').innerHTML = acts.join('');
  if ($('aSub')) $('aSub').onclick = () => intent({ a: 'sub' });
  if ($('aTh')) $('aTh').onclick = () => intent({ a: 'th', cid: c.id });
  if ($('aAct')) $('aAct').onclick = () => intent({ a: 'act', cid: c.id });
}
function intent(it) {
  if (MODE === 'guest') { if (VW) { VW.busy = true; render(); } return NET.conn && NET.conn.send({ t: 'int', ...it }); }
  handleIntent(MODE === 'host' ? ME : S.turn, it);
}
function handleIntent(pi, it) {
  if (!it || typeof it !== 'object' || !['th', 'act', 'sub'].includes(it.a)) return;
  if (!S || S.winner || S.phase !== 'play' || pi !== S.turn || S.busy) return;
  const p = S.players[pi];
  if (it.a === 'sub') { if (S.acted || p.role === 'B') return; S.busy = true; sync(); submit(); return; }
  const c = p.hand.find(x => x.id === it.cid); if (!c) return;
  if (it.a === 'th' && isTh(c)) { S.busy = true; sync(); run(() => toThesis(p, c)); }
  else if (it.a === 'act' && !isTh(c)) { S.busy = true; sync(); run(() => playAction(p, c), c); }
}
async function run(fn, actCard) {
  const myS = S; S._flown = false;
  let ok; try { ok = await fn(); } catch (e) { console.error(e); ok = false; }
  if (S !== myS) return;
  if (ok === false) { S.busy = false; sel = null; return sync(); }
  if (actCard && !S._flown) await fx('fly', { from: { h: S.turn, cid: actCard.id }, to: { pile: 'pAbl' }, img: IMG(D[actCard.k].img), place: 1 });
  sel = null; S.acted = true;
  checkEnd();
  if (!S.winner && S.duel) { await wichtel(P()); checkEnd(); }
  if (!S.winner && !S.noDraw) fill(P());
  checkEnd(); S.busy = false; save(); S._done && S._done();
}

/* ---------- mechanics ---------- */
const removeFromHand = (p, c) => p.hand.splice(p.hand.indexOf(c), 1);
function fill(p) { while (p.hand.length < (S.handN || 3) && S.draw.length) p.hand.push(S.draw.pop()); }
function drawN(p, n) { for (let i = 0; i < n && S.draw.length; i++) p.hand.push(S.draw.pop()); }
function intoThesis(p, c, claim) {
  const e = { c, claim, by: p.name };
  if (p.sunk) { S.thesis.unshift(e); log(`${p.name} schreibt in die Diss – die Karte versinkt ganz unten.`); }
  else { S.thesis.push(e); log(`${p.name} schreibt in die Diss.`); }
}
async function toThesis(p, c) {
  const v = S.coop ? val(c.k) : await claimAsk(), pi = idx(p);
  if (v === undefined) return false;
  if (S.duel) {
    S._flown = true; await fx('fly', { from: { h: pi, cid: c.id }, to: { pile: 'pD' + pi }, img: BACK, ms: 560, place: 1 });
    removeFromHand(p, c); S.dth[pi].push({ c, claim: v, by: p.name, bi: pi }); log(`${p.name} schreibt in die eigene Diss.`); sync();
    await fx('announce', { pi, claim: v, own: true }); return;
  }
  S._flown = true; await fx('fly', { from: { h: pi, cid: c.id }, to: { pile: 'pDiss' }, img: BACK, ms: 560, place: 1 });
  const sunk = p.sunk; removeFromHand(p, c); intoThesis(p, c, v); sync();
  await fx('announce', { pi, claim: v, sunk, ver: Math.floor(Math.random() * 5), hid: !!S.coop });
}
async function giveAbm(from, to, card, fromRef) {
  S._flown = true;
  if (to.shields > 0 && to !== from) {
    to.shields--;
    await fx('abm', { from: fromRef, to: idx(to) }); await sleep(FX(300));
    await fx('bounce', { pi: idx(to), from: idx(from) });
    log(`${to.name} hat einen Gelben Schein! Die Abmahnung prallt zurück zu ${from.name}.`);
    await fx('abm', { from: { p: idx(to) }, to: idx(from) });
    to = from;
  } else { await fx('abm', { from: fromRef, to: idx(to) }); log(`${to.name} bekommt eine Abmahnung.`); }
  to.abm.push(card); sync(); await checkFire(to);
}
async function checkFire(p) {
  if (p.abm.length < (S.fireAt || 3) || p.fired) return;
  if (p.role === 'L') { if (!p.sunk) { p.sunk = true; sync(); await fx('unkuendbar', { pi: idx(p) }); log(`${p.name} ist arbeitslos und kann nicht gefeuert werden – ab jetzt versinken ihre Diss-Karten.`); } return; }
  p.fired = true; S.discard.push(...p.hand, ...p.abm); p.hand = []; p.abm = [];
  log(`${p.name} ist gefeuert! Rolle: ${roleName(p)}.`); sync();
  await fx('fired', { pi: idx(p), img: IMG(roleImg(p)), rn: roleName(p) });
}
function checkEnd() {
  if (S.winner) return;
  if (S.coop) {
    const f = S.players.find(p => p.fired), B = BOSS[S.coop.boss];
    if (f) S.winner = { side: 'B', kind: 'coopfired', why: `${f.name} ist gefeuert – ${B.n} gewinnt.` };
    else if (!S.draw.length) S.winner = { side: 'B', kind: 'deck', why: `Der Stapel ist leer – die Deadline ist verstrichen. ${B.n} gewinnt.` };
    return;
  }
  if (S.duel) {
    const f = S.players.find(p => p.fired);
    if (f) { const w = opp(f); duelWinner(idx(w), 'fired', `${f.name} ist gefeuert – ${w.name} bekommt die Stelle!`); }
    else if (!S.draw.length) { const a = dthSum(0), b = dthSum(1), w = a === b ? null : a > b ? 0 : 1; duelWinner(w, 'deck', `Der Stapel ist leer. ${S.players[0].name}: ${fmt(a)}, ${S.players[1].name}: ${fmt(b)}. ${w === null ? 'Unentschieden – niemand bekommt die Stelle.' : S.players[w].name + ' hat die bessere Diss.'}`); }
    return;
  }
  if (S.two) {   // 2 players: whoever is fired reveals the truth; without a cheater nobody wins by firing or running out of time
    const f = S.players.find(p => p.fired), hasB = S.players.some(p => p.role === 'B');
    if (f) S.winner = f.role === 'B' ? { side: 'A', kind: 'fired', why: `${f.name} war die Arbeitszeitbetrüger:in und ist gefeuert.` }
      : hasB ? { side: 'B', kind: 'majority', why: `${f.name} ist gefeuert – übrig bleibt nur die Arbeitszeitbetrüger:in.` }
      : { side: 'N', kind: 'nobody', why: `${f.name} ist gefeuert – dabei gab es gar keine:n Betrüger:in. Niemand gewinnt.` };
    else if (!S.draw.length) S.winner = hasB ? { side: 'B', kind: 'deck', why: 'Der Nachziehstapel ist leer – die Deadline ist verstrichen.' } : { side: 'N', kind: 'deck', why: 'Der Nachziehstapel ist leer – und es gab nicht mal eine:n Betrüger:in. Niemand gewinnt.' };
    return;
  }
  const al = alive(), cheat = al.filter(p => p.role === 'B').length, emp = al.filter(p => p.role === 'A' || (p.role === 'L' && !p.sunk)).length;
  if (cheat === 0) S.winner = { side: 'A', kind: 'fired', why: 'Alle Arbeitszeitbetrüger:innen sind gefeuert.' };
  else if (cheat >= emp) S.winner = { side: 'B', kind: 'majority', why: 'Die Arbeitszeitbetrüger:innen sind nicht mehr in der Unterzahl.' };
  else if (!S.draw.length) S.winner = { side: 'B', kind: 'deck', why: 'Der Nachziehstapel ist leer – die Deadline ist verstrichen.' };
}
async function submit() {
  const p = P(), myS = S;
  const ok = await choose('Diss einreichen?', S.coop ? `Die Diss wird aufgedeckt – auch alle verdeckten Karten von ${BOSS[S.coop.boss].n}. Erreicht sie ${S.target}, gewinnt ihr gemeinsam.` : S.duel ? `Deine Diss wird aufgedeckt: Erreicht sie ${S.target}, bekommst du die Stelle – sonst ${esc(opp(p).name)}.` : `${esc(p.name)} zeigt die eigene Rolle und reicht ein. Die Diss wird aufgedeckt: Erreicht sie ${S.target}, gewinnen die Promovierenden, sonst die Arbeitszeitbetrüger:innen.`, [{ label: 'Ja, einreichen', value: true }]);
  if (S !== myS) return;
  if (!ok) { S.busy = false; return sync(); }
  if (S.duel) {
    const pi = idx(p), sum = dthSum(pi), ok = sum >= S.target, o = opp(p);
    log(`${p.name} reicht die eigene Diss ein: ${fmt(sum)} von ${S.target}.`);
    await fx('submit', { pi, rn: 'Duell', cards: S.dth[pi].map(t => ({ k: t.c.k, claim: t.claim })), target: S.target, sum, ok });
    duelWinner(ok ? pi : idx(o), 'submit', ok ? `${p.name} reicht mit ${fmt(sum)} ein – bestanden! Die Stelle gehört ${p.name}.` : `${p.name} reicht mit nur ${fmt(sum)} von ${S.target} ein – durchgefallen. ${o.name} bekommt die Stelle.`);
    save(); S._done && S._done(); return;
  }
  if (S.coop) {
    const sum = S.thesis.reduce((a, t) => a + val(t.c.k), 0), ok = sum >= S.target, B = BOSS[S.coop.boss];
    log(`${p.name} reicht die Diss ein: ${fmt(sum)} von ${S.target}.`);
    await fx('submit', { pi: idx(p), rn: 'Team', cards: S.thesis.map(t => ({ k: t.c.k, claim: t.boss && !t.open ? null : t.claim })), target: S.target, sum, ok });
    S.winner = ok ? { side: 'A', kind: 'submit', why: `Eingereicht mit ${fmt(sum)} – Q.E.D.! ${S.players.length === 1 ? 'Du hast' : 'Ihr habt'} ${B.n} ausgetrickst.` } : { side: 'B', kind: 'submit', why: `Eingereicht mit nur ${fmt(sum)} von ${S.target}. Durchgefallen – ${B.n} gewinnt.` };
    save(); S._done && S._done(); return;
  }
  const sum = S.thesis.reduce((a, t) => a + val(t.c.k), 0);
  log(`${p.name} (${roleName(p)}) reicht die Diss ein: ${fmt(sum)} von ${S.target}.`);
  await fx('submit', { pi: idx(p), rn: roleName(p), cards: S.thesis.map(t => ({ k: t.c.k, claim: t.claim })), target: S.target, sum, ok: sum >= S.target });
  const noB = S.two && !S.players.some(q => q.role === 'B');
  S.winner = sum >= S.target ? { side: 'A', kind: 'submit', why: `Eingereicht mit ${fmt(sum)} – das Ziel ${S.target} ist erreicht. Q.E.D.!${noB ? ' Und es gab nicht mal eine:n Betrüger:in – ihr wart die ganze Zeit ein Team.' : ''}` }
    : noB ? { side: 'N', kind: 'submit', why: `Eingereicht mit nur ${fmt(sum)} von ${S.target}. Durchgefallen – und es gab gar keine:n Betrüger:in. Niemand gewinnt.` } : { side: 'B', kind: 'submit', why: `Eingereicht mit nur ${fmt(sum)} von ${S.target}. Durchgefallen.` };
  save(); S._done && S._done();
}
/* ---------- Duell ---------- */
const dthSum = i => S.dth[i].reduce((s, e) => s + val(e.c.k), 0);
const opp = p => S.players.find(q => q !== p);
async function wichtel(p) {
  const pi = idx(p), o = opp(p), oi = idx(o), ths = p.hand.filter(isTh);
  if (!ths.length) { log(`${p.name} hat keine Diss-Karte zum Wichteln.`); fx('toast', { text: `${p.name} hat keine Diss-Karte zum Wichteln.` }); return; }
  S.busy = true; sync();
  const [c] = await pickCards('🎁 Wichteln', `Zum Ende deines Zuges schiebst du ${esc(o.name)} eine Diss-Karte verdeckt rüber – mit einer Ansage. ${esc(o.name)} entscheidet: annehmen (in die eigene Diss) oder zurückschieben (in deine Diss).`, ths, 1);
  const claim = await choose('🎁 Was sagst du an?', `Lügen ist erlaubt – aber wer beim Lügen mit einer Chefkontrolle erwischt wird, bekommt eine Abmahnung.`, [1, 0, -2].map(v => ({ label: fmt(v), value: v })), false);
  const v = claim === null || claim === undefined ? val(c.k) : claim;
  S._flown = true; await fx('fly', { from: { h: pi, cid: c.id }, to: { p: oi }, img: BACK, ms: 520 });
  removeFromHand(p, c); sync();
  await fx('announce', { pi, claim: v, gto: o.name });
  log(`${p.name} wichtelt ${o.name} eine Karte zu: „${fmt(v)}“.`);
  if (MODE === 'local') { S._hide = true; sync(); await passTo(o, `${esc(p.name)} wichtelt dir eine Karte zu: „${fmt(v)}“`); }
  const ch = o.hand.find(x => D[x.k].fx === 'chef');
  const dest = async (to, txt) => { await fx('fly', { from: { p: oi }, to: { pile: 'pD' + idx(to) }, img: BACK, ms: 480, place: 1 }); S.dth[idx(to)].push({ c, claim: v, by: p.name, bi: pi, gift: 1 }); log(txt); sync(); fx('toast', { text: txt }); };
  let r = await choose(`🎁 ${esc(p.name)} sagt: „${fmt(v)}“`, `Die Karte liegt verdeckt vor dir. Glaubst du ${esc(p.name)}?${ch ? ' Du kannst vorher auch eine Chefkontrolle abwerfen und heimlich nachsehen – wer gelogen hat, bekommt eine Abmahnung.' : ''}`,
    [{ label: 'Ich glaub dir – in meine Diss', value: 'acc' }, { label: `Behalt’s selbst – in die Diss von ${p.name}`, value: 'back' }, ...(ch ? [{ label: '🔍 Chefkontrolle: erst nachsehen', value: 'chk' }] : [])], false, oi);
  if (r === 'chk' && ch) {
    removeFromHand(o, ch); S.discard.push(ch); sync();
    await fx('played', { pi: oi, k: ch.k, text: `${o.name} kontrolliert die gewichtelte Karte!` });
    const lie = val(c.k) !== v;
    await ask(oi, { t: 'info', title: lie ? 'Erwischt! 🚨' : 'Stimmt tatsächlich.', html: `<div class="opts" style="justify-content:center"><div class="card"><img src="${IMG(D[c.k].img)}" alt=""></div></div><p>${lie ? `Angesagt war „${fmt(v)}“. ${esc(p.name)} bekommt eine Abmahnung und die Karte zurück in die eigene Diss.` : `Die Ansage „${fmt(v)}“ war ehrlich. Jetzt entscheidest du.`}</p>`, btn: 'Weiter' });
    if (lie) { await dest(p, `Gelogen! Die Karte war nicht „${fmt(v)}“ – sie geht zurück in die Diss von ${p.name}.`); await giveAbm(o, p, { id: 0, k: 'abm' }, { p: oi }); return; }
    fx('toast', { text: `${p.name} war ehrlich.` });
    r = await choose(`🎁 „${fmt(v)}“ – ehrlich`, 'Annehmen oder zurückschieben?', [{ label: 'In meine Diss', value: 'acc' }, { label: `In die Diss von ${p.name}`, value: 'back' }], false, oi);
  }
  if (r === 'back') await dest(p, `${o.name} schiebt die Karte zurück – sie landet in der Diss von ${p.name}.`);
  else await dest(o, `${o.name} nimmt die Karte an – sie landet in der eigenen Diss.`);
}
async function chooseDiss(p, title, min = 1) {
  const o = opp(p), it = [{ label: 'Deine eigene Diss', value: p, dis: S.dth[idx(p)].length < min }, { label: `Die Diss von ${o.name}`, value: o, dis: S.dth[idx(o)].length < min }];
  if (it.every(x => x.dis)) return null;
  return choose(title, 'Welche Diss?', it);
}
async function duelAction(p, c) {
  const fx_ = D[c.k].fx, nm = D[c.k].n, pi = idx(p), o = opp(p), handRef = { h: pi, cid: c.id };
  const discardIt = async (text) => { S._flown = true; await fx('fly', { from: handRef, to: { pile: 'pAbl' }, img: IMG(D[c.k].img), place: 1 }); removeFromHand(p, c); S.discard.push(c); sync(); await fx('played', { pi, k: c.k, text }); };
  if (fx_ === 'chef') {
    const w = await chooseDiss(p, nm); if (!w) { await info(nm, '<p>Beide Disses sind noch leer – nichts zu kontrollieren.</p>'); return false; }
    const wi = idx(w); await discardIt(`Kontrolle der Diss von ${w === p ? p.name : o.name}!`);
    const d = S.dth[wi], top = shuffle(d.splice(-Math.min(3, d.length)));
    const claims = top.map(t => ({ claim: t.claim, by: t.by, bi: t.bi, gift: t.gift })).reverse();
    const lies = top.filter(t => t.gift && t.bi !== wi && t.bi !== pi && t.claim !== null && val(t.c.k) !== t.claim && !t.chk);
    top.forEach(t => { t.chk = 1; });
    const ord = await pickCards(nm, `Die obersten ${top.length} Karten der Diss von ${esc(w.name)} – in zufälliger Reihenfolge. Tippe sie in der neuen Reihenfolge an: die erste kommt ganz nach oben.${lies.length ? `<br><b style="color:#ffb3b3">Darunter ist eine gewichtelte Karte mit falscher Ansage – ${esc(o.name)} hat gelogen!</b>` : ''}`, top.map(t => t.c), top.length);
    const back = ord.map(cc => top.find(t => t.c === cc)).reverse(); back.forEach((t, i) => Object.assign(t, claims[claims.length - back.length + i] || {}));
    d.push(...back); log(`${p.name} kontrolliert die Diss von ${w.name}.`);
    if (lies.length) { log(`Erwischt: ${o.name} hat beim Wichteln gelogen.`); await giveAbm(p, o, { id: 0, k: 'abm' }, { p: pi }); }
    return;
  }
  if (fx_ === 'ki') {
    const w = await chooseDiss(p, nm); if (!w) { await info(nm, '<p>Beide Disses sind noch leer.</p>'); return false; }
    await discardIt(`Die obersten 2 Karten der Diss von ${w.name} fliegen raus – ungesehen.`);
    const g = S.dth[idx(w)].splice(-2); S.discard.push(...g.map(t => t.c)); log(`${p.name} löscht ${g.length} Karte(n) aus der Diss von ${w.name}.`); return;
  }
  if (fx_ === 'vord') {
    const ths = p.hand.filter(x => x !== c && isTh(x)), w = ths.length ? await chooseDiss(p, nm, 4) : null;
    if (!w) { const how = await choose(nm, `Tauschen geht nur mit einer Diss-Karte auf der Hand und einer Diss mit mindestens 4 Karten. Stattdessen als 0 in die eigene Diss schreiben?`, [{ label: 'Als 0 in die eigene Diss', value: 't' }]); return how ? await toThesis(p, c) : false; }
    const pick = await pickCards('Welche Karte drängelt sich vor?', `Sie kommt verdeckt an die 4. Stelle von oben in die Diss von ${esc(w.name)}.`, ths, 1, true); if (!pick || !pick.length) return false;
    await discardIt(`Eine Karte drängelt sich in die Diss von ${w.name}.`);
    const e = S.dth[idx(w)][S.dth[idx(w)].length - 4], old = e.c; removeFromHand(p, pick[0]); p.hand.push(old); e.c = pick[0]; e.chk = 0;
    log(`${p.name} tauscht die 4. Karte der Diss von ${w.name} aus.`); sync();
    await info('Vorgedrängelt!', `<div class="opts" style="justify-content:center"><div class="card"><img src="${IMG(D[old.k].img)}" alt=""></div></div><p>Diese Karte lag an Stelle 4 und ist jetzt auf deiner Hand.</p>`); return;
  }
  if (fx_ === 'flur') {
    await discardIt(`${p.name} hört sich im Flur um – und erfährt, was ${o.name} auf der Hand hat.`);
    await info('Flurfunk', `<p>Die Handkarten von ${esc(o.name)}:</p><div class="opts">${o.hand.map(x => `<div class="card"><img src="${IMG(D[x.k].img)}" alt=""></div>`).join('') || '<p>(keine)</p>'}</div>`); log(`${p.name} spielt „Flurfunk“ und sieht die Hand von ${o.name}.`); return;
  }
  return 'default';
}
/* ---------- Koop: gemeinsam gegen die Chefs ---------- */
async function bossTick() {
  const B = BOSS[S.coop.boss];
  S.coop.acc += BRATE[S.coop.lvl] * (B.rate || 1);
  while (S.coop.acc >= 1 - 1e-9 && !S.winner && S.draw.length) { S.coop.acc -= 1; await bossVisit(); checkEnd(); }
  save();
}
const coopLines = { gec: 'liest erstmal ein Paper.', kids: 'ist beim Kids Dinner.', lit: 'verschwindet in der Bibliothek.', flur: 'tratscht im Flur.', gelb: 'meldet sich krank.', vord: 'drängelt sich in der Mensa vor.', lit2: 'holt sich einen Kaffee.' };
async function bossVisit() {
  const B = BOSS[S.coop.boss], c = S.draw.pop(), d = D[c.k], al = S.players.filter(q => !q.fired), rnd = arr => arr[Math.floor(Math.random() * arr.length)];
  let line = rnd(B.lines), text = '';
  S.busy = true; sync();
  if (isTh(c)) {
    if (B.burnQ && c.k === 'q') { S.discard.push(c); text = `${B.n} streicht ein Q.E.D. rot durch und wirft es weg.`; line = 'Rot ist eine sehr schöne Farbe.'; await fx('boss', { who: B.w, line, text, k: c.k }); }
    else {
      text = B.open ? `${B.n} legt offen eine Karte in eure Diss: ${d.n} (${fmt(val(c.k))}).` : `${B.n} schiebt verdeckt eine Karte in eure Diss …`;
      await fx('boss', { who: B.w, line, text, k: B.open ? c.k : '', hid: !B.open });
      S._flown = true; await fx('fly', { from: { pile: 'pDraw' }, to: { pile: 'pDiss' }, img: B.open ? IMG(d.img) : BACK, ms: 600, place: 1 });
      S.thesis.push({ c, claim: B.open ? val(c.k) : null, by: B.n, boss: 1, open: B.open ? 1 : 0 });
    }
  } else if (d.fx === 'abm' || d.fx === 'war') {
    const t = rnd(al); text = `${B.n} verteilt eine Abmahnung an ${t.name}.`;
    await fx('boss', { who: B.w, line: 'Wir müssen mal reden.', text, k: c.k });
    if (t.shields > 0) { t.shields--; S.discard.push(c); text = `${t.name} hat einen Gelben Schein – die Abmahnung von ${B.n} prallt ab.`; fx('toast', { text: '🟨 ' + text }); }
    else { S._flown = true; await fx('abm', { from: { pile: 'pDraw' }, to: idx(t) }); t.abm.push(c); sync(); await checkFire(t); }
  } else if (d.fx === 'ki') {
    const g = S.thesis.splice(-2); S.discard.push(c, ...g.map(x => x.c)); text = g.length ? `${B.n} fragt die KI – die obersten ${g.length} Karten eurer Diss sind weg.` : `${B.n} fragt die KI – zum Glück ist die Diss noch leer.`;
    await fx('boss', { who: B.w, line: 'Ich hab das mal von der KI prüfen lassen.', text, k: c.k });
  } else if (d.fx === 'rump') {
    const t = rnd(al); S.discard.push(c, ...t.hand); t.hand = []; for (let i = 0; i < (S.handN || 3) && S.draw.length; i++) t.hand.push(S.draw.pop());
    text = `${B.n} rumpimmelt herum – ${t.name} muss alle Handkarten abwerfen und neu ziehen.`; await fx('boss', { who: B.w, line: 'Oh, Entschuldigung!', text, k: c.k });
  } else if (d.fx === 'kurz') {
    const ws = al.filter(q => q.hand.length), t = ws.length ? rnd(ws) : null; S.discard.push(c);
    if (t) { const x = t.hand.splice(Math.floor(Math.random() * t.hand.length), 1)[0]; S.discard.push(x); text = `${B.n} hat eine kurze Frage an ${t.name} – und nimmt eine Handkarte mit (${D[x.k].n}).`; }
    else text = `${B.n} hat eine kurze Frage – aber niemand hat Karten.`;
    await fx('boss', { who: B.w, line: 'Ich hab da mal eine kurze Frage …', text, k: c.k });
  } else if (d.fx === 'chef') {
    S.discard.push(c); const top = S.thesis.splice(-Math.min(3, S.thesis.length)); S.thesis.push(...shuffle(top));
    text = `${B.n} blättert in eurer Diss und bringt die obersten Seiten durcheinander.`; await fx('boss', { who: B.w, line: 'Ich schau nur mal kurz rein …', text, k: c.k });
  } else {
    S.discard.push(c); text = `${B.n} ${coopLines[d.fx] || coopLines.lit2}`; await fx('boss', { who: B.w, line, text, k: c.k });
  }
  if (B.steal && !S.winner) {
    const ws = al.filter(q => q.hand.length && !q.fired);
    if (ws.length) { const t = rnd(ws), x = t.hand.splice(Math.floor(Math.random() * t.hand.length), 1)[0]; S.discard.push(x); fx('toast', { text: `🙋 ${B.n}: „Kurze Frage …“ – ${t.name} verliert eine Handkarte (${D[x.k].n}).` }); log(`${B.n} nimmt ${t.name} eine Karte weg.`); }
  }
  log(text); sync();
}
async function coopAction(p, c) {
  const fx_ = D[c.k].fx, nm = D[c.k].n, pi = idx(p), handRef = { h: pi, cid: c.id };
  const discardIt = async (text) => { S._flown = true; await fx('fly', { from: handRef, to: { pile: 'pAbl' }, img: IMG(D[c.k].img), place: 1 }); removeFromHand(p, c); S.discard.push(c); sync(); await fx('played', { pi, k: c.k, text }); };
  const al = S.players.filter(q => !q.fired);
  if (fx_ === 'chef') {
    if (!S.thesis.length) { await info(nm, '<p>Die Diss ist noch leer – nichts zu kontrollieren. Die Karte bleibt auf deiner Hand.</p>'); return false; }
    await discardIt('Kontrolle der obersten 3 Karten – jetzt wisst ihr Bescheid.');
    const top = S.thesis.slice(-3); top.forEach(t => { t.open = 1; t.claim = val(t.c.k); });
    log(`${p.name} kontrolliert die obersten ${top.length} Karten der Diss.`); sync();
    await info(nm, `<p>Die obersten ${top.length} Karten (oberste zuerst) – ab jetzt offen für alle:</p><div class="opts">${top.slice().reverse().map(t => `<div class="card"><img src="${IMG(D[t.c.k].img)}" alt=""></div>`).join('')}</div>`);
    return;
  }
  if (fx_ === 'abm') { await discardIt(`${p.name} legt die Abmahnung ungelesen ins Altpapier.`); log(`${p.name} wirft eine Abmahnung weg.`); return; }
  if (fx_ === 'war') {
    const ws = al.filter(q => q.abm.length);
    if (!ws.length) { await discardIt('Niemand hat eine Abmahnung – „Ich war’s nicht!“ verpufft.'); return; }
    const t = await choosePlayer(nm, 'Wessen Abmahnung verschwindet?', ws); if (!t) return false;
    await discardIt(`„Ich war’s nicht!“ – eine Abmahnung von ${t.name} verschwindet.`); S.discard.push(t.abm.pop()); log(`${p.name} streicht eine Abmahnung von ${t.name}.`); sync(); return;
  }
  if (fx_ === 'rump') {
    const t = await choose(nm, 'Wer wirft die ganze Hand ab und zieht neu?', al.map(q => ({ label: q === p ? 'Ich selbst' : q.name, value: q }))); if (!t) return false;
    await discardIt(`${t.name} wirft alle Handkarten ab und zieht neu.`);
    S.discard.push(...t.hand); t.hand = []; for (let i = 0; i < (S.handN || 3) && S.draw.length; i++) t.hand.push(S.draw.pop()); log(`${t.name} zieht eine neue Hand.`); sync(); return;
  }
  if (fx_ === 'kids' && al.length === 1) { await discardIt('Kids Dinner allein ist auch mal schön. 🍝'); return; }
  if (fx_ === 'kurz') {
    const pool = S.discard.filter(x => x !== c).slice(-8).reverse();
    if (!pool.length) { await info(nm, '<p>Die Ablage ist leer.</p>'); return false; }
    const [x] = await pickCards(nm, 'Kurze Frage an die Ablage: Welche Karte nimmst du dir zurück auf die Hand?', pool, 1, true) || []; if (!x) return false;
    await discardIt(`${p.name} holt sich eine Karte aus der Ablage zurück.`); S.discard.splice(S.discard.indexOf(x), 1); p.hand.push(x); log(`${p.name} nimmt ${D[x.k].n} aus der Ablage.`); sync(); return;
  }
  if (fx_ === 'vord') {
    const ths = p.hand.filter(x => x !== c && isTh(x));
    if (S.thesis.length < 4 || !ths.length) { const how = await choose(nm, 'Tauschen geht erst ab 4 Karten in der Diss und mit einer Diss-Karte auf der Hand. Stattdessen als 0 in die Diss schreiben?', [{ label: 'Als 0 in die Diss', value: 't' }]); return how ? await toThesis(p, c) : false; }
    const pick = await pickCards('Welche Karte drängelt sich vor?', 'Sie kommt offen an die 4. Stelle von oben; die Karte dort wandert auf deine Hand.', ths, 1, true); if (!pick || !pick.length) return false;
    await discardIt('Vorgedrängelt – Stelle 4 der Diss wird ausgetauscht.');
    const e = S.thesis[S.thesis.length - 4], old = e.c; removeFromHand(p, pick[0]); p.hand.push(old); Object.assign(e, { c: pick[0], claim: val(pick[0].k), by: p.name, boss: 0, open: 1 });
    log(`${p.name} tauscht Stelle 4 der Diss aus.`); sync();
    await info('Vorgedrängelt!', `<div class="opts" style="justify-content:center"><div class="card"><img src="${IMG(D[old.k].img)}" alt=""></div></div><p>Diese Karte lag an Stelle 4 und ist jetzt auf deiner Hand.</p>`); return;
  }
  return 'default';
}
function duelWinner(pi, kind, why) { S.winner = { side: pi === null ? 'N' : 'A', kind, why, wpi: pi }; }
async function playAction(p, c) {
  if (S.duel && c) { const r = await duelAction(p, c); if (r !== 'default') return r; }
  if (S.coop && c) { const r = await coopAction(p, c); if (r !== 'default') return r; }
  const fx_ = D[c.k].fx, nm = D[c.k].n, pi = idx(p);
  const opp = others(p);
  const handRef = { h: pi, cid: c.id };
  if (fx_ === 'abm' || fx_ === 'war') {
    const any = alive().filter(q => q.abm.length);
    if (fx_ === 'war' && any.length) {
      const from = await choosePlayer('Ich war’s nicht!', 'Von wem soll eine Abmahnung weggenommen werden?', any); if (!from) return false;
      const to = await choosePlayer('…und wer bekommt sie?', '', alive().filter(q => q !== from)); if (!to) return false;
      await fx('fly', { from: handRef, to: { pile: 'pAbl' }, img: IMG(D[c.k].img) });
      removeFromHand(p, c); S.discard.push(c); sync();
      await fx('played', { pi, k: c.k, text: `Die Abmahnung von ${from.name} wandert zu ${to.name}.` });
      const a = from.abm.pop(); sync(); log(`${p.name} spielt „Ich war’s nicht!“: die Abmahnung wandert von ${from.name} weiter.`); await giveAbm(p, to, a, { p: idx(from) }); return;
    }
    const to = await choosePlayer(fx_ === 'war' ? 'Ich war’s nicht! (zählt als Abmahnung)' : 'Abmahnung', 'Wem gibst du die Abmahnung? (Niemals dir selbst.)', opp); if (!to) return false;
    await fx('played', { pi, k: c.k, text: `Abmahnung für ${to.name}!` });
    removeFromHand(p, c); log(`${p.name} verteilt eine Abmahnung an ${to.name}.`); await giveAbm(p, to, c, handRef); return;
  }
  if (fx_ === 'gelb') {
    const how = await choose('Gelber Schein', 'Heimlich abwerfen: Die nächste Abmahnung an dich prallt zurück (niemand sieht, was du abgeworfen hast). Oder als 0 in die Diss schreiben.', [{ label: 'Heimlich abwerfen', value: 's' }, { label: 'Als 0 in die Diss', value: 't' }]); if (!how) return false;
    if (how === 's') { S._flown = true; await fx('fly', { from: handRef, to: { pile: 'pAbl' }, img: BACK, place: 1 }); removeFromHand(p, c); S.discard.push(c); p.shields++; log(`${p.name} wirft eine Karte verdeckt ab.`); return; }
    return await toThesis(p, c);
  }
  if (fx_ === 'vord') {
    const ths = p.hand.filter(x => x !== c && isTh(x));
    const why = S.thesis.length < 4 ? `Tauschen geht erst, wenn die Diss mindestens 4 Karten hat (gerade: ${S.thesis.length}).` : !ths.length ? 'Tauschen geht nicht: Du hast keine Diss-Karte (+1, 0 oder −2) auf der Hand.' : '';
    const how = await choose('Vorgedrängelt?', `Du schiebst eine Diss-Karte aus deiner Hand verdeckt an die 4. Stelle von oben. Die Karte, die dort lag, nimmst du dafür auf die Hand. Die Ansage an dieser Stelle bleibt stehen.${why ? `<br><b style="color:#ffb3b3">${why}</b>` : ''}<br>Oder du schreibst „Vorgedrängelt?“ selbst als 0 in die Diss.`,
      [{ label: 'Mit der 4. Karte tauschen', value: 'x', dis: !!why }, { label: 'Als 0 in die Diss schreiben', value: 't' }]); if (!how) return false;
    if (how === 't') return await toThesis(p, c);
    const pick = await pickCards('Welche Karte drängelt sich vor?', 'Diese Karte kommt verdeckt an die 4. Stelle von oben.', ths, 1, true); if (!pick || !pick.length) return false;
    const mine = pick[0];
    S._flown = true; await fx('fly', { from: handRef, to: { pile: 'pAbl' }, img: IMG(D[c.k].img), place: 1 });
    removeFromHand(p, c); S.discard.push(c); sync();
    await fx('played', { pi, k: c.k, text: 'Eine Karte von der Hand drängelt sich verdeckt an Stelle 4 der Diss – die Karte von dort wandert auf die Hand.' });
    await fx('fly', { from: { h: pi, cid: mine.id }, to: { pile: 'pDiss' }, img: BACK, ms: 450 });
    const e = S.thesis[S.thesis.length - 4], old = e.c; removeFromHand(p, mine); p.hand.push(old); e.c = mine;
    await fx('fly', { from: { pile: 'pDiss' }, to: { p: pi }, img: BACK, ms: 450 });
    log(`${p.name} spielt „Vorgedrängelt?“ und tauscht die 4. Karte der Diss aus.`); sync();
    await info('Vorgedrängelt!', `<div class="opts" style="justify-content:center;align-items:center"><div><div class="card"><img src="${IMG(D[mine.k].img)}" alt=""></div><span class="tag">liegt jetzt an Stelle 4</span></div><div style="font-size:34px">⇄</div><div><div class="card"><img src="${IMG(D[old.k].img)}" alt=""></div><span class="tag">ist jetzt auf deiner Hand</span></div></div><p>Die Ansage an Stelle 4 ändert sich nicht – nur du weißt, was dort jetzt wirklich liegt.</p>`);
    return;
  }
  if (fx_ === 'chef' && !S.thesis.length) { await info(nm, '<p>Die Diss ist noch leer – nichts zu kontrollieren. Die Karte bleibt auf deiner Hand.</p>'); return false; }
  let to = null, fq = null;
  if (fx_ === 'rump') { to = await choosePlayer('Rumpimmeln', 'Wen triffst du? Die Person wirft ihre ganze Hand ab und zieht neu.', opp); if (!to) return false; }
  if (fx_ === 'kids') { to = await choosePlayer('Kids Dinner', 'Mit wem legst du die Handkarten zusammen?', opp); if (!to) return false; }
  if (fx_ === 'kurz') {
    to = await choosePlayer('Kurze Frage', 'Wen fragst du?', opp); if (!to) return false;
    const inGame = k => !S.cfg || S.cfg[k] > 0;
    const types = [...new Set(Object.keys(D).filter(k => D[k].fx && inGame(k)).map(k => D[k].fx))];
    fq = await choose(`Frage an ${esc(to.name)}`, 'Nach welcher Aktionskarte fragst du?', types.map(t => ({ label: FXNAME[t], value: t }))); if (!fq) return false;
  }
  S._flown = true; await fx('fly', { from: handRef, to: { pile: 'pAbl' }, img: IMG(D[c.k].img), place: 1 });
  removeFromHand(p, c); S.discard.push(c);
  log(`${p.name} spielt „${nm}“${to ? ` (→ ${to.name})` : ''}.`); sync();
  const PT = { chef: 'Kontrolle! Die obersten Karten der Diss werden angeschaut und neu sortiert.', rump: to && `${to.name} muss die ganze Hand abwerfen und neu ziehen.`, ki: 'Die obersten 2 Karten der Diss fliegen raus – ungesehen.',
    gec: 'Zieht 3 Karten und legt 2 davon zurück auf den Stapel.', kids: to && `Legt die Handkarten mit ${to.name} verdeckt zusammen – neu gemischt, neu verteilt.`, kurz: to && `Fragt ${to.name} nach „${FXNAME[fq]}“ …`,
    lit: 'Wirft eine weitere Karte ab und zieht 2.', flur: 'Schaut sich heimlich die nächsten 5 Karten vom Stapel an.', free: S.kreativ ? (c.k === 'kopf' ? S.kreativ[0] : S.kreativ[1]) : '' };
  await fx('played', { pi, k: c.k, text: PT[fx_] || '' });
  if (fx_ === 'chef') {
    const top = shuffle(S.thesis.splice(-Math.min(3, S.thesis.length)));
    const claims = top.map(t => ({ claim: t.claim, by: t.by })).reverse();
    const ord = await pickCards(nm, `Die obersten ${top.length} Karten der Diss – in zufälliger Reihenfolge. Tippe sie in der neuen Reihenfolge an: die erste kommt ganz nach oben.`, top.map(t => t.c), top.length);
    const back = ord.map(cc => top.find(t => t.c === cc)).reverse();
    back.forEach((t, i) => Object.assign(t, claims[claims.length - back.length + i] || {}));
    S.thesis.push(...back);
  } else if (fx_ === 'rump') {
    S.discard.push(...to.hand); to.hand = []; drawN(to, S.handN || 3); log(`${to.name} wirft die ganze Hand ab und zieht neu.`);
    fx('toast', { text: `${to.name} hat eine komplett neue Hand.` });
  } else if (fx_ === 'ki') {
    const g = S.thesis.splice(-Math.min(2, S.thesis.length)); S.discard.push(...g.map(t => t.c)); log(`Die obersten ${g.length} Karten der Diss sind weg – ungesehen.`);
  } else if (fx_ === 'gec') {
    drawN(p, 3);
    const back = await pickCards('Gecarried', 'Wähle 2 Karten, die zurück auf den Nachziehstapel kommen. Die zuerst gewählte landet ganz oben.', p.hand, 2);
    back.reverse().forEach(x => { removeFromHand(p, x); S.draw.push(x); }); S.noDraw = true;
  } else if (fx_ === 'kids') {
    const pool = shuffle([...p.hand, ...to.hand]);
    const mine = pool.slice(0, Math.min(2, pool.length));
    p.hand = mine; to.hand = pool.slice(mine.length);
    await info(`Kids Dinner mit ${esc(to.name)}`, `<p>Ihr legt eure Handkarten verdeckt zusammen und mischt. Du bekommst ${mine.length} zufällige Karten, ${esc(to.name)} den Rest (${to.hand.length}).</p><div class="opts">${mine.map(x => `<div class="card"><img src="${IMG(D[x.k].img)}" alt="${esc(D[x.k].n)}"></div>`).join('')}</div><p>Das sind jetzt deine Karten.</p>`);
    log(`${p.name} und ${to.name} mischen ihre Handkarten verdeckt und teilen sie zufällig neu auf.`);
    fx('toast', { text: `${to.name}: deine Handkarten wurden mit ${p.name} neu gemischt – schau sie dir an!` });
  } else if (fx_ === 'kurz') {
    const f = fq, hit = to.hand.find(x => D[x.k].fx === f);
    if (hit) { removeFromHand(to, hit); p.hand.push(hit); log(`${to.name} muss „${FXNAME[f]}“ an ${p.name} abgeben.`); fx('toast', { text: `Treffer! ${to.name} muss „${FXNAME[f]}“ an ${p.name} abgeben.` }); }
    else { log(`${to.name} hat kein „${FXNAME[f]}“.`); fx('toast', { text: `${to.name} hat kein „${FXNAME[f]}“.` }); }
  } else if (fx_ === 'lit') {
    if (p.hand.length) { const [x] = await pickCards('Literaturrecherche', 'Wirf eine weitere Karte ab, dann ziehst du 2.', p.hand, 1); removeFromHand(p, x); S.discard.push(x); }
    drawN(p, 2);
  } else if (fx_ === 'flur') {
    const top = S.draw.slice(-5).reverse();
    if (!top.length) await info('Flurfunk', '<p>Der Nachziehstapel ist leer.</p>');
    else await info('Flurfunk', `<p>Die nächsten ${top.length} Karten vom Nachziehstapel (links = als Nächstes):</p><div class="opts">${top.map(x => `<div class="card"><img src="${IMG(D[x.k].img)}" alt=""></div>`).join('')}</div>`);
  } else if (fx_ === 'free') {
    await info(nm, `<p>Eure Regel für diese Karte:</p><p style="color:var(--chalk);font-size:19px">${esc(c.k === 'kopf' ? S.kreativ[0] : S.kreativ[1])}</p><p>Führt sie gemeinsam aus.</p>`);
  }
}

/* ---------- end screen ---------- */
function endScreen(X) {
  if (X.duel && Array.isArray(X.dth)) X.thesis = [...X.dth[0], ...X.dth[1]];
  const w = X.winner, sum = X.thesis.reduce((a, t) => a + val(t.c.k), 0);
  if (w.side !== 'N') confetti(w.side === 'A' ? ['#f2c94c', '#7fd88f', '#f3efe6'] : ['#c8102e', '#ff8fa3', '#f2c94c'], 2600);
  const byName = nm => X.players.find(q => q.name === nm);
  const st = Object.fromEntries(X.players.map(q => [q.name, { n: 0, lies: 0, plus: 0, minus: 0, silent: 0 }]));
  X.thesis.forEach(t => { const s = st[t.by]; if (!s) return; const v = val(t.c.k); s.n++; if (v > 0) s.plus++; if (v < 0) s.minus++; if (t.claim === null) s.silent++; else if (t.claim !== v) s.lies++; });
  const team = q => q.role === 'L' ? 'L' : q.role;
  const won = q => X.coop ? w.side === 'A' : X.duel ? X.players.indexOf(q) === w.wpi : (w.side === 'A' && q.role !== 'B') || (w.side === 'B' && q.role === 'B');
  const badge = q => X.coop ? '<span class="badge A">🤝 Team</span>' : X.duel ? '<span class="badge A">⚔️ Duell</span>' : q.role === 'A' ? '<span class="badge A">∀ Promovierende:r</span>' : q.role === 'B' ? '<span class="badge B">∅ Betrüger:in</span>' : '<span class="badge L">♣ Arbeitslos</span>';
  const pcard = (q, i) => { const s = st[q.name];
    return `<div class="pc ${team(q)} ${q.fired ? 'out' : ''}" style="animation-delay:${i * 70}ms">${won(q) ? '<span class="crown">👑</span>' : ''}${avOf(q)}${q.fired ? '<span class="fired">gefeuert</span>' : ''}
      <b>${esc(q.name)}</b>${badge(q)}<div class="st">${s.n} Diss-Karte${s.n === 1 ? '' : 'n'} · ${s.lies} Lüge${s.lies === 1 ? '' : 'n'}${s.minus ? ` · ${s.minus}× −2` : ''}</div></div>`; };
  const ps = [...X.players].sort((a, b) => won(b) - won(a));
  const top = key => { const best = Math.max(...X.players.map(q => st[q.name][key])); return best >= 1 ? X.players.filter(q => st[q.name][key] === best) : []; };
  const aw = [];
  const add = (ic, title, list, txt) => { if (!list.length || (list.length > 2 && list.length >= X.players.length - 1)) return; const nm = list.slice(0, 3).map(q => esc(q.name)).join(', ') + (list.length > 3 ? ` +${list.length - 3}` : ''); aw.push(`<div class="aw"><span class="ic">${ic}</span>${avOf(list[0])}<div><b>${title}</b><small>${nm} · ${txt}</small></div></div>`); };
  const Lw = top('lies'); add('🤥', 'Pinocchio-Preis', Lw, `${Lw.length ? st[Lw[0].name].lies : 0}× geflunkert`);
  const Pw = top('plus'); add('🎓', 'Fleißigste:r Forscher:in', Pw, `${Pw.length ? st[Pw[0].name].plus : 0}× Q.E.D. geschrieben`);
  const Mw = top('minus'); add('🛋️', 'Kaffeepausen-Weltmeister:in', Mw, `${Mw.length ? st[Mw[0].name].minus : 0}× „Nichts aufgeschrieben“`);
  const Qw = top('silent'); add('🤐', 'Schweigegelübde', Qw, `${Qw.length ? st[Qw[0].name].silent : 0}× nichts angesagt`);
  const XS = X.st || {}, tp2 = k => { const arr = XS[k] || [], best = Math.max(0, ...X.players.map((q, i) => arr[i] || 0)); return { l: best >= 1 ? X.players.filter((q, i) => (arr[i] || 0) === best) : [], n: best }; };
  [['coffee', '☕', 'Koffein-Junkie', n => `${n} Tassen Kaffee`], ['cake', '🍰', 'Kuchenmonster', n => `${n}× Kuchen geschnappt`], ['timer', '⏰', 'Wecker-Nervensäge', n => `${n}× den Wecker gestellt`], ['alarm', '🐌', 'Gemütlichkeits-Preis', n => `${n}× hat der Wecker geklingelt`],
   ['ball', '🎯', 'Papierkugel-Sniper', n => `${n}× geworfen`], ['hit', '🤕', 'Meistbeworfen', n => `${n}× getroffen worden`], ['fly', '✈️', 'Flugbereitschaft', n => `${n} Papierflieger verschickt`], ['react', '🎭', 'Drama-Queen/King', n => `${n} Reaktionen`]]
    .forEach(([k, ic, ti, f]) => { const r = tp2(k); add(ic, ti, r.l, f(r.n)); });
  if (X.dur) { const m = DAYSTART + X.dur / 60000 * CLOCKSPEED; if (m >= 24 * 60) aw.push(`<div class="aw"><span class="ic">🦉</span><div><b>Nachtschicht-Orden</b><small>Alle · bis ${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')} Uhr im Büro geblieben</small></div></div>`); }
  const fired = X.players.filter(q => q.fired); if (fired.length) aw.push(`<div class="aw"><span class="ic">📮</span>${avOf(fired[0])}<div><b>Post von der Personalabteilung</b><small>${fired.map(q => esc(q.name)).join(', ')} · gefeuert</small></div></div>`);
  const pct = Math.max(0, Math.min(100, sum / X.target * 100));
  const dissOf = list => list.map((t, i) => { const v = val(t.c.k), q = byName(t.by), lie = t.claim !== null && t.claim !== v;
    if (t.boss) return `<div class="de" style="animation-delay:${i * 40}ms"><img class="cimg" src="${IMG(D[t.c.k].img)}" alt="${esc(D[t.c.k].n)}"><div class="by">🕵️ ${esc(t.by)}</div><div class="said">${t.open ? 'offen' : 'verdeckt'} reingelegt</div><span class="tagg">vom Chef</span></div>`;
    return `<div class="de ${lie ? 'lie' : ''}" style="animation-delay:${i * 40}ms"><img class="cimg" src="${IMG(D[t.c.k].img)}" alt="${esc(D[t.c.k].n)}">
      <div class="by">${q ? avOf(q) : ''}${esc(t.by)}</div><div class="said">sagte <b>${cl(t.claim)}</b></div>${t.gift ? '<span class="tagg">🎁 gewichtelt</span>' : ''}${lie ? '<span class="tagl">gelogen!</span>' : t.claim === null ? '' : '<span class="tagt">ehrlich</span>'}</div>`; }).join('');
  const diss = dissOf(X.thesis);
  const btns = MODE === 'host' ? '<button data-lobby>Zurück in die Lobby</button><button class="pri" data-again>Gleiche Runde nochmal</button>'
    : MODE === 'guest' ? '<span style="color:var(--dim);align-self:center">Die Gastgeber:in kann gleich eine neue Runde starten.</span><button data-leave>Raum verlassen</button>'
    : '<button data-new>Neues Spiel einrichten</button><button class="pri" data-again>Gleiche Runde nochmal</button>';
  const hid = X.hiddenRole ? `<div class="hiddenrole">🂠 Die verdeckte dritte Rolle war: <b>${X.hiddenRole === 'B' ? '∅ Arbeitszeitbetrüger:in' : '∀ Promovierende:r'}</b>${X.hiddenRole === 'B' ? ' – es gab also gar keine:n Betrüger:in am Tisch.' : '.'}</div>` : '';
  show(`<div class="endhead ${w.side}"><span class="bgsym" style="left:-30px;top:-40px">${w.side === 'A' ? '∀' : w.side === 'N' ? '¬∃' : '∅'}</span><span class="bgsym" style="right:-20px;bottom:-90px">${w.side === 'A' ? 'Q.E.D.' : w.side === 'N' ? '?' : '∅'}</span>
      <div class="sym">${X.coop ? '🤝' : X.duel ? '⚔️' : w.side === 'A' ? '∀' : w.side === 'N' ? '¬∃' : '∅'}</div>${w.side === 'A' && w.kind === 'submit' ? (g => `<div class="gradebadge ${g.top ? 'top' : ''}">🎓 Note ${g.n} · ${g.t}</div>`)(gradeOf(sum, X.target)) : ''}<h2>${X.coop ? (w.side === 'A' ? (X.players.length === 1 ? 'Geschafft!' : 'Ihr habt es geschafft!') : `${esc((BOSS[X.coop.boss] || BOSS.rainer).n)} gewinnt!`) : X.duel ? (w.wpi === null || w.wpi === undefined ? 'Unentschieden!' : `${esc((X.players[w.wpi] || {}).name || '')} bekommt die Stelle!`) : w.side === 'A' ? 'Die Promovierenden gewinnen!' : w.side === 'N' ? 'Niemand gewinnt!' : 'Die Arbeitszeitbetrüger:innen gewinnen!'}</h2><p>${esc(w.why)}</p>${hid}</div>
    <div class="endbody">
      <h3>👥 Wer war wer?</h3><div class="team">${ps.map(pcard).join('')}</div>
      ${X.duel ? X.dth.map((d, i) => { const s = d.reduce((a, t) => a + val(t.c.k), 0); return `<h3>📜 Diss von ${esc((X.players[i] || {}).name || '')} <span style="font-weight:400;color:var(--dim);font-size:15px">(unterste Karte zuerst)</span></h3>
      <div class="score"><span class="big" style="color:${s >= X.target ? '#7fd88f' : s < 0 ? '#ff7b7b' : 'var(--chalk)'}">${fmt(s)}</span><span style="color:var(--dim)">von ${X.target}</span><div class="meter"><i style="width:${Math.max(0, Math.min(100, s / X.target * 100))}%;${s >= X.target ? 'background:#7fd88f' : ''}"></i></div></div>
      <div class="dl">${dissOf(d) || '<p style="color:var(--dim)">Leer geblieben.</p>'}</div>`; }).join('') : `<h3>📜 Die Diss <span style="font-weight:400;color:var(--dim);font-size:15px">(unterste Karte zuerst)</span></h3>
      <div class="score"><span class="big" style="color:${sum >= X.target ? '#7fd88f' : sum < 0 ? '#ff7b7b' : 'var(--chalk)'}">${fmt(sum)}</span><span style="color:var(--dim)">von ${X.target}</span><div class="meter"><i style="width:${pct}%;${sum >= X.target ? 'background:#7fd88f' : ''}"></i></div></div>
      <div class="dl">${diss || '<p style="color:var(--dim)">Die Diss ist leer geblieben.</p>'}</div>`}
      ${aw.length ? `<h3>🏆 Auszeichnungen</h3><div class="awards">${aw.join('')}</div>` : ''}
      <div class="endbtns">${btns}</div>
    </div>`);
  sheet.classList.add('wide'); sheet.scrollTop = 0;
  sheet.onclick = e => {
    const t = e.target.closest('[data-again],[data-new],[data-lobby],[data-leave]'); if (!t) return;
    hide(); try { localStorage.removeItem('dip-save'); } catch (x) {}
    if (t.hasAttribute('data-leave')) return leaveRoom();
    if (MODE === 'host') { if (t.hasAttribute('data-again')) hostStartGame(); else { S = null; hostLobby(); } return; }
    const a = X.setupArgs;
    if (t.hasAttribute('data-again') && a) start(a.names, a.optL, a.house, a.kreativ, a.cfg, a.avs); else localSetup();
  };
}

/* ---------- start screen ---------- */
function startScreen() {
  MODE = 'local'; ME = -1; S = null; VW = null; setHeader(); hide();
  let saved = null; try { saved = JSON.parse(localStorage.getItem('dip-save')); } catch (e) {}
  setFirePill(0);
  const resumeLocal = saved && !saved.winner && !saved.online, resumeHost = saved && !saved.winner && saved.online && saved.code;
  $('app').innerHTML = `<div class="sheet startbox" style="margin:10px auto;max-height:none">
    <h2>Neue Promotion starten</h2><p>Wie wollt ihr spielen? <small style="float:right;opacity:.5">Version 39</small></p>
    <div class="modes">
      <button class="mode" id="mHost"><span class="ic">🌐</span><b>Online-Raum eröffnen</b><small>Du bist Gastgeber:in. Die anderen treten mit Code oder Link bei – jede:r am eigenen Handy oder Laptop.</small></button>
      <button class="mode" id="mJoin"><span class="ic">🔑</span><b>Online beitreten</b><small>Mit dem Raum-Code oder dem Einladungslink.</small></button>
      <button class="mode" id="mLocal"><span class="ic">📱</span><b>An einem Gerät</b><small>Ein Handy oder Laptop wird nach jedem Zug weitergereicht.</small></button>
    </div>
    ${resumeLocal || resumeHost ? `<div class="row" style="justify-content:flex-start">${resumeLocal ? '<button id="resume">Gespeichertes Spiel fortsetzen</button>' : ''}${resumeHost ? `<button id="resumeHost">Online-Spiel in Raum ${esc(saved.code)} fortsetzen</button>` : ''}</div>` : ''}
  </div>`;
  $('mLocal').onclick = localSetup;
  $('mHost').onclick = () => profileScreen('host');
  $('mJoin').onclick = () => profileScreen('join');
  if ($('resume')) $('resume').onclick = () => { S = saved; uid = (S.uid0 || 0) + 1e6; MODE = 'local'; loop(); };
  if ($('resumeHost')) $('resumeHost').onclick = () => hostOpen(saved.code, saved);
}
function profileScreen(kind, err) {
  const pr = myProfile(); let av = pr.av || null;
  const code = roomFromUrl();
  $('app').innerHTML = `<div class="sheet" style="margin:10px auto;max-height:none">
    <h2>${kind === 'host' ? 'Online-Raum eröffnen' : 'Online beitreten'} <small style="float:right;opacity:.5;font-size:13px;font-weight:400">Version 39</small></h2>
    ${err ? `<p class="warnbox">${esc(err)}</p>` : ''}
    <div class="setup"><label>Dein Name und Bild</label>
      <div class="nm"><button type="button" class="avb" id="pAv" title="Bild wählen"></button><input id="pName" value="${esc(pr.name || '')}" placeholder="Name" maxlength="20" autocomplete="nickname"></div>
      ${kind === 'join' ? `<label>Raum-Code<input id="pCode" value="${esc(code)}" placeholder="z. B. QXFRT" maxlength="6" style="text-transform:uppercase;letter-spacing:.2em;font-size:22px" autocapitalize="characters"></label>` : ''}
      <div class="row"><button id="back">Zurück</button><button class="pri" id="go">${kind === 'host' ? 'Raum eröffnen' : 'Beitreten'}</button></div></div></div>`;
  const curAv = () => av || avKey($('pName').value) || 'gast';
  const paint = () => $('pAv').innerHTML = avHtml(curAv(), $('pName').value);
  paint();
  $('pName').oninput = () => { if (avKey($('pName').value) && avKey($('pName').value) !== 'gast') av = null; paint(); };
  $('pAv').onclick = async () => { const a = await pickAvatar(curAv(), $('pName').value); if (a) { av = a; paint(); } };
  $('back').onclick = () => { history.replaceState(null, '', location.pathname + location.search); startScreen(); };
  $('go').onclick = () => {
    const name = $('pName').value.trim(); if (!name) { $('pName').focus(); return; }
    saveProfile({ name, av });
    if (kind === 'host') hostOpen(null);
    else { const c = $('pCode').value.trim().toUpperCase(); if (!c) { $('pCode').focus(); return; } guestJoin(c); }
  };
}
function busyScreen(msg) { $('app').innerHTML = `<div class="sheet" style="margin:10px auto;max-height:none;text-align:center"><div class="spinner"></div><p>${msg}</p></div>`; }

/* ---------- host ---------- */
function roomKey() { if (!NET.key) NET.key = (S && S.roomKey) || (Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)); if (S && !S.roomKey) S.roomKey = NET.key; return NET.key; }
function sendTo(pi, msg) { const q = S && S.players[pi]; const c = q && NET.byToken[q.token]; if (c) c.send(msg); }
function bcast(msg) { Object.values(NET.byToken).forEach(c => c.send(msg)); }
async function hostOpen(code, resumeS) {
  MODE = 'host'; ME = 0; NET.byToken = {}; NET.left = false;
  busyScreen('Raum wird eröffnet …');
  const pr = myProfile();
  let tries = 0;
  while (true) {
    const c = code || newCode();
    try { NET.room = await T.host(c, onGuestConn); NET.code = c; break; }
    catch (e) { if (e && e.type === 'unavailable-id' && !code && tries++ < 4) continue; MODE = 'local'; return profileScreen('host', netErr(e)); }
  }
  setHeader();
  history.replaceState(null, '', location.pathname + location.search + '#raum=' + NET.code);
  if (resumeS) {
    S = resumeS; NET.key = S.roomKey || null; uid = (S.uid0 || 0) + 1e6; ME = S.players.findIndex(q => q.token === 'host'); NET.lobby = S.players.map(q => ({ token: q.token, name: q.name, av: q.av }));
    NET.settings = S.setupArgs; loop(); return;
  }
  NET.lobby = [{ token: 'host', name: pr.name || 'Gastgeber:in', av: pr.av || avKey(pr.name || '') || 'gast' }];
  hostLobby();
}
function uniqName(nm, tok) { nm = String(nm || 'Gast').replace(/[\u0000-\u001f\u007f<>]/g, '').slice(0, 20).trim() || 'Gast'; let k = nm, i = 2; while (NET.lobby.some(e => e.name === k && e.token !== tok)) k = nm + ' ' + i++; return k; }
function lobbyPlayers() { return NET.lobby.map(e => ({ name: e.name, av: e.av, on: e.token === 'host' || !!NET.byToken[e.token], host: e.token === 'host' })); }
function lobbyChanged() {
  if (!S || S.winner) bcast({ t: 'lobby', go: !S, players: lobbyPlayers(), code: NET.code });
  if (!S && $('plist')) drawLobbyList();
}
function onGuestConn(conn) {
  const m = (conn.meta && typeof conn.meta === 'object') ? conn.meta : {}, tok = 'g:' + String(m.token || Math.random()).replace(/[^A-Za-z0-9._-]/g, '').slice(0, 64);
  conn.onData(d => onHostData(tok, d));
  conn.onClose(() => { if (NET.byToken[tok] === conn) { delete NET.byToken[tok]; if (NET.spect[tok]) drawSpect(); if (!S) { NET.lobby = NET.lobby.filter(e => e.token !== tok); lobbyChanged(); } else sync(); } });
  const pi0 = S ? S.players.findIndex(q => q.token === tok) : -1;
  const deny = msg => { conn.send({ t: 'deny', msg }); setTimeout(() => conn.close(), 400); };
  if (!NET.byToken[tok] && Object.keys(NET.byToken).length >= 20) return deny('Der Raum ist gerade voll.');
  if (NET.banned && NET.banned[tok]) return deny('Die Gastgeber:in hat dich aus diesem Raum entfernt.');
  if (S && pi0 < 0) {
    if (NET.allowSpect === false) return deny('In diesem Raum läuft gerade eine Runde, Zuschauen ist ausgeschaltet. Warte, bis die Gastgeber:in wieder in der Lobby ist.');
    if (!NET.spect[tok] && Object.keys(NET.spect).length >= 10) return deny('Es schauen schon 10 Leute zu – mehr geht nicht.');
    if (NET.byToken[tok] && NET.byToken[tok] !== conn) NET.byToken[tok].close();
    const nm = uniqName(m.name, tok); const isNew = !NET.spect[tok]; NET.spect[tok] = { name: nm, av: AVS.includes(m.av) ? m.av : (avKey(nm) || 'gast') };
    NET.byToken[tok] = conn; conn.send({ t: 'chathist', list: NET.chat }); conn.send({ t: 'hi', pi: -1, code: NET.code, key: roomKey() });
    if (S.winner) conn.send({ t: 'end', S: endData() }); else conn.send({ t: 'view', v: viewFor(-1) });
    if (isNew) hostChat({ sys: 1, text: `${nm} schaut jetzt zu.` }); drawSpect(); return;
  }
  conn.send({ t: 'chathist', list: NET.chat });
  if (S && pi0 >= 0) {
    const pi = pi0;
    if (NET.byToken[tok] && NET.byToken[tok] !== conn) NET.byToken[tok].close();
    NET.byToken[tok] = conn; conn.send({ t: 'hi', pi, code: NET.code, key: roomKey() });
    if (S.winner) { conn.send({ t: 'end', S: endData() }); return; }
    conn.send({ t: 'view', v: viewFor(pi) });
    Object.entries(PEND).forEach(([id, a]) => { if (a.pi === pi) conn.send({ t: 'ask', id: +id, spec: a.spec }); });
    sync(); return;
  }
  let e = NET.lobby.find(x => x.token === tok);
  if (!e) { if (NET.lobby.length >= 8) return deny('Der Raum ist voll (höchstens 8 Personen).'); e = { token: tok }; NET.lobby.push(e); }
  e.name = uniqName(m.name, tok); e.av = AVS.includes(m.av) ? m.av : (avKey(e.name) || 'gast');
  if (NET.byToken[tok] && NET.byToken[tok] !== conn) NET.byToken[tok].close();
  NET.byToken[tok] = conn; conn.send({ t: 'hi', pi: NET.lobby.indexOf(e), code: NET.code, key: roomKey() });
  SFX.ding(); lobbyChanged();
}
function senderOf(tok) {
  const p = S && S.players.find(q => q.token === tok);
  if (p) return { name: p.name, av: p.av, tag: p.fired ? 'gefeuert' : '' };
  if (NET.spect[tok]) return { ...NET.spect[tok], tag: 'schaut zu' };
  const e = NET.lobby.find(x => x.token === tok); return e ? { name: e.name, av: e.av, tag: '' } : null;
}
function hostChat(m) { m.ts = Date.now(); NET.chat.push(m); if (NET.chat.length > 60) NET.chat.shift(); bcast({ t: 'chat', m }); addChat(m); }
function onHostData(tok, d) {
  if (!d || typeof d !== 'object') return;
  if (d.t === 'note') { const s = senderOf(tok); if (!s || !S) return; const from = S.players.findIndex(q => q.token === tok); hostNote(s, from, Number(d.to), d.kind, d.d, tok); return; }
  if (d.t === 'cake') { const pi = S ? S.players.findIndex(q => q.token === tok) : -1; if (pi >= 0) hostCakeClaim(pi); return; }
  if (d.t === 'coffee' || d.t === 'timer') { const pi = S ? S.players.findIndex(q => q.token === tok) : -1; if (pi < 0) return; if (d.t === 'coffee') hostCoffee(pi); else hostTimer(pi); return; }
  if (d.t === 'react') { const now = Date.now(); NET.lastReact = NET.lastReact || {}; if (now - (NET.lastReact[tok] || 0) < 800) return; NET.lastReact[tok] = now;
    const pi = S ? S.players.findIndex(q => q.token === tok) : -1; if (pi >= 0) hostReact(pi, Number(d.i)); return; }
  if (d.t === 'chat') { const now = Date.now(); NET.lastChat = NET.lastChat || {}; if (now - (NET.lastChat[tok] || 0) < 700) return; NET.lastChat[tok] = now;
    const s = senderOf(tok), text = String(d.text || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 240); if (s && text) hostChat({ ...s, text }); return; }
  if (d.t === 'ans') { const a = PEND[d.id]; if (a && S && S.players[a.pi] && S.players[a.pi].token === tok) { delete PEND[d.id]; a.res(d.val); } }
  else if (d.t === 'int') { if (!S) return; const pi = S.players.findIndex(q => q.token === tok); if (pi >= 0) handleIntent(pi, d); }
}
function hostLobby() {
  Object.entries(NET.spect).forEach(([tok, s]) => { if (NET.byToken[tok] && NET.lobby.length < 8 && !NET.lobby.some(e => e.token === tok)) NET.lobby.push({ token: tok, name: s.name, av: s.av }); });
  NET.spect = {}; drawSpect();
  MODE = 'host'; ME = 0; S = null; VW = null; setHeader(); setFirePill(0);
  const link = inviteLink(NET.code);
  $('app').innerHTML = `<div class="sheet" style="margin:10px auto;max-height:none">
    <h2>Dein Online-Raum</h2>
    <div class="roomcode"><small>Raum-Code</small><b>${NET.code}</b></div>
    <p style="text-align:center">Schick den Link in eure Gruppe – oder sagt den Code an.</p>
    <div class="linkrow"><input id="lnk" readonly value="${esc(link)}"><button id="copy">Link kopieren</button>${navigator.share ? '<button id="share">Teilen</button>' : ''}</div>
    <h4 class="lh">Am Tisch <span id="pcount"></span></h4><div class="plist" id="plist"></div>
    <div class="setup" style="margin-top:12px"><label class="chk"><input type="checkbox" id="optSpect" ${NET.allowSpect === false ? '' : 'checked'}> Zuschauer:innen zulassen (wer während einer Runde über den Link kommt, darf zuschauen und chatten)</label><label class="chk"><input type="checkbox" id="optHostPlays" ${NET.hostPlays === false ? '' : 'checked'}> Ich spiele selbst mit (aus = dieses Gerät ist nur der Spieltisch, z. B. auf einem großen Bildschirm – dann kann auch die Gastgeber:in nichts sehen, was sie nicht sehen soll)</label>${cfgHtml}
      <p class="hint">Bleib bitte während des Spiels auf dieser Seite – dein Gerät ist der Spieltisch. Wer die Verbindung verliert, kommt über denselben Link automatisch wieder rein.</p>
      <p class="hint" id="soloHint" hidden>Allein? Hak oben „Gemeinsam gegen die Chefs“ an – dann kannst du solo gegen einen Chef spielen, und andere können zuschauen.</p>
      <div class="row"><button class="pri" id="go">Spiel starten</button></div></div></div>`;
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText(link); $('copy').textContent = 'Kopiert ✓'; } catch (e) { $('lnk').select(); document.execCommand && document.execCommand('copy'); $('copy').textContent = 'Kopiert ✓'; } setTimeout(() => { if ($('copy')) $('copy').textContent = 'Link kopieren'; }, 1800); };
  if ($('share')) $('share').onclick = () => navigator.share({ title: 'Dissertation in Progress', text: `Komm in meinen Raum ${NET.code}!`, url: link }).catch(() => {});
  const st = NET.settings || {};
  if (st.optL) $('optL').checked = true; if (st.house) $('optU').value = st.house;
  NET.cfgC = mountCfg(() => Math.max(1, lobbyN()), n => Object.assign(loadMem(n), st.cfg || {}));
  NET.updDuel = wireDuel(NET.cfgC, () => Math.max(1, lobbyN()), true);
  if (st.cfg && st.cfg.duel) { $('optDuel').checked = true; }
  if (st.cfg && st.cfg.coop) { $('optCoop').checked = true; $('coopOpts').hidden = false; if (BOSS[st.cfg.boss]) $('coopBoss').value = st.cfg.boss; if (BRATE[st.cfg.lvl]) $('coopLvl').value = st.cfg.lvl; }
  drawLobbyList();
  $('go').onclick = () => {
    if (!canGo()) return;
    if (!NET.cfgC.sum()) return;
    NET.cfgC.remember();
    NET.settings = { optL: $('optL').checked, house: $('optU').value.trim(), kreativ: NET.cfgC.kreativ(), cfg: { ...NET.cfgC.vals, ...modeOf(Math.max(1, lobbyN())) } };
    hostStartGame();
  };
  lobbyChanged();
}
function lobbyN() { return NET.lobby.filter(e => e.token !== 'host' || NET.hostPlays !== false).length; }
function canGo() { const n = lobbyN(); return n >= 2 || n === 1 && !!$('optCoop') && $('optCoop').checked; }
function drawGo() { const n = lobbyN(), b = $('go'); if (!b) return; b.disabled = !canGo();
  b.textContent = n === 1 ? ($('optCoop').checked ? `Allein gegen ${BOSS[$('coopBoss').value].n} starten` : 'Noch 1 Person fehlt – oder allein gegen die Chefs') : n < 1 ? 'Noch niemand am Tisch' : `Spiel mit ${n} starten`;
  if ($('plist') && $('plist').dataset.solo !== String(n === 1 && $('optCoop').checked)) { $('plist').dataset.solo = String(n === 1 && $('optCoop').checked); drawLobbyList(); }
  if ($('soloHint')) $('soloHint').hidden = !(n === 1 && !$('optCoop').checked); }
function drawLobbyList() {
  const players = () => NET.lobby.filter(e => e.token !== 'host' || NET.hostPlays !== false);
  const n = players().length;
  if ($('optSpect')) $('optSpect').onchange = () => { NET.allowSpect = $('optSpect').checked; };
  if ($('optHostPlays')) $('optHostPlays').onchange = () => { NET.hostPlays = $('optHostPlays').checked; drawLobbyList(); };
  $('plist').innerHTML = NET.lobby.map((e, i) => `<div class="pl ${e.token === 'host' || NET.byToken[e.token] ? '' : 'off'}">${avOf(e)}<b>${esc(e.name)}</b>${e.token === 'host' ? `<span class="hosttag">${NET.hostPlays === false ? 'nur Spieltisch' : 'Gastgeber:in'}</span>` : `<button class="kick" data-k="${i}" title="Entfernen">✕</button>`}</div>`).join('')
    + Array.from({ length: n === 1 && $('optCoop') && $('optCoop').checked ? 0 : Math.max(0, 2 - n) }, () => '<div class="pl empty"><div class="av"><span class="ini" style="background:rgba(255,255,255,.08)">?</span></div><b>wartet …</b></div>').join('');
  $('pcount').textContent = `(${n}/8)`;
  drawGo();
  $('plist').onclick = e => { const b = e.target.closest('.kick'); if (!b) return; const en = NET.lobby[+b.dataset.k]; if (!en) return; NET.banned = NET.banned || {}; NET.banned[en.token] = 1; const c = NET.byToken[en.token]; if (c) { c.send({ t: 'deny', msg: 'Die Gastgeber:in hat dich aus dem Raum entfernt.' }); setTimeout(() => c.close(), 300); delete NET.byToken[en.token]; } NET.lobby = NET.lobby.filter(x => x !== en); lobbyChanged(); };
  if (NET.cfgC) { NET.cfgC.refresh(); if (NET.updDuel) NET.updDuel(); }
}
function hostStartGame() {
  NET.lobby = NET.lobby.filter(e => e.token === 'host' || NET.byToken[e.token]);
  const live = NET.lobby.filter(e => e.token !== 'host' || NET.hostPlays !== false);
  if (live.length < 2 && !(live.length === 1 && NET.settings && NET.settings.cfg && NET.settings.cfg.coop)) return hostLobby();
  ME = live.findIndex(e => e.token === 'host');
  const st = NET.settings || {}; const n = live.length;
  const cfg = { ...(st.cfg || {}) }; CFG_ITEMS.forEach(it => { if (cfg[it.k] === undefined || it.dep && n !== (st.n || n)) cfg[it.k] = cfgDefault(it, n); });
  st.n = n;
  Object.keys(PEND).forEach(k => delete PEND[k]);
  start(live.map(e => e.name), !!st.optL, st.house || '', st.kreativ || null, cfg, live.map(e => e.av), live.map(e => e.token));
}

/* ---------- guest ---------- */
async function guestJoin(code, retry) {
  MODE = 'guest'; NET.code = code; NET.left = false; setHeader();
  if (!USE_BC && !window.RTCPeerConnection) { MODE = 'local'; setHeader(); return profileScreen('join', 'Dieser Browser kann keine Direktverbindungen aufbauen (oft bei In-App-Browsern von Instagram, Facebook o. Ä.). Bitte den Link in Safari oder Chrome öffnen.'); }
  if (!retry) busyScreen(`Verbinde mit Raum ${esc(code)} …<br><small style="color:var(--dim)">Am Handy kann das bis zu 20 Sekunden dauern.</small>`);
  const pr = myProfile();
  try {
    const c = await T.join(code, { name: pr.name, av: pr.av || avKey(pr.name || '') || 'gast', token: myToken() });
    if (NET.left) { c.close(); return; }
    NET.conn = c; banner(null);
    history.replaceState(null, '', location.pathname + location.search + '#raum=' + code);
    c.onData(onGuestData);
    c.onClose(() => { if (NET.conn !== c || NET.left) return; NET.conn = null; banner('Verbindung verloren – verbinde neu …'); setTimeout(() => { if (!NET.left && MODE === 'guest') guestJoin(code, true); }, 2500); });
  } catch (e) {
    if (retry && !NET.left) { banner('Gastgeber:in nicht erreichbar – versuche es weiter …'); setTimeout(() => { if (!NET.left && MODE === 'guest') guestJoin(code, true); }, 4000); return; }
    MODE = 'local'; setHeader(); profileScreen('join', netErr(e));
  }
}
const OWN = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const sNum = x => { const n = +x; return Number.isFinite(n) ? n : 0; };
const sK = k => (typeof k === 'string' && OWN(D, k)) ? k : null;
const sAv = a => AVS.includes(a) ? a : 'gast';
const sStr = (s, n = 200) => String(s === undefined || s === null ? '' : s).slice(0, n);
const sClaim = c => (c === null || c === undefined) ? null : ([1, 0, -2].includes(+c) ? +c : null);
const sImg = s => /^img\/(hd\/|av\/)?[A-Za-z0-9_]+\.(jpg|png)$/.test(String(s)) ? String(s) : BACK;
function sHTML(html) {
  const t = document.createElement('template'); t.innerHTML = String(html || '');
  const OK = new Set(['B', 'I', 'EM', 'STRONG', 'SMALL', 'BR', 'P', 'DIV', 'SPAN', 'IMG', 'H2', 'H3', 'H4', 'UL', 'LI']);
  const walk = n => { [...n.children].forEach(el => {
    if (!OK.has(el.tagName)) { el.remove(); return; }
    [...el.attributes].forEach(a => { const nm = a.name.toLowerCase();
      if (nm === 'src') { if (sImg(a.value) !== a.value) el.removeAttribute(a.name); }
      else if (!['class', 'alt', 'style'].includes(nm) || /url\s*\(|expression|javascript:/i.test(a.value)) el.removeAttribute(a.name); });
    walk(el); }); };
  walk(t.content); return t.innerHTML;
}
const sPlayer = p => ({ name: sStr(p && p.name, 24), av: sAv(p && p.av), fired: !!(p && p.fired), sunk: !!(p && p.sunk), n: sNum(p && p.n), abm: Math.min(9, sNum(p && p.abm)), role: ['A', 'B', 'L'].includes(p && p.role) ? p.role : null, pers: PERS.includes(p && p.pers) ? p.pers : null, off: !!(p && p.off), on: !!(p && p.on), host: !!(p && p.host) });
const sView = v => ({ v: Number.isInteger(v.v) ? v.v : -1, players: (Array.isArray(v.players) ? v.players : []).slice(0, 8).map(sPlayer), turn: sNum(v.turn), draw: sNum(v.draw), thesis: sNum(v.thesis), discard: sNum(v.discard), target: sNum(v.target), fireAt: Math.max(1, Math.min(9, sNum(v.fireAt) || 3)),
  house: sStr(v.house, 200), log: (Array.isArray(v.log) ? v.log : []).slice(0, 40).map(x => sStr(x, 300)), acted: !!v.acted, busy: !!v.busy, phase: v.phase === 'play' ? 'play' : 'roles', over: !!v.over,
  hand: (Array.isArray(v.hand) ? v.hand : []).filter(c => c && sK(c.k)).slice(0, 12).map(c => ({ id: sNum(c.id), k: c.k })),
  cakes: (Array.isArray(v.cakes) ? v.cakes : []).slice(0, 8).map(n => Math.max(0, Math.min(99, Math.floor(sNum(n))))), el: Math.max(0, Math.min(864e5, sNum(v.el))),
  coop: v.coop && typeof v.coop === 'object' && OWN(BOSS, v.coop.boss) ? { boss: v.coop.boss, lvl: OWN(BRATE, v.coop.lvl) ? v.coop.lvl : 'normal', known: Math.max(-400, Math.min(400, Math.floor(sNum(v.coop.known)))), unk: Math.max(0, Math.min(200, Math.floor(sNum(v.coop.unk)))), soon: !!v.coop.soon } : null,
  duel: !!v.duel, dth: v.duel && Array.isArray(v.dth) ? v.dth.slice(0, 2).map(d => ({ n: Math.max(0, Math.min(200, Math.floor(sNum(d && d.n)))), cs: Math.max(-400, Math.min(400, Math.floor(sNum(d && d.cs)))) })) : null });
const sSpec = s => {
  s = s && typeof s === 'object' ? s : {};
  const o = { t: ['choose', 'pick', 'role', 'info'].includes(s.t) ? s.t : 'info', title: sHTML(sStr(s.title, 300)), text: sHTML(sStr(s.text, 1200)), html: sHTML(sStr(s.html, 4000)), btn: sStr(s.btn, 40), cancel: !!s.cancel, n: Math.max(0, Math.min(8, sNum(s.n))) };
  if (o.t === 'choose') o.items = (Array.isArray(s.items) ? s.items : []).slice(0, 20).map(i => ({ label: sStr(i && i.label, 60), dis: !!(i && i.dis) }));
  if (o.t === 'pick') { o.cards = (Array.isArray(s.cards) ? s.cards : []).filter(c => c && sK(c.k)).slice(0, 12).map(c => ({ id: sNum(c.id), k: c.k })); o.tags = (Array.isArray(s.tags) ? s.tags : []).map(x => esc(sStr(x, 30))); }
  if (o.t === 'role') o.img = sImg(s.img);
  return o;
};
const sFx = (name, a) => {
  a = a && typeof a === 'object' ? a : {};
  const ref = r => !r || typeof r !== 'object' ? null : r.pile ? (['pDraw', 'pDiss', 'pAbl', 'pD0', 'pD1'].includes(r.pile) ? { pile: r.pile } : null) : r.h !== undefined ? { h: sNum(r.h), cid: sNum(r.cid) } : { p: sNum(r.p) };
  const o = { pi: sNum(a.pi), from: typeof a.from === 'object' ? ref(a.from) : sNum(a.from), to: typeof a.to === 'object' ? ref(a.to) : sNum(a.to), img: sImg(a.img), ms: Math.min(6000, sNum(a.ms)) || undefined, rot: a.rot === undefined ? undefined : sNum(a.rot), place: !!a.place,
    claim: sClaim(a.claim), sunk: !!a.sunk, gto: esc(sStr(a.gto, 24)), own: !!a.own, who: OWN(WALKERS, a.who) ? a.who : '', line: sStr(a.line, 120), hid: !!a.hid, ver: Math.abs(Math.floor(sNum(a.ver))) % 5, k: sK(a.k), text: sStr(a.text, 300), rn: esc(sStr(a.rn, 60)), total: sNum(a.total), np: sNum(a.np), target: sNum(a.target), sum: sNum(a.sum), ok: !!a.ok, kind: sStr(a.kind, 12),
    cards: (Array.isArray(a.cards) ? a.cards : []).filter(c => c && sK(c.k)).slice(0, 120).map(c => ({ k: c.k, claim: sClaim(c.claim) })) };
  if (name === 'played' && !o.k) return null;
  return o;
};
const sStrokes = d => { const out = []; let tot = 0; if (!Array.isArray(d)) return out;
  for (const s of d.slice(0, 300)) { if (!Array.isArray(s) || s.length < 4) continue; const n = Math.min(s.length - 2, 8000 - tot) & ~1; if (n < 2) break;
    const c = Math.max(0, Math.min(3, Math.floor(sNum(s[0])))), w = sNum(s[1]) ? 1 : 0, pts = s.slice(2, 2 + n).map((v, k) => Math.max(0, Math.min(k % 2 ? 750 : 1000, Math.round(sNum(v)))));
    out.push([c, w, ...pts]); tot += n; }
  return out; };
const STK = ['coffee', 'timer', 'alarm', 'hit', 'ball', 'fly', 'react', 'cake'];
const sEnd = X => {
  X = X && typeof X === 'object' ? X : {};
  const w = X.winner || {};
  return { winner: { side: w.side === 'A' ? 'A' : w.side === 'N' ? 'N' : 'B', kind: sStr(w.kind, 12), why: sStr(w.why, 300), wpi: Number.isInteger(w.wpi) && w.wpi >= 0 && w.wpi < 2 ? w.wpi : null }, hiddenRole: X.hiddenRole === 'A' || X.hiddenRole === 'B' ? X.hiddenRole : null, target: sNum(X.target), setupArgs: null,
    players: (Array.isArray(X.players) ? X.players : []).slice(0, 8).map(sPlayer),
    thesis: (Array.isArray(X.thesis) ? X.thesis : []).filter(t => t && t.c && sK(t.c.k)).slice(0, 120).map(t => ({ c: { k: t.c.k }, claim: sClaim(t.claim), by: sStr(t.by, 24), boss: !!t.boss, open: !!t.open })),
    coop: X.coop && OWN(BOSS, X.coop.boss) ? { boss: X.coop.boss } : null,
    duel: !!X.duel, dth: X.duel && Array.isArray(X.dth) ? X.dth.slice(0, 2).map(d => (Array.isArray(d) ? d : []).filter(t => t && t.c && sK(t.c.k)).slice(0, 120).map(t => ({ c: { k: t.c.k }, claim: sClaim(t.claim), by: sStr(t.by, 24), gift: !!t.gift }))) : null,
    st: Object.fromEntries(STK.map(k => [k, (Array.isArray(X.st && X.st[k]) ? X.st[k] : []).slice(0, 8).map(n => Math.max(0, Math.min(999, Math.floor(sNum(n)))))])), dur: Math.max(0, Math.min(864e5, sNum(X.dur))) };
};
const sMsg = m => ({ name: sStr(m && m.name, 24), av: sAv(m && m.av), text: sStr(m && m.text, 240), tag: sStr(m && m.tag, 20), sys: !!(m && m.sys), ts: sNum(m && m.ts) });
function onGuestData(d) {
  if (!d || typeof d !== 'object') return;
  if (d.t === 'hi') {
    const code = sStr(d.code, 8).replace(/[^A-Z]/g, ''), key = sStr(d.key, 80), kk = 'dip-hk-' + code; let known = null;
    try { known = localStorage.getItem(kk); } catch (e) {}
    if (known && key && known !== key) { NET.left = true; if (NET.conn) NET.conn.close(); NET.conn = null; MODE = 'local'; setHeader(); return profileScreen('join', 'Achtung: Unter diesem Raum-Code meldet sich gerade ein anderer Tisch als vorher. Vermutlich wurde der Raum neu eröffnet – frag nach dem aktuellen Code.'); }
    try { if (key) localStorage.setItem(kk, key); } catch (e) {}
    NET.code = code; setHeader(); }
  else if (d.t === 'lobby') { if (!$('glist') && (d.go || !sheet.querySelector('.endhead'))) guestLobby(); drawGuestList((Array.isArray(d.players) ? d.players : []).slice(0, 9).map(sPlayer)); }
  else if (d.t === 'view') { if (!d.v || typeof d.v !== 'object') return; d.v = sView(d.v); setFirePill(d.v.fireAt); const first = !VW || VW.phase !== d.v.phase && d.v.phase === 'roles'; VW = d.v; ME = d.v.v; if (VW.el && VW.phase === 'play') { const t0 = Date.now() - VW.el; if (GT0 === null || Math.abs(t0 - GT0) > 5000) GT0 = t0; } else if (!VW.el) GT0 = null; if (first) { KNOWN = {}; LASTTURN = null; } if (sheet.querySelector('.endhead')) hide(); $('target').textContent = `Ziel der Diss: ${VW.target}`; render(); }
  else if (d.t === 'ask') { NET.askId = d.id; dlg(sSpec(d.spec)).then(val => { if (NET.conn && NET.askId === d.id) NET.conn.send({ t: 'ans', id: d.id, val }); }); }
  else if (d.t === 'fx') { const nm = String(d.name); if (!OWN(FXP, nm)) return; const a = sFx(nm, d.a); if (!a) return; fxQ = fxQ.then(() => playFx(nm, a)); }
  else if (d.t === 'chat') addChat(sMsg(d.m));
  else if (d.t === 'throw') { if (['fly', 'ball'].includes(d.kind)) playThrow(Math.max(-1, Math.floor(sNum(d.from))), Math.floor(sNum(d.to)), d.kind); }
  else if (d.t === 'note' || d.t === 'noteack' || d.t === 'notepub') { const m = d.m && typeof d.m === 'object' ? d.m : {}; const x = { ...sMsg(m), text: '', kind: m.kind === 'ball' ? 'ball' : 'fly', from: Math.max(-1, Math.floor(sNum(m.from))), d: sStrokes(m.d), toName: sStr(m.toName, 24) }; if (!x.d.length) return; if (d.t === 'note') gotNote(x); else if (d.t === 'noteack') sentNote(x); else pubNote(x); }
  else if (d.t === 'cake') playCake();
  else if (d.t === 'cakegone') playCakeGone(OWN(WALKERS, d.who) ? d.who : null);
  else if (d.t === 'cakewin') playCakeWin(sNum(d.pi));
  else if (d.t === 'coffee') playCoffee(sNum(d.pi));
  else if (d.t === 'timer') playTimer(Math.max(0, Math.min(60000, sNum(d.ms))), sNum(d.pi));
  else if (d.t === 'alarm') playAlarm(sNum(d.pi));
  else if (d.t === 'walk') { if (OWN(WALKERS, d.who)) playWalk(d.who, Math.max(0, Math.floor(sNum(d.li))), WKINDS.includes(d.k) ? d.k : 'walk', OWN(WALKERS, d.who2) ? d.who2 : null, Math.max(0, Math.floor(sNum(d.li2))), OWN(WALKERS, d.who3) ? d.who3 : null); }
  else if (d.t === 'react') { const pi = sNum(d.pi), i = sNum(d.i); if (VW && VW.players[pi] && i >= 0 && i < EMOTES.length) playReact(pi, i); }
  else if (d.t === 'chathist') { $('chatLog').innerHTML = ''; (Array.isArray(d.list) ? d.list : []).slice(-60).forEach(m => addChat(sMsg(m), true)); }
  else if (d.t === 'end') { const X = sEnd(d.S); fxQ = fxQ.then(() => endScreen(X)); }
  else if (d.t === 'deny') { NET.left = true; if (NET.conn) NET.conn.close(); NET.conn = null; MODE = 'local'; setHeader(); profileScreen('join', sStr(d.msg, 200)); }
  else if (d.t === 'closed') { NET.left = true; NET.conn = null; MODE = 'local'; setHeader(); startScreen(); localInfo('Raum geschlossen', '<p>Die Gastgeber:in hat den Raum geschlossen.</p>', 'Okay'); }
}
function guestLobby() {
  S = null; VW = null; hide(); setFirePill(0);
  $('app').innerHTML = `<div class="sheet" style="margin:10px auto;max-height:none">
    <h2>Du bist drin!</h2><div class="roomcode"><small>Raum</small><b>${esc(NET.code || '')}</b></div>
    <p style="text-align:center">Warte, bis die Gastgeber:in das Spiel startet.</p>
    <h4 class="lh">Am Tisch</h4><div class="plist" id="glist"></div>
    <div class="row"><button id="leave">Raum verlassen</button></div></div>`;
  $('leave').onclick = leaveRoom;
}
function drawGuestList(ps) { if (!$('glist')) return; $('glist').innerHTML = ps.map(e => `<div class="pl ${e.on ? '' : 'off'}">${avOf(e)}<b>${esc(e.name)}</b>${e.host ? '<span class="hosttag">Gastgeber:in</span>' : ''}</div>`).join(''); }
function banner(msg) { let b = $('netbanner'); if (!msg) { if (b) b.remove(); return; } if (!b) { b = document.createElement('div'); b.id = 'netbanner'; document.body.appendChild(b); } b.textContent = msg; }
function leaveRoom() {
  NET.left = true;
  if (MODE === 'guest' && NET.conn) NET.conn.close();
  if (MODE === 'host') { bcast({ t: 'closed' }); if (NET.room) setTimeout(() => NET.room.close(), 300); try { localStorage.removeItem('dip-save'); } catch (e) {} }
  NET.conn = null; NET.byToken = {}; NET.lobby = []; NET.code = null; NET.settings = null; NET.chat = []; NET.spect = {}; NET.key = null; NET.banned = {}; banner(null); $('chatLog').innerHTML = ''; chatUnread = 0; $('chatN').hidden = true;
  history.replaceState(null, '', location.pathname + location.search);
  startScreen();
}

/* ---------- header buttons ---------- */
const sndBtn = () => $('btnSnd').textContent = muted ? '🔇' : '🔊';
$('btnSnd').onclick = () => { muted = !muted; try { localStorage.setItem('dip-mute', muted ? '1' : '0'); } catch (e) {} sndBtn(); if (!muted) { ac(); SFX.ding(); } };
sndBtn();
$('btnNew').onclick = async () => {
  if (MODE === 'host') { const ok = await dlg({ t: 'choose', title: 'Raum schließen?', text: 'Das Spiel endet für alle am Tisch.', items: [{ label: 'Ja, Raum schließen' }], cancel: true }); if (ok === 0) leaveRoom(); return; }
  if (MODE === 'guest') { const ok = await dlg({ t: 'choose', title: 'Raum verlassen?', text: 'Du kannst über denselben Link wieder beitreten.', items: [{ label: 'Ja, verlassen' }], cancel: true }); if (ok === 0) leaveRoom(); return; }
  if (!S) return startScreen();
  const ok = await dlg({ t: 'choose', title: 'Neues Spiel?', text: 'Das laufende Spiel wird beendet.', items: [{ label: 'Ja, neu starten' }], cancel: true });
  if (ok === 0) { S = null; try { localStorage.removeItem('dip-save'); } catch (x) {} startScreen(); }
};
$('btnRules').onclick = () => localInfo('Kurzregeln', `<p style="color:var(--chalk)">Jede:r hat geheim eine Rolle: Promovierende (∀) wollen die Diss bis zum Ziel bringen, Arbeitszeitbetrüger:innen (∅) sabotieren heimlich.</p>
  <p>Im Zug machst du genau eines: <b>eine Diss-Karte verdeckt in die Diss schreiben</b> und ansagen, was sie ist (lügen erlaubt) – oder <b>eine Aktionskarte ausspielen</b>. Danach ziehst du auf 3 Karten nach.</p>
  <p>Wer 3 Abmahnungen hat (bei 3 Spieler:innen: 4), ist gefeuert. Promovierende dürfen zu Beginn ihres Zuges die Rolle zeigen und einreichen.</p>
  <p>Die Promovierenden gewinnen, wenn die eingereichte Diss das Ziel erreicht oder alle Betrüger:innen gefeuert sind. Die Betrüger:innen gewinnen, wenn die Diss beim Einreichen zu kurz ist, sie nicht mehr in der Unterzahl sind oder der Nachziehstapel leer ist.</p>
  <p><b>Zu zweit:</b> Aus drei Rollen (∀, ∀, ∅) zieht jede:r eine, die dritte bleibt verdeckt – vielleicht gibt es gar keine:n Betrüger:in. Wird jemand gefeuert, ist das Spiel vorbei: War es die Betrüger:in, gewinnt ∀. Sonst gewinnt die Betrüger:in – oder, wenn es keine gab, niemand. Ohne Betrüger:in gewinnt ihr nur gemeinsam mit einer bestandenen Diss.</p>
  <p><b>Duell (zu zweit):</b> Jede:r hat eine eigene Diss. Am Ende jedes Zuges wichtelst du der anderen Person eine Diss-Karte verdeckt mit Ansage zu – sie nimmt an (in ihre Diss) oder schiebt zurück (in deine). Mit einer Chefkontrolle darf sie vorher nachsehen: Gelogen = Abmahnung. Chefkontrolle, KI und Vorgedrängelt wirken auf eine Diss deiner Wahl, Flurfunk zeigt die Hand der anderen Person. Wer eine bestandene Diss einreicht, bekommt die Stelle; durchgefallen = verloren.</p>
  <p><b>Gemeinsam gegen die Chefs (solo oder zu zweit):</b> Ihr spielt zusammen und schreibt offen in eine Diss. Regelmäßig kommt ein Chef vorbei, zieht die oberste Karte und schiebt Diss-Karten verdeckt in eure Diss (Norbert offen, Magnus wirft Q.E.D.s weg) oder spielt Aktionen gegen euch (Matheo klaut zusätzlich Handkarten). Mit der Chefkontrolle deckt ihr die obersten 3 Karten auf, die KI löscht die obersten 2. Abmahnungen auf der Hand werft ihr weg, „Ich war’s nicht!“ streicht eine Abmahnung, Kurze Frage holt eine Karte aus der Ablage. Gewonnen: bestandene Diss eingereicht. Verloren: durchgefallen, jemand gefeuert oder Stapel leer.</p>`, 'Alles klar');
if (USE_BC && (QS.has('dbg') || location.hash === '#dbg') || location.protocol === 'file:' && location.hash === '#dbg') window.__G = { get S() { return S; }, get VW() { return VW; }, get MODE() { return MODE; }, get NET() { return NET; }, playFx, endScreen, render, playWalk, pickWalk, playAlarm, playCoffee, playTimer, playThrow, gotNote, playCake, nightAdd: ms => { NIGHTADD = ms; updNight(); } };
if (window.top !== window.self && /github\.io$/.test(location.hostname)) { try { window.top.location = location.href; } catch (e) { document.body.innerHTML = '<p style="padding:20px">Bitte direkt öffnen: ' + esc(location.href) + '</p>'; return; } }
(() => {
  const room = roomFromUrl(); let saved = null; try { saved = JSON.parse(localStorage.getItem('dip-save')); } catch (e) {}
  if (!room || (saved && saved.online && saved.code === room && !saved.winner && saved.hostTok === myToken())) return startScreen();
  if (myProfile().name) return guestJoin(room);
  profileScreen('join');
})();

})();
