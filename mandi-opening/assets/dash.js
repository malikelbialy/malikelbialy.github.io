{
const $ = id => document.getElementById(id);
let day = 0, seen = new Set(DB.get('books', []).map(b => b.id));
let t; const toast = m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(t); t = setTimeout(() => $('toast').classList.remove('on'), 3000); };
const live = l => l.filter(b => b.state !== 'cancelled'), sum = l => live(l).reduce((s, b) => s + b.people, 0);
const guests = n => `${n} ${n === 1 ? 'person' : 'people'}`;
const NEXT = { new: ['confirmed', 'Confirm'], confirmed: ['seated', 'Seat them'] }, NAME = { confirmed: 'Confirmed', seated: 'Seated', cancelled: 'Cancelled' };
function draw() {
  const all = DB.get('books', []), fresh = all.filter(b => !seen.has(b.id)); seen = new Set(all.map(b => b.id));
  if (fresh.length) { day = fresh[0].day; toast(`New booking ${fresh[0].id}: ${fresh[0].name}, ${guests(fresh[0].people)}`); }
  $('days').innerHTML = WEEK.map((d, i) => { const l = all.filter(b => b.day === i), n = l.filter(b => b.state === 'new').length; return `<button type="button" data-d="${i}" aria-pressed="${i === day}"><b>${dayText(d, 'en')}</b><span>${sum(l) ? guests(sum(l)) : 'Free'}</span>${n ? `<i>${n} new</i>` : ''}</button>`; }).join('');
  const l = all.filter(b => b.day === day), max = Math.max(10, ...TIMES.map(x => sum(l.filter(b => b.time === x))));
  $('dayName').textContent = dayText(WEEK[day], 'en', true);
  $('hours').innerHTML = TIMES.map(x => { const n = sum(l.filter(b => b.time === x)); return `<li><span>${x}</span><div><i style="width:${n / max * 100}%"></i></div><b>${n || ''}</b></li>`; }).join('');
  $('list').innerHTML = l.length ? [...l].sort((a, b) => TIMES.indexOf(a.time) - TIMES.indexOf(b.time) || a.at - b.at).map(b => `<article class="${b.state}${fresh.includes(b) ? ' fresh' : ''}"><p class="time">${b.time}</p><div><h3>${esc(b.name)}, ${guests(b.people)}</h3><p>Booking ${b.id}, ${b.seat.toLowerCase()}, <a href="tel:${esc(b.phone)}">${esc(b.phone)}</a></p></div>
    <div class="act">${NAME[b.state] ? `<span>${NAME[b.state]}</span>` : ''}${NEXT[b.state] ? `<button type="button" class="go" data-id="${b.id}" data-s="${NEXT[b.state][0]}">${NEXT[b.state][1]}</button>` : ''}${b.state === 'new' || b.state === 'confirmed' ? `<button type="button" data-id="${b.id}" data-s="cancelled">Cancel</button>` : b.state === 'cancelled' ? `<button type="button" data-id="${b.id}" data-s="new">Restore</button>` : ''}</div></article>`).join('') : '<p class="none">No bookings for this day yet. Book a table on the booking page and it shows up here.</p>';
}
$('days').onclick = e => { const b = e.target.closest('[data-d]'); if (b) { day = +b.dataset.d; draw(); } };
$('list').onclick = e => { const { id, s } = e.target.dataset; if (!s) return; DB.set('books', DB.get('books', []).map(b => b.id === +id ? { ...b, state: s } : b)); draw(); };
$('sample').onclick = () => { const id = DB.get('no', 30) + 1, k = id % 4; DB.set('no', id); DB.set('books', [{ id, at: Date.now(), people: [4, 2, 8, 6][k], day: [0, 1, 0, 2][k], time: ['7 PM', '9 PM', '3 PM', '7 PM'][k], seat: k % 2 ? 'At a table' : 'On the floor', name: `Test guest ${id}`, phone: '0500000000', state: 'new' }, ...DB.get('books', [])]); draw(); };
$('wipe').onclick = () => { DB.set('books', []); draw(); toast('Test bookings cleared'); };
DB.on(k => { if (!k || k === 'mw_books') draw(); }); draw();
}
