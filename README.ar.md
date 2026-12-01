# nabra (نبرة)

[English](README.md)

أداة تحوّل النص الذي يبدو مكتوبا بالذكاء الاصطناعي إلى نص طبيعي بأسلوب الكاتب نفسه. تعرّف أسلوبك مرة واحدة في ملف بسيط (طول الجملة، عدد الفواصل والنقطتين، العبارات التي تتجنبها) ثم تعيد nabra صياغة أي مسودة لتناسبه.

تعمل محليا ولا تستدعي أي خدمة ذكاء اصطناعي ولا تحتاج أي اعتماديات. كل تغيير تقوم به هو قاعدة واضحة يمكنك قراءتها وتعديلها.

## ما هي وما ليست

nabra محرر أسلوب كتابة. هدفها أن يشبه النص صاحبه. لم تُبنَ لخداع كواشف الذكاء الاصطناعي ولا تعد بأي نتيجة معها. لا تستخدمها لإخفاء الاستعانة بالذكاء الاصطناعي حيث تشترط الجامعة أو الناشر أو المنصة أو جهة العمل الإفصاح عنها. التزم بقواعد المكان الذي تنشر فيه.

## التثبيت

```
git clone https://github.com/mralharazin95/nabra
cd nabra
npm test
```

## الاستخدام

```js
const { rewrite, analyze } = require('./src');

rewrite("It is important to note that we leverage tools in order to win.");
// "We use tools to win."

analyze(text);
// { words, sentences, avgSentenceWords, colons, commas, dashes, stockPhrases }
```

من سطر الأوامر

```
node bin/nabra.js draft.txt
cat draft.txt | node bin/nabra.js --profile profiles/example-fewer-punctuation.json
node bin/nabra.js --analyze draft.txt
```

## قبل وبعد

قبل

> In today's fast-paced world, it is important to note that businesses must leverage comprehensive tools in order to stay competitive: furthermore, a robust strategy facilitates seamless growth.

بعد

> Today, businesses must use full tools to stay competitive. Also, a solid strategy helps with smooth growth.

## تعريف أسلوبك

ملف الأسلوب (profile) هو ملف JSON. أي حقل لا تكتبه يأخذ القيمة الافتراضية.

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

| الحقل | المعنى |
| --- | --- |
| `replacements` | عبارة وبديلها. النص الفارغ يحذف العبارة |
| `contractions` | تحويل "do not" إلى "don't" |
| `dashes` | `period` أو `comma` أو `keep` |
| `maxColons` | عدد النقطتين المسموح في النص والباقي يصبح نقطة |
| `commaDensity` | القيمة 1 تبقي كل الفواصل وكلما قلّت حُذف أكثر |
| `maxSentenceWords` | الجمل الأطول تُقسم عند أداة وصل |
| `stripEmoji` و `stripBoldMarkers` | خيارات تنظيف |
| `arabic` | تقليل النقطتين والفواصل في النص العربي |

لبناء ملف من كتابتك شغّل `--analyze` على عدة نصوص لك وانظر إلى متوسط طول الجملة وعدد الفواصل والنقطتين ثم انقل الأرقام إلى ملفك.

## أمثلة

الأمثلة في مجلد [examples](examples)

```
node examples/basic.js
node examples/custom-profile.js
node examples/arabic.js
```

مثال على ملف أسلوب مخصص

```js
const { rewrite } = require('./src');

const myVoice = { maxColons: 0, commaDensity: 0.3, maxSentenceWords: 18,
  replacements: { kindly: 'please', 'I would like to': 'I want to' } };

rewrite('Kindly note: I would like to move the meeting, and we do not have much time.', myVoice);
// "Please note. I want to move the meeting and we don't have much time."
```

مثال عربي

```js
rewrite('ملاحظة: الاجتماع غدا، وسنبدأ في العاشرة');
// "ملاحظة. الاجتماع غدا وسنبدأ في العاشرة"
```

## حدود الإصدار 0.1

- النسخة الحالية تعتمد على قواعد ولا تتعلم أسلوبك تلقائيا.
- قواعد العبارات الجاهزة بالإنجليزية. الدعم العربي حاليا لعلامات الترقيم فقط.
- مساهمات قواعد العبارات العربية مرحب بها.

## الترخيص

MIT، محمود جميل مسعود الحرازين
