// Разбор 22: портал писал «ещё не получил (агент 0.1.18+)» и когда у планшета не было ключа. Портал называет настоящую причину и что делать
import fs from 'node:fs';
import path from 'node:path';
import { boot, check, finish, MIN, ROOT } from '../lib.mjs';
const s = await boot(), a = s.admin;
const r = await s.rest({ name: 'R', tables: ['1', '2', '3', '4'], wifiList: [{ ssid: 'V5', pass: 'old12345' }] }, { KEY1: 'Стол 1' });
const poll = async (id, o = {}) => (await s.poll(id, { key: 'key' in o ? o.key : 'testkey', ip: '10.0.0.1', t: { version: o.ver || '0.1.26', wifi: o.wifi || 'V5', wifiV: o.v || '', pin: '', ...(o.t || {}) } })).j;
const win = async (id) => (await a('GET', `/api/devices/${id}/wifi`)).j, st = async (id) => (await win(id)).state;
const says = async (name, id, k, re) => { const x = await st(id); check(name, x?.k === k && re.test(x.text), x); };
const bare = async (id, table, ver) => { await poll(id, { key: null, ver }); await a('POST', `/api/pending/${id}/approve`); await poll(id, { key: null, ver }); if (table) await a('POST', `/api/devices/${id}/assign`, { restaurantId: r.id, table }); };

const v = (await poll('KEY1')).wifi.v;
await says('на связи и с ключом — скоро получит', 'KEY1', 'soon', /в течение минуты/);
await poll('KEY1', { v });
await says('получил', 'KEY1', 'ok', /получил/);
await poll('KEY1', { ver: '0.1.15' });
await says('старый агент — какая версия и какая кнопка', 'KEY1', 'agent', /0\.1\.15.*«Обновить агент»/);

await bare('NO1', '2', '0.1.26');
await says('новый агент, но нет ключа — так и пишем', 'NO1', 'key', /нет ключа.*«Подготовить остальные»/);
check('про версию агента при этом не пишем', !/0\.1\./.test((await st('NO1')).text), await st('NO1'));
await bare('NO2', '3', '0.1.22');
await bare('NO3', '', '0.1.26');
await s.edit((db) => { db.fleetWifi = [{ ssid: 'FLEET', pass: 'fleet1234', pass2: '', primary: false }]; });
await poll('NO3', { key: null });
await says('без ресторана ключ не выдать — сначала назначить', 'NO3', 'key', /назначьте планшету ресторан/);
let w = (await a('GET', '/api/restaurants')).j.find((x) => x.id === r.id).wifiStatus;
check('карточка ресторана: сколько получили и сколько без ключа', w.total === 3 && w.got === 0 && w.key === 2 && w.old === 1, w);
await a('POST', '/api/admins/service-pin', { pin: '4826' });
const p = (await a('GET', '/api/admins/service-pin')).j;
check('PIN: планшеты без ключа названы', p.noKey?.length === 3 && p.noKey.some((n) => /Стол 2/.test(n)), p);

await a('POST', '/api/devices/_ready', {});
await says('кнопку нажали — ждём планшет', 'NO1', 'wait', /ключ отправлен.*не меняйте на нём сеть.*ещё раз/);
await says('кнопку нажали, агент старый — сначала агент', 'NO2', 'wait', /сначала обновится агент/);
await s.ahead(5 * MIN);
await says('ключ отправлен, планшет выключили', 'NO1', 'wait', /когда планшет включат/);
await says('с ключом, но выключен', 'KEY1', 'agent', /Обновить агент/);
await s.edit((db) => { db.devices.KEY1.telemetry.version = '0.1.26'; delete db.devices.NO1.keyGrant; });
await says('с ключом и новым агентом, но выключен', 'KEY1', 'off', /когда планшет включат/);
await says('без ключа и выключен — сначала включить', 'NO1', 'key', /включите планшет и нажмите/);

const note = async (name, o, re) => { await poll('KEY1', o); const x = (await win('KEY1')).currentNote; check(name, re ? re.test(x) : x === '', x); };
await note('сеть из портала — без пояснений', { wifi: 'V5' });
await note('сеть подключили на планшете — пароль порталу неизвестен', { wifi: 'Phone A' }, /нет в портале.*пароль порталу неизвестен/);
await note('служебная сеть', { wifi: s.db().helpNet.ssid.toLowerCase() + ' ' }, /служебная/);
await note('открытая сеть, на которую ушёл сам агент', { wifi: 'CAFE', t: { backup: { ssid: 'CAFE', since: 1 } } }, /открытая сеть/);
await note('Android не назвал сеть — молчим', { wifi: '<unknown ssid>' });
const html = fs.readFileSync(path.join(ROOT, 'server/portal.html'), 'utf8');
check('окно Wi-Fi показывает причину с сервера, а не свою подпись', /w\.state\.text/.test(html) && /w\.currentNote/.test(html) && !/ещё не получил \(агент/.test(html));
await finish();
