/* P0-2 — Cổng provenance + phủ kiểm (NG-7 / v305).
   Chặn "0 FAIL" nhiễm: test nạp cây cũ/snapshot mà vẫn đếm PASS.
   - Quét mọi test_*.js (đã gỡ comment bằng tokenizer): FAIL nếu code còn nạp nội dung
     web (config.js/content.js/content-new.js/index.html/g71-xxx/sw.js) từ cây cũ
     english-web-standalone. Ngoại lệ duy nhất (allowlist): test_pronounce_v5.js:58
     import edge-function TS supabase/functions/pronounce/index.ts (không phải nội dung web).
   - Quét tham chiếu snapshot-dir (đường dẫn vNNN-work, file v213-orig) trong code: mỗi
     hit phải nằm trong allowlist (fixture so sánh trước/sau, dữ liệu chuẩn tham chiếu,
     hoặc test tôn trọng PROBE_BASE). test_v214_a đã sửa P0-2: config.js nạp từ cây nháp.
     Từ "snapshot" đứng một mình trong tên check không tính (chỉ đường dẫn mới tính).
   - Kiểm runner run_suite_v308.sh: tồn tại, export PROBE_BASE, ghi PROVENANCE.
   - Chế độ --suite-log <path>: kiểm log suite — dòng PROVENANCE-BASE cuối phải khớp
     md5 cây nháp hiện tại; mọi test_*.js phải có dòng PROVENANCE với đúng bundle +
     PROBE_BASE trỏ cây nháp; test nào thiếu/chệch bundle = FAIL (phải chạy lại sau khi
     nội dung đổi, không được tính PASS từ lần chạy cũ).
   Chạy: node test_p0_provenance_gate.js [--dir <cay-nhap>] [--suite-log <suite.log>]
   Không nạp jsdom, không sửa nội dung. */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const args = process.argv.slice(2);
function argVal(name) { const i = args.indexOf(name); return i >= 0 && args[i + 1] ? args[i + 1] : null; }
const DIR = argVal("--dir") || "/home/hatch/workspace/ielts-rebuild";
const SUITE_LOG = argVal("--suite-log");
const IS_DEFAULT_DIR = DIR === "/home/hatch/workspace/ielts-rebuild";
/* Chuỗi đích được ghép để chính file này không chứa literal trong code. */
const STALE = "english-web-" + "standalone";
const WEB_CONTENT = ["config.js", "content.js", "content-new.js", "index.html", "g71_", "sw.js", "pronunciada"];
/* Chỉ đường dẫn snapshot (vNNN-work, v213-orig) mới tính — từ "snapshot" trong tên check không tính. */
const SNAP_RE = /v\d+-work|v213-orig/;
const LOAD_RE = /readFileSync|readFile\s*\(|require\s*\(|import\s*\(|import\s+|path\.join|fetch\s*\(/;
const PROV_FILES = ["index.html", "content.js", "content-new.js", "sw.js", "config.js"];

let total = 0, fails = 0;
function check(name, ok, extra) {
  total++;
  if (!ok) { fails++; console.log("FAIL:", name, extra || ""); }
  else console.log("PASS:", name);
}

/* --- Tokenizer gỡ comment, giữ nguyên số dòng (comment -> khoảng trắng, \n giữ lại).
   Xử lý chuỗi ' " ` (kể cả ${} trong template), regex literal (heuristic: / sau
   toán tử/dấu mở thì là regex), comment // và /* *​/. */
function stripComments(src) {
  let out = "", i = 0, n = src.length;
  let state = "code"; // code | sq | dq | tpl | line | block | regex | cls
  const tplStack = []; // {brace} khi vào ${} trong template
  let braceDepth = 0, inInterp = false;
  function prevSig(j) { // ký tự có nghĩa gần nhất trước vị trí j
    let k = j - 1; while (k >= 0 && /\s/.test(src[k])) k--;
    return k >= 0 ? src[k] : "";
  }
  while (i < n) {
    const c = src[i], nx = src[i + 1] || "";
    if (state === "line") { if (c === "\n") { state = "code"; out += c; } else out += " "; i++; continue; }
    if (state === "block") {
      if (c === "*" && nx === "/") { state = "code"; out += "  "; i += 2; continue; }
      out += (c === "\n" ? "\n" : " "); i++; continue;
    }
    if (state === "sq" || state === "dq") {
      const q = state === "sq" ? "'" : '"';
      out += c;
      if (c === "\\") { out += nx; i += 2; continue; }
      if (c === q) state = "code";
      if (c === "\n") state = "code"; // chuỗi lỗi: không nuốt sang dòng sau
      i++; continue;
    }
    if (state === "tpl") {
      out += c;
      if (c === "\\") { out += nx; i += 2; continue; }
      if (c === "`") { state = "code"; i++; continue; }
      if (c === "$" && nx === "{") { tplStack.push(0); inInterp = true; braceDepth = 0; out += nx; i += 2; state = "code"; continue; }
      i++; continue;
    }
    if (state === "regex") {
      out += c;
      if (c === "\\") { out += nx; i += 2; continue; }
      if (c === "[") { state = "cls"; i++; continue; }
      if (c === "/") state = "code";
      if (c === "\n") state = "code";
      i++; continue;
    }
    if (state === "cls") { // trong [...] của regex
      out += c;
      if (c === "\\") { out += nx; i += 2; continue; }
      if (c === "]") state = "regex";
      i++; continue;
    }
    // state === "code"
    if (c === "/" && nx === "/") { state = "line"; out += "  "; i += 2; continue; }
    if (c === "/" && nx === "*") { state = "block"; out += "  "; i += 2; continue; }
    if (c === "'") { state = "sq"; out += c; i++; continue; }
    if (c === '"') { state = "dq"; out += c; i++; continue; }
    if (c === "`") { state = "tpl"; out += c; i++; continue; }
    if (c === "/" && /[=(:,!&|?;{}[]/.test(prevSig(i)) || prevSig(i) === "") {
      // có thể là regex literal (vd /re/g) — nuốt tới / đóng, không coi // là comment
      state = "regex"; out += c; i++; continue;
    }
    if (inInterp && c === "{") { braceDepth++; out += c; i++; continue; }
    if (inInterp && c === "}") {
      if (braceDepth === 0) { tplStack.pop(); inInterp = tplStack.length > 0; state = "tpl"; out += c; i++; continue; }
      braceDepth--; out += c; i++; continue;
    }
    out += c; i++;
  }
  return out;
}

function md5File(p) { return crypto.createHash("md5").update(fs.readFileSync(p)).digest("hex"); }

/* Allowlist: file -> {reason} cho các tham chiếu snapshot-dir trong code. */
const SNAP_ALLOW = {
  "test_v214_a_reading_ng.js": "fixture so sanh truoc/sau v213: index/content nap tu snapshot DIR theo thiet ke; config.js da doi sang cay nhap (P0-2)",
  "test_v215_c_dead_string.js": "ton trong PROBE_BASE (mac dinh cay nhap); runner export PROBE_BASE",
  "test_v215_f_daysum.js": "ton trong PROBE_BASE (mac dinh __dirname = cay nhap khi chay tai cay nhap); runner export PROBE_BASE",
  "test_v219_hsk1_coverage.js": "nap CSV chuan hsk30.csv (danh sach chuan HSK 3.0) tu v215-work/sources — du lieu chuan tham chieu, khong phai noi dung web",
  "test_v220_hsk2_coverage.js": "nap CSV chuan hsk30.csv (danh sach chuan HSK 3.0) tu v215-work/sources — du lieu chuan tham chieu, khong phai noi dung web",
  "test_v221_hsk3_coverage.js": "nap CSV chuan hsk30.csv (danh sach chuan HSK 3.0) tu v215-work/sources — du lieu chuan tham chieu, khong phai noi dung web",
  "test_v222_hsk4_coverage.js": "nap CSV chuan hsk30.csv (danh sach chuan HSK 3.0) tu v215-work/sources — du lieu chuan tham chieu, khong phai noi dung web",
  "test_v223_hsk5_coverage.js": "nap CSV chuan hsk30.csv (danh sach chuan HSK 3.0) tu v215-work/sources — du lieu chuan tham chieu, khong phai noi dung web",
  "test_v224_hsk6_coverage.js": "nap CSV chuan hsk30.csv (danh sach chuan HSK 3.0) tu v215-work/sources — du lieu chuan tham chieu, khong phai noi dung web",
  "test_v227_zh_duoyin.js": "nap CSV chuan hsk30.csv (danh sach chuan HSK 3.0) tu v215-work/sources — du lieu chuan tham chieu, khong phai noi dung web",
};
const STALE_ALLOW = {
  // "file:line" -> reason; chi cho phep import khong phai noi dung web
  "test_pronounce_v5.js": "import edge-function TS supabase/functions/pronounce/index.ts (khong phai noi dung web); khong duoc mo rong",
};

/* --- 1. Quét test_*.js (trừ chính file cổng này — nó chứa các mẫu quét) --- */
const SELF = path.basename(__filename);
const testFiles = fs.readdirSync(DIR).filter(f => /^test_.*\.js$/.test(f) && f !== SELF).sort();
check("quét được test suite (" + testFiles.length + " file)", !IS_DEFAULT_DIR || testFiles.length >= 500, "got " + testFiles.length);
let staleHits = [], snapHits = [];
testFiles.forEach(f => {
  const src = fs.readFileSync(path.join(DIR, f), "utf8");
  const clean = stripComments(src);
  const lines = clean.split("\n");
  lines.forEach((ln, idx) => {
    if (ln.indexOf(STALE) >= 0) {
      /* Chỉ tính khi dòng (hoặc dòng ngay trước, phòng load tách 2 dòng) là lệnh nạp
         (readFileSync/require/import/path.join/fetch) + nhắc tên file nội dung web.
         Tên check dạng chuỗi ("...content.js cũ 16/11 ở english-web-standalone...") không tính. */
      const ctx = ln + "\n" + (idx > 0 ? lines[idx - 1] : "");
      const isLoad = LOAD_RE.test(ctx);
      const isWeb = WEB_CONTENT.some(w => ln.indexOf(w) >= 0);
      const allowed = STALE_ALLOW[f] && ln.indexOf("supabase/functions/pronounce") >= 0;
      if (allowed) { /* allowlist, ghi nhận */ }
      else if (isLoad && isWeb) staleHits.push(f + ":" + (idx + 1) + " :: " + ln.trim().slice(0, 160));
      else if (isLoad) staleHits.push(f + ":" + (idx + 1) + " :: " + ln.trim().slice(0, 160) + " [nap tu cay cu — can triage]");
    }
    if (SNAP_RE.test(ln)) snapHits.push({ file: f, line: idx + 1, text: ln.trim().slice(0, 160) });
  });
});
check("không còn code nạp nội dung web từ cây cũ", staleHits.length === 0, staleHits.join(" | "));
/* Allowlist stale phải còn đúng (không được rữa lặng lẽ): file còn tồn tại + dòng import còn đó. */
Object.keys(STALE_ALLOW).forEach(f => {
  const p = path.join(DIR, f);
  const ok = fs.existsSync(p) && stripComments(fs.readFileSync(p, "utf8")).indexOf("supabase/functions/pronounce") >= 0;
  check("allowlist còn hiệu lực: " + f + " (" + STALE_ALLOW[f].slice(0, 40) + "…)", ok);
});
/* Snapshot hits: chỉ PASS khi file nằm trong allowlist HOẶC tôn trọng PROBE_BASE. */
let snapBad = [];
snapHits.forEach(h => {
  if (SNAP_ALLOW[h.file]) return;
  const src = fs.readFileSync(path.join(DIR, h.file), "utf8");
  if (/process\.env\.PROBE_BASE/.test(src)) return; // tôn trọng PROBE_BASE -> OK
  snapBad.push(h.file + ":" + h.line + " :: " + h.text);
});
check("tham chiếu snapshot-dir trong code đều có lý do (allowlist/PROBE_BASE)", snapBad.length === 0,
  snapBad.length ? snapBad.join(" | ") : "hits=" + snapHits.length + " (allowlist/PROBE_BASE)");
// In danh sách snapshot hits để verifier thấy rõ (không tính FAIL khi đã allowlist).
snapHits.forEach(h => console.log("INFO snapshot-ref " + h.file + ":" + h.line + " " + (SNAP_ALLOW[h.file] ? "[allowlist]" : "[PROBE_BASE]") + " " + h.text));

/* --- 2. Runner v308 --- */
const runnerPath = path.join(DIR, "run_suite_v308.sh");
let runnerOk = false, runnerMsg = "";
if (fs.existsSync(runnerPath)) {
  const r = fs.readFileSync(runnerPath, "utf8");
  const hasExport = /export PROBE_BASE=/.test(r);
  const hasProv = /PROVENANCE/.test(r);
  const hasBundle = /BUNDLE=/.test(r) && /PROVENANCE-BASE/.test(r);
  runnerOk = hasExport && hasProv && hasBundle;
  runnerMsg = "export PROBE_BASE=" + hasExport + " PROVENANCE=" + hasProv + " bundle=" + hasBundle;
} else runnerMsg = "thiếu run_suite_v308.sh";
check("runner v308 có PROBE_BASE + PROVENANCE + bundle", runnerOk, runnerMsg);

/* --- 3. Kiểm log suite (chỉ khi --suite-log) --- */
if (SUITE_LOG) {
  const g71 = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort();
  const provList = PROV_FILES.concat(g71);
  const curMd5 = {};
  provList.forEach(f => { curMd5[f] = md5File(path.join(DIR, f)); });
  /* Runner tinh: BUNDLE = md5( echo "f1=h1 f2=h2 ... " ) — echo them "\n" cuoi.
     Gate phai bam dung chuoi do (thu tu file + khoang trang cuoi + newline). */
  const curBundle = crypto.createHash("md5").update(provList.map(f => f + "=" + curMd5[f]).join(" ") + " \n").digest("hex");
  const log = fs.existsSync(SUITE_LOG) ? fs.readFileSync(SUITE_LOG, "utf8") : "";
  const baseLines = log.split("\n").filter(l => l.indexOf("PROVENANCE-BASE bundle=") === 0);
  check("log suite có dòng PROVENANCE-BASE", baseLines.length > 0, "log=" + SUITE_LOG);
  if (baseLines.length > 0) {
    const last = baseLines[baseLines.length - 1];
    const mBundle = /bundle=([0-9a-f]{32})/.exec(last);
    const mBase = /PROBE_BASE=(\S+)/.exec(last);
    check("bundle PROVENANCE-BASE khớp md5 cây nháp hiện tại", mBundle && mBundle[1] === curBundle,
      "log=" + (mBundle && mBundle[1]) + " hien-tai=" + curBundle);
    check("PROBE_BASE trong log trỏ cây nháp", mBase && mBase[1] === DIR, "log=" + (mBase && mBase[1]));
    // Từng file trong PROVENANCE-BASE phải khớp md5 hiện tại.
    let md5Bad = [];
    provList.forEach(f => {
      const mm = new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "=([0-9a-f]{32})").exec(last);
      if (!mm || mm[1] !== curMd5[f]) md5Bad.push(f + " log=" + (mm && mm[1]) + " hien-tai=" + curMd5[f]);
    });
    check("md5 từng file trong PROVENANCE-BASE khớp cây nháp", md5Bad.length === 0, md5Bad.join(" | "));
    // Mọi test phải có dòng PROVENANCE đúng bundle (kể cả chính file cổng này).
    const allTests = testFiles.concat([SELF]).sort();
    const provLines = log.split("\n").filter(l => l.indexOf("PROVENANCE ") === 0);
    const byFile = {};
    provLines.forEach(l => {
      const mm = /^PROVENANCE (\S+) PROBE_BASE=(\S+) bundle=([0-9a-f]{32})/.exec(l);
      if (mm) byFile[mm[1]] = { base: mm[2], bundle: mm[3] };
    });
    let missing = [], wrongBundle = [];
    allTests.forEach(f => {
      if (!byFile[f]) missing.push(f);
      else if (byFile[f].bundle !== curBundle || byFile[f].base !== DIR) wrongBundle.push(f + " bundle=" + byFile[f].bundle + " base=" + byFile[f].base);
    });
    check("mọi test đều có dòng PROVENANCE", missing.length === 0, "thiếu: " + missing.slice(0, 10).join(", ") + (missing.length > 10 ? " (+" + (missing.length - 10) + ")" : ""));
    check("mọi dòng PROVENANCE đúng bundle + PROBE_BASE hiện tại", wrongBundle.length === 0, wrongBundle.slice(0, 10).join(" | "));
  }
}

console.log("TONG " + total + " PASS " + (total - fails) + " FAIL " + fails);
process.exit(fails ? 1 : 0);
