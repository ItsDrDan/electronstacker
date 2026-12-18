/* Builds vet.html: Dr. Dan's vetting checklist for the Study Hub (one link per mode, lesson, level and room kind).
   Run after changing lessons, levels or room kinds:  node tools/make-vet.js
   Lessons and levels come from the CORE block; room kinds from the TRY table (both in index.html). Layout copied from buffertower/vet.html. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), src = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const core = src.split('/*CORE-START*/')[1].split('/*CORE-END*/')[0];
const K = new Function(core + '\nreturn {LEARN,levelsFor};')();
const TRY = new Function('return ' + src.match(/const TRY=(\{[\s\S]*?\});/)[1])();
const esc = s => String(s).replace(/<[^>]+>/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const short = s => { s = esc(s); return s.length > 150 ? s.slice(0, 147).replace(/\s+\S*$/, '') + '…' : s; };
let n = 0;
const item = (q, label, note) => `<li><label><input type="checkbox" data-k="${++n}"><span><a href="./?mute=1&amp;${q.replace(/&/g, '&amp;')}" target="_blank" rel="noopener">${label}</a>${note ? `<small>${note}</small>` : ''}</span></label></li>`;
const sec = (h, items) => `<section><h2>${h}</h2><ol>${items.join('')}</ol></section>`;
const S = [];
S.push(sec('Modes', [
  item('course=3A&mode=learn&level=1', '🎓 Inspector School (CHEM 3A)', 'First visit: the 🧭 tour, the lobby scene, Start right under the bullets.'),
  item('course=3A&mode=stack&level=1', '🛎️ Inspection Levels (CHEM 3A)', '5 lives; a wrong row or a wrong rule costs one. Stars at the end, with “What you practiced”.'),
  item('course=3A&mode=rush', '⏱️ Inspector Rush (CHEM 3A)', '90 seconds; Rush fixes each room for you. Red timer in the last 10 s.'),
  item('course=1A&mode=rush', '⏱️ Inspector Rush (CHEM 1A)', 'Atoms and ions up to Xe.'),
  item('course=3A&mode=daily', '📅 Daily Inspection (CHEM 3A)', 'Same 5 rooms for everyone today; one has two mistakes. Streak, week dots, Copy my result.'),
  item('course=1A&mode=daily', '📅 Daily Inspection (CHEM 1A)', 'Different rooms from 3A; the 🧲 unpaired-electron bonus shows up.'),
  item('course=3A&mode=stack&level=3&present', '📺 Present to class', 'Opens the Present panel (Final Boss Class Game): every other question is a drawn room.'),
]));
for (const c of ['3A', '1A']) {
  S.push(sec(`CHEM ${c} · Inspector School`, K.levelsFor('learn', c).map((l, i) => item(`course=${c}&mode=learn&level=${i + 1}`, `${i + 1}. ${esc(l.title)}`, short(l.intro[0])))));
  S.push(sec(`CHEM ${c} · Inspection Levels`, K.levelsFor('stack', c).map((l, i) => item(`course=${c}&mode=stack&level=${i + 1}`, `${l.bonus ? '🌗' : i + 1 + '.'} ${esc(l.title)}`, `${esc(l.topic)} · ${(l.sp || l.pool).length} guests, ${l.n || (l.sp || l.pool).length} rooms${l.double ? ` · ${l.double} two-mistake room${l.double > 1 ? 's' : ''}` : ''}`))));
}
S.push(sec('Room kinds (3 rooms of one kind, no lives; “Another 3 rooms” at the end). Every fixed room then asks 📝 write the configuration.',
  Object.entries(TRY).map(([k, [t]]) => item(`course=${k === 'mag' ? '1A' : '3A'}&try=${k}`, esc(t) + (k === 'mag' ? '' : ' (CHEM 3A)'), ''))));
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Hotel Inspector! · vetting checklist</title><style>
body{font:16px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;color:#1f2a33;background:#f6f8fb;margin:0;padding:16px}main{max-width:820px;margin:auto}
h1{font-size:22px;margin:0 0 4px}p.lead{margin:0 0 12px;color:#4c5a65}section{background:#fff;border:1px solid #dde4ec;border-radius:14px;padding:10px 14px;margin:12px 0}h2{font-size:17px;margin:4px 0 8px}
ol{list-style:none;margin:0;padding:0}li{border-top:1px solid #eef2f6}li:first-child{border-top:0}label{display:flex;gap:10px;align-items:flex-start;padding:8px 0;cursor:pointer}
input{width:22px;height:22px;flex:none;margin-top:2px}a{font-weight:700;color:#3b4bc4}small{display:block;color:#5b6873;font-size:13.5px}li.done a{color:#5a8f63}
.bar{position:sticky;top:0;background:#f6f8fb;padding:8px 0;display:flex;gap:10px;align-items:center;flex-wrap:wrap}.bar b{font-size:18px}button{min-height:40px;border-radius:10px;border:2px solid #cfd8e2;background:#fff;font-weight:700;padding:6px 12px;cursor:pointer}
textarea{width:100%;min-height:140px;box-sizing:border-box;border:2px solid #cfd8e2;border-radius:10px;padding:8px 10px;font:inherit}
</style></head><body><main><h1>🛎️ Hotel Inspector! · vetting checklist</h1>
<p class="lead">Every mode, lesson, level and room kind, with a link straight to it. Tick each one when it looks right. Ticks and notes stay in this browser only. Links open muted in a new tab.</p>
<div class="bar"><b id="cnt"></b><button type="button" id="clr">Clear ticks</button><a href="./">← Back to the game</a></div>
${S.join('\n')}
<section><h2>📝 Notes</h2><textarea id="notes" placeholder="What to change before it goes on the Study Hub…"></textarea></section>
<p class="lead">Built from the game’s lesson and level lists by tools/make-vet.js.</p></main>
<script>const K='itsdrdan-electronstacker-vet';let s={};try{s=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}};
const bx=[...document.querySelectorAll('input[data-k]')],up=()=>{bx.forEach(b=>b.closest('li').classList.toggle('done',b.checked));document.getElementById('cnt').textContent=bx.filter(b=>b.checked).length+' of '+bx.length+' checked'};
bx.forEach(b=>{b.checked=!!s[b.dataset.k];b.onchange=()=>{s[b.dataset.k]=b.checked;save();up()}});
const nt=document.getElementById('notes');nt.value=s.notes||'';nt.oninput=()=>{s.notes=nt.value;save()};
document.getElementById('clr').onclick=()=>{const keep=s.notes;s={notes:keep};save();bx.forEach(b=>b.checked=false);up()};up();</script></body></html>
`;
fs.writeFileSync(path.join(root, 'vet.html'), html);
console.log(`vet.html: ${n} links`);
