const { rewrite, analyze } = require('../src');

const draft = "In today's fast-paced world, it is important to note that businesses must leverage comprehensive tools in order to stay competitive: furthermore, a robust strategy facilitates seamless growth.";

console.log(analyze(draft));
console.log(rewrite(draft));
