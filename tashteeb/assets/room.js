// أوضة مرسومة بالكود. كل مرحلة طبقة فوق اللي قبلها.
let roomCount = 0;
function room() {
  const n = ++roomCount, ROWS = 12, y1 = j => 100 + 300 * j / ROWS, y0 = j => -4 + 540 * j / ROWS;
  let back = '', side = '';
  for (let j = 0; j < ROWS; j++) {
    back += `M200 ${y1(j)}H700`;
    for (let x = 200 + (j % 2 ? 22 : 45); x < 700; x += 45) back += `M${x} ${y1(j)}V${y1(j + 1)}`;
    const at = (x, k) => y0(k) + (y1(k) - y0(k)) * x / 200;
    [0, 1].forEach(m => { const f = x => m ? 900 - x : x; side += `M${f(200)} ${y1(j)}L${f(0)} ${y0(j)}`;
      [178, 153, 124, 91, 53, 9].forEach((x, c) => { if ((j + c) % 2) side += `M${f(x)} ${at(x, j)}V${at(x, j + 1)}`; }); });
  }
  let tiles = ''; const k = 370 / 170;
  for (let i = -4; i <= 14; i++) { const x = 200 + i * 50; tiles += `M${450 + (x - 450)} 400L${450 + (x - 450) * k} 600`; }
  [400, 418, 440, 467, 501, 545, 600].forEach(y => { tiles += `M0 ${y}H900`; });
  const L = 'M0-4 200 100V400L0 536Z', R = 'M900-4 700 100V400L900 536Z', C = 'M0-4H900L700 100H200Z', F = 'M200 400H700L900 536V600H0V536Z';
  return `<svg class="room" viewBox="0 0 900 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="أوضة بتتشطب"><defs>
  <clipPath id="f${n}"><path d="${F}"/></clipPath><linearGradient id="k${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9cfe4"/><stop offset="1" stop-color="#f2e2c6"/></linearGradient></defs>
  <g data-s="0"><path fill="#a7aaa8" d="${C}"/><path stroke="#969a98" stroke-width="2" d="M260 100 108-4M340 100 252-4M430 100 415-4M520 100 576-4M610 100 735-4" fill="none"/>
   <path fill="#b8583f" d="M200 100H700V400H200Z"/><path stroke="#dcbca9" stroke-width="2.6" d="${back}" fill="none"/>
   <path fill="#a04a34" d="${L}${R}"/><path stroke="#c9a08b" stroke-width="2.6" d="${side}" fill="none"/>
   <path fill="#96999a" d="${F}"/><path fill="#8b8e8f" d="M250 470h90l-20 22h-100zM600 520h120l40 26H590z" opacity=".7"/>
   <path fill="#c79a5b" d="M112 470l74-18 10 8-74 19zM104 482l74-18 10 8-74 19z"/><path fill="#8c9496" d="M770 520h58l-7 40h-44z"/><ellipse cx="799" cy="520" rx="29" ry="7" fill="#c9cbc8"/></g>
  <g data-s="1" fill="none" stroke-linecap="round"><path stroke="#f08a24" stroke-width="7" d="M300 106V196M300 196V292M300 196H452V292M700 170 860 130M250 292H300M120 68V250"/><path stroke="#2f6fb0" stroke-width="6" d="M60 486V330L150 318"/><path stroke="#c23b2c" stroke-width="6" d="M76 476V344L150 334"/>
   <g fill="#34393c" stroke="none"><rect x="288" y="286" width="24" height="18"/><rect x="440" y="286" width="24" height="18"/><rect x="240" y="284" width="20" height="16"/><rect x="110" y="244" width="17" height="22"/></g>
   <path stroke="#34393c" stroke-width="3" d="M450 48V112"/><circle cx="450" cy="122" r="11" fill="#ffe08a" stroke="none"/></g>
  <g data-s="2"><path fill="#c6c7c3" d="M200 100H700V400H200Z"/><path fill="#b3b5b1" d="${L}${R}"/><path fill="none" stroke="#b9bab5" stroke-width="5" stroke-linecap="round" opacity=".8" d="M240 170q60-30 110 6M390 150q50-26 96 4M250 260q56-24 104 8M560 350q50-20 100 4M410 330q46-22 92 4M30 200q60 6 110 40M790 210q40 0 80-22"/>
   <g fill="#50565a"><rect x="288" y="286" width="24" height="18"/><rect x="440" y="286" width="24" height="18"/><rect x="240" y="284" width="20" height="16"/></g><path stroke="#34393c" stroke-width="3" d="M450 48V112"/><circle cx="450" cy="122" r="11" fill="#ffe08a"/></g>
  <g data-s="3"><g clip-path="url(#f${n})"><path fill="#ebe9e4" d="${F}"/><path stroke="#c8c5bd" stroke-width="2" fill="none" d="${tiles}"/></g></g>
  <g data-s="4"><path style="fill:var(--paint)" d="M200 100H700V400H200Z"/><path style="fill:var(--paint)" d="${L}${R}"/><path fill="#000" opacity=".17" d="${L}"/><path fill="#000" opacity=".1" d="${R}"/>
   <path fill="#f6f7f6" d="${C}"/><path fill="#e2e5e4" d="M200 100H700L716 92H184Z"/><path fill="#fff" d="M200 390H700V400H200ZM200 390V400L0 536V520ZM700 390V400L900 536V520Z"/>
   <g fill="#fff6d6" stroke="#cfd3d1" stroke-width="2"><ellipse cx="330" cy="58" rx="16" ry="6"/><ellipse cx="450" cy="58" rx="16" ry="6"/><ellipse cx="570" cy="58" rx="16" ry="6"/></g><g fill="#fff"><rect x="288" y="284" width="26" height="20" rx="2"/><rect x="438" y="284" width="26" height="20" rx="2"/></g></g>
  <g data-s="0"><path fill="url(#k${n})" d="M520 150H650V310H520Z"/><path fill="#b9987a" d="M520 262h30v-26h22v40h26v-54h24v32h28V310H520Z"/><path fill="#8d705a" d="M536 236l6-18 6 18zM574 222h20l-4-14h-12zM604 236h14v-10h-14z"/><path fill="none" stroke="#00000033" stroke-width="5" d="M520 312V150H650"/></g>
  <g data-s="3" fill="none" stroke="#f4f5f4" stroke-width="9"><path d="M520 150H650V310H520Z"/><path stroke-width="6" d="M585 150V310"/></g>
  <g data-s="5"><path fill="#fbf7ee" d="M494 132h52q-10 90-4 200h-46q-8-110-2-200zM624 132h52q6 90-2 200h-46q8-110-4-200z"/><path stroke="#e3dccb" stroke-width="3" fill="none" d="M510 134q-6 90-1 196M527 134q-6 90-3 196M643 134q6 90 3 196M660 134q6 90 1 196"/><path stroke="#c9a45c" stroke-width="7" stroke-linecap="round" d="M484 130H686"/>
   <rect x="292" y="168" width="62" height="82" fill="#fff"/><path fill="#d9a441" d="M300 176h46v66h-46z"/><path fill="#fff" d="M308 242v-26q15-22 30 0v26z"/><rect x="368" y="186" width="52" height="52" fill="#fff"/><path fill="#2f3b42" d="M375 193h38v38h-38z"/><circle cx="394" cy="212" r="11" fill="#e8e0cf"/>
   <ellipse cx="400" cy="492" rx="232" ry="48" fill="#cfd6d2"/><ellipse cx="400" cy="492" rx="208" ry="40" fill="none" stroke="#fff" stroke-width="4"/>
   <g fill="#39444b"><rect x="246" y="312" width="236" height="76" rx="14"/><rect x="226" y="338" width="34" height="80" rx="13"/><rect x="468" y="338" width="34" height="80" rx="13"/></g><rect x="254" y="366" width="220" height="44" rx="9" fill="#4d5a62"/><path stroke="#39444b" stroke-width="3" d="M364 368V408"/><rect x="272" y="326" width="48" height="46" rx="8" fill="#e2b04a" transform="rotate(-9 296 349)"/><rect x="410" y="328" width="46" height="44" rx="8" fill="#f3f1ea" transform="rotate(8 433 350)"/><path stroke="#2a2f33" stroke-width="6" stroke-linecap="round" d="M244 418v10M484 418v10"/>
   <path stroke="#7b4f33" stroke-width="7" stroke-linecap="round" d="M352 478 340 520M448 478 460 520M400 484V526"/><ellipse cx="400" cy="474" rx="78" ry="17" fill="#99663f"/><path fill="#a5371a" d="M384 452h20l-3 20h-14z"/><path fill="none" stroke="#ffffffcc" stroke-width="2.5" d="M382 446h24l-4 26h-16z"/>
   <path stroke="#2f3438" stroke-width="5" d="M540 424V262"/><ellipse cx="540" cy="426" rx="26" ry="7" fill="#2f3438"/><path fill="#fbe9b8" d="M520 216h40l16 50h-72z"/>
   <path fill="#e9e6df" d="M742 446h62l-9 62h-44z"/><g fill="#3f7d4d"><path d="M772 448q-50-40-46-104 44 30 48 100zM774 448q4-80 50-112 10 70-46 112zM773 446q-16-84 6-136 22 60-4 136z"/></g></g></svg>`;
}
const paintStage = (box, s) => box.querySelectorAll('[data-s]').forEach(g => g.classList.toggle('on', +g.dataset.s <= s));

function floorPlan(u) {
  const S = 30, col = { 'حمام': '#cfdfe6', 'مطبخ': '#f0dfc0', 'جنينة': '#cfe0c4', 'طرقة': '#eceeed', 'مخزن': '#dfe2e1' };
  return `<svg viewBox="-6 -6 372 282" role="img" aria-label="مسقط أفقي: ${u.plan.map(r => r[0]).join('، ')}">${u.plan.map(([t, x, y, w, h]) => `<rect x="${x * S}" y="${y * S}" width="${w * S}" height="${h * S}" fill="${col[t] || '#fff'}" stroke="#2a3034" stroke-width="6"/>`).join('')}${u.plan.map(([t, x, y, w, h]) => `<text x="${(x + w / 2) * S}" y="${(y + h / 2) * S + 6}" text-anchor="middle" font-size="${w < 3 ? 15 : 18}">${t}</text>`).join('')}<path d="M${S * 1.4} 0h${S * 1.7}" stroke="#fff" stroke-width="8"/></svg>`;
}
