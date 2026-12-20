/* Test dot game moi v58 (04/11/2026, Bui chot 06:56 04/11: game PHAI co thang thua +
   mat mang; go het game cu + link game ngoai; chi con 2 game moi lam tu dau).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_games_v58.js */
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
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return w;
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); }
function toTrack(w, t) { w.eval("state.track = '" + t + "'; state.trackChosen = true; saveState();"); }
function primCount(w) { return qa(w, ".btn-primary").length; }
function flipPair(w, pi) {
  const cs = w.eval("curLesson.fmCards");
  let wi = -1, vi = -1;
  for (let i = 0; i < cs.length; i++) if (cs[i].pi === pi && cs[i].kind === "w") wi = i;
  for (let i = 0; i < cs.length; i++) if (cs[i].pi === pi && cs[i].kind === "vi") vi = i;
  click(w, '[data-fm="' + wi + '"]');
  click(w, '[data-fm="' + vi + '"]');
}
function flipMismatch(w) {
  const cs = w.eval("curLesson.fmCards");
  let a = -1, b = -1;
  outer: for (let i = 0; i < cs.length; i++) {
    if (w.eval("curLesson.fmPairDone[" + cs[i].pi + "]")) continue;
    for (let j = i + 1; j < cs.length; j++) {
      if (!w.eval("curLesson.fmPairDone[" + cs[j].pi + "]") && cs[i].pi !== cs[j].pi) { a = i; b = j; break outer; }
    }
  }
  if (a < 0) return false;
  click(w, '[data-fm="' + a + '"]');
  click(w, '[data-fm="' + b + '"]');
  return true;
}
function winFlipLevel(w) {
  let guard = 0;
  while (!txt(w, "#app").includes("Thắng cấp") && guard < 30) {
    const cs = w.eval("curLesson.fmCards");
    if (!cs) break;
    let pi = -1;
    for (let i = 0; i < cs.length; i++) if (!w.eval("curLesson.fmPairDone[" + cs[i].pi + "]")) { pi = cs[i].pi; break; }
    if (pi < 0) break;
    flipPair(w, pi);
    guard++;
  }
  return txt(w, "#app").includes("Thắng cấp");
}
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); }
}

/* 1. Khong con tham chieu game cu / link ngoai trong index.html.
   Ngoai le duy nhat: danh sach don dep trong gameBestAll (co che xoa ky luc cu). */
{
  const srcNoBest = htmlSrc.split("\n").filter(l => !l.includes("function gameBestAll()")).join("\n");
  const oldIds = ["dropword", "guessword", "matchpairs", "duegame", "unscramble", "listeng", "typerace", "shooter", "speakgame"];
  check("v58 khong con id game cu trong code (tru danh sach don dep)", oldIds.every(id => srcNoBest.indexOf('"' + id + '"') < 0 && srcNoBest.indexOf("'" + id + "'") < 0), oldIds.filter(id => srcNoBest.indexOf(id) >= 0).join(","));
  const oldNames = ["Gõ từ rơi", "Đoán từ", "Ghép cặp lật thẻ", "Nối từ thần tốc", "Giải mã chữ", "Nghe và đoán", "Đua gõ câu", "Xếp câu đúng", "Quiz leo thang", "Ôn từ đến hạn", "Game bên ngoài"];
  check("v58 khong con ten game cu / khoi game ngoai", oldNames.every(n => !srcNoBest.includes(n)), oldNames.filter(n => srcNoBest.includes(n)).join(","));
  const extUrls = ["britishcouncil", "gamestolearnenglish", "wordwall.net"];
  check("v58 khong con URL game ngoai", extUrls.every(u => !srcNoBest.includes(u)), extUrls.filter(u => srcNoBest.includes(u)).join(","));
  check("v59 cache sw.js = v59 (SUA 04/11 dot v59: bump cache v58 -> v59)", fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8").includes("ielts-cache-v59"));
}

/* 2. The 4 track moi the dung 2 nut game moi */
{
  const w = loadWindow();
  w.eval("go('practice')");
  check("the EN dung 2 nut flipmatch + wordfall", qa(w, "#u7PlayCardPractice [data-gamebtn]").length === 2 && !!q(w, '#u7PlayCardPractice [data-gamebtn="flipmatch"]') && !!q(w, '#u7PlayCardPractice [data-gamebtn="wordfall"]'));
  toTrack(w, "zh"); w.eval("go('practice')");
  check("the ZH dung 2 nut flipmatch + wordfall", qa(w, "#zhGameCardPractice [data-gamebtn]").length === 2 && !!q(w, '#zhGameCardPractice [data-gamebtn="flipmatch"]') && !!q(w, '#zhGameCardPractice [data-gamebtn="wordfall"]'));
  toTrack(w, "tc"); w.eval("go('practice')");
  check("the TC dung 2 nut flipmatch + wordfall", qa(w, "#tcGameCardPractice [data-gamebtn]").length === 2 && !!q(w, '#tcGameCardPractice [data-gamebtn="flipmatch"]') && !!q(w, '#tcGameCardPractice [data-gamebtn="wordfall"]'));
  toTrack(w, "tp"); w.eval("go('practice')");
  check("the TP dung 2 nut flipmatch + wordfall", qa(w, "#tpGameCardPractice [data-gamebtn]").length === 2 && !!q(w, '#tpGameCardPractice [data-gamebtn="flipmatch"]') && !!q(w, '#tpGameCardPractice [data-gamebtn="wordfall"]'));
}

/* 3. Danh sach Luyen tap + loc Tro choi */
{
  const w = loadWindow();
  w.eval("go('practice')");
  const games = w.eval("pfBuildItems().filter(function(it){ return it.skill === 'Trò chơi'; })");
  check("danh sach Luyen tap dung 2 muc Tro choi", games.length === 2 && games.some(g => g.label.indexOf("Lật thẻ tìm cặp") >= 0) && games.some(g => g.label.indexOf("Săn từ rơi") >= 0), JSON.stringify(games.map(g => g.label)));
  q(w, "#pfSkill").value = "Trò chơi";
  click(w, "#pfGo");
  check("loc Tro choi tim duoc ca 2 game moi", txt(w, "#pfResults").indexOf("Lật thẻ tìm cặp") >= 0 && txt(w, "#pfResults").indexOf("Săn từ rơi") >= 0, txt(w, "#pfResults").slice(0, 300));
}

/* 4. flipmatch: thang cap + len cap + thua van + choi lai */
{
  const w = loadWindow();
  w.eval("openLesson({type:'game', gameId:'flipmatch'})");
  check("flipmatch intro co chon bo + meta 6 cap/3 mang + dung 1 nut chinh", !!q(w, "#gwSetSel") && txt(w, "#app").includes("6 cặp") && txt(w, "#app").includes("3 mạng") && primCount(w) === 1);
  click(w, "#fmStart");
  check("flipmatch van cap 1: 12 the, 0 nut chinh (chi luoi the)", qa(w, "[data-fm]").length === 12 && primCount(w) === 0);
  flipPair(w, 0);
  check("flipmatch trung cap lan dau +15, da ghep 1/6", w.eval("curLesson.fmScore") === 15 && txt(w, "#app").includes("Đã ghép: 1/6 cặp"));
  flipMismatch(w);
  check("flipmatch sai tru 1 mang, con 2 mang", w.eval("curLesson.fmLives") === 2);
  w.eval("curLesson.fmFlipped = []; curLesson.fmLock = false; render();");
  check("flipmatch thang cap 1", winFlipLevel(w), txt(w, "#app").slice(0, 200));
  check("flipmatch man thang cap dung 1 nut chinh", primCount(w) === 1);
  click(w, "#fmNext");
  check("flipmatch len cap 2: 16 the, 8 cap", qa(w, "[data-fm]").length === 16 && w.eval("curLesson.fmPairs.length") === 8 && txt(w, "#app").includes("Cấp 2"));
  flipMismatch(w); w.eval("curLesson.fmFlipped = []; curLesson.fmLock = false; render();");
  flipMismatch(w); w.eval("curLesson.fmFlipped = []; curLesson.fmLock = false; render();");
  flipMismatch(w);
  check("flipmatch het 3 mang thi thua van + man thua", txt(w, "#app").includes("Hết ván!") && txt(w, "#app").includes("Hết mạng"), txt(w, "#app").slice(0, 300));
  const best = JSON.parse(w.localStorage.getItem("ielts_game_best_v1") || "{}");
  check("flipmatch thua van van luu ky luc", !!best.flipmatch && best.flipmatch.score >= 15, JSON.stringify(best.flipmatch));
  click(w, "#gmAgain");
  check("flipmatch nut Choi lai ve man bat dau sach", !!q(w, "#fmStart") && w.eval("!curLesson.fmStarted"));
}

/* 5. wordfall: dung/sai/roi qua/thang cap/dung lai + on ngay */
{
  const w = loadWindow();
  w.eval("openLesson({type:'game', gameId:'wordfall'})");
  check("wordfall intro co chon bo + meta 10 tu/3 mang + dung 1 nut chinh", !!q(w, "#gwSetSel") && txt(w, "#app").includes("10 từ") && txt(w, "#app").includes("3 mạng") && primCount(w) === 1);
  click(w, "#wfStart");
  check("wordfall van co san khau + tu roi + o go + dung 1 nut chinh", !!q(w, "#wfStage") && !!q(w, "#wfWord") && !!q(w, "#wfInp") && primCount(w) === 1);
  const wd1 = txt(w, "#wfWord").trim();
  w.__vocabGame.answer(wd1);
  check("wordfall go dung +10, sang tu 2, vao SRS", txt(w, "#app").includes("Điểm: 10") && txt(w, "#app").includes("Từ 2/10") && !!w.eval("state.hard['srs:gameword:" + wd1.toLowerCase() + "']"));
  w.__vocabGame.answer("zzz_khong_phai_tu");
  check("wordfall go sai tru 1 mang, van o tu 2", txt(w, "#app").includes("Từ 2/10") && w.eval("curLesson.wfLives") === 2);
  w.__vocabGame.miss();
  const missed = w.eval("curLesson.wrongList.length ? curLesson.wrongList[curLesson.wrongList.length-1].w : ''");
  check("wordfall roi qua tru 1 mang + vao So loi sai", w.eval("curLesson.wfLives") === 1 && !!missed && !!w.eval("state.hard['quiz:game:wordfall:" + missed + "']"));
  let guard = 0;
  while (!txt(w, "#app").includes("Thắng cấp") && guard < 20) {
    const cur = txt(w, "#wfWord").trim();
    if (!cur) break;
    w.__vocabGame.answer(cur);
    guard++;
  }
  check("wordfall bat het tu thi thang cap", txt(w, "#app").includes("Thắng cấp 1!"));
  check("wordfall man thang cap dung 1 nut chinh", primCount(w) === 1);
  click(w, "#wfStop");
  check("wordfall dung sau thang cap thi het van + tong ket + nut on ngay", txt(w, "#app").includes("Hết ván!") && txt(w, "#app").includes("Tổng kết ván này") && !!q(w, "#gmReviewWrong"));
  const wrongKeysBefore = w.eval("curLesson.wrongKeys.slice()");
  const today = w.eval("todayStr()");
  click(w, "#gmReviewWrong");
  check("wordfall bam On ngay thi tu sai hen ve hom nay + sang tab On tap", w.eval("curTab") === "review" && wrongKeysBefore.length > 0 && wrongKeysBefore.every(function (k) { return w.eval("state.hard['" + k + "'] && state.hard['" + k + "'].due") === today; }));
}

/* 6. wordfall het mang thua van (khong can cho het 10 tu) */
{
  const w = loadWindow();
  w.eval("openLesson({type:'game', gameId:'wordfall'})");
  click(w, "#wfStart");
  w.__vocabGame.miss();
  w.__vocabGame.miss();
  w.__vocabGame.miss();
  check("wordfall het 3 mang thi thua van", txt(w, "#app").includes("Hết ván!") && txt(w, "#app").includes("Hết mạng") && txt(w, "#app").includes("cấp 1"), txt(w, "#app").slice(0, 300));
}

/* 7. Do kho tang dan: cap + toc do roi */
{
  const w = loadWindow();
  check("flipLevelPairs: cap 1/2/3+ = 6/8/10 cap", w.eval("flipLevelPairs(1)") === 6 && w.eval("flipLevelPairs(2)") === 8 && w.eval("flipLevelPairs(3)") === 10 && w.eval("flipLevelPairs(9)") === 10);
  check("wfFallMs: giam dan 12000/10000/8000/6500/5500", w.eval("wfFallMs(1)") === 12000 && w.eval("wfFallMs(2)") === 10000 && w.eval("wfFallMs(3)") === 8000 && w.eval("wfFallMs(4)") === 6500 && w.eval("wfFallMs(5)") === 5500);
}

/* 8. Ky luc cu bi don khi mo the; mo game cu khong crash */
{
  const w = loadWindow();
  w.eval("try { localStorage.setItem('ielts_game_best_v1', JSON.stringify({match:{score:80,stars:3}, dropword:{score:50,stars:2}, guessword:{score:40,stars:1}, duegame:{score:10,stars:1}, flipmatch:{score:90,stars:2}})); } catch(e){}");
  w.eval("go('practice')");
  const after = JSON.parse(w.localStorage.getItem("ielts_game_best_v1") || "{}");
  check("mo the Luyen tap thi ky luc game cu bien mat, chi con game moi", !after.match && !after.dropword && !after.guessword && !after.duegame && !!after.flipmatch, JSON.stringify(after));
  let crashed = false;
  try { w.eval("openLesson({type:'game', gameId:'match'})"); } catch (e) { crashed = true; }
  check("mo game cu (match) khong crash + khong vao van game cu", !crashed && !txt(w, "#app").includes("Nối từ thần tốc"));
}

/* 9. Game ZH: cap han-nghia + loi vao zhHard */
{
  const w = loadWindow();
  toTrack(w, "zh"); w.eval("go('practice')");
  click(w, '#zhGameCardPractice [data-gamebtn="flipmatch"]');
  click(w, "#fmStart");
  const pairs = w.eval("curLesson.fmPairs");
  check("flipmatch ZH: 6 cap chu Han-nghia", pairs.length === 6 && pairs.every(p => p.w && p.vi) && /[\u4e00-\u9fff]/.test(pairs[0].w || ""));
  flipMismatch(w);
  w.eval("curLesson.fmFlipped = []; curLesson.fmLock = false; render();");
  check("flipmatch ZH thang cap thi cap thu nhieu lan vao zhHard", winFlipLevel(w) && Object.keys(w.eval("state.zhHard") || {}).some(k => k.indexOf("game:flipmatch") >= 0));
}

/* 10. So lieu cu khong doi */
{
  const w = loadWindow();
  const vc = w.eval("(function(){ var t = 0; __TEST_CONTENT.vocab.forEach(function(s){ t += (s.cards || []).length; }); return { sets: __TEST_CONTENT.vocab.length, cards: t }; })()");
  check("tu vung khong doi: 323 bo / 6492 the", vc.sets === 323 && vc.cards === 6492, JSON.stringify(vc));
  check("VOA van 12 dong kich ban that -> tach 23 cau", w.eval("VIDEO_LINES['voa-break-the-news'] && VIDEO_LINES['voa-break-the-news'].length") === 12 && w.eval("splitSentencesEN(videoVOAListenItem().text).length") === 23);
  check("khong co nhan tra phi / xep hang / shop trong man game moi", (() => {
    w.eval("openLesson({type:'game', gameId:'flipmatch'})");
    const t1 = txt(w, "#app");
    w.eval("openLesson({type:'game', gameId:'wordfall'})");
    const t2 = txt(w, "#app");
    return (t1 + t2).indexOf("Bảng xếp hạng") < 0 && (t1 + t2).indexOf("Kim cương") < 0 && (t1 + t2).indexOf("Cửa hàng") < 0 && (t1 + t2).indexOf("Mua lượt") < 0;
  })());
}

console.log("TỔNG: PASS " + pass + " / FAIL " + fail);
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
