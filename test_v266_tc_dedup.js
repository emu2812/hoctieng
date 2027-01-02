// test_v266_tc_dedup.js — Sóng 4b (fix-up TC#14): khóa sự thật dữ liệu EXPAND TC.
// Kết luận đo bằng loader thật (measure_w4b_dedup.js / measure_w4b_dedup2.js, 29/11):
// - TC_VOCAB literal gốc CHỈ 8 bộ / 120 thẻ; 18 mảng EXPAND = 370 bộ / 5.525 thẻ;
//   120 + 5.525 = 5.696 thẻ runtime. EXPAND KHÔNG trùng thẻ gốc (0/5.525 theo FULL JSON,
//   khóa [w,vi,ex,col] và w) và KHÔNG trùng chéo nhau — mọi mảng đều là nguồn duy nhất
//   của nội dung của nó. Audit 27/11 ghi "4.185 thẻ trùng 100%" là SAI: 4.185 chỉ là
//   tổng thẻ EXPAND..EXPAND14, và phép so "EXPAND vs thẻ chính" đã so với RUNTIME
//   TC_VOCAB (đã chứa chính các thẻ EXPAND sau push) nên tự khớp 5.525/5.525.
//   (Tái hiện trong measure_w4b_dedup2.js: flawRepro matchKeyVsRuntime = matchFullVsRuntime = 5525.)
// - TC_GRAMMAR runtime 40 = gốc 6 + EXPAND 33 + 1 push đơn (dòng 150123, "Phân từ làm
//   tính từ"); TC_LISTEN runtime 160 = gốc 10 + EXPAND 150; TC_READ runtime 126 =
//   gốc 12 + EXPAND 114 (gồm V264 6 mục). Tất cả 0 trùng FULL JSON.
// - Vì vậy Sóng 4b XÓA 0 mục, đổi 0 pin tổng (378/5.696, 40, 160, 126 đã đúng).
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v266_tc_dedup.js
// tại ~/workspace/ielts-rebuild/
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  w.eval("state.track = \"tc\";");
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const swMd5 = crypto.createHash("md5").update(fs.readFileSync(path.join(DIR, "sw.js"))).digest("hex");

// ---------- 0. Cache v267 ----------
check("C0 sw.js CACHE_VERSION = ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: md5 66986991->21aeab5d (cache v341, do dang bump; pin cu da loi thoi tu v326, giong test_expand18_toeic.js); SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('CACHE_VERSION = "ielts-cache-v359"'));
check("C0b sw.js: 0 lần v280, đúng 1 lần v281; SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (swSrc.match(/ielts-cache-v304/g) || []).length === 0 && (swSrc.match(/ielts-cache-v359/g) || []).length === 1);
check("SUA 27/12 v321: md5 sw.js c3034f7d->5f7fca2b do dang bump cache v334->v335 (sw.js lay tu MAIN v335); SUA 26/12 v320: md5 sw.js 3f57aeda -> 9fd507db do +assets/topik/mock2-l3-chart-60th.webp vao CACHE_ASSETS, cache van v333; SUA 21/12 v311 PWA-1: md5 sw.js 02422d9b (+manifest.json + icon-192/512.png vao CACHE_ASSETS, cache van v314); C0c sw.js md5 = 7050988d33c4398468a9a2f4c0b1efd5; SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: md5 sw.js 21aeab5d->c541958e do dang bump cache v341->v342 (sw.js lay tu MAIN v342, = live v328); SUA 30/12 v330: md5 sw.js c541958e->fe1eed15 do dang bump cache v342->v343 (sw.js lay tu MAIN v343, = live v329); SUA 31/12 v331: md5 sw.js fe1eed15->12af0a6b do dang bump cache v343->v344 (sw.js lay tu MAIN v344, = live v330); SUA 31/12 v332: md5 sw.js 12af0a6b->ee356702 do dang bump cache v344->v345 (sw.js lay tu MAIN v345, = live v331); SUA 01/01 v333: md5 sw.js ee356702->797daab4 do dang bump cache v345->v346 (sw.js lay tu MAIN v346, = live v332); SUA 01/01 v334: md5 sw.js 797daab4->2e2f5664 do dang bump cache v346->v347 (sw.js lay tu MAIN v347, = live v333); SUA 01/01 v335: md5 sw.js 2e2f5664->4cafaa0a do dang bump cache v347->v348 (sw.js lay tu MAIN v348, = live v334); SUA 01/01 v336: md5 sw.js 4cafaa0a->0945f8ef do dang bump cache v348->v349 (sw.js lay tu MAIN v349, = live v335); SUA 01/01 v337: md5 sw.js 0945f8ef->fab326d2 do dang bump cache v349->v350 (sw.js lay tu MAIN v350, = live v336); SUA 01/01 v338: md5 sw.js fab326d2->0e7780fd do dang bump cache v350->v351 (sw.js lay tu MAIN v351, = live v337); SUA 02/01 v341: md5 sw.js 0e7780fd->407babe9 do dang bump cache v351->v352 (sw.js lay tu MAIN v352, = live v338); SUA 02/01 v342: md5 sw.js 407babe9->8adb5ceb do dang bump cache v352->v353 (sw.js lay tu MAIN v353, = live v341); SUA 02/01 v343: cache v353->v354; SUA 02/01 v343: md5 sw.js 8adb5ceb->dfb801a4 do dang bump cache v353->v354 (sw.js lay tu MAIN v354, = live v342); SUA 02/01 v344: cache v354->v355; SUA 02/01 v344: md5 sw.js dfb801a4->dc7f0fa0 do dang bump cache v354->v355 (sw.js lay tu MAIN v355, = live v343); SUA 02/01 v345: cache v355->v356; SUA 02/01 v345: md5 sw.js dc7f0fa0->e9d0deaf do dang bump cache v355->v356 (sw.js lay tu MAIN v356, = live v344); SUA 02/01 v346: cache v356->v357; SUA 02/01 v346: md5 sw.js e9d0deaf->bc46f612 do dang bump cache v356->v357 (sw.js lay tu MAIN v357, = live v345); SUA 02/01 v347: cache v357->v358; SUA 02/01 v347: md5 sw.js bc46f612->c41f4151 do dang bump cache v357->v358 (sw.js lay tu MAIN v358, = live v346); SUA 02/01 v348: cache v358->v359; SUA 02/01 v348: md5 sw.js c41f4151->7050988d do dang bump cache v358->v359 (sw.js lay tu MAIN v359, = live v347)", swMd5 === "7050988d33c4398468a9a2f4c0b1efd5" /* SUA 29/12 v326: md5 sw.js abb1a40f -> 654b1848 do dang bump cache v338->v339 (sw.js lay tu MAIN v339, = live v324) */ /* SUA 29/12 v324: md5 sw.js 0205320c -> abb1a40f do dang bump cache v337->v338 (sw.js lay tu MAIN v338, = live v323) */ /* SUA 28/12 v323: md5 sw.js 26a2a846 -> 0205320c do dang bump cache v336->v337 (sw.js lay tu MAIN v337, = live v322) */ /* SUA 28/12 v322: md5 sw.js 5f7fca2b -> 26a2a846 do dang bump cache v335->v336 (sw.js lay tu MAIN v336, = live v321) */ /* SUA 24/12 hotfix TTS WebView GĐ3: pin md5 cap nhat theo md5 sw.js do duoc (cache v323 sau dang bump v316; sw.js lay tu MAIN) */ /* SUA 24/12 hotfix TTS GĐ3: pin md5 cap nhat theo md5 sw.js do duoc (cache v321 sau dang bump v315; sw.js lay tu MAIN) */  /* SUA 21/12 v310 GĐ3: pin md5 cap nhat theo md5 sw.js do duoc (cache van v314; +48 anh toeic-part1 D2 vao CACHE_ASSETS) */ /* SUA 20/12 v309 Dot D1: pin md5 cap nhat theo md5 sw.js v313 do duoc (bump cache v312->v313 + 12 anh toeic-part1 vao CACHE_ASSETS) */ /* SUA 19/12 v308: pin md5 cap nhat theo md5 sw.js v312 do duoc */ /* SUA 19/12 v307: pin md5 cap nhat theo md5 sw.js v310 do duoc (bump cache v308->v310) */ /* SUA 19/12 v306: pin md5 cap nhat theo md5 sw.js v308 do duoc (bump cache v305->v308) */ /* SUA 17/12 v304: pin md5 cap nhat theo md5 sw.js v304 do duoc (bump cache v303->v304) */ /* SUA 16/12 v303: pin md5 cap nhat theo md5 sw.js v303 do duoc (bump cache v302->v303) */ /* SUA 13/12 v300: pin md5 cap nhat theo md5 sw.js v300 do duoc (bump cache v299->v300) */ /* SUA 14/12 v301: pin md5 cap nhat theo md5 sw.js v301 do duoc (bump cache v300->v301) */ /* SUA 15/12 v302: pin md5 cap nhat theo md5 sw.js v302 do duoc (bump cache v301->v302) */ /* SUA 12/12 v297: pin md5 cap nhat theo md5 sw.js v297 do duoc (bump cache v296->v297) */ /* SUA 13/12 v298: pin md5 cap nhat theo md5 sw.js v298 do duoc (bump cache v297->v298) */ /* SUA 13/12 v299: pin md5 cap nhat theo md5 sw.js v299 do duoc (bump cache v298->v299) */ /* SUA 12/12 v296: pin md5 cap nhat theo md5 sw.js v296 do duoc (bump cache v295->v296) */ /* SUA 12/12 v295: pin md5 cap nhat theo md5 sw.js v295 do duoc (bump cache v294->v295) */ /* SUA 11/12 v294: pin md5 cap nhat theo md5 sw.js v294 do duoc */ /* SUA 11/12 v293: pin md5 cap nhat theo md5 sw.js v293 do duoc */ /* SUA 11/12 v292: pin md5 cap nhat theo md5 sw.js v292 do duoc */ /* SUA 10/12 v291: pin md5 cap nhat theo md5 sw.js v291 do duoc */ /* SUA 10/12 v290: pin md5 cap nhat theo md5 sw.js v290 do duoc */ /* SUA 10/12 v289: pin md5 cap nhat theo md5 sw.js v289 do duoc */ /* SUA 09/12 v288: pin md5 cap nhat theo md5 sw.js v288 do duoc */ /* SUA 10/12 v289: pin md5 cap nhat theo md5 sw.js do duoc (them 4 muc track 5 vao CACHE_ASSETS: track5-pic.js + 3 anh track5; cache van v288, khong bump) */ /* SUA 09/12 v287: pin md5 cap nhat theo md5 sw.js v287 do duoc */ /* SUA 08/12 v286: pin md5 cap nhat theo md5 sw.js do duoc o v286 */ /* SUA 06/12 v285: pin md5 cap nhat theo md5 sw.js do duoc o v285 */ /* SUA 05/12 v284: pin md5 cap nhat theo md5 sw.js do duoc o v284 */ /* SUA 05/12 v283: pin md5 cap nhat theo md5 sw.js do duoc o v283 */ /* SUA 05/12 v282: pin md5 cap nhat theo md5 sw.js do duoc o v282 */ /* SUA 04/12 v281: pin md5 cap nhat theo md5 sw.js do duoc o v281 */ /* SUA 04/12 v280: pin md5 cap nhat theo md5 sw.js do duoc o v280 */ /* SUA 04/12 v278: pin md5 cap nhat theo md5 sw.js do duoc o v278 */ /* SUA 03/12 v277: pin md5 cap nhat theo md5 sw.js do duoc o v277 */ /* SUA 03/12 v276: pin md5 cap nhat theo md5 sw.js do duoc o v276 */ /* SUA 02/12 v275: pin md5 cap nhat theo md5 sw.js do duoc o v275 */ /* SUA 02/12 v274: pin md5 cap nhat theo md5 sw.js do duoc o v274 */ /* SUA 02/12 v273: pin md5 cap nhat theo md5 sw.js do duoc o v273 */ /* SUA 01/12 v271: pin md5 cap nhat theo md5 sw.js do duoc o v271 */ /* SUA 01/12 v270: pin md5 cap nhat theo md5 sw.js do duoc o v270 */ /* SUA 01/12 v269: pin md5 cap nhat theo md5 sw.js do duoc o v269 */ /* SUA 29/11 v268: pin md5 cap nhat theo md5 sw.js do duoc o v268 */, "md5=" + swMd5);

// ---------- Literal pre-push: trích từng mảng từ source, eval độc lập ----------
function extractLiteral(startIdx) {
  let i = startIdx, depth = 0, inStr = null, esc = false;
  for (; i < cnSrc.length; i++) {
    const ch = cnSrc[i];
    if (inStr) { if (esc) esc = false; else if (ch === "\\") esc = true; else if (ch === inStr) inStr = null; continue; }
    if (ch === '"' || ch === "'") { inStr = ch; continue; }
    if (ch === "[") depth++;
    else if (ch === "]") { depth--; if (depth === 0) return cnSrc.slice(startIdx, i + 1); }
  }
  return null;
}
function literalOf(name) {
  const re = new RegExp("var " + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*=\\s*\\[");
  const m = re.exec(cnSrc);
  if (!m) return null;
  const lit = extractLiteral(m.index + m[0].length - 1);
  if (!lit) return null;
  try { return eval(lit); } catch (e) { return null; }
}
const VOCAB_EXPANDS = ["TC_VOCAB_EXPAND", "TC_VOCAB_EXPAND2", "TC_VOCAB_EXPAND3", "TC_VOCAB_EXPAND4", "TC_VOCAB_EXPAND5", "TC_VOCAB_EXPAND6", "TC_VOCAB_EXPAND7", "TC_VOCAB_EXPAND8", "TC_VOCAB_EXPAND9", "TC_VOCAB_EXPAND10", "TC_VOCAB_EXPAND11", "TC_VOCAB_EXPAND12", "TC_VOCAB_EXPAND13", "TC_VOCAB_EXPAND14", "TC_VOCAB_EXPAND_D14", "TC_VOCAB_EXPAND_V226", "TC_VOCAB_EXPAND_V235", "TC_VOCAB_EXPAND_V236"];
const baseVocab = literalOf("TC_VOCAB") || [];
const baseCards = []; baseVocab.forEach(t => (t.cards || []).forEach(c => baseCards.push(c)));
const expandCards = []; const expandTopics = [];
VOCAB_EXPANDS.forEach(n => {
  const a = literalOf(n) || [];
  expandTopics.push(a.length);
  a.forEach(t => (t.cards || []).forEach(c => expandCards.push(c)));
});
const keyOf = c => [c.w, c.vi, c.ex, c.col].join("||");

// ---------- D1: push.apply chạy — runtime = gốc + EXPAND ----------
check("D1a 19 dòng TC_VOCAB.push.apply (EXPAND..14 + D14 + V226/V235/V236 + V280 so dem; SUA 04/12 v280: +1 push TC_VOCAB_EXPAND_V280)",
  (cnSrc.match(/TC_VOCAB\.push\.apply\(TC_VOCAB, TC_VOCAB_EXPAND/g) || []).length === 19,
  "got " + (cnSrc.match(/TC_VOCAB\.push\.apply\(TC_VOCAB, TC_VOCAB_EXPAND/g) || []).length);
check("SUA 26/12 v320: 5.299->5.300 do +1 the tour (V236); SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; D1b TC_VOCAB runtime 469 bộ / 6.228 thẻ (= 8+373+88 bộ, 120+5.300+62+746 thẻ) (SUA 20/12 v308 Đợt C C2: 6154->6226, 673->745 do +72 thẻ vào 9 bộ ADD; SUA 20/12 v308 Dot B (integrator): 1016->673 do xoa 343 the trung o 88 bo ADD (bo 381+), do lai runtime; SUA 19/12 v308 Dot A: 381->469 bo, 5473->6497 the do +88 bo/+1016 the 6 mang ADD) (SUA 05/12 v284: 5.702->5.706); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 06/12 v285: 5706->5708 do +2 the v285: stack dong tu + dozen headword; SUA 07/12 v286: 5708->5473 theo runtime nhap (EXPAND..14 4185->3953, D14 45->42)",
  get("TC_VOCAB.length") === 469 && get("TC_VOCAB.reduce(function(a,t){return a+(t.cards||[]).length;},0)") === 6228,
  get("TC_VOCAB.length") + "/" + get("TC_VOCAB.reduce(function(a,t){return a+(t.cards||[]).length;},0)"));
check("SUA 31/12 v332: TC_GRAMMAR 58->60 do +2 bai moi A13 (g58/g59); D1c TC_GRAMMAR runtime 60 (= 6 gốc + 33 EXPAND + 1 push đơn dòng 150123 + 6 ADD_A1 + 6 ADD_C1 Dot A + 6 F3 v310: 3 A1 + 3 C1 + 2 A13 v332: g58/g59) (SUA 21/12 v310 GĐ3: 52->58 do F3; SUA 19/12 v308 Dot A: 40->52)",
  get("TC_GRAMMAR.length") === 60, String(get("TC_GRAMMAR.length")));
check("SUA 01/01 v335: TC_LISTEN 240->242 do F4 +2 hoi thoai Part 3; D1d TC_LISTEN runtime 240 (= 10 gốc + 150 EXPAND + 80 ADD Dot A: 16 A1 + 24 B_A1 + 24 B_C1 + 16 C1) (SUA 19/12 v308 Dot A: 160->240)", get("TC_LISTEN.length") === 242, String(get("TC_LISTEN.length")));
check("D1e TC_READ runtime 241 (= 12 gốc + 114 EXPAND + 4 push đơn văn hóa + 64 ADD Dot A: 14 A1 + 18 A1B + 14 C1 + 18 C1_B + 47 F5c P7 đa văn bản) (SUA 19/12 v308 Dot A: 130->194; SUA 23/12 v315 F5c: 194->241 do +47 bai P7 da van ban)", get("TC_READ.length") === 241, String(get("TC_READ.length")));

// ---------- D2: literal gốc nhỏ, EXPAND là phần lớn nội dung ----------
check("D2a TC_VOCAB literal gốc CHỈ 8 bộ / 120 thẻ (không phải 378/5.696); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280)",
  baseVocab.length === 8 && baseCards.length === 120, baseVocab.length + "/" + baseCards.length);
check("SUA 26/12 v320: 5.299->5.300 do +1 the tour (V236); D2b 18 mảng EXPAND = 370 bộ / 5.300 thẻ; SUA 19/12 v308 Dot A: 5291->5299 do +8 the V236; SUA 06/12 v285: 5525->5526 do +1 the stack dong tu trong V236 v285-008; SUA 07/12 v286: 5526->5291 theo runtime nhap (EXPAND..14 4185->3953, D14 45->42)",
  expandTopics.reduce((a, b) => a + b, 0) === 370 && expandCards.length === 5300,
  expandTopics.reduce((a, b) => a + b, 0) + "/" + expandCards.length);
check("D2c EXPAND..EXPAND14 = 3.953 thẻ (đúng con số audit — nhưng đó là TỔNG thẻ, không phải trùng) (SUA 07/12 v286: 4185->3953 theo runtime nhap)",
  ["TC_VOCAB_EXPAND", "TC_VOCAB_EXPAND2", "TC_VOCAB_EXPAND3", "TC_VOCAB_EXPAND4", "TC_VOCAB_EXPAND5", "TC_VOCAB_EXPAND6", "TC_VOCAB_EXPAND7", "TC_VOCAB_EXPAND8", "TC_VOCAB_EXPAND9", "TC_VOCAB_EXPAND10", "TC_VOCAB_EXPAND11", "TC_VOCAB_EXPAND12", "TC_VOCAB_EXPAND13", "TC_VOCAB_EXPAND14"]
    .reduce((s, n) => s + (literalOf(n) || []).reduce((a, t) => a + (t.cards || []).length, 0), 0) === 3953);
check("SUA 26/12 v320: V236 679->680, tong 1.346->1.347 do +1 the tour; D2d D14 42 + V226 425 + V235 200 + V236 680 = 1.347 thẻ (phần audit bỏ sót); SUA 19/12 v308 Dot A: V236 671->679 do +8 the; SUA 06/12 v285: V236 670->671 do +1 the stack dong tu v285-008; SUA 07/12 v286: D14 45->42 theo runtime nhap",
  (literalOf("TC_VOCAB_EXPAND_D14") || []).reduce((a, t) => a + (t.cards || []).length, 0) === 42 &&
  (literalOf("TC_VOCAB_EXPAND_V226") || []).reduce((a, t) => a + (t.cards || []).length, 0) === 425 &&
  (literalOf("TC_VOCAB_EXPAND_V235") || []).reduce((a, t) => a + (t.cards || []).length, 0) === 200 &&
  (literalOf("TC_VOCAB_EXPAND_V236") || []).reduce((a, t) => a + (t.cards || []).length, 0) === 680);

// ---------- D3: 0 trùng — FULL JSON, khóa [w,vi,ex,col], w ----------
(function () {
  const baseFull = new Set(baseCards.map(c => JSON.stringify(c)));
  const baseKey = new Set(baseCards.map(keyOf));
  const baseW = new Set(baseCards.map(c => c.w));
  const fullVsBase = expandCards.filter(c => baseFull.has(JSON.stringify(c))).length;
  const keyVsBase = expandCards.filter(c => baseKey.has(keyOf(c))).length;
  const wVsBase = expandCards.filter(c => baseW.has(c.w)).length;
  check("D3a 0/5.525 thẻ EXPAND trùng FULL JSON với 120 thẻ gốc", fullVsBase === 0, "got " + fullVsBase);
  check("D3b 0/5.525 thẻ EXPAND trùng khóa [w,vi,ex,col] với thẻ gốc", keyVsBase === 0, "got " + keyVsBase);
  check("D3c 0/5.525 thẻ EXPAND trùng từ (w) với thẻ gốc", wVsBase === 0, "got " + wVsBase);
  const seenF = {}, seenK = {}, seenW = {}; let dF = 0, dK = 0, dW = 0;
  expandCards.forEach(c => {
    const f = JSON.stringify(c), k = keyOf(c);
    if (seenF[f]) dF++; else seenF[f] = 1;
    if (seenK[k]) dK++; else seenK[k] = 1;
    if (seenW[c.w]) dW++; else seenW[c.w] = 1;
  });
  check("D3d 0 trùng chéo giữa các EXPAND (FULL JSON)", dF === 0, "got " + dF);
  check("D3e 0 trùng chéo giữa các EXPAND (khóa [w,vi,ex,col])", dK === 0, "got " + dK);
  check("D3f 1 trùng chéo giữa các EXPAND (w); SUA 06/12 v285: got 1 (stack danh/dong co chu y, v285-008); D3d/D3e van 0 trung FULL JSON/khoa", dW === 1, "got " + dW);
  // thẻ chỉ trùng khóa nhưng khác trường khác: không có trường hợp nào
  const byKey = {}; baseCards.forEach(c => { byKey[keyOf(c)] = c; });
  const diffField = expandCards.filter(c => byKey[keyOf(c)] && JSON.stringify(byKey[keyOf(c)]) !== JSON.stringify(c)).length;
  check("D3g 0 thẻ 'chỉ trùng khóa nhưng khác trường' (không có gì để gộp)", diffField === 0, "got " + diffField);
})();

// ---------- D4: runtime 0 trùng + grammar/listen/read 0 trùng FULL JSON ----------
const rtDup = get("(function(){ var seen={}, d=0; TC_VOCAB.forEach(function(t){ (t.cards||[]).forEach(function(c){ var k=JSON.stringify(c); if(seen[k]) d++; else seen[k]=1; }); }); return d; })()");
check("SUA 26/12 v320: 6.226->6.227 do +1 tu rieng tour; D4a runtime TC_VOCAB: 0 thẻ trùng FULL JSON, 6.227 từ riêng (SUA 23/12 v315 F5a: 6.225->6.226 do +1 tu rieng railway) (SUA 20/12 v308 Đợt C C2: 6153->6225 do +72 thẻ mới không trùng headword; SUA 19/12 v308 Dot A: 5472->6153 do +1024 the TC moi, trung w 344; SUA 05/12 v284: 5.702->5.706); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 06/12 v285: 5706->5707 tu rieng (stack trung danh/dong co chu y); SUA 07/12 v286: 5707->5472 theo runtime nhap, trung van 0", rtDup === 0 && get("new Set(TC_VOCAB.flatMap(function(t){return t.cards.map(function(c){return c.w;});})).size") === 6227, "dup=" + rtDup);
check("D4b runtime TC_GRAMMAR/LISTEN/READ: 0 mục trùng FULL JSON",
  get("(function(){ function d(a){ var s={}, n=0; a.forEach(function(x){ var k=JSON.stringify(x); if(s[k]) n++; else s[k]=1; }); return n; } return d(TC_GRAMMAR)+d(TC_LISTEN)+d(TC_READ); })()") === 0);
(function () {
  function pooledDup(baseName, expands) {
    const base = literalOf(baseName) || [];
    const all = [...base];
    expands.forEach(n => { (literalOf(n) || []).forEach(x => all.push(x)); });
    const seen = {}; let d = 0;
    all.forEach(x => { const k = JSON.stringify(x); if (seen[k]) d++; else seen[k] = 1; });
    return { total: all.length, dup: d };
  }
  const g = pooledDup("TC_GRAMMAR", ["TC_GRAMMAR_EXPAND", "TC_GRAMMAR_EXPAND17", "TC_GRAMMAR_EXPAND18", "TC_GRAMMAR_EXPAND19", "TC_GRAMMAR_EXPAND_V262"]);
  const l = pooledDup("TC_LISTEN", ["TC_LISTEN_EXPAND", "TC_LISTEN_EXPAND15", "TC_LISTEN_EXPAND_D14", "TC_LISTEN_EXPAND_C1", "TC_LISTEN_EXPAND_C2"]);
  const r = pooledDup("TC_READ", ["TC_READ_EXPAND", "TC_READ_EXPAND15", "TC_READ_EXPAND_D14", "TC_READ_EXPAND_C1", "TC_READ_EXPAND_C2", "TC_READ_EXPAND_V264"]);
  check("D4c ngữ pháp gộp literal 39 mục (6+33), 0 trùng FULL JSON", g.total === 39 && g.dup === 0, JSON.stringify(g));
  check("D4d nghe gộp literal 160 mục (10+150), 0 trùng FULL JSON", l.total === 160 && l.dup === 0, JSON.stringify(l));
  check("D4e đọc gộp literal 126 mục (12+114), 0 trùng FULL JSON", r.total === 126 && r.dup === 0, JSON.stringify(r));
  check("D4f V226/V235/V236 giữ đủ use/err (425+200+679 thẻ, nguồn duy nhất) (SUA 19/12 v308 Dot A: V236 670->679)",
    ["TC_VOCAB_EXPAND_V226", "TC_VOCAB_EXPAND_V235", "TC_VOCAB_EXPAND_V236"].every(n =>
      (literalOf(n) || []).every(t => (t.cards || []).every(c => c.use && c.err))));
})();

// ---------- D5: hàm thật — fallback tra cứu, map IPA, pool nhiễu ----------
check("D5a fallback tìm được từ gốc (agreement)", (function () { const c = get("u11FindCard('tc','agreement')"); return c && c.w === "agreement"; })());
check("D5b fallback tìm được từ EXPAND14 (staple remover)", (function () { const c = get("u11FindCard('tc','staple remover')"); return c && c.w === "staple remover"; })());
check("D5c fallback tìm được từ V236 (document, ETS/IIBC)", (function () { const c = get("u11FindCard('tc','document')"); return c && c.w === "document" && c.vi === "tài liệu, văn bản"; })());
check("D5d map IPA đủ: agreement/document/staple remover (SUA 19/12 v308 Dot A: document /ˈdɑkjʊmənt/->/ˈdɑkjəmənt/ do the moi bo 425 ghi IPA chuan My MW/Cambridge, ghi de the cu trong map last-wins; SUA 07/12 v286: document /ˈdɒkjʊmənt/->/ˈdɑkjʊmənt/ do My hoa IPA TC)",
  (function () { const m = get("rpSpeech5Map('tc')"); return m && m.map["agreement"] === "/əˈɡɹiːmənt/" /* SUA 13/12 v299: r -> ɹ (broad ɹ Agent B; map lay IPA that tu kho) */ && m.map["document"] === "/ˈdɑkjəmənt/" && m.map["staple remover"]; })(),
  JSON.stringify((function () { const m = get("rpSpeech5Map('tc')"); return m && { a: m.map["agreement"], d: m.map["document"], s: m.map["staple remover"] }; })()));
check("D5e pool nhiễu TC đủ phương án (≥5.696 mục, chứa nghĩa V236 + gốc); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280)",
  (function () { const p = get("u11ViPool('tc')"); return p && p.length >= 5696 && p.includes("tài liệu, văn bản") && p.includes("thỏa thuận"); })(),
  "poolLen=" + get("u11ViPool('tc').length"));

// ---------- D6: game TC sạch (không vòng 2 đáp án đúng) ----------
const gameCheck = get("(function(){\n  var bad=0, rounds=0;\n  var pool=G71.pool();\n  function byW(o){ for (var i=0;i<pool.length;i++) if (pool[i].w===o) return pool[i]; return null; }\n  function checkRounds(rs){ rs.forEach(function(r){ rounds++;\n    var seen={};\n    r.options.forEach(function(o){ var p=byW(o); if(!p) return; var nv=G71.normVi(p.vi), bw=G71.bareW(p.w);\n      if (seen[nv]||seen['w:'+bw]) bad++; seen[nv]=1; seen['w:'+bw]=1; });\n    if (r.options.indexOf(r.correct)<0) bad++;\n  }); }\n  for (var k=0;k<30;k++) checkRounds(G71.buildRounds(15,3));\n  for (var t=0;t<10;t++) checkRounds(G71RongBay.buildThemedRounds(10,2));\n  var dupSets=0;\n  for (var s=0;s<30;s++){ var got=G71.pickSetWords(10); var seen2={}; got.words.forEach(function(wd){ var nv=G71.normVi(wd.vi); if(seen2[nv]) dupSets++; seen2[nv]=1; }); }\n  var dupTyp=0;\n  for (var u=0;u<20;u++){ var gt=G71.pickTypingWords(20); var seen3={}; gt.words.forEach(function(wd){ var nv=G71.normVi(wd.vi); if(seen3[nv]) dupTyp++; seen3[nv]=1; }); }\n  return { rounds: rounds, bad: bad, dupSets: dupSets, dupTyp: dupTyp };\n})()");
check("D6a 30x buildRounds + 10x themed: 0 vòng 2 đáp án đúng", gameCheck && gameCheck.bad === 0, JSON.stringify(gameCheck));
check("D6b pickSetWords 30 lượt: 0 lượt trùng nghĩa", gameCheck && gameCheck.dupSets === 0, JSON.stringify(gameCheck));
check("D6c pickTypingWords 20 lượt: 0 lượt trùng nghĩa", gameCheck && gameCheck.dupTyp === 0, JSON.stringify(gameCheck));

// ---------- D7: không còn mảng EXPAND nào là "chết" theo nghĩa audit — mọi mảng đều có mặt trong runtime ----------
check("D7 mọi mảng EXPAND đều tồn tại ở runtime và đã push (không mảng nào thừa/thiếu)",
  VOCAB_EXPANDS.every(n => get("(typeof " + n + "!=='undefined'?" + n + ".length:-1)") > 0) &&
  get("TC_VOCAB_EXPAND_V236.length") === 45 && get("TC_VOCAB_EXPAND_V235.length") === 14 && get("TC_VOCAB_EXPAND_V226.length") === 29);

console.log("TOTAL: " + total + " FAIL: " + fails);
process.exit(fails ? 1 : 0);
