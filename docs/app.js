import { T, $, $$, bars, scene, load, esc } from './lib.js';
import { makeRecommender, title } from './model.js';

const books = await load('books.json');
const R = makeRecommender(books);

$('#titles').innerHTML = books.map((b) => `<option value="${esc(title(b.t))}">`).join('');
const picked = new Set();
$('#genres').innerHTML = R.genres.map((g) => `<button type="button" class="chip" aria-pressed="false" data-g="${esc(g)}">${esc(g)}</button>`).join('');

const card = (b, i) => `<article style="display:grid;grid-template-columns:86px 1fr;gap:4px 20px;padding:20px 0;${i ? 'border-top:1px solid var(--line)' : ''}">
  <p class="num" style="grid-row:span 3;font-size:2.5rem;line-height:1;font-weight:700;letter-spacing:-.04em">${b.r.toFixed(2)}</p>
  <h3 style="font-size:1.45rem">${esc(title(b.t))}</h3><p style="color:var(--muted)">${esc(b.a.replaceAll('/', ', '))}. ${esc(b.g)}</p>
  <p style="color:var(--soft)">${esc(b.s.length > 300 ? `${b.s.slice(0, 297).replace(/\s+\S*$/, '')}...` : b.s)}</p></article>`;
let shown = new Set();
function show(head, sub, list) {
  $('#head').textContent = head; $('#found').textContent = sub;
  $('#results').innerHTML = list.map(card).join('');
  shown = new Set(list.map((b) => b.t));
  shelf?.redraw();
}
function byTitle(q) {
  picked.clear(); sync();
  const found = R.find(q);
  if (!found) return show('No book found', q.trim() ? `Nothing on the shelf matches “${q.trim()}”. Try one word from the title, or pick a genre.` : 'Type a title first.', []);
  show(`Because you liked ${title(found.t)}`, `${found.g}, rated ${found.r.toFixed(2)}. Here are the best-rated books that share a genre.`, R.similar(q));
}
function byGenre() {
  sync();
  const g = [...picked];
  if (g.length) show(`Best in ${g.join(', ')}`, 'The five highest-rated books on the shelf.', R.byGenre(g));
  else byTitle($('#title').value);
}
const sync = () => $$('#genres .chip').forEach((c) => c.setAttribute('aria-pressed', String(picked.has(c.dataset.g))));
$('#form').addEventListener('submit', (e) => { e.preventDefault(); byTitle($('#title').value); });
$('#title').addEventListener('change', () => byTitle($('#title').value));
$('#lucky').addEventListener('click', () => { $('#title').value = title(books[Math.floor(Math.random() * books.length)].t); byTitle($('#title').value); });
$('#genres').addEventListener('click', (e) => { const g = e.target.dataset.g; if (!g) return; picked.has(g) ? picked.delete(g) : picked.add(g); byGenre(); });

const tally = R.genres.map((g) => ({ label: g, value: books.filter((b) => b.g.split(',').some((x) => x.trim() === g)).length })).sort((a, b) => b.value - a.value);
bars($('#count'), tally.slice(0, 10));
$$('#count li').forEach((li, i) => { li.style.cursor = 'pointer'; li.addEventListener('click', () => { picked.clear(); picked.add(tally[i].label); byGenre(); $('#dash').scrollIntoView(); }); });
const bins = new Map();
books.forEach((b) => { const k = (Math.floor(b.r * 5 + 1e-9) / 5).toFixed(1); bins.set(k, (bins.get(k) || 0) + 1); });
bars($('#spread'), [...bins].sort((a, b) => b[0] - a[0]).map(([k, n]) => ({ label: `${k} to ${(Number(k) + 0.19).toFixed(2)}`, value: n })));

/* ── hero: all 247 books on the shelf. Hover to pull one out, click to use it. ── */
const TONES = ['#f0b43c', '#b9791c', '#2e6b50', '#e9e3cf', '#8fae9b', '#44806a', '#1f4a39', '#d9c58c'];
const spines = books.map((b, i) => ({ b, w: 0.7 + ((b.t.length * 7) % 10) / 13, h: 0.58 + (b.r - 3) * 0.3, c: TONES[(b.g.length * 3 + b.g.charCodeAt(0) + (i % 2)) % TONES.length], up: 0 }));
let over = null;
const shelf = scene($('#scene'), (g, s) => {
  const rows = s.w > 800 ? 3 : 5, per = Math.ceil(spines.length / rows), top = 84;
  const rh = (s.h - top) / rows;
  const was = over; over = null;
  for (let r = 0; r < rows; r++) {
    const line = spines.slice(r * per, (r + 1) * per), sum = line.reduce((n, p) => n + p.w, 0), base = top + rh * (r + 1) - 12;
    g.globalAlpha = 1; g.fillStyle = T.raise; g.fillRect(0, base, s.w, 4);
    let x = 0;
    for (const p of line) {
      const w = (p.w / sum) * s.w, h = Math.min(rh - 34, rh * p.h * 0.92);
      const hit = s.px >= x && s.px < x + w && s.py > base - h - 14 && s.py < base;
      if (hit) over = p;
      const lift = hit ? 22 : shown.has(p.b.t) ? 14 : Math.max(0, 5 * Math.sin(s.t * 0.9 - x / 170 - r));
      p.up += (lift - p.up) * 0.22;
      const fade = s.w > 800 ? Math.min(1, 0.2 + Math.max(0, x / s.w - 0.18) * 1.5) : r < 2 ? 0.9 : 0.2;
      g.globalAlpha = hit || shown.has(p.b.t) ? 1 : fade;
      g.fillStyle = hit ? T.accent : p.c;
      g.fillRect(x + 1, base - h - p.up, w - 2, h);
      g.fillStyle = 'rgba(5,5,7,.45)'; g.fillRect(x + 1, base - h - p.up + 10, w - 2, 3);
      x += w;
    }
  }
  if (over) {
    g.globalAlpha = 1; g.font = `650 17px ${T.font}`;
    const txt = `${title(over.b.t)}  ${over.b.r.toFixed(2)}`, tw = g.measureText(txt).width + 28, tx = Math.min(Math.max(8, s.px - tw / 2), s.w - tw - 8), ty = Math.max(76, s.py - 70);
    g.fillStyle = T.ink; g.beginPath(); g.roundRect(tx, ty, tw, 38, 10); g.fill();
    g.fillStyle = T.panel; g.fillText(txt, tx + 14, ty + 25);
  }
  g.globalAlpha = 1;
  if (over !== was) $('#scene').style.cursor = over ? 'pointer' : '';
});
$('#scene').addEventListener('click', () => { if (over) { $('#title').value = title(over.b.t); byTitle(over.b.t); $('#dash').scrollIntoView(); } });
byTitle($('#title').value);
