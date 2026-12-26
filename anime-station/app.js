/* ---------- the shop: everything that changes from one brand to the next ---------- */
const SHOP = { name: 'اسم متجرك', deposit: .2 };
/* phone and wide: [height of the photo as a share of the screen, focus x, focus y, where that focus lands x, y] */
const HERO = { id: 'crest', phone: [.9, .5, .19, .5, .235], wide: [1.24, .5, .19, .33, .1] };
const FIGURES = [
  { id: 'shogun', name: 'شوغن الورقة الذهبية', scale: '1/6', tall: 32, made: 'ريزن ومعدن', price: 1450, waits: 3, phone: [1, .5, .17, .5, .105], wide: [1.120, .5, .17, .32, .08] },
  { id: 'mask', name: 'قناع المحارب', scale: '1/1', tall: 38, made: 'حديد مطلي وحبال', price: 980, left: 3, phone: [.88, .5, .27, .5, .115], wide: [1.260, .5, .27, .32, .07] },
  { id: 'elder', name: 'الجنرال العجوز', scale: '1/6', tall: 30, made: 'ريزن وقماش', price: 1150, waits: 5, phone: [.94, .5, .112, .5, .105], wide: [1.080, .5, .112, .32, .07] },
  { id: 'dragon', name: 'تنين الجوهرة', scale: '1/8', tall: 18, made: 'ريزن فضي وحجر', price: 420, left: 1, phone: [.76, .5, .25, .5, .13], wide: [1.120, .5, .25, .32, .12] },
  { id: 'moon', name: 'رائد الهلال', scale: '1/12', tall: 14, made: 'فينيل', price: 180, left: 0, phone: [.82, .395, .282, .5, .13], wide: [1.150, .395, .282, .32, .13] },
];
const SIZES = [12, 20, 30];

const given = (document.documentElement.dataset.name || new URLSearchParams(location.search).get('n') || decodeURIComponent(location.hash.slice(1)).match(/^(?!(?:top|cabinet|real|path)$)[\w\u0600-\u06FF-]+$/)?.[0].replace(/-/g, ' ') || '').replace(/[_+]+/g, ' ').trim().slice(0, 24);
if (given) SHOP.name = given;

/* ---------- small tools ---------- */
const $ = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wide = () => innerWidth >= 900, num = new Intl.NumberFormat('en-US'), say = (t) => { $('#live').textContent = t; };
const month = (n) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + n); return new Intl.DateTimeFormat('ar-SA-u-ca-gregory', { month: 'long' }).format(d); };
document.title = `${SHOP.name} | نموذج موقع`; all('[data-shop]').forEach((n) => { n.textContent = SHOP.name; }); $('#name').textContent = SHOP.name;

/* ---------- light: a photo, the relief read out of it, and one torch above ---------- */
const VERT = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }';
const FRAG = `precision highp float;
uniform sampler2D photo, relief; uniform vec2 size, off, area; uniform vec3 torch; uniform float room, power, reach, foot;
void main() {
  vec2 px = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y), uv = (px - off) / area;
  vec2 rim = smoothstep(vec2(0.), vec2(.13, .02), uv) * smoothstep(vec2(0.), vec2(.13, .05), 1. - uv);
  vec3 c = texture2D(photo, clamp(uv, 0., 1.)).rgb; c *= c * rim.x * rim.y;
  vec3 n = normalize(texture2D(relief, clamp(uv, 0., 1.)).xyz * 2. - 1.), l = vec3(torch.xy - px, torch.z);
  float r = dot(l.xy, l.xy) / (reach * reach), fall = exp(-r * 2.6) + .07 * exp(-r * .6); l = normalize(l);
  float side = max(dot(n, l), 0.), glint = pow(max(dot(n, normalize(l + vec3(0., 0., 1.))), 0.), 46.), lum = dot(c, vec3(.3, .6, .1));
  vec3 lit = c * (room + power * fall * (.3 + 2.7 * side * side)) + vec3(1., .86, .62) * glint * power * fall * lum * 1.3;
  lit *= mix(1., .07, smoothstep(foot, foot + size.y * .17, px.y));
  gl_FragColor = vec4(sqrt(1. - exp(-lit * 1.45)), 1.);
}`;
const loadImage = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
class Room {
  constructor(canvas) {
    this.canvas = canvas; this.shots = new Map(); const gl = this.gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) return;
    const part = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram(); gl.attachShader(p, part(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, part(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    this.u = Object.fromEntries(['photo', 'relief', 'size', 'off', 'area', 'torch', 'room', 'power', 'reach', 'foot'].map((k) => [k, gl.getUniformLocation(p, k)])); gl.uniform1i(this.u.photo, 0); gl.uniform1i(this.u.relief, 1);
  }
  texture(img) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
  async load(id) { if (!this.gl || this.shots.has(id)) return; this.shots.set(id, null); const [a, b] = await Promise.all([loadImage(`img/${id}.webp`), loadImage(`img/${id}-relief.webp`)]); this.shots.set(id, { photo: this.texture(a), relief: this.texture(b), w: a.naturalWidth, h: a.naturalHeight }); wake(); }
  size() { const d = Math.min(devicePixelRatio || 1, wide() ? 1.5 : 2), c = this.canvas; this.d = d; const w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } }
  /* spot: the crop; torch x, y in CSS px; room and power: 0 to 1 */
  draw(id, spot, x, y, room, power, S, foot) {
    const s = this.shots.get(id), gl = this.gl, d = this.d; if (!gl) return; gl.viewport(0, 0, this.canvas.width, this.canvas.height); if (!s) { gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return; }
    const [z, fx, fy, sx, sy] = spot, h = z * S * d, w = h * s.w / s.h, W = this.canvas.width; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.photo); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, s.relief);
    const u = this.u; gl.uniform2f(u.size, W, this.canvas.height); gl.uniform2f(u.off, sx * W - fx * w, sy * S * d - fy * h); gl.uniform2f(u.area, w, h); gl.uniform3f(u.torch, x * d, y * d, S * .17 * d); gl.uniform1f(u.room, room); gl.uniform1f(u.power, power); gl.uniform1f(u.reach, Math.min(innerWidth, S) * .6 * d); gl.uniform1f(u.foot, foot * d); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
const hero = new Room($('#hero')), shelf = new Room($('#case')); if (!hero.gl) document.documentElement.classList.add('flat');

/* ---------- the cord: a pull lights the whole room, a second pull puts it out ---------- */
const lamp = { on: false, level: 0, since: -1e9 }, cord = $('#cord');
const FLICKER = [[0, 0], [60, .85], [110, .1], [230, .12], [270, 1], [330, .35], [400, 1]];
function lampLevel(t) { const s = t - lamp.since; if (!lamp.on) return 1 - ease(0, 260, s); if (calm || s > 400) return 1; let i = 0; while (FLICKER[i + 1] && FLICKER[i + 1][0] < s) i++; return FLICKER[i][1]; }
function pull() { lamp.on = !lamp.on; lamp.since = performance.now(); cord.setAttribute('aria-pressed', lamp.on); cord.classList.add('used'); document.body.classList.toggle('lamp', lamp.on); say(lamp.on ? 'الغرفة مضيئة' : 'الغرفة مظلمة'); wake(); }
cord.onpointerdown = () => cord.classList.add('held'); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) cord.addEventListener(k, () => cord.classList.remove('held')); cord.onclick = pull;

/* ---------- the cabinet ---------- */
const booked = new Set(), cab = $('#cabinet'), pin = $('#cabinet .pin'); cab.style.height = `${FIGURES.length * 115}vh`;
const items = FIGURES.map((f, i) => {
  const down = Math.round(f.price * SHOP.deposit / 10) * 10, gone = f.left === 0, state = f.waits ? `عربون ${num.format(down)}، يوصل ${month(f.waits)}` : gone ? 'خلص، والدفعة الجاية قريب' : f.left === 1 ? 'متوفر، آخر قطعة' : `متوفر، باقي ${f.left} قطع`;
  const word = f.waits ? 'احجزه' : gone ? 'نبّهني' : 'اطلبه', b = el('button', { type: 'button', className: 'btn', textContent: word }); b.onclick = () => take(f, i, b, down);
  const node = el('article', { className: 'item' }, el('h2', { textContent: f.name }), el('p', { className: 'facts' }, el('span', {}, 'مقياس ', el('b', { textContent: f.scale, dir: 'ltr' })), el('span', {}, el('b', { textContent: f.tall }), ' سم'), el('span', { textContent: f.made })), el('div', { className: 'cost' }, el('p', {}, el('strong', { textContent: num.format(f.price) }), el('small', { textContent: ' ر.س' }), el('span', { textContent: state })), b)); pin.append(node);
  const dot = el('a', { href: '#cabinet', ariaLabel: f.name }); dot.onclick = (e) => { e.preventDefault(); scrollTo({ top: cab.offsetTop + i * (cab.offsetHeight - innerHeight) / (FIGURES.length - 1), behavior: calm ? 'auto' : 'smooth' }); }; $('#dots').append(dot); return { f, node, dot, b, word };
});
function take(f, i, b, down) {
  if (booked.has(i)) { booked.delete(i); b.textContent = items[i].word; b.classList.remove('done'); $('#ping').hidden = true; $('#count').textContent = booked.size; return; }
  booked.add(i); b.textContent = f.waits ? 'انحجز' : f.left === 0 ? 'بننبهك' : 'صار لك'; b.classList.add('done'); $('#count').textContent = booked.size; say(`${f.name}، ${b.textContent}`); if (f.left === 0) return;
  const x = el('button', { type: 'button', ariaLabel: 'إغلاق', textContent: '×' }), ping = $('#ping'), row = (a, c) => el('li', {}, a, el('b', { textContent: c })); x.onclick = () => { ping.hidden = true; };
  ping.replaceChildren(el('h3', { textContent: f.waits ? 'حجز جديد' : 'طلب جديد' }), el('ul', {}, row('القطعة', f.name), ...(f.waits ? [row('العربون', `${num.format(down)} ر.س`), row('الباقي عند الوصول', `${num.format(f.price - down)} ر.س`), row('موعد الوصول', month(f.waits))] : [row('المبلغ', `${num.format(f.price)} ر.س`), row('الباقي في المخزون', f.left - 1 || 'خلص')])), el('p', { className: 'why', textContent: 'كذا يوصلك على جوالك: العربون والباقي محسوبين، بدون ما تتابع كل زبون في الخاص.' }), x);
  ping.hidden = false; pingAt = scrollY; if (!calm) ping.animate({ transform: ['translateY(-130%)', 'none'] }, { duration: 520, easing: 'cubic-bezier(.2, 1.1, .4, 1)' });
}

/* ---------- where the torch is: your finger, or a slow walk of its own ---------- */
let pingAt = 0, W = 0, S = 0, hand = { x: 0, y: 0, at: -1e9 }, torch = { x: 0, y: 0 }, frame = 0, last = 0;
for (const c of [$('.open'), pin]) { const move = (e) => { if (e.target.closest('a, button')) return; hand = { x: e.clientX, y: e.clientY, at: performance.now() }; wake(); }; c.addEventListener('pointermove', move); c.addEventListener('pointerdown', move); }
function layout() {
  W = document.documentElement.clientWidth; S = $('#probe').offsetHeight || innerHeight; hero.size(); shelf.size(); const h1 = $('#name'), probe = 100, edge = 2 * parseFloat(getComputedStyle($('#bar')).paddingLeft), room = wide() ? W * .405 : W - edge - 4; h1.style.fontSize = `${probe}px`;
  const words = SHOP.name.split(' ').map((w) => { const s = el('span', { textContent: w }); s.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:800 ${probe}px Changa`; document.body.append(s); const v = s.offsetWidth; s.remove(); return v; }), line = words.reduce((a, b) => a + b, 0) + probe * .28 * (words.length - 1);
  h1.style.fontSize = `${Math.min(probe * room / (wide() ? Math.max(...words) : line), wide() ? S * .185 : S * .13)}px`; all('footer b').forEach((b) => { b.style.fontSize = `${Math.min(probe * (W - edge) / line, 320)}px`; }); mat();
}
function draw(t) {
  frame = 0; const dt = Math.min(64, t - last || 16); last = t; const y = scrollY, H = innerHeight, k = 1 - Math.exp(-dt / 110), room = lampLevel(t), rest = t - hand.at > 2600 || calm, i1 = wide() ? .33 : .5;
  const top = $('.open'), c0 = cab.offsetTop, run = cab.offsetHeight - H, inHero = y < top.offsetHeight, inCab = y > c0 - H && y < c0 + run + H, a = t / 1000;
  const walk = { x: W * (i1 + (wide() ? .15 : .3) * Math.sin(a * .8)), y: S * (.36 + .17 * Math.sin(a * 1.23 + 1)) }, goal = rest ? walk : hand, side = W * (wide() ? .54 : 1), span = wide() ? Math.min(S, W * .66) : S, deep = wide() ? H : S * .56; torch.x = mix(torch.x, goal.x, k); torch.y = mix(torch.y, goal.y, k);
  if (inHero) {
    const ty = torch.y + (rest ? 0 : y); hero.draw(HERO.id, wide() ? HERO.wide : HERO.phone, Math.min(torch.x, side), Math.min(ty, deep), .012 + room * .95, 1.5 - room * 1.1, span, wide() ? S * 2 : S * .6);
    const r = $('#name').getBoundingClientRect(); $('#name').style.setProperty('--gx', `${torch.x - r.left}px`); $('#name').style.setProperty('--gy', `${torch.y - r.top}px`);
  }
  if (inCab) {
    const at = clamp((y - c0) / run) * (FIGURES.length - 1), here = Math.round(at), far = Math.abs(at - here), up = 1 - ease(.27, .47, far), near = y < c0 ? clamp((y - c0) / H * 2 + 1) : 1;
    [here, here + 1, here - 1].forEach((n) => FIGURES[n] && shelf.load(FIGURES[n].id)); const f = FIGURES[here], sweep = (at - here) * W * .9;
    shelf.draw(f.id, wide() ? f.wide : f.phone, Math.min(torch.x, side) + sweep, Math.min(torch.y, deep), (.02 + room * .95) * up * near, (1.6 - room * 1.2) * up * near, span, wide() ? S * 2 : S * .55);
    items.forEach(({ node, dot }, n) => { const o = n === here ? up : 0; node.style.opacity = o; node.style.visibility = o < .02 ? 'hidden' : 'visible'; node.style.transform = calm ? '' : `translateY(${(at - n) * -70}px)`; dot.setAttribute('aria-current', n === here); });
  }
  if (!$('#ping').hidden && Math.abs(y - pingAt) > H * .5) $('#ping').hidden = true;
  const line = y + 32, dark = line < $('#real').offsetTop || line >= $('footer').offsetTop, bar = $('#bar').style; bar.setProperty('--bar', dark ? '#f3ead9' : line >= $('#path').offsetTop ? '#140603' : '#161310'); bar.setProperty('--bar-bg', dark ? 'transparent' : line >= $('#path').offsetTop ? '#d23a22' : '#fbfaf6'); bar.setProperty('--named', y > S * .3 ? 1 : 0); cord.classList.toggle('short', y > c0 - H * .7); cord.classList.toggle('away', y > c0 + run + H * .25);
  if ((inHero || inCab) && !document.hidden && (!calm || t - lamp.since < 600 || Math.abs(goal.x - torch.x) > 1)) frame = requestAnimationFrame(draw);
}
function wake() { if (!frame) { last = performance.now(); frame = requestAnimationFrame(draw); } }

/* ---------- true size ---------- */
const real = { h: 12 }; let cm = 0; try { cm = +localStorage.getItem('cm') || 0; } catch { /* private mode */ }
function mat() {
  const px = cm || (wide() ? 42 : 61), root = document.documentElement.style; root.setProperty('--cm', `${px}px`); $('#fit').value = px; $('#mat').style.setProperty('--h', real.h);
  $('#scale').replaceChildren(...Array.from({ length: Math.ceil(real.h + 1.5) * 2 }, (_, i) => { const t = el('i', { className: i % 2 ? 'half' : '' }); t.style.bottom = `${i / 2 * px}px`; return t; }), ...Array.from({ length: Math.floor(real.h) + 1 }, (_, i) => { const b = el('b', { textContent: i }); b.style.bottom = `${i * px}px`; return b; }).slice(1));
  all('#tall button').forEach((b, i) => b.setAttribute('aria-pressed', SIZES[i] === real.h));
}
$('#tall').append(...SIZES.map((h) => { const b = el('button', { type: 'button', textContent: `${h} سم` }); b.onclick = () => { real.h = h; mat(); say(`${h} سنتيمتر`); }; return b; }));
$('#fit').oninput = (e) => { cm = +e.target.value; mat(); try { localStorage.setItem('cm', cm); } catch { /* private mode */ } };

/* ---------- the way here ---------- */
$('#steps').append(...[[month(-2), 'حجزت بعربون 20%', 0], [month(0), 'طلع من المصنع. حجزك رقم 1042 هنا الآن', 1], [month(1), 'يوصل السعودية ويخلّص الجمارك', 0], [month(2), 'عند بابك، وتدفع الباقي', 0]].map(([w, t, on]) => el('li', { className: on ? 'now' : '' }, el('b', { textContent: w }), el('span', { textContent: t }))));

/* ---------- start ---------- */
addEventListener('scroll', wake, { passive: true }); addEventListener('visibilitychange', wake); let wasW = 0; addEventListener('resize', () => { if (innerWidth !== wasW || Math.abs($('#probe').offsetHeight - S) > 4) { wasW = innerWidth; layout(); } wake(); }); wasW = innerWidth;
layout(); torch = { x: W * .1, y: S * .2 }; hero.load(HERO.id); shelf.load(FIGURES[0].id); wake(); document.fonts.load('800 100px Changa', SHOP.name).then(() => document.fonts.ready).then(() => { layout(); wake(); });
