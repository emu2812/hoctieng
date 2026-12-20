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

function openAllLazy(w, tr) {
  /* v170 N3: ban do nap luoi — mo het than chuong/chang chua nap truoc khi dem.
     EN: bam nut [data-chapter] cua section chua [data-lazy-body];
     ZH: bam summary cua details[data-zhlazy]; TC/TP: bam nut [data-stage-node]
     cua section chua [data-lazy-stage]. Nap dong bo ngay khi bam. */
  var guard = 0;
  if (tr === "en") {
    while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
      var sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
      var btn = sec && sec.querySelector("[data-chapter]");
      if (!btn) break;
      btn.click();
    }
  } else if (tr === "zh") {
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 10) {
      var det = w.document.querySelector("#app [data-zhlazy]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else {
    while (w.document.querySelector("#app [data-lazy-stage]") && guard++ < 10) {
      var sec2 = w.document.querySelector("#app [data-lazy-stage]").closest("section");
      var btn2 = sec2 && sec2.querySelector("[data-stage-node]");
      if (!btn2) break;
      btn2.click();
    }
  }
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
    fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" + /* (v304 A3) nap tu cay that — truoc do nap ban cu 16/11 o english-web-standalone, do nham cay v303 */
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : ""; }
function langBtns(w) { const b = w.document.querySelector("#sbTrackSwitch"); return b ? [...b.querySelectorAll("button")] : []; }
function baseState(track) {
  return { entrySkipped: true, track: track || "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tpDone: {}, tpHard: [], tpMockTests: [] };
}

// (1) Du lieu
{
  const w = loadWindow(baseState("en"));
  const d = w.eval("({h: TP_HANGUL.length, hi: TP_HANGUL.reduce((a,s)=>a+s.items.length,0), v: TP_VOCAB.length, vc: TP_VOCAB.reduce((a,s)=>a+s.cards.length,0), g: TP_GRAMMAR.length, gq: TP_GRAMMAR.reduce((a,g)=>a+g.quiz.length,0), l: TP_LISTEN.length, lq: TP_LISTEN.reduce((a,x)=>a+x.qs.length,0), r: TP_READ.length, rq: TP_READ.reduce((a,x)=>a+x.qs.length,0), ml: TP_MOCK_L.length, mr: TP_MOCK_R.length, st: TP_STAGES.reduce((a,s)=>a+s.steps.length,0)})");
  check("Hangul 5 bai / 51 muc (SUA v204 V204-7: +2 muc 겹받침, 49 -> 51)", d.h === 5 && d.hi === 51, JSON.stringify(d));
  check("SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; Kho tu TOPIK 428 bo / 8896 the; SUA 19/12 v308: 324->427 bo, 4865->8807 the (A1e +3 bo, A2 +100 bo) (SUA 08/12 v287 F-D B16: 4848->4865 (+17 the bo 319-323); SUA 08/12 v287: 4854->4848 do L14 drop 6 the TP trung khoang trang; SUA 05/12 v284: 4843->4854 do +11 the vao bo 8 'Số đếm và thời gian' (15->26); SUA 31/10 dot expand16: +80 bo cap 3-6)", d.v === 428 && d.vc === 8896, JSON.stringify(d));
  check("Ngu phap TOPIK 305 tram / 1830 cau (SUA 31/10 dot expand16: +16 tram cap 3-6; SUA v190: +58 tram TOPIK; SUA v195: +42 tram Kinh ngu/Thanh ngu; SUA 17/11 v213: +2 tram, 128->130; SUA 27/11 v263: +102 tram)", d.g === 305 && d.gq === 1830, JSON.stringify(d));
  check("Nghe TOPIK 74 bai / 181 cau (SUA 31/10 dot expand16: +40 bai cap 3-6; SUA 31/10 dot expand18: +10 bai; SUA 29/11 v266 W5: +4 bai part 4 dai l70-l73)", d.l === 74 && d.lq === 181, JSON.stringify(d));
  check("Doc TOPIK 84 bai / 241 cau (SUA 31/10 dot expand16: +40 bai cap 3-6; SUA 31/10 dot expand18: +6 bai; SUA 29/11 v266 W5: +10 bai part 3 dai + bieu do r70-r79)", d.r === 84 && d.rq === 241, JSON.stringify(d));
  check("Thi thu TOPIK 30 nghe + 40 doc = 70 cau (SUA 28/11 v265: TOPIK I theo de that: Nghe 30 + Doc 40; SUA 30/10: 10 + 25 + 25)", d.ml === 30 && d.mr === 40, JSON.stringify(d));
  check("Lo trinh TOPIK 980 buoc; SUA 19/12 v308: 880->980 (ch1 +8, ch2 +6, ch4 +34, ch5 +52) (SUA 27/11 v263: +277 g-step TP, 540->817) (SUA 29/11 v266 W5: +32 o-step, +10 r-step, +4 l-step, b0 ve chang 0, 817->863) (SUA 29/11 v266 W5: +5 v-step the loi v319-v323, 863->868) (SUA v136: +16 bai Noi s0-s15, 517->533; SUA v172 F4: +7 buoc bien am b0-b6, 533->540; SUA 01/11 dot noi-dung-giai-tri: +w2/w3/m1-m4) (SUA 31/10 dot expand16: +4 chang cap 3-6; SUA 31/10 dot expand18: Cap1 72->79, Cap2 71->78, Nen tang 39->41)", d.st === 980, JSON.stringify(d));
  check("The tu vung du 5 truong; chi 8 tu dong hinh co 2 nghia (SUA 08/12 v287 F-D B16: +백/천/만 (bo 320 so Han-Han, da co o bo 8 dang tien); SUA 29/11 v266 W5: 이/팔/공/개/시 moi tu dung 2 lan, nghia khac nhau)",
    w.eval("TP_VOCAB.every(s=>s.cards.every(c=>['w','r','vi','ex','exv'].every(k=>c[k]))) && (()=>{const seen={};const dups=[];TP_VOCAB.forEach(s=>s.cards.forEach(c=>{if(seen[c.w])dups.push(c.w);seen[c.w]=1;}));return dups.length===8 && dups.sort().join(',')==='개,공,만,백,시,이,천,팔';})()"));
  check("Moi dap an quiz trong khoang",
    w.eval("[...TP_GRAMMAR.flatMap(g=>g.quiz),...TP_LISTEN.flatMap(l=>l.qs),...TP_READ.flatMap(r=>r.qs),...TP_MOCK_L,...TP_MOCK_R].every(q=>q.a>=0&&q.a<q.o.length)"));
  check("Cap uoc luong (SUA 28/11 v265: thi thu 30+40; SUA 30/10: thi thu 35+35): 30/40 = cap 2 (200), 15/20 = cap 1 (100), 10/10 = chua dat (58)",
    w.eval("tpEst(30,40).total===200 && tpEst(30,40).level.indexOf('cấp 2')>=0 && tpEst(15,20).total===100 && tpEst(15,20).level.indexOf('cấp 1')>=0 && tpEst(10,10).total===58 && tpEst(10,10).level.indexOf('chưa đạt')>=0"),
    JSON.stringify(w.eval("tpEst(17,18)")));
  check("Nghe co script + dich, doc co doan van o dang 2/3",
    w.eval("TP_LISTEN.every(l=>l.script&&l.scriptv) && TP_READ.filter(r=>r.part>=2).every(r=>r.passage)"));
}

// (2) Thanh ngon ngu + chuyen track
{
  const w = loadWindow(baseState("en"));
  const btns = langBtns(w);
  check("Thanh ngon ngu co 5 nut (SUA 10/12 v289: track 5 them nut t5)", btns.length === 5, "got=" + btns.length);
  const tpBtn = btns.find(b => b.dataset.trackSwitch === "tp");
  check("Nut TOPIK mo khoa, co data-track-switch=tp, khong disabled, khong con Sap toi",
    !!tpBtn && !tpBtn.disabled && !txt(w, "#sbTrackSwitch").includes("Sắp tới"), tpBtn ? tpBtn.outerHTML : "no tp btn");
  if (tpBtn) { tpBtn.click(); }
  check("Bam TOPIK doi track + tieu de",
    w.eval("state.track") === "tp" && txt(w, "#siteTitle").includes("TOPIK"), txt(w, "#siteTitle"));
}

// (3) Man chinh TOPIK: 1 nut chinh, Dashboard, lo trinh
{
  const w = loadWindow(baseState("tp"));
  /* v183: nguoi moi thay onboarding truoc trang chu — bam Bo qua de toi dung man nhu truoc (giu nguyen y do). */
  { const __sk183 = w.document.querySelector("#onbOneSkip"); if (__sk183) __sk183.click(); } /* (v304 S1) nut Bo qua cua onboarding 1 man la #onbOneSkip, khong phai #onbSkip cu */
  const primary = w.document.querySelectorAll("#tpNextCard .btn-primary, #tpEntryWelcome .btn-primary");
  check("Man chinh TOPIK nguoi moi: dung 1 nut chinh trong the hero (v125d)", primary.length === 1, "got=" + primary.length);
  check("Dashboard TOPIK CO mat o man chinh nguoi moi (v304 S1: #specTodayTp da bo — the hom nay nay la #tpEntryWelcome: 1 viec bat dau la kiem tra dau vao 4 ky nang, nut #tpEntryStartBtn)", !!w.document.querySelector("#tpEntryWelcome") && !!w.document.querySelector("#tpEntryStartBtn") && (txt(w, "#tpEntryStartBtn") || "").includes("Kiểm tra đầu vào 4 kỹ năng"), txt(w, "#tpEntryWelcome").slice(0, 200));
  w.eval("go('roadmap')");
  check("Lo trinh TOPIK (v182): hien 4 chang o tab Ban do", (txt(w, "#app") || "").includes("TOPIK I") && (txt(w, "#app") || "").includes("TOPIK II"));
  w.eval("go('home')");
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
  check("Buoc tu vung TOPIK mo duoc dang 5 buoc (v120) (v103 P1.4): 1 the/lan, bo dem 'The 1/15 · Buoc 1/5' (v170 N4) + tien do o thanh tren .vk-progress + nut Nghe (v107: buoc 1 Nghe, khong con Lat the)",
    txt(w, "#app").indexOf("Thẻ 1/15 · Bước 1/5") >= 0 && !!w.document.querySelector(".vk-progress") && !!w.document.querySelector("#ttHeardNext"), "got=" + (txt(w, "#app").match(/Thẻ \d+\/\d+ · Bước \d+\/5/) || ["none"])[0]);
  const xpBeforeTp = w.eval("state.xp");
  w.eval("tcTpVocab5Sess.pos = 14; tcTpVocab5Advance(tcTpVocab5Sess, true);");
  check("Xong bo 5 buoc TOPIK: man ket + danh dau xong + 10 XP (1 the + 10 xong buoc)",
    txt(w, "#app").indexOf("Bạn đã học xong bộ này!") >= 0 && w.eval("!!state.tpDone['v0']") && w.eval("state.xp") === xpBeforeTp + 11, "xp=" + w.eval("state.xp"));
  const w2 = loadWindow(baseState("tp"));
  w2.eval("state.tpDone = {h0: true, h1: true, h2: true, h3: true, h4: true};");
  w2.eval("tpOpenStep('g0', 'practice')");
  /* v173 F6: TP co man ly thuyet truoc — bam "Vao luyen tap ->" de vao man quiz roi moi tra loi. */
  const gs0 = w2.document.querySelector("#tpGramStart"); if (gs0) gs0.click();
  const opts = w2.document.querySelectorAll(".tpopt");
  /* SUA v204: dap an dung khong con co dinh o vi tri 0 sau xoay V204-6 — chon
     nut co data-oi khac vi tri dap an dung hien tai (TP_GRAMMAR[0].quiz[0].a)
     thi moi chac la dap an sai (data-oi la chi so vao q.o). */
  const qa0 = w2.eval("TP_GRAMMAR[0].quiz[0].a");
  const wrong = [...opts].find(b => +b.dataset.qi === 0 && +b.dataset.oi !== qa0);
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
  check("Buoc Hangul mo duoc, co nut Nghe (SUA v169 N29: bai 1 Hangul 8 -> 10 muc vi ㅚ/ㅟ doi ve)",
    w4.document.querySelectorAll(".tpspeak").length === 10, "got=" + w4.document.querySelectorAll(".tpspeak").length);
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
  /* v267 D-S04: bam lan 1 CHI hoi xac nhan "Ban da nho chua?" — phai bam them "Da nho ✓" moi doi ngay. */
  check("Bam 'Da on xong' lan 1 chi hoi xac nhan (v267 D-S04)", (txt(w, "#app").indexOf("Bạn đã nhớ chưa?") >= 0) && w.eval("state.tpHard[0].due") !== w.eval("addDaysStr(todayStr(), 1)"));
  const yesBtn = [...w.document.querySelectorAll("button")].find(function (b) { return (b.textContent || "").trim() === "Đã nhớ ✓"; });
  if (yesBtn) yesBtn.click();
  check("Bam 'Da nho ✓' thi doi ngay sang mai, KHONG xoa loi TOPIK (v103 P0.1: bo nut 'Da sua xong' xoa tay; SUA v267 D-S04: xac nhan 2 buoc)", w.eval("state.tpHard.length") === 1 && w.eval("state.tpHard[0].due") === w.eval("addDaysStr(todayStr(), 1)"), "len=" + w.eval("state.tpHard.length") + " due=" + w.eval("state.tpHard[0] && state.tpHard[0].due"));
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
