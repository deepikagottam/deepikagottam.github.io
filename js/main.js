import { initNetwork } from './network.js';
import { initTerminal } from './terminal.js';
import { initArsenal } from './arsenal.js';
import { initLab } from './lab.js';
import { PROFILE } from './data.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reducedMotion) document.documentElement.classList.add('js-motion');

// ---------- resume: buttons stay hidden unless the PDF is actually published ----------
let resumeOk = false;
fetch(PROFILE.resume, { method: 'HEAD' })
  .then((r) => {
    const type = r.headers.get('content-type') || '';
    if (r.ok && type.includes('pdf')) {
      resumeOk = true;
      document.querySelectorAll('[data-resume]').forEach((el) => { el.hidden = false; });
    }
  })
  .catch(() => {});

// ---------- header, progress, mobile menu ----------
const header = document.querySelector('.site-header');
const progress = document.querySelector('.scroll-progress');
const toggle = document.querySelector('.nav-toggle');
const links = document.getElementById('nav-links');

function onScroll() {
  const y = window.scrollY;
  header.classList.toggle('is-scrolled', y > 12);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.setProperty('--progress', max > 0 ? (y / max).toFixed(4) : 0);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  links.classList.toggle('is-open', open);
  header.classList.toggle('menu-open', open);
}
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
links.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
});
window.matchMedia('(min-width: 861px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

// ---------- active nav link ----------
const navMap = new Map([...links.querySelectorAll('a[href^="#"]')].map((a) => [a.getAttribute('href').slice(1), a]));
const spy = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    navMap.forEach((a) => { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
    const a = navMap.get(entry.target.id);
    if (a) { a.classList.add('is-active'); a.setAttribute('aria-current', 'true'); }
  }
}, { rootMargin: '-45% 0px -50% 0px' });
navMap.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

// ---------- reveal on scroll ----------
const reveals = document.querySelectorAll('.reveal');
if (reducedMotion || !('IntersectionObserver' in window)) {
  reveals.forEach((el) => el.classList.add('is-in'));
} else {
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  reveals.forEach((el) => io.observe(el));
}

// ---------- pipeline "data stream" width ----------
function sizeFlows() {
  document.querySelectorAll('.flow').forEach((f) => f.style.setProperty('--flow-w', `${f.offsetWidth}px`));
}
sizeFlows();
window.addEventListener('resize', sizeFlows);

// ---------- tooltips for chart marks ----------
const tip = document.querySelector('.tooltip');
function showTip(target, x, y) {
  tip.textContent = target.dataset.tip;
  tip.hidden = false;
  const r = tip.getBoundingClientRect();
  const left = Math.min(window.innerWidth - r.width - 12, Math.max(12, x + 14));
  const top = y - r.height - 14 < 8 ? y + 18 : y - r.height - 14;
  tip.style.left = `${left}px`;
  tip.style.top = `${top}px`;
}
document.addEventListener('pointermove', (e) => {
  const t = e.target.closest?.('[data-tip]');
  if (t) showTip(t, e.clientX, e.clientY); else tip.hidden = true;
}, { passive: true });
document.addEventListener('focusin', (e) => {
  const t = e.target.closest?.('[data-tip]');
  if (t) { const r = t.getBoundingClientRect(); showTip(t, r.left + r.width / 2, r.top); }
});
document.addEventListener('focusout', () => { tip.hidden = true; });
window.addEventListener('scroll', () => { if (!tip.hidden && !document.activeElement?.dataset?.tip) tip.hidden = true; }, { passive: true });

// ---------- copy email ----------
document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      btn.textContent = 'Copied ✓';
    } catch {
      btn.textContent = 'Press ⌘/Ctrl+C';
      const range = document.createRange();
      range.selectNodeContents(btn.previousElementSibling);
      const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
    }
    setTimeout(() => { btn.textContent = 'Copy'; }, 2000);
  });
});

document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

// ---------- feature modules ----------
initNetwork(document.querySelector('.hero-canvas'), { reducedMotion });
initTerminal(document.querySelector('.terminal'), { resumeAvailable: () => resumeOk, reducedMotion });
initArsenal(document.querySelector('[data-arsenal]'), document.querySelector('[data-inspector]'));

// Defer the GitHub calls until the lab is near the viewport.
const labRoot = document.querySelector('.lab');
if (labRoot) {
  const labIO = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) { labIO.disconnect(); initLab(labRoot); }
  }, { rootMargin: '600px 0px' });
  labIO.observe(labRoot);
}
