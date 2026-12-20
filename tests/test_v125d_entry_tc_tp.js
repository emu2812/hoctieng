/* Probe v125d — KIEM TRA DAU VAO TOEIC + TOPIK (muc 4 kiem hoan thien).
   v217: bai kiem tra chinh gio la entryFour 4 ky nang (Nghe 6 cau/2 doan,
   Doc 5 cau, Noi 3 cau, Viet 30-50 tu + tu cham 4 tieu chi); bai trac nghiem
   cu (TC 12 cau / TP 16 cau) con o nut phu "Kiem tra nhanh (chi trac nghiem)".
   Duong nguoi dung (khach, khong dang nhap): trang chu TC/TP -> the chao ->
   bam nut kiem tra 4 ky nang -> lam het 4 phan -> ket qua xep chang + ve man
   chinh -> the Goi y tiep theo dua toi dung buoc dau chang xep; G4 Luyen tap
   co nut Lam lai; EN/ZH khong doi. Chay het bang UI that (nut that, khong
   chen state), tru phan Noi: jsdom khong co SpeechRecognition nen bam
   "Bo qua phan Noi" (duong bo qua hop le cua web, ghi "chua do duoc").
   Cong thuc xep chang (code phase 5): mean cac ti le do duoc -> eqScore =
   round(mean * eqTotal) -> stageFor. TC dung het + Viet muc 6 -> mean
   (1+1+0,5)/3 = 0,833 -> 10/12 -> chang 3 (TOEIC ~900), next p3. TP dung het
   + Viet muc 6 -> 13/16 -> chang 6 (TOPIK II — Cap 5), next v160.
   Sai het + Viet qua ngan -> TC chang 0 (0/12), TP chang 0 (0/16).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v125d_entry_tc_tp.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }), enumerateDevices: () => Promise.resolve([]) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;"); }
catch (e) { evalErr = e.message; }
console.log("EVAL_OK=" + (evalErr === "") + (evalErr ? " ERR=" + evalErr : ""));

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
const d = w.document;
const app = d.querySelector("#app");
function q(s) { return d.querySelector(s); }
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function clickTab(tab) { const b = d.querySelector('[data-tab="' + tab + '"]'); if (!b) return false; b.click(); /* v183: nguoi moi thay onboarding truoc trang chu — bam Bo qua de toi dung man nhu truoc (giu nguyen y do). */ if (tab === "home") { const __sk183 = d.querySelector("#onbSkip"); if (__sk183) __sk183.click(); } return true; }
function switchTrack(t) { const b = d.querySelector('[data-track-switch="' + t + '"]'); if (!b) return false; b.click(); return true; }
function appText() { return norm(app.textContent); }
async function clickSel(sel) { const el = q(sel); if (!el) return false; el.click(); await sleep(50); return true; }

/* Du lieu + bai viet mau theo track (TC: 42 tu EN; TP: 33 tu KO). */
var E4T = {
  tc: {
    type: "tcEntryFour", startBtn: "#tcEntryStartBtn", nextBtn: "#tcNextBtn",
    listenQs: function (li) { return ev("TC_LISTEN[TC4_LISTEN[" + li + "].li].qs"); },
    readQs: function () { var rd = ev("TC_READ[TC4_READ.ri]"); return (rd.qs || []).concat(ev("TC4_READ.extra") || []); },
    critKeys: function () { return ev("TC4_WRITE.criteria").map(function (c) { return c.key; }); },
    draft: "Hello, my name is Lan. I am 28 years old and I work in an office in Hanoi. Every morning, I check my emails and join a meeting at 9 oclock. After work, I cook dinner and read English books before bed.",
    placedKey: "tcEntryPlaced", nextFn: "tcNextStep()", hardKey: "tcHard"
  },
  tp: {
    type: "tpEntryFour", startBtn: "#tpEntryStartBtn", nextBtn: "#tpNextBtn",
    listenQs: function (li) { return ev("TP_LISTEN[TP4_LISTEN[" + li + "].li].qs"); },
    readQs: function () { var rd = ev("TP_READ[TP4_READ.ri]"); return (rd.qs || []).concat(ev("TP4_READ.extra") || []); },
    critKeys: function () { return ev("TP4_WRITE.criteria").map(function (c) { return c.key; }); },
    draft: "안녕하세요. 저는 란입니다. 스물여덟 살이고 하노이에 있는 회사에서 일합니다. 매일 아침 7시에 일어나서 이메일을 확인합니다. 9시에 회의에 참석하고 동료들과 이야기합니다. 퇴근 후에 집에서 저녁을 만들고 한국어 책을 읽습니다. 주말에는 친구들을 만나서 한국어로 이야기합니다.",
    placedKey: "tpEntryPlaced", nextFn: "tpNextStep()", hardKey: "tpHard"
  }
};

/* Tra loi quiz engine: nCorrect cau dau dung, cac cau sau sai (bam theo TEXT
   dap an dung — mien nhiem xao tron thu tu hien thi). */
async function answerE4Quiz(qs, nCorrect) {
  for (let guard = 0; guard < 40; guard++) {
    const enc = q("#encOk"); if (enc) { enc.click(); await sleep(40); }
    const opts = qa(".q-opt");
    if (!opts.length) return "done";
    const qi = ev("curLesson.qi");
    const qq = qs[qi];
    if (!qq) return "QI_OOR qi=" + qi + " total=" + qs.length;
    const correct = qq.o[qq.a];
    const want = qi < nCorrect;
    const btn = opts.find(function (x) { return want ? norm(x.textContent) === norm(correct) : norm(x.textContent) !== norm(correct); });
    if (!btn) return "NO_BTN qi=" + qi;
    btn.click(); await sleep(40);
    const enc2 = q("#encOk"); if (enc2) { enc2.click(); await sleep(40); }
    const nx = q("#quizNext");
    if (!nx) return "NO_NEXT qi=" + qi;
    nx.click(); await sleep(40);
  }
  return "GUARD";
}
/* Chay tron 1 luot entryFour tu man mo dau (phase 0): Nghe 2 doan, Doc, bo qua
   Noi, Viet (draft + tu cham muc writeLevel; writeLevel=null = viet qua ngan,
   khong cham). listenCorrect/readCorrect: so cau dung (tinh theo thu tu). */
async function runEntryFour(track, listenCorrect, readCorrect, draft, writeLevel) {
  const T = E4T[track];
  if (!q("#e4tStart")) return "NO_START";
  await clickSel("#e4tStart");
  let left = listenCorrect;
  for (let li = 0; li < 2; li++) {
    if (ev("curLesson.e4t.phase") !== 1) return "PHASE_LECH Nghe li=" + li + " phase=" + ev("curLesson.e4t.phase");
    if (!await clickSel("#e4tLisPlay")) return "NO_PLAY li=" + li;
    if (!await clickSel("#e4tLisStart")) return "NO_LISSTART li=" + li;
    const n = Math.min(3, left); left -= n;
    const r = await answerE4Quiz(T.listenQs(li), n);
    if (r !== "done") return "LISTEN_FAIL li=" + li + " " + r;
    await sleep(60);
  }
  if (ev("curLesson.e4t.phase") !== 2) return "PHASE_LECH Doc phase=" + ev("curLesson.e4t.phase");
  if (!await clickSel("#e4tReadStart")) return "NO_READSTART";
  const rr = await answerE4Quiz(T.readQs(), readCorrect);
  if (rr !== "done") return "READ_FAIL " + rr;
  await sleep(60);
  if (ev("curLesson.e4t.phase") !== 3) return "PHASE_LECH Noi phase=" + ev("curLesson.e4t.phase");
  if (!await clickSel("#e4tSpkSkip")) return "NO_SPKSKIP";
  await sleep(60);
  if (ev("curLesson.e4t.phase") !== 4) return "PHASE_LECH Viet phase=" + ev("curLesson.e4t.phase");
  const ta = q("#e4tWriteArea");
  if (!ta) return "NO_TEXTAREA";
  ta.value = draft; ta.dispatchEvent(new w.Event("input", { bubbles: true }));
  await sleep(40);
  if (!await clickSel("#e4tWriteSave")) return "NO_WRITESAVE";
  await sleep(60);
  if (writeLevel != null) {
    const keys = T.critKeys();
    for (const k of keys) { if (!await clickSel('[data-e4tcrit="' + k + ':' + writeLevel + '"]')) return "NO_CRIT " + k; }
    await sleep(40);
  }
  if (!await clickSel("#e4tWriteDone")) return "NO_WRITEDONE";
  await sleep(80);
  if (ev("curLesson.e4t.phase") !== 5) return "PHASE_LECH Ketqua phase=" + ev("curLesson.e4t.phase");
  return "done";
}
/* Mo entryFour tu trang chu bang nut the chao (duong nguoi dung). */
async function openEntryFourUI(track) {
  clickTab("home"); await sleep(60);
  switchTrack(track); await sleep(60);
  clickTab("home"); await sleep(60);
  const start = q(E4T[track].startBtn);
  if (!start) return "NO_START_BTN";
  start.click(); await sleep(60);
  if (!q("#e4tStart")) return "NO_INTRO";
  return "opened";
}
/* Mo thang entryFour (dung cho luot lam lai). */
async function openEntryFourDirect(track) {
  ev("openLesson({type:'" + E4T[track].type + "'})"); await sleep(60);
  if (!q("#e4tStart")) return "NO_INTRO";
  return "opened";
}

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  // ---------- 0. Du lieu bai nhanh cu van nguyen ven ----------
  check("data-tc-16qs", ev("TC_ENTRY_QS.length") === 16, /* SUA 19/12 v308: entry TC 12->16 cau (A4) */ "TC_ENTRY_QS=" + ev("TC_ENTRY_QS.length"));
  check("data-tp-16qs", ev("TP_ENTRY_QS.length") === 16, "TP_ENTRY_QS=" + ev("TP_ENTRY_QS.length"));
  check("data-tc-qs-shape", ev("TC_ENTRY_QS.every(function(x){return x.q && x.o && x.o.length===4 && typeof x.a==='number' && x.why;})") === true, "moi cau TC du q/o4/a/why");
  check("data-tp-qs-shape", ev("TP_ENTRY_QS.every(function(x){return x.q && x.o && x.o.length===4 && typeof x.a==='number' && x.why;})") === true, "moi cau TP du q/o4/a/why");
  check("fn-tc-stage", ev("tcEntryStageFor(0,16)") === 0 && ev("tcEntryStageFor(3,16)") === 0 && ev("tcEntryStageFor(4,16)") === 1 && ev("tcEntryStageFor(6,16)") === 1 && ev("tcEntryStageFor(7,16)") === 2 && ev("tcEntryStageFor(9,16)") === 2 && ev("tcEntryStageFor(10,16)") === 3 && ev("tcEntryStageFor(12,16)") === 3 && ev("tcEntryStageFor(13,16)") === 4 && ev("tcEntryStageFor(14,16)") === 4 && ev("tcEntryStageFor(15,16)") === 5 && ev("tcEntryStageFor(16,16)") === 5, "0-3>0, 4-6>1, 7-9>2, 10-12>3, 13-14>4, 15-16>5"); /* SUA 19/12 v308: nguong entry TC theo tong 16 cau (A4) */
  check("fn-tp-stage", ev("tpEntryStageFor(0,16)") === 0 && ev("tpEntryStageFor(1,16)") === 0 && ev("tpEntryStageFor(2,16)") === 1 && ev("tpEntryStageFor(4,16)") === 2 && ev("tpEntryStageFor(6,16)") === 3 && ev("tpEntryStageFor(8,16)") === 4 && ev("tpEntryStageFor(10,16)") === 5 && ev("tpEntryStageFor(12,16)") === 6 && ev("tpEntryStageFor(14,16)") === 7 && ev("tpEntryStageFor(16,16)") === 7, "0-1>0, 2-3>1, 4-5>2, 6-7>3, 8-9>4, 10-11>5, 12-13>6, 14-16>7");

  // ---------- 1. Trang chu TC moi: the chao + nut kiem tra ----------
  switchTrack("tc"); await sleep(60); clickTab("home"); await sleep(60);
  check("home-tc-welcome", !!q("#tcEntryWelcome"), "co the chao TC");
  check("home-tc-startbtn", !!q("#tcEntryStartBtn"), "co nut Kiem tra TOEIC");
  check("home-tc-nonextcard", !q("#tcNextCard"), "nguoi moi TC khong thay the tiep theo cu");

  // ---------- 2. TC: dung het Nghe/Doc, bo qua Noi, Viet muc 6 -> chang 3 ----------
  check("tc-open", (await openEntryFourUI("tc")) === "opened", "mo bai TC 4 ky nang tu trang chu");
  check("tc-q1", appText().indexOf("Kiểm tra đầu vào 4 kỹ năng — TOEIC") >= 0 && !!q("#e4tStart"), "man mo dau 4 ky nang + nut Bat dau kiem tra");
  check("tc-allcorrect", (await runEntryFour("tc", 6, 5, E4T.tc.draft, 6)) === "done", "lam xong 4 phan TC");
  await sleep(40);
  check("tc-placed-900", ev("state.tcEntryPlaced && state.tcEntryPlaced.stage") === 4 /* SUA 19/12 v308 D9: E4 +1 chang, 3->4 (900) */ && ev("state.tcEntryPlaced.score") === 10 && ev("state.tcEntryPlaced.total") === 12, JSON.stringify(ev("state.tcEntryPlaced")));
  check("tc-result-text", appText().indexOf("TOEIC ~900") >= 0 && appText().indexOf("Nghe: 6/6") >= 0 && appText().indexOf("Đọc: 5/5") >= 0 && appText().indexOf("chưa đo được") >= 0, "ket qua ghi TOEIC ~900, 6/6, 5/5, Noi chua do duoc");
  check("tc-nextstep-900", ev("tcNextStep() && tcNextStep().id") === "p3", "tcNextStep=p3 (buoc dau Chặng 900 — buoc Phat am), got=" + JSON.stringify(ev("tcNextStep() && tcNextStep().id")));
  check("tc-redo-home", !!q("#e4tRedo") && !!q("#e4tHome"), "ket qua co nut Lam lai + Ve man chinh");
  // Ve man chinh -> the Goi y tiep theo dua toi dung buoc dau chang 900
  const hb = q("#e4tHome");
  if (hb) { hb.click(); await sleep(80); }
  /* SUA v267 TRIAGE-B (A1): the Goi y #adaptiveNext-tc bo khoi man chinh; buoc
     tiep theo hien o hero #tcNextCard (h2 = ten buoc p3), nut #tcNextBtn mo
     dung bai. Da do bang jsdom (probe7: app co "Ngu dieu trong hop..."). */
  check("tc-home-next", !q("#adaptiveNext-tc") && !!q("#tcNextCard") && appText().indexOf("Phát âm: Ngữ điệu trong họp và thuyết trình") >= 0, "man chinh (hero) goi y dung buoc p3");
  const anBtn = q("#tcNextBtn");
  if (anBtn) { anBtn.click(); await sleep(80); }
  /* SUA v267 TRIAGE-B (v182): nut Hoc tiep di qua Ban do, khong mo thang bai
     — bam them nut buoc p3 tren Ban do de vao bai. */
  const stepBtn = q('[data-tcstep="p3"]');
  if (stepBtn) { stepBtn.click(); await sleep(80); }
  check("tc-home-goes-p3", appText().indexOf("TOEIC · PHÁT ÂM") >= 0 && appText().indexOf("Ngữ điệu trong họp và thuyết trình") >= 0, "nut Hoc tiep (qua Ban do, v182) + bam buoc p3 mo buoc Phat am dau chang 900 (p3)");

  // ---------- 3. TC: sai het + Viet qua ngan -> chang 0, loi sai khong vao So loi sai ----------
  check("tc-reopen", (await openEntryFourDirect("tc")) === "opened", "mo lai bai TC 4 ky nang");
  check("tc-allwrong", (await runEntryFour("tc", 0, 0, "Hello", null)) === "done", "lam xong 4 phan toan sai + Viet qua ngan");
  check("tc-placed-450", ev("state.tcEntryPlaced && state.tcEntryPlaced.stage") === 1 /* SUA 19/12 v308 D9: E4 +1 chang, 0->1 (450) */ && ev("state.tcEntryPlaced.score") === 0, JSON.stringify(ev("state.tcEntryPlaced")));
  check("tc-result-450", appText().indexOf("TOEIC ~450") >= 0, "ket qua ghi TOEIC ~450");
  check("tc-nextstep-450", ev("tcNextStep() && tcNextStep().id") === "p0", "tcNextStep=p0 (buoc dau Chặng 450 — buoc Phat am)");
  check("tc-no-hard", ev("(state.tcHard||[]).length") === 0, "sai o bai xep chang khong vao tcHard");

  // ---------- 4. TC: Nghe 5/6 + Doc 4/5 + Viet muc 6 -> chang 2 ----------
  check("tc-reopen2", (await openEntryFourDirect("tc")) === "opened", "mo lai bai TC lan 3");
  check("tc-mid", (await runEntryFour("tc", 5, 4, E4T.tc.draft, 6)) === "done", "lam xong 4 phan, dung 5/6 + 4/5");
  check("tc-placed-750", ev("state.tcEntryPlaced && state.tcEntryPlaced.stage") === 3 /* SUA 19/12 v308 D9: E4 +1 chang, 2->3 (750) */ && ev("state.tcEntryPlaced.score") === 9, JSON.stringify(ev("state.tcEntryPlaced")));
  check("tc-result-750", appText().indexOf("TOEIC ~750") >= 0, "ket qua ghi TOEIC ~750");
  check("tc-nextstep-750", ev("tcNextStep() && tcNextStep().id") === "p2", "tcNextStep=p2 (buoc dau Chặng 750)");

  // ---------- 5. Trang chu TP moi + dung het -> Cap 5 ----------
  clickTab("home"); await sleep(60);
  switchTrack("tp"); await sleep(60); clickTab("home"); await sleep(60);
  check("home-tp-welcome", !!q("#tpEntryWelcome"), "co the chao TP");
  check("home-tp-startbtn", !!q("#tpEntryStartBtn"), "co nut Kiem tra TOPIK");
  check("home-tp-nonextcard", !q("#tpNextCard"), "nguoi moi TP khong thay the tiep theo cu");
  check("tp-open", (await openEntryFourUI("tp")) === "opened", "mo bai TP 4 ky nang tu trang chu");
  check("tp-q1", appText().indexOf("Kiểm tra đầu vào 4 kỹ năng — TOPIK") >= 0 && !!q("#e4tStart"), "man mo dau 4 ky nang + nut Bat dau kiem tra");
  check("tp-allcorrect", (await runEntryFour("tp", 6, 5, E4T.tp.draft, 6)) === "done", "lam xong 4 phan TP");
  await sleep(40);
  check("tp-placed-c5", ev("state.tpEntryPlaced && state.tpEntryPlaced.stage") === 6 && ev("state.tpEntryPlaced.score") === 13 && ev("state.tpEntryPlaced.total") === 16, JSON.stringify(ev("state.tpEntryPlaced")));
  check("tp-result-text", appText().indexOf("TOPIK II — Cấp 5") >= 0 && appText().indexOf("Nghe: 6/6") >= 0 && appText().indexOf("Đọc: 5/5") >= 0, "ket qua ghi TOPIK II — Cấp 5, 6/6, 5/5");
  check("tp-nextstep-c5", ev("tpNextStep() && tpNextStep().id") === "v160", "tpNextStep=v160 (buoc dau TOPIK II — Cấp 5), got=" + JSON.stringify(ev("tpNextStep() && tpNextStep().id")));
  check("tp-redo-home", !!q("#e4tRedo") && !!q("#e4tHome"), "ket qua co nut Lam lai + Ve man chinh");
  const hb2 = q("#e4tHome");
  if (hb2) { hb2.click(); await sleep(80); }
  /* SUA v267 TRIAGE-B (A1): nhu tren — hero #tpNextCard + nut #tpNextBtn
     thay the Goi y #adaptiveNext-tp (probe7 da do). */
  check("tp-home-next", !q("#adaptiveNext-tp") && !!q("#tpNextCard") && appText().indexOf("Từ vựng: Tư duy và nhận thức trừu tượng") >= 0, "man chinh (hero) goi y dung buoc v160");
  const anBtn2 = q("#tpNextBtn");
  if (anBtn2) { anBtn2.click(); await sleep(80); }
  /* SUA v267 TRIAGE-B (v182): nhu tren — Hoc tiep di qua Ban do. */
  const stepBtn2 = q('[data-tpstep="v160"]');
  if (stepBtn2) { stepBtn2.click(); await sleep(80); }
  check("tp-home-goes-v160", appText().indexOf("Thẻ 1/15") >= 0 && appText().indexOf("추상") >= 0 && appText().indexOf("sự trừu tượng") >= 0, "nut Hoc tiep (qua Ban do, v182) + bam buoc v160 mo bo tu v160 (the 1/15, tu dau 추상 — chu de 'Tu duy va nhan thuc truu tuong'); man the tu khong hien tieu de buoc");

  // ---------- 6. TP: sai het -> Hangul; dung 5/6+4/5 -> Cap 4 ----------
  check("tp-reopen", (await openEntryFourDirect("tp")) === "opened", "mo lai bai TP 4 ky nang");
  check("tp-allwrong", (await runEntryFour("tp", 0, 0, "안녕", null)) === "done", "lam xong 4 phan toan sai + Viet qua ngan");
  check("tp-placed-hangul", ev("state.tpEntryPlaced && state.tpEntryPlaced.stage") === 0 && ev("state.tpEntryPlaced.score") === 0, JSON.stringify(ev("state.tpEntryPlaced")));
  check("tp-result-hangul", appText().indexOf("Hangul — bảng chữ") >= 0, "ket qua ghi Hangul — bảng chữ");
  check("tp-nextstep-hangul", ev("tpNextStep() && tpNextStep().id") === "h0", "tpNextStep=h0");
  check("tp-no-hard", ev("(state.tpHard||[]).length") === 0, "sai o bai xep chang khong vao tpHard");
  check("tp-reopen2", (await openEntryFourDirect("tp")) === "opened", "mo lai bai TP lan 3");
  check("tp-mid", (await runEntryFour("tp", 5, 4, E4T.tp.draft, 6)) === "done", "lam xong 4 phan, dung 5/6 + 4/5");
  check("tp-placed-c4", ev("state.tpEntryPlaced && state.tpEntryPlaced.stage") === 5 && ev("state.tpEntryPlaced.score") === 11, JSON.stringify(ev("state.tpEntryPlaced")));
  check("tp-result-c4", appText().indexOf("TOPIK II — Cấp 4") >= 0, "ket qua ghi TOPIK II — Cấp 4");

  // ---------- 7. Lam lai kiem tra dau vao (SUA 14/12 v300 vong 2 funcsep F1: nut "Lam lai kiem tra dau vao" o G4 Luyen tap da bo — duong lam lai nay o Ho so #mineEntryRedoBtn, mo dung bai 4 ky nang; do that /tmp/probe_pins2j.js + /tmp/probe_pins2h.js: G4 khong con #tcPracticeEntryBtn/#tpPracticeEntryBtn, nut Ho so mo tcEntryFour/tpEntryFour + #e4tStart) ----------
  for (const t of ["tc", "tp"]) {
    switchTrack(t); await sleep(60); clickTab("practice"); await sleep(80);
    /* SUA 13/12 v300 N4 (v267 WB T13 bo tien to "G4 ·" khoi tieu de cum; cum bi park
       luc mo tab): tim G4 theo [data-g6] roi mo cum truoc khi tim nut. */
    const g4 = q('#app details.g1-cluster[data-g6="G4"]');
    if (g4 && !g4.open) { const s2 = g4.querySelector("summary"); if (s2) s2.click(); await sleep(60); }
    check("g4-" + t + "-no-entry", !q(t === "tc" ? "#tcPracticeEntryBtn" : "#tpPracticeEntryBtn"), "G4 khong con nut Lam lai kiem tra dau vao " + t.toUpperCase() + " (F1 doi sang Ho so)");
    clickTab("mine"); await sleep(80);
    const eb = q("#mineEntryRedoBtn");
    check("g4-" + t + "-btn", !!eb, "Ho so co nut Lam lai kiem tra dau vao " + t.toUpperCase());
    if (eb) { eb.click(); await sleep(60); }
    check("g4-" + t + "-opens", ev("curLesson && curLesson.type") === (t === "tc" ? "tcEntryFour" : "tpEntryFour") && !!q("#e4tStart"), "nut Ho so mo dung bai kiem tra 4 ky nang " + t.toUpperCase());
    ev("curLesson=null; render();"); await sleep(60);
  }

  // ---------- 8. Bo qua o trang chu TC ----------
  ev("state.tcEntryPlaced=null; state.tcEntrySkipped=false; state.tcDone={}; state.tcHard=[]; saveState(); render();"); await sleep(60);
  switchTrack("tc"); await sleep(60); clickTab("home"); await sleep(60);
  check("skip-tc-welcome-back", !!q("#tcEntryStartBtn"), "sau reset lai thay the chao TC");
  const sk = q("#tcNextBtn"); if (sk) sk.click(); await sleep(80);
  check("skip-tc-flag", ev("state.tcEntrySkipped") === true, "tcEntrySkipped=true sau khi Bo qua");
  check("skip-tc-opens-pronmap", ev("curLesson && curLesson.type") === "pron" && ev("curLesson && curLesson.step && curLesson.step.id") === "pron1" && ev("curLesson && curLesson.tcStep") === "p0" && appText().indexOf("Bản đồ 43 âm") >= 0 && appText().indexOf("Vào bản đồ 44 âm") < 0, "Bo qua mo thang ban do phat am (pron1, tcStep p0; SUA v291 S2-C4 thay p0 gioi thieu, v167 F3)");

  // ---------- 9. EN/ZH khong doi ----------
  /* Lam bai entryFour o TC/TP da cong XP + danh dau skillDone (tc/tpEntryFour)
     + ghi ban ghi quiz: vao state.hard (engine chung ghi ket qua tung cau)
     nen EN khong con "that su moi" (trulyNew = isNewUser() && xp===0) va the
     chao EN bi an — dung hanh vi web, khong phai loi. De kiem tra UI entry EN
     cho nguoi moi, reset cac dau hieu do ve 0 truoc khi sang EN. */
  ev("state.xp=0; state.skillDone={}; state.hard={}; saveState();");
  ev("state.track='en'; render();"); await sleep(60); clickTab("home"); await sleep(60);
  /* SUA v267 TRIAGE-B (S6): #entryStartBtn bo khoi man chinh EN; kiem tra dau
     vao doi sang Lo trinh ca nhan (#myPathEntryBtn, mo entryPlace 3 bai).
     Da do bang jsdom (probe8, nguoi moi that): man chinh co #entryWelcome +
     #entryToMyPath ("Lam kiem tra dau vao o Lo trinh ca nhan"), sang mypath
     thay nut "Kiem tra trinh do dau vao (trac nghiem)". */
  /* SUA v304 (PIN-B2): S1 gop tab "Lo trinh ca nhan" (mypath) vao roadmap —
     sidebar chi con 8 muc, khong con [data-tab="mypath"]; nut Kiem tra dau
     vao cua khach EN nay la #mapEntryBtn tren roadmap (guest), mo entryPlace
     3 bai nhu cu. Da do bang jsdom: roadmap EN guest co #mapEntryBtn, bam mo
     entryPlace + dung 3 [data-entrypart]. */
  clickTab("roadmap"); await sleep(80);
  check("en-unchanged", !q("#entryStartBtn") && !!q("#mapEntryBtn"), "EN: nut Kiem tra dau vao doi ve Ban do / Lo trinh (S6+S1); khong con #entryStartBtn o man chinh");
  const mpe125 = q("#mapEntryBtn");
  if (mpe125) { mpe125.click(); await sleep(80); }
  check("en-entryplace-3", qa("[data-entrypart]").length === 3, "EN entryPlace van 3 bai (mo tu nut o Ban do / Lo trinh)");
  ev("curLesson=null; render();"); await sleep(60);
  switchTrack("zh"); await sleep(60); clickTab("home"); await sleep(60);
  check("zh-unchanged", !!q("#zhEntryStartBtn"), "ZH van co nut Kiem tra HSK");
  check("zh-qs-16", ev("ZH_ENTRY_QS.length") === 16, "ZH_ENTRY_QS 16 cau (v134: HSK1-6)");
  check("zh-stagefn", ev("zhEntryStageFor(15,16)") === 6 && ev("zhEntryStageFor(13,16)") === 5 && ev("zhEntryStageFor(10,16)") === 4 && ev("zhEntryStageFor(0,16)") === 1, "zhEntryStageFor v134: 15-16->6, 13-14->5, 10-12->4");

  console.log("TONG: " + passes + " PASS, " + fails + " FAIL");
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); });
