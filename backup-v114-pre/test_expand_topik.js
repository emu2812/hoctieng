// Test dot mo rong TOPIK 30/10/2026 (chi append, khong sua noi dung cu).
// Assert: (1) so luong that sau va: 28 bo/420 the, 12 tram, Nghe 20 bai/30 cau,
// Doc 24 bai/48 cau, thi thu 35+35=70 cau, kiem tra 30 cau x 4, Viet 51-54,
// lo trinh 6+30+27+33=96 buoc; (2) phan moi du truong, dap an trong khoang,
// giai thich day du, 0 trung tu kho cu; (3) tpEst theo do dai mang moi;
// buoc kiem tra k1 + buoc Viet w0/w1 chay duoc, xong +10 XP; (4) Hangul khong
// doi (5 bai/49 muc); ID video cam = 0.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand_topik.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
function loadWindow(lsState) {
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(lsState));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
    fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"];
const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
{
  const d = w.eval("({v: TP_VOCAB.length, vc: TP_VOCAB.reduce((a,s)=>a+s.cards.length,0), g: TP_GRAMMAR.length, gq: TP_GRAMMAR.reduce((a,x)=>a+x.quiz.length,0), l: TP_LISTEN.length, lq: TP_LISTEN.reduce((a,x)=>a+x.qs.length,0), r: TP_READ.length, rq: TP_READ.reduce((a,x)=>a+x.qs.length,0), ml: TP_MOCK_L.length, mr: TP_MOCK_R.length, ck: TP_CHECK.map((s)=>s.qs.length).join(','), st: TP_STAGES.map((s)=>s.steps.length).join(','), tot: TP_STAGES.reduce((a,s)=>a+s.steps.length,0), hang: TP_HANGUL.length, hangItems: TP_HANGUL.reduce((a,s)=>a+s.items.length,0)})");
  check("TOPIK sau va: 319 bo / 4785 the (SUA 31/10 dot expand16: +80 bo cap 3-6)", d.v === 319 && d.vc === 4785, JSON.stringify(d));
  check("TOPIK sau va: 28 tram / 168 cau (SUA 31/10 dot expand16: +16 tram cap 3-6)", d.g === 28 && d.gq === 168, JSON.stringify(d));
  check("TOPIK sau va: Nghe 70 bai / 169 cau (SUA 31/10 dot expand16: +40 bai cap 3-6; SUA 31/10 dot expand18: +10 bai Cap1/Cap2/Nen tang)", d.l === 70 && d.lq === 169, JSON.stringify(d));
  check("TOPIK sau va: Doc 70 bai / 193 cau (SUA 31/10 dot expand16: +40 bai cap 3-6; SUA 31/10 dot expand18: +6 bai Cap1/Cap2)", d.r === 70 && d.rq === 193, JSON.stringify(d));
  check("TOPIK sau va: thi thu 35+35=70 cau", d.ml === 35 && d.mr === 35, JSON.stringify(d));
  check("TOPIK sau va: kiem tra 30,30,30,30,30,36,30,32 (SUA 31/10 dot expand16: k5=36, k7=32)", d.ck === "30,30,30,30,30,36,30,32", d.ck);
  check("TOPIK sau va: lo trinh 6+80+79+41+48+54+105+104=517 (SUA 01/11 dot noi-dung-giai-tri: +w2/w3/m1-m4) buoc (SUA 31/10 dot expand16: +4 chang cap 3-6; SUA 31/10 dot expand18: Cap1 72->79, Cap2 71->78, Nen tang 39->41)", d.st === "6,80,79,41,48,54,105,104" && d.tot === 517, JSON.stringify(d));
  check("Hangul khong doi: 5 bai / 49 muc", d.hang === 5 && d.hangItems === 49, JSON.stringify(d));
}
{
  /* SUA 30/10 dot expand2: gioi han slice 8-28 (phan dot mo rong cu); 15 bo moi nam o 28-42, ghim o test_expand2_topik. */
  const nv = w.eval("TP_VOCAB.slice(8, 28)");
  check("TOPIK moi: 20 bo / 300 the", nv.length === 20 && nv.reduce((a, s) => a + s.cards.length, 0) === 300, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  const fieldsOk = nv.every((s) => s.cards.every((c) => c.w && c.r && c.vi && c.ex && c.exv));
  check("TOPIK moi: the du 5 truong", fieldsOk);
  const oldWords = new Set(w.eval("TP_VOCAB.slice(0,8)").flatMap((s) => s.cards.map((c) => c.w)));
  const overlap = nv.flatMap((s) => s.cards.map((c) => c.w)).filter((x) => oldWords.has(x));
  check("TOPIK moi: 0 trung tu kho cu", overlap.length === 0, overlap.join(","));
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.w));
  check("TOPIK moi: 0 trung trong dot moi", new Set(allNew).size === allNew.length);
  /* SUA 31/10 dot expand16: siet slice(6) thanh slice(6,12) — slice mo nuot ca tram cap 3-6. */
  const g = w.eval("TP_GRAMMAR.slice(6, 12)");
  check("TOPIK moi: 6 tram x 6 cau", g.length === 6 && g.every((x) => x.quiz.length === 6), g.map((x) => x.quiz.length).join(","));
  const gOk = g.every((x) => x.quiz.every((q) => q.o && q.a >= 0 && q.a < q.o.length && q.why));
  check("TOPIK moi: dap an trong khoang + giai thich", gOk);
  /* SUA 31/10 dot expand16: siet slice(10) thanh slice(10,20). */
  const l = w.eval("TP_LISTEN.slice(10, 20)");
  check("TOPIK moi: 10 bai Nghe / 12 cau", l.length === 10 && l.reduce((a, x) => a + x.qs.length, 0) === 12, String(l.reduce((a, x) => a + x.qs.length, 0)));
  /* SUA 31/10 dot expand16: siet slice(12) thanh slice(12,24). */
  const r = w.eval("TP_READ.slice(12, 24)");
  check("TOPIK moi: 12 bai Doc / 24 cau", r.length === 12 && r.reduce((a, x) => a + x.qs.length, 0) === 24, String(r.reduce((a, x) => a + x.qs.length, 0)));
  const mqOk = w.eval("TP_MOCK_L.slice(10).concat(TP_MOCK_R.slice(10))").every((q) => q.o && q.a >= 0 && q.a < q.o.length && q.why);
  check("TOPIK moi: cau thi thu dap an trong khoang + giai thich", mqOk);
}
{
  const wr = w.eval("({t51: TP_WRITE[51].items.length, t52: TP_WRITE[52].items.length, t53: TP_WRITE[53].prompts.length, t54: TP_WRITE[54].prompts.length, c53: TP_WRITE[53].checklist.length, c54: TP_WRITE[54].checklist.length})");
  check("Viet TOPIK II: 51x10, 52x10, 53x3, 54x3, bang tieu chi 5+5", wr.t51 === 10 && wr.t52 === 10 && wr.t53 === 3 && wr.t54 === 3 && wr.c53 === 5 && wr.c54 === 5, JSON.stringify(wr));
  const w51ok = w.eval("TP_WRITE[51].items.concat(TP_WRITE[52].items)").every((it) => it.prompt && it.model && it.why);
  check("Viet 51-52: du prompt + dap an mau + ly do", w51ok);
  const w34ok = w.eval("TP_WRITE[53].prompts.concat(TP_WRITE[54].prompts)").every((p) => p.topic && p.prompt && p.model);
  check("Viet 53-54: du de + bai mau", w34ok);
  const e1 = w.eval("tpEst(35,35)"), e2 = w.eval("tpEst(17,18)"), e3 = w.eval("tpEst(10,10)");
  check("tpEst(35,35)=200 cap 2", e1.total === 200 && e1.level === "TOPIK I cấp 2", JSON.stringify(e1));
  check("tpEst(17,18)=100 cap 1", e2.total === 100 && e2.level === "TOPIK I cấp 1", JSON.stringify(e2));
  check("tpEst(10,10)=58 chua dat cap 1", e3.total === 58 && e3.level === "chưa đạt cấp 1", JSON.stringify(e3));
  const k1 = w.eval("tpStepMeta('k1')"), w0 = w.eval("tpStepMeta('w0')"), w1 = w.eval("tpStepMeta('w1')");
  check("Buoc kiem tra k1 + Viet w0/w1 co meta", k1 && k1.kind === "check" && w0 && w0.kind === "write" && w1 && w1.kind === "write", JSON.stringify(k1) + " " + JSON.stringify(w0));
}
{
  w.eval("tpOpenStep('k1','practice')");
  check("Mo buoc k1: 30 cau hoi", w.document.querySelectorAll(".tpq").length === 30, String(w.document.querySelectorAll(".tpq").length));
  w.document.querySelectorAll(".tpq").forEach((b) => { const btn = b.querySelector(".tpopt"); if (btn) btn.click(); });
  w.document.querySelector("#tpFinishBtn").click();
  check("k1: xong buoc +10 XP", w.eval("!!state.tpDone['k1']") && w.eval("state.xp") === 10, "xp=" + w.eval("state.xp"));
  w.eval("tpOpenStep('w0','practice')");
  check("Mo buoc w0: 20 muc dien cau", w.document.querySelectorAll(".tpwshow").length === 20, String(w.document.querySelectorAll(".tpwshow").length));
  w.document.querySelector("#tpFinishBtn").click();
  check("w0: xong buoc +10 XP", w.eval("!!state.tpDone['w0']") && w.eval("state.xp") === 20, "xp=" + w.eval("state.xp"));
  w.eval("tpOpenStep('w1','practice')");
  check("Mo buoc w1: 6 de luan", w.document.querySelectorAll(".tpwshow2").length === 6, String(w.document.querySelectorAll(".tpwshow2").length));
  w.document.querySelector("#tpFinishBtn").click();
  check("w1: xong buoc +10 XP", w.eval("!!state.tpDone['w1']") && w.eval("state.xp") === 30, "xp=" + w.eval("state.xp"));
}
{
  const src = fs.readFileSync(DIR + "/content-new.js", "utf8") + fs.readFileSync(DIR + "/index.html", "utf8");
  const found = BANNED.filter((id) => src.includes(id));
  check("ID video cam = 0", found.length === 0, found.join(","));
}
console.log("\nTONG EXPAND TOPIK: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
