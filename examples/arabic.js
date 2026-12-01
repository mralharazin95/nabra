const { rewrite } = require('../src');

// Arabic: colons and the comma before "و" are reduced. Words are not changed.
console.log(rewrite('ملاحظة: الاجتماع غدا، وسنبدأ في العاشرة'));
