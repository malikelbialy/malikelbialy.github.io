{
const $ = id => document.getElementById(id), form = $('form'), html = document.documentElement;
let lang = DB.get('lang', 'en'), open = new URLSearchParams(location.search).has('open') || Date.now() > +new Date(OPENING), people = 4;

/* ---- the round table: ten cushions around the platter ---- */
const SEATS = 10;
$('sufra').innerHTML = `<svg viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="132" fill="#fff"/><circle cx="200" cy="200" r="132" fill="none" stroke="#c39a4a" stroke-width="3" stroke-dasharray="3 9"/><circle cx="200" cy="200" r="98" fill="#b9bfc2"/><circle cx="200" cy="200" r="89" fill="#d9dddf"/><circle cx="200" cy="200" r="82" fill="#f6dc93"/>
  <g stroke-linecap="round" stroke-width="5">${Array.from({ length: 90 }, (_, i) => { const a = i * 2.4, r = 8.3 * Math.sqrt(i), x = 200 + r * Math.cos(a), y = 200 + r * Math.sin(a), b = i * 1.7; return `<path stroke="${i % 5 ? '#fff7dc' : '#e2801f'}" d="M${x.toFixed(1)} ${y.toFixed(1)}l${(7 * Math.cos(b)).toFixed(1)} ${(7 * Math.sin(b)).toFixed(1)}"/>`; }).join('')}</g>
  <g transform="translate(200 198)"><path fill="#b9621f" d="M0-46c-26 0-40 22-40 48 0 24 16 42 40 42s40-18 40-42c0-26-14-48-40-48Z"/><path fill="#d58438" d="M-18-28c-10 14-12 36-6 50 4-18 10-34 20-46-6-6-10-6-14-4Z"/><path stroke="#b9621f" stroke-width="19" stroke-linecap="round" d="M-26 34l-18 14M26 34l18 14"/><path stroke="#f3e6cc" stroke-width="7" stroke-linecap="round" d="M-54 55l-8 5M54 55l8 5"/><path fill="#a35318" d="M0-34q12 34 0 68-12-34 0-68Z" opacity=".55"/></g>
  <g fill="#8a4a1b"><ellipse cx="146" cy="158" rx="8" ry="5" transform="rotate(30 146 158)"/><ellipse cx="262" cy="164" rx="8" ry="5" transform="rotate(-40 262 164)"/><ellipse cx="150" cy="256" rx="8" ry="5"/><ellipse cx="214" cy="272" rx="8" ry="5" transform="rotate(20 214 272)"/></g></svg>
  ${Array.from({ length: SEATS }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / SEATS; return `<label style="left:${(50 + 42.5 * Math.cos(a)).toFixed(2)}%;top:${(50 + 42.5 * Math.sin(a)).toFixed(2)}%;--r:${Math.round(a * 57.3 + 90)}deg"><input type="radio" name="people" value="${i + 1}"${i === 3 ? ' checked' : ''}><i></i><b>${i + 1}</b></label>`; }).join('')}<output id="who"></output>`;
function seats() {
  people = +form.people.value;
  document.querySelectorAll('.sufra label').forEach((l, i) => { l.classList.toggle('on', i < people); l.querySelector('input').setAttribute('aria-label', `${i + 1} ${T[lang][i ? 'people' : 'person']}`); });
  $('who').textContent = `${people} ${lang === 'ar' && people > 10 ? T.ar.person : T[lang][people > 1 ? 'people' : 'person']}`;
}

/* ---- language and before/after ---- */
function draw() {
  const t = T[lang]; html.lang = lang; html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t[e.dataset.t]; });
  $('lang').lang = lang === 'ar' ? 'en' : 'ar';
  $('h1').textContent = open ? t.h1o : t.h1; $('sub').textContent = open ? t.subo : t.sub; $('mode').textContent = open ? t.before : t.after; $('menup').textContent = open ? t.menupo : t.menup;
  $('count').hidden = $('when').hidden = open; $('earth').classList.toggle('open', open); document.querySelector('main').classList.toggle('open', open);
  $('when').textContent = `${t.on}: ${dayText(WEEK[0], lang, true)}`;
  const d = form.day?.value, h = form.time?.value;
  $('days').innerHTML = WEEK.map((x, i) => `<label><input type="radio" name="day" value="${i}"${(d ? +d : 0) === i ? ' checked' : ''}><span><small>${x.toLocaleDateString(lang === 'ar' ? 'ar' : 'en-GB', { timeZone: 'Asia/Riyadh', weekday: 'short' })}</small>${x.toLocaleDateString('en-GB', { timeZone: 'Asia/Riyadh', day: 'numeric' })}</span></label>`).join('');
  $('times').innerHTML = TIMES.map(x => `<label><input type="radio" name="time" value="${x}"${(h || '7 PM') === x ? ' checked' : ''}><span>${clock(x)}</span></label>`).join('');
  $('dishes').innerHTML = DISHES.map(([en, ar]) => `<li><span lang="en" dir="ltr">${en}</span><i></i><span lang="ar" dir="rtl">${ar}</span></li>`).join('');
  seats(); tick();
}
const clock = x => lang === 'ar' ? x.replace(' PM', ' م') : x;
$('lang').onclick = () => { lang = lang === 'ar' ? 'en' : 'ar'; DB.set('lang', lang); draw(); };
$('mode').onclick = () => { open = !open; draw(); scrollTo({ top: 0 }); };
function tick() { const s = Math.max(0, (+new Date(OPENING) - Date.now()) / 1000), p = n => String(Math.floor(n)).padStart(2, '0'); $('cd').textContent = p(s / 86400); $('ch').textContent = p(s % 86400 / 3600); $('cm').textContent = p(s % 3600 / 60); }
setInterval(tick, 10000);

/* ---- booking ---- */
form.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); $('err').textContent = ''; if (e.target.name === 'people') seats(); });
form.addEventListener('submit', e => {
  e.preventDefault(); const t = T[lang], name = form.elements.name, phone = form.phone.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '').replace(/^(00)?966/, '0').replace(/^00/, '0');
  const bad = !name.value.trim() ? [name, t.e1] : !/^05\d{8}$/.test(phone) ? [form.phone, t.e2] : null;
  if (bad) { $('err').textContent = bad[1]; bad[0].setAttribute('aria-invalid', 'true'); bad[0].focus(); return; }
  const id = DB.get('no', 30) + 1, b = { id, at: Date.now(), people, day: +form.day.value, time: form.time.value, seat: form.seat.value, name: name.value.trim(), phone, state: 'new' };
  DB.set('no', id); DB.set('books', [b, ...DB.get('books', [])].slice(0, 200));
  $('dTitle').textContent = `${t.done}, ${b.name}`; $('dText').textContent = [`${t.num} ${id}`, dayText(WEEK[b.day], lang, true), clock(b.time), `${people} ${t[people > 1 ? 'people' : 'person']}`, b.seat === 'At a table' ? t.tbl : t.floor].join(lang === 'ar' ? '، ' : ', ');
  form.hidden = true; $('done').hidden = false; $('done').focus();
});
$('again').onclick = () => { form.hidden = false; $('done').hidden = true; form.elements.name.focus(); };
draw();
}
