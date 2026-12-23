{
const $ = id => document.getElementById(id);
let cart = DB.get('cart', []);
const find = id => ITEMS.find(i => i.id === id);
const line = l => { const it = find(l.id); return { ...l, name: it.name, size: it.sizes[l.i][0], price: price(it, l.i) }; };
const total = () => cart.reduce((s, l) => s + line(l).price * l.q, 0);
const fee = () => $('form').way.value === 'توصيل' ? SHOP.delivery : 0;
document.title = `${SHOP.name}، اطلب من المنيو`;
document.querySelector('[data-keep]').href += location.search;

/* ---- menu ---- */
const inCart = (id, i) => cart.find(l => l.id === id && l.i === i)?.q || 0;
const sizes = it => off(it.id) ? '<p class="out">خلص اليوم</p>' : `<div class="sizes">${it.sizes.map(([s], i) => {
  const q = inCart(it.id, i);
  return `<button type="button" data-add="${it.id}" data-i="${i}" class="${q ? 'in' : ''}" aria-label="أضف ${it.name}، ${s}، ${sar(price(it, i))}"><small>${q ? q + ' × ' : ''}${s}</small><b>${sar(price(it, i))}</b></button>`;
}).join('')}</div>`;
function menu() {
  $('list').innerHTML = MENU.map(g => `<section class="group" id="${g.id}"><h2>${g.name}</h2>
    <div class="grid">${g.items.filter(i => i.photo).map(it => `<article class="dish${it.top ? ' big' : ''}${off(it.id) ? ' gone' : ''}">
      <div class="pic"><img src="${it.top ? img(it.photo, 1100, 620) : img(it.photo, 640, 480)}" alt="${it.name}" loading="lazy" width="640" height="480"></div>
      <h3>${it.name}${it.hot ? '<span class="hot">حار</span>' : ''}</h3><p>${it.text}</p>${sizes(it)}</article>`).join('')}</div>
    ${g.items.some(i => !i.photo) ? `<div class="rows">${g.items.filter(i => !i.photo).map(it => `<div class="row"><div><h3>${it.name}</h3><p>${it.text}</p></div>${sizes(it)}</div>`).join('')}</div>` : ''}
  </section>`).join('');
}
$('menu').innerHTML = MENU.map(g => `<a href="#${g.id}">${g.name}</a>`).join('');
const spy = () => { const cur = [...document.querySelectorAll('.group')].filter(s => s.getBoundingClientRect().top < 160).pop();
  document.querySelectorAll('.cats a').forEach(a => cur && a.hash === '#' + cur.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); };
addEventListener('scroll', spy, { passive: true });

function add(id, i, q = 1) {
  const l = cart.find(x => x.id === id && x.i === i);
  if (l) l.q += q; else if (q > 0) cart.push({ id, i, q });
  cart = cart.filter(x => x.q > 0); save();
}
function save() {
  DB.set('cart', cart);
  document.querySelectorAll('[data-add]').forEach(b => { const q = inCart(b.dataset.add, +b.dataset.i), s = find(b.dataset.add).sizes[b.dataset.i][0]; b.className = q ? 'in' : ''; b.firstChild.textContent = (q ? q + ' × ' : '') + s; });
  $('bag').hidden = !cart.length; $('bagN').textContent = cart.reduce((s, l) => s + l.q, 0); $('bagT').textContent = sar(total());
  lines();
}
$('list').addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) add(b.dataset.add, +b.dataset.i); });

/* ---- how many at the table ---- */
let people = 4;
function plan() {
  const half = Math.max(1, Math.round(people * .3 / .5)), k = Math.floor(half / 2), h = half % 2, side = Math.ceil(people / 3);
  const p = people === 1 ? [['mix', 0, 1], ['hummus', 0, 1]] : [k && ['mix', 2, k], h && ['mix', 1, 1], ['hummus', 0, side], ['fattoush', 0, side]].filter(Boolean);
  const w = people === 1 ? 'نفر مشكل' : [k && (k === 1 ? 'كيلو' : `${k} كيلو`), h && 'نص كيلو'].filter(Boolean).join(' و') + ' مشكل';
  const n = x => people === 1 || side === 1 ? x : `${side} ${x}`;
  return { p: p.filter(([id]) => !off(id)), text: people === 1 ? `${w} وصحن حمص. الخبز علينا.` : `يكفيكم ${w}، مع ${n('حمص')} و${n('فتوش')}. الخبز علينا.` };
}
function drawPlan() { const x = plan(); $('n').textContent = people; $('plan').textContent = x.text; $('addPlan').textContent = `أضفها للسلة بـ ${sar(x.p.reduce((s, [id, i, q]) => s + price(find(id), i) * q, 0))}`; $('less').disabled = people < 2; $('more').disabled = people > 19; }
$('less').onclick = () => { people--; drawPlan(); }; $('more').onclick = () => { people++; drawPlan(); };
$('addPlan').onclick = () => { plan().p.forEach(a => add(...a)); toast('انضافت سفرتك للسلة'); };

/* ---- cart ---- */
function lines() {
  $('lines').innerHTML = cart.length ? cart.map(line).map(l => `<li><b>${l.name}</b><small>${l.size}، ${sar(l.price * l.q)}</small><div class="qty"><button type="button" data-q="-1" data-id="${l.id}" data-i="${l.i}" aria-label="نقّص ${l.name}">−</button><b>${l.q}</b><button type="button" data-q="1" data-id="${l.id}" data-i="${l.i}" aria-label="زوّد ${l.name}">+</button></div></li>`).join('') : '<li>السلة فاضية. اختر من المنيو.</li>';
  $('sum').innerHTML = `<b>${sar(total() + (cart.length ? fee() : 0))}</b><small>${fee() ? `منها ${sar(fee())} توصيل` : 'بدون توصيل'}</small>`;
}
$('lines').onclick = e => { const b = e.target.closest('[data-q]'); if (b) add(b.dataset.id, +b.dataset.i, +b.dataset.q); };
$('bag').onclick = () => { lines(); $('cart').showModal(); };
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));
$('form').addEventListener('change', e => { if (e.target.name === 'way') { const w = e.target.value; $('placeBox').hidden = w === 'استلام'; $('placeL').textContent = w === 'توصيل' ? 'العنوان' : 'رقم الطاولة'; lines(); } });
$('form').addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); $('err').textContent = ''; });
const digits = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '').replace(/^(00)?966/, '0');
$('form').addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, phone = digits(f.phone.value);
  const bad = !cart.length ? [null, 'أضف صنف واحد على الأقل.'] : !f.name.value.trim() ? [f.elements.name, 'اكتب اسمك.'] : !/^05\d{8}$/.test(phone) ? [f.phone, 'رقم الجوال يبدأ بـ 05 ويكون 10 أرقام.'] :
    f.way.value !== 'استلام' && !f.place.value.trim() ? [f.place, f.way.value === 'توصيل' ? 'اكتب العنوان عشان المندوب يوصل لك.' : 'اكتب رقم الطاولة.'] : null;
  if (bad) { $('err').textContent = bad[1]; bad[0]?.setAttribute('aria-invalid', 'true'); bad[0]?.focus(); return; }
  const all = DB.orders(), no = DB.get('no', 100) + 1; DB.set('no', no);
  const o = { id: no, at: Date.now(), stage: 'new', name: f.elements.name.value.trim(), phone, way: f.way.value, place: f.way.value === 'استلام' ? '' : f.place.value.trim(), note: f.note.value.trim(), pay: f.pay.value, fee: fee(), items: cart.map(line).map(({ id, name, size, price, q }) => ({ id, name, size, price, q })), total: total() + fee() };
  DB.set('orders', [o, ...all].slice(0, 200)); DB.set('mine', no); cart = []; save(); $('cart').close(); f.note.value = ''; track(true);
});

/* ---- live order status ---- */
const NOTE = { new: 'الطلب ظهر عند المطبخ الحين.', fire: 'أسياخك على الفحم.', ready: 'طلبك جاهز.', out: 'المندوب في الطريق لك.', done: 'بالعافية!' };
function track(open) {
  const o = DB.orders().find(x => x.id === DB.get('mine')); $('mine').hidden = !o || o.stage === 'done'; if (!o) return;
  const st = STAGES.filter(([k]) => o.way === 'توصيل' || k !== 'out'), at = st.findIndex(([k]) => k === o.stage);
  $('tt').textContent = `طلبك رقم ${o.id}`; $('stages').innerHTML = st.map(([k, n], i) => `<li class="${i < at ? 'past' : i === at ? 'now' : ''}"${i === at ? ' aria-current="step"' : ''}>${k === 'new' ? 'وصل المطعم' : k === 'done' ? 'تم التسليم' : n}</li>`).join('');
  $('trackNote').textContent = NOTE[o.stage]; $('mine').textContent = `طلب ${o.id}: ${STAGES.find(([k]) => k === o.stage)[1]}`;
  $('wa').href = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(`السلام عليكم، بخصوص طلب رقم ${o.id} من ${SHOP.name}`)}`;
  if (open) $('track').showModal();
}
$('mine').onclick = () => track(true);
let t; function toast(m) { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(t); t = setTimeout(() => $('toast').classList.remove('on'), 2200); }
DB.on(k => { if (k === 'bs_orders') track(); if (k === 'bs_prices' || k === 'bs_off') { cart = cart.filter(l => !off(l.id)); menu(); save(); drawPlan(); } });
cart = cart.filter(l => find(l.id)?.sizes[l.i] && !off(l.id)); menu(); save(); drawPlan(); spy(); track();
}
