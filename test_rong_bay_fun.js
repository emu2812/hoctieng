/* Probe Rồng Bay Trên Mây làm lại cho vui hơn (v79, Bùi phán 15:23 05/11
   "Game này cảm giác hơi chán đổi sao cho hay hơn vui vẻ hơn").
   Chạy: PROBE_BASE=.../dryrun-merge NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_rong_bay_fun.js
   (mac dinh PROBE_BASE = cay that).
   Kiểm tra: logic thuần combo nhân điểm / mây vàng / vòng tốc độ / vật
   phẩm / sao cuối game (giữ nguyên luật lõi v71: đúng +10 lần đầu, 10
   vòng, 3 tim, thắng +10 XP); vòng theo chủ đề từ kho thật; tĩnh (mây
   trôi, pháo hạt, rung khi sai, HUD một dòng, tiêu đề đủ tên); DOM sân
   khấu (nút Thoát icon, HUD gọn, nút vật phẩm); sw.js bump v79.
   Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const TREE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(TREE + "/index.html", "utf8");
const configSrc = fs.readFileSync(TREE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(TREE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(TREE + "/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_rong_bay.js"]
  .map(function (f) { return fs.readFileSync(TREE + "/" + f, "utf8"); });
const rbSrc = g71Src[1]; /* v267 S-1/C-2: pill nghia + cum vat pham */
const swSrc = fs.readFileSync(TREE + "/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function q(w, sel) { return w.document.querySelector(sel); }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + g71 common + rong_bay nạp được (eval sạch)", evalOk, evalErr);
check("G71RongBay.start + logic + buildThemedRounds tồn tại",
  typeof w.G71RongBay === "object" && typeof w.G71RongBay.start === "function"
  && typeof w.G71RongBay.logic === "object" && typeof w.G71RongBay.buildThemedRounds === "function");

const R = w.G71RongBay.logic;
function mkRounds(n, correctLane) {
  const out = [];
  for (let i = 0; i < n; i++) out.push({ vi: "nghĩa " + i, correct: "w" + i, options: ["w" + i, "x" + i, "y" + i] });
  return out;
}
/* ---- Luật lõi giữ nguyên (tương thích v71/v74) ---- */
{
  const st = R.createState(mkRounds(2, 0));
  const r = R.pick(st, 0);
  check("RB luật lõi: đúng lần đầu +10, sang vòng 2", r.correct === true && r.points === 10 && st.score === 10 && st.round === 1);
  const r2 = R.pick(st, 1);
  check("RB luật lõi: sai mất tim, hiện đáp án đúng", r2.correct === false && r2.correctWord === "w1" && st.hearts === 2);
  const stW = R.createState(mkRounds(1, 0));
  R.pick(stW, 0);
  check("RB luật lõi: hết vòng còn tim là thắng", stW.over === "win");
  const stL = R.createState(mkRounds(1, 0));
  stL.hearts = 1;
  R.pick(stL, 1);
  check("RB luật lõi: hết tim là thua", stL.over === "lose");
  const stN = R.createState(mkRounds(1, 0));
  R.pick(stN, 0);
  check("RB luật lõi: hết game rồi bấm nữa không tính", R.pick(stN, 0) === null);
}
/* ---- Combo nhân điểm ---- */
{
  const st = R.createState(mkRounds(6, 0));
  R.pick(st, 0);
  check("combo: chuỗi 1 vẫn +10 (x1)", st.score === 10);
  R.pick(st, 0);
  check("combo: chuỗi 2 vẫn +10 (x1)", st.score === 20);
  const r3 = R.pick(st, 0); /* vòng 3 = vòng tốc độ: chuỗi 3 x2 × tốc độ x2 = +40 */
  check("combo: chuỗi 3 nhân x2 + vòng tốc độ x2 = +40, nhận sao", r3.points === 40 && r3.mult === 2 && r3.speed === true && st.score === 60 && r3.earned === "star" && st.items.star === 1);
  R.pick(st, 0);
  check("combo: chuỗi 4 nhân x2 (+20)", st.score === 80);
  const r5 = R.pick(st, 0);
  check("combo: chuỗi 5 nhân x3 (+30), nhận khiên", r5.points === 30 && r5.mult === 3 && st.score === 110 && r5.earned === "shield" && st.items.shield === 1);
  const r6 = R.pick(st, 1); /* chuỗi 5 đã có khiên: sai lần này bị khiên chặn */
  check("combo: sai khi có khiên thì khiên chặn, không mất tim, mất chuỗi", r6.correct === false && r6.blocked === true && st.streak === 0 && st.hearts === 3 && st.items.shield === 0);
  const st2 = R.createState(mkRounds(4, 0));
  R.pick(st2, 0); /* +10 */
  R.pick(st2, 1); /* sai */
  R.pick(st2, 1); /* sai nữa, tim còn 1 */
  const r7 = R.pick(st2, 0); /* vòng 4 không phải tốc độ, chuỗi 1 -> +10 */
  check("combo: sau khi sai, đúng lại chỉ +10", st2.score === 20 && r7.points === 10 && st2.hearts === 1);
}
/* ---- Mây vàng (+30, gắn theo làn — không lộ đáp án) ---- */
{
  const rounds = mkRounds(2, 0);
  rounds[0].goldenLane = 0; /* mây vàng đúng làn đáp án */
  const st = R.createState(rounds);
  const r = R.pick(st, 0);
  check("mây vàng: chọn đúng vào mây vàng +30", r.golden === true && r.points === 30 && st.score === 30);
  const rounds2 = mkRounds(2, 0);
  rounds2[0].goldenLane = 1; /* mây vàng ở làn sai */
  const st2 = R.createState(rounds2);
  const r2 = R.pick(st2, 0);
  check("mây vàng: mây vàng ở làn khác thì đúng thường chỉ +10", r2.golden === false && r2.points === 10 && st2.score === 10);
}
/* ---- Vòng tốc độ (vòng 3/6/9, điểm ×2) ---- */
{
  const st = R.createState(mkRounds(6, 0));
  check("vòng tốc độ: vòng 3/6 là tốc độ, vòng 1/2/4/5 không",
    st.speed[2] === true && st.speed[5] === true && st.speed[0] === false && st.speed[1] === false && st.speed[3] === false && st.speed[4] === false);
  R.pick(st, 0); R.pick(st, 0);
  const r3 = R.pick(st, 0);
  check("vòng tốc độ: vòng 3 đúng được ×2 điểm (chuỗi 3 x2 × tốc độ x2 = +40)",
    r3.speed === true && r3.points === 40 && st.score === 60, "score=" + st.score + " points=" + r3.points);
}
/* ---- Vật phẩm: sao / khiên / chậm ---- */
{
  const st = R.createState(mkRounds(8, 0));
  check("vật phẩm: lúc đầu không có món nào", st.items.star === 0 && st.items.shield === 0 && st.items.slow === 0);
  check("vật phẩm: chưa có sao thì dùng sao thất bại", R.useItem(st, "star", 1000) === false);
  R.pick(st, 0); R.pick(st, 0); R.pick(st, 0); /* chuỗi 3 -> sao */
  check("vật phẩm: chuỗi 3 nhận 1 sao", st.items.star === 1);
  check("vật phẩm: dùng sao thành công, sao kích hoạt", R.useItem(st, "star", 2000) === true && st.starActive === true && st.items.star === 0);
  check("vật phẩm: sao đang kích hoạt thì dùng nữa thất bại", R.useItem(st, "star", 2000) === false);
  const before = st.score;
  const r4 = R.pick(st, 0); /* chuỗi 4, x2 combo, x2 sao = +40 */
  check("vật phẩm: sao nhân đôi vòng sau (+40), sao đã dùng hết", r4.points === 40 && st.score === before + 40 && st.starActive === false);
  R.pick(st, 0); /* chuỗi 5 -> khiên */
  check("vật phẩm: chuỗi 5 nhận 1 khiên", st.items.shield === 1);
  const hBefore = st.hearts;
  const rW = R.pick(st, 1);
  check("vật phẩm: khiên tự chặn 1 lần sai (không mất tim)", rW.blocked === true && st.hearts === hBefore && st.items.shield === 0);
  const rW2 = R.pick(st, 1);
  check("vật phẩm: hết khiên, sai lại mất tim", rW2.blocked === false && st.hearts === hBefore - 1);
  const st2 = R.createState(mkRounds(8, 0));
  for (let i = 0; i < 7; i++) R.pick(st2, 0); /* chuỗi 7 -> chậm */
  check("vật phẩm: chuỗi 7 nhận 1 chậm", st2.items.slow === 1);
  check("vật phẩm: dùng chậm đặt slowUntil = now+5000", R.useItem(st2, "slow", 100000) === true && st2.slowUntil === 105000);
  check("vật phẩm: chậm đang chạy thì slowActive đúng, hết 5s thì hết", R.slowActive(st2, 102000) === true && R.slowActive(st2, 106000) === false);
  check("vật phẩm: hết chậm thì dùng nữa thất bại", R.useItem(st2, "slow", 200000) === false);
}
/* ---- Sao cuối game ---- */
{
  check("sao cuối game: thắng 50đ=1 sao, 90đ=2 sao, 150đ=3 sao, thua=0 sao",
    R.starsFor(50, true) === 1 && R.starsFor(90, true) === 2 && R.starsFor(150, true) === 3
    && R.starsFor(200, false) === 0 && R.starsFor(89, true) === 1 && R.starsFor(149, true) === 2);
}
/* ---- Vòng theo chủ đề từ kho thật ---- */
{
  const rounds = w.G71RongBay.buildThemedRounds(10, 2);
  check("vòng chủ đề: đủ 10 vòng, mỗi vòng 3 lựa chọn phân biệt, có đáp án đúng",
    rounds.length === 10 && rounds.every(function (rd) {
      return rd.options.length === 3 && rd.options.indexOf(rd.correct) >= 0
        && rd.options.every(function (o, i) { return rd.options.indexOf(o) === i; });
    }));
  check("vòng chủ đề: mọi vòng đều có tên chủ đề", rounds.every(function (rd) { return typeof rd.theme === "string" && rd.theme.length > 0; }));
  const pool = w.G71.pool();
  const themeOk = rounds.every(function (rd) {
    return pool.some(function (p) { return p.w === rd.correct && p.theme === rd.theme; });
  });
  check("vòng chủ đề: từ đúng thuộc đúng chủ đề ghi trên vòng (kho thật, không bịa)", themeOk);
  const themes = {};
  rounds.forEach(function (rd) { themes[rd.theme] = true; });
  check("vòng chủ đề: 10 vòng đi qua ít nhất 3 chủ đề khác nhau", Object.keys(themes).length >= 3, "themes=" + Object.keys(themes).length);
}
/* ---- Tĩnh: giữ helper cũ + thêm yếu tố vui ---- */
{
  const src = g71Src[1];
  check("tĩnh: vẫn dùng cloudGeom + drawCloudWide + drawFitText + paintSky",
    src.includes("cloudGeom") && src.includes("drawCloudWide") && src.includes("drawFitText") && src.includes("paintSky"));
  check("tĩnh: giữ chuỗi cộng điểm gốc +10 (luật lõi v71)", src.includes("st.score += 10"));
  check("tĩnh: có requestAnimationFrame + keydown + click", src.includes("requestAnimationFrame") && src.includes("keydown") && src.includes("click"));
  check("tĩnh: có lời khen đổi nhau + mây vàng", src.includes("TUYỆT VỜI") && src.includes("ĐỈNH QUÁ") && src.includes("MÂY VÀNG"));
  check("tĩnh: có pháo hạt + rung màn hình khi sai", (src.includes("particles") || src.includes("burst")) && src.includes("shakeUntil"));
  check("tĩnh v83: có mây trôi liên tục + mây giông + vòng tốc độ + vật phẩm", src.includes("spawnWave") && src.includes("tickClouds") && src.includes("storm") && src.includes("speed") && src.includes("useItem"));
  check("tĩnh: có điểm cao nhất lưu localStorage", src.includes("g71_rongbay_best"));
}
/* ---- DOM sân khấu (jsdom: không có canvas 2d thật nên game dừng sau HUD) ---- */
{
  w.G71RongBay.start();
  const h2 = q(w, "#g71Stage h2");
  check("DOM: tiêu đề đủ tên Rồng Bay Trên Mây", !!h2 && h2.textContent === "🐉 Rồng Bay Trên Mây", h2 ? h2.textContent : "no h2");
  const exitBtn = q(w, "#g71Exit");
  check("DOM: nút Thoát chỉ còn icon ✕ (đủ chỗ cho tiêu đề)", !!exitBtn && exitBtn.textContent === "✕" && exitBtn.title === "Thoát");
  const hud = q(w, "#g71Hud");
  const hudText = hud ? hud.textContent : "";
  const hudHtml = hud ? hud.innerHTML : "";
  /* v267 S-1: nghĩa RỜI HUD — vẽ thành pill canvas trên đầu rồng; HUD chỉ giữ Tim/Vòng/%/Điểm. */
  check("DOM: HUD một dòng đủ tim + Vòng 1/10 + % + Điểm 0, KHÔNG còn Nghĩa (SUA 06/11 v101: tim là SVG hổ phách, không còn ký tự ♥; v267 S-1: nghĩa lên pill canvas trên đầu rồng)",
    !!hud && hudHtml.indexOf("<svg") >= 0 && hudHtml.indexOf("♥") < 0 && hudText.indexOf("Vòng 1/10") >= 0
    && hudText.indexOf("%") >= 0 && hudText.indexOf("Điểm 0") >= 0 && hudText.indexOf("Nghĩa:") < 0, hudText);
  check("DOM (S-1): nghĩa vẽ thành pill canvas trên đầu rồng (code)",
    rbSrc.indexOf('("Nghĩa: " + rd.vi)') >= 0);
  check("DOM: HUD không còn nhãn dài Vòng:/Tiến độ:/Điểm: gây cắt", !!hud && hudText.indexOf("Vòng:") < 0 && hudText.indexOf("Tiến độ:") < 0);
  check("DOM: có nút vật phẩm ⭐/🐢 + huy hiệu khiên 🛡️",
    !!q(w, "#g71ItemStar") && !!q(w, "#g71ItemSlow") && !!q(w, "#g71ItemShield"));
  const starBtn = q(w, "#g71ItemStar");
  check("DOM: chưa có sao thì nút sao bị khóa", !!starBtn && starBtn.disabled === true && starBtn.textContent === "⭐×0");
  starBtn.click();
  check("DOM: bấm nút sao khi không có sao không lỗi", q(w, "#g71ItemStar").textContent === "⭐×0");
  check("DOM (S5): không còn #g71Hint trên sân khấu (luật đã dời về tab Hướng dẫn)",
    !q(w, "#g71Hint"));
  const exit = q(w, "#g71Exit");
  exit.click();
  check("DOM: bấm ✕ thoát gỡ sân khấu khỏi DOM", !q(w, "#g71Stage"));
  /* SUA v304 S1: vao khach truc tiep qua state (khong con #landGuest/#landEn). */
  w.eval("state.authSkipped=true; state.trackChosen=true; state.track='en'; state.onboardingDone=true; saveState(); render();");
  /* SUA v304 S3 + MERGE: #guideGames DA GO khoi Tro giup; luat game nay o #gamesRules trong tab Tro choi (S4). */
  check("DOM Guide (D-D13): #guideGames da go, luat game o #gamesRules",
    htmlSrc.indexOf('id="guideGames"') < 0 && htmlSrc.indexOf('id="gamesRules"') >= 0);
  w.eval("go('games')");
  const hubTxt = (q(w, "#app") || {}).textContent || "";
  check("DOM Guide (S5/D-D13): luật Rồng Bay ở thẻ game tab Trò chơi — mây giông + mất 1 tim + 10 vòng; mây vàng/chuỗi/vật phẩm còn trong code game",
    hubTxt.indexOf("mây giông") >= 0 && hubTxt.indexOf("mất 1 tim") >= 0 && hubTxt.indexOf("10 vòng") >= 0
    && rbSrc.indexOf("Mây vàng") >= 0 && rbSrc.indexOf("Chuỗi dài nhất") >= 0 && rbSrc.indexOf("g71ItemStar") >= 0, hubTxt.slice(0, 200));
}
/* ---- Cache + phạm vi ---- */
check("sw.js bump v79 + nạp đủ 5 file g71; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes("ielts-cache-v359")
  && ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js"].every(function (f) { return swSrc.includes(f); }));
check("index.html vẫn nạp g71_rong_bay.js", htmlSrc.includes('src="g71_rong_bay.js"'));

console.log("TONG RONG BAY FUN: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);