/* Probe dot 3 (27/10/2026): do that cac lech pha 3 truoc khi quyet. Chi doc, khong sua.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_dot3_measure.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" + fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" + fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8") + "\n" + inlines.join("\n") + "\n;window.__CONTENT = CONTENT;");

console.log("=== (d) EN vocab batch pha 3 (set 95-130) ===");
{
  const v = w.eval("window.__CONTENT.vocab");
  console.log("tong set:", v.length, "tong the:", v.reduce((a, s) => a + s.cards.length, 0));
  const old = new Set();
  v.slice(0, 95).forEach((s) => s.cards.forEach((c) => old.add(c.w.toLowerCase())));
  const seen = new Set();
  let internalDupCards = 0, oldOverlapCards = 0, replaceCards = 0;
  const internalDupWords = new Set(), oldOverlapWords = new Set();
  const replaceList = [];
  v.slice(95).forEach((s, si) => s.cards.forEach((c, ci) => {
    const lw = c.w.toLowerCase();
    const isDup = seen.has(lw), isOld = old.has(lw);
    if (isDup) { internalDupCards++; internalDupWords.add(lw); }
    if (isOld) { oldOverlapCards++; oldOverlapWords.add(lw); }
    if (isDup || isOld) { replaceCards++; replaceList.push((95 + si) + ":" + ci + " " + c.w); }
    seen.add(lw);
  }));
  console.log("batch the:", v.slice(95).reduce((a, s) => a + s.cards.length, 0), "tu rieng:", seen.size);
  console.log("the lap noi bo:", internalDupCards, "tu lap noi bo:", internalDupWords.size);
  console.log("the trung kho cu:", oldOverlapCards, "tu trung kho cu:", oldOverlapWords.size);
  console.log("TONG THE CAN THAY:", replaceCards);
  console.log("tu lap noi bo:", [...internalDupWords].sort().join(", "));
  console.log("tu trung kho cu:", [...oldOverlapWords].sort().join(", "));
  console.log("danh sach the can thay (set:card tu):", replaceList.join(" | "));
}
console.log("\n=== (e) ZH batch pha 3 (set 18-26) ===");
{
  const z = w.eval("window.__CONTENT.zhVocab");
  const old = new Set();
  z.slice(0, 18).forEach((s) => s.cards.forEach((c) => old.add(c.han)));
  const starter = new Set(w.eval("ZH_STARTER.cards").map((c) => c.han));
  const seen = new Set();
  let internalDup = 0;
  z.slice(18).forEach((s) => s.cards.forEach((c) => { if (seen.has(c.han)) internalDup++; seen.add(c.han); }));
  console.log("batch the:", z.slice(18).reduce((a, s) => a + s.cards.length, 0), "tu rieng noi bo:", seen.size, "lap noi bo:", internalDup);
  [18, 19, 20, 21, 22, 23, 24, 25, 26].forEach((i) => {
    const s = z[i];
    const vsOld = [...new Set(s.cards.map((c) => c.han))].filter((h) => old.has(h));
    const vsSt = [...new Set(s.cards.map((c) => c.han))].filter((h) => starter.has(h));
    console.log("set", i, s.topic, "| trung cu:", vsOld.length, vsOld.join(","), "| trung starter:", vsSt.length, vsSt.join(","));
  });
}
console.log("\n=== (g) Quy uoc 不 ===");
{
  const tone4 = /[àèìòù]/;
  function scan(arr, label) {
    let bu4 = 0, buOther = 0, bu4list = [];
    const walk = (x) => {
      if (typeof x === "string") {
        const toks = x.split(/\s+/);
        toks.forEach((t, i) => {
          if (t.includes("bù")) {
            const next = toks[i + 1] || "";
            if (next && tone4.test(next.replace(/[^a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/gi, ""))) { bu4++; }
            else buOther++;
          }
          if (t.includes("bú")) bu4list.push(t);
        });
      } else if (Array.isArray(x)) x.forEach(walk);
      else if (x && typeof x === "object") Object.values(x).forEach(walk);
    };
    arr.forEach(walk);
    console.log(label, "bu-truoc-thanh4:", bu4, "| bu-khac:", buOther, "| token chua bú:", [...new Set(bu4list)].join(","));
  }
  const zhAll = [w.eval("ZH_GRAMMAR"), w.eval("ZH_READING"), w.eval("ZH_LISTENING"), w.eval("ZH_SPEAK"), w.eval("ZH_ROLE"), w.eval("ZH_WRITE")];
  const p3 = zhAll.map((a) => a.filter((it) => String(it.id || "").startsWith("p3-")));
  scan(p3, "batch p3:");
  const oldMod = zhAll.map((a) => a.filter((it) => !String(it.id || "").startsWith("p3-")));
  scan(oldMod, "module cu (khong p3):");
  const zv = w.eval("window.__CONTENT.zhVocab");
  scan([zv.slice(18)], "the tu pha 3:");
  scan([zv.slice(0, 18)], "the tu cu:");
  // 不认真 cu the
  const hits = [];
  const walk2 = (x, id) => {
    if (typeof x === "string" && (x.includes("bú") || x.includes("bù"))) {
      if (x.includes("认真")) hits.push(id + " :: " + x.slice(0, 120));
    } else if (Array.isArray(x)) x.forEach((y) => walk2(y, id));
    else if (x && typeof x === "object") Object.values(x).forEach((y) => walk2(y, id));
  };
  zhAll.forEach((a) => a.forEach((it) => walk2(it, it.id)));
  console.log("dong chua 不认真:", hits.join("\n  "));
}
console.log("\n=== (b) Reading types ===");
{
  const counts = {};
  w.eval("window.__CONTENT.reading").forEach((b) => b.questions.forEach((q) => { counts[q.type] = (counts[q.type] || 0) + 1; }));
  console.log("so ma dang:", Object.keys(counts).length, JSON.stringify(counts));
  console.log("RB_READ_TYPE_VN keys:", Object.keys(w.eval("RB_READ_TYPE_VN") || {}).join(","));
}
console.log("\n=== (c) Why format Doc/Nghe ===");
{
  let total = 0, u7 = 0, old = 0;
  const samples = [];
  const chk = (q) => {
    total++;
    const why = q.why || "";
    if (why.indexOf("Ví dụ:") === 0 && why.indexOf("Vì vậy đáp án") >= 0 && why.indexOf("Cách làm:") >= 0 && q.whyU7 === true && q.whyOrig) u7++;
    else { old++; if (samples.length < 5) samples.push(JSON.stringify(why).slice(0, 200)); }
  };
  w.eval("window.__CONTENT.reading").forEach((b) => b.questions.forEach(chk));
  w.eval("window.__CONTENT.listeningPlus").forEach((b) => b.questions.forEach(chk));
  console.log("tong:", total, "u7:", u7, "cu:", old);
  console.log("mau why cu:", samples.join("\n  "));
  // why cu co phai deu cua pha 3? dem theo batch: cau doc/nghe moi co id p3? (cau khong co id) -> dem theo vi tri: reading cu 78 bai, moi 42 bai
  const rd = w.eval("window.__CONTENT.reading");
  let oldInOld = 0, oldInNew = 0;
  rd.forEach((b, bi) => b.questions.forEach((q) => {
    const why = q.why || "";
    const isU7 = why.indexOf("Ví dụ:") === 0 && q.whyU7 === true;
    if (!isU7) { if (bi < 78) oldInOld++; else oldInNew++; }
  }));
  console.log("why cu trong 78 bai doc cu:", oldInOld, "| trong 42 bai doc moi:", oldInNew);
}
console.log("\n=== (a) Nghe/nhap vai chang 4 p3 ===");
{
  w.eval("ZH_LISTENING").filter((x) => x.stage === 4 && String(x.id).startsWith("p3-")).forEach((x) => console.log("nghe", x.id, "luot:", (x.lines || []).length, "cau:", (x.questions || []).length));
  w.eval("ZH_ROLE").filter((x) => x.stage === 4 && String(x.id).startsWith("p3-")).forEach((x) => console.log("nhapvai", x.id, "luot:", (x.turns || []).length));
}
