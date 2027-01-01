// Test SPEC 29/10/2026 (4): mo rong kho tu, 29/10/2026.
// Assert: (1) tong kho = 163 bo / 3292 the (cu 131 bo / 2652 the + 12 bo spec x 20
// the + 20 bo dot mo rong 30/10 x 20 the); (2) 12 bo moi dung chu de + moi bo 20 the, moi the du
// w/ipa/vi/ex/exv, ipa dung dinh dang /.../; (3) khong trung chuoi w trong
// dot moi va khong trung voi 131 bo cu (khoa SRS s<setIdx>:<cardIdx> theo
// chi so bo cu khong doi); (4) cac bo cu giu nguyen so luong.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_spec_vocab.js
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
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
// SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TC = CONTENT;");
const vocab = w.__TC.vocab;
const EXPECT_TOPICS = [
  "Collocation — Công việc và nghề nghiệp", "Collocation — Học tập và giáo dục",
  "Collocation — Sức khỏe và đời sống", "Collocation — Môi trường và thiên nhiên",
  "Collocation — Du lịch và đi lại", "Collocation — Tiền bạc và mua sắm",
  "Phrasal verb — Đời sống hằng ngày", "Phrasal verb — Công việc",
  "Phrasal verb — Học tập và giao tiếp", "Phrasal verb — Du lịch và di chuyển",
  "Phrasal verb — Quan hệ và cảm xúc", "Phrasal verb — Tiền bạc và mua sắm",
];
const oldSets = vocab.slice(0, 131), newSets = vocab.slice(131);
const oldCards = oldSets.reduce((a, s) => a + s.cards.length, 0);
const newCards = newSets.reduce((a, s) => a + s.cards.length, 0);
check("SUA 31/12 v332: kho cu 2662->2665 do +3 the A12 trong 131 bo cu (like bo 24, class bo 97, storybooks bo 107); SUA 25/12 v317 doi chieu: 2661->2662 do +1 the storey bo 130 (CEFR-J v1.6); Kho cu giu nguyen 131 bo / 2665 the (SUA 23/12 v315 F5a: 2.660->2.661 do +1 the recess o bo 53) (SUA 07/12 v286: 2676->2660 do 4b gop/xoa 16 the trong 131 bo cu; SUA 28/11 v266 E11: +120 the trong 12 bo 95-106)", oldSets.length === 131 && oldCards === 2665,
  oldSets.length + " bo / " + oldCards + " the");
check("SUA 01/01 v335: 574->575, 13806->13821 do +1 bo/+15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; SUA 23/12 v315 F5a: 13.784->13.785 do +1 the recess bo 53; Tong kho 574 bo / 13798 the (SUA 23/12 W1-G: 13.783 -> 13.784 do +1 the speciality bo 563; SUA 19/12 v308: 423/8552->574/13783 do Đợt A +151 bộ/+5.231 thẻ từ lõi EN; SUA 15/12 v303 L-08: 422/8532->423/8552 do bo 24 doi thanh bo chao hoi + bo cu doi thanh bo phu 422; SUA 07/12 v286: 8592->8532 do 4b gop 10 cap + xoa 1 ban sao EXPAND4; SUA 05/12 v284: 8579->8590 do +10 the so dem bo 421 + 1 the 'shambles' bo 371; SUA 28/11 v266 E11: +190 the; SUA 31/10 dot expand13: 260 + 43 bo Band 7,0; SUA v213 17/11: +6 bo / +120 the Band 0; SUA v213: 323/6492 -> 329/6612; SUA 20/11 v225: +48 bo/950 the EN C2 moi; SUA 03/12 v276: +44 bo/903 the EN C2 moi); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 06/12 v285: EN +2 the bo 421", vocab.length === 575 && oldCards + newCards === 13821,
  vocab.length + " bo / " + (oldCards + newCards) + " the");
check("12 bo spec dung chu de, dung thu tu (SUA 30/10: chi xet 12 bo spec dau, 20 bo dot mo rong dung sau)", JSON.stringify(newSets.slice(0, 12).map(s => s.topic)) === JSON.stringify(EXPECT_TOPICS),
  newSets.slice(0, 12).map(s => s.topic).join(" | "));
check("Moi bo moi 15-20 the, tru 6 bo Band 0 moi (v213) dung 30 the sau v266 E11 + 151 bo Đợt A v308 30-40 the (Band 2,0/3,0/4,0/5,5, do that: min 30 max 40) (SUA 19/12 v308; SUA 07/12 v286: 20 the -> 15-20 the do 4b gop/xoa the trong 25 bo moi, kich thuoc do duoc 15-19 the) + 44 bo Band 8,5 moi (v276) 10-27 the + bo 'Số đếm bổ sung' dung 32 the sau v284-08 (SUA 05/12 v284: bo 421 20->30 do +10 the so dem; SUA 03/12 v276: 44 bo moi 10-27 the, KHONG dong deu 20; SUA 28/11 v266: 6 bo \"Số đếm 1–20\"/\"Màu sắc\"/\"Gia đình\"/\"Cơ thể\"/\"Đồ ăn và thức uống\"/\"Động vật và ngày trong tuần\" 20 -> 30 the; bo \"Nhà cửa và nơi ở\" da du 20 the); SUA 06/12 v285: bo 421 +2 the billion/one million v285", newSets.every(s => (s.cards.length >= 15 && s.cards.length <= 20) || (s.band === "Band 0" && (s.cards.length === 30 || (s.topic === "Gia đình" && s.cards.length === 31))) /* SUA 31/12 v332: bo Gia dinh (Band 0) 30->31 do +1 the sweet A12 */ || (s.band === "Band 8,5" && s.cards.length >= 10 && s.cards.length <= 27) || (s.topic === "Số đếm bổ sung" && s.cards.length === 32) || ((s.band === "Band 2,0" || s.band === "Band 3,0" || s.band === "Band 4,0" || s.band === "Band 5,5") && s.cards.length >= 30 && s.cards.length <= 40)),
  newSets.map(s => s.cards.length).join(","));
let fieldsOk = true, fieldsBad = "";
// SUA 20/11 v225: col chap nhan bat ky dang nao cua tu goc — tu "X/Y" (My/Anh) chi can 1 dang xuat hien; so nhieu -ies/-s/-es cung duoc (utility->utilities, crony->cronies). Kiem nghiem ngat cu bao sai 30 the v225 dung (ardor/ardour, tantalize/tantalise, utility, crony, maneuver/manoeuvre, mold/mould, armory/armoury...).
function colHasWord(col, w) {
  const c = (col || "").toLowerCase();
  return w.toLowerCase().split("/").some(function(part) {
    if (c.indexOf(part) >= 0) return true;
    if (part.slice(-1) === "y" && c.indexOf(part.slice(0, -1) + "ies") >= 0) return true;
    if (c.indexOf(part + "s") >= 0 || c.indexOf(part + "es") >= 0) return true;
    return false;
  });
}
newSets.forEach(s => s.cards.forEach(c => {
  if (!(c.w && c.ipa && c.ipa.startsWith("/") && c.ipa.endsWith("/") && c.vi && c.col && colHasWord(c.col, c.w) && c.ex && c.exv)) { fieldsOk = false; fieldsBad = s.topic + " :: " + JSON.stringify(c); }
}));
check("Moi the moi du w/ipa/vi/col/ex/exv, ipa dang /.../, col chua dung cum goc", fieldsOk, fieldsBad);
const oldW = new Set(); oldSets.forEach(s => s.cards.forEach(c => oldW.add(c.w)));
const newW = []; newSets.forEach(s => s.cards.forEach(c => newW.push(c.w)));
check("Khong trung chuoi w trong dot moi", newW.length === new Set(newW).size,
  newW.filter((x, i) => newW.indexOf(x) !== i).join(","));
check("SUA 31/12 v332: trung co y them 2 tu A12 — sweet (bo 36 cu + bo 305 moi), class (bo 97 moi + bo 395 cu); Khong trung chuoi w voi kho cu, tru 3 tu 'sweet','class','name' (SUA 15/12 v303 L-08: tu 'name' co o ca bo 24 moi (chao hoi, thuoc 131 bo cu) va bo phu 422 (lop hoc cu, thuoc dot moi) — trung co y, 1 tu duy nhat)", newW.filter(x => oldW.has(x)).join(",") === "sweet,class,name",
  newW.filter(x => oldW.has(x)).join(","));
check("Bo moi co band (vao dung nhom luyen tap), tru bo phu 422 khong gan band theo thiet ke (SUA 15/12 v303 L-08: bo phu khong band -> nhom 'Chưa xếp band' o Luyen tap)", newSets.every(s => !!s.band || s.topic === "Từ vựng lớp học đầu tiên (bổ trợ)"),
  newSets.map(s => s.band).join(","));
console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
