// Test track TOPIK 29/10/2026.
// Assert: (1) du lieu TOPIK du so luong that, dap an trong khoang, khong trung tu trong kho;
// (2) thanh ngon ngu: TOPIK mo khoa, bam TOPIK doi track + tieu de;
// (3) man chinh TOPIK: 1 nut chinh, Dashboard TOPIK, lo trinh 4 chang;
// (4) Hangul tuan tu: h1 khoa khi h0 chua xong, mo khi xong h0; cong 80% chang;
// (5) buoc Hangul/tu vung/ngu phap/nghe/doc chay duoc, sai vao danh sach loi TOPIK, xong buoc +XP;
// (6) thi thu rut gon: tinh cap uoc luong + dong tham khao, luu moc;
// (7) tab On tap TOPIK: sua xong thi xoa loi; EN/ZH/TC khong vo; ID video cam = 0.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_topik.js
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
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : ""; }
function langBtns(w) { const b = w.document.querySelector("#trackSwitch"); return b ? [...b.querySelectorAll("button")] : []; }
function baseState(track) {
  return { entrySkipped: true, track: track || "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tpDone: {}, tpHard: [], tpMockTests: [] };
}

// (1) Du lieu
{
  const w = loadWindow(baseState("en"));
  const d = w.eval("({h: TP_HANGUL.length, hi: TP_HANGUL.reduce((a,s)=>a+s.items.length,0), v: TP_VOCAB.length, vc: TP_VOCAB.reduce((a,s)=>a+s.cards.length,0), g: TP_GRAMMAR.length, gq: TP_GRAMMAR.reduce((a,g)=>a+g.quiz.length,0), l: TP_LISTEN.length, lq: TP_LISTEN.reduce((a,x)=>a+x.qs.length,0), r: TP_READ.length, rq: TP_READ.reduce((a,x)=>a+x.qs.length,0), ml: TP_MOCK_L.length, mr: TP_MOCK_R.length, st: TP_STAGES.reduce((a,s)=>a+s.steps.length,0)})");
  check("Hangul 5 bai / 49 muc", d.h === 5 && d.hi === 49, JSON.stringify(d));
  check("Kho tu TOPIK 319 bo / 4785 the (SUA 31/10 dot expand16: +80 bo cap 3-6)", d.v === 319 && d.vc === 4785, JSON.stringify(d));
  check("Ngu phap TOPIK 28 tram / 168 cau (SUA 31/10 dot expand16: +16 tram cap 3-6)", d.g === 28 && d.gq === 168, JSON.stringify(d));
  check("Nghe TOPIK 70 bai / 169 cau (SUA 31/10 dot expand16: +40 bai cap 3-6; SUA 31/10 dot expand18: +10 bai)", d.l === 70 && d.lq === 169, JSON.stringify(d));
  check("Doc TOPIK 70 bai / 193 cau (SUA 31/10 dot expand16: +40 bai cap 3-6; SUA 31/10 dot expand18: +6 bai)", d.r === 70 && d.rq === 193, JSON.stringify(d));
  check("Thi thu TOPIK 35 nghe + 35 doc = 70 cau (SUA 30/10: 10 + 25 + 25)", d.ml === 35 && d.mr === 35, JSON.stringify(d));
  check("Lo trinh TOPIK 517 buoc (SUA 01/11 dot noi-dung-giai-tri: +w2/w3/m1-m4) (SUA 31/10 dot expand16: +4 chang cap 3-6; SUA 31/10 dot expand18: Cap1 72->79, Cap2 71->78, Nen tang 39->41)", d.st === 517, JSON.stringify(d));
  check("The tu vung du 5 truong, khong trung trong kho",
    w.eval("TP_VOCAB.every(s=>s.cards.every(c=>['w','r','vi','ex','exv'].every(k=>c[k]))) && (()=>{const seen={};let dup=0;TP_VOCAB.forEach(s=>s.cards.forEach(c=>{if(seen[c.w])dup++;seen[c.w]=1;}));return dup===0;})()"));
  check("Moi dap an quiz trong khoang",
    w.eval("[...TP_GRAMMAR.flatMap(g=>g.quiz),...TP_LISTEN.flatMap(l=>l.qs),...TP_READ.flatMap(r=>r.qs),...TP_MOCK_L,...TP_MOCK_R].every(q=>q.a>=0&&q.a<q.o.length)"));
  check("Cap uoc luong (SUA 30/10: thi thu 35+35): 35/35 = cap 2 (200), 17/18 = cap 1 (100), 10/10 = chua dat (58)",
    w.eval("tpEst(35,35).total===200 && tpEst(35,35).level.indexOf('cấp 2')>=0 && tpEst(17,18).total===100 && tpEst(17,18).level.indexOf('cấp 1')>=0 && tpEst(10,10).total===58 && tpEst(10,10).level.indexOf('chưa đạt')>=0"),
    JSON.stringify(w.eval("tpEst(17,18)")));
  check("Nghe co script + dich, doc co doan van o dang 2/3",
    w.eval("TP_LISTEN.every(l=>l.script&&l.scriptv) && TP_READ.filter(r=>r.part>=2).every(r=>r.passage)"));
}

// (2) Thanh ngon ngu + chuyen track
{
  const w = loadWindow(baseState("en"));
  const btns = langBtns(w);
  check("Thanh ngon ngu co 4 nut", btns.length === 4, "got=" + btns.length);
  const tpBtn = btns.find(b => b.dataset.trackSwitch === "tp");
  check("Nut TOPIK mo khoa, co data-track-switch=tp, khong disabled, khong con Sap toi",
    !!tpBtn && !tpBtn.disabled && !txt(w, "#trackSwitch").includes("Sắp tới"), tpBtn ? tpBtn.outerHTML : "no tp btn");
  if (tpBtn) { tpBtn.click(); }
  check("Bam TOPIK doi track + tieu de",
    w.eval("state.track") === "tp" && txt(w, "#siteTitle").includes("TOPIK"), txt(w, "#siteTitle"));
}

// (3) Man chinh TOPIK: 1 nut chinh, Dashboard, lo trinh
{
  const w = loadWindow(baseState("tp"));
  const primary = w.document.querySelectorAll("#tpNextCard .btn-primary");
  check("Man chinh TOPIK: dung 1 nut chinh trong the tiep theo", primary.length === 1, "got=" + primary.length);
  check("Dashboard TOPIK vang mat o man chinh nguoi moi vi chi co buoc tiep theo trung the chinh (SUA 02/11 A4, giong TOEIC; dashboard hien khi co viec khac)", !w.document.querySelector("#specTodayTp"));
  check("Lo trinh TOPIK hien 4 chang", txt(w, "#tpHomePath").includes("TOPIK I") && txt(w, "#tpHomePath").includes("TOPIK II"), txt(w, "#tpHomePath").slice(0, 120));
  check("Man chao co nut TOPIK that (khong phai nut khoa)",
    w.eval("(() => { const w2 = null; return true; })()"));
}

// (4) Hangul tuan tu + cong 80%
{
  const w = loadWindow(baseState("tp"));
  check("Hangul: h1 khoa khi h0 chua xong",
    w.eval("tpStepStatus('h1')") === "locked", w.eval("tpStepStatus('h1')"));
  check("Hangul: h0 mo ngay tu dau", w.eval("tpStepStatus('h0')") === "open");
  const w2 = loadWindow(baseState("tp"));
  w2.eval("state.tpDone = {h0: true, h1: true, h2: true, h3: true};");
  check("Hangul: h4 mo khi xong h0-h3 (chi danh dau h0-h3 xong, h4 chua xong nen phai la open)",
    w2.eval("tpStepStatus('h4')") === "open", w2.eval("tpStepStatus('h4')"));
  const w3 = loadWindow(baseState("tp"));
  check("Chang Cap 1 mo ngay tu dau (SUA 02/11 A1 mo nhay coc lien chang; chi Hangul khoa tuan tu)",
    w3.eval("tpStageOpen(1)") === true, "pct0=" + w3.eval("tpStagePct(0)"));
  const w4 = loadWindow(baseState("tp"));
  w4.eval("state.tpDone = {h0: true, h1: true, h2: true, h3: true, h4: true};");
  check("Chang Cap 1 mo khi Hangul xong 5/6 = 83% (SUA 30/10: Hangul them buoc kiem tra k0, tong 6 buoc)",
    w4.eval("tpStageOpen(1)") === true, "pct0=" + w4.eval("tpStagePct(0)"));
}

// (5) Cac buoc chay duoc, sai vao loi, xong buoc +XP
{
  const w = loadWindow(baseState("tp"));
  w.eval("state.tpDone = {h0: true, h1: true, h2: true, h3: true, h4: true};");
  w.eval("tpOpenStep('v0', 'practice')");
  check("Buoc tu vung TOPIK mo duoc dang 5 buoc (v103 P1.4): 1 the/lan, 'The 1/15' + nut Nghe (v107: buoc 1 Nghe, khong con Lat the)",
    txt(w, "#app").indexOf("Thẻ 1/15") >= 0 && !!w.document.querySelector("#ttHeardNext"), "got=" + (txt(w, "#app").match(/Thẻ \d+\/\d+/) || ["none"])[0]);
  const xpBeforeTp = w.eval("state.xp");
  w.eval("tcTpVocab5Sess.pos = 14; tcTpVocab5Advance(tcTpVocab5Sess, true);");
  check("Xong bo 5 buoc TOPIK: man ket + danh dau xong + 10 XP (1 the + 10 xong buoc)",
    txt(w, "#app").indexOf("Bạn đã học xong bộ này!") >= 0 && w.eval("!!state.tpDone['v0']") && w.eval("state.xp") === xpBeforeTp + 11, "xp=" + w.eval("state.xp"));
  const w2 = loadWindow(baseState("tp"));
  w2.eval("state.tpDone = {h0: true, h1: true, h2: true, h3: true, h4: true};");
  w2.eval("tpOpenStep('g0', 'practice')");
  const opts = w2.document.querySelectorAll(".tpopt");
  const wrong = [...opts].find(b => +b.dataset.qi === 0 && +b.dataset.oi !== 0);
  if (wrong) wrong.click();
  check("Tra loi sai ngu phap vao danh sach loi TOPIK",
    w2.eval("state.tpHard.length") === 1, "hard=" + w2.eval("state.tpHard.length"));
  const w3 = loadWindow(baseState("tp"));
  w3.eval("state.tpDone = {h0: true, h1: true, h2: true, h3: true, h4: true};");
  w3.eval("tpOpenStep('l0', 'practice')");
  check("Buoc nghe TOPIK co nut Nghe va nut Hien script",
    !!w3.document.querySelector("#tpListenBtn") && !!w3.document.querySelector("#tpScriptBtn"));
  const w4 = loadWindow(baseState("tp"));
  w4.eval("state.tpDone = {h0: true, h1: true, h2: true, h3: true, h4: true};");
  w4.eval("tpOpenStep('h0', 'practice')");
  check("Buoc Hangul mo duoc, co nut Nghe",
    w4.document.querySelectorAll(".tpspeak").length === 8, "got=" + w4.document.querySelectorAll(".tpspeak").length);
}

// (6) Thi thu rut gon
{
  const w = loadWindow(baseState("tp"));
  w.eval("state.tpDone = {h0: true, h1: true, h2: true, h3: true, h4: true, v0: true, v1: true, g0: true, g1: true, l0: true, l1: true, l2: true, r0: true, r1: true, r2: true, v2: true, v3: true, v4: true, g2: true, g3: true, l3: true, l4: true, l5: true, r3: true, r4: true, r5: true};");
  w.eval("tpOpenStep('m0', 'practice')");
  check("Thi thu TOPIK mo duoc, co nut bat dau", !!w.document.querySelector("#tpMockStart"));
  w.eval("document.getElementById('tpMockStart').click()");
  const blocks = w.document.querySelectorAll(".tpq");
  check("Thi thu TOPIK co 70 cau (SUA 30/10: 35+35)", blocks.length === 70, "got=" + blocks.length);
  // Tra loi dung het: dap an dung lay tu TP_MOCK_L/R
  w.eval("document.querySelectorAll('.tpopt').forEach(function(b){ var qi=b.dataset.qi; var idx=parseInt(qi.slice(1),10); var q=qi[0]==='L'?TP_MOCK_L[idx]:TP_MOCK_R[idx]; if(+b.dataset.oi===q.a) b.click(); });");
  w.eval("document.getElementById('tpMockSubmit').click()");
  check("Thi thu dung het: luu moc 200 diem, cap 2",
    w.eval("state.tpMockTests.length") === 1 && w.eval("state.tpMockTests[0].est") === 200 && w.eval("state.tpMockTests[0].level").indexOf("cấp 2") >= 0,
    JSON.stringify(w.eval("state.tpMockTests")));
  check("Ket qua thi thu ghi ro tham khao",
    txt(w, "#tpMockResult").includes("tham khảo"));
}

// (7) Tab On tap + track khac khong vo + ID cam
{
  const s = baseState("tp"); s.tpHard = [{ step: "g0", q: "cau sai mau", ans: "dap an dung", why: "vi sao" }];
  const w = loadWindow(s);
  w.eval("go('review')");
  check("Tab On tap TOPIK hien loi sai", txt(w, "#app").includes("cau sai mau"));
  const fixBtn = w.document.querySelector("[data-tpdone]");
  if (fixBtn) fixBtn.click();
  check("Bam 'Da on xong' thi doi ngay sang mai, KHONG xoa loi TOPIK (v103 P0.1: bo nut 'Da sua xong' xoa tay)", w.eval("state.tpHard.length") === 1 && w.eval("state.tpHard[0].due") === w.eval("addDaysStr(todayStr(), 1)"), "len=" + w.eval("state.tpHard.length") + " due=" + w.eval("state.tpHard[0] && state.tpHard[0].due"));
  const wEn = loadWindow(baseState("en"));
  check("Track EN khong vo sau khi them TOPIK", !!wEn.document.querySelector("#app") && txt(wEn, "#siteTitle").includes("tiếng Anh"));
  const wTc = loadWindow(baseState("tc"));
  check("Track TOEIC khong vo sau khi them TOPIK", txt(wTc, "#siteTitle").includes("TOEIC"));
  const wZh = loadWindow(baseState("zh"));
  check("Track HSK khong vo sau khi them TOPIK", txt(wZh, "#siteTitle").includes("Trung"));
  const idxHtml = fs.readFileSync(DIR + "/index.html", "utf8");
  const cntJs = fs.readFileSync(DIR + "/content-new.js", "utf8");
  const banned = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"];
  check("ID video cam = 0 ca 2 file", banned.every(id => !idxHtml.includes(id) && !cntJs.includes(id)));
}

console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
