const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" + fs.readFileSync(DIR + "/content.js", "utf8") + "\n" + fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
// TC_VOCAB runtime order: first sets sizes
const sizes = w.eval("TC_VOCAB.slice(0,12).map(function(s){return s.cards.length;})");
console.log("TC_VOCAB first 12 set sizes:", JSON.stringify(sizes));
console.log("TC_VOCAB[0] topic/band:", JSON.stringify(w.eval("({t:TC_VOCAB[0].topic,b:TC_VOCAB[0].band,w0:TC_VOCAB[0].cards[0].w})")));
console.log("TC_VOCAB_ADD_A1[0] size/topic:", JSON.stringify(w.eval("({n:TC_VOCAB_ADD_A1[0].cards.length,t:TC_VOCAB_ADD_A1[0].topic,b:TC_VOCAB_ADD_A1[0].band,w0:TC_VOCAB_ADD_A1[0].cards[0].w})")));
console.log("TC_VOCAB_ADD_A1 sizes:", JSON.stringify(w.eval("TC_VOCAB_ADD_A1.map(function(s){return s.cards.length;})")));
// first vocab steps in flat order
const steps = w.eval("(function(){var ids=tcFlatOrder().filter(function(id){var m=tcStepMeta(id);return m&&m.kind==='vocab';});return ids.slice(0,4);})()");
console.log("first TC vocab steps:", JSON.stringify(steps));
steps.forEach(id => {
  const info = w.eval("(function(){var s=tcTpVocab5Set('tc','" + id + "');return {id:'" + id + "',n:s.cards.length,w0:s.cards[0]&&s.cards[0].w,wLast:s.cards[s.cards.length-1]&&s.cards[s.cards.length-1].w};})()");
  console.log(JSON.stringify(info));
});
// TP first vocab step for comparison
const tpSteps = w.eval("(function(){var ids=tcFlatOrder().filter(function(id){var m=tcStepMeta(id);return m&&m.kind==='vocab';});return ids.slice(0,1);})()");
console.log("TP first vocab step:", JSON.stringify(w.eval("(function(){var s=tcTpVocab5Set('tp','" + tpSteps[0] + "');return {n:s.cards.length,w0:s.cards[0]&&s.cards[0].w};})()")));
