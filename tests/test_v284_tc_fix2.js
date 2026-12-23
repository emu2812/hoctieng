// test_v284_tc_fix2.js — pins for v284-23 extension (mock 600 + mock 750).
// Loader: same as census probes / test_v284_tc_fix.js (jsdom). Run:
//   TC_DIR=/path/to/draft NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v284_tc_fix2.js
// Expect 0 FAIL on the fix2-applied copy; expect FAILs on pristine v283 draft.
// Every content pin is also run against a mutated in-memory copy and must FAIL there.
// NOTE on mock 450: fix2 does not touch it, so it stays 14/32 on a fix2-only
// copy and becomes 15/32 if apply_v284_tc_fix.py was also applied — the pin
// accepts both (450 is governed by test_v284_tc_fix.js, not by this file).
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
function checkMutation(name, live, predicate, mutate) {
  const real = predicate(live);
  let mutated;
  try { mutated = predicate(mutate()); } catch (e) { mutated = "ERR:" + e.message; }
  check(name + " [real]", real === true, real);
  check(name + " [mutated-fails]", mutated === false, mutated);
}

// ---------- shared data ----------
const m450 = get("TC_MOCK450_R");
const m600 = get("TC_MOCK600_R");
const m750 = get("TC_MOCK750_R");
const mfull = get("TC_MOCK_R");

function p7counts(m) {
  const p7 = m.filter(q => q.part === 7);
  const c = { single: 0, double: 0, triple: 0 };
  p7.forEach(q => { c[q.kind || "single"] = (c[q.kind || "single"] || 0) + 1; });
  return { n: p7.length, ...c, multi: (c.double || 0) + (c.triple || 0) };
}
const c450 = p7counts(m450), c600 = p7counts(m600), c750 = p7counts(m750), cfull = p7counts(mfull);

// ---------- ratios ----------
check("v284-23ext mock600 P7 n=32", c600.n === 32, c600);
check("v284-23ext mock600 multi=15/32 (46.875%)", c600.multi === 15 && c600.single === 17 && c600.double === 12 && c600.triple === 3, c600);
check("v284-23ext mock750 P7 n=32", c750.n === 32, c750);
check("v284-23ext mock750 multi=15/32 (46.875%)", c750.multi === 15 && c750.single === 17 && c750.double === 12 && c750.triple === 3, c750);
check("v284-23ext mock450 untouched by fix2 (14 or 15, fix1 decides)", c450.multi === 14 || c450.multi === 15, c450);
check("v284-23ext full mock still 25/54 (46.3%) (SUA 23/12 v315 W3-B: P7 57->54, bot 3 cau don, multi van 25; SUA 23/12 v315 F1: P7 54->57, +1 nhom don)", cfull.multi === 25 && cfull.n === 54, cfull);

// ---------- converted question: mock 600 annual leave ----------
const conv600 = m600.filter(q => q.part === 7).find(q => (q.q || "").includes("take 5 days of annual leave in August"));
check("v284-23ext 600 converted question exists", !!conv600);
if (conv600) {
  check("v284-23ext 600 kind=double + cross=true", conv600.kind === "double" && conv600.cross === true, { kind: conv600.kind, cross: conv600.cross });
  check("v284-23ext 600 answer unique (a=0, 'November 30' + 'limited')", conv600.a === 0 && (conv600.o[0] || "").includes("November 30") && (conv600.o[0] || "").includes("limited"), conv600.o);
  check("v284-23ext 600 why quotes BOTH texts verbatim",
    (conv600.why || "").includes("Staff must register their annual leave for next year before November 30")
    && (conv600.why || "").includes("Leave in July and August is limited because these are busy months")
    && (conv600.why || "").includes("I would like to take 5 days of annual leave in August"),
    conv600.why);
  check("v284-23ext 600 passage has Text 1 (announcement) + Text 2 (email from Lan)",
    (conv600.passage || "").includes("Text 1 - Announcement: Annual leave")
    && (conv600.passage || "").includes("Text 2 - Email from Lan"),
    (conv600.passage || "").slice(0, 80));
  check("v284-23ext 600 distractors wrong per texts (October 30 + guaranteed; no register; December 30 + not limited)",
    (conv600.o[1] || "").includes("October 30") && (conv600.o[1] || "").includes("definitely approved")
    && (conv600.o[2] || "").includes("No registration is needed")
    && (conv600.o[3] || "").includes("December 30") && (conv600.o[3] || "").includes("not limited"));
  check("v284-23ext 600 correct option needs BOTH texts (Aug plan only in Text 2; deadline+limited only in Text 1)",
    (conv600.passage || "").includes("take 5 days of annual leave in August")
    && (conv600.passage || "").includes("before November 30"));
}
checkMutation("v284-23ext 600 pin is mutation-sensitive (converted answer flipped to 1)", m600,
  (m) => { const q = m.filter(x => x.part === 7).find(x => (x.q || "").includes("take 5 days of annual leave in August")); return !!(q && q.a === 0 && q.kind === "double"); },
  () => { const m2 = JSON.parse(JSON.stringify(m600)); const q = m2.filter(x => x.part === 7).find(x => (x.q || "").includes("take 5 days of annual leave in August")); q.a = 1; return m2; });
checkMutation("v284-23ext 600 pin is mutation-sensitive (deadline number changed 30 -> 29 in why)", m600,
  (m) => { const q = m.filter(x => x.part === 7).find(x => (x.q || "").includes("take 5 days of annual leave in August")); return !!(q && (q.why || "").includes("before November 30")); },
  () => { const m2 = JSON.parse(JSON.stringify(m600)); const q = m2.filter(x => x.part === 7).find(x => (x.q || "").includes("take 5 days of annual leave in August")); q.why = q.why.replace("November 30", "November 29"); return m2; });

// ---------- converted question: mock 750 Delta Foods ----------
const conv750 = m750.filter(q => q.part === 7).find(q => (q.q || "").includes("orders 600 boxes a month"));
check("v284-23ext 750 converted question exists", !!conv750);
if (conv750) {
  check("v284-23ext 750 kind=double + cross=true", conv750.kind === "double" && conv750.cross === true, { kind: conv750.kind, cross: conv750.cross });
  check("v284-23ext 750 answer unique (a=0, '500 boxes' + '12% discount')", conv750.a === 0 && (conv750.o[0] || "").includes("500 boxes") && (conv750.o[0] || "").includes("12% discount"), conv750.o);
  check("v284-23ext 750 why quotes BOTH texts verbatim",
    (conv750.why || "").includes("We offer a 12 percent discount for orders above 500 boxes per month")
    && (conv750.why || "").includes("We would like to order 600 boxes of snacks per month for our 20 stores"),
    conv750.why);
  check("v284-23ext 750 passage has Text 1 (Delta Foods) + Text 2 (reply from Ms. An)",
    (conv750.passage || "").includes("Text 1 - Email from Delta Foods")
    && (conv750.passage || "").includes("Text 2 - Reply from Ms. An"),
    (conv750.passage || "").slice(0, 80));
  check("v284-23ext 750 distractors wrong per texts (1,000-box threshold invented; delivery frequency is true but irrelevant; 20 stores is the offered scope, not a condition)",
    (conv750.o[1] || "").includes("1,000 boxes")
    && (conv750.o[2] || "").includes("twice a week")
    && (conv750.o[3] || "").includes("20 stores"));
  check("v284-23ext 750 arithmetic holds (600 > 500, so discount applies)",
    (conv750.passage || "").includes("600 boxes") && (conv750.passage || "").includes("above 500 boxes"));
}
checkMutation("v284-23ext 750 pin is mutation-sensitive (converted answer flipped to 1)", m750,
  (m) => { const q = m.filter(x => x.part === 7).find(x => (x.q || "").includes("orders 600 boxes a month")); return !!(q && q.a === 0 && q.kind === "double"); },
  () => { const m2 = JSON.parse(JSON.stringify(m750)); const q = m2.filter(x => x.part === 7).find(x => (x.q || "").includes("orders 600 boxes a month")); q.a = 1; return m2; });
checkMutation("v284-23ext 750 pin is mutation-sensitive (threshold number changed 500 -> 700 in why)", m750,
  (m) => { const q = m.filter(x => x.part === 7).find(x => (x.q || "").includes("orders 600 boxes a month")); return !!(q && (q.why || "").includes("above 500 boxes per month")); },
  () => { const m2 = JSON.parse(JSON.stringify(m750)); const q = m2.filter(x => x.part === 7).find(x => (x.q || "").includes("orders 600 boxes a month")); q.why = q.why.replace("above 500 boxes", "above 700 boxes"); return m2; });

// ---------- siblings in each group unchanged (no whole-group conversion) ----------
const sib600 = m600.filter(q => q.part === 7 && ((q.q || "").includes("How many days of annual leave") || (q.q || "").includes("Why is leave in July and August limited")));
check("v284-23ext 600 siblings stay single (2 questions, original passage)",
  sib600.length === 2 && sib600.every(q => (q.kind || "single") === "single" && (q.passage || "").startsWith("Announcement: Annual leave.")),
  sib600.map(q => q.q));
const sib750 = m750.filter(q => q.part === 7 && ((q.q || "").includes("What does Delta Foods propose to supply") || (q.q || "").includes("How often does Delta Foods deliver")));
check("v284-23ext 750 siblings stay single (2 questions, original passage)",
  sib750.length === 2 && sib750.every(q => (q.kind || "single") === "single" && (q.passage || "").startsWith("To: Ms. An. From: Delta Foods.")),
  sib750.map(q => q.q));

// ---------- guards: nothing else moved ----------
check("v284-23ext all P7 options 4 + a in range (600)", m600.filter(q => q.part === 7).every(q => q.o.length === 4 && q.a >= 0 && q.a < 4));
check("v284-23ext all P7 options 4 + a in range (750)", m750.filter(q => q.part === 7).every(q => q.o.length === 4 && q.a >= 0 && q.a < 4));
check("v284-23ext mocks still 60/60/60, full 100 (SUA 23/12 v315 W3-B: full 103->100; SUA 23/12 v315 F1: full 100->103)",
  m450.length === 60 && m600.length === 60 && m750.length === 60 && mfull.length === 100,
  { m450: m450.length, m600: m600.length, m750: m750.length, full: mfull.length });

console.log("----");
console.log("PASS=" + PASS + " FAIL=" + FAIL + (FAIL ? " :: " + fails.join(" | ") : ""));
process.exit(FAIL ? 1 : 0);
