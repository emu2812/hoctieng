// Test dot mo rong HSK 30/10/2026 (chi append, khong sua noi dung cu).
// Assert: (1) so luong that sau va: zhVocab 37 bo/740 the, ngu phap 52 tram,
// doc 42 bai, nghe 47 bai, Viet cap 6 len 7 mo-dun; (2) phan moi du truong,
// dap an trong khoang, giai thich day du, 0 trung trong dot moi; cum cua the
// moi khong trung cum cua the cu cung tu (tu cot loi lap lai co chu y thi
// cum/vi du phai moi); (3) thi thu moi cap >=50% so cau thi that
// (40/60/70/70/72/82), kiem tra cuoi chang 16 cau x 6 cap, thi thu HSK1 mo;
// (4) ID video cam = 0.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand_hsk.js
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
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  return w;
}
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"];
const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
const C = w.__TEST_CONTENT;
{
  const d = w.eval("({v: __TEST_CONTENT.zhVocab.length, vc: __TEST_CONTENT.zhVocab.reduce((a,s)=>a+s.cards.length,0), g: ZH_GRAMMAR.length, r: ZH_READING.length, l: ZH_LISTENING.length, w6: ZH_WRITE.filter((x)=>x.stage===6).length})");
  check("HSK sau va: zhVocab 271 bo / 5400 the (SUA 30/10 dot expand5: +21 bo; truoc do dot expand4: 70/1385; SUA 02/11 dot (e1): +9 bo/177 the; SUA 03/11 dot (e2): +34 bo/678 the)", d.v === 271 && d.vc === 5400, JSON.stringify(d));
  check("HSK sau va: ngu phap 65, doc 61, nghe 63 (SUA 31/10 dot 17: cu 52/51/52; SUA 31/10 dot expand18: nghe 60->61 do +1 bai Nghe mock L1; SUA 01/11 dot noi-dung-giai-tri: +cum 7 chang 1; SUA 03/11 dot (e2): ngu phap +4)", d.g === 65 && d.r === 61 && d.l === 63, JSON.stringify(d));
  check("HSK sau va: Viet cap 6 len 12 mo-dun (SUA 31/10 dot 17: cu 7; SUA 03/11 dot (e2): +2 bai Viet tu do)", d.w6 === 12, String(d.w6));
  const per = [1, 2, 3, 4, 5, 6].map((s) => w.eval("({g: ZH_GRAMMAR.filter((x)=>x.stage===" + s + ").length, r: ZH_READING.filter((x)=>x.stage===" + s + ").length, l: ZH_LISTENING.filter((x)=>x.stage===" + s + ").length})"));
  check("HSK sau va: cap 1 co 12/11/13 (ngu phap/doc/nghe) (SUA 31/10 dot 17: cu 5/5/5; SUA 31/10 dot expand18: nghe 10->11; SUA 01/11 dot noi-dung-giai-tri: +cum 7)", per[0].g === 12 && per[0].r === 11 && per[0].l === 13, JSON.stringify(per[0]));
  check("HSK sau va: cap 2 co 11/10/10 (SUA 31/10 dot 17: cu 11/9/10)", per[1].g === 11 && per[1].r === 10 && per[1].l === 10, JSON.stringify(per[1]));
  check("HSK sau va: cap 3 co 12/10/10 (SUA 31/10 dot 17: cu 11/9/10)", per[2].g === 12 && per[2].r === 10 && per[2].l === 10, JSON.stringify(per[2]));
  check("HSK sau va: cap 4 co 10/10/10 (SUA 31/10 dot 17: cu 9/10/8)", per[3].g === 10 && per[3].r === 10 && per[3].l === 10, JSON.stringify(per[3]));
}
{
  const nv = C.zhVocab.slice(27, 50); // SUA 30/10 dot expand3: gioi han batch cu (4 bo moi nam o 50-53)
  check("HSK moi: 23 bo / 445 the (13 bo dot mo rong cu + 10 bo dot expand2)", nv.length === 23 && nv.reduce((a, s) => a + s.cards.length, 0) === 445, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("HSK moi dot 1: 10 bo / 200 the", C.zhVocab.slice(27, 37).length === 10 && C.zhVocab.slice(27, 37).reduce((a, s) => a + s.cards.length, 0) === 200);
  check("HSK moi dot 2: 3 bo HSK1 / 45 the (SUA 30/10 dot expand2: gioi han slice 37-40, 10 bo moi nam o 40-49)", C.zhVocab.slice(37, 40).length === 3 && C.zhVocab.slice(37, 40).reduce((a, s) => a + s.cards.length, 0) === 45);
  check("HSK moi: vi du deu chua dung chu Han cua the", nv.every((s) => s.cards.every((c) => (c.ex || "").includes(c.han))));
  check("HSK1 co 16 bo (13 cu + 3 bo dot (e1))", C.zhVocab.filter((s) => s.hsk === "HSK1").length === 16);
  const fieldsOk = nv.every((s) => s.cards.every((c) => c.han && c.pinyin && c.vi && c.col && c.ex && c.exv));
  check("HSK moi: the du 6 truong (han/pinyin/vi/col/ex/exv)", fieldsOk);
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.han));
  const d1 = C.zhVocab.slice(27, 37).flatMap((x) => x.cards.map((c) => c.han));
  const d2 = C.zhVocab.slice(37, 40).flatMap((x) => x.cards.map((c) => c.han));
  const dupAll = allNew.filter((h, i) => allNew.indexOf(h) !== i);
  check("HSK dot 1 noi bo 0 trung tu", new Set(d1).size === d1.length);
  check("HSK dot 2 noi bo 0 trung tu", new Set(d2).size === d2.length);
  check("HSK dot mo rong cu gop chi trung dung 5 chu xoan oc (SUA 30/10 dot expand2: chi tinh slice 27-40; trung cua dot expand2 ghim rieng o test_expand2_hsk theo luat cum/vi du phai khac)", [...new Set(C.zhVocab.slice(27, 40).flatMap((x) => x.cards.map((c) => c.han)).filter((h, i, a) => a.indexOf(h) !== i))].sort().join(",") === "冷,医生,市场,斤,热");
  // Cum moi khong trung cum cu cung tu (tu cot loi duoc lap lai nhung cum/vi du phai moi)
  const oldCols = {};
  C.zhVocab.slice(0, 27).forEach((s) => s.cards.forEach((c) => { (oldCols[c.han] = oldCols[c.han] || new Set()).add(c.col); }));
  const dupCol = nv.flatMap((s) => s.cards).filter((c) => oldCols[c.han] && oldCols[c.han].has(c.col));
  check("HSK moi: cum khong trung cum cu cung tu", dupCol.length === 0, dupCol.map((c) => c.han + ":" + c.col).join(","));
  const g = w.eval("ZH_GRAMMAR.slice(42, 52)"); // SUA 31/10 dot 17: siet lat cat ve dung 10 tram dot cu (chi so 42-51); 8 tram dot 17 nam sau 52, ghim rieng o test_expand17_hsk — tien le nhu slice Doc 32-42 va Nghe 37-47 trong chinh file nay
  check("HSK moi: 10 tram x 6 cau", g.length === 10 && g.every((x) => x.quiz.length === 6), g.map((x) => (x.quiz || []).length).join(","));
  const gOk = g.every((x) => x.quiz.every((q) => q.o && q.a >= 0 && q.a < q.o.length && q.why));
  check("HSK moi: dap an ngu phap trong khoang + giai thich", gOk);
  const r = w.eval("ZH_READING.slice(32, 42)"); // SUA 30/10 dot expand3: gioi han batch cu (3 bai moi nam sau 42)
  check("HSK moi: 10 bai Doc / 50 cau", r.length === 10 && r.reduce((a, x) => a + x.questions.length, 0) === 50, String(r.reduce((a, x) => a + x.questions.length, 0)));
  const rOk = r.every((x) => x.questions.every((q) => q.o && q.a >= 0 && q.a < q.o.length && q.why));
  check("HSK moi: dap an Doc trong khoang + giai thich", rOk);
  const l = w.eval("ZH_LISTENING.slice(37, 47)"); // SUA 30/10 dot expand3: gioi han batch cu (5 doan moi nam sau 47)
  check("HSK moi: 10 bai Nghe / 40 cau (SUA dot 2: them cau hoi thu 4 moi bai)", l.length === 10 && l.reduce((a, x) => a + x.questions.length, 0) === 40, String(l.reduce((a, x) => a + x.questions.length, 0)));
}
{
  // Thi thu moi cap >= 50% so cau thi that (HSK 3.0 theo de mau: 40/60/70/70/72/82)
  const real = { 1: 40, 2: 60, 3: 70, 4: 70, 5: 72, 6: 82 };
  for (let s = 1; s <= 6; s++) {
    const m = w.eval("zhMockBuild(" + s + ")");
    const pct = Math.round(m.total / real[s] * 100);
    check("Thi thu HSK" + s + ": " + m.total + "/" + real[s] + " = " + pct + "% (>=50%)", m.total * 2 >= real[s], m.listen.n + "/" + m.read.n + "/" + m.write.n + "=" + m.total);
  }
  const ct = [1, 2, 3, 4, 5, 6].map((s) => w.eval("zhChapterTestQuestions(" + s + ").reduce((a,p)=>a+p.qs.length,0)"));
  check("Kiem tra cuoi chang HSK: 30 cau x 6 cap (SUA 30/10 dot expand2: 10+10+10)", ct.every((x) => x === 30), ct.join(","));
  w.eval("renderZhMock(document.getElementById('app'), {hsk:1, stage:'hub'})");
  const appHTML = w.document.getElementById("app").innerHTML;
  check("Thi thu HSK1 mo (hub co tong cau, khong con chan 'chua co')", appHTML.includes("Thi thử HSK1") && appHTML.includes("Tổng: 50 câu") && !appHTML.includes("chặng này chưa đủ phân hệ"), appHTML.slice(0, 200)); /* SUA 01/11 dot noi-dung-giai-tri: HSK1 40 -> 50 (+10 Viet luyen them) */
}
{
  const src = fs.readFileSync(DIR + "/content-new.js", "utf8") + fs.readFileSync(DIR + "/index.html", "utf8");
  const found = BANNED.filter((id) => src.includes(id));
  check("ID video cam = 0", found.length === 0, found.join(","));
}
console.log("\nTONG EXPAND HSK: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
