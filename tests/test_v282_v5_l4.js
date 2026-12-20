// v282 V5+L4 (05/12/2026): pin chuyen 6 bo ban do cu idx 130-135 sang MATCH
// + 2 bo diagram labelling Section 4 moi (Band 6,5 xu ly nuoc thai / Band 7,0
// thuy dien) — chi do, khong sua noi dung.
// V5: moi bo 130-135 dung 3 MATCH + 0 cau "On the map" MC + cau 4/5 giu nguyen;
//   dap an MATCH dung theo text (bang chung whyOrig nam trong text), schema
//   dung mau idx 144 (q="Map: A ... . Number N on the map is ___.",
//   o=["A".."G"|"H"], type/newType MATCH, why/whyOrig/whyU7).
// L4: 2 bo moi (tim theo topic; SUA 05/12 v282: tich hop that dat o idx 136/137 — push cuoi o dong 160297 chi toi idx 135 goc, cac bo 136-145 goc nam o push sau; tren ban copy chi co L4 append thi o idx 146/147),
//   Section 4, Band 6,5/7,0, 4 COMP "Step N:" + 1 MC; mock 6.5/7.5 Section 4
//   co >=2 COMP Step/Stage va chon dung bo moi.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v282_v5_l4.js
//   (mac dinh DIR=~/workspace/ielts-rebuild; dat V282_DIR de chay tren ban copy scratch)
// tai ~/workspace/ielts-rebuild/
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.env.V282_DIR || "/home/hatch/workspace/ielts-rebuild";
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
  console.log("LOAD OK (DIR=" + DIR + ")");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const C = w.__C;
const LP = C.listeningPlus;

// ---------- 0. Tong kho ----------
const totalQ = LP.reduce((n, x) => n + (x.questions || []).length, 0);
console.log("Kho listeningPlus:", LP.length, "bo /", totalQ, "cau");
check("kho >= 148 bo / >= 730 cau (ban copy V5+L4: dung 148/730)", LP.length >= 148 && totalQ >= 730, LP.length + "/" + totalQ);
check("file khong con cau 'On the map' MC nao", (cnSrc.match(/"q":"On the map, number/g) || []).length === 0);

// ---------- 1. V5: idx 130-135 ----------
// (so ban do, chi so chu dung, ten dia diem) — khop text tung bo, dung thu tu so trong text.
const V5 = [
  { idx: 130, topic: "A tour of Greenfield College campus",
    places: ["Library", "Science block", "Sports hall", "Cafeteria", "Student centre", "Car park", "Garden"],
    match: [[1, 0, "Library"], [3, 2, "Sports hall"], [5, 4, "Student centre"]],
    q3: "What time does the cafeteria close?", q3ans: "At six in the evening", q4: "Lunch in the cafeteria costs about ___ thousand dong.", q4type: "COMP", q4ans: "forty" },
  { idx: 131, topic: "A visit to the City Museum",
    places: ["Ticket office", "Main hall", "History gallery", "Art gallery", "Gift shop", "Caf\u00e9", "Garden"],
    match: [[1, 0, "Ticket office"], [3, 2, "History gallery"], [5, 4, "Gift shop"]],
    q3: "How much is a ticket for a child?", q3ans: "Twenty thousand dong", q4: "The caf\u00e9 is open until ___ o'clock.", q4type: "COMP", q4ans: "five" },
  { idx: 132, topic: "A walk in Green Lake Park",
    places: ["Visitor centre", "Playground", "Boathouse", "Rose garden", "Caf\u00e9", "Car park", "Picnic area"],
    match: [[2, 1, "Playground"], [4, 3, "Rose garden"], [6, 5, "Car park"]],
    q3: "How much is it to hire a boat for one hour?", q3ans: "Thirty thousand dong", q4: "What can visitors get free at the visitor centre?", q4type: "SA", q4ans: "a free map" },
  { idx: 133, topic: "Finding your way around City Hospital",
    places: ["Reception desk", "Pharmacy", "Waiting room", "X-ray department", "Laboratory", "Caf\u00e9", "Lift"],
    match: [[1, 0, "Reception desk"], [4, 3, "X-ray department"], [7, 6, "Lift"]],
    q3: "Where do patients collect their medicine?", q3ans: "At the pharmacy", q4: "The laboratory is open from seven in the morning to ___ in the afternoon.", q4type: "COMP", q4ans: "five" },
  { idx: 134, topic: "A tour of Riverside Sports Centre",
    places: ["Reception", "Swimming pool", "Gym", "Sports hall", "Tennis court", "Caf\u00e9", "Changing rooms"],
    match: [[2, 1, "Swimming pool"], [3, 2, "Gym"], [5, 4, "Tennis court"]],
    q3: "How much does membership cost a month?", q3ans: "Three hundred thousand dong", q4: "The gym is open from six in the morning to ___ at night.", q4type: "COMP", q4ans: "ten" },
  { idx: 135, topic: "A map of Old Town for new visitors",
    places: ["Bus station", "Post office", "Museum", "Old theatre", "Night market", "Park", "Library", "Hospital"],
    match: [[3, 2, "Museum"], [5, 4, "Night market"], [8, 7, "Hospital"]],
    q3: "When was the old theatre built?", q3ans: "In 1920", q4: "The night market opens at ___ in the evening.", q4type: "COMP", q4ans: "six" },
];
const LETTERS = "ABCDEFGH";
V5.forEach(v => {
  const it = LP[v.idx];
  const tag = "idx " + v.idx + " (" + v.topic + ")";
  check(tag + ": dung topic", it.topic === v.topic, it.topic);
  check(tag + ": dung 5 cau", (it.questions || []).length === 5, (it.questions || []).length);
  check(tag + ": dung 3 MATCH + 0 'On the map' MC",
    it.questions.filter(q => q.type === "MATCH").length === 3 &&
    it.questions.filter(q => (q.q || "").indexOf("On the map") === 0).length === 0,
    it.questions.map(q => q.type + ":" + (q.q || "").slice(0, 30)).join(" | "));
  const mapPrefix = "Map: " + v.places.map((p, i) => LETTERS[i] + " " + p).join(" \u00b7 ") + ". ";
  v.match.forEach(([num, aidx, place], k) => {
    const q = it.questions[k];
    check(tag + " Q" + k + ": MATCH so " + num + " -> " + LETTERS[aidx] + " " + place,
      q.type === "MATCH" && q.newType === "MATCH" && q.a === aidx &&
      q.q === mapPrefix + "Number " + num + " on the map is ___.",
      JSON.stringify({ type: q.type, a: q.a, q: q.q }));
    check(tag + " Q" + k + ": o = A.." + LETTERS[v.places.length - 1],
      JSON.stringify(q.o) === JSON.stringify(LETTERS.slice(0, v.places.length).split("")),
      JSON.stringify(q.o));
    // Bang chung whyOrig phai nam trong text that cua bo (dap an dung theo text).
    const ev = (q.whyOrig || "").replace(/^B\u00e0i nghe: '/, "").replace(/'$/, "");
    check(tag + " Q" + k + ": whyOrig nam trong text",
      ev.length > 10 && (it.text || "").indexOf(ev) !== -1, q.whyOrig);
    check(tag + " Q" + k + ": why ghi dung 'LETTER — Place' + cach lam ban do + whyU7",
      (q.why || "").indexOf("\u201c" + LETTERS[aidx] + " \u2014 " + place + "\u201d") !== -1 &&
      (q.why || "").indexOf("nghe k\u1ef9 m\u00f4 t\u1ea3 v\u1ecb tr\u00ed r\u1ed3i \u0111\u1ed1i chi\u1ebfu v\u1edbi kh\u00f3a b\u1ea3n \u0111\u1ed3 trong \u0111\u1ec1") !== -1 &&
      q.whyU7 === true, q.why);
  });
  check(tag + ": cau 4 (MC) giu nguyen (chi so a doi do xoay runtime — doi chieu bang dap an dung)",
    it.questions[3].type === "MC" && it.questions[3].q === v.q3 &&
    it.questions[3].o[it.questions[3].a] === v.q3ans,
    JSON.stringify(it.questions[3]));
  check(tag + ": cau 5 (" + v.q4type + ") giu nguyen",
    it.questions[4].type === v.q4type && it.questions[4].q === v.q4 &&
    (it.questions[4].answer || it.questions[4].a) === v.q4ans,
    JSON.stringify(it.questions[4]));
});
// Mau 144/145 khong doi (doi chieu schema) — SUA 05/12 v282: tich hop chen 10 bo o idx 136 nen mau goc dich sang idx 154/155.
[154, 155].forEach(i => {
  const it = LP[i];
  check("mau idx " + i + ": van 3 MATCH + 1 MC + 1 COMP",
    it.questions.filter(q => q.type === "MATCH").length === 3 &&
    it.questions.filter(q => q.type === "MC").length === 1 &&
    it.questions.filter(q => q.type === "COMP").length === 1,
    it.questions.map(q => q.type).join(","));
});

// ---------- 2. L4: 2 bo diagram moi ----------
function findByTopic(topic) {
  let found = -1;
  LP.forEach((x, i) => { if (x.topic === topic) found = i; });
  return found;
}
const L4 = [
  { topic: "Ho\u00e0n th\u00e0nh s\u01a1 \u0111\u1ed3 quy tr\u00ecnh x\u1eed l\u00fd n\u01b0\u1edbc th\u1ea3i", band: "Band 6,5",
    answers: ["screens", "bottom", "bacteria", "top"],
    mcQ: "At the end of the process, the clean water is ___.",
    mcCorrect: "released into the river",
    mcOpts: ["released into the river", "sent back to the screens", "mixed with sand", "pumped into people's homes"],
    textBits: ["flows through screens", "sink to the bottom", "bacteria", "settling tanks", "disinfected with chlorine"] },
  { topic: "Ho\u00e0n th\u00e0nh s\u01a1 \u0111\u1ed3 c\u00e1ch nh\u00e0 m\u00e1y th\u1ee7y \u0111i\u1ec7n s\u1ea3n xu\u1ea5t \u0111i\u1ec7n", band: "Band 7,0",
    answers: ["reservoir", "penstocks", "turbines", "generator"],
    mcQ: "What happens to the electricity after it leaves the generators?",
    mcCorrect: "It goes through transformers and then along power lines",
    mcOpts: ["It is stored in the reservoir behind the dam", "It goes through transformers and then along power lines", "It flows back into the river below the dam", "It is used only inside the power station"],
    textBits: ["stored in a reservoir", "penstocks", "turns them", "generator", "transformers increase the voltage"] },
];
L4.forEach(d => {
  const i = findByTopic(d.topic);
  const tag = "L4 " + d.band + " (" + d.topic + ")";
  check(tag + ": tim thay trong kho", i !== -1, "idx=" + i);
  if (i === -1) return;
  const it = LP[i];
  check(tag + ": Section 4 + dung band", it.section === "Section 4" && it.band === d.band, it.section + " / " + it.band);
  check(tag + ": dung 5 cau", (it.questions || []).length === 5, (it.questions || []).length);
  d.answers.forEach((ans, k) => {
    const q = it.questions[k];
    check(tag + " Q" + k + ": COMP Step " + (k + 1) + " -> '" + ans + "'",
      q.type === "COMP" && q.answer === ans && new RegExp("^Step " + (k + 1) + ": ").test(q.q || ""),
      JSON.stringify(q));
    check(tag + " Q" + k + ": why/whyOrig/whyU7 day du",
      !!q.why && !!q.whyOrig && q.whyU7 === true &&
      (q.why || "").indexOf("\u201c" + ans + "\u201d") !== -1, q.why);
  });
  const mq = it.questions[4];
  // MC bi xoay vong lua chon o runtime (IIFE ~198519) nen KHONG doi chieu chi
  // so a / thu tu o — doi chieu bang dap an dung (noi dung) + tap lua chon.
  check(tag + " Q4: MC dung dap an (theo noi dung, chong xoay runtime)",
    mq.type === "MC" && mq.newType === "MC" && mq.q === d.mcQ && mq.o.length === 4 &&
    mq.o[mq.a] === d.mcCorrect && mq.whyU7 === true &&
    JSON.stringify(mq.o.slice().sort()) === JSON.stringify(d.mcOpts.slice().sort()),
    JSON.stringify(mq));
  check(tag + ": text mo ta du 5 buoc + translation + 5 phrases",
    d.textBits.every(b => (it.text || "").indexOf(b) !== -1) &&
    (it.translation || "").length > 50 && (it.phrases || []).length === 5,
    "textBits missing: " + d.textBits.filter(b => (it.text || "").indexOf(b) === -1).join(", "));
  // Dap an COMP phai xuat hien trong text (dien dung tu trong doan nghe).
  d.answers.forEach(ans => {
    check(tag + ": dap an '" + ans + "' co trong text", (it.text || "").toLowerCase().indexOf(ans.toLowerCase()) !== -1);
  });
});
// Tren ban copy chi co L4 append (148 bo): 2 bo moi phai o dung idx 146/147.
// SUA 05/12 v282: nhap tich hop that (156 bo) dat 2 bo moi o idx 136/137.
if (LP.length === 148) {
  check("ban copy 148 bo: idx 146 la bo Band 6,5 moi", LP[146].topic === L4[0].topic, LP[146].topic);
  check("ban copy 148 bo: idx 147 la bo Band 7,0 moi", LP[147].topic === L4[1].topic, LP[147].topic);
} else if (LP.length === 156) {
  check("nhap tich hop 156 bo: idx 136 la bo Band 6,5 moi", LP[136].topic === L4[0].topic, LP[136].topic);
  check("nhap tich hop 156 bo: idx 137 la bo Band 7,0 moi", LP[137].topic === L4[1].topic, LP[137].topic);
} else {
  console.log("INFO: kho co " + LP.length + " bo — bo qua assert idx, kiem theo topic.");
}
// Mau 142/143 khong doi (SUA 05/12 v282: tich hop chen 10 bo o idx 136 nen mau cu dich sang idx 152/153).
check("mau idx 152 (goc 142): van 5 COMP Step", LP[152].questions.filter(q => q.type === "COMP").length === 5);
check("mau idx 153 (goc 143): van 5 COMP Stage", LP[153].questions.filter(q => q.type === "COMP").length === 5);

// ---------- 3. Mock: Section 4 moc 6.5 / 7.5 co diagram COMP ----------
["6.5", "7.5"].forEach(m => {
  const run = get("buildMockRun('" + m + "')");
  const s4 = run.listen.groups.filter(g => (g.item.section || "") === "Section 4");
  let stepCOMP = 0;
  run.listen.groups.forEach(g => (g.questions || []).forEach(q => {
    if (q.type === "COMP" && /^(Step|Stage)\b/i.test(q.q || "")) stepCOMP++;
  }));
  const wantTopic = m === "6.5" ? L4[0].topic : L4[1].topic;
  check("mock " + m + ": Nghe du 40 cau", run.listen.n === 40, "got " + run.listen.n);
  check("mock " + m + ": Section 4 co >=2 COMP Step/Stage (bo diagram moi)",
    stepCOMP >= 2, "got " + stepCOMP);
  check("mock " + m + ": Section 4 chon dung bo diagram " + (m === "6.5" ? "Band 6,5" : "Band 7,0"),
    s4.some(g => g.item.topic === wantTopic),
    "S4 groups: " + s4.map(g => g.item.band + " " + g.item.topic).join(" | "));
});

console.log("TOTAL:", total, "FAIL:", fails);
process.exit(fails ? 1 : 0);
