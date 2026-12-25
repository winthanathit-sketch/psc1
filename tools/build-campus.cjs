const fs = require('node:fs');
const path = require('node:path');
const {Script} = require('node:vm');
const base = path.resolve(__dirname, '../v2');
const src = path.join(base, 'src');
const target = path.join(base, 'app.js');
const read = file => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const parts = fs.readdirSync(src).filter(name => /^\d+_.*\.js$/.test(name))
  .sort((a,b) => parseInt(a,10) - parseInt(b,10));
if (!parts.length || parts.some((name,i) => parseInt(name,10) !== i+1)) {
  throw Error('Expected consecutive source numbers starting at 1');
}
const bundle = parts.map(name => read(path.join(src,name))).join('');
new Script(bundle, {filename: target});
if (process.argv.includes('--check')) {
  if (read(target) !== bundle) throw Error('Rebuild v2/app.js with node tools/build-campus.cjs');
} else {
  fs.writeFileSync(target, bundle);
}
console.log(parts.length + ' parts verified');
