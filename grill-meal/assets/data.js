// Grill Meal sample: the dishes and prices live in this file.
// Prices come from the offers the restaurant posted on Facebook on 13 October 2026.
const SHOP = { name: 'Grill Meal', phone: '0583892500' };
const plate = ({ photo: [id, rect], oval }) => `https://images.unsplash.com/photo-${id}?rect=${rect}&w=760&h=${oval ? 464 : 760}&fit=scale&q=74&auto=format`;

const MENU = [
  { id: 'chicken', name: 'Chicken karahi', urdu: 'چکن کڑاہی', text: 'Fresh chicken, with ginger, green chilli and lemon on top.', alt: 'Chicken karahi in its pan, seen from above', photo: ['1708782340793-ec5f2159a689', '0.062,0.119,0.614,0.607'], sizes: [['Half kilo', 22], ['1 kilo', 40]] },
  { id: 'mutton', name: 'Mutton karahi', urdu: 'مٹن کڑاہی', text: 'Pakistani mutton in a thick masala, finished with coriander.', alt: 'Mutton karahi with coriander, seen from above', photo: ['1596797038530-2c107229654b', '0.03,0.165,0.94,0.67'], sizes: [['Half kilo', 40], ['1 kilo', 70]] },
  { id: 'pizza', name: 'Large pizza', text: 'Order two and pay 50 instead of 60. Home delivery is free with pizza.', alt: 'A whole large pizza with olives, peppers and mushrooms, seen from above', photo: ['1604382354936-07c5d9983bd3', '0.281,0.174,0.479,0.704'], sizes: [['1 pizza', 30], ['2 pizzas', 50]] },
  { id: 'broast', name: 'Chicken broast', urdu: 'چکن بروسٹ', text: 'Crisp fried chicken with fries and dip.', alt: 'Fried chicken and fries on a round plate', photo: ['1652957392622-17e7c96f1369', '0.18,0.085,0.6,0.85'], sizes: [['1 broast', 13], ['2 broasts', 25]] },
  { id: 'fish', name: 'Grilled fish', urdu: 'گرل فش', text: 'Whole fish, spiced and grilled, sold by the kilo.', alt: 'Whole grilled fish with lemon, tomato and onion', oval: true, photo: ['1665401015549-712c0dc5ef85', '0.05,0.125,0.905,0.8'], sizes: [['1 kilo', 30]] }
];
const STAGES = [['new', 'New'], ['fire', 'Cooking'], ['ready', 'Ready'], ['out', 'On the way'], ['done', 'Done']];

const find = id => MENU.find(i => i.id === id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sar = n => `SAR ${n}`;

// In this sample, orders are kept in the browser, so the order page and the kitchen screen see each other at once.
const DB = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('gm_' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('gm_' + k, JSON.stringify(v)); } catch { /* storage is blocked */ } },
  orders() { return this.get('orders', []); },
  patch(id, p) { this.set('orders', this.orders().map(o => o.id === id ? { ...o, ...p } : o)); },
  on(f) { addEventListener('storage', e => { if (!e.key || e.key.startsWith('gm_')) f(e.key); }); }
};
const price = (it, i) => Number(DB.get('prices', {})[it.id + '|' + i]) || it.sizes[i][1];
const off = id => DB.get('off', []).includes(id);
