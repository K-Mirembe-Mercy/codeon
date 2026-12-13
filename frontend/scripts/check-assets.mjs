import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const srcDir = path.join(root, 'src');
const pubDir = path.join(root, 'public');

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx|css|html)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const files = [...walk(srcDir), path.join(root, 'index.html')];
const refs = new Set();
const re = /(['"(])(\/(?:images|assets)\/[a-zA-Z0-9_./-]+?\.(?:png|jpe?g|webp|woff2|svg))\b/g;

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  let m;
  while ((m = re.exec(content))) refs.add(m[2]);
}

// Also verify every /images/<name>.webp has a matching .jpg fallback
for (const ref of [...refs]) {
  if (/^\/images\/[\w-]+\.webp$/.test(ref)) refs.add(ref.replace(/\.webp$/, '.jpg'));
}

const missing = [];
for (const ref of refs) {
  const target = path.join(pubDir, ref.slice(1));
  if (!fs.existsSync(target)) missing.push(ref);
}

if (missing.length) {
  console.error('Missing public assets:', missing);
  process.exit(1);
}
console.log(`Verified ${refs.size} asset references exist in public/.`);
