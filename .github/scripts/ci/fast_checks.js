#!/usr/bin/env node
// Cua 4 tang nhanh — kiem dem + khoi dong runtime (trang Quan ly, GĐ1).
//
// Nap content.js + content-new.js VUA BUILD (khong nap file live/cu) vao vm,
// kiem:
//   1. CONTENT co du 14 bo suu tap top-level.
//   2. So ban ghi moi bo == so trong schema/layout.json (kiem dem — neu PR
//      doi so luong thi phai cap nhat layout.json trong cung PR, neu khong
//      cua nay FAIL va bao ro bo nao lech bao nhieu).
//   3. Tong so global == 367 (layout.json totals.globalGlobals) — dem cac
//      global ma build2 da nap (doc tu build2-stats.json neu co).
//   4. id on dinh: roleplay id duy nhat, khong trung; moi bo co _idx da duoc
//      build xoa (khong con _idx trong output — neu con la loi build).
//   5. Diem danh (smoke): vocab 423 bo, zhVocab 441 bo, trial 16 cau.
// KHONG co cua "byte-khop voi live": build v2.1 KHAC byte voi live theo thiet
// ke (JSON compact 1 dong/bo, thu tu key khac, GEN vat chat hoa) — chi kiem
// tuong duong runtime o muc dem + cau truc o day; tuong duong sau o cua
// suite day du + verifier doc lap.
//
// Dung: node fast_checks.js <content.js> <content-new.js> <repo-root>
// Exit 0 = PASS, 1 = FAIL.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const [,, contentJs, contentNewJs, repoRoot] = process.argv;
if (!contentJs || !contentNewJs || !repoRoot) {
  console.error('Dung: node fast_checks.js <content.js> <content-new.js> <repo-root>');
  process.exit(2);
}
const fails = [];
const ok = (c, msg) => { if (c) console.log('  PASS ' + msg); else { fails.push(msg); console.log('  FAIL ' + msg); } };

const layout = JSON.parse(fs.readFileSync(path.join(repoRoot, 'schema/layout.json'), 'utf8'));
const sb = { console, setTimeout, clearTimeout };
sb.window = sb; sb.self = sb; sb.globalThis = sb;
vm.createContext(sb);
vm.runInContext(fs.readFileSync(contentJs, 'utf8') + '\n;globalThis.__C=CONTENT;', sb, { filename: 'content.js' });
vm.runInContext(fs.readFileSync(contentNewJs, 'utf8'), sb, { filename: 'content-new.js' });
const C = sb.__C;

const EXPECTED_COLLS = ['grammar', 'listening', 'listeningPlus', 'reading', 'readingMock',
  'roleplay', 'speaking', 'trial', 'typing', 'vocab', 'writing', 'writingDrills',
  'zeroTest', 'zhVocab'];
ok(C && typeof C === 'object', 'CONTENT nap duoc');
for (const coll of EXPECTED_COLLS) {
  ok(Array.isArray(C[coll]), 'CONTENT.' + coll + ' la mang');
}
// 2. Dem theo layout.json (contentFiles: records tung file, cong theo bo).
const expected = {};
for (const e of layout.contentFiles) expected[e.collection] = (expected[e.collection] || 0) + e.records;
for (const [coll, n] of Object.entries(expected)) {
  ok(C[coll] && C[coll].length === n, `dem ${coll}: build=${C[coll] ? C[coll].length : '?'} layout=${n}`);
}
const total = Object.values(expected).reduce((a, b) => a + b, 0);
ok(total === layout.totals.contentRecords, `tong ban ghi content: ${total} == layout ${layout.totals.contentRecords}`);
// 3. Global: moi global trong layout.json phai ton tai sau khi nap.
const globalNames = [];
for (const e of layout.globalFiles) for (const g of e.globals || []) globalNames.push(g.name);
let missing = [];
for (const name of globalNames) {
  let t = 'undefined';
  try { t = vm.runInContext('typeof ' + name, sb); } catch (e) { t = 'error'; }
  if (t === 'undefined' || t === 'error') missing.push(name);
}
ok(missing.length === 0, `global ton tai: ${globalNames.length - missing.length}/${globalNames.length} (thieu: ${missing.slice(0, 5).join(', ') || 'khong'})`);
ok(globalNames.length === layout.totals.globalGlobals, `tong global trong layout: ${globalNames.length} == totals ${layout.totals.globalGlobals}`);
// 4. id on dinh.
const ids = new Set();
let dup = 0;
for (const r of C.roleplay || []) {
  if (!r.id) { fails.push('roleplay thieu id: ' + JSON.stringify(r).slice(0, 80)); continue; }
  if (ids.has(r.id)) dup++;
  ids.add(r.id);
}
ok(dup === 0, `roleplay id duy nhat (${ids.size} id, ${dup} trung)`);
const hasIdx = JSON.stringify(C).includes('"_idx"');
ok(!hasIdx, 'output khong con _idx (build da xoa metadata)');
// 5. Smoke.
ok(C.vocab.length === 423, 'vocab 423 bo (build=' + C.vocab.length + ')');
ok(C.zhVocab.length === 441, 'zhVocab 441 bo (build=' + C.zhVocab.length + ')');
ok(C.trial.length === 16, 'trial 16 cau (build=' + C.trial.length + ')');
ok(C.zeroTest.length === 6, 'zeroTest 6 cau (build=' + C.zeroTest.length + ')');

if (fails.length) { console.log(`== TONG cua-4-nhanh: FAIL (${fails.length} muc)`); process.exit(1); }
console.log('== TONG cua-4-nhanh: PASS (dem + id + smoke deu khop layout.json)');
