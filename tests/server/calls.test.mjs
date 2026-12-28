// Разборы 3 и 9: «стол сам пиликает» — напоминания приходили по столу, к которому уже подошли; быстрые касания
// «Официант подошёл» не принимались, а вызов, счёт и заказ гасились по одному
import { boot, phones, check, finish, sleep, MIN } from '../lib.mjs';
const s = await boot(), g = s.client(), w = s.client(), ph = await phones(s);
const r = await s.rest({ name: 'R', tables: ['1', '2', '3'], menu: [{ id: 'm1', name: { ru: 'Суп' }, price: 100 }], staff: [{ name: 'Tin', role: 'waiter', pin: '1111' }, { name: 'Ann', role: 'waiter', pin: '3333' }] }, { SN1: 'Стол 1', SN2: 'Стол 2', SN3: 'Стол 3' });
const tok = await s.staff(r, '1111');
await ph.add(tok, 'tin');
await ph.add(await s.staff(r, '3333'), 'ann');
const post = async (what, d, b = {}) => (await g('POST', '/api/guest/' + what, { d, ...b })).j;
const act = (kind, id, action) => w('POST', '/api/staff/action', { token: tok, kind, id, action });
const state = async () => (await w('GET', '/api/staff/state?token=' + tok)).j, screen = async (d) => (await g('GET', '/api/guest/state?d=' + d)).j;
const order = (d) => post('order', d, { items: [{ id: 'm1', qty: 1 }] }), alarms = () => ph.got.filter((m) => /^(waiter|bill|order)-/.test(m.group)).length;
// сколько тревог по столам придёт за столько минут
const after = async (min) => { const n = alarms(); for (let i = 0; i < min; i++) { await s.ahead(MIN); await sleep(1100); } return alarms() - n; };

// напоминания: идут, пока никто не взял стол, и прекращаются по всему столу сразу
let c = await post('call', 'SN1', { type: 'waiter' }), o = await order('SN1');
check('никто не подошёл — напоминаем', (await after(2)) > 0, ph.got);
await act('call', c.id, 'ack');
await sleep(300);
check('«Иду» на вызов — молчат и вызов, и заказ этого стола', (await after(3)) === 0, ph.got);
await act('call', c.id, 'done');
await act('order', o.id, 'confirm');
check('стол обслужен — сам не «пиликает»', (await after(2)) === 0, ph.got);

// «Официант подошёл» на планшете гасит всё разом, но не раньше 3 секунд
c = await post('call', 'SN2', { type: 'waiter' });
await post('call', 'SN2', { type: 'bill' });
o = await order('SN2');
check('сразу после вызова не принимаем: так быстро не подходят', (await post('came', 'SN2', { type: 'waiter' })).kept === 'soon');
await s.ahead(3100);
const n = await post('came', 'SN2', { type: 'waiter' });
check('через 3 секунды принимаем', !n.kept && n.ids?.length === 2, n);
check('погасли вызов и счёт', !((await screen('SN2')).calls || []).length, (await screen('SN2')).calls);
const left = (await state()).orders.find((x) => x.id === o.id);
check('заказ остался в приложении, его надо подтвердить', left?.status === 'pending', left);
check('и по этому столу больше не напоминаем', (await after(2)) === 0, ph.got);

// балуются: третье быстрое снятие подряд включает паузу 10 секунд
for (let i = 0; i < 3; i++) { await post('call', 'SN3', { type: 'waiter' }); await s.ahead(3100); await post('came', 'SN3', { type: 'waiter' }); }
await post('call', 'SN3', { type: 'waiter' });
await s.ahead(3100);
check('после трёх быстрых снятий ждём 10 секунд', (await post('came', 'SN3', { type: 'waiter' })).kept === 'soon');
await s.ahead(7000);
check('10 секунд прошли — принимаем', !(await post('came', 'SN3', { type: 'waiter' })).kept);

// гость отменяет заказ сам, пока официант его не подтвердил
o = await order('SN3');
check('гость отменил неподтверждённый заказ', !(await post('order-cancel', 'SN3', { id: o.id })).kept && (await state()).orders.find((x) => x.id === o.id)?.status !== 'pending');
o = await order('SN3');
await act('order', o.id, 'confirm');
check('подтверждённый — уже не отменить', (await post('order-cancel', 'SN3', { id: o.id })).kept === 'late');
await finish();
