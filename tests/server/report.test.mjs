// Разбор 12: «−24% к прошлому периоду», хотя прошлый месяц был учтён не целиком
import { cmpRange, restaurantReport, networkReport, thDay } from '../../server/stats.mjs';
import { check, finish } from '../lib.mjs';
// даты — прошлогодние: итог не должен зависеть от того, когда проверку запустили
const T = (d) => Date.parse(d + '+07:00'), day = 864e5;
const world = (first) => { // планшеты работают с дня first, по заказу в день
  const db = { ads: [], devices: {}, stats: {}, restaurants: { a: { id: 'a', name: 'A', tables: ['1'], menu: [], staff: [] }, d: { id: 'd', name: 'DEMO', tables: ['1'], menu: [], staff: [] } } }, ev = [];
  for (let t = T(first + 'T12:00'); t < T('2026-01-20T00:00'); t += day) for (const r of ['a', 'd']) {
    db.stats[`up|${r}|${thDay(t)}`] = 2000;
    ev.push({ t, r, k: 'order', id: r + t, table: '1', total: 100, items: [] });
  }
  const log = { read: (from, to, rids) => ev.filter((e) => e.t >= from && e.t < to && rids.has(e.r)).map((e) => ({ ...e })) };
  return { db, log };
};
const month = (first, from, to) => { const { db, log } = world(first); return restaurantReport({ log, db, r: db.restaurants.a, from: T(from), to: T(to), kind: 'm', staffNames: {} }); };
let r = month('2025-11-26', '2025-12-01T00:00', '2026-01-01T00:00');
check('ноябрь неполный — декабрь ни с чем не сравниваем', r.summary.orders === 31 && r.cmp === null && !r.prev, [r.summary?.orders, r.cmp]);
r = month('2025-11-26', '2026-01-01T00:00', '2026-02-01T00:00');
check('январь — с полным декабрём', !!r.cmp && r.prev?.orders > 0, r.cmp);
const c = cmpRange(T('2026-01-01T00:00'), T('2026-02-01T00:00'), 'm', T('2026-01-10T14:00'));
check('10 января — с 1–10 декабря до того же часа', c.from === T('2025-12-01T00:00') && c.to === T('2025-12-10T14:00'), c);
const { db, log } = world('2025-11-26'), n = networkReport({ log, db, rids: new Set(['a', 'd']), from: T('2025-12-01T00:00'), to: T('2026-01-01T00:00'), kind: 'm' });
check('DEMO не входит в общую сумму ресторанов', n.summary.orders === 31 && n.network.find((x) => x.id === 'd')?.demo === true, n.summary);
await finish();
