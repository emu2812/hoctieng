/* Test jsdom dot 25/10: mo lai muc luu video mau + nut Bo qua khi noi khong dung.
   - Khung tap (phPracticeSlotHTML) co nut "Lu u video mau" (mo khi chua co phien tap).
   - Muc "Video mau cua ban" hien thuong truc o man the tu + man phat am, nam NGOAI
     khung tap nen khong bi giau khi khung tap an sau khi cham.
   - TUYET DOI khong dua nut Guong tro lai: khong btnMirror/vocabMirrorSlot, khong
     nut nao mang chu "Guong" o the tu / khu tap phat am.
   - Sau 1 lan cham KHONG DAT thi co nut Bo qua (the tu: "Bo qua the nay",
     phat am: "Bo qua am nay"); bam thi sang the/am sau NHUNG khong tinh la dat
     (khong tang nac, khong +XP, khong tang so am da xong), the/am vao danh sach
     da bo qua de gap lai o phan on.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_mirror_lib_access.js
   MediaDevices + FaceMesh duoc stub; the tu cham tang 1 bang nut that
   #enT1Rec + stub SpeechRecognition (v124 — vocabKnownSimulateGrade tra ve
   som khi VK inactive, khong dung nua); phat am van dung phPracticeFinish,
   nhu cac test cu. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

function loadWindow(seed, stubMedia) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  if (seed) Object.entries(seed).forEach(([k, v]) => w.localStorage.setItem(k, v));
  if (stubMedia) {
    try {
      Object.defineProperty(w.navigator, "mediaDevices", {
        value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) },
        configurable: true,
      });
    } catch (e) { w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }; }
    w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  }
  /* v124: stub SpeechRecognition tang 1 (chi mic, nhi phan) — dung
     w.__srTx lam transcript, w.__srErr lam loi. */
  w.SpeechRecognition = class {
    constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; }
    start() {
      const self = this;
      setTimeout(() => {
        if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; }
        if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] });
      }, 10);
    }
    stop() {}
  };
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  /* SUA v304 S1: man chao moi — khong con #landGuest/#landEn o luong chinh; vao thang bang state (trackChosen + onboardingDone) roi go(tab). */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState();"); } catch (e) {}
  return { dom, w };
}
function click(w, sel) {
  const el = w.document.querySelector(sel);
  if (!el) throw new Error("không thấy " + sel);
  el.click();
  return el;
}
function txt(w, sel) {
  const el = w.document.querySelector(sel);
  return el ? el.textContent : null;
}
function buttonsWith(w, word, root) {
  const scope = root || w.document;
  return Array.from(scope.querySelectorAll("button")).filter((b) => (b.textContent || "").includes(word));
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
/* v120: nut Phat am chi o buoc phat am (buoc 4) — di den buoc 4 bang nut that. */
function answerChoiceEn(w, pos, step) {
  const setIdx = w.eval("curLesson.setIdx");
  const a = w.eval("(function(){var cs = __TEST_CONTENT.vocab[" + setIdx + "].cards; return vkStepChoice('en', cs[0], cs, " + pos + ", " + step + ").a;})()");
  const btn = w.document.querySelector('[data-vkchoice="' + a + '"]');
  if (!btn) throw new Error("không thấy nút lựa chọn đúng vkchoice=" + a);
  btn.click();
  return a;
}
async function toStep4En(w) {
  click(w, "#vocabHeardNext"); await tick(60);
  answerChoiceEn(w, 0, 1); await tick(60);
  click(w, "#vocabChoiceNext"); await tick(60);
  answerChoiceEn(w, 0, 2); await tick(60);
  click(w, "#vocabChoiceNext"); await tick(60);
}
/* v124: cham tang 1 bang nut that #enT1Rec + stub SR: __srTx sai -> chi
   pronAttempted (khong dat), hien #vocabPronNext, KHONG tu sang buoc go.
   vocabKnownSimulateGrade KHONG dung nua (tra ve som khi VK inactive). */
async function gradeFailT1En(w) {
  w.__srTx = "zzz-khong-dung";
  const rec = w.document.querySelector("#enT1Rec");
  if (!rec) throw new Error("không thấy #enT1Rec ở bước 4");
  rec.click();
  await tick(200);
}
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function openPronTable(w) {
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  click(w, '[data-step="pron1"]');
  const nudge = w.document.querySelector("#nudgeModal");
  if (nudge && nudge.style.display === "flex") click(w, "#nudgeGo");
}
function openSound(w, sym) {
  const btns = Array.from(w.document.querySelectorAll(".ph-btn"));
  const b = btns.find((x) => x.dataset.s === sym);
  if (!b) throw new Error("không thấy nút âm " + sym);
  b.click();
  return b;
}

async function main() {
  /* ============ Suite A: khung tap (HTML thuan) ============ */
  console.log("\n== Suite A: khung tap phPracticeSlotHTML ==");
  {
    const { w } = loadWindow(null, true);
    const slotHtml = w.eval("phPracticeSlotHTML('m')");
    const d = w.document.createElement("div");
    d.innerHTML = slotHtml;
    const saveBtn = d.querySelector(".mr-save");
    check("A1 dot bo luu tay 26/10: khung tap KHONG con nut Luu video mau", !saveBtn);
    check("A2 dot bo luu tay 26/10: khong con ghi chu luu tay", !d.querySelector(".mr-save-note"));
    /* v213: dong trang thai mo dau cua khung tap: soi mieng minh, chi nhin,
       khong ghi am, khong cham diem — tu "quy dao" da go theo luat moi
       (khong con "Bấm “Phát âm”" tu v124). */
    check("A3 khung tap co dong trang thai mo dau (soi mieng minh — chi nhin, khong ghi am, khong cham diem; SUA 17/11 v213: bo tu 'quy dao')",
      !!d.querySelector(".mr-status") && (d.querySelector(".mr-status").textContent || "").includes("soi miệng mình")
      && (d.querySelector(".mr-status").textContent || "").includes("không chấm điểm"));
    check("A4 khung tap khong co nut Guong rieng, khong co chu Guong",
      !slotHtml.includes("Gương") && !d.querySelector(".mr-speak"));
    check("A5 dot bo luu tay 26/10: mirrorStart KHONG con day nut luu tay", !htmlSrc.includes('svStart.onclick = function () { mrSaveCurrent(slot, false); }'));
  }

  /* ============ Suite B: man the tu ============ */
  console.log("\n== Suite B: man the tu ==");
  {
    const { w } = loadWindow(null, true);
    w.eval("openStep(stepById('classroom'), {noNudge:true})"); /* v166 F0 */
    const first = txt(w, "#cardBig");
    const lib = w.document.querySelector(".mr-lib-section");
    check("B1 (v113 B-V10 + v120): thu vien video mau da CAT khoi man the tu — khong con .mr-lib-section tren the; khoi 'Them — meo nho' cung da BO HAN o v120",
      !lib && !w.document.querySelector("#vocabMemoInp"));
    check("B2 (v113 B-V10): tren the tu khong con dong dem / nut Xoa het video / khung .mr-lib cua thu vien",
      !w.document.querySelector(".mr-lib-section") && !w.document.querySelector(".mr-lib-count") && !w.document.querySelector(".mr-clear"));
    check("B3 (v113 B-V10): thu vien khong con trong khung tap the tu (cung khong con tren the); thu vien chi con tren man phat am (Suite C)",
      !w.document.querySelector("#vocabCheckSlot .mr-lib-section") && !w.document.querySelector(".vocab-layout .mr-lib-section"));
    check("B4 man the tu khong co nut Guong rieng, khong btnMirror/vocabMirrorSlot",
      !w.document.querySelector("#btnMirror") && !w.document.querySelector("#vocabMirrorSlot")
      && buttonsWith(w, "Gương").length === 0, "buttons=" + buttonsWith(w, "Gương").map((b) => b.textContent).join("|"));
    check("B5 truoc khi cham thi chua co nut Bo qua", !w.document.querySelector("#vocabCheckResult .vocab-skip"));
    check("B5b (v120) buoc 1: KHONG con nut Phat am (chi o buoc phat am)", !w.document.querySelector("#btnPronounce"));
    const xp0 = w.eval("state.xp");
    await toStep4En(w);
    check("B5c (v120; SUA 11/12 v294: guong thuong truc the tu da bo QT-34) buoc 4: nut Doc to #enT1Rec CO, KHONG nut guong #btnPronounce", !!w.document.querySelector("#enT1Rec") && !w.document.querySelector("#btnPronounce"));
    await tick(120);
    const slotSave = w.document.querySelector("#vocabCheckSlot .mr-save");
    check("B6 dot bo luu tay 26/10: khung tap the tu KHONG con nut Luu video mau",
      !slotSave);
    check("B7 (SUA 11/12 v294: guong chi o man cum/cau bai am) the tu khong co trang thai guong .mr-status",
      !w.document.querySelector("#vocabCheckSlot .mr-status"));
    await gradeFailT1En(w);
    const barBtnsB = [...w.document.querySelectorAll("#bottombar [data-bar-result]")];
    check("B8 (v124) cham T1 khong dat: KHONG con nut Doc lai/Bo qua o THANH DUOI (thanh duoi an) + dong 'Bỏ qua không tính là đạt' cung BO + doc lai bang #enT1Rec + Tiep tuc trong the (SUA 17/11 v213: nut guong doi ten 'Soi gương quỹ đạo' -> 'Soi gương')",
      barBtnsB.length === 0
      && !w.document.querySelector("#vocabCheckResult .vocab-skip")
      && !w.document.querySelector("#vocabCheckResult .vocab-retry")
      && !(txt(w, "#vocabCheckResult") || "").includes("Bỏ qua không tính là đạt")
      && (txt(w, "#enT1Res") || "").includes("✗ Máy chưa nghe ra từ")
      && !w.document.querySelector("#btnPronounce") /* SUA 11/12 v294: guong the tu da bo */
      && !!w.document.querySelector("#enT1Rec")
      && !!w.document.querySelector("#vocabPronNext")
      && w.eval("state.wordPron && state.wordPron['s" + w.eval("curLesson.setIdx") + ":0'] && state.wordPron['s" + w.eval("curLesson.setIdx") + ":0'].ai") === 0,
      "barBtns=" + barBtnsB.length + " res=" + txt(w, "#enT1Res"));
    /* v124: guong mo o B6/B7 bang #btnPronounce van chay — tat de event loop
       can (truoc day vocabKnownSimulateGrade goi mirrorStop() ben trong). */
    try { w.eval("mirrorStop()"); } catch (e) {}
    check("B9 (v113 B-V10): sau khi cham khong dat, the tu van KHONG co thu vien (da cat khoi the, khong phai bi giau)",
      !w.document.querySelector(".mr-lib-section"));
    // v120: khong con duong Bo qua — duong di tiep la nut "Tiep tuc" sang buoc go.
    w.document.querySelector("#vocabPronNext").click();
    await tick(60);
    check("B10 (v120) bam 'Tiếp tục →' sau cham: sang buoc 5 (o go xuat hien, tu bi che '···' vi la dap an can go), van the cu (pos 0), khong +XP",
      !!w.document.querySelector("#vocabTypeInp") && txt(w, "#cardBig") === "···" && w.eval("(state.pos['vocab:" + w.eval("curLesson.setIdx") + "'] || 0)") === 0 && w.eval("state.xp") === xp0, "card=" + txt(w, "#cardBig") + " xp=" + w.eval("state.xp"));
    check("B11 (v120) khong co the nao vao danh sach da bo qua (vocabSkipped rong — nut Bo qua da bo)",
      w.eval("(state.vocabSkipped || []).length") === 0, "skipped=" + JSON.stringify(w.eval("state.vocabSkipped")));
    check("B12 (v120) the chua xong (pos 0), chua +XP, khong co lich on do bo qua",
      w.eval("(state.pos['vocab:" + w.eval("curLesson.setIdx") + "'] || 0)") === 0 && w.eval("state.xp") === xp0 && !w.eval("state.cards['s" + w.eval("curLesson.setIdx") + ":0'] && state.cards['s" + w.eval("curLesson.setIdx") + ":0'].due"),
      "pos=" + w.eval("state.pos['vocab:" + w.eval("curLesson.setIdx") + "']"));
  }

  /* ============ Suite C: man phat am ============ */
  console.log("\n== Suite C: man phat am ==");
  {
    const { w } = loadWindow(null, true);
    openPronTable(w);
    openSound(w, "m");
    const lib = w.document.querySelector(".mr-lib-section");
    check("C1 (SUA 11/12 v294: thu vien/xoa video da bo khoi man bai QT-34) man phat am KHONG con muc thu vien thuong truc",
      !lib);
    check("C2 (SUA 11/12 v294: ) khong .mr-lib-section trong DOM man bai",
      !w.document.querySelector(".mr-lib-section"));
    const slotSave = w.document.querySelector("#phPracticeSlot .mr-save");
    check("C3 dot bo luu tay 26/10: khung tap phat am KHONG con nut Luu video mau", !slotSave);
    const box = w.document.querySelector("#phPracticeBox");
    check("C4 v122: man dau KHONG con khung tap phat am (#phPracticeBox da go); guong chi de tu nhin, khong cham diem (SUA 17/11 v213: cau ghi chu doi thanh 'Gương chỉ để tự nhìn miệng mình, không chấm điểm.')",
      !box && htmlSrc.includes("Gương chỉ để tự nhìn miệng mình, không chấm điểm"));
    check("C5 truoc khi cham thi chua co nut Bo qua am", !w.document.querySelector("#phSkipBtn"));
    w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, curLesson.sound, 70, 90)");
    const barSkipC = [...w.document.querySelectorAll("#bottombar [data-bar-result]")].find(b => (b.textContent || "").includes("Bỏ qua âm này"));
    check("C6 dot panel gon 26/10: cham khong dat thi nut 'Bo qua am nay' o THANH DUOI + khong con #phSkipBtn trong man + khong con panel ket qua cu (#phPracticeResult da go o v122)",
      !!barSkipC
      && !w.document.querySelector("#phSkipBtn")
      && !w.document.querySelector("#phPracticeResult"));
    check("C7 (SUA 11/12 v294: thu vien da bo) sau khi cham khong dat van KHONG co .mr-lib-section/#phPracticeSlot",
      !w.document.querySelector(".mr-lib-section") && !w.document.querySelector("#phPracticeSlot"));
    barSkipC.click();
    check("C8 bam Bo qua: sang am sau (n), am m KHONG danh dau da xong, co trong danh sach bo qua",
      w.eval("curLesson.sound") === "n" && w.eval("!!state.phDone['m']") === false
      && w.eval("state.phSkipped.indexOf('m') >= 0") === true,
      "sound=" + w.eval("curLesson.sound") + " phDone.m=" + w.eval("!!state.phDone['m']") + " skipped=" + JSON.stringify(w.eval("state.phSkipped")));
    check("C9 sang am moi thi nut thanh duoi da don (chi hien sau lan cham khong dat moi)",
      w.document.querySelectorAll("#bottombar [data-bar-result]").length === 0);
  }

  /* ============ Suite E (v120): KHONG con nut Bo qua sau moi lan cham khong dat — chi con tap lai + Tiep tuc (Bui 12:09 09/11 bo han nut Bo qua) ============ */
  console.log("\n== Suite E: khong co nut Bo qua sau nhieu lan cham khong dat lien tiep (v120) ==");
  {
    const { w } = loadWindow(null, true);
    w.eval("openStep(stepById('classroom'), {noNudge:true})"); /* v166 F0 */
    const first = txt(w, "#cardBig");
    const xp0 = w.eval("state.xp");
    await toStep4En(w);
    /* v124: #btnPronounce chi la nut guong (khong cham); cham bang tang 1. */
    await gradeFailT1En(w);
    const noSkipE = () => [...w.document.querySelectorAll("button")].filter(b => (b.textContent || "").trim() === "Bỏ qua thẻ này").length === 0;
    const retryE = () => w.document.querySelector("#enT1Rec");
    check("E1 the tu, lan cham T1 khong dat 1: KHONG co nut Bo qua; doc lai bang #enT1Rec + Tiep tuc con do", noSkipE() && !!retryE() && !!w.document.querySelector("#vocabPronNext") && (txt(w, "#enT1Res") || "").includes("✗ Máy chưa nghe ra từ"));
    await gradeFailT1En(w);
    check("E2 the tu, lan cham T1 khong dat 2 (sau doc lai): VAN KHONG co nut Bo qua; doc lai + Tiep tuc con do", noSkipE() && !!retryE() && !!w.document.querySelector("#vocabPronNext"));
    await gradeFailT1En(w);
    check("E3 the tu, lan cham T1 khong dat 3 (sau doc lai): VAN KHONG co nut Bo qua; doc lai + Tiep tuc con do", noSkipE() && !!retryE() && !!w.document.querySelector("#vocabPronNext"));
    w.document.querySelector("#vocabPronNext").click();
    await tick(60);
    check("E4 bam 'Tiếp tục →' sau 3 lan hong: sang buoc 5 (o go, tu bi che '···'), van the cu (pos 0), khong +XP, the KHONG vao danh sach bo qua",
      !!w.document.querySelector("#vocabTypeInp") && txt(w, "#cardBig") === "···" && w.eval("state.xp") === xp0
      && w.eval("(state.vocabSkipped || []).length") === 0
      && w.eval("(state.pos['vocab:" + w.eval("curLesson.setIdx") + "'] || 0)") === 0);
  }
  {
    const { w } = loadWindow(null, true);
    openPronTable(w);
    openSound(w, "m");
    w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, curLesson.sound, 70, 90)");
    const barSkipPh = () => [...w.document.querySelectorAll("#bottombar [data-bar-result]")].find(b => (b.textContent || "").includes("Bỏ qua âm này"));
    check("E5 phat am hong lan 1 (am m): co nut Bo qua am nay O THANH DUOI", !!barSkipPh());
    barSkipPh().click();
    const snd2 = w.eval("curLesson.sound");
    check("E6 bo qua am m: sang am sau, am m khong tinh xong, co trong danh sach bo qua",
      snd2 !== "m" && w.eval("!!state.phDone['m']") === false && w.eval("state.phSkipped.indexOf('m') >= 0") === true, "sound=" + snd2);
    w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, curLesson.sound, 60, 90)");
    check("E7 phat am hong o am sau: nut Bo qua VAN hien O THANH DUOI", !!barSkipPh());
    barSkipPh().click();
    check("E8 bo qua am thu hai: sang am tiep, am do khong tinh xong, co trong danh sach bo qua",
      w.eval("curLesson.sound") !== snd2 && w.eval("state.phSkipped.indexOf('" + snd2 + "') >= 0") === true && w.eval("!state.phDone['" + snd2 + "']") === true, "sound=" + w.eval("curLesson.sound"));
  }

  /* ============ Suite D: rang buoc nguon (khong hoi quy) ============ */
  console.log("\n== Suite D: rang buoc nguon ==");
  {
    check("D1 toan bo source khong co btnMirror / vocabMirrorSlot",
      !htmlSrc.includes("btnMirror") && !htmlSrc.includes("vocabMirrorSlot"));
    check("D2 tu luu clip khi dat >=80% van con (duong auto trong mrSaveCurrent)",
      htmlSrc.includes("if (wantAuto || wantManual) mrSaveCurrent(slot, wantAuto, wantAutoScore)"));
    check("D3 the tu khong co nut/chu Da thuoc/Chua thuoc tro lai",
      !htmlSrc.includes('id="btnKnow"') && !htmlSrc.includes('id="btnNotKnow"'));
    check("D4 dong bo khoa moi vocabSkipped (merge/pull/push) day du",
      htmlSrc.includes("merged.vocabSkipped = unionArr(guest.vocabSkipped, acc.vocabSkipped)")
      && htmlSrc.includes('else if (k === "vocabSkipped")')
      && htmlSrc.includes('row("rb", "vocabSkipped"'));
  }

  console.log("\nTONG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILED: " + failures.join(", ")); process.exit(1); }
}
main().catch((e) => { console.log("FAIL exception: " + (e && e.stack || e)); process.exit(1); });
