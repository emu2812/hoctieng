#!/usr/bin/env node
// ID check cho Cua 2 — kiem id on dinh khong trung / khong mat (muc co ban).
//
// Nap output build, kiem:
//   1. roleplay id duy nhat (khong trung).
//   2. So ban ghi moi bo == layout.json (neu PR xoa ban ghi ma khong cap nhat
//      layout.json thi FAIL o day — nguoi sua phai cap nhat layout trong cung PR).
// "Khong mat id cu" day du (so id base vs id PR + ly do xoa) la muc GĐ2:
// hien tai chi bao cao so id trong log; neu so id giam so voi layout thi
// cua nay FAIL vi dem da lech (muc 2).
//
// Dung: node check_ids.js <content.js> <content-new.js> <repo-root>
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const [,, contentJs, contentNewJs, repoRoot] = process.argv;
if (!contentJs || !contentNewJs || !repoRoot) {
  console.error('Dung: node check_ids.js <content.js> <content-new.js> <repo-root>');
  process.exit(2);
}
const layout = JSON.parse(fs.readFileSync(path.join(repoRoot, 'schema/layout.json'), 'utf8'));
const sb = { console, setTimeout, clearTimeout };
sb.window = sb; sb.self = sb; sb.globalThis = sb;
vm.createContext(sb);
vm.runInContext(fs.readFileSync(contentJs, 'utf8') + '\n;globalThis.__C=CONTENT;', sb, { filename: 'content.js' });
vm.runInContext(fs.readFileSync(contentNewJs, 'utf8'), sb, { filename: 'content-new.js' });
const C = sb.__C;
const fails = [];

const ids = new Set();
let dup = 0, noId = 0;
for (const r of C.roleplay || []) {
  if (!r.id) { noId++; continue; }
  if (ids.has(r.id)) dup++;
  ids.add(r.id);
}
console.log(`roleplay: ${ids.size} id duy nhat, trung=${dup}, thieu id=${noId}`);
if (dup) fails.push(`roleplay id trung: ${dup}`);
if (noId) fails.push(`roleplay thieu id: ${noId}`);

const expected = {};
for (const e of layout.contentFiles) expected[e.collection] = (expected[e.collection] || 0) + e.records;
for (const [coll, n] of Object.entries(expected)) {
  const got = C[coll] ? C[coll].length : -1;
  console.log(`dem ${coll}: build=${got} layout=${n}${got === n ? '' : '  <-- LECH'}`);
  if (got !== n) fails.push(`dem ${coll} lech: build=${got} layout=${n} (cap nhat layout.json neu doi so luong co chu dich)`);
}
if (fails.length) { console.log('== ID CHECK: FAIL'); for (const f of fails) console.log('  - ' + f); process.exit(1); }
console.log('== ID CHECK: PASS');
