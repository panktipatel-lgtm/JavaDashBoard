/* Copies the dashboard's content files into webapp/content so a Vercel deployment can bundle them. */
'use strict';
const fs = require('node:fs'), path = require('node:path');
const src = path.join(__dirname, '..', '..'), dst = path.join(__dirname, '..', 'content');
const files = ['js/art.js', 'data/course.js', ...[1, 2, 3, 4, 5].map(n => `data/unit${n}.js`)];
for (const f of files) {
  const from = path.join(src, f);
  if (!fs.existsSync(from)) { if (f === 'data/course.js') throw new Error('Missing ' + from); continue; }
  fs.mkdirSync(path.dirname(path.join(dst, f)), { recursive: true });
  fs.copyFileSync(from, path.join(dst, f));
}
fs.mkdirSync(path.join(__dirname, '..', 'public', 'css'), { recursive: true });
fs.copyFileSync(path.join(src, 'css', 'style.css'), path.join(__dirname, '..', 'public', 'css', 'style.css'));
console.log('Content copied to', dst);
