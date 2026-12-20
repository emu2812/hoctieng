/* Test dot game moi 03/11/2026 (Bui chot 22:40 03/11: XOA game Di canh nhat sao vi xau):
   - platformer da go sach (khong nut, khong engine, khong ky luc, mo game cu bi chan);
   - SUA v287 F-B (D3 muc 2a/2b/4): 2 game v58 (lat the tim cap, san tu roi) DA GO
     theo lenh Bui 21:51 04/11 — file nay khong con kiem gameplay v58 nua, chi khang
     dinh viec go (khong nut [data-gamebtn], mo game cu -> curLesson null, khong con
     ham gameBestAll/fmBuildWords/wfBuildWords/__vocabGame). Giu lai file theo lenh
     brief (parroto2 §6-7 + parroto4 da phu viec go); coordinator quyet viec xoa file rieng sau.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_parroto5.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); }
function toTrack(w, t) {
  w.eval("state.track = '" + t + "'; state.trackChosen = true; saveState();");
}
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); }
}
function noBad(w, name) {
  const t = txt(w, "#app");
  check(name + " không có xếp hạng/kim cương/cửa hàng/mua lượt", t.indexOf("Bảng xếp hạng") < 0 && t.indexOf("Kim cương") < 0 && t.indexOf("Cửa hàng") < 0 && t.indexOf("Mua lượt") < 0 && t.indexOf("đổi quà") < 0);
}

/* 1. Platformer đã gỡ sạch khỏi code */
check("không còn mục game platform trong danh sách", !htmlSrc.includes('["platform"'));
check("không còn chữ Đi cảnh nhặt sao", !htmlSrc.includes("Đi cảnh nhặt sao"));
check("không còn pfCanvas/pfBuildLevel", !htmlSrc.includes("pfCanvas") && !htmlSrc.includes("pfBuildLevel"));
{
  const w = loadWindow();
  w.eval("openLesson({type:'game', gameId:'platform'})");
  check("mở game platform cũ bị chặn, không canvas", !q(w, "#pfCanvas") && w.eval("!curLesson || curLesson.gameId !== 'platform'"));
  /* SUA v287 F-B (D3 muc 4): gameBestAll() da chet cung game v58 (go 04/11) —
     goi no chi gay crash ReferenceError, live code khong goi ham nay.
     Thay bang assert ham da mat + khong con code doc kho ky luc cu. */
  check("không còn hàm gameBestAll (game v58 đã gỡ 04/11)", w.eval("typeof gameBestAll") === "undefined");
  check("không còn code đọc kho kỷ lục game cũ (chỉ còn comment)", htmlSrc.indexOf("ielts_game_best_v1") >= 0 && (contentSrc + contentNewSrc).indexOf("ielts_game_best_v1") < 0);
}

/* SUA 13/12 v300 N4: the giai tri o cum Giai tri (G5) bi park luc mo tab — mo cum truoc roi moi kiem nut game cu. */
function openG5(w) { const g5 = w.document.querySelector('#app details.g1-cluster[data-g6="G5"]'); if (g5) { g5.open = true; g5.dispatchEvent(new w.Event("toggle")); } }
/* 2. Nut game cu tren cac the (SUA v287 F-B, D3 muc 2a/2b): game v58 da go
   04/11 nen khong con nut [data-gamebtn] nao tren the Luyen tap cua ca 4 track */
{
  const w = loadWindow();
  w.eval("go('practice')");
  openG5(w);
  check("thẻ EN không còn nút game cũ (v58 đã gỡ 04/11)", !!q(w, "#u7PlayCardPractice") && qa(w, "#u7PlayCardPractice [data-gamebtn]").length === 0 && qa(w, "[data-gamebtn]").length === 0);
  toTrack(w, "zh"); w.eval("go('practice')");
  openG5(w);
  check("thẻ ZH không còn nút game cũ (v58 đã gỡ 04/11)", !!q(w, "#zhGameCardPractice") && qa(w, "#zhGameCardPractice [data-gamebtn]").length === 0 && qa(w, "[data-gamebtn]").length === 0);
  toTrack(w, "tc"); w.eval("go('practice')");
  openG5(w);
  check("thẻ TC không còn nút game cũ (v58 đã gỡ 04/11)", !!q(w, "#tcGameCardPractice") && qa(w, "#tcGameCardPractice [data-gamebtn]").length === 0 && qa(w, "[data-gamebtn]").length === 0);
  toTrack(w, "tp"); w.eval("go('practice')");
  openG5(w);
  /* TP khong co the game rieng: #tpGameCardPractice khong ton tai trong code
     (chi EN/ZH/TC co the video/giai tri) — neo bang the Luyen tap TP
     (#tpPracticeNextCard) + dem [data-gamebtn] toan tab = 0. */
  check("thẻ TP không còn nút game cũ (v58 đã gỡ 04/11)", !!q(w, "#tpPracticeNextCard") && qa(w, "[data-gamebtn]").length === 0);
}

/* 3. Săn từ rơi v58 đã gỡ (SUA v287 F-B, D3 muc 2a) — không còn vào game,
   không #wfStart/#wfStage/#wfWord, không engine __vocabGame */
{
  const w = loadWindow();
  w.eval("openLesson({type:'game', gameId:'wordfall'})");
  check("săn từ rơi cũ không còn vào game (curLesson null, không #wfStart/#wfStage)", w.eval("curLesson") === null && !q(w, "#wfStart") && !q(w, "#wfStage") && !q(w, "#wfWord"));
  check("không còn engine game từ vựng cũ (__vocabGame)", w.eval("typeof __vocabGame") === "undefined");
}

/* 4. Săn từ rơi v58 đã gỡ (SUA v287 F-B): không còn ván/mạng (wfLives) vì không còn game */
{
  const w = loadWindow();
  w.eval("openLesson({type:'game', gameId:'wordfall'})");
  check("săn từ rơi cũ không còn ván/mạng (curLesson null, không #wfStart)", w.eval("curLesson") === null && !q(w, "#wfStart"));
}

/* 5. Lật thẻ v58 đã gỡ (SUA v287 F-B, D3 muc 2b) — không còn vào game,
   không #fmStart/#gwSetSel/[data-fm], không hàm xây bộ fmBuildWords/wfBuildWords */
{
  const w = loadWindow();
  w.eval("openLesson({type:'game', gameId:'flipmatch'})");
  check("lật thẻ cũ không còn vào game (curLesson null, không #fmStart/#gwSetSel)", w.eval("curLesson") === null && !q(w, "#fmStart") && !q(w, "#gwSetSel") && qa(w, "[data-fm]").length === 0);
  check("không còn hàm xây bộ game cũ (fmBuildWords/wfBuildWords)", w.eval("typeof fmBuildWords") === "undefined" && w.eval("typeof wfBuildWords") === "undefined");
}

/* 6. Game v58 theo track đã gỡ (SUA v287 F-B): thẻ TC/TP không còn nút game cũ */
{
  const w = loadWindow();
  toTrack(w, "tc"); w.eval("go('practice')");
  openG5(w);
  check("thẻ TC không còn nút game cũ (v58 đã gỡ 04/11)", !!q(w, "#tcGameCardPractice") && qa(w, "#tcGameCardPractice [data-gamebtn]").length === 0 && qa(w, "[data-gamebtn]").length === 0);
  const w2 = loadWindow();
  toTrack(w2, "tp"); w2.eval("go('practice')");
  openG5(w2);
  /* TP khong co the game rieng (xem ghi chu o §2) — neo bang the Luyen tap TP. */
  check("thẻ TP không còn nút game cũ (v58 đã gỡ 04/11)", !!q(w2, "#tpPracticeNextCard") && qa(w2, "[data-gamebtn]").length === 0);
}


console.log("TỔNG: PASS " + pass + " / FAIL " + fail);
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
