/* Настройка планшета прямо с экрана: PIN менеджера → «Стол» (номер) или «Табло» (экран вызовов для зала).
   Одно окно для страницы стола (guest.html) и табло (board.html). Только ES5: на планшетах старый WebView.
   JetSetup.open({ host, d, lang, onDone(ответ сервера), onClose }) */
// ---------- Мелодии табло. JetTune.play(звук браузера, мелодия, вызов|счёт|заказ, тише)
// Нота: [частота, когда (с), сколько звучит (с), до какой частоты скользит]. Всё выше 700 Гц: маленький динамик планшета
// низкие ноты почти не играет. Счёт — та же мелодия выше тоном, заказ — выше и один раз: на слух понятно, что случилось.
// «Сигнал» — прежний звук табло, у него для каждого случая своя мелодия.
(function () {
  function rep(list, step, n) { var out = [], i, k; for (i = 0; i < n; i++) for (k = 0; k < list.length; k++) out.push([list[k][0], list[k][1] + i * step, list[k][2], list[k][3], list[k][4]]); return out; }
  // тембр: [вид волны, во сколько раз выше, громкость]
  var BRIGHT = [['triangle', 1, 0.9], ['square', 1, 0.22], ['sine', 2, 0.35]], BELL = [['sine', 1, 0.9], ['sine', 2, 0.5], ['sine', 3, 0.3], ['sine', 4.2, 0.18]],
    WOOD = [['sine', 1, 1], ['triangle', 2, 0.35], ['sine', 4, 0.3]], BUZZ = [['square', 1, 0.42], ['triangle', 1, 0.6]], HORN = [['sawtooth', 1, 0.42], ['square', 1, 0.2], ['triangle', 2, 0.35]];
  var S = {
    signal: { wave: BRIGHT, call: [[1760, 0, 0.3], [1319, 0.22, 0.3], [1760, 0.6, 0.3], [1319, 0.82, 0.3], [1760, 1.2, 0.3], [1319, 1.42, 0.3]],
      bill: [[1319, 0, 0.3], [1568, 0.18, 0.3], [2093, 0.36, 0.3], [1319, 0.9, 0.3], [1568, 1.08, 0.3], [2093, 1.26, 0.3]],
      order: [[2093, 0, 0.3], [2093, 0.16, 0.3], [2093, 0.32, 0.3], [2093, 0.8, 0.3], [2093, 0.96, 0.3], [2093, 1.12, 0.3]] },
    door: { wave: BELL, step: 1.5, notes: [[1319, 0, 0.9], [1047, 0.5, 1.1]] },
    bell: { wave: BELL, step: 0.75, times: 3, notes: [[2093, 0, 1.2]] },
    beep: { wave: BUZZ, step: 0.95, times: 3, hold: 1, notes: [[2000, 0, 0.09], [2000, 0.15, 0.09], [2000, 0.3, 0.09], [2000, 0.45, 0.09]] },
    chime: { wave: BELL, step: 1.7, notes: [[784, 0, 0.7], [988, 0.28, 0.7], [1175, 0.56, 0.7], [1568, 0.84, 1]] },
    marimba: { wave: WOOD, step: 1.25, notes: [[1047, 0, 0.25], [1319, 0.13, 0.25], [1568, 0.26, 0.25], [2093, 0.39, 0.3], [1568, 0.58, 0.25], [2093, 0.71, 0.4]] },
    phone: { wave: BUZZ, step: 1.35, hold: 1, notes: (function () { var out = [], i; for (i = 0; i < 16; i++) out.push([i % 2 ? 1480 : 1175, i * 0.05, 0.05]); return out; })() },
    siren: { wave: BRIGHT, step: 1.2, hold: 1, notes: [[880, 0, 0.55, 1760], [1760, 0.55, 0.55, 880]] },
    fanfare: { wave: HORN, step: 1.7, hold: 1, notes: [[784, 0, 0.13], [784, 0.17, 0.13], [784, 0.34, 0.13], [1047, 0.51, 0.35], [784, 0.92, 0.13], [1047, 1.09, 0.45]] }
  };
  // «А-оу», как у старой ICQ: голос — «пила» через два фильтра-форманты [частота голоса, когда, сколько, скольжение, форманты]
  S.uhoh = { voice: 1, step: 1.05, notes: [[466, 0, 0.15, 440, [820, 1450, 2600]], [370, 0.24, 0.34, 311, [620, 1050, 2500]]] };
  S.coin = { wave: BRIGHT, step: 0.9, times: 3, notes: [[1976, 0, 0.09], [2637, 0.09, 0.55]] };
  S.win = { wave: WOOD, step: 1.6, notes: [[1047, 0, 0.16], [1319, 0.11, 0.16], [1568, 0.22, 0.16], [2093, 0.33, 0.3], [1568, 0.52, 0.16], [2093, 0.63, 0.75], [2637, 0.63, 0.75]] };
  S.bird = { wave: [['sine', 1, 1], ['sine', 2, 0.12]], step: 1.15, times: 2, hold: 1, notes: [[2400, 0, 0.09, 3500], [2400, 0.14, 0.09, 3500], [2400, 0.28, 0.09, 3500], [3300, 0.44, 0.2, 2300]] };
  // общая громкость: ровные громкие звуки чуть убавлены, чтобы мелодии были близки по громкости и не хрипели
  var LOUD = { beep: 0.8, siren: 0.8, phone: 0.85, bird: 0.75, uhoh: 1.15 };
  var last = null; // что играет сейчас: новая мелодия обрывает прежнюю
  window.JetTune = {
    list: ['signal', 'door', 'bell', 'beep', 'chime', 'marimba', 'phone', 'siren', 'fanfare', 'uhoh', 'coin', 'win', 'bird'],
    play: function (ac, id, kind, soft) {
      if (!S[id]) id = 'signal';
      var m = S[id], notes = m[kind] || rep(m.notes, m.step, kind === 'order' ? 1 : m.times || 2), up = m[kind] ? 1 : kind === 'bill' ? 1.26 : kind === 'order' ? 1.5 : 1;
      var all = ac.createGain(), out = ac.createDynamicsCompressor(), end = ac.createGain(), at = ac.currentTime + 0.05;
      if (last) { try { last.gain.setTargetAtTime(0, last.context.currentTime, 0.02); } catch (e) { /* уже отзвучала */ } }
      last = all; all.gain.value = soft ? 0.22 : 1; end.gain.value = LOUD[id] || 1;
      out.threshold.value = -18; out.ratio.value = 12; if (id !== 'signal') out.attack.value = 0.001;
      all.connect(out); out.connect(end); end.connect(ac.destination);
      notes.forEach(function (n) {
        if (m.voice) {
          var v = ac.createOscillator(), vg = ac.createGain(), v0 = at + n[1], v1 = v0 + n[2];
          v.type = 'sawtooth'; v.frequency.setValueAtTime(n[0] * up, v0); v.frequency.linearRampToValueAtTime(n[3] * up, v1);
          vg.gain.setValueAtTime(0.0001, v0); vg.gain.exponentialRampToValueAtTime(1, v0 + 0.025); vg.gain.setValueAtTime(1, v1 - 0.07); vg.gain.exponentialRampToValueAtTime(0.001, v1);
          n[4].forEach(function (f, i) {
            var q = ac.createBiquadFilter(), qg = ac.createGain();
            q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 5; qg.gain.value = [2.6, 2.2, 1.6][i];
            v.connect(q); q.connect(qg); qg.connect(vg);
          });
          vg.connect(all); v.start(v0); v.stop(v1 + 0.02);
          return;
        }
        // несколько волн вместе: так маленький динамик звучит громче
        m.wave.forEach(function (x) {
          var o = ac.createOscillator(), g = ac.createGain(), s = at + n[1], f = n[0] * x[1] * up, e = s + n[2];
          o.type = x[0]; o.frequency.setValueAtTime(f, s);
          if (n[3]) o.frequency.linearRampToValueAtTime(n[3] * x[1] * up, e);
          g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(x[2], s + (m.hold ? 0.006 : 0.012));
          if (m.hold) g.gain.setValueAtTime(x[2], Math.max(s + 0.007, e - 0.012)); // ровный звук, а не затухающий
          g.gain.exponentialRampToValueAtTime(0.0008, e);
          o.connect(g); g.connect(all); o.start(s); o.stop(e + 0.02);
        });
      });
    }
  };
})();
// Схема зала, повёрнутая на rot градусов по часовой: места столов и подписей меняются, сами надписи остаются ровными
window.JetPlan = {
  turn: function (zones, rot) {
    rot = Number(rot) || 0;
    if (!rot) return zones;
    return zones.map(function (z) {
      var all = z.tables.concat(z.decor || []), mx = 0, my = 0;
      all.forEach(function (o) { mx = Math.max(mx, o.x + o.w); my = Math.max(my, o.y + o.h); });
      function one(o) {
        var c = {}, k;
        for (k in o) c[k] = o[k];
        c.x = rot === 90 ? my - o.y - o.h : rot === 180 ? mx - o.x - o.w : o.y;
        c.y = rot === 90 ? o.x : rot === 180 ? my - o.y - o.h : mx - o.x - o.w;
        if (rot !== 180) { c.w = o.h; c.h = o.w; }
        return c;
      }
      return { name: z.name, tables: z.tables.map(one), decor: (z.decor || []).map(one) };
    });
  }
};
(function () {
  var T = {
    ru: { title: 'Настройка планшета', pin: 'PIN менеджера', pinHint: 'Тот же PIN, что для входа в приложение персонала', bad: 'Неверный PIN или это не менеджер', wait: 'Слишком много попыток. Подождите 10 минут',
      net: 'Нет связи с сервером. Попробуйте ещё раз', err: 'Не получилось. Попробуйте ещё раз', norest: 'Планшет не привязан к ресторану. Привяжите его в портале',
      asTable: 'Стол', asBoard: 'Табло', now: 'Сейчас', tableHint: 'Выберите стол, на котором стоит планшет', taken: '• — у стола уже есть планшет', noTables: 'Столов нет. Добавьте их в ЛК → «Устройства»',
      boardHint: 'Экран для зала: крупно, цветом и звуком показывает, какой стол зовёт. Поставьте его на видное место, на зарядку', setTable: 'Сделать: {t}', setBoard: 'Сделать табло', save: 'Сохранить', saving: 'Сохраняем…',
      view: 'Вид', digits: 'Цифры', map: 'Схема', both: 'Цифра и схема', noMap: 'Столы стоят по порядку. Чтобы было как в зале, расставьте их: ЛК → «Схема зала»',
      show: 'Показывать', call: 'Вызовы', bill: 'Счёт', order: 'Заказы', sound: 'Звук', loud: 'Громко', soft: 'Тише', off: 'Без звука', tune: 'Мелодии: выберите, для чего, и нажмите — сразу прозвучит', oneCall: 'Вызов', oneBill: 'Счёт', oneOrder: 'Заказ', tunes: { signal: 'Сигнал', door: 'Дверной звонок', bell: 'Колокольчик', beep: 'Будильник', chime: 'Аэропорт', marimba: 'Маримба', phone: 'Телефон', siren: 'Сирена', fanfare: 'Фанфары', uhoh: 'А-оу (ICQ)', coin: 'Монетка', win: 'Победа', bird: 'Птичка' }, every: 'Повторять звук каждые', alarm: 'Мигать сильнее, если ждут', sec: 'с', min: 'мин', never: 'Никогда',
      dir: 'Экран стоит', h: 'Горизонтально', v: 'Вертикально', flip: '180°', rot: 'Повернуть схему', lang: 'Язык', one: 'Выберите, что показывать' },
    en: { title: 'Tablet setup', pin: 'Manager PIN', pinHint: 'The same PIN as in the staff app', bad: 'Wrong PIN or not a manager', wait: 'Too many attempts. Wait 10 minutes',
      net: 'No connection to the server. Try again', err: 'Something went wrong. Try again', norest: 'The tablet is not linked to a restaurant. Link it in the portal',
      asTable: 'Table', asBoard: 'Call board', now: 'Now', tableHint: 'Choose the table this tablet stands on', taken: '• — the table already has a tablet', noTables: 'No tables yet. Add them in the cabinet → “Devices”',
      boardHint: 'A screen for the hall: shows which table is calling, big, in colour and with sound. Put it where everyone sees it and keep it charging', setTable: 'Set: {t}', setBoard: 'Make it a call board', save: 'Save', saving: 'Saving…',
      view: 'View', digits: 'Numbers', map: 'Floor plan', both: 'Number and plan', noMap: 'Tables are shown in order. To match the room, place them: cabinet → “Floor plan”',
      show: 'Show', call: 'Calls', bill: 'Bills', order: 'Orders', sound: 'Sound', loud: 'Loud', soft: 'Quieter', off: 'No sound', tune: 'Melodies: choose what for, then tap to listen', oneCall: 'Call', oneBill: 'Bill', oneOrder: 'Order', tunes: { signal: 'Signal', door: 'Doorbell', bell: 'Bell', beep: 'Alarm clock', chime: 'Airport', marimba: 'Marimba', phone: 'Telephone', siren: 'Siren', fanfare: 'Fanfare', uhoh: 'Uh-oh (ICQ)', coin: 'Coin', win: 'Victory', bird: 'Bird' }, every: 'Repeat the sound every', alarm: 'Flash faster after', sec: 's', min: 'min', never: 'Never',
      dir: 'Screen stands', h: 'Horizontally', v: 'Vertically', flip: '180°', rot: 'Turn the plan', lang: 'Language', one: 'Choose what to show' },
    th: { title: 'ตั้งค่าแท็บเล็ต', pin: 'PIN ผู้จัดการ', pinHint: 'PIN เดียวกับแอปพนักงาน', bad: 'PIN ไม่ถูกต้องหรือไม่ใช่ผู้จัดการ', wait: 'ลองหลายครั้งเกินไป กรุณารอ 10 นาที',
      net: 'ไม่มีการเชื่อมต่อ กรุณาลองอีกครั้ง', err: 'ไม่สำเร็จ กรุณาลองอีกครั้ง', norest: 'แท็บเล็ตยังไม่ได้ผูกกับร้าน',
      asTable: 'โต๊ะ', asBoard: 'จอเรียกพนักงาน', now: 'ตอนนี้', tableHint: 'เลือกโต๊ะที่วางแท็บเล็ตนี้', taken: '• — โต๊ะนี้มีแท็บเล็ตแล้ว', noTables: 'ยังไม่มีโต๊ะ',
      boardHint: 'จอสำหรับห้องอาหาร แสดงโต๊ะที่เรียกด้วยตัวเลขใหญ่ สี และเสียง วางในที่เห็นชัดและเสียบชาร์จไว้', setTable: 'ตั้งเป็น: {t}', setBoard: 'ตั้งเป็นจอเรียก', save: 'บันทึก', saving: 'กำลังบันทึก…',
      view: 'มุมมอง', digits: 'ตัวเลข', map: 'ผังร้าน', both: 'ตัวเลขและผัง', noMap: 'โต๊ะแสดงตามลำดับ หากต้องการให้ตรงกับร้าน ให้จัดตำแหน่งใน “ผังร้าน”',
      show: 'แสดง', call: 'เรียกพนักงาน', bill: 'เช็คบิล', order: 'ออร์เดอร์', sound: 'เสียง', loud: 'ดัง', soft: 'เบาลง', off: 'ไม่มีเสียง', tune: 'เสียง: เลือกประเภท แล้วแตะเพื่อฟัง', oneCall: 'เรียก', oneBill: 'บิล', oneOrder: 'ออร์เดอร์', tunes: { signal: 'สัญญาณ', door: 'กริ่งประตู', bell: 'กระดิ่ง', beep: 'นาฬิกาปลุก', chime: 'สนามบิน', marimba: 'มาริมบา', phone: 'โทรศัพท์', siren: 'ไซเรน', fanfare: 'แตร', uhoh: 'อ๊ะโอ (ICQ)', coin: 'เหรียญ', win: 'ชัยชนะ', bird: 'นก' }, every: 'เล่นเสียงซ้ำทุก', alarm: 'กะพริบเร็วขึ้นเมื่อรอเกิน', sec: 'วิ', min: 'นาที', never: 'ไม่ต้อง',
      dir: 'วางจอ', h: 'แนวนอน', v: 'แนวตั้ง', flip: '180°', rot: 'หมุนผัง', lang: 'ภาษา', one: 'เลือกสิ่งที่จะแสดง' }
  };
  var CSS = '#jsetup{position:fixed;top:0;left:0;right:0;bottom:0;z-index:90;background:rgba(0,0,0,.72);overflow-y:auto;font-family:system-ui,-apple-system,Roboto,"Noto Sans Thai",sans-serif;-webkit-tap-highlight-color:transparent}' +
    '#jsetup *{box-sizing:border-box}#jsetup .jb{position:relative;width:92%;max-width:96vmin;margin:3vmin auto;background:#fff;color:#1b1f24;border-radius:3vmin;padding:4vmin}' +
    '#jsetup h2{margin:0 12vmin 2vmin 0;font-size:4.6vmin;line-height:1.2}#jsetup h3{margin:3vmin 0 1.2vmin;font-size:3vmin;color:#5b6673;font-weight:700}' +
    '#jsetup .jx{position:absolute;top:2.4vmin;right:2.4vmin;width:9vmin;height:9vmin;border:0;border-radius:50%;background:#e9edf1;color:#1b1f24;font-size:4.4vmin}' +
    '#jsetup p{margin:0 0 1.6vmin;font-size:2.9vmin;line-height:1.4;color:#5b6673}#jsetup .je{min-height:4vmin;margin:1.4vmin 0 0;color:#c62828;font-weight:700;font-size:3vmin;text-align:center}' +
    '#jsetup button{font-family:inherit}#jsetup .dots{text-align:center;font-size:7vmin;letter-spacing:2vmin;height:9vmin;line-height:9vmin;font-weight:800}' +
    '#jsetup .pad{width:62vmin;margin:1vmin auto 0;overflow:hidden}#jsetup .pad button{float:left;width:18.6vmin;height:12vmin;margin:1vmin;border:0;border-radius:2.4vmin;background:#eef1f4;color:#1b1f24;font-size:5.6vmin;font-weight:700}' +
    '#jsetup .pad button:active{background:#d5dce3}#jsetup .pad .ok{background:#1a8a4a;color:#fff}' +
    '#jsetup .tabs{overflow:hidden;margin:0 -1vmin 1.6vmin}#jsetup .tabs button{float:left;width:50%;border:0;background:none;padding:0 1vmin}#jsetup .tabs span{display:block;border-radius:2.4vmin;padding:2.6vmin 1vmin;font-size:4.2vmin;font-weight:800;background:#eef1f4;color:#1b1f24}' +
    '#jsetup .tabs .on span{background:#1b1f24;color:#fff}#jsetup .seg button{border:.4vmin solid #cdd5dd;border-radius:2vmin;background:#fff;color:#1b1f24;font-size:3.1vmin;font-weight:700;padding:1.8vmin 2.8vmin;margin:0 1.4vmin 1.4vmin 0;min-width:13vmin}' +
    '#jsetup .seg button.on{border-color:#1a8a4a;background:#1a8a4a;color:#fff}#jsetup .seg button:disabled{opacity:.4}#jsetup .big{display:block;width:100%;border:0;border-radius:2.4vmin;background:#1a8a4a;color:#fff;font-size:4.2vmin;font-weight:800;padding:3vmin;margin-top:2vmin;position:-webkit-sticky;position:sticky;bottom:1vmin;box-shadow:0 0 2vmin 1.6vmin #fff}' +
    '#jsetup.wide .jb{max-width:150vmin;padding:3vmin 4vmin}#jsetup.wide .sec{float:left;width:50%;min-height:13.4vmin}#jsetup.wide h3{margin:1vmin 0 .9vmin;font-size:2.7vmin}#jsetup.wide .seg button{min-width:0;padding:1.6vmin 2vmin;margin:0 .9vmin 1vmin 0;font-size:2.8vmin}#jsetup.wide .tabs span{padding:1.9vmin 1vmin}#jsetup.wide h2{font-size:4.2vmin;margin-bottom:1vmin}#jsetup.wide .big{padding:2.4vmin;margin-top:1vmin}#jsetup .rr{display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center}#jsetup .rr .seg{-webkit-flex:none;flex:none}#jsetup .mini{padding-left:2vmin;white-space:nowrap;overflow:hidden}#jsetup .mini i{position:absolute;background:#1b1f24;color:#fff;font-style:normal;font-weight:700;text-align:center;overflow:hidden}#jsetup .tk{overflow:hidden;margin:0 -.5vmin .9vmin}#jsetup .tk button{float:left;width:32.3%;margin:0 .5%;border:.4vmin solid #cdd5dd;border-radius:2vmin;background:#f5f7f9;color:#5b6673;font-size:2.5vmin;font-weight:700;padding:1.1vmin .6vmin;line-height:1.3;white-space:nowrap;overflow:hidden}#jsetup .tk b{font-size:2.9vmin;color:#1b1f24}#jsetup .tk .on{border-color:#1b1f24;background:#fff}#jsetup .seg .on .sw,#jsetup .tk .sw{box-shadow:0 0 0 .3vmin #fff}#jsetup [data-tune] .sw{width:2vmin;height:2vmin;border-radius:50%;margin-right:.9vmin;vertical-align:-.1vmin}#jsetup .mini .d{background:#dfe5ea;color:#5b6673}#jsetup .sec h3{margin:1.5vmin 0 .8vmin;font-size:2.7vmin}#jsetup .sec .seg button{font-size:2.9vmin;padding:1.35vmin 2.1vmin;margin:0 1vmin 1vmin 0;min-width:0}#jsetup.wide .sec.all{clear:both;width:100%;min-height:0}#jsetup .big{clear:both}' +
    '#jsetup .big:disabled{background:#b8c1ca}#jsetup .sw{display:inline-block;width:3vmin;height:3vmin;border-radius:.8vmin;vertical-align:-.4vmin;margin-right:1.2vmin}';
  var box = null, o = null, S = null, timer = null;
  function esc(v) { return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function t(k) { return (T[o.lang] || T.en)[k] || T.en[k]; }
  function post(body, cb) {
    var x = new XMLHttpRequest(), done = false, end = function (j) { if (done) return; done = true; cb(j); };
    x.open('POST', '/api/device/setup'); x.setRequestHeader('content-type', 'application/json'); x.timeout = 10000;
    x.onload = function () { var j = null; try { j = JSON.parse(x.responseText); } catch (e) { /* не наш ответ */ } end(j || { error: 'net' }); };
    x.onerror = x.ontimeout = function () { end({ error: 'net' }); };
    body.d = o.d; body.pin = S.pin;
    x.send(JSON.stringify(body));
  }
  function fail(j) { var m = { 'pin-bad': 'bad', 'pin-wait': 'wait', 'no-rest': 'norest', net: 'net' }[j.error] || 'err'; S.err = t(m); }
  function arm() { clearTimeout(timer); timer = setTimeout(close, 90000); } // забыли закрыть — закроется само
  function close() {
    clearTimeout(timer);
    if (!box) return;
    box.parentNode.removeChild(box); box = null; S = null;
    if (o.onClose) o.onClose();
  }
  function name(x) { return /^\d+$/.test(x) ? t('asTable') + ' ' + x : x; }
  function short(x) { return String(x).replace(/^(стол|table|โต๊ะ|桌)\s+/i, ''); }
  function seg(key, list, cur) {
    var h = '<div class="seg">';
    for (var i = 0; i < list.length; i++) h += '<button data-s="' + key + '" data-v="' + list[i][0] + '"' + (cur === list[i][0] ? ' class="on"' : '') + (list[i][2] ? ' disabled' : '') + '>' + list[i][1] + '</button>';
    return h + '</div>';
  }
  // маленькая схема: как столы встанут после поворота
  function mini() {
    var zs = JetPlan.turn(S.info.zones, S.board.rot).map(function (z) {
      var b = { all: z.tables.concat(z.decor), w: 1, h: 1, x: 99, y: 99 };
      b.all.forEach(function (o) { b.x = Math.min(b.x, o.x); b.y = Math.min(b.y, o.y); });
      b.all.forEach(function (o) { b.w = Math.max(b.w, o.x + o.w - b.x); b.h = Math.max(b.h, o.y + o.h - b.y); });
      return b;
    }), w = 0, h = 1, u, html = '';
    zs.forEach(function (b) { w += b.w + 0.6; h = Math.max(h, b.h); });
    u = Math.min(5, 36 / w, 17 / h);
    zs.forEach(function (b) {
      html += '<div style="position:relative;display:inline-block;vertical-align:top;margin-right:' + 0.6 * u + 'vmin;width:' + b.w * u + 'vmin;height:' + b.h * u + 'vmin">';
      b.all.forEach(function (o) {
        html += '<i' + (o.t ? '' : ' class="d"') + ' style="left:' + (o.x - b.x) * u + 'vmin;top:' + (o.y - b.y) * u + 'vmin;width:' + o.w * u * 0.9 + 'vmin;height:' + o.h * u * 0.9 + 'vmin;line-height:' + o.h * u * 0.9 + 'vmin;font-size:' + u * 0.42 + 'vmin;border-radius:' + (o.sh === 'rd' ? '50%' : u * 0.12 + 'vmin') + '">' + esc(o.t ? short(o.t) : o.text) + '</i>';
      });
      html += '</div>';
    });
    return '<div class="mini">' + html + '</div>';
  }
  // Мелодии: у вызова, счёта и заказа — своя. Сверху — для чего выбираем (и что выбрано сейчас), ниже — список;
  // цветные метки в списке — где эта мелодия уже стоит (одну можно и на всё)
  var COLOR = { call: '#e02a1b', bill: '#8b3fd1', order: '#ffc400' }, KINDS = ['call', 'bill', 'order'];
  function tunesHtml() {
    var h = '<div class="sec all"><h3>♪ ' + t('tune') + '</h3><div class="tk">';
    KINDS.forEach(function (k) {
      h += '<button data-tk="' + k + '"' + (S.kind === k ? ' class="on"' : '') + '><span class="sw" style="background:' + COLOR[k] + '"></span>' + t({ call: 'oneCall', bill: 'oneBill', order: 'oneOrder' }[k]) + '<br><b>' + t('tunes')[S.board.tunes[k]] + '</b></button>';
    });
    h += '</div><div class="seg">';
    JetTune.list.forEach(function (x) {
      var dots = '';
      KINDS.forEach(function (k) { if (S.board.tunes[k] === x) dots += '<span class="sw" style="background:' + COLOR[k] + '"></span>'; });
      h += '<button data-tune="' + x + '"' + (S.board.tunes[S.kind] === x ? ' class="on"' : '') + '>' + dots + t('tunes')[x] + '</button>';
    });
    return h + '</div></div>';
  }
  function kindBtn(k, color) { return '<button data-k="' + k + '"' + (S.board.kinds[k] ? ' class="on"' : '') + '><span class="sw" style="background:' + color + '"></span>' + t(k) + '</button>'; }
  function draw() {
    var h = '<div class="jb"><button class="jx" data-x="1">✕</button><h2>' + t('title') + '</h2>', i, b;
    if (!S.info) {
      h += '<p style="text-align:center"><b style="font-size:3.6vmin;color:#1b1f24">' + t('pin') + '</b><br>' + t('pinHint') + '</p><div class="dots">' + S.pin.replace(/./g, '●') + '</div><div class="pad">';
      var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'OK'];
      for (i = 0; i < keys.length; i++) h += '<button data-p="' + keys[i] + '"' + (keys[i] === 'OK' ? ' class="ok"' : '') + '>' + keys[i] + '</button>';
      h += '</div><div class="je">' + esc(S.err) + '</div>';
    } else {
      b = S.board;
      h += '<p>' + esc(S.info.rest) + ' · ' + t('now') + ': <b>' + esc(S.info.role === 'board' ? t('asBoard') : S.info.table ? name(S.info.table) : '—') + '</b></p>' +
        '<div class="tabs"><button data-tab="table"' + (S.tab === 'table' ? ' class="on"' : '') + '><span>🍽 ' + t('asTable') + '</span></button><button data-tab="board"' + (S.tab === 'board' ? ' class="on"' : '') + '><span>📣 ' + t('asBoard') + '</span></button></div>';
      if (S.tab === 'table') {
        h += '<p>' + t('tableHint') + '</p><div class="seg">';
        for (i = 0; i < S.info.tables.length; i++) {
          var x = S.info.tables[i];
          h += '<button data-t="' + i + '"' + (S.table === x ? ' class="on"' : '') + '>' + esc(short(x)) + (S.info.taken.indexOf(x) >= 0 ? ' •' : '') + '</button>';
        }
        h += '</div>' + (S.info.tables.length ? '<p>' + (S.info.taken.length ? t('taken') : '') + '</p>' : '<p>' + t('noTables') + '</p>') +
          '<button class="big" data-go="table"' + (S.table && !S.busy && (S.info.role !== 'table' || S.table !== S.info.table) ? '' : ' disabled') + '>' + (S.busy ? t('saving') : S.table ? esc(t('setTable').replace('{t}', name(S.table))) : t('asTable')) + '</button>';
      } else {
        var any = b.kinds.call || b.kinds.bill || b.kinds.order, none = !S.info.tables.length;
        h += (S.info.role === 'board' ? '' : '<p>' + t('boardHint') + '</p>') + '<div class="sec"><h3>' + t('view') + '</h3>' + seg('view', [['digits', t('digits')], ['map', t('map'), none], ['both', t('both'), none]], none ? 'digits' : b.view) + (S.info.floor || none ? '' : '<p>' + t('noMap') + '</p>') +
          '</div><div class="sec"><h3>' + t('show') + '</h3><div class="seg">' + kindBtn('call', COLOR.call) + kindBtn('bill', COLOR.bill) + kindBtn('order', COLOR.order) + '</div>' +
          (none || b.view === 'digits' ? '' : '</div><div class="sec all"><h3>' + t('rot') + '</h3><div class="rr">' + seg('rot', [[0, '0°'], [90, '90°'], [180, '180°'], [270, '270°']], b.rot || 0) + mini() + '</div>') +
          '</div><div class="sec"><h3>' + t('sound') + '</h3>' + seg('sound', [['loud', t('loud')], ['soft', t('soft')], ['off', t('off')]], b.sound) +
          '</div><div class="sec"><h3>' + t('every') + '</h3>' + seg('every', [[20, '20 ' + t('sec')], [30, '30 ' + t('sec')], [60, '1 ' + t('min')], [120, '2 ' + t('min')], [300, '5 ' + t('min')]].map(function (x) { return [x[0], x[1], b.sound === 'off']; }), b.every) +
          '</div>' + (b.sound === 'off' ? '' : tunesHtml()) +
          '<div class="sec"><h3>' + t('alarm') + '</h3>' + seg('alarm', [[2, '2 ' + t('min')], [3, '3 ' + t('min')], [5, '5 ' + t('min')], [10, '10 ' + t('min')], [0, t('never')]], b.alarm) +
          '</div><div class="sec"><h3>' + t('dir') + '</h3>' + seg('dir', [['h', t('h')], ['v', t('v')]], b.dir).replace('</div>', '<button data-flip="1"' + (b.flip ? ' class="on"' : '') + '>↻ ' + t('flip') + '</button></div>') +
          '</div><div class="sec"><h3>' + t('lang') + '</h3>' + seg('lang', [['ru', 'Русский'], ['en', 'English'], ['th', 'ไทย']], b.lang) + '</div>' +
          '<button class="big" data-go="board"' + (any && !S.busy ? '' : ' disabled') + '>' + (S.busy ? t('saving') : any ? t(S.info.role === 'board' ? 'save' : 'setBoard') : t('one')) + '</button>';
      }
      h += '<div class="je">' + esc(S.err) + '</div>';
    }
    box.innerHTML = '<style>' + CSS + '</style>' + h + '</div>';
  }
  function go(body) {
    S.busy = true; S.err = ''; draw();
    post(body, function (j) {
      if (!S) return;
      S.busy = false;
      if (j.error) { fail(j); draw(); return; }
      var cb = o.onDone;
      close();
      if (cb) cb(j);
    });
  }
  function press(k) {
    S.err = '';
    if (k === '⌫') S.pin = S.pin.slice(0, -1);
    else if (k !== 'OK') { if (S.pin.length < 8) S.pin += k; }
    else if (S.pin.length >= 4 && !S.busy) {
      S.busy = true;
      post({}, function (j) {
        if (!S) return;
        S.busy = false;
        if (j.error) { fail(j); S.pin = ''; draw(); return; }
        S.info = j; S.board = j.board; S.kind = 'call'; S.table = j.table;
        if (j.role !== 'board' && T[o.lang]) S.board.lang = o.lang; // новое табло — на языке, на котором его настраивают
        S.tab = j.role === 'board' ? 'board' : 'table';
        draw();
      });
    }
    draw();
  }
  // послушать выбранную мелодию (той громкостью, какая выбрана)
  var ac = null;
  function listen() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state !== 'running') ac.resume();
      JetTune.play(ac, S.board.tunes[S.kind], S.kind, S.board.sound === 'soft');
    } catch (e) { /* звука нет */ }
  }
  function click(e) {
    e.stopPropagation();
    if (e.target === box) { close(); return; }
    arm();
    var b = e.target;
    while (b && b !== box && b.tagName !== 'BUTTON') b = b.parentNode;
    if (!b || b === box || b.disabled) return;
    var a = function (k) { return b.getAttribute('data-' + k); };
    if (a('x')) { close(); return; }
    if (a('p')) { press(a('p')); return; }
    if (S.busy) return;
    if (a('go')) { go(a('go') === 'table' ? { table: S.table } : { board: S.board }); return; }
    if (a('tab')) S.tab = a('tab');
    else if (a('t') !== null) S.table = S.info.tables[Number(a('t'))];
    else if (a('k')) S.board.kinds[a('k')] = !S.board.kinds[a('k')];
    else if (a('flip')) S.board.flip = !S.board.flip;
    else if (a('tk')) { S.kind = a('tk'); listen(); }
    else if (a('tune')) { S.board.tunes[S.kind] = a('tune'); listen(); }
    else if (a('s') === 'sound' && a('v') !== 'off') { S.board.sound = a('v'); listen(); }
    else if (a('s')) S.board[a('s')] = typeof S.board[a('s')] === 'number' ? Number(a('v')) : a('v');
    S.err = '';
    var top = box.scrollTop;
    draw();
    box.scrollTop = top;
  }
  window.JetSetup = {
    open: function (opts) {
      if (box) close();
      o = opts; S = { pin: '', err: '', info: null, tab: 'table', table: null, board: null, busy: false };
      box = document.createElement('div'); box.id = 'jsetup';
      var host = o.host || document.documentElement;
      if (host.clientWidth > host.clientHeight * 1.2) box.className = 'wide'; // экран лежит — настройки в две колонки
      box.addEventListener('click', click);
      (o.host || document.body).appendChild(box);
      draw(); arm();
    },
    close: close,
    isOpen: function () { return !!box; },
    label: function (lang) { return (T[lang] || T.en).title; }
  };
})();
