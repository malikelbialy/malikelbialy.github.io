/* ---------- the shop: everything that changes from one brand to the next ---------- */
const SHOP = { name: 'اسم متجرك' };
const SIZES = ['S', 'M', 'L', 'XL', '2XL', '3XL'], UPTO = [60, 71, 83, 95, 110];           // the heaviest weight, in kg, each size still suits
const HEIGHTS = ['أقصر من 168', 'من 168 إلى 182', 'أطول من 182'];
/* man: where the cut-out sits on its studio wall. head, hip and mid steer the crop. ink: header colour that reads on this wall */
const LOOKS = [
  { id: 'amber', name: 'هودي العنبر', tone: '#fff0d6', ink: '#fff', man: [.3773, .4169, .2838, .5831], head: .4169, hip: .903, mid: .509, out: ['S'], pieces: [
    ['هودي ثقيل', 'قطن 450 جم، قبعة مبطّنة', 199, 249], ['بنطلون رياضي', 'قطن 380 جم، رجل واسعة', 149]] },
  { id: 'puffer', name: 'بفر الكريمي', tone: '#e2382b', ink: '#000', man: [.3735, .3723, .3104, .6277], head: .3723, hip: .8615, mid: .5277, out: [], pieces: [
    ['جاكيت بفر', 'حشوة 300 جم، ضد المطر', 349, 429], ['تيشيرت بيج', 'قطن 240 جم، قصّة واسعة', 89], ['بنطلون أسود', 'نايلون، خصر مطاطي', 139]] },
  { id: 'leather', name: 'جلد أسود', tone: '#ff6a13', ink: '#000', man: [.3165, .4208, .3815, .5792], head: .4208, hip: .94, mid: .5046, out: ['3XL'], pieces: [
    ['جاكيت جلد', 'جلد صناعي ثقيل، سحّاب معدن', 389, 460], ['جينز أسود', 'دنم 13 أونصة', 199]] },
  { id: 'tweed', name: 'معطف التويد', tone: '#ffffff', ink: '#000', man: [.3619, .3712, .2908, .6288], head: .3712, hip: .93, mid: .5369, out: [], pieces: [
    ['معطف تويد', 'صوف مخلوط 520 جم', 479, 590], ['بلوفر رقبة عالية', 'قطن ممشّط 240 جم', 139]] },
  { id: 'night', name: 'هودي الليل', tone: '#a9e4ec', ink: '#fff', man: [.31, .3835, .3596, .6165], head: .3835, hip: .9, mid: .4908, out: ['XL'], pieces: [
    ['هودي بسحّاب', 'قطن 420 جم، جيبين', 189, 229], ['بنطلون كارقو', 'قطن 320 جم، ستة جيوب', 179]] },
];
const LOCKED = { id: 'locked', tone: '#fff3e2', man: [.3312, .4319, .3996, .5681], head: .4319, hip: .99, mid: .7308 };
const BY_WEIGHT = [[61, 'night'], [73, 'puffer'], [84, 'amber'], [96, 'leather'], [999, 'tweed']];
const PHOTO = [2600, 2600], MIN = 45, MAX = 130, START = 78;

const given = (document.documentElement.dataset.name || new URLSearchParams(location.search).get('n') || decodeURIComponent(location.hash.slice(1)).match(/^(?!(?:top|looks|drop|desk)$)[\w\u0600-\u06FF-]+$/)?.[0].replace(/-/g, ' ') || '').replace(/[_+]+/g, ' ').trim().slice(0, 24);
if (given) SHOP.name = given;

/* ---------- small tools ---------- */
const $ = (s, n = document) => n.querySelector(s), all = (s, n = document) => [...n.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wide = () => innerWidth >= 900, num = new Intl.NumberFormat('en-US');
const say = (t) => { $('#live').textContent = t; };
document.title = `${SHOP.name} | نموذج موقع`;
all('[data-shop]').forEach((n) => { n.textContent = SHOP.name; n.classList.toggle('ar', /[\u0600-\u06FF]/.test(SHOP.name)); });

const state = { kg: START, tall: 1, bag: [] };
const suits = () => { let i = UPTO.findIndex((k) => state.kg <= k); if (i < 0) i = 5; if (state.tall === 2 && i < 5 && state.kg > UPTO[i] - 5) i++; if (state.tall === 0 && i && state.kg < UPTO[i - 1] + 4) i--; return i; };

/* ---------- a photo in three layers: the wall, a figure painted on it, the model in front ---------- */
const pen = document.createElement('canvas').getContext('2d');
const ink = (text) => { pen.font = '400 100px Anton'; const m = pen.measureText(text); return { w: m.width / 100, up: m.actualBoundingBoxAscent / 100, down: m.actualBoundingBoxDescent / 100, base: .5 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 200 }; };
function scene(look, eager) {
  const wall = el('img', { src: `img/${look.id}.webp`, alt: '', draggable: false, loading: eager ? 'eager' : 'lazy' }), man = el('img', { src: `img/${look.id}-cut.webp`, alt: '', draggable: false, loading: eager ? 'eager' : 'lazy' }), fig = el('span', { className: 'num' });
  const root = el('div', { className: 'scene' }, wall, fig, man); root.style.setProperty('--tone', look.tone); let at = null, box = null;
  return {
    root, look, man,
    /* want: { span: share of the height from hair to hip, top: where the hair starts, x: where the model stands, zone: [left, top, right, bottom] for the figure } */
    fit(w, h, want) {
      const [iw, ih] = PHOTO, s = want.span * h / ((look.hip - look.head) * ih); let top = h * want.top; const foot = top + (1 - look.head) * ih * s; if (foot < h) top += h - foot;   // his feet are cut by the frame, never by air
      const [a, b, c, d] = look.man, k = Math.max(w / iw, h / ih, s) * 1.05; box = want.zone.map((v, i) => v * (i % 2 ? h : w));
      at = { mx: w * want.x + (a - look.mid) * iw * s, my: top + (b - look.head) * ih * s, x: clamp(w * want.x - look.mid * iw * k, w - iw * k, 0), y: clamp(top - look.head * ih * k, h - ih * k, 0) };
      Object.assign(wall.style, { width: `${iw * k}px`, height: `${ih * k}px` }); Object.assign(man.style, { width: `${c * iw * s}px`, height: `${d * ih * s}px` });
      this.text(fig.textContent); this.move(0, 0);
    },
    text(t, like = t.replace(/\d/g, '8')) {                              // every two-digit weight keeps one size, so the figure doesn't jump
      fig.textContent = t; if (!at || !t) return; const m = ink(t), n = ink(like), fs = Math.min((box[2] - box[0]) / n.w, (box[3] - box[1]) / (n.up + n.down));
      Object.assign(fig.style, { fontSize: `${fs}px`, left: `${box[4] === undefined ? (box[0] + box[2] - m.w * fs) / 2 : box[0]}px`, top: `${box[1] + (m.up - m.base) * fs}px` });
    },
    move(dx, dy) { if (!at) return; wall.style.transform = `translate(${at.x - dx * .4}px, ${at.y - dy * .3}px)`; fig.style.transform = `translate(${dx * .9}px, ${dy * .9}px)`; man.style.transform = `translate(${at.mx - dx * .5}px, ${at.my - dy * .25}px)`; },
  };
}

/* ---------- 1. the dial ---------- */
const heroes = LOOKS.map((l) => scene(l, true)), ruler = $('#ruler'), ticks = $('#ticks'); $('#scenes').append(...heroes.map((s) => s.root));
ticks.append(...Array.from({ length: MAX - MIN + 1 }, (_, i) => { const t = el('i', { className: (MIN + i) % 5 ? '' : 'five' }); t.dataset.n = MIN + i; return t; }));
ruler.before(el('div', { className: 'rule' })); $('.rule').append(el('div', { className: 'needle' }), ruler); $('.rule').style.position = 'relative';
const step = () => ticks.firstChild.offsetWidth, slideTo = (kg, smooth) => ruler.scrollTo({ left: (kg - MIN) * step(), behavior: smooth && !calm ? 'smooth' : 'instant' });
$('#tall').append(...HEIGHTS.map((t, i) => { const b = el('button', { type: 'button', textContent: t }); b.onclick = () => { state.tall = i; settle(); }; return b; }));
let lastSize = -1;
function settle() {
  const id = BY_WEIGHT.find(([k]) => state.kg <= k)[1], size = suits();
  heroes.forEach((s) => { s.root.classList.toggle('on', s.look.id === id); if (s.look.id === id) s.text(String(state.kg)); });
  all('#tall button').forEach((b, i) => b.setAttribute('aria-pressed', i === state.tall));
  ruler.setAttribute('aria-valuenow', state.kg); ruler.setAttribute('aria-valuetext', `${state.kg} كيلو، مقاس ${SIZES[size]}`);
  $('#go').replaceChildren('شوف لوكات مقاس', el('b', { textContent: SIZES[size] })); $('#mine').textContent = `${state.kg} كيلو، مقاس ${SIZES[size]}`;
  if (size !== lastSize) { lastSize = size; looks.forEach((l) => { l.wanted = size; l.size = [size, size + 1, size - 1, size + 2, size - 2].find((k) => SIZES[k] && !l.look.out.includes(SIZES[k])); l.draw(); }); }
  header();
}
ruler.onscroll = () => { const kg = clamp(Math.round(ruler.scrollLeft / step()) + MIN, MIN, MAX); if (kg !== state.kg) { state.kg = kg; settle(); } };
ruler.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key]; if (d) { e.preventDefault(); stopIntro(); slideTo(clamp(state.kg + d, MIN, MAX)); } };
let hold = null;
ruler.onpointerdown = (e) => { stopIntro(); if (e.pointerType !== 'mouse') return; hold = { x: e.clientX, from: ruler.scrollLeft }; ruler.classList.add('held'); ruler.setPointerCapture(e.pointerId); };
ruler.onpointermove = (e) => { if (hold) ruler.scrollLeft = hold.from - (e.clientX - hold.x); };
ruler.onpointerup = ruler.onpointercancel = () => { if (!hold) return; hold = null; ruler.classList.remove('held'); slideTo(state.kg, true); };
let intro = 0; const stopIntro = () => { cancelAnimationFrame(intro); intro = 0; ruler.style.scrollSnapType = ''; };
function playIntro() {                                                     // the dial turns by itself once, so people see that it turns
  if (calm) return slideTo(START); const t0 = performance.now(); ruler.style.scrollSnapType = 'none';
  const run = (t) => { const p = clamp((t - t0) / 1700), k = 1 - (1 - p) ** 3; ruler.scrollLeft = mix(54 - MIN, START - MIN, k) * step(); if (p < 1) intro = requestAnimationFrame(run); else stopIntro(); }; intro = requestAnimationFrame(run);
}

/* ---------- 2. the looks ---------- */
const looks = LOOKS.map((look, i) => {
  const s = scene(look, !i), on = look.pieces.map(() => true), fit = el('div', { className: 'fit' }), swap = el('p', { className: 'swap' }); fit.setAttribute('role', 'group'); fit.ariaLabel = 'المقاس';
  const total = el('strong'), was = el('s'), add = el('button', { type: 'button', className: 'btn', textContent: 'حطه بالسلة' }), item = { look, s, size: 2, wanted: 2 };
  fit.append(...SIZES.map((z, k) => { const b = el('button', { type: 'button', textContent: z, disabled: look.out.includes(z) }); if (b.disabled) b.ariaLabel = `${z}، خلص`; b.onclick = () => { item.size = k; item.draw(); }; return b; }));
  const rows = look.pieces.map(([name, spec, now, old], k) => { const c = el('input', { type: 'checkbox', checked: true }); c.onchange = () => { on[k] = c.checked; item.draw(); }; return el('label', { className: 'piece' }, c, el('span', {}, el('b', { textContent: name }), el('small', { textContent: spec })), el('span', { className: 'price' }, ...(old ? [el('s', { textContent: old })] : []), String(now))); });
  add.onclick = () => { look.pieces.forEach((p, k) => { if (on[k]) state.bag.push({ look, piece: k, size: item.size }); }); drawBag(); openBag(); say('انحط بالسلة'); };
  const sheet = el('div', { className: 'sheet' }, el('h2', { textContent: look.name }), swap, fit, ...rows, el('div', { className: 'buy' }, el('p', {}, total, el('small', { textContent: ' ر.س' }), was), add)), shot = el('div', { className: 'shot' }, s.root), root = el('article', { className: 'look' }, shot, sheet);
  item.draw = () => {
    const picked = look.pieces.filter((_, k) => on[k]), sum = picked.reduce((t, p) => t + p[2], 0), full = picked.reduce((t, p) => t + (p[3] ?? p[2]), 0);
    swap.textContent = look.out.includes(SIZES[item.wanted]) ? `مقاسك ${SIZES[item.wanted]} خلص، والأقرب لك ${SIZES[item.size]}` : '';
    all('button', fit).forEach((b, k) => b.setAttribute('aria-pressed', k === item.size)); total.textContent = sum; was.textContent = full > sum ? full : ''; add.disabled = !sum; s.text(SIZES[item.size], SIZES[item.size]);
  };
  $('#looks').append(root); return Object.assign(item, { root, shot });
});

/* ---------- 3. the drop: next Thursday, nine in the evening ---------- */
const opens = new Date(); opens.setHours(21, 0, 0, 0); opens.setDate(opens.getDate() + ((4 - opens.getDay() + 7) % 7)); if (opens <= Date.now()) opens.setDate(opens.getDate() + 7);
const locked = scene(LOCKED), clock = $('#clock'); $('#secret').append(locked.root); locked.man.before(clock); const hands = [el('span'), el('span')]; clock.append(...hands);
function tellTime() {
  const s = Math.max(0, Math.floor((opens - Date.now()) / 1000)), t = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map((v) => String(v).padStart(2, '0'));
  const lines = wide() ? [t.join(':'), ''] : [`${t[0]}:${t[1]}`, `${t[2]}:${t[3]}`]; hands.forEach((h, i) => { if (h.textContent !== lines[i]) h.textContent = lines[i]; });
}
function layClock() {
  const box = $('#drop'), W = box.clientWidth, H = box.clientHeight, m = ink('00:00'), all4 = ink('00:00:00:00'), tall = m.up + m.down; tellTime();
  const at = (h, fs, x, y) => Object.assign(h.style, { fontSize: `${fs}px`, left: `${x}px`, top: `${y + (m.up - m.base) * fs}px` });
  if (wide()) { locked.fit(W, H, { span: .74, top: .27, x: 1, zone: [0, 0, 1, 1] }); at(hands[0], Math.min(W * .93 / all4.w, H * .62 / tall), W * .035, H * .15); }
  else { locked.fit(W, H, { span: .62, top: .37, x: 1.02, zone: [0, 0, 1, 1] }); const fs = Math.min(W * .92 / m.w, H * .23 / tall), x = (W - m.w * fs) / 2; at(hands[0], fs, x, 66); at(hands[1], fs, x, 66 + fs * (tall + .07)); }
}
$('#remind').onclick = (e) => { e.currentTarget.textContent = 'تم، بنذكّرك الخميس 8:45'; e.currentTarget.disabled = true; say('بنذكّرك الخميس 8:45'); };

/* ---------- 4. the owner's screen, with made-up orders ---------- */
const CITIES = ['الرياض', 'جدة', 'الدمام', 'مكة', 'المدينة', 'الخبر', 'أبها', 'تبوك', 'بريدة'], pickOne = (a) => a[Math.floor(Math.random() * a.length)];
const night = { in: 214, orders: 37, sales: 11840, stock: [14, 22, 9, 17, 6, 11], of: [20, 40, 40, 30, 20, 15] };
const oneOrder = () => { const z = pickOne([1, 1, 2, 2, 2, 3, 3, 4, 0, 5]), l = pickOne(LOOKS), p = pickOne(l.pieces); return { z, p }; };
const orderRow = ({ z, p }, when) => el('li', {}, el('b', { textContent: SIZES[z] }), el('span', { textContent: p[0] }), el('span', { textContent: `${pickOne(CITIES)}، ${when}` }));
function drawNight() {
  $('#now-in').textContent = num.format(night.in); $('#now-orders').textContent = num.format(night.orders); $('#now-sales').textContent = num.format(night.sales);
  $('#stock').replaceChildren(...SIZES.map((z, i) => { const low = night.stock[i] <= 5, bar = el('i'); bar.style.scale = `${night.stock[i] / night.of[i]} 1`; return el('li', { className: low ? 'low' : '' }, z, el('span', {}, bar), el('em', { textContent: night.stock[i] ? `باقي ${night.stock[i]}` : 'خلص' })); }));
}
$('#feed').append(...['قبل ثواني', 'قبل دقيقة', 'قبل دقيقتين', 'قبل 3 دقايق', 'قبل 4 دقايق'].map((w) => orderRow(oneOrder(), w))); drawNight();
let beat = 0; const tickNight = () => {
  night.in = clamp(night.in + Math.round(Math.random() * 14 - 6), 160, 420);
  if (Math.random() < .7) { const o = oneOrder(); if (night.stock[o.z]) { night.stock[o.z]--; night.orders++; night.sales += o.p[2]; const row = orderRow(o, 'الآن'), feed = $('#feed'); feed.prepend(row); while (feed.children.length > 6) feed.lastChild.remove(); if (!calm) for (const li of feed.children) li.animate({ transform: ['translateY(-49px)', 'none'] }, { duration: 420, easing: 'cubic-bezier(.2, .8, .2, 1)' }); } } drawNight();
};
new IntersectionObserver(([e]) => { clearInterval(beat); if (e.isIntersecting && !calm) beat = setInterval(tickNight, 1700); }).observe($('#desk'));
let sec = 0; new IntersectionObserver(([e]) => { clearInterval(sec); if (e.isIntersecting) { tellTime(); sec = setInterval(tellTime, 1000); } }).observe($('#drop'));

/* ---------- the bag ---------- */
const bag = $('#bag'), sumBag = () => state.bag.reduce((t, b) => t + b.look.pieces[b.piece][2], 0);
function drawBag() {
  $('#count').textContent = state.bag.length; $('#sum').textContent = num.format(sumBag()); $('#order').disabled = !state.bag.length;
  $('#lines').replaceChildren(...(state.bag.length ? state.bag.map((b, i) => {
    const [name, , price] = b.look.pieces[b.piece], pick = el('select', { ariaLabel: `مقاس ${name}` }, ...SIZES.map((z, k) => el('option', { value: k, textContent: z, selected: k === b.size, disabled: b.look.out.includes(z) }))), gone = el('button', { type: 'button', textContent: 'شيلها' });
    pick.onchange = () => { b.size = +pick.value; }; gone.onclick = () => { state.bag.splice(i, 1); drawBag(); }; return el('li', {}, el('div', {}, el('b', { textContent: name }), el('br'), gone), pick, el('span', { className: 'price', textContent: price }));
  }) : [el('li', { className: 'none', textContent: 'السلة فاضية. اختر لوك وحطه هنا.' })]));
}
const openBag = () => { bag.showModal(); bag.focus(); }; $('#open-bag').onclick = () => { drawBag(); openBag(); }; $('#shut-bag').onclick = () => bag.close(); bag.onclick = (e) => { if (e.target === bag) bag.close(); };
$('#order').onclick = () => {
  const x = el('button', { type: 'button', ariaLabel: 'إغلاق', textContent: '×' }), ping = $('#ping'), row = (a, b) => el('li', {}, a, el('b', { textContent: b })); x.onclick = () => { ping.hidden = true; };
  ping.replaceChildren(el('h3', { textContent: 'طلب جديد' }), el('ul', {}, ...state.bag.map((b) => row(b.look.pieces[b.piece][0], SIZES[b.size])), row('وزن الزبون', `${state.kg} كيلو`), row('المجموع', `${num.format(sumBag())} ر.س`)), el('p', { className: 'why', textContent: 'كذا يوصلك الطلب على جوالك: كل قطعة بمقاسها، بدون ما تسأل كل واحد عن طوله ووزنه في الخاص.' }), x);
  bag.close(); state.bag = []; drawBag(); ping.hidden = false; if (!calm) ping.animate({ transform: ['translateY(-130%)', 'none'] }, { duration: 520, easing: 'cubic-bezier(.2, 1.1, .4, 1)' });
};

/* ---------- sizes and scroll ---------- */
function layout() {
  const w = document.documentElement.clientWidth, h = $('#top').clientHeight, big = wide();
  heroes.forEach((s) => s.fit(w, h, big ? { span: .86, top: .17, x: .47, zone: [.03, .13, .9, .82] } : { span: .62, top: .24, x: .5, zone: [.03, 68 / h, .97, .6] }));
  looks.forEach(({ s, shot }) => { const W = shot.clientWidth, H = shot.clientHeight; s.fit(W, H, big ? { span: .84, top: .2, x: .62, zone: [.045, .13, .8, .87, 1] } : { span: .98, top: .2, x: .64, zone: [.045, 62 / H, .76, .97, 1] }); });
  ruler.style.setProperty('padding', '0'); ticks.style.paddingInline = `${w / 2 - step() / 2}px`; layClock(); header(); drift();
}
function header() {
  const y = scrollY + 34, bar = $('#bar'), top = (n) => n.offsetTop, H = innerHeight, first = $('#looks'), hero = heroes.find((s) => s.root.classList.contains('on')); let a = '#fff', b = '#fff';
  if (y < top(first)) { a = b = hero?.look.ink ?? '#fff'; } else if (y < top($('#drop'))) { const l = LOOKS[clamp(Math.floor((y - top(first)) / looks[0].root.offsetHeight), 0, LOOKS.length - 1)]; b = l.ink; a = wide() ? '#000' : l.ink; } else if (y >= top($('#desk')) && y < top($('footer'))) a = b = '#000';
  $('.who').style.color = a; $('#mine').style.color = b; $('#open-bag').style.color = b; $('#mine').hidden = y < top(first) - H * .4;
}
let point = [0, 0], frame = 0;
function drift() {
  frame = 0; if (calm) return; const H = innerHeight;
  heroes.forEach((s) => { if (s.root.classList.contains('on')) s.move(point[0] * 26, point[1] * 16 + clamp(scrollY / H) * 120); });
  looks.forEach(({ s, root }, i) => { const from = $('#looks').offsetTop + i * root.offsetHeight, p = clamp((scrollY - from) / root.offsetHeight, -1, 1); if (Math.abs(p) < 1) s.move(point[0] * 20, p * 90 + point[1] * 12); });
}
const wake = () => { if (!frame) frame = requestAnimationFrame(drift); };
addEventListener('scroll', () => { header(); wake(); }, { passive: true });
if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { point = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5]; wake(); });
let was = 0; addEventListener('resize', () => { if (innerWidth !== was || wide()) { was = innerWidth; layout(); settle(); slideTo(state.kg); } }); was = innerWidth;
$('#go').onclick = (e) => { e.preventDefault(); scrollTo({ top: $('#looks').offsetTop, behavior: calm ? 'instant' : 'smooth' }); };

settle(); drawBag(); layout();
document.fonts.load('400 100px Anton', '8').then(() => document.fonts.ready).then(() => { layout(); if (scrollY < 40) playIntro(); else slideTo(START); });
