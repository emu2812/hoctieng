/* test_p0_change_workflow.js — Cổng máy kiểm việc tuân thủ quy trình thêm/sửa (QT-40).
   Chặn tái phạm NG-16: thêm/sửa rời rạc rồi vá pin sau; pin vỡ hoài vì không có danh
   sách pin + không đo lại số đếm từ dữ liệu thật.
   3 phần kiểm (chạy sau mỗi lần thêm/sửa nội dung, trước khi chạy suite đầy đủ):
   (a) PIN AUDIT — quét toàn bộ pin đếm trong test_*.js, tính lại từng con số từ dữ
       liệu thật trên đĩa (file p0_measured_counts.json, đo bằng --measure), báo danh
       sách pin LỆCH (giá trị cũ còn sót trong test). Lần sau thêm nội dung: chạy
       --measure rồi chạy audit là có sẵn danh sách pin phải cập nhật, thay vì vỡ
       rồi mới đi tìm (đợt v308: 1.013 FAIL, 235 file, sửa pin mất nhiều giờ).
   (b) PATCH/STATUS — mỗi patch/dữ liệu trong scratch-v308/ phải có bản ghi trạng
       thái tương ứng (AGENT_v308_*_STATUS.md, *_APPLY.md, CHILD_*_STATUS.md).
   (c) LƯỚI KIỂM — bang_kiem_version.json + BANG_KIEM_DU_DUNG.md phải có version
       và §N (nhật ký thay đổi) khớp nhau.
   Cách dùng (MỘT file node một lúc — máy thiếu RAM):
     NODE_OPTIONS="--max-old-space-size=1024" node test_p0_change_workflow.js --measure
       Đo lại số đếm từ dữ liệu thật (vm, không jsdom, ~30 giây, ~350 MB), ghi
       p0_measured_counts.json kèm md5 của 4 file nội dung.
     NODE_OPTIONS="--max-old-space-size=1024" node test_p0_change_workflow.js
       Audit: kiểm md5 freshness của bảng đo, quét pin, quét patch/status, kiểm lưới.
       FAIL nếu bảng đo cũ (phải chạy --measure lại) hoặc còn pin lệch.
   Giới hạn đã biết (ghi rõ, không giấu): chỉ quét pin kiểu check("tên", <biểu thức>);
   pin bằng assert()/throw trực tiếp hoặc pin trong file fixture không quét được.
   Số trong tên check (chuỗi lịch sử "SUA ... 381/5.473->469/6.497") KHÔNG tính —
   chỉ tính số trong biểu thức kiểm, để không báo oan lịch sử sửa. */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const vm = require("vm");

const DIR = process.argv.includes("--dir") ? process.argv[process.argv.indexOf("--dir") + 1] : "/home/hatch/workspace/ielts-rebuild";
const MODE_MEASURE = process.argv.includes("--measure");
const REG_PATH = path.join(DIR, "p0_pin_registry.json");
const MEASURED_PATH = path.join(DIR, "p0_measured_counts.json");
const CANON_PATH = path.join(DIR, "p0_canonical.json");
const EXPECTED_PATH = path.join(DIR, "scratch-v308", "integrator_apply", "expected_counts_v308.json");
const GRID_JSON = path.join(DIR, "bang_kiem_version.json");
const GRID_MD = path.join(DIR, "BANG_KIEM_DU_DUNG.md");

let total = 0, fails = 0;
const drifted = [];   // {file, line, key, old, current}
const unreg = [];     // {file, line, value, ctx}
const currentPins = {}; // key -> count
function check(name, ok, extra) {
  total++;
  if (!ok) { fails++; console.log("FAIL:", name, extra || ""); }
  else console.log("PASS:", name);
}
function md5File(p) {
  return crypto.createHash("md5").update(fs.readFileSync(p)).digest("hex");
}
function stripComments(src) {
  /* Giữ nguyên ký tự xuống dòng trong comment để số dòng sau khi gỡ khớp file gốc
     (lỗi lần đầu: gỡ block comment làm lệch số dòng, pin báo sai dòng). */
  let out = "", i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === "/" && d === "/") { while (i < n && src[i] !== "\n") i++; }
    else if (c === "/" && d === "*") {
      i += 2;
      while (i < n && !(src[i] === "*" && src[i + 1] === "/")) { if (src[i] === "\n") out += "\n"; i++; }
      i += 2;
    }
    else if (c === "'" || c === '"' || c === "`") {
      const q = c; out += c; i++;
      while (i < n) { const ch = src[i]; out += ch; if (ch === "\\") { i++; if (i < n) out += src[i]; } else if (ch === q) { i++; break; } i++; }
    } else { out += c; i++; }
  }
  return out;
}
/* Bỏ chuỗi tên check (đối số đầu của check(...)) để số lịch sử trong tên không bị tính là pin. */
function stripCheckNames(src) {
  return src.replace(/check\s*\(\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g, "check(");
}

/* ---------- (0) Đo lại số đếm từ dữ liệu thật (--measure, vm nhẹ, không jsdom) ---------- */
function measureCounts() {
  const sandbox = {
    console,
    window: {},
    document: {
      createElement: () => ({ style: {}, setAttribute() {} }),
      querySelector: () => null, getElementById: () => null, addEventListener() {},
      head: { appendChild() {} },
    },
    navigator: { userAgent: "node" },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    sessionStorage: { getItem: () => null, setItem() {} },
    location: { href: "http://localhost/", search: "", hash: "" },
    speechSynthesis: { cancel() {}, speak() {}, getVoices: () => [] },
    setTimeout, clearTimeout, setInterval, clearInterval,
  };
  sandbox.window = sandbox; sandbox.self = sandbox; sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  process.on("unhandledRejection", () => {});
  for (const f of ["config.js", "content.js", "content-new.js"]) {
    vm.runInContext(fs.readFileSync(path.join(DIR, f), "utf8"), sandbox, { filename: f });
    console.log("measured: loaded", f, "rssMB=" + Math.round(process.memoryUsage().rss / 1048576));
  }
  const names = ["CONTENT", "TC_VOCAB", "TP_VOCAB", "TC_STAGES", "TP_STAGES", "ZH_STAGES",
    "TC_GRAMMAR", "TC_LISTEN", "TC_READ", "TC_SPEAK", "TC_WRITE", "TC_PRON", "TC_ROLE",
    "TC_CHECK_ALL", "TC_CHECK_EXTRA", "VIDEO_NEW", "GRAMMAR_VIDEOS", "TP_STRAT",
    "T5_VOCAB", "T5_LISTEN", "TC_STRATEGY", "TC_STRATEGY_P347", "ZH_STROKES"];
  vm.runInContext("this.__M = {};\n" + names.map((n) => "try { if (typeof " + n + " !== 'undefined') __M['" + n + "'] = " + n + "; } catch (e) {}").join("\n"), sandbox);
  const M = sandbox.__M;
  const C = M.CONTENT;
  const sumCards = (arr) => (arr || []).reduce((a, s) => a + ((s.cards || []).length), 0);
  const stageLens = (arr) => (arr || []).map((s) => {
    if (Array.isArray(s)) return s.length;
    if (s.steps) return s.steps.length;
    if (s.items) return s.items.length;
    if (s.lessons) return s.lessons.length;
    return -1;
  });
  const counts = {};
  const sources = {};
  const put = (k, v, src) => { counts[k] = v; sources[k] = src; };
  put("vocab_sets.en", C.vocab.length, "vm");
  put("vocab_sets.tc", M.TC_VOCAB.length, "vm");
  put("vocab_sets.tp", M.TP_VOCAB.length, "vm");
  put("vocab_sets.zh", C.zhVocab.length, "vm");
  put("vocab_cards.en", sumCards(C.vocab), "vm");
  put("vocab_cards.tc", sumCards(M.TC_VOCAB), "vm");
  put("vocab_cards.tp", sumCards(M.TP_VOCAB), "vm");
  put("vocab_cards.zh", sumCards(C.zhVocab), "vm");
  put("stages_len.tc", stageLens(M.TC_STAGES), "vm");
  put("stages_len.tp", stageLens(M.TP_STAGES), "vm");
  put("stages_total.tc", stageLens(M.TC_STAGES).reduce((a, b) => a + b, 0), "vm");
  put("stages_total.tp", stageLens(M.TP_STAGES).reduce((a, b) => a + b, 0), "vm");
  put("tc_grammar", M.TC_GRAMMAR.length, "vm");
  put("tc_grammar_quiz", (M.TC_GRAMMAR || []).reduce((a, g) => a + ((g.quiz || []).length), 0), "vm");
  put("tc_listen", M.TC_LISTEN.length, "vm");
  put("tc_read", M.TC_READ.length, "vm");
  put("tc_speak", M.TC_SPEAK.length, "vm");
  put("tc_write", M.TC_WRITE.length, "vm");
  put("tc_pron", M.TC_PRON.length, "vm");
  put("tc_role", M.TC_ROLE.length, "vm");
  put("tc_check", M.TC_CHECK_ALL.length, "vm");
  put("tc_check_extra", M.TC_CHECK_EXTRA.length, "vm");
  put("tc_strategy_p347", M.TC_STRATEGY_P347.length, "vm");
  put("tp_strat", M.TP_STRAT.length, "vm");
  put("video_new_points", M.VIDEO_NEW.length, "vm");
  put("grammar_videos", M.GRAMMAR_VIDEOS ? Object.keys(M.GRAMMAR_VIDEOS).length : 0, "vm");
  put("en_listening", C.listening.length, "vm");
  put("en_listening_plus", C.listeningPlus.length, "vm");
  put("en_reading", C.reading.length, "vm");
  put("en_speaking", C.speaking.length, "vm");
  put("en_writing", C.writing.length, "vm");
  put("t5_vocab_sets", M.T5_VOCAB.length, "vm");
  put("t5_vocab_cards", sumCards(M.T5_VOCAB), "vm");
  put("t5_listen_lessons", M.T5_LISTEN.length, "vm");
  put("t5_listen_qs", (M.T5_LISTEN || []).reduce((a, l) => a + ((l.qs || []).length), 0), "vm");
  put("zh_strokes", M.ZH_STROKES.length, "vm");
  /* Các số chỉ đo được qua hàm runtime trong index.html (rbChSteps, zhStageSeq, entry
     16 câu đã dời sang inline) hoặc file nguồn ngoài: lấy từ file chuẩn duy nhất,
     ghi rõ nguồn canonical để lần đo jsdom sau đối chiếu lại. */
  const canon = JSON.parse(fs.readFileSync(CANON_PATH, "utf8"));
  const exp = JSON.parse(fs.readFileSync(EXPECTED_PATH, "utf8"));
  put("band0_steps", canon.band0_steps, "canonical:p0_canonical.json");
  put("band0_gate_need", exp.band0_gate_need, "canonical:expected_counts_v308.json");
  put("band0_chapter_total", exp.band0_chapter_total, "canonical:expected_counts_v308.json");
  put("band85_steps", exp.band85_steps, "canonical:expected_counts_v308.json");
  put("tc_entry_qs", exp.tc_entry_qs, "canonical:expected_counts_v308.json");
  put("t5_read_pool_keys", exp.t5_read_pool_keys, "canonical:expected_counts_v308.json");
  put("stages_len.zh", exp.stages_len.zh, "canonical:expected_counts_v308.json");
  put("stages_total.zh", exp.stages_total.zh, "canonical:expected_counts_v308.json");
  put("hsk2_cards", exp.hsk2_cards, "canonical:expected_counts_v308.json");
  put("hsk15_lines", exp.hsk15_unique_words_lines, "canonical:expected_counts_v308.json");
  put("zh_radicals", exp.zh_radicals, "canonical:expected_counts_v308.json");
  put("zh_zhezi", exp.zh_zhezi, "canonical:expected_counts_v308.json");
  put("tc_distinct_words", exp.tc_distinct_words, "canonical:expected_counts_v308.json");
  put("tc_dup_distinct", exp.tc_dup_distinct_words, "canonical:expected_counts_v308.json");
  put("tc_dup_occurrences", exp.tc_dup_occurrences, "canonical:expected_counts_v308.json");
  const md5 = {};
  for (const f of ["config.js", "content.js", "content-new.js", "index.html"]) md5[f] = md5File(path.join(DIR, f));
  const out = { version: 1, measured_at: new Date().toISOString(), md5, counts, sources };
  fs.writeFileSync(MEASURED_PATH, JSON.stringify(out, null, 1) + "\n");
  console.log("measured: wrote " + MEASURED_PATH);
  console.log("measured: vm keys=" + Object.values(sources).filter((s) => s === "vm").length +
    " canonical keys=" + Object.values(sources).filter((s) => s !== "vm").length);
  return out;
}

/* ---------- (a) PIN AUDIT ----------
   Mỗi lần xuất hiện của một con số chỉ tính khi ĐỦ 2 điều kiện (sửa sau lần chạy 1):
   (1) có toán tử so sánh (===/!==/==/!=/>=/<=) kề số trong vòng 12 ký tự — loại chỉ
       số slice (slice(2, 11)), chỉ số mảng, số trong chuỗi nối — đó KHÔNG phải pin;
   (2) cửa sổ ±120 ký tự quanh số chứa anchor của đúng khóa đó (tên mảng/hàm thật,
       vd TC_SPEAK, TC_ENTRY_QS, rbChSteps('Band 0') — không dùng từ chung "TC" vì
       "TC" có mặt ở hầu hết khối test TOEIC và gây báo oan.
   (2b) SỬA SAU LẦN CHẠY 5: anchor phải nằm trong VẾ TRÁI/PHẢI CỦA PHÉP SO SÁNH
       CỦA CHÍNH SỐ ĐÓ (mệnh đề hiện tại, cắt ở && / , / ( / ;), không phải cửa sổ
       ±120 ký tự — vd chuỗi w.eval("TC_VOCAB.length===469 && TC_LISTEN.length===240
       && ... TC_GRAMMAR.length===52") làm số 240 (giá trị HIỆN TẠI của TC_LISTEN)
       bị gán nhầm cho tc_grammar_quiz chỉ vì TC_GRAMMAR đứng cách đó ~50 ký tự).
   Khối check được tách CHÍNH XÁC bằng đếm ngoặc từ check( tới dấu ) đóng (sửa sau
   lần chạy 2: cửa sổ cố định 6 dòng lấn sang check kề bên — vd số 12 là đối số
   tcEntryStageFor(12,16) trong check D2 bị tính cho check C8/C9 kề trước).
   Một literal chỉ báo 1 lần theo (file:dòng:giá trị); nếu khớp nhiều khóa thì liệt
   kê tất cả khóa ứng viên (mơ hồ) thay vì đếm nhiều lần. */
const CMP_RE = /(===|!==|==|!=|>=|<=)/;
const SEP_LEFT = /(&&|\|\||,|;|\(|!|\?|:)/g;
const SEP_RIGHT = /(&&|\|\||,|;|\)|!|\?|:)/g;
/* Vế so sánh của chính số đó: phía trái của toán tử (hoặc phía phải nếu số đứng
   trước toán tử, vd "469 === tcVocab.length"), cắt ở dấu phân cách gần nhất. */
function compareSide(block, numIdx, numLen) {
  const nearStart = Math.max(0, numIdx - 12);
  const near = block.slice(nearStart, numIdx + numLen + 12);
  /* Toán tử GẦN SỐ NHẤT: toán tử cuối cùng kết thúc trước số, hoặc toán tử đầu
     tiên bắt đầu sau số (so sánh đảo). Không lấy toán tử của mệnh đề kề trước. */
  let opPos = -1, opLen = 0;
  for (const mm of near.matchAll(/(===|!==|==|!=|>=|<=)/g)) {
    const absPos = nearStart + mm.index;
    if (absPos + mm[0].length <= numIdx) { opPos = absPos; opLen = mm[0].length; }
    else if (absPos >= numIdx + numLen && opPos < 0) { opPos = absPos; opLen = mm[0].length; break; }
  }
  if (opPos < 0) return null;
  const opEnd = opPos + opLen;
  if (opEnd <= numIdx) {
    /* Toán tử ở bên trái số: lấy vế trái. */
    const left = block.slice(Math.max(0, opPos - 60), opPos);
    let cut = 0;
    let mm;
    SEP_LEFT.lastIndex = 0;
    while ((mm = SEP_LEFT.exec(left)) !== null) cut = mm.index + mm[0].length;
    return left.slice(cut);
  }
  /* Toán tử ở bên phải số (so sánh đảo): lấy vế phải. */
  const right = block.slice(opEnd, opEnd + 60);
  let cut = right.length;
  let mm;
  SEP_RIGHT.lastIndex = 0;
  while ((mm = SEP_RIGHT.exec(right)) !== null) { cut = mm.index; break; }
  return right.slice(0, cut);
}
/* Tách từng lời gọi check(...) bằng đếm ngoặc (bỏ qua ngoặc trong chuỗi). */
function extractCheckBlocks(text) {
  const blocks = [];
  let searchFrom = 0;
  while (true) {
    const at = text.indexOf("check(", searchFrom);
    if (at < 0) break;
    let i = at + 5; /* trỏ vào '(' */
    let depth = 0, inStr = null, esc = false;
    let end = -1;
    for (; i < text.length; i++) {
      const ch = text[i];
      if (inStr) {
        if (esc) esc = false;
        else if (ch === "\\") esc = true;
        else if (ch === inStr) inStr = null;
      } else if (ch === "'" || ch === '"' || ch === "`") inStr = ch;
      else if (ch === "(") depth++;
      else if (ch === ")") { depth--; if (depth === 0) { end = i; break; } }
    }
    if (end < 0) break;
    const line = text.slice(0, at).split("\n").length;
    blocks.push({ text: text.slice(at, end + 1), line });
    searchFrom = end + 1;
  }
  return blocks;
}
function auditPins(registry, measured) {
  const counts = measured.counts;
  const testFiles = fs.readdirSync(DIR).filter((f) => /^test_.*\.js$/.test(f) && f !== "test_p0_change_workflow.js").sort();
  const genericKw = /(bộ|bo|thẻ|the|bước|buoc|chặng|chang|câu|cau|bài|bai|tổng|tong|length|steps|vocab|sets|cards|điểm|diem|mục|muc|nút|nut|words|lessons|quiz|video|entry|mock|check|gate)/;
  let filesScanned = 0, checkBlocks = 0, currentPinHits = 0;
  const driftMap = new Map(); /* file:line:value -> {file, line, value, keys: [{key, old, current}]} */
  for (const file of testFiles) {
    const raw = fs.readFileSync(path.join(DIR, file), "utf8");
    const stripped = stripCheckNames(stripComments(raw));
    filesScanned++;
    /* Quét mảng cũ (stages_len) trên toàn file đã bỏ tên check. */
    for (const [key, def] of Object.entries(registry.keys)) {
      if (!def.old_arrays) continue;
      for (const oldArr of def.old_arrays) {
        const norm = oldArr.replace(/\s+/g, "");
        const hay = stripped.replace(/\s+/g, "");
        if (hay.includes(norm)) {
          const k = file + ":?:" + oldArr;
          if (!driftMap.has(k)) driftMap.set(k, { file, line: "?", value: oldArr, keys: [] });
          driftMap.get(k).keys.push({ key, old: oldArr, current: JSON.stringify(def.current) });
        }
      }
    }
    /* Quét từng khối check (tách chính xác bằng đếm ngoặc). */
    const blocks = extractCheckBlocks(stripped);
    checkBlocks += blocks.length;
    for (const { text: block, line: lineNo } of blocks) {
      /* Mẫu 0/N bước (tổng Chương 1) — chỉ tính khi có trong biểu thức (đã bỏ tên). */
      for (const m of block.matchAll(/\b0\/(\d+)\s*bước/g)) {
        const n = parseInt(m[1], 10);
        if (n === registry.keys["band0_chapter_total"].current) currentPinHits++;
        else if (registry.keys["band0_chapter_total"].old.includes(n)) {
          const k = file + ":" + lineNo + ":" + n;
          if (!driftMap.has(k)) driftMap.set(k, { file, line: lineNo, value: n, keys: [] });
          driftMap.get(k).keys.push({ key: "band0_chapter_total", old: n, current: 58 });
        }
      }
      for (const m of block.matchAll(/\b\d{1,3}(?:\.\d{3})+\b|\b\d+\b/g)) {
        const n = parseInt(m[0].replace(/\./g, ""), 10);
        if (n < 10) continue;
        const idx = m.index;
        /* Điều kiện 1: toán tử so sánh kề số. Điều kiện 2: anchor nằm trong vế
           so sánh của chính số đó (compareSide), không phải cửa sổ ±120. */
        const side = compareSide(block, idx, m[0].length);
        if (side === null) continue;
        const cands = [];
        for (const [key, def] of Object.entries(registry.keys)) {
          if (def.object) continue;
          if (typeof def.current !== "number") continue;
          if (!def.anchor) continue;
          let re;
          try { re = new RegExp(def.anchor, "i"); } catch (e) { continue; }
          if (!re.test(side)) continue;
          if (n === def.current) { currentPinHits++; currentPins[key] = (currentPins[key] || 0) + 1; cands.push(null); }
          else if ((def.old || []).includes(n)) cands.push({ key, old: n, current: def.current });
        }
        const real = cands.filter(Boolean);
        if (real.length > 0) {
          const k = file + ":" + lineNo + ":" + n;
          if (!driftMap.has(k)) driftMap.set(k, { file, line: lineNo, value: n, keys: [] });
          for (const r of real) {
            if (!driftMap.get(k).keys.some((x) => x.key === r.key)) driftMap.get(k).keys.push(r);
          }
        } else if (cands.length === 0 && genericKw.test(side)) {
          if (unreg.length < 60) unreg.push({ file, line: lineNo, value: n, ctx: block.split("\n")[0].slice(0, 100) });
        }
      }
    }
  }
  for (const d of driftMap.values()) drifted.push(d);
  console.log("pin-audit: files=" + filesScanned + " check-blocks=" + checkBlocks +
    " current-pin-hits=" + currentPinHits + " drifted-positions=" + drifted.length + " unregistered=" + unreg.length);
  for (const d of drifted) {
    const keys = d.keys.map((k) => k.key + " cũ=" + k.old + "->đo thật=" + k.current).join("; ");
    console.log("DRIFTED:", d.file + ":" + d.line, "giá trị=" + d.value, keys);
  }
  check("pin-audit: 0 pin lệch (giá trị cũ còn sót trong test)", drifted.length === 0,
    drifted.length ? drifted.length + " vị trí pin lệch — xem dòng DRIFTED ở trên" : "quét " + filesScanned + " file test");
  for (const [key, def] of Object.entries(registry.keys)) {
    if (def.object) continue;
    if (typeof def.current !== "number") continue;
    if (typeof counts[key] !== "undefined" && counts[key] !== def.current) {
      check("registry khớp bảng đo: " + key, false, "registry=" + def.current + " đo thật=" + counts[key] + " — cập nhật p0_pin_registry.json rồi chạy --measure lại");
    }
  }
  console.log("pin-audit: unregistered count-like literals (cần bổ sung registry, không FAIL): " + unreg.length);
  for (const u of unreg.slice(0, 20)) console.log("  UNREG:", u.file + ":" + u.line, "value=" + u.value, u.ctx);
}

/* ---------- (b) PATCH/STATUS ----------
   Patch = file nội dung/dữ liệu (patch, data, file A1–A4). Script công cụ (apply,
   verify, probe, fix_pins) KHÔNG phải patch — chúng chỉ liệt kê INFO (không FAIL)
   nếu chưa có bản ghi trạng thái, vì trạng thái của chúng nằm trong file trạng thái
   của nhóm đã chạy chúng. */
function auditPatches() {
  const scratch = path.join(DIR, "scratch-v308");
  const patchRe = /(_patch\.(md|js)$|^PATCH_.*\.md$|_data\.js$|^a1[a-z].*\.js$|^a2_.*|^a3_.*\.js$|^a4.*\.js$|^A4B_.*|^INTEGRATOR_A2\.md$|^SP2_.*\.md$)/;
  const toolRe = /(_APPLY\.md$|_VERIFY\.js$|_apply\.js$|_verify\.js$|_dryrun\.js$|^probe_.*\.js$|^verify_.*\.js$|^fix_pins_.*\.py$|\.json$)/;
  const patchFiles = [];
  const toolFiles = [];
  const walk = (d, rel) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      const r = rel ? rel + "/" + e.name : e.name;
      if (e.isDirectory()) {
        if (["a4b", "a2_chunks", "a2_en", "a2_tp", "a1c", "a1etp_work"].includes(e.name)) walk(p, r);
      } else if (toolRe.test(e.name)) {
        toolFiles.push(r);
      } else if (patchRe.test(e.name)) {
        patchFiles.push(r);
      }
    }
  };
  walk(scratch, "");
  let statusText = "";
  const statusFiles = [];
  for (const f of fs.readdirSync(DIR).filter((x) => /^AGENT_v308_.*_STATUS\.md$/.test(x))) statusFiles.push(path.join(DIR, f));
  const collectStatus = (d) => {
    if (!fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name === "integrator_apply") collectStatus(p); }
      else if (/_APPLY\.md$/.test(e.name) || /^CHILD_.*_STATUS\.md$/.test(e.name)) statusFiles.push(p);
    }
  };
  collectStatus(scratch);
  for (const f of statusFiles) { try { statusText += "\n" + fs.readFileSync(f, "utf8"); } catch (e) {} }
  let missing = [];
  for (const pf of patchFiles) {
    const base = path.basename(pf);
    const stem = base.replace(/\.(md|js|py)$/, "");
    if (!statusText.includes(base) && !statusText.includes(stem)) missing.push(pf);
  }
  let toolNoStatus = [];
  for (const tf of toolFiles) {
    const base = path.basename(tf);
    const stem = base.replace(/\.(md|js|py)$/, "");
    if (!statusText.includes(base) && !statusText.includes(stem)) toolNoStatus.push(tf);
  }
  console.log("patch-status: patch-files=" + patchFiles.length + " status-files=" + statusFiles.length + " missing=" + missing.length + " tooling-no-status=" + toolNoStatus.length + " (INFO, không FAIL)");
  for (const m of missing.slice(0, 30)) console.log("  NO-STATUS:", m);
  for (const t of toolNoStatus.slice(0, 20)) console.log("  TOOL-NO-STATUS (INFO):", t);
  check("patch-status: mọi patch trong scratch-v308 đều có bản ghi trạng thái", missing.length === 0,
    missing.length ? missing.length + " patch chưa có trạng thái — xem NO-STATUS ở trên" : patchFiles.length + " patch");
}

/* ---------- (c) LƯỚI KIỂM ---------- */
function auditGrid() {
  let ok = true, extra = "";
  if (!fs.existsSync(GRID_JSON)) { ok = false; extra = "thiếu bang_kiem_version.json"; }
  let ver = "";
  if (ok) {
    try {
      const g = JSON.parse(fs.readFileSync(GRID_JSON, "utf8"));
      ver = g.version || "";
      if (!ver || !g.changelog || !(g.counts && g.counts.total > 0)) { ok = false; extra = "bang_kiem_version.json thiếu version/changelog/counts"; }
    } catch (e) { ok = false; extra = "bang_kiem_version.json không đọc được: " + e.message; }
  }
  check("grid: bang_kiem_version.json có version + changelog + counts", ok, extra || ("version=" + ver));
  if (!fs.existsSync(GRID_MD)) { check("grid: BANG_KIEM_DU_DUNG.md có version + §N", false, "thiếu file lưới"); return; }
  const md = fs.readFileSync(GRID_MD, "utf8");
  const hasVer = ver ? md.includes(ver) : false;
  const hasN = md.includes("## §N.");
  const hasN19 = /19\/12\/2026/.test(md.split("## §N.")[1] || "");
  check("grid: BANG_KIEM_DU_DUNG.md ghi đúng version lưới (" + ver + ")", hasVer, hasVer ? "" : "không thấy chuỗi " + ver + " trong file lưới");
  check("grid: lưới có §N nhật ký thay đổi + mục 19/12/2026", hasN && hasN19, (!hasN ? "thiếu ## §N." : "") + (!hasN19 ? " §N thiếu mục 19/12/2026" : ""));
  check("grid: probe test_p0_grid_version.js tồn tại", fs.existsSync(path.join(DIR, "test_p0_grid_version.js")));
}

/* ---------- main ---------- */
if (MODE_MEASURE) {
  const out = measureCounts();
  console.log("TONG 1 PASS 1 FAIL 0");
  process.exit(0);
}
const registry = JSON.parse(fs.readFileSync(REG_PATH, "utf8"));
let measured = null, stale = false;
if (!fs.existsSync(MEASURED_PATH)) {
  check("measured-counts: p0_measured_counts.json tồn tại (chạy --measure trước)", false, "chưa đo — chạy: node test_p0_change_workflow.js --measure");
} else {
  measured = JSON.parse(fs.readFileSync(MEASURED_PATH, "utf8"));
  const md5now = {};
  for (const f of ["config.js", "content.js", "content-new.js", "index.html"]) md5now[f] = md5File(path.join(DIR, f));
  const changed = Object.keys(md5now).filter((f) => measured.md5 && measured.md5[f] !== md5now[f]);
  stale = changed.length > 0;
  check("measured-counts: bảng đo còn tươi (md5 4 file nội dung khớp lúc đo)", !stale,
    stale ? "file đã đổi sau lần đo: " + changed.join(", ") + " — chạy --measure lại" : "đo lúc " + (measured.measured_at || "?"));
}
if (measured) auditPins(registry, measured);
else console.log("pin-audit: BỎ QUA (chưa có bảng đo)");
auditPatches();
auditGrid();
console.log("TONG " + total + " PASS " + (total - fails) + " FAIL " + fails);
process.exit(fails ? 1 : 0);
