'use strict';
const fs = require('fs');

const DEFAULT_PROFILE = {
  name: 'default',
  // phrase -> replacement ("" removes it). Matched case-insensitively on word boundaries.
  replacements: {
    'in order to': 'to',
    'due to the fact that': 'because',
    'it is important to note that': '',
    "it's important to note that": '',
    'it is worth noting that': '',
    'in today\'s fast-paced world': 'today',
    'in the realm of': 'in',
    'a testament to': 'proof of',
    'plays a crucial role in': 'matters for',
    'plays a pivotal role in': 'matters for',
    'delve into': 'look at',
    'delves into': 'looks at',
    'leverage': 'use',
    'leveraging': 'using',
    'utilize': 'use',
    'utilizing': 'using',
    'streamline': 'simplify',
    'seamless': 'smooth',
    'seamlessly': 'smoothly',
    'robust': 'solid',
    'comprehensive': 'full',
    'furthermore': 'also',
    'moreover': 'also',
    'additionally': 'also',
    'in conclusion': 'to sum up',
    'a myriad of': 'many',
    'numerous': 'many',
    'endeavor': 'try',
    'facilitate': 'help with',
    'facilitates': 'helps with',
    'facilitating': 'helping with',
    'commence': 'start',
    'I hope this helps': '',
    'please do not hesitate to': 'feel free to'
  },
  contractions: true,       // "do not" -> "don't"
  dashes: 'period',         // 'period' | 'comma' | 'keep': how to treat em/en dashes
  maxColons: 0,             // colons allowed per text (extra ones become periods or are dropped)
  commaDensity: 0.6,        // 1 = keep all commas, lower drops commas before short joins
  maxSentenceWords: 28,     // split longer sentences at ", and" / ", but" / ";"
  stripEmoji: false,
  stripBoldMarkers: true,   // **bold** -> bold
  arabic: { reduceColons: true, reduceCommas: true }
};

const CONTRACT = [
  [/\bdo not\b/gi, "don't"], [/\bdoes not\b/gi, "doesn't"], [/\bdid not\b/gi, "didn't"],
  [/\bis not\b/gi, "isn't"], [/\bare not\b/gi, "aren't"], [/\bcannot\b/gi, "can't"],
  [/\bwill not\b/gi, "won't"], [/\bit is\b/gi, "it's"], [/\bthat is\b/gi, "that's"],
  [/\bwe are\b/gi, "we're"], [/\bthey are\b/gi, "they're"], [/\bI am\b/g, "I'm"],
  [/\bI have\b/g, "I've"], [/\bwould not\b/gi, "wouldn't"], [/\bshould not\b/gi, "shouldn't"]
];

function matchCase(from, to) {
  if (!to) return to;
  return /^[A-Z]/.test(from) ? to[0].toUpperCase() + to.slice(1) : to;
}
function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

function loadProfile(p) {
  if (!p) return { ...DEFAULT_PROFILE };
  if (typeof p === 'string') p = JSON.parse(fs.readFileSync(p, 'utf8'));
  return {
    ...DEFAULT_PROFILE, ...p,
    replacements: { ...DEFAULT_PROFILE.replacements, ...(p.replacements || {}) },
    arabic: { ...DEFAULT_PROFILE.arabic, ...(p.arabic || {}) }
  };
}

function applyReplacements(text, map) {
  const keys = Object.keys(map).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    const re = new RegExp('(^|[^\\p{L}\\p{N}])(' + esc(k) + ')(?![\\p{L}\\p{N}])', 'giu');
    text = text.replace(re, (m, pre, hit) => {
      const rep = map[k];
      if (rep === '') return pre;
      return pre + matchCase(hit, rep);
    });
  }
  return text;
}

function splitLong(text, max) {
  return text.split(/(?<=[.!?؟])\s+/).map(s => {
    const words = s.split(/\s+/).length;
    if (words <= max) return s;
    const m = s.match(/^(.{20,}?)(?:,|;|،)\s+(and|but|so|و|لكن)\s+(.+)$/su);
    if (!m) return s;
    const tail = m[3][0].toUpperCase() + m[3].slice(1);
    return m[1] + '. ' + tail;
  }).join(' ');
}

function rewrite(input, profileOrPath) {
  const p = loadProfile(profileOrPath);
  let t = String(input);
  if (p.stripBoldMarkers) t = t.replace(/\*\*(.+?)\*\*/gs, '$1');
  if (p.stripEmoji) t = t.replace(/\p{Extended_Pictographic}/gu, '');
  t = applyReplacements(t, p.replacements);

  if (p.dashes !== 'keep') {
    const sub = p.dashes === 'comma' ? ', ' : '. ';
    t = t.replace(/\s*[—–]\s*/g, sub).replace(/ - (?=\p{L})/gu, sub);
  }
  if (p.contractions) for (const [re, to] of CONTRACT) t = t.replace(re, m => matchCase(m, to));

  // colons (Latin and Arabic text)
  let colons = 0;
  t = t.replace(/:(?=\s)/g, () => (++colons <= p.maxColons ? ':' : '.'));
  if (p.arabic.reduceColons) t = t.replace(/(\p{Script=Arabic}):(?=\s)/gu, '$1 ');

  if (p.maxSentenceWords) t = splitLong(t, p.maxSentenceWords);

  // commas: drop comma before short conjunction joins, scaled by commaDensity
  if (p.commaDensity < 1) {
    let n = 0;
    t = t.replace(/,\s+(and|but|so|or)\s+/gi, (m, c) => {
      n++;
      return (n % 10) / 10 < p.commaDensity - 0.5 ? m : ' ' + c + ' ';
    });
    t = t.replace(/\b(However|Therefore|Thus|Overall|Also),\s+/g, '$1 ');
  }
  if (p.arabic.reduceCommas) t = t.replace(/،\s*(و)/gu, ' $1');

  // cleanup
  t = t.replace(/[ \t]{2,}/g, ' ').replace(/\s+([.,;!?])/g, '$1').replace(/\.{2,}(?!\.)/g, '.')
       .replace(/\.\s+\./g, '.').replace(/(^|[.!?]\s+)(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase())
       .replace(/^\s+|\s+$/g, '').replace(/^\p{Ll}/u, c => c.toUpperCase());
  return t;
}

/** Report on style issues without changing the text. */
function analyze(input, profileOrPath) {
  const p = loadProfile(profileOrPath);
  const t = String(input);
  const hits = Object.keys(p.replacements).filter(k =>
    new RegExp('(^|[^\\p{L}\\p{N}])' + esc(k) + '(?![\\p{L}\\p{N}])', 'iu').test(t));
  const sentences = t.split(/(?<=[.!?؟])\s+/).filter(Boolean);
  const words = t.split(/\s+/).filter(Boolean).length;
  return {
    words,
    sentences: sentences.length,
    avgSentenceWords: sentences.length ? +(words / sentences.length).toFixed(1) : 0,
    colons: (t.match(/:/g) || []).length,
    commas: (t.match(/[,،]/g) || []).length,
    dashes: (t.match(/[—–]/g) || []).length,
    stockPhrases: hits
  };
}

module.exports = { rewrite, analyze, loadProfile, DEFAULT_PROFILE };
