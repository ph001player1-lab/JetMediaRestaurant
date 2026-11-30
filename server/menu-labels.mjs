// Produce translation suggestions, leaving the manager in control of saved wording.
const portion = /\s*[(（]\s*\d+(?:[.,]\d+)?\s*(?:g|gr|г|гр|กรัม|ก|克)\.?\s*[)）]\s*$/iu;
const normalize = (s) => s.trim().toLowerCase();

export async function suggestLabels(text, source, targets, menu, dictionary) {
  const labels = { [source]: text };
  const key = normalize(text);
  function take(entry, strip = false) {
    for (const lang of targets) {
      if (entry[lang] && !labels[lang]) labels[lang] = strip ? entry[lang].replace(portion, '') : entry[lang];
    }
  }
  for (const { name } of menu) {
    if (!name?.[source]) continue;
    const original = normalize(name[source]);
    if (original === key || original.replace(portion, '') === key) {
      const entry = { ...dictionary[name.en], ...name };
      take(entry, !portion.test(text));
    }
  }
  for (const [en, tr] of Object.entries(dictionary)) {
    const entry = { en, ...tr };
    if (entry[source] && normalize(entry[source]) === key) take(entry);
  }
  const missing = targets.filter((lang) => !labels[lang]);
  const apiKey = process.env.MENU_TRANSLATION_API_KEY;
  if (missing.length && apiKey) {
    await Promise.allSettled(missing.map(async (target) => {
      const res = await fetch('https://translation.googleapis.com/language/translate/v2', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': apiKey },
        body: JSON.stringify({ q: text, source, target: target === 'zh' ? 'zh-CN' : target, format: 'text' }),
        signal: AbortSignal.timeout(6500),
      });
      if (res.ok) {
        const value = (await res.json()).data?.translations?.[0]?.translatedText?.trim();
        if (value && value.length <= 120) labels[target] = value;
      }
    }));
  }
  return labels;
}
