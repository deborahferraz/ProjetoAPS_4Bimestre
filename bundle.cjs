// node bundle.js  → gera projeto.txt
const fs = require('fs');
const path = require('path');

const EXT = ['.js', '.jsx', '.ts', '.tsx', '.css', '.html', '.json'];
const IGNORE = ['node_modules', '.git', 'dist', 'build', 'package-lock.json'];
let out = '';

function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    if (IGNORE.includes(f)) continue;
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (EXT.includes(path.extname(f)) && f !== 'bundle.cjs') {
      out += `\n\n===== ${p} =====\n` + fs.readFileSync(p, 'utf8');
    }
  }
}

walk('.');
fs.writeFileSync('projeto.txt', out);
console.log('projeto.txt gerado');
