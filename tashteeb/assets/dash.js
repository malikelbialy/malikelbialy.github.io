{
const $ = id => document.getElementById(id);
document.documentElement.style.setProperty('--paint', DB.get('paint', PAINTS[0][1]));
document.querySelectorAll('[data-keep]').forEach(a => { a.href += location.search; });
let t; const toast = m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(t); t = setTimeout(() => $('toast').classList.remove('on'), 2800); };
const patch = (id, f) => DB.set('projects', DB.projects().map(p => p.id === id ? { ...p, ...f(p) } : p));

function works() {
  const all = DB.projects(), open = all.filter(p => p.stage < 5);
  $('sum').innerHTML = [['مشاريع شغالة', open.length], ['اتحصّل', egp(all.reduce((s, p) => s + p.paid, 0))], ['باقي عند العملاء', egp(all.reduce((s, p) => s + p.total - p.paid, 0))]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  $('rows').innerHTML = all.map(p => `<article><div class="who"><b>${p.id}</b><div><h2>${esc(p.client)}</h2><p>${esc(p.place)}، تسليم ${esc(p.end)}</p></div></div>
    <ol aria-label="المراحل">${STAGES.map(([n], i) => `<li class="${i < p.stage ? 'past' : i === p.stage ? 'now' : ''}"><span>${n}</span></li>`).join('')}</ol>
    <div class="money"><p><b>${egp(p.paid)}</b> من ${egp(p.total)}</p><div class="bar"><i style="width:${p.paid / p.total * 100}%"></i></div></div>
    <div class="act">${p.stage < 5 ? `<button type="button" class="go" data-next="${p.id}">خلصنا ${STAGES[p.stage][0]}</button>` : '<span class="fin">اتسلمت</span>'}${p.stage ? `<button type="button" data-back="${p.id}">رجوع مرحلة</button>` : ''}
    ${p.paid < p.total ? `<form data-pay="${p.id}"><label>دفعة جديدة<input inputmode="numeric" maxlength="9" placeholder="50000"></label><button>سجّل</button></form>` : ''}
    <a href="index.html?p=${p.id}#track">صفحة العميل</a></div></article>`).join('');
}
$('rows').addEventListener('click', e => { const { next, back } = e.target.dataset; if (next) { patch(+next, p => ({ stage: p.stage + 1 })); works(); toast('اتنقلت المرحلة، والعميل شايفها دلوقتي'); } if (back) { patch(+back, p => ({ stage: p.stage - 1 })); works(); } });
$('rows').addEventListener('submit', e => { e.preventDefault(); const id = +e.target.dataset.pay, v = +e.target.querySelector('input').value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, ''), p = DB.projects().find(x => x.id === id);
  if (!v) return toast('اكتب مبلغ الدفعة'); if (v > p.total - p.paid) return toast(`الباقي ${egp(p.total - p.paid)} بس`); patch(id, x => ({ paid: x.paid + v })); works(); toast(`اتسجلت دفعة ${egp(v)}`); });

function asks() {
  const l = DB.get('asks', []), n = l.filter(a => !a.done).length; $('fresh').hidden = !n; $('fresh').textContent = n;
  $('asks').innerHTML = l.length ? l.map(a => `<article class="ask${a.done ? ' done' : ''}"><b>${a.id}</b><div><h2>${a.kind === 'معاينة' ? 'معاينة' : 'مقايسة'}: ${esc(a.name)}</h2><p>${esc(a.on)}${a.day ? `، يوم ${esc(a.day)}` : ''}</p><p><a href="tel:${esc(a.phone)}"><bdi dir="ltr">${esc(a.phone)}</bdi></a></p></div>
    <div class="act">${a.done ? '<span class="fin">اتعمل</span>' : a.kind === 'معاينة' ? `<button type="button" class="go" data-ok="${a.id}">أكدنا الميعاد</button>` : `<button type="button" class="go" data-make="${a.id}">افتحله مشروع</button>`}</div></article>`).join('') : '<p class="none">مفيش طلبات لسه. جرّب تحجز معاينة أو تطلب مقايسة من الموقع، وهتظهر هنا.</p>';
}
$('asks').addEventListener('click', e => { const { ok, make } = e.target.dataset, id = +(ok || make); if (!id) return; const l = DB.get('asks', []), a = l.find(x => x.id === id);
  if (make) DB.set('projects', [{ id: Math.max(...DB.projects().map(p => p.id)) + 1, client: a.name, place: `شقة ${a.area} متر`, stage: 0, total: a.total, paid: 0, end: 'يتحدد' }, ...DB.projects()]);
  DB.set('asks', l.map(x => x.id === id ? { ...x, done: true } : x)); asks(); works(); toast(make ? 'اتفتح المشروع في أول المشاريع' : 'اتأكد الميعاد'); });

document.querySelector('nav').onclick = e => { const b = e.target.closest('[data-tab]'); if (!b) return; document.querySelectorAll('nav button').forEach(x => x.setAttribute('aria-pressed', x === b)); ['works', 'asks'].forEach(k => { $(k).hidden = k !== b.dataset.tab; }); };
$('reset').onclick = () => { ['projects', 'asks'].forEach(k => { try { localStorage.removeItem('ts_' + k); } catch { /* التخزين مقفول */ } }); works(); asks(); toast('رجعت بيانات النموذج'); };
DB.on(k => { if (!k || k === 'ts_asks') { const was = $('fresh').textContent; asks(); if ($('fresh').textContent > was) toast('طلب جديد وصل من الموقع'); } if (!k || k === 'ts_projects') works(); if (k === 'ts_paint') document.documentElement.style.setProperty('--paint', DB.get('paint')); });
works(); asks();
}
