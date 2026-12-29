#!/bin/bash
# Проверки агента на имитации: настоящий код агента, а Wi-Fi, время и сервер — поддельные, поэтому сутки проходят за
# секунды. Падает, если не прошёл хоть один случай, — тогда новая версия агента не собирается.
#   tests/agent/run.sh                       — код агента из проекта
#   tests/agent/run.sh <папка с *.java>      — другая версия агента (сравнить)
#   SHOW=1 tests/agent/run.sh                — показать каждый случай, а при ошибке — что агент делал по шагам
# Нужны Java 17+ и android.jar: из $ANDROID_HOME или путь в $ANDROID_JAR
set -eo pipefail
D=$(cd "$(dirname "$0")" && pwd)
SRC=${1:-$D/../../android/agent/src/main/java/com/jetmedia/agent}
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
mkdir -p "$W"/{src,stubs,sim,agent,run}

SDK=${ANDROID_HOME:-$ANDROID_SDK_ROOT}; JAR=${ANDROID_JAR:-$SDK/platforms/android-34/android.jar}
if [ ! -f "$JAR" ] && [ -n "$SDK" ]; then yes | "$SDK/cmdline-tools/latest/bin/sdkmanager" "platforms;android-34" >/dev/null || true; fi
[ -f "$JAR" ] || { echo "нет android.jar: укажите ANDROID_HOME или ANDROID_JAR"; exit 1; }
# org.json на планшете — внутри Android, здесь — отдельной библиотекой (лежит в проекте, чтобы сборка не зависела от сети)
JSON=$D/lib/org-json-20240303.jar

cp "$SRC"/*.java "$W/src/"
# время и проверка «есть ли связь» — из имитации; если этих мест в коде больше нет, проверять нечего — ошибка
grep -q 'reached ? null : probe()' "$W/src/MainActivity.java" || { echo "в агенте изменилось место проверки связи — поправьте tests/agent/run.sh"; exit 1; }
sed -i.bak 's/System\.currentTimeMillis()/sim.T.now/g; s/reached ? null : probe()/reached ? null : sim.T.probe()/' "$W/src/MainActivity.java"
echo 'package com.jetmedia.agent; public final class BuildConfig { public static final String VERSION_NAME = "0.1.0"; public static final int VERSION_CODE = 1; }' > "$W/src/BuildConfig.java"

build() { javac -nowarn -encoding UTF-8 "$@" > "$W/log" 2>&1 || { grep -A3 'error:' "$W/log" | head -30; echo "✗ не собралось"; exit 1; }; }
build -cp "$JSON:$JAR" -d "$W/stubs" $(find "$D/fake" -name '*.java')
cp -r "$W/stubs/sim" "$W/sim/"
# агент собираем с настоящим Android, имитацию подставляем только при запуске
build -cp "$JSON:$W/sim:$JAR" -d "$W/agent" "$W"/src/*.java
build -cp "$W/stubs:$W/agent:$JSON:$JAR" -d "$W/run" "$D"/scenarios/*.java

fail=0; pids=()
for t in Network PasswordChange RandomFaults Extender SavedNetworks TrialSwitch StrayNetwork SwitchJournal; do
  timeout 120 java -Dstdout.encoding=UTF-8 -Dfile.encoding=UTF-8 -cp "$W/run:$W/stubs:$W/agent:$JSON:$JAR" "$t" ${SHOW:+show} > "$W/$t.txt" 2>&1 & pids+=($!)
done
i=0
for t in Network PasswordChange RandomFaults Extender SavedNetworks TrialSwitch StrayNetwork SwitchJournal; do
  rc=0; wait "${pids[$i]}" || rc=$?; i=$((i + 1))
  if [ $rc = 0 ]; then echo "✓ $t — $(tail -1 "$W/$t.txt")"; [ -z "$SHOW" ] || sed 's/^/    /' "$W/$t.txt"; else echo "✗ $t"; fail=1; grep -v '^✓\|^Picked' "$W/$t.txt" | awk '/^—/{h=$0; next} {if (h) print "    " h; h=""; print "    " $0}'; fi
done
if [ $fail = 0 ]; then echo "ВСЁ ПРОШЛО"; else echo "НЕ ПРОШЛИ — что они защищают, см. docs/AVIATION.md"; exit 1; fi
