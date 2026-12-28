// Разбор 15: пароль Wi-Fi сменили без предупреждения — планшеты без ключа не могли получить новый. Ключ по воздуху и служебная сеть
import { boot, check, finish, MIN } from '../lib.mjs';
const s = await boot(), a = s.admin;
const r = await s.rest({ name: 'R', tables: ['1', '2', '3'], wifiList: [{ ssid: 'V5', pass: 'old12345' }] }, { OLD1: 'Стол 1' });
const poll = async (id, o = {}) => { const q = await s.poll(id, { key: o.key || null, ip: o.ip || '10.0.0.1', t: { version: o.ver || '0.1.24', wifi: 'V5', wifiV: o.v || '' } }); return { s: q.s, ...q.j }; };
const list = async () => (await a('GET', '/api/devices')).j, dev = async (id) => (await list()).find((d) => d.id === id);
for (const [id, table, ip] of [['NN1', '2', '10.0.0.1'], ['NN2', '3', '10.0.0.9']]) {
  await poll(id, { ver: '0.1.22', ip });
  await a('POST', `/api/pending/${id}/approve`);
  await poll(id, { ver: '0.1.22', ip });
  await a('POST', `/api/devices/${id}/assign`, { restaurantId: r.id, table });
}
let x = await poll('OLD1', { key: 'testkey', ver: '0.1.22' });
check('старому агенту служебную сеть не шлём', x.wifi?.nets?.length === 1 && !x.wifi.help, x.wifi);
x = await poll('OLD1', { key: 'testkey' });
const help = x.wifi?.help?.[0];
check('новый агент получил служебную сеть с годным паролем', !!help?.ssid && help.pass.length >= 8, x.wifi);
x = await poll('OLD1', { key: 'testkey', v: x.wifi.v });
check('второй раз не шлём, планшет считается готовым', !x.wifi && (await dev('OLD1')).ready === 'ok', x);
x = await poll('NN1');
check('без ключа и без кнопки — ни ключа, ни паролей', !x.key && !x.wifi && !x.pin, x);
check('«Подготовить остальные» — двум планшетам', (await a('POST', '/api/devices/_ready', {})).j.keys === 2);
check('чужой планшет — отказ', (await poll('EVIL')).s === 403);
check('из чужой сети ключ не выдаём', !(await poll('NN1', { ip: '66.6.6.6' })).key);
x = await poll('NN1');
check('рядом с планшетом ресторана — ключ выдан', x.key?.length >= 20 && !x.wifi, x);
const key = x.key;
x = await poll('NN1', { key });
check('со своим ключом пришли пароли и служебная сеть', x.wifi?.nets?.[0]?.pass === 'old12345' && x.wifi.help?.length === 1, x);
await poll('NN1', { key, v: x.wifi.v });
check('готов, пометки «без ключа» нет', (await dev('NN1')).ready === 'ok' && !(await dev('NN1')).noKey);
check('номер этого планшета без ключа больше не пускаем', (await poll('NN1')).s === 403);
check('в портал отпечатки ключей не уходят', !/ownKey|keyGrant|"keyV"/.test(JSON.stringify(await list())));
check('в одиночку в сети: первую минуту ключ не выдаём', !(await poll('NN2', { ip: '10.0.0.9' })).key);
await s.ahead(1.1 * MIN);
x = await poll('NN2', { ip: '10.0.0.9' });
check('минута прошла, адрес тот же — ключ выдан', x.key?.length >= 20, x);
await poll('NN2', { ip: '66.6.6.6' });
check('адрес сменился — без новой кнопки больше не выдаём', !(await poll('NN2', { ip: '10.0.0.9' })).key);
check('перенастройка общим ключом работает', (await poll('NN2', { key: 'testkey' })).s === 200);
check('прежний свой ключ после неё не годится', (await poll('NN2', { key: x.key })).s === 403);
for (const [n, h, re] of [['короткий пароль', { ssid: 'JM', pass: '112233' }, /8 до 63/], ['пароль кириллицей', { ssid: 'JM', pass: 'пароль1234' }, /латинск/], ['имя обычной сети', { ssid: 'V5', pass: '11223344' }, /уже есть/]]) {
  const z = await a('POST', '/api/devices/_wifi', { help: h });
  check(`служебная сеть, ${n} — понятная ошибка`, z.s === 400 && re.test(z.j.error), z);
}
await finish();
