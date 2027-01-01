// Test jsdom BO TU LOGISTICS + Y TE SONG NGU — 25/10/2026 (Bui chot 21:22 + song ngu 21:23)
// 8 bo tieng Anh (chi so vocab 81-88, them CUOI mang, khong splice) + 16 bo tieng Trung
// (CONTENT.zhVocab, tach rieng khoi mang vocab tieng Anh de khoi vo renderer IPA).
// [2b] Kho Trung tang tu 8 len 16 bo (them 8 bo HSK2/HSK3: Gia dinh, Thoi gian,
// An uong, Di lai/mua sam, Hoc tap/cong viec, Du lich, Suc khoe, Xa hoi/giao tiep)
// — ky vong duoi day cap nhat theo so dem thuc te tu code (16 bo/320 the/320 tu rieng/0 trung),
// da doi chieu voi test_zh_sets_hsk23.js (23 PASS).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_vocab_logistics_medical.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }

function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, progress: {}, cards: {}, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false }));
  class FakeSR { constructor() { this.started = false; } start() { this.started = true; } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  // SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
  const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__CONTENT = CONTENT;");
  w.__supabaseReady = Promise.resolve(null);
  return { w, html, CONTENT: w.__CONTENT };
}

const TONE = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/;
const CJK = /[\u4e00-\u9fff\u3007]/; /* SUA 23/11 v243: them \u3007 (〇 — so 0 chu Han, the moi v243, han moi duy nhat trong kho) */

console.log("\n== A: bo tieng Anh moi (vocab 81-88) ==");
{
  const { CONTENT } = loadWindow(); const w = { CONTENT };
  const v = w.CONTENT.vocab;
  /* PHA 3 (chi doi 2 pin dem): vocab 95 -> 131 bo, the 1906 -> 2626 (probe).
     DOT 3 (27/10/2026): da thay 277 the trung (79 lap noi bo + 225 trung kho cu,
     tru giao nhau) bang the tu soan moi qua patch append cuoi content-new.js
     (kiem chung: batch 720/720 rieng, 0 trung kho cu; slice(81) 1000/1000 rieng).
     Pin 280 cu (thoi 14 bo) doi thanh 1000 (50 bo: 14 bo cu + 36 bo pha 3). */
  /* SUA 29/10 (spec 4): vocab 131 -> 143 bo (131 bo cu + 12 bo collocation/phrasal moi). */
  check("SUA 01/01 v335: 574->575 do +1 bo moi Octanove; vocab co 574 bo (SUA 19/12 v308 Dot A: 423->574 do +151 bo EN CEFR-J moi; 143 + 20 dot mo rong + 6 dot expand2 + 3 dot expand3 + 8 dot expand4 + 10 dot expand5 30/10 + 10 dot expand6 30/10 + 10 dot expand7 30/10 + 10 dot expand8 30/10 + 10 dot expand9 30/10 + 10 bo dot expand10 30/10 + 10 bo dot expand11 30/10 + 10 bo dot expand12 31/10 + 43 bo dot expand13 31/10 + 20 bo dot 14 02/11 + 6 bo Band 0 v213 17/11 + 48 bo Band 8,5 v225 20/11 + 44 bo Band 8,5 v276 03/12 + 1 bo so dem v280 + 1 bo phu 422 v303 L-08: so, mau, gia dinh, co the, do an, dong vat/ngay; SUA v213: 323 -> 329; SUA 20/11 v225: +48 bo EN C2 moi; SUA 03/12 v276: +44 bo EN C2 moi); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280)", v.length === 575, "got " + v.length);
  /* SUA 28/10 (dot trung T-V6): tong the 2626 -> 2646 (20 tu cu band thap duoc doi len bo band cao, giu nguyen trong khoa hoc).
     SUA 28/10 (UI A-G1): tong the 2646 -> 2652 (bo 25 them four-nine, 6 the). */
  /* SUA 30/10 (dot mo rong): tong the 2892 -> 3292 (+20 bo x 20 the). */
  check("SUA 01/01 v335: 13806->13821 do +15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; tong the 13798 (SUA 19/12 v308 Dot A: 8552->13783 do +5231 the EN CEFR-J moi; SUA 15/12 v303 L-08: 8532->8552 do bo 24 doi thanh bo chao hoi + bo cu doi thanh bo phu 422 (20 the); SUA 07/12 v286: 8592->8532 do 4b gop 10 cap + xoa 1 ban sao EXPAND4; 2892 cu + 400 the dot mo rong + 120 the dot expand2 + 60 the dot expand3 + 160 the dot expand4 + 200 the dot expand5 + 200 the dot expand6 + 200 the dot expand7 + 200 the dot expand8 + 200 the dot expand9 + 200 the dot expand10 + 200 the dot expand11 + 200 the dot expand12 + 860 the dot expand13 + 400 the dot 14 02/11 + 120 the Band 0 v213 17/11 + 950 the Band 8,5 v225 20/11 + 903 the Band 8,5 v276 03/12 + 10 the so dem v284-08 + 1 the shambles v284-09; SUA v213: 6492 -> 6612; SUA 20/11 v225: +950 the EN C2 moi; SUA 28/11 v266 E11: +190 the; SUA 03/12 v276: +903 the EN C2 moi); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 05/12 v284: 8579->8590 do +10 the so dem v284-08 +1 the shambles v284-09; SUA 06/12 v285: 8590->8592 do +2 the EN billion/one million bo 421 (v285); SUA 23/12 v315 F5a: 13783->13785 do +2 the recess (bo 53, idx 5, content.js) + speciality (bo 563, idx 7)", v.reduce((a, s) => a + (s.cards || []).length, 0) === 13821);
  /* P0-6: bo 0 chi doi ten chu de con, the giu nguyen. */
  check("bo cu 0 giu nguyen the (P0-6 doi ten)", v[0].topic === "Học tập và giáo dục — hệ thống giáo dục" && v[0].cards[0].w !== undefined);
  /* P0-6: bo 79 chi doi ten chu de con, band/the giu nguyen. */
  /* SUA 28/10 (dot trung T-V6): bo 79: 20 -> 22 the (them migraine, tremble doi tu bo 106 — dung chu de trieu chung; band + chu de giu nguyen). */
  check("bo cu 79 giu nguyen band/chu de, 17 the (P0-6 + dot trung; SUA 02/12 v274: don 91 tu trung, -5 the)", v[79].topic === "Y tế và chăm sóc sức khỏe — khám bệnh và triệu chứng" && v[79].band === "Band 5,0" && v[79].cards.length === 17);
  /* SUA 28/10 (P2: nhan band dung dau phay). */
  /* P0-6: bo 80 chi doi ten chu de con, band/the giu nguyen. */
  check("bo cu 80 giu nguyen band/the (P0-6 doi ten)", v[80].topic === "Y tế và chăm sóc sức khỏe — điều trị và chăm sóc" && v[80].band === "Band 6,5" && v[80].cards.length === 20);
  const expect = [
    ["Từ vựng logistics 1 - Chuỗi cung ứng cơ bản", "Band 5,0"],
    ["Từ vựng logistics 2 - Kho bãi và đóng gói", "Band 5,5"],
    /* ROADMAP (28/10/2026): bo 83 + 86 doi 6,0 -> 6,5 de san tai chuong 6,0 (19 -> 16 bo);
       chu de + 20 the giu nguyen, chi doi band. */
    ["Từ vựng logistics 3 - Vận chuyển và giao nhận", "Band 6,5"],
    ["Từ vựng logistics 4 - Quản trị logistics", "Band 6,5"],
    ["Từ vựng y tế 3 - Khoa phòng và nhân sự", "Band 5,5"],
    ["Từ vựng y tế 4 - Xét nghiệm và chẩn đoán hình ảnh", "Band 6,5"],
    ["Từ vựng y tế 5 - Y tế công cộng và dịch bệnh", "Band 7,0"],
    ["Từ vựng y tế 6 - Nghiên cứu y khoa và y đức", "Band 7,5+"],
  ];
  expect.forEach(([theme, band], i) => {
    const s = v[81 + i];
    check("bo moi " + (81 + i) + " dung theme+band", s.theme === theme && s.band === band, "got " + s.theme + " / " + s.band);
    /* SUA 28/10 (dot trung T-V6): rieng bo 85: 20 -> 22 the (them physician, orderly doi tu bo 106 — dung chu de nhan su y te). */
    check("bo moi " + (81 + i) + " du " + ((81 + i) === 85 ? 22 : (81 + i) === 84 ? 19 : 20) + " the (SUA 07/12 v286: bo 84 20->19 the do 4b gop/xoa 1 the)", s.cards.length === ((81 + i) === 85 ? 22 : (81 + i) === 84 ? 19 : 20));
  });
  const oldWords = new Set();
  v.slice(0, 81).forEach(s => s.cards.forEach(c => oldWords.add(c.w.toLowerCase())));
  const newWords = new Set();
  let fieldsOk = true, ipaOk = true, dupNew = false, dupOld = false;
  const dupNewList = [], dupOldList = [];
  v.slice(81).forEach(s => s.cards.forEach(c => {
    if (!c.w || !c.ipa || !c.vi || !c.col || !c.ex || !c.exv) fieldsOk = false;
    if (!/^\/[^0-9]+\/$/.test(c.ipa)) ipaOk = false;
    const lw = c.w.toLowerCase();
    if (newWords.has(lw)) { dupNew = true; if (!dupNewList.includes(lw)) dupNewList.push(lw); }
    if (oldWords.has(lw)) { dupOld = true; if (!dupOldList.includes(lw)) dupOldList.push(lw); }
    newWords.add(lw);
  }));
  check("the moi du 6 truong w/ipa/vi/col/ex/exv", fieldsOk);
  check("IPA dung dang /.../ khong chua so", ipaOk);
  /* SUA 28/10 (dot trung T-V6): chuoi moi 1000 -> 1002 tu rieng (tinh that: -14 tu doi sang chuoi cu +14 tu don gian thay the vao chuoi moi +2 tu moi that su lesson/paw).
     Trung lap duoc GHIM DUNG DANH SACH (khong xoa kiem tra): trong chuoi moi trung 4 tu (brush/warm/chat/tray — cung tu, ngu canh cum tu khac nhau); trung voi chuoi cu 14 tu (tu don gian kieu towel/wash/doctor — hien tuong spiral von co o chuoi cu, dot trung chap nhan vi tu don gian dung band uu tien hon tinh khong trung tuyet doi). Bat ky trung moi nao ngoai 2 danh sach nay van FAIL. */
  /* SUA 30/10 (dot mo rong): chuoi moi 1242 -> 1642 tu rieng (+400 the moi, 0 trung them);
     2 danh sach trung lap da ghim giu nguyen, bat ky trung moi nao ngoai 2 danh sach nay van FAIL. */
  /* SUA 02/12 v274: don 91 tu trung EN — chuoi moi con 6099 tu rieng (-3 tu bus/ride/wash:
     ban sao trong chuoi moi cua 3 tu nay bi xoa, ban giu nam o chuoi cu (bo 27/60/60);
     4 tu trung trong chuoi (brush/chat/tray/warm) va 12 tu trung voi chuoi cu
     (bus/classmate/cloudy/cough/doctor/headache/nurse/ride/storm/towel/wash/wind) deu
     da duoc don sach (ban giu con 1 lan duy nhat), nen 2 danh sach ghim gio rong —
     bat ky trung moi nao cung FAIL. Kiem lai: tong tu rieng toan kho van 7.656, 0 trung. */
  check("SUA 01/01 v335: 12252->12267 do +15 the moi Octanove (0 trung moi: dupNew van class, dupOld van like,name,pen,sweet); SUA 30/12 v330: 12.249->12.246 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 12248->12249 do +1 tu rieng minster; SUA 25/12 v317 doi chieu: 12233->12248 do +15 tu rieng CEFR-J v1.6; SUA 31/12 v332: chuoi moi 12246->12252 tu rieng do +7 the A12 moi o bo 81+ (tru 1 trung 'class' trong chuoi moi); dupNew ''->'class' (bo 97 + bo 395, trung co y); dupOld +like/+sweet (trung co y A12); chuoi moi 12267 tu rieng + chi trung 4 tu voi chuoi cu (SUA 19/12 v308 Dot A: 7001->12232 do +5231 tu rieng EN CEFR-J moi, 0 trung them voi chuoi cu; SUA 15/12 v303 L-08: 6981->7001 do +20 the bo phu 422 (19 tu moi + 'name' — 'name' co o bo 24 moi thuoc chuoi cu; 'pen' o bo 24 moi trung bo 96 'Buổi sáng ở nhà' thuoc chuoi moi; ngoai 2 tu nay khong trung nao khac); SUA 07/12 v286: 7035->6981 do 4b gop/xoa the trong chuoi moi (tong the moi 6981, 0 trung); SUA 05/12 v284: +11 tu rieng moi (10 so dem v284-08 + shambles v284-09), 7022->7033, 0 trung them; SUA 03/12 v276: +903 tu rieng C2 moi, 6099->7002, 0 trung them; SUA 04/12 v280: +20 tu rieng so dem moi, 7002->7022; SUA 02/12 v274: don 91 tu trung, -3 tu bus/ride/wash ve chuoi cu, don sach 4 trung trong chuoi + 12 trung voi chuoi cu; SUA 29/11 v268 L2: bo 101 thay clean->wash the car, tidy->feed the dog nen dupOld 14->12 tu; SUA 20/11 v225: 4962 + 950 tu rieng Band 8,5, 0 trung them; SUA 31/10 dot expand13: +860 the Band 7,0; SUA 02/11 dot 14: +400 the Band 5,0; SUA v213 17/11: thay 44 the Band 0 trung kho cu bang tu moi, +20 tu rieng; SUA 28/11 v266 E11: +190 tu rieng); SUA 06/12 v285: 7033->7035 do +2 tu rieng EN moi (v285); SUA 23/12 v315 W1-G: 12232->12233 do +1 tu rieng speciality (bo 563, idx 7)", newWords.size === 12267 && dupNewList.sort().join(",") === "class" && dupOldList.sort().join(",") === "like,name,pen,sweet", "got size=" + newWords.size + " dupNew=" + dupNewList.sort().join(",") + " dupOld=" + dupOldList.sort().join(","));
}

console.log("\n== B: bo tieng Trung moi (CONTENT.zhVocab) ==");
{
  const { CONTENT } = loadWindow(); const w = { CONTENT };
  const z = w.CONTENT.zhVocab;
  check("zhVocab ton tai, tach rieng khoi vocab tieng Anh", Array.isArray(z) && z !== w.CONTENT.vocab);
  /* PHA 3 (chi doi 2 pin dem). DOT 3 QUYET GIU LAP XOAN OC: bo HSK1 moi trung 31 chu
     voi bo cu + 7 chu voi bo khoi dong — deu la tu co ban lap lai voi cum/vi du
     moi, khong phai trung the; danh sach xoan oc ghim o test_zh_sets_hsk23 B2/B3. */
  check("zhVocab co 561 bo (SUA 31/10 dot expand12: 187 + 41 bo; SUA 02/11 dot (e1): +9 bo; SUA 03/11 dot (e2): +34 bo; SUA v213 17/11: +10 bo HSK6; SUA v213: 271 -> 281; SUA v214: 281 -> 289, +8 bo HSK6; SUA 18/11 v219: +14 bo HSK1 moi, 289 -> 303; SUA 19/11 v220: +27 bo HSK2 moi, 303 -> 330; SUA 19/11 v221: +34 bo HSK3 moi, 330 -> 364; SUA 19/11 v223: +43 bo HSK5 moi, 401 -> 444; SUA 19/11 v224: +23 bo HSK6 moi, 444 -> 467); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the)", z.length === 561, "got " + z.length); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v222: 364 -> 401 bo (+37 bo HSK4 moi); SUA 19/11 v223: 401 -> 444 bo (+43 bo HSK5 moi); SUA 19/11 v224: 444 -> 467 bo (+23 bo HSK6 moi) */ /* SUA 29/12 v327: HSK7 */
  check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); zhVocab tong 14346 the (SUA 19/12 v308 Dot A: 9649->9650 do +1 the ZH moi; SUA 23/11 v243: +842 the GF moi, 8802 -> 9644; SUA 21/11 v231: +266 the lap; SUA 31/10 dot expand12: 3725 + 820; SUA 02/11 dot (e1): +177; SUA 03/11 dot (e2): +678; SUA v213 17/11: +200 the HSK6; SUA v213: 5426 -> 5626; SUA v214: dedup -530 +500 = 1970; SUA v216 (1): dedup HSK1-5 -796 the; SUA 18/11 v219: +280 the HSK1 moi, 4996 -> 5276; SUA 19/11 v220: +528 the HSK2 moi, 5276 -> 5804; SUA 19/11 v221: +675 the HSK3 moi, 5804 -> 6479; SUA 19/11 v223: +844 the HSK5 moi, 7201 -> 8045; SUA 19/11 v224: +451 the HSK6 moi, 8045 -> 8496); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the ZH 第一 (v285); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", z.reduce((a, s) => a + s.cards.length, 0) === 14400); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v222: 6479 -> 7201 the (+722 the HSK4 moi); SUA 19/11 v223: 7201 -> 8045 the (+844 the HSK5 moi); SUA 19/11 v224: 8045 -> 8496 the (+451 the HSK6 moi) */ /* SUA 29/12 v327: HSK7 */
  const expect = [
    ["Logistics 1 — Chuỗi cung ứng cơ bản", "HSK4"],
    ["Logistics 2 — Kho bãi và đóng gói", "HSK5"],
    ["Logistics 3 — Vận chuyển và giao nhận", "HSK5"],
    ["Logistics 4 — Quản trị logistics", "HSK6"],
    ["Y tế 1 — Khoa phòng và nhân sự y tế", "HSK4"],
    ["Y tế 2 — Xét nghiệm và chẩn đoán hình ảnh", "HSK5"],
    ["Y tế 3 — Y tế công cộng và dịch bệnh", "HSK6"],
    ["Y tế 4 — Nghiên cứu y khoa và y đức", "HSK6"],
    // [2b] 8 bo moi HSK2/HSK3:
    ["Gia đình và đời sống hằng ngày", "HSK2"],
    ["Thời gian", "HSK2"],
    ["Ăn uống", "HSK2"],
    ["Đi lại và mua sắm", "HSK2"],
    ["Học tập và công việc", "HSK3"],
    ["Du lịch", "HSK3"],
    ["Sức khỏe", "HSK3"],
    ["Xã hội và giao tiếp", "HSK3"],
  ];
  expect.forEach(([topic, hsk], i) => {
    check("bo ZH " + i + " dung topic+hsk", z[i].topic === topic && z[i].hsk === hsk, "got " + z[i].topic + " / " + z[i].hsk);
    check("bo ZH " + i + " du the + co hskNote (SUA 30/12 v328: bo 1 20->23 (+3 the 送货单/找货/防潮), bo 4 20->21 (+1 the 诊疗), bo 6 20->21 (+1 the 暴发); SUA 23/11 v243: bo 0 len 22 the, bo 5 len 21 the do them the GF moi; SUA 21/11 v230: bo 12 gop 12+41=27 the, bo 13 gop 13+73=25 the, bo 14 gop 14+34=28 the)", z[i].cards.length === (i === 0 ? 22 : i === 1 ? 23 : i === 4 ? 21 : i === 5 ? 21 : i === 6 ? 21 : i === 12 ? 27 : i === 13 ? 25 : i === 14 ? 28 : 20) && typeof z[i].hskNote === "string" && z[i].hskNote.length > 0);
  });
  const seen = new Set();
  let fieldsOk = true, hanOk = true, pinyinOk = true, dup = false;
  z.forEach(s => s.cards.forEach(c => {
    if (!c.han || !c.pinyin || !c.vi || !c.col || !c.ex || !c.exv) fieldsOk = false;
    if (!CJK.test(c.han)) hanOk = false;
    c.pinyin.split(" ").forEach(tok => {
      const t = tok.replace(/'/g, "");
      if (t === "X") return;
      // SUA 30/10 (ngoai le thanh nhe, co ly do ngon ngu): tro tu 了 doc "le"
      // thanh 5 — tieng Trung chuan khong viet dau thanh cho thanh nhe, nen token
      // "le" dung mot minh duoc chap nhan; token khong dau nao khac van FAIL.
      // SUA 18/11 v219: them 7 hu tu HSK1 moi (的 de / 着 zhe / 吗 ma / 呢 ne /
      // 吧 ba / 地 de / 们 men) — deu doc thanh 5, pinyin chuan khong dau (GB/T
      // 16159). Da kiem: ca kho chi co dung 7 the khong dau nay, deu o bo 289.
      if (t === "le") return;
      if (t === "de" || t === "zhe" || t === "ma" || t === "ne" || t === "ba" || t === "men" || t === "ya") return; /* SUA 19/11 v222: them hu tu 呀 ya (bo 368, batch-05) — tro tu cuoi cau doc thanh nhe, pinyin chuan khong dau nhu 7 hu tu v219 */
      if (t === "la" || t === "shi" || t === "zai" || t === "wa" || t === "gu" || t === "tou" || t === "zi" || t === "chu") return; /* SUA 19/11 v224: them 8 am tiet thanh nhe trong 11 the HSK6 moi (bo 444-465): 啦 la (hu tu), 扎实 zhā shi, 自在 zì zai, 娃娃 wá wa, 姑姑 gū gu, 外头/舌头/指头 wài/shé/zhǐ tou, 柱子/稿子 zhù/gǎo zi, 用处 yòng chu — deu doc thanh 5, pinyin chuan khong dau (GB/T 16159). Da kiem jsdom: ca kho chi co dung 11 the khong dau nay, deu o bo moi v224, 0 the cu vi pham. */
      if (t === "guo" && c.han === "过") return; /* SUA 23/11 v243: ngoai le 过 guo — tro tu kinh nghiem, thanh nhe, khong dau thanh (GF L2; tien le test_v231_zh_fill.js C5) */
      if (t === "a" || t === "na") return; /* SUA 21/11 v227: them 2 am tiet thanh nhe trong the da am (啊 a — tro tu cam than; 哪 na — tro tu cuoi cau; ca hai doc thanh nhe, pinyin chuan khong dau GB/T 16159) */
      if (!TONE.test(t)) pinyinOk = false;
    });
    if (seen.has(c.han)) dup = true;
    seen.add(c.han);
  }));
  check("the ZH du 6 truong han/pinyin/vi/col/ex/exv", fieldsOk);
  check("han deu co chu Han", hanOk);
  check("pinyin du dau thanh (tru X trong X光; tru thanh nhe le/de/zhe/ma/ne/ba/men/ya/la/shi/zai/wa/gu/tou/zi/chu/a/na; tru 过 guo thanh nhe — SUA 23/11 v243)", pinyinOk);
  /* SUA 30/10 (dot mo rong): tong 785 the / 639 tu rieng (540 cu + 245 moi - 146 lan lap
     xoan oc tich luy). dup=true o day CHI phan anh xoan oc da ghi, khong phai
     trung moi; trung moi ngoai danh sach se FAIL o test_zh_sets_hsk23 B2/B3/B2b/B3b. */
  check("SUA 31/12 v332: tu rieng 12232->12277 do +45 the moi A12 (ZH); SUA 31/12 v331: tu rieng 12228->12232 (+4 the moi diem 5); SUA 30/12 v328: 12223->12228 (+5 tu rieng); chuoi ZH tong 14346 the / 12223 tu rieng (SUA 19/12 v308 Dot A: 9649/7536->9650/7537 do +1 the/tu rieng ZH moi; SUA 23/11 v243: +842 the / +1 tu rieng (〇, han moi duy nhat); SUA 21/11 v231: +266 the / +15 tu rieng; SUA 18/11 v219: +280 the / +280 tu rieng HSK1 moi, 0 trung kho cu; SUA 19/11 v220: +528 the / +528 tu rieng HSK2 moi, 0 trung kho cu; SUA 19/11 v221: +675 the / +675 tu rieng HSK3 moi, 0 trung kho cu; SUA 19/11 v223: +844 the / +844 tu rieng HSK5 moi, 0 trung kho cu; SUA 19/11 v224: +451 the / +451 tu rieng HSK6 moi, 0 trung kho cu; ten cu 5786 the la so cu truoc dedup v216) (SUA 31/10 dot expand12: 1970 + 267 tu moi; SUA 02/11 dot (e1): +177 tu moi, 0 trung kho cu; SUA 03/11 dot (e2): +678 tu moi, 0 trung kho cu; SUA v213 17/11: +200 the / +196 tu rieng HSK6, 0 trung them; SUA v213: 5426/3118 -> 5626/3314; SUA v213 dup fix 17/11: +4 tu rieng (thay 4 the HSK6 trung) -> 3318; SUA v214: dedup -530 the +500 tu moi -> 3818); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); tu rieng ZH 7531->7533; SUA 06/12 v285: 9647/7534 do +1 the/tu rieng ZH 第一 (v285); SUA 14/12 v301 DU-C-13: 9647/7534 -> 9649/7536 (+2 thẻ/từ riêng 一千 HSK1 / 一万 HSK2)", seen.size === 12277, "got " + seen.size); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v222: 5497 -> 6219 tu rieng (+722, 0 trung kho cu); SUA 19/11 v223: 6219 -> 7063 tu rieng (+844, 0 trung kho cu); SUA 19/11 v224: 7063 -> 7514 tu rieng (+451, 0 trung kho cu) */ /* SUA 29/12 v327: HSK7 */
}

console.log("\n== C: rao chan chong tinh nang da go ==");
{
  const { html } = loadWindow();
  check("khong co nut Guong rieng tro lai", !html.includes("btnMirror"));
  check("khong co slot Guong o the tu tro lai", !html.includes("vocabMirrorSlot"));
}

console.log("\nTOTAL: " + (total - fails) + "/" + total + " PASS, " + fails + " FAIL");
process.exit(fails ? 1 : 0);
