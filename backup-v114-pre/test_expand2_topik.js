// Test dot bo sung 2 TOPIK 30/10/2026 (chi append, khong sua noi dung cu).
// Assert: (1) so luong that sau va: 43 bo/645 the, cap 1 = 405 the (12 bo cu + 15 bo moi),
// lo trinh 6+45+27+33=111 buoc; thi thu I van 35+35=70 cau; (2) phan moi slice(28):
// 15 bo/225 the, du 5 truong, 0 trung kho cu; (3) buoc v28-v42 chay duoc va nam
// trong cap 1 truoc nut kiem tra; (4) mock II: 25+25+2=52 nhiem vu, du truong,
// dap an trong khoang + giai thich, tpEst2 dung, Viet khong cong diem,
// man mock II mo duoc va ghi ro chua du ket luan cap 3-6; (5) ID video cam = 0.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand2_topik.js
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
  const d = w.eval("({v: TP_VOCAB.length, vc: TP_VOCAB.reduce((a,s)=>a+s.cards.length,0), ml: TP_MOCK_L.length, mr: TP_MOCK_R.length, st: TP_STAGES.map((s)=>s.steps.length).join(','), tot: TP_STAGES.reduce((a,s)=>a+s.steps.length,0)})");
  check("TOPIK sau va dot 3: 319 bo / 4785 the (SUA 31/10 dot expand16: +80 bo cap 3-6)", d.v === 319 && d.vc === 4785, JSON.stringify(d));
  check("TOPIK sau va dot 3: lo trinh 6+80+79+41+48+54+105+104=517 (SUA 01/11 dot noi-dung-giai-tri: +w2/w3/m1-m4) buoc (SUA 31/10 dot expand18: Cap1 72->79, Cap2 71->78, Nen tang 39->41) (SUA 30/10 dot expand5: +20 bo)", d.st === "6,80,79,41,48,54,105,104" && d.tot === 517, JSON.stringify(d));
  check("TOPIK sau va dot 2: thi thu I van 35+35=70 cau", d.ml === 35 && d.mr === 35, JSON.stringify(d));
  const cap1 = w.eval("TP_STAGES[1].steps.filter(function(s){return s[0]==='v';}).map(function(s){return TP_VOCAB[+s.slice(1)];}).reduce((a,s)=>a+s.cards.length,0)");
  check("TOPIK sau va dot 2: cap 1 = 810 the (SUA 30/10 dot expand4: +405 the cap 1, dat moc 800; truoc do dot expand2: 405)", cap1 === 810, "cap1=" + cap1);
}
{
  const nv = w.eval("TP_VOCAB.slice(28, 43)"); // SUA 30/10 dot expand3: gioi han batch dot 2 (6 bo moi nam o 43-48)
  check("TOPIK moi dot 2: 15 bo / 225 the", nv.length === 15 && nv.reduce((a, s) => a + s.cards.length, 0) === 225, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("TOPIK moi dot 2: the du 5 truong", nv.every((s) => s.cards.every((c) => c.w && c.r && c.vi && c.ex && c.exv)));
  const oldWords = new Set(w.eval("TP_VOCAB.slice(0,28)").flatMap((s) => s.cards.map((c) => c.w)));
  const overlap = nv.flatMap((s) => s.cards.map((c) => c.w)).filter((x) => oldWords.has(x));
  check("TOPIK moi dot 2: 0 trung tu kho cu", overlap.length === 0, overlap.join(","));
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.w));
  check("TOPIK moi dot 2: 0 trung trong dot moi", new Set(allNew).size === allNew.length);
}
{
  const metas = w.eval("[28,29,30,31,32,33,34,35,36,37,38,39,40,41,42].map(function(i){ return tpStepMeta('v'+i); })");
  check("TOPIK moi dot 2: buoc v28-v42 chay duoc qua tpStepMeta", metas.every((m) => m && m.kind === "vocab"), JSON.stringify(metas));
  const inCap1 = w.eval("TP_STAGES[1].steps.slice(0, TP_STAGES[1].steps.indexOf('k1'))");
  check("TOPIK moi dot 2: v28-v42 nam trong cap 1 truoc nut kiem tra", Array.from({ length: 15 }, (_, i) => "v" + (28 + i)).every((v) => inCap1.includes(v)), inCap1.join(","));
}
{
  const m = w.eval("({l: TP_MOCK2_L.length, r: TP_MOCK2_R.length, ww: TP_MOCK2_W.length})");
  check("TOPIK II dot 3: 50 Nghe + 50 Doc + 4 Viet = 104 nhiem vu (SUA 30/10 dot expand3)", m.l === 50 && m.r === 50 && m.ww === 4, JSON.stringify(m));
  check("TOPIK II dot 2: Nghe du truong (script + 4 lua chon + dap an + giai thich)", w.eval("TP_MOCK2_L.every(function(q){return q.q && q.script && q.o && q.o.length===4 && q.a>=0 && q.a<4 && q.why;})"));
  check("TOPIK II dot 2: Doc du truong (4 lua chon + dap an + giai thich)", w.eval("TP_MOCK2_R.every(function(q){return q.q && q.o && q.o.length===4 && q.a>=0 && q.a<4 && q.why;})"));
  check("TOPIK II dot 3: Viet co 51/52 (dien cau) + 53 (luan ngan) + 54 (luan dai) + bai mau + tieu chi (SUA 30/10 dot expand3)", w.eval("TP_MOCK2_W.map(function(x){return x.task;}).join(',')") === "51,53,52,54" && w.eval("TP_MOCK2_W.every(function(x){return x.prompt && x.model && x.why && x.criteria;})"));
  const est = w.eval("tpEst2(25,25)");
  check("TOPIK II dot 3: tpEst2(25,25) = 100 (50+50) (SUA 30/10 dot expand3: mau so 50)", est.l === 50 && est.r === 50 && est.total === 100, JSON.stringify(est));
  const est0 = w.eval("tpEst2(13,12)");
  check("TOPIK II dot 3: tpEst2(13,12) = 26+24=50 (SUA 30/10 dot expand3)", est0.l === 26 && est0.r === 24 && est0.total === 50, JSON.stringify(est0));
  check("TOPIK II dot 2: tpEst2 chi nhan Nghe/Doc (Viet khong co tham so diem)", w.eval("tpEst2.length") === 2, "args=" + w.eval("tpEst2.length"));
}
{
  w.eval("tpOpenMock2('practice')");
  const txt = w.document.querySelector("#app").textContent;
  check("TOPIK II dot 3: man mock II mo duoc, ghi 104 nhiem vu + 180 phut (SUA 30/10 dot expand3)", txt.includes("104 nhiệm vụ") && txt.includes("180 phút") && !!w.document.querySelector("#tpMock2Start"), txt.slice(0, 200));
  check("TOPIK II dot 3: man mock II ghi ro du so nhiem vu theo de that (SUA 30/10 dot expand3)", txt.includes("đủ số nhiệm vụ theo đề thật"), txt.slice(0, 300));
  w.eval("document.getElementById('tpMock2Start').click()");
  const body = w.document.querySelector("#tpMock2Body").textContent;
  check("TOPIK II dot 2: bam Bat dau hien Nghe + Doc + Viet", body.includes("Nghe 1:") && body.includes("Đọc 1:") && body.includes("Viết 51:") && body.includes("Viết 53:"), body.slice(0, 200));
  w.eval("tpOpenMock('practice')");
  check("TOPIK II dot 2: man thi thu I co nut mo mock II", !!w.document.querySelector("#tpMock2Btn"));
}
{
  const src = fs.readFileSync(DIR + "/content-new.js", "utf8") + fs.readFileSync(DIR + "/index.html", "utf8");
  check("TOPIK dot 2: ID video cam = 0", BANNED.every((id) => !src.includes(id)));
  check("TOPIK dot 3: man mock II khong con ghi cap 5-6 dang xay (SUA 30/10 dot expand3)", !src.includes("cấp 5–6 vẫn đang xây"));
}
console.log("TONG EXPAND2 TOPIK: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
