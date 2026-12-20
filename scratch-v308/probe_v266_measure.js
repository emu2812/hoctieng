/* Probe do cac mang ADD Dot A + D2d + D4a (dung literalOf nhu test_v266).
   Chay: node scratch-v308/probe_v266_measure.js */
const fs = require("fs");
const path = require("path");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
function extractLiteral(startIdx) {
  let i = startIdx, depth = 0, inStr = null, esc = false;
  for (; i < cnSrc.length; i++) {
    const ch = cnSrc[i];
    if (inStr) { if (esc) esc = false; else if (ch === "\\") esc = true; else if (ch === inStr) inStr = null; continue; }
    if (ch === '"' || ch === "'") { inStr = ch; continue; }
    if (ch === "[") depth++;
    else if (ch === "]") { depth--; if (depth === 0) return cnSrc.slice(startIdx, i + 1); }
  }
  return null;
}
function literalOf(name) {
  const re = new RegExp("var " + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*=\\s*\\[");
  const m = re.exec(cnSrc);
  if (!m) return null;
  const lit = extractLiteral(m.index + m[0].length - 1);
  if (!lit) return null;
  try { return eval(lit); } catch (e) { return null; }
}
function setsCards(a) { a = a || []; let c = 0; a.forEach(t => { c += (t.cards || []).length; }); return a.length + " bo / " + c + " the"; }
console.log("== TC_VOCAB ADD (Dot A) ==");
["TC_VOCAB_ADD_A1", "TC_VOCAB_ADD_B_A1_1", "TC_VOCAB_ADD_B_A1_2", "TC_VOCAB_ADD_B_C1_1", "TC_VOCAB_ADD_B_C1_2", "TC_VOCAB_ADD_C1"].forEach(n => {
  const a = literalOf(n); console.log(n, ":", a ? setsCards(a) : "KHONG CO");
});
console.log("== D2d ==");
["TC_VOCAB_EXPAND_D14", "TC_VOCAB_EXPAND_V226", "TC_VOCAB_EXPAND_V235", "TC_VOCAB_EXPAND_V236"].forEach(n => {
  const a = literalOf(n); let c = 0; (a || []).forEach(t => { c += (t.cards || []).length; }); console.log(n, ":", (a || []).length, "bo /", c, "the");
});
console.log("== TC_GRAMMAR/LISTEN/READ ADD (Dot A) ==");
["TC_GRAMMAR_ADD_A1", "TC_GRAMMAR_ADD_C1", "TC_LISTEN_ADD_A1", "TC_LISTEN_ADD_B_A1", "TC_LISTEN_ADD_B_C1", "TC_LISTEN_ADD_C1", "TC_READ_ADD_A1", "TC_READ_ADD_A1B", "TC_READ_ADD_C1", "TC_READ_ADD_C1_B"].forEach(n => {
  const a = literalOf(n); console.log(n, ":", a ? a.length + " muc" : "KHONG CO");
});
console.log("== base literals ==");
["TC_VOCAB", "TC_GRAMMAR", "TC_LISTEN", "TC_READ"].forEach(n => {
  const a = literalOf(n); console.log(n, ":", a ? setsCards(a) : "KHONG CO");
});
// D4a: can runtime day du — dung jsdom load nhanh giong test (chi can TC_VOCAB runtime)
const { JSDOM } = require("jsdom");
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort().map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src);
const rt = w.eval("(function(){ var seen={}, d=0, ws=new Set(), tot=0; TC_VOCAB.forEach(function(t){ (t.cards||[]).forEach(function(c){ var k=JSON.stringify(c); if(seen[k]) d++; else seen[k]=1; ws.add(c.w); tot++; }); }); return {sets: TC_VOCAB.length, cards: tot, dupFull: d, distinctW: ws.size}; })()");
console.log("== runtime TC_VOCAB ==", JSON.stringify(rt));
console.log("runtime TC_GRAMMAR:", w.eval("TC_GRAMMAR.length"), "TC_LISTEN:", w.eval("TC_LISTEN.length"), "TC_READ:", w.eval("TC_READ.length"));
// D5d map
const m = w.eval("rpSpeech5Map('tc')");
console.log("map document:", JSON.stringify(m.map["document"]), "| agreement:", JSON.stringify(m.map["agreement"]), "| staple remover:", JSON.stringify(m.map["staple remover"]));
// document cards trong TC_VOCAB runtime: may the, ipa nao?
const docs = w.eval("(function(){ var out=[]; TC_VOCAB.forEach(function(t,si){ (t.cards||[]).forEach(function(c,ci){ if(c.w==='document') out.push(si+':'+ci+' ipa='+c.ipa+' vi='+c.vi); }); }); return out; })()");
console.log("document cards runtime:", JSON.stringify(docs));
