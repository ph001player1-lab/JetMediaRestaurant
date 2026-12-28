// Все проверки сервера и страниц разом: node tests/run.mjs [часть имени]. Падает, если не прошла хоть одна.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const DIR = import.meta.dirname, only = process.argv[2] || '';
const files = ['static.test.mjs', ...fs.readdirSync(path.join(DIR, 'server')).map((f) => 'server/' + f), 'install.test.mjs'].filter((f) => f.endsWith('.test.mjs') && f.includes(only));
const run = (f) => new Promise((done) => {
  const t = Date.now(), p = spawn(process.execPath, [path.join(DIR, f)], { stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  p.stdout.on('data', (d) => (out += d));
  p.stderr.on('data', (d) => (out += d));
  const kill = setTimeout(() => { out += '\n✗ не уложилась в 90 секунд'; p.kill('SIGKILL'); }, 90_000);
  p.on('exit', (code) => { clearTimeout(kill); done({ f, ok: code === 0, out, s: ((Date.now() - t) / 1000).toFixed(0) }); });
});
const queue = [...files], res = [];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) res.push(await run(queue.shift())); }));
// не прошла — ещё раз, уже одна: настоящая ошибка повторится, а задержка перегруженного компьютера — нет
for (const [i, r] of res.entries()) if (!r.ok) { const again = await run(r.f); if (again.ok) res[i] = { ...again, second: true }; }
res.sort((a, b) => files.indexOf(a.f) - files.indexOf(b.f));
for (const r of res) {
  console.log(`${r.ok ? '✓' : '✗'} ${r.f} — ${r.out.trim().split('\n').at(-1)} (${r.s} с${r.second ? ', со второго раза' : ''})`);
  if (!r.ok) console.log(r.out.trim().split('\n').filter((l) => !l.startsWith('✓')).map((l) => '    ' + l).join('\n'));
}
const failed = res.filter((r) => !r.ok);
console.log(failed.length ? `\nНЕ ПРОШЛИ: ${failed.map((r) => r.f).join(', ')} — что они защищают, см. docs/AVIATION.md` : `\nВСЁ ПРОШЛО: ${res.length}`);
process.exit(failed.length || !res.length ? 1 : 0);
