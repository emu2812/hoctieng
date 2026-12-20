// A1c — áp patch a1c_patch.js vào BẢN SAO (không chạm cây nháp).
// Chạy từ ~/workspace/ielts-rebuild:  node scratch-v308/a1c/a1c_apply.js
// Ghi ra: scratch-v308/a1c/patched/index.html + patched/content-new.js
// Cách chèn: với mỗi entry, tìm dòng chứa `sym: "<key>"` (ZH) / `k: "<key>"` (TP)
// rồi chèn các trường mới ngay trước dấu `}` đóng object đó (giữ nguyên mọi
// trường cũ, giữ nguyên thứ tự dòng, không re-serialize toàn mảng).
const fs = require('fs');
const path = require('path');
const { A1C_ZH, A1C_TP } = require('./a1c_patch.js');

const ROOT = path.resolve(__dirname, '../..'); // ~/workspace/ielts-rebuild
const OUT = path.join(__dirname, 'patched');
fs.mkdirSync(OUT, { recursive: true });

function jsVal(v) { return JSON.stringify(v); }

function insertFields(src, regionStart, regionEnd, marker, fields) {
  const region = src.slice(regionStart, regionEnd);
  const needle = marker;
  let count = 0, first = -1;
  let idx = region.indexOf(needle);
  while (idx !== -1) { count++; if (first === -1) first = idx; idx = region.indexOf(needle, idx + 1); }
  if (count !== 1) throw new Error('marker ' + needle + ' found ' + count + ' times (can 1)');
  const absPos = regionStart + first;
  // Dấu } đóng object: dấu } đầu tiên sau marker trên cùng dòng (entry 1 dòng,
  // không có } lồng nhau trong chuỗi desc/vi).
  const lineEnd = src.indexOf('\n', absPos);
  const close = src.indexOf('}', absPos);
  if (close === -1 || close > lineEnd) throw new Error('no object close on line for ' + needle);
  const ins = fields.map(([k, v]) => ', ' + k + ': ' + jsVal(v)).join('');
  return src.slice(0, close) + ins + src.slice(close);
}

const ZH_FIELDS = ['mouth', 'tipText', 'mistake', 'sen', 'senPy', 'senVi'];
const TP_FIELDS = ['mouth', 'tipText', 'mistake', 'sen', 'senr', 'senVi'];

// ---- ZH: index.html, vùng ZH_PRON_TONES .. function zhPronSounds ----
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const zhStart = html.indexOf('var ZH_PRON_TONES = [');
if (zhStart < 0) throw new Error('ZH region not found');
let zhCount = 0;
for (const key of Object.keys(A1C_ZH)) {
  const e = A1C_ZH[key];
  const fields = ZH_FIELDS.map(f => [f, e[f]]);
  // Mốc cuối tính lại mỗi vòng: các lần chèn trước đã làm chuỗi dài ra.
  const zhEnd = html.indexOf('function zhPronSounds()');
  if (zhEnd < 0) throw new Error('ZH end not found');
  html = insertFields(html, zhStart, zhEnd, 'sym: ' + jsVal(key), fields);
  zhCount++;
}
fs.writeFileSync(path.join(OUT, 'index.html'), html);
console.log('ZH patched: ' + zhCount + ' entries -> patched/index.html');

// ---- TP: content-new.js, vùng TP_HANGUL ----
let cn = fs.readFileSync(path.join(ROOT, 'content-new.js'), 'utf8');
const tpStart = cn.indexOf('var TP_HANGUL = [');
if (tpStart < 0) throw new Error('TP region not found');
// Kết thúc mảng TP_HANGUL: đếm ngoặc từ dấu [ mở mảng (tính lại mỗi vòng vì
// các lần chèn trước đã làm chuỗi dài ra).
function tpArrayEnd(src) {
  let depth = 0;
  for (let i = src.indexOf('[', tpStart); i < src.length; i++) {
    const c = src[i];
    if (c === '[') depth++;
    else if (c === ']') { depth--; if (depth === 0) return i + 1; }
    else if (c === "'" || c === '"') { const q = c; i++; while (i < src.length && src[i] !== q) { if (src[i] === '\\') i++; i++; } }
  }
  return -1;
}
let tpCount = 0;
for (const key of Object.keys(A1C_TP)) {
  const e = A1C_TP[key];
  const fields = TP_FIELDS.map(f => [f, e[f]]);
  if (e.exMore) fields.push(['exMore', e.exMore]);
  const tpEnd = tpArrayEnd(cn);
  if (tpEnd < 0) throw new Error('TP array end not found');
  cn = insertFields(cn, tpStart, tpEnd, 'k: ' + jsVal(key), fields);
  tpCount++;
}
fs.writeFileSync(path.join(OUT, 'content-new.js'), cn);
console.log('TP patched: ' + tpCount + ' entries -> patched/content-new.js');
console.log('DONE. Cay nhap KHONG doi. Kiem chung: node scratch-v308/a1c/a1c_verify.js');
