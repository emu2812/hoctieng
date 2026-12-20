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
w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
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
check("Kho cu giu nguyen 131 bo / 2652 the", oldSets.length === 131 && oldCards === 2652,
  oldSets.length + " bo / " + oldCards + " the");
check("Tong kho 323 bo / 6492 the (SUA 31/10 dot expand13: 260 + 43 bo Band 7,0)", vocab.length === 323 && oldCards + newCards === 6492,
  vocab.length + " bo / " + (oldCards + newCards) + " the");
check("12 bo spec dung chu de, dung thu tu (SUA 30/10: chi xet 12 bo spec dau, 20 bo dot mo rong dung sau)", JSON.stringify(newSets.slice(0, 12).map(s => s.topic)) === JSON.stringify(EXPECT_TOPICS),
  newSets.slice(0, 12).map(s => s.topic).join(" | "));
check("Moi bo moi dung 20 the", newSets.every(s => s.cards.length === 20),
  newSets.map(s => s.cards.length).join(","));
let fieldsOk = true, fieldsBad = "";
newSets.forEach(s => s.cards.forEach(c => {
  if (!(c.w && c.ipa && c.ipa.startsWith("/") && c.ipa.endsWith("/") && c.vi && c.col && c.col.toLowerCase().includes(c.w.toLowerCase()) && c.ex && c.exv)) { fieldsOk = false; fieldsBad = s.topic + " :: " + JSON.stringify(c); }
}));
check("Moi the moi du w/ipa/vi/col/ex/exv, ipa dang /.../, col chua dung cum goc", fieldsOk, fieldsBad);
const oldW = new Set(); oldSets.forEach(s => s.cards.forEach(c => oldW.add(c.w)));
const newW = []; newSets.forEach(s => s.cards.forEach(c => newW.push(c.w)));
check("Khong trung chuoi w trong dot moi", newW.length === new Set(newW).size,
  newW.filter((x, i) => newW.indexOf(x) !== i).join(","));
check("Khong trung chuoi w voi kho cu", newW.every(x => !oldW.has(x)),
  newW.filter(x => oldW.has(x)).join(","));
check("Bo moi co band (vao dung nhom luyen tap)", newSets.every(s => !!s.band),
  newSets.map(s => s.band).join(","));
console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
