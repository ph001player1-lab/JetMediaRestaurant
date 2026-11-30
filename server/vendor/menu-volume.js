// A measured portion has one quantity. Labels are generated for existing menu clients.
const MenuVolume = (() => {
  const units = { ru: 'мл', en: 'ml', th: 'มล.', zh: '毫升' };
  function parse(label) {
    const match = /^\s*(\d{1,7}(?:[.,]\d{1,3})?)\s*(?:мл\.?|ml\.?|มล\.?|毫升)\s*$/iu.exec(label);
    return match ? Number(match[1].replace(',', '.')) : null;
  }
  function labels(amount) {
    return Object.fromEntries(Object.entries(units).map(([lang, unit]) => [
      lang, (lang === 'ru' ? String(amount).replace('.', ',') : String(amount)) + (lang === 'zh' ? '' : ' ') + unit,
    ]));
  }
  function amounts(label) {
    return [...new Set(Object.values(label || {}).filter(Boolean).map(parse))];
  }
  return { parse, labels, amounts };
})();
if (typeof module !== 'undefined') module.exports = MenuVolume;
