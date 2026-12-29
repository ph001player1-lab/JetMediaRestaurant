// Общее для проверок сервера: поднимает копию сервера с пустой базой во временной папке. Наружу ничего не уходит
// (см. sandbox.mjs), время можно подвинуть вперёд, а сообщения в Telegram и уведомления телефонам — прочитать.
import fs from 'node:fs';
import os from 'node:os';
import net from 'node:net';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';

export const ROOT = path.resolve(import.meta.dirname, '..');
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const MIN = 60_000;

let total = 0, bad = 0;
const stops = [];
export function check(name, ok, info) {
  total++;
  if (!ok) bad++;
  console.log(`${ok ? '✓' : '✗'} ${name}${ok || info === undefined ? '' : `\n    получили: ${JSON.stringify(info)?.slice(0, 600)}`}`);
}
export async function finish() {
  for (const s of stops) await s().catch(() => {});
  console.log(`${total - bad} из ${total}`);
  process.exit(bad || !total ? 1 : 0);
}
process.on('unhandledRejection', async (e) => { console.log('✗ проверка упала:', e?.stack || e); bad++; await finish(); });

const freePort = () => new Promise((r) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => r(port)); }); });
// Ждём условия вместо «поспать подольше»
export async function until(fn, ms = 8000) {
  for (const end = Date.now() + ms; ;) {
    const v = await fn();
    if (v || Date.now() > end) return v;
    await sleep(100);
  }
}

export async function boot({ mocks = {} } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jm-test-')), port = await freePort(), base = `http://127.0.0.1:${port}`;
  fs.writeFileSync(path.join(dir, 'mocks.json'), JSON.stringify(mocks));
  let child, log = '', shift = 0;
  const start = async () => {
    child = spawn(process.execPath, ['--import', path.join(ROOT, 'tests/sandbox.mjs'), path.join(ROOT, 'server/server.mjs')], {
      env: { PATH: process.env.PATH, HOME: dir, DATA_DIR: dir, PORT: String(port), DEVICE_KEY: 'testkey', ADMIN_PASSWORD: 'adminpass1', PUBLIC_URL: base, SANDBOX: dir, SHIFT: String(shift) },
      stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
    });
    child.stdout.on('data', (d) => (log += d));
    child.stderr.on('data', (d) => (log += d));
    const up = await until(() => fetch(base + '/api/version').then((r) => r.ok, () => false), 15_000);
    if (!up) throw new Error('сервер не запустился:\n' + log.slice(-1500));
  };
  const stop = async () => { if (child.exitCode !== null) return; const gone = new Promise((r) => child.once('exit', r)); child.kill('SIGTERM'); await gone; };
  // Клиент со своим адресом и входом (cookie)
  const client = (ip = '10.0.0.1') => {
    let cookie = '';
    return async (method, url, body, headers = {}) => {
      const r = await fetch(base + url, { method, redirect: 'manual', headers: { 'content-type': 'application/json', 'x-forwarded-for': ip, ...(cookie ? { cookie } : {}), ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
      const sc = r.headers.get('set-cookie');
      if (sc) cookie = sc.split(';')[0];
      const text = await r.text();
      let j;
      try { j = JSON.parse(text); } catch { j = text; }
      return { s: r.status, j, to: r.headers.get('location') || '' };
    };
  };
  const file = (n) => path.join(dir, n), lines = (n) => (fs.existsSync(file(n)) ? fs.readFileSync(file(n), 'utf8').trim().split('\n').filter(Boolean).map((x) => JSON.parse(x)) : []);
  const admin = client();
  const s = {
    base, port, dir, admin, client, stop,
    login: () => admin('POST', '/api/admin/login', { email: 'admin', password: 'adminpass1' }),
    // подвинуть время сервера вперёд
    ahead: async (ms) => { shift += ms; child.send({ shift }); await sleep(60); },
    now: () => Date.now() + shift,
    db: () => JSON.parse(fs.readFileSync(file('db.json'), 'utf8')),
    // остановить, поправить базу, запустить снова
    edit: async (fn) => { await stop(); const d = s.db(); fn(d); fs.writeFileSync(file('db.json'), JSON.stringify(d)); await start(); await s.login(); },
    telegram: () => lines('telegram.log'), hits: () => lines('hits.log'), log: () => log,
    mocks: (m) => fs.writeFileSync(file('mocks.json'), JSON.stringify(m)),
    poll: (id, o = {}) => (o.as || admin)('POST', '/api/device/poll', { id, ...(o.key === null ? {} : { key: o.key || 'testkey' }), telemetry: { battery: 80, screen: true, version: '0.1.24', ...o.t }, ...o.body }, o.ip ? { 'x-forwarded-for': o.ip } : {}),
    // ресторан с планшетами на столах: tablets = { SN1: '1' }
    rest: async (body, tablets = {}) => {
      const r = (await admin('POST', '/api/restaurants', { langs: ['ru'], hours: { mode: 'none' }, menu: [], staff: [], ...body })).j;
      for (const [id, table] of Object.entries(tablets)) { await s.poll(id); await admin('POST', `/api/devices/${id}/assign`, { restaurantId: r.id, table }); }
      return r;
    },
    staff: async (r, pin) => (await client()('POST', '/api/staff/login', { code: r.staffCode, pin, lang: 'ru' })).j.token,
  };
  stops.push(async () => { await stop(); fs.rmSync(dir, { recursive: true, force: true }); });
  await start();
  await s.login();
  return s;
}

// Телефоны сотрудников: принимаем уведомления как сервер push-сообщений, расшифровываем и подтверждаем получение, как
// приложение на телефоне. В got — { who, title, body, group, ack }
export async function phones(s) {
  const got = [], me = crypto.createECDH('prime256v1'), pub = me.generateKeys(), auth = crypto.randomBytes(16);
  const hkdf = (salt, key, info, n) => Buffer.from(crypto.hkdfSync('sha256', key, salt, info, n));
  const open = (b) => { // aes128gcm (RFC 8188, 8291)
    const salt = b.subarray(0, 16), key = b.subarray(21, 21 + b[20]), data = b.subarray(21 + b[20]);
    const ikm = hkdf(auth, me.computeSecret(key), Buffer.concat([Buffer.from('WebPush: info\0'), pub, key]), 32);
    const d = crypto.createDecipheriv('aes-128-gcm', hkdf(salt, ikm, 'Content-Encoding: aes128gcm\0', 16), hkdf(salt, ikm, 'Content-Encoding: nonce\0', 12));
    d.setAuthTag(data.subarray(-16));
    const text = Buffer.concat([d.update(data.subarray(0, -16)), d.final()]).toString();
    return JSON.parse(text.slice(0, text.lastIndexOf('}') + 1));
  };
  const srv = http.createServer((q, r) => {
    const parts = [];
    q.on('data', (d) => parts.push(d)).on('end', () => {
      r.writeHead(201).end();
      const m = { who: decodeURIComponent(q.url.slice(1)), ...open(Buffer.concat(parts)) };
      got.push(m);
      if (m.ack) s.client()('POST', '/api/staff/push-ack', { id: m.ack, stage: 'got' }).catch(() => {});
    });
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  stops.push(async () => { srv.closeAllConnections(); srv.close(); });
  const { port } = srv.address();
  return {
    got, count: (who) => got.filter((x) => x.who === who).length,
    add: (token, who) => s.admin('POST', '/api/staff/subscribe', { token, sub: { endpoint: `http://127.0.0.1:${port}/${encodeURIComponent(who)}`, keys: { p256dh: pub.toString('base64url'), auth: auth.toString('base64url') } } }),
  };
}
