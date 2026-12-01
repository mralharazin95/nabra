# nabra

[العربية](README.ar.md)

Turns AI-sounding text into natural, human-sounding text in the author's own writing style. You define your voice once in a profile (sentence length, punctuation habits, favourite and banned phrases) and nabra rewrites any draft to match it.

It does not call any AI service. It runs locally, has no dependencies, and every change it makes is a visible rule you can read and edit.

## What it is for

- Cleaning up your own drafts so they sound like you
- Dropping stock phrases ("it is important to note that", "leverage", "seamless")
- Cutting back on commas, colons and dashes if that is not how you write
- Splitting very long sentences
- Teams that want one shared house style

## What it is not

nabra is a writing-style editor: it makes text sound like you. It is not built to fool AI detectors and it makes no promise about how any detector scores the output. Do not use it to hide AI assistance where a school, publisher, platform or employer requires you to disclose it. Follow the rules of wherever you publish.

## Install

```
git clone https://github.com/mralharazin95/nabra
cd nabra
npm test
```

## Use

```js
const { rewrite, analyze } = require('./src');

rewrite("It is important to note that we leverage tools in order to win.");
// "We use tools to win."

analyze(text);
// { words, sentences, avgSentenceWords, colons, commas, dashes, stockPhrases }
```

CLI:

```
node bin/nabra.js draft.txt
cat draft.txt | node bin/nabra.js --profile profiles/example-fewer-punctuation.json
node bin/nabra.js --analyze draft.txt
```

## Before and after

Before:

> In today's fast-paced world, it is important to note that businesses must leverage comprehensive tools in order to stay competitive: furthermore, a robust strategy facilitates seamless growth — and we do not recommend ignoring it.

After:

> Today, businesses must use full tools to stay competitive. Also, a solid strategy helps with smooth growth. And we don't recommend ignoring it.

## Your own voice: profiles

A profile is a JSON file. Any field you leave out falls back to the default.

```json
{
  "name": "me",
  "dashes": "period",
  "maxColons": 0,
  "commaDensity": 0.3,
  "maxSentenceWords": 22,
  "contractions": true,
  "replacements": { "kindly": "please", "I would like to": "I want to" }
}
```

| Field | Meaning |
| --- | --- |
| `replacements` | phrase to replacement. Empty string removes the phrase |
| `contractions` | "do not" becomes "don't" |
| `dashes` | `period`, `comma` or `keep` |
| `maxColons` | colons allowed per text, extras become periods |
| `commaDensity` | 1 keeps every comma, lower removes more |
| `maxSentenceWords` | longer sentences get split at a conjunction |
| `stripEmoji`, `stripBoldMarkers` | cleanup options |
| `arabic` | reduce Arabic colons and commas |

To build a profile from your own writing, run `--analyze` on a few of your texts, look at your average sentence length and how many commas and colons you use, then copy those numbers into a profile.

## Examples

Runnable examples are in [examples](examples): `node examples/basic.js`, `node examples/custom-profile.js`, `node examples/arabic.js`.

## Arabic

Full Arabic documentation: [README.ar.md](README.ar.md).

Arabic text is kept as is. Only punctuation rules (colons and commas before و) apply for now. Arabic phrase rules are welcome as contributions.

## License

MIT, Mahmoud J. M. Alharazin
