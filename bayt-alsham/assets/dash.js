{
const $ = id => document.getElementById(id);
const NEXT = { new: ['fire', 'ابدأ الشوي'], fire: ['ready', 'جاهز'], ready: ['out', 'طلع مع المندوب'], out: ['done', 'تم التسليم'] };
const step = o => o.stage === 'ready' && o.way !== 'توصيل' ? ['done', 'تم التسليم'] : NEXT[o.stage];
const prev = o => { const k = STAGES.map(s => s[0]).filter(s => o.way === 'توصيل' || s !== 'out'); return k[k.indexOf(o.stage) - 1]; };
let seen = new Set(DB.orders().map(o => o.id)), sound = false, audio;
document.title = `لوحة ${SHOP.name}`;
const ago = ms => { const m = Math.floor(ms / 6e4); return m < 1 ? 'الحين' : m < 60 ? `قبل ${m} د` : `قبل ${Math.floor(m / 60)} س`; };

function draw() {
  const all = DB.orders(), day = new Date().toDateString(), today = all.filter(o => new Date(o.at).toDateString() === day);
  const fresh = all.filter(o => !seen.has(o.id)); seen = new Set(all.map(o => o.id));
  const count = {}; today.forEach(o => o.items.forEach(i => { count[i.name] = (count[i.name] || 0) + i.q; }));
  const best = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
  $('stats').innerHTML = [['طلبات اليوم', today.length], ['مبيعات اليوم', sar(today.reduce((s, o) => s + o.total, 0))], ['شغالين عليها', all.filter(o => o.stage !== 'done').length], ['الأكثر طلبًا', best ? best[0] : 'لسه']].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  $('orders').innerHTML = STAGES.map(([k, n]) => { const c = all.filter(o => o.stage === k).sort((a, b) => k === 'done' ? b.at - a.at : a.at - b.at);
    return `<div class="col"><h2>${n}<span>${c.length}</span></h2>${c.length ? c.map(o => ticket(o, fresh.includes(o))).join('') : `<p>${k === 'new' ? 'أول ما يوصل طلب يظهر هنا.' : 'فاضي'}</p>`}</div>`; }).join('');
  if (fresh.length) { toast(`طلب جديد رقم ${fresh[0].id} من ${fresh[0].name}`); beep(); $('orders').scrollTo({ left: 0 }); }
}
function ticket(o, f) {
  const n = step(o), wait = Date.now() - o.at, p = prev(o);
  return `<article class="t${f ? ' fresh' : ''}"><div class="h"><b>${o.id}</b><span class="${o.stage !== 'done' && wait > 18e5 ? 'late' : ''}">${ago(wait)}</span></div>
  <ul>${o.items.map(i => `<li><b>${i.q}×</b><span>${esc(i.name)}، ${esc(i.size)}</span></li>`).join('')}</ul>
  ${o.note ? `<p class="note">${esc(o.note)}</p>` : ''}
  <p class="who">${esc(o.name)}، <a href="tel:${esc(o.phone)}"><bdi dir="ltr">${esc(o.phone)}</bdi></a><br>${esc(o.way)}${o.place ? '، ' + (o.way === 'داخل المطعم' ? 'طاولة ' : '') + esc(o.place) : ''}<br><b>${sar(o.total)}</b> ${esc(o.pay)}</p>
  ${n ? `<button type="button" class="next" data-go="${n[0]}" data-id="${o.id}">${n[1]}</button>` : ''}${p ? `<button type="button" class="back" data-go="${p}" data-id="${o.id}">رجّعه خطوة</button>` : ''}</article>`;
}
$('orders').onclick = e => { const b = e.target.closest('[data-go]'); if (b) { DB.patch(+b.dataset.id, { stage: b.dataset.go }); draw(); } };

function stock() {
  $('rows').innerHTML = MENU.map(g => `<h2>${g.name}</h2>` + g.items.map(it => `<div class="r"><b>${it.name}</b><div class="p">${it.sizes.map(([s], i) => `<label>${s}<input type="number" min="1" max="9999" inputmode="numeric" value="${price(it, i)}" data-p="${it.id}|${i}" aria-label="سعر ${it.name}، ${s}"></label>`).join('')}</div><button type="button" class="sw" data-off="${it.id}" aria-pressed="${!off(it.id)}">${off(it.id) ? 'موقوف' : 'متوفر'}</button></div>`).join('')).join('');
}
$('rows').addEventListener('change', e => { const k = e.target.dataset.p, v = Math.round(e.target.value); if (!k) return; if (!(v > 0)) { stock(); return toast('اكتب سعر أكبر من صفر'); } DB.set('prices', { ...DB.get('prices', {}), [k]: v }); toast('تغيّر السعر في المنيو'); });
$('rows').addEventListener('click', e => { const b = e.target.closest('[data-off]'); if (!b) return; const id = b.dataset.off, l = DB.get('off', []), now = l.includes(id); DB.set('off', now ? l.filter(x => x !== id) : [...l, id]); b.setAttribute('aria-pressed', now); b.textContent = now ? 'متوفر' : 'موقوف'; });
document.querySelector('nav').onclick = e => { const t = e.target.dataset.tab; if (!t) return; document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-pressed', b === e.target)); $('orders').hidden = t !== 'orders'; $('stock').hidden = t !== 'stock'; if (t === 'stock') stock(); };

$('sound').onclick = () => { sound = !sound; audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); $('sound').setAttribute('aria-pressed', sound); $('sound').textContent = sound ? 'صوت التنبيه شغال' : 'شغّل صوت التنبيه'; beep(); };
function beep() { if (!sound) return; [0, .22].forEach((d, n) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + d; o.frequency.value = n ? 1040 : 780; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .35); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .36); }); }
$('sample').onclick = () => { const no = DB.get('no', 100) + 1; DB.set('no', no); const it = [['mix', 1, 1], ['hummus', 0, 2]].map(([id, i, q]) => { const m = ITEMS.find(x => x.id === id); return { id, name: m.name, size: m.sizes[i][0], price: price(m, i), q }; });
  DB.set('orders', [{ id: no, at: Date.now(), stage: 'new', name: 'زبون تجريبي', phone: '0500000000', way: 'استلام', place: '', note: 'بدون بصل', pay: 'كاش', fee: 0, items: it, total: it.reduce((s, i) => s + i.price * i.q, 0) }, ...DB.orders()]); draw(); };
$('wipe').onclick = () => { DB.set('orders', []); draw(); toast('انمسحت الطلبات التجريبية'); };
let t; function toast(m) { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(t); t = setTimeout(() => $('toast').classList.remove('on'), 2600); }
DB.on(k => { if (!k || k === 'bs_orders') draw(); }); setInterval(draw, 30000); draw();
}
