// verify_a2_final.js — kiểm tổng Đợt A(2) v308 (lead chạy sau khi đủ file).
// Canonical: mỗi chunk = 1 file, trừ A1-02 (a+b), B2-06 (a+b), L3-03 (a+b), L4-06 (file gốc).
// Kiểm: syntax, số thẻ = số từ chunk, missing/extra/dup trong chunk,
//   trùng headword TOÀN CỤC (EN / TP riêng), IPA Mỹ (không r thường, không ɒ/əʊ),
//   RR (không dạng "thada" đáng ngờ), đủ 8 trường/thẻ, chuỗi cấm, ex chứa headword (literal).
const fs = require('fs');
const cp = require('child_process');
const path = require('path');
const DIR = __dirname;

const CANON = {
  EN: {
    'EN-A1-01': ['a2_en/A2_EN-A1-01.js'],
    'EN-A1-02': ['a2_en/A2_EN-A1-02a.js', 'a2_en/A2_EN-A1-02b.js'],
    'EN-A2-01': ['a2_en/A2_EN-A2-01.js'],
    'EN-A2-02': ['a2_en/A2_EN-A2-02.js'],
    'EN-A2-03': ['a2_en/A2_EN-A2-03.js'],
    'EN-B1-01': ['a2_en/A2_EN-B1-01.js'],
    'EN-B1-02': ['a2_en/A2_EN-B1-02.js'],
    'EN-B1-03': ['a2_en/A2_EN-B1-03.js'],
    'EN-B1-04': ['a2_en/A2_EN-B1-04.js'],
    'EN-B1-05': ['a2_en/A2_EN-B1-05.js'],
    'EN-B1-06': ['a2_en/A2_EN-B1-06.js'],
    'EN-B2-01': ['a2_en/A2_EN-B2-01.js'],
    'EN-B2-02': ['a2_en/A2_EN-B2-02.js'],
    'EN-B2-03': ['a2_en/A2_EN-B2-03.js'],
    'EN-B2-04': ['a2_en/A2_EN-B2-04.js'],
    'EN-B2-05': ['a2_en/A2_EN-B2-05.js'],
    'EN-B2-06': ['a2_en/A2_EN-B2-06a.js', 'a2_en/A2_EN-B2-06b.js'],
    'EN-B2-07': ['a2_en/A2_EN-B2-07.js'],
  },
  TP: {
    'TP-A-01': ['a2_tp/A2_TP-A-01.js'],
    'TP-A-02': ['a2_tp/A2_TP-A-02.js'],
    'TP-A-PH-01': ['a2_tp/A2_TP-A-PH-01.js'],
    'TP-L3-01': ['a2_tp/A2_TP-L3-01.js'],
    'TP-L3-02': ['a2_tp/A2_TP-L3-02.js'],
    'TP-L3-03': ['a2_tp/A2_TP-L3-03a.js', 'a2_tp/A2_TP-L3-03b.js'],
    'TP-L3-04': ['a2_tp/A2_TP-L3-04.js'],
    'TP-L4-01': ['a2_tp/A2_TP-L4-01.js'],
    'TP-L4-02': ['a2_tp/A2_TP-L4-02.js'],
    'TP-L4-03': ['a2_tp/A2_TP-L4-03.js'],
    'TP-L4-04': ['a2_tp/A2_TP-L4-04.js'],
    'TP-L4-05': ['a2_tp/A2_TP-L4-05.js'],
    'TP-L4-06': ['a2_tp/A2_TP-L4-06.js'],
  },
};

// 4 từ trùng khung A/L3 đã gộp về 1 thẻ ở TP-A-PH-01 (lead 14:12 19/12):
// 쇠고기 (L3-02), 씨 (L3-03a), 한국어 + 짜다 (L3-04) — bỏ khỏi file L3, giữ ở PH-01.
const DEDUPED = { 'TP-L3-02': ['쇠고기'], 'TP-L3-03': ['씨'], 'TP-L4-06': [], 'TP-L3-04': ['한국어', '짜다'] };

function loadSets(file) {
  const src = fs.readFileSync(path.join(DIR, file), 'utf8');
  const start = src.indexOf('= [');
  if (start < 0) throw new Error('no array found in ' + file);
  let i = src.indexOf('[', start);
  let depth = 0, inStr = null, esc = false;
  for (let j = i; j < src.length; j++) {
    const ch = src[j];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') { inStr = ch; continue; }
    if (ch === '[') depth++;
    else if (ch === ']') { depth--; if (depth === 0) return new Function('return (' + src.slice(i, j + 1) + ')')(); }
  }
  throw new Error('unbalanced brackets in ' + file);
}

let totalCards = 0;
const allW = { EN: [], TP: [] };
const problems = [];
let exMissEN = 0, exMissTP = 0;
const exMissSamples = { EN: [], TP: [] };

for (const kind of ['EN', 'TP']) {
  for (const [chunk, files] of Object.entries(CANON[kind])) {
    const cj = JSON.parse(fs.readFileSync(path.join(DIR, 'a2_chunks', chunk + '.json'), 'utf8'));
    const chunkWords = cj.words.map(x => (typeof x === 'string' ? x : x.w));
    const deduped = DEDUPED[chunk] || [];
    const expectedWords = chunkWords.filter(w => !deduped.includes(w));
    let cards = [];
    for (const f of files) {
      try { cp.execSync('node --check ' + path.join(DIR, f), { stdio: 'pipe' }); }
      catch (e) { problems.push(chunk + ' SYNTAX-ERR ' + f); continue; }
      const sets = loadSets(f);
      for (const s of sets) for (const c of s.cards) cards.push(c);
    }
    const ws = cards.map(c => c.w);
    const missing = expectedWords.filter(w => !ws.includes(w));
    const extra = ws.filter(w => !chunkWords.includes(w));
    const dup = ws.filter((w, i) => ws.indexOf(w) !== i);
    if (ws.length !== expectedWords.length) problems.push(`${chunk}: count ${ws.length} != kỳ vọng ${expectedWords.length} (chunk ${chunkWords.length} trừ ${deduped.length} trùng đã gộp)`);
    if (missing.length) problems.push(`${chunk}: missing ${JSON.stringify(missing.slice(0, 5))}`);
    if (extra.length) problems.push(`${chunk}: extra ${JSON.stringify(extra.slice(0, 5))}`);
    if (dup.length) problems.push(`${chunk}: dup ${JSON.stringify(dup.slice(0, 5))}`);
    // 8 trường + IPA/RR + ex
    for (const c of cards) {
      const fields = kind === 'EN'
        ? ['w', 'ipa', 'vi', 'col', 'ex', 'exv', 'use', 'err']
        : ['w', 'r', 'vi', 'col', 'ex', 'exv', 'use', 'err'];
      for (const fd of fields) if (!c[fd]) problems.push(`${chunk}: card ${c.w} thiếu trường ${fd}`);
      if (kind === 'EN') {
        if (/[^ɹ]r|r[^ɹ]/.test(c.ipa)) problems.push(`${chunk}: IPA r thường: ${c.w} ${c.ipa}`);
        if (/ɒ|əʊ/.test(c.ipa)) problems.push(`${chunk}: IPA GB: ${c.w} ${c.ipa}`);
        if (!c.ex.toLowerCase().includes(c.w.toLowerCase())) {
          exMissEN++;
          if (exMissSamples.EN.length < 10) exMissSamples.EN.push(`${c.w} :: ${c.ex.slice(0, 80)}`);
        }
      } else {
        if (/thada$/.test(c.r)) problems.push(`${chunk}: RR thada đáng ngờ: ${c.w} ${c.r}`);
        if (!c.ex.includes(c.w)) {
          exMissTP++;
          if (exMissSamples.TP.length < 10) exMissSamples.TP.push(`${c.w} :: ${c.ex.slice(0, 80)}`);
        }
      }
    }
    totalCards += cards.length;
    allW[kind].push(...ws);
    console.log(`${chunk} | cards=${cards.length}/${expectedWords.length} (chunk ${chunkWords.length}) missing=${missing.length} extra=${extra.length} dup=${dup.length}`);
  }
}
for (const kind of ['EN', 'TP']) {
  const dup = allW[kind].filter((w, i) => allW[kind].indexOf(w) !== i);
  console.log(`${kind} global: total=${allW[kind].length} distinct=${new Set(allW[kind]).size} dupes=${[...new Set(dup)].length} ${JSON.stringify([...new Set(dup)].slice(0, 10))}`);
  if (dup.length) problems.push(`${kind} global dupes: ${JSON.stringify([...new Set(dup)].slice(0, 10))}`);
}
// chuỗi cấm toàn cây (chỉ file .js dùng được; bỏ qua thư mục superseded/)
const banned = [];
for (const d of ['a2_en', 'a2_tp']) for (const f of fs.readdirSync(path.join(DIR, d))) {
  const p = path.join(DIR, d, f);
  if (!fs.statSync(p).isFile() || !f.endsWith('.js')) continue;
  if (fs.readFileSync(p, 'utf8').includes('Wav' + '2Vec2')) banned.push(d + '/' + f);
}
console.log('TOTAL CARDS = ' + totalCards + ' (kỳ vọng 8559 = 8563 trừ 4 trùng đã gộp về 1 thẻ)');
console.log('EX literal-miss EN = ' + exMissEN + ' | TP = ' + exMissTP + ' (phần lớn là dạng chia — xem mẫu)');
console.log('EX-miss samples EN:', JSON.stringify(exMissSamples.EN, null, 1));
console.log('EX-miss samples TP:', JSON.stringify(exMissSamples.TP, null, 1));
console.log('BANNED files:', JSON.stringify(banned));
console.log('PROBLEMS (' + problems.length + '):');
for (const p of problems.slice(0, 60)) console.log(' - ' + p);
if (problems.length > 60) console.log(' ... và ' + (problems.length - 60) + ' vấn đề nữa');
