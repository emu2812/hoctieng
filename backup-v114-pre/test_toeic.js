// Test track TOEIC 29/10/2026.
// Assert: (1) du lieu TOEIC du so luong that, dap an trong khoang, khong trung tu trong kho;
// (2) thanh ngon ngu: TOEIC mo khoa, TOPIK van khoa; bam TOEIC doi track + tieu de;
// (3) man chinh TOEIC: 1 nut chinh, Dashboard TOEIC, lo trinh 4 chang;
// (4) cong 80%: chang 600 khoa khi chang 450 chua xong, mo khi xong 8/9 buoc;
// (5) buoc tu vung/ngu phap/nghe/doc chay duoc, sai vao danh sach loi TOEIC, xong buoc +XP;
// (6) thi thu rut gon: tinh diem uoc luong + dong tham khao, luu moc;
// (7) tab On tap TOEIC: sua xong thi xoa loi; EN/ZH khong vo; ID video cam = 0.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_toeic.js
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

// (1) Du lieu
{
  const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
  const d = w.eval("({v: TC_VOCAB.length, vc: TC_VOCAB.reduce((a,s)=>a+s.cards.length,0), g: TC_GRAMMAR.length, gq: TC_GRAMMAR.reduce((a,g)=>a+g.quiz.length,0), l: TC_LISTEN.length, lq: TC_LISTEN.reduce((a,x)=>a+x.qs.length,0), r: TC_READ.length, rq: TC_READ.reduce((a,x)=>a+x.qs.length,0), ml: TC_MOCK_L.length, mr: TC_MOCK_R.length, st: TC_STAGES.reduce((a,s)=>a+s.steps.length,0)})");
  check("Kho tu TOEIC 290 bo / 4350 the (SUA 30/10 dot expand5: 49 + 30 bo; truoc do dot expand4: 49/735)", d.v === 290 && d.vc === 4350, JSON.stringify(d));
  check("Ngu phap TOEIC 22 tram / 132 cau (SUA 31/10 dot 17: 12 + 10 tram moi; cu 12/72)", d.g === 22 && d.gq === 132, JSON.stringify(d));
  check("Nghe TOEIC 160 bai / 320 cau (SUA dot (c2): +60 bai / +102 cau; truoc dot (c2): 100 bai / 218 cau)", d.l === 160 && d.lq === 320, JSON.stringify(d));
  check("Doc TOEIC 120 bai / 360 cau (SUA dot (c2): +37 bai / +97 cau; truoc dot (c2): 83 bai / 263 cau)", d.r === 120 && d.rq === 360, JSON.stringify(d));
  check("Thi thu TOEIC 100 nghe + 100 doc = 200 cau (SUA 30/10 dot expand3: du cau theo ti le ETS)", d.ml === 100 && d.mr === 100, JSON.stringify(d));
  check("Lo trinh TOEIC 600 buoc (SUA dot (c2): 503 + 49 + 48; truoc dot (c2): 503)", d.st === 600, JSON.stringify(d));
  check("The tu vung du 6 truong, khong trung trong kho",
    w.eval("TC_VOCAB.every(s=>s.cards.every(c=>['w','ipa','vi','col','ex','exv'].every(k=>c[k]))) && (()=>{const seen={};let dup=0;TC_VOCAB.forEach(s=>s.cards.forEach(c=>{if(seen[c.w])dup++;seen[c.w]=1;}));return dup===0;})()"));
  check("Moi dap an quiz trong khoang",
    w.eval("[...TC_GRAMMAR.flatMap(g=>g.quiz),...TC_LISTEN.flatMap(l=>l.qs),...TC_READ.flatMap(r=>r.qs),...TC_MOCK_L,...TC_MOCK_R].every(q=>q.a>=0&&q.a<q.o.length)"));
  check("Diem uoc luong (SUA 30/10 dot expand3: thi thu 100+100): 100/100 = 990, 0/0 = 10, 50/50 = 500, 25/25 = 250",
    w.eval("tcEst(100,100).total===990 && tcEst(0,0).total===10 && tcEst(50,50).total===500 && tcEst(25,25).total===250"),
    JSON.stringify(w.eval("tcEst(25,25)")));
}

// (2) Thanh ngon ngu + chuyen track
{
  const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
  const btns = langBtns(w);
  check("Thanh ngon ngu co 4 nut", btns.length === 4, "got=" + btns.length);
  // SUA 29/10 dot TOPIK: TOPIK nay da mo (co noi dung that), khong con nut khoa Sap toi.
  check("Nut TOEIC mo khoa (tc) va TOPIK mo khoa (tp), khong con nut Sap toi",
    btns[2] && !btns[2].disabled && btns[2].dataset.trackSwitch === "tc" &&
    btns[3] && !btns[3].disabled && btns[3].dataset.trackSwitch === "tp" && !btns[3].textContent.includes("Sắp tới"));
  btns[2].click();
  check("Bam TOEIC doi track sang tc", w.eval("state.track") === "tc");
  check("Tieu de trang doi sang Hoc TOEIC tu 450 (SUA 02/11 dot soi D9a)", txt(w, "#siteTitle") === "Học TOEIC từ 450", txt(w, "#siteTitle"));
  check("Man chinh TOEIC co the tiep theo 1 nut chinh", !!w.document.querySelector("#tcNextCard") && w.document.querySelector("#tcNextCard").querySelectorAll(".btn-primary").length === 1);
  check("Man chinh TOEIC nguoi moi: Dashboard TOEIC vang mat vi chi co buoc tiep theo trung the chinh (SUA 02/11 A4: an dashboard khi chi con buoc tiep theo trung; dashboard co mat khi co muc on loi sai o muc 5)", !w.document.querySelector("#specTodayTc"));
  check("Man chinh TOEIC co lo trinh 4 chang", (txt(w, "#tcHomePath").match(/Chặng/g) || []).length === 4, txt(w, "#tcHomePath").slice(0, 120));
  check("Man chao TOEIC mo khoa (landing)", (() => { const w2 = loadWindow({}); const g = w2.document.querySelector("#landGuest"); if (g) g.click(); const b = w2.document.querySelector("#landTc"); return !!b && !b.disabled; })());
}

// (3) Ban do + cong 80%
{
  const w = loadWindow({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] });
  w.eval("go('roadmap')");
  check("Ban do TOEIC co 4 chang", w.document.querySelectorAll("#app .card").length >= 4);
  check("Chang 600 mo ngay tu dau (SUA 02/11 A1 mo nhay coc lien chang, khong khoa cung)", w.eval("tcStageOpen(1)") === true && w.eval("tcStepStatus('v2')") === "open");
  w.eval("state.tcDone = {v0:1,v1:1,v8:1,v9:1,v16:1,g0:1,g1:1,g6:1,l0:1,l1:1,l2:1,l10:1,l11:1,l12:1,r0:1,r1:1,v19:1,v20:1,v21:1,v22:1,v23:1,v31:1,v32:1,v33:1,v34:1,v35:1,v36:1,v37:1,v38:1,v39:1,v40:1,v49:1,v50:1,v51:1,v52:1,v53:1,v54:1,v55:1,v56:1,r12:1,r13:1,r14:1,v24:1,v57:1,v58:1,v59:1,v60:1,v79:1,v80:1,v81:1,v82:1,v83:1,v84:1,v85:1,v86:1,v87:1,v88:1,v89:1,v90:1,v109:1,v110:1,v111:1,v112:1,v113:1,v114:1,v115:1,v116:1,v169:1,v170:1,v171:1,v172:1,v173:1,v174:1,v175:1,v176:1,v177:1,v178:1,v117:1,v118:1,v119:1,v120:1,v139:1,v140:1,v141:1,v142:1,v143:1,v144:1,v145:1,v146:1,v147:1,v148:1,v149:1,v150:1,v179:1,v180:1,v259:1,v260:1,g3:1,g12:1,g16:1,l20:1,l21:1,l22:1,l23:1,l24:1,l25:1,l26:1,l27:1}; saveState(); go('roadmap');");
  check("Chang 600 mo khi chang 450 xong 108/133 buoc (SUA 31/10 dot 18: chang 450 co 133 buoc, can 106 theo tcStagePct; tap cu 98 buoc mat g7 sang chang 750, bu them 11 buoc moi g3/g12/g16/l20-l27)", w.eval("tcStageOpen(1)") === true && w.eval("tcStepStatus('v2')") === "open");
  check("Buoc v4 bam vao mo bai (SUA 02/11 A1 mo nhay coc: khong con toast o lai ban do)", (() => { w.eval("state.tcDone = {}; saveState(); go('roadmap');"); const b = [...w.document.querySelectorAll("[data-tcstep]")].find(x => x.dataset.tcstep === "v4"); if (b) b.click(); const h2 = w.document.querySelector("#app h2"); return !!h2 && !h2.textContent.includes("Bản đồ") && !!w.document.querySelector("#ttHeardNext"); })()); /* v103 P1.4: bai tu vung dang 5 buoc, khong con .tcshow; v107: buoc 1 la Nghe, khong con Lat the */
}

// (4) Buoc hoc: tu vung, ngu phap (dung/sai), nghe
{
  const w = loadWindow({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] });
  w.eval("go('practice')");
  check("Tab Luyen tap TOEIC co du 4 phan Nghe + 3 phan Doc",
    txt(w, "#app").includes("Nghe Part 4") && txt(w, "#app").includes("Đọc Part 7"));
  w.eval("tcOpenStep('v0','practice')");
  check("Buoc tu vung v0 dang 5 buoc (v103 P1.4): 1 the/lan, 'The 1/15' + nut Nghe (v107: buoc 1 Nghe, khong con Lat the)", txt(w, "#app").indexOf("Thẻ 1/15") >= 0 && !!w.document.querySelector("#ttHeardNext"));
  const xpBefore = w.eval("state.xp");
  w.eval("tcTpVocab5Sess.pos = 14; tcTpVocab5Advance(tcTpVocab5Sess, true);");
  check("Xong bo 5 buoc: man ket + danh dau xong + 10 XP (1 the + 10 xong buoc)", txt(w, "#app").indexOf("Bạn đã học xong bộ này!") >= 0 && w.eval("state.tcDone['v0']") === true && w.eval("state.xp") === xpBefore + 11, "xp=" + w.eval("state.xp"));
  w.eval("tcOpenStep('g0','practice')");
  check("Buoc ngu phap mo lan dau chi ly thuyet, chua co lua chon (SUA 02/11 D9d: tach ly thuyet rieng 1 man)", w.document.querySelectorAll(".tcopt").length === 0 && !!w.document.querySelector("#tcGramStart"), "tcopt=" + w.document.querySelectorAll(".tcopt").length);
  w.document.querySelector("#tcGramStart").click();
  const opts = [...w.document.querySelectorAll(".tcopt")];
  check("Bam Vao luyen tap moi co 6 cau x 3 lua chon (SUA 02/11 D9d)", opts.length === 18, "got=" + opts.length);
  opts[0].click();
  check("Tra loi dung hien giai thich dung", txt(w, "#app").includes("✓ Đúng"));
  const wrongBtn = [...w.document.querySelectorAll(".tcq")][1].querySelectorAll(".tcopt")[0]; // q2: dung la [1] called, [0] calls la sai
  wrongBtn.click();
  check("Tra loi sai vao danh sach loi TOEIC", w.eval("state.tcHard.length") === 1, "got=" + w.eval("state.tcHard.length"));
  w.eval("tcOpenStep('l0','practice')");
  check("Buoc nghe co nut Nghe + 1 cau hoi", !!w.document.querySelector("#tcListenBtn") && w.document.querySelectorAll(".tcq").length === 1);
  w.eval("tcOpenStep('r8','practice')");
  check("Buoc doc Part 6 co doan van + 4 cau", txt(w, "#app").includes("Dear team") && w.document.querySelectorAll(".tcq").length === 4);
}

// (5) Dashboard TOEIC + On tap
{
  const w = loadWindow({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [{ step: "g0", q: "Cau sai mau", ans: "dap an dung", why: "vi sao" }], tcMockTests: [] });
  check("Dashboard TOEIC co muc on loi sai", txt(w, "#specTodayTc").includes("lỗi sai TOEIC"));
  w.eval("go('review')");
  check("Tab On tap TOEIC liet ke loi sai", txt(w, "#app").includes("Cau sai mau"));
  const fixBtn = w.document.querySelector("[data-tcdone]");
  if (fixBtn) fixBtn.click();
  check("Bam 'Da on xong' thi doi ngay sang mai, KHONG xoa loi (v103 P0.1: bo nut 'Da sua xong' xoa tay)", w.eval("state.tcHard.length") === 1 && w.eval("state.tcHard[0].due") === w.eval("addDaysStr(todayStr(), 1)"), "len=" + w.eval("state.tcHard.length") + " due=" + w.eval("state.tcHard[0] && state.tcHard[0].due"));
}

// (6) Thi thu rut gon
{
  const w = loadWindow({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] });
  w.eval("tcOpenStep('m0','practice')");
  check("Thi thu co nut bat dau + dong tham khao", !!w.document.querySelector("#tcMockStart") && txt(w, "#app").includes("đề thi thật") && txt(w, "#app").includes("ước lượng tham khảo"));
  w.document.querySelector("#tcMockStart").click();
  check("Thi thu bat dau: 200 cau hoi + dong ho (SUA 30/10 dot expand3: 100+100)", w.document.querySelectorAll(".tcq").length === 200 && !!w.document.querySelector("#tcMockClock"));
  w.document.querySelectorAll(".tcopt").forEach((b, i) => { if (i % 3 === 0) b.click(); });
  w.document.querySelector("#tcMockSubmit").click();
  check("Nop thi thu: co diem uoc luong + dong tham khao + luu moc",
    txt(w, "#app").includes("Điểm ước lượng") && txt(w, "#app").includes("chỉ để tham khảo") && w.eval("state.tcMockTests.length") === 1 && w.eval("state.tcDone['m0']") === true,
    txt(w, "#app").slice(0, 200));
}

// (7) EN/ZH khong vo + ID cam
{
  const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
  check("Man chinh EN (SUA 01/11 dot R2-B2: mot thong tin mot lan) khong lap buoc tiep theo o Dashboard spec, buoc hien o the tiep theo", !w.document.querySelector("#specToday") && !!w.document.querySelector("#nextCard") && !!w.document.querySelector("#nextBtn"));
  const wz = loadWindow({ entrySkipped: true, zhEntrySkipped: true, track: "zh", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
  check("Man chinh ZH van chay, tieu de Trung", txt(wz, "#siteTitle") === "Học tiếng Trung từ đầu");
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("ID video cam = 0 ca 2 file",
    ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"].every(id => !idx.includes(id) && !cnt.includes(id)));
}

console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
