// Выкатка: версию, не прошедшую проверки, установщик не ставит; сбой GitHub выкатке не мешает
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, check, finish } from './lib.mjs';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jm-test-')), src = fs.readFileSync(path.join(ROOT, 'infra/install.sh'), 'utf8');
const body = src.replace(/\nmain "\$@"; exit\s*$/, '\n');
check('установщик запускает main последней строкой', body !== src);
// вместо GitHub — ответы из файлов по очереди (последний повторяется); пустой — «не отвечает»
const run = (answers, env = {}) => {
  answers.forEach((a, i) => fs.writeFileSync(path.join(dir, String(i + 1)), a));
  const sh = `${body}\nn=0; curl() { local k; k=$(cat "${dir}/n"); k=$((k + 1)); [ -f "${dir}/$k" ] || k=${answers.length}; echo "$k" > "${dir}/n"; echo "$*" > "${dir}/url"; [ -s "${dir}/$k" ] || return 22; cat "${dir}/$k"; }\nCHECK_STEP=0\nchecks abc123\necho ДАЛЬШЕ`;
  fs.writeFileSync(path.join(dir, 'n'), '0');
  const r = spawnSync('bash', ['-c', sh], { encoding: 'utf8', env: { PATH: process.env.PATH, ...env } });
  for (const f of fs.readdirSync(dir)) if (/^\d+$/.test(f)) fs.rmSync(path.join(dir, f));
  return { go: r.stdout.includes('ДАЛЬШЕ'), code: r.status, out: r.stdout + r.stderr };
};
const res = (status, conclusion) => JSON.stringify({ total_count: 1, check_runs: [{ name: 'server-checks', status, conclusion }] }, null, 2), none = '{\n  "total_count": 0,\n  "check_runs": []\n}';
let r = run([res('completed', 'success')]);
check('проверки прошли — выкатываем', r.go && fs.readFileSync(path.join(dir, 'url'), 'utf8').includes('https://api.github.com/repos/ph001player1-lab/JetMediaRestaurant/commits/abc123/check-runs?check_name=server-checks'), r);
for (const c of ['failure', 'cancelled', 'timed_out']) { r = run([res('completed', c)]); check(`итог ${c} — останавливаемся`, !r.go && r.code === 1 && /не прошла проверки/.test(r.out), r); }
r = run([none, res('queued', null), res('in_progress', null), res('completed', 'success')]);
check('ещё идут — ждём и выкатываем', r.go && /Ждём/.test(r.out), r);
r = run([res('in_progress', null), res('completed', 'failure')]);
check('ждали и не прошли — останавливаемся', !r.go && r.code === 1, r);
r = run(['']);
check('GitHub не отвечает — предупреждаем и продолжаем', r.go && /GitHub не отвечает/.test(r.out), r);
r = run([none]);
check('проверок у версии нет — предупреждаем и продолжаем', r.go && /нет результатов/.test(r.out), r);
r = run([res('completed', 'failure')], { FORCE: '1' });
check('FORCE=1 — без проверок', r.go, r);
check('возврат прошлой версии проверками не блокируется', !/checks/.test(src.slice(src.indexOf('if [ "$ROLLBACK" = 1 ]'), src.indexOf('elif [ "$RELEASE" = 1 ]'))));
fs.rmSync(dir, { recursive: true, force: true });
await finish();
