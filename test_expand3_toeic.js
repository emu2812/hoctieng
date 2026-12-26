// Test dot bo sung 3 TOEIC 30/10/2026.
// Assert: (1) tong that: 31 bo/465 the, lo trinh 27+20+24+21=92 buoc;
// (2) thi thu 200 cau: Nghe 100 (6/25/39/30) + Doc 100 (30/16/54), (SUA 23/12 v315 W3-B: Doc 103->100, P7 57->54, bot 3 cau nhom don; SUA 23/12 v315 F1: Doc 100->103, P7 54->57, +1 nhom don)
// Part 2 dung 3 lua chon, cac Part con lai 4 lua chon, dap an khong don;
// (3) tu moi slice(25,31): 6 bo/90 the (SUA 30/10 dot expand4: gioi han dung dot 3; dot 4 them v31-v48 sau do), du 6 truong, 0 trung kho cu,
// buoc v25-v30 chay duoc va nam dung chang truoc nut kiem tra;
// (4) man thi thu: 200 cau, 120 phut, 200/200, "san sang thi", nop bai luu moc;
// (5) ID video cam = 0 (gom 2 ID khong dung lai).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand3_toeic.js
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
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : ""; }
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const w = loadWindow({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] });
{
  const d = w.eval("({v: TC_VOCAB.length, vc: TC_VOCAB.reduce((a,s)=>a+s.cards.length,0), ml: TC_MOCK_L.length, mr: TC_MOCK_R.length, st: TC_STAGES.map((s)=>s.steps.length).join(','), tot: TC_STAGES.reduce((a,s)=>a+s.steps.length,0)})");
  check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; TOEIC dot 3: 469 bo / 6228 the (SUA 20/12 v308 Đợt C C2: 6154->6226 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B (integrator): 6497->6154 do xoa 343 the trung headword (G2 fix_06), do lai runtime; SUA 19/12 v308: 381/5473->469/6497 Dot A v308) (SUA 07/12 v286: 5708->5473 do 4b dedup 232 the prefix + 3 the bo moi; SUA 20/11 v226: +29 bo/+425 the Barron's 600; SUA 22/11 v235: +14 bo/+200 the ETS/IIBC; SUA 22/11 v236: +41 bo/+614 the ETS/IIBC; SUA 23/11 v242: +4 bo/+56 the Barron's 600) (SUA 30/10 dot expand5: +30 bo); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 05/12 v284: 5702->5706 (+4 the: set 380 17->21, zero/twice/pair/single); SUA 06/12 v285: 5706->5708 do +2 the stack (dong tu)/dozen (v285-008/022)", d.v === 469 && d.vc === 6228, JSON.stringify(d));
  check("TOEIC dot 3: lo trinh 148+306+173+192+143+148=1110 (SUA 20/12 v310 F3: 1104->1110, chang 200 +3, chang 960 +3; SUA 19/12 v308: 304+172+189+143=808->148+306+173+192+143+148=1110) buoc (SUA 02/12 v273: +14 bai Viet w14-w27, 790->804; SUA 29/11 v268 V2+V3: +18 tram g22-g39 +6 bai doc r120-r125 vao lo trinh; SUA 20/11 v226: +29 buoc v290-v318 vao chang 450; SUA 22/11 v235: +14 buoc v319-v332 vao chang 450; SUA 23/11 v242: +4 buoc v374-v377 vao chang 450; SUA 29/11 v266 W4: +8 nhap vai o0-o31 + 4 phat am p4-p7) (v127: +8 bai Noi s0-s7; SUA v152 S15: +8 bai Viet w0-w7, 2 moi chang; SUA v167 F3: +4 buoc phat am p0-p3 (1 dau moi chang)) (SUA 31/10 dot 18: noi 10 tram ngu phap + 30 bai luyen vao lo trinh, sua level 7 tram; truoc dot 18: 123+66+100+59=348); SUA 04/12 v280: buoc TC 301->304 (804->807); SUA 09/12 v287 F-D B21: +p12 topic 6 (chang 600), 807->808", d.st === "148,306,173,192,143,148" && d.tot === 1110, JSON.stringify(d));
  check("TOEIC dot 3: thi thu 100+100=200 cau (SUA 23/12 v315 W3-B: doc 103->100, bot 3 cau P7; SUA 23/12 v315 F1: doc 100->103, +1 nhom don P7)", d.ml === 100 && d.mr === 100, JSON.stringify(d));
  const parts = w.eval("({l1: TC_MOCK_L.filter(q=>q.part===1).length, l2: TC_MOCK_L.filter(q=>q.part===2).length, l3: TC_MOCK_L.filter(q=>q.part===3).length, l4: TC_MOCK_L.filter(q=>q.part===4).length, r5: TC_MOCK_R.filter(q=>q.part===5).length, r6: TC_MOCK_R.filter(q=>q.part===6).length, r7: TC_MOCK_R.filter(q=>q.part===7).length})");
  check("TOEIC dot 3: Nghe dung ti le 6/25/39/30", parts.l1 === 6 && parts.l2 === 25 && parts.l3 === 39 && parts.l4 === 30, JSON.stringify(parts));
  check("TOEIC dot 3: Doc dung ti le 30/16/54 (SUA 23/12 v315 W3-B: P7 57->54; SUA 23/12 v315 F1: P7 54->57, +1 nhom don)", parts.r5 === 30 && parts.r6 === 16 && parts.r7 === 54, JSON.stringify(parts));
  // Luu y: mock CU co cau 3 lua chon o ca P3/P4/P5/P7, nen quy tac 3/4 lua chon
  // chi ap cho mock MOI dot 3 (TC_MOCK3_*); mock cu giu nguyen, khong sua.
  const optOk = w.eval("TC_MOCK3_L.every(function(q){return q.part===2 ? q.o.length===3 : q.o.length===4;}) && TC_MOCK3_R.every(function(q){return q.o.length===4;})");
  check("TOEIC dot 3: mock moi: Part 2 co 3 lua chon, cac Part con lai 4 lua chon", optOk);
  // P5 la cau dien tu don: chinh cau hoi (q) la de bai, khong can script/passage rieng.
  const fields = w.eval("TC_MOCK_L.every(function(q){return q.script && q.q && q.o && q.a>=0 && q.a<q.o.length && q.why;}) && TC_MOCK_R.every(function(q){return q.q && q.o && q.a>=0 && q.a<q.o.length && q.why;}) && TC_MOCK3_R.every(function(q){return q.part===5 || q.script || q.passage;})");
  check("TOEIC dot 3: mock du truong (Nghe co script; Doc co cau hoi/lua chon/dap an/giai thich; mock moi Doc co script hoac passage, tru P5)", fields);
  const dist = w.eval("({l: [0,1,2,3].map(function(i){return TC_MOCK_L.filter(function(q){return q.a===i;}).length;}), r: [0,1,2,3].map(function(i){return TC_MOCK_R.filter(function(q){return q.a===i;}).length;})})");
  check("TOEIC dot 3: dap an khong don mot vi tri (moi vi tri >= 10)", dist.l.every(n => n >= 10) && dist.r.every(n => n >= 10), JSON.stringify(dist));
  const est = w.eval("tcEst(100,100)");
  check("TOEIC dot 3: tcEst(100,100).total = 990 (SUA 23/12 v315 W3-B: ve 990 do mau so Doc 103->100; SUA 23/12 v315 F1: mau so Doc mac dinh 100->103)", est.total === 990, JSON.stringify(est));
  const est2 = w.eval("tcEst(50,50)");
  check("TOEIC dot 3: tcEst(50,50).total = 400 (SUA 23/12 v315 W3-B: ve 400 do mau so Doc 103->100: Wellington 225+175; SUA 23/12 v315 F1: mau so Doc mac dinh 100->103: Wellington 225+165; SUA 02/12 v273: bang Wellington 225+175)", est2.total === 400, JSON.stringify(est2));
}
{
  const nv = w.eval("TC_VOCAB.slice(25,31)");
  check("TOEIC moi dot 3: 6 bo / 86 the (SUA 07/12 v286: 90->86 do 4b gop/xoa the trong dot)", nv.length === 6 && nv.reduce((a, s) => a + s.cards.length, 0) === 86, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("TOEIC moi dot 3: the du 6 truong", nv.every((s) => s.cards.every((c) => c.w && c.ipa && c.vi && c.col && c.ex && c.exv)));
  const oldWords = new Set(w.eval("TC_VOCAB.slice(0,25)").flatMap((s) => s.cards.map((c) => c.w.toLowerCase())));
  const overlap = nv.flatMap((s) => s.cards.map((c) => c.w)).filter((x) => oldWords.has(x.toLowerCase()));
  check("TOEIC moi dot 3: 0 trung tu kho cu", overlap.length === 0, overlap.join(","));
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.w.toLowerCase()));
  check("TOEIC moi dot 3: 0 trung trong dot moi", new Set(allNew).size === allNew.length);
  const metas = w.eval("[25,26,27,28,29,30].map(function(i){ return tcStepMeta('v'+i); })");
  check("TOEIC moi dot 3: buoc v25-v30 chay duoc qua tcStepMeta", metas.every((m) => m && m.kind === "vocab"), JSON.stringify(metas));
// SUA 19/12 v308: chang 200 chen dau -> 450/600/750/900 la TC_STAGES[1..4] (cu [0..3])
    const s600 = w.eval("TC_STAGES[2].steps"), s750 = w.eval("TC_STAGES[3].steps"), s900 = w.eval("TC_STAGES[4].steps");
  check("TOEIC moi dot 3: v25,v26 o chang 600 truoc c1", ["v25", "v26"].every(v => s600.includes(v)) && s600.indexOf("v25") < s600.indexOf("c1"));
  check("TOEIC moi dot 3: v27,v28 o chang 750 truoc c2", ["v27", "v28"].every(v => s750.includes(v)) && s750.indexOf("v27") < s750.indexOf("c2"));
  check("TOEIC moi dot 3: v29,v30 o chang 900 truoc c3", ["v29", "v30"].every(v => s900.includes(v)) && s900.indexOf("v29") < s900.indexOf("c3"));
}
{
  w.eval("tcOpenStep('m0','practice')");
  const t = txt(w, "#app");
  check("TOEIC dot 3: man thi thu ghi 200 cau + 120 phut + san sang thi (SUA 23/12 v315 W3-B: 203->200 cau; SUA 23/12 v315 F1: 200->203 cau, bo 200/200)",
    t.includes("200 câu") && t.includes("120 phút") && t.includes("sẵn sàng thi") && !!w.document.querySelector("#tcMockStart"), t.slice(0, 200));
  w.document.querySelector("#tcMockStart").click();
  check("TOEIC dot 3: bat dau thi thu: 200 cau hoi + dong ho (SUA 23/12 v315 W3-B: 203->200; SUA 23/12 v315 F1: 200->203, +1 nhom don P7)",
    w.document.querySelectorAll(".tcq").length === 200 && !!w.document.querySelector("#tcMockClock"));
  w.document.querySelector("#tcMockSubmit").click();
  check("TOEIC dot 3: nop bai trang: luu moc + danh dau xong",
    w.eval("state.tcMockTests.length") === 1 && w.eval("state.tcDone['m0']") === true);
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("TOEIC dot 3: ID video cam = 0 ca 2 file (gom 2 ID khong dung lai)",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
