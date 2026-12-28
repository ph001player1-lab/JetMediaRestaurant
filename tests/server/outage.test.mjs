// Разбор 8: ложные «планшет не отвечает» при закрытии ресторана; разбор 15: встал весь ресторан — готовый текст менеджеру
import { boot, phones, check, finish, sleep, until, MIN } from '../lib.mjs';
const s = await boot(), a = s.admin, ph = await phones(s), R = {}, gone = new Set();
const bk = (t) => new Date(t + 7 * 60 * MIN).toISOString().slice(11, 16), now = Date.now();
const day = { mode: 'manual', from: bk(now - 180 * MIN), to: bk(now + 420 * MIN) }, eve = { mode: 'manual', from: bk(now - 540 * MIN), to: bk(now + 50 * MIN) };
for (const [k, hours] of [['A', day], ['B', eve], ['C', day], ['D', day], ['E', day], ['F', eve], ['G', eve], ['H', day]]) {
  const six = [1, 2, 3, 4, 5, 6], r = await s.rest({ name: 'R' + k, tables: six.map(String), hours, staff: [{ name: 'Boss' + k, role: 'manager', pin: '2222' }, { name: 'Tin' + k, role: 'waiter', pin: '1111' }] }, Object.fromEntries(six.map((i) => [k + i, 'Стол ' + i])));
  R[k] = { ...r, boss: await s.staff(r, '2222'), tin: await s.staff(r, '1111') };
  for (const who of ['boss', 'tin']) await ph.add(R[k][who], `${k}-${who}`);
}
await a('POST', '/api/manager/restaurant', { token: R.D.boss, rid: R.D.id, lostPush: false });
// в H планшеты уже запомнили служебную сеть — только таким поможет текст для менеджера
for (let i = 1; i <= 6; i++) await s.poll('H' + i, { t: { wifiV: (await s.poll('H' + i)).j.wifi?.v } });
const ago = { A3: 16, B1: 32, B2: 28, C1: 40, C2: 30, C5: 16, C6: 7, D4: 16, E2: 16, F1: 20, G1: 31, H1: 17, H2: 17, H3: 17, H4: 17, H5: 17, H6: 17 };
await sleep(300);
await s.edit((db) => {
  db.tgBots = [{ id: 't', name: 't', token: 'x', chats: [{ id: 1 }], kinds: ['devices'] }];
  for (const [id, m] of Object.entries(ago)) { db.devices[id].lastSeen = Date.now() - m * MIN; gone.add(id); }
  db.devices.E2.menuAt = db.devices.E2.lastSeen + 4000; // долгое нажатие: агент успел сказать «открыли меню питания»
});
const alive = async () => { for (const k in R) for (let i = 1; i <= 6; i++) if (!gone.has(k + i)) await s.poll(k + i); };
await alive();
await until(() => s.telegram().some((t) => t.includes('RG')) && s.telegram().some((t) => t.includes('RH')), 12_000);
await sleep(2500);
const T = s.telegram(), has = (n) => T.filter((t) => t.includes(n));
check('A: один завис днём — в Telegram и менеджеру, официанту нет', has('RA · Стол 3').length === 1 && ph.count('A-boss') === 1 && ph.count('A-tin') === 0, [has('RA'), ph.got]);
check('B: вечером двое подряд — закрытие, молчим', !has('RB').length && !ph.count('B-boss'), has('RB'));
check('C: днём четверо — одно сообщение про ресторан', has('RC').length === 1 && /4 из 6/.test(has('RC')[0]) && !ph.count('C-boss'), has('RC'));
check('D: выключено в ЛК — только Telegram', has('RD · Стол 4').length === 1 && !ph.count('D-boss'), has('RD'));
check('E: выключили долгим нажатием — молчим', !has('RE').length && !ph.count('E-boss'), has('RE'));
check('F: вечером один, 20 минут — ещё ждём', !has('RF').length && !ph.count('F-boss'), has('RF'));
check('G: вечером один, 31 минута — пишем и менеджеру', has('RG · Стол 1').length === 1 && ph.count('G-boss') === 1, has('RG'));
const text = T.find((t) => /^Планшеты потеряли Wi-Fi/.test(t));
check('H: встал весь ресторан — что делать и текст для менеджера', has('RH').length === 2 && !!text && text.includes(s.db().helpNet.pass), has('RH'));
gone.delete('A3'); gone.delete('C1');
await alive();
await sleep(500);
const back = s.telegram().slice(T.length);
check('«снова на связи» — только про того, о ком писали отдельно', back.length === 1 && /RA · Стол 3.*снова на связи/.test(back[0]), back);
await finish();
