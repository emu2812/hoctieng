const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" + fs.readFileSync(DIR + "/content.js", "utf8") + "\n" + fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
const VN = w.eval("VIDEO_NEW");
["X87J_MStzYM", "F4hCBTSM99U", "qVp_YiFzxTA", "UmTDH5XXTXE", "CBpO0JSrq34"].forEach(id => {
  const hits = VN.filter(v => v.id === id);
  console.log(id, "->", JSON.stringify(hits.map(v => ({ key: v.key, track: v.track, kind: v.kind, title: (v.title || "").slice(0, 60) }))));
});
// baseline v94 keys
const backupSrc = fs.readFileSync("/home/hatch/workspace/backup-v95-pre/content-new.js", "utf8");
const m = backupSrc.match(/var VIDEO_NEW = \[([\s\S]*?)\n\];/);
const oldVN = eval("[" + m[1] + "]");
const oldKeys = new Set(oldVN.map(v => v.key));
console.log("baseline v94 co tp-w12:", oldKeys.has("tp-w12"), "tp-w18:", oldKeys.has("tp-w18"), "tc-w11:", oldKeys.has("tc-w11"));
const added = VN.filter(v => !oldKeys.has(v.key));
console.log("added total:", added.length, "byTrack:", JSON.stringify(added.reduce((a, v) => { a[v.track] = (a[v.track] || 0) + 1; return a; }, {})));
console.log("added tp day:", added.filter(v => v.track === "tp" && v.kind === "day").length, "added tp ent:", added.filter(v => v.track === "tp" && v.kind === "giaitri").length);
console.log("added keys tp:", JSON.stringify(added.filter(v => v.track === "tp").map(v => v.key)));
// GRAMMAR_VIDEOS tcStrategy entries
const gv = w.eval("GRAMMAR_VIDEOS");
["tcStrategy:0", "tcStrategy:1", "tcStrategy:2"].forEach(k => console.log(k, JSON.stringify(gv[k])));
