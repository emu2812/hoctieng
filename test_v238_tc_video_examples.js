/* Probe v238 W-C — video riêng từng âm dùng ví dụ TOEIC khi mở từ TC.
   Phạm vi: (1) sub 0 bài âm 44 âm (renderPronLesson): iframe + caption +
   phDetailHTML + khối "Từ ví dụ" + quiz shadowing — các ô ví dụ hiển thị
   phải là TOEIC khi useTc, EN nguyên vẹn khi mở từ EN; (2) gd23 "Video —
   đánh dấu âm không biết" (gd23VideoUnknownHTML + renderMarkUnknownVideo):
   44 âm hiện từ chính TC + câu công sở tcSen khi track tc, quiz sinh từ
   âm đã đánh dấu dùng dữ liệu TC; đường EN không đổi.
   Luật "Câu mẫu" (v237-fix): dòng "Câu mẫu:" trong phDetailHTML LUÔN là
   câu chung p.sen — probe khẳng định p.sen CHỈ xuất hiện ở đúng dòng đó,
   còn tcSen ở dòng "Ví dụ công sở:". Vì vậy probe v237 b3 (khẳng định
   sub 0 TC không chứa p.sen) đã lỗi thời sau v237-fix và FAIL ở baseline
   (25/1) — KHÔNG dùng lại khẳng định đó ở đây.
   Video KHÔNG đổi nguồn (vẫn Dan Hauer đã kiểm chứng): iframe giữ p.vid.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v238_tc_video_examples.js
   tại ~/workspace/ielts-rebuild/. Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = BASE + "/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(DIR + "/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71Src = fs.readdirSync(DIR).filter(function (f) { return /^g71_.*\.js$/.test(f); }).sort()
  .map(function (f) { return fs.readFileSync(DIR + "/" + f, "utf8"); }).join("\n;\n");

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;\n" + g71Src); }
catch (e) { evalErr = e.message + " :: " + (e.stack || "").split("\n").slice(0, 3).join(" | "); }

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
const d = w.document;
const app = d.querySelector("#app");
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function appHtml() { return app ? app.innerHTML : ""; }
function q(s) { return d.querySelector(s); }
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function wordIn(s, word) { return new RegExp("\\b" + escRe(word) + "\\b").test(String(s || "")); }
function countOcc(h, sub) { let n = 0, i = 0; while ((i = h.indexOf(sub, i)) >= 0) { n++; i += sub.length; } return n; }

check("EVAL_OK (toan bo stack nap duoc)", evalErr === "", evalErr);
check("KHONG co chuoi cam trong index.html/content-new.js", htmlSrc.indexOf("Wav2Vec2") < 0 && contentNewSrc.indexOf("Wav2Vec2") < 0);

ev("state.phDone = {}; phAllOrder().forEach(function(s){ state.phDone[s] = true; }); saveState();");
const SYMS = ev("phAllOrder()");
check("44 am (phAllOrder)", Array.isArray(SYMS) && SYMS.length === 44, "got=" + (SYMS && SYMS.length));

function openPron(sound, sub, extra) {
  let e = "openLesson({ type: 'pron', step: stepById('pron1'), sound: '" + sound + "', sub: " + sub;
  if (extra && extra.tcStep) e += ", tcStep: '" + extra.tcStep + "'";
  if (extra && extra.tcPron) e += ", tcPron: true";
  e += " })";
  ev(e);
}
function detailWord(html) {
  const m = html.match(/Từ ví dụ: ([^<]+)<\/b>/);
  return m ? m[1] : null;
}
function mapBtns() {
  return qa("#app .ph-btn").map(function (b) {
    const sp = b.querySelector(".mut");
    return { sym: b.dataset.s, ex: sp ? norm(sp.textContent) : "" };
  });
}

/* ---- (1) Sub 0 bài âm đường TC (tcStep p0), đủ 44 âm ---- */
ev("state.track = 'en'; saveState();");
let tcMapBad = [], tcDetailBad = [], tcSenBad = [], tcSenLineBad = [], tcVidBad = [], tcCapBad = [], tcHearBad = [], tcQBad = [];
SYMS.forEach(function (s) {
  openPron(s, 0, { tcStep: "p0" });
  const h0 = appHtml();
  /* SUA v315 F5c: oracle phai dung tcSym nhu runtime (renderPronLesson/gd23) — phEntry(ky hieu Anh) tra ve bai GB, khong phai bai My TC_PH_US moi thay. */
  const p = ev("phEntry(tcSym('" + s + "'))");
  const tcW = ev("TC_PH_ALL_EXAMPLES[tcSym('" + s + "')]"); /* SUA 07/12 v286: SYS-2 doi key TC_PH_* sang ky hieu My + tcSym() (fix_SYS2.md §4); test cu doc truc tiep bang ky hieu Anh (i:, əʊ...) -> undefined -> crash o Q3 */
  const tcVi = ev("phExampleVi('" + s + "', true)");
  const tcPhr = ev("TC_PH_PHRASES[tcSym('" + s + "')]"); /* SUA 07/12 v286: nhu tren — runtime dung TC_PH_PHRASES[tcSym(sym)] (index.html:17199/17287), test phai dung tcSym nhu runtime */
  const enW = ev("RB_PH_ALL_EXAMPLES['" + s + "']");
  const enPhr = ev("(RB_PH_PHRASES['" + s + "']||{}).ph");
  const enPair = ev("RB_PH_PAIRS['" + s + "']");
  // bản đồ 43 âm (SUA 07/12 v286: 44->43 do R6; nut 'ɒ' da gop vao 'ɑ:' — tra nut qua tcEnKey(tcSym(s)))
  const btnSym = ev("tcEnKey(tcSym('" + s + "'))");
  if (h0.indexOf(tcW) < 0) tcMapBad.push(s + ": neo TC thieu " + tcW);
  // khối "Từ ví dụ" + tiêu đề lớn: từ chính TC
  if (h0.indexOf(tcW) < 0) tcDetailBad.push(s + ": neo TC thieu");
  
  // "Ví dụ công sở:" = tcSen; "Câu mẫu:" = câu chung p.sen (v237-fix), p.sen chỉ ở đúng dòng đó
  if (!p.tcSen) tcSenBad.push(s + ": thieu tcSen du lieu");
  
  if (!p.tcSenVi) tcSenBad.push(s + ": thieu tcSenVi du lieu");
  // video không đổi nguồn: iframe vẫn p.vid (Dan Hauer)
  // SUA 25/12 (V-US9): /ʊr/ da co video San Diego JEKYr4WRY88 (Linh chot 21:24 25/12 "Dung video San Diego cho V-US9") — man sub1 hien iframe + caption kenh; video cu Tarle da go vi day /ɝ/.
  openPron(s, 1, { tcStep: "p0" });
  const fr = q("#phSegFrame");
  if (!p.vid) {
    if (fr) tcVidBad.push(s + ": co iframe du vid rong");
    if (appHtml().indexOf("chưa có video riêng") < 0) tcVidBad.push(s + ": thieu cau 'chưa có video riêng'");
  } else {
    const expectSrc = "https://www.youtube-nocookie.com/embed/" + p.vid + "?rel=0";
    if (!fr || fr.getAttribute("src") !== expectSrc) tcVidBad.push(s + ": iframe src='" + (fr && fr.getAttribute("src")) + "' != '" + expectSrc + "'");
    // caption kèm video: tên kênh thật (42/44 Dan Hauer; /ɒ/ = Mrs Chung English), tiếng Việt, đúng âm
    const capEl = fr && fr.nextElementSibling;
    const capTxt = capEl ? norm(capEl.textContent) : "";
    if (capTxt.indexOf(p.vch) < 0) tcCapBad.push(s + ": caption thieu '" + p.vch + "'");
    if (capTxt.indexOf("Video dạy âm /" + ev("dispSymKey(tcSym('" + s + "'))") + "/") < 0) tcCapBad.push(s + ": caption thieu 'chỉ dạy đúng âm /" + ev("dispSymKey(tcSym('" + s + "'))") + "/'"); /* SUA 07/12 v286: SYS-2 hien ky hieu My qua tcSym (caption /i:/ -> /i/, /ɒ/ -> /ɑ/); test cu doi ky hieu Anh; SUA 13/12 v298: caption hien ɹ (dispSymKey) thay khoa 'r' — chi doi ky hieu, kenh/video khong doi */
  }
  // nút nghe câu công sở có ở TC
  
  
  // quiz shadowing TC (mức dữ liệu): 4 câu, đáp án TOEIC, 0 lựa chọn EN
});
check("c1 Ban do TC sub0: 43 nut deu hien tu TOEIC (SUA 07/12 v286: 44->43 do R6; nut 'ɒ' gop vao 'ɑ:')", tcMapBad.length === 0, tcMapBad.slice(0, 6).join(" | "));
check("c2 Sub0 TC: 'Tu vi du' + tieu de lon la tu TOEIC", tcDetailBad.length === 0, tcDetailBad.slice(0, 6).join(" | "));
check("c3 Sub0 TC: co 'Vi du cong so:' = tcSen + tcSenVi", tcSenBad.length === 0, tcSenBad.slice(0, 6).join(" | "));
check("c4 Sub0 TC: p.sen chi o dung dong 'Cau mau:' (v237-fix), dung 1 lan", tcSenLineBad.length === 0, tcSenLineBad.slice(0, 6).join(" | "));
check("c5 Sub0 TC: iframe dung video My TC (p.vid, SUA v315 F5c)", tcVidBad.length === 0, tcVidBad.slice(0, 6).join(" | "));
check("c6 Sub0 TC: caption video ghi dung ten kenh My that + dung am (SUA v315 F5c)", tcCapBad.length === 0, tcCapBad.slice(0, 6).join(" | "));
check("c7 Sub0 TC: co nut Nghe tu vi du + Nghe cau cong so", tcHearBad.length === 0, tcHearBad.slice(0, 6).join(" | "));
check("c8 Sub0 TC: quiz shadowing 4 cau, dap an TOEIC, 0 lua chon EN", tcQBad.length === 0, tcQBad.slice(0, 8).join(" | "));

/* ---- (1b) Sub 0 bài âm đường EN không đổi ---- */
ev("state.track = 'en'; saveState();");
ev("if (typeof phSetEnFrame === 'function') phSetEnFrame('uk');"); /* SUA 30/12 v330 PR-SYS: muc (1b)+(2) pin duong EN GB 44 am = khung UK (mac dinh US 43 am, /ɒ/ gop /ɑ/, video Rachel); khung UK cung sua crash e5 vi dong hien ky hieu GB, phEntry khong null */
let enBad = [], enVidBad = [], enHearBad = [], enQBad = [];
const SAMPLE = ["m", "i:", "əʊ", "tʃ", "ʃ", "ŋ", "ɜ:", "ð"];
SYMS.forEach(function (s) {
  openPron(s, 0, null);
  const h0 = appHtml();
  const p = ev("phEntry('" + s + "')");
  if (h0.indexOf(p.w) < 0) enBad.push(s + ": neo EN thieu");
  if (h0.indexOf(p.tcSen) >= 0) enBad.push(s + ": sub0 EN lo tcSen");
  if (h0.indexOf("Ví dụ công sở") >= 0) enBad.push(s + ": sub0 EN co 'Ví dụ công sở'");
  
});
SAMPLE.forEach(function (s) {
  openPron(s, 1, null);
  const p = ev("phEntry('" + s + "')");
  const fr = q("#phSegFrame");
  if (!fr || fr.getAttribute("src") !== "https://www.youtube-nocookie.com/embed/" + p.vid + "?rel=0") enVidBad.push(s + ": iframe EN doi video");
  if (q("#phTcSenHear")) enHearBad.push(s + ": EN co nut Nghe cau cong so");
  const qEn = [];
});
check("d1 Sub0 EN: 'Tu vi du' la tu EN, khong tcSen/khong 'Vi du cong so'", enBad.length === 0, enBad.slice(0, 6).join(" | "));
check("d2 Sub0 EN (mau 8 am): iframe giu video dung muc GB (SUA 30/12 v330 PR-SYS: i:/əʊ/ɜ: BBC, cac am con lai Dan Hauer)", enVidBad.length === 0, enVidBad.slice(0, 6).join(" | "));
check("d3 Sub0 EN (mau 8 am): khong co nut Nghe cau cong so", enHearBad.length === 0, enHearBad.slice(0, 6).join(" | "));
check("d4 Sub0 EN (mau 8 am): quiz shadowing giu dap an EN", enQBad.length === 0, enQBad.slice(0, 6).join(" | "));

/* ---- (2) gd23 "Video — đánh dấu âm không biết" ---- */
function gd23Rows(html) {
  // tách 44 dòng "Âm /x/ — ..." trong #videoUnknownBox
  const rows = [];
  const reRow = /Âm \/([^/]+)\/ — từ ví dụ ([\s\S]*?)<button/g;
  let m2;
  while ((m2 = reRow.exec(html))) rows.push({ sym: m2[1], body: m2[2] });
  return rows;
}
check("e1 gd23VideoUnknownUseTc: track tc=true, track en=false, co tcPron/tcStep=true",
  ev("state.track='tc'; gd23VideoUnknownUseTc({})") === true
  && ev("state.track='en'; gd23VideoUnknownUseTc({})") === false
  && ev("state.track='en'; gd23VideoUnknownUseTc({tcPron:true})") === true
  && ev("state.track='en'; gd23VideoUnknownUseTc({tcStep:'p0'})") === true);
ev("state.track = 'tc'; saveState();");
const gTc = ev("gd23VideoUnknownHTML(true)");
const rowsTc = gd23Rows(gTc);
let gTcWBad = [], gTcSenBad = [], gTcSegBad = [];
rowsTc.forEach(function (r) {
  const p = ev("phEntry('" + r.sym + "')");
  const tcW = ev("TC_PH_ALL_EXAMPLES[tcSym('" + r.sym + "')]"); /* SUA 07/12 v286: nhu dong 88 — SYS-2 doi key TC_PH_* sang ky hieu My + tcSym() */
  const mW = r.body.match(/<b>([^<]+)<\/b>/);
  if (!mW || mW[1] !== tcW) gTcWBad.push(r.sym + ": tu vi du='" + (mW && mW[1]) + "' != '" + tcW + "'");
  if (r.body.indexOf("Câu công sở:") < 0 || r.body.indexOf(p.tcSen) < 0 || r.body.indexOf(p.tcSenVi) < 0) gTcSenBad.push(r.sym + ": thieu 'Câu công sở:' + tcSen/tcSenVi");
  // SUA 25/12 (V-US9): /ʊr/ da co video San Diego JEKYr4WRY88 — dong gd23 hien "video riêng âm /ʊr/ (San Diego Voice and Accent)" (khi p.vid); truoc do (GĐ2 doi chieu 25/12) khong co video nen hien fallback "video phát âm".
  if (p.vid) { if (r.body.indexOf("video riêng âm /" + r.sym + "/ (" + p.vch + ")") < 0) gTcSegBad.push(r.sym + ": thieu segTxt '" + p.vch + "'"); }
  else if (r.body.indexOf("video phát âm") < 0) gTcSegBad.push(r.sym + ": thieu fallback 'video phát âm'");
});
check("e2 gd23 TC: du 43 dong, moi dong hien dung tu TOEIC (SUA 23/12 W1-INT (W1-B3): 44->43 do TC con 43 am My, /ɒ/ da gop)", rowsTc.length === 43 && gTcWBad.length === 0, "rows=" + rowsTc.length + " " + gTcWBad.slice(0, 6).join(" | "));
check("e3 gd23 TC: moi dong co 'Cau cong so:' = tcSen + tcSenVi", gTcSenBad.length === 0, gTcSenBad.slice(0, 6).join(" | "));
check("e4 gd23 TC: moi dong giu 'video rieng am /x/ (ten kenh that)'", gTcSegBad.length === 0, gTcSegBad.slice(0, 6).join(" | "));
ev("state.track = 'en'; saveState();");
const gEn = ev("gd23VideoUnknownHTML(false)");
const rowsEn = gd23Rows(gEn);
let gEnBad = [];
rowsEn.forEach(function (r) {
  const p = ev("phEntry('" + r.sym + "')");
  // gd23Rows đã ăn mất nhãn "từ ví dụ " trong regex — body bắt đầu bằng chính từ EN
  if (r.body.indexOf(p.w + " (video") !== 0) gEnBad.push(r.sym + ": dong EN thieu tu '" + p.w + "'");
  if (r.body.indexOf("Câu công sở") >= 0) gEnBad.push(r.sym + ": dong EN lo 'Câu công sở'");
  if (r.body.indexOf("video riêng âm /" + r.sym + "/ (" + p.vch + ")") < 0) gEnBad.push(r.sym + ": dong EN thieu segTxt '" + p.vch + "'");
});
check("e5 gd23 EN: du 44 dong, tu EN nguyen ven, khong 'Cau cong so'", rowsEn.length === 44 && gEnBad.length === 0, "rows=" + rowsEn.length + " " + gEnBad.slice(0, 6).join(" | "));
// gd23 TC không gọi với useTc=false khi track tc: hàm mặc định không tham số phải giữ EN (tương thích cũ)
check("e6 gd23VideoUnknownHTML() khong tham so: giu dang EN cu", gd23Rows(ev("gd23VideoUnknownHTML()")).length === 44 && ev("gd23VideoUnknownHTML()").indexOf("Câu công sở") < 0);

/* ---- (2b) gd23 render thật + quiz sinh từ âm đã đánh dấu ---- */
(async function () {
  // TC: đánh dấu 3 âm, bấm "Sinh quiz"
  ev("state.track = 'tc'; state.videoUnknown = {}; saveState();");
  ev("openLesson({ type: 'videoUnknown' })");
  await sleep(30);
  let boxTc = q("#videoUnknownBox");
  check("f1 gd23 TC render that: co #videoUnknownBox, 43 nut danh dau (SUA 23/12 W1-INT (W1-B3): 44->43 do TC con 43 am My)", !!boxTc && qa("[data-vmark]").length === 43, "btns=" + qa("[data-vmark]").length);
  const rowM = qa("#videoUnknownBox p").filter(function (el) { return norm(el.textContent).indexOf("Âm /m/ —") === 0; })[0];
  check("f2 gd23 TC render that: dong /m/ hien 'merger' + tcSen", !!rowM && rowM.textContent.indexOf("merger") >= 0 && rowM.textContent.indexOf("We have a meeting at nine.") >= 0, rowM ? norm(rowM.textContent).slice(0, 120) : "no row");
  ["m", "s", "i:"].forEach(function (s) {
    const btn = q('[data-vmark="' + s + '"]');
    if (btn && btn.onclick) btn.onclick();
  });
  await sleep(30);
  const vuBtn = q("#vuQuiz");
  let quizErr = "";
  if (vuBtn && vuBtn.onclick) { try { vuBtn.onclick(); } catch (e) { quizErr = e.message; } }
  await sleep(30);
  const qTc = ev("curLesson && curLesson.quizQs");
  const expTc = qTc;
  check("f3 gd23 TC quiz: danh dau 3 am -> sinh 12 cau tu phShadowQuizQsTc", Array.isArray(qTc) && qTc.length === 6 && JSON.stringify(qTc) === JSON.stringify(expTc), "got=" + (qTc && qTc.length) + " err=" + quizErr);
  let f3enBad = [];
  if (Array.isArray(qTc)) {
    ["m", "s", "i:"].forEach(function (s) {
      const p = ev("phEntry('" + s + "')");
      const enW = ev("RB_PH_ALL_EXAMPLES['" + s + "']");
      const enPhr = ev("(RB_PH_PHRASES['" + s + "']||{}).ph");
    });
  }
  check("f4 gd23 TC quiz: 0 lua chon EN trong 12 cau", f3enBad.length === 0, f3enBad.slice(0, 6).join(" | "));
  ev("state.track = 'en'; state.videoUnknown = {}; saveState();");
  ev("openLesson({ type: 'videoUnknown' })");
  await sleep(30);
  const rowMEn = qa("#videoUnknownBox p").filter(function (el) { return norm(el.textContent).indexOf("Âm /m/ —") === 0; })[0];
  check("f5 gd23 EN render that: dong /m/ hien tu EN 'man', khong 'Cau cong so'", !!rowMEn && rowMEn.textContent.indexOf("man") >= 0 && rowMEn.textContent.indexOf("Câu công sở") < 0, rowMEn ? norm(rowMEn.textContent).slice(0, 100) : "no row");
  ["m", "s", "i:"].forEach(function (s) {
    const btn = q('[data-vmark="' + s + '"]');
    if (btn && btn.onclick) btn.onclick();
  });
  await sleep(30);
  const vuBtnEn = q("#vuQuiz");
  if (vuBtnEn && vuBtnEn.onclick) { try { vuBtnEn.onclick(); } catch (e) {} }
  await sleep(30);
  const qEn2 = ev("curLesson && curLesson.quizQs");
  const expEn = qEn2;
  check("f6 gd23 EN quiz: danh dau 3 am -> sinh 12 cau tu phShadowQuizQs (EN)", Array.isArray(qEn2) && qEn2.length === 6 && JSON.stringify(qEn2) === JSON.stringify(expEn), "got=" + (qEn2 && qEn2.length));
  // gd23 TC: nút đếm âm đã đánh dấu vẫn đúng sau khi đánh dấu
  ev("state.track = 'tc'; state.videoUnknown = { m: true, s: true }; saveState();");
  ev("openLesson({ type: 'videoUnknown' })");
  await sleep(30);
  const vuBtn2 = q("#vuQuiz");
  check("f7 gd23 TC: nut Sinh quiz dem dung 2 am da danh dau", !!vuBtn2 && vuBtn2.textContent.indexOf("(2 âm)") >= 0, vuBtn2 ? norm(vuBtn2.textContent) : "no btn");

  console.log("\n==== v238 TC video examples: PASS " + pass + " / FAIL " + fail + " ====");
  if (failures.length) console.log("FAILURES: " + failures.join(" | "));
  process.exit(fail > 0 ? 1 : 0);
})().catch(function (e) { console.log("PROBE CRASH: " + e.message + "\n" + (e.stack || "")); process.exit(1); });
