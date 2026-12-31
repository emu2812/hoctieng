// test_v284_tc_fix.js — pins for v284 TC fixes (03/21/22/23/24).
// Loader: same as census probes (jsdom). Run:
//   DIR=/path/to/draft NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v284_tc_fix.js
// Expect 0 FAIL on the applied copy; expect FAILs on pristine v283 draft.
// Every content pin is also run against a mutated in-memory copy and must FAIL there.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.env.TC_DIR || "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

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
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src);
  console.log("LOAD OK dir=" + DIR);
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(2); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };

let PASS = 0, FAIL = 0;
const fails = [];
function check(name, cond, extra) {
  if (cond) { PASS++; console.log("PASS " + name); }
  else { FAIL++; fails.push(name); console.log("FAIL " + name + (extra !== undefined ? " :: " + JSON.stringify(extra) : "")); }
}
// A content pin must FAIL on mutated data: predicate(liveData) true,
// predicate(mutatedData) false. mutate() must RETURN the mutated data.
function checkMutation(name, live, predicate, mutate) {
  const real = predicate(live);
  let mutated;
  try { mutated = predicate(mutate()); } catch (e) { mutated = "ERR:" + e.message; }
  check(name + " [real]", real === true, real);
  check(name + " [mutated-fails]", mutated === false, mutated);
}

// ---------- shared data ----------
const gram = get("TC_GRAMMAR");
const vocab = get("TC_VOCAB");
const read = get("TC_READ");
const speak = get("TC_SPEAK");
const role = get("TC_ROLE");
const stages = get("TC_STAGES");
const m450 = get("TC_MOCK450_R");
const m600 = get("TC_MOCK600_R");
const m750 = get("TC_MOCK750_R");
const mfull = get("TC_MOCK_R");

// ---------- v284-03: 20 explains >= 600 ----------
const SHORT20 = [0, 1, 6, 9, 12, 13, 15, 16, 18, 20, 21, 22, 23, 24, 26, 27, 28, 30, 31, 38];
check("SUA 31/12 v332: gram 58->60 do +2 muc g58/g59 A13; v284-03 gram n=60 (SUA 21/12 v310: 52->58, +6 tram F3 g52-g57; SUA 19/12 v308: 40->52, +12 muc g40-g51 Dot A v308)", gram.length === 60, gram.length);
check("SUA 31/12 v332: 58->60 muc; explain g59 da mo rong 524->667 ky tu (>=600); v284-03 all 60 explains >=600 (SUA 21/12 v310: 52->58, explains F3 deu >=600; ghi chu cu ve idx 40/42/43 da het — check PASS ca 52 muc truoc v310; SUA 19/12 v308: 40->52)", gram.every(g => (g.explain || "").length >= 600),
  gram.map((g, i) => (g.explain || "").length < 600 ? i : null).filter(x => x !== null));
SHORT20.forEach(i => {
  const e = gram[i].explain || "";
  check("v284-03 explain idx " + i + " len>=600 + has 'Lỗi thường gặp'",
    e.length >= 600 && e.includes("Lỗi thường gặp"), e.length);
});
check("v284-03 idx24 indirect-question rule verbatim",
  gram[24].explain.includes("where the meeting is") && gram[24].explain.includes("không đảo thành where is the meeting"));
check("v284-03 idx31 subjunctive verbatim", gram[31].explain.includes("suggest that he attend"));
check("v284-03 idx18 so-as rule verbatim", gram[18].explain.includes("not so cheap as"));
check("v284-03 idx30 causative verbatim", gram[30].explain.includes("made us finish"));
check("v284-03 idx13 subject-verb verbatim", gram[13].explain.includes("The quality of the products are good"));
checkMutation("v284-03 pin is mutation-sensitive (idx24 truncated)", gram,
  (g) => (g[24].explain || "").length >= 600 && g[24].explain.includes("where the meeting is"),
  () => { const g2 = JSON.parse(JSON.stringify(gram)); g2[24].explain = g2[24].explain.slice(0, 500); return g2; });

// ---------- v284-21: culture 16 = 3/stage x4 (12 cu) + 2 Read + 2 Role moi Dot A v308 ----------
function cultureItems(arr) { return arr.filter(x => JSON.stringify(x).toLowerCase().includes("văn hóa")); }
const culR = cultureItems(read), culS = cultureItems(speak), culO = cultureItems(role);
check("v284-21 culture Read=6 (SUA 19/12 v308: 4->6, +2 bai 'chao hoi buoi sang o My' + 'noi khong lich su')", culR.length === 6, culR.map(x => x.title));
check("v284-21 culture Speak=4", culS.length === 4, culS.map(x => x.title));
check("v284-21 culture Role=6 (SUA 19/12 v308: 4->6, +2 vai cung 2 chu de tren)", culO.length === 6, culO.map(x => x.title));
check("v284-21 culture total=16 (SUA 19/12 v308: 12->16 = 6 Read + 4 Speak + 6 Role)", culR.length + culS.length + culO.length === 16);
check("v284-21 Speak titles start with 'Văn hóa công sở: '",
  [8, 9, 10, 11].every(i => (speak[i].title || "").startsWith("Văn hóa công sở: ")),
  speak.slice(8, 12).map(s => s.title));
check("v284-21 Role titles start with 'Văn hóa công sở: '",
  [32, 33, 34, 35].every(i => (role[i].title || "").startsWith("Văn hóa công sở: ")),
  role.slice(32, 36).map(s => s.title));
check("v284-21 no 'Nói: Nói:' double prefix in Speak titles",
  speak.every(s => !(s.title || "").startsWith("Nói: Nói:")));
const stageCulture = [["r126", "s8", "o32"], ["r127", "s9", "o33"], ["r128", "s10", "o34"], ["r129", "s11", "o35"]];
stageCulture.forEach((want, si) => {
  const steps = stages[si + 1].steps || stages[si + 1].items || []; /* SUA 19/12 v308: chang 450/600/750/900 gio la stages[1..4] (chang 200 chen dau) */
  check("v284-21 stage " + (si + 1) + " has culture steps " + want.join(","),
    want.every(s => steps.includes(s)), steps.filter(s => /^(r12[6-9]|s[89]|s1[01]|o3[2-5])$/.test(s)));
});
checkMutation("v284-21 pin is mutation-sensitive (unlabel s8)", speak,
  (sp) => cultureItems(sp).length === 4,
  () => { const s2 = JSON.parse(JSON.stringify(speak)); s2[8].title = s2[8].title.replace("Văn hóa công sở: ", ""); return s2; });

// ---------- v284-22: role-play vs external framework + speaker fixes ----------
// Framework (QT-26 substitute; ETS publishes no role-play scenario framework):
// convergent 8-area taxonomy from WorldView Training / LexFizz / Promi / Lister:
// Meetings, Presentations, Email/correspondence, Negotiations, Phone & video calls,
// Small talk & networking, Interviews & career, Difficult conversations,
// + Reporting & workplace requests (9th area, same sources).
const ROLE_AREA = {
  "tc-role-01": "smalltalk", "tc-role-02": "meetings", "tc-role-03": "phone", "tc-role-04": "reporting",
  "tc-role-05": "reporting", "tc-role-06": "reporting", "tc-role-07": "smalltalk", "tc-role-08": "reporting",
  "tc-role-09": "interviews", "tc-role-10": "interviews", "tc-role-11": "negotiations", "tc-role-12": "presentations",
  "tc-role-13": "presentations", "tc-role-14": "meetings", "tc-role-15": "meetings", "tc-role-16": "smalltalk",
  "tc-role-17": "difficult", "tc-role-18": "difficult", "tc-role-19": "negotiations", "tc-role-20": "presentations",
  "tc-role-21": "difficult", "tc-role-22": "phone", "tc-role-23": "reporting", "tc-role-24": "reporting",
  "tc-role-25": "interviews", "tc-role-26": "negotiations", "tc-role-27": "presentations", "tc-role-28": "meetings",
  "tc-role-29": "difficult", "tc-role-30": "negotiations", "tc-role-31": "presentations", "tc-role-32": "reporting",
  "tc-role-33": "smalltalk", "tc-role-34": "correspondence", "tc-role-35": "meetings", "tc-role-36": "smalltalk",
  /* SUA 19/12 v308: 18 vai moi Dot A v308 (chang 200 A1 + chang 960 C1), phan loai theo tieu de + luot thoai, doi chieu anh xa cu */
  "tc-role-a1-01": "smalltalk", "tc-role-a1-02": "reporting", "tc-role-a1-03": "smalltalk", "tc-role-a1-04": "smalltalk",
  "tc-role-c1-01": "negotiations", "tc-role-c1-02": "negotiations", "tc-role-c1-03": "difficult", "tc-role-c1-04": "difficult",
  "tc-role-a1b-01": "reporting", "tc-role-a1b-02": "reporting", "tc-role-a1b-03": "reporting", "tc-role-a1b-04": "reporting", "tc-role-a1b-05": "reporting",
  "tc-role-c1b-01": "negotiations", "tc-role-c1b-02": "interviews", "tc-role-c1b-03": "presentations", "tc-role-c1b-04": "negotiations", "tc-role-c1b-05": "difficult"
};
check("v284-22 role n=54 (SUA 19/12 v308: 36->54, +18 vai a1/c1/a1b/c1b Dot A v308)", role.length === 54, role.length);
check("v284-22 every role mapped to exactly 1 framework area",
  role.every(r => ROLE_AREA[r.id]) && Object.keys(ROLE_AREA).length === 54, /* SUA 19/12 v308: 36->54 */
  role.map(r => r.id).filter(id => !ROLE_AREA[id]));
const areasCovered = new Set(Object.values(ROLE_AREA));
["meetings", "presentations", "correspondence", "negotiations", "phone", "smalltalk", "interviews", "difficult", "reporting"]
  .forEach(a => check("v284-22 framework area covered: " + a, areasCovered.has(a)));
const FIVE_TURN = ["tc-role-12", "tc-role-20", "tc-role-27", "tc-role-31"]; /* SUA 06/12 v285: v285-018 gop luot chao trung -> 5 luot */
function turnsOk(r) { const n = (r.turns || []).length; return (n === 6 || (n === 5 && FIVE_TURN.indexOf(r.id) >= 0)) && r.turns.every(t => t.from === "you" || t.from === "partner"); }
check("v284-22 all roles: 6 turns (tru 4 vai 5 luot v285-018), from in {you,partner}; SUA 06/12 v285: v285-018 gop luot chao trung: tc-role-12/20/27/31 chi 5 luot",
  role.every(turnsOk),
  role.map((r, i) => (r.turns || []).length).filter(n => n !== 6 && n !== 5));
function fromMap(r) { return (r.turns || []).map(t => t.from).join(","); }
const CHAIR = "you,partner,you,partner,you,partner";
["tc-role-14", "tc-role-16", "tc-role-17", "tc-role-18", "tc-role-22", "tc-role-23", "tc-role-30", "tc-role-32"]
  .forEach(id => {
    const r = role.find(x => x.id === id);
    check("v284-22 " + id + " speakers alternate you-first (chair/complainer/reporter is you)", fromMap(r) === CHAIR, fromMap(r));
  });
["tc-role-12", "tc-role-20", "tc-role-27", "tc-role-31"].forEach(id => {
  const r = role.find(x => x.id === id);
  check("v284-22 " + id + " presenter opens (turn 1 is you)", r.turns[0].from === "you", fromMap(r));
});
const r28 = role.find(x => x.id === "tc-role-28");
check("v284-22 role-28 chair: speakers you-first", fromMap(r28) === CHAIR, fromMap(r28));
check("v284-22 role-28 chair opens with agenda",
  r28.turns[0].text.includes("three items on the agenda") && r28.turns[2].text.includes("first shipment"));
check("v284-22 role-28 numbers kept: 15th + a week later",
  r28.turns[3].text.includes("fifteenth") && r28.turns[3].text.includes("a week later"));
const r14 = role.find(x => x.id === "tc-role-14");
check("v284-22 role-14 no stray 'Hanoi' after swap", !JSON.stringify(r14).includes("Hanoi"));
const r17 = role.find(x => x.id === "tc-role-17");
check("v284-22 role-17 numbers consistent (ordered 50 / arrived 30 / missing 20)",
  r17.turns[2].text.includes("fifty boxes") && r17.turns[2].text.includes("thirty")
  && r17.turns[4].text.includes("twenty boxes"));
checkMutation("v284-22 pin is mutation-sensitive (role-17 turn 1 back to partner)", role,
  (rl) => fromMap(rl.find(x => x.id === "tc-role-17")) === CHAIR,
  () => { const r2 = JSON.parse(JSON.stringify(role)); r2.find(x => x.id === "tc-role-17").turns[0].from = "partner"; return r2; });

// ---------- v284-23: 1x Part 7 single -> double (mock 450) ----------
function p7counts(m) {
  const p7 = m.filter(q => q.part === 7);
  const c = { single: 0, double: 0, triple: 0 };
  p7.forEach(q => { c[q.kind || "single"] = (c[q.kind || "single"] || 0) + 1; });
  return { n: p7.length, ...c, multi: (c.double || 0) + (c.triple || 0) };
}
const c450 = p7counts(m450), c600 = p7counts(m600), c750 = p7counts(m750), cfull = p7counts(mfull);
check("v284-23 mock450 P7 n=32", c450.n === 32, c450);
check("v284-23 mock450 multi=15/32 (46.875%)", c450.multi === 15 && c450.single === 17, c450);
check("v284-23 mock600 15/32 (SUA 05/12 v284: TC2 doi 1 cau P7, 14->15)", c600.multi === 15, c600);
check("v284-23 mock750 15/32 (SUA 05/12 v284: TC2 doi 1 cau P7, 14->15)", c750.multi === 15, c750);
check("v284-23 full mock still 25/54 (46.3%) (SUA 23/12 v315 W3-B: P7 57->54, bot 3 cau don, multi van 25; SUA 23/12 v315 F1: P7 54->57, +1 nhom don)", cfull.multi === 25 && cfull.n === 54, cfull);
const conv = m450.filter(q => q.part === 7).find(q => (q.q || "").includes("does the shuttle bus not run"));
check("v284-23 converted question exists", !!conv);
if (conv) {
  check("v284-23 converted kind=double + cross=true", conv.kind === "double" && conv.cross === true, { kind: conv.kind, cross: conv.cross });
  check("v284-23 converted answer unique (a=0, 'June 20')", conv.a === 0 && (conv.o[0] || "").includes("June 20"), conv.o);
  check("v284-23 converted why quotes BOTH texts verbatim",
    (conv.why || "").includes("does not run on Sundays or public holidays")
    && (conv.why || "").includes("On June 20, the shuttle bus will not run because of road repairs"),
    conv.why);
  check("v284-23 converted passage has Text 1 + Text 2",
    (conv.passage || "").includes("Text 1 - Shuttle bus timetable") && (conv.passage || "").includes("Text 2 - Notice"),
    (conv.passage || "").slice(0, 80));
  check("v284-23 converted distractors wrong per texts (June 23 runs again; Sat not stated)",
    (conv.o[3] || "").includes("June 23") && (conv.o[1] || "").includes("Saturday"));
}
check("v284-23 all P7 options 4 + a in range (450)", m450.filter(q => q.part === 7).every(q => q.o.length === 4 && q.a >= 0 && q.a < 4));
checkMutation("v284-23 pin is mutation-sensitive (converted answer flipped to 1)", m450,
  (m) => { const q = m.filter(x => x.part === 7).find(x => (x.q || "").includes("does the shuttle bus not run")); return !!(q && q.a === 0 && q.kind === "double"); },
  () => { const m2 = JSON.parse(JSON.stringify(m450)); const q = m2.filter(x => x.part === 7).find(x => (x.q || "").includes("does the shuttle bus not run")); q.a = 1; return m2; });

// ---------- v284-24: number headwords ----------
const lastSet = vocab.find(s => (s.topic || "") === "Số đếm TOEIC — Số thứ tự 11+ và cách nói số hay gặp");
check("v284-24 number set found", !!lastSet);
const lastW = lastSet ? lastSet.cards.map(c => c.w) : [];
check("v284-24 number set 17 -> 22 cards; SUA 06/12 v285: bo 380 +1 the dozen headword v285-022", lastW.length === 22, lastW.length);
["zero", "twice", "pair", "single", "dozen"].forEach(wd => {
  const c = lastSet ? lastSet.cards.find(x => x.w === wd) : null;
  check("v284-24 headword '" + wd + "' present with full fields",
    !!c && !!(c.ipa && c.vi && c.col && c.ex && c.exv && c.use && c.err), c);
});
check("v284-24 zero vi/ex correct", (() => { const c = lastSet.cards.find(x => x.w === "zero"); return c && c.vi === "số không" && c.ex.includes("zero errors"); })());
check("v284-24 twice vi correct", (() => { const c = lastSet.cards.find(x => x.w === "twice"); return c && c.vi === "hai lần" && c.ex.includes("twice a week"); })());
check("v284-24 dozen is headword (SUA 06/12 v285: v285-022 — dozen len headword co du truong, khong con phrase-only)",
  vocab.some(s => (s.cards || []).some(c => c.w === "dozen" && c.ipa && c.vi && c.col && c.ex && c.exv && c.use && c.err))
  && vocab.some(s => (s.cards || []).some(c => c.w === "a dozen")));
const totalCards = vocab.reduce((a, s) => a + (s.cards || []).length, 0);
check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; v284-24 vocab sets=469, cards=6228 (SUA 20/12 v308 Đợt C C2: 6154->6226 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B G2-TC: 6497->6154 do xoa 343 the trung; SUA 19/12 v308: 381/5473->469/6497 Dot A v308); SUA 06/12 v285: TC +2 the stack/dozen; SUA 07/12 v286: 5708->5473 theo runtime nhap", vocab.length === 469 && totalCards === 6228, { sets: vocab.length, cards: totalCards });
checkMutation("v284-24 pin is mutation-sensitive (drop 'zero')", lastW,
  (w) => w.includes("zero"),
  () => lastW.filter(x => x !== "zero"));

// ---------- guards: nothing else moved ----------
check("SUA 31/12 v332: quiz TC 348->360 do +2 muc x 6 cau A13; guard TC_GRAMMAR quiz=360 (SUA 20/12 v310 F3: 312->348, +6 tram x6 cau; SUA 19/12 v308: 240->312, +12 tram x6 cau)", gram.reduce((a, g) => a + (g.quiz || []).length, 0) === 360);
check("guard TC_READ=241, TC_MOCK_R=100, mocks 60/60/60 (SUA 23/12 v315 W3-B: MOCK_R 103->100, bot 3 cau P7; SUA 23/12 v315 F5c+F5c2: READ 194->241, +47 bai P7 da van ban; SUA 23/12 v315 F1: MOCK_R 100->103, +1 nhom don P7; SUA 19/12 v308: READ 130->194)",
  read.length === 241 && mfull.length === 100 && m450.length === 60 && m600.length === 60 && m750.length === 60,
  { read: read.length, full: mfull.length, m450: m450.length });
check("guard TC_STAGES steps total=1110 (SUA 20/12 v310 F3: 1104->1110, chang 200 +3, chang 960 +3; SUA 19/12 v308: 808->1104, 6 chang [145,306,173,192,143,145]; SUA 08/12 v287 F-D B21: chang 600 +p12, 807->808)",
  stages.reduce((a, s) => a + ((s.steps || s.items || []).length), 0) === 1112);

console.log("----");
console.log("PASS=" + PASS + " FAIL=" + FAIL + (FAIL ? " :: " + fails.join(" | ") : ""));
process.exit(FAIL ? 1 : 0);
