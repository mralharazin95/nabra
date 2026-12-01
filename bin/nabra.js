#!/usr/bin/env node
'use strict';
const fs = require('fs');
const { rewrite, analyze } = require('../src/index');
const args = process.argv.slice(2);
let profile, file, report = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--profile') profile = args[++i];
  else if (args[i] === '--analyze') report = true;
  else file = args[i];
}
const text = file ? fs.readFileSync(file, 'utf8') : fs.readFileSync(0, 'utf8');
process.stdout.write(report ? JSON.stringify(analyze(text, profile), null, 2) + '\n' : rewrite(text, profile) + '\n');
