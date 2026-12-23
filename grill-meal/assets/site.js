{
const $ = id => document.getElementById(id);
const form = $('form'), slip = $('slip'), wide = matchMedia('(min-width:1080px)');
let cart = DB.get('cart', []).filter(l => find(l.id)?.sizes[l.i] && !off(l.id));
const line = l => { const it = find(l.id); return { ...l, name: it.name, size: it.sizes[l.i][0], price: price(it, l.i) }; };
const total = () => cart.reduce((s, l) => s + line(l).price * l.q, 0);
const qty = (id, i) => cart.find(l => l.id === id && l.i === i)?.q || 0;

/* ---- the table ---- */
const tag = (it, i) => `<button type="button" class="tag" data-add="${it.id}" data-i="${i}"><span class="size">${it.sizes[i][0]}</span><span class="num">${price(it, i)}</span><span class="cur">SAR</span><b class="in" hidden></b></button>`;
function menu() {
  $('menu').innerHTML = MENU.map((it, n) => `<article class="dish ${it.id}${off(it.id) ? ' gone' : ''}">
    <img class="plate" src="${plate(it)}" alt="${it.alt}" width="760" height="${it.oval ? 464 : 760}"${n > 1 ? ' loading="lazy"' : ' fetchpriority="high"'}>
    <div class="txt"><div class="name"><h2>${it.name}</h2>${it.urdu ? `<span class="ur" lang="ur" dir="rtl">${it.urdu}</span>` : ''}</div><p>${it.text}</p></div>
    ${off(it.id) ? '<p class="out">Sold out today</p>' : `<div class="tags">${it.sizes.map((s, i) => tag(it, i)).join('')}</div>`}</article>`).join('');
}
function add(id, i, q) {
  const l = cart.find(x => x.id === id && x.i === i);
  if (l) l.q += q; else if (q > 0) cart.push({ id, i, q });
  cart = cart.filter(x => x.q > 0); save();
}
$('menu').addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) add(b.dataset.add, +b.dataset.i, 1); });

/* ---- the order slip ---- */
function save() {
  DB.set('cart', cart);
  document.querySelectorAll('.tag').forEach(b => {
    const it = find(b.dataset.add), i = +b.dataset.i, q = qty(it.id, i), n = b.querySelector('.in');
    b.classList.toggle('on', q > 0); n.hidden = !q; n.textContent = q;
    b.setAttribute('aria-label', `Add ${it.name}, ${it.sizes[i][0]}, ${price(it, i)} riyals${q ? `. ${q} in your order` : ''}`);
  });
  const n = cart.reduce((s, l) => s + l.q, 0);
  $('bar').hidden = !n; $('barN').textContent = n; $('barT').textContent = sar(total());
  $('empty').hidden = n > 0; $('fields').hidden = $('lines').hidden = !n;
  $('lines').innerHTML = cart.map(line).map(l => `<li><p><b>${l.name}</b><small>${l.size}, ${sar(l.price * l.q)}</small></p>
    <div class="qty"><button type="button" data-q="-1" data-id="${l.id}" data-i="${l.i}" aria-label="One less ${l.name}, ${l.size}">−</button><b>${l.q}</b><button type="button" data-q="1" data-id="${l.id}" data-i="${l.i}" aria-label="One more ${l.name}, ${l.size}">+</button></div></li>`).join('');
  sum();
}
function sum() {
  const way = form.way.value;
  $('sum').textContent = sar(total());
  $('fee').textContent = way !== 'Delivery' ? 'No delivery fee' : cart.some(l => l.id === 'pizza') ? 'Free home delivery with pizza' : 'We call you with the delivery fee';
}
$('lines').addEventListener('click', e => {
  const b = e.target.closest('[data-q]'); if (!b) return;
  const { id, i, q } = b.dataset; add(id, +i, +q);
  ($('lines').querySelector(`[data-id="${id}"][data-i="${i}"][data-q="${q}"]`) || $('ct').parentElement.querySelector('button')).focus();
});
// On wide screens the slip lies next to the table. On phones it opens as a sheet.
const lay = () => { if (slip.open) slip.close(); if (wide.matches) slip.setAttribute('open', ''); };
wide.addEventListener('change', lay); lay();
$('bar').onclick = () => slip.showModal();
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if ((e.target === d && d.matches(':modal')) || e.target.closest('[data-close]')) d.close(); }));
form.addEventListener('change', e => {
  if (e.target.name !== 'way') return;
  const w = e.target.value; $('placeBox').hidden = w === 'Pickup';
  $('placeL').textContent = w === 'Delivery' ? 'Address' : 'Table number'; form.place.placeholder = w === 'Delivery' ? 'Street, building, floor' : 'Written on the table'; sum();
});
form.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); $('err').textContent = ''; });
form.addEventListener('submit', e => {
  e.preventDefault();
  const name = form.elements.name, way = form.way.value, phone = form.phone.value.replace(/\D/g, '').replace(/^(00)?966/, '0').replace(/^00/, '0');
  const bad = !name.value.trim() ? [name, 'Add your name so the kitchen knows who to call.'] : !/^05\d{8}$/.test(phone) ? [form.phone, 'Enter a mobile number with 10 digits that starts with 05.'] :
    way !== 'Pickup' && !form.place.value.trim() ? [form.place, way === 'Delivery' ? 'Add your address so the driver can find you.' : 'Add your table number.'] : null;
  if (bad) { $('err').textContent = bad[1]; bad[0].setAttribute('aria-invalid', 'true'); bad[0].focus(); return; }
  const id = DB.get('no', 100) + 1; DB.set('no', id);
  DB.set('orders', [{ id, at: Date.now(), stage: 'new', name: name.value.trim(), phone, way, place: way === 'Pickup' ? '' : form.place.value.trim(), note: form.note.value.trim(), pay: form.pay.value, items: cart.map(line).map(({ id, name, size, price, q }) => ({ id, name, size, price, q })), total: total() }, ...DB.orders()].slice(0, 200));
  DB.set('mine', id); cart = []; form.note.value = ''; if (!wide.matches) slip.close(); save(); track(true);
});

/* ---- where the order is now ---- */
const NOTE = { new: () => 'The kitchen can see your order.', fire: () => 'Your food is cooking.', ready: o => o.way === 'Delivery' ? 'Your food is packed and waiting for the driver.' : o.way === 'Pickup' ? 'Your food is ready to collect.' : 'Your food is coming to your table.', out: () => 'The driver has left with your order.', done: () => 'Enjoy your meal.' };
function track(open) {
  const o = DB.orders().find(x => x.id === DB.get('mine')); $('mine').hidden = !o || o.stage === 'done'; if (!o) return;
  const st = STAGES.filter(([k]) => o.way === 'Delivery' || k !== 'out'), at = st.findIndex(([k]) => k === o.stage);
  $('tt').textContent = `Order ${o.id}`;
  $('stages').innerHTML = st.map(([k, n], i) => `<li class="${i < at ? 'past' : i === at ? 'now' : ''}"${i === at ? ' aria-current="step"' : ''}>${k === 'new' ? 'Received' : k === 'done' ? (o.way === 'Delivery' ? 'Delivered' : 'Served') : n}</li>`).join('');
  $('trackNote').textContent = NOTE[o.stage](o); $('mine').textContent = `Order ${o.id}: ${STAGES.find(([k]) => k === o.stage)[1].toLowerCase()}`;
  if (open && !$('track').open) $('track').showModal();
}
$('mine').onclick = () => track(true);

/* ---- buffet days, Riyadh time ---- */
const day = new Date().toLocaleDateString('en-US', { weekday: 'long', timeZone: 'Asia/Riyadh' });
if (day === 'Wednesday') $('bt').textContent = 'Buffet tomorrow and Friday';
if (day === 'Thursday') $('bt').textContent = 'Buffet today and tomorrow';
if (day === 'Friday') $('bt').textContent = 'Buffet today';

DB.on(k => { if (!k || k === 'gm_orders') track(); if (!k || k === 'gm_prices' || k === 'gm_off') { cart = cart.filter(l => !off(l.id)); menu(); save(); } });
menu(); save(); track();
}
