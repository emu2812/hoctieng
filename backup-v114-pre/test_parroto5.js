/* Test dot game moi 03/11/2026 (Bui chot 22:40 03/11: XOA game Di canh nhat sao vi xau):
   - platformer da go sach (khong nut, khong engine, khong ky luc, mo game cu bi chan);
   - 2 game moi tu ve (v58, co thang thua + mat mang): lat the tim cap, san tu roi;
   - ghi nho lau: dung lan dau -> SRS hen mai, sai -> So loi sai, cuoi van co tong ket + on ngay.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_parroto5.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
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
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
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
  w.eval("try { localStorage.setItem('ielts_game_best_v1', JSON.stringify({platform:{score:99,stars:3}, match:{score:10,stars:1}, dropword:{score:50,stars:2}, flipmatch:{score:90,stars:2}})); } catch(e){}");
  const cleaned = w.eval("gameBestAll()");
  check("kỷ lục game cũ bị dọn khỏi bộ nhớ, chỉ còn game mới (v58)", !cleaned.platform && !cleaned.match && !cleaned.dropword && !!cleaned.flipmatch);
}

/* 2. Số nút game trên các thẻ */
{
  const w = loadWindow();
  w.eval("go('practice')");
  check("thẻ EN 2 nút game mới (v58)", qa(w, "#u7PlayCardPractice [data-gamebtn]").length === 2 && !!q(w, '#u7PlayCardPractice [data-gamebtn="flipmatch"]') && !!q(w, '#u7PlayCardPractice [data-gamebtn="wordfall"]'));
  toTrack(w, "zh"); w.eval("go('practice')");
  check("thẻ ZH 2 nút game mới (v58)", qa(w, "#zhGameCardPractice [data-gamebtn]").length === 2 && !!q(w, '#zhGameCardPractice [data-gamebtn="flipmatch"]') && !!q(w, '#zhGameCardPractice [data-gamebtn="wordfall"]'));
  toTrack(w, "tc"); w.eval("go('practice')");
  check("thẻ TC có 2 game mới (v58)", qa(w, "#tcGameCardPractice [data-gamebtn]").length === 2 && !!q(w, '#tcGameCardPractice [data-gamebtn="flipmatch"]') && !!q(w, '#tcGameCardPractice [data-gamebtn="wordfall"]'));
  toTrack(w, "tp"); w.eval("go('practice')");
  check("thẻ TP có 2 game mới (v58)", qa(w, "#tpGameCardPractice [data-gamebtn]").length === 2 && !!q(w, '#tpGameCardPractice [data-gamebtn="flipmatch"]') && !!q(w, '#tpGameCardPractice [data-gamebtn="wordfall"]'));
}

/* 3. Săn từ rơi bản đẹp + ghi nhớ lâu (v58) */
{
  const w = loadWindow();
  w.eval("openLesson({type:'game', gameId:'wordfall'})");
  click(w, "#wfStart");
  check("săn từ rơi có sân khấu nền trời gradient", !!q(w, "#wfStage") && (q(w, "#app").innerHTML || "").includes("linear-gradient"));
  const wd = txt(w, "#wfWord").trim();
  w.__vocabGame.answer(wd);
  check("săn từ rơi đúng thì vỡ hiệu ứng ✨ +10 và sang từ 2", txt(w, "#app").includes("✨ +10") && txt(w, "#app").includes("Từ 2/10") && txt(w, "#app").includes("Điểm: 10"));
  check("từ đúng lần đầu vào hàng đợi ôn SRS", !!w.eval("state.hard['srs:gameword:" + wd.toLowerCase() + "']"));
  w.__vocabGame.miss();
  const missedWord = w.eval("curLesson.wrongList.length ? curLesson.wrongList[curLesson.wrongList.length-1].w : ''");
  check("từ rơi qua vào Sổ lỗi sai theo đúng từ", !!missedWord && !!w.eval("state.hard['quiz:game:wordfall:" + missedWord + "']"));
  let guard = 0;
  while (!txt(w, "#app").includes("Thắng cấp") && guard < 20) {
    const cur = txt(w, "#wfWord").trim();
    if (!cur) break;
    w.__vocabGame.answer(cur);
    guard++;
  }
  click(w, "#wfStop");
  check("săn từ rơi cuối ván có tổng kết từ chắc / từ cần ôn + nút ôn ngay", txt(w, "#app").includes("Tổng kết ván này") && txt(w, "#app").includes("Từ đã chắc") && txt(w, "#app").includes("Từ cần ôn lại") && !!q(w, "#gmReviewWrong"));
  const wrongKeysBefore = w.eval("curLesson.wrongKeys.slice()");
  const today = w.eval("todayStr()");
  click(w, "#gmReviewWrong");
  const allDueToday = wrongKeysBefore.every(function (k) { return w.eval("state.hard['" + k + "'] && state.hard['" + k + "'].due") === today; });
  check("bấm Ôn ngay thì từ sai được hẹn về hôm nay và sang tab Ôn tập", w.eval("curTab") === "review" && wrongKeysBefore.length > 0 && allDueToday);
  noBad(w, "săn từ rơi");
}

/* 4. Săn từ rơi: hết mạng thì thua ván (v58) */
{
  const w = loadWindow();
  w.eval("openLesson({type:'game', gameId:'wordfall'})");
  click(w, "#wfStart");
  check("săn từ rơi ván có 3 mạng", w.eval("curLesson.wfLives") === 3);
  w.__vocabGame.miss();
  check("săn từ rơi rơi qua 1 lần còn 2 mạng", w.eval("curLesson.wfLives") === 2);
  w.__vocabGame.miss();
  check("săn từ rơi rơi qua 2 lần còn 1 mạng", w.eval("curLesson.wfLives") === 1);
  w.__vocabGame.miss();
  check("săn từ rơi hết 3 mạng thì thua ván + màn thua", txt(w, "#app").includes("Hết ván!") && txt(w, "#app").includes("Hết mạng"), txt(w, "#app").slice(0, 300));
  noBad(w, "săn từ rơi thua");
}

/* 5. Lật thẻ tìm cặp (v58: co thang thua + mat mang) */
{
  const w = loadWindow();
  w.eval("openLesson({type:'game', gameId:'flipmatch'})");
  check("lật thẻ màn bắt đầu có chọn bộ", !!q(w, "#gwSetSel"));
  click(w, "#fmStart");
  check("lật thẻ có 12 thẻ úp", qa(w, "[data-fm]").length === 12);
  const cards = w.eval("curLesson.fmCards.map(function(c,i){ return i+':'+c.pi+':'+c.kind; })");
  const first = w.eval("curLesson.fmCards");
  let wi = -1, vi = -1;
  for (let i = 0; i < first.length; i++) if (first[i].pi === 0 && first[i].kind === "w") wi = i;
  for (let i = 0; i < first.length; i++) if (first[i].pi === 0 && first[i].kind === "vi") vi = i;
  click(w, '[data-fm="' + wi + '"]');
  click(w, '[data-fm="' + vi + '"]');
  check("lật thẻ trúng cặp ngay lần đầu thì giữ mặt ngửa + 15 điểm", w.eval("curLesson.fmPairDone[0]") === true && w.eval("curLesson.fmScore") === 15);
  const others = w.eval("curLesson.fmCards.map(function(c,i){ return c; })");
  let a = -1, b = -1;
  outer: for (let i = 0; i < others.length; i++) {
    if (w.eval("curLesson.fmPairDone[" + others[i].pi + "]")) continue;
    for (let j = i + 1; j < others.length; j++) {
      if (!w.eval("curLesson.fmPairDone[" + others[j].pi + "]") && others[i].pi !== others[j].pi) { a = i; b = j; break outer; }
    }
  }
  click(w, '[data-fm="' + a + '"]');
  click(w, '[data-fm="' + b + '"]');
  check("lật thẻ sai thì 2 thẻ cùng ngửa ngay (chờ úp lại sau một nhịp)", w.eval("curLesson.fmFlipped.length") === 2);
  w.eval("curLesson.fmFlipped = []; curLesson.fmLock = false; render();");
  let guard = 0;
  while (!txt(w, "#app").includes("Thắng cấp") && guard < 30) {
    const cs = w.eval("curLesson.fmCards");
    if (!cs) break;
    let fwi = -1, fvi = -1, pi = -1;
    for (let i = 0; i < cs.length; i++) if (!w.eval("curLesson.fmPairDone[" + cs[i].pi + "]") && cs[i].kind === "w") { fwi = i; pi = cs[i].pi; break; }
    if (fwi < 0) break;
    for (let i = 0; i < cs.length; i++) if (cs[i].pi === pi && cs[i].kind === "vi") fvi = i;
    click(w, '[data-fm="' + fwi + '"]');
    click(w, '[data-fm="' + fvi + '"]');
    guard++;
  }
  check("lật thẻ hết 6 cặp thì thắng cấp", txt(w, "#app").includes("Thắng cấp 1!"));
  click(w, "#fmStop");
  check("lật thẻ dừng sau thắng cấp thì hết ván + tổng kết", txt(w, "#app").includes("Hết ván!") && txt(w, "#app").includes("Tổng kết ván này"));
  check("cặp đúng lần đầu vào SRS, cặp thử nhiều lần vào Sổ lỗi sai", w.eval("Object.keys(state.hard || {}).some(function(k){ return k.indexOf('srs:gameword:') === 0; })") && w.eval("Object.keys(state.hard || {}).some(function(k){ return k.indexOf('quiz:game:flipmatch:') === 0; })"));
  noBad(w, "lật thẻ");
}

/* 6. Game mới theo đúng track (v58) */
{
  const w = loadWindow();
  toTrack(w, "tc"); w.eval("go('practice')");
  click(w, '#tcGameCardPractice [data-gamebtn="flipmatch"]');
  check("mở lật thẻ từ thẻ TC: track tc + có cặp từ", w.eval("curLesson.gameTrack") === "tc");
  click(w, "#fmStart");
  check("lật thẻ TC lấy cặp từ (không rỗng)", w.eval("curLesson.fmPairs && curLesson.fmPairs.length") === 6);
  const w2 = loadWindow();
  toTrack(w2, "tp"); w2.eval("go('practice')");
  click(w2, '#tpGameCardPractice [data-gamebtn="flipmatch"]');
  click(w2, "#fmStart");
  check("lật thẻ TP lấy cặp từ Hàn (không rỗng)", w2.eval("curLesson.fmPairs && curLesson.fmPairs.length") === 6 && /[\uAC00-\uD7A3]/.test(w2.eval("curLesson.fmPairs[0].w") || ""));
}


console.log("TỔNG: PASS " + pass + " / FAIL " + fail);
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
