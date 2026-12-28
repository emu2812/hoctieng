// Shared jsdom loader: load content-new.js on top of the full stack (config + content.js
// + index.html inlines + g71_*.js) and return runtime zhVocab (topics in runtime order).
const fs = require("fs");
const { resolveBackupPath } = require("../backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild"; // v306: nap cay that, khong nap shadow-baseline 17/11
const BASE = "/home/hatch/workspace";
/* SUA v274: don 91 tu trung xoa 96 the EN (content.js 1786->1704) — file content-new.js CU (snapshot pre-v230/pre-fill) ap P use/err vao 7 the da xoa ([25,22-25],[26,18-19],[60,19]) se throw "Cannot set properties of undefined (setting 'use')"; guard chi bo qua muc P tro vao the khong ton tai, cac muc khac ap y nhu cu. loadAll chi tra ve zhVocab (P ZH khong co muc stale) nen guard khong anh huong ket qua tra ve. */
function guardP(src) {
  return src.split("P.forEach(function(r){var c=CONTENT.vocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.vocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=CONTENT.zhVocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.zhVocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TC_VOCAB[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=TC_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TP_VOCAB[r[0]].cards[r[1]];c.col=r[2];c.use=r[3];c.err=r[4];});").join("P.forEach(function(r){var s=TP_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.col=r[2];c.use=r[3];c.err=r[4];}});");
}
function loadAll(cnPath, contentJsPath) {
  const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const configSrc = fs.readFileSync(path.join(DIR, "config.js"), "utf8"); // v306: config cay that
  /* SUA v274: content.js mac dinh la ban standalone; ban snapshot CU (pre-v230) can
     content.js TRUOC DEDUP (backup-v274-pre) vi P-block EN cu gan use theo chi so cu —
     standalone da don 96 the trung (v274) nen chi so cu co the vuot pham vi -> throw
     "Cannot set properties of undefined (setting 'use')". */
  const contentSrc = fs.readFileSync(resolveBackupPath(contentJsPath) || path.join(DIR, "content.js"), "utf8") /* GA-fix v321: duong dan backup kep */; // v306: content.js cay that
  const cnSrc = guardP(fs.readFileSync(cnPath, "utf8"));
  const inlines = []; const re = /<script>([\s\S]*?)<\/script>/g; let mm;
  while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
  const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort().map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines.join("\n") + "\n" + g71Src + "\n;window.__C = CONTENT;");
  return w.eval("__C.zhVocab");
}
function loadParsed(cnPath) {
  const { parseZhCards } = require("./zh_parse2.js");
  const lines = fs.readFileSync(cnPath, "utf8").split("\n");
  const zv = loadAll(cnPath);
  return { lines, zv, cards: parseZhCards(lines, zv.map(s => s.topic)) };
}
module.exports = { loadAll, loadParsed };
