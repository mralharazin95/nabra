const { rewrite } = require('../src');

const myVoice = {
  name: 'me',
  maxColons: 0,
  commaDensity: 0.3,
  maxSentenceWords: 18,
  replacements: { 'kindly': 'please', 'I would like to': 'I want to' }
};

console.log(rewrite('Kindly note: I would like to move the meeting, and we do not have much time.', myVoice));
