// v315 F1: thi thu TOEIC — tranh that P1 (24 cau), P2 sang tieng Anh (110 cau),
// why P2 cung sang tieng Anh (110 cau, bo sung 23/12), +1 nhom don P7 (54->57 cau, 9->10 nhom don), tong m0 200->203 cau. (SUA 23/12 v315 W3-B: W3-B: m0 ve 200 cau — bot 3 cau nhom don P7, P7 57->54, don 32->29, giu 10 nhom don + nhom memo hybrid.)
// Chi do, khong sua noi dung.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v315_f1_mock.js
// tai ~/workspace/ielts-rebuild/ (hoac PROBE_BASE=<cay sandbox>)
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}

function loadWindow(lsState) {
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(lsState));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
    .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n" + g71Src);
  return w;
}
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : ""; }

// dau tieng Viet (ca 'é' trong "café" — regex goc dung de dem truoc dich)
const VI = /[ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠạẢảẤấẦầẨẩẪẫẬậẮắẰằẲẳẴẵẶặẸẹẺẻẼẽẾếỀềỂểỄễỆệỈỉỊịỌọỎỏỐốỒồỔổỖỗỘộỚớỜờỞởỠỡỢợỤụỦủỨứỪừỬửỮữỰựỲỳỴỵỶỷỸỹ]/;

function webpSize(buf) {
  if (buf.length < 30 || buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP") return null;
  const chunk = buf.toString("ascii", 12, 16);
  if (chunk === "VP8X") return { w: (buf[24] | (buf[25] << 8) | (buf[26] << 16)) + 1, h: (buf[27] | (buf[28] << 8) | (buf[29] << 16)) + 1 };
  if (chunk === "VP8 ") return { w: (buf[26] | (buf[27] << 8)) & 0x3fff, h: (buf[28] | (buf[29] << 8)) & 0x3fff };
  if (chunk === "VP8L") return { w: ((buf[21] | (buf[22] << 8)) & 0x3fff) + 1, h: (((buf[22] >> 6) | (buf[23] << 2) | ((buf[24] & 0x0f) << 10)) & 0x3fff) + 1 };
  return null;
}

const w = loadWindow({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] });
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };

// ---------- 1. Part 1: 24 item phuc vu deu co img ----------
const p1Banks = [
  ["TC_MOCK_L", 6], ["TC_MOCK960_L", 6],
  ["TC_MOCK450_L", 3], ["TC_MOCK600_L", 3], ["TC_MOCK750_L", 3],
  ["TC_MOCK200_L", 2], ["TC_MOCK200_L_B", 1],
];
let p1All = [];
p1Banks.forEach(([name, n]) => {
  const arr = get(name).filter(q => q.part === 1);
  check("P1 " + name + ": " + n + " cau", arr.length === n, "got " + arr.length);
  p1All = p1All.concat(arr.map(q => ({ bank: name, q })));
});
check("P1 tong: 24 cau phuc vu", p1All.length === 24, "got " + p1All.length);
check("P1 24/24 co img", p1All.every(x => typeof x.q.img === "string" && x.q.img.length > 0),
  p1All.filter(x => !x.q.img).length + " thieu img");
const imgPaths = p1All.map(x => x.q.img);
check("P1 24 duong dan img phan biet", new Set(imgPaths).size === 24, "distinct=" + new Set(imgPaths).size);
check("P1 img deu trong assets/toeic-part1/ + ten part1-mock-*",
  imgPaths.every(p => p.indexOf("assets/toeic-part1/part1-mock-") === 0));
const imgDir = path.join(DIR, "assets", "toeic-part1");
const oldFiles = fs.readdirSync(imgDir).filter(f => f.endsWith(".webp") && f.indexOf("part1-mock-") !== 0);
check("P1 60 file cu van con", oldFiles.length === 60, "got " + oldFiles.length);
check("P1 tong 84 file webp (60 cu + 24 moi)", fs.readdirSync(imgDir).filter(f => f.endsWith(".webp")).length === 84);
let imgBad = [];
imgPaths.forEach(p => {
  const fp = path.join(DIR, p);
  if (!fs.existsSync(fp)) { imgBad.push(p + " (thieu file)"); return; }
  const buf = fs.readFileSync(fp);
  if (buf.length >= 200000) { imgBad.push(p + " (qua 200KB: " + buf.length + ")"); return; }
  const sz = webpSize(buf);
  if (!sz) { imgBad.push(p + " (khong phai webp hop le)"); return; }
  if (sz.w !== 1024 || sz.h !== 768) imgBad.push(p + " (kich thuoc " + sz.w + "x" + sz.h + ")");
});
check("P1 24 anh: webp hop le, 1024x768, <200KB", imgBad.length === 0, imgBad.join(" | "));

// ---------- 2. Part 2: 110 cau sang tieng Anh ----------
const p2Banks = [
  ["TC_MOCK_L", 25], ["TC_MOCK960_L", 25],
  ["TC_MOCK450_L", 15], ["TC_MOCK600_L", 15], ["TC_MOCK750_L", 15],
  ["TC_MOCK200_L", 8], ["TC_MOCK200_L_B", 7],
];
let p2All = [];
p2Banks.forEach(([name, n]) => {
  const arr = get(name).filter(q => q.part === 2);
  check("P2 " + name + ": " + n + " cau", arr.length === n, "got " + arr.length);
  p2All = p2All.concat(arr);
});
check("P2 tong: 110 cau", p2All.length === 110, "got " + p2All.length);
let viBad = [];
p2All.forEach((q, i) => {
  if (VI.test(q.q)) viBad.push("q#" + i + ": " + q.q);
  (q.o || []).forEach(o => { if (VI.test(o)) viBad.push("o#" + i + ": " + o); });
});
check("P2 dau tieng Viet trong q/o = 0", viBad.length === 0, viBad.slice(0, 5).join(" | "));
let viWhyBad = [];
p2All.forEach((q, i) => {
  if (VI.test(q.why || "")) viWhyBad.push("why#" + i + ": " + q.why);
});
check("P2 dau tieng Viet trong why = 0 (SUA 23/12 v315 F1 bo sung: dich why 110 cau sang tieng Anh)", viWhyBad.length === 0, viWhyBad.slice(0, 5).join(" | "));
check("P2 why bat dau bang 'Answer: '/'Announcement: ' (110/110)",
  p2All.every(q => (q.why || "").indexOf("Answer: ") === 0 || (q.why || "").indexOf("Announcement: ") === 0));
check("P2 q/o khong rong, moi cau 3 lua chon, a trong khoang",
  p2All.every(q => q.q && q.q.length > 0 && q.o && q.o.length === 3 && q.o.every(o => o && o.length > 0) && q.a >= 0 && q.a < 3));
// spot-check ban dich (q khong bi xoay boi rot(); o kiem theo tap hop)
const qs = new Set(p2All.map(q => q.q));
check("P2 spot: 'When does the store open?' co trong bank", qs.has("When does the store open?"));
check("P2 spot: 'What time does the bus leave?' co trong bank", qs.has("What time does the bus leave?"));
check("P2 spot: 'Who is in charge of the project?' co trong bank", qs.has("Who is in charge of the project?"));
const first = p2All.find(q => q.q === "When does the store open?");
check("P2 spot: lua chon cua cau mo cua dung tieng Anh",
  !!first && first.o.indexOf("At 8 a.m. every day.") >= 0 && first.o.indexOf("At 9 a.m. every day.") >= 0 && first.o.indexOf("At 8 p.m.") >= 0,
  first ? JSON.stringify(first.o) : "khong tim thay cau");

// ---------- 3. Part 7: +1 nhom don (m0) ----------
const R = get("TC_MOCK_R");
check("R m0: 100 cau (SUA 23/12 v315 W3-B: 103->100, bot 3 cau P7)", R.length === 100, "got " + R.length);
const p7 = R.filter(q => q.part === 7);
check("P7 m0: 54 cau (SUA 23/12 v315 W3-B: 57->54)", p7.length === 54, "got " + p7.length);
const multi = p7.filter(q => q.setId);
const single = p7.filter(q => !q.setId);
check("P7 m0: 25 cau da van ban", multi.length === 25, "got " + multi.length);
check("P7 m0: 29 cau don (SUA 23/12 v315 W3-B: 32->29)", single.length === 29, "got " + single.length);
check("P7 m0: 10 nhom don (theo passage phan biet)", new Set(single.map(q => q.passage)).size === 10,
  "got " + new Set(single.map(q => q.passage)).size);
const memo = single.filter(q => (q.passage || "").indexOf("New hybrid working schedule") >= 0);
check("P7 nhom moi: dung 3 cau, cung 1 passage", memo.length === 3, "got " + memo.length);
check("P7 nhom moi: moi cau 4 lua chon, a trong khoang, why khong rong",
  memo.length === 3 && memo.every(q => q.o.length === 4 && q.a >= 0 && q.a < 4 && q.why && q.why.length > 0));
check("P7 nhom moi: cau hoi dung dang ETS (muc dich / chi tiet / suy luan hanh dong)",
  memo.some(q => q.q === "What is the main purpose of this memo?")
  && memo.some(q => q.q === "According to the memo, what will employees do on Tuesdays, Wednesdays, and Thursdays?")
  && memo.some(q => q.q === "What must an employee do if they want to work in the office on a Monday?"));
const L = get("TC_MOCK_L");
check("m0 tong: 100 Nghe + 100 Doc = 200 cau (SUA 23/12 v315 W3-B: 203->200)", L.length + R.length === 200, (L.length + R.length));

// ---------- 4. Renderer + intro ----------
check("intro: khong con 'web không có ảnh thật'", (w.eval("tcMockSpec('m0').intro1") || "").indexOf("web không có ảnh thật") < 0);
check("intro m0: 'Part 1 có tranh thật kèm theo mỗi câu'", (w.eval("tcMockSpec('m0').intro1") || "").indexOf("Part 1 có tranh thật kèm theo mỗi câu") >= 0);
check("spec m0: title 200 cau (SUA 23/12 v315 W3-B: 203->200)", w.eval("tcMockSpec('m0').title") === "Thi thử TOEIC chặng 900 — 200 câu");
check("spec m0: intro1 noi 200/100/54 (SUA 23/12 v315 W3-B: 203/103/57->200/100/54)", (w.eval("tcMockSpec('m0').intro1") || "").indexOf("200 câu: 100 câu Nghe") >= 0 && (w.eval("tcMockSpec('m0').intro1") || "").indexOf("100 câu Đọc (Part 5: 30, Part 6: 16, Part 7: 54)") >= 0);
check("spec m960: van 200/100/54 (khong doi)", w.eval("tcMockSpec('m960').title") === "Thi thử TOEIC chặng 960 — đủ 200 câu" && (w.eval("tcMockSpec('m960').intro1") || "").indexOf("100 câu Đọc (Part 5: 30, Part 6: 16, Part 7: 54)") >= 0);
w.eval("tcOpenStep('m0','practice')");
check("mock m0 co nut bat dau", !!w.document.querySelector("#tcMockStart"));
w.document.querySelector("#tcMockStart").click();
const lImgs = [...w.document.querySelectorAll('.tcq[data-qi^="L"] img')];
check("renderer: 6 anh P1 trong phan Nghe (m0)", lImgs.length === 6, "got " + lImgs.length);
check("renderer: src anh chua part1-mock-m0", lImgs.length === 6 && lImgs.every(im => (im.getAttribute("src") || "").indexOf("part1-mock-m0") >= 0));
const rImgs = [...w.document.querySelectorAll('.tcq[data-qi^="R"] img')];
check("renderer: 0 anh trong phan Doc", rImgs.length === 0, "got " + rImgs.length);
check("mock m0: 200 khoi cau hoi (.tcq) (SUA 23/12 v315 W3-B: 203->200)", w.document.querySelectorAll(".tcq").length === 200, "got " + w.document.querySelectorAll(".tcq").length);

console.log("----");
console.log("PASS=" + pass + " FAIL=" + fail);
process.exit(fail ? 1 : 0);
