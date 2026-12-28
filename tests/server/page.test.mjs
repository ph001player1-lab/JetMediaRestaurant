// Разбор 4: на планшете ошибка Android вместо страницы стола — сам он из неё не выходил
import { boot, check, finish, sleep, MIN } from '../lib.mjs';
const s = await boot();
await s.rest({ name: 'R', tables: ['1', '2'] }, { SN1: 'Стол 1', SN2: 'Стол 2' });
await s.edit((db) => { db.tgBots = [{ id: 't', name: 't', token: 'x', chats: [{ id: 1 }], kinds: ['devices'] }]; });
const page = (id) => s.client()('GET', '/api/guest/state?d=' + id), got = { SN1: [], SN2: [] };
// агент опрашивает сервер каждые 15 секунд; страница SN1 молчит, SN2 работает
const live = async (min) => {
  for (let i = 0; i < min * 1.5; i++) {
    await s.ahead(40_000);
    await page('SN2');
    for (const id in got) got[id].push(...((await s.poll(id, { t: { owner: true } })).j.commands || []).map((c) => c.type));
    await sleep(800);
  }
};
await page('SN1'); await page('SN2');
for (const id in got) await s.poll(id, { t: { owner: true } });
await live(11);
const n = (t) => got.SN1.filter((x) => x === t).length;
check('страница молчит — «Обновить страницу» дважды', n('reload') === 2, got.SN1);
check('не помогло — перезагрузка планшета, один раз', n('reboot') === 1, got.SN1);
check('живую страницу не трогаем', !got.SN2.some((x) => x === 'reload' || x === 'reboot'), got.SN2);
await live(4);
check('не помогло ничего — сообщение в Telegram', s.telegram().filter((t) => /страница стола не открывается/.test(t)).length === 1, s.telegram());
await page('SN1');
await sleep(1000);
check('ожила — сообщение «помогло»', s.telegram().some((t) => /🟢.*страница не открывалась/.test(t)), s.telegram());
await finish();
