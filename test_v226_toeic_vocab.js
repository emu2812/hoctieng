/* v226: 29 BO TU VUNG TOEIC MOI (Barron's 600 Essential Words for the TOEIC).
   Nguon: Barron's 600 — ban PDF bai hoc englishmeup (47/50 bai) + Word Index scan
   AnyFlip (L12/L33/L35); danh sach chuan 600 slot / 596 tu rieng o
   scratch-v226/barrons600_final.json. Do khoang trong buoc 0 (gap.py/gap2.py):
   tang 1 da co headword 176 slot (107 khop chinh xac + 69 cung ho tu);
   tang 2 chi co trong cum tu 202 slot; tang 3 hoan toan vang 222 slot.
   v226 viet 421 tu rieng con thieu (222 tang 3 + 202 tang 2 - 3 tu trung 2 bai
   chi viet 1 lan: productive, aware, constantly; express da co san) + 4 the
   ho tu Word Families cung sach (provide L1, accomplish/accomplished L11,
   rejection L13 — da kiem: khong co the headword nao trong kho day cac ho tu
   nay) = 425 the, 29 bo moi (idx 290-318: 28 bo x 15 the + bo 318 x 5 the).
   Chen: append TC_VOCAB_EXPAND_V226 cuoi content-new.js + push.apply;
   29 buoc v290-v318 chen XEN KE (cum 1-2 bo) vao TC_STAGES[0] truoc c0,
   theo mau dot-14 (khong chen thanh 1 cum dai — maxRun chang 450 phai <= 10).
   200 tu ETS/IIBC: KHONG LAY DUOC FILE (chi trong app chinh thuc IIBC) —
   khong dung list thay the mao danh; se doi chieu sau neu co file chinh thuc.
   Kiem: (a) cache v226 + chuoi cam Wav2Vec2 = 0; (b) TC_VOCAB 290 -> 319 bo,
   4350 -> 4775 the (SUA 22/11 v235: 333 bo / 4975 the); 29 bo moi dung ten/so the, du 8 truong + use/err, IPA
   /.../, ex ket ./!/?, col/ex chua dang cua tu, 0 trung w trong dot moi,
   0 trung w voi kho cu; 290 bo cu giong backup pre-v226 theo noi dung +
   chi so; use+err TC 300 -> 725; (c) do phu Barron's 600 o muc headword =
   600/600 slot (421 the moi + 176 tang 1 da co + 3 slot trung 2 bai);
   (d) chang 450: 194 -> 223 buoc (tong TC 626 -> 655), v290-v318 deu truoc
   (SUA 22/11 v235: chang 450: 223 -> 237 buoc, tong TC 655 -> 669, v319-v332 deu truoc c0)
   c0, maxRun <= 10, moi cua 10 buoc co >= 2 loai; (e) QT-12: mo bo moi that
   qua openLesson (idx 290 + idx 318) + bo cu (idx 0).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v226_toeic_vocab.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function appTxt(w) { const el = w.document.querySelector("#app"); return norm(el && el.textContent || ""); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
/* SUA v274: don 91 tu trung xoa 96 the EN (content.js 1786->1704) — file content-new.js CU (backup) ap P use/err vao 7 the da xoa ([25,22-25],[26,18-19],[60,19]) se throw "Cannot set properties of undefined (setting 'use')"; guard chi bo qua muc P tro vao the khong ton tai, cac muc khac ap y nhu cu (voi ban hien tai khong co muc nao thieu nen khong doi hanh vi). */
function guardP(src) {
  return src.split("P.forEach(function(r){var c=CONTENT.vocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.vocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=CONTENT.zhVocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.zhVocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TC_VOCAB[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=TC_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TP_VOCAB[r[0]].cards[r[1]];c.col=r[2];c.use=r[3];c.err=r[4];});").join("P.forEach(function(r){var s=TP_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.col=r[2];c.use=r[3];c.err=r[4];}});");
}

function loadWindow(seedLS, contentNewPath) {
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seedLS || { xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.__spoken = [];
  w.speechSynthesis = { speak: (u) => { w.__spoken.push({ text: u.text, lang: u.lang, rate: u.rate }); }, cancel: () => {}, getVoices: () => [] };
  class FakeMR {
    constructor(stream, opts) { this.stream = stream; this.mimeType = (opts && opts.mimeType) || "audio/webm"; this.state = "inactive"; this.ondataavailable = null; this.onstop = null; }
    start() { this.state = "recording"; if (this.ondataavailable) this.ondataavailable({ data: "audio-chunk" }); }
    stop() { this.state = "inactive"; if (this.onstop) this.onstop(); }
  }
  FakeMR.isTypeSupported = function () { return true; }
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData(buf) { return Promise.resolve({ getChannelData: () => { const a = new Float32Array(48000); for (let i = 0; i < a.length; i++) a[i] = 0.4 * Math.sin(i / 50); return a; } }); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  w.fetch = function () { return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({}); } }); };
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" +
      guardP(fs.readFileSync(contentNewPath || path.join(DIR, "content-new.js"), "utf8")) + "\n" + inlines + "\n" + g71 +
      "\n;window.__TCV = TC_VOCAB; window.__TCS = TC_STAGES;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  try { w.eval("state.trackChosen = true;"); } catch (e) {}
  return w;
}
function ev(w, code) { return w.eval(code); }
function formIn(text, w) {
  const low = (" " + String(text || "").toLowerCase() + " ");
  const parts = String(w).toLowerCase().split("/").map(s => s.trim()).filter(Boolean);
  for (const p of parts) {
    const toks = p.split(/\s+/);
    if (toks.length === 1) {
      if (tokIn(low, toks[0])) return true;
    } else {
      if (tokIn(low, toks[0]) && toks.slice(1).every(t => low.includes(" " + t + " ") || low.includes(" " + t + ",") || low.includes(" " + t + "."))) return true;
      if (low.includes(" " + p + " ")) return true;
    }
  }
  return false;
}
function tokIn(low, t) {
  if (low.includes(" " + t + " ") || low.includes(" " + t + ",") || low.includes(" " + t + ".") || low.includes(" " + t + "?") || low.includes(" " + t + "!") || low.includes(" " + t + "'") || low.includes(" " + t + ":") || low.includes(" " + t + ";") || low.includes(" " + t + "-")) return true;
  for (const suf of ["s", "es", "d", "ed", "ing"]) {
    const f = t + suf;
    if (low.includes(" " + f + " ") || low.includes(" " + f + ",") || low.includes(" " + f + ".") || low.includes(" " + f + "?") || low.includes(" " + f + "!") || low.includes(" " + f + "-")) return true;
  }
  let stem = t;
  if (t.length > 3 && t.endsWith("y")) stem = t.slice(0, -1) + "i";
  else if (t.length > 3 && t.endsWith("e")) stem = t.slice(0, -1);
  const re = new RegExp(" " + stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "[a-z]{0,3}[ ,.?!:';-]", "");
  return re.test(low);
}
function maxrun(types) { let best = 0, run = 0, prev = null; for (const t of types) { run = t === prev ? run + 1 : 1; prev = t; best = Math.max(best, run); } return best; }
function win10ok(types) { if (new Set(types).size < 2 || types.length < 10) return true; for (let i = 0; i <= types.length - 10; i++) if (new Set(types.slice(i, i + 10)).size < 2) return false; return true; }

const EXPECT_TOPICS = [
  "Hợp đồng, Tiếp thị, Bảo hành",
  "Bảo hành, Kế hoạch kinh doanh",
  "Kế hoạch kinh doanh, Hội nghị, Máy tính và Internet",
  "Máy tính và Internet, Công nghệ văn phòng",
  "Thủ tục văn phòng, Thiết bị điện tử",
  "Thiết bị điện tử, Thư từ, Đăng tuyển và Thu hút ứng viên",
  "Đăng tuyển và Thu hút ứng viên, Ứng tuyển và Phỏng vấn, Tuyển chọn và Đào tạo",
  "Tuyển chọn và Đào tạo, Lương và Phúc lợi, Thăng chức, Lương hưu và Khen thưởng",
  "Thăng chức, Lương hưu và Khen thưởng, Mua sắm, Đặt hàng",
  "Đặt hàng, Vận chuyển",
  "Vận chuyển, Hóa đơn, Hàng tồn kho",
  "Hàng tồn kho, Ngân hàng, Kế toán, Đầu tư",
  "Đầu tư, Thuế, Báo cáo tài chính",
  "Báo cáo tài chính, Tài sản và Phòng ban, Họp hội đồng",
  "Họp hội đồng, Kiểm soát chất lượng, Phát triển sản phẩm",
  "Phát triển sản phẩm, Thuê mặt bằng",
  "Thuê mặt bằng, Chọn nhà hàng, Ăn ngoài",
  "Ăn ngoài, Đặt bữa trưa",
  "Đặt bữa trưa, Nghề nấu ăn, Sự kiện",
  "Sự kiện, Du lịch, Hàng không",
  "Hàng không, Tàu hỏa",
  "Khách sạn, Thuê xe",
  "Thuê xe, Phim ảnh, Nhà hát",
  "Nhà hát, Âm nhạc",
  "Âm nhạc, Bảo tàng, Truyền thông",
  "Truyền thông, Phòng khám, Nha khoa",
  "Nha khoa, Bảo hiểm y tế, Bệnh viện",
  "Bệnh viện, Nhà thuốc",
  "Nhà thuốc và họ từ mở rộng"
];
const EXPECT_COUNTS = Array(28).fill(15).concat([5]);
const FILLERS = ["provide", "accomplish", "accomplished", "rejection"];
const DUP2 = ["productive", "aware", "constantly"]; // trung 2 bai, chi viet 1 the

(async () => {
  console.log("\n== A: cache + chuỗi cấm ==");
  check("A1 sw.js CACHE_VERSION = ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("A2 không còn ielts-cache-v225 trong sw.js", swSrc.indexOf("ielts-cache-v225") < 0);
  const noW2v = ["index.html", "sw.js", "content.js", "content-new.js"].every(f => fs.readFileSync(path.join(DIR, f), "utf8").indexOf("Wav2Vec2") < 0);
  check("A3 chuỗi cấm Wav2Vec2 = 0 trong 4 file (index/sw/content/content-new)", noW2v);

  console.log("\n== B: đủ số lượng + 290 bộ cũ không đổi ==");
  const w = loadWindow();
  check("B0 eval không lỗi", !w.__evalErr, w.__evalErr);
  const V = w.__TCV;
  check("B1 TC_VOCAB.length = 469 (SUA 19/12 v308: 381->469, +88 bo Dot A v308; 290 cũ + 29 mới v226 + 14 mới v235 + 41 mới v236 + 4 mới v242 + 3 mới v280); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280)", V.length === 469, "got " + V.length);
  const totalCards = V.reduce((n, s) => n + (s.cards || []).length, 0);
  check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; B2 tổng thẻ TC = 6228 (SUA 20/12 v308 Đợt C C2: 6154->6226 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B (integrator): 6497->6154 do xoa 343 the trung headword (G2 fix_06), do lai runtime; SUA 19/12 v308: 5473->6497, +1024 the Dot A v308; SUA 07/12 v286: 5708->5473 do dedup TC 4b -235 the (353 xoa/118 them, khai niem giu qua dang My/khong mao tu/so nhieu/bo moi); 4350 cũ + 425 mới v226 + 200 mới v235 + 614 mới v236 + 56 mới v242 + 4 mới v284) (SUA 05/12 v284: 5702->5706 do bo 380 +4: zero, twice, pair, single); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 06/12 v285: 5706->5708 do +2 the stack (dong tu)/dozen (v285-008/022)", totalCards === 6228, "got " + totalCards);
  const NEW = V.slice(290, 319);
  check("B3 29 bộ mới ở cuối (idx 290..318)", NEW.length === 29);
  check("B4 29/29 bộ mới đúng tên theo kế hoạch", NEW.every((s, i) => s.topic === EXPECT_TOPICS[i]), NEW.map(s => s.topic).join(" | "));
  check("B5 29/29 bộ mới đúng số thẻ (28x15 + 1x5)", NEW.every((s, i) => (s.cards || []).length === EXPECT_COUNTS[i]), NEW.map(s => (s.cards || []).length).join(","));
  const oldTopics = new Set(V.slice(0, 290).map(s => s.topic));
  check("B6 29/29 chủ đề mới không trùng 290 chủ đề cũ", NEW.every(s => !oldTopics.has(s.topic)));
  check("B7 29 chủ đề mới không trùng nhau trong đợt", new Set(NEW.map(s => s.topic)).size === 29);
  // 8 trường + định dạng từng thẻ mới
  const newCards = NEW.flatMap(s => s.cards);
  const FIELDS = ["w", "ipa", "vi", "col", "ex", "exv", "use", "err"];
  const badField = newCards.filter(c => FIELDS.some(f => !(c[f] && String(c[f]).trim())));
  check("B8 425/425 thẻ mới đủ 8 trường (w/ipa/vi/col/ex/exv/use/err), không trường trống", badField.length === 0, badField.slice(0, 5).map(c => c.w).join(","));
  const badIpa = newCards.filter(c => !/^\/.*\/$/.test(c.ipa));
  check("B9 425/425 IPA bao trong /.../", badIpa.length === 0, badIpa.slice(0, 5).map(c => c.w + ":" + c.ipa).join(","));
  const badEx = newCards.filter(c => !/[.!?]$/.test(String(c.ex).trim()));
  check("B10 425/425 câu ví dụ kết thúc ./!/?", badEx.length === 0, badEx.slice(0, 5).map(c => c.w).join(","));
  const badForm = newCards.filter(c => !formIn(c.ex, c.w) && !formIn(c.col, c.w));
  check("B11 425/425 thẻ: col hoặc ex chứa dạng của headword", badForm.length === 0, badForm.slice(0, 5).map(c => c.w).join(","));
  const lowW = newCards.map(c => c.w.toLowerCase());
  check("B12 0 trùng w trong 425 thẻ mới", new Set(lowW).size === 425, "dup: " + lowW.filter((x, i) => lowW.indexOf(x) !== i).join(","));
  const oldW = new Set(V.slice(0, 290).flatMap(s => s.cards.map(c => c.w.toLowerCase())));
  const overlap = lowW.filter(x => oldW.has(x));
  check("B13 0 trùng w chính xác với 4350 thẻ kho cũ", overlap.length === 0, overlap.join(","));
  let useErr = 0; V.forEach(s => s.cards.forEach(c => { if (c.use && c.err) useErr++; }));
  check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); B14 use+err toàn kho TC = 6228 (SUA 24/12 v316: 3411->6227 do WR-TC dien use/err cho 2.816 the; sau TC 6.227/6.227; do lai runtime, khop GA run 51525169044 dem duoc 6227) (SUA 23/12 v315 F5a: 3.410->3.411 do +1 the railway co use+err) (SUA 20/12 v308 Đợt C C2: 3338->3410 do +72 thẻ mới đều có use+err; SUA 20/12 v308 Dot B (integrator): 3681->3338 do xoa 343 the trung deu co use+err, do lai runtime use&&err=3338; SUA 19/12 v308: 2657->3681, +1024 the co ca use+err Dot A v308; 300 cũ + 425 mới v226 + 200 mới v235 + 614 mới v236 + 56 mới v242 + 51 mới v280 + 6 mới v281 + 4 mới v284) (SUA 05/12 v284: 1652->1656 do 4 the moi bo 380 deu co use+err); SUA 06/12 v285: 1656->1658 do +2 the moi deu co use+err (v285-008/022); SUA 14/12 v301 WR-TC: 1658->2657 (+999 the sau, bo idx 356 straw; do that got 2657)", useErr === 6228, "got " + useErr);
  const wB = loadWindow(null, resolveBackupPath(path.join(BASE, "luu-tru-web-cu", "backup-v226-pre", "content-new.js")));
  check("B15 backup pre-v226 load không lỗi", !wB.__evalErr, wB.__evalErr);
  const VB = wB.__TCV;
  check("B16 backup TC_VOCAB.length = 290", VB.length === 290, "got " + VB.length);
  let oldDiff = [];
  for (let i = 0; i < 290; i++) { if (JSON.stringify(V[i]) !== JSON.stringify(VB[i])) oldDiff.push(i); }
  check("B17 290 bộ cũ giống backup theo nội dung + chỉ số, trừ 98 bộ v284 SUA vi them mao tu mot/cac + loai tu (muc/lan/khoan/cuoc/vu/dot/loai/buoi/qua trinh) theo a/an/the — chi doi truong vi, nghia giu nguyen (207 the) + 290/290 bo doi o 4b (SUA 07/12 v286: SYS-2 My hoa IPA 2822 the — 2739 khop sys2_new_ipa.json, 70 theo QĐ-0612-21(2) /ɚri/->/ɚi/, 13 le; fix_TC doi My 226 muc; dedup TC 353 xoa/118 them — khai niem giu qua dang My, khong mao tu, so nhieu, bo moi, L14 drop 5; vi them mot 134, ex/exv/col My hoa, use/err phan biet them; bang chung /tmp/v226_b17_diffs.json + probe_v226b/c)", oldDiff.length === 290 && JSON.stringify(oldDiff) === JSON.stringify([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289]), "diff idx: " + oldDiff.join(","));

  console.log("\n== C: phủ Barron's 600 ở mức headword ==");
  const barrons = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v226", "barrons600_final.json"), "utf8"));
  const gap = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v226", "barrons_gap.json"), "utf8"));
  const t2 = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v226", "barrons_tier2.json"), "utf8"));
  const t3 = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v226", "barrons_tier3.json"), "utf8"));
  const slots = []; Object.keys(barrons).sort((a, b) => a - b).forEach(ln => barrons[ln].forEach(wd => slots.push({ w: wd, lesson: +ln })));
  check("C1 danh sách Barron's = 600 slot / 596 từ riêng", slots.length === 600 && new Set(slots.map(s => s.w.toLowerCase())).size === 596, slots.length + " slot");
  const newW = new Set(lowW);
  const t2w = new Set(Object.values(t2).flat().map(x => x.toLowerCase()));
  const t3w = new Set(Object.values(t3).flat().map(x => x.toLowerCase()));
  const missing = new Set([...t2w, ...t3w]);
  check("C2 421 từ riêng còn thiếu (tầng 2 + tầng 3) đều có thẻ mới", [...missing].every(x => newW.has(x)), [...missing].filter(x => !newW.has(x)).join(","));
  check("C3 421 thẻ mới là headword Barron's + 4 thẻ họ từ (provide/accomplish/accomplished/rejection)", newCards.filter(c => !missing.has(c.w.toLowerCase())).map(c => c.w.toLowerCase()).sort().join(",") === FILLERS.slice().sort().join(","), newCards.filter(c => !missing.has(c.w.toLowerCase())).map(c => c.w).join(","));
  // tầng 1: khớp chính xác hoặc cùng họ từ (theo phân loại gap buoc 0)
  const tier1 = [];
  Object.keys(gap).forEach(ln => gap[ln].forEach(r => { if (r.exact || (r.fam && r.fam.length)) tier1.push(r.w); })); // gap.json: exact != null hoac fam non-empty = tang 1
  check("C4 tầng 1 = 176 slot đã có headword từ trước (không viết lại)", tier1.length === 176, "got " + tier1.length);
  const covered = new Set();
  slots.forEach(s => { const lw = s.w.toLowerCase(); if (newW.has(lw) || tier1.some(t => t.toLowerCase() === lw)) covered.add(s.w + "@" + s.lesson); });
  check("C5 phủ Barron's 600 = 600/600 slot ở mức headword (thẻ mới + tầng 1 đã có)", covered.size === 600, "got " + covered.size);
  DUP2.forEach(dw => {
    check("C6 '" + dw + "' (trùng 2 bài) chỉ viết đúng 1 thẻ mới", lowW.filter(x => x === dw).length === 1);
  });
  check("C7 'express' (trùng 2 bài, đã có sẵn) không viết lại", !newW.has("express"));
  const t3ByLesson = {}; Object.keys(t3).forEach(ln => { t3ByLesson[ln] = t3[ln].length; });
  const allT3Covered = Object.values(t3).flat().every(x => newW.has(x.toLowerCase()));
  check("C8 toàn bộ 222 từ tầng 3 (hoàn toàn vắng) đều có thẻ mới", allT3Covered);

  console.log("\n== D: lộ trình chặng 450 ==");
  const S = w.__TCS;
  const totSteps = S.reduce((n, st) => n + st.steps.length, 0);
  check("SUA 31/12 v332: chang 200 148->149 (+g59), chang 600 173->174 (+g58), tong 1110->1112; D1 chặng TC = 149/306/174/192/143/148 bước (tổng 1112; SUA 21/12 v310 GĐ3: 1104->1110 do F3 +6 tram TC; SUA 19/12 v308: 304/172/189/143=808 -> 145/306/173/192/143/145=1104, 6 chang; SUA 08/12 v287 F-D B21: chang 600 +p12, 807->808; SUA 02/12 v273: +14 bai Viet w14-w27, 790->804; SUA 29/11 v268 (TRIAGE w-t2-en-b): V2/V3, 766->790; SUA 29/11 v266 W6: +4 phat am p8-p11 +12 van hoa, 750->766; SUA 23/11 v242: 278->282, 710->714; SUA 29/11 v266 W4: +8 nhap vai o0-o31 + 4 phat am p4-p7, 714->750); SUA 04/12 v280: buoc TC 301->304 (804->807)", S[0].steps.length === 149 && S[1].steps.length === 306 && S[2].steps.length === 174 && S[3].steps.length === 192 && S[4].steps.length === 143 && S[5].steps.length === 148, S.map(st => st.steps.length).join(",") + " tong " + totSteps);
  const st0 = S[1].steps; /* SUA 19/12 v308: chang 450 gio la stages[1] (chang 200 chen dau) */
  const news = []; for (let i = 290; i <= 318; i++) news.push("v" + i);
  check("D2 29/29 bước v290-v318 đều nằm trong chặng 450 (SUA 19/12 v308: st0 = stages[1])", news.every(v => st0.indexOf(v) >= 0), news.filter(v => st0.indexOf(v) < 0).join(","));
  const c0 = st0.indexOf("c0");
  check("D3 29/29 bước mới đều trước c0 (kiểm tra cuối chặng) (SUA 19/12 v308: st0 = stages[1], c0 van la kiem tra chang 450)", news.every(v => st0.indexOf(v) >= 0 && st0.indexOf(v) < c0));
  const MAPTC = { v: "vocab", g: "gram", l: "listen", r: "read", s: "speak", w: "write", c: "check", m: "mock", p: "pron" };
  const types0 = st0.map(id => MAPTC[id[0]] || "other");
  check("D4 chặng 450 maxRun <= 10 (đan xen, không dồn cụm)", maxrun(types0) <= 10, "maxRun=" + maxrun(types0));
  check("D5 chặng 450 mọi cửa 10 bước có >= 2 loại", win10ok(types0));
  const SB = wB.__TCS;
  const oldSteps0 = SB[0].steps;
  const keptOrder = oldSteps0.every((s, i) => st0.indexOf(s) >= 0);
  const onlyNew = st0.filter(s => oldSteps0.indexOf(s) < 0).sort();
  check("D6 bước cũ chặng 450 giữ đủ + bước mới đúng 29 bước v290-v318 (v226) + 14 bước v319-v332 (SUA 22/11 v235) + 41 bước v333-v373 (SUA 22/11 v236) + 4 bước v374-v377 (SUA 23/11 v242) + 3 bước v378-v380 (SUA 04/12 v280) + 8 bước o0-o7 nhap vai + 2 bước p4-p5 phat am (SUA 29/11 v266 W4 TC#9/TC#10) + 4 bước W6 (p8 phat am + r126/s8/o32 van hoa, chang 450) (SUA 29/11 v266 W6) + 2 bước ngữ pháp g22/g38 (SUA 29/11 v268 (TRIAGE w-t2-en-b): V2/V3 chen 2 muc ngu phap vao chang 450, gram 6->8) + 3 bước Viết w14,w15,w24 (SUA 02/12 v273)", keptOrder && JSON.stringify(onlyNew) === JSON.stringify(news.concat(["g22","g38","o0","o1","o2","o3","o4","o5","o6","o7","p4","p5","v319","v320","v321","v322","v323","v324","v325","v326","v327","v328","v329","v330","v331","v332","v333","v334","v335","v336","v337","v338","v339","v340","v341","v342","v343","v344","v345","v346","v347","v348","v349","v350","v351","v352","v353","v354","v355","v356","v357","v358","v359","v360","v361","v362","v363","v364","v365","v366","v367","v368","v369","v370","v371","v372","v373","v374","v375","v376","v377","v378","v379","v380","o32","p8","r126","s8","w14","w15","w24","x0","x1"]).sort()), onlyNew.join(",")); /* SUA 19/12 v308: +x0,x1 (chien thuat A1a Dot A v308, buoc moi duy nhat o chang 450) */

  console.log("\n== E: QT-12 — mở bài mới thật ==");
  {
    const w2 = loadWindow();
    ev(w2, "state.track='tc'; lessonStart = Date.now(); tcOpenStep('v290')");
    await wait(120);
    const t = appTxt(w2);
    check("E1 bộ mới đầu (idx 290, Hợp đồng/Tiếp thị/Bảo hành) mở được: thẻ 1 abide by + Cách dùng + Lỗi thường gặp", t.includes("abide by") && t.includes("Cách dùng") && t.includes("Lỗi thường gặp"), t.slice(0, 200));
  }
  {
    const w3 = loadWindow();
    ev(w3, "state.track='tc'; lessonStart = Date.now(); tcOpenStep('v318')");
    await wait(120);
    const t = appTxt(w3);
    check("E2 bộ mới cuối (idx 318, Nhà thuốc và họ từ mở rộng) mở được: thẻ 1 volunteer + Cách dùng + Lỗi thường gặp (provide là thẻ 2, đã kiểm ở mục B/C)", t.includes("volunteer") && t.includes("Cách dùng") && t.includes("Lỗi thường gặp"), t.slice(0, 200));
  }
  {
    const w4 = loadWindow();
    ev(w4, "state.track='tc'; lessonStart = Date.now(); tcOpenStep('v0')");
    await wait(120);
    const t = appTxt(w4);
    check("E3 bộ cũ (idx 0) vẫn mở đúng: agreement + Cách dùng", t.includes("agreement") && t.includes("Cách dùng"), t.slice(0, 200));
  }

  console.log("\n==== v226 TOEIC vocab: PASS " + (total - fails) + " / FAIL " + fails + " ====");
  process.exit(fails ? 1 : 0);
})();