// Разбор 23: журнал винил интернет ресторана, когда планшет был вообще без Wi-Fi. Пишем то, что было на самом деле
import fs from 'node:fs';
import path from 'node:path';
import { boot, check, finish, MIN, ROOT } from '../lib.mjs';
const s = await boot();
await s.rest({ name: 'R', tables: ['1'] }, { T1: 'Стол 1' });
const on = { on: true, connected: true, ssid: 'MAIN', bssid: 'aa:bb:cc:dd:ee:ff', rssi: -50, freq: 5180, link: 200, ip: true, internet: true }, off = { on: true, connected: false, internet: false };
const steps = 'переподключение на 29 с; Wi-Fi выкл/вкл на 1 мин';
let n = 0;
const list = async () => (await s.admin('GET', '/api/devices')).j.find((d) => d.id === 'T1').outages;
const outage = async (wifi, probe, o = {}) => {
  const start = Date.now() - 30 * MIN + ++n * 1000;
  await s.poll('T1', { body: { outage: { start, dur: 60_000, fails: 5, err: 'не находится адрес сервера (DNS)', lastErr: '', wifi, probe, steps, ...o } } });
  return (await list()).find((x) => x.key === start);
};
const is = (name, o, where, yes, no) => check(name, o && (o.probe?.where ?? null) === where && yes.test(o.why) && !(no && no.test(o.why)), o);
const blame = /роутер|интернет|DNS/;

is('Wi-Fi не было — так и пишем, роутер и интернет не виним', await outage(off, { net: false }), 'wifi', /Причина: планшет не был подключён к Wi-Fi/, blame);
is('Wi-Fi не было, а к проверке уже вернулся — тоже', await outage(off, { gw: true, net: true }), 'wifi', /не был подключён к Wi-Fi/, blame);
is('Wi-Fi был выключен', await outage({ ...off, on: false }, { net: false }), 'wifi', /был выключен Wi-Fi/, blame);
is('что делал планшет — на месте; что именно помогло, не знаем', await outage(off, { net: false }), 'wifi', /Что делал планшет: переподключение.*Потом связь вернулась$/, /Помогло/);
is('роутер не выдал адрес — это точка Wi-Fi, а не интернет', await outage({ ...on, ip: false }, { net: false }), 'ap', /роутер не выдал адрес/, /интернет ресторана/);
is('роутер молчит', await outage(on, { gw: false, net: false }), 'ap', /роутер не отвечает/, /интернет ресторана/);
is('роутер отвечает, интернета нет', await outage(on, { gw: true, net: false }), 'isp', /пропал интернет ресторана/);
is('роутер и интернет в порядке', await outage(on, { gw: true, net: true }), 'path', /только путь до нашего сервера/);
is('страница входа', await outage(on, { gw: true, net: 'portal' }), 'portal', /страница входа/);
is('роутер не проверяли — не пишем, что он отвечает', await outage(on, { net: false }), null, /Причина: не находится/, /роутер отвечает/);
is('старый агент ничего не сообщил про Wi-Fi — не выдумываем', await outage(undefined, undefined), null, /Причина: не находится/, /Wi-Fi не подключён|не был подключён/);

// записанное раньше: та же ошибка исправляется при запуске, верные записи не меняются
const old = (key, wifi, probe) => ({ key, start: key, end: key + 60_000, dur: 60_000, fails: 5, err: 'не находится адрес сервера (DNS)', lastErr: '', wifi: { ...wifi, ip: wifi.connected ? wifi.ip : null }, steps, why: 'прежний текст', probe });
await s.edit((db) => { db.devices.T1.outages = [old(1, off, { gw: null, net: false, where: 'isp' }), old(2, on, { gw: true, net: false, where: 'isp' }), { key: 3, start: 3, end: 4, dur: 1, why: 'без проверки' }]; });
const L = await list(), by = (k) => L.find((x) => x.key === k);
is('прежняя неверная запись исправлена', by(1), 'wifi', /не был подключён к Wi-Fi/, blame);
check('прежние верные не тронуты', by(2).why === 'прежний текст' && by(2).probe.where === 'isp' && by(3).why === 'без проверки', [by(2), by(3)]);

// каждой причине — название для сводки, иначе в Telegram уйдёт «undefined»
const src = fs.readFileSync(path.join(ROOT, 'server/server.mjs'), 'utf8'), names = src.match(/const WHERE = \{([^}]*)\}/)[1];
check('у каждой причины есть название для сводки за день', ['wifi', 'ap', 'isp', 'path', 'portal'].every((k) => new RegExp(`\\b${k}:`).test(names)), names);
await finish();
