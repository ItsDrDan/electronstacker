/* Hotel Inspector (repo electronstacker) chemistry check: node tools/check.js [index.html]
   Loads the CORE block (between CORE-START and CORE-END) and checks:
   1. the engine is still the same as periodictrends/index.html (if that clone sits next to this repo)
   2. every configuration against a hand-checked list (atoms H–Xe used in play, ions), full and noble-gas shorthand
   3. shortC (counts → shorthand) gives the same text as cfgText for every species in play
   4. playing every species with the right moves ends on the right configuration with the right number of unpaired electrons
   5. random taps: the rules only ever accept moves that end on a correct orbital diagram (200 runs per species)
   6. each rule explains itself: hand-made boards give the right slip (4s before 3d, Hund, Pauli, exceptions, 4s leave first…)
   7. Pick the configuration: 4 different choices, the right one is there, every wrong one has a reason and is really wrong
   8. levels: every species parses, fits its level's rows, and no level uses an exception the class does not teach
   9. Hotel Inspector rooms: every kind of planted mistake, for every guest in play, breaks exactly its one rule (faults(), an
      independent check), the fixed room is the right diagram, the mistake sits in rows on screen (never the core), and every
      level and lesson can plan its rooms; hand-made rooms show what each kind looks like
  10. fix it: every planted room can be fixed by taps; other right diagrams count; v2 saves its own journey
  11. two-mistake rooms (two rules, disjoint rows, each part fixable alone), comeback rooms, Daily Inspection
      (same rooms per day and course), unpaired electrons hand-checked */
const fs = require('fs'), path = require('path');
const file = process.argv[2] || path.join(__dirname, '..', 'index.html');
const src = fs.readFileSync(file, 'utf8');
const core = src.split('/*CORE-START*/')[1].split('/*CORE-END*/')[0];
const K = new Function(core + '\nreturn {ORD,EXC,neutralCfg,ionCfg,cfgText,SUBS,SUB,sp,autoCore,shortC,fullC,plain,emptyBoard,counts,fillCounts,unpaired,total,nextAdd,removeFrom,place,takeOut,judgeAdd,judgeRemove,hintAdd,hintRemove,setup,rowsFor,configQ,coreQ,LEARN,STACK,RUSH_POOL,levelsFor,CLASS_EXC,NOT_PLAYED,coreRows,cnt,makeRoom,planRooms,faults,KIND_RULE,ALLK,RULES,ionCfg,tapFix,isFixed,copyB,BOX_NEXT,makeDouble,comebackRoom,unpairedOf,magQ,seeded,planLevel,dailyPlan,STACK,LEARN,RUSH_POOL,levelsFor,DAILY_N};')();
let fails = 0, n = 0; const bad = m => { fails++; if (fails < 60) console.log('  ✗ ' + m); };
const ok = (c, m) => { n++; if (!c) bad(m); };

console.log('1. Engine matches periodictrends');
const pt = path.join(__dirname, '..', '..', 'periodictrends', 'index.html');
if (fs.existsSync(pt)) {
  const p = fs.readFileSync(pt, 'utf8'), a = p.indexOf('const ORD='), b = p.indexOf('function zeff(');
  const P = new Function(p.slice(a, b) + '\nreturn {neutralCfg,ionCfg,cfgText};')();
  for (let Z = 1; Z <= 54; Z++) for (let q = -3; q <= 3; q++) { if (Z - q < 1) continue; ok(P.cfgText(Z, q) === K.cfgText(Z, q), `Z=${Z} q=${q}: ${P.cfgText(Z, q)} vs ${K.cfgText(Z, q)}`); }
} else console.log('  (periodictrends clone not found: skipped)');

console.log('2. Hand-checked configurations');
/* written out by hand from the Diagonal Method + the class exceptions; [unpaired electrons] */
const HAND = `H 1s1 | 1s1 | 1
He 1s2 | 1s2 | 0
Li 1s2 2s1 | [He]2s1 | 1
Be 1s2 2s2 | [He]2s2 | 0
B 1s2 2s2 2p1 | [He]2s2 2p1 | 1
C 1s2 2s2 2p2 | [He]2s2 2p2 | 2
N 1s2 2s2 2p3 | [He]2s2 2p3 | 3
O 1s2 2s2 2p4 | [He]2s2 2p4 | 2
F 1s2 2s2 2p5 | [He]2s2 2p5 | 1
Ne 1s2 2s2 2p6 | [He]2s2 2p6 | 0
Na 1s2 2s2 2p6 3s1 | [Ne]3s1 | 1
Mg 1s2 2s2 2p6 3s2 | [Ne]3s2 | 0
Al 1s2 2s2 2p6 3s2 3p1 | [Ne]3s2 3p1 | 1
Si 1s2 2s2 2p6 3s2 3p2 | [Ne]3s2 3p2 | 2
P 1s2 2s2 2p6 3s2 3p3 | [Ne]3s2 3p3 | 3
S 1s2 2s2 2p6 3s2 3p4 | [Ne]3s2 3p4 | 2
Cl 1s2 2s2 2p6 3s2 3p5 | [Ne]3s2 3p5 | 1
Ar 1s2 2s2 2p6 3s2 3p6 | [Ne]3s2 3p6 | 0
K 1s2 2s2 2p6 3s2 3p6 4s1 | [Ar]4s1 | 1
Ca 1s2 2s2 2p6 3s2 3p6 4s2 | [Ar]4s2 | 0
Sc 1s2 2s2 2p6 3s2 3p6 4s2 3d1 | [Ar]4s2 3d1 | 1
Ti 1s2 2s2 2p6 3s2 3p6 4s2 3d2 | [Ar]4s2 3d2 | 2
V 1s2 2s2 2p6 3s2 3p6 4s2 3d3 | [Ar]4s2 3d3 | 3
Cr 1s2 2s2 2p6 3s2 3p6 4s1 3d5 | [Ar]4s1 3d5 | 6
Mn 1s2 2s2 2p6 3s2 3p6 4s2 3d5 | [Ar]4s2 3d5 | 5
Fe 1s2 2s2 2p6 3s2 3p6 4s2 3d6 | [Ar]4s2 3d6 | 4
Co 1s2 2s2 2p6 3s2 3p6 4s2 3d7 | [Ar]4s2 3d7 | 3
Ni 1s2 2s2 2p6 3s2 3p6 4s2 3d8 | [Ar]4s2 3d8 | 2
Cu 1s2 2s2 2p6 3s2 3p6 4s1 3d10 | [Ar]4s1 3d10 | 1
Zn 1s2 2s2 2p6 3s2 3p6 4s2 3d10 | [Ar]4s2 3d10 | 0
Ga 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p1 | [Ar]4s2 3d10 4p1 | 1
Ge 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p2 | [Ar]4s2 3d10 4p2 | 2
As 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p3 | [Ar]4s2 3d10 4p3 | 3
Se 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p4 | [Ar]4s2 3d10 4p4 | 2
Br 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p5 | [Ar]4s2 3d10 4p5 | 1
Kr 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 | [Ar]4s2 3d10 4p6 | 0
Rb 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 | [Kr]5s1 | 1
Sr 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 | [Kr]5s2 | 0
Y 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d1 | [Kr]5s2 4d1 | 1
Zr 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d2 | [Kr]5s2 4d2 | 2
Mo 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d5 | [Kr]5s1 4d5 | 6
Ag 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d10 | [Kr]5s1 4d10 | 1
Cd 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 | [Kr]5s2 4d10 | 0
In 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p1 | [Kr]5s2 4d10 5p1 | 1
Sn 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p2 | [Kr]5s2 4d10 5p2 | 2
Sb 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p3 | [Kr]5s2 4d10 5p3 | 3
Te 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p4 | [Kr]5s2 4d10 5p4 | 2
I 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p5 | [Kr]5s2 4d10 5p5 | 1
Xe 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 | [Kr]5s2 4d10 5p6 | 0
Li+ 1s2 | [He] | 0
Na+ 1s2 2s2 2p6 | [Ne] | 0
Mg2+ 1s2 2s2 2p6 | [Ne] | 0
Al3+ 1s2 2s2 2p6 | [Ne] | 0
K+ 1s2 2s2 2p6 3s2 3p6 | [Ar] | 0
Ca2+ 1s2 2s2 2p6 3s2 3p6 | [Ar] | 0
Ti2+ 1s2 2s2 2p6 3s2 3p6 3d2 | [Ar]3d2 | 2
Cr3+ 1s2 2s2 2p6 3s2 3p6 3d3 | [Ar]3d3 | 3
Mn2+ 1s2 2s2 2p6 3s2 3p6 3d5 | [Ar]3d5 | 5
Fe2+ 1s2 2s2 2p6 3s2 3p6 3d6 | [Ar]3d6 | 4
Fe3+ 1s2 2s2 2p6 3s2 3p6 3d5 | [Ar]3d5 | 5
Co2+ 1s2 2s2 2p6 3s2 3p6 3d7 | [Ar]3d7 | 3
Ni2+ 1s2 2s2 2p6 3s2 3p6 3d8 | [Ar]3d8 | 2
Cu+ 1s2 2s2 2p6 3s2 3p6 3d10 | [Ar]3d10 | 0
Cu2+ 1s2 2s2 2p6 3s2 3p6 3d9 | [Ar]3d9 | 1
Zn2+ 1s2 2s2 2p6 3s2 3p6 3d10 | [Ar]3d10 | 0
Sr2+ 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 | [Kr] | 0
Ag+ 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 4d10 | [Kr]4d10 | 0
Cd2+ 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 4d10 | [Kr]4d10 | 0
Sn2+ 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 | [Kr]5s2 4d10 | 0
N3- 1s2 2s2 2p6 | [Ne] | 0
O2- 1s2 2s2 2p6 | [Ne] | 0
F- 1s2 2s2 2p6 | [Ne] | 0
P3- 1s2 2s2 2p6 3s2 3p6 | [Ar] | 0
S2- 1s2 2s2 2p6 3s2 3p6 | [Ar] | 0
Cl- 1s2 2s2 2p6 3s2 3p6 | [Ar] | 0
Se2- 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 | [Kr] | 0
Br- 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 | [Kr] | 0
I- 1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 | [Xe] | 0`.split('\n').map(l => { const [a, sh, u] = l.split('|').map(s => s.trim()); const i = a.indexOf(' '); return { id: a.slice(0, i), full: a.slice(i + 1), sh, u: +u }; });
const HBY = {}; HAND.forEach(h => HBY[h.id] = h);
for (const h of HAND) {
  const x = K.sp(h.id), c = K.ionCfg(x.Z, x.q);
  ok(K.plain(K.fullC(c)) === h.full, `${h.id} full: ${K.plain(K.fullC(c))} (hand: ${h.full})`);
  ok(K.plain(K.cfgText(x.Z, x.q)) === h.sh, `${h.id} shorthand: ${K.plain(K.cfgText(x.Z, x.q))} (hand: ${h.sh})`);
  const sum = h.full.split(' ').reduce((a, t) => a + +t.replace(/^\d[spdf]/, ''), 0); ok(sum === x.e, `${h.id}: hand list adds to ${sum}, not ${x.e}`);
}

/* every species that can show up in play */
const ALL = new Set();
for (const course of ['1A', '3A']) { for (const m of ['learn', 'stack']) K.levelsFor(m, course).forEach(l => (l.sp || l.pool).forEach(s => ALL.add(s))); K.RUSH_POOL[course].forEach(s => ALL.add(s)); }
console.log(`   ${ALL.size} species in play`);
for (const id of ALL) ok(HBY[id], `${id} is in play but not in the hand-checked list`);

console.log('3. shortC = cfgText');
for (const id of ALL) { const x = K.sp(id); ok(K.shortC(K.ionCfg(x.Z, x.q), x.Z, x.q) === K.cfgText(x.Z, x.q), id); }

console.log('4. Right moves build the right diagram');
function playRight(id) {
  const x = K.sp(id), core = x.q === 0 ? K.autoCore(x.Z) : 0, st = K.setup(x, core), B = st.B;
  let guard = 0;
  if (st.phase === 'add') { let h; while ((h = K.hintAdd(B, st.T)) && guard++ < 80) { const j = K.judgeAdd(B, st.T, h.k, h.i, h.spin, x); if (!j.ok) return 'hint move refused: ' + j.slip; K.place(B, h.k, h.i, h.spin); } }
  else { let left = x.q; while (left-- > 0) { const h = K.hintRemove(B), j = K.judgeRemove(B, h.k, h.i, x); if (!j.ok) return 'hint removal refused: ' + j.slip; K.takeOut(B, h.k, h.i); } }
  return B;
}
const valid = B => K.SUBS.every(s => B[s.k].every(b => b.length <= 2 && (b.length < 2 || b[0] !== b[1])));
for (const id of ALL) {
  const B = playRight(id), h = HBY[id]; if (typeof B === 'string') { bad(id + ': ' + B); continue; }
  const x = K.sp(id);
  ok(K.plain(K.fullC(K.counts(B))) === h.full, `${id} built ${K.plain(K.fullC(K.counts(B)))}`);
  ok(K.unpaired(B) === h.u, `${id}: ${K.unpaired(B)} unpaired, hand says ${h.u}`);
  ok(valid(B), id + ': a box breaks Pauli');
  ok(K.total(B) === x.e, id + ': electron total');
}

console.log('5. Random taps only build right diagrams');
let accepted = 0;
for (const id of ALL) for (let run = 0; run < 200; run++) {
  const x = K.sp(id), st = K.setup(x, x.q === 0 ? K.autoCore(x.Z) : 0), B = st.B; let steps = 0;
  const boxes = []; K.SUBS.forEach(s => B[s.k].forEach((_, i) => boxes.push([s.k, i])));
  if (st.phase === 'add') { while (K.nextAdd(B, st.T) && steps++ < 6000) { const [k, i] = boxes[Math.floor(Math.random() * boxes.length)], spin = Math.random() < .5 ? 'u' : 'd'; const j = K.judgeAdd(B, st.T, k, i, spin, x); if (j.ok) { K.place(B, k, i, spin); accepted++; } else ok(j.why && j.slip, id + ' refusal without a reason'); } }
  else { let left = x.q; while (left > 0 && steps++ < 6000) { const [k, i] = boxes[Math.floor(Math.random() * boxes.length)]; const j = K.judgeRemove(B, k, i, x); if (j.ok) { K.takeOut(B, k, i); left--; accepted++; } else ok(j.why && j.slip, id + ' refusal without a reason'); } }
  const h = HBY[id];
  if (K.plain(K.fullC(K.counts(B))) !== h.full || K.unpaired(B) !== h.u || !valid(B)) { bad(`${id} random run ended on ${K.plain(K.fullC(K.counts(B)))} with ${K.unpaired(B)} unpaired`); break; }
}
console.log(`   ${accepted} accepted random moves`);

console.log('6. Every rule explains itself');
function board(id) { const x = K.sp(id); const st = K.setup(x, x.q === 0 ? K.autoCore(x.Z) : 0); return Object.assign(st, { x }); }
function upTo(st, nAdds) { for (let i = 0; i < nAdds; i++) { const h = K.hintAdd(st.B, st.T); K.place(st.B, h.k, h.i, h.spin); } return st; }
const slip = (st, k, i, spin) => K.judgeAdd(st.B, st.T, k, i, spin, st.x).slip;
const outSlip = (st, k, i) => K.judgeRemove(st.B, k, i, st.x).slip;
let s;
s = board('K'); ok(slip(s, '3,2', 0, 'u') === 'aufbau' && /4s fills before 3d/.test(K.judgeAdd(s.B, s.T, '3,2', 0, 'u', s.x).why), 'K into 3d → 4s fills before 3d');
s = board('Li'); upTo(s, 2); ok(slip(s, '2,1', 0, 'u') === 'aufbau', 'Li third electron into 2p → Aufbau');
s = board('He'); upTo(s, 1); ok(slip(s, '1,0', 0, 'u') === 'pauli', 'He ↑↑ → Pauli');
s = board('He'); ok(slip(s, '1,0', 0, 'd') === 'upFirst', 'He first electron ↓ → start with ↑');
s = board('C'); upTo(s, 5); ok(slip(s, '2,1', 0, 'd') === 'hund', 'C pairs in 2p → Hund');
s = board('C'); upTo(s, 5); ok(slip(s, '2,1', 1, 'd') === 'hundSpin', 'C second 2p electron ↓ in an empty box → same way');
s = board('Ne'); upTo(s, 10); ok(slip(s, '2,1', 0, 'u') === 'done', 'complete atom');
s = board('Na'); ok(slip(s, '2,1', 0, 'u') === 'boxFull', 'Na core box is full');
s = board('O'); upTo(s, 4); ok(slip(s, '2,0', 0, 'u') === 'boxFull' || slip(s, '2,0', 0, 'u') === 'subFull', 'O: 2s full');
s = board('Cr'); upTo(s, 1); ok(slip(s, '4,0', 0, 'd') === 'exception', 'Cr second 4s electron → exception');
s = board('Cu'); upTo(s, 1); ok(/Filled d better than filled s/.test(K.judgeAdd(s.B, s.T, '4,0', 0, 'd', s.x).why), 'Cu → filled d');
s = board('Mo'); upTo(s, 1); ok(slip(s, '5,0', 0, 'd') === 'exception', 'Mo → exception');
s = board('Ga'); upTo(s, 2); ok(slip(s, '4,1', 0, 'u') === 'aufbau' && /d-block/.test(K.judgeAdd(s.B, s.T, '4,1', 0, 'u', s.x).why), 'Ga 4p before 3d → d-block first');
s = board('Fe2+'); ok(outSlip(s, '3,2', 0) === 'fourS', 'Fe2+ removing 3d first → 4s leave first');
s = board('Al3+'); ok(outSlip(s, '3,0', 0) === 'highL', 'Al3+ removing 3s first → 3p first');
s = board('Na+'); ok(outSlip(s, '2,1', 0) === 'highN', 'Na+ removing 2p → highest n');
s = board('Fe3+'); K.takeOut(s.B, '4,0', 0); K.takeOut(s.B, '4,0', 0); ok(outSlip(s, '3,2', 2) === 'hundOut', 'Fe3+ from a single 3d box → take from the paired box');
s = board('Fe3+'); ok(outSlip(s, '5,0', 0) === 'emptyBox', 'empty box');
s = board('O2-'); ok(slip(s, '3,0', 0, 'u') === 'aufbau', 'O2- into 3s → 2p first');
s = board('Cu2+'); ok(outSlip(s, '3,2', 0) === 'fourS', 'Cu2+ removing 3d first → 4s leave first');

console.log('7. Pick the configuration');
for (const id of ALL) for (let r = 0; r < 3; r++) {
  if (K.sp(id).Z <= 2) continue;   /* H and He have too few real mistakes: the game never asks them (Present to class skips them too) */
  const q = K.configQ(id);
  ok(q.options.length === 4, `${id}: ${q.options.length} choices`);
  ok(new Set(q.options.map(K.plain)).size === q.options.length, `${id}: duplicate choices`);
  ok(K.plain(q.answer) === HBY[id].sh, `${id}: answer ${K.plain(q.answer)}`);
  q.options.slice(1).forEach(o => { ok(q.whyNot[o], `${id}: no reason for ${K.plain(o)}`); ok(K.plain(o) !== HBY[id].sh, `${id}: a wrong choice is right`); });
}
for (const id of ALL) { const x = K.sp(id); if (x.q || x.Z <= 10) continue; const c = K.coreQ(id); ok(c.opts.includes(c.right), id + ' core choices'); c.opts.forEach(N => ok(N === c.right || c.whyNot[N], id + ' core reason ' + N)); }

console.log('8. Levels');
for (const course of ['1A', '3A']) for (const m of ['learn', 'stack']) {
  const ids = new Set();
  for (const l of K.levelsFor(m, course)) {
    ok(!ids.has(l.id), `${m} ${l.id}: id used twice`); ids.add(l.id);
    const list = l.sp || l.pool; ok(list && list.length, l.id + ': no species');
    ok(!l.n || l.n <= list.length, l.id + ': n larger than the list');
    const R = K.rowsFor(list);
    for (const id of list) {
      const x = K.sp(id); ok(!K.NOT_PLAYED.has(x.Z), `${l.id}: ${id} is not taught`);
      const c = K.ionCfg(x.Z, x.q), nc = K.neutralCfg(x.Z), cr = K.coreRows(K.autoCore(x.Z));
      for (const cc of [c, nc]) for (const k in cc) if (cc[k] > 0) { const i = K.SUB[k].i; ok(i <= R.max && (i >= R.min || i < cr), `${l.id}: ${id} needs ${k}, outside rows ${R.min}–${R.max}`); }
      if (l.core) ok(x.q === 0 && x.Z > 10, `${l.id}: core level needs neutral atoms past Ne (${id})`);
    }
  }
}
for (const c of ['1A', '3A']) { const R = K.rowsFor(K.RUSH_POOL[c]); ok(R.min === 0, 'rush rows'); }

console.log('9. Hotel Inspector rooms');
const SHOW = (B) => K.SUBS.filter(s => B[s.k].some(b => b.length)).map(s => s.nm + ':' + B[s.k].map(b => b.join('') || '_').join(' ')).join('  ');
let made = 0; const byKind = {};
for (const id of ALL) {
  const x = K.sp(id), R = K.rowsFor([id]);
  for (const kind of ['ok', ...K.ALLK]) for (let t = 0; t < 12; t++) {
    const r = K.makeRoom(id, kind, R); if (!r) break; made++; byKind[kind] = (byKind[kind] || 0) + 1;
    const f = K.faults(r.B, x);
    ok(f.join() === (r.rule || ''), `${id} ${kind}: breaks [${f}] not [${r.rule}]  ${SHOW(r.B)}`);
    ok(K.faults(r.fix, x).length === 0 && K.plain(K.fullC(K.counts(r.fix))) === HBY[id].full, `${id} ${kind}: fixed room is wrong`);
    if (kind !== 'ok') ok(r.why && r.why.length > 20, `${id} ${kind}: no reason`);
    if (Array.isArray(r.rows)) for (const k of r.rows) { const i = K.SUB[k].i; ok(i >= R.min && i <= R.max, `${id} ${kind}: mistake row ${k} is off screen`); }
    if (kind !== 'ok' && Array.isArray(r.rows)) { ok(r.rows.length > 0, `${id} ${kind}: no rows`);
      /* every subshell that changed is one of the rows a tap can find */
      K.SUBS.forEach(s => { if (JSON.stringify(r.B[s.k]) !== JSON.stringify(r.fix[s.k])) ok(r.rows.includes(s.k), `${id} ${kind}: ${s.nm} changed but is not a mistake row`); }); }
    if (r.rows === 'any') ok(r.rule === 'count', `${id} ${kind}: 'any' rows only for the count`);
    /* nothing changes inside the noble-gas core */
    const cr = K.coreRows(K.autoCore(x.Z)); K.SUBS.slice(0, cr).forEach(s => ok(JSON.stringify(r.B[s.k]) === JSON.stringify(r.fix[s.k]), `${id} ${kind}: core ${s.nm} changed`));
  }
}
console.log(`   ${made} rooms checked: ` + Object.entries(byKind).map(([k, v]) => k + ' ' + v).join(', '));
for (const course of ['1A', '3A']) for (const m of ['learn', 'stack']) for (const l of K.levelsFor(m, course)) {
  const list = l.sp || l.pool; ok(l.kinds && l.kinds.length, l.id + ': no kinds');
  for (let t = 0; t < 40; t++) { const rooms = K.planRooms(list, l.kinds, 1); ok(rooms.every(Boolean), l.id + ': a room could not be made');
    ok(rooms[1].kind === 'ok', l.id + ': no right room'); ok(rooms.filter(r => r.kind !== 'ok').length >= list.length - 2, `${l.id}: too many rooms fell back to no mistake (${rooms.map(r => r.kind)})`);
    for (const r of rooms) if (r.kind !== 'ok') ok(l.kinds.includes(r.kind), l.id + ': kind outside the level'); }
}
/* what each kind looks like, by hand */
const R1 = id => K.rowsFor([id]), rm = (id, k) => K.makeRoom(id, k, R1(id), () => 0.99);
let q;
q = rm('He', 'pauli'); ok(SHOW(q.B) === '1s:dd', 'He Pauli room: ' + SHOW(q.B));
q = rm('N', 'hundPair'); ok(SHOW(q.B) === '1s:ud  2s:ud  2p:ud u _', 'N Hund pair room: ' + SHOW(q.B));
q = rm('N', 'hundSpin'); ok(SHOW(q.B) === '1s:ud  2s:ud  2p:u u d', 'N Hund spin room: ' + SHOW(q.B));
q = rm('K', 'aufbauJump'); ok(/4s fills before 3d/.test(q.why) && q.B['3,2'][0].join('') === 'u' && !q.B['4,0'][0].length, 'K 3d room');
q = rm('Fe', 'd4s'); ok(K.plain(K.fullC(K.counts(q.B))) === '1s2 2s2 2p6 3s2 3p6 3d8', 'Fe d4s room: ' + K.plain(K.fullC(K.counts(q.B))));
q = rm('Fe2+', 'ion4s'); ok(K.plain(K.fullC(K.counts(q.B))) === '1s2 2s2 2p6 3s2 3p6 4s2 3d4' && /4s leave first/.test(q.why), 'Fe2+ ion room: ' + K.plain(K.fullC(K.counts(q.B))));
q = rm('Cr', 'exc'); ok(K.plain(K.fullC(K.counts(q.B))) === '1s2 2s2 2p6 3s2 3p6 4s2 3d4', 'Cr exception room');
q = rm('O2-', 'count'); ok(K.total(q.B) === 8 && q.rows === 'any', 'O2- drawn as O');
q = rm('Na+', 'ion4s'); ok(q === null, 'Na+ has no 4s rule');
q = rm('H', 'count'); ok(q === null, 'H has no count room (it would be empty)');
q = rm('Cu+', 'ion4s'); ok(K.plain(K.fullC(K.counts(q.B))) === '1s2 2s2 2p6 3s2 3p6 4s1 3d9', 'Cu+ ion room');

console.log('10. Fix it: every room can be fixed by taps');
/* a tap cycle reaches every right box state from every state, in at most 3 taps */
for (const st of Object.keys(K.BOX_NEXT)) for (const goal of ['', 'u', 'ud']) { let v = st, t = 0; while (v !== goal && t < 4) { v = K.BOX_NEXT[v]; t++; } ok(v === goal && t <= 3, `box ${st || 'empty'} → ${goal || 'empty'}: ${t} taps`); }
let fixedRooms = 0, tapsAll = 0;
for (const id of ALL) {
  const x = K.sp(id), R = K.rowsFor([id]);
  for (const kind of K.ALLK) for (let t = 0; t < 6; t++) {
    const r = K.makeRoom(id, kind, R); if (!r) break;
    const B = K.copyB(r.B); ok(!K.isFixed(B, x), `${id} ${kind}: counts as fixed before any tap`);
    let taps = 0;
    for (const s of K.SUBS) B[s.k].forEach((b, i) => { let g = 0; while (b.join('') !== r.fix[s.k][i].join('') && g++ < 4) { K.tapFix(B, s.k, i); b = B[s.k][i]; taps++; } });
    ok(K.isFixed(B, x), `${id} ${kind}: tapping to the fix does not count as fixed`);
    ok(JSON.stringify(r.B) !== JSON.stringify(B), `${id} ${kind}: the room board was changed by the fix copy`);
    /* every changed box is on screen (never the hidden core) */
    K.SUBS.forEach(s => { if (JSON.stringify(r.B[s.k]) !== JSON.stringify(r.fix[s.k])) ok(s.i >= R.min && s.i <= R.max, `${id} ${kind}: fix needs hidden ${s.nm}`); });
    fixedRooms++; tapsAll += taps;
  }
}
console.log(`   ${fixedRooms} rooms fixed by taps (${(tapsAll / fixedRooms).toFixed(1)} taps each on average)`);
/* other right diagrams count as fixed too: N 2p as _ ↑ ↑ ↑ is the same as ↑ ↑ ↑ ; C 2p as _ ↑ ↑ */
{ const x = K.sp('C'), B = K.emptyBoard(); K.fillCounts(B, K.ionCfg(6, 0)); B['2,1'] = [[], ['u'], ['u']]; ok(K.isFixed(B, x), 'C 2p _ ↑ ↑ counts as fixed');
  B['2,1'] = [['u'], ['d'], []]; ok(!K.isFixed(B, x), 'C 2p ↑ ↓ _ is not fixed'); }
/* progress from v1 (same level ids) must not show on v2 levels: a separate saved journey */
{ const html = src; ok(/const JK2=JK\+'2'/.test(html) && /localStorage\.setItem\(JK2,/.test(html) && !/localStorage\.setItem\(JK,/.test(html), 'v2 saves its journey under its own key');
  ok(/J\.xp=o\.xp\|\|0;J\.seen=o\.seen\|\|\{\}/.test(html), 'only XP and seen cutscenes come over from v1'); }

console.log('11. Two-mistake rooms, comeback rooms, Daily Inspection, unpaired electrons');
{ let dbl = 0, seen = {};
  for (const id of ALL) { const R = K.rowsFor([id]), x = K.sp(id);
    for (let t = 0; t < 8; t++) { const r = K.makeDouble(id, R); if (!r) break; dbl++;
      const [a, b] = r.parts; seen[a.rule + '+' + b.rule] = 1;
      ok(a.rule !== b.rule, `${id} double: two different rules`);
      ok(K.faults(r.B, x).slice().sort().join() === [a.rule, b.rule].sort().join(), `${id} double: faults are not the two rules`);
      ok(!a.rows.some(k => b.rows.includes(k)), `${id} double: parts share a row`);
      for (const [p, q] of [[a, b], [b, a]]) { const C = K.copyB(r.B); p.rows.forEach(k => C[k] = r.fix[k].map(v => v.slice()));
        ok(K.faults(C, x).join() === q.rule, `${id} double: fixing ${p.rule} first does not leave just ${q.rule}`);
        q.rows.forEach(k => C[k] = r.fix[k].map(v => v.slice())); ok(K.isFixed(C, x), `${id} double: fixing both is not fixed`); }
      [...a.rows, ...b.rows].forEach(k => ok(K.SUB[k].i >= R.min && K.SUB[k].i <= R.max, `${id} double: row off screen`)); } }
  console.log(`   ${dbl} two-mistake rooms, ${Object.keys(seen).length} rule pairs`);
  ok(dbl > 100, 'too few two-mistake rooms can be made');
  /* every level that asks for two-mistake rooms gets them */
  for (const course of ['3A', '1A']) for (const mode of ['learn', 'stack']) for (const L of K.levelsFor(mode, course)) if (L.double) {
    let got = 0; for (let t = 0; t < 30; t++) { const list = L.sp || L.pool, ids = L.pool ? list.slice(0, L.n) : list.slice(0, L.n || list.length);
      const q = K.planLevel(L, ids, 1); got += q.filter(r => r.kind === 'double').length;
      ok(q[1].kind === 'ok', `${L.id}: the right room was replaced`); }
    ok(got >= 30 * L.double * 0.9, `${L.id}: only ${got} two-mistake rooms in 30 plans (wants ${L.double} each)`); }
  /* comeback: same kind, a valid room */
  for (const L of [...K.LEARN, ...K.STACK]) { const list = L.sp || L.pool;
    for (const r of K.planRooms(list.slice(0, 6), L.kinds, 0)) { if (r.kind === 'ok') continue; const b = K.comebackRoom(list, r);
      ok(b && b.kind === r.kind && b.again, `${L.id}: no comeback room for ${r.kind}`); if (b) ok(K.faults(b.B, b.x).join() === b.rule, `${L.id}: comeback room breaks the wrong rule`); } }
  /* Daily Inspection: the same rooms for the same day and course, different on another day, one right room, one two-mistake room */
  for (const course of ['3A', '1A']) for (const day of ['2027-01-20', '2027-02-14', '2027-03-03']) {
    const a = K.dailyPlan(day, course), b = K.dailyPlan(day, course), c2 = K.dailyPlan('2027-04-01', course);
    ok(a.length === K.DAILY_N, `daily ${day}: ${a.length} rooms`);
    ok(JSON.stringify(a.map(r => [r.id, r.kind, r.B])) === JSON.stringify(b.map(r => [r.id, r.kind, r.B])), `daily ${day} ${course}: not the same twice`);
    ok(a.map(r => r.id).join() !== c2.map(r => r.id).join(), `daily ${day}: same guests as another day`);
    ok(a.filter(r => r.kind === 'ok').length === 1, `daily ${day}: right rooms ${a.filter(r => r.kind === 'ok').length}`);
    ok(a.some(r => r.kind === 'double'), `daily ${day} ${course}: no two-mistake room`);
    a.forEach(r => ok(K.RUSH_POOL[course].includes(r.id), `daily ${day}: ${r.id} not in CHEM ${course}`)); }
  /* unpaired electrons, hand-checked */
  const U = { H: 1, He: 0, C: 2, N: 3, O: 2, Ne: 0, Fe: 4, 'Fe2+': 4, 'Fe3+': 5, Cr: 6, Cu: 1, 'Cu+': 0, 'Cu2+': 1, Mn: 5, 'Zn2+': 0, 'O2-': 0, Ni: 2, 'Co2+': 3, Ti: 2, 'Ti2+': 2, Ag: 1, Mo: 6 };
  for (const id in U) ok(K.unpairedOf(K.sp(id)) === U[id], `${id}: ${K.unpairedOf(K.sp(id))} unpaired, should be ${U[id]}`);
  for (const id of ALL) { const m = K.magQ(K.sp(id)); ok(m.opts.length === 4 && new Set(m.opts).size === 4 && m.opts[0] === m.ans, `${id}: magnetism choices`);
    ok(m.opts.slice(1).every(o => m.whyNot[o]), `${id}: a wrong unpaired choice has no reason`); ok(/paramagnetic|diamagnetic/.test(m.ans), `${id}: no magnetism word`);
    ok((m.n === 0) === /diamagnetic/.test(m.ans), `${id}: magnetism word is wrong`); } }

console.log(fails ? `\n${fails} problem(s) in ${n} checks` : `\nAll ${n} checks pass.`);
process.exit(fails ? 1 : 0);
