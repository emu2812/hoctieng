/* Probe v150 S13: moi the game o tab Luyen tap -> nhom Giai tri ghi 1 dong luat
   ngan duoi mo ta (dieu kien thang + so tim + cach choi 1 cau), Giai Do giu
   nguyen lam mau. Dong luat phai khop luat that trong code game g71_*.js.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v150_game_card_rules.js
   Duong nguoi dung that: khach -> chon track -> tab Tro choi (games) -> doc 5 the.
   Ky vong: du 4 track, 4 the Luyen Go/Rong Bay/Ban Bong Bong/Rong Lua deu co dong
   "Luat: ..." dung nguyen van; Giai Do khong them dong luat; mo ta cu ngan
   ("20 từ · 3 tim", "10 vòng · 3 tim", "Đủ 99 điểm thắng · 3 tim",
   "5 vùng × 10 ải · 5 tim") van nguyen (check kd N-hub-go-rules-short van PASS).
   Khong day live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const goSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_luyen_go.js", "utf8");
const dragonSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_rong_bay.js", "utf8");
const bubbleSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_ban_bong_bong.js", "utf8");
const rongluaSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_rong_lua.js", "utf8");
const giaidoSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_giai_do.js", "utf8");
const g71Src = [goSrc, dragonSrc, bubbleSrc, rongluaSrc, giaidoSrc];
const commonSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_common.js", "utf8");
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + commonSrc + "\n" + g71Src.join("\n")); }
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
function switchTrack(t) { const b = d.querySelector('[data-track-switch="' + t + '"]'); if (!b) return false; b.click(); return true; }
function clickTab(tab) { const b = d.querySelector('[data-tab="' + tab + '"]'); if (!b) return false; b.click(); return true; }

/* Dong luat nguyen van trong viewGamesHub (v150 S13). */
const RULE = {
  go: "Gõ đúng từ đang rơi để bắn hạ — gõ sai chỉ gõ lại, không mất tim; từ rơi xuống đáy hoặc đâm phải thiên thạch thì mất 1 tim; gõ đúng hết 20 từ là thắng.",
  dragon: "Đổi làn bằng phím ↑ ↓ hoặc bấm vào làn muốn bay — bay vào mây có từ đúng nghĩa cho trước, né mây giông; bay nhầm mây hoặc đâm phải mây giông mất 1 tim; hết 10 vòng còn tim là thắng.",
  bubble: "Ngắm pháo bằng chuột/cảm ứng/phím rồi bắn vỡ bong bóng đúng từ — bắn đúng +9 điểm, đủ 99 điểm là thắng; bắn nhầm mất 1 tim.",
  ronglua: "Chạm quái để khóa rồi gõ đúng từ tung chiêu — đúng hệ gây sát thương tối đa, sai hệ chỉ một nửa; quái chạm tới rồng mất 1 tim, hết 5 tim thua ải; đánh bại hết quái trong trận là thắng trận, qua đủ 3 trận là qua ải, thắng trùm Núi Lửa mở Vô Tận."
};
const DESC = {
  go: "20 từ · 3 tim",
  dragon: "10 vòng · 3 tim",
  bubble: "Đủ 99 điểm thắng · 3 tim",
  ronglua: "5 vùng × 10 ải · 5 tim"
};
function cardText(key) {
  const cards = qa(".g91-games-grid section.card");
  for (const c of cards) {
    const b = c.querySelector('[data-g71game="' + key + '"]');
    if (b) return norm(c.textContent);
  }
  return null;
}

(async function () {
  check("app + 6 file g71 nap duoc (eval sach)", evalOk, evalErr);
  if (!evalOk) { console.log("TONG V150 GAME CARD RULES: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail)); process.exit(1); }
  check("cache v155 trong sw.js, het v154 (SUA v155 S18); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0 && swSrc.indexOf("ielts-cache-v304") < 0);

  /* A. Dong luat khop luat that trong code game (doc truc tiep file g71). */
  check("A-go-luat-that", goSrc.indexOf("pickTypingWords(20)") >= 0 && goSrc.indexOf("hearts: 3") >= 0 && goSrc.indexOf("20 từ/lượt, 3 tim, +10/từ") >= 0, "20 tu/luot, 3 tim, +10/tu");
  check("A-go-mat-tim", goSrc.indexOf("từ rơi xuống đáy") >= 0 && goSrc.indexOf("đâm phải thiên thạch") >= 0 && goSrc.indexOf("Gõ sai CHỈ gõ lại, KHÔNG mất tim") >= 0);
  check("A-dragon-luat-that", dragonSrc.indexOf("10 vòng,") >= 0 && dragonSrc.indexOf("3 tim, thắng = hết 10 vòng còn tim") >= 0 && dragonSrc.indexOf("Mây vàng +30") >= 0);
  check("A-dragon-mat-tim", dragonSrc.indexOf("Bay vào mây sai hoặc") >= 0 && dragonSrc.indexOf("đâm phải mây giông thì mất tim") >= 0);
  check("A-bubble-luat-that", bubbleSrc.indexOf("Mỗi lần đúng +9 điểm; đủ 99 điểm là thắng; bắn nhầm mất tim") >= 0 && bubbleSrc.indexOf("score >= 99") >= 0 && bubbleSrc.indexOf("hearts: 3") >= 0);
  check("A-ronglua-luat-that", rongluaSrc.indexOf("5 vùng × 10 ải, mỗi ải 3 trận") >= 0 && rongluaSrc.indexOf("Rồng 5 tim") >= 0 && rongluaSrc.indexOf("Thắng trùm Núi Lửa mở Chế độ Vô Tận") >= 0);
  check("A-ronglua-tran-ai", rongluaSrc.indexOf('if (run.battle >= 3)') >= 0 && rongluaSrc.indexOf('run.battle++; startBattle();') >= 0, "thang tran -> tran sau; het 3 tran -> qua ai");
  check("A-giaido-luat-that", giaidoSrc.indexOf("một lượt 10 câu") >= 0 && giaidoSrc.indexOf("Đúng +10 điểm (chuỗi đúng từ 3 câu trở lên +15)") >= 0 && giaidoSrc.indexOf("sai mất") >= 0 && giaidoSrc.indexOf("1 tim, 3 tim, hết tim thua") >= 0);

  try { const lg = q("#landGuest"); if (lg) lg.click(); const le = q("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  /* B. Du 4 track: mo tab Tro choi, doc tung the. */
  for (const t of ["en", "zh", "tc", "tp"]) {
    check("B-switch-" + t, switchTrack(t));
    await sleep(60);
    check("B-tab-games-" + t, clickTab("games"));
    await sleep(120);
    const cards = qa(".g91-games-grid section.card");
    check("B-4-the-" + t, cards.length === 4, "co=" + cards.length); /* SUA 13/12 v299 E3: the Rong Lua trung o G1 da bo, chi con 4 the trong luoi + hero G0 */
    for (const k of ["go", "dragon", "bubble"]) { /* SUA 13/12 v299 E3: ronglua khong con the trong luoi — chi o hero G0 (kiem rieng ben duoi) */
      const txt = cardText(k);
      check("B-" + t + "-" + k + "-co-the", txt !== null);
      if (txt !== null) {
        check("B-" + t + "-" + k + "-mo-ta-cu", txt.indexOf(DESC[k]) >= 0, "thieu mo ta cu: " + DESC[k]);
        check("B-" + t + "-" + k + "-dong-luat", txt.indexOf("Luật: " + RULE[k]) >= 0, "dong luat khong dung nguyen van");
      }
    }
    const hero = q("#gamesNextCard");
    check("B-" + t + "-ronglua-hero", !!hero && hero.textContent.indexOf("Rồng Lửa — game chủ lực") >= 0 && hero.textContent.indexOf("5 vùng × 10 ải") >= 0 && !!hero.querySelector('[data-g71game="ronglua"]')); /* SUA 13/12 v299 E3: Rong Lua chi o hero G0 (khong con mo ta "5 vùng × 10 ải · 5 tim" + dong Luat: nhu the cu) */
    const gd = cardText("giaido");
    check("B-" + t + "-giaido-co-the", gd !== null);
    if (gd !== null) {
      check("B-" + t + "-giaido-mo-ta-du", gd.indexOf("Đúng +10 điểm") >= 0 && gd.indexOf("Một lượt 10 câu") >= 0, "mo ta Giai Do doi");
      check("B-" + t + "-giaido-khong-them-luat", gd.indexOf("Luật:") < 0, "Giai Do khong duoc them dong Luat:");
    }
    const luatCount = (norm(app.textContent).match(/Luật:/g) || []).length;
    check("B-" + t + "-dung-3-dong-luat", luatCount === 3, "co=" + luatCount); /* SUA 13/12 v299 E3: dong Luat: cua the Rong Lua da di theo the bi bo */
  }

  console.log("TONG V150 GAME CARD RULES: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail));
  process.exit(fail ? 1 : 0);
})();