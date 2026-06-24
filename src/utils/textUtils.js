// ---------------------------------------------------------------------------
// textUtils.js
// Lightweight, browser-only NLP pipeline: lowercase -> strip punctuation ->
// tokenize -> remove stopwords -> simple stemming -> simple lemmatization.
// No external NLP libraries needed.
// ---------------------------------------------------------------------------

// A compact English stopword list (enough for a classroom demo).
export const STOPWORDS = new Set(
  `a an the and or but if then else when at by for with about against between into
   through during before after above below to from up down in out on off over under
   again further once here there all any both each few more most other some such no nor
   not only own same so than too very can will just don should now i me my myself we our
   ours you your yours he him his she her it its they them their this that these those am
   is are was were be been being have has had do does did doing of as`
    .split(/\s+/)
    .filter(Boolean)
);

// Tiny irregular-form map to simulate lemmatization.
const LEMMA_MAP = {
  better: 'good',
  best: 'good',
  worse: 'bad',
  worst: 'bad',
  am: 'be',
  is: 'be',
  are: 'be',
  was: 'be',
  were: 'be',
  children: 'child',
  men: 'man',
  women: 'woman',
  mice: 'mouse',
  feet: 'foot',
  geese: 'goose',
  ran: 'run',
  went: 'go',
};

// Lowercase + remove punctuation/digits, collapse whitespace.
export function normalizeText(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ') // keep letters and spaces only
    .replace(/\s+/g, ' ')
    .trim();
}

// Split normalized text into word tokens.
export function tokenize(text) {
  const norm = normalizeText(text);
  return norm.length ? norm.split(' ') : [];
}

// Remove stopwords and very short tokens.
export function removeStopwords(tokens) {
  return tokens.filter((t) => t.length > 2 && !STOPWORDS.has(t));
}

// Naive suffix-trimming stemmer (Porter-lite).
export function stem(word) {
  let w = word;
  const suffixes = ['ingly', 'edly', 'ing', 'edly', 'ies', 'ied', 'ies', 'ed', 'es', 'ly', 's'];
  for (const suf of suffixes) {
    if (w.length > suf.length + 2 && w.endsWith(suf)) {
      if (suf === 'ies') return `${w.slice(0, -3)}y`;
      w = w.slice(0, -suf.length);
      break;
    }
  }
  return w;
}

// Map irregular words to a base form.
export function lemmatize(word) {
  return LEMMA_MAP[word] || word;
}

// Run the full pipeline on a single document and return cleaned tokens.
export function cleanDocument(text, options = {}) {
  const {
    doStem = true,
    doLemma = true,
    doStopwords = true,
  } = options;
  let tokens = tokenize(text);
  if (doStopwords) tokens = removeStopwords(tokens);
  if (doLemma) tokens = tokens.map(lemmatize);
  if (doStem) tokens = tokens.map(stem);
  return tokens.filter(Boolean);
}

// Process an entire text column and return cleaned strings + word frequencies.
export function processColumn(data, col, options) {
  const cleanedDocs = [];
  const freq = new Map();
  data.forEach((row) => {
    const tokens = cleanDocument(row[col], options);
    cleanedDocs.push(tokens.join(' '));
    tokens.forEach((t) => freq.set(t, (freq.get(t) || 0) + 1));
  });
  const sorted = [...freq.entries()].sort((a, b) => b[1] - a[1]);
  return {
    cleanedDocs,
    frequencies: sorted, // array of [word, count]
  };
}
