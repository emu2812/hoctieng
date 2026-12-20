/* Probe: diff GRAMMAR_VIDEOS (+ cac registry video khac) giua nhap v308 va live v307.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules NODE_OPTIONS='--max-old-space-size=2048 --expose-gc' node scratch-v308/probe_video_diff.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
function loadGV(dir) {
  const htmlSrc = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = { open: () => { const r = { result: null, onsuccess: null, onerror: null, onupgradeneeded: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(dir, f), "utf8")).join("\n");
  let err = "";
  try {
    w.eval(fs.readFileSync(path.join(dir, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(dir, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(dir, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 + "\n;window.__GV = (typeof GRAMMAR_VIDEOS !== 'undefined') ? GRAMMAR_VIDEOS : {}; window.__ALL = Object.keys(window).filter(k => /VIDEO|VIDEOS/i.test(k));");
  } catch (e) { err = e.message; }
  return { w, err };
}
const draft = loadGV("/home/hatch/workspace/ielts-rebuild");
const live = loadGV("/home/hatch/workspace/english-web-standalone");
console.log("draft evalErr:", draft.err || "(none)", "| live evalErr:", live.err || "(none)");
const d = draft.w.__GV, l = live.w.__GV;
const dk = Object.keys(d), lk = Object.keys(l);
console.log("GRAMMAR_VIDEOS draft=" + dk.length + " live=" + lk.length);
const added = dk.filter(k => !(k in l));
const removed = lk.filter(k => !(k in d));
const changed = dk.filter(k => (k in l) && JSON.stringify(d[k]) !== JSON.stringify(l[k]));
console.log("ADDED (" + added.length + "):", JSON.stringify(added));
added.forEach(k => console.log("  +", k, JSON.stringify(d[k])));
console.log("REMOVED (" + removed.length + "):", JSON.stringify(removed));
console.log("CHANGED (" + changed.length + "):", JSON.stringify(changed));
changed.forEach(k => console.log("  ~", k, "\n    live:", JSON.stringify(l[k]), "\n    draft:", JSON.stringify(d[k])));
console.log("video-ish globals draft:", JSON.stringify(draft.w.__ALL));
console.log("video-ish globals live:", JSON.stringify(live.w.__ALL));
