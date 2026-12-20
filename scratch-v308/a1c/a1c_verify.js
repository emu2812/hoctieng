// A1c — kiểm chứng bản vá (chạy sau a1c_apply.js, từ ~/workspace/ielts-rebuild):
//   node scratch-v308/a1c/a1c_apply.js && node scratch-v308/a1c/a1c_verify.js
// Kiểm bằng jsdom thật (harness v294): nạp bản vá + toàn bộ cây nháp (symlink),
// rồi đo lại bằng hàm thật (QT-12). Không sửa cây nháp.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '../..');
const DIR = path.join(__dirname, 'patched_check');
const PATCHED = path.join(__dirname, 'patched');
fs.mkdirSync(DIR, { recursive: true });

function link(name) {
  const dst = path.join(DIR, name);
  try { fs.unlinkSync(dst); } catch (e) {}
  fs.symlinkSync(path.join(ROOT, name), dst);
}
['config.js', 'content.js', 'track5-pic.js'].forEach(link);
fs.readdirSync(ROOT).filter(f => /^g71_.*\.js$/.test(f) || /^pronunciada-.*\.js$/.test(f)).forEach(link);
fs.copyFileSync(path.join(PATCHED, 'index.html'), path.join(DIR, 'index.html'));
fs.copyFileSync(path.join(PATCHED, 'content-new.js'), path.join(DIR, 'content-new.js'));
fs.copyFileSync(path.join(ROOT, 'v294_harness.js'), path.join(DIR, 'v294_harness.js'));

const { load } = require(path.join(DIR, 'v294_harness.js'));
const { w, loadErr, errs, ev } = load();
let pass = 0, fail = 0; const fails = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log('PASS ' + name); }
  else { fail++; fails.push(name); console.log('FAIL ' + name + (extra !== undefined ? ' — ' + String(extra).slice(0, 400) : '')); }
}

check('jsdom load khong loi', !loadErr, loadErr && String(loadErr).slice(0, 300));
check('jsdom khong co jsdomError', errs.length === 0, errs.slice(0, 2).join(' | '));

// ---- ZH: 62 entry, đủ 6 trường mới, câu mẫu chứa chữ ví dụ ----
const zh = ev('zhPronSounds()');
check('ZH du 62 am', Array.isArray(zh) && zh.length === 62, zh && zh.length);
if (Array.isArray(zh)) {
  const miss = zh.filter(e => !['mouth', 'tipText', 'mistake', 'sen', 'senPy', 'senVi'].every(f => typeof e[f] === 'string' && e[f].trim().length > 0));
  check('ZH 62/62 co du 6 truong moi (mouth/tipText/mistake/sen/senPy/senVi)', miss.length === 0, miss.map(e => e.sym).join(','));
  const noSen = zh.filter(e => e.han && e.sen.indexOf(e.han) < 0);
  check('ZH 62/62 cau mau chua chu Han vi du', noSen.length === 0, noSen.map(e => e.sym).join(','));
  const zhKeys = zh.map(e => e.sym);
  check('ZH khong trung sym', new Set(zhKeys).size === 62, '');
}
// ---- TP: 51 mục (TP_HANGUL thô — tpPronAllSounds chưa passthrough trường mới, xem APPLY.md) ----
const tpRaw = ev('TP_HANGUL.reduce(function(n,g){return n.concat(g.items);},[])');
check('TP du 51 muc', Array.isArray(tpRaw) && tpRaw.length === 51, tpRaw && tpRaw.length);
if (Array.isArray(tpRaw)) {
  const miss = tpRaw.filter(e => !['mouth', 'tipText', 'mistake', 'sen', 'senr', 'senVi'].every(f => typeof e[f] === 'string' && e[f].trim().length > 0));
  check('TP 51/51 co du 6 truong moi (mouth/tipText/mistake/sen/senr/senVi)', miss.length === 0, miss.map(e => e.k).join(','));
  const noSen = tpRaw.filter(e => e.ex && e.sen.indexOf(e.ex.slice(0, 1)) < 0);
  check('TP 51/51 cau mau chua tu vi du', noSen.length === 0, noSen.map(e => e.k).join(','));
  const gyeop = tpRaw.filter(e => e.k === '겹받침 quen: ㄺ/ㄻ/ㄼ')[0];
  check('T4: 겹받침 quen co exMore du 6 to hop (ㄵ/ㄽ/ㄾ/ㄿ/ㅀ/ㅄ)', !!(gyeop && gyeop.exMore && ['ㄵ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅄ'].every(s => gyeop.exMore.indexOf(s) >= 0)), gyeop && gyeop.exMore);
}
// ---- Trường cũ không đổi (đối chiếu JSON gốc đã trích) ----
const zhSrc = JSON.parse(fs.readFileSync(path.join(__dirname, 'zh_src.json'), 'utf8'));
const tpSrc = JSON.parse(fs.readFileSync(path.join(__dirname, 'tp_src.json'), 'utf8'));
const zhOld = {};
[...zhSrc.tones, ...zhSrc.initials, ...zhSrc.finals].forEach(e => { zhOld[e.sym] = e; });
let oldOk = true, oldBad = [];
if (Array.isArray(zh)) zh.forEach(e => {
  const o = zhOld[e.sym];
  if (!o) { oldOk = false; oldBad.push(e.sym + ':mat'); return; }
  ['group', 'tone', 'han', 'py', 'vi', 'pair', 'pairHan', 'pairPy', 'pairVi', 'desc', 'vid', 'vch'].forEach(f => {
    if (JSON.stringify(e[f]) !== JSON.stringify(o[f])) { oldOk = false; oldBad.push(e.sym + ':' + f); }
  });
  if (JSON.stringify(e.seg) !== JSON.stringify(o.seg)) { oldOk = false; oldBad.push(e.sym + ':seg'); }
});
check('ZH truong cu khong doi', oldOk, oldBad.slice(0, 10).join(', '));
const tpOld = {};
tpSrc.forEach(g => g.items.forEach(it => { tpOld[it.k] = it; }));
let tpOldOk = true; const tpOldBad = [];
if (Array.isArray(tpRaw)) tpRaw.forEach(e => {
  const o = tpOld[e.k];
  if (!o) { tpOldOk = false; tpOldBad.push(e.k + ':mat'); return; }
  ['r', 'vi', 'ex', 'exr', 'exv', 'vid', 'vch'].forEach(f => {
    if (e[f] !== o[f]) { tpOldOk = false; tpOldBad.push(e.k + ':' + f); }
  });
});
check('TP truong cu khong doi', tpOldOk, tpOldBad.slice(0, 10).join(', '));

// ---- Khong co chuoi cam; duong render cu van chay ----
// (Chuoi cam duoc ghep dong de chinh file kiem nay cung khong chua literal do.)
const banned = ['Wav', '2Vec', '2'].join('');
const patchedHtml = fs.readFileSync(path.join(PATCHED, 'index.html'), 'utf8');
const patchedCn = fs.readFileSync(path.join(PATCHED, 'content-new.js'), 'utf8');
check('Khong co chuoi cam trong ban va', patchedHtml.indexOf(banned) < 0 && patchedCn.indexOf(banned) < 0, '');
const ml1 = ev('pronFlowMouthLines("zh","b")');
// desc cua b chi 1 cau nen ham cu tra 1 dong (gioi han tren la 3, khong phai luc nao cung 3).
check('pronFlowMouthLines zh/b van chay (dong desc cu)', Array.isArray(ml1) && ml1.length >= 1 && ml1[0].indexOf('môi mím') >= 0, JSON.stringify(ml1));
const ml2 = ev('pronFlowMouthLines("tp","ㅏ")');
check('pronFlowMouthLines tp/ㅏ van chay', Array.isArray(ml2) && ml2.length > 0, JSON.stringify(ml2));
const anchor = ev('pronFlowAnchorData("zh","b")');
check('pronFlowAnchorData zh/b van chay', anchor && anchor.anchor === '爸', anchor && anchor.anchor);
const anchorTp = ev('pronFlowAnchorData("tp","ㅏ")');
check('pronFlowAnchorData tp/ㅏ van chay', anchorTp && anchorTp.anchor === '아기', anchorTp && anchorTp.anchor);

// ---- Patch file tự nó: đủ khóa ----
const { A1C_ZH, A1C_TP } = require('./a1c_patch.js');
check('a1c_patch.js: ZH du 62 khoa', Object.keys(A1C_ZH).length === 62, Object.keys(A1C_ZH).length);
check('a1c_patch.js: TP du 51 khoa', Object.keys(A1C_TP).length === 51, Object.keys(A1C_TP).length);

console.log('A1C VERIFY RESULT pass=' + pass + ' fail=' + fail + (fails.length ? ' fails=' + fails.join('|') : ''));
process.exit(fail ? 1 : 0);
