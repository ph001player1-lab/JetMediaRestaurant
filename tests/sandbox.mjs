// Подключается к серверу при проверках (node --import): интернет закрыт, сообщения в Telegram — в файл, часы можно
// подвинуть вперёд, редкие таймеры (раз в полминуты и реже) идут в 40 раз чаще
import fs from 'node:fs';
import path from 'node:path';

const DIR = process.env.SANDBOX, RealDate = Date;
let shift = Number(process.env.SHIFT) || 0;
process.on('message', (m) => { shift = m.shift; });
process.channel?.unref();
globalThis.Date = class extends RealDate {
  constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + shift); }
  static now() { return RealDate.now() + shift; }
};
const every = setInterval, once = setTimeout, fast = (ms) => (ms >= 20_000 ? Math.max(250, ms / 40) : ms);
globalThis.setInterval = (f, ms, ...a) => every(f, fast(ms), ...a);
globalThis.setTimeout = (f, ms, ...a) => once(f, fast(ms), ...a);

const add = (file, x) => fs.appendFileSync(path.join(DIR, file), JSON.stringify(x) + '\n');
const real = globalThis.fetch;
globalThis.fetch = async (url, o = {}) => {
  const u = String(url);
  if (/^http:\/\/127\.0\.0\.1[:/]/.test(u)) return real(url, o);
  if (/^https:\/\/api\.telegram\.org\//.test(u)) {
    let text = o.body;
    try { text = JSON.parse(o.body).text; } catch { /* не текст */ }
    add('telegram.log', String(text));
    return new Response('{"ok":true,"result":{}}', { status: 200 });
  }
  const m = JSON.parse(fs.readFileSync(path.join(DIR, 'mocks.json'), 'utf8'))[u];
  if (!m) throw new Error('проверка: интернет закрыт — ' + u);
  add('hits.log', u);
  if (m.hang) return new Promise((_, no) => o.signal?.addEventListener('abort', () => no(new Error('timeout'))));
  return new Response(m.body ?? null, { status: m.status || 200, headers: m.headers || {} });
};
