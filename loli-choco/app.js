/* ---------- the shop: everything that changes from one brand to the next ---------- */
const SHOP = { name: 'اسم محلك', plaque: 35, words: 'مبروك التخرج يا نورة' };
const CREAMS = [['أبيض', '#ffffff'], ['وردي', '#ffb0c2'], ['فستقي', '#d3e69c']];
/* parts: [file, left, top, width, height] as shares of the picture; shut and open: [right %, down %, turn, scale] */
const GOODS = [
  { id: 'double', name: ['دبل', 'شوكولاتة'], text: 'عجينة كاكاو، وقطع شوكولاتة داكنة تذوب من النص.', price: 13, bg: '#ff8fa5', size: [896, 961], shade: [.243, .227], rolls: true, parts: [
    { file: 'double-top', at: [.0056, 0, .9743, .5505], shut: [0, 4.4, 0, 1], open: [-2, -2.500, -4, 1] },
    { file: 'double-low', at: [0, .4391, 1, .5609], shut: [0, -4.4, 0, 1], open: [2, 2.500, 3, 1] }] },
  { id: 'crisp', name: ['كلاسيك', 'مقرمش'], text: 'أطراف مقرمشة، وشوكولاتة حليب بقطع كبيرة.', price: 11, bg: '#54d3bf', size: [887, 872], shade: [.227, .231], rolls: true, parts: [
    { file: 'crisp-crumbs', at: [-.0598, -.0596, 1.0834, 1.1158], shut: [0, 0, -40, .5], open: [-3, 2, 0, 1.080] },
    { file: 'crisp-main', at: [0, 0, 1, 1] }] },
  { id: 'filled', name: ['محشي', 'شوكولاتة'], text: 'قضمة وحدة ويطلع الحشو، ورشة ملح بحري فوقه.', price: 14, bg: '#ffb02e', size: [1385, 1399], shade: [.23, .227], rolls: true, parts: [
    { file: 'filled-crumbs', at: [-.1632, -.2395, .6137, .7184], shut: [22, 26, 0, .3], open: [0, 0, 0, 1] },
    { file: 'filled-main', at: [0, 0, 1, 1] }] },
  { id: 'marble', name: ['براوني', 'ماربل'], text: 'شوكولاتة بيضا وداكنة، مبروشة على الوجه.', price: 18, bg: '#ff9a6b', size: [731, 613], shade: [.227, .27], tilt: -7, tuck: .04, parts: [{ file: 'marble-main', at: [0, 0, 1, 1] }] },
  { id: 'butter', name: ['زبدة', 'بنية'], text: 'زبدة محمّرة على الهادي، وطري من النص.', price: 12, bg: '#ffd93b', size: [1030, 550], shade: [.227, .425], tilt: 4, tuck: .1, grow: 1.12, out: true, parts: [{ file: 'butter-main', at: [0, 0, 1, 1] }] },
  { id: 'almond', name: ['كسر', 'اللوز'], text: 'شوكولاتة داكنة مكسّرة، ولوز محمّص بالملح.', price: 38, bg: '#bda2ff', size: [728, 857], shade: [.268, .227], tilt: 5, tuck: .1, parts: [
    { file: 'almond-b', at: [.0247, -.0665, 1.0948, 1.1179], shut: [0, 0, 30, .45], open: [0, 0, 0, 1.100] },
    { file: 'almond-a', at: [-.1016, .0397, 1.2019, .9393], shut: [0, 0, -24, .5], open: [0, 0, 0, 1.040] },
    { file: 'almond-main', at: [0, 0, 1, 1] }] },
];
const HERO = GOODS.find((g) => g.id === 'filled'), NEAR = [.2116, .3903, .5199, .3345], EYE = [.4751, .5633];

const given = (document.documentElement.dataset.name || new URLSearchParams(location.search).get('n') || decodeURIComponent(location.hash.slice(1)).match(/^(?!(?:top|box|flavours)$)[\w\u0600-\u06FF-]+$/)?.[0].replace(/-/g, ' ') || '').replace(/[_+]+/g, ' ').trim().slice(0, 24);
if (given) SHOP.name = given;

/* ---------- small tools ---------- */
const $ = (s) => document.querySelector(s), all = (s) => document.querySelectorAll(s);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const pct = (x) => `${x * 100}%`, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const good = (id) => GOODS.find((g) => g.id === id), title = (g) => g.name.join(' ');
const say = (t) => { $('#live').textContent = t; };
document.title = `${SHOP.name} | نموذج موقع`;
all('[data-shop]').forEach((n) => { n.textContent = SHOP.name; });
all('[data-plaque]').forEach((n) => { n.textContent = SHOP.plaque; });

function food(g, extra = []) {
  const pic = (file, [x, y, w, h]) => { const i = el('img', { src: `img/${file}.webp`, alt: '', draggable: false, decoding: 'async' }); Object.assign(i.style, { left: pct(x), top: pct(y), width: pct(w), height: pct(h) }); return i; };
  const [sx, sy] = g.shade, shade = pic(`${g.id}-shade`, [-sx, -sy, 1 + 2 * sx, 1 + 2 * sy]); shade.className = 'shade';
  const parts = g.parts.map((p) => { const i = pic(p.file, p.at); i.style.transformOrigin = `${(.5 - p.at[0]) / p.at[2] * 100}% ${(.5 - p.at[1]) / p.at[3] * 100}%`; return { ...p, i }; });
  const spin = el('div', { className: 'spin' }, ...parts.map((p) => p.i), ...extra), root = el('div', { className: 'food' }, shade, spin);
  const at = { w: 0, h: 0 };
  return {
    root, spin, parts, at,
    size(max) { const k = Math.min(max / g.size[0], max / g.size[1]) * (g.grow ?? 1); at.w = g.size[0] * k; at.h = g.size[1] * k; root.style.width = `${at.w}px`; root.style.height = `${at.h}px`; },
    pose(x, y, turn, open) {
      root.style.transform = `translate(${x - at.w / 2}px, ${y - at.h / 2}px)`; spin.style.transform = `rotate(${turn}deg)`;
      shade.style.transform = `translate(${at.w * .035}px, ${at.w * .07}px) rotate(${turn}deg)`;
      for (const p of parts) if (p.shut) { const [a, b, c, d] = p.shut.map((v, i) => mix(v, p.open[i], open)); p.i.style.transform = `translate(${a / 100 * at.w}px, ${b / 100 * at.h}px) rotate(${c}deg) scale(${d})`; }
    },
  };
}

/* ---------- display type: words are placed by their ink, not by their line box ---------- */
const pen = document.createElement('canvas').getContext('2d');
const ink = (text) => { pen.font = '400 100px Lalezar'; const m = pen.measureText(text); return { w: m.width / 100, up: m.actualBoundingBoxAscent / 100, down: m.actualBoundingBoxDescent / 100, base: .5 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 200 }; };
const set = (node, i, size, left, top) => { Object.assign(node.style, { fontSize: `${size}px`, left: `${left}px`, top: `${top + (i.up - i.base) * size}px` }); };

/* ---------- 1. the bite ---------- */
const near = el('img', { src: 'img/filled-near.webp', alt: '' }); Object.assign(near.style, { left: pct(NEAR[0]), top: pct(NEAR[1]), width: pct(NEAR[2]), height: pct(NEAR[3]), opacity: 0 });
const hero = food(HERO, [near]), loose = hero.parts.find((p) => p.file.endsWith('crumbs')).i;
hero.spin.style.transformOrigin = `${EYE[0] * 100}% ${EYE[1] * 100}%`; $('#hero').append(hero.root);
const nameWords = SHOP.name.split(/\s+/); if (nameWords.length > 2) nameWords.splice(1, 9, nameWords.slice(1).join(' '));
const latin = !/[\u0600-\u06FF]/.test(SHOP.name), nameNodes = nameWords.map((w) => el('span', { textContent: w }));
$('#name').append(...nameNodes.flatMap((n, i) => (i ? [' ', n] : [n])));

/* ---------- 2. the flavours ---------- */
const flav = $('#flavours'), stage = $('#flavours .pin'); flav.style.height = `${GOODS.length * 100}vh`;
const acts = GOODS.map((g, i) => {
  const f = food(g), words = g.name.map((w) => el('span', { textContent: w }));
  const add = el('button', { type: 'button', className: 'btn', textContent: g.out ? 'خلص، يرجع بكرة' : 'حطه بالبوكس', disabled: Boolean(g.out) }); add.onclick = () => put(g, f.root);
  const low = el('div', { className: 'low' }, el('p', { textContent: g.text }), el('div', { className: 'deal' }, el('p', {}, el('strong', { textContent: g.price }), el('small', { textContent: ' ر.س' })), add));
  const node = el('article', { className: 'flavour' }, el('h2', {}, words[0], ' ', words[1]), f.root, low); stage.append(node);
  const dot = el('a', { href: '#flavours', ariaLabel: title(g) }); dot.onclick = (e) => { e.preventDefault(); scrollTo({ top: flav.offsetTop + i * innerHeight, behavior: calm ? 'auto' : 'smooth' }); }; $('#dots').append(dot);
  return { g, f, node, words, low, dot };
});

/* ---------- sizes: worked out once per window size ---------- */
let W = 0, S = 0, wide = false, heroAt = { x: 0, y: 0 }, foodY = 0;
function layout() {
  W = document.documentElement.clientWidth; S = $('#probe').offsetHeight || innerHeight; wide = W >= 900;
  const gut = parseFloat(getComputedStyle($('#lead')).insetInlineStart) || 20, head = wide ? 88 : 60, room = W - 2 * gut;
  // the shop's name fills the top; the cookie stands in front of its lower edge
  const size = wide ? Math.min(S * .7, W * .44) : Math.min(W * .88, S * .5), marks = nameWords.map(ink);
  hero.size(size); heroAt = { x: W / 2, y: wide ? S * .985 - size * .52 : S - 138 - size / 2 };
  const top = heroAt.y - hero.at.h / 2, zone = [head, top + size * (wide ? .2 : .3)];
  if (wide || marks.length === 1) {
    const gap = .22, sum = marks.reduce((s, m) => s + m.w, 0) + gap * (marks.length - 1), up = Math.max(...marks.map((m) => m.up)), down = Math.max(...marks.map((m) => m.down));
    const fs = Math.min(room / sum, (zone[1] - zone[0]) / (up + down)); let x = (W - sum * fs) / 2;
    (latin ? marks.map((m, i) => i) : marks.map((m, i) => i).reverse()).forEach((i) => { set(nameNodes[i], marks[i], fs, x, zone[0] + (up - marks[i].up) * fs); x += (marks[i].w + gap) * fs; });
  } else {
    const gap = 16, full = marks.map((m) => room / m.w), tall = marks.reduce((s, m, i) => s + (m.up + m.down) * full[i], 0), k = Math.min(1, (zone[1] - zone[0] - gap) / tall); let y = zone[0] + (zone[1] - zone[0] - gap - tall * k) * .28;
    marks.forEach((m, i) => { const fs = full[i] * k; set(nameNodes[i], m, fs, (W - m.w * fs) / 2, y); y += (m.up + m.down) * fs + gap; });
  }
  // flavours: on phones the two words stack above the product, on wide screens they stand on either side of it
  const big = wide ? Math.min(S * .72, W * .42) : Math.min(W * .84, S * .44); foodY = wide ? S * .5 : S - 196 - big / 2;
  acts.forEach(({ g, f, words }) => {
    f.size(big); const m = g.name.map(ink), r = big / 2;
    if (wide) {
      const each = W / 2 - gut - r * .97, fs = Math.min(each / Math.max(m[0].w, m[1].w), S * .3);
      set(words[0], m[0], fs, W - gut - m[0].w * fs, foodY - fs * .12 - (m[0].up + m[0].down) * fs); set(words[1], m[1], fs, gut, foodY + fs * .12);
    } else {
      const area = [head, foodY - f.at.h / 2 + f.at.h * (g.tuck ?? .15) * clamp((S - 480) / 240, .3, 1)], line = (area[1] - area[0] - 8) / 2, fs = Math.min(room / Math.max(m[0].w, m[1].w), line / Math.max(m[0].up + m[0].down, m[1].up + m[1].down));
      set(words[0], m[0], fs, W - gut - m[0].w * fs, area[0]); set(words[1], m[1], fs, gut, area[1] - (m[1].up + m[1].down) * fs);
    }
  });
  fitWords();
}

/* ---------- everything that follows the scroll ---------- */
let now = scrollY, frame = 0, last = 0;
const show = (n, o, lift = 0) => { n.style.opacity = o; n.style.visibility = o < .01 ? 'hidden' : 'visible'; if (lift) n.style.transform = `translateY(${(1 - o) * lift}px)`; };
function draw(t) {
  frame = 0; const goal = scrollY, dt = Math.min(64, t - last || 16); last = t; now = calm ? goal : mix(now, goal, 1 - Math.exp(-dt / 75));
  if (Math.abs(goal - now) < .4) now = goal; else frame = requestAnimationFrame(draw);

  const open = $('#top'), p = clamp((now - open.offsetTop) / (open.offsetHeight - $('.open .pin').offsetHeight));
  if (p < 1) {
    const z = Math.exp(ease(0, .46, p) * Math.log(9)), pull = ease(.02, .34, p), ex = (EYE[0] - .5) * hero.at.w, ey = (EYE[1] - .5) * hero.at.h;
    hero.pose(heroAt.x, heroAt.y, 0, 1);
    hero.spin.style.transform = `translate(${-pull * ex}px, ${pull * (S / 2 - heroAt.y - ey)}px) rotate(${mix(-8, 10, p * 2)}deg) scale(${z})`;
    loose.style.transform = `translate(${-p * 260}%, ${-p * 200}%) rotate(${-p * 200}deg)`; near.style.opacity = ease(1.3, 2.4, z);
    hero.root.firstChild.style.opacity = .5 * (1 - ease(0, .1, p)); hero.root.style.visibility = p > .5 ? 'hidden' : 'visible';
    nameNodes.forEach((n, i) => { const side = (i === 0) === latin ? -1 : 1; n.style.transform = nameNodes.length > 1 ? `translate(${side * p * W * 3}px, ${-p * S * .5}px)` : `translateY(${-p * S * 2.2}px)`; });
    show($('#lead'), 1 - ease(.01, .1, p));
    const c = ease(.33, .46, p); show($('#choc'), c); $('#melt').style.transform = `scale(${calm ? 1 : mix(1.7, 1, ease(.3, .72, p))})`;
    show($('#say'), ease(.44, .56, p)); $('#pipe').style.clipPath = `inset(-40% -4% -60% ${(1 - (calm ? 1 : ease(.5, .74, p))) * 104 - 4}%)`;
  }

  const q = (now - flav.offsetTop) / innerHeight, end = GOODS.length - 1, at = clamp(q, 0, end), a = Math.floor(at), b = Math.min(end, a + 1), here = Math.round(at), hold = a + ease(.22, .78, at - a);
  flav.style.backgroundColor = GOODS[here].bg; flav.style.backgroundColor = `color-mix(in oklab, ${GOODS[b].bg} ${ease(.28, .72, at - a) * 100}%, ${GOODS[a].bg})`;
  if (q > -1.1 && q < end + 1.1) acts.forEach(({ g, f, node, words, low, dot }, i) => {
    const x = i - hold, far = Math.abs(x), on = far < .98; node.style.visibility = on ? 'visible' : 'hidden'; node.style.zIndex = i === here ? 2 : 1; node.style.pointerEvents = i === here ? '' : 'none'; dot.setAttribute('aria-current', i === here);
    if (!on) return;
    const go = calm ? 0 : -x * (W / 2 + f.at.w * .75), turn = calm ? 0 : g.rolls ? go / (f.at.w / 2) * 57.3 : go / W * -46;
    f.pose(W / 2 + go, foodY, turn + (g.tilt ?? 0), 1 - ease(.04, .42, far)); f.root.style.opacity = calm ? 1 - ease(.2, .6, far) : 1;
    words.forEach((n, k) => { n.style.transform = calm ? '' : wide ? `translateX(${(k ? -1 : 1) * far * W * .55}px)` : `translateX(${-x * W * (k ? .8 : 1.15)}px)`; n.style.opacity = wide || calm ? 1 - ease(.2, .6, far) : 1; });
    low.style.opacity = 1 - ease(.05, .3, far);
  });

  const inBox = now > $('#box').offsetTop - 30, onDark = (p > .4 && now < flav.offsetTop - 30) || inBox, tone = $('#bar').style;
  tone.setProperty('--tone', onDark ? '#fff1dc' : '#2a0d05'); tone.setProperty('--back', onDark ? '#1d0a05' : '#fff'); tone.setProperty('--named', p > .12 && now < $('#box').offsetTop + 40 ? 1 : 0);
}
const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(draw); } };
const jump = (e) => { e.preventDefault(); scrollTo({ top: $('#box').offsetTop, behavior: 'instant' }); now = scrollY; wake(); };
all('a[href="#box"]').forEach((a) => { a.onclick = jump; });

/* ---------- words in cream on chocolate ---------- */
const box = { size: 6, in: [], day: null, words: SHOP.words, cream: 0, plaque: false }, words = $('#words');
function fitWords() {                                       // the line breaks that allow the largest letters
  const ice = $('#ice'), board = $('.board'), tall = 1.34, text = (box.words.trim() || SHOP.words).replace(/\s+/g, ' ').replace(/(^| )(يا|أبو|ابو|أم|ام|عبد|من|في|و) /g, '$1$2\u00A0'), bits = text.split(' ');
  pen.font = '800 100px Piping'; const wideAs = (t) => pen.measureText(t).width / 100, w = board.clientWidth - 24, h = board.clientHeight - 30, cap = wide ? S * .24 : W * .27; const tries = []; const n = bits.length; for (let i = 1; i <= n; i++) for (let j = i; j <= n; j++) {
    const lines = [bits.slice(0, i), bits.slice(i, j), bits.slice(j)].filter((l) => l.length).map((l) => l.join(' ')), size = Math.min(cap, w / Math.max(...lines.map(wideAs)), h / (lines.length * tall)), even = Math.max(...lines.map(wideAs)) - Math.min(...lines.map(wideAs));
    tries.push({ size, lines, even });
  }
  const top = Math.max(...tries.map((t) => t.size)), best = tries.filter((t) => t.size > top * .88).sort((a, b) => a.even - b.even)[0];   // nearly the largest, and evenly broken
  ice.replaceChildren(...best.lines.flatMap((l, i) => (i ? [el('br'), l] : [l]))); ice.style.fontSize = `${best.size}px`;
}
function drawWords() {
  $('#mini').textContent = box.words.trim() || SHOP.words; $('#cream').setAttribute('flood-color', CREAMS[box.cream][1]); $('#mini').style.color = CREAMS[box.cream][1];
  all('#creams button').forEach((b, i) => b.setAttribute('aria-pressed', i === box.cream)); $('#slab').hidden = !box.plaque; $('#plaque').textContent = box.plaque ? 'صار بالبوكس' : 'حطه بالبوكس'; fitWords();
}
$('#creams').append(...CREAMS.map(([name, c], i) => { const b = el('button', { type: 'button', ariaLabel: name }); b.style.setProperty('--c', c); b.onclick = () => { box.cream = i; drawWords(); }; return b; }));
words.oninput = () => { box.words = words.value; drawWords(); }; words.onkeydown = (e) => { if (e.key === 'Enter') words.blur(); };
$('#plaque').onclick = () => { if (!box.plaque) { box.plaque = true; drawWords(); drawBox(); say('لوح الرسالة صار بالبوكس'); $('#pill').animate({ scale: [1, 1.12, 1] }, 260); } else jump(new Event('x', { cancelable: true })); };
$('#unslab').onclick = () => { box.plaque = false; drawWords(); drawBox(); };

/* ---------- 3. the box ---------- */
const TURN = [-14, 10, 24, -7, 16, -22, 5, -11, 19, -4, 13, -18], SHAPE = { 4: [2, '1 / 1', '66%', '-9%'], 6: [3, '3 / 2', '100%', '-11%'], 12: [4, '4 / 3', '100%', '-12%'] };
const picture = (g) => el('img', { src: `img/${g.id}-s.webp`, alt: '', draggable: false, loading: 'lazy' });
$('#sizes').append(...[4, 6, 12].map((n) => { const b = el('button', { type: 'button', textContent: n === 12 ? '12 حبة' : `${n} حبات` }); b.dataset.n = n; b.onclick = () => { box.size = n; box.in = box.in.slice(0, n); drawBox(); }; return b; }));
$('#picks').append(...GOODS.map((g) => { const b = el('button', { type: 'button', disabled: Boolean(g.out) }, picture(g), el('div', {}, title(g), el('span', { textContent: g.out ? 'خلص اليوم' : `${g.price} ر.س` }))); b.style.setProperty('--c', g.bg); b.onclick = () => put(g, null); return el('li', {}, b); }));
const total = () => box.in.reduce((s, id) => s + good(id).price, 0) + (box.plaque ? SHOP.plaque : 0);
const remaining = () => { const r = box.size - box.in.length; return !box.in.length ? 'البوكس فاضي' : !r ? 'كذا كمل' : r === 1 ? 'باقي حبة' : r === 2 ? 'باقي حبتين' : r <= 10 ? `باقي ${r} حبات` : `باقي ${r} حبة`; };
function drawBox(fresh = -1) {
  const [cols, ratio, width, lift] = SHAPE[box.size], tray = $('#tray'), c = $('#case'); c.style.setProperty('--box', ratio); c.style.setProperty('--lift', lift); c.style.width = wide ? '' : width; tray.style.setProperty('--cols', cols);
  $('#count').textContent = `${box.in.length}/${box.size}`; $('#sum').textContent = total(); $('#left').textContent = remaining(); all('#sizes button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.n === box.size));
  tray.replaceChildren(...Array.from({ length: box.size }, (_, i) => {
    const g = good(box.in[i]); if (!g) return el('button', { type: 'button', className: 'slot', disabled: true, ariaLabel: 'مكان فاضي' });
    const pic = picture(g), s = el('button', { type: 'button', className: 'slot', ariaLabel: `شيل ${title(g)}` }, el('div', { className: 'food' }, pic)); pic.style.rotate = `${TURN[i]}deg`;
    s.onclick = () => { box.in.splice(i, 1); drawBox(); say(`انشال ${title(g)}`); };
    if (i === fresh && !calm) pic.animate({ transform: ['translateY(-140px) scale(1.7) rotate(50deg)', 'none'], opacity: [0, 1] }, { duration: 460, easing: 'cubic-bezier(.3, 1.25, .5, 1)' });
    return s;
  }));
}
async function put(g, from) {
  if (box.in.length >= box.size) { const up = { 4: 6, 6: 12 }[box.size]; if (!up) { $('#note').textContent = 'أكبر بوكس فيه 12 حبة. لو تبي أكثر، اطلب بوكسين.'; return say('البوكس كامل'); } box.size = up; }
  box.in.push(g.id); drawBox(box.in.length - 1); $('#note').textContent = ''; say(`${title(g)} صار بالبوكس، ${box.in.length} من ${box.size}`);
  if (!from || calm) return;
  const a = from.getBoundingClientRect(), t = $('#count').getBoundingClientRect(), f = Object.assign(picture(g), { className: 'fly', loading: 'eager' });
  Object.assign(f.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, objectFit: 'contain' }); document.body.append(f);
  const dx = t.left + t.width / 2 - a.left - a.width / 2, dy = t.top + t.height / 2 - a.top - a.height / 2;
  await f.animate({ transform: ['none', `translate(${dx * .35}px, ${dy * .5}px) scale(.52) rotate(-140deg)`, `translate(${dx}px, ${dy}px) scale(.05) rotate(-320deg)`] }, { duration: 680, easing: 'cubic-bezier(.45, 0, .5, 1)' }).finished;
  f.remove(); $('#pill').animate({ scale: [1, 1.14, 1] }, 280);
}
const week = new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long' });
$('#days').append(...[1, 2, 3, 4, 5, 6].map((n) => { const d = new Date(); d.setDate(d.getDate() + n); const name = n === 1 ? 'بكرة' : week.format(d), r = el('input', { type: 'radio', name: 'day' }); r.onchange = () => { box.day = `${week.format(d)} ${d.getDate()}`; $('#note').textContent = ''; }; return el('label', {}, r, name, el('b', { textContent: d.getDate() })); }));

/* ---------- the order, the way the shop would receive it ---------- */
$('#send').onclick = async () => {
  if ($('#case').classList.contains('shut')) { Object.assign(box, { in: [], plaque: false }); $('#case').classList.remove('shut'); $('#ping').hidden = true; $('#send').textContent = 'اطلب البوكس'; drawWords(); return drawBox(); }
  const wrong = !box.in.length ? 'البوكس فاضي. اختر أول نكهة.' : box.in.length < box.size ? `${remaining()}. كمّل البوكس أو صغّر حجمه.` : !box.day ? 'اختر يوم التوصيل.' : '';
  $('#note').textContent = wrong; if (wrong) return;
  $('#case').classList.add('shut'); $('#case').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  await new Promise((r) => setTimeout(r, calm ? 0 : 1000));
  const lines = GOODS.map((g) => [g, box.in.filter((id) => id === g.id).length]).filter(([, n]) => n), row = (a, b) => el('li', {}, a, el('b', { textContent: b })), x = el('button', { type: 'button', ariaLabel: 'إغلاق', textContent: '×' }), ping = $('#ping'); x.onclick = () => { ping.hidden = true; };
  ping.replaceChildren(el('h3', { textContent: 'طلب جديد' }), el('ul', {}, ...lines.map(([g, n]) => row(title(g), `× ${n}`)), ...(box.plaque ? [row('لوح رسالة', box.words.trim() || SHOP.words)] : []), row('التوصيل', box.day), row('المجموع', `${total()} ر.س`)), el('p', { className: 'why', textContent: 'كذا يوصل الطلب على جوال المحل: جاهز ومحسوب، بدون رايح جاي في الواتساب.' }), x);
  ping.hidden = false; if (!calm) ping.animate({ transform: ['translateY(-130%)', 'none'] }, { duration: 520, easing: 'cubic-bezier(.2, 1.1, .4, 1)' }); $('#send').textContent = 'بوكس جديد';
};

/* ---------- start ---------- */
addEventListener('scroll', wake, { passive: true });
let width = 0; const again = () => { const s = $('#probe').offsetHeight; if (innerWidth !== width || Math.abs(s - S) > 4) { width = innerWidth; layout(); drawBox(); } wake(); }; addEventListener('resize', again);
layout(); drawWords(); drawBox(); wake();
Promise.all([document.fonts.load('400 100px Lalezar', SHOP.name + 'ش'), document.fonts.load('800 100px Piping', 'ش')]).then(() => document.fonts.ready).then(() => { layout(); wake(); });
