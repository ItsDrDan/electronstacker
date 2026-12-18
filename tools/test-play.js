/* Hotel Inspector play-through test:  node tools/test-play.js
   Opens the game headless (Playwright + Chromium from github/node_modules) and plays it the way a student does, through the
   page's own buttons: tap the row, pick the rule, tap boxes to fix the room, answer the write-it (and unpaired) questions,
   Next room. Shared files from itsdrdan.github.io are served from the local clones next to this repo; nothing is sent anywhere.

   Checks:
   1. Inspector School "Full inspection" (it has a two-mistake room) and every Inspection Level in both courses play to the
      end with no mistakes: ★★★, the two-mistake rooms need both parts fixed, every room ends with the right diagram
   2. a missed room comes back: one wrong row adds a comeback room of the same kind, played later in the level
   3. Daily Inspection: 5 rooms, the streak starts at 1 and does not count twice on the same day
   4. Inspector Rush: rooms fix themselves, the timer ends the round
   5. the 🧪 table opens and outlines the guest, the weak-spot card fills in, Present to class makes room questions
   6. no script errors */
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const { chromium } = require(path.join(ROOT, 'node_modules', 'playwright'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const serve = f => (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) ? null : fs.readFileSync(f);
const srv = http.createServer((q, r) => {
  const b = serve(path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')));
  if (!b) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(q.url.split('?')[0])] || 'text/html' }); r.end(b);
});
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('  ✗ ' + m); } };

(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
  const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.route(/^https:\/\/itsdrdan\.github\.io\//, rt => { const b = serve(path.join(ROOT, decodeURIComponent(new URL(rt.request().url()).pathname)));
    return b ? rt.fulfill({ status: 200, contentType: TYPES[path.extname(rt.request().url().split('?')[0])] || 'text/plain', body: b }) : rt.fulfill({ status: 404, body: '' }); });
  await page.route(/youtube|google|gstatic|script\.google/, rt => rt.abort());
  await page.goto(`http://localhost:${port}/electronstacker/index.html?mute=1`);
  await page.waitForFunction(() => typeof startLevel === 'function' && typeof S === 'object');
  await page.evaluate(() => { localStorage.clear(); J = jBlank(); });

  /* the bot: plays the current room through the buttons. bad=true taps one wrong row first. */
  await page.evaluate(() => {
    const W = ms => new Promise(z => setTimeout(z, ms));
    /* a person's next tap: wait out the double-tap guard (S.armAt) that follows each new step */
    const A = () => W(Math.max(0, S.armAt - performance.now()) + 20);
    window.__playRoom = async (bad) => {
      const r = S.room, log = { id: r.id, kind: r.kind, parts: r.parts.length };
      await W(Math.max(0, S.armAt - performance.now()) + 20);
      if (bad && r.parts.length) { const k = [...$('ladder').querySelectorAll('.row')].map(e => e.dataset.k).find(k => !S.left.some(p => p.rows === 'any' || p.rows.includes(k)));
        if (k) { rowEl(k).click(); await W(30); log.bad = 1; } }
      if (!r.parts.length) { $('okBtn').click(); await W(60); }
      let guard = 0;
      while (S.left.length && guard++ < 3) {
        const p = S.left[0], k = p.rows === 'any' ? $('ladder').querySelector('.row').dataset.k : p.rows[0];
        await A(); rowEl(k).click(); await W(40);
        const b = $('rulePick').querySelector(`.pick[data-r="${p.rule}"]`); if (!b) return { ...log, err: 'no rule button ' + p.rule };
        if (log.fastRule == null && performance.now() < S.armAt - 20) { b.click(); log.fastRule = S.phase === 'rule' && !b.disabled; } /* only counted when the tap lands inside the guard (a stalled machine can pass it) */ /* a 2nd tap of a double tap on the row is ignored */
        await A(); b.click(); await W(60);
        if (S.mode === 'rush') { log.auto = S.phase === 'done'; break; }   /* Rush fixes the room itself */
        if (S.phase !== 'fix') return { ...log, err: 'no fix step after the rule (' + S.phase + ')' };
        await A();
        const rows = p.rows === 'any' ? [...$('ladder').querySelectorAll('.row')].map(e => e.dataset.k) : p.rows;
        for (const q of rows) for (let i = 0; i < S.B[q].length; i++) { let g = 0;
          while (S.phase === 'fix' && !S.lock && S.B[q][i].join('') !== r.fix[q][i].join('') && g++ < 4) { $('ladder').querySelector(`.row[data-k="${q}"] .bx[data-i="${i}"]`).click(); await W(15); } }
        await W(450);
      }
      guard = 0; await A();
      while (S.phase === 'quiz' && guard++ < 4) { const z = S.quiz[0], b = [...$('rulePick').querySelectorAll('.pick')].find(e => e.querySelector('.rt').innerHTML === z.ans);
        if (!b) return { ...log, err: 'right answer missing: ' + z.k }; (log.q = log.q || []).push(z.k);
        if (log.fast == null) { S.qAt = Date.now(); b.click(); log.fast = S.quiz[0] === z && S.phase === 'quiz' && !S.qTry; } /* a too-fast tap is ignored */
        S.qAt = 0; b.click();
        if (S.phase === 'done' && log.fastNext == null) { const rm = S.room; $('nextBtn').click(); log.fastNext = S.room === rm && S.phase === 'done'; } /* Next tapped as the room ends: ignored */
        await W(z === S.quiz[0] ? 30 : 1000); }
      log.phase = S.phase; log.fixed = isFixed(S.B, S.x); return log;
    };
    window.__playLevel = async (mode, i, badAt) => {
      S.mode = mode; startLevel(i); await W(30); $('goBtn').click(); await W(30); const out = [];
      for (let t = 0; t < 40 && S.playing; t++) { const before = S.queue.length; const bad = badAt === 'first' && !out.some(o => o.bad) && S.room.parts.length && S.room.parts[0].rows !== 'any'; const lg = await __playRoom(bad); lg.added = S.queue.length - before; lg.again = !!S.room.again; out.push(lg);
        if (lg.err) break; if (S.phase === 'done') { await A(); $('nextBtn').click(); await W(40); } else break; }
      return { rooms: out, end: $('ovBox').innerText.slice(0, 80), score: S.score, miss: S.miss, st: stars(), backs: S.backs };
    };
  });

  console.log('1. Levels play to the end with no mistakes (both courses)');
  let doubles = 0, quizzes = {}, fastOk = 0, fastBad = 0, fastR = [0, 0], fastN = [0, 0];
  for (const course of ['3A', '1A']) {
    await page.evaluate(c => { S.course = c; }, course);
    const plan = [['learn', await page.evaluate(() => LEARN.findIndex(l => l.id === 'mix'))], ...Array.from({ length: await page.evaluate(() => levelsFor('stack', S.course).length) }, (_, i) => ['stack', i])];
    for (const [mode, i] of plan) {
      const res = await page.evaluate(([m, i]) => __playLevel(m, i, -1), [mode, i]);
      const tag = `${course} ${mode} ${i + 1}`;
      res.rooms.forEach(r => { ok(!r.err, `${tag} ${r.id}: ${r.err}`); ok(r.phase === 'done' && r.fixed, `${tag} ${r.id} ${r.kind}: ended in ${r.phase}, fixed ${r.fixed}`);
        if (r.parts > 1) doubles++; if (r.q) r.fast ? fastOk++ : fastBad++; if (r.fastRule != null) fastR[r.fastRule ? 0 : 1]++; if (r.fastNext != null) fastN[r.fastNext ? 0 : 1]++; (r.q || []).forEach(k => quizzes[k + course] = (quizzes[k + course] || 0) + 1); });
      ok(/inspected|Lesson done/i.test(res.end), `${tag}: no win screen (${res.end.replace(/\s+/g, ' ')})`);
      ok(res.miss === 0 && (mode === 'learn' || res.st === 3), `${tag}: ${res.miss} mistakes, ${res.st} stars`);
      ok(res.score > 0, `${tag}: score 0`);
    }
  }
  console.log(`   two-mistake rooms played: ${doubles}; questions: ${JSON.stringify(quizzes)}`);
  ok(doubles >= 6, 'too few two-mistake rooms played');
  ok(quizzes.cfg3A > 20 && quizzes.cfg1A > 20, 'write-it questions missing');
  ok(quizzes.mag1A > 5 && !quizzes.mag3A, 'unpaired questions should be CHEM 1A only');
  ok(fastBad === 0 && fastOk > 20, `a tap right after a new question appears should be ignored (${fastBad} not ignored)`);
  ok(fastR[1] === 0 && fastR[0] > 20, `a rule tap right after the row tap should be ignored (${fastR[1]} not ignored)`);
  ok(fastN[1] === 0 && fastN[0] > 20, `a Next tap right as the room ends should be ignored (${fastN[1]} not ignored)`);

  console.log('2. A missed room comes back');
  {
    const res = await page.evaluate(() => { S.course = '3A'; return __playLevel('stack', 2, 'first'); });
    const bi = res.rooms.findIndex(r => r.bad), bd = res.rooms[bi] || {};
    ok(bi >= 0, 'the wrong row was not tapped');
    ok(bd.added === 1 && res.backs === 1, `comeback rooms added: ${bd.added}`);
    const ai = res.rooms.findIndex(r => r.again), back = res.rooms[ai]; ok(back && back.kind === bd.kind, `comeback room kind ${back && back.kind} vs ${bd.kind}`);
    ok(ai === Math.min(bi + 3, res.rooms.length - 1), `the comeback room came at ${ai}, missed room at ${bi}`);
    ok(/inspected/i.test(res.end) && res.st === 2, `after one mistake: ${res.st} stars`);
  }

  console.log('3. Daily Inspection');
  {
    const a = await page.evaluate(() => __playLevel('daily', 0, -1)), j1 = await page.evaluate(() => ({ s: J.streak, d: J.dLast, today: today(), b: J.daily[dk(today())] }));
    ok(a.rooms.length === 5 && /All 5 rooms/.test(a.end), `daily: ${a.rooms.length} rooms, end ${a.end}`);
    ok(a.rooms.some(r => r.parts > 1), 'daily: no two-mistake room');
    ok(j1.s === 1 && j1.d === j1.today && j1.b > 0, `daily streak ${JSON.stringify(j1)}`);
    const ids1 = a.rooms.map(r => r.id).join(), b = await page.evaluate(() => __playLevel('daily', 0, -1)), j2 = await page.evaluate(() => J.streak);
    ok(b.rooms.map(r => r.id).join() === ids1, 'daily: different rooms on a replay');
    ok(j2 === 1, `daily: streak counted twice (${j2})`);
    const j3 = await page.evaluate(() => { J.daily = {}; J.dLast = yesterday(); J.streak = 4; dailyDone(); return J.streak; });
    ok(j3 === 5, `daily: streak after yesterday should be 5, got ${j3}`);
    const j4 = await page.evaluate(() => { J.daily = {}; J.dLast = addDays(today(), -2); J.streak = 4; J.freeze = 1; S.day = today(); const s0 = streakNow(); dailyDone(); return { s0, s: J.streak, f: J.freeze }; });
    ok(j4.s0 === 4 && j4.s === 5 && j4.f === 0, `late checkout: one day off is forgiven once ${JSON.stringify(j4)}`);
    const j5 = await page.evaluate(() => { J.daily = {}; J.dLast = addDays(today(), -3); J.streak = 4; J.freeze = 1; S.day = today(); dailyDone(); return J.streak; });
    ok(j5 === 1, `two days off: streak starts over (${j5})`);
    const j6 = await page.evaluate(() => { J.daily = {}; S.day = '2026-01-05'; S.score = 7; dailyDone(); const o = Object.keys(J.daily); S.day = today(); return o; });
    ok(j6.length === 1 && j6[0] === '2026-01-05|' + (await page.evaluate(() => S.course)), `daily is credited to the day it started, per course ${j6}`);
    /* 🔁 spaced comebacks: a missed kind of mistake joins the next Daily Inspection, then comes back 3 and 7 days later */
    const d1 = await page.evaluate(() => { J.due = [{ k: 'pauli', c: S.course, day: today(), step: 0 }]; startLevel(0); return { n: S.queue.length, from: (S.queue.find(r => r.from) || {}).from }; });
    ok(d1.n === 6 && d1.from === 'pauli', `daily with a room due: ${JSON.stringify(d1)}`);
    const d2 = await page.evaluate(() => __playLevel('daily', 0, -1)), d3 = await page.evaluate(() => J.due[0]);
    ok(d2.rooms.length === 6 && /All 6 rooms/.test(d2.end), `daily with the comeback room played: ${d2.rooms.length} ${d2.end}`);
    ok(d3 && d3.step === 1 && d3.day === (await page.evaluate(() => addDays(today(), 3))), `caught it: next in 3 days ${JSON.stringify(d3)}`);
    const d4 = await page.evaluate(() => { J.due = []; S.mode = 'stack'; const r = makeRoom('O', 'hundPair', rowsFor(['O'])); r.parts = [{ kind: 'hundPair', rule: 'hund', rows: r.rows, why: r.why }]; dueNote(r, false); return J.due; });
    ok(d4.length === 1 && d4[0].k === 'hundPair', `a missed room is saved for another day ${JSON.stringify(d4)}`);
  }

  console.log('4. Inspector Rush');
  {
    const res = await page.evaluate(async () => { const W = ms => new Promise(z => setTimeout(z, ms)); S.mode = 'rush'; startLevel(0); $('goBtn').click(); const out = [];
      for (let t = 0; t < 4; t++) { const r = await __playRoom(); out.push(r); await W(1500); }
      S.rushEnd = performance.now() - 1; loop(performance.now()); await W(50); return { out, end: $('ovBox').innerText.slice(0, 40) }; });
    res.out.forEach(r => ok(!r.err && !r.q && r.parts < 2 && r.phase === 'done' && r.fixed && (r.kind === 'ok' || r.auto), `rush ${r.id}: ${r.err || ''} quiz ${r.q} parts ${r.parts} phase ${r.phase} fixed ${r.fixed}`));
    ok(/time/i.test(res.end), 'rush did not end');
  }

  console.log('5. Periodic table, weak-spot card, Present to class');
  {
    const t = await page.evaluate(async () => { S.mode = 'stack'; startLevel(5); $('goBtn').click(); await new Promise(z => setTimeout(z, 60)); $('ptBtn').click();
      return { open: !$('ptPanel').hidden, me: (document.querySelector('.pe.me') || {}).dataset, z: S.x.Z, n: document.querySelectorAll('.pe').length }; });
    ok(t.open && t.n === 118 && t.me && +t.me.z === t.z, `table: ${JSON.stringify(t)}`);
    const w = await page.evaluate(() => { renderWeak(); return { rows: document.querySelectorAll('#weak .wr').length, txt: $('weak').innerText }; });
    ok(w.rows >= 5, `weak-spot card rows ${w.rows}`);
    const w2 = await page.evaluate(() => { J.rs.hund = { n: 10, ok: 3 }; J.rr.hund = [0, 0, 1, 0, 1, 0, 0, 1, 0, 0]; renderWeak(); return { go: !!$('weakGo'), txt: $('weakGo') && $('weakGo').textContent }; });
    ok(w2.go && /Lesson 2/.test(w2.txt), `weak spot should point at Lesson 2 (Hund): ${JSON.stringify(w2)}`);
    const p = await page.evaluate(() => { const q = cgpMake(10); return q.map(x => ({ room: /Which rule does this room break/.test(x.q), c: x.c.length, u: new Set(x.c).size, x: x.x.length, w: !!x.w })); });
    ok(p.length === 10, `present: ${p.length} questions`);
    ok(p.filter(q => q.room).length >= 4, `present: only ${p.filter(q => q.room).length} room questions`);
    p.forEach((q, i) => ok(q.c === 4 && q.u === 4 && q.x === 4 && q.w, `present question ${i + 1}: ${JSON.stringify(q)}`));
  }

  console.log('6. Script errors');
  ok(errors.length === 0, 'page errors: ' + errors.slice(0, 3).join(' | '));
  await browser.close(); srv.close();
  console.log(fails ? `\n${fails} problem(s) in ${n} checks` : `\nAll ${n} checks pass.`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
