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
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__CONTENT = CONTENT;");
  w.__supabaseReady = Promise.resolve(null);
  return { w, html, CONTENT: w.__CONTENT };
}

const TONE = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/;
const CJK = /[\u4e00-\u9fff]/;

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
  check("vocab co 323 bo (143 + 20 dot mo rong + 6 dot expand2 + 3 dot expand3 + 8 dot expand4 + 10 dot expand5 30/10 + 10 dot expand6 30/10 + 10 dot expand7 30/10 + 10 dot expand8 30/10 + 10 dot expand9 30/10 + 10 bo dot expand10 30/10 + 10 bo dot expand11 30/10 + 10 bo dot expand12 31/10 + 43 bo dot expand13 31/10 + 20 bo dot 14 02/11)", v.length === 323, "got " + v.length);
  /* SUA 28/10 (dot trung T-V6): tong the 2626 -> 2646 (20 tu cu band thap duoc doi len bo band cao, giu nguyen trong khoa hoc).
     SUA 28/10 (UI A-G1): tong the 2646 -> 2652 (bo 25 them four-nine, 6 the). */
  /* SUA 30/10 (dot mo rong): tong the 2892 -> 3292 (+20 bo x 20 the). */
  check("tong the 6492 (2892 cu + 400 the dot mo rong + 120 the dot expand2 + 60 the dot expand3 + 160 the dot expand4 + 200 the dot expand5 + 200 the dot expand6 + 200 the dot expand7 + 200 the dot expand8 + 200 the dot expand9 + 200 the dot expand10 + 200 the dot expand11 + 200 the dot expand12 + 860 the dot expand13 + 400 the dot 14 02/11)", v.reduce((a, s) => a + (s.cards || []).length, 0) === 6492);
  /* P0-6: bo 0 chi doi ten chu de con, the giu nguyen. */
  check("bo cu 0 giu nguyen the (P0-6 doi ten)", v[0].topic === "Học tập và giáo dục — hệ thống giáo dục" && v[0].cards[0].w !== undefined);
  /* P0-6: bo 79 chi doi ten chu de con, band/the giu nguyen. */
  /* SUA 28/10 (dot trung T-V6): bo 79: 20 -> 22 the (them migraine, tremble doi tu bo 106 — dung chu de trieu chung; band + chu de giu nguyen). */
  check("bo cu 79 giu nguyen band/chu de, 22 the (P0-6 + dot trung)", v[79].topic === "Y tế và chăm sóc sức khỏe — khám bệnh và triệu chứng" && v[79].band === "Band 5,0" && v[79].cards.length === 22);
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
    check("bo moi " + (81 + i) + " du " + ((81 + i) === 85 ? 22 : 20) + " the", s.cards.length === ((81 + i) === 85 ? 22 : 20));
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
  check("chuoi moi 4842 tu rieng + trung lap dung danh sach da ghim (SUA 31/10 dot expand13: +860 the Band 7,0, 0 trung them; SUA 02/11 dot 14: +400 the Band 5,0, 0 trung them)", newWords.size === 4842 && dupNewList.sort().join(",") === "brush,chat,tray,warm" && dupOldList.sort().join(",") === "bus,classmate,clean,cloudy,cough,doctor,headache,nurse,ride,storm,tidy,towel,wash,wind", "got size=" + newWords.size + " dupNew=" + dupNewList.sort().join(",") + " dupOld=" + dupOldList.sort().join(","));
}

console.log("\n== B: bo tieng Trung moi (CONTENT.zhVocab) ==");
{
  const { CONTENT } = loadWindow(); const w = { CONTENT };
  const z = w.CONTENT.zhVocab;
  check("zhVocab ton tai, tach rieng khoi vocab tieng Anh", Array.isArray(z) && z !== w.CONTENT.vocab);
  /* PHA 3 (chi doi 2 pin dem). DOT 3 QUYET GIU LAP XOAN OC: bo HSK1 moi trung 31 chu
     voi bo cu + 7 chu voi bo khoi dong — deu la tu co ban lap lai voi cum/vi du
     moi, khong phai trung the; danh sach xoan oc ghim o test_zh_sets_hsk23 B2/B3. */
  check("zhVocab co 271 bo (SUA 31/10 dot expand12: 187 + 41 bo; SUA 02/11 dot (e1): +9 bo; SUA 03/11 dot (e2): +34 bo)", z.length === 271, "got " + z.length);
  check("zhVocab tong 5400 the (SUA 31/10 dot expand12: 3725 + 820; SUA 02/11 dot (e1): +177; SUA 03/11 dot (e2): +678)", z.reduce((a, s) => a + s.cards.length, 0) === 5400);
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
    check("bo ZH " + i + " du 20 the + co hskNote", z[i].cards.length === 20 && typeof z[i].hskNote === "string" && z[i].hskNote.length > 0);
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
      if (t === "le") return;
      if (!TONE.test(t)) pinyinOk = false;
    });
    if (seen.has(c.han)) dup = true;
    seen.add(c.han);
  }));
  check("the ZH du 6 truong han/pinyin/vi/col/ex/exv", fieldsOk);
  check("han deu co chu Han", hanOk);
  check("pinyin du dau thanh (tru X trong X光)", pinyinOk);
  /* SUA 30/10 (dot mo rong): tong 785 the / 639 tu rieng (540 cu + 245 moi - 146 lan lap
     xoan oc tich luy). dup=true o day CHI phan anh xoan oc da ghi, khong phai
     trung moi; trung moi ngoai danh sach se FAIL o test_zh_sets_hsk23 B2/B3/B2b/B3b. */
  check("chuoi ZH tong 5400 the / 3092 tu rieng (SUA 31/10 dot expand12: 1970 + 267 tu moi; SUA 02/11 dot (e1): +177 tu moi, 0 trung kho cu; SUA 03/11 dot (e2): +678 tu moi, 0 trung kho cu)", seen.size === 3092, "got " + seen.size);
}

console.log("\n== C: rao chan chong tinh nang da go ==");
{
  const { html } = loadWindow();
  check("khong co nut Guong rieng tro lai", !html.includes("btnMirror"));
  check("khong co slot Guong o the tu tro lai", !html.includes("vocabMirrorSlot"));
}

console.log("\nTOTAL: " + (total - fails) + "/" + total + " PASS, " + fails + " FAIL");
process.exit(fails ? 1 : 0);
