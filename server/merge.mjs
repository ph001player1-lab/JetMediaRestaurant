// Сохранение без отката чужих правок. Портал и ЛК открывают ресторан, показывают свою копию и потом присылают раздел
// (персонал, меню, акции…) целиком. За это время раздел мог изменить кто-то другой, поэтому вместе с правкой (mine)
// присылается то, что было на экране при открытии (base), а сервер переносит на живые данные (live) только разницу
import { isDeepStrictEqual } from 'node:util';

const same = (a, b) => isDeepStrictEqual(a, b);
const isList = (v, key) => Array.isArray(v) && v.every((x) => x && typeof x === 'object' && !Array.isArray(x)) && v.some((x) => x[key]);

// Объект: из mine берём только поля, которые изменились против base. deep — поля-списки с id сливаем по строкам
export function mergeObj(base, mine, live, deep = false) {
  const out = { ...live };
  for (const k of new Set([...Object.keys(base || {}), ...Object.keys(mine || {})])) {
    if (same(base?.[k], mine?.[k])) continue;
    if (mine?.[k] === undefined) delete out[k];
    else if (deep && isList(mine[k], 'id') && Array.isArray(base?.[k]) && Array.isArray(live?.[k])) out[k] = mergeList(base[k], mine[k], live[k]);
    else out[k] = mine[k];
  }
  return out;
}

// Список строк с id: изменённые мной — по полям, удалённые мной — убираем, новые — добавляем; чужие новые остаются,
// удалённое другими не возвращается. Порядок — мой, если я его менял, иначе — как сейчас на сервере
export function mergeList(base, mine, live, key = 'id') {
  const by = (l) => new Map((l || []).filter((x) => x?.[key]).map((x) => [x[key], x]));
  const B = by(base), M = by(mine), L = by(live);
  const got = new Map();
  for (const [id, l] of L) {
    const b = B.get(id), m = M.get(id);
    if (b && !m) continue;
    got.set(id, m ? mergeObj(b || {}, m, l) : l);
  }
  const common = (l) => (l || []).map((x) => x?.[key]).filter((id) => B.has(id) && M.has(id)).join('\n');
  const out = common(base) === common(mine) ? [...got.values()]
    : [...(mine || []).filter((x) => got.has(x?.[key])).map((x) => got.get(x[key])), ...[...got].filter(([id]) => !M.has(id)).map(([, x]) => x)];
  // мои новые строки — на то же место, где они стоят у меня
  (mine || []).forEach((x, i) => {
    if (!x || (x[key] && (got.has(x[key]) || B.has(x[key])))) return;
    const prev = mine[i - 1], at = prev ? out.findIndex((y) => y === prev || (prev[key] && y[key] === prev[key])) : -1;
    if (!prev) out.unshift(x); else out.splice(at < 0 ? out.length : at + 1, 0, x);
  });
  return out;
}

// Список названий (столы)
export function mergeNames(base, mine, live) {
  const B = new Set(base), L = new Set(live), M = new Set(mine);
  return [...mine.filter((x) => L.has(x) || !B.has(x)), ...live.filter((x) => !B.has(x) && !M.has(x))];
}
