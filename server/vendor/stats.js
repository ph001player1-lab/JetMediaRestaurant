// Статистика JET MEDIA: общий модуль для ЛК менеджера и админ-портала.
// JetStats.mount(el, { lang, admin, load(запрос: from, to, k — вид периода, r — ресторан, tests, days) → Promise<data>,
//   savePdf({ pdf, name, r }) → Promise<{ url }>, markVisit })
(function () {
  const ruN = (n, a, b, c) => `${n.toLocaleString('en')} ${n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c}`;
  const L = {
    ru: {
      today: 'Сегодня', yesterday: 'Вчера', kM: 'Месяц', kW: 'Неделя', kC: 'Свой период', soFar: 'месяц ещё идёт', sinceD: 'с {d}', asOf: 'по {d}', mg: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'], comma: 1, from: 'с', to: 'по',
      ordN: (n) => ruN(n, 'заказ', 'заказа', 'заказов'), porN: (n) => ruN(n, 'порция', 'порции', 'порций'), noOrd: 'заказов не было', noUps: 'допродаж нет', show: 'Показать',
      allRest: 'Все рестораны', loading: 'Считаю…', csv: 'Excel', none: 'Нет данных за период', prev: 'к прошлому периоду ({d})',
      summary: 'Сводка', orders: 'Заказы', revenue: 'Выручка через планшет', avg: 'Средний чек', calls: 'Вызовы официанта', bills: 'Просили счёт',
      opens: 'Столы открывались', conversion: 'С заказом', reaction: 'Скорость персонала', callMed: 'Реакция на вызов (обычно)',
      callP90: 'Реакция на вызов (худшие 10%)', orderMed: 'Подтверждение заказа (обычно)', orderP90: 'Подтверждение заказа (худшие 10%)',
      reminders: 'Понадобилось напоминание', kitchenMed: 'От заказа до кухни (обычно)', readyMed: 'Кухня готовит (обычно)', servedMed: 'От подтверждения до «Подано» (обычно)', servedP90: 'Подача: 9 из 10 быстрее', servedNoKitchen: 'Подано без отметки кухни', redoN: 'Переделано (вернули блюдо)', gcancelN: 'Заказ отменил сам гость', cancelledN: 'Все отмены заказов (и гостей, и персонала)', vlogHint: 'Нажмите ▸ у визита — заказы и всё, что с ними делали.', guestW: 'Гость', phoneW: 'с телефона', tabletW: 'с планшета', noKitchenW: 'без отметки кухни', lg: { call_why: 'причина отмены', call: '🔔 вызов официанта', call_bill: '🧾 просит счёт', call_ack: '«Иду»', call_done: '«Готово»', call_cancel: 'отменил вызов сам', call_came: 'официант подошёл (отметили на планшете)', call_came_bill: 'счёт принесли (отметили на планшете)', remind: 'напоминание официантам', remind_order: 'напоминание: заказ ждёт подтверждения', remind_kitchen: 'напоминание: отдать на кухню', forgotten: 'вызов снят по времени — без ответа', waited: 'ждал', order: 'заказ', order_void: 'заказ (потом отменён)', order_ack: 'принял заказ', order_edit: 'изменил', order_kitchen: 'отдал на кухню', order_ready: 'кухня: готово', order_served: '🍽 подано', order_redo: '🔁 переделать', order_cancel: '✕ отменил заказ', order_reject: 'отклонил заказ', order_gcancel: '✕ отменил заказ сам', order_till: '🧾 пробил заказ через кассу', call_sold1: 'официант: заказали', call_sold0: 'официант: не заказали', saw: 'видел', order_remove: 'удалил (дубль)', paid: 'оплачено', close: 'стол закрыт', undo: '↩ отменил' }, of: { 'call:ack': 'Иду', 'table:ack': 'Иду', 'order:ack': 'Иду', 'call:done': 'Готово', 'order:confirm': 'Подтвердить', 'order:reject': 'Отклонить', 'order:kitchen': 'На кухню', 'order:served': 'Подано', 'order:paid': 'Счёт оплачен', 'guestpaid:': 'Оплачен', 'order:edit': 'Изменить', 'order:redo': 'Переделать', 'order:cancel': 'Отменить заказ', 'order:remove': 'Удалить (дубль)', 'order:move': 'Перенос блюда', 'order:new': 'Новый заказ' }, phoneOrders: 'Заказов с телефонов', unanswered: 'Вызовы без реакции', staff: 'Официанты и менеджеры', name: 'Имя',
      callsAcked: 'Вызовов принято', react: 'Реакция', ordersAcked: 'Заказов принял или открыл', sum: 'Сумма', paid: 'Счетов закрыл',
      shiftH: 'Часов на смене (кнопка)', activeH: 'Часов работы (1-е–посл. действие)', days: 'Дней', tables: 'Столы', table: 'Стол',
      dishes: 'Блюда', upsellT: 'Подсказки к заказу — что докупают', upRule: 'Подсказка', upShown: 'Показали', upAdded: 'Добавили', upConv: 'Добавили, %', upNo: 'Отказались', promoVars: 'Варианты акций — что выбирают', topQty: 'Чаще всего заказывают', topRev: 'Больше всего выручки', qty: 'Порций', dish: 'Блюдо',
      dayDish: 'Блюдо дня: заказано порций', promoQty: 'Акции: заказано', idle: 'Ни разу не заказали за период', promos: 'Акции',
      promo: 'Акция', imps: 'Показов', scans: 'Сканов QR', avatar: 'ИИ-персонаж', shows: 'Появлений на экране', talks: 'Разговоров',
      recs: 'Рекомендаций', dishOpens: '«Показать блюдо»', adds: 'Добавлений в заказ', ordered: 'Рекомендованное заказали',
      upNetT: 'Подсказки к заказу по сети — 30 дней', upRev: 'Выручка от подсказок', upNetHint: 'Считается раз в сутки ночью по «боевым» визитам (без тестовых и DEMO). Типы разделов сравнивают рестораны с разными названиями разделов: «Бутылочное пиво» и «Пиво» — пиво.', upNetRests: 'Подсказки — по ресторанам', upNetDist: 'Подсказки — по районам', upNetPairs: 'Что где работает — пары типов разделов', district: 'Район', upMode: 'Режим', upm_smart: 'Умная', upm_manual: 'Ручная', upm_demo: 'Демо', upUplift: 'Рост чека', upPer: 'Всплывашек за визит', upPair: 'К чему → что', upTogether: 'Берут вместе в заказах', upBestDist: 'Лучше всего — районы', hours: 'По часам', weekdays: 'По дням недели', langs: 'Языки гостей', network: 'Рестораны', rest: 'Ресторан', devices: 'Устройств',
      uptime: 'Часов на связи в день', offline: 'Пропадали', crashes: 'Сбоев', ads: 'Внешняя реклама', advertiser: 'Рекламодатель',
      adName: 'Название', ctr: 'Сканов от показов, %', devicesT: 'Устройства', device: 'Устройство', place: 'Стол / вход', now: 'Сейчас',
      hoursOn: 'Часов на связи', adImps: 'Показов рекламы', adScans: 'Сканов рекламы', leads: 'Заявок', online: 'онлайн', offlineNow: 'офлайн', byRest: 'По ресторанам: показы / сканы / заявки', tts: 'Озвучка ElevenLabs, символов', sec: 'с', min: 'мин',
      wd: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], hint: 'Время — тайское. Выручка — только заказы через планшет.',
      withTests: 'С тестовыми', recalc: 'Пересчитать', excluded: 'Не учтено как тестовое', visitsN: 'визитов', ordersN: 'заказов',
      visits: 'Журнал визитов столов', when: 'Когда', test: 'Тест', whyBefore: 'прошлые данные', nowOn: 'сейчас на смене', errTitle: 'Ошибки процесса', errMissed: 'Гость не дождался официанта', errCame: 'Официант подошёл, но не отметил в приложении', errCameCol: 'Подошёл без «Иду»', cameShort: '✅ официант подошёл, не отметил «Иду»', cameFor: 'стол закреплён за', why: { came: 'официант подошёл', waited: 'не дождались', notneeded: 'уже не нужно', mistake: 'нажали случайно' }, whyG: 'гость', whyIs: 'причина', whyNone: 'причина не выбрана', whyOld: 'причину не спрашивали (до обновления)', errMissedCol: 'Не дождались официанта', missWaiter: '🔔 вызов официанта', missBill: '🧾 просил счёт', missWait: 'ждал', missRem: 'напоминаний', missCancel: 'гость отменил сам', missExpired: 'снят по времени', callsCol: 'Вызовы', callAnswer: 'ответ', callNoAnswer: 'без ответа', errAll: 'все рестораны', vAll: 'Все', vMoney: 'С деньгами', vEmpty: 'Без денег', vCancel: 'С ошибкой', vTest: 'Тестовые', vByTime: 'по времени', vByColor: 'по цвету', vOrder: 'Порядок', errHint: 'Стремимся к нулю: заказ гостя не должен отменяться сотрудником, а настоящий заказ — помечаться тестовым. Нажмите, чтобы увидеть каждый.', errCancel: 'Заказы гостей, отменённые сотрудниками', errMarked: 'Заказы, помеченные тестовыми', errCancelled: 'отменил', errRejected: 'отклонил', errMarkedBy: 'пометил', errStaffOrder: 'заказ сотрудника', errCancelCol: 'Отменено заказов гостей', errMarkedCol: 'Помечено тестовыми', partly: 'частично: {m} из {n}', allPeriod: 'все за период', markAllQ: 'Пометить тестовыми все визиты за выбранный период ({n})? Они не войдут в статистику.', unmarkAllQ: 'Снять «Тест» со всех визитов за период ({n})? Они снова войдут в статистику.', whyStaff: 'тестовый сотрудник',
      visitsHint: 'Визит — от первого вызова или заказа до «Закрыть стол». Отметьте «Тест», чтобы визит не шёл в статистику.',
      manager: 'менеджер', waiter: 'официант',
      bT: 'Заказы и допродажи', bSub: 'Что гости заказали через планшеты', bCol: 'Допродажи', bUps: 'допродажи', bUpTo: 'до', bFull: 'На весь экран', bClose: 'Закрыть', bEstW: 'оценка',
      bSave: 'Скачать PDF', bMake: 'Готовлю…', bLink: 'Отчёт в PDF', bReady: 'Отчёт готов.', bSend: 'Отправить в', bErr: 'Не получилось сделать отчёт. Попробуйте ещё раз.', bNo: 'нет',
      bAllO: 'Заказы через планшеты', bOf: 'Из них допродажи', bAvgO: 'в среднем {a}', bWaitO: 'из них {a} через официанта', bPct: '{p}% от суммы заказов', bNoP: 'за этот период не было', bWas: 'было {a} за {d}',
      bIns: 'Когда планшеты работали как обычно, гости заказывали через них в среднем на {a} в день. Когда их выключали или включали ненадолго — на {b}.', bInsD: 'Обычных дней: {n}. Дней без планшетов или почти без них: {m}.',
      bDay: 'По дням', bWeek: 'По неделям', bHours: 'Часы работы планшетов, всего за день', bHoursW: 'Часы работы планшетов, всего за неделю', bLegO: 'все заказы', bLegE: 'допродажи, точно', bLegS: 'допродажи, оценка сверху', bLegL: 'планшеты были выключены или работали мало', bOffL: 'планшеты выключены', bLowL: 'работали мало',
      bNoTab: 'планшеты не включали', bTabs: 'включено', bHr: 'ч работы планшетов', bFut: 'ещё не наступил', bNoD: 'данных нет', bBy: 'Откуда допродажи', bDishes: 'Что докупают чаще', bShown: 'показали', bActs: 'нажали', bSold: 'заказали', bDemo: 'DEMO в общую сумму не входит.',
      bMay: 'Возможно, ещё через официанта', bMayUp: 'ещё до', bMayN: 'случаев: {n}', bMayD: 'Гость увидел акцию или блюдо и позвал официанта, а с планшета не заказал. Что он взял, видно только в кассе, поэтому в общую сумму это не входит. Считаем по одной порции.', bMayC: 'возможно', bHow1: { cart: 'лежало в корзине', open: 'открывали блюдо', advice: 'советовал персонаж', screen: 'было на экране' },
      bSrc: { slide: 'Карусель на экране', hint: 'Подсказки «добавьте к заказу»', av: 'Советы ИИ-персонажа', day: 'Раздел «Блюдо дня»', promo: 'Акции из меню', waiter: 'Через официанта (он подтвердил)' },
      bAll: 'Все цифры и Excel', bDate: 'День', bSlides: 'Слайды карусели', bSlide: 'Слайд', bTap: 'Нажали «Заказать»', bOff: 'сейчас не показывается', bOpen: 'Подробнее',
      bHow: 'Отменённые и тестовые заказы не входят. Каждая порция допродаж считается один раз — по тому, откуда гость добавил блюдо.', bSince: 'Точный учёт допродаж — с {d}.', bEstH: 'До этого — оценка сверху: часть этих блюд гости могли найти в меню сами.', bEstA: 'Допродажи — оценка сверху: часть этих блюд гости могли найти в меню сами.',
    },
    en: {
      today: 'Today', yesterday: 'Yesterday', kM: 'Month', kW: 'Week', kC: 'Custom', soFar: 'month in progress', sinceD: 'from {d}', asOf: 'to {d}', from: 'from',
      ordN: (n) => `${n.toLocaleString('en')} ${n === 1 ? 'order' : 'orders'}`, porN: (n) => `${n.toLocaleString('en')} ${n === 1 ? 'portion' : 'portions'}`, noOrd: 'no orders', noUps: 'no extra sales', to: 'to', show: 'Show',
      allRest: 'All restaurants', loading: 'Calculating…', csv: 'Excel', none: 'No data for the period', prev: 'vs previous period ({d})',
      summary: 'Summary', orders: 'Orders', revenue: 'Revenue via tablets', avg: 'Average check', calls: 'Waiter calls', bills: 'Bill requests',
      opens: 'Tables opened', conversion: 'With an order', reaction: 'Staff speed', callMed: 'Call response (typical)',
      callP90: 'Call response (worst 10%)', orderMed: 'Order confirmation (typical)', orderP90: 'Order confirmation (worst 10%)',
      reminders: 'Reminders needed', kitchenMed: 'Order to kitchen (typical)', readyMed: 'Kitchen cooking time (typical)', servedMed: 'Confirmation to “Served” (typical)', servedP90: 'Serving: 9 of 10 faster', servedNoKitchen: 'Served without kitchen mark', redoN: 'Remade (dish sent back)', gcancelN: 'Cancelled by the guest', cancelledN: 'All order cancellations (guests’ and staff’s orders)', vlogHint: 'Tap ▸ next to a visit to see its orders and everything done with them.', guestW: 'Guest', phoneW: 'from phone', tabletW: 'from tablet', noKitchenW: 'no kitchen mark', lg: { call_why: 'reason for cancelling', call: '🔔 called the waiter', call_bill: '🧾 asked for the bill', call_ack: '“Going”', call_done: '“Done”', call_cancel: 'cancelled the call', call_came: 'the waiter came (marked on the tablet)', call_came_bill: 'the bill was brought (marked on the tablet)', remind: 'reminder to waiters', remind_order: 'reminder: order awaits confirmation', remind_kitchen: 'reminder: pass to the kitchen', forgotten: 'call cleared by timeout — no response', waited: 'waited', order: 'order', order_void: 'order (cancelled later)', order_ack: 'accepted the order', order_edit: 'changed', order_kitchen: 'passed to the kitchen', order_ready: 'kitchen: ready', order_served: '🍽 served', order_redo: '🔁 remake', order_cancel: '✕ cancelled the order', order_reject: 'rejected the order', order_gcancel: '✕ cancelled the order', order_till: '🧾 entered the order at the till', call_sold1: 'waiter: ordered', call_sold0: 'waiter: not ordered', saw: 'saw', order_remove: 'deleted (duplicate)', paid: 'paid', close: 'table closed', undo: '↩ undid' }, of: { 'call:ack': 'Going', 'table:ack': 'Going', 'order:ack': 'Going', 'call:done': 'Done', 'order:confirm': 'Confirm', 'order:reject': 'Reject', 'order:kitchen': 'To kitchen', 'order:served': 'Served', 'order:paid': 'Bill paid', 'guestpaid:': 'Paid', 'order:edit': 'Edit', 'order:redo': 'Remake', 'order:cancel': 'Cancel order', 'order:remove': 'Delete (duplicate)', 'order:move': 'Move dish', 'order:new': 'New order' }, phoneOrders: 'Orders from phones', unanswered: 'Calls without response', staff: 'Waiters and managers', name: 'Name',
      callsAcked: 'Calls taken', react: 'Response', ordersAcked: 'Orders taken or opened', sum: 'Amount', paid: 'Bills closed',
      shiftH: 'Hours on shift (button)', activeH: 'Hours worked (first–last action)', days: 'Days', tables: 'Tables', table: 'Table',
      dishes: 'Dishes', upsellT: 'Order suggestions — what guests add', upRule: 'Suggestion', upShown: 'Shown', upAdded: 'Added', upConv: 'Added, %', upNo: 'Declined', promoVars: 'Promo options — what guests choose', topQty: 'Ordered most often', topRev: 'Most revenue', qty: 'Portions', dish: 'Dish',
      dayDish: 'Dish of the day: portions ordered', promoQty: 'Promos: ordered', idle: 'Never ordered in the period', promos: 'Promos',
      promo: 'Promo', imps: 'Impressions', scans: 'QR scans', avatar: 'AI host', shows: 'Appearances', talks: 'Conversations',
      recs: 'Recommendations', dishOpens: '“Show dish”', adds: 'Added to order', ordered: 'Recommended and ordered',
      upNetT: 'Order suggestions across the network — 30 days', upRev: 'Revenue from suggestions', upNetHint: 'Calculated nightly from real visits (no test visits, no DEMO). Section types compare restaurants with different section names: “Bottled beer” and “Beer” are both beer.', upNetRests: 'Suggestions by restaurant', upNetDist: 'Suggestions by district', upNetPairs: 'What works where — section type pairs', district: 'District', upMode: 'Mode', upm_smart: 'Smart', upm_manual: 'Manual', upm_demo: 'Demo', upUplift: 'Bill growth', upPer: 'Pop-ups per visit', upPair: 'With → offer', upTogether: 'Ordered together', upBestDist: 'Best districts', hours: 'By hour', weekdays: 'By weekday', langs: 'Guest languages', network: 'Restaurants', rest: 'Restaurant', devices: 'Devices',
      uptime: 'Hours online per day', offline: 'Went offline', crashes: 'Crashes', ads: 'External ads', advertiser: 'Advertiser',
      adName: 'Name', ctr: 'Scans per impressions, %', devicesT: 'Devices', device: 'Device', place: 'Table / entrance', now: 'Now',
      hoursOn: 'Hours online', adImps: 'Ad impressions', adScans: 'Ad scans', leads: 'Leads', online: 'online', offlineNow: 'offline', byRest: 'By restaurant: impressions / scans / leads', tts: 'ElevenLabs voice, characters', sec: 's', min: 'min',
      wd: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], hint: 'Thailand time. Revenue counts tablet orders only.',
      withTests: 'Include test data', recalc: 'Recalculate', excluded: 'Left out as test', visitsN: 'visits', ordersN: 'orders',
      visits: 'Table visits log', when: 'When', test: 'Test', whyBefore: 'earlier data', nowOn: 'on shift now', errTitle: 'Process errors', errMissed: 'Guest gave up waiting for the waiter', errCame: 'Waiter came but did not mark it in the app', errCameCol: 'Came without “Going”', cameShort: '✅ waiter came, did not press “Going”', cameFor: 'table assigned to', why: { came: 'the waiter came', waited: 'waited too long', notneeded: 'no longer needed', mistake: 'pressed by mistake' }, whyG: 'guest', whyIs: 'reason', whyNone: 'no reason chosen', whyOld: 'reason not asked (before the update)', errMissedCol: 'Gave up waiting', missWaiter: '🔔 waiter call', missBill: '🧾 bill request', missWait: 'waited', missRem: 'reminders', missCancel: 'guest cancelled', missExpired: 'cleared by timeout', callsCol: 'Calls', callAnswer: 'answer', callNoAnswer: 'no answer', errAll: 'all restaurants', vAll: 'All', vMoney: 'With money', vEmpty: 'No money', vCancel: 'With an error', vTest: 'Test', vByTime: 'by time', vByColor: 'by colour', vOrder: 'Order', errHint: 'Aim for zero: a guest order should not be cancelled by staff, and a real order should not be marked as test. Tap to see each one.', errCancel: 'Guest orders cancelled by staff', errMarked: 'Orders marked as test', errCancelled: 'cancelled', errRejected: 'rejected', errMarkedBy: 'marked by', errStaffOrder: 'staff order', errCancelCol: 'Guest orders cancelled', errMarkedCol: 'Marked as test', partly: 'partly: {m} of {n}', allPeriod: 'all in period', markAllQ: 'Mark all visits in the selected period as test ({n})? They will not count in statistics.', unmarkAllQ: 'Unmark all visits in the period ({n})? They will count in statistics again.', whyStaff: 'test staff',
      visitsHint: 'A visit lasts from the first call or order until “Close table”. Tick “Test” to keep a visit out of the statistics.',
      manager: 'manager', waiter: 'waiter',
      bT: 'Orders and extra sales', bSub: 'What guests ordered on the tablets', bCol: 'Extra sales', bUps: 'extra sales', bUpTo: 'up to', bFull: 'Full screen', bClose: 'Close', bEstW: 'estimate',
      bSave: 'Download PDF', bMake: 'Preparing…', bLink: 'PDF report', bReady: 'The report is ready.', bSend: 'Send to', bErr: 'The report could not be made. Please try again.', bNo: 'none',
      bAllO: 'Orders through tablets', bOf: 'Extra sales within them', bAvgO: '{a} on average', bWaitO: '{a} of it through the waiter', bPct: '{p}% of the order total', bNoP: 'none in this period', bWas: 'was {a} in {d}',
      bIns: 'When tablets worked as usual, guests ordered {a} a day through them on average. When they were off or barely on, {b}.', bInsD: 'Normal days: {n}. Days with tablets off or barely on: {m}.',
      bDay: 'By day', bWeek: 'By week', bHours: 'Tablet hours, total per day', bHoursW: 'Tablet hours, total per week', bLegO: 'all orders', bLegE: 'extra sales, exact', bLegS: 'extra sales, upper estimate', bLegL: 'tablets were off or barely on', bOffL: 'tablets off', bLowL: 'barely on',
      bNoTab: 'tablets were off', bTabs: 'switched on', bHr: 'tablet hours', bFut: 'not here yet', bNoD: 'no data', bBy: 'Where extra sales come from', bDishes: 'What guests add most', bShown: 'shown', bActs: 'tapped', bSold: 'ordered', bDemo: 'DEMO is not included in the total.',
      bMay: 'Possibly more, through the waiter', bMayUp: 'up to', bMayN: '{n} times', bMayD: 'The guest saw a promo or a dish and called the waiter, but did not order from the tablet. Only the till shows what they took, so this is not in the total. Counted as one portion each.', bMayC: 'possible', bHow1: { cart: 'was in the cart', open: 'opened the dish', advice: 'advised by the host', screen: 'was on screen' },
      bSrc: { slide: 'On-screen carousel', hint: '“Add to your order” suggestions', av: 'AI host advice', day: '“Dish of the day” section', promo: 'Promos from the menu', waiter: 'Through the waiter (confirmed)' },
      bAll: 'All figures and Excel', bDate: 'Day', bSlides: 'Carousel slides', bSlide: 'Slide', bTap: 'Tapped “Order”', bOff: 'not shown now', bOpen: 'Details',
      bHow: 'Each portion is counted once, by where the guest added the dish from. Cancelled and test orders are left out.', bSince: 'Exact counting since {d}.', bEstH: 'Earlier orders are an upper estimate: guests may have found some of these dishes in the menu themselves.', bEstA: 'This is an upper estimate: guests may have found some of these dishes in the menu themselves.',
    },
    th: {
      today: 'วันนี้', yesterday: 'เมื่อวาน', kM: 'เดือน', kW: 'สัปดาห์', kC: 'กำหนดเอง', soFar: 'เดือนนี้ยังไม่จบ', sinceD: 'ตั้งแต่ {d}', asOf: 'ถึง {d}',
      ordN: (n) => `${n.toLocaleString('en')} ออร์เดอร์`, porN: (n) => `${n.toLocaleString('en')} ที่`, noOrd: 'ไม่มีออร์เดอร์', noUps: 'ไม่มียอดขายเพิ่ม', from: 'จาก', to: 'ถึง', show: 'แสดง',
      allRest: 'ทุกร้าน', loading: 'กำลังคำนวณ…', csv: 'Excel', none: 'ไม่มีข้อมูลในช่วงนี้', prev: 'เทียบกับช่วงก่อน ({d})',
      summary: 'สรุป', orders: 'ออร์เดอร์', revenue: 'ยอดขายผ่านแท็บเล็ต', avg: 'ยอดเฉลี่ยต่อบิล', calls: 'เรียกพนักงาน', bills: 'ขอเช็คบิล',
      opens: 'โต๊ะที่เปิด', conversion: 'มีการสั่ง', reaction: 'ความเร็วพนักงาน', callMed: 'ตอบรับการเรียก (ปกติ)',
      callP90: 'ตอบรับการเรียก (ช้าสุด 10%)', orderMed: 'ยืนยันออร์เดอร์ (ปกติ)', orderP90: 'ยืนยันออร์เดอร์ (ช้าสุด 10%)',
      reminders: 'ต้องเตือนซ้ำ', kitchenMed: 'จากสั่งถึงครัว (ปกติ)', readyMed: 'ครัวทำอาหาร (ปกติ)', servedMed: 'จากยืนยันถึงเสิร์ฟ (ปกติ)', servedP90: 'เสิร์ฟ: 9 ใน 10 เร็วกว่า', servedNoKitchen: 'เสิร์ฟโดยครัวไม่ได้กด', redoN: 'ทำใหม่ (ลูกค้าส่งคืน)', gcancelN: 'แขกยกเลิกออเดอร์เอง', cancelledN: 'ยกเลิกออเดอร์ทั้งหมด (แขกและพนักงาน)', vlogHint: 'แตะ ▸ ที่การใช้โต๊ะ เพื่อดูออร์เดอร์และทุกการกระทำ', guestW: 'แขก', phoneW: 'จากมือถือ', tabletW: 'จากแท็บเล็ต', noKitchenW: 'ครัวไม่ได้กด', lg: { call_why: 'เหตุผลที่ยกเลิก', call: '🔔 เรียกพนักงาน', call_bill: '🧾 ขอเช็คบิล', call_ack: '«กำลังไป»', call_done: '«เรียบร้อย»', call_cancel: 'ยกเลิกการเรียกเอง', call_came: 'พนักงานมาแล้ว (กดบนแท็บเล็ต)', call_came_bill: 'นำบิลมาแล้ว (กดบนแท็บเล็ต)', remind: 'แจ้งเตือนพนักงาน', remind_order: 'แจ้งเตือน: ออเดอร์รอยืนยัน', remind_kitchen: 'แจ้งเตือน: ส่งเข้าครัว', forgotten: 'การเรียกถูกล้างเพราะหมดเวลา — ไม่มีคนตอบ', waited: 'รอ', order: 'ออร์เดอร์', order_void: 'ออร์เดอร์ (ยกเลิกภายหลัง)', order_ack: 'รับออร์เดอร์', order_edit: 'แก้ไข', order_kitchen: 'ส่งเข้าครัว', order_ready: 'ครัว: พร้อม', order_served: '🍽 เสิร์ฟแล้ว', order_redo: '🔁 ทำใหม่', order_cancel: '✕ ยกเลิกออร์เดอร์', order_reject: 'ปฏิเสธออร์เดอร์', order_gcancel: '✕ ยกเลิกออเดอร์เอง', order_till: '🧾 คีย์ออร์เดอร์ผ่านแคชเชียร์', call_sold1: 'พนักงาน: ลูกค้าสั่ง', call_sold0: 'พนักงาน: ไม่ได้สั่ง', saw: 'เห็น', order_remove: 'ลบ (ซ้ำ)', paid: 'ชำระแล้ว', close: 'ปิดโต๊ะ', undo: '↩ ยกเลิก' }, phoneOrders: 'สั่งจากมือถือ', unanswered: 'การเรียกที่ไม่มีคนรับ', staff: 'พนักงานและผู้จัดการ', name: 'ชื่อ',
      callsAcked: 'รับการเรียก', react: 'เวลาตอบรับ', ordersAcked: 'รับหรือเปิดออร์เดอร์', sum: 'ยอดรวม', paid: 'ปิดบิล',
      shiftH: 'ชั่วโมงเข้ากะ (ปุ่ม)', activeH: 'ชั่วโมงทำงาน (แรก–สุดท้าย)', days: 'วัน', tables: 'โต๊ะ', table: 'โต๊ะ',
      dishes: 'เมนู', upsellT: 'คำแนะนำเพิ่มเติม — แขกสั่งเพิ่มอะไร', upRule: 'คำแนะนำ', upShown: 'แสดง', upAdded: 'เพิ่ม', upConv: 'เพิ่ม, %', upNo: 'ปฏิเสธ', promoVars: 'ตัวเลือกโปรโมชัน — แขกเลือกอะไร', topQty: 'สั่งบ่อยที่สุด', topRev: 'ยอดขายสูงสุด', qty: 'จำนวน', dish: 'เมนู',
      dayDish: 'เมนูประจำวัน: จำนวนที่สั่ง', promoQty: 'โปรโมชัน: สั่ง', idle: 'ไม่มีใครสั่งในช่วงนี้', promos: 'โปรโมชัน',
      promo: 'โปรโมชัน', imps: 'แสดงผล', scans: 'สแกน QR', avatar: 'ผู้ช่วย AI', shows: 'ปรากฏบนจอ', talks: 'การสนทนา',
      recs: 'การแนะนำ', dishOpens: '“ดูเมนู”', adds: 'เพิ่มในออร์เดอร์', ordered: 'สั่งตามคำแนะนำ',
      upNetT: 'คำแนะนำในเครือข่าย — 30 วัน', upRev: 'ยอดขายจากคำแนะนำ', upNetHint: 'คำนวณทุกคืนจากการมาเยือนจริง (ไม่รวมทดสอบและ DEMO) ประเภทหมวดใช้เทียบร้านที่ตั้งชื่อหมวดต่างกัน', upNetRests: 'คำแนะนำ — ตามร้าน', upNetDist: 'คำแนะนำ — ตามพื้นที่', upNetPairs: 'อะไรได้ผลที่ไหน — คู่ประเภทหมวด', district: 'พื้นที่', upMode: 'โหมด', upm_smart: 'อัจฉริยะ', upm_manual: 'ตั้งเอง', upm_demo: 'สาธิต', upUplift: 'บิลเพิ่มขึ้น', upPer: 'ป๊อปอัปต่อการมาเยือน', upPair: 'กับ → แนะนำ', upTogether: 'สั่งคู่กัน', upBestDist: 'พื้นที่ที่ดีที่สุด', hours: 'รายชั่วโมง', weekdays: 'รายวันในสัปดาห์', langs: 'ภาษาของแขก', network: 'ร้านอาหาร', rest: 'ร้าน', devices: 'อุปกรณ์',
      uptime: 'ชั่วโมงออนไลน์ต่อวัน', offline: 'ออฟไลน์', crashes: 'ขัดข้อง', ads: 'โฆษณาภายนอก', advertiser: 'ผู้ลงโฆษณา',
      adName: 'ชื่อ', ctr: 'สแกนต่อการแสดง %', devicesT: 'อุปกรณ์', device: 'อุปกรณ์', place: 'โต๊ะ / ทางเข้า', now: 'ตอนนี้',
      hoursOn: 'ชั่วโมงออนไลน์', adImps: 'แสดงโฆษณา', adScans: 'สแกนโฆษณา', leads: 'คำขอ', online: 'ออนไลน์', offlineNow: 'ออฟไลน์', byRest: 'ตามร้าน: แสดง / สแกน / คำขอ', tts: 'เสียง ElevenLabs ตัวอักษร', sec: 'วิ', min: 'นาที',
      wd: ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'], hint: 'เวลาประเทศไทย ยอดขายนับเฉพาะออร์เดอร์ผ่านแท็บเล็ต',
      withTests: 'รวมข้อมูลทดสอบ', recalc: 'คำนวณใหม่', excluded: 'ไม่นับ (ทดสอบ)', visitsN: 'ครั้ง', ordersN: 'ออร์เดอร์',
      visits: 'บันทึกการใช้โต๊ะ', when: 'เวลา', test: 'ทดสอบ', allPeriod: 'ทั้งหมดในช่วงนี้', markAllQ: 'ทำเครื่องหมายทุกการใช้โต๊ะในช่วงนี้เป็นการทดสอบ ({n})? จะไม่นับในสถิติ', unmarkAllQ: 'ยกเลิกเครื่องหมายทดสอบทั้งหมดในช่วงนี้ ({n})? จะกลับมานับในสถิติ', partly: 'บางส่วน: {m} จาก {n}', errMissed: 'แขกรอพนักงานไม่ไหว', errCame: 'พนักงานมาแล้วแต่ไม่กดในแอป', errCameCol: 'มาโดยไม่กด «กำลังไป»', cameShort: '✅ พนักงานมาแล้ว ไม่ได้กด «กำลังไป»', cameFor: 'โต๊ะของ', why: { came: 'พนักงานมาแล้ว', waited: 'รอนานเกินไป', notneeded: 'ไม่ต้องการแล้ว', mistake: 'กดผิด' }, whyG: 'แขก', whyIs: 'เหตุผล', whyNone: 'ไม่ได้เลือกเหตุผล', whyOld: 'ไม่ได้ถามเหตุผล (ก่อนอัปเดต)', errMissedCol: 'แขกรอไม่ไหว', missWaiter: '🔔 เรียกพนักงาน', missBill: '🧾 ขอเช็คบิล', missWait: 'รอ', missRem: 'การแจ้งเตือน', missCancel: 'แขกยกเลิกเอง', missExpired: 'ล้างเพราะหมดเวลา', callsCol: 'การเรียก', callAnswer: 'ตอบ', callNoAnswer: 'ไม่มีคนตอบ', errTitle: 'ข้อผิดพลาดของกระบวนการ', errAll: 'ทุกร้าน', vAll: 'ทั้งหมด', vMoney: 'มียอดเงิน', vEmpty: 'ไม่มียอดเงิน', vCancel: 'มีข้อผิดพลาด', vTest: 'ทดสอบ', vByTime: 'ตามเวลา', vByColor: 'ตามสี', vOrder: 'เรียง', errHint: 'เป้าหมายคือศูนย์: ออเดอร์ของแขกไม่ควรถูกพนักงานยกเลิก และออเดอร์จริงไม่ควรถูกทำเครื่องหมายว่าทดสอบ แตะเพื่อดูแต่ละรายการ', errCancel: 'ออเดอร์แขกที่พนักงานยกเลิก', errMarked: 'ออเดอร์ที่ทำเครื่องหมายว่าทดสอบ', errCancelled: 'ยกเลิก', errRejected: 'ปฏิเสธ', errMarkedBy: 'ทำเครื่องหมายโดย', errStaffOrder: 'ออเดอร์พนักงาน', errCancelCol: 'ออเดอร์แขกที่ถูกยกเลิก', errMarkedCol: 'ทำเครื่องหมายทดสอบ', nowOn: 'อยู่ในกะตอนนี้', whyBefore: 'ข้อมูลเก่า', whyStaff: 'พนักงานทดสอบ',
      visitsHint: 'การใช้โต๊ะ: ตั้งแต่การเรียกหรือออร์เดอร์แรกจนถึง “ปิดโต๊ะ” ติ๊ก “ทดสอบ” เพื่อไม่นับในสถิติ',
      manager: 'ผู้จัดการ', waiter: 'พนักงาน',
      bT: 'ออร์เดอร์และยอดขายเพิ่ม', bSub: 'สิ่งที่แขกสั่งผ่านแท็บเล็ต', bCol: 'ยอดขายเพิ่ม', bUps: 'ยอดขายเพิ่ม', bUpTo: 'ไม่เกิน', bFull: 'เต็มจอ', bClose: 'ปิด', bEstW: 'ประมาณ',
      bSave: 'ดาวน์โหลด PDF', bMake: 'กำลังเตรียม…', bLink: 'รายงาน PDF', bReady: 'รายงานพร้อมแล้ว', bSend: 'ส่งไปที่', bErr: 'สร้างรายงานไม่สำเร็จ ลองอีกครั้ง', bNo: 'ไม่มี',
      bAllO: 'ออร์เดอร์ผ่านแท็บเล็ต', bOf: 'ในจำนวนนี้เป็นยอดขายเพิ่ม', bAvgO: 'เฉลี่ย {a}', bWaitO: 'รวม {a} ผ่านพนักงาน', bPct: '{p}% ของยอดออร์เดอร์', bNoP: 'ไม่มีในช่วงนี้', bWas: 'ก่อนหน้า {a} ใน {d}',
      bIns: 'เมื่อแท็บเล็ตทำงานตามปกติ แขกสั่งผ่านแท็บเล็ตเฉลี่ยวันละ {a} เมื่อปิดหรือเปิดแค่ช่วงสั้น ๆ เหลือวันละ {b}', bInsD: 'วันปกติ {n} วัน วันที่แท็บเล็ตปิดหรือเปิดน้อย {m} วัน',
      bDay: 'รายวัน', bWeek: 'รายสัปดาห์', bHours: 'ชั่วโมงทำงานของแท็บเล็ต รวมต่อวัน', bHoursW: 'ชั่วโมงทำงานของแท็บเล็ต รวมต่อสัปดาห์', bLegO: 'ออร์เดอร์ทั้งหมด', bLegE: 'ยอดขายเพิ่ม แน่นอน', bLegS: 'ยอดขายเพิ่ม ประมาณการสูงสุด', bLegL: 'แท็บเล็ตปิดหรือเปิดน้อย', bOffL: 'แท็บเล็ตปิด', bLowL: 'เปิดน้อย',
      bNoTab: 'ไม่ได้เปิดแท็บเล็ต', bTabs: 'เปิดอยู่', bHr: 'ชม. ทำงานของแท็บเล็ต', bFut: 'ยังไม่ถึง', bNoD: 'ไม่มีข้อมูล', bBy: 'ยอดขายเพิ่มมาจากไหน', bDishes: 'เมนูที่แขกสั่งเพิ่มบ่อย', bShown: 'แสดง', bActs: 'แตะ', bSold: 'สั่ง', bDemo: 'ยอดรวมไม่นับ DEMO',
      bMay: 'อาจมีเพิ่มผ่านพนักงาน', bMayUp: 'อีกไม่เกิน', bMayN: '{n} ครั้ง', bMayD: 'ลูกค้าเห็นโปรโมชันหรือเมนูแล้วเรียกพนักงาน แต่ไม่ได้สั่งจากแท็บเล็ต สิ่งที่สั่งจริงมีแค่ในเครื่องแคชเชียร์ จึงไม่รวมในยอดด้านบน คิดครั้งละหนึ่งที่', bMayC: 'อาจเพิ่ม', bHow1: { cart: 'อยู่ในตะกร้า', open: 'เปิดดูเมนู', advice: 'ผู้ช่วยแนะนำ', screen: 'อยู่บนหน้าจอ' },
      bSrc: { slide: 'สไลด์บนหน้าจอ', hint: 'คำแนะนำ “สั่งเพิ่ม”', av: 'คำแนะนำจากผู้ช่วย AI', day: 'หมวด “เมนูประจำวัน”', promo: 'โปรโมชันจากเมนู', waiter: 'ผ่านพนักงาน (ยืนยันแล้ว)' },
      bAll: 'ตัวเลขทั้งหมดและ Excel', bDate: 'วัน', bSlides: 'สไลด์', bSlide: 'สไลด์', bTap: 'แตะ “สั่ง”', bOff: 'ตอนนี้ไม่แสดง', bOpen: 'รายละเอียด',
      bHow: 'แต่ละที่นับครั้งเดียว ตามจุดที่แขกกดเพิ่มเมนู ไม่รวมออร์เดอร์ที่ยกเลิกและออร์เดอร์ทดสอบ', bSince: 'นับแบบละเอียดตั้งแต่ {d}', bEstH: 'ออร์เดอร์ก่อนหน้านั้นเป็นประมาณการสูงสุด บางเมนูแขกอาจหาเจอเองในเมนู', bEstA: 'ตัวเลขนี้เป็นประมาณการสูงสุด บางเมนูแขกอาจหาเจอเองในเมนู',
    },
  };
  const ICON = {
    pdf: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v8M4.5 7 8 10.5 11.5 7M2.5 13.5h11"/></svg>',
    wa: '<svg width="17" height="17" viewBox="0 0 17 17" fill="#1a8f4a" aria-hidden="true"><path d="M8.5 1a7.4 7.4 0 0 0-6.3 11.2L1.2 16l3.9-1A7.4 7.4 0 1 0 8.5 1z"/></svg>',
    tg: '<svg width="17" height="17" viewBox="0 0 17 17" fill="#2288c9" aria-hidden="true"><path d="M1 8.2 16 2l-2.6 13-4.5-3.4-2.2 2.3-.4-4.1z"/></svg>',
    full: '<svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M1.5 5V1.5H5M10 1.5h3.5V5M13.5 10v3.5H10M5 13.5H1.5V10"/></svg>',
  };
  const TZ = 7 * 3600e3;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const money = (n) => `฿${Math.round(n || 0).toLocaleString('en')}`;
  // Начало тайского дня (в мс), d — смещение в днях от сегодня
  const dayStart = (d = 0) => { const n = new Date(Date.now() + TZ); return Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + d) - TZ; };
  const isoTh = (ts) => new Date(ts + TZ).toISOString().slice(0, 10);
  const fromIso = (s) => Date.parse(`${s}T00:00:00Z`) - TZ;

  function mount(el, opt) {
    const t = L[opt.lang] || L.en;
    const dur = (ms) => (ms == null ? '—' : ms < 60000 ? `${Math.round(ms / 1000)} ${t.sec}` : `${Math.floor(ms / 60000)} ${t.min} ${String(Math.round((ms % 60000) / 1000)).padStart(2, '0')} ${t.sec}`);
    const st = { r: '' };
    const tables = {};

    // Таблица с выгрузкой в CSV (Excel открывает файл с «;» и BOM без вопросов)
    function table(id, title, cols, rows) {
      tables[id] = { title, cols, rows };
      if (!rows.length) return `<h3>${esc(title)}</h3><p class="js-none">${t.none}</p>`;
      return `<div class="js-th"><h3>${esc(title)}</h3><button data-csv="${id}">⬇ ${t.csv}</button></div>
        <div class="js-wrap"><table class="js-tbl"><thead><tr>${cols.map((c) => `<th>${esc(c[0])}</th>`).join('')}</tr></thead><tbody>${rows.map((r) =>
          `<tr>${cols.map((c) => `<td data-l="${esc(c[0])}">${c[2] ? c[2](r[c[1]], r) : esc(r[c[1]] ?? '—')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }
    function csv(id) {
      const tb = tables[id];
      const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const text = [tb.cols.map((c) => cell(c[0])).join(';'), ...tb.rows.map((r) => tb.cols.map((c) => cell(c[3] ? c[3](r[c[1]], r) : r[c[1]])).join(';'))].join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv' }));
      a.download = `${tb.title} ${isoTh(st.from)}_${isoTh(st.to - 1)}.csv`;
      a.click();
    }
    const delta = (cur, prev) => {
      if (prev == null || cur == null || !prev) return '';
      const p = Math.round(((cur - prev) / prev) * 100);
      return p ? `<small class="${p > 0 ? 'js-up' : 'js-down'}">${p > 0 ? '▲' : '▼'} ${Math.abs(p)}%</small>` : '';
    };
    const card = (label, value, extra = '') => `<div class="js-card"><span>${esc(label)}</span><b>${value}</b>${extra}</div>`;
    const bars = (title, values, labels) => {
      const max = Math.max(1, ...values);
      return `<div class="js-chart"><h4>${esc(title)}</h4><div class="js-bars">${values.map((v, i) =>
        `<div title="${esc(labels[i])}: ${v}"><i style="height:${Math.round((v / max) * 100)}%"></i><span>${esc(labels[i])}</span></div>`).join('')}</div></div>`;
    };
    const durCsv = (v) => (v == null ? '' : Math.round(v / 1000));

    function summaryHtml(s, p, re, cmp) {
      return `<h3>${t.summary}</h3><div class="js-cards">
        ${card(t.orders, s.orders, delta(s.orders, p?.orders))}${card(t.revenue, money(s.revenue), delta(s.revenue, p?.revenue))}
        ${card(t.avg, money(s.avg), delta(s.avg, p?.avg))}${card(t.calls, s.calls, delta(s.calls, p?.calls))}${card(t.bills, s.bills)}
        ${card(t.opens, s.opens, delta(s.opens, p?.opens))}${card(t.conversion, s.conversion == null ? '—' : `${s.conversion}%`)}
        ${s.phoneOrders ? card(t.phoneOrders, s.phoneOrders) : ''}</div>
        <p class="js-hint">${t.hint} ${p && cmp ? `▲▼ — ${fill(t.prev, { d: nameOf(isoTh(cmp.from), isoTh(cmp.to - 1)) })}` : ''}</p>
        <h3>${t.reaction}</h3><div class="js-cards">${card(t.callMed, dur(re.callMed))}${card(t.callP90, dur(re.callP90))}
        ${card(t.orderMed, dur(re.orderMed))}${card(t.orderP90, dur(re.orderP90))}${re.kitchenMed != null ? card(t.kitchenMed, dur(re.kitchenMed)) : ''}
        ${re.readyMed != null ? card(t.readyMed, dur(re.readyMed)) : ''}${re.servedMed != null ? card(t.servedMed, dur(re.servedMed)) + card(t.servedP90, dur(re.servedP90)) : ''}
        ${re.servedNoKitchen ? card(t.servedNoKitchen, re.servedNoKitchen) : ''}${re.redo ? card(t.redoN, re.redo) : ''}
        ${re.cancelled ? card(t.cancelledN, `${re.cancelled} · ${money(re.cancelledSum)}`) : ''}${re.gcancel ? card(t.gcancelN, `${re.gcancel} · ${money(re.gcancelSum)}`) : ''}${card(t.reminders, re.reminders)}${card(t.unanswered, re.unanswered)}</div>`;
    }
    function timeHtml(d) {
      const langs = Object.entries(d.langs || {}).sort((a, b) => b[1] - a[1]);
      return `<div class="js-charts">${bars(`${t.hours}: ${t.orders}`, d.hours.orders, d.hours.orders.map((_, i) => String(i)))}
        ${bars(`${t.hours}: ${t.calls}`, d.hours.calls, d.hours.calls.map((_, i) => String(i)))}
        ${bars(`${t.weekdays}: ${t.orders}`, d.weekdays.orders, t.wd)}
        </div>${langs.length ? `<h3>${t.langs}</h3><div class="js-cards">${langs.map(([l, n]) =>
          card(l.toUpperCase(), `${Math.round((n / langs.reduce((s, x) => s + x[1], 0)) * 100)}%`, `<small>${n}</small>`)).join('')}</div>` : ''}`;
    }
    function avatarHtml(a) {
      return `<h3>${t.avatar}</h3><div class="js-cards">${card(t.shows, a.shows)}${card(t.talks, a.talks)}${card(t.recs, a.recs)}
        ${card(t.dishOpens, a.dishOpens)}${card(t.adds, a.adds)}${card(t.ordered, a.ordered)}</div>`;
    }
    // ---------- Период: месяц (основной вид), неделя, свои даты, сегодня, вчера. a и b — первый и последний день включительно
    const D0 = (d) => Date.parse(`${d}T00:00:00Z`), addD = (d, n) => new Date(D0(d) + n * 864e5).toISOString().slice(0, 10);
    const today = () => isoTh(Date.now()), monday = (d) => addD(d, -((new Date(D0(d)).getUTCDay() + 6) % 7));
    const nextM = (m) => addD(`${m}-28`, 7).slice(0, 7), mEnd = (m) => addD(`${nextM(m)}-01`, -1);
    const intl = (d, o) => new Intl.DateTimeFormat({ ru: 'ru', th: 'th-TH-u-ca-gregory' }[opt.lang] || 'en-GB', { timeZone: 'UTC', ...o }).format(D0(d));
    const mon = (d) => (t.mg ? t.mg[Number(d.slice(5, 7)) - 1] : intl(d, { month: 'short' }));
    const monthName = (m) => `${intl(`${m}-01`, { month: 'long' })} ${m.slice(0, 4)}`, cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
    const yr = (d) => (d.slice(0, 4) === today().slice(0, 4) ? '' : ` ${d.slice(0, 4)}`), dm = (d) => `${Number(d.slice(8))} ${mon(d)}`, dmFull = (d) => dm(d) + yr(d);
    const span2 = (a, b) => (a === b ? dmFull(a) : a.slice(0, 7) === b.slice(0, 7) ? `${Number(a.slice(8))}–${dmFull(b)}` : `${a.slice(0, 4) === b.slice(0, 4) ? dm(a) : dmFull(a)} – ${dmFull(b)}`);
    const nameOf = (a, b) => (a.slice(8) === '01' && b === mEnd(a.slice(0, 7)) ? monthName(a.slice(0, 7)) : span2(a, b));
    function setPeriod(kind, a, b) {
      const n = today();
      if (!a) [a, b] = kind === 'm' ? [`${n.slice(0, 7)}-01`, mEnd(n.slice(0, 7))] : kind === 'w' ? [monday(n), addD(monday(n), 6)] : [n, n];
      if (b < a) [a, b] = [b, a];
      Object.assign(st, { kind, a, b, from: fromIso(a), to: Math.max(fromIso(a) + 864e5, Math.min(fromIso(b) + 864e5, dayStart(1))) });
    }
    const period = () => nameOf(st.a, st.b);
    // месяц или неделя ещё идут: «декабрь 2026, по 27 дек»
    const periodFull = () => (st.b > today() && st.a < today() ? `${period()}, ${fill(t.asOf, { d: dm(today()) })}` : period());
    const preset = (k) => { const n = today(), last = st.b > n ? n : st.b;
      if (k === 'm') setPeriod('m', `${last.slice(0, 7)}-01`, mEnd(last.slice(0, 7)));
      else if (k === 'w') setPeriod('w', monday(last), addD(monday(last), 6));
      else if (k === 'c') setPeriod('c', st.a, last < st.a ? st.a : last);
      else setPeriod(k, k === 't' ? n : addD(n, -1), k === 't' ? n : addD(n, -1)); };
    setPeriod('m');
    // суммы по дням за год: из них складываются плитки; у выбранной плитки — те же цифры, что в отчёте ниже
    let per = null, perKey = '', cur = null;
    const perSum = (a, b) => { const x = { o: 0, g: 0, on: 0, est: 0 }; for (const d of Object.keys(per.days)) if (d >= a && d <= b) { const v = per.days[d]; x.o += v[0]; x.g += v[1]; x.on += v[2]; x.est += v[3]; } return x; };
    function tilesHtml() {
      if (st.kind !== 'm' && st.kind !== 'w') return '';
      if (!per) return '<div class="js-tiles js-tw"></div>';
      const n = today(), l = [];
      if (st.kind === 'm') for (let m = per.first.slice(0, 7); m <= n.slice(0, 7); m = nextM(m)) l.push([`${m}-01`, mEnd(m), cap(monthName(m)), m === n.slice(0, 7) ? t.soFar : `${m}-01` < per.first && m === per.first.slice(0, 7) ? fill(t.sinceD, { d: dm(per.first) }) : '']);
      else for (let w = monday(per.first); w <= n; w = addD(w, 7)) l.push([w, addD(w, 6), span2(w, addD(w, 6)), '']);
      return `<div class="js-tiles js-t-${st.kind}">${l.slice(-12).map(([a, b, name, note]) => { const on = a === st.a, x = (on && cur) || perSum(a, b), u = x.on + x.est;
        return `<button data-tile="${a}|${b}" class="${on ? 'on' : ''}" aria-pressed="${on}"><b>${esc(name)}</b><span>${x.o ? `${money(x.g)} · ${t.ordN(x.o)}` : t.noOrd}</span><small>${u ? `${t.bUps} ${x.est ? `${t.bUpTo} ` : ''}${money(u)}` : t.noUps}</small>${note ? `<span>${esc(note)}</span>` : ''}</button>`; }).join('')}</div>`;
    }
    const periodHtml = () => `<div class="js-seg" role="group">${[['m', t.kM], ['w', t.kW], ['c', t.kC]].map(([k, n]) => `<button data-kind="${k}" class="${st.kind === k ? 'on' : ''}" aria-pressed="${st.kind === k}">${n}</button>`).join('')}</div>
      <div class="js-seg" role="group">${[['t', t.today], ['y', t.yesterday]].map(([k, n]) => `<button data-kind="${k}" class="${st.kind === k ? 'on' : ''}" aria-pressed="${st.kind === k}">${n}</button>`).join('')}</div>
      ${st.kind === 'c' ? `<span class="js-own"><label>${t.from} <input type="date" data-df="1" value="${st.a}" max="${today()}"></label><label>${t.to} <input type="date" data-dt="1" value="${st.b}" max="${today()}"></label><button data-go="1">${t.show}</button></span>` : ''}`;

    // ---------- Заказы и допродажи: отчёт, который можно показать владельцу. Сверху — сумма всех заказов и допродажи в ней, ниже —
    // график: столбик дня — все заказы, цветная часть внизу — допродажи (точный учёт ярче, оценка светлее), под ним на той же шкале
    // дат — часы работы планшетов: видно, что без планшетов заказов нет
    const BC = { on: '#257de0', est: '#84b9f3', rest: '#46515f', tab: '#b9b0a7', low: '#fdebdf', grid: '#ece7e1', axis: '#cfc7be', ink: '#1f1a17', mute: '#6d635b', up: '#1a7f37', down: '#c62828' };
    let boosts = [], report = null, over = null, weeksOn = false;
    const fill = (x, o) => x.replace(/\{(\w)\}/g, (m, k) => o[k]);
    const num = (v) => (v == null ? '—' : Number(v).toLocaleString('en')), raw = (v) => v ?? '', pct = (v) => (t.comma ? v.toFixed(1).replace('.', ',') : v.toFixed(1));
    const dmy = (ts) => new Date(ts + TZ).toISOString().slice(0, 10).split('-').reverse().join('.'), dm2 = (d) => `${d.slice(8, 10)}.${d.slice(5, 7)}`;
    const about = (sum, est) => (est ? `<small>${t.bUpTo}</small> ` : '') + money(sum), upTo = (x) => `${x.est ? `${t.bUpTo} ` : ''}${money(x.on + x.est)}`;
    // цифры отчёта: g — все заказы гостей, on и est — допродажи точно и оценкой, wait — заказали через официанта
    const totals = (b) => ({ g: b.base, o: b.orders, on: b.total.revenue, est: b.total.est, q: b.total.qty + b.total.estQty, wait: b.rows.find((x) => x.k === 'waiter')?.revenue || 0, prev: b.prev });
    const netTotals = (l, cmp) => l.filter((x) => !x.demo).reduce((a, { boost: b }) => { a.g += b.base; a.o += b.orders; a.on += b.sum; a.est += b.est; a.q += b.n + b.estN; a.wait += b.wait; if (a.prev && b.prev) for (const k of ['base', 'sum', 'est']) a.prev[k] += b.prev[k]; return a; },
      { g: 0, o: 0, on: 0, est: 0, q: 0, wait: 0, prev: cmp ? { base: 0, sum: 0, est: 0 } : null });
    // к прошлому такому же периоду: только если он учтён целиком (решает сервер), и всегда — сколько было и за какие дни
    const against = (now, was) => (!was || !report.cmp ? null : { up: now >= was, s: `${now === was ? '=' : now > was ? '▲' : '▼'} ${Math.abs(Math.round(((now - was) / was) * 100))}% · ${fill(t.bWas, { a: money(was), d: nameOf(isoTh(report.cmp.from), isoTh(report.cmp.to - 1)) })}` });
    const cmpAll = (x) => against(x.g, x.prev?.base), cmpUps = (x) => (x.prev && !!x.on === !!x.prev.sum && !!x.est === !!x.prev.est ? against(x.on + x.est, x.prev.sum + x.prev.est) : null);
    const cmpHtml = (c) => (c ? `<i class="jb-d ${c.up ? 'js-up' : 'js-down'}">${esc(c.s)}</i>` : '');
    const subAll = (x) => (x.o ? `${t.ordN(x.o)}, ${fill(t.bAvgO, { a: money((x.g - x.wait) / x.o) })}${x.wait ? `, ${fill(t.bWaitO, { a: money(x.wait) })}` : ''}` : t.noOrd);
    const subUps = (x) => (x.on + x.est ? `${fill(t.bPct, { p: pct((100 * (x.on + x.est)) / (x.g || 1)) })}, ${t.porN(x.q)}` : t.bNoP);
    const heroes = (x) => `<div class="jb-sum"><div><span>${t.bAllO}</span><b class="jb-big">${money(x.g)}</b><em>${subAll(x)}</em>${cmpHtml(cmpAll(x))}</div><div><span>${t.bOf}</span><b class="jb-big">${about(x.on + x.est, x.est)}</b><em>${subUps(x)}</em>${cmpHtml(cmpUps(x))}</div></div>
      ${x.g ? `<div class="jb-part">${[[x.on, BC.on], [x.est, BC.est]].filter((s) => s[0]).map(([v, c]) => `<i style="width:${(100 * v) / x.g}%;background:${c}"></i>`).join('')}<i style="flex:1;background:${BC.rest}"></i></div>` : ''}`;
    const legend = (x, low) => [[BC.rest, t.bLegO], x.on && [BC.on, x.est ? t.bLegE : t.bUps], x.est && [BC.est, t.bLegS], low && [BC.low, t.bLegL]].filter(Boolean);
    const legHtml = (l) => `<div class="jb-leg">${l.map(([c, n]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}</div>`;
    const insight = (D) => (D.low.days >= 2 && D.full.days >= 3 && D.full.avg > D.low.avg * 1.3 ? [fill(t.bIns, { a: money(D.full.avg), b: money(D.low.avg) }), fill(t.bInsD, { n: D.full.days, m: D.low.days })] : null);
    const noteText = (x, since) => [t.bHow, x.est ? (since ? `${fill(t.bSince, { d: dmy(since) })} ${t.bEstH}` : t.bEstA) : ''].filter(Boolean).join(' ');
    const rowsOf = (b) => b.rows.filter((x) => x.revenue + x.est || x.qty + x.estQty || x.shown).sort((a, c) => c.revenue + c.est - a.revenue - a.est);
    const rowSub = (x) => [x.shown ? `${t.bShown} ${num(x.shown)}` : '', x.acts ? `${t.bActs} ${num(x.acts)}` : '', `${t.bSold} ${t.porN(x.qty + x.estQty)}`].filter(Boolean).join(' → ');
    const dishSub = (x) => `${t.porN(x.qty + x.estQty)} · ${t.bSrc[x.k] || x.k}`;
    const headHtml = (name, full) => `<div class="jb-head"><div><h3>${t.bT}${name ? ` · ${esc(name)}` : ''}</h3><p>${t.bSub} · ${esc(periodFull())}</p></div>
      <div class="jb-btns"><button class="jb-pdf" data-bpdf="1">${ICON.pdf}${t.bSave}</button><button data-bsend="wa">${ICON.wa}WhatsApp</button><button data-bsend="tg">${ICON.tg}Telegram</button>${full ? `<button data-bclose="1">✕ ${t.bClose}</button>` : `<button data-bfull="1">${ICON.full}${t.bFull}</button>`}</div></div>${full ? `<div class="js-ctl">${periodHtml()}</div>${tilesHtml()}` : ''}`;
    // дни периода целиком: до начала работы и будущие дни месяца — пустые
    const allDays = (list) => { const m = new Map(list.map((x) => [x.d, x])), n = today(), o = []; for (let d = st.a; d <= st.b; d = addD(d, 1)) o.push(m.get(d) || { d, none: d > n ? t.bFut : t.bNoD, orders: 0, guest: 0, sum: 0, est: 0, hours: 0 }); return o; };
    const byWeeks = (l) => { const g = {}; for (const x of l) { const y = (g[monday(x.d)] ??= { d: x.d, sum: 0, est: 0, orders: 0, guest: 0, hours: 0, none: x.none }); y.to = x.d; for (const f of ['sum', 'est', 'orders', 'guest', 'hours']) y[f] += x[f]; if (!x.none) y.none = ''; } return Object.values(g); };
    const hbar = (v, est, max) => `<div class="jb-hb">${v ? `<i style="width:${(v / max) * 100}%;background:${BC.on}"></i>` : ''}${est ? `<i style="width:${(est / max) * 100}%;background:${BC.est}"></i>` : ''}</div>`;
    function boostHtml(b, name, full) {
      if (!b) return '';
      const x = totals(b), days = st.a === st.b ? [] : allDays(b.days.list), long = days.length > 13, weeks = long && weeksOn, I = insight(b.days), rows = rowsOf(b), dish = b.dishes.slice(0, Math.max(5, rows.length));
      const mr = Math.max(1, ...rows.map((y) => y.revenue + y.est)), md = Math.max(1, ...dish.map((y) => y.revenue + y.est));
      const line = (l, y, m, sub) => `<div class="jb-row"><div class="jb-rl"><span>${esc(l)}</span><b>${money(y.revenue + y.est)}</b></div>${hbar(y.revenue, y.est, m)}<small>${esc(sub)}</small></div>`;
      const chart = days.length && x.o ? `<div class="jb-ch"><h4>${weeks ? t.bWeek : t.bDay}, ฿</h4>${long ? `<div class="js-seg"><button data-wk="0" class="${weeks ? '' : 'on'}">${t.bDay}</button><button data-wk="1" class="${weeks ? 'on' : ''}">${t.bWeek}</button></div>` : ''}</div>${legHtml(legend(x, !weeks && days.some((d) => d.low)))}
        <div class="jb-plot" data-jb="${boosts.push({ days, weeks }) - 1}" tabindex="0" role="img" aria-label="${esc(`${t.bT}, ${period()}: ${money(x.g)}`)}"></div>` : '';
      const pan = x.q ? `<div class="jb-two"><div class="jb-box"><h4>${t.bBy}</h4>${rows.map((y) => line(t.bSrc[y.k] || y.k, y, mr, rowSub(y))).join('')}</div>
        <div class="jb-box"><h4>${t.bDishes}</h4>${dish.map((y) => line(y.name, y, md, dishSub(y))).join('')}</div></div>` : '';
      const M = b.maybe, may = M?.n ? `<div class="jb-may"><div class="jb-mh"><h4>${t.bMay}</h4><b>${M.sum ? `<small>${t.bMayUp}</small> ${money(M.sum)}` : fill(t.bMayN, { n: num(M.n) })}</b></div><p>${t.bMayD}</p><ul>${M.dishes.slice(0, full ? 3 : 6).map((y) =>
        `<li><span>${esc(y.name)}</span><small>${Object.keys(t.bHow1).filter((k) => y.how[k]).map((k) => `${t.bHow1[k]}${y.n > 1 ? ` ${num(y.how[k])}` : ''}`).join(', ')}</small><b>${y.n > 1 ? `${num(y.n)} × ` : ''}${y.sum ? money(Math.round(y.sum / y.n)) : '—'}</b></li>`).join('')}</ul></div>` : '';
      const all = full ? '' : `<details class="js-ex"><summary>${t.bAll}</summary>`
        + table('boostD', t.bDay, [[t.bDate, 'd', (v) => esc(v.split('-').reverse().join('.')), (v) => v], [t.orders, 'orders'], [t.revenue, 'guest', money, (v) => v], [t.bCol, 'sum', (v, r) => money(v + r.est), (v, r) => v + r.est], [t.bEstW, 'est', money, (v) => v], ...(M?.sum ? [[t.bMayC, 'may', (v) => (v ? money(v) : '—'), (v) => v || 0]] : []), [t.qty, 'qty'], [t.hoursOn, 'hours'], [t.devices, 'tabs']], [...b.days.list].reverse())
        + (b.slides.length ? table('boostSl', t.bSlides, [[t.bSlide, 'name', (v, r) => `${esc(v)}${r.on ? '' : ` <small class="js-hint">(${t.bOff})</small>`}`, (v) => v], [t.imps, 'imps', num, raw], [t.bTap, 'taps'], [t.qty, 'qty'], [t.sum, 'revenue', money, (v) => v]], b.slides) : '')
        + (b.dishes.length ? table('boostDi', t.bDishes, [[t.dish, 'name'], [t.bBy, 'k', (v) => esc(t.bSrc[v] || v), (v) => t.bSrc[v] || v], [t.qty, 'qty', (v, r) => v + r.estQty, (v, r) => v + r.estQty], [t.sum, 'revenue', (v, r) => money(v + r.est), (v, r) => v + r.est]], b.dishes) : '') + '</details>';
      return `<section class="jb">${headHtml(name, full)}${heroes(x)}${I ? `<div class="jb-ins"><b>${I[0]}</b><span>${I[1]}</span></div>` : ''}${chart}${pan}${may}<p class="jb-note">${noteText(x, b.since)}</p>${all}</section>`;
    }
    // Все рестораны (портал): общая сумма, у каждого — своя и маленький график в общем масштабе; по нажатию — подробный отчёт
    const netList = (list) => list.filter((x) => x.boost && (x.boost.base || x.boost.days.some((d) => d.h))).sort((a, b) => !!a.demo - !!b.demo || b.boost.base - a.boost.base);
    const miniDays = (b) => allDays(b.days.map((d) => ({ d: d.d, guest: d.g, sum: d.s || 0, est: d.e || 0, low: d.low })));
    function boostNetHtml(list, full) {
      const l = netList(list), x = netTotals(l, report.cmp), max = Math.max(1, ...l.flatMap((r) => r.boost.days.map((d) => d.g)));
      return `<section class="jb">${headHtml(t.allRest, full)}${heroes(x)}${l.length ? `<div class="jb-net">${l.map(({ id, name, boost: b }) => `<button class="jb-card" data-brest="${esc(id)}"><span class="jb-cn">${esc(name)}</span><b>${money(b.base)}</b><small>${t.ordN(b.orders)}</small><em>${b.sum + b.est ? `${t.bUps} ${b.est ? `${t.bUpTo} ` : ''}${money(b.sum + b.est)}${b.share == null ? '' : `, ${pct(b.share)}%`}` : t.noUps}</em>${b.may ? `<small>${t.bMayC}: +${money(b.may)}</small>` : ''}
          ${st.a === st.b ? '' : `<div class="jb-mini" data-jb="${boosts.push({ mini: miniDays(b), max }) - 1}"></div>`}<em class="jb-go">${t.bOpen} →</em></button>`).join('')}</div>${st.a === st.b ? '' : legHtml(legend(x, l.some((r) => r.boost.days.some((d) => d.low))))}` : ''}
        <p class="jb-note">${noteText(x, 0)}${l.some((r) => r.demo) ? ` ${t.bDemo}` : ''}</p></section>`;
    }
    const reportHtml = (full) => (report.net ? boostNetHtml(report.net, full) : boostHtml(report.boost, report.name, full));

    const col = (x, y, w, h, c) => { const r = Math.min(4, w / 2, h); return h > 0 ? `<path fill="${c}" d="M${x} ${y + h}V${y + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${y + h}z"/>` : ''; };
    const lowRuns = (l) => { const out = []; l.forEach((x, i) => { if (!x.low) return; const p = out[out.length - 1]; if (p && p[1] === i - 1) p[1] = i; else out.push([i, i]); }); return out; };
    // столбик дня: снизу допродажи, над ними остальные заказы
    const stack = (x, cx, w, y0, k) => { const seg = [[x.sum, BC.on], [x.est, BC.est], [Math.max(0, x.guest - x.sum - x.est), BC.rest]].filter((s) => s[0] > 0); let y = y0; return seg.map(([v, c], i) => { const h = Math.max(1.5, v * k), top = i === seg.length - 1, s = top ? col(cx, y - h, w, h, c) : `<rect x="${cx}" y="${y - h}" width="${w}" height="${h}" fill="${c}"/>`; y -= h + 2; return s; }).join(''); };
    function miniSvg(l, max, W, H) {
      const bw = W / l.length, w = Math.max(1.5, Math.min(H / 4, bw - 2));
      return `${lowRuns(l).map(([a, b]) => `<rect x="${a * bw}" width="${(b - a + 1) * bw}" height="${H}" fill="${BC.low}"/>`).join('')}<line x2="${W}" y1="${H - .5}" y2="${H - .5}" stroke="${BC.axis}"/>${l.map((x, i) => stack(x, i * bw + (bw - w) / 2, w, H - 1, (H - 10) / max)).join('')}`;
    }
    // график для экрана и для PDF: W — ширина, H1 — высота столбиков, fs — размер подписей
    function plotSvg(days, weeks, W, H1, fs) {
      const l = weeks ? byWeeks(days) : days, tx = (x, y, v, a = 'middle', c = BC.mute, e = '') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}" font-size="${fs}" ${e}>${v}</text>`;
      const step = (m, n) => { const q = Math.max(m, 1) / n, p = 10 ** Math.floor(Math.log10(q)); return [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => k >= q); };
      const mx = Math.max(...l.map((x) => x.guest)), s1 = Math.max(step(mx, 4), 50), top = Math.max(s1, Math.ceil(mx / s1) * s1), hm = Math.max(1, ...l.map((x) => x.hours)), p2 = 10 ** Math.floor(Math.log10(hm)), t2 = [1, 1.2, 1.5, 2, 3, 4, 5, 6, 8, 10].map((k) => k * p2).find((k) => k >= hm);
      const L = Math.ceil(num(top).length * fs * .58) + 12, R = 4, T0 = fs * 2, H2 = l.some((x) => x.hours) ? Math.round(H1 * .28) : 0, G = fs * 3.8, y0 = T0 + H1, y2 = y0 + (H2 ? G + H2 : 0), H = Math.ceil(y2 + fs * 2), bw = (W - L - R) / l.length, w = Math.max(2, Math.min(weeks ? fs * 5.4 : fs * 2.2, bw - Math.min(3, bw / 3))), X = (i) => L + i * bw;
      let o = '';
      if (!weeks) for (const [a, b] of lowRuns(l)) {
        const rw = (b - a + 1) * bw, off = l.slice(a, b + 1).filter((x) => x.hours < 1).length * 2 > b - a + 1, lab = off ? t.bOffL : t.bLowL;
        o += `<rect x="${X(a)}" y="${T0 - fs * 1.6}" width="${rw}" height="${y2 - T0 + fs * 1.6}" fill="${BC.low}"/>`;
        if (rw > lab.length * fs * .57 + 4) o += tx(X(a) + rw / 2, T0 - fs * .5, esc(lab), 'middle', '#8a4b22');
      }
      const rule = (y, v) => `<line x1="${L}" x2="${W - R}" y1="${Math.round(y) + .5}" y2="${Math.round(y) + .5}" stroke="${v ? BC.grid : BC.axis}"/>` + tx(L - 8, y + fs * .35, num(v), 'end');
      for (let v = 0; v <= top + 1e-6; v += s1) o += rule(y0 - (v / top) * H1, v);
      l.forEach((x, i) => { o += stack(x, X(i) + (bw - w) / 2, w, y0, H1 / top); });
      if (H2) {
        o += tx(L, y2 - H2 - fs * .8, esc(weeks ? t.bHoursW : t.bHours), 'start', BC.ink, 'font-weight="600"');
        for (const v of [0, t2]) o += rule(y2 - (v / t2) * H2, v);
        l.forEach((x, i) => { const h = (x.hours / t2) * H2; o += col(X(i) + (bw - w) / 2, y2 - h, w, h, BC.tab); });
      }
      const one = st.a.slice(0, 7) === st.b.slice(0, 7), lab = (x) => (weeks ? (x.d === x.to ? dm(x.d) : x.d.slice(0, 7) === x.to.slice(0, 7) ? `${Number(x.d.slice(8))}–${dm(x.to)}` : `${dm2(x.d)}–${dm2(x.to)}`) : one ? String(Number(x.d.slice(8))) : dm2(x.d)), every = Math.ceil(l.length / Math.max(2, Math.floor((W - L) / (fs * (weeks ? 7.4 : one ? 2.1 : 4)))));
      l.forEach((x, i) => { if (i % every === 0) o += tx(X(i) + bw / 2, y2 + fs * 1.5, lab(x), 'middle', x.none ? '#b3aaa1' : BC.mute); });
      return { o, l, H, L, R, T0, y2, bw, X };
    }
    function drawBoost(box, { days, weeks }) {
      const W = box.clientWidth || 600, { o, l, H, L, T0, y2, bw, X } = plotSvg(days, weeks, W, 210, 12);
      box.innerHTML = `<svg width="${W}" height="${H}">${o}<rect class="jb-cur" x="0" y="${T0}" width="${bw}" height="${y2 - T0}" fill="${BC.ink}" opacity="0"/></svg><div class="jb-tip" hidden></div>`;
      const cur1 = box.querySelector('.jb-cur'), tip = box.querySelector('.jb-tip');
      let at = -1;
      const show = (i) => {
        at = Math.max(0, Math.min(l.length - 1, i));
        const x = l[at], u = x.sum + x.est;
        cur1.setAttribute('x', X(at)); cur1.setAttribute('opacity', '.07');
        tip.innerHTML = `<span>${weeks ? span2(x.d, x.to) : `${t.wd[(new Date(D0(x.d)).getUTCDay() + 6) % 7]}, ${dm(x.d)}`}</span>` + (x.none ? `<span>${x.none}</span>`
          : `<b>${money(x.guest)}</b><span>${x.orders ? t.ordN(x.orders) : t.noOrd}</span><strong>${u ? `${t.bUps} ${x.est ? `${t.bUpTo} ` : ''}${money(u)}` : t.noUps}</strong><span>${x.hours ? `${num(Math.round(x.hours))} ${t.bHr}${x.tabs ? ` · ${t.bTabs}: ${x.tabs}` : ''}` : t.bNoTab}</span>`);
        tip.hidden = false;
        const c = X(at) + bw / 2, tw = tip.offsetWidth;
        tip.style.left = `${Math.max(0, Math.min(W - tw, c + 14 + tw > W ? c - tw - 14 : c + 14))}px`;
      };
      const hide = () => { at = -1; tip.hidden = true; cur1.setAttribute('opacity', '0'); };
      box.onpointermove = box.onpointerdown = (e) => { const px = e.clientX - box.getBoundingClientRect().left; if (px < L - 6) hide(); else show(Math.floor((px - L) / bw)); };
      box.onpointerleave = (e) => { if (e.pointerType === 'mouse') hide(); };
      box.onblur = hide;
      box.onkeydown = (e) => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); show(at < 0 ? l.length - 1 : at + k); } else if (e.key === 'Escape' && at >= 0) { e.stopPropagation(); hide(); } };
    }
    const drawAll = (root) => {
      root.querySelectorAll('[data-jb]').forEach((x) => { const b = boosts[Number(x.dataset.jb)]; if (!b || !x.clientWidth) return; x._w = x.clientWidth; if (b.mini) x.innerHTML = `<svg width="${x._w}" height="74">${miniSvg(b.mini, b.max, x._w, 74)}</svg>`; else drawBoost(x, b); });
      // выбранная плитка видна, даже если лента длиннее экрана
      root.querySelectorAll('.js-tiles').forEach((x) => { const on = x.querySelector('.on'); if (on) x.scrollLeft = on.offsetLeft + on.offsetWidth - x.clientWidth + 12; });
    };
    // отчёт на весь экран: ничего лишнего, период выбирается здесь же
    const esc1 = (e) => { if (e.key === 'Escape') closeFull(); };
    const closeFull = () => { document.removeEventListener('keydown', esc1); document.body.classList.remove('jb-on'); over?.remove(); over = null; };
    const renderFull = () => { over.innerHTML = reportHtml(true); over.classList.remove('jb-wait'); drawAll(over); };
    function boostFull() {
      over = document.createElement('div');
      over.className = 'jb-full js-body';
      document.body.appendChild(over);
      document.body.classList.add('jb-on');
      document.addEventListener('keydown', esc1);
      over.onclick = onClick;
      renderFull();
    }
    // ---------- PDF: один лист A4 рисует сама страница — картинкой, чтобы одинаково выглядело на любом телефоне и компьютере
    const FF = "'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', 'Noto Sans Thai', Thonburi, sans-serif";
    const reportName = () => report.net ? t.allRest : report.name || '', fileName = () => `${t.bT} ${reportName()} ${periodFull()}`.replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').replace(/[\s.]+$/, '').trim();
    function pdfSvg() {
      const W = 1190, H = 1684, M = 66, IW = W - 2 * M, cx = document.createElement('canvas').getContext('2d'), net = report.net && netList(report.net), b = report.boost;
      const wid = (s, z, w = 400) => { cx.font = `${w} ${z}px ${FF}`; return cx.measureText(s).width; };
      const cut = (s, z, w, max) => { if (wid(s, z, w) <= max) return s; while (s && wid(`${s}…`, z, w) > max) s = s.slice(0, -1); return `${s.trim()}…`; };
      const words = (s) => (opt.lang === 'th' && window.Intl?.Segmenter ? [...new Intl.Segmenter('th', { granularity: 'word' }).segment(s)].map((x) => x.segment) : s.match(/\S+\s*/g) || []);
      const wrap = (s, z, w, max) => { const out = ['']; for (const x of words(s)) { const l = out[out.length - 1]; if (l && wid((l + x).trimEnd(), z, w) > max) out.push(x); else out[out.length - 1] = l + x; } return out.map((l) => l.trimEnd()); };
      const tx = (x, y, s, z, w = 400, c = BC.ink, a = 'start') => `<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" fill="${c}" text-anchor="${a}">${esc(s)}</text>`;
      const box = (x, y, w, h, c, r = 14, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${e}/>`;
      const x = net ? netTotals(net, report.cmp) : totals(b), half = (IW - 44) / 2;
      let o = '', y = M + 26;
      o += tx(W - M, y, 'JET MEDIA', 18, 700, BC.mute, 'end') + tx(M, y, cut(`${t.bT} · ${reportName()}`, 35, 700, IW - 150), 35, 700);
      y += 34; o += tx(M, y, `${t.bSub} · ${periodFull()}`, 19, 400, BC.mute);
      // две крупные цифры
      y += 56;
      const hero = (px, label, sum, est, sub, c) => { const big = money(sum), z = est ? wid(`${t.bUpTo} `, 30, 600) : 0, fs = Math.min(76, (76 * (half - z)) / wid(big, 76, 700)), zs = Math.max(14, Math.min(19, Math.floor((190 * half) / wid(sub, 19)) / 10)); let s = tx(px, y, label, 20, 400, BC.mute); if (est) s += tx(px, y + 74, t.bUpTo, 30, 600, BC.mute); s += tx(px + z, y + 74, big, fs, 700) + tx(px, y + 108, cut(sub, zs, 400, half), zs, 400, BC.mute); return s + (c ? tx(px, y + 136, cut(c.s, 18, 600, half), 18, 600, c.up ? BC.up : BC.down) : ''); };
      const c1 = cmpAll(x), c2 = cmpUps(x);
      o += hero(M, t.bAllO, x.g, 0, subAll(x), c1) + hero(M + half + 44, t.bOf, x.on + x.est, x.est, subUps(x), c2);
      y += c1 || c2 ? 158 : 130;
      if (x.g) { let px = M; const seg = [[x.on, BC.on], [x.est, BC.est]].filter((s) => s[0]); for (const [v, c] of seg) { const w = Math.max(4, (IW * v) / x.g); o += box(px, y, w, 16, c, 3); px += w + 3; } o += box(px, y, W - M - px, 16, BC.rest, 3); y += 16; }
      y += 26;
      // снизу вверх: примечание и подпись — всегда на месте, графику достаётся остальное
      const note = wrap(noteText(x, b?.since || 0) + (net?.some((r) => r.demo) ? ` ${t.bDemo}` : ''), 16, 400, IW), foot = H - M + 14, noteY = foot - 34 - note.length * 22;
      note.forEach((l, i) => { o += tx(M, noteY + 16 + i * 22, l, 16, 400, BC.mute); });
      const nw = new Date(Date.now() + TZ).toISOString();
      o += `<line x1="${M}" x2="${W - M}" y1="${foot - 24}" y2="${foot - 24}" stroke="${BC.grid}"/>` + tx(M, foot, 'jetmedia.dev', 15, 400, BC.mute) + tx(W - M, foot, `${nw.slice(8, 10)}.${nw.slice(5, 7)}.${nw.slice(0, 4)}, ${nw.slice(11, 16)}`, 15, 400, BC.mute, 'end');
      const leg = (l, ly) => { let px = M, s = ''; for (const [c, n] of l) { const w = 26 + wid(n, 16); if (px > M && px + w > W - M) { px = M; ly += 24; } s += box(px, ly - 13, 15, 15, c, 3) + tx(px + 22, ly, n, 16, 400, BC.mute); px += w + 22; } return [s, ly]; };
      const day1 = st.a === st.b;
      if (net) {
        const max = Math.max(1, ...net.flatMap((r) => r.boost.days.map((d) => d.g))), room = noteY - y - 60, lines = Math.ceil(net.length / 2), ch = Math.min(day1 ? 170 : 300, Math.floor(room / lines) - 18), ups = (q) => (q.sum + q.est ? `${t.bUps} ${q.est ? `${t.bUpTo} ` : ''}${money(q.sum + q.est)}${q.share == null ? '' : `, ${pct(q.share)}%`}` : t.noUps);
        if (ch >= 165) net.forEach((r, i) => {
          const px = M + (i % 2) * (half + 44), py = y + Math.floor(i / 2) * (ch + 18), q = r.boost;
          o += box(px, py, half, ch, '#faf8f6', 16, `stroke="#eae3dc"`) + tx(px + 22, py + 38, cut(r.name, 21, 600, half - 44), 21, 600) + tx(px + 22, py + 84, money(q.base), 40, 700) + tx(px + 22, py + 113, t.ordN(q.orders), 18, 400, BC.mute) + tx(px + 22, py + 140, cut(ups(q), 18, 400, half - 44), 18, 400, '#1f66ba');
          if (!day1) o += `<g transform="translate(${px + 22} ${py + 156})">${miniSvg(miniDays(q), max, half - 44, ch - 176)}</g>`;
        });
        else { const rh = Math.max(24, Math.min(42, room / (net.length + 1))), fit = Math.floor(room / rh); net.slice(0, fit).forEach((r, i) => { const py = y + (i + 1) * rh; o += tx(M, py - 8, cut(r.name, 18, 600, 380), 18, 600) + tx(M + 560, py - 8, money(r.boost.base), 18, 700, BC.ink, 'end') + tx(M + 590, py - 8, `${t.ordN(r.boost.orders)} · ${ups(r.boost)}`, 17, 400, BC.mute) + `<line x1="${M}" x2="${W - M}" y1="${py}" y2="${py}" stroke="${BC.grid}"/>`; }); }
        if (!day1 && net.length && ch >= 165) o += leg(legend(x, net.some((r) => r.boost.days.some((d) => d.low))), y + lines * (ch + 18) + 16)[0];
      } else {
        const I = insight(b.days);
        if (I) { const l1 = wrap(I[0], 23, 650, IW - 48), h = 36 + l1.length * 30 + 28; o += box(M, y, IW, h, '#f3f7fd', 16); l1.forEach((l, i) => { o += tx(M + 24, y + 38 + i * 30, l, 23, 650); }); o += tx(M + 24, y + h - 18, cut(I[1], 17, 400, IW - 48), 17, 400, BC.mute); y += h + 26; }
        const rows = rowsOf(b).slice(0, 6), dish = b.dishes.slice(0, Math.max(5, rows.length)), mr = Math.max(1, ...rows.map((q) => q.revenue + q.est)), md = Math.max(1, ...dish.map((q) => q.revenue + q.est)), n = x.q ? Math.max(rows.length, dish.length) : 0, RH = 62;
        const M1 = b.maybe?.n ? b.maybe : null, mt = M1 && wrap(t.bMayD, 15, 400, IW - 48), mh = M1 ? 58 + mt.length * 20 + Math.min(3, M1.dishes.length) * 30 + 12 : 0;
        let end = noteY - 14;
        if (M1) {
          const py = end - mh; o += box(M, py, IW, mh, 'none', 16, 'stroke="#b9cbe4" stroke-width="2" stroke-dasharray="7 6"') + tx(M + 24, py + 36, t.bMay, 20, 650) + tx(W - M - 24, py + 36, M1.sum ? `${t.bMayUp} ${money(M1.sum)}` : fill(t.bMayN, { n: num(M1.n) }), 22, 700, BC.ink, 'end');
          mt.forEach((l, i) => { o += tx(M + 24, py + 60 + i * 20, l, 15, 400, BC.mute); });
          M1.dishes.slice(0, 3).forEach((q, i) => { const qy = py + 58 + mt.length * 20 + 22 + i * 30, how = Object.keys(t.bHow1).filter((k) => q.how[k]).map((k) => t.bHow1[k]).join(', '), nm = cut(q.name, 18, 500, 480); o += tx(M + 24, qy, nm, 18, 500) + tx(M + 40 + wid(nm, 18, 500), qy, cut(how, 15, 400, 380), 15, 400, BC.mute) + tx(W - M - 24, qy, `${q.n > 1 ? `${num(q.n)} × ` : ''}${q.sum ? money(Math.round(q.sum / q.n)) : '—'}`, 18, 600, BC.ink, 'end'); });
          end = py - 22;
        }
        const two = (list, px, title, m, name, sub, py) => { o += tx(px, py + 20, title, 21, 650); list.forEach((q, i) => { const qy = py + 52 + i * RH, v = money(q.revenue + q.est); o += tx(px, qy, cut(name(q), 18, 400, half - wid(v, 18, 650) - 16), 18) + tx(px + half, qy, v, 18, 650, BC.ink, 'end') + box(px, qy + 9, half, 9, '#f1ede8', 4.5); let bx = px; for (const [z, c] of [[q.revenue, BC.on], [q.est, BC.est]]) if (z) { const w = Math.max(3, (half * z) / m); o += box(bx, qy + 9, w, 9, c, 4.5); bx += w + 2; } o += tx(px, qy + 35, cut(sub(q), 15, 400, half), 15, 400, BC.mute); }); };
        const days = day1 || !x.o ? [] : allDays(b.days.list), weeks = days.length > 45 || (days.length > 13 && weeksOn);
        if (days.length) {
          const twoH = n ? 52 + n * RH : 0;
          o += tx(M, y + 20, `${weeks ? t.bWeek : t.bDay}, ฿`, 21, 650);
          const [s, ly] = leg(legend(x, !weeks && days.some((d) => d.low)), y + 52); o += s;
          // высота столбиков — из того, что осталось: подписи и часы работы планшетов занимают ещё 0,28 высоты и 7,8 строки
          const H1 = Math.max(130, Math.min(380, Math.floor((end - twoH - 30 - ly - 10 - 16 * 7.8) / 1.28))), p = plotSvg(days, weeks, IW, H1, 16);
          o += `<g transform="translate(${M} ${ly + 10})">${p.o}</g>`; y = ly + 10 + p.H + 22;
        }
        if (n) { two(rows, M, t.bBy, mr, (q) => t.bSrc[q.k] || q.k, rowSub, y); two(dish, M + half + 44, t.bDishes, md, (q) => q.name, dishSub, y); }
      }
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${FF}"><rect width="${W}" height="${H}" fill="#fff"/>${o}</svg>`;
    }
    async function pdfFile() {
      const K = 2, c = document.createElement('canvas'), img = new Image(), g = c.getContext('2d');
      c.width = 1190 * K; c.height = 1684 * K;
      await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error('svg')); img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(pdfSvg())}`; });
      g.drawImage(img, 0, 0, c.width, c.height);
      const jpg = new Uint8Array(await (await new Promise((ok, no) => c.toBlob((x) => (x ? ok(x) : no(new Error('jpeg'))), 'image/jpeg', .9))).arrayBuffer());
      const enc = new TextEncoder(), parts = [], at = []; let len = 0;
      const put = (x) => { const u = typeof x === 'string' ? enc.encode(x) : x; parts.push(u); len += u.length; };
      const obj = (...body) => { at.push(len); put(`${at.length} 0 obj\n`); body.forEach(put); put('\nendobj\n'); };
      const title = [...fileName()].map((ch) => ch.charCodeAt(0).toString(16).padStart(4, '0')).join(''), draw = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
      put('%PDF-1.4\n');
      obj('<< /Type /Catalog /Pages 2 0 R >>');
      obj('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
      obj('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /I 4 0 R >> >> /Contents 5 0 R >>');
      obj(`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`, jpg, '\nendstream');
      obj(`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
      obj(`<< /Title <FEFF${title}> /Producer (JET MEDIA) >>`);
      const xref = len;
      put(`xref\n0 ${at.length + 1}\n0000000000 65535 f \n${at.map((x) => `${String(x).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${at.length + 1} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
      c.width = c.height = 0; // память телефона
      return new File(parts, `${fileName()}.pdf`, { type: 'application/pdf' });
    }
    function saveFile(f) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(f); a.download = f.name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    }
    // Окошко поверх страницы: одна кнопка или ссылка — телефон и браузер разрешают отправку только сразу после нажатия.
    // Нажатие дальше страницы не идёт: у приложения официантов и портала свои обработчики кнопок
    function popup(text, label, act) {
      const d = document.createElement('div'), link = typeof act === 'string';
      d.className = 'jb-pop';
      d.innerHTML = `<div><p>${esc(text)}</p>${!label ? '' : link ? `<a class="jb-pdf" href="${esc(act)}" target="_blank" rel="noopener">${esc(label)}</a> ` : `<button class="jb-pdf" data-pop="1">${esc(label)}</button> `}<button data-pop="0">${t.bClose}</button></div>`;
      d.onclick = (e) => { e.stopPropagation(); const b = e.target.closest('button, a'); if (b?.dataset.pop === '1') act(); if (b || e.target === d) setTimeout(() => d.remove(), 0); };
      document.body.appendChild(d);
    }
    const message = () => { const x = report.net ? netTotals(report.net, report.cmp) : totals(report.boost); return `${reportName()} · ${periodFull()}\n${t.bAllO}: ${money(x.g)} (${num(x.o)})\n${t.bOf}: ${x.on + x.est ? upTo(x) : t.bNo}`; };
    const base64 = (f) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(f); });
    // С телефона — сам файл через «Поделиться». С компьютера, и если браузер телефона PDF не отдаёт (Samsung Internet говорит, что
    // может, и отказывает) — сообщение со ссылкой на PDF, она действует 30 дней
    async function sendReport(to) {
      const app = to === 'wa' ? 'WhatsApp' : 'Telegram', probe = new File(['x'], 'x.pdf', { type: 'application/pdf' });
      const linkFor = async (f) => {
        const r = await opt.savePdf({ pdf: await base64(f), name: fileName(), r: st.r });
        if (!r?.url) throw new Error(r?.error || '');
        return to === 'wa' ? `https://wa.me/?text=${encodeURIComponent(`${message()}\n${t.bLink}: ${r.url}`)}` : `https://t.me/share/url?url=${encodeURIComponent(r.url)}&text=${encodeURIComponent(message())}`;
      };
      const byLink = async (f) => popup(t.bReady, `${t.bSend} ${app}`, await linkFor(f));
      if (window.matchMedia?.('(pointer: coarse)').matches) {
        const f = await pdfFile();
        if (!navigator.canShare?.({ files: [probe] })) return byLink(f);
        const share = async () => { try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') await byLink(f); } };
        // отчёт готовился дольше, чем телефон помнит нажатие, — нужно нажать ещё раз
        return navigator.userActivation && !navigator.userActivation.isActive ? popup(t.bReady, `${t.bSend} ${app}`, () => share().catch(failed)) : share();
      }
      // вкладку открываем сразу по нажатию, иначе браузер посчитает её рекламой и не пустит
      const w = window.open('', '_blank');
      try {
        if (w) { w.opener = null; w.document.body.textContent = t.bMake; }
        const f = await pdfFile();
        if (w) w.location.replace(await linkFor(f)); else await byLink(f);
      } catch (e) { w?.close(); throw e; }
    }
    const failed = (e) => popup(`${t.bErr}${e?.message && !/^(svg|jpeg)$/.test(e.message) ? ` (${e.message})` : ''}`);
    async function busy(b, job) {
      if (b.disabled) return;
      const was = b.innerHTML; b.disabled = true; b.textContent = t.bMake;
      try { await job(); } catch (e) { failed(e); }
      b.disabled = false; b.innerHTML = was;
    }
    // Сколько не учтено как тестовое
    const excludedHtml = (d) => (!d.tests && d.excluded?.visits ? `<p class="js-hint">🧪 ${t.excluded}: ${d.excluded.visits} ${t.visitsN}, ${d.excluded.orders} ${t.ordersN}, ${money(d.excluded.total)}</p>` : '');
    // Журнал визитов: у каждого — «Тест» (прошлые данные и тестовые сотрудники — без галочки, с причиной)
    let visits = [], markAll = null;
    // Цвет визита: тестовый — серый, с отменой заказа — красный, с деньгами — зелёный, без денег — чёрный.
    // Над журналом — фильтр по цвету и порядок: по времени или группами по цвету (внутри группы — по времени)
    const VCATS = ['money', 'cancel', 'empty', 'test'];
    // красный — ошибка: отменили заказ или гость не дождался официанта
    const vcat = (v) => (v.why ? 'test' : v.cancelled || v.calls?.missed?.length ? 'cancel' : v.total > 0 ? 'money' : 'empty');
    // «Вызовы»: 🔔 2 · 🧾 1 · ответ ~1 мин; не дождался — красным: без ответа 5 мин, напоминаний 5, гость отменил сам
    // гость отменил сам — причина: «не дождались» / не выбрана / не спрашивали (до обновления)
    const whyText = (w) => (t.why[w] ? `${t.whyIs}: «${t.why[w]}»` : w === 'old' ? t.whyOld : w === 'none' ? t.whyNone : '');
    const cancelText = (m) => [t.missCancel, whyText(m.why)].filter(Boolean).join(', ');
    const callsCell = (c) => {
      if (!c || (!c.w && !c.b && !c.missed?.length && !c.came?.length)) return '';
      const miss = (c.missed || []).map((m) => `<span class="js-down">${m.type === 'bill' ? '🧾' : '🔔'} ${t.callNoAnswer} ${dur(m.wait)}${m.reminds ? ` · ${t.missRem} ${m.reminds}` : ''} · ${m.how === 'cancel' ? cancelText(m) : t.missExpired}</span>`)
        .concat((c.came || []).map((m) => `<span class="js-warnc">${t.cameShort} · ${dur(m.wait)}</span>`)).join('<br>');
      const all = [c.w ? `🔔 ${c.w}` : '', c.b ? `🧾 ${c.b}` : '', c.ack != null ? `${t.callAnswer} ~${dur(c.ack)}` : ''].filter(Boolean).join(' · ');
      return [all, miss].filter(Boolean).join('<br>');
    };
    const shownVisits = () => {
      const l = visits.map((v, i) => [v, i]).filter(([v]) => !st.vcat || vcat(v) === st.vcat);
      return st.vsort === 'color' ? l.sort((a, b) => VCATS.indexOf(vcat(a[0])) - VCATS.indexOf(vcat(b[0])) || a[1] - b[1]) : l;
    };
    const vFilterHtml = () => {
      const n = (c) => visits.filter((v) => vcat(v) === c).length, lab = { money: t.vMoney, cancel: t.vCancel, empty: t.vEmpty, test: t.vTest };
      return `<div class="js-vfilt"><button data-vcat="" class="${st.vcat ? '' : 'on'}">${t.vAll} ${visits.length}</button>`
        + VCATS.map((c) => `<button data-vcat="${c}" class="js-vc-${c}${st.vcat === c ? ' on' : ''}"><i></i>${lab[c]} ${n(c)}</button>`).join('')
        + `<span class="js-hint">${t.vOrder}:</span><button data-vsort="time" class="${st.vsort === 'color' ? '' : 'on'}">${t.vByTime}</button><button data-vsort="color" class="${st.vsort === 'color' ? 'on' : ''}">${t.vByColor}</button></div>`;
    };
    function visitsHtml(d) {
      visits = d.visits || [];
      markAll = d.markAll || null;
      if (!visits.length) return '';
      // конец в другой день — с датой: «11-07 18:34–11-08 18:02»
      const when = (v) => { const a = new Date(v.from + TZ).toISOString(), b = new Date(v.to + TZ).toISOString();
        return `<span class="js-nw">${a.slice(5, 16).replace('T', ' ')}–</span><span class="js-nw">${a.slice(0, 10) === b.slice(0, 10) ? b.slice(11, 16) : b.slice(5, 16).replace('T', ' ')}</span>`; };
      // кто и когда поставил «Тест»: «Николай, 08.11 13:05»
      const byText = (v) => (v.markBy ? `<br><small class="js-hint">${esc(v.markBy)}${v.markAt ? ', ' + new Date(v.markAt + TZ).toISOString().slice(8, 10) + '.' + new Date(v.markAt + TZ).toISOString().slice(5, 7) + ' ' + new Date(v.markAt + TZ).toISOString().slice(11, 16) : ''}</small>` : '');
      return `<details class="js-ex"><summary>${t.visits} (${visits.length})</summary><p class="js-hint">${t.visitsHint} ${t.vlogHint}</p>
        ${vFilterHtml()}
        <div class="js-wrap"><table class="js-tbl"><thead><tr><th class="js-when">${t.when}</th><th class="js-nw">${t.table}</th><th class="js-nw">${t.orders}</th><th class="js-nw">${t.sum}</th><th>${t.staff}</th><th>${t.callsCol}</th><th class="js-tc">${t.test}${opt.markVisit && markAll?.n ? `<br><label class="js-all"><input type="checkbox" data-visitall="1" ${markAll.marked === markAll.n ? 'checked' : ''}> ${t.allPeriod}</label>` : ''}</th></tr></thead>
        <tbody>${shownVisits().map(([v, i]) => `<tr class="js-c-${vcat(v)}${v.why ? ' js-test' : ''}"><td class="js-when" data-l="${esc(t.when)}">${(v.log || []).length ? `<button class="js-vbtn" data-vlog="${i}">▸</button> ` : ''}${when(v)}</td><td class="js-nw" data-l="${esc(t.table)}">${esc(v.table)}</td><td class="js-nw" data-l="${esc(t.orders)}">${v.orders}</td><td class="js-nw" data-l="${esc(t.sum)}">${money(v.total)}</td>
          <td data-l="${esc(t.staff)}">${esc(v.staff.join(', '))}</td><td data-l="${esc(t.callsCol)}">${callsCell(v.calls)}</td><td class="js-tc" data-l="${esc(t.test)}">${v.why === 'before' ? t.whyBefore : v.why === 'staff' ? t.whyStaff
            : (opt.markVisit ? `<input type="checkbox" data-visit="${i}" ${v.why === 'mark' ? 'checked' : ''}>` : v.why ? '✓' : '')
              + (v.part ? ` <small>${t.partly.replace('{m}', v.part.marked).replace('{n}', v.part.total)}</small>` : '') + (v.why === 'mark' || v.part ? byText(v) : '')}</td></tr>`).join('')}</tbody></table></div></details>`;
    }
    // Журнал визита: «14:05 · #a1b2 · Boss: изменил: +1 × Салат, −2 × Хлеб · ฿1,250»
    function visitLogHtml(v) {
      const hm = (ts) => new Date(ts + TZ).toISOString().slice(11, 16);
      // названия блюд хранятся на всех языках меню — показываем на языке экрана
      const nm = (n) => (typeof n === 'string' ? n : (n && (n[opt.lang] || n.en || n.ru || Object.values(n)[0])) || '');
      const ls = (list, sign = '') => (list || []).map(([n, q, ml]) => `${sign}${q} × ${esc(nm(n))}${ml ? ` (${esc(nm(ml))})` : ''}`).join(', ');
      return `<ul class="js-vlog">${v.log.map((e) => {
        const who = e.bn ? esc(e.bn) : e.k === 'order' || e.k === 'order_void' || e.k === 'order_gcancel' ? `${t.guestW} ${e.g || 1}, ${e.src === 'phone' ? t.phoneW : t.tabletW}`
          : e.k === 'call' || e.k === 'call_cancel' ? `${t.guestW} ${e.g || 1}` : '';
        // вызовы: что за вызов, через сколько ответили, сколько ждал гость, напоминания (подряд — одной строкой)
        if (e.k.startsWith('call') || e.k === 'remind' || e.k === 'forgotten') {
          const label = e.k === 'call' ? (e.type === 'bill' ? t.lg.call_bill : t.lg.call) : e.k === 'remind' ? (t.lg['remind_' + e.kind] || t.lg.remind) + (e.n > 1 ? ` ×${e.n}` : '')
            : e.k === 'call_why' ? `${t.whyG}: ${t.lg.call_why} — ${t.why[e.why] || e.why}` : t.lg[e.k === 'call_came' && e.type === 'bill' ? 'call_came_bill' : e.k === 'call_sold' ? `call_sold${e.yes ? 1 : 0}` : e.k];
          const warn = e.k === 'forgotten' || (e.k === 'call_cancel' && e.ms >= 60000) || (e.k === 'call_why' && e.why === 'waited');
          const extra = (e.k === 'call_ack' || e.k === 'call_came') && e.ms != null ? ` · ${dur(e.ms)}` : e.k === 'call_cancel' && e.ms != null ? ` · ${t.lg.waited} ${dur(e.ms)}` : e.saw ? ` · ${t.lg.saw}: ${e.saw.map((n) => esc(nm(n))).join(', ')}` : '';
          return `<li${warn ? ' class="js-warn"' : e.k === 'remind' ? ' class="js-hint"' : ''}>${hm(e.t)} · ${who ? `${who}: ` : ''}${label}${extra}</li>`;
        }
        const what = e.k === 'order_edit' ? [ls(e.add, '+'), ls(e.del, '−')].filter(Boolean).join(', ') : e.k === 'undo' ? `«${esc((t.of || L.en.of)[e.of] || e.of)}»` : ls(e.items);
        return `<li${(e.k === 'order_cancel' && !e.till) || e.k === 'order_void' || e.k === 'order_redo' ? ' class="js-warn"' : ''}>${hm(e.t)}${e.id ? ` · #${esc(e.id)}` : ''} · ${who ? `${who}: ` : ''}${t.lg[e.till ? 'order_till' : e.k] || e.k}`
          + `${what ? `: ${what}` : ''}${e.total != null ? ` · ${money(e.total)}` : ''}${e.noKitchen ? ` (${t.noKitchenW})` : ''}${e.note ? ` — «${esc(e.note)}»` : ''}</li>`;
      }).join('')}</ul>`;
    }
    // Ошибки процесса — на самом видном месте: больше нуля — красные, ноль — зелёные; по нажатию — каждый заказ
    // scope — ресторан или «все рестораны»; за выбранный период. Каждый заказ — по нажатию: блюда, количество, цена, итог
    const nmOf = (n) => (typeof n === 'string' ? n : (n && (n[opt.lang] || n.en || n.ru || Object.values(n)[0])) || '');
    function errorsHtml(er, scope) {
      if (!er) return '';
      const hm = (ts) => new Date(ts + TZ).toISOString().slice(5, 16).replace('T', ' ');
      const box = (label, x, rows) => `<details class="js-err ${x.n ? 'bad' : 'ok'}"><summary><span>${esc(label)}</span><b>${x.n ? `${x.n} · ${money(x.sum)}` : '0 ✓'}</b></summary>${x.n ? `<ul class="js-elist">${rows}</ul>` : ''}</details>`;
      // без суммы — только количество
      const boxN = (label, x, rows, cls = 'bad') => `<details class="js-err ${x.n ? cls : 'ok'}"><summary><span>${esc(label)}</span><b>${x.n ? x.n : '0 ✓'}</b></summary>${x.n ? `<ul class="js-elist">${rows}</ul>` : ''}</details>`;
      const who = (x) => (x.src === 'staff' ? t.errStaffOrder : `${t.guestW} ${x.g || 1}, ${x.src === 'phone' ? t.phoneW : t.tabletW}`);
      const dishes = (x) => `<div class="js-edish">${(x.items || []).map(([n, q, p]) => `<div><span>${q} × ${esc(nmOf(n))}</span><span>${p != null ? money(p * q) : ''}</span></div>`).join('')}<div class="js-etot"><span></span><b>${money(x.total)}</b></div></div>`;
      const item = (x, tail) => `<li><details><summary>${hm(x.t)} · ${x.rest ? esc(x.rest) + ' · ' : ''}${esc(x.table)} · ${who(x)} · <b>${money(x.total)}</b>${tail}</summary>${dishes(x)}</details></li>`;
      return `<h3 class="js-errh">⚠️ ${t.errTitle} <small class="js-hint">· ${esc(scope || '')} · ${period()}</small></h3><p class="js-hint">${t.errHint}</p><div class="js-errs">`
        + box(t.errCancel, er.cancelled, er.cancelled.list.map((x) => item(x, ` — ${x.k === 'order_reject' ? t.errRejected : t.errCancelled}${x.bn ? `: ${esc(x.bn)}` : ''}${x.note ? ` — «${esc(x.note)}»` : ''}`)).join(''))
        + box(t.errMarked, er.marked, er.marked.list.map((x) => item(x, x.by ? ` — ${t.errMarkedBy} ${esc(x.by)}${x.at ? `, ${hm(x.at)}` : ''}` : '')).join(''))
        + (er.came ? boxN(t.errCame, er.came, er.came.list.map((x) => `<li>${hm(x.t)} · ${x.rest ? esc(x.rest) + ' · ' : ''}${esc(x.table)} · ${x.type === 'bill' ? t.missBill : t.missWaiter} · ${t.missWait} ${dur(x.wait)}${x.waiters?.length ? ` — ${t.cameFor} ${esc(x.waiters.join(', '))}` : ''}</li>`).join(''), 'warnc') : '')
        + (er.missed ? boxN(t.errMissed, er.missed, er.missed.list.map((x) => `<li>${hm(x.t)} · ${x.rest ? esc(x.rest) + ' · ' : ''}${esc(x.table)} · ${x.type === 'bill' ? t.missBill : t.missWaiter} · ${t.missWait} <b>${dur(x.wait)}</b>${x.reminds ? ` · ${t.missRem}: ${x.reminds}` : ''} — ${x.how === 'cancel' ? cancelText(x) : t.missExpired}</li>`).join('')) : '')
        + '</div>';
    }
    // часы и под ними — когда: «08.11 10:02 – 21:44» (другой день — с датой), смена не закрыта — «— сейчас»
    const dtm = (ts) => { const x = new Date(ts + TZ).toISOString(); return `${x.slice(8, 10)}.${x.slice(5, 7)} ${x.slice(11, 16)}`; };
    const span = (a, b, open) => (a ? `${dtm(a)} – ${open ? t.nowOn : b ? (dtm(a).slice(0, 5) === dtm(b).slice(0, 5) ? dtm(b).slice(6) : dtm(b)) : '…'}` : '');
    const hoursCell = (v, a, b, open) => `${esc(v ?? '—')}${a ? `<br><small class="js-hint">${span(a, b, open)}</small>` : ''}`;
    const hoursCsv = (v, a, b, open) => (a ? `${v} (${span(a, b, open)})` : v);
    function restaurantHtml(d) {
      return errorsHtml(d.errors, d.name || '') + reportHtml() + visitsHtml(d) + summaryHtml(d.summary, d.prev, d.reaction, d.cmp) + excludedHtml(d)
        + table('staff', t.staff, [[t.name, 'name'], [t.callsAcked, 'calls'], [t.react, 'callMed', dur, durCsv], [t.ordersAcked, 'orders'],
          [t.sum, 'ordersSum', money, (v) => v], [t.paid, 'paid'], [t.shiftH, 'shiftH', (v, r) => hoursCell(v, r.shiftFrom, r.shiftOpen ? null : r.shiftTo, r.shiftOpen), (v, r) => hoursCsv(v, r.shiftFrom, r.shiftTo, r.shiftOpen)],
          [t.activeH, 'activeH', (v, r) => hoursCell(v, r.firstAct, r.lastAct), (v, r) => hoursCsv(v, r.firstAct, r.lastAct)], [t.days, 'days']], d.staff)
        + table('tables', t.tables, [[t.table, 'table'], [t.opens, 'opens'], [t.orders, 'orders'], [t.revenue, 'revenue', money, (v) => v],
          [t.avg, 'avg', money, (v) => v], [t.calls, 'calls'], [t.react, 'callMed', dur, durCsv]], d.tables)
        + `<h3>${t.dishes}</h3><div class="js-cards">${card(t.dayDish, d.dishes.dayDishQty)}${card(t.promoQty, d.dishes.promoQty)}${card(t.idle, d.dishes.idleCount)}</div>`
        + table('top', t.topQty, [[t.dish, 'name'], [t.qty, 'qty'], [t.revenue, 'revenue', money, (v) => v]], d.dishes.top)
        + table('topRev', t.topRev, [[t.dish, 'name'], [t.revenue, 'revenue', money, (v) => v], [t.qty, 'qty']], d.dishes.topRevenue)
        + ((d.dishes.promoVariants || []).length ? table('pvars', t.promoVars, [[t.dish, 'name'], [t.qty, 'qty'], [t.revenue, 'revenue', money, (v) => v]], d.dishes.promoVariants) : '')
        + ((d.upsell || []).length ? table('upsell', t.upsellT, [[t.upRule, 'name'], [t.upShown, 'shown'], [t.upAdded, 'added'], [t.upConv, 'conv', (v) => `${v}%`, (v) => v], [t.upNo, 'no'], [t.revenue, 'revenue', money, (v) => v]], d.upsell) : '')
        + (d.dishes.idle.length ? `<details><summary>${t.idle} (${d.dishes.idleCount})</summary><p>${d.dishes.idle.map((x) => esc(x.name)).join(', ')}</p></details>` : '')
        + table('promos', t.promos, [[t.promo, 'name'], [t.imps, 'imps'], [t.scans, 'scans'], [t.qty, 'qty'], [t.revenue, 'revenue', money, (v) => v]], d.promos)
        + avatarHtml(d.avatar) + timeHtml(d);
    }
    // Подсказки по сети (ночной расчёт за 30 дней): рестораны, районы, что где работает — по типам разделов
    function upsellNetHtml(u) {
      if (!u) return '';
      const pc = (v) => (v == null ? '—' : `${Math.round(v * 100)}%`), pcv = (v) => (v == null ? '' : Math.round(v * 100));
      const up = (v) => (v == null ? '—' : `<b class="${v > 0 ? 'js-up' : 'js-down'}">${v > 0 ? '+' : ''}${v}%</b>`);
      return `<h2>${esc(t.upNetT)}</h2><p class="js-hint">${esc(t.upNetHint)}</p>`
        + table('upRests', t.upNetRests, [[t.rest, 'name'], [t.district, 'district'], [t.upMode, 'mode', (v) => esc(t['upm_' + v] || v), (v) => t['upm_' + v] || v],
          [t.upShown, 'shows'], [t.upAdded, 'adds'], [t.upConv, 'conv', pc, pcv], [t.upRev, 'rev', money, (v) => v], [t.upUplift, 'uplift', up, (v) => v ?? ''], [t.upPer, 'perVisit']], u.rests || [])
        + table('upDist', t.upNetDist, [[t.district, 'name'], [t.network, 'rests'], [t.upShown, 'shows'], [t.upAdded, 'adds'], [t.upConv, 'conv', pc, pcv],
          [t.upRev, 'rev', money, (v) => v], [t.upUplift, 'uplift', up, (v) => v ?? '']], u.districts || [])
        + table('upPairs', t.upNetPairs, [[t.upPair, 'an', (v, r) => esc(`${r.an} → ${r.bn}`), (v, r) => `${r.an} → ${r.bn}`], [t.upConv, 'conv', pc, pcv], [t.upAdded, 'adds'], [t.upShown, 'shows'],
          [t.upTogether, 'conf', pc, pcv], [t.network, 'rests'], [t.upBestDist, 'dist', (v) => esc((v || []).slice(0, 3).map((x) => `${x.name} ${pc(x.conv)}`).join(', ')),
            (v) => (v || []).slice(0, 3).map((x) => `${x.name} ${pc(x.conv)}`).join(', ')]], u.pairs || []);
    }
    // столбцы ошибок в таблице ресторанов: сколько и на какую сумму; больше нуля — красным
    const errCell = (v) => (v?.n ? `<b class="js-down">${v.n} · ${money(v.sum)}</b>` : '<span class="js-up">0</span>');
    function adminHtml(d) {
      const n = d.network;
      return (d.restaurant ? restaurantHtml(d.restaurant) + '<hr>' : errorsHtml(n.errors, t.errAll) + reportHtml() + summaryHtml(n.summary, n.prev, n.reaction, n.cmp))
        + table('network', t.network, [[t.rest, 'name'], [t.orders, 'orders'], [t.revenue, 'revenue', money, (v) => v], [t.avg, 'avg', money, (v) => v],
          [t.bCol, 'boost', (v) => (v ? about(v.sum + v.est, v.est) : '—'), (v) => (v ? v.sum + v.est : '')],
          [t.calls, 'calls'], [t.react, 'callMed', dur, durCsv], [t.conversion, 'conversion', (v) => (v == null ? '—' : `${v}%`)],
          [t.errCancelCol, 'errCancel', errCell, (v) => (v?.n ? `${v.n} / ${v.sum}` : 0)], [t.errMarkedCol, 'errMarked', errCell, (v) => (v?.n ? `${v.n} / ${v.sum}` : 0)],
          [t.errMissedCol, 'errMissed', (v) => (v?.n ? `<b class="js-down">${v.n}</b>` : '<span class="js-up">0</span>'), (v) => v?.n || 0],
          [t.errCameCol, 'errCame', (v) => (v?.n ? `<b class="js-warnc">${v.n}</b>` : '<span class="js-up">0</span>'), (v) => v?.n || 0],
          [t.devices, 'devices'], [t.uptime, 'uptimeH'], [t.offline, 'offline'], [t.crashes, 'crashes'], [t.adScans, 'adScans'], [t.leads, 'leads']], n.network)
        + table('devices', t.devicesT, [[t.device, 'id'], [t.rest, 'rest'], [t.place, 'place'], [t.now, 'online', (v) => (v ? `<span class="js-up">${t.online}</span>` : `<span class="js-down">${t.offlineNow}</span>`), (v) => (v ? t.online : t.offlineNow)],
          [t.hoursOn, 'hours'], [t.orders, 'orders'], [t.revenue, 'revenue', money, (v) => v], [t.calls, 'calls'], [t.talks, 'talks'],
          [t.adImps, 'adImps'], [t.adScans, 'adScans'], [t.leads, 'leads']], n.devices || [])
        + table('ads', t.ads, [[t.advertiser, 'advertiser'], [t.adName, 'title'], [t.imps, 'imps'], [t.scans, 'scans'], [t.ctr, 'ctr'], [t.leads, 'leads'],
          [t.byRest, 'byRest', (v) => esc((v || []).map((x) => `${x.name}: ${x.imps}/${x.scans}/${x.leads || 0}`).join('; ')), (v) => (v || []).map((x) => `${x.name}: ${x.imps}/${x.scans}/${x.leads || 0}`).join('; ')]], n.ads)
        + `<div class="js-cards">${card(t.tts, (n.tts?.chars || 0).toLocaleString('en'))}</div>`
        + (d.restaurant ? '' : upsellNetHtml(d.upsellNet))
        + (d.restaurant ? '' : avatarHtml(n.avatar) + timeHtml(n));
    }

    function controls(rests) {
      return `<div class="js-ctl">${rests ? `<select id="jsRest"><option value="">${t.allRest}</option>${rests.map((r) => `<option value="${esc(r.id)}" ${st.r === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select>` : ''}
        ${periodHtml()}<span class="js-more"><label><input type="checkbox" id="jsTests" ${st.tests ? 'checked' : ''}> ${t.withTests}</label><button data-recalc="1">↻ ${t.recalc}</button></span></div>${tilesHtml()}`;
    }

    let rests = null, seq = 0;
    // keep — пересчёт после отметки «Тест»: журнал остаётся открытым, раскрытые визиты и прокрутка — на месте
    async function load(keep) {
      const my = ++seq, key = `${st.r}|${st.tests ? 1 : 0}`, days = keep !== false || key !== perKey;
      const was = keep && {
        open: [...el.querySelectorAll('details')].map((x) => x.open),
        vlog: [...el.querySelectorAll('.js-vrow')].map((x) => x.previousElementSibling?.querySelector('[data-vlog]')?.dataset.vlog).filter(Boolean),
        y: window.scrollY, sc: [...el.querySelectorAll('.js-wrap')].map((x) => x.scrollLeft),
      };
      if (keep) el.querySelectorAll('[data-visit], [data-visitall]').forEach((x) => { x.disabled = true; });
      else { cur = null; if (key !== perKey) per = null; el.innerHTML = controls(rests) + `<p class="js-hint">${t.loading}</p>`; drawAll(el); over?.classList.add('jb-wait'); }
      let d;
      try { d = await opt.load({ from: st.from, to: st.to, k: st.kind, r: st.r, tests: st.tests ? 1 : 0, days: days ? 1 : 0 }); } catch (e) { d = { error: e.message }; }
      if (my !== seq) return; // за это время выбрали другой период
      if (d.error && over) closeFull();
      if (d.error) { el.innerHTML = controls(rests) + `<p class="js-none">${esc(d.error)}</p>`; return; }
      if (opt.admin) rests = d.restaurants;
      boosts = [];
      if (d.periods) { per = d.periods; perKey = key; }
      const one = opt.admin ? d.restaurant : d;
      report = one ? { boost: one.boost, name: one.name, cmp: one.cmp } : { net: d.network.network, cmp: d.network.cmp };
      cur = report.net ? netTotals(netList(report.net), report.cmp) : totals(report.boost);
      el.innerHTML = controls(rests) + `<div class="js-body">${opt.admin ? adminHtml(d) : restaurantHtml(d)}</div>`;
      drawAll(el);
      if (over) renderFull();
      if (!was) return;
      el.querySelectorAll('details').forEach((x, i) => { if (was.open[i]) x.open = true; });
      for (const i of was.vlog) el.querySelector(`[data-vlog="${i}"]`)?.click();
      el.querySelectorAll('.js-wrap').forEach((x, i) => { x.scrollLeft = was.sc[i] || 0; });
      window.scrollTo(0, was.y);
    }
    function onClick(e) {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.csv) return csv(b.dataset.csv);
      if (b.dataset.bfull) return boostFull();
      if (b.dataset.bclose) return closeFull();
      if (b.dataset.bpdf) return busy(b, async () => saveFile(await pdfFile()));
      if (b.dataset.bsend) return busy(b, () => sendReport(b.dataset.bsend));
      if (b.dataset.brest) { st.r = b.dataset.brest; (over || window).scrollTo(0, 0); return load(false); }
      // график месяца: по дням или по неделям — без нового запроса
      if (b.dataset.wk) { weeksOn = b.dataset.wk === '1'; boosts = []; const x = b.closest('.jb'), o = x.querySelector('.js-ex')?.open, box = document.createElement('div'); box.innerHTML = reportHtml(!!over); x.replaceWith(box.firstElementChild); const now = (over || el).querySelector('.jb'); if (o) now.querySelector('.js-ex').open = true; if (over) { const y = el.querySelector('.jb'); if (y) { box.innerHTML = reportHtml(); y.replaceWith(box.firstElementChild); } } drawAll(el); if (over) drawAll(over); return; }
      if (b.dataset.kind) { preset(b.dataset.kind); return load(false); }
      if (b.dataset.tile) { setPeriod(st.kind, ...b.dataset.tile.split('|')); return load(false); }
      if (b.dataset.vlog !== undefined) {
        const tr = b.closest('tr'), next = tr.nextElementSibling;
        if (next?.classList.contains('js-vrow')) { next.remove(); b.textContent = '▸'; return; }
        tr.insertAdjacentHTML('afterend', `<tr class="js-vrow"><td colspan="7">${visitLogHtml(visits[Number(b.dataset.vlog)])}</td></tr>`);
        b.textContent = '▾';
        return;
      }
      if (b.dataset.recalc) return load();
      // журнал визитов: фильтр по цвету и порядок — без сворачивания журнала
      if (b.dataset.vcat !== undefined) { st.vcat = b.dataset.vcat; return load(true); }
      if (b.dataset.vsort) { st.vsort = b.dataset.vsort; return load(true); }
      if (b.dataset.go) {
        const box = b.closest('.js-own'), x = box.querySelector('[data-df]').value, y = box.querySelector('[data-dt]').value;
        if (x && y) { setPeriod('c', x, y); load(false); }
      }
    }
    el.onclick = onClick;
    el.onchange = async (e) => {
      if (e.target.id === 'jsRest') { st.r = e.target.value; load(false); }
      if (e.target.id === 'jsTests') { st.tests = e.target.checked; load(false); }
      if (e.target.dataset.visit !== undefined) {
        const v = visits[Number(e.target.dataset.visit)], at = new Date(v.from + TZ).toISOString();
        await opt.markVisit(v.ids, e.target.checked, st.r, `${v.table}, визит ${at.slice(8, 10)}.${at.slice(5, 7)} ${at.slice(11, 16)}`);
        load(true);
      }
      // все визиты периода разом (не только 300 последних в журнале)
      if (e.target.dataset.visitall && markAll) {
        const on = e.target.checked;
        if (!confirm((on ? t.markAllQ : t.unmarkAllQ).replace('{n}', markAll.n))) { e.target.checked = !on; return; }
        const d1 = new Date(st.from + TZ).toISOString(), d2 = new Date(st.to - 1 + TZ).toISOString(), dm = (x) => `${x.slice(8, 10)}.${x.slice(5, 7)}`;
        await opt.markVisit(markAll.ids, on, st.r, `все визиты за ${dm(d1)}${dm(d1) === dm(d2) ? '' : '–' + dm(d2)} (${markAll.n})`);
        load(true);
      }
    };
    // повернули экран или изменили окно — график под новую ширину
    // (вкладку в ЛК открывают много раз — прежний наблюдатель с прежними цифрами убираем)
    el._jsRo?.disconnect();
    if (window.ResizeObserver) (el._jsRo = new ResizeObserver(() => { for (const r of [el, over]) if (r && [...r.querySelectorAll('[data-jb]')].some((x) => x.clientWidth && x.clientWidth !== x._w)) drawAll(r); })).observe(el);
    load();
  }

  // Оформление — один раз на страницу
  const css = `.js-ctl{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin:8px 0 12px}.js-ctl button,.js-seg button{font:inherit;font-size:15px;color:#1f1a17;cursor:pointer;margin:0;width:auto}
.js-ctl select,.js-ctl input[type=date]{min-height:44px;padding:0 10px;border:1px solid #ded7cf;border-radius:11px;background:#fff;font:inherit;font-size:16px;margin:0;width:auto;color:#1f1a17}.js-ctl label{display:inline-flex;align-items:center;gap:6px;margin:0;font-size:15px}.js-ctl input[type=checkbox]{width:18px;height:18px;margin:0}
.js-seg{display:inline-flex;background:#ebe6e0;border-radius:12px;padding:4px}.js-seg button{min-height:38px;padding:0 16px;border:0;border-radius:9px;background:none;font-weight:550;box-shadow:none}.js-seg button.on{background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.18)}
.js-own,.js-more{display:inline-flex;flex-wrap:wrap;gap:8px 12px;align-items:center}.js-own button,.js-more button{min-height:42px;padding:0 16px;border-radius:11px;border:1px solid #ded7cf;background:#fff}.js-own button{background:#1f1a17;border-color:#1f1a17;color:#fff}
.js-tiles{display:flex;gap:10px;overflow-x:auto;margin:0 0 14px;padding:3px;min-height:92px;position:relative}.js-tiles button{flex:0 0 auto;min-width:168px;text-align:left;padding:11px 16px 12px;border-radius:14px;border:1.5px solid #ded7cf;background:#fff;color:#1f1a17;display:flex;flex-direction:column;gap:1px;font:inherit;line-height:1.45;cursor:pointer;margin:0;width:auto}
.js-tiles b{font-size:19px;line-height:1.25}.js-tiles span{font-size:14px;color:#6d635b;white-space:nowrap}.js-tiles small{font-size:13px;color:#1f66ba;white-space:nowrap}.js-tiles .on{background:#1f1a17;border-color:#1f1a17;color:#fff}.js-tiles .on span{color:#d6cdc4}.js-tiles .on small{color:#a5cdfa}.js-t-w button{min-width:142px}.js-t-w b{font-size:17px}
.js-ctl button:focus-visible,.js-seg button:focus-visible,.js-tiles button:focus-visible,.jb button:focus-visible,.jb-plot:focus-visible{outline:3px solid #257de0;outline-offset:2px}
.js-cards{display:flex;flex-wrap:wrap;gap:10px;margin:6px 0 10px}.js-card{background:#fff;border-radius:12px;padding:10px 14px;min-width:150px;flex:1 1 150px;display:flex;flex-direction:column;gap:2px;box-shadow:0 1px 3px rgba(0,0,0,.06)}
.js-card span{font-size:12px;color:#8a7f76}.js-card b{font-size:22px}.js-up{color:#1a7f37}.js-down{color:#c62828}.js-hint,.js-none{color:#8a7f76;font-size:13px}
.js-th{display:flex;align-items:center;gap:10px}.js-th button{padding:4px 10px;border-radius:8px;border:1px solid #ddd;background:#fff;color:#222;cursor:pointer;font-size:12px;margin:0}
.js-wrap{overflow-x:visible}.js-tbl{border-collapse:collapse;width:100%;background:#fff;border-radius:10px;font-size:14px}.js-tbl th,.js-tbl td{padding:6px 8px;border-bottom:1px solid #eee;text-align:left;white-space:normal;overflow-wrap:break-word;vertical-align:top}
.js-tbl .js-nw{white-space:nowrap}.js-tbl .js-tc{width:1%}.js-tbl th.js-tc .js-all{white-space:normal;font-size:12px}.js-tbl .js-when{width:150px;min-width:150px}
@media (max-width:760px){.js-tbl thead{display:none}.js-tbl,.js-tbl tbody,.js-tbl tr,.js-tbl td{display:block;width:auto}.js-tbl tr{border-bottom:1px solid #e6dfd8;padding:6px 10px}
.js-tbl td{border:0;padding:2px 0}.js-tbl td[data-l]:not(:empty)::before{content:attr(data-l) ': ';color:#8a7f76;font-size:12px}.js-tbl tr.js-vrow td::before{content:none}}
.js-tbl th{font-size:12px;color:#8a7f76;white-space:normal}.js-charts{display:flex;flex-wrap:wrap;gap:12px}.js-chart{background:#fff;border-radius:12px;padding:10px;flex:1 1 320px}
.js-chart h4{margin:0 0 8px;font-size:13px}.js-bars{display:flex;align-items:flex-end;gap:2px;height:120px}.js-bars div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}
.js-test td{color:#b0a69c}.js-ex{background:#fff;border-radius:12px;padding:8px 12px;margin:0 0 10px}.js-ex summary{cursor:pointer;font-weight:600}.js-ex label{display:inline-block;margin:4px 14px 4px 0;white-space:nowrap}
.js-ex .js-all{font-weight:400;white-space:nowrap;color:#222;display:inline-flex;align-items:center;gap:4px;margin-top:2px}.js-errh{color:#c62828}.js-errs{display:flex;flex-wrap:wrap;gap:10px;margin:6px 0 14px}.js-err{flex:1 1 300px;background:#fff;border-radius:12px;padding:10px 14px;border-left:6px solid #2e7d32;box-shadow:0 1px 3px rgba(0,0,0,.06)}
.js-err.bad{border-color:#c62828;background:#fff5f5}.js-err>summary{display:flex;justify-content:space-between;align-items:center;gap:10px;cursor:pointer;font-size:14px}.js-err>summary b{font-size:22px;white-space:nowrap}
.js-err.bad>summary b{color:#c62828}.js-err.warnc{border-color:#f5a623;background:#fffaf0}.js-err.warnc>summary b{color:#b26a00}.js-warnc{color:#b26a00}.js-err.ok>summary b{color:#2e7d32}.js-err.ok>summary{cursor:default}
.js-elist{margin:6px 0 2px;padding-left:16px;font-size:13px;line-height:1.5}.js-elist summary{cursor:pointer}.js-edish{margin:4px 0 8px;padding:6px 10px;background:#fff;border-radius:8px;max-width:420px}
.js-edish div{display:flex;justify-content:space-between;gap:12px}.js-etot{border-top:1px solid #eee;margin-top:3px;padding-top:3px}
.js-vfilt{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0 8px}.js-vfilt button{padding:4px 10px;border-radius:999px;border:1px solid #ddd;background:#fff;color:#222;cursor:pointer;font-size:13px;margin:0}
.js-vfilt button.on{background:#222;color:#fff;border-color:#222}.js-vfilt i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;vertical-align:middle}
.js-vc-money i{background:#2e7d32}.js-vc-cancel i{background:#c62828}.js-vc-empty i{background:#1f1a17}.js-vc-test i{background:#b0a69c}.js-vfilt .js-hint{margin-left:8px}
.js-c-money td{color:#1a7f37}.js-c-cancel td{color:#c62828}.js-c-empty td{color:#1f1a17}.js-c-money td:first-child{box-shadow:inset 4px 0 #2e7d32}.js-c-cancel td:first-child{box-shadow:inset 4px 0 #c62828}
.js-c-empty td:first-child{box-shadow:inset 4px 0 #1f1a17}.js-c-test td:first-child{box-shadow:inset 4px 0 #d8d0c8}.js-vbtn{padding:0 6px!important;margin:0!important;border:1px solid #ddd;border-radius:6px;background:#fff;color:#222;cursor:pointer;font-size:12px}
.js-vlog{margin:2px 0 6px;padding-left:18px;font-size:13px;line-height:1.5}.js-vlog .js-warn{color:#c62828}.js-vrow td{background:#faf7f4}
.js-bars i{display:block;width:100%;background:#c8553d;border-radius:3px 3px 0 0;min-height:1px}.js-bars span{font-size:9px;color:#8a7f76;margin-top:2px}.js-body h3{margin:18px 0 6px}
.jb{background:#fff;border-radius:18px;padding:22px 26px;margin:14px 0 18px;box-shadow:0 1px 4px rgba(0,0,0,.07);color:#1f1a17;line-height:1.5}.jb *{box-sizing:border-box;min-width:0}
.jb-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px 20px}.jb-head h3{margin:0;font-size:24px;line-height:1.2}.jb-head p{margin:3px 0 0;color:#6d635b;font-size:14px}
.jb-btns{display:flex;flex-wrap:wrap;gap:8px}.jb-btns button,.jb-pop button,.jb-pop a{min-height:44px;padding:0 15px;border-radius:11px;border:1px solid #ded7cf;background:#fff;color:#1f1a17;cursor:pointer;font:inherit;font-size:15px;margin:0;width:auto;white-space:nowrap;display:inline-flex;align-items:center;gap:8px;text-decoration:none}.jb-btns svg{flex:none}
.jb .jb-pdf,.jb-pop .jb-pdf{background:#1f1a17;border-color:#1f1a17;color:#fff}.jb-btns button:disabled{opacity:.6;cursor:default}.jb .js-ctl{margin:18px 0 12px}.jb .js-tiles{margin:0}
.jb-sum{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 34px;margin:22px 0 0}.jb-sum span{display:block;font-size:15px;color:#6d635b}.jb-sum em{display:block;font-style:normal;font-size:15px;color:#6d635b;margin-top:3px}.jb-big{display:block;font-size:56px;line-height:1.05;font-weight:700;letter-spacing:-.025em;white-space:nowrap}.jb-big small{font-size:.42em;font-weight:600;letter-spacing:0;color:#6d635b}
.jb-d{display:block;font-style:normal;font-size:14px;font-weight:600;margin-top:3px}.jb-part{display:flex;gap:2px;height:14px;border-radius:7px;overflow:hidden;margin:16px 0 0}.jb-part i{display:block;min-width:3px}
.jb-ins{background:#f3f7fd;border-radius:14px;padding:14px 18px;margin:18px 0 0}.jb-ins b{display:block;font-size:18px;line-height:1.35;font-weight:650}.jb-ins span{font-size:14px;color:#6d635b}
.jb h4{margin:0;font-size:17px}.jb-ch{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin:24px 0 6px}.jb-ch .js-seg button{min-height:36px;padding:0 14px;font-size:14px}
.jb-leg{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:13.5px;color:#6d635b;margin:0 0 8px}.jb-leg span{display:inline-flex;align-items:center;gap:7px}.jb-leg i{width:12px;height:12px;border-radius:3px;flex:none}
.jb-plot{position:relative;touch-action:pan-y;user-select:none;-webkit-user-select:none}.jb-plot svg,.jb-mini svg{display:block}.jb-plot text{font-family:inherit;font-variant-numeric:tabular-nums}
.jb-tip{position:absolute;top:26px;background:#fff;border-radius:11px;box-shadow:0 4px 18px rgba(0,0,0,.2);padding:9px 13px;display:flex;flex-direction:column;pointer-events:none;font-size:13.5px;color:#6d635b;white-space:nowrap;z-index:2}.jb-tip[hidden]{display:none}.jb-tip b{font-size:19px;color:#1f1a17}.jb-tip strong{color:#1f66ba;font-weight:600}
.jb-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 32px;margin:26px 0 0}.jb-box h4{margin:0 0 8px}.jb-row{margin:0 0 13px}.jb-rl{display:flex;justify-content:space-between;gap:12px}.jb-rl b{white-space:nowrap}.jb-row small{color:#6d635b;font-size:13.5px}
.jb-hb{display:flex;gap:2px;height:9px;margin:4px 0 3px;background:#f1ede8;border-radius:5px;overflow:hidden}.jb-hb i{display:block;min-width:2px}
.jb-may{border:1.5px dashed #b9cbe4;border-radius:14px;padding:14px 18px;margin-top:22px}.jb-mh{display:flex;justify-content:space-between;align-items:baseline;gap:12px}.jb-mh h4{margin:0}.jb-mh b{font-size:20px;white-space:nowrap}.jb-mh b small{font-size:13px;font-weight:500;color:#746a61}.jb-may p{font-size:13px;color:#746a61;margin:4px 0 8px;line-height:1.45}.jb-may ul{list-style:none;margin:0;padding:0}.jb-may li{display:flex;gap:10px;align-items:baseline;padding:5px 0;border-top:1px solid #efeae5;font-size:14px}.jb-may li small{flex:1;color:#746a61;font-size:12px}.jb-may li b{white-space:nowrap}
.jb-note{font-size:13.5px;color:#6d635b;margin:16px 0 0;max-width:96ch}.jb .js-ex{background:#faf8f6;margin:14px 0 0}
.jb-net{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:14px;margin:22px 0 12px}.jb-card{display:flex;flex-direction:column;text-align:left;background:#faf8f6;border:1px solid #eae3dc;border-radius:16px;padding:16px 18px;font:inherit;line-height:1.5;color:#1f1a17;cursor:pointer;margin:0;width:auto}
.jb-card:hover{border-color:#c9c0b6}.jb-cn{font-size:18px;font-weight:650}.jb-card b{font-size:38px;line-height:1.1;letter-spacing:-.02em}.jb-card small{font-size:14.5px;color:#6d635b}.jb-card em{font-style:normal;color:#1f66ba;font-size:14.5px}.jb-mini{height:74px;margin:12px 0 8px}.jb-go{margin-top:auto}
.jb-full{position:fixed;inset:0;z-index:100000;background:#f6f4f1;overflow:auto;padding:22px}.jb-full .jb{max-width:1240px;margin:0 auto}.jb-on{overflow:hidden}.jb-wait{opacity:.55;pointer-events:none}
.jb-pop{position:fixed;inset:0;z-index:100001;background:rgba(31,26,23,.45);display:flex;align-items:center;justify-content:center;padding:16px}.jb-pop>div{background:#fff;color:#1f1a17;border-radius:18px;padding:22px 24px;max-width:440px}.jb-pop p{margin:0 0 14px;font-size:17px;line-height:1.45}
@media (max-width:760px){.jb{padding:18px 15px;border-radius:14px}.jb-sum{grid-template-columns:minmax(0,1fr);gap:16px}.jb-big{font-size:46px}.jb-two{grid-template-columns:minmax(0,1fr)}.jb-btns button{padding:0 12px;font-size:14px}.js-seg button{padding:0 12px}.jb-full{padding:0}.jb-full .jb{border-radius:0;min-height:100%}}`;
  const s = document.createElement('style');
  s.textContent = css;
  document.head.appendChild(s);
  window.JetStats = { mount };
})();
