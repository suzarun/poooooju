import { $, $$, clamp, get, set, calm, buzz, burst, drag, fx, song, start } from './kit.js';
import { options, story } from './words.js';
import { scenes } from './scenes.js';
start(options);

const stage = $('.stage'), tell = $('.tell'), next = $('.next'), prev = $('.prev'), pops = $('.pops'), END = story.length - 1;
pops.innerHTML = scenes.map(s => `<div class="spread">${s.map(l => `<div class="pop">${l}</div>`).join('')}</div>`).join(''); const spreads = $$('.spread'), leaves = $$('.leaf').sort((a, b) => a.dataset.l - b.dataset.l);
let s = 0, goal = 0, held = false, page = -1, raf = 0;

function draw() {
  stage.style.setProperty('--o', clamp(s));
  // Each leaf turns over as the story passes it. The small z keeps the paper in order.
  leaves.forEach((l, i) => { const t = clamp(i ? (s - i - .2) * 1.65 : s * 1.25); l.style.setProperty('--t', t); l.style.setProperty('--z', (t > .5 ? i : leaves.length - i) * .7 + Math.sin(t * Math.PI) * 4 + 'px'); });
  spreads.forEach((x, i) => { const p = clamp(1 - Math.abs(s - i - 1) * 2.1); x.style.setProperty('--p', p); x.style.display = p > .01 ? '' : 'none'; });
  const now = Math.round(s); if (now !== page) { const first = page < 0; page = now; tell.textContent = story[now]; next.textContent = now === 0 ? 'Open the book' : now === END ? 'Close it' : 'Turn the page'; prev.disabled = now === 0; stage.classList.toggle('end', now === END); if (!first) { fx('paper'); buzz(10); song(now > 0); if (now === END) { fx('win'); setTimeout(() => burst(innerWidth / 2, innerHeight * .4, ['#d3243a', '#ffb1c1', '#fff', '#6a3fb5'], { heart: true, n: 34 }), 500); set('read', get('read', 0) + 1); } } }
}
function run() { cancelAnimationFrame(raf); if (calm()) { s = goal; return draw(); } let was = performance.now(); raf = requestAnimationFrame(function f(now) { s += (goal - s) * (1 - Math.exp((was - now) / 190)); was = now; if (Math.abs(goal - s) < .003) s = goal; draw(); if (s !== goal && !held) raf = requestAnimationFrame(f); }); }
const go = to => { goal = clamp(to, 0, END); run(); };
next.onclick = () => go(goal === END ? 0 : goal + 1); prev.onclick = () => go(goal - 1);
let from; drag(stage, { start: e => { if (e.target.closest('button')) return false; from = s; }, move: ({ dx }) => { held = true; s = clamp(from - dx / Math.min(340, innerWidth * .7), Math.max(0, Math.ceil(from) - 1), Math.min(END, Math.floor(from) + 1)); goal = s; draw(); }, end: ({ dx, vx, moved }) => { held = false; if (moved) go(Math.abs(dx) > 60 || Math.abs(vx) > .4 ? (dx < 0 ? Math.floor(from) + 1 : Math.ceil(from) - 1) : Math.round(from)); }, tap: ({ x }) => go(goal === 0 || x > innerWidth / 2 ? goal + 1 : goal - 1) });
addEventListener('keydown', e => { if ($('dialog')) return; if (e.key === 'ArrowRight') go(goal + 1); if (e.key === 'ArrowLeft') go(goal - 1); });
draw();
