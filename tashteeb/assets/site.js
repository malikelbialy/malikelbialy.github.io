{
const $ = id => document.getElementById(id);
document.title = `${SHOP} للتشطيبات والعقارات (نموذج)`;
document.querySelectorAll('[data-keep]').forEach(a => { a.href += location.search; });
let t; const toast = m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(t); t = setTimeout(() => $('toast').classList.remove('on'), 3200); };

/* ---- الأوضة ---- */
$('room').innerHTML = room();
const go = s => { $('stage').value = s; $('stage').style.setProperty('--at', s / 5); $('stage').setAttribute('aria-valuetext', STAGES[s][0]); paintStage($('room'), s); $('sName').textContent = STAGES[s][0]; $('sNote').textContent = STAGES[s][1]; };
$('paint').innerHTML = PAINTS.map(([n, c]) => `<button type="button" data-c="${c}" style="background:${c}" aria-label="${n}" title="${n}"></button>`).join('');
const setPaint = c => { document.documentElement.style.setProperty('--paint', c); DB.set('paint', c); document.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c)); };
setPaint(DB.get('paint', PAINTS[0][1]));
let play;
$('stage').oninput = e => { clearInterval(play); go(+e.target.value); };
$('paint').onclick = e => { const c = e.target.dataset.c; if (!c) return; clearInterval(play); setPaint(c); if (+$('stage').value < 4) go(4); };
if (matchMedia('(prefers-reduced-motion:reduce)').matches) go(5);
else { let s = 0; go(0); play = setInterval(() => { go(++s); if (s === 5) clearInterval(play); }, 900); }

/* ---- حاسبة التشطيب ---- */
const calc = $('calc');
$('levels').innerHTML = LEVELS.map(([n], i) => `<label><input type="radio" name="level" value="${i}"${i === 1 ? ' checked' : ''}><span>${n}</span></label>`).join('');
const read = () => ({ area: +calc.area.value, level: +calc.level.value, half: !!calc.half.value });
function bill() {
  const c = read(), q = quote(c.area, c.level, c.half), max = Math.max(...PARTS.map(p => p[1]));
  $('areaN').textContent = `${c.area} متر`; calc.area.style.setProperty('--at', (c.area - 50) / 350);
  $('total').textContent = egp(q.total); $('days').textContent = `حوالي ${q.days} يوم شغل`;
  $('parts').innerHTML = PARTS.map(([n, p]) => `<div><dt>${n}</dt><dd><i style="width:calc((100% - 92px)*${(p / max).toFixed(3)})"></i><span>${Math.round(q.total * p).toLocaleString('en-US')}</span></dd></div>`).join('');
}
calc.addEventListener('input', bill); bill();
$('askQuote').onclick = () => { const c = read(), q = quote(c.area, c.level, c.half); open({ kind: 'مقايسة', title: 'اطلب مقايسة', on: `${c.area} متر، ${LEVELS[c.level][0]}، من ${c.half ? 'نص تشطيب' : 'طوب أحمر'}، حوالي ${egp(q.total)}`, area: c.area, total: q.total }, 'ابعت الطلب'); };

/* ---- العقارات ---- */
let unit = UNITS[0].id;
const cost = u => u.deal === 'إيجار' ? `${egp(u.price)} في الشهر` : egp(u.price);
function units() {
  $('list').innerHTML = UNITS.map(u => `<button type="button" class="u" data-u="${u.id}" aria-pressed="${u.id === unit}"><b>${u.kind} ${u.area} متر، ${u.deal}</b><span>${u.place}</span><span class="c">${cost(u)}</span></button>`).join('');
  const u = UNITS.find(x => x.id === unit);
  $('plan').innerHTML = `${floorPlan(u)}<figcaption><p><b>${u.kind} ${u.area} متر في ${u.place}</b><br>${u.floor}، ${cost(u)}</p><button type="button" class="btn" id="visit">احجز معاينة</button></figcaption>`;
  $('visit').onclick = () => open({ kind: 'معاينة', title: 'احجز معاينة', on: `${u.kind} ${u.area} متر في ${u.place}` }, 'احجز المعاينة');
}
$('list').onclick = e => { const b = e.target.closest('[data-u]'); if (!b) return; unit = b.dataset.u; units(); $('list').querySelector(`[data-u=${unit}]`).focus({ preventScroll: true }); if (innerWidth < 860) $('plan').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
units();

/* ---- الطلبات ---- */
let want;
const form = $('askForm'), daysNext = [1, 2, 3, 4, 5].map(d => new Date(Date.now() + d * 864e5).toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }).replace('،', ''));
$('daysList').innerHTML = daysNext.map((d, i) => `<label><input type="radio" name="day" value="${d}"${i ? '' : ' checked'}><span>${d.split(" ").slice(0, 2).join(" ")}</span></label>`).join('');
function open(w, go) { want = w; $('at').textContent = w.title; $('askOn').textContent = w.on; $('askGo').textContent = go; $('dayBox').hidden = w.kind !== 'معاينة'; $('askErr').textContent = ''; $('ask').showModal(); }
$('ask').addEventListener('click', e => { if (e.target === $('ask') || e.target.closest('[data-close]')) $('ask').close(); });
form.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); $('askErr').textContent = ''; });
form.addEventListener('submit', e => {
  e.preventDefault(); const name = form.elements.name, phone = mobile(form.phone.value);
  const bad = !name.value.trim() ? [name, 'اكتب اسمك.'] : !phone ? [form.phone, 'رقم الموبايل 11 رقم وبيبدأ بـ 01.'] : null;
  if (bad) { $('askErr').textContent = bad[1]; bad[0].setAttribute('aria-invalid', 'true'); bad[0].focus(); return; }
  const id = DB.get('no', 200) + 1; DB.set('no', id);
  DB.set('asks', [{ id, at: Date.now(), kind: want.kind, on: want.on, area: want.area, total: want.total, day: want.kind === 'معاينة' ? form.day.value : '', name: name.value.trim(), phone, done: false }, ...DB.get('asks', [])].slice(0, 100));
  $('ask').close(); toast(`${want.kind === 'معاينة' ? 'اتحجزت المعاينة' : 'وصل طلب المقايسة'} رقم ${id}، وظهر في لوحة الشركة`);
});

/* ---- متابعة الشقة ---- */
let shown = null;
function project(p) {
  shown = p.id; const pay = Math.round(p.paid / p.total * 100);
  $('project').innerHTML = `<div class="mini">${room()}</div><div class="info"><h3>${esc(p.place)}</h3><p>التسليم المتوقع ${esc(p.end)}</p>
    <ol>${STAGES.map(([n], i) => `<li class="${i < p.stage ? 'past' : i === p.stage ? 'now' : ''}"${i === p.stage ? ' aria-current="step"' : ''}>${n}</li>`).join('')}</ol>
    <div class="pay"><div class="bar"><i style="width:${pay}%"></i></div><p><b>دفعت ${egp(p.paid)}</b><span>باقي ${egp(p.total - p.paid)}</span></p></div></div>`;
  paintStage($('project'), p.stage);
}
const seek = id => DB.projects().find(p => p.id === id);
$('code').addEventListener('submit', e => { e.preventDefault(); const p = seek(+$('no').value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))); $('codeErr').textContent = p ? '' : 'مفيش مشروع بالرقم ده. جرّب 104 أو 105 أو 106.'; if (p) project(p); });
const first = +new URLSearchParams(location.search).get('p') || 104; if (seek(first)) { $('no').value = first; project(seek(first)); }
DB.on(k => { if ((!k || k === 'ts_projects') && seek(shown)) project(seek(shown)); });
}
