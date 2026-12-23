// كل أرقام وأسماء النموذج هنا. دي أمثلة لحد ما توصل بيانات الشركة.
const SHOP = (new URLSearchParams(location.search).get('n') || '').replace(/[_-]+/g, ' ').trim().slice(0, 30) || 'شركتك';
const STAGES = [
  ['طوب أحمر', 'بنستلم الشقة ونرفع المقاسات.'],
  ['كهرباء وسباكة', 'الخراطيم والمواسير بتتمد قبل ما الحيطة تتقفل.'],
  ['محارة', 'محارة على البؤج والأوتار عشان الحيطة تطلع عدلة.'],
  ['أرضيات', 'عزل الحمامات الأول، وبعده السيراميك أو البورسلين.'],
  ['نقاشة', 'معجون وسنفرة، وبعدهم وشين باللون اللي تختاره.'],
  ['فرش وتسليم', 'تنضيف وفرش، وتستلم المفتاح.']
];
const PAINTS = [['جنزاري', '#1f7a78'], ['كحلي', '#2c4a73'], ['زيتي', '#6b7145'], ['نبيتي', '#7d2b3c'], ['مشمشي', '#d08045'], ['رمادي', '#878f95']];
const LEVELS = [['اقتصادي', 5500, 1], ['لوكس', 8500, 1.25], ['سوبر لوكس', 13000, 1.6]];
const PARTS = [['محارة وأسقف', .2], ['كهرباء', .13], ['سباكة وعزل', .15], ['أرضيات', .24], ['نقاشة', .12], ['أبواب ونجارة', .16]];
const quote = (area, level, half) => { const t = Math.round(area * LEVELS[level][1] * (half ? .6 : 1) / 1000) * 1000; return { total: t, days: Math.round((28 + area * .3) * LEVELS[level][2] * (half ? .65 : 1)) }; };

// [اسم الأوضة، س، ص، عرض، طول] على شبكة 12 × 9
const UNITS = [
  { id: 'u1', kind: 'شقة', deal: 'تمليك', place: 'التجمع الخامس', area: 165, floor: 'الدور التالت', price: 5400000, plan: [['ريسبشن', 0, 0, 7, 5], ['نوم', 7, 0, 5, 4], ['حمام', 7, 4, 2, 2], ['نوم', 9, 4, 3, 5], ['مطبخ', 0, 5, 3, 4], ['نوم', 3, 5, 4, 4], ['طرقة', 7, 6, 2, 3]] },
  { id: 'u2', kind: 'شقة', deal: 'إيجار', place: 'سموحة، إسكندرية', area: 95, floor: 'الدور الخامس', price: 14000, plan: [['ريسبشن', 0, 0, 7, 5], ['مطبخ', 7, 0, 5, 3], ['حمام', 7, 3, 5, 2], ['نوم', 0, 5, 6, 4], ['نوم', 6, 5, 6, 4]] },
  { id: 'u3', kind: 'محل', deal: 'إيجار', place: 'شارع البحر، طنطا', area: 60, floor: 'أرضي على الشارع', price: 22000, plan: [['صالة العرض', 0, 0, 9, 9], ['مخزن', 9, 0, 3, 6], ['حمام', 9, 6, 3, 3]] },
  { id: 'u4', kind: 'فيلا', deal: 'تمليك', place: 'الشيخ زايد', area: 320, floor: 'أرضي وأول وجنينة', price: 14800000, plan: [['ليفينج', 0, 0, 5, 5], ['سفرة', 5, 0, 3, 5], ['جنينة', 8, 0, 4, 9], ['مطبخ', 0, 5, 3, 4], ['حمام', 3, 5, 2, 4], ['مكتب', 5, 5, 3, 4]] }
];
const PROJECTS = [
  { id: 104, client: 'أحمد سمير', place: 'شقة 140 متر، التجمع الخامس', stage: 3, total: 1190000, paid: 700000, end: '28 يناير' },
  { id: 105, client: 'ندى خالد', place: 'شقة 95 متر، سموحة', stage: 1, total: 520000, paid: 160000, end: '15 فبراير' },
  { id: 106, client: 'حسام فؤاد', place: 'محل 60 متر، طنطا', stage: 4, total: 510000, paid: 430000, end: '6 يناير' }
];

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const egp = n => `${Number(n).toLocaleString('en-US')} جنيه`;
const DB = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('ts_' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('ts_' + k, JSON.stringify(v)); } catch { /* التخزين مقفول */ } },
  projects() { return this.get('projects', PROJECTS); },
  on(f) { addEventListener('storage', e => { if (!e.key || e.key.startsWith('ts_')) f(e.key); }); }
};
const mobile = s => { const d = s.replace(/[٠-٩]/g, x => '٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/\D/g, '').replace(/^(00)?20(?=1)/, '0'); return /^01[0125]\d{8}$/.test(d) ? d : ''; };
document.querySelectorAll('[data-shop]').forEach(e => { e.textContent = SHOP; });
