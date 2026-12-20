// Test dot 17 PHAN A (31/10/2026): lap o mong HSK len >=10 bai/cap. CHI BAN NHAP.
// (1) Ma tran sau dot: Doc/Nghe/Noi/Viet moi o cap 1-6 deu = 10 (truoc: Doc 5/9/9/10/10/8,
// Nghe 5/10/10/8/9/10, Noi 10/8/9/8/8/8, Viet 10/7/9/6/6/7); in ro ma tran truoc/sau.
// (2) 41 bai moi dung so luong tung o, du truong, dap an hop le, why khong rong.
// (3) Probe 0 chu Han ngoai cap trong 41 bai moi (tap cho phep = chu Han trong han/col/ex
// cua cac the CONTENT.zhVocab co ma hsk <= cap; han-only se loai ca 的/是/吗/呢 nen
// khong dung — chung minh: bai cu L1/S1/W1 cung chi dat 0 theo dinh nghia han+col+ex).
// (4) 0 trung id/title/noi dung/cau hoi voi bai cu va trong dot moi.
// (5) ID video cam = 0 ca 2 file. (6) Du 4 dong push EXPAND17 (+1 dong push ngu phap).
// (7) node --check content-new.js chay rieng ngoai test (xem bao cao).
// Ngu phap: truoc 5/11/11/9/8/8 -> sau 11/11/12/10/8/8 (cap 1 +6, cap 3 +1, cap 4 +1).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand17_hsk.js
// KHONG chay full suite (dieu phoi vien chay cuoi dot); KHONG sua pin test cu.
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n" +
  ";window.__ZR=ZH_READING;window.__ZL=ZH_LISTENING;window.__ZS=ZH_SPEAK;window.__ZW=ZH_WRITE;window.__ZG=ZH_GRAMMAR;" +
  "window.__NR=ZH_READING_EXPAND17;window.__NL=ZH_LISTEN_EXPAND17;window.__NS=ZH_SPEAK_EXPAND17;" +
  "window.__NW=ZH_WRITE_EXPAND17;window.__NG=ZH_GRAMMAR_EXPAND17;window.__N18L=ZH_LISTEN_EXPAND18;window.__V=CONTENT.zhVocab;");
const ZR = w.__ZR, ZL = w.__ZL, ZS = w.__ZS, ZW = w.__ZW, ZG = w.__ZG;
const NR = w.__NR, NL = w.__NL, NS = w.__NS, NW = w.__NW, NG = w.__NG, V = w.__V;
const N18L = w.__N18L; // DOT 18: 1 bai Nghe mock L1 (zh18-mock-l1) cung nam trong kho Nghe.
function cnt(arr, s) { return arr.filter(x => x.stage === s).length; }
function mat(arr) { return [1, 2, 3, 4, 5, 6].map(s => cnt(arr, s)).join("/"); }
function matOld(arr, nw) { const old = arr.filter(x => nw.indexOf(x) < 0); return [1, 2, 3, 4, 5, 6].map(s => cnt(old, s)).join("/"); }
{
  console.log("MA TRAN TRUOC: Doc " + matOld(ZR, NR) + " | Nghe " + matOld(ZL, NL) + " | Noi " + matOld(ZS, NS) + " | Viet " + matOld(ZW, NW) + " | Ngu phap " + matOld(ZG, NG));
  console.log("MA TRAN SAU:   Doc " + mat(ZR) + " | Nghe " + mat(ZL) + " | Noi " + mat(ZS) + " | Viet " + mat(ZW) + " | Ngu phap " + mat(ZG));
  check("Ma tran truoc dung nhu brief (SUA 31/10 dot expand18: tru ca bai Nghe mock L1 dot 18 khoi ma tran truoc; SUA 01/11 dot noi-dung-giai-tri: muc cum 7 chang 1 khong thuoc dot 17/18 nen van nam trong ma tran truoc: Doc 5->6, Nghe 5->7, Noi 10->11, Viet 10->11)", matOld(ZR, NR) === "6/9/9/10/10/8" && matOld(ZL, NL.concat(N18L)) === "7/10/10/8/9/10" && matOld(ZS, NS) === "11/8/9/8/8/8" && matOld(ZW, NW) === "11/7/9/6/8/9",
    [matOld(ZR, NR), matOld(ZL, NL), matOld(ZS, NS), matOld(ZW, NW)].join(" | "));
  check("Ma tran sau: Doc 11/10/10/10/10/10 (SUA 01/11 dot noi-dung-giai-tri: chang 1 10->11 do cum 7)", mat(ZR) === "11/10/10/10/10/10", mat(ZR));
  check("Ma tran sau: Nghe 13/10/10/10/10/10 (SUA 31/10 dot expand18: chang 1 = 11 do +1 bai Nghe mock L1 nam trong kho; SUA 01/11 dot noi-dung-giai-tri: chang 1 11->13 do cum 7; cac o khac = 10)", mat(ZL) === "13/10/10/10/10/10", mat(ZL));
  check("Ma tran sau: Noi 11/10/10/10/10/10 (SUA 01/11 dot noi-dung-giai-tri: chang 1 10->11 do cum 7)", mat(ZS) === "11/10/10/10/10/10", mat(ZS));
  check("Ma tran sau: Viet 11/10/10/10/12/12 (SUA 01/11 dot noi-dung-giai-tri: chang 1 10->11 do cum 7; SUA 03/11 dot (e2): chang 5/6 moi cap +2 bai Viet tu do)", mat(ZW) === "11/10/10/10/12/12", mat(ZW));
  check("Ma tran sau: Ngu phap 12/11/12/10/10/10 (SUA 01/11 dot noi-dung-giai-tri: chang 1 11->12 do cum 7; SUA 03/11 dot (e2): chang 5/6 moi cap +2 tram ngu phap)", mat(ZG) === "12/11/12/10/10/10", mat(ZG));
}
{
  check("Mang moi Doc 9 (cap 1: 5, cap 2: 1, cap 3: 1, cap 6: 2)",
    NR.length === 9 && cnt(NR, 1) === 5 && cnt(NR, 2) === 1 && cnt(NR, 3) === 1 && cnt(NR, 6) === 2,
    NR.length + " / " + [1, 2, 3, 4, 5, 6].map(s => cnt(NR, s)).join("/"));
  check("Mang moi Nghe 8 (cap 1: 5, cap 4: 2, cap 5: 1)",
    NL.length === 8 && cnt(NL, 1) === 5 && cnt(NL, 4) === 2 && cnt(NL, 5) === 1,
    NL.length + " / " + [1, 2, 3, 4, 5, 6].map(s => cnt(NL, s)).join("/"));
  check("Mang moi Noi 9 (cap 2: 2, cap 3: 1, cap 4: 2, cap 5: 2, cap 6: 2)",
    NS.length === 9 && cnt(NS, 2) === 2 && cnt(NS, 3) === 1 && cnt(NS, 4) === 2 && cnt(NS, 5) === 2 && cnt(NS, 6) === 2,
    NS.length + " / " + [1, 2, 3, 4, 5, 6].map(s => cnt(NS, s)).join("/"));
  check("Mang moi Viet 15 (cap 2: 3, cap 3: 1, cap 4: 4, cap 5: 4, cap 6: 3)",
    NW.length === 15 && cnt(NW, 2) === 3 && cnt(NW, 3) === 1 && cnt(NW, 4) === 4 && cnt(NW, 5) === 4 && cnt(NW, 6) === 3,
    NW.length + " / " + [1, 2, 3, 4, 5, 6].map(s => cnt(NW, s)).join("/"));
  check("Tong 41 bai moi", NR.length + NL.length + NS.length + NW.length === 41);
  check("Mang moi Ngu phap 8 (cap 1: 6, cap 3: 1, cap 4: 1)",
    NG.length === 8 && cnt(NG, 1) === 6 && cnt(NG, 3) === 1 && cnt(NG, 4) === 1,
    NG.length + " / " + [1, 2, 3, 4, 5, 6].map(s => cnt(NG, s)).join("/"));
  check("ID moi deu tien to zh17-", [...NR, ...NL, ...NS, ...NW, ...NG].every(x => String(x.id).indexOf("zh17") === 0));
}
function qsValid(qs) {
  return qs && qs.length > 0 && qs.every(q => {
    const o = q.options || q.o;
    return q.q && o && o.length === 4 &&
      Number.isInteger(q.a) && q.a >= 0 && q.a < o.length && q.why && new Set(o).size === o.length;
  });
}
{
  check("Doc moi du truong, moi bai 5 cau, options 4, dap an hop le, why khong rong",
    NR.every(r => r.id && r.stage && r.title && r.topic && r.text && r.pinyin && r.vi && r.note &&
      r.questions.length === 5 && qsValid(r.questions)));
  check("Nghe moi du truong, note ghi tu soan + giong may zh-CN, moi bai 4 cau o[4]",
    NL.every(l => l.id && l.stage && l.title && l.topic && l.lines && l.lines.length >= 5 &&
      l.lines.every(x => x.sp && x.han && x.py && x.vi) &&
      l.note && l.note.indexOf("tự soạn") >= 0 && l.note.indexOf("zh-CN") >= 0 && l.note.indexOf("không phải audio thu sẵn") >= 0 &&
      l.questions.length === 4 && qsValid(l.questions)));
  check("Noi moi du truong, hook 1 cau, moi bai 5 luot han/pinyin/dich du",
    NS.every(s => s.id && s.stage && s.title && s.topic && s.hook && s.note &&
      s.lines.length === 5 && s.lines.every(l => l.sp && l.han && l.py && l.vi)));
  check("Viet moi du truong, kind order, words 5-6 tu, prompt + why + note du",
    NW.every(x => x.id && x.stage && x.title && x.kind === "order" && x.prompt && x.why && x.note &&
      x.words && x.words.length >= 5 && x.words.length <= 6));
  check("Ngu phap moi du truong, quiz 6 cau o[4], dap an hop le, why khong rong",
    NG.every(g => g.id && g.stage && g.title && g.hook && (g.examples || []).length >= 4 && g.speak && g.rule && g.tip && g.note &&
      g.quiz.length === 6 && qsValid(g.quiz)));
}
{
  // Probe chu Han ngoai cap: tap cho phep = chu Han trong han/col/ex cua the vocab co hsk <= cap.
  function allowed(S) {
    const s = new Set();
    V.forEach(g => {
      if (parseInt(String(g.hsk).replace("HSK", "")) <= S) (g.cards || []).forEach(c => {
        ["han", "col", "ex"].forEach(f => { if (c[f]) for (const ch of c[f]) if (/[\u4e00-\u9fff]/.test(ch)) s.add(ch); });
      });
    });
    return s;
  }
  function hanChars(o) { const s = new Set(); for (const ch of JSON.stringify(o)) if (/[\u4e00-\u9fff]/.test(ch)) s.add(ch); return s; }
  function probe(arr, label) {
    const bad = [];
    arr.forEach(it => { const out = [...hanChars(it)].filter(c => !allowed(it.stage).has(c)); if (out.length) bad.push(it.id + ":" + out.join("")); });
    check("Probe 0 chu ngoai cap: " + label, bad.length === 0, bad.join(" | "));
  }
  probe(NR, "Doc moi 9 bai"); probe(NL, "Nghe moi 8 bai"); probe(NS, "Noi moi 9 bai"); probe(NW, "Viet moi 15 bai"); probe(NG, "Ngu phap moi 8 tram");
}
{
  const oldR = ZR.filter(x => NR.indexOf(x) < 0), oldL = ZL.filter(x => NL.indexOf(x) < 0);
  const oldS = ZS.filter(x => NS.indexOf(x) < 0), oldW = ZW.filter(x => NW.indexOf(x) < 0), oldG = ZG.filter(x => NG.indexOf(x) < 0);
  const allOld = [...oldR, ...oldL, ...oldS, ...oldW, ...oldG];
  const idOld = new Set(allOld.map(x => x.id)), tOld = new Set(allOld.map(x => x.title));
  const qOld = new Set();
  allOld.forEach(x => { (x.questions || x.quiz || []).forEach(q => qOld.add(q.q)); });
  const newAll = [...NR, ...NL, ...NS, ...NW, ...NG];
  check("0 trung id/title voi bai cu", newAll.every(x => !idOld.has(x.id) && !tOld.has(x.title)));
  const tR = new Set(oldR.map(x => x.text)), qR = new Set(oldR.flatMap(x => (x.questions || []).map(q => q.q)));
  check("Doc moi 0 trung text/q voi kho cu", NR.every(r => !tR.has(r.text) && r.questions.every(q => !qR.has(q.q))));
  const hanL = new Set(oldL.flatMap(x => (x.lines || []).map(l => l.han))), qL = new Set(oldL.flatMap(x => (x.questions || []).map(q => q.q)));
  check("Nghe moi 0 trung luot thoai/q voi kho cu", NL.every(l => l.lines.every(x => !hanL.has(x.han)) && l.questions.every(q => !qL.has(q.q))));
  const hanS = new Set(oldS.flatMap(x => (x.lines || []).map(l => l.han)));
  check("Noi moi 0 trung luot thoai voi kho cu", NS.every(s => s.lines.every(l => !hanS.has(l.han))));
  const wOld = new Set(oldW.filter(x => x.kind === "order").map(x => (x.words || []).join("")));
  const pOld = new Set(oldW.map(x => x.prompt));
  check("Viet moi 0 trung chuoi tu/prompt voi kho cu", NW.every(x => !wOld.has(x.words.join("")) && !pOld.has(x.prompt)));
  const qGOld = new Set(oldG.flatMap(x => (x.quiz || []).map(q => q.q)));
  check("Ngu phap moi 0 trung cau quiz voi kho cu", NG.every(g => g.quiz.every(q => !qGOld.has(q.q))));
  const titles = newAll.map(x => x.title), ids = newAll.map(x => x.id);
  const qs = newAll.flatMap(x => (x.questions || x.quiz || []).map(q => q.q));
  check("0 trung trong dot moi (id + title + q)", new Set(ids).size === ids.length && new Set(titles).size === titles.length && new Set(qs).size === qs.length);
}
{
  const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("ID video cam = 0 ca 2 file", BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
  check("Du 4 dong push EXPAND17",
    cnt.includes("ZH_READING.push.apply(ZH_READING, ZH_READING_EXPAND17);") &&
    cnt.includes("ZH_LISTENING.push.apply(ZH_LISTENING, ZH_LISTEN_EXPAND17);") &&
    cnt.includes("ZH_SPEAK.push.apply(ZH_SPEAK, ZH_SPEAK_EXPAND17);") &&
    cnt.includes("ZH_WRITE.push.apply(ZH_WRITE, ZH_WRITE_EXPAND17);"));
  check("Du dong push ngu phap EXPAND17",
    cnt.includes("ZH_GRAMMAR.push.apply(ZH_GRAMMAR, ZH_GRAMMAR_EXPAND17);"));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
