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
  w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
    fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"];
const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
{
  const d = w.eval("({v: TP_VOCAB.length, vc: TP_VOCAB.reduce((a,s)=>a+s.cards.length,0), g: TP_GRAMMAR.length, gq: TP_GRAMMAR.reduce((a,x)=>a+x.quiz.length,0), l: TP_LISTEN.length, lq: TP_LISTEN.reduce((a,x)=>a+x.qs.length,0), r: TP_READ.length, rq: TP_READ.reduce((a,x)=>a+x.qs.length,0), ml: TP_MOCK_L.length, mr: TP_MOCK_R.length, ck: TP_CHECK.map((s)=>s.qs.length).join(','), st: TP_STAGES.map((s)=>s.steps.length).join(','), tot: TP_STAGES.reduce((a,s)=>a+s.steps.length,0), hang: TP_HANGUL.length, hangItems: TP_HANGUL.reduce((a,s)=>a+s.items.length,0)})");
  check("SUA 01/01 v337: 14268->14270 do +2 the 고/로맨틱하다; SUA 29/12 v324: 460->539 bo, 10373->14263 the do +79 bo/+3890 the NIKL moi vao lo trinh; SUA 23/12 v315 F4: 429->460 bo, 8916->10373 the (NIKL 2003 +31 bo, +1457 the); SUA 21/12 v311 run13-fix: 428->429 bo, 8896->8916 the (bo moi v428 'Chao hoi va gioi thieu' 20 the, L-08 GĐ2); SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; TOPIK sau va: 429 bo / 8916 the; SUA 19/12 v308: 324->427 bo, 4865->8807 the (A1e +3 bo, A2 +100 bo); SUA 08/12 v287 F-D B16: 4848->4865 (+17 the bo 319-323); SUA 08/12 v287: 4854->4848 (L14 drop 6 the TP trung khoang trang); SUA 05/12 v284: 4843->4854 (+11 the: set 8 'So dem va thoi gian' 15->26) (SUA 31/10 dot expand16: +80 bo cap 3-6)", d.v === 539 && d.vc === 14270, JSON.stringify(d));
  check("SUA 31/12 v332: TP_GRAMMAR 325->327 (+2 tram A13 g325/g326), quiz 1950->1962; TOPIK sau va: 325 tram / 1950 cau (SUA 22/12 W1-A: +20 muc L6 co dien/van chuong, 305->325) (SUA 31/10 dot expand16: +16 tram cap 3-6; SUA v190: +58 tram TOPIK; SUA v195: +42 tram Kinh ngu/Thanh ngu; SUA 17/11 v213 dot C: +2 tram P2-12 a/eseo, (eu)nikka; SUA 27/11 v263: +102 tram)", d.g === 327 && d.gq === 1962, JSON.stringify(d));
  check("TOPIK sau va: Nghe 74 bai / 181 cau (SUA 31/10 dot expand16: +40 bai cap 3-6; SUA 31/10 dot expand18: +10 bai Cap1/Cap2/Nen tang; SUA 29/11 v266 W5: +4 bai part 4 dai l70-l73)", d.l === 74 && d.lq === 181, JSON.stringify(d));
  check("TOPIK sau va: Doc 84 bai / 241 cau (SUA 31/10 dot expand16: +40 bai cap 3-6; SUA 31/10 dot expand18: +6 bai Cap1/Cap2; SUA 29/11 v266 W5: +10 bai part 3 dai + bieu do r70-r79)", d.r === 84 && d.rq === 241, JSON.stringify(d));
  check("TOPIK sau va: thi thu 30+40=70 cau (SUA 28/11 v265: TOPIK I theo de that: Nghe 30 + Doc 40)", d.ml === 30 && d.mr === 40, JSON.stringify(d));
  check("TOPIK sau va: kiem tra 30,30,30,30,30,36,30,32 (SUA 31/10 dot expand16: k5=36, k7=32)", d.ck === "30,30,30,30,30,36,30,32", d.ck);
  check("SUA 31/12 v332: tong buoc TP 1112->1114, lens 14,155->14,157 do +2 bai ngu phap moi A13 (g325/g326 vao chang 1); SUA 29/12 v324: tong buoc TP 1033->1112, lens 14,154,138,50,145,174,174,184->14,155,138,50,146,174,212,223 do +79 bo NIKL moi vao lo trinh; SUA 27/12 v321: tong buoc TP 1002->1033 do 31 bo NIKL vao lo trinh; SUA 21/12 v311 run13-fix: ch1 152->153, tong 980->981; SUA 22/12 W1-A: 981->1001 (bo v428 vao chang 1, L-08 GĐ2); TOPIK sau va: lo trinh 13+153+138+50+139+168+165+175=1001; SUA 19/12 v308: 880->980 (ch1 +8, ch2 +6, ch4 +34, ch5 +52) (SUA 02/12 v275: gom lai 12 muc van hoa 3/chang 4-7 (dao nguoc v268)) (SUA 27/11 v263: +277 g-step TP, 540->817) (SUA 29/11 v266 W5: +32 o-step, +10 r-step, +4 l-step, b0 ve chang 0, 817->863) (SUA 29/11 v266 W5: +5 v-step the loi v319-v323, 863->868) (SỬA v136 đợt bài Nói TP: +16 bài Nói s0-s15, 517→533) (SỬA v172 F4: +7 buoc bien am b0-b6, 533→540) (SUA 01/11 dot noi-dung-giai-tri: +w2/w3/m1-m4) buoc (SUA 31/10 dot expand16: +4 chang cap 3-6; SUA 31/10 dot expand18: Cap1 72->79, Cap2 71->78, Nen tang 39->41)", d.st === "14,157,138,50,146,174,212,223" && d.tot === 1114, JSON.stringify(d));
  check("Hangul khong doi: 5 bai / 51 muc (SUA v204 V204-7: +2 muc 겹받침, 49 -> 51)", d.hang === 5 && d.hangItems === 51, JSON.stringify(d));
}
{
  /* SUA 30/10 dot expand2: gioi han slice 8-28 (phan dot mo rong cu); 15 bo moi nam o 28-42, ghim o test_expand2_topik. */
  const nv = w.eval("TP_VOCAB.slice(8, 28)");
  check("TOPIK moi: 20 bo / 311 the; SUA 05/12 v284: 300->311 do +11 the vao set 8 'So dem va thoi gian' 15->26", nv.length === 20 && nv.reduce((a, s) => a + s.cards.length, 0) === 311, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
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
  check("Viet TOPIK II: 51x12, 52x12, 53x6, 54x7, bang tieu chi 5+6 (SUA v214 (f): viet lai 51/52/54: 51/52 moi bai 10->12 muc, 54 prompts 3->4 + checklist 5->6; 53 khong doi; SUA W1-C: 53 3->6 de, 54 4->7 de)", wr.t51 === 12 && wr.t52 === 12 && wr.t53 === 6 && wr.t54 === 7 && wr.c53 === 5 && wr.c54 === 6, JSON.stringify(wr));
  const w51ok = w.eval("TP_WRITE[51].items.concat(TP_WRITE[52].items)").every((it) => it.prompt && it.model && it.why);
  check("Viet 51-52: du prompt + dap an mau + ly do", w51ok);
  const w34ok = w.eval("TP_WRITE[53].prompts.concat(TP_WRITE[54].prompts)").every((p) => p.topic && p.prompt && p.model);
  check("Viet 53-54: du de + bai mau", w34ok);
  const e1 = w.eval("tpEst(30,40)"), e2 = w.eval("tpEst(15,20)"), e3 = w.eval("tpEst(10,10)"); /* SUA 28/11 v265: mau so moi Nghe 30/Doc 40 */
  check("tpEst(30,40)=200 cap 2", e1.total === 200 && e1.level === "TOPIK I cấp 2", JSON.stringify(e1));
  check("tpEst(15,20)=100 cap 1", e2.total === 100 && e2.level === "TOPIK I cấp 1", JSON.stringify(e2));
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
  check("Mo buoc w0: 24 muc dien cau (SUA v214 (f): 51+52 = 24, cu 20)", w.document.querySelectorAll(".tpwshow").length === 24, String(w.document.querySelectorAll(".tpwshow").length));
  w.document.querySelector("#tpFinishBtn").click();
  check("w0: xong buoc +10 XP", w.eval("!!state.tpDone['w0']") && w.eval("state.xp") === 20, "xp=" + w.eval("state.xp"));
  w.eval("tpOpenStep('w1','practice')");
  check("Mo buoc w1: 13 de luan (SUA v214 (f): 53+54 = 7, cu 6; SUA W1-C: 53+54 = 13)", w.document.querySelectorAll(".tpwshow2").length === 13, String(w.document.querySelectorAll(".tpwshow2").length));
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
