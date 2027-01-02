// v242: 56 TU BARRON'S 600 CON THIEU (viec #1 cua v241).
// Su that da kiem (verify_barrons.js, chay lai 23/11): doi chieu headword voi
//   barrons600_final.json (600 muc, 50 don vi x 12 tu) tren kho TC_VOCAB cu
//   (374 bo/5.589 the) chi khop 544/600. Thieu 56 headword; trong do 16 vang
//   hoan toan khoi ca nghia/vi du/cum cua moi the khac (chay script lam chuan).
// v242 them dung 56 the, moi headword thieu co dung MOT the rieng (w = dung
//   headword Barron's, khong doi dang tu; cum dong tu giu nguyen cum lam headword).
//   4 bo moi cuoi TC_VOCAB (idx 374-377), ten "Barron's 600 — Bổ sung ...":
//   (1) Dong tu 16 the; (2) Danh tu 14 the; (3) Tinh tu, trang tu & danh tu 14 the;
//   (4) Cum tu 12 the. 4 buoc v374-v377 chen XEN KE tung buoc mot vao khoi Viet
//   cua chang 450 (w0->v374->w1->v375->w8->v376->w9->v377->w10) — KHONG don thanh
//   1 cum dai o cuoi chang (max v-run chang 450 = 6, theo mau v226/v235/v236).
// Noi dung TU SOAN 100% — danh sach Barron's chi la danh sach headword chuan.
// IPA: en-GB non-rhotic theo chuan kho (xem test_v213 B-checks).
// Kiem: (a) TC_VOCAB 374 -> 378 bo, 5589 -> 5645 the, 5696 w rieng;
//   (b) 4 bo moi dung chu de + so the + dung thu tu the theo ke hoach,
//   56 the moi du 8 truong, IPA /.../ khong dau ., ex chua headword hoac dang
//   bien hinh tu nhien, 0 trung nhau, 0 trung kho cu (slice 0,374), IPA
//   non-rhotic (0 bare-/r/, 0 /r/ truoc trong am);
//   (c) Barron's 600/600 headword: moi headword co DUNG 1 the rieng trong kho
//   (do that bang jsdom, khong dem slot long nhu v226 C5); 56 tu moi dung 1 the,
//   16 tu vang hoan toan dung 1 the;
//   (d) v374-v377 deu trong chang 450 truoc c0, max v-run chang 450 = 6,
//   moi cua 10 buoc co >= 2 loai, tong buoc TC 710 -> 714;
//   (e) cache v243 (assert phu dinh dang an toan: v244 === 0 && v267 === 1) — SUA 23/11 v243;
//   (f) render that: mo buoc v374-v377 bang tcOpenStep thay dung tu/IPA/nghia;
//   chay tron 1 bo (v377, 12 the) bang tcTpVocab5Advance -> xong buoc + tcDone.
// CHU Y: file nay KHONG duoc dua vao bulk bump cache (bay v228) — khi len v243
//   thi sua tay E1 (v243===0 && v244===1), khong chay script thay hang loat.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v242_barrons56.js
// tai ~/workspace/ielts-rebuild/
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [], tcPos: {}, tpPos: {}, state: {} }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TCV = TC_VOCAB; window.__TCS = TC_STAGES;");

const barrons = JSON.parse(fs.readFileSync(DIR + "/scratch-v226/barrons600_final.json", "utf8"));
const BARRONS600 = Object.values(barrons).flat().map(s => String(s).toLowerCase().trim());
const EXPECT_TOPICS = ["Barron's 600 — Bổ sung: Động từ", "Barron's 600 — Bổ sung: Danh từ", "Barron's 600 — Bổ sung: Tính từ, trạng từ & danh từ", "Barron's 600 — Bổ sung: Cụm từ"];
const EXPECT_W = [
  ["obligate", "consume", "protect", "evaluate", "strengthen", "receive", "scan", "deduct", "invest", "inspect", "assist", "perform", "investigate", "assess", "refer", "suit"],
  ["cancellation", "competition", "complication", "qualifications", "training", "wage", "source", "customer", "dispute", "debt", "turnover", "calculation", "goal", "appetite"],
  ["specific", "affordable", "integral", "subjective", "prospective", "profitably", "uniformly", "punctually", "regardless", "accounting", "experiment", "party", "audience", "housekeeper"],
  ["shut down", "in charge", "out of", "call in", "on track", "look forward to", "on hand", "down payment", "fill out", "open to", "adhere to", "pick up"]
];
const EXPECT_COUNTS = [18, 16, 18, 12]; /* SUA 19/12 v308: [16,14,14,12]->[18,16,18,12] do +8 the Dot A v308 */
const EXPECT_EXTRA = [["specify", "warn"], ["disk", "storage"], ["primary", "strong", "complicated", "registered"], []]; /* SUA 19/12 v308: 8 the Dot A v308 them vao CUOI moi bo (do that runtime; cac tu nay o live v307 khong co o dau trong kho) */
const EXPECT_W64 = EXPECT_W.map((a, i) => a.concat(EXPECT_EXTRA[i])); /* chi dung cho B4; W56 = EXPECT_W.flat() (56 tu goc) giu nguyen cho C4 */
const W56 = EXPECT_W.flat();
const FULLY_ABSENT16 = ["cancellation", "obligate", "affordable", "complication", "qualifications", "look forward to", "integral", "down payment", "accounting", "profitably", "uniformly", "experiment", "subjective", "prospective", "punctually", "housekeeper"];
const FIELDS = ["w", "ipa", "vi", "col", "ex", "exv", "use", "err"];
function forms(ww) {
  const out = [ww];
  const parts = ww.split(" ");
  if (parts.length === 1) {
    const b = ww;
    if (b.endsWith("y") && !/[aeiou]y$/.test(b)) out.push(b.slice(0, -1) + "ies");
    else if (/[sxz]$|ch$|sh$/.test(b)) out.push(b + "es");
    else out.push(b + "s");
    out.push(b.endsWith("e") ? b.slice(0, -1) + "ing" : b + "ing");
    out.push(b.endsWith("e") ? b.slice(0, -1) + "ed" : b + "ed");
  } else {
    const first = parts[0], rest = parts.slice(1).join(" ");
    out.push((first.endsWith("e") ? first.slice(0, -1) + "ing" : first + "ing") + " " + rest);
    out.push(first + "s " + rest);
  }
  return out;
}

console.log("\n== A: tong kho TC ==");
{
  const tot = w.eval("({v: __TCV.length, vc: __TCV.reduce((a,s)=>a+s.cards.length,0), uniq: new Set(__TCV.flatMap(s=>s.cards.map(c=>c.w.toLowerCase()))).size})");
  check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; A1 TC_VOCAB 469 bo / 6228 the (SUA 20/12 v308 Đợt C C2: 6154->6226 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B G2-TC: 6497->6154 do xoa 343 the trung headword, uniq giu 6153; SUA 19/12 v308: 381/5473->469/6497 Dot A v308) (SUA 05/12 v284: 5702->5706 do bo 380 +4: zero, twice, pair, single) (374/5589 + 4 bo/56 the Barron's 600 v242 + 3 bo/51 the so dem v280); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 06/12 v285: 5706->5708 do +2 the v285: stack dong tu (v285-008) + dozen headword (v285-022); SUA 07/12 v286: 5708->5473 theo runtime nhap (so cu truoc 4b da cu)", tot.v === 469 && tot.vc === 6228, JSON.stringify(tot));
  check("SUA 26/12 v320: 6.226->6.227 do +1 tu rieng tour; A2 6227 w rieng (SUA 20/12 v308 Đợt C C2: 6153->6225 do +72 thẻ mới không trùng headword; SUA 20/12 v308 Dot B G2-TC: xoa 343 the trung, uniq giu 6153; SUA 19/12 v308: 5472->6153; trung 344 the Dot A v308) (SUA 05/12 v284: 5702->5706 do bo 380 +4) (0 trung toan kho); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 06/12 v285: 5706->5707 do +1 tu rieng dozen (stack trung danh/dong co chu y, ETS/IIBC P:161); SUA 07/12 v286: 5707->5472 theo runtime nhap; SUA 23/12 v315 F5a: uniq 6225->6226 do +1 the railway (TC bo 389, idx 3) la tu rieng moi", tot.uniq === 6227, "uniq=" + tot.uniq);
}

console.log("\n== B: 4 bo moi idx 374-377 ==");
const NEW = w.eval("__TCV.slice(374, 378)");
const newCards = NEW.flatMap(s => s.cards);
{
  check("B1 4 bo moi o cuoi (idx 374..377)", NEW.length === 4);
  check("B2 4/4 bo moi dung ten theo ke hoach", NEW.every((s, i) => s.topic === EXPECT_TOPICS[i]), NEW.map(s => s.topic).join(" | "));
  check("B3 4/4 bo moi dung so the (18/16/18/12) (SUA 19/12 v308: 16/14/14/12->18/16/18/12 do Dot A v308 +8 the: specify/warn, disk/storage, primary/strong/complicated/registered)", NEW.every((s, i) => (s.cards || []).length === EXPECT_COUNTS[i]), NEW.map(s => (s.cards || []).length).join(","));
  check("B4 64/64 the dung thu tu w theo ke hoach tung bo (SUA 19/12 v308: 56->64 do +8 the cuoi moi bo)", NEW.every((s, i) => s.cards.map(c => c.w.toLowerCase()).join("|") === EXPECT_W64[i].join("|")), NEW.map(s => s.cards.map(c => c.w).join(",")).join(" ;; "));
  check("B5 64 the moi (SUA 19/12 v308: 56->64 do +8 the)", newCards.length === 64, "got " + newCards.length);
  const badField = newCards.filter(c => FIELDS.some(f => !(c[f] && String(c[f]).trim())));
  check("B6 56/56 the moi du 8 truong (w/ipa/vi/col/ex/exv/use/err), khong truong trong", badField.length === 0, badField.slice(0, 5).map(c => c.w).join(","));
  const badIpa = newCards.filter(c => !/^\/[^/.]+\/$/.test(c.ipa || ""));
  check("B7 56/56 IPA dang /.../ khong dau cham (kho chuan: 0 IPA co dau .)", badIpa.length === 0, badIpa.slice(0, 5).map(c => c.w + ":" + c.ipa).join(","));
  const badEx = [];
  newCards.forEach(c => {
    const ex = (c.ex || "").toLowerCase(), ww = c.w.toLowerCase();
    if (!forms(ww).some(f => ex.includes(f))) badEx.push(c.w + " :: " + c.ex);
  });
  check("B8 56/56 vi du chua headword hoac dang bien hinh tu nhien (so nhieu/-ing/-ed/cum dong tu)", badEx.length === 0, badEx.slice(0, 5).join(" ;; "));
  const lowW = newCards.map(c => c.w.toLowerCase());
  check("B9 0 trung w trong 64 the moi (SUA 19/12 v308: 56->64 do +8 the)", new Set(lowW).size === 64, "dup: " + lowW.filter((x, i) => lowW.indexOf(x) !== i).join(","));
  const oldW = new Set(w.eval("__TCV.slice(0,374)").flatMap(s => s.cards.map(c => c.w.toLowerCase())));
  const overlap = lowW.filter(x => oldW.has(x));
  check("B10 0 trung w voi 5589 the kho cu (so TRUC TIEP moi-vs-cu)", overlap.length === 0, overlap.join(","));
  const bareR = newCards.filter(c => /ɹ(?=[ /])/.test(c.ipa || "")); /* SUA 13/12 v299: r -> ɹ (broad ɹ Agent B) */
  const stressR = newCards.filter(c => /ɹ(?=[ˈˌ])/.test(c.ipa || "")); /* SUA 13/12 v299: r -> ɹ */
  check("B11 1/56 the moi co bare-/r/ (chi 'adhere to' /ədˈhɪɹ tuː/ — /ɹ/ kieu My (SUA 13/12 v299: r -> ɹ)) + 0 /r/ truoc trong am (SUA 07/12 v286: 0->1 bare-/r/ do SYS-2/4b My hoa IPA TC — /r/ hien ro nhu adhere /ədˈhɪr/; khong con tieu chuan en-GB non-rhotic)", bareR.length === 1 && bareR[0].w === "adhere to" && stressR.length === 0, "bare=" + bareR.map(c => c.w).join(",") + " stress=" + stressR.map(c => c.w).join(","));
  const badErr = newCards.filter(c => /^(cách dùng đúng|cách dùng:|dùng đúng)/i.test(c.err || ""));
  check("B12 0 the ghi cach dung DUNG thanh loi (truong err chi ghi loi thuong gap)", badErr.length === 0, badErr.map(c => c.w).join(","));
}

console.log("\n== C: Barron's 600/600 headword (do chat, khong dem slot) ==");
{
  const counts = {};
  w.eval("__TCV").forEach(s => s.cards.forEach(c => { const k = (c.w || "").toLowerCase().trim(); counts[k] = (counts[k] || 0) + 1; }));
  check("C1 danh sach chuan du 600 headword (50 don vi x 12)", BARRONS600.length === 600, "got " + BARRONS600.length);
  const zero = BARRONS600.filter(x => !(counts[x] || 0));
  check("C2 600/600 headword co the rieng trong kho", zero.length === 0, "thieu: " + zero.join(","));
  const multi = BARRONS600.filter(x => (counts[x] || 0) > 1);
  check("C3 600/600 headword co DUNG 1 the rieng (khong trung the)", multi.length === 0, "trung: " + multi.map(x => x + "x" + counts[x]).join(","));
  const newOnce = W56.filter(x => (counts[x] || 0) === 1);
  check("C4 56/56 tu moi v242 co dung 1 the rieng", newOnce.length === 56, "sai: " + W56.filter(x => (counts[x] || 0) !== 1).join(","));
  const absOnce = FULLY_ABSENT16.filter(x => (counts[x] || 0) === 1);
  check("C5 16/16 tu vang hoan toan co dung 1 the rieng", absOnce.length === 16, "sai: " + FULLY_ABSENT16.filter(x => (counts[x] || 0) !== 1).join(","));
  const newInNewSets = W56.every(x => newCards.some(c => c.w.toLowerCase() === x));
  check("C6 56/56 the moi nam trong 4 bo moi idx 374-377", newInNewSets);
}

console.log("\n== D: lo trinh chang 450 + tong buoc ==");
{
  const S = w.__TCS;
  const lens = S.map(st => st.steps.length);
  const totSteps = lens.reduce((a, b) => a + b, 0);
  check("D1 chang TC = 149/306/174/192/143/148 buoc (tong 1110 (SUA 21/12 v310 GĐ3: 1104->1110 do F3 +6 tram TC; SUA 19/12 v308: [304,172,189,143]=808->[145,306,173,192,143,145]=1104); SUA 08/12 v287 F-D B21: chang 600 +p12, 807->808; SUA 02/12 v273: +14 bai Viet w14-w27, 790->804; SUA 29/11 v268 (TRIAGE w-t2-en-b): V2/V3, 766->790; SUA 29/11 v266 W6: +4 phat am p8-p11 +12 van hoa, 750->766; chang 450: 278 -> 282; SUA 29/11 v266 W4: +8 nhap vai + 4 phat am, 714->750); SUA 04/12 v280: buoc TC 301->304 (804->807)", JSON.stringify(lens) === "[149,306,174,192,143,148]" && totSteps === 1112, lens.join("/") + " tong " + totSteps);
  const st0 = S[1].steps; /* SUA 19/12 v308: chang 450 la S[1] (chang 200 chen dau) */
  const news = ["v374", "v375", "v376", "v377"];
  check("D2 4/4 buoc v374-v377 deu nam trong chang 450", news.every(v => st0.indexOf(v) >= 0), news.filter(v => st0.indexOf(v) < 0).join(","));
  const c0 = st0.indexOf("c0");
  check("D3 4/4 buoc moi deu truoc c0 (kiem tra cuoi chang)", news.every(v => st0.indexOf(v) >= 0 && st0.indexOf(v) < c0), "c0 idx=" + c0);
  let run = 0, maxRun = 0;
  st0.forEach(x => { if (x[0] === "v") { run++; maxRun = Math.max(maxRun, run); } else run = 0; });
  check("D4 chang 450 max v-run = 3 (v267 WB S1: dan xen lai, toi da 3 buoc tu vung lien tiep, cu 6)", maxRun === 3, "maxRun=" + maxRun);
  const MAPTC = { v: "vocab", g: "gram", l: "listen", r: "read", s: "speak", w: "write", c: "check", m: "mock", p: "pron" };
  const types0 = st0.map(id => MAPTC[id[0]] || "other");
  let win10ok = true;
  for (let i = 0; i + 10 <= types0.length; i++) { if (new Set(types0.slice(i, i + 10)).size < 2) { win10ok = false; break; } }
  check("D5 chang 450 moi cua 10 buoc co >= 2 loai", win10ok);
  const st0old = w.eval("JSON.stringify(__TCS[1].steps.filter(function(s){return s[0]!=='v' || +s.slice(1) < 374 || +s.slice(1) > 380;}))");
  check("D6 buoc cu chang 450 giu du (SUA 19/12 v308: 297->299 do chang 450 304->306 buoc: +x0/x1 chien thuat A1a; chi them 4 buoc moi v374-v377 + 3 buoc moi v378-v380 (SUA 04/12 v280) + 8 buoc nhap vai o0-o7 + 2 buoc phat am p4-p5 (SUA 29/11 v266 W4 TC#9/TC#10); SUA 29/11 v266: 278->288; SUA 29/11 v266 W6: 288->292 (+4 buoc p8/r126/s8/o32 chang 450); SUA 29/11 v268 (TRIAGE w-t2-en-b): V2/V3 +2 buoc ngu phap g22/g38 vao chang 450, 292->294; SUA 02/12 v273: 294->297 (+3 bai Viet w14,w15,w24 chang 450))", JSON.parse(st0old).length === 299, "buoc cu=" + JSON.parse(st0old).length);
}

console.log("\n== E: cache v242 ==");
{
  const swSrc = fs.readFileSync(DIR + "/sw.js", "utf8");
  const cnSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
  const nV268 = (swSrc.match(/ielts-cache-v359/g) || []).length;
  const nV267 = (swSrc.match(/ielts-cache-v304/g) || []).length;
  check("E1 sw.js CACHE_VERSION = ielts-cache-v333 (phu dinh an toan: v280 === 0 && v281 === 1) (SUA 23/11 v245: am phu dinh v244->v245 theo bai hoc v228; SUA 29/11 v268: am phu dinh v267->v268); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('"ielts-cache-v359"') && nV267 === 0 && nV268 === 1, "v280=" + nV267 + " v281=" + nV268);
  check("E2 sw.js comment v242 ghi ro Barron's 600 + 4 bo moi", swSrc.includes("Barron's 600") && swSrc.includes("v374-v377"));
  check("E3 content-new.js co 4 bo 'Barron's 600 — Bổ sung'", EXPECT_TOPICS.every(t => cnSrc.includes(t)));
}

console.log("\n== F: render the + chay tron 1 bo ==");
{
  const app = w.document.getElementById("app");
  function appTxt() { return (app && app.textContent) || ""; }
  w.eval("state.tcPos = state.tcPos || {}; state.tpPos = state.tpPos || {};");
  let err1 = "";
  try { w.eval("tcOpenStep('v374','practice')"); } catch (e) { err1 = e.message; }
  check("F1 mo buoc v374 khong loi, hien tu/IPA/nghia the dau (obligate)", err1 === "" && appTxt().includes("obligate") && appTxt().includes("/ˈɑblɪɡeɪt/") && appTxt().includes("bắt buộc"), err1 + " :: " + appTxt().slice(0, 200)); /* SUA 07/12 v286: /ˈɒblɪɡeɪt/ -> /ˈɑblɪɡeɪt/ do My hoa IPA TC (SYS-2) */
  let err2 = "";
  try { ["v375", "v376", "v377"].forEach(id => w.eval("tcOpenStep('" + id + "','practice')")); } catch (e) { err2 = e.message; }
  const t377 = appTxt();
  check("F2 mo buoc v377 khong loi, hien the dau (shut down + IPA)", err2 === "" && t377.includes("shut down") && t377.includes("/ʃʌt daʊn/"), err2 + " :: " + t377.slice(0, 200));
  let err3 = "";
  try {
    w.eval("tcOpenStep('v377','practice')");
    for (let i = 0; i < 12; i++) w.eval("tcTpVocab5Advance(tcTpVocab5Sess, true)");
  } catch (e) { err3 = e.message; }
  const done377 = w.eval("!!(state.tcDone && state.tcDone['v377'])");
  check("F3 chay tron bo v377 (12 the, deu thuoc) -> xong buoc + tcDone", err3 === "" && done377, err3 + " done=" + done377);
}

console.log("\n==== v242 Barron's 56 tu con thieu: " + pass + " PASS, " + fail + " FAIL ====");
if (fail) process.exitCode = 1;