{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* nav: white over the hero, paper once you scroll past it */
const nav = $('#nav'), hero = $('.hero'), menuBtn = $('#menuBtn');
const navIO = new IntersectionObserver(([e]) => nav.classList.toggle('solid', !e.isIntersecting), { rootMargin: '-80px 0px 0px 0px' });
navIO.observe(hero);
menuBtn.addEventListener('click', () => { const o = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', o); });
$$('#menu a, #nav .logo').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); }));

addEventListener('keydown', e => {
  if (e.key === 'Tab' && nav.classList.contains('open')) {
    if (e.shiftKey && document.activeElement === $('.logo', nav)) { e.preventDefault(); $('#menu .pill').focus(); }
    else if (!e.shiftKey && document.activeElement === $('#menu .pill')) { e.preventDefault(); $('.logo', nav).focus(); }
  }
  if (e.key === 'Escape' && nav.classList.contains('open')) { menuBtn.click(); menuBtn.focus(); }
});

/* reveal on scroll */
const revIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revIO.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('[data-reveal]').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; revIO.observe(el); });

/* house gallery */
const track = $('#track');
const cards = $$('.card', track);
let index = 0, drag = null;
const stride = () => cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
function syncGallery() {
  index = Math.max(0, Math.min(cards.length - 1, Math.round(track.scrollLeft / stride())));
  cards.forEach((card, i) => card.classList.toggle('active', index === i));
  $('#prev').disabled = index === 0;
  $('#next').disabled = index === cards.length - 1;
  const count = '0' + (index + 1) + ' / 0' + cards.length;
  if ($('.counter').textContent !== count) $('.counter').textContent = count;
}
function goTo(i) { track.scrollTo({ left: i * stride(), behavior: reduce ? 'auto' : 'smooth' }); }
$('#prev').onclick = () => goTo(index - 1);
$('#next').onclick = () => goTo(index + 1);
track.addEventListener('keydown', e => {
  if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault(); goTo(index + (e.key === 'ArrowLeft' ? -1 : 1));
  }
});
track.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || e.button !== 0) return;
  drag = { start: e.clientX, left: track.scrollLeft, slide: index };
  track.setPointerCapture(e.pointerId);
  track.classList.add('dragging');
});
track.addEventListener('pointermove', e => {
  if (drag) track.scrollLeft = drag.left + drag.start - e.clientX;
});
track.addEventListener('lostpointercapture', () => {
  if (!drag) return;
  const dx = track.scrollLeft - drag.left;
  const end = Math.abs(dx) > stride() * .12 ? drag.slide + Math.sign(dx) : drag.slide;
  drag = null;
  track.classList.remove('dragging');
  goTo(end);
});
track.addEventListener('scroll', syncGallery, { passive: true });
new ResizeObserver(syncGallery).observe(track);
syncGallery();

/* materials pins */
const pins = $$('.pin'), items = $$('#mlist li');
const detail = $('.detail');
function pick(k) {
  const focus = pins.find(p => Number(p.dataset.k) === k);
  const x = focus ? parseFloat(focus.style.left) : 50;
  const y = focus ? parseFloat(focus.style.top) : 50;
  const extra = focus && !reduce ? (detail.clientWidth < 480 ? .027 : .068) : 0;
  $('#detailName').textContent = focus ? ' · ' + focus.getAttribute('aria-label') : '';
  detail.style.setProperty('--focal', x + '% ' + y + '%');
  detail.style.setProperty('--zoom', 1 + extra);
  pins.forEach(p => {
    p.classList.toggle('on', p === focus);
    p.setAttribute('aria-pressed', p === focus);
    // Keep each marker attached to the same point in the enlarged image.
    const left = parseFloat(p.style.left), top = parseFloat(p.style.top);
    p.style.setProperty('--x', (left - x) * extra * detail.clientWidth / 100 + 'px');
    p.style.setProperty('--y', (top - y) * extra * detail.clientHeight / 100 + 'px');
  });
  items.forEach((li, i) => {
    li.classList.toggle('on', i === k);
    li.querySelector('button').setAttribute('aria-expanded', i === k);
    li.querySelector('span').setAttribute('aria-hidden', i !== k);
  });
}
pins.forEach(p => p.addEventListener('click', () => pick(Number(p.dataset.k))));
items.forEach((li, i) => li.querySelector('button').addEventListener('click', () => pick(li.classList.contains('on') ? -1 : i)));
pick(1);
new ResizeObserver(() => pick(items.findIndex(li => li.classList.contains('on')))).observe(detail);

/* scroll-linked: process truck and footer lights */
const road = $('#road'), psteps = $$('#psteps > div'), foot = $('#foot');
const footIO = new IntersectionObserver(([e]) => foot.classList.toggle('lit', e.isIntersecting), { threshold: .4 });
footIO.observe(foot);
let ticking = false;
const onScroll = () => {
  ticking = false;
  const vh = innerHeight;
  const r = road.getBoundingClientRect();
  const t = reduce ? 1 : Math.min(1, Math.max(0, (vh * .85 - r.top) / (vh * .63)));
  const width = $('.truck', road).getBoundingClientRect().width;
  const travel = (r.width - width) * t;
  road.style.setProperty('--turn', (travel / (10 * width / 247)).toFixed(3) + 'rad');
  road.style.setProperty('--bounce', (Math.sin(travel / 17) * .64 * Math.sin(t * Math.PI)).toFixed(3) + 'deg');
  road.style.setProperty('--t', t.toFixed(4));
  psteps.forEach((d, i) => d.classList.toggle('on', t >= i * .29));
};
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);
onScroll();

/* contact form: builds the message, sends nothing */
const form = $('#form'), done = $('#done'), out = $('#out');
$$('[data-model]').forEach(a => a.addEventListener('click', () => {
  form.elements.model.value = a.dataset.model;
  const message = form.elements.msg;
  if (!message.value) message.value = 'Could you send me the floor plan and dimensions?';
  done.classList.remove('show');
}));
form.addEventListener('input', () => done.classList.remove('show'));
form.addEventListener('submit', e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  if (!form.checkValidity()) {
    const f = !d.name ? form.elements.name : form.elements.email; f.focus(); f.reportValidity(); return;
  }
  const body = `Hi Aaron,\n\nMy name is ${d.name}.\nLand: ${d.where || 'not decided yet'}\nFor: ${d.use}\nModel: ${d.model || 'not sure yet'}\n\n${d.msg || ''}\n\nYou can reach me at ${d.email}.`;
  out.textContent = body; done.classList.add('show');
  $('#mailBtn').href = 'mailto:woodswork@gmail.com?subject=' + encodeURIComponent('A WoodsWork house for ' + d.name) + '&body=' + encodeURIComponent(body);
  done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
});
$('#copyBtn').addEventListener('click', async e => { try { await navigator.clipboard.writeText(out.textContent); e.target.textContent = 'Copied ✓'; } catch { e.target.textContent = 'Select the text above to copy'; } });
}
