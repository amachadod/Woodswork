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

/* marquee */
const house = '<svg viewBox="0 0 80 70"><path d="M8 32 40 8l32 24v34H8z" fill="#C76F4D"/><rect x="31" y="36" width="18" height="18" rx="9" fill="#FAF6EF"/></svg>';
const phrase = `<span>Wood, hands and <em>time</em> ${house}</span><span>Madeira, mãos e <em>tempo</em> ${house}</span>`;
$('#marq').innerHTML = phrase.repeat(4);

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

/* ---------- module configurator ---------- */
const CAT = {
  sleep:  { name: 'Bedroom', sleeps: 2 },
  living: { name: 'Kitchen + living', sleeps: 0 },
  bath:   { name: 'Bath', sleeps: 0 },
  studio: { name: 'Studio', sleeps: 0 },
  sauna:  { name: 'Sauna', sleeps: 0 },
  bunk:   { name: 'Bunk room', sleeps: 2 }
};
const DEF = ['sleep', 'living', 'bath'];
let customPlan = false;
let layout = [...DEF], deck = false, fresh = -1;
const MAX = 5, W = 120, H = 125, X0 = 40, Y0 = 70;
const chipsBox = $('#addChips'), svg = $('#planSvg');

const glyph = (k, x, y) => {
  const c = '#563F39', a = '#C76F4D', s = `stroke="${c}" stroke-width="1.4" fill="none"`;
  switch (k) {
    case 'sleep': return `<rect x="${x+22}" y="${y+16}" width="76" height="62" rx="4" ${s}/><rect x="${x+28}" y="${y+21}" width="29" height="14" rx="4" ${s}/><rect x="${x+63}" y="${y+21}" width="29" height="14" rx="4" ${s}/><path d="M${x+22} ${y+44}h76" stroke="${a}" stroke-width="1.4"/><rect x="${x+14}" y="${y+92}" width="92" height="20" ${s}/>`;
    case 'living': return `<rect x="${x+8}" y="${y+8}" width="104" height="22" ${s}/><circle cx="${x+30}" cy="${y+19}" r="7" ${s}/><rect x="${x+68}" y="${y+12}" width="30" height="14" rx="3" ${s}/><circle cx="${x+60}" cy="${y+76}" r="18" stroke="${a}" stroke-width="1.4" fill="none"/><circle cx="${x+34}" cy="${y+76}" r="6" ${s}/><circle cx="${x+86}" cy="${y+76}" r="6" ${s}/>`;
    case 'bath': return `<rect x="${x+8}" y="${y+8}" width="46" height="46" ${s}/><path d="M${x+8} ${y+8}l46 46M${x+54} ${y+8}l-46 46" stroke="${a}" stroke-width="1" fill="none"/><ellipse cx="${x+88}" cy="${y+28}" rx="12" ry="16" ${s}/><rect x="${x+70}" y="${y+86}" width="40" height="28" rx="4" ${s}/><circle cx="${x+90}" cy="${y+100}" r="6" ${s}/>`;
    case 'studio': return `<rect x="${x+10}" y="${y+10}" width="100" height="26" ${s}/><circle cx="${x+48}" cy="${y+50}" r="9" stroke="${a}" stroke-width="1.4" fill="none"/><rect x="${x+14}" y="${y+80}" width="40" height="34" ${s}/><path d="M${x+66} ${y+112}h40M${x+70} ${y+102}h32" ${s}/>`;
    case 'sauna': return `<path d="M${x+8} ${y+8}h104v24H${x+32}v84H${x+8}z" ${s}/><path d="M${x+8} ${y+20}h104M${x+20} ${y+32}v84" stroke="${a}" stroke-width="1" fill="none"/><rect x="${x+78}" y="${y+84}" width="26" height="26" rx="3" ${s}/>`;
    case 'bunk': return `<rect x="${x+10}" y="${y+10}" width="44" height="78" rx="3" ${s}/><rect x="${x+66}" y="${y+10}" width="44" height="78" rx="3" ${s}/><path d="M${x+10} ${y+30}h44M${x+66} ${y+30}h44" stroke="${a}" stroke-width="1.4"/>`;
  }
  return '';
};

function renderPlan() {
  const n = layout.length, len = (n * 2.4).toFixed(1);
  const vbW = X0 * 2 + Math.max(n, 3) * W, vbH = Y0 + H + (deck ? 78 : 0) + 40;
  const wid = n * W, ox = X0 + (Math.max(n, 3) * W - wid) / 2;
  let g = '';
  // dimension line
  g += `<g stroke="#563F39" stroke-width="1"><path d="M${ox} ${Y0-30}h${wid}M${ox} ${Y0-38}v16M${ox+wid} ${Y0-38}v16"/></g><text x="${ox+wid/2}" y="${Y0-38}" text-anchor="middle" font-size="14" fill="#563F39">${len} m</text>`;
  g += `<g stroke="#563F39" stroke-width="1"><path d="M${ox+wid+22} ${Y0}v${H}M${ox+wid+14} ${Y0}h16M${ox+wid+14} ${Y0+H}h16"/></g><text x="${ox+wid+34}" y="${Y0+H/2+5}" font-size="14" fill="#563F39">2.5 m</text>`;
  if (deck && n) g += `<g><rect x="${ox-18}" y="${Y0+H}" width="${wid+36}" height="62" fill="#E5C9A2" stroke="#B48A5C" stroke-width="1"/>${Array.from({length: Math.floor((wid+36)/10)}, (_, i) => `<path d="M${ox-18+i*10+10} ${Y0+H}v62" stroke="#C9A77D" stroke-width="1"/>`).join('')}<text x="${ox+wid/2}" y="${Y0+H+38}" text-anchor="middle" font-size="13" fill="#563F39">cedar deck</text></g>`;
  layout.forEach((k, i) => {
    const x = ox + i * W;
    const extra = i >= DEF.length;
    const attrs = extra ? `class="mod${i === fresh ? ' pop' : ''}" data-i="${i}" role="button" tabindex="0" aria-label="Remove future ${CAT[k].name}"` : '';
    g += `<g ${attrs}>` + `<rect x="${x}" y="${Y0}" width="${W}" height="${H}" fill="${extra ? '#EADBC4' : '#FAF6EF'}" stroke="#563F39" stroke-width="5"/>${glyph(k, x, Y0)}<g class="x"><circle cx="${x+W-14}" cy="${Y0+14}" r="10" fill="#C76F4D"/><path d="M${x+W-18} ${Y0+10}l8 8M${x+W-10} ${Y0+10}l-8 8" stroke="#fff" stroke-width="1.6"/></g></g>`;
    if (i) g += `<path d="M${x} ${Y0-6}v${H+12}" stroke="#C76F4D" stroke-width="1.5" stroke-dasharray="4 4"/>`;
  });
  // names under/over modules
  layout.forEach((k, i) => { const x = ox + i * W; g += `<text x="${x+W/2}" y="${Y0+H+(deck?84+18:22)}" text-anchor="middle" font-size="13" fill="#563F39">${CAT[k].name}</text>`; });
  if (!n) g += `<text x="${vbW/2}" y="${Y0+H/2}" text-anchor="middle" font-size="16" fill="#7A675E">Add a module to start</text>`;
  svg.setAttribute('viewBox', `0 0 ${vbW + 40} ${vbH + (deck ? 30 : 0)}`);
  svg.innerHTML = g;
  $$('.mod', svg).forEach(m => {
    const rm = () => { layout.splice(+m.dataset.i, 1); fresh = -1; update(); };
    m.addEventListener('click', rm); m.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); rm(); } });
  });
}
function renderChips() {
  chipsBox.innerHTML = ['sleep','studio','bunk'].map(k => [k,CAT[k]]).map(([k, v]) => `<button class="chip" data-k="${k}" ${layout.length >= MAX ? 'disabled' : ''}><b>+</b>${v.name}</button>`).join('');
  $$('.chip', chipsBox).forEach(b => b.onclick = () => { if (layout.length < MAX) { layout.push(b.dataset.k); fresh = layout.length - 1; update(); } });
}
function update() {
  renderChips(); renderPlan();
  $('#existingPlan').setAttribute('aria-pressed', !customPlan);
  $('#customPlan').setAttribute('aria-pressed', customPlan);
  $('#sendLayout').textContent = customPlan ? 'Discuss a custom layout with Aaron →' : 'Ask Aaron about his layouts →';
  const count = layout.length - DEF.length;
  $('#extensionHint').textContent = count ? (count === 2 ? 'Two extensions shown. ' : '') + 'Select a shaded room to remove it.' : 'Choose a room to extend the house.';
  const n = layout.length;
  $('#sMods').textContent = n; $('#sArea').textContent = n * 6 + ' m²'; $('#sLen').textContent = (n * 2.4).toFixed(1) + ' m';
  $('#sSleep').textContent = layout.reduce((s, k) => s + CAT[k].sleeps, 0);
  $('#deckChip').setAttribute('aria-pressed', deck);
}
$('#deckChip').onclick = () => { deck = !deck; fresh = -1; update(); };
$('#resetChip').onclick = () => { layout = [...DEF]; deck = false; fresh = -1; update(); };
$('#existingPlan').onclick = () => { customPlan = false; update(); };
$('#customPlan').onclick = () => { customPlan = true; update(); };
const layoutText = () => {
  const rooms = layout.slice(DEF.length).map(k => CAT[k].name.toLowerCase());
  return (customPlan ? "I'd like to discuss a custom floor plan." : "Could you show me your available floor plans?")
    + (rooms.length ? ' I might add a ' + rooms.join(' and a ') + ' later.' : '')
    + (deck ? ' I would also like to ask about a cedar deck.' : '');
};
$('#sendLayout').onclick = () => { $('#layoutField').value = layoutText(); $('#contact').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); setTimeout(() => $('#form [name=name]').focus({ preventScroll: true }), 900); };
$('#customBtn').addEventListener('click', () => { const s = $('#form [name=use]'); s.value = 'A custom house'; });
update();

/* scroll-linked: process truck, custom parallax, footer lights */
const road = $('#road'), psteps = $$('#psteps > div'), custom = $('.custom img'), foot = $('#foot');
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
  if (!reduce && custom) { const cr = custom.parentElement.parentElement.getBoundingClientRect(); custom.style.setProperty('--py', ((cr.top + cr.height / 2 - vh / 2) * -0.08).toFixed(1) + 'px'); }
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
  const body = `Hi Aaron,\n\nMy name is ${d.name}.\nLand: ${d.where || 'not decided yet'}\nFor: ${d.use}\nLayout: ${d.layout || 'not sure yet'}\n\n${d.msg || ''}\n\nYou can reach me at ${d.email}.`;
  out.textContent = body; done.classList.add('show');
  $('#mailBtn').href = 'mailto:woodswork@gmail.com?subject=' + encodeURIComponent('A WoodsWork house for ' + d.name) + '&body=' + encodeURIComponent(body);
  done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
});
$('#copyBtn').addEventListener('click', async e => { try { await navigator.clipboard.writeText(out.textContent); e.target.textContent = 'Copied ✓'; } catch { e.target.textContent = 'Select the text above to copy'; } });
}
