// Проверки самих файлов: то, что не запустится на планшете, телефоне или на компьютере с Windows
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { ROOT, check, finish } from './lib.mjs';

// acorn — разбор JavaScript; в проекте его нет, берём установленный или скачиваем во временную папку
function acorn() {
  const tmp = path.join(os.tmpdir(), 'jm-acorn'), get = (d) => { try { return createRequire(path.join(d, 'x.js'))('acorn'); } catch { return null; } };
  const have = get('/opt/node-tools') || get(tmp);
  if (have) return have;
  fs.mkdirSync(tmp, { recursive: true });
  execFileSync('npm', ['install', '--silent', '--no-audit', '--no-fund', '--ignore-scripts', '--prefix', tmp, 'acorn@8.16.0'], { stdio: 'ignore' });
  return get(tmp);
}
const { parse } = acorn(), S = path.join(ROOT, 'server'), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), pages = fs.readdirSync(S).filter((f) => f.endsWith('.html'));
const inline = (h) => [...h.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)].filter((m) => !/json/.test(m[1])).map((m) => ({ code: m[2], module: /module/.test(m[1]) }));
const used = (f) => [...read('server/' + f).matchAll(/<script[^>]*src="\/(vendor\/[^"?]+)/g)].map((m) => m[1]);
const syntax = (code, opt) => { try { parse(code, { allowHashBang: true, ...opt }); return ''; } catch (e) { return `${e.message}: …${code.slice(Math.max(0, e.pos - 40), e.pos + 40)}…`; } };

// планшеты со старым браузером: только ES5, иначе страница стола не откроется совсем
const tablet = ['guest.html', 'board.html'], old = new Set(tablet.flatMap(used));
for (const f of tablet) for (const { code } of inline(read('server/' + f))) check(`${f}: понятен старому браузеру планшета`, !syntax(code, { ecmaVersion: 5 }), syntax(code, { ecmaVersion: 5 }));
for (const f of old) check(`${f}: понятен старому браузеру планшета`, !syntax(read('server/' + f), { ecmaVersion: 5 }), syntax(read('server/' + f), { ecmaVersion: 5 }));
// офлайн-запас работает только в браузерах, где уже есть const и async
for (const f of ['guest-sw.js', 'sw.js']) check(`${f}: понятен браузеру`, !syntax(read('server/' + f), { ecmaVersion: 2020 }), syntax(read('server/' + f), { ecmaVersion: 2020 }));
for (const f of pages.filter((x) => !tablet.includes(x))) for (const { code, module } of inline(read('server/' + f))) { const e = syntax(code, { ecmaVersion: 'latest', sourceType: module ? 'module' : 'script' }); check(`${f}: без ошибок в коде`, !e, e); }

// разбор 13: окно из общего файла назвало кнопку как кнопки заказов — приложение приняло её за действие («bad action»)
for (const f of used('staff.html')) check(`${f}: не занимает data-act приложения официантов`, !/data-act\b|dataset\.act\b/.test(read('server/' + f)));
// разбор 10: такого знака нет в шрифтах части телефонов — вместо него пустой квадрат
for (const f of [...pages, ...fs.readdirSync(path.join(S, 'vendor')).map((x) => 'vendor/' + x), 'server.mjs']) if (read('server/' + f).includes('⏻')) check(`${f}: знак ⏻ виден не на всех телефонах`, false);

// разбор 2: файлы для Windows — двойной клик, без PowerShell, строки CRLF (иначе командная строка читает их неверно)
for (const d of ['windows', 'provisioning']) for (const f of fs.readdirSync(path.join(ROOT, d)).filter((x) => x.endsWith('.cmd'))) {
  const t = read(`${d}/${f}`);
  check(`${d}/${f}: без PowerShell, строки Windows`, !/^(?!\s*(rem|::)).*powershell/im.test(t) && !/[^\r]\n/.test(t));
}
for (const f of ['infra/install.sh', 'tests/agent/run.sh']) { let e = ''; try { execFileSync('bash', ['-n', path.join(ROOT, f)], { stdio: 'pipe' }); } catch (x) { e = String(x.stderr); } check(`${f}: без ошибок`, !e, e); }
// репозиторий открытый: ключей и адресов почты в нём быть не должно
const files = execFileSync('git', ['-C', ROOT, 'ls-files', '-coz', '--exclude-standard'], { encoding: 'utf8' }).split('\0').filter((f) => /\.(mjs|js|html|java|sh|cmd|md|json|yml|env)$/.test(f) && fs.existsSync(path.join(ROOT, f)));
const secret = /\b\d{8,10}:AA[\w-]{33}\b|\bsk_[a-f0-9]{40,}|\bgh[pousr]_\w{36}|\bjmd_(?!placeholder)\w{16,}|[\w.]+@gmail\.com/;
const leaks = files.filter((f) => secret.test(read(f)));
check('в открытом репозитории нет ключей и личной почты', !leaks.length, leaks);
await finish();
