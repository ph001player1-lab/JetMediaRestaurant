// Suggest only exact matches from the project's reviewed menu dictionary.
export function suggestLabels(text, source, targets, dictionary) {
  const normalize = value => value.trim().toLowerCase().normalize('NFC');
  const key = normalize(text);
  const labels = { [source]: text };
  const entries = Object.entries(dictionary).map(([en, translations]) => ({ en, ...translations }))
    .filter(entry => entry[source] && normalize(entry[source]) === key);
  for (const lang of targets) {
    const values = new Set(entries.map(entry => entry[lang]).filter(Boolean));
    if (values.size === 1) labels[lang] = [...values][0];
  }
  return labels;
}
