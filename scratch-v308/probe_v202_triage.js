/* Probe triage v202: (1) doi chieu the [0] bo "Chao hoi va gioi thieu" live vs snapshot pre-v202;
   (2) phan tach EN doi-ipa 10.603: the o bo moi (khong co trong snapshot) vs the doi ipa that o bo khop.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules NODE_OPTIONS='--max-old-space-size=2048 --expose-gc' node scratch-v308/probe_v202_triage.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.indexedDB = { open: () => { const r = { result: null, onsuccess: null, onerror: null, onupgradeneeded: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
w.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 + "\n;window.__CONTENT = CONTENT;");
const C = w.__CONTENT;
const pre = JSON.parse(fs.readFileSync(path.join(DIR, "v202_pre_en.json"), "utf8"));
function setKey(s) { return (s.topic || "") + "|" + (s.band || ""); }
const byKey = {};
pre.forEach(s => { byKey[setKey(s)] = s; });

// (1) bo Chao hoi
const liveGreet = C.vocab.find(s => (s.topic || "") === "Chào hỏi và giới thiệu");
console.log("live greet set idx:", C.vocab.indexOf(liveGreet), "band:", JSON.stringify(liveGreet && liveGreet.band), "cards:", liveGreet && liveGreet.cards.length);
console.log("live greet [0]:", JSON.stringify(liveGreet && liveGreet.cards[0]));
const preGreet = byKey[setKey(liveGreet)];
console.log("snapshot co key", JSON.stringify(setKey(liveGreet)), "?", !!preGreet);
if (preGreet) console.log("pre greet [0]:", JSON.stringify(preGreet.cards[0]));
// snapshot co bo "Tu vung lop hoc dau tien" khong?
const preOld24 = pre.find(s => (s.topic || "").indexOf("lớp học đầu tiên") >= 0);
console.log("snapshot bo lop-hoc-dau-tien:", preOld24 ? JSON.stringify(setKey(preOld24)) + " cards=" + preOld24.cards.length + " [0]=" + JSON.stringify(preOld24.cards[0]) : "KHONG CO");
// live bo 422?
console.log("live [422]:", JSON.stringify(C.vocab[422] && setKey(C.vocab[422])), "cards:", C.vocab[422] && C.vocab[422].cards.length, "[0]:", JSON.stringify(C.vocab[422] && C.vocab[422].cards[0]));

// (2) phan tach doi-ipa EN
let newSetCards = 0, newSetCount = 0, changedInMatched = 0;
const changedSets = [];
C.vocab.forEach((s, i) => {
  const pb = byKey[setKey(s)];
  if (!pb) { newSetCards += (s.cards || []).length; newSetCount++; return; }
  let n = 0;
  (s.cards || []).forEach((c, j) => {
    if (JSON.stringify(c.ipa) !== JSON.stringify(pb.cards && pb.cards[j] ? pb.cards[j].ipa : undefined)) n++;
  });
  if (n) changedSets.push({ key: setKey(s), idx: i, live: (s.cards || []).length, pre: (pb.cards || []).length, changed: n });
  changedInMatched += n;
});
console.log("EN doi-ipa: bo moi (khong co trong snapshot):", newSetCount, "bo,", newSetCards, "the; doi ipa that o bo khop:", changedInMatched, "; tong:", newSetCards + changedInMatched);
// cac bo khop co so the doi ipa lon (>20) — co the la bo doi ten/doan them the
changedSets.sort((a, b) => b.changed - a.changed);
console.log("Top bo khop doi-ipa nhieu:");
changedSets.slice(0, 15).forEach(s => console.log("  ", JSON.stringify(s)));
// cac bo moi (khong co trong snapshot): liet ke 15 bo dau theo thu tu live
const newSets = [];
C.vocab.forEach((s, i) => { if (!byKey[setKey(s)]) newSets.push({ idx: i, key: setKey(s), cards: (s.cards || []).length }); });
console.log("Bo moi (khong co trong snapshot):", newSets.length, "bo");
newSets.slice(0, 40).forEach(s => console.log("  ", JSON.stringify(s)));
