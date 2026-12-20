/* Probe doc lap: dem so bo / tong the / use+err / col 4 track tren cay nhap v308.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules NODE_OPTIONS='--max-old-space-size=2048 --expose-gc' node scratch-v308/probe_fields_counts.js */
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
let evalErr = "";
try {
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 + "\n;window.__CONTENT = CONTENT; window.__TC = TC_VOCAB; window.__TP = TP_VOCAB;");
} catch (e) { evalErr = e.message; }
console.log("evalErr:", evalErr || "(none)");
const C = w.__CONTENT;
function allCards(v) { const out = []; (Array.isArray(v) ? v : Object.values(v)).forEach(s => { if (Array.isArray(s)) out.push(...s); else if (s && Array.isArray(s.cards)) out.push(...s.cards); else if (s && Array.isArray(s.words)) out.push(...s.words); }); return out; }
function report(label, sets) {
  const cards = allCards(sets);
  const ue = cards.filter(c => c.use && c.err).length;
  const col = cards.filter(c => c.col).length;
  const tip = cards.filter(c => c.tip).length;
  console.log(label, "sets=" + (Array.isArray(sets) ? sets.length : Object.keys(sets).length), "cards=" + cards.length, "use+err=" + ue, "col=" + col, "tip=" + tip);
}
report("EN", C.vocab);
report("ZH", C.zhVocab);
report("TC", w.__TC);
report("TP", w.__TP);
// ZH dot2 (set 23-27) theo portionOf nhu test v198
const { batchPortions, portionOf } = require("../scratch-v230/batch230.js");
let zhDot2 = 0;
[23, 24, 25, 26, 27].forEach(i => { const p = portionOf(C.zhVocab, i); if (p) p.cards.forEach(c => { if (c.use && c.err) zhDot2++; }); });
console.log("ZH dot2 (set 23-27, portionOf) use+err=" + zhDot2);
// EN dot sets v197 [422,69,25,26,95]
let en197 = 0;
[422, 69, 25, 26, 95].forEach(i => { C.vocab[i].cards.forEach(c => { if (c.use && c.err) en197++; }); });
console.log("EN v197 sets [422,69,25,26,95] use+err=" + en197);
