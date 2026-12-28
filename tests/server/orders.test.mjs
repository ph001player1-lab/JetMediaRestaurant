// Разбор 6: правка заказа теряла «оплачено» и цены, сохранение в портале откатывало чужие правки
import net from 'node:net';
import { boot, check, finish } from '../lib.mjs';
const s = await boot(), a = s.admin, g = s.client(), w = s.client();
const menu = [{ id: 'pt', name: { ru: 'Пад тай' }, price: 200, cat: { ru: 'Тай' } }, { id: 'beer', name: { ru: 'Пиво' }, price: 100, cat: { ru: 'Пиво' } }, { id: 'tea', name: { ru: 'Чай' }, price: 50, cat: { ru: 'Чай' } }];
const r = await s.rest({ name: 'R', tables: ['1', '2', '3'], menu, staff: [{ name: 'Tin', role: 'waiter', pin: '1111' }, { name: 'Ann', role: 'waiter', pin: '3333' }, { name: 'Boss', role: 'manager', pin: '2222' }] }, { SN1: 'Стол 1' });
const tok = await s.staff(r, '1111'), tok2 = await s.staff(r, '3333'), boss = await s.staff(r, '2222'), T = 'Стол 1';
const act = (b, t = tok) => w('POST', '/api/staff/action', { token: t, ...b });
const get = async (id) => (await w('GET', '/api/staff/state?token=' + tok)).j.orders.find((o) => o.id === id);
const items = (o) => o.items.map((i) => ({ id: i.id, qty: i.qty, opt: i.opt, g: i.g, mods: i.mods })), live = async () => (await a('GET', '/api/restaurants')).j[0];

const o = (await g('POST', '/api/guest/order', { d: 'SN1', items: [{ id: 'pt', qty: 1 }, { id: 'beer', qty: 1 }] })).j;
await act({ kind: 'order', id: o.id, action: 'confirm' });
await act({ kind: 'order', id: o.id, action: 'move', line: 1, to: 2 });
await act({ kind: 'guestpaid', id: T, n: 1 });
let x = await get(o.id);
const paid = x.items.find((i) => i.paidAt)?.id;
check('гость 1 оплатил свою часть', !!paid, x.items);
let e = await act({ kind: 'order', id: o.id, action: 'edit', items: [...items(x), { id: 'tea', qty: 1, g: 2 }] });
x = await get(o.id);
check('правка заказа сохранила «оплачено» и сумму', e.s === 200 && x.items.filter((i) => i.paidAt).length === 1 && x.total === 350, x);
await a('POST', '/api/restaurants', { id: r.id, menu: (await live()).menu.map((i) => (i.id === 'beer' ? { ...i, hidden: true, price: 120 } : i)) });
await act({ kind: 'order', id: o.id, action: 'edit', items: items(x).map((i) => (i.id === 'tea' ? { ...i, qty: 2 } : i)) });
x = await get(o.id);
check('блюдо скрыли и подняли цену — в заказе прежняя', x.items.some((i) => i.id === 'beer' && i.price === 100) && x.total === 400, x);
await act({ kind: 'order', id: o.id, action: 'edit', items: items(x).filter((i) => i.id !== paid) });
x = await get(o.id);
check('оплаченную строку убрать нельзя', x.items.some((i) => i.id === paid && i.paidAt), x.items);
e = await act({ kind: 'order', id: o.id, action: 'reject' }, tok2);
check('подтверждённый заказ нельзя отклонить', e.s === 409 && (await get(o.id)).status !== 'rejected', e);
check('второе «Подтвердить» — без ошибки', (await act({ kind: 'order', id: o.id, action: 'confirm' }, tok2)).s === 200);

// двое правят одно и то же: портал открыт со старыми данными, менеджер в ЛК успел сохранить своё
const old = await live(), cab = (await w('GET', '/api/manager/restaurant?token=' + boss)).j.restaurant, was = structuredClone(cab), p = structuredClone(old);
check('сохранение одного раздела не трогает другие', old.name === 'R' && old.tables.length === 3 && old.staff.length === 3, old.tables);
cab.menu.find((i) => i.id === 'tea').price = 70;
cab.staff.push({ name: 'Новый', role: 'waiter', pin: '4444' });
await w('POST', '/api/manager/restaurant', { token: boss, rid: r.id, base: { menu: was.menu, staff: was.staff }, menu: cab.menu, staff: cab.staff });
p.menu.find((i) => i.id === 'pt').price = 250;
await a('POST', '/api/restaurants', { id: r.id, menu: p.menu, staff: p.staff, base: { menu: old.menu, staff: old.staff } });
const now = await live(), price = (id) => now.menu.find((i) => i.id === id)?.price;
check('портал не откатил цену и сотрудника, добавленных в ЛК', price('tea') === 70 && price('pt') === 250 && now.staff.some((m) => m.name === 'Новый') && now.staff.length === 4, [now.menu, now.staff]);
e = await a('POST', '/api/restaurants', { id: r.id, tables: ['1', '2', '2'], base: { tables: now.tables } });
check('повтор стола — понятная ошибка, а не тихая порча', e.s === 400 && !!e.j.error, e);

// кривой адрес раньше мог уронить сервер
for (const line of ['GET // HTTP/1.1', 'GET http://[ HTTP/1.1', 'GET /%E0%A4%A HTTP/1.1', 'GET /uploads/%2e%2e%2f HTTP/1.1']) await new Promise((done) => {
  const c = net.connect(s.port, '127.0.0.1', () => c.write(line + '\r\nHost: x\r\nConnection: close\r\n\r\n'));
  c.on('data', () => {}).on('close', done).on('error', done);
});
check('сервер жив после кривых адресов', (await a('GET', '/api/version')).s === 200);
await finish();
