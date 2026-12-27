// Статистика JET MEDIA: общий модуль для ЛК менеджера и админ-портала.
// JetStats.mount(el, { lang, admin, load(from, to, restaurantId) → Promise<data> })
(function () {
  const L = {
    ru: {
      today: 'Сегодня', yesterday: 'Вчера', d7: '7 дней', d30: '30 дней', month: 'Этот месяц', from: 'С', to: 'по', show: 'Показать',
      allRest: 'Все рестораны', loading: 'Считаю…', csv: 'Excel', none: 'Нет данных за период', prev: 'к прошлому периоду',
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
      bT: 'Допродажи', bSub: 'Что гости заказали благодаря планшету', bCol: 'Допродажи', bUpTo: 'до', bFull: 'На весь экран', bPdf: 'PDF', bClose: 'Закрыть',
      bHero: 'Допродажи за период', bShare: 'Доля в заказах гостей', bPor: 'Порций', bOrd: 'Заказов с допродажей', bAvg: 'В среднем за рабочий день', bExact: 'точно', bEstW: 'оценка',
      bIns: 'Когда планшеты работают весь день, гости докупают в среднем на {a} в день. Когда планшеты выключены или работают мало — на {b}.', bInsD: 'Обычных дней: {n}, дней без планшетов или почти без них: {m}.',
      bDay: 'Допродажи по дням', bWeek: 'Допродажи по неделям', bHours: 'Часы работы планшетов, всего за день', bHoursW: 'Часы работы планшетов, всего за неделю', bLegE: 'допродажи', bLegS: 'оценка сверху (до начала точного учёта)', bLegA: 'в среднем за 7 дней', bLegL: 'планшеты выключены или работали мало', bOffL: 'выключены', bLowL: 'мало работали',
      bNoTab: 'планшеты не включали', bTabs: 'планшетов', bHr: 'ч', bGuest: 'заказов гостей', bBy: 'Откуда допродажи', bDishes: 'Что докупают чаще', bShown: 'показали', bActs: 'нажали', bSold: 'заказали', bPors: 'порц.',
      bMay: 'Возможно, ещё через официанта', bMayUp: 'ещё до', bMayN: 'случаев: {n}', bMayD: 'Гость увидел акцию или блюдо и позвал официанта, а с планшета не заказал. Что он взял, видно только в кассе, поэтому в общую сумму это не входит. Считаем по одной порции.', bMayC: 'возможно', bHow1: { cart: 'лежало в корзине', open: 'открывали блюдо', advice: 'советовал персонаж', screen: 'было на экране' },
      bSrc: { slide: 'Карусель на экране', hint: 'Подсказки «добавьте к заказу»', av: 'Советы ИИ-персонажа', day: 'Раздел «Блюдо дня»', promo: 'Акции из меню', waiter: 'Через официанта (он подтвердил)' },
      bAll: 'Все цифры и Excel', bDate: 'День', bSlides: 'Слайды карусели', bSlide: 'Слайд', bTap: 'Нажали «Заказать»', bOff: 'сейчас не показывается', bRests: 'Допродажи по ресторанам', bOpen: 'Подробнее', bNone: 'Допродаж за этот период не было.',
      bHow: 'Каждая порция считается один раз — по тому, откуда гость добавил блюдо. Отменённые и тестовые заказы не входят.', bSince: 'Точный учёт — с {d}.', bEstH: 'Более ранние заказы — оценка сверху: часть этих блюд гости могли найти в меню сами.', bEstA: 'Пока это оценка сверху: часть этих блюд гости могли найти в меню сами.', bInsE: 'Суммы — оценка сверху.',
    },
    en: {
      today: 'Today', yesterday: 'Yesterday', d7: '7 days', d30: '30 days', month: 'This month', from: 'From', to: 'to', show: 'Show',
      allRest: 'All restaurants', loading: 'Calculating…', csv: 'Excel', none: 'No data for the period', prev: 'vs previous period',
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
      bT: 'Extra sales', bSub: 'What guests ordered thanks to the tablet', bCol: 'Extra sales', bUpTo: 'up to', bFull: 'Full screen', bPdf: 'PDF', bClose: 'Close',
      bHero: 'Extra sales in the period', bShare: 'Share of guest orders', bPor: 'Portions', bOrd: 'Orders with extra sales', bAvg: 'Average per working day', bExact: 'exact', bEstW: 'estimate',
      bIns: 'When tablets work all day, guests add {a} a day on average. When tablets are off or barely on, {b}.', bInsD: 'Normal days: {n}; days with tablets off or barely on: {m}.',
      bDay: 'Extra sales by day', bWeek: 'Extra sales by week', bHours: 'Tablet hours, total per day', bHoursW: 'Tablet hours, total per week', bLegE: 'extra sales', bLegS: 'upper estimate (before exact counting)', bLegA: '7-day average', bLegL: 'tablets off or barely on', bOffL: 'off', bLowL: 'barely on',
      bNoTab: 'tablets were off', bTabs: 'tablets', bHr: 'h', bGuest: 'guest orders', bBy: 'Where extra sales come from', bDishes: 'What guests add most', bShown: 'shown', bActs: 'tapped', bSold: 'ordered', bPors: 'pcs',
      bMay: 'Possibly more, through the waiter', bMayUp: 'up to', bMayN: '{n} times', bMayD: 'The guest saw a promo or a dish and called the waiter, but did not order from the tablet. Only the till shows what they took, so this is not in the total. Counted as one portion each.', bMayC: 'possible', bHow1: { cart: 'was in the cart', open: 'opened the dish', advice: 'advised by the host', screen: 'was on screen' },
      bSrc: { slide: 'On-screen carousel', hint: '“Add to your order” suggestions', av: 'AI host advice', day: '“Dish of the day” section', promo: 'Promos from the menu', waiter: 'Through the waiter (confirmed)' },
      bAll: 'All figures and Excel', bDate: 'Day', bSlides: 'Carousel slides', bSlide: 'Slide', bTap: 'Tapped “Order”', bOff: 'not shown now', bRests: 'Extra sales by restaurant', bOpen: 'Details', bNone: 'No extra sales in this period.',
      bHow: 'Each portion is counted once, by where the guest added the dish from. Cancelled and test orders are left out.', bSince: 'Exact counting since {d}.', bEstH: 'Earlier orders are an upper estimate: guests may have found some of these dishes in the menu themselves.', bEstA: 'This is an upper estimate: guests may have found some of these dishes in the menu themselves.', bInsE: 'Amounts are an upper estimate.',
    },
    th: {
      today: 'วันนี้', yesterday: 'เมื่อวาน', d7: '7 วัน', d30: '30 วัน', month: 'เดือนนี้', from: 'จาก', to: 'ถึง', show: 'แสดง',
      allRest: 'ทุกร้าน', loading: 'กำลังคำนวณ…', csv: 'Excel', none: 'ไม่มีข้อมูลในช่วงนี้', prev: 'เทียบกับช่วงก่อน',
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
      bT: 'ยอดขายเพิ่ม', bSub: 'สิ่งที่แขกสั่งเพราะแท็บเล็ต', bCol: 'ยอดขายเพิ่ม', bUpTo: 'ไม่เกิน', bFull: 'เต็มจอ', bPdf: 'PDF', bClose: 'ปิด',
      bHero: 'ยอดขายเพิ่มในช่วงนี้', bShare: 'สัดส่วนในออร์เดอร์ของแขก', bPor: 'จำนวนที่', bOrd: 'ออร์เดอร์ที่มียอดขายเพิ่ม', bAvg: 'เฉลี่ยต่อวันทำงาน', bExact: 'แน่นอน', bEstW: 'ประมาณ',
      bIns: 'เมื่อแท็บเล็ตเปิดทั้งวัน แขกสั่งเพิ่มเฉลี่ยวันละ {a} เมื่อแท็บเล็ตปิดหรือเปิดน้อย เหลือวันละ {b}', bInsD: 'วันปกติ {n} วัน วันที่แท็บเล็ตปิดหรือเปิดน้อย {m} วัน',
      bDay: 'ยอดขายเพิ่มรายวัน', bWeek: 'ยอดขายเพิ่มรายสัปดาห์', bHours: 'ชั่วโมงทำงานของแท็บเล็ต รวมต่อวัน', bHoursW: 'ชั่วโมงทำงานของแท็บเล็ต รวมต่อสัปดาห์', bLegE: 'ยอดขายเพิ่ม', bLegS: 'ประมาณการสูงสุด (ก่อนเริ่มนับละเอียด)', bLegA: 'เฉลี่ย 7 วัน', bLegL: 'แท็บเล็ตปิดหรือเปิดน้อย', bOffL: 'ปิด', bLowL: 'เปิดน้อย',
      bNoTab: 'ไม่ได้เปิดแท็บเล็ต', bTabs: 'แท็บเล็ต', bHr: 'ชม.', bGuest: 'ออร์เดอร์ของแขก', bBy: 'ยอดขายเพิ่มมาจากไหน', bDishes: 'เมนูที่แขกสั่งเพิ่มบ่อย', bShown: 'แสดง', bActs: 'แตะ', bSold: 'สั่ง', bPors: 'ที่',
      bMay: 'อาจมีเพิ่มผ่านพนักงาน', bMayUp: 'อีกไม่เกิน', bMayN: '{n} ครั้ง', bMayD: 'ลูกค้าเห็นโปรโมชันหรือเมนูแล้วเรียกพนักงาน แต่ไม่ได้สั่งจากแท็บเล็ต สิ่งที่สั่งจริงมีแค่ในเครื่องแคชเชียร์ จึงไม่รวมในยอดด้านบน คิดครั้งละหนึ่งที่', bMayC: 'อาจเพิ่ม', bHow1: { cart: 'อยู่ในตะกร้า', open: 'เปิดดูเมนู', advice: 'ผู้ช่วยแนะนำ', screen: 'อยู่บนหน้าจอ' },
      bSrc: { slide: 'สไลด์บนหน้าจอ', hint: 'คำแนะนำ “สั่งเพิ่ม”', av: 'คำแนะนำจากผู้ช่วย AI', day: 'หมวด “เมนูประจำวัน”', promo: 'โปรโมชันจากเมนู', waiter: 'ผ่านพนักงาน (ยืนยันแล้ว)' },
      bAll: 'ตัวเลขทั้งหมดและ Excel', bDate: 'วัน', bSlides: 'สไลด์', bSlide: 'สไลด์', bTap: 'แตะ “สั่ง”', bOff: 'ตอนนี้ไม่แสดง', bRests: 'ยอดขายเพิ่มตามร้าน', bOpen: 'รายละเอียด', bNone: 'ช่วงนี้ไม่มียอดขายเพิ่ม',
      bHow: 'แต่ละที่นับครั้งเดียว ตามจุดที่แขกกดเพิ่มเมนู ไม่รวมออร์เดอร์ที่ยกเลิกและออร์เดอร์ทดสอบ', bSince: 'นับแบบละเอียดตั้งแต่ {d}', bEstH: 'ออร์เดอร์ก่อนหน้านั้นเป็นประมาณการสูงสุด บางเมนูแขกอาจหาเจอเองในเมนู', bEstA: 'ตัวเลขนี้เป็นประมาณการสูงสุด บางเมนูแขกอาจหาเจอเองในเมนู', bInsE: 'ยอดเงินเป็นประมาณการสูงสุด',
    },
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
    const st = { from: dayStart(-6), to: dayStart(1), r: '', preset: 'd7' };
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

    function summaryHtml(s, p, re) {
      return `<h3>${t.summary}</h3><div class="js-cards">
        ${card(t.orders, s.orders, delta(s.orders, p?.orders))}${card(t.revenue, money(s.revenue), delta(s.revenue, p?.revenue))}
        ${card(t.avg, money(s.avg), delta(s.avg, p?.avg))}${card(t.calls, s.calls, delta(s.calls, p?.calls))}${card(t.bills, s.bills)}
        ${card(t.opens, s.opens, delta(s.opens, p?.opens))}${card(t.conversion, s.conversion == null ? '—' : `${s.conversion}%`)}
        ${s.phoneOrders ? card(t.phoneOrders, s.phoneOrders) : ''}</div>
        <p class="js-hint">${t.hint} ${p ? `▲▼ — ${t.prev}` : ''}</p>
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
    // ---------- Допродажи: отчёт, который можно показать владельцу. Сверху — сумма и вывод, ниже — график по дням, а под ним
    // на той же шкале дат — часы работы планшетов: видно, что без планшетов допродажи пропадают. Цвет один: точный учёт — ярче, оценка — светлее
    const BC = { on: '#257de0', est: '#84b9f3', line: '#1f1a17', tab: '#b9b0a7', low: '#fdebdf', grid: '#ece7e1', ink: '#1f1a17', mute: '#746a61' };
    let boosts = [];
    const fill = (x, o) => x.replace(/\{(\w)\}/g, (m, k) => o[k]);
    const num = (v) => (v == null ? '—' : Number(v).toLocaleString('en')), raw = (v) => v ?? '';
    const dmy = (ts) => new Date(ts + TZ).toISOString().slice(0, 10).split('-').reverse().join('.'), dm2 = (d) => `${d.slice(8, 10)}.${d.slice(5, 7)}`;
    const about = (sum, est) => (est ? `<small>${t.bUpTo}</small> ` : '') + money(sum);
    // к прошлому такому же периоду
    const dlt = (now, est, prev) => { const was = prev ? prev.sum + prev.est : 0; if (!was || !now || (est ? now > est || prev.sum : prev.est)) return ''; const p = Math.round(((now - was) / was) * 100); return p ? `<span class="jb-d ${p > 0 ? 'js-up' : 'js-down'}">${p > 0 ? '▲' : '▼'} ${Math.abs(p)}% ${t.prev}</span>` : ''; };
    const hbar = (v, est, max) => `<div class="jb-hb">${v ? `<i style="width:${(v / max) * 100}%;background:${BC.on}"></i>` : ''}${est ? `<i style="width:${(est / max) * 100}%;background:${BC.est}"></i>` : ''}</div>`;
    function boostHtml(b, name, full) {
      if (!b) return '';
      const T = b.total, D = b.days, sum = T.sum, n = T.qty + T.estQty, work = D.full.days, head = `<div class="jb-head"><div><h3>${t.bT}${full && name ? ` · ${esc(name)}` : ''}</h3><p>${t.bSub} · ${period()}</p></div>
        <div class="jb-btns">${full ? `${window.print ? `<button data-bpdf="1">🖨 ${t.bPdf}</button>` : ''}<button data-bclose="1">✕ ${t.bClose}</button>` : `<button data-bfull="1">⛶ ${t.bFull}</button>`}</div></div>`;
      const note = `<p class="jb-note">${t.bHow} ${b.since ? fill(t.bSince, { d: dmy(b.since) }) : ''} ${T.est ? (b.since ? t.bEstH : t.bEstA) : ''}</p>`;
      const ins = D.low.days >= 2 && D.full.days >= 3 && D.full.avg > D.low.avg * 1.3
        ? `<div class="jb-ins"><b>${fill(t.bIns, { a: money(D.full.avg), b: money(D.low.avg) })}</b><span>${fill(t.bInsD, { n: D.full.days, m: D.low.days })} ${T.est ? t.bInsE : ''}</span></div>` : '';
      const tile = (l, v) => `<div class="jb-tile"><span>${esc(l)}</span><b>${v}</b></div>`;
      const top = `<div class="jb-top"><div class="jb-hero"><span>${t.bHero}</span><b>${about(sum, T.est)}</b>${T.est && T.revenue ? `<em>${t.bExact} ${money(T.revenue)} + ${t.bEstW} ${money(T.est)}</em>` : ''}${dlt(sum, T.est, b.prev)}</div>
        ${tile(t.bShare, T.share == null ? '—' : `${T.share}%`)}${tile(t.bPor, num(n))}${tile(t.bOrd, num(T.orders))}${tile(t.bAvg, work ? money(D.full.avg) : '—')}</div>`;
      let chart = '';
      if (D.list.length > 1) {
        const weeks = D.list.length > 70, id = boosts.push({ D, weeks }) - 1, key = (c, l) => `<span><i style="background:${c}"></i>${l}</span>`;
        chart = `<div class="jb-box"><h4>${weeks ? t.bWeek : t.bDay}, ฿</h4><div class="jb-leg">${T.revenue ? key(BC.on, t.bLegE) : ''}${T.est ? key(BC.est, t.bLegS) : ''}${weeks || D.list.length < 8 ? '' : `<span><i class="ln" style="background:${BC.line}"></i>${t.bLegA}</span>`}${!weeks && D.low.days ? key(BC.low, t.bLegL) : ''}</div>
          <div class="jb-plot" data-jb="${id}" tabindex="0" role="img" aria-label="${esc(`${weeks ? t.bWeek : t.bDay}: ${money(sum)}`)}"></div></div>`;
      }
      const rows = b.rows.filter((x) => x.revenue + x.est || x.qty + x.estQty || x.shown).sort((a, c) => c.revenue + c.est - a.revenue - a.est), mr = Math.max(1, ...rows.map((x) => x.revenue + x.est));
      const dish = b.dishes.slice(0, Math.max(5, rows.length)), md = Math.max(1, ...dish.map((x) => x.revenue + x.est));
      const line = (l, x, m, sub) => `<div class="jb-row"><div class="jb-rl"><span>${esc(l)}</span><b>${money(x.revenue + x.est)}</b></div>${hbar(x.revenue, x.est, m)}<small>${sub}</small></div>`;
      const pan = n ? `<div class="jb-two"><div class="jb-box"><h4>${t.bBy}</h4>${rows.map((x) => line(t.bSrc[x.k] || x.k, x, mr, [x.shown ? `${t.bShown} ${num(x.shown)}` : '', x.acts ? `${t.bActs} ${num(x.acts)}` : '', `${t.bSold} ${num(x.qty + x.estQty)} ${t.bPors}`].filter(Boolean).join(' → '))).join('')}</div>
        <div class="jb-box"><h4>${t.bDishes}</h4>${dish.map((x) => line(x.name, x, md, `${num(x.qty + x.estQty)} ${t.bPors} · ${esc(t.bSrc[x.k] || x.k)}`)).join('')}</div></div>` : `<p class="js-none">${t.bNone}</p>`;
      const M = b.maybe, may = M?.n ? `<div class="jb-may"><div class="jb-mh"><h4>${t.bMay}</h4><b>${M.sum ? `<small>${t.bMayUp}</small> ${money(M.sum)}` : fill(t.bMayN, { n: num(M.n) })}</b></div><p>${t.bMayD}</p><ul>${M.dishes.slice(0, full ? 3 : 6).map((x) =>
        `<li><span>${esc(x.name)}</span><small>${Object.keys(t.bHow1).filter((k) => x.how[k]).map((k) => `${t.bHow1[k]}${x.n > 1 ? ` ${num(x.how[k])}` : ''}`).join(', ')}</small><b>${x.n > 1 ? `${num(x.n)} × ` : ''}${x.sum ? money(Math.round(x.sum / x.n)) : '—'}</b></li>`).join('')}</ul></div>` : '';
      const all = full ? '' : `<details class="js-ex"><summary>${t.bAll}</summary>`
        + table('boostD', t.bDay, [[t.bDate, 'd', (v) => esc(v.split('-').reverse().join('.')), (v) => v], [t.bT, 'sum', (v, r) => money(v + r.est), (v, r) => v + r.est], [t.bEstW, 'est', money, (v) => v], ...(M?.sum ? [[t.bMayC, 'may', (v) => (v ? money(v) : '—'), (v) => v || 0]] : []), [t.qty, 'qty'], [t.orders, 'orders'], [t.revenue, 'guest', money, (v) => v], [t.hoursOn, 'hours'], [t.devices, 'tabs']], [...D.list].reverse())
        + (b.slides.length ? table('boostSl', t.bSlides, [[t.bSlide, 'name', (v, r) => `${esc(v)}${r.on ? '' : ` <small class="js-hint">(${t.bOff})</small>`}`, (v) => v], [t.imps, 'imps', num, raw], [t.bTap, 'taps'], [t.qty, 'qty'], [t.sum, 'revenue', money, (v) => v]], b.slides) : '')
        + (b.dishes.length ? table('boostDi', t.bDishes, [[t.dish, 'name'], [t.bBy, 'k', (v) => esc(t.bSrc[v] || v), (v) => t.bSrc[v] || v], [t.qty, 'qty', (v, r) => v + r.estQty, (v, r) => v + r.estQty], [t.sum, 'revenue', (v, r) => money(v + r.est), (v, r) => v + r.est]], b.dishes) : '') + '</details>';
      return `<section class="jb">${head}${top}${ins}${chart}${pan}${may}${note}${all}</section>`;
    }
    // Все рестораны (портал): у каждого сумма и маленький график в общем масштабе, по нажатию — подробный отчёт
    function boostNetHtml(list) {
      const l = list.filter((x) => x.boost && (x.boost.sum || x.boost.est || x.boost.days.some((d) => d.h))).sort((a, b) => b.boost.sum + b.boost.est - a.boost.sum - a.boost.est);
      if (!l.length) return '';
      const max = Math.max(1, ...l.flatMap((x) => x.boost.days.map((d) => d.v)));
      return `<section class="jb"><div class="jb-head"><div><h3>${t.bRests}</h3><p>${t.bSub} · ${period()}</p></div></div><div class="jb-net">${l.map((x) => {
        const id = boosts.push({ mini: x.boost.days, max }) - 1, sum = x.boost.sum + x.boost.est;
        return `<button class="jb-card" data-brest="${esc(x.id)}"><span class="jb-cn">${esc(x.name)}</span><b>${about(sum, x.boost.est)}</b><small>${x.boost.share == null ? '' : `${t.bShare}: ${x.boost.share}%`}${x.boost.may ? `<br>${t.bMayC}: +${money(x.boost.may)}` : ''}</small>${dlt(sum, x.boost.est, x.boost.prev)}
          <div class="jb-mini" data-jb="${id}"></div><em>${t.bOpen} →</em></button>`; }).join('')}</div>
        <div class="jb-leg">${l.some((x) => x.boost.sum) ? `<span><i style="background:${BC.on}"></i>${t.bLegE}</span>` : ''}${l.some((x) => x.boost.est) ? `<span><i style="background:${BC.est}"></i>${t.bLegS}</span>` : ''}${l.some((x) => x.boost.days.some((d) => d.low)) ? `<span><i style="background:${BC.low}"></i>${t.bLegL}</span>` : ''}</div></section>`;
    }
    const col = (x, y, w, h, c) => { const r = Math.min(4, w / 2, h); return h > 0 ? `<path fill="${c}" d="M${x} ${y + h}V${y + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${y + h}z"/>` : ''; };
    const lowRuns = (l) => { const out = []; l.forEach((x, i) => { if (!x.low) return; const p = out[out.length - 1]; if (p && p[1] === i - 1) p[1] = i; else out.push([i, i]); }); return out; };
    function drawMini(box, { mini: l, max }) {
      const W = box.clientWidth || 240, H = 64, bw = W / l.length, w = Math.max(1.5, Math.min(14, bw - 2));
      box.innerHTML = `<svg width="${W}" height="${H}">${lowRuns(l).map(([a, b]) => `<rect x="${a * bw}" y="0" width="${(b - a + 1) * bw}" height="${H}" fill="${BC.low}"/>`).join('')}
        <line x1="0" x2="${W}" y1="${H - .5}" y2="${H - .5}" stroke="${BC.grid}"/>${l.map((x, i) => col(i * bw + (bw - w) / 2, H - 1 - (x.v / max) * (H - 6), w, (x.v / max) * (H - 6), x.e ? BC.est : BC.on)).join('')}</svg>`;
    }
    function drawBoost(box, { D, weeks }) {
      let l = D.list;
      if (weeks) { const g = []; l.forEach((x, i) => { const k = Math.floor(i / 7); const y = (g[k] ??= { d: x.d, sum: 0, est: 0, qty: 0, orders: 0, guest: 0, hours: 0, tabs: 0 }); for (const f of ['sum', 'est', 'qty', 'orders', 'guest', 'hours']) y[f] += x[f]; y.tabs = Math.max(y.tabs, x.tabs); y.to = x.d; }); l = g; }
      const W = box.clientWidth || 600, L = 46, R = 8, T0 = 22, H1 = box.closest('.jb-pr') ? 150 : 190, G = 42, H2 = l.some((x) => x.hours) ? 66 : 0, y0 = T0 + H1, y2 = y0 + (H2 ? G + H2 : 0), H = y2 + 24, pw = W - L - R, bw = pw / l.length, w = Math.max(2, Math.min(24, bw - 2));
      const step = (m, n) => { const q = Math.max(m, 1) / n, p = 10 ** Math.floor(Math.log10(q)); return [1, 2, 5, 10].map((k) => k * p).find((k) => k >= q); };
      const mx = Math.max(...l.map((x) => x.sum + x.est)), s1 = Math.max(step(mx, 4), 10), top = Math.max(s1, Math.ceil(mx / s1) * s1), Y = (v) => y0 - (v / top) * H1;
      const hm = Math.max(1, ...l.map((x) => x.hours)), p2 = 10 ** Math.floor(Math.log10(hm)), t2 = [1, 1.2, 1.6, 2, 3, 4, 5, 6, 8, 10].map((k) => k * p2).find((k) => k >= hm), X = (i) => L + i * bw, tx = (x, y, v, a = 'start', c = BC.mute, e = '') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}" ${e}>${v}</text>`;
      let o = '';
      for (const [a, b] of lowRuns(l)) {
        const rw = (b - a + 1) * bw, off = l.slice(a, b + 1).filter((x) => x.hours < 1).length * 2 > b - a + 1, lab = off ? t.bOffL : t.bLowL;
        o += `<rect x="${X(a)}" y="${T0 - 18}" width="${rw}" height="${y2 - T0 + 18}" fill="${BC.low}"/>`;
        if (rw > lab.length * 6.4 + 8) o += tx(X(a) + rw / 2, T0 - 5, esc(lab), 'middle', '#8a4b22');
      }
      for (let v = 0; v <= top + 1e-6; v += s1) o += `<line x1="${L}" x2="${W - R}" y1="${Math.round(Y(v)) + .5}" y2="${Math.round(Y(v)) + .5}" stroke="${v ? BC.grid : '#cfc7be'}"/>` + tx(L - 8, Y(v) + 4, num(v), 'end');
      l.forEach((x, i) => { const cx = X(i) + (bw - w) / 2, h1 = (x.sum / top) * H1, h2 = (x.est / top) * H1, gap = h1 && h2 ? 2 : 0; o += h2 ? (h1 ? `<rect x="${cx}" y="${y0 - h1}" width="${w}" height="${h1}" fill="${BC.on}"/>` : '') + col(cx, y0 - h1 - gap - h2, w, h2, BC.est) : col(cx, y0 - h1, w, h1, BC.on); });
      // среднее за 7 дней (сегодняшний неполный день не входит)
      if (!weeks && l.length > 7) {
        const pts = []; l.forEach((x, i) => { if (i < 3 || x.d === isoTh(Date.now())) return; const z = l.slice(Math.max(0, i - 6), i + 1); pts.push([X(i) + bw / 2, Y(z.reduce((a, q) => a + q.sum + q.est, 0) / z.length)]); });
        o += `<path d="M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" opacity=".75"/><path d="M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${BC.line}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
      }
      if (H2) {
        const Z = (v) => y2 - (v / t2) * H2;
        o += tx(L, y0 + G - 14, esc(weeks ? t.bHoursW : t.bHours), 'start', BC.ink, 'font-weight="600"');
        for (const v of [0, t2 / 2, t2]) o += `<line x1="${L}" x2="${W - R}" y1="${Math.round(Z(v)) + .5}" y2="${Math.round(Z(v)) + .5}" stroke="${v ? BC.grid : '#cfc7be'}"/>` + tx(L - 8, Z(v) + 4, num(v), 'end');
        l.forEach((x, i) => { o += col(X(i) + (bw - w) / 2, Z(x.hours), w, y2 - Z(x.hours), BC.tab); });
      }
      const every = Math.ceil(l.length / Math.max(2, Math.floor(pw / 58)));
      l.forEach((x, i) => { if (i % every === 0) o += tx(X(i) + bw / 2, y2 + 17, dm2(x.d), 'middle'); });
      box.innerHTML = `<svg width="${W}" height="${H}">${o}<rect class="jb-cur" x="0" y="${T0}" width="${bw}" height="${y2 - T0}" fill="${BC.ink}" opacity="0"/></svg><div class="jb-tip" hidden></div>`;
      const cur = box.querySelector('.jb-cur'), tip = box.querySelector('.jb-tip');
      let at = -1;
      const show = (i) => {
        at = Math.max(0, Math.min(l.length - 1, i));
        const x = l[at], wd = t.wd[(new Date(`${x.d}T00:00:00Z`).getUTCDay() + 6) % 7];
        cur.setAttribute('x', X(at)); cur.setAttribute('opacity', '.07');
        tip.innerHTML = `<small>${weeks ? `${dm2(x.d)}–${dm2(x.to)}` : `${wd}, ${dm2(x.d)}`}</small><b>${about(x.sum + x.est, x.est)}</b><span>${num(x.qty)} ${t.bPors} · ${t.bGuest}: ${num(x.orders)}, ${money(x.guest)}</span><span>${x.hours ? `${num(Math.round(x.hours))} ${t.bHr}${x.tabs ? ` · ${t.bTabs}: ${x.tabs}` : ''}` : t.bNoTab}</span>`;
        tip.hidden = false;
        const c = X(at) + bw / 2, tw = tip.offsetWidth;
        tip.style.left = `${Math.max(0, Math.min(W - tw, c + 14 + tw > W ? c - tw - 14 : c + 14))}px`;
      };
      const hide = () => { at = -1; tip.hidden = true; cur.setAttribute('opacity', '0'); };
      box.onpointermove = box.onpointerdown = (e) => { const px = e.clientX - box.getBoundingClientRect().left; if (px < L - 6) hide(); else show(Math.floor((px - L) / bw)); };
      box.onpointerleave = (e) => { if (e.pointerType === 'mouse') hide(); };
      box.onblur = hide;
      box.onkeydown = (e) => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); show(at < 0 ? l.length - 1 : at + k); } else if (e.key === 'Escape' && at >= 0) { e.stopPropagation(); hide(); } };
    }
    const drawAll = (root) => root.querySelectorAll('[data-jb]').forEach((x) => { const b = boosts[Number(x.dataset.jb)]; if (b && x.clientWidth) { x._w = x.clientWidth; (b.mini ? drawMini : drawBoost)(x, b); } });
    // отчёт на весь экран: ничего лишнего, отсюда же — печать и PDF
    let lastRep = null, over = null;
    function boostFull() {
      if (!lastRep) return;
      over = document.createElement('div');
      over.className = 'jb-full js-body';
      over.innerHTML = boostHtml(lastRep.boost, lastRep.name, true);
      document.body.appendChild(over);
      document.body.classList.add('jb-on');
      drawAll(over);
      const close = () => { document.removeEventListener('keydown', esc1); document.body.classList.remove('jb-on'); over?.remove(); over = null; };
      const esc1 = (e) => { if (e.key === 'Escape') close(); };
      document.addEventListener('keydown', esc1);
      over.onclick = (e) => { const b = e.target.closest('button'); if (b?.dataset.bclose) close(); if (b?.dataset.bpdf) boostPrint(); };
    }
    // лист А4: график перерисовываем под ширину листа, потом — обратно
    function boostPrint() {
      const root = over, back = () => { window.removeEventListener('afterprint', back); root.classList.remove('jb-pr'); drawAll(root); };
      root.classList.add('jb-pr');
      drawAll(root);
      window.addEventListener('afterprint', back);
      window.print();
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
    const period = () => { const a = new Date(st.from + TZ).toISOString(), b = new Date(st.to - 1 + TZ).toISOString(), dm = (x) => `${x.slice(8, 10)}.${x.slice(5, 7)}`;
      return dm(a) === dm(b) ? dm(a) : `${dm(a)}–${dm(b)}`; };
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
      return errorsHtml(d.errors, d.name || '') + visitsHtml(d) + summaryHtml(d.summary, d.prev, d.reaction) + excludedHtml(d) + boostHtml(d.boost, d.name || '')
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
      return (d.restaurant ? '' : errorsHtml(n.errors, t.errAll) + summaryHtml(n.summary, n.prev, n.reaction) + boostNetHtml(n.network))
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
        + (d.restaurant ? `<hr><h2>${esc(d.restaurants.find((x) => x.id === st.r)?.name || '')}</h2>${restaurantHtml(d.restaurant)}` : avatarHtml(n.avatar) + timeHtml(n));
    }

    function controls(rests) {
      const pre = [['today', 0, 1], ['yesterday', -1, 0], ['d7', -6, 1], ['d30', -29, 1]];
      return `<div class="js-ctl">${pre.map(([k]) => `<button data-pre="${k}" class="${st.preset === k ? 'on' : ''}">${t[k]}</button>`).join('')}
        <button data-pre="month" class="${st.preset === 'month' ? 'on' : ''}">${t.month}</button>
        <label>${t.from} <input type="date" id="jsFrom" value="${isoTh(st.from)}"></label><label>${t.to} <input type="date" id="jsTo" value="${isoTh(st.to - 1)}"></label>
        <button data-go="1">${t.show}</button>
        <label><input type="checkbox" id="jsTests" ${st.tests ? 'checked' : ''}> ${t.withTests}</label>
        <button data-recalc="1">↻ ${t.recalc}</button>
        ${rests ? `<select id="jsRest"><option value="">${t.allRest}</option>${rests.map((r) => `<option value="${esc(r.id)}" ${st.r === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select>` : ''}</div>`;
    }

    let rests = null;
    // keep — пересчёт после отметки «Тест»: журнал остаётся открытым, раскрытые визиты и прокрутка — на месте
    async function load(keep) {
      const was = keep && {
        open: [...el.querySelectorAll('details')].map((x) => x.open),
        vlog: [...el.querySelectorAll('.js-vrow')].map((x) => x.previousElementSibling?.querySelector('[data-vlog]')?.dataset.vlog).filter(Boolean),
        y: window.scrollY, sc: [...el.querySelectorAll('.js-wrap')].map((x) => x.scrollLeft),
      };
      if (keep) el.querySelectorAll('[data-visit], [data-visitall]').forEach((x) => { x.disabled = true; });
      else el.innerHTML = controls(rests) + `<p class="js-hint">${t.loading}</p>`;
      const d = await opt.load(st.from, st.to, st.r, st.tests);
      if (d.error) { el.innerHTML = controls(rests) + `<p class="js-none">${esc(d.error)}</p>`; return; }
      if (opt.admin) rests = d.restaurants;
      boosts = [];
      lastRep = opt.admin ? d.restaurant : d;
      el.innerHTML = controls(rests) + `<div class="js-body">${opt.admin ? adminHtml(d) : restaurantHtml(d)}</div>`;
      drawAll(el);
      if (!was) return;
      el.querySelectorAll('details').forEach((x, i) => { if (was.open[i]) x.open = true; });
      for (const i of was.vlog) el.querySelector(`[data-vlog="${i}"]`)?.click();
      el.querySelectorAll('.js-wrap').forEach((x, i) => { x.scrollLeft = was.sc[i] || 0; });
      window.scrollTo(0, was.y);
    }
    el.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.csv) return csv(b.dataset.csv);
      if (b.dataset.bfull) return boostFull();
      if (b.dataset.brest) { st.r = b.dataset.brest; window.scrollTo(0, 0); return load(); }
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
      if (b.dataset.pre) {
        st.preset = b.dataset.pre;
        if (st.preset === 'month') { const n = new Date(Date.now() + TZ); st.from = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), 1) - TZ; st.to = dayStart(1); }
        else { const p = { today: [0, 1], yesterday: [-1, 0], d7: [-6, 1], d30: [-29, 1] }[st.preset]; st.from = dayStart(p[0]); st.to = dayStart(p[1]); }
        load();
      }
      if (b.dataset.go) {
        st.preset = '';
        st.from = fromIso(el.querySelector('#jsFrom').value);
        st.to = fromIso(el.querySelector('#jsTo').value) + 864e5;
        if (st.to <= st.from) st.to = st.from + 864e5;
        load();
      }
    };
    el.onchange = async (e) => {
      if (e.target.id === 'jsRest') { st.r = e.target.value; load(); }
      if (e.target.id === 'jsTests') { st.tests = e.target.checked; load(); }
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
    if (window.ResizeObserver) (el._jsRo = new ResizeObserver(() => { for (const r of [el, over]) if (r && !r.classList.contains('jb-pr') && [...r.querySelectorAll('[data-jb]')].some((x) => x.clientWidth && x.clientWidth !== x._w)) drawAll(r); })).observe(el);
    load();
  }

  // Оформление — один раз на страницу
  const css = `.js-ctl{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0 14px}.js-ctl button{padding:6px 12px;border-radius:8px;border:1px solid #ddd;background:#fff;color:#222;cursor:pointer;margin:0}
.js-ctl button.on{background:#222;color:#fff;border-color:#222}.js-ctl input,.js-ctl select{padding:5px 8px;border-radius:8px;border:1px solid #ddd;font:inherit}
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
.jb{background:#fff;border-radius:18px;padding:20px 22px;margin:18px 0;box-shadow:0 1px 4px rgba(0,0,0,.07);color:#1f1a17}.jb *{box-sizing:border-box}
.jb-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.jb-head h3{margin:0;font-size:22px}.jb-head p{margin:2px 0 0;color:#746a61;font-size:14px}
.jb-btns{display:flex;gap:8px;flex:none}.jb-btns button{padding:8px 14px;border-radius:10px;border:1px solid #ddd;background:#fff;color:#222;cursor:pointer;font:inherit;font-size:14px;margin:0;white-space:nowrap}
.jb-top{display:grid;grid-template-columns:minmax(220px,1.7fr) repeat(4,minmax(110px,1fr));gap:18px;align-items:end;margin:18px 0 16px}.jb-hero,.jb-tile{display:flex;flex-direction:column;gap:2px;min-width:0}
.jb-hero span,.jb-tile span{font-size:13px;color:#746a61;line-height:1.25}.jb-hero b{font-size:54px;line-height:1.05;font-weight:700;letter-spacing:-.02em;white-space:nowrap}.jb-hero b small{font-size:.45em;font-weight:600;letter-spacing:0}.jb-hero em{font-style:normal;font-size:13px;color:#746a61}
.jb-tile b{font-size:26px;font-weight:650}.jb-d{font-size:13px;font-weight:600}.jb-hero .jb-d.js-up{color:#1a7f37}.jb-hero .jb-d.js-down{color:#c62828}
.jb-ins{background:#f3f7fd;border-radius:14px;padding:14px 18px;margin:0 0 18px;display:flex;flex-direction:column;gap:4px}.jb-ins b{font-size:18px;line-height:1.35;font-weight:650}.jb-ins span{font-size:13px;color:#746a61}
.jb-box h4{margin:0 0 6px;font-size:15px}.jb-leg{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:12.5px;color:#746a61;margin:0 0 6px}.jb-leg span{display:inline-flex;align-items:center;gap:6px}.jb-leg i{width:11px;height:11px;border-radius:3px;flex:none}.jb-leg i.ln{height:2px;width:16px;border-radius:1px}
.jb-plot{position:relative;outline-offset:4px;touch-action:pan-y;user-select:none;-webkit-user-select:none}.jb-plot svg,.jb-mini svg{display:block}.jb-plot text{font-size:11.5px;font-family:inherit;font-variant-numeric:tabular-nums}
.jb-tip{position:absolute;top:26px;background:#fff;border-radius:10px;box-shadow:0 4px 18px rgba(0,0,0,.18);padding:8px 12px;display:flex;flex-direction:column;gap:1px;pointer-events:none;font-size:12.5px;color:#746a61;white-space:nowrap;z-index:2}.jb-tip[hidden]{display:none}.jb-tip b{font-size:18px;color:#1f1a17}.jb-tip b small{font-size:12px}
.jb-two{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:22px}.jb-row{margin:0 0 12px}.jb-rl{display:flex;justify-content:space-between;gap:10px;font-size:14px}.jb-rl b{white-space:nowrap}.jb-row small{color:#746a61;font-size:12px}
.jb-hb{display:flex;gap:2px;height:8px;margin:4px 0 3px;background:#f3efeb;border-radius:4px;overflow:hidden}.jb-hb i{display:block;height:8px;border-radius:0 4px 4px 0;min-width:2px}
.jb-may{border:1.5px dashed #b9cbe4;border-radius:14px;padding:14px 18px;margin-top:22px}.jb-mh{display:flex;justify-content:space-between;align-items:baseline;gap:12px}.jb-mh h4{margin:0}.jb-mh b{font-size:20px;white-space:nowrap}.jb-mh b small{font-size:13px;font-weight:500;color:#746a61}.jb-may p{font-size:13px;color:#746a61;margin:4px 0 8px;line-height:1.45}.jb-may ul{list-style:none;margin:0;padding:0}.jb-may li{display:flex;gap:10px;align-items:baseline;padding:5px 0;border-top:1px solid #efeae5;font-size:14px}.jb-may li small{flex:1;color:#746a61;font-size:12px}.jb-may li b{white-space:nowrap}
.jb-note{font-size:12.5px;color:#746a61;margin:14px 0 8px;line-height:1.45}.jb .js-ex{background:#faf8f6}
.jb-net{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin:14px 0 10px}.jb-card{display:flex;flex-direction:column;align-items:stretch;gap:2px;text-align:left;background:#faf8f6;border:1px solid #eee7e0;border-radius:14px;padding:14px 16px;font:inherit;color:#1f1a17;cursor:pointer;margin:0}
.jb-card:hover{border-color:#cfc7be}.jb-cn{font-size:15px;font-weight:600}.jb-card b{font-size:28px;line-height:1.15}.jb-card b small{font-size:14px}.jb-card>small{font-size:12.5px;color:#746a61}.jb-card em{font-style:normal;font-size:13px;color:#2370cd;margin-top:6px}.jb-mini{margin-top:auto;padding-top:8px;height:72px}
.jb-full{position:fixed;inset:0;z-index:100000;background:#f6f4f1;overflow:auto;padding:22px}.jb-full .jb{max-width:1180px;margin:0 auto;padding:28px 32px}.jb-on{overflow:hidden}
@media (max-width:900px){.jb-top{grid-template-columns:1fr 1fr}.jb-hero{grid-column:1/-1}.jb-two{grid-template-columns:1fr;gap:18px}}
@media (max-width:560px){.jb{padding:16px 14px;border-radius:14px}.jb-head{flex-wrap:wrap}.jb-hero b{font-size:44px}.jb-tile b{font-size:22px}.jb-ins b{font-size:16px}.jb-full{padding:0}.jb-full .jb{padding:16px 14px;border-radius:0;min-height:100%}}
.jb-pr{overflow:visible}.jb-pr .jb{width:720px;padding:0;margin:0;box-shadow:none}.jb-pr .jb-btns{display:none}.jb-pr .jb-top{grid-template-columns:1.6fr repeat(4,1fr);gap:12px}.jb-pr .jb-hero{grid-column:auto}.jb-pr .jb-hero b{font-size:40px}.jb-pr .jb-tile b{font-size:20px}.jb-pr .jb-tile span,.jb-pr .jb-hero span{font-size:11.5px}.jb-pr .jb-two{grid-template-columns:1fr 1fr}.jb-pr .jb-row{margin-bottom:7px}.jb-pr .jb-ins{padding:10px 14px;margin-bottom:14px}.jb-pr .jb-ins b{font-size:16px}.jb-pr .jb-two{margin-top:14px}.jb-pr .jb-may{margin-top:10px;padding:8px 14px}.jb-pr .jb-may p{font-size:11px;margin:2px 0 4px}.jb-pr .jb-may li{padding:2px 0;font-size:12.5px}.jb-pr .jb-mh b{font-size:16px}.jb-pr .jb-note{margin:6px 0 0;font-size:11px}
@media print{@page{size:A4;margin:12mm}body.jb-on{overflow:visible;background:#fff}body.jb-on>*:not(.jb-full){display:none!important}.jb-full{position:static;background:#fff;padding:0;overflow:visible}.jb,.jb *{-webkit-print-color-adjust:exact;print-color-adjust:exact}.jb-box,.jb-row{break-inside:avoid}}`;
  const s = document.createElement('style');
  s.textContent = css;
  document.head.appendChild(s);
  window.JetStats = { mount };
})();
