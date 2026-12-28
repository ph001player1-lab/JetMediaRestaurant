// Разбор 7: пароли Wi-Fi и PIN получал любой, кто знает номер планшета; PIN и пароль портала можно было подбирать
import { boot, check, finish } from '../lib.mjs';
const s = await boot(), a = s.admin, x = s.client('5.5.5.5'), v = s.client();
const r = await s.rest({ name: 'R', tables: ['1', '7'], staff: [{ name: 'Tin', role: 'waiter', pin: '1111' }], wifiList: [{ ssid: 'NET', pass: 'secretpass1', primary: true }] }, { T5: 'Стол 1' });
await a('POST', '/api/admins/service-pin', { pin: '7391' });
let q = (await s.poll('T5')).j;
check('с ключом приходят пароли и PIN', q.wifi?.nets?.[0]?.pass === 'secretpass1' && !!q.pin?.hash, q);
await a('POST', '/api/devices/T5/command', { type: 'reload' });
for (const [name, key] of [['без ключа', null], ['с неверным ключом', 'x']]) {
  const z = await s.poll('T5', { as: x, key });
  check(`чужой с номером планшета ${name} — отказ без паролей`, z.s === 403 && !JSON.stringify(z.j).includes('secret'), z);
}
check('команда дошла до настоящего планшета, а не до чужого', (await s.poll('T5')).j.commands?.some((c) => c.type === 'reload'));
await s.poll('NOKEY1', { as: x, key: null });
await a('POST', '/api/pending/NOKEY1/approve');
await a('POST', '/api/devices/NOKEY1/assign', { restaurantId: r.id, table: 'Стол 7' });
q = await s.poll('NOKEY1', { as: x, key: null });
check('добавленный вручную работает, но без паролей и PIN', q.s === 200 && !q.j.wifi && !q.j.pin, q);
for (let i = 0; i < 120; i++) await s.poll('SPAM' + i, { as: x, key: null });
check('список ожидания не растёт без конца', (await a('GET', '/api/pending')).j.length <= 50);
for (const id of ['__proto__', 'constructor']) check(`номер ${id} — отказ`, (await s.poll(id, { as: x, key: null })).s === 403);

const png = '/uploads/0123456789abcdef0123.jpg';
await a('POST', '/api/ads', { advertiser: 'A', title: 'x', link: 'https://example.com/a', active: true, images: { ru: png, en: png }, restaurants: [] });
const ad = ((await x('GET', '/api/guest/state?d=T5')).j.slides || []).find((y) => y.type === 'ad');
check('в QR рекламы нет номера планшета', !!ad && !ad.qr.includes('T5'), ad);

const pin = (p, ip) => s.client(ip)('POST', '/api/staff/login', { code: r.staffCode, pin: p }).then((z) => z.s);
let st = [];
check('верный PIN — вход', (await pin('1111', '10.0.0.1')) === 200);
for (let i = 0; i < 12; i++) st.push(await pin('9' + (100 + i), '7.7.7.7'));
check('чужой адрес: 10 попыток PIN, дальше пауза', st.slice(0, 10).every((z) => z === 403) && st[10] === 429, st);
check('после паузы не пускаем и с верным PIN, подделка адреса не помогает', (await pin('1111', '1.2.3.4, 7.7.7.7')) === 429);
check('официанты ресторана входят как обычно', (await pin('1111', '10.0.0.1')) === 200);
st = await Promise.all(Array.from({ length: 14 }, (_, i) => s.client('6.6.6.6')('POST', '/api/admin/login', { email: 'admin', password: 'p' + i }).then((z) => z.s)));
check('пароль портала: 10 попыток разом, дальше пауза', st.filter((z) => z === 403).length === 10 && st.filter((z) => z === 429).length === 4, st);

await a('POST', '/api/admins', { email: 'view@test.local', name: 'V', role: 'admin', password: 'viewpass12', perms: { rest: 'read', devices: 'read' } });
await v('POST', '/api/admin/login', { email: 'view@test.local', password: 'viewpass12' });
q = await v('GET', '/api/restaurants');
check('«только просмотр» не видит PIN, пароли и коды', q.s === 200 && q.j[0].secretsHidden && !/secretpass1|"pin":"\d|syncKey|"staffCode"/.test(JSON.stringify(q.j)), q.j);
q = await v('GET', '/api/devices/_wifi');
check('«только просмотр» не видит пароль служебной сети', !JSON.stringify(q.j).includes(s.db().helpNet?.pass || '11223344'), q.j);
q = await a('POST', '/api/restaurants', { id: r.id, staff: r.staff.map((m) => ({ ...m, pin: '••••' })) });
check('звёздочки вместо PIN не сохраняются', q.s === 409, q);
await finish();
