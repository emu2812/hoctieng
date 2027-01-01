// Test track TOEIC 29/10/2026.
// Assert: (1) du lieu TOEIC du so luong that, dap an trong khoang, khong trung tu trong kho;
// (2) thanh ngon ngu: TOEIC mo khoa, TOPIK van khoa; bam TOEIC doi track + tieu de;
// (3) man chinh TOEIC: 1 nut chinh, lo trinh 4 chang (SUA v304 S1: Dashboard
// TOEIC khong con tren home — logic specTodayTc* khong doi, kiem qua scratch).
// (4) cong 80%: chang 600 khoa khi chang 450 chua xong, mo khi xong 8/9 buoc;
// (5) buoc tu vung/ngu phap/nghe/doc chay duoc, sai vao danh sach loi TOEIC, xong buoc +XP;
// (6) thi thu rut gon: tinh diem uoc luong + dong tham khao, luu moc;
// (7) tab On tap TOEIC: sua xong thi xoa loi; EN/ZH khong vo; ID video cam = 0.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_toeic.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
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
  // SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
  w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : ""; }
/* SUA v304 S1: render HTML dashboard vao div tam de kiem noi dung ma khong can
   no con tren Trang chu (S1 go specToday* khoi home). */
function scratchHTML(w, html) { const d = w.document.createElement("div"); d.innerHTML = html; w.document.body.appendChild(d); return d; }
function langBtns(w) { const b = w.document.querySelector("#sbTrackSwitch"); return b ? [...b.querySelectorAll("button")] : []; }

// (1) Du lieu
{
  const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
  const d = w.eval("({v: TC_VOCAB.length, vc: TC_VOCAB.reduce((a,s)=>a+s.cards.length,0), g: TC_GRAMMAR.length, gq: TC_GRAMMAR.reduce((a,g)=>a+g.quiz.length,0), l: TC_LISTEN.length, lq: TC_LISTEN.reduce((a,x)=>a+x.qs.length,0), r: TC_READ.length, rq: TC_READ.reduce((a,x)=>a+x.qs.length,0), ml: TC_MOCK_L.length, mr: TC_MOCK_R.length, st: TC_STAGES.reduce((a,s)=>a+s.steps.length,0)})");
  check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; Kho tu TOEIC 469 bo / 6228 the (SUA 20/12 v308 Đợt C C2: 6154->6226 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B G2-TC: 6497->6154 do xoa 343 the trung; SUA 19/12 v308: 381/5473->469/6497 Dot A v308; SUA 07/12 v286: 5708->5473 do 4b dedup 232 the prefix + 3 the bo moi; SUA 05/12 v284: 5702->5706 do +4 the (zero, twice, pair, single) vao bo 380; SUA 20/11 v226: +29 bo/+425 the Barron's 600; SUA 22/11 v235: +14 bo/+200 the ETS/IIBC; SUA 22/11 v236: +41 bo/+614 the ETS/IIBC; SUA 23/11 v242: +4 bo/+56 the Barron's 600) (SUA 30/10 dot expand5: 49 + 30 bo; truoc do dot expand4: 49/735); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 06/12 v285: 5706->5708 do +2 the v285: stack dong tu + dozen headword", d.v === 469 && d.vc === 6228, JSON.stringify(d));
  check("SUA 31/12 v332: TOEIC 58/348->60/360 do +2 muc g58/g59 A13; Ngu phap TOEIC 60 tram / 360 cau (SUA 20/12 v310 F3: 52/312->58/348, +6 tram g52-g57; SUA 19/12 v308: 40/240->52/312 Dot A v308; SUA v191: 22 + 10 tram moi; SUA 15/11 v193: +2 tram; cu 22/132; SUA 17/11 v213: +1 tram, 34->35; SUA 27/11 v262: +5 tram, 35->40)", d.g === 60 && d.gq === 360, JSON.stringify(d));
  check("SUA 01/01 v335: 240/480->242/486 do F4 +2 hoi thoai Part 3; Nghe TOEIC 240 bai / 480 cau (SUA 19/12 v308: 160/320->240/480 Dot A v308; SUA dot (c2): +60 bai / +102 cau; truoc dot (c2): 100 bai / 218 cau)", d.l === 242 && d.lq === 486, JSON.stringify(d));
  check("Doc TOEIC 241 bai / 849 cau (SUA 23/12 v315 F5c+F5c2: 194/614->241/849, +47 bai P7 da van ban x 5 cau; SUA 20/12 v308 Dot B (integrator): 602->614 do G2-TC fix_05 them cau 5 cho 12 bo P7; SUA 19/12 v308: 130/406->194/602 Dot A v308; SUA dot (c2): +37 bai / +97 cau; truoc dot (c2): 83 bai / 263 cau; SUA 28/11 v264: +6 bai P7 da van ban / +30 cau)", d.r === 241 && d.rq === 849, JSON.stringify(d));
  check("Thi thu TOEIC 100 nghe + 100 doc = 200 cau (SUA 23/12 v315 W3-B: doc 103->100, bot 3 cau P7; SUA 23/12 v315 F1: doc 100->103, +1 nhom don P7; SUA 30/10 dot expand3: du cau theo ti le ETS)", d.ml === 100 && d.mr === 100, JSON.stringify(d));
  check("Lo trinh TOEIC 1110 buoc (SUA 21/12 v310: 1104->1110, +6 buoc F3 g52-g57, 6 chang [148,306,173,192,143,148]; SUA 19/12 v308: 808->1104, 6 chang [145,306,173,192,143,145]; cu: 808 buoc (SUA 02/12 v273: +14 bai Viet w14-w27, 790->804; SUA 29/11 v268 V2+V3: +18 tram g22-g39 +6 bai doc r120-r125 vao lo trinh, 766->790; SUA 29/11 v266 W4: 714 -> 750, +8 nhap vai o0-o31 + 4 phat am p4-p7) (SUA 20/11 v226: +29 buoc v290-v318 vao chang 450; SUA 22/11 v235: +14 buoc v319-v332 vao chang 450; SUA 23/11 v242: +4 buoc v374-v377 vao chang 450) (v127: +8 buoc Noi s0-s7, 2 moi chang; SUA v152 S15: +8 buoc Viet w0-w7, 2 moi chang; SUA v167 F3: +4 buoc phat am p0-p3, 1 dau moi chang; SUA dot (c2): 503 + 49 + 48; truoc dot (c2): 503; SUA v214: +6 bai Viet w8-w13, 620->626); SUA 04/12 v280: buoc TC 301->304 (804->807); SUA 09/12 v287 F-D B21: +p12 topic 6 (chang 600), 807->808", d.st === 1112, JSON.stringify(d));
  check("The tu vung du 6 truong, khong trung trong kho (tru 1 cap stack danh/dong); SUA 06/12 v285: trung 1 co chu y: stack danh/dong (v285-008), dozen la headword moi khong trung",
    w.eval("TC_VOCAB.every(s=>s.cards.every(c=>['w','ipa','vi','col','ex','exv'].every(k=>c[k]))) && (()=>{const seen={};let dup=0;TC_VOCAB.forEach(s=>s.cards.forEach(c=>{if(seen[c.w])dup++;seen[c.w]=1;}));return dup===1;})()"));
  check("Moi dap an quiz trong khoang",
    w.eval("[...TC_GRAMMAR.flatMap(g=>g.quiz),...TC_LISTEN.flatMap(l=>l.qs),...TC_READ.flatMap(r=>r.qs),...TC_MOCK_L,...TC_MOCK_R].every(q=>q.a>=0&&q.a<q.o.length)"));
  check("Diem uoc luong (SUA 23/12 v315 W3-B: mau so Doc mac dinh 103->100 do bot 3 cau P7: 100/100=990, 50/50=400, 25/25=80 — ve gia tri truoc F1; bo muc 100/103=990; SUA 23/12 v315 F1: mau so Doc mac dinh 100->103 do +1 nhom don P7: 100/100=975, 50/50=390, 25/25=75; diem tuyet doi mock 100/103 van 990; SUA 02/12 v273: bang Wellington; SUA 30/10 dot expand3: thi thu 100+100): 100/100 = 990, 0/0 = 10, 50/50 = 400, 25/25 = 80",
    w.eval("tcEst(100,100).total===990 && tcEst(0,0).total===10 && tcEst(50,50).total===400 && tcEst(25,25).total===80"),
    JSON.stringify(w.eval("tcEst(25,25)")));
}

// (2) Thanh ngon ngu + chuyen track
{
  const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
  const btns = langBtns(w);
  check("Thanh ngon ngu co 5 nut (SUA 10/12 v289: track 5 them nut t5)", btns.length === 5, "got=" + btns.length);
  // SUA 29/10 dot TOPIK: TOPIK nay da mo (co noi dung that), khong con nut khoa Sap toi.
  check("Nut TOEIC mo khoa (tc) va TOPIK mo khoa (tp), khong con nut Sap toi",
    btns[2] && !btns[2].disabled && btns[2].dataset.trackSwitch === "tc" &&
    btns[3] && !btns[3].disabled && btns[3].dataset.trackSwitch === "tp" && !btns[3].textContent.includes("Sắp tới"));
  btns[2].click();
  /* SUA v304 S1: man chao moi la onboarding 1 man (#onbOneCard); #onbSkip khong con — bam De sau (#onbOneSkip) de toi man chao TC. */
  { const __sk = w.document.querySelector("#onbOneSkip"); if (__sk) __sk.click(); }
  check("Bam TOEIC doi track sang tc", w.eval("state.track") === "tc");
  check("Tieu de trang doi sang Hoc TOEIC tu 450 (SUA 02/11 dot soi D9a)", txt(w, "#siteTitle") === "Học TOEIC từ 450", txt(w, "#siteTitle"));
  check("Man chinh TOEIC nguoi moi: the chao kiem tra dau vao 1 nut chinh (v125d)", !!w.document.querySelector("#tcEntryWelcome") && w.document.querySelector("#tcEntryWelcome").querySelectorAll(".btn-primary").length === 1);
  const tcScratch = scratchHTML(w, w.eval("specTodayTcHTML(tcNextStep() ? tcNextStep().id : null)")); /* S1: dashboard chi con o scratch */
  check("Man chinh TOEIC nguoi moi: home KHÔNG còn Dashboard TOEIC (S1 gỡ #specTodayTc); logic dashboard (scratch) vẫn có 1 việc bắt đầu kiểm tra đầu vào 4 kỹ năng (SUA v147 S10: khach moi thay the hom nay; luat A4 cu 'chi con buoc tiep theo trung thi an dashboard' khong con ap dung cho khach moi vi da co viec bat dau)", !w.document.querySelector("#app #specTodayTc") && (tcScratch.textContent || "").includes("Bắt đầu: kiểm tra đầu vào 4 kỹ năng"), tcScratch.textContent.slice(0, 200));
  w.eval("go('roadmap')");
  check("Man chinh TOEIC (v182): lo trinh 4 chang o tab Ban do", ["Chặng 450", "Chặng 600", "Chặng 750", "Chặng 900"].every(function (c) { return (txt(w, "#app") || "").includes(c); }));
  w.eval("go('home')");
  check("Man chao TOEIC mo khoa (SUA v304 S1: khong con man landing cu — man chao moi la onboarding 1 man, nut chon TOEIC [data-onb1-track=tc] co san, khong khoa)", (() => { const w2 = loadWindow({}); const b = w2.document.querySelector('[data-onb1-track="tc"]'); return !!b && !b.disabled; })());
}

// (3) Ban do + cong 80%
{
  const w = loadWindow({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] });
  w.eval("go('roadmap')");
  check("Ban do TOEIC co 4 chang", w.document.querySelectorAll("#app .card").length >= 4);
  check("Chang 600 mo ngay tu dau (SUA 02/11 A1 mo nhay coc lien chang, khong khoa cung)", w.eval("tcStageOpen(1)") === true && w.eval("tcStepStatus('v2')") === "open");
  w.eval("state.tcDone = {v0:1,v1:1,v8:1,v9:1,v16:1,g0:1,g1:1,g6:1,l0:1,l1:1,l2:1,l10:1,l11:1,l12:1,r0:1,r1:1,v19:1,v20:1,v21:1,v22:1,v23:1,v31:1,v32:1,v33:1,v34:1,v35:1,v36:1,v37:1,v38:1,v39:1,v40:1,v49:1,v50:1,v51:1,v52:1,v53:1,v54:1,v55:1,v56:1,r12:1,r13:1,r14:1,v24:1,v57:1,v58:1,v59:1,v60:1,v79:1,v80:1,v81:1,v82:1,v83:1,v84:1,v85:1,v86:1,v87:1,v88:1,v89:1,v90:1,v109:1,v110:1,v111:1,v112:1,v113:1,v114:1,v115:1,v116:1,v169:1,v170:1,v171:1,v172:1,v173:1,v174:1,v175:1,v176:1,v177:1,v178:1,v117:1,v118:1,v119:1,v120:1,v139:1,v140:1,v141:1,v142:1,v143:1,v144:1,v145:1,v146:1,v147:1,v148:1,v149:1,v150:1,v179:1,v180:1,v259:1,v260:1,g3:1,g12:1,g16:1,l20:1,l21:1,l22:1,l23:1,l24:1,l25:1,l26:1,l27:1}; saveState(); go('roadmap');");
  check("Chang 600 mo khi chang 450 xong 108/189 buoc (SUA 31/10 dot 18: chang 450 co 188 buoc (v127: +2 bai Noi s0-s1), can 106 theo tcStagePct; tap cu 98 buoc mat g7 sang chang 750, bu them 11 buoc moi g3/g12/g16/l20-l27)", w.eval("tcStageOpen(1)") === true && w.eval("tcStepStatus('v2')") === "open");
  check("Buoc v4 bam vao mo bai (v120) (SUA 02/11 A1 mo nhay coc: khong con toast o lai ban do)", (() => { w.eval("state.tcDone = {}; saveState(); go('roadmap');"); openAllLazy(w, "tc"); /* v170 N3: v4 o chang 750 nap luoi */ const b = [...w.document.querySelectorAll("[data-tcstep]")].find(x => x.dataset.tcstep === "v4"); if (b) b.click(); return !!w.document.querySelector("#ttHeardNext") && !!w.eval("tcTpVocab5Sess"); })()); /* v103 P1.4: bai tu vung dang 5 buoc, khong con .tcshow; v107: buoc 1 la Nghe, khong con Lat the; v120: tieu de bai (h2) da bo khoi the tu */
}

// (4) Buoc hoc: tu vung, ngu phap (dung/sai), nghe
{
  const w = loadWindow({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] });
  w.eval("go('practice')");
  /* SUA 13/12 v300 N4: muc Nghe/Doc o cum Luyen nghe-noi-doc-viet (G3) bi park luc mo tab — mo het 6 cum truoc roi moi doc. */
  ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
  check("Tab Luyen tap TOEIC co du 4 phan Nghe + 3 phan Doc",
    txt(w, "#app").includes("Nghe Part 4") && txt(w, "#app").includes("Đọc Part 7"));
  w.eval("tcOpenStep('v0','practice')");
  check("Buoc tu vung v0 dang 5 buoc (v120) (v103 P1.4): 1 the/lan, bo dem 'The 1/15 · Buoc 1/5' (v170 N4) + tien do o thanh tren .vk-progress + nut Nghe (v107: buoc 1 Nghe, khong con Lat the)", txt(w, "#app").indexOf("Thẻ 1/15 · Bước 1/5") >= 0 && !!w.document.querySelector(".vk-progress") && !!w.document.querySelector("#ttHeardNext"));
  const xpBefore = w.eval("state.xp");
  w.eval("tcTpVocab5Sess.pos = 14; tcTpVocab5Advance(tcTpVocab5Sess, true);");
  check("Xong bo 5 buoc: man ket + danh dau xong + 10 XP (1 the + 10 xong buoc)", txt(w, "#app").indexOf("Bạn đã học xong bộ này!") >= 0 && w.eval("state.tcDone['v0']") === true && w.eval("state.xp") === xpBefore + 11, "xp=" + w.eval("state.xp"));
  w.eval("tcOpenStep('g0','practice')");
  check("Buoc ngu phap mo lan dau chi ly thuyet, chua co lua chon (SUA 02/11 D9d: tach ly thuyet rieng 1 man)", w.document.querySelectorAll(".tcopt").length === 0 && !!w.document.querySelector("#tcGramStart"), "tcopt=" + w.document.querySelectorAll(".tcopt").length);
  w.document.querySelector("#tcGramStart").click();
  const opts = [...w.document.querySelectorAll(".tcopt")];
  check("Bam Vao luyen tap moi co 6 cau x 3 lua chon (SUA 02/11 D9d)", opts.length === 18, "got=" + opts.length);
  /* v169 N23-N26: dap an xao tron luc hien thi — bam theo data-oi (chi so goc), khong theo vi tri hien thi. */
  const a0 = w.eval("TC_GRAMMAR[0].quiz[0].a");
  const rightBtn = [...w.document.querySelectorAll(".tcopt")].find(function (b) { return +b.dataset.qi === 0 && +b.dataset.oi === a0; });
  rightBtn.click();
  check("Tra loi dung hien giai thich dung", txt(w, "#app").includes("✓ Đúng"));
  const a1 = w.eval("TC_GRAMMAR[0].quiz[1].a");
  const wrongBtn = [...w.document.querySelectorAll(".tcq")][1].querySelectorAll(".tcopt"); // q2: dung la [1] called — chon 1 lua chon sai theo data-oi
  const wrongOne = [...wrongBtn].find(function (b) { return +b.dataset.oi !== a1; });
  wrongOne.click();
  check("Tra loi sai vao danh sach loi TOEIC", w.eval("state.tcHard.length") === 1, "got=" + w.eval("state.tcHard.length"));
  w.eval("tcOpenStep('l0','practice')");
  check("Buoc nghe co nut Nghe + 1 cau hoi", !!w.document.querySelector("#tcListenBtn") && w.document.querySelectorAll(".tcq").length === 1);
  w.eval("tcOpenStep('r8','practice')");
  check("Buoc doc Part 6 pha 1 co doan van, chua co cau hoi (v173 F8: tach 2 pha)", txt(w, "#app").includes("Dear team") && w.document.querySelectorAll(".tcq").length === 0 && !!w.document.querySelector("#tcReadStart"));
  w.document.querySelector("#tcReadStart").click();
  check("Buoc doc Part 6 co doan van + 4 cau", txt(w, "#app").includes("Dear team") && w.document.querySelectorAll(".tcq").length === 4);
}

// (5) Dashboard TOEIC + On tap
{
  const w = loadWindow({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [{ step: "g0", q: "Cau sai mau", ans: "dap an dung", why: "vi sao" }], tcMockTests: [] });
  const tcScratch5 = scratchHTML(w, w.eval("specTodayTcHTML(tcNextStep() ? tcNextStep().id : null)")); /* S1: dashboard chi con o scratch */
  check("Dashboard TOEIC (scratch) co muc on loi sai; home KHÔNG còn #specTodayTc (S1)", !w.document.querySelector("#app #specTodayTc") && tcScratch5.textContent.includes("lỗi sai TOEIC"));
  w.eval("go('review')");
  check("Tab On tap TOEIC liet ke loi sai", txt(w, "#app").includes("Cau sai mau"));
  const fixBtn = w.document.querySelector("[data-tcdone]");
  if (fixBtn) fixBtn.click();
  /* v267 D-S04: bam lan 1 CHI hoi xac nhan "Ban da nho chua?" — phai bam them "Da nho ✓" moi doi ngay. */
  check("Bam 'Da on xong' lan 1 chi hoi xac nhan (v267 D-S04)", (txt(w, "#app").indexOf("Bạn đã nhớ chưa?") >= 0) && w.eval("state.tcHard[0].due") !== w.eval("addDaysStr(todayStr(), 1)"));
  const yesBtn = [...w.document.querySelectorAll("button")].find(function (b) { return (b.textContent || "").trim() === "Đã nhớ ✓"; });
  if (yesBtn) yesBtn.click();
  check("Bam 'Da nho ✓' thi doi ngay sang mai, KHONG xoa loi (v103 P0.1: bo nut 'Da sua xong' xoa tay; SUA v267 D-S04: xac nhan 2 buoc)", w.eval("state.tcHard.length") === 1 && w.eval("state.tcHard[0].due") === w.eval("addDaysStr(todayStr(), 1)"), "len=" + w.eval("state.tcHard.length") + " due=" + w.eval("state.tcHard[0] && state.tcHard[0].due"));
}

// (6) Thi thu rut gon
{
  const w = loadWindow({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] });
  w.eval("tcOpenStep('m0','practice')");
  check("Thi thu co nut bat dau + dong tham khao", !!w.document.querySelector("#tcMockStart") && txt(w, "#app").includes("đề thi thật") && txt(w, "#app").includes("ước lượng tham khảo"));
  w.document.querySelector("#tcMockStart").click();
  check("Thi thu bat dau: 200 cau hoi + dong ho (SUA 23/12 v315 W3-B: 203->200; SUA 23/12 v315 F1: 200->203, +1 nhom don P7; SUA 30/10 dot expand3: 100+100)", w.document.querySelectorAll(".tcq").length === 200 && !!w.document.querySelector("#tcMockClock"));
  w.document.querySelectorAll(".tcopt").forEach((b, i) => { if (i % 3 === 0) b.click(); });
  w.document.querySelector("#tcMockSubmit").click();
  check("Nop thi thu: co diem uoc luong + dong tham khao + luu moc",
    txt(w, "#app").includes("Điểm ước lượng") && txt(w, "#app").includes("chỉ để tham khảo") && w.eval("state.tcMockTests.length") === 1 && w.eval("state.tcDone['m0']") === true,
    txt(w, "#app").slice(0, 200));
}

// (7) EN/ZH khong vo + ID cam
{
  const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
  /* SUA v304 S1: #specToday KHÔNG còn trên home (S1 gỡ dashboard khỏi home) —
     kiểm luật "một thông tin một lần" qua render specTodayHTML() vào scratch:
     bước tiếp theo (tiêu đề h2 của hero) KHÔNG lặp lại trong spec. */
  const specScratch = scratchHTML(w, w.eval("specTodayHTML(sessionTarget())"));
  const heroTitle = (w.document.querySelector("#nextCard h2") || { textContent: "" }).textContent.trim();
  check("Man chinh EN (SUA 01/11 dot R2-B2: mot thong tin mot lan; SUA v304 S1: dashboard chi con o scratch) buoc tiep theo chi o the tiep theo, khong lap trong spec",
    !w.document.querySelector("#app #specToday") && !!w.document.querySelector("#nextCard") && !!w.document.querySelector("#nextBtn") && !!heroTitle &&
    specScratch.textContent.indexOf(heroTitle) < 0);
  const wz = loadWindow({ entrySkipped: true, zhEntrySkipped: true, track: "zh", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
  check("Man chinh ZH van chay, tieu de Trung", txt(wz, "#siteTitle") === "Học tiếng Trung từ đầu");
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("ID video cam = 0 ca 2 file",
    ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"].every(id => !idx.includes(id) && !cnt.includes(id)));
}

console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
