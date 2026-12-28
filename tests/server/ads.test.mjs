// Разбор 11: гость выбрал русский, а QR рекламы открывал WhatsApp с английским текстом
import { boot, check, finish } from '../lib.mjs';
const bot = 'https://ads.example/w/abc', wa = { status: 302, headers: { location: `https://wa.me/66900000000?text=${encodeURIComponent('Hello! Code: AB1')}` } };
const s = await boot({ mocks: { [bot]: wa } }), a = s.admin, r = await s.rest({ name: 'R', tables: ['1'], langs: ['ru', 'en'] }, { T1: 'Стол 1' });
const add = async (x) => (await a('POST', '/api/ads', { advertiser: 'A', title: 't', images: { ru: '/uploads/aa.png', en: '/uploads/aa.png' }, active: true, restaurants: [], ...x })).j.id;
const go = async (id, q = '') => { const t = Date.now(), z = await s.client()('GET', `/go/a/${id}?r=${r.id}${q}`); return { to: decodeURIComponent(z.to), s: z.s, ms: Date.now() - t }; };
const text = { ru: 'Здравствуйте! Code: AB1' }, id = await add({ link: bot, wa: text }), direct = await add({ link: 'https://wa.me/79990001122', wa: { ru: 'Привет' } }), site = await add({ link: 'https://ads.example/page', wa: { ru: 'Привет' } });
let x = await go(id, '&l=ru');
check('русский планшет — русский текст, номер из ссылки бота', x.to === 'https://wa.me/66900000000?text=Здравствуйте! Code: AB1', x);
check('бот рекламодателя посчитал переход', s.hits().length === 1, s.hits());
check('нет текста на языке — ссылка как есть', (await go(id, '&l=en')).to.startsWith(bot));
check('старый QR без языка — как раньше', (await go(id)).to === bot);
check('чужое значение языка не ломает переход', (await go(id, '&l=constructor')).to === bot);
check('прямая ссылка WhatsApp', (await go(direct, '&l=ru')).to === 'https://wa.me/79990001122?text=Привет');
check('обычный сайт — как есть', (await go(site, '&l=ru')).to === 'https://ads.example/page');
s.mocks({ [bot]: { hang: 1 } });
x = await go(id, '&l=ru');
check('бот молчит — открываем как раньше, не дольше 4 секунд', x.to === bot && x.ms < 4000, x);
await finish();
