#!/bin/bash
# Установка и обновление сервера JET MEDIA на Ubuntu. Режимы:
#   Тестовая версия (test.jetmedia.dev) — свежий код, своя база (копия рабочей); рабочую не трогает:
#     curl -fsSL https://raw.githubusercontent.com/ph001player1-lab/JetMediaRestaurant/claude/brave-ride-0arxnd/infra/install.sh | sudo TEST=1 bash
#     (с COPY=1 — заново скопировать базу с рабочей; первый запуск копирует сам)
#   Выкатить на рабочую ровно ту версию, что проверили на тестовой (пауза несколько секунд):
#     curl -fsSL https://raw.githubusercontent.com/ph001player1-lab/JetMediaRestaurant/claude/brave-ride-0arxnd/infra/install.sh | sudo RELEASE=1 bash
#   Вернуть на рабочую прошлую версию (заказы и настройки остаются):
#     curl -fsSL https://raw.githubusercontent.com/ph001player1-lab/JetMediaRestaurant/claude/brave-ride-0arxnd/infra/install.sh | sudo ROLLBACK=1 bash
#   Сбросить пароль суперадмина на первый (код не меняется):
#     curl -fsSL https://raw.githubusercontent.com/ph001player1-lab/JetMediaRestaurant/claude/brave-ride-0arxnd/infra/install.sh | sudo RESET_ADMIN=1 bash
#   Первая установка — без параметров.
#
# Перед каждой заменой рабочей версии — копия базы в /opt/jetmedia-backups (последние 10). После запуска проверяем, что
# сервер отвечает; не отвечает — сами возвращаем прошлую версию.
#
# Авиационный режим: каждую версию GitHub проверяет сам (.github/workflows/checks.yml). Не прошла проверки — ни на тест,
# ни на рабочую не выкатываем. Возврат прошлой версии (ROLLBACK=1) не блокируется никогда. FORCE=1 — выкатить без проверок.
#
# Всё внутри main(): скрипт приходит по каналу (curl | bash), и команды docker, читающие ввод, съедали его хвост.
set -e
BRANCH=claude/brave-ride-0arxnd
REPO=https://github.com/ph001player1-lab/JetMediaRestaurant
DIR=/opt/jetmedia          # рабочая версия
TDIR=/opt/jetmedia-test    # тестовая версия
BDIR=/opt/jetmedia-backups # копии базы перед выкаткой и номер прошлой версии
URL=https://raw.githubusercontent.com/ph001player1-lab/JetMediaRestaurant/$BRANCH/infra/install.sh
WAIT=45                    # сколько секунд ждём, пока новая версия ответит

prod() { docker compose -p infra -f "$DIR/infra/docker-compose.yml" "$@" </dev/null; }
testc() { docker compose -p jetmedia-test -f "$TDIR/infra/docker-compose.test.yml" "$@" </dev/null; }
stop() { echo; echo "ОСТАНОВЛЕНО: $*"; exit 1; }

# Прошла ли версия $1 проверки. Ещё идут — ждём до 5 минут. GitHub не отвечает или проверок у версии нет — предупреждаем и
# продолжаем: сбой GitHub не должен мешать починить ресторан
CHECK_STEP=10
checks() {
  [ "$FORCE" = 1 ] && return 0
  local i r none=0 api="${REPO/github.com/api.github.com/repos}/commits/$1/check-runs?check_name=server-checks"
  for i in $(seq 30); do
    r=$(curl -fsS -m 10 "$api" 2>/dev/null | tr -d ' \n') || r=
    case "$r" in
      '') echo "⚠️ GitHub не отвечает — выкатываем без его проверки."; return 0 ;;
      *'"conclusion":"success"'*) echo "Проверки пройдены."; return 0 ;;
      *'"status":"completed"'*) stop "эта версия не прошла проверки, выкатывать её нельзя. На сервере ничего не изменилось. Пришлите снимок этого окна" ;;
      *'"total_count":0'*) none=$((none + 1)); [ "$none" -ge 4 ] && { echo "⚠️ У этой версии нет результатов проверки — выкатываем без них."; return 0; } ;;
    esac
    [ "$i" = 1 ] && echo "Ждём, пока закончатся проверки этой версии (обычно до 2 минут)…"
    sleep "$CHECK_STEP"
  done
  stop "проверки не закончились за 5 минут. На сервере ничего не изменилось. Запустите команду ещё раз чуть позже"
}

# Код нужной версии в папке (папка — только для запуска, своих правок в ней нет)
fetch() {
  if [ -d "$1/.git" ]; then git -C "$1" fetch -q origin "$BRANCH"; else git clone -q -b "$BRANCH" "$REPO" "$1"; fi
}
checkout() { git -C "$1" reset -q --hard "$2"; version "$1"; }
# Номер версии для портала: дата изменения и его код, например 2026.11.02-7afa695
version() {
  echo "$(git -C "$1" log -1 --format=%cd --date=format:%Y.%m.%d)-$(git -C "$1" rev-parse --short HEAD)" > "$1/server/VERSION"
}
# Caddy: новые адреса подхватываем без перезапуска; перезапуск — только если иначе не увидит файл
caddy_update() {
  if prod exec -T caddy cat /etc/caddy/Caddyfile 2>/dev/null | cmp -s - "$DIR/infra/Caddyfile"; then
    prod exec -T caddy caddy reload --config /etc/caddy/Caddyfile >/dev/null 2>&1 || true
  else
    prod up -d --no-deps --force-recreate caddy
  fi
}
# Сервер ответил и это нужная версия? healthy <prod|testc> <контейнер> <папка с кодом>
healthy() {
  local want i got
  want=$(cat "$3/server/VERSION")
  for i in $(seq "$WAIT"); do
    got=$("$1" exec -T "$2" wget -qO- -T 3 http://127.0.0.1:3000/api/version 2>/dev/null || true)
    case "$got" in *"\"$want\""*) return 0 ;; esac
    sleep 1
  done
  return 1
}
# Копия базы рабочей версии: файл проверяем (читается целиком), сжимаем; доступ только у root. Храним последние 10
backup_db() {
  mkdir -p "$BDIR"; chmod 700 "$BDIR"
  local try
  for try in 1 2 3 4 5; do
    if docker run --rm -v infra_data:/from:ro -v "$BDIR":/to node:22-alpine node -e '
      const fs = require("fs"), b = fs.readFileSync("/from/db.json"); JSON.parse(b);
      fs.writeFileSync("/to/" + process.argv[1] + ".tmp", require("zlib").gzipSync(b), { mode: 0o600 });
      fs.renameSync("/to/" + process.argv[1] + ".tmp", "/to/" + process.argv[1]);' "$1" </dev/null; then
      ls -1t "$BDIR"/db-*.json.gz 2>/dev/null | tail -n +11 | while read -r f; do rm -f "$f"; done
      return 0
    fi
    sleep 2
  done
  return 1
}
# Запустить на рабочей версию из папки $DIR. Копия базы — дважды: до остановки (проверяем, что вообще получается)
# и сразу после неё, когда сервер всё дописал. Простой — несколько секунд
restart_prod() {
  local file
  file="db-$(TZ=Asia/Bangkok date +%Y.%m.%d-%H%M%S)-before-$(cat "$DIR/server/VERSION").json.gz"
  if [ "$1" = keep ]; then
    backup_db "$file" || return 2
    prod stop api
    backup_db "$file" || echo "Повторная копия не получилась — осталась снятая минуту назад."
    echo "Копия базы: $BDIR/$file"
  fi
  prod up -d --no-deps --force-recreate api
}

test_version() {
  [ -d "$DIR/.git" ] || stop "сначала установите рабочую версию (команда без TEST=1)"
  fetch "$TDIR"
  checks "$(git -C "$TDIR" rev-parse "origin/$BRANCH")"
  checkout "$TDIR" "origin/$BRANCH"
  cp "$DIR/infra/.env" "$TDIR/infra/.env"
  # адрес test.jetmedia.dev → тестовая копия; файл переписываем на месте, Caddy перечитывает его без остановки
  cat "$TDIR/infra/Caddyfile" > "$DIR/infra/Caddyfile"
  if [ "$COPY" = 1 ] || ! docker volume inspect jetmedia-test_data >/dev/null 2>&1; then
    docker volume inspect infra_data >/dev/null 2>&1 || stop "не найдена база рабочей версии (том infra_data)"
    testc down 2>/dev/null || true
    docker volume create jetmedia-test_data >/dev/null
    # копия базы; если рабочая как раз записывала файл — повторяем, пока копия не прочитается целиком
    for try in 1 2 3 4 5; do
      if docker run --rm -v infra_data:/from:ro -v jetmedia-test_data:/to node:22-alpine sh -c \
        'rm -rf /to/* && cp -a /from/. /to/ && rm -f /to/reset-admin && node -e "JSON.parse(require(\"fs\").readFileSync(\"/to/db.json\"))"' </dev/null; then
        echo "База тестовой версии скопирована с рабочей."; break
      fi
      [ "$try" = 5 ] && stop "не удалось скопировать базу — запустите ещё раз"
      sleep 2
    done
  fi
  testc up -d --force-recreate
  caddy_update
  echo "Проверяем, что тестовая отвечает…"
  if ! healthy testc api-test "$TDIR"; then
    testc logs --tail 30 api-test || true
    stop "тестовая версия не запустилась, причина выше. Рабочая работает как раньше. Пришлите снимок этого окна"
  fi
  echo
  echo "Тестовая версия $(cat "$TDIR/server/VERSION") работает: https://test.jetmedia.dev"
  echo "Приложение официанта (тест): https://test.jetmedia.dev/staff/   Вход — те же логины и PIN, что в рабочей."
  echo "Выкатить её на рабочую: curl -fsSL $URL | sudo RELEASE=1 bash"
}

# Заменить рабочую версию на $1; не ответила — вернуть прошлую
deploy() {
  local prev
  prev=$(git -C "$DIR" rev-parse HEAD)
  checkout "$DIR" "$1"
  local rc=0
  restart_prod keep || rc=$?
  if [ "$rc" = 2 ]; then
    checkout "$DIR" "$prev"
    stop "не получилось снять копию базы (место на диске?). Рабочая версия не менялась и работает"
  fi
  echo "Проверяем, что рабочая отвечает…"
  if [ "$rc" = 0 ] && healthy prod api "$DIR"; then
    # прошлую версию помним для ROLLBACK=1; повторный запуск той же версии её не затирает
    [ "$prev" = "$(git -C "$DIR" rev-parse HEAD)" ] || echo "$prev" > "$BDIR/prev-version"
    return 0
  fi
  echo
  echo "Новая версия $(cat "$DIR/server/VERSION") не отвечает. Последние строки её журнала:"
  prod logs --tail 30 api || true
  if [ "$prev" = "$(git -C "$DIR" rev-parse HEAD)" ]; then stop "сервер не отвечает, а прошлой версии нет. Пришлите снимок этого окна"; fi
  checkout "$DIR" "$prev"
  echo "Возвращаем прошлую версию $(cat "$DIR/server/VERSION")…"
  restart_prod || true
  if healthy prod api "$DIR"; then stop "выкатка не удалась, на рабочей снова прошлая версия $(cat "$DIR/server/VERSION") — рестораны работают. Пришлите снимок этого окна"; fi
  stop "не запустилась и прошлая версия. Пришлите снимок этого окна. Копии базы — в $BDIR"
}

main() {
  command -v docker >/dev/null || curl -fsSL https://get.docker.com | sh
  command -v git >/dev/null || apt-get install -y git </dev/null

  # ---------- Тестовая версия
  if [ "$TEST" = 1 ]; then test_version; return; fi

  # ---------- Сброс пароля суперадмина: код не меняем, только перезапуск
  if [ "$RESET_ADMIN" = 1 ]; then
    [ -d "$DIR/.git" ] || stop "рабочая версия не установлена"
    prod exec -T api touch /data/reset-admin
    prod restart api
    healthy prod api "$DIR" || stop "сервер не ответил после перезапуска. Пришлите снимок этого окна"
    echo
    echo "Пароль суперадмина сброшен на первый: $(grep '^ADMIN_PASSWORD=' "$DIR/infra/.env" | cut -d= -f2)"
    echo "Вход: https://app.jetmedia.dev, логин admin. Сразу смените пароль в портале."
    return
  fi

  # ---------- Рабочая версия: проверенная на тестовой (RELEASE=1), прошлая (ROLLBACK=1) или первая установка
  local first=0 target
  [ -d "$DIR/.git" ] || first=1
  if [ "$ROLLBACK" = 1 ]; then
    target=$(cat "$BDIR/prev-version" 2>/dev/null || true)
    [ "$first" = 0 ] && [ -n "$target" ] || stop "прошлая версия не записана: она появляется после первой выкатки этим установщиком"
    git -C "$DIR" cat-file -e "$target^{commit}" 2>/dev/null || stop "прошлая версия $target не найдена"
  elif [ "$RELEASE" = 1 ]; then
    [ -d "$TDIR/.git" ] || stop "тестовая версия не установлена — выкатывать нечего"
    target=$(git -C "$TDIR" rev-parse HEAD)
    if [ "$FORCE" != 1 ]; then
      WAIT=10 healthy testc api-test "$TDIR" || stop "тестовая версия сейчас не отвечает, на рабочую её не выкатываем. Сначала запустите выкатку на тест"
    fi
    fetch "$DIR"
    checks "$target"
  else
    fetch "$DIR"
    target=$(git -C "$DIR" rev-parse "origin/$BRANCH")
    [ "$first" = 1 ] || checks "$target"
  fi

  if [ "$first" = 1 ]; then
    checkout "$DIR" "$target"
    cd "$DIR/infra"
    grep -q ADMIN_PASSWORD .env 2>/dev/null || echo "ADMIN_PASSWORD=$(openssl rand -hex 6)" >> .env
    grep -q DEVICE_KEY .env || echo "DEVICE_KEY=$(openssl rand -hex 8)" >> .env
    chmod 600 .env
    prod up -d
    healthy prod api "$DIR" || { prod logs --tail 30 api; stop "сервер не запустился, причина выше"; }
  else
    deploy "$target"
    caddy_update
    prod up -d
  fi

  # Тестовая — на ту же версию, что рабочая (с RELEASE=1 она и так та же). После возврата назад тестовую не трогаем
  if [ "$ROLLBACK" != 1 ] && [ -d "$TDIR/.git" ] && [ "$(git -C "$TDIR" rev-parse HEAD)" != "$(git -C "$DIR" rev-parse HEAD)" ]; then
    fetch "$TDIR"
    checkout "$TDIR" "$(git -C "$DIR" rev-parse HEAD)"
    cp "$DIR/infra/.env" "$TDIR/infra/.env"
    testc up -d --force-recreate
    echo "Тестовая обновлена до той же версии $(cat "$TDIR/server/VERSION")."
  fi

  echo
  echo "Готово. Рабочая версия $(cat "$DIR/server/VERSION") отвечает. Портал: https://app.jetmedia.dev"
  [ -f "$TDIR/server/VERSION" ] && echo "Тестовая версия $(cat "$TDIR/server/VERSION"): https://test.jetmedia.dev"
  # пароль и ключ показываем только при первой установке: снимки этого окна пересылают
  if [ "$first" = 1 ]; then
    echo "Вход: admin   Первый пароль: $(grep '^ADMIN_PASSWORD=' "$DIR/infra/.env" | cut -d= -f2) — смените его в портале"
  else
    echo "Если новая версия не понравится — вернуть прошлую: curl -fsSL $URL | sudo ROLLBACK=1 bash"
  fi
  echo "Ключ регистрации устройств (device-key.txt): портал → «Администраторы»"
  echo "Приложение персонала: https://app.jetmedia.dev/staff/"
}

main "$@"; exit
