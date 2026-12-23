// Everything the restaurant changes is here. The opening date is an example until Mandi World sends the real one.
const OPENING = '2027-01-14T12:00:00+03:00';
const PHONE = '0558281414';
const TIMES = ['1 PM', '3 PM', '5 PM', '7 PM', '9 PM', '11 PM'];
// Dish names as they appear on mandiworld.com.sa/menu. The site shows no prices.
const DISHES = [['Chicken mandi', 'مندي دجاج'], ['Spicy chicken mandi', 'مندي دجاج حرّاق'], ['Lamb mandi', 'مندي لحم'], ['Lamb mathgoot', 'مضغوط لحم'], ['Chicken mathgoot', 'مضغوط دجاج'], ['Camel mathgoot', 'مضغوط حاشي'], ['Chicken madfoon', 'دجاج مدفون'], ['Chicken madbi', 'مظبي دجاج'], ['Lamb kabili', 'كابلي لحم'], ['Kunafa', 'كنافة']];

const T = {
  en: { note: 'Sample page made for Mandi World by Malik El-Bialy. It is not their official site, and the opening date is an example.', team: 'Open the team screen', after: 'See it after the opening', before: 'See it before the opening', other: 'العربية',
    h1: 'Something is cooking under Riyadh', sub: 'Mandi World opens its new branch soon. Book for the first week and be there when the lid comes off.', h1o: 'The lid is off. Come and eat.', subo: 'The new Mandi World branch in Riyadh is open every day from 12 PM to 2 AM.',
    d: 'days', h: 'hours', m: 'minutes', on: 'Opens', book: 'Book a table', who: 'Who is sitting with you?', whop: 'Tap the cushions around the platter.', person: 'person', people: 'people', big: 'More than 10? Call 055 828 1414.',
    day: 'Day', time: 'Time', seat: 'Seating', floor: 'On the floor', tbl: 'At a table', name: 'Name', phone: 'Mobile', go: 'Book the table', e1: 'Add your name so the team can find your booking.', e2: 'Enter a mobile number with 10 digits that starts with 05.', done: 'Booked', num: 'Booking', again: 'Book another table', fine: 'Sample: bookings go to the sample team screen only.', menu: 'From the pit to the platter', menup: 'On opening day this list moves up, with your prices and photos.', menupo: 'Ask for it on the floor or at a table.',
    foot: 'Sample by Malik El-Bialy, mr.malikelbialy@gmail.com. Dish names and opening hours come from mandiworld.com.sa.' },
  ar: { note: 'نموذج من مالك البيلي لمندي ورلد. ليس موقعهم الرسمي، وتاريخ الافتتاح مثال.', team: 'افتح شاشة الفريق', after: 'شوفه بعد الافتتاح', before: 'شوفه قبل الافتتاح', other: 'English',
    h1: 'شي يستوي تحت أرض الرياض', sub: 'مندي ورلد يفتح فرعه الجديد قريبًا. احجز في أول أسبوع وكن حاضر لحظة رفع الغطا.', h1o: 'انرفع الغطا، حياكم على السفرة', subo: 'فرع مندي ورلد الجديد في الرياض مفتوح كل يوم من 12 الظهر إلى 2 الليل.',
    d: 'يوم', h: 'ساعة', m: 'دقيقة', on: 'الافتتاح', book: 'احجز سفرتك', who: 'مين معك على السفرة؟', whop: 'اضغط على المساند حول الصحن.', person: 'شخص', people: 'أشخاص', big: 'أكثر من 10؟ اتصل على 0558281414.',
    day: 'اليوم', time: 'الوقت', seat: 'الجلسة', floor: 'جلسة أرضية', tbl: 'طاولة', name: 'الاسم', phone: 'الجوال', go: 'احجز السفرة', e1: 'اكتب اسمك عشان الفريق يلقى حجزك.', e2: 'رقم الجوال 10 أرقام ويبدأ بـ 05.', done: 'تم الحجز', num: 'حجز رقم', again: 'احجز سفرة ثانية', fine: 'نموذج: الحجوزات توصل شاشة الفريق التجريبية فقط.', menu: 'من تحت الأرض إلى وسط السفرة', menup: 'يوم الافتتاح تطلع هالقائمة فوق، بأسعاركم وصوركم.', menupo: 'اطلبها جلسة أرضية أو على طاولة.',
    foot: 'نموذج من مالك البيلي، mr.malikelbialy@gmail.com. أسماء الأصناف وأوقات العمل من mandiworld.com.sa.' }
};
const WEEK = Array.from({ length: 7 }, (_, i) => new Date(+new Date(OPENING) + i * 864e5));
const dayText = (d, l, long) => d.toLocaleDateString(l === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { timeZone: 'Asia/Riyadh', weekday: long ? 'long' : 'short', day: 'numeric', ...(long ? { month: 'long' } : {}) });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DB = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('mw_' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mw_' + k, JSON.stringify(v)); } catch { /* storage is blocked */ } },
  on(f) { addEventListener('storage', e => { if (!e.key || e.key.startsWith('mw_')) f(e.key); }); }
};
