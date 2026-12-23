// اسم المطعم والمنيو والأسعار كلها هنا. الأسعار أمثلة لحد ما يوصل المنيو الحقيقي.
const GIVEN = (new URLSearchParams(location.search).get('n') || '').replace(/[_-]+/g, ' ').trim().slice(0, 28);
const SHOP = { name: GIVEN || 'مشويات بيت الشام', whatsapp: '966569300497', delivery: 12 };
const img = (id, w = 700, h = 700) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&q=74&auto=format&fit=crop`;
const kilo = (a, b, c) => [['نفر', a], ['نص كيلو', b], ['كيلو', c]];

const MENU = [
  { id: 'grill', name: 'على الفحم', items: [
    { id: 'mix', name: 'مشكل مشاوي', text: 'كباب وأوصال وشيش طاووق، مع بصل وطماطم مشوية وخبز.', photo: '1555939594-58d7cb561ad1', sizes: kilo(38, 62, 118), top: true },
    { id: 'kabab', name: 'كباب لحم', text: 'لحم مفروم مع بقدونس وبصل، على السيخ العريض.', photo: '1532636875304-0c89119d9b4d', sizes: kilo(34, 56, 106) },
    { id: 'khash', name: 'كباب خشخاش', text: 'كباب فوق صلصة طماطم حارة وثوم.', photo: '1777891257717-6a83ac8e0bac', sizes: kilo(36, 59, 112), hot: true },
    { id: 'tawook', name: 'شيش طاووق', text: 'صدر دجاج متبل بالثوم والليمون من الليل.', photo: '1605908580297-f3e1c02e64ff', sizes: kilo(28, 46, 88) },
    { id: 'awsal', name: 'أوصال لحم', text: 'قطع لحم على السيخ مع بطاطس وبصل بالسماق.', photo: '1603360946369-dc9bb6258143', sizes: kilo(39, 66, 125) },
    { id: 'chops', name: 'ريش غنم', text: 'ريش متبلة بالبهارات الشامية، مع ليمون.', photo: '1793881012840-e85d16d03f64', sizes: kilo(45, 78, 148) },
    { id: 'chicken', name: 'فروج مشوي', text: 'نص فروج أو فروج كامل، معه ثوم وخبز.', photo: '1777891258069-454e66f8bedc', sizes: [['نص', 22], ['كامل', 40]] }
  ] },
  { id: 'cold', name: 'مقبلات وسلطات', items: [
    { id: 'hummus', name: 'حمص بالطحينة', text: 'مع زيت زيتون وكمون.', photo: '1637949385162-e416fb15b2ce', sizes: [['صحن', 12]] },
    { id: 'hummus-egg', name: 'حمص بالباذنجان', text: 'حمص وفوقه باذنجان مشوي.', photo: '1771574206132-74f127909c02', sizes: [['صحن', 16]] },
    { id: 'mezze', name: 'مقبلات مشكلة', text: 'أربع صحون: حمص، متبل، محمرة، لبنة.', photo: '1777891257688-cdf5c386bbb2', sizes: [['4 صحون', 36]] },
    { id: 'fattoush', name: 'فتوش', text: 'خضار وخبز محمص ودبس رمان.', sizes: [['صحن', 14]] },
    { id: 'tabbouleh', name: 'تبولة', text: 'بقدونس وبرغل وليمون.', sizes: [['صحن', 14]] },
    { id: 'garlic', name: 'ثومية', text: 'علبة صغيرة.', sizes: [['علبة', 3]] }
  ] },
  { id: 'sweet', name: 'حلى ومشروبات', items: [
    { id: 'borma', name: 'برمة بالفستق', text: 'ست حبات محشية فستق.', photo: '1608196699808-7b9132c8bc7c', sizes: [['6 حبات', 24]] },
    { id: 'ayran', name: 'عيران', text: 'بارد، مع نعناع.', sizes: [['كاسة', 6]] },
    { id: 'lemon', name: 'ليمون بالنعناع', text: 'معصور وقت الطلب.', sizes: [['كاسة', 11]] },
    { id: 'pepsi', name: 'مشروب غازي', text: 'علبة باردة.', sizes: [['علبة', 4]] },
    { id: 'water', name: 'موية', text: 'صغيرة.', sizes: [['حبة', 1]] }
  ] }
];
const ITEMS = MENU.flatMap(g => g.items);
const STAGES = [['new', 'جديد'], ['fire', 'على الفحم'], ['ready', 'جاهز'], ['out', 'في الطريق'], ['done', 'تم']];

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sar = n => `${n} ريال`;

// التخزين: في الديمو على نفس الجهاز، وصفحة الطلب والداش بورد يشوفون بعض على طول.
const DB = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('bs_' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('bs_' + k, JSON.stringify(v)); } catch { /* التخزين مقفول */ } },
  orders() { return this.get('orders', []); },
  patch(id, p) { this.set('orders', this.orders().map(o => o.id === id ? { ...o, ...p } : o)); },
  on(f) { addEventListener('storage', e => { if (!e.key || e.key.startsWith('bs_')) f(e.key); }); }
};
const price = (it, i) => Number(DB.get('prices', {})[it.id + '|' + i]) || it.sizes[i][1];
const off = id => DB.get('off', []).includes(id);
document.querySelectorAll('[data-shop]').forEach(e => { e.textContent = SHOP.name; });
