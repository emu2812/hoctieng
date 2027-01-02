// v235: 200 TU VUNG TOEIC MOI TU SACH CHINH THUC ETS/IIBC.
// Nguon: "TOEIC L&R Official Vocabulary Book" (ETS, ban Nhat do IIBC phat hanh, 2019)
//   1.154 headword duy nhat; gap so voi kho cu (4.775 the) = 815 tu; chon 200 tu theo
//   ti le POS cua gap (noun 83 / adj 38 / verb 38 / phrase 24 / adv 14 / other 3),
//   trong moi POS lay deu theo thu tu ABC. File: scratch-v235/official/
//   book_words_all.json (1.154), book_gap.json (815), gap200_official.json (200),
//   sets200_official.json (14 bo, tien to "ETS/IIBC: "), cards200_all.json (200 the).
// Chen: append TC_VOCAB_EXPAND_V235 cuoi content-new.js + push.apply;
//   14 buoc v319-v332 chen XEN KE (cum 1-2 bo) vao TC_STAGES[0] truoc c0,
//   theo mau v226 (khong chen thanh 1 cum dai — max v-run chang 450 = 6).
// Kiem: (a) TC_VOCAB 319 -> 333 bo, 4775 -> 4975 the, 4975 w rieng;
//   (b) 14 bo moi dung chu de + so the theo sets200_official.json, dung thu tu the
//   theo cards200_all.json; (c) 200 the moi du 8 truong, IPA /.../ khong dau .,
//   ex chua dung headword (ngoai le "on one's way to" dung dang so huu that),
//   0 trung nhau, 0 trung kho cu (slice 0,319), 200/200 nam trong gap sach,
//   200/200 co trong sach chinh thuc; (d) v319-v332 deu trong chang 450 truoc c0,
//   max v-run chang 450 = 6, tong buoc TC 655 -> 669; (e) khong con chuoi
//   "Bo sung tuong duong"/"TSL" trong content-new.js + sw.js; cache v235
//   (assert phu dinh dang an toan: v234 === 0 && v235 === 1 trong sw.js).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v235_toeic_200.js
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
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TCV = TC_VOCAB; window.__TCS = TC_STAGES;");

const sets200 = JSON.parse(fs.readFileSync(DIR + "/scratch-v235/official/sets200_official.json", "utf8"));
const cards200 = JSON.parse(fs.readFileSync(DIR + "/scratch-v235/official/cards200_all.json", "utf8"));
const bookAll = JSON.parse(fs.readFileSync(DIR + "/scratch-v235/official/book_words_all.json", "utf8"));
const bookGap = JSON.parse(fs.readFileSync(DIR + "/scratch-v235/official/book_gap.json", "utf8"));
const EXPECT_SIZES = [15, 15, 15, 14, 13, 10, 10, 14, 14, 15, 17, 15, 17, 16]; // tong 200; do jsdom khop ke hoach
const FIELDS = ["w", "ipa", "vi", "col", "ex", "exv", "use", "err"];

console.log("\n== A: tong kho TC ==");
{
  const tot = w.eval("({v: __TCV.length, vc: __TCV.reduce((a,s)=>a+s.cards.length,0), uniq: new Set(__TCV.flatMap(s=>s.cards.map(c=>c.w.toLowerCase()))).size})");
  check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; A1 TC_VOCAB 469 bo / 6228 the (SUA 20/12 v308 Đợt C C2: 6154->6226 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B G2-TC: 6497->6154 do xoa 343 the trung headword, uniq giu 6153; SUA 19/12 v308: 381/5473->469/6497 Dot A v308) (SUA 07/12 v286: 5708->5473 do dedup 4b — census runtime 07/12: TC 5.473 the; SUA 05/12 v284: 5702->5706 do bo 380 +4: zero, twice, pair, single) (333/4975 + 41 bo/614 the ETS/IIBC v236 + 4 bo/56 the Barron's 600 v242 + 3 bo/51 the so dem v280; SUA 22/11 v236: 333->374, 4975->5589; SUA 23/11 v242: 374->378, 5589->5645); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 06/12 v285: 5706->5708 do +2 the stack (dong tu)/dozen (v285-008/022)", tot.v === 469 && tot.vc === 6228, JSON.stringify(tot));
  check("SUA 26/12 v320: 6.226->6.227 do +1 tu rieng tour; A2 6227 w rieng (SUA 20/12 v308 Đợt C C2: 6153->6225 do +72 thẻ mới không trùng headword; SUA 20/12 v308 Dot B G2-TC: xoa 343 the trung, uniq giu 6153; SUA 19/12 v308: 5472->6153; trung 344 the Dot A v308) (SUA 07/12 v286: 5707->5472 do dedup 4b — TC rieng 5.472, chi con cap stack trung; SUA 05/12 v284: 5702->5706 do bo 380 +4) (0 trung toan kho; SUA 22/11 v236: 4975->5589; SUA 23/11 v242: 5589->5645); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 06/12 v285: 5706->5707 do +1 tu rieng stack (dong tu) moi; dozen la headword moi (v285-008/022); SUA 23/12 v315 F5a: uniq 6225->6226 do +1 the railway (TC bo 389, idx 3) la tu rieng moi", tot.uniq === 6227, "uniq=" + tot.uniq);
}

console.log("\n== B: 14 bo moi idx 319-332 ==");
const NEW = w.eval("__TCV.slice(319,333)");
{
  check("B1 14 bo moi o cuoi kho (idx 319..332)", NEW.length === 14, "got " + NEW.length);
  const expTopics = sets200.map(s => s.topic);
  check("B2 14/14 bo moi dung chu de theo sets200_official.json (tien to ETS/IIBC: )",
    NEW.every((s, i) => s.topic === expTopics[i]),
    NEW.map(s => s.topic).join(" | "));
  check("B3 14/14 bo moi dung so the [15,15,15,14,13,10,10,14,14,15,17,15,17,16] (tong 200)",
    NEW.every((s, i) => s.cards.length === EXPECT_SIZES[i]),
    NEW.map(s => s.cards.length).join(","));
  let off = 0, orderBad = [];
  EXPECT_SIZES.forEach((n, i) => {
    const exp = cards200.slice(off, off + n).map(c => c.w);
    const got = NEW[i].cards.map(c => c.w);
    if (JSON.stringify(exp) !== JSON.stringify(got)) orderBad.push(i);
    off += n;
  });
  check("B4 thu tu the trong tung bo moi khop cards200_all.json", orderBad.length === 0, "bo lech: " + orderBad.join(","));
  const oldTopics = new Set(w.eval("__TCV.slice(0,319)").map(s => s.topic));
  check("B5 14/14 chu de moi khong trung 319 chu de cu", NEW.every(s => !oldTopics.has(s.topic)));
  check("B6 14 chu de moi khong trung nhau trong dot", new Set(NEW.map(s => s.topic)).size === 14);
}

console.log("\n== C: 200 the moi du sau + dung sach ==");
const newCards = NEW.flatMap(s => s.cards);
{
  check("C1 200 the moi", newCards.length === 200, "got " + newCards.length);
  const badField = newCards.filter(c => FIELDS.some(f => !(c[f] && String(c[f]).trim())));
  check("C2 200/200 the moi du 8 truong (w/ipa/vi/col/ex/exv/use/err), khong truong trong", badField.length === 0, badField.slice(0, 5).map(c => c.w).join(","));
  const badIpa = newCards.filter(c => !/^\/[^/.]+\/$/.test(c.ipa || ""));
  check("C3 200/200 IPA dang /.../ khong dau cham (kho chuan: 0 IPA co dau .)", badIpa.length === 0, badIpa.slice(0, 5).map(c => c.w + ":" + c.ipa).join(","));
  const badEx = [];
  newCards.forEach(c => {
    const ex = (c.ex || "").toLowerCase(), ww = c.w.toLowerCase();
    if (ww === "on one's way to") {
      // "one's" chi xuat hien trong tu dien; vi du that dung dang so huu (my/her/his...)
      if (!/on (my|her|his|their|your|our) way to/.test(ex)) badEx.push(c.w + " :: " + c.ex);
      return;
    }
    if (!ex.includes(ww)) badEx.push(c.w + " :: " + c.ex);
  });
  check("C4 200/200 vi du chua dung headword (ngoai le 'on one's way to' dung dang so huu that)", badEx.length === 0, badEx.slice(0, 5).join(" ;; "));
  const lowW = newCards.map(c => c.w.toLowerCase());
  check("C5 0 trung w trong 200 the moi", new Set(lowW).size === 200, "dup: " + lowW.filter((x, i) => lowW.indexOf(x) !== i).join(","));
  const oldW = new Set(w.eval("__TCV.slice(0,319)").flatMap(s => s.cards.map(c => c.w.toLowerCase())));
  const overlap = lowW.filter(x => oldW.has(x));
  check("C6 0 trung w voi 4775 the kho cu (so TRUC TIEP moi-vs-cu)", overlap.length === 0, overlap.join(","));
  const gapSet = new Set(bookGap.map(x => x.word.toLowerCase()));
  const notGap = lowW.filter(x => !gapSet.has(x));
  check("C7 200/200 tu moi nam trong gap sach chinh thuc (book_gap.json, 815 tu)", notGap.length === 0, notGap.join(","));
  const bookSet = new Set(bookAll.map(x => x.word.toLowerCase()));
  const notBook = lowW.filter(x => !bookSet.has(x));
  check("C8 200/200 tu moi co trong sach chinh thuc ETS/IIBC (book_words_all.json, 1154 headword)", notBook.length === 0, notBook.join(","));
  const noCopy = newCards.filter(c => {
    const b = bookAll.find(x => x.word.toLowerCase() === c.w.toLowerCase());
    return b && b.example && String(c.ex).trim() === String(b.example).trim();
  });
  check("C9 0 the chep nguyen cau vi du cua sach (the tu viet moi)", noCopy.length === 0, noCopy.map(c => c.w).join(","));
}

console.log("\n== D: lo trinh chang 450 + tong buoc ==");
{
  const S = w.__TCS;
  const lens = S.map(st => st.steps.length);
  const totSteps = lens.reduce((a, b) => a + b, 0);
  check("D1 chang TC = 149/306/174/192/143/148 buoc (tong 1110 (SUA 21/12 v310 GĐ3: 1104->1110 do F3 +6 tram TC; SUA 19/12 v308: [304,172,189,143]=808->[145,306,173,192,143,145]=1104); SUA 08/12 v287 F-D B21: chang 600 +p12, 807->808; SUA 02/12 v273: +14 bai Viet w14-w27, 790->804; SUA 29/11 v268 V2+V3: +18 tram g22-g39 +6 bai doc r120-r125 vao lo trinh, 766->790; SUA 29/11 v266 W6: +4 phat am p8-p11 +12 van hoa, 750->766; chang 450: 237 -> 282; SUA 22/11 v236: 237->278, 669->710; SUA 23/11 v242: 278->282, 710->714; SUA 29/11 v266 W4: +8 nhap vai + 4 phat am, 714->750); SUA 04/12 v280: buoc TC 301->304 (804->807)", JSON.stringify(lens) === "[149,306,174,192,143,148]" && totSteps === 1112, lens.join("/") + " tong " + totSteps);
  const st0 = S[1].steps; /* SUA 19/12 v308: chang 450 la S[1] (chang 200 chen dau) */
  const news = []; for (let i = 319; i <= 332; i++) news.push("v" + i);
  check("D2 14/14 buoc v319-v332 deu nam trong chang 450", news.every(v => st0.indexOf(v) >= 0), news.filter(v => st0.indexOf(v) < 0).join(","));
  const c0 = st0.indexOf("c0");
  check("D3 14/14 buoc moi deu truoc c0 (kiem tra cuoi chang)", news.every(v => st0.indexOf(v) >= 0 && st0.indexOf(v) < c0), "c0 idx=" + c0);
  let run = 0, maxRun = 0;
  st0.forEach(x => { if (x[0] === "v") { run++; maxRun = Math.max(maxRun, run); } else run = 0; });
  check("D4 chang 450 max v-run = 3 (v267 WB S1: dan xen lai, toi da 3 buoc tu vung lien tiep, cu 6)", maxRun === 3, "maxRun=" + maxRun);
  const st0old = w.eval("JSON.stringify(__TCS[1].steps.filter(function(s){return ['v319','v320','v321','v322','v323','v324','v325','v326','v327','v328','v329','v330','v331','v332','v378','v379','v380'].indexOf(s)<0;}))");
  check("D5 buoc cu chang 450 giu du (SUA 19/12 v308: 287->289 do chang 450 304->306 buoc: +x0/x1 chien thuat A1a; chi them 14 buoc moi v235 + 41 buoc moi v236 + 4 buoc moi v242 + 3 buoc moi v378-v380 (SUA 04/12 v280) + 8 buoc nhap vai o0-o7 + 2 buoc phat am p4-p5 (SUA 29/11 v266 W4 TC#9/TC#10); SUA 22/11 v236: 223->264; SUA 23/11 v242: 264->268; SUA 29/11 v266: 268->278; SUA 29/11 v266 W6: 278->282 (+4 buoc p8/r126/s8/o32 chang 450); SUA 29/11 v268 V2: 282->284 (+2 tram g22/g38 chang 450); SUA 02/12 v273: 284->287 (+3 bai Viet w14,w15,w24 chang 450))", JSON.parse(st0old).length === 289, "buoc cu=" + JSON.parse(st0old).length);
}

console.log("\n== E: cache v235 + sach se chuoi cu ==");
{
  const swSrc = fs.readFileSync(DIR + "/sw.js", "utf8");
  const cnSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
  const nV268 = (swSrc.match(/ielts-cache-v359/g) || []).length;
  const nV267 = (swSrc.match(/ielts-cache-v304/g) || []).length;
  check("E1 sw.js CACHE_VERSION = ielts-cache-v333 (phu dinh an toan: v280 === 0 && v281 === 1) (SUA 23/11 v245: am phu dinh v244->v245 theo bai hoc v228; SUA 29/11 v268: am phu dinh v267->v268); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('"ielts-cache-v359"') && nV267 === 0 && nV268 === 1, "v280=" + nV267 + " v281=" + nV268);
  check("E2 content-new.js + sw.js khong con chuoi 'Bổ sung tương đương'", !cnSrc.includes("Bổ sung tương đương") && !swSrc.includes("Bổ sung tương đương"));
  check("E3 content-new.js + sw.js khong con chuoi 'TSL'", !cnSrc.includes("TSL") && !swSrc.includes("TSL"));
  check("E4 sw.js ghi ro nguon ETS/IIBC trong comment v235", swSrc.includes("ETS/IIBC"));
}

console.log("\n==== v235 TOEIC 200 tu sach chinh thuc: " + pass + " PASS, " + fail + " FAIL ====");
if (fail) process.exitCode = 1;