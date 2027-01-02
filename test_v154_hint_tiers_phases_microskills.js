/* Probe v154 S17: goi y tung bac + diem tu luc (TID U4) + phien tron
   60/20/20 + vung vua suc 65-75% (TID U5) + cay micro-skill 4 track (TID U8).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v154_hint_tiers_phases_microskills.js
   Duong nguoi dung that: khach -> "Cua toi" (cay micro-skill + nut Luyen) ->
   tab Luyen tap -> bai Doc 0 (goi y 3 bac) -> bai Doc 1 cau 3 (goi y bac 2
   dang doan van) -> loc "Đọc" -> phien tron 60/20/20 (10/10 -> Đang dễ, roi
   5/10 -> Hơi khó). Du lieu gieo san: microSkill 4 track + diem tu luc TB 0,7.
   Ky vong: bac 1 -> S 0,7; bac 2 -> 0,4; bac 3 -> 0,1; khong goi y -> 1,0;
   ket qua bai Doc 0: S TB 0,8 (0,1 + 4x1,0)/5; phien tron hien du 3 pha +
   vung 65-75%; cay micro-skill hien du 4 track, trang thai khop du lieu gieo,
   bam Luyen mo dung phien tron loc theo micro-skill. Khong day live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
/* Gieo du lieu hoc that: micro-skill 4 track + diem tu luc TB 0,7 (5 cau, tong 3,5). */
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {},
  microSkill: {
    "en:read:para": { ok: 2, total: 10 },
    "en:read:loc": { ok: 9, total: 10 },
    "en:listen:main": { ok: 0, total: 0 },
    "zh:read:loc": { ok: 5, total: 10 },
    "tc:read:gram": { ok: 7, total: 10 },
    "tp:read:loc": { ok: 8, total: 10 }
  },
  selfReliance: { n: 5, sum: 3.5, last: 0.7 }
}));
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n") + "\n;window.__CONTENT = CONTENT;"); }
catch (e) { evalOk = false; evalErr = e.message; }

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
const d = w.document;
const app = d.querySelector("#app");
function q(s) { return d.querySelector(s); }
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function appText() { return norm(app ? app.textContent : ""); }
function switchTrack(t) { const b = d.querySelector('[data-track-switch="' + t + '"]'); if (!b) return false; b.click(); return true; }
function clickTab(tab) { const b = d.querySelector('[data-tab="' + tab + '"]'); if (!b) return false; b.click(); return true; }
function clickQuizOpt(i) {
  const b = qa("#quizBox .q-opt").filter(function (x) { return +x.dataset.i === i; })[0];
  if (!b) return false;
  b.click();
  return true;
}
function clickNext() { const n = q("#quizNext"); if (!n) return false; n.click(); return true; }
function clickHint() { const b = q("#quizHintBtn"); if (!b || b.disabled) return false; b.click(); return true; }
/* Lay cau hoi hien tai cua renderQuizEngine: mix60 co l.qs; bai Doc dung kho
   goc (l.qs khong ton tai — cau truyen qua tham so, khong gan len l). */
function curQ() {
  const l = ev("curLesson");
  if (!l) return null;
  const qi = l.qi || 0;
  if (l.qs) return l.qs[qi] || null;
  if (l.type === "skillRead") {
    const arr = ev("__CONTENT.reading[" + l.idx + "].questions");
    return arr && arr[qi] ? arr[qi] : null;
  }
  return null;
}
/* Tra loi 1 cau cua renderQuizEngine: dung (correct=true) thi bam/go dap an
   dung ngay; sai thi tra loi sai lan 1 roi tra loi dung de di tiep (nhu nguoi
   hoc that). Tra ve false neu khong bam duoc nut Tiep tuc. */
function answerQuiz(correct) {
  const qq = curQ();
  if (!qq) return false;
  const opts = qq.o || qq.options;
  if (opts) {
    const a = qq.a;
    if (correct) { if (!clickQuizOpt(a)) return false; }
    else {
      if (!clickQuizOpt((a + 1) % opts.length)) return false;
      if (!clickQuizOpt(a)) return false;
    }
  } else {
    const ans = String(qq.answer || "").split("|")[0];
    if (!ans) return false;
    let inp = q("#quizInp");
    if (!inp) return false;
    inp.value = correct ? ans : "zzz-khong-dung";
    let send = q("#quizSend"); if (!send) return false; send.click();
    if (!correct) {
      inp = q("#quizInp"); if (!inp) return false;
      inp.value = ans; send = q("#quizSend"); if (!send) return false; send.click();
    }
  }
  return clickNext();
}
function clickBtnByText(txt) {
  const b = qa("button").filter(function (x) { return x.textContent.indexOf(txt) >= 0; })[0];
  if (!b) return false;
  b.click();
  return true;
}
function openMix60FromFilter() {
  const sel = q("#pfSkill"); if (!sel) return false;
  sel.value = "Đọc";
  const go = q("#pfGo"); if (!go) return false;
  go.click();
  return true;
}
function clickPfBtn(txt) {
  const b = qa("#pfResults button").filter(function (x) { return x.textContent.indexOf(txt) >= 0; })[0];
  if (!b) return false;
  b.click();
  return true;
}

(async function () {
  check("app + 4 file g71 nap duoc (eval sach)", evalOk, evalErr);
  if (!evalOk) { console.log("TONG V154 HINT TIERS PHASES MICROSKILLS: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail)); process.exit(1); }
  check("cache v155 trong sw.js, het v154 (SUA v155 S18); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0 && swSrc.indexOf("ielts-cache-v304") < 0);
  check("code co dinh danh S17: hintTier/selfReliance/60/20/20/65-75/micro-skill",
    htmlSrc.indexOf("hintTier") >= 0 && htmlSrc.indexOf("selfReliance") >= 0 && htmlSrc.indexOf("60/20/20") >= 0
    && htmlSrc.indexOf("65–75") >= 0 && htmlSrc.indexOf("micro-skill") >= 0, "thieu dinh danh");

  // ---------- A. Vao app nhu khach ----------
  try { const lg = q("#landGuest"); if (lg) lg.click(); const le = q("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  // ---------- B. Cay micro-skill o "Cua toi" (du lieu gieo san) ----------
  check("tab-mine", clickTab("mine"));
  await sleep(80);
  try { w.eval("var dm=document.querySelector('#mineGrpMicro'); if(dm) dm.open=true;"); } catch (e) {}
  await sleep(40);
  check("Cay micro-skill co tieu de + cay track dang mo (SUA 13/12 v300 N6 QT-34: Ho so chi giu cay cua track dang mo — cac track khac xem o tab Luyen tap cua track do)",
    appText().indexOf("Cây kỹ năng nhỏ (micro-skill)") >= 0 && appText().indexOf("Tiếng Anh") >= 0,
    appText().slice(0, 200));
  /* SUA 13/12 v300 N6: cay tung track kiem bang cach doi track roi mo lai Ho so. */
  for (const tr of [["zh", "Tiếng Trung · HSK"], ["tc", "TOEIC"], ["tp", "TOPIK · tiếng Hàn"]]) {
    switchTrack(tr[0]); await sleep(60);
    check("tab-mine-" + tr[0], clickTab("mine")); await sleep(80);
    try { w.eval("var dm=document.querySelector('#mineGrpMicro'); if(dm) dm.open=true;"); } catch (e) {}
    await sleep(40);
    check("Cay micro-skill track " + tr[0] + " hien cay cua track do", appText().indexOf(tr[1]) >= 0, appText().slice(0, 200));
  }
  switchTrack("en"); await sleep(60);
  check("tab-mine-en", clickTab("mine")); await sleep(80);
  try { w.eval("var dm=document.querySelector('#mineGrpMicro'); if(dm) dm.open=true;"); } catch (e) {}
  await sleep(40);
  check("Trang thai khop du lieu gieo: para Yeu 2/10, loc Tot 9/10, co Chua luyen",
    appText().indexOf("Yếu 2/10") >= 0 && appText().indexOf("Tốt 9/10") >= 0 && appText().indexOf("Chưa luyện") >= 0,
    appText().slice(0, 400));
  check("Yeu nhat la Doi chieu paraphrase (20% thap nhat trong du lieu gieo)",
    appText().indexOf("Yếu nhất của bạn: Đối chiếu paraphrase") >= 0, appText().slice(0, 300));
  check("Tom tat tien trinh hien diem tu luc TB gieo san 0,7",
    appText().indexOf("Điểm tự làm trung bình: 0,7") >= 0, appText().slice(0, 300));
  const microBtn = q('[data-micro-practice="en:read:para"]');
  check("Nut Luyen o micro-skill Doi chieu paraphrase co mat", !!microBtn);
  if (!microBtn) { console.log("TONG V154 HINT TIERS PHASES MICROSKILLS: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail)); process.exit(1); }
  microBtn.click();
  await sleep(80);
  check("Bam Luyen mo phien tron loc theo micro-skill da chon",
    appText().indexOf("Pha trộn 60/20/20") >= 0 && appText().indexOf("chỉ luyện micro-skill: Đối chiếu paraphrase") >= 0,
    appText().slice(0, 300));
  const startCount = (appText().match(/Bắt đầu \((\d+) câu\)/) || [])[1];
  check("Phien tron loc co it nhat 1 cau (so that, khong ghi cung 10)",
    !!startCount && +startCount >= 1, "startCount=" + startCount);
  const bb = q("#btnBack"); if (bb) bb.click();
  await sleep(60);

  // ---------- C. Goi y 3 bac o bai Doc 0 (MC 4 lua chon; whyOrig ghi 'Đoạn 1' nên bac 2 hien doan — SUA 07/12 v286) ----------
  check("switch-en", switchTrack("en"));
  await sleep(60);
  check("tab-practice", clickTab("practice"));
  await sleep(120);
  const readBtn = q('[data-typeentry="en:read"]');
  check("Nut Vao nhanh 'Đọc' co tren tab Luyen tap", !!readBtn);
  if (!readBtn) { console.log("TONG V154 HINT TIERS PHASES MICROSKILLS: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail)); process.exit(1); }
  readBtn.click();
  await sleep(80);
  q("#readTheoryGo").click();
  await sleep(60);
  q("#readStart").click();
  await sleep(60);
  check("Cau 1: nut goi y bac 1 + chip diem tu luc 1,0",
    !!q("#quizHintBtn") && q("#quizHintBtn").textContent.indexOf("Gợi ý (bậc 1)") >= 0
    && !!q("#quizSelfRelChip") && q("#quizSelfRelChip").textContent.indexOf("1,0") >= 0,
    q("#quizHintBtn") ? q("#quizHintBtn").textContent : "khong co nut goi y");
  check("Bac 1: chip 0,7 + why hien Gợi ý bậc 1", clickHint() && (function () {
    return appText().indexOf("Điểm tự làm: 0,7") >= 0 && appText().indexOf("Gợi ý bậc 1") >= 0
      && q("#quizHintBtn") && q("#quizHintBtn").textContent.indexOf("Gợi ý (bậc 2)") >= 0;
  })(), appText().slice(0, 300));
  await sleep(30);
  /* SUA 07/12 v286 (QĐ-0612-25(6)): whyOrig của Doc 0 Q1 có "Đoạn 1" nên gợi ý bậc 2 hiện đoạn văn theo thiết kế hintTierPara, không loại đáp án nữa — tiền đề cũ "why không ghi Đoạn" chỉ đúng với why (SYS-1 đã gỡ marker), sai với whyOrig. */
  check("Bac 2: chip 0,4 + hien doan chua dap an (whyOrig co 'Đoạn 1')", clickHint() && (function () {
    return appText().indexOf("Điểm tự làm: 0,4") >= 0 && appText().indexOf("Gợi ý bậc 2") >= 0
      && appText().indexOf("thông tin cần tìm nằm ở đoạn này") >= 0 && appText().indexOf("In recent decades, cities around the world") >= 0
      && qa("#quizBox .q-opt[disabled]").length === 0;
  })(), appText().slice(0, 300) + " disabled=" + qa("#quizBox .q-opt[disabled]").length);
  await sleep(30);
  check("Bac 3: chip 0,1 + gan nhu dap an (why) + het goi y", clickHint() && (function () {
    return appText().indexOf("Điểm tự làm: 0,1") >= 0 && appText().indexOf("Gợi ý bậc 3") >= 0
      && appText().indexOf("Supporters argue that producing food inside cities") >= 0 && qa("#quizBox .q-opt[disabled]").length === 0
      && q("#quizHintBtn") && q("#quizHintBtn").disabled;
  })(), appText().slice(0, 300) + " disabled=" + qa("#quizBox .q-opt[disabled]").length);
  await sleep(30);
  const qs0 = ev("__CONTENT.reading[0].questions");
  check("Bai 0 co 5 cau hoi", qs0 && qs0.length === 5, "got=" + (qs0 && qs0.length));
  for (let k = 0; k < 5; k++) {
    const okA = answerQuiz(true);
    await sleep(40);
    if (!okA) { check("Cau " + (k + 1) + " tra loi dung + sang cau sau", false, "answerQuiz=false"); break; }
    if (k === 4) check("Cau 1-5 tra loi dung het (cau 1 dung sau goi y bac 3)", true);
  }
  await sleep(60);
  check("Man ket qua: diem tu luc TB 0,8 = (0,1 + 4x1,0)/5",
    appText().indexOf("Điểm tự làm trung bình: 0,8") >= 0, appText().slice(0, 400));
  const paraAfter = ev("state.microSkill['en:read:para']");
  check("Micro-skill ghi dung: para 2/10 gieo + 3 cau TFNG dung = 5/13",
    paraAfter && paraAfter.ok === 5 && paraAfter.total === 13, JSON.stringify(paraAfter));

  // ---------- D. Goi y bac 2 dang doan van (bai Doc 1, cau 3: why co "Đoạn 2") ----------
  const bb2 = q("#btnBack"); if (bb2) bb2.click();
  await sleep(60);
  check("tab-practice-lai", clickTab("practice"));
  await sleep(80);
  const topic1 = ev("__CONTENT.reading[1].topic");
  check("Mo bai Doc 1 qua loc (chu de '" + topic1 + "')", openMix60FromFilter() && (function () {
    return clickPfBtn("Đọc: " + topic1);
  })(), "topic1=" + topic1);
  await sleep(80);
  q("#readTheoryGo").click();
  await sleep(50);
  q("#readStart").click();
  await sleep(60);
  check("Doc 1 cau 1-2 tra loi dung", answerQuiz(true) && answerQuiz(true));
  await sleep(40);
  check("Doc 1 cau 3 bac 1: chip 0,7", clickHint() && appText().indexOf("Điểm tự làm: 0,7") >= 0);
  await sleep(30);
  check("Doc 1 cau 3 bac 2: hien doan chua dap an (khong loai dap an)",
    clickHint() && appText().indexOf("Gợi ý bậc 2") >= 0 && appText().indexOf("thông tin cần tìm nằm ở đoạn này") >= 0
    && appText().indexOf("One influential theory is that sleep helps") >= 0
    && appText().indexOf("Điểm tự làm: 0,4") >= 0, appText().slice(0, 400));
  const paraFn = ev("hintTierPara({why:'Đoạn 2: x'}, 'read:61', null, 0)");
  check("Ham hintTierPara tra dung doan 2 cua bai Mai (read:61)",
    paraFn && paraFn.indexOf("At school, I have four lessons") >= 0, String(paraFn).slice(0, 80));
  /* SUA 07/12 v286: giữ phủ cho nhánh dự phòng loại đáp án (khi không tìm được đoạn) — kiểm trực tiếp hàm, vì Doc 0 Q1 giờ đi nhánh hiện đoạn. */
  const elim2 = ev("hintTierText({o:['a','b','c','d'],a:0,why:'w'},2,'read:0',null,0,null)");
  check("Ham hintTierText bac 2 khong doan: loai 1 dap an sai",
    elim2 && elim2.indexOf("đã loại 1 đáp án sai") >= 0, String(elim2).slice(0, 80));
  const elim3 = ev("hintTierText({o:['a','b','c','d'],a:0,why:'w'},3,'read:0',null,0,null)");
  check("Ham hintTierText bac 3 khong doan: loai them 1 dap an sai nua",
    elim3 && elim3.indexOf("đã loại thêm 1 đáp án sai nữa") >= 0, String(elim3).slice(0, 80));
  const bb3 = q("#btnBack"); if (bb3) bb3.click();
  await sleep(60);

  // ---------- E. Phien tron 60/20/20 ----------
  check("tab-practice-tron", clickTab("practice"));
  await sleep(80);
  check("Mo phien tron qua loc Doc", openMix60FromFilter() && clickPfBtn("60/20/20"));
  await sleep(80);
  check("Man gioi thieu: du 3 pha 60/20/20 + vung vua suc 65-75%",
    appText().indexOf("Pha trộn 60/20/20 là gì?") >= 0 && appText().indexOf("Pha 1 · Vừa sức (6 câu)") >= 0
    && appText().indexOf("Pha 2 · Mới (2 câu)") >= 0 && appText().indexOf("Pha 3 · Thử thách (2 câu)") >= 0
    && appText().indexOf("Vùng vừa sức là 65–75%") >= 0 && appText().indexOf("Bắt đầu (10 câu)") >= 0,
    appText().slice(0, 400));
  q("#mix60Start").click();
  await sleep(60);
  check("Phien 1 cau 1: chip Pha 1 + chip diem tu luc 1,0",
    appText().indexOf("Pha 1 · Vừa sức") >= 0 && appText().indexOf("Điểm tự làm: 1,0") >= 0, appText().slice(0, 200));
  let okMix = true;
  for (let k = 0; k < 6; k++) { if (!answerQuiz(true)) { okMix = false; break; } await sleep(35); }
  check("Phien 1 cau 1-6 dung het", okMix);
  check("Phien 1 cau 7: chip Pha 2 · Mới", appText().indexOf("Pha 2 · Mới") >= 0, appText().slice(0, 200));
  for (let k = 0; k < 2; k++) { if (!answerQuiz(true)) { okMix = false; break; } await sleep(35); }
  check("Phien 1 cau 7-8 dung het", okMix);
  check("Phien 1 cau 9: chip Pha 3 · Thử thách", appText().indexOf("Pha 3 · Thử thách") >= 0, appText().slice(0, 200));
  for (let k = 0; k < 2; k++) { if (!answerQuiz(true)) { okMix = false; break; } await sleep(35); }
  await sleep(60);
  check("Phien 1 ket qua: dung 10/10 (100%) — Đang dễ",
    appText().indexOf("bạn đúng 100%") >= 0 && appText().indexOf("Đang dễ — buổi sau sẽ khó hơn một nấc.") >= 0,
    appText().slice(0, 500));
  const adj1 = ev("state.mixAdj.en");
  // SUA v215 (5d) — LY DO DOI PIN (dung thiet ke, khong phai loi): tu v215, MOI bai luyen theo chang deu ghi nac cua dung ky nang do (DiffAdj_record qua selfRelResultStats). Trong luong nay, bai Doc 0 (5/5, 100%) chay TRUOC phien tron nen da ghi en:read +1; phien tron 10/10 cong tiep +1 -> shift +2.
  check("Phien 1: mixAdj.en shift +2, lastPct 100 (Doc 0 +1 truoc, tron 10/10 +1) (SUA v215 (5d))", adj1 && adj1.shift === 2 && adj1.lastPct === 100, JSON.stringify(adj1));
  check("Ve Luyen tap sau phien 1", clickBtnByText("Về Luyện tập"));
  await sleep(60);
  check("Mo lai phien tron: ghi nho buoi truoc 100% + tang 1 nac",
    clickTab("practice") && openMix60FromFilter() && clickPfBtn("60/20/20") && (function () {
      return appText().indexOf("Buổi trộn trước bạn đúng 100%") >= 0 && appText().indexOf("đã tăng 1 nấc") >= 0;
    })(), appText().slice(0, 300));
  await sleep(60);
  q("#mix60Start").click();
  await sleep(60);
  let okMix2 = true;
  for (let k = 0; k < 5; k++) { if (!answerQuiz(true)) { okMix2 = false; break; } await sleep(35); }
  check("Phien 2 cau 1-5 dung", okMix2);
  for (let k = 0; k < 5; k++) { if (!answerQuiz(false)) { okMix2 = false; break; } await sleep(35); }
  check("Phien 2 cau 6-10 sai lan 1 roi dung", okMix2);
  await sleep(60);
  check("Phien 2 ket qua: dung 5/10 (50%) — Hơi khó",
    appText().indexOf("bạn đúng 50%") >= 0 && appText().indexOf("Hơi khó — buổi sau sẽ dễ hơn một nấc.") >= 0,
    appText().slice(0, 500));
  const adj2 = ev("state.mixAdj.en");
  check("Phien 2: mixAdj.en shift ve +1, lastPct 50 (SUA v215 (5d): tu +2, phien 2 dung 50% -> -1 con +1)", adj2 && adj2.shift === 1 && adj2.lastPct === 50, JSON.stringify(adj2));

  console.log("TONG V154 HINT TIERS PHASES MICROSKILLS: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail));
  process.exit(fail ? 1 : 0);
})();