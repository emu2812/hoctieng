/* Probe 3 trò chơi mới v71 (Luyện Gõ, Rồng Bay Trên Mây, Bắn Bong Bóng).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_games_v71.js
   Kiểm tra: hub Trò chơi có đúng 3 game, mở từ sidebar trang chủ (không thêm
   tab); logic thuần thắng/thua/mất tim của cả 3 game; sw.js bump v71 và nạp
   đủ 4 file g71, không nạp lại 3 file game cũ; game dùng requestAnimationFrame
   + phím + chuột + cảm ứng; không khóa đăng nhập. Không đẩy live. */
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

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function ev(w, expr) { return w.eval(expr); }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 4 file g71 nạp được (eval sạch)", evalOk, evalErr);
check("G71 + 3 game start tồn tại", typeof w.G71 === "object" && typeof w.G71LuyenGo.start === "function"
  && typeof w.G71RongBay.start === "function" && typeof w.G71BanBongBong.start === "function");
check("game không khóa đăng nhập (không nhắc authState)", g71Src.join("\n").indexOf("authState") < 0);

try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
w.eval("state.track = 'en'; state.trackChosen = true; saveState();");
ev(w, "go('home')");
const tabs = qa(w, "#appSidebarNav .home-navbtn").map(function (t) { return t.dataset.tab; });
check("top tab dung 8 tab hoc (v113 G1: them tab Huong dan; Tro choi len tab; v267 A-C1: thu tu theo Bui chot 20:24 27/11 — Hoi thoai AI truoc Tro choi; SUA v304 S1: bo tab Lo trinh ca nhan)", tabs.join(",") === "home,roadmap,practice,review,native,games,mine,guide", tabs.join(","));
const sideBtns = qa(w, ".home-sidebar .home-navbtn").filter(function (b) { return b.textContent.indexOf("Trò chơi") >= 0; });
check("sidebar trang chủ có đúng 1 mục Trò chơi", sideBtns.length === 1, "buttons=" + sideBtns.length);
check("HOME_NAV_MAP có mục Trò chơi trỏ games", ev(w, "HOME_NAV_MAP").some(function (e) { return e.label.indexOf("Trò chơi") >= 0 && e.target === "games"; }));

ev(w, "go('games')");
check("hub Trò chơi render (h2 Trò chơi)", !!q(w, "#app h2") && q(w, "#app h2").textContent.indexOf("Trò chơi") >= 0);
const cards = qa(w, "[data-g71game]");
check("hub có đúng 5 nút game g71 (v299 E3: 4 thẻ + nút G0 'Bắt đầu với Rồng Lửa' — thẻ Rồng Lửa G1 đã bỏ, Rồng Lửa chỉ ở hero G0)", cards.length === 5, "buttons=" + cards.length);
check("hub đủ 5 key go/dragon/bubble/ronglua/giaido (SUA 08/11 v116: daubai -> giaido)", ["go", "dragon", "bubble", "ronglua", "giaido"].every(function (k) { return !!q(w, '[data-g71game="' + k + '"]'); }));
check("hub không dùng dây nối game cũ data-gamebtn", qa(w, "[data-gamebtn]").length === 0);
check("không còn chuỗi game-world / viewEntertainment / entGameGrid", !htmlSrc.includes("game-world") && !htmlSrc.includes("viewEntertainment") && !htmlSrc.includes("entGameGrid"));
check("index.html nạp đủ 6 file g71 (SUA 05/11 v85: them game thu 5; SUA 08/11 v116: game thu 5 doi thanh Giai Do)", ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].every(function (f) { return htmlSrc.includes('src="' + f + '"'); }));
check("index.html không nạp lại 3 file game cũ", !/src="(word_adventure|language_quest|coop_room)\.js"/.test(htmlSrc));
check("sw.js bump v77 + nạp 6 file g71, không nạp file cũ (SUA 05/11 v85: bump cache v84 -> v85; SUA 05/11 v86: bump cache v85 -> v86); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes("ielts-cache-v359")
  && ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].every(function (f) { return swSrc.includes(f); })
  && !/word_adventure|language_quest|coop_room/.test(swSrc));

/* ---- Logic Luyện Gõ ---- */
{
  const L = w.G71LuyenGo.logic;
  const st = L.createState([{ w: "cat", vi: "con mèo" }, { w: "dog", vi: "con chó" }], "Động vật");
  check("LG tạo state 2 từ, 3 tim", st.total === 2 && st.hearts === 3);
  L.tick(st, 2.0, 1000); /* SUA 06/11 v101: từ phải vào màn (y >= 0) mới khóa/gõ được */
  let r = L.typeLetter(st, "c", 1000);
  check("LG gõ đúng chữ đầu khóa từ", r.ok === true && st.active === 0 && st.words[0].progress === 1);
  r = L.typeLetter(st, "x", 1100);
  check("LG v83: gõ sai KHÔNG mất tim, chỉ gõ lại", r.ok === false && r.wrong === true && st.hearts === 3);
  r = L.typeLetter(st, "x", 1200);
  check("LG v83: gõ sai lần nữa vẫn không mất tim, tiến trình gõ giữ nguyên", r.wrong === true && st.hearts === 3 && st.words[0].progress === 1);
  L.typeLetter(st, "a", 2000); r = L.typeLetter(st, "t", 2100);
  check("LG gõ hết từ: cleared 1, +10 điểm", r.completed === true && st.cleared === 1 && st.score === 10);
  st.words[1].y = 1.05;
  L.tick(st, 0.1, 3000);
  check("LG từ rơi đáy: missed, mất tim, resolved đủ", st.words[1].status === "missed" && st.hearts === 2 && st.resolved === 2);
  const stW = L.createState([{ w: "a", vi: "một" }], "T");
  L.tick(stW, 2.0, 1000); /* SUA 06/11 v101: từ phải vào màn (y >= 0) mới gõ được */
  L.typeLetter(stW, "a", 1000);
  check("LG gõ hết bộ từ là thắng", stW.over === "win");
  const stL = L.createState([{ w: "cat", vi: "con mèo" }], "T");
  stL.hearts = 1;
  stL.words[0].y = 1.05;
  L.tick(stL, 0.1, 1000);
  check("LG v83: hết tim là thua (từ rơi đáy; gõ sai không còn mất tim)", stL.over === "lose" && stL.hearts === 0);
}
/* ---- Logic Rồng Bay ---- */
{
  const R = w.G71RongBay.logic;
  const rounds = [
    { vi: "con mèo", correct: "cat", options: ["dog", "cat", "bird"] },
    { vi: "con chó", correct: "dog", options: ["cat", "dog", "fish"] }
  ];
  const st = R.createState(rounds);
  let r = R.pick(st, 1);
  check("RB bay đúng làn: +10 điểm, sang vòng 2", r.correct === true && st.score === 10 && st.round === 1);
  r = R.pick(st, 0);
  check("RB bay sai làn: mất tim, hiện đáp án đúng", r.correct === false && r.correctWord === "dog" && st.hearts === 2);
  const stW = R.createState([{ vi: "con mèo", correct: "cat", options: ["cat", "dog", "bird"] }]);
  R.pick(stW, 0);
  check("RB hết vòng còn tim là thắng", stW.over === "win");
  const stL = R.createState([{ vi: "con mèo", correct: "cat", options: ["cat", "dog", "bird"] }]);
  stL.hearts = 1;
  R.pick(stL, 1);
  check("RB hết tim là thua", stL.over === "lose");
}
/* ---- Logic Bắn Bong Bóng ---- */
{
  const B = w.G71BanBongBong.logic;
  const rounds = [];
  for (let i = 0; i < 11; i++) rounds.push({ vi: "nghĩa " + i, correct: "w" + i, options: ["w" + i, "x" + i, "y" + i, "z" + i] });
  const st = B.createState(rounds);
  let r = B.pop(st, "w0");
  check("BB bắn đúng: +9 điểm", r.correct === true && st.score === 9 && st.round === 1);
  r = B.pop(st, "zzz");
  check("BB bắn nhầm: mất tim, không tăng điểm", r.correct === false && st.hearts === 2 && st.score === 9);
  for (let i = 1; i < 11; i++) B.pop(st, "w" + i);
  check("BB 11 lần đúng = 99 điểm là thắng", st.score === 99 && st.over === "win");
  const stL = B.createState([{ vi: "nghĩa", correct: "cat", options: ["cat", "dog", "bird", "fish"] }]);
  stL.hearts = 1;
  B.pop(stL, "dog");
  check("BB hết tim là thua", stL.over === "lose");
}
/* ---- Tĩnh: 60fps + phím + chuột + cảm ứng ---- */
{
  const srcs = { go: g71Src[1], dragon: g71Src[2], bubble: g71Src[3] };
  Object.keys(srcs).forEach(function (k) {
    check("tĩnh " + k + ": có requestAnimationFrame", srcs[k].includes("requestAnimationFrame"));
    check("tĩnh " + k + ": có keydown + click", srcs[k].includes("keydown") && srcs[k].includes("click"));
  });
  check("tĩnh bubble: có touchmove (cảm ứng ngắm)", srcs.bubble.includes("touchmove"));
  check("tĩnh go (S11): KHÔNG còn bàn phím vẽ (không còn chuỗi A–Z); chỉ còn ô nhập thật", !srcs.go.includes("ABCDEFGHIJKLMNOPQRSTUVWXYZ") && srcs.go.includes('id = "g71TypeInput"'));
}
console.log("TONG GAMES v71: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);