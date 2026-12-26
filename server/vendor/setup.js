/* Настройка планшета прямо с экрана: PIN менеджера → «Стол» (номер) или «Табло» (экран вызовов для зала).
   Одно окно для страницы стола (guest.html) и табло (board.html). Только ES5: на планшетах старый WebView.
   JetSetup.open({ host, d, lang, onDone(ответ сервера), onClose }) */
(function () {
  var T = {
    ru: { title: 'Настройка планшета', pin: 'PIN менеджера', pinHint: 'Тот же PIN, что для входа в приложение персонала', bad: 'Неверный PIN или это не менеджер', wait: 'Слишком много попыток. Подождите 10 минут',
      net: 'Нет связи с сервером. Попробуйте ещё раз', err: 'Не получилось. Попробуйте ещё раз', norest: 'Планшет не привязан к ресторану. Привяжите его в портале',
      asTable: 'Стол', asBoard: 'Табло', now: 'Сейчас', tableHint: 'Выберите стол, на котором стоит планшет', taken: '• — у стола уже есть планшет', noTables: 'Столов нет. Добавьте их в ЛК → «Устройства»',
      boardHint: 'Экран для зала: крупно, цветом и звуком показывает, какой стол зовёт. Поставьте его на видное место, на зарядку', setTable: 'Сделать: {t}', setBoard: 'Сделать табло', save: 'Сохранить', saving: 'Сохраняем…',
      view: 'Вид', digits: 'Цифры', map: 'Схема', both: 'Цифра и схема', noMap: 'Чтобы видеть схему, расставьте столы: ЛК → «Схема зала»',
      show: 'Показывать', call: 'Вызовы', bill: 'Счёт', order: 'Заказы', sound: 'Звук', loud: 'Громко', soft: 'Тише', off: 'Без звука', every: 'Повторять звук каждые', alarm: 'Мигать сильнее, если ждут', sec: 'с', min: 'мин', never: 'Никогда',
      dir: 'Экран стоит', h: 'Горизонтально', v: 'Вертикально', flip: '180°', lang: 'Язык', one: 'Выберите, что показывать' },
    en: { title: 'Tablet setup', pin: 'Manager PIN', pinHint: 'The same PIN as in the staff app', bad: 'Wrong PIN or not a manager', wait: 'Too many attempts. Wait 10 minutes',
      net: 'No connection to the server. Try again', err: 'Something went wrong. Try again', norest: 'The tablet is not linked to a restaurant. Link it in the portal',
      asTable: 'Table', asBoard: 'Call board', now: 'Now', tableHint: 'Choose the table this tablet stands on', taken: '• — the table already has a tablet', noTables: 'No tables yet. Add them in the cabinet → “Devices”',
      boardHint: 'A screen for the hall: shows which table is calling, big, in colour and with sound. Put it where everyone sees it and keep it charging', setTable: 'Set: {t}', setBoard: 'Make it a call board', save: 'Save', saving: 'Saving…',
      view: 'View', digits: 'Numbers', map: 'Floor plan', both: 'Number and plan', noMap: 'To see the plan, place the tables: cabinet → “Floor plan”',
      show: 'Show', call: 'Calls', bill: 'Bills', order: 'Orders', sound: 'Sound', loud: 'Loud', soft: 'Quieter', off: 'No sound', every: 'Repeat the sound every', alarm: 'Flash faster after', sec: 's', min: 'min', never: 'Never',
      dir: 'Screen stands', h: 'Horizontally', v: 'Vertically', flip: '180°', lang: 'Language', one: 'Choose what to show' },
    th: { title: 'ตั้งค่าแท็บเล็ต', pin: 'PIN ผู้จัดการ', pinHint: 'PIN เดียวกับแอปพนักงาน', bad: 'PIN ไม่ถูกต้องหรือไม่ใช่ผู้จัดการ', wait: 'ลองหลายครั้งเกินไป กรุณารอ 10 นาที',
      net: 'ไม่มีการเชื่อมต่อ กรุณาลองอีกครั้ง', err: 'ไม่สำเร็จ กรุณาลองอีกครั้ง', norest: 'แท็บเล็ตยังไม่ได้ผูกกับร้าน',
      asTable: 'โต๊ะ', asBoard: 'จอเรียกพนักงาน', now: 'ตอนนี้', tableHint: 'เลือกโต๊ะที่วางแท็บเล็ตนี้', taken: '• — โต๊ะนี้มีแท็บเล็ตแล้ว', noTables: 'ยังไม่มีโต๊ะ',
      boardHint: 'จอสำหรับห้องอาหาร แสดงโต๊ะที่เรียกด้วยตัวเลขใหญ่ สี และเสียง วางในที่เห็นชัดและเสียบชาร์จไว้', setTable: 'ตั้งเป็น: {t}', setBoard: 'ตั้งเป็นจอเรียก', save: 'บันทึก', saving: 'กำลังบันทึก…',
      view: 'มุมมอง', digits: 'ตัวเลข', map: 'ผังร้าน', both: 'ตัวเลขและผัง', noMap: 'วางโต๊ะในผังร้านก่อนจึงจะเห็นผัง',
      show: 'แสดง', call: 'เรียกพนักงาน', bill: 'เช็คบิล', order: 'ออร์เดอร์', sound: 'เสียง', loud: 'ดัง', soft: 'เบาลง', off: 'ไม่มีเสียง', every: 'เล่นเสียงซ้ำทุก', alarm: 'กะพริบเร็วขึ้นเมื่อรอเกิน', sec: 'วิ', min: 'นาที', never: 'ไม่ต้อง',
      dir: 'วางจอ', h: 'แนวนอน', v: 'แนวตั้ง', flip: '180°', lang: 'ภาษา', one: 'เลือกสิ่งที่จะแสดง' }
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
    '#jsetup .seg button.on{border-color:#1a8a4a;background:#1a8a4a;color:#fff}#jsetup .seg button:disabled{opacity:.4}#jsetup .big{display:block;width:100%;border:0;border-radius:2.4vmin;background:#1a8a4a;color:#fff;font-size:4.2vmin;font-weight:800;padding:3vmin;margin-top:2vmin;position:-webkit-sticky;position:sticky;bottom:1vmin}' +
    '#jsetup.wide .jb{max-width:150vmin;padding:3vmin 4vmin}#jsetup.wide .sec{float:left;width:50%;min-height:13.4vmin}#jsetup.wide h3{margin:1vmin 0 .9vmin;font-size:2.7vmin}#jsetup.wide .seg button{min-width:0;padding:1.6vmin 2vmin;margin:0 .9vmin 1vmin 0;font-size:2.8vmin}#jsetup.wide .tabs span{padding:1.9vmin 1vmin}#jsetup.wide h2{font-size:4.2vmin;margin-bottom:1vmin}#jsetup.wide .big{padding:2.4vmin;margin-top:1vmin}#jsetup .big{clear:both}' +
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
        var any = b.kinds.call || b.kinds.bill || b.kinds.order, view = b.view || (S.info.floor ? 'both' : 'digits');
        h += (S.info.role === 'board' ? '' : '<p>' + t('boardHint') + '</p>') + '<div class="sec"><h3>' + t('view') + '</h3>' + seg('view', [['digits', t('digits')], ['map', t('map'), !S.info.floor], ['both', t('both'), !S.info.floor]], view) + (S.info.floor ? '' : '<p>' + t('noMap') + '</p>') +
          '</div><div class="sec"><h3>' + t('show') + '</h3><div class="seg">' + kindBtn('call', '#e02a1b') + kindBtn('bill', '#8b3fd1') + kindBtn('order', '#ffc400') + '</div>' +
          '</div><div class="sec"><h3>' + t('sound') + '</h3>' + seg('sound', [['loud', t('loud')], ['soft', t('soft')], ['off', t('off')]], b.sound) +
          '</div><div class="sec"><h3>' + t('every') + '</h3>' + seg('every', [[20, '20 ' + t('sec')], [30, '30 ' + t('sec')], [60, '1 ' + t('min')], [120, '2 ' + t('min')], [300, '5 ' + t('min')]].map(function (x) { return [x[0], x[1], b.sound === 'off']; }), b.every) +
          '</div><div class="sec"><h3>' + t('alarm') + '</h3>' + seg('alarm', [[2, '2 ' + t('min')], [3, '3 ' + t('min')], [5, '5 ' + t('min')], [10, '10 ' + t('min')], [0, t('never')]], b.alarm) +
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
        S.info = j; S.board = j.board; S.table = j.table;
        if (j.role !== 'board' && T[o.lang]) S.board.lang = o.lang; // новое табло — на языке, на котором его настраивают
        S.tab = j.role === 'board' ? 'board' : 'table';
        draw();
      });
    }
    draw();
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
