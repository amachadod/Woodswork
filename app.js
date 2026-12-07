{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* nav: white over the hero, paper once you scroll past it */
const nav = $('#nav'), hero = $('.hero'), menuBtn = $('#menuBtn');
const navIO = new IntersectionObserver(([e]) => nav.classList.toggle('solid', !e.isIntersecting), { rootMargin: '-80px 0px 0px 0px' });
navIO.observe(hero);
menuBtn.addEventListener('click', () => { const o = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', o); });
$$('#menu a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); }));

/* reveal on scroll */
const revIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revIO.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('[data-reveal]').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; revIO.observe(el); });

/* house gallery */
const track = $('#track');
const step = dir => { const c = track.querySelector('.card'); track.scrollBy({ left: dir * (c.offsetWidth + 24), behavior: reduce ? 'auto' : 'smooth' }); };
$('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1);
track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });

/* materials pins */
const pins = $$('.pin'), items = $$('#mlist li');
const pick = k => { pins.forEach(p => p.classList.toggle('on', p.dataset.k == k)); items.forEach((li, i) => li.classList.toggle('on', i == k)); };
pins.forEach(p => p.addEventListener('click', () => pick(p.dataset.k)));
items.forEach((li, i) => { const b = li.querySelector('button'); b.addEventListener('click', () => pick(i)); b.addEventListener('mouseenter', () => pick(i)); });
pick(1);

/* scroll-linked: process truck and footer lights */
const road = $('#road'), psteps = $$('#psteps > div'), foot = $('#foot');
const footIO = new IntersectionObserver(([e]) => foot.classList.toggle('lit', e.isIntersecting), { threshold: .4 });
footIO.observe(foot);
let ticking = false;
const onScroll = () => {
  ticking = false;
  const vh = innerHeight;
  const r = road.getBoundingClientRect();
  const t = Math.min(1, Math.max(0, (vh * .85 - r.top) / (vh * .7)));
  road.style.setProperty('--t', t.toFixed(4));
  psteps.forEach((d, i) => d.classList.toggle('on', t >= i / 4 - .02 && t > 0));
};
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

/* contact form: builds the message, sends nothing */
const form = $('#form'), done = $('#done'), out = $('#out');
form.addEventListener('submit', e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  if (!d.name || !d.email || !/.+@.+\..+/.test(d.email)) {
    const f = !d.name ? form.name : form.email; f.focus(); f.style.borderColor = '#E5C9A2'; return;
  }
  const body = `Hi Aaron,\n\nMy name is ${d.name}.\nLand: ${d.where || 'not decided yet'}\nFor: ${d.use}\nModel: ${d.model || 'not sure yet'}\n\n${d.msg || ''}\n\nYou can reach me at ${d.email}.`;
  out.textContent = body; done.classList.add('show');
  $('#mailBtn').href = 'mailto:woodswork@gmail.com?subject=' + encodeURIComponent('A WoodsWork house for ' + d.name) + '&body=' + encodeURIComponent(body);
  done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
});
$('#copyBtn').addEventListener('click', async e => { try { await navigator.clipboard.writeText(out.textContent); e.target.textContent = 'Copied ✓'; } catch { e.target.textContent = 'Select the text above to copy'; } });
}
