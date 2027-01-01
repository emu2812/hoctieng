// Test dot mo rong TOEIC 30/10/2026 (chi append, khong sua noi dung cu).
// Assert: (1) so luong that sau va: 19 bo/285 the, 12 tram, Nghe 20 bai/40 cau,
// Doc 24 bai/54 cau, thi thu 50+50=100 cau, kiem tra cuoi chang 30 cau x 4,
// lo trinh 21+18+22+19=80 buoc; (2) phan moi (slice tu chi so cu) du truong,
// dap an trong khoang, giai thich day du, khong trung tu trong kho cu;
// (3) tcEst theo do dai mang moi; buoc kiem tra c0 chay duoc, sai vao tcHard,
// xong +10 XP; (4) ID video cam = 0.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand_toeic.js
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
  // SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
  w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"];
const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
{
  const d = w.eval("({v: TC_VOCAB.length, vc: TC_VOCAB.reduce((a,s)=>a+s.cards.length,0), g: TC_GRAMMAR.length, gq: TC_GRAMMAR.reduce((a,x)=>a+x.quiz.length,0), l: TC_LISTEN.length, lq: TC_LISTEN.reduce((a,x)=>a+x.qs.length,0), r: TC_READ.length, rq: TC_READ.reduce((a,x)=>a+x.qs.length,0), ml: TC_MOCK_L.length, mr: TC_MOCK_R.length, ck: TC_CHECK_ALL.map((s)=>s.qs.length).join(','), st: TC_STAGES.map((s)=>s.steps.length).join(','), tot: TC_STAGES.reduce((a,s)=>a+s.steps.length,0)})");
  check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; TOEIC sau va: 469 bo / 6228 the (SUA 20/12 v308 Đợt C C2: 6154->6226 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B (integrator): 6497->6154 do xoa 343 the trung headword (G2 fix_06), do lai runtime; SUA 19/12 v308: 381/5473->469/6497 Dot A v308) (SUA 07/12 v286: 5708->5473 do 4b dedup 232 the prefix + 3 the bo moi; SUA 20/11 v226: +29 bo/+425 the Barron's 600; SUA 22/11 v235: +14 bo/+200 the ETS/IIBC; SUA 22/11 v236: +41 bo/+614 the ETS/IIBC; SUA 23/11 v242: +4 bo/+56 the Barron's 600) (SUA 30/10 dot expand5: +30 bo; truoc do dot expand4: 49/735); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 05/12 v284: 5702->5706 (+4 the: set 380 17->21, zero/twice/pair/single); SUA 06/12 v285: 5706->5708 do +2 the stack (dong tu)/dozen (v285-008/022)", d.v === 469 && d.vc === 6228, JSON.stringify(d));
  check("SUA 31/12 v332: TOEIC 58 tram/348 cau -> 60/360 do +2 tram A13 g58/g59 (moi tram 6 cau); TOEIC sau va: 58 tram / 348 cau (SUA 20/12 v310 F3: 52/312->58/348, +6 tram g52-g57; SUA 19/12 v308: 40/240->52/312, +12 tram g40-g51) (SUA v191: 22 + 10 tram moi; SUA 15/11 v193: +2 tram; SUA 17/11 v213 dot C: +1 tram P2-11 phan tu lam tinh tu; SUA 27/11 v262: +5 tram TC-33..TC-37; cac so con lai khong doi: tu 333/4975, nghe 160, doc 126, thi thu 200, chang 188/137/163/120 (SUA dot (c2)))", d.g === 60 && d.gq === 360, JSON.stringify(d));
  check("SUA 01/01 v335: 240/480->242/486 do F4 +2 hoi thoai Part 3; TOEIC sau va: Nghe 240 bai / 480 cau (SUA 19/12 v308: 160/320->240/480) (SUA dot (c2): +60 bai / +102 cau; truoc dot (c2): 100 bai / 218 cau)", d.l === 242 && d.lq === 486, JSON.stringify(d));
  check("TOEIC sau va: Doc 241 bai / 849 cau (SUA 23/12 v315 F5c+F5c2: 194/614->241/849, +47 bai P7 da van ban x 5 cau; SUA 20/12 v308 Dot B (integrator): 602->614 do G2-TC fix_05 them cau 5 cho 12 bo P7; SUA 19/12 v308: 130/406->194/602) (SUA dot (c2): +37 bai / +97 cau; truoc dot (c2): 83 bai / 263 cau; SUA 28/11 v264: +6 bai P7 da van ban / +30 cau)", d.r === 241 && d.rq === 849, JSON.stringify(d));
  check("TOEIC sau va: thi thu 100+100=200 cau (SUA 23/12 v315 W3-B: doc 103->100, bot 3 cau P7; SUA 23/12 v315 F1: doc 100->103, +1 nhom don P7; SUA 30/10 dot expand3)", d.ml === 100 && d.mr === 100, JSON.stringify(d));
  check("TOEIC sau va: kiem tra 30 cau x 6 chang (SUA 19/12 v308: x4->x6)", d.ck === "30,30,30,30,30,30", d.ck);
  check("TOEIC sau va: lo trinh 149+306+174+192+143+148=1112 (SUA 20/12 v310 F3: chang 200 +3 (g52-g54), chang 960 +3 (g55-g57); SUA 19/12 v308: 304+172+189+143=808->145+306+173+192+143+145=1104) buoc (SUA 02/12 v273: +14 bai Viet w14-w27, 790->804; SUA 29/11 v268 V2+V3: +18 tram g22-g39 +6 bai doc r120-r125 vao lo trinh; SUA 20/11 v226: +29 buoc v290-v318 vao chang 450; SUA 22/11 v235: +14 buoc v319-v332 vao chang 450; SUA 23/11 v242: +4 buoc v374-v377 vao chang 450; SUA 29/11 v266 W4: +8 nhap vai o0-o31 + 4 phat am p4-p7) (v127: +8 bai Noi s0-s7; SUA v152 S15: +8 bai Viet w0-w7, 2 moi chang; SUA v167 F3: +4 buoc phat am p0-p3 (1 dau moi chang)) (SUA dot (c2): 750 +49, 900 +48; truoc dot (c2): 186+135+112+70=503); SUA 04/12 v280: buoc TC 301->304 (804->807); SUA 09/12 v287 F-D B21: +p12 topic 6 (chang 600), 807->808", d.st === "149,306,174,192,143,148" && d.tot === 1112, JSON.stringify(d));
}
{
  // Phan moi: slice tu chi so cu (vocab 8, grammar 6, listen 10, read 12, mock 10)
  /* SUA 30/10 dot expand2: gioi han slice 8-19 (phan dot mo rong cu); 6 bo moi nam o 19-24, ghim o test_expand2_toeic. */
  const nv = w.eval("TC_VOCAB.slice(8, 19)");
  check("TOEIC moi: 11 bo / 165 the", nv.length === 11 && nv.reduce((a, s) => a + s.cards.length, 0) === 165, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  const fieldsOk = nv.every((s) => s.cards.every((c) => c.w && c.ipa && c.vi && c.col && c.ex && c.exv));
  check("TOEIC moi: the du 6 truong", fieldsOk);
  const oldWords = new Set(w.eval("TC_VOCAB.slice(0,8)").flatMap((s) => s.cards.map((c) => c.w)));
  const overlap = nv.flatMap((s) => s.cards.map((c) => c.w)).filter((x) => oldWords.has(x));
  check("TOEIC moi: 0 trung tu kho cu", overlap.length === 0, overlap.join(","));
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.w));
  check("TOEIC moi: 0 trung trong dot moi", new Set(allNew).size === allNew.length);
  const g = w.eval("TC_GRAMMAR.slice(6, 12)"); // SUA 31/10 dot 17: siet lat cat ve dung 6 tram dot cu (chi so 6-11); 10 tram dot 17 nam sau 12, ghim rieng o test_expand17_toeic_grammar — tien le nhu slice vocab 8-19, nghe 10-20, doc 12-24 trong chinh file nay
  check("TOEIC moi: 6 tram x 6 cau", g.length === 6 && g.every((x) => x.quiz.length === 6), g.map((x) => x.quiz.length).join(","));
  const gOk = g.every((x) => x.quiz.every((q) => q.o && q.a >= 0 && q.a < q.o.length && q.why));
  check("TOEIC moi: dap an trong khoang + giai thich", gOk);
  const l = w.eval("TC_LISTEN.slice(10, 20)"); // SUA 31/10 dot expand15: gioi han batch cu (20 bai moi nam o 20-39)
  check("TOEIC moi: 10 bai Nghe / 22 cau", l.length === 10 && l.reduce((a, x) => a + x.qs.length, 0) === 22, l.reduce((a, x) => a + x.qs.length, 0));
  const r = w.eval("TC_READ.slice(12, 24)"); // SUA 31/10 dot expand15: gioi han batch cu (10 bai moi nam o 24-33)
  check("TOEIC moi: 12 bai Doc / 30 cau", r.length === 12 && r.reduce((a, x) => a + x.qs.length, 0) === 30, r.reduce((a, x) => a + x.qs.length, 0));
  const mqOk = w.eval("TC_MOCK_L.slice(10).concat(TC_MOCK_R.slice(10))").every((q) => q.o && q.a >= 0 && q.a < q.o.length && q.why);
  check("TOEIC moi: cau thi thu dap an trong khoang + giai thich", mqOk);
  const ckOk = w.eval("TC_CHECK_ALL").every((s) => s.qs.every((q) => q.o && q.a >= 0 && q.a < q.o.length && q.why));
  check("TOEIC moi: cau kiem tra dap an trong khoang + giai thich", ckOk);
}
{
  const e1 = w.eval("tcEst(50,50)"), e2 = w.eval("tcEst(25,25)"), e3 = w.eval("tcEst(0,0)");
  check("tcEst(50,50)=400 (SUA 23/12 v315 W3-B: ve 400, Doc ve 175 do mau so Doc mac dinh 103->100; SUA 23/12 v315 F1: mau so Doc mac dinh 100->103: Wellington 225+165; SUA 02/12 v273: bang Wellington 225+175; SUA 30/10 dot expand3: mau so 100)", e1.total === 400 && e1.l === 225 && e1.r === 175, JSON.stringify(e1));
  check("tcEst(25,25)=80 (SUA 23/12 v315 W3-B: ve 80, Doc ve 30 do mau so Doc mac dinh 103->100; SUA 23/12 v315 F1: mau so Doc mac dinh 100->103: noi suy Wellington Nghe 50 + Doc 25; SUA 02/12 v273: noi suy Wellington Nghe 50 + Doc 30)", e2.total === 80, JSON.stringify(e2));
  check("tcEst(0,0)=10 (san toi thieu)", e3.total === 10, JSON.stringify(e3));
  const m0 = w.eval("tcStepMeta('c0')"), m3 = w.eval("tcStepMeta('c3')");
  check("Buoc kiem tra c0/c3 co meta kind=check", m0 && m0.kind === "check" && m3 && m3.kind === "check", JSON.stringify(m0) + " " + JSON.stringify(m3));
}
{
  // Buoc kiem tra c0 chay duoc: 30 cau, tra loi het, xong +10 XP, sai vao tcHard
  w.eval("tcOpenStep('c0','practice')");
  const blocks = w.document.querySelectorAll(".tcq").length;
  check("Mo buoc c0: 30 cau hoi", blocks === 30, String(blocks));
  w.document.querySelectorAll(".tcq").forEach((b) => { const btn = b.querySelector(".tcopt"); if (btn) btn.click(); });
  const fin = w.document.querySelector("#tcFinishBtn");
  check("c0: xong het cau thi nut Xong mo", fin && !fin.disabled);
  fin.click();
  check("c0: xong buoc +10 XP, ghi tcDone", w.eval("!!state.tcDone['c0']") && w.eval("state.xp") === 10, "xp=" + w.eval("state.xp"));
}
{
  const src = fs.readFileSync(DIR + "/content-new.js", "utf8") + fs.readFileSync(DIR + "/index.html", "utf8");
  const found = BANNED.filter((id) => src.includes(id));
  check("ID video cam = 0", found.length === 0, found.join(","));
}
console.log("\nTONG EXPAND TOEIC: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
