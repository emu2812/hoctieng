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
   MediaDevices + FaceMesh duoc stub; diem AI/khop mo phong qua vocabKnownSimulateGrade
   (the tu) va phPracticeFinish (phat am), nhu cac test cu. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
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
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  try { var __lg = w.document.querySelector("#landGuest"); if (__lg) __lg.click(); var __le = w.document.querySelector("#landEn"); if (__le) __le.click(); } catch (e) {}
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
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function openPronTable(w) {
  click(w, '.tab[data-tab="roadmap"]');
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
    check("A3 khung tap van co dong trang thai bat dau (bam Phat am de bat camera + mic)",
      !!d.querySelector(".mr-status") && (d.querySelector(".mr-status").textContent || "").includes("Bấm “Phát âm”"));
    check("A4 khung tap khong co nut Guong rieng, khong co chu Guong",
      !slotHtml.includes("Gương") && !d.querySelector(".mr-speak"));
    check("A5 dot bo luu tay 26/10: mirrorStart KHONG con day nut luu tay", !htmlSrc.includes('svStart.onclick = function () { mrSaveCurrent(slot, false); }'));
  }

  /* ============ Suite B: man the tu ============ */
  console.log("\n== Suite B: man the tu ==");
  {
    const { w } = loadWindow(null, true);
    click(w, "#nextBtn");
    const first = txt(w, "#cardBig");
    const lib = w.document.querySelector(".mr-lib-section");
    check("B1 (v113 B-V10): thu vien video mau da CAT khoi man the tu — khong con .mr-lib-section tren the, chi con khoi 'Them — meo nho'",
      !lib && !!w.document.querySelector("#vocabMemoInp"));
    check("B2 (v113 B-V10): tren the tu khong con dong dem / nut Xoa het video / khung .mr-lib cua thu vien",
      !w.document.querySelector(".mr-lib-section") && !w.document.querySelector(".mr-lib-count") && !w.document.querySelector(".mr-clear"));
    check("B3 (v113 B-V10): thu vien khong con trong khung tap the tu (cung khong con tren the); thu vien chi con tren man phat am (Suite C)",
      !w.document.querySelector("#vocabCheckSlot .mr-lib-section") && !w.document.querySelector(".vocab-layout .mr-lib-section"));
    check("B4 man the tu khong co nut Guong rieng, khong btnMirror/vocabMirrorSlot",
      !w.document.querySelector("#btnMirror") && !w.document.querySelector("#vocabMirrorSlot")
      && buttonsWith(w, "Gương").length === 0, "buttons=" + buttonsWith(w, "Gương").map((b) => b.textContent).join("|"));
    check("B5 truoc khi cham thi chua co nut Bo qua", !w.document.querySelector("#vocabCheckResult .vocab-skip"));
    const xp0 = w.eval("state.xp");
    click(w, "#btnPronounce");
    await tick(120);
    const slotSave = w.document.querySelector("#vocabCheckSlot .mr-save");
    check("B6 dot bo luu tay 26/10: khung tap the tu KHONG con nut Luu video mau",
      !slotSave);
    check("B7 jsdom khong co MediaRecorder: trang thai guong noi ro van soi guong duoc du khong quay video",
      !!(w.document.querySelector("#vocabCheckSlot .mr-status")) && (w.document.querySelector("#vocabCheckSlot .mr-status").textContent || "").includes("không hỗ trợ quay video"));
    w.eval("vocabKnownSimulateGrade(70, 90)");
    const barSkipB = [...w.document.querySelectorAll("#bottombar [data-bar-result]")].find(b => (b.textContent || "").includes("Bỏ qua thẻ này"));
    const barRetryB = [...w.document.querySelectorAll("#bottombar [data-bar-result]")].find(b => (b.textContent || "").includes("Đọc lại"));
    check("B8 dot panel gon 26/10: cham khong dat thi nut Doc lai/Bo qua o THANH DUOI + dong nho 'khong tinh la dat' trong panel",
      !!barSkipB && !!barRetryB
      && !w.document.querySelector("#vocabCheckResult .vocab-skip")
      && !w.document.querySelector("#vocabCheckResult .vocab-retry")
      && (txt(w, "#vocabCheckResult") || "").includes("Bỏ qua không tính là đạt"));
    check("B9 (v113 B-V10): sau khi cham khong dat, the tu van KHONG co thu vien (da cat khoi the, khong phai bi giau)",
      !w.document.querySelector(".mr-lib-section"));
    barSkipB.click();
    check("B10 bam Bo qua: sang the sau, khong +XP",
      txt(w, "#cardBig") !== first && w.eval("state.xp") === xp0, "card=" + txt(w, "#cardBig") + " xp=" + w.eval("state.xp"));
    check("B11 the bi bo qua co trong danh sach da bo qua (vocabSkipped)",
      w.eval("state.vocabSkipped && state.vocabSkipped.length >= 1") === true, "skipped=" + JSON.stringify(w.eval("state.vocabSkipped")));
    check("B12 the bi bo qua GIU NGUYEN nac (box 0, khong tang) va co lich on (due) de gap lai",
      w.eval("state.cards[state.vocabSkipped[0]] && state.cards[state.vocabSkipped[0]].box === 0 && !!state.cards[state.vocabSkipped[0]].due") === true,
      "card=" + JSON.stringify(w.eval("state.cards[state.vocabSkipped[0]]")));
  }

  /* ============ Suite C: man phat am ============ */
  console.log("\n== Suite C: man phat am ==");
  {
    const { w } = loadWindow(null, true);
    openPronTable(w);
    openSound(w, "m");
    const lib = w.document.querySelector(".mr-lib-section");
    check("C1 man phat am co muc thu vien thuong truc 'Video mau cua ban'",
      !!lib && (lib.textContent || "").includes("Video mẫu của bạn"));
    check("C2 muc thu vien nam NGOAI khung tap phat am",
      !!lib && !w.document.querySelector("#phPracticeSlot .mr-lib-section"));
    const slotSave = w.document.querySelector("#phPracticeSlot .mr-save");
    check("C3 dot bo luu tay 26/10: khung tap phat am KHONG con nut Luu video mau", !slotSave);
    const box = w.document.querySelector("#phPracticeBox");
    check("C4 khu tap phat am khong co nut Guong rieng",
      !!box && buttonsWith(w, "Gương", box).length === 0);
    check("C5 truoc khi cham thi chua co nut Bo qua am", !w.document.querySelector("#phSkipBtn"));
    w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, curLesson.sound, 70, 90)");
    const barSkipC = [...w.document.querySelectorAll("#bottombar [data-bar-result]")].find(b => (b.textContent || "").includes("Bỏ qua âm này"));
    check("C6 dot panel gon 26/10: cham khong dat thi nut 'Bo qua am nay' o THANH DUOI + dong 'khong tinh la dat' trong panel",
      !!barSkipC
      && !w.document.querySelector("#phSkipBtn")
      && (txt(w, "#phPracticeResult") || "").includes("Bỏ qua không tính là đạt"));
    check("C7 muc thu vien van hien sau khi cham khong dat (khung tap da an)",
      !!w.document.querySelector(".mr-lib-section") && w.document.querySelector("#phPracticeSlot").style.display === "none");
    barSkipC.click();
    check("C8 bam Bo qua: sang am sau (n), am m KHONG danh dau da xong, co trong danh sach bo qua",
      w.eval("curLesson.sound") === "n" && w.eval("!!state.phDone['m']") === false
      && w.eval("state.phSkipped.indexOf('m') >= 0") === true,
      "sound=" + w.eval("curLesson.sound") + " phDone.m=" + w.eval("!!state.phDone['m']") + " skipped=" + JSON.stringify(w.eval("state.phSkipped")));
    check("C9 sang am moi thi nut thanh duoi da don (chi hien sau lan cham khong dat moi)",
      w.document.querySelectorAll("#bottombar [data-bar-result]").length === 0);
  }

  /* ============ Suite E: nut Bo qua ton tai sau MOI lan cham khong dat (Bui khang dinh lai 25/10) ============ */
  console.log("\n== Suite E: Bo qua sau nhieu lan cham khong dat lien tiep ==");
  {
    const { w } = loadWindow(null, true);
    click(w, "#nextBtn");
    const first = txt(w, "#cardBig");
    const xp0 = w.eval("state.xp");
    click(w, "#btnPronounce");
    await tick(120);
    w.eval("vocabKnownSimulateGrade(70, 90)");
    const barSkipE = () => [...w.document.querySelectorAll("#bottombar [data-bar-result]")].find(b => (b.textContent || "").includes("Bỏ qua"));
    const barRetryE = () => [...w.document.querySelectorAll("#bottombar [data-bar-result]")].find(b => (b.textContent || "").includes("Đọc lại"));
    check("E1 the tu, lan cham khong dat 1: co nut Bo qua O THANH DUOI", !!barSkipE());
    barRetryE().click();
    await tick(120);
    w.eval("vocabKnownSimulateGrade(60, 90)");
    check("E2 the tu, lan cham khong dat 2 (sau Doc lai): nut Bo qua VAN hien O THANH DUOI", !!barSkipE());
    barRetryE().click();
    await tick(120);
    w.eval("vocabKnownSimulateGrade(70, 60)");
    check("E3 the tu, lan cham khong dat 3 (sau Doc lai): nut Bo qua VAN hien O THANH DUOI", !!barSkipE());
    barSkipE().click();
    check("E4 bam Bo qua sau 3 lan hong: sang the sau, khong +XP, the vao danh sach bo qua, nac giu nguyen",
      txt(w, "#cardBig") !== first && w.eval("state.xp") === xp0
      && w.eval("state.vocabSkipped && state.vocabSkipped.length >= 1") === true
      && w.eval("state.cards[state.vocabSkipped[0]] && state.cards[state.vocabSkipped[0]].box === 0") === true);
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
