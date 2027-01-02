/* Probe đợt v105 — làm lại giao diện + nội dung 4 game (Bùi chê 19:13–19:14
   06/11, có ảnh chụp thật): (1) Luyện Gõ còn viên chữ cái đơn "V";
   (2) Bắn Bong Bóng "banh mi" phải hiện "bánh mì" + cảnh nước đẹp hơn;
   (3) Rồng Lửa bản đồ thành bản đồ thật; (4) Đấu Bài thành game đấu bài
   chiến thuật thật — ĐÃ GỠ ở v116 (Bùi 16:50 08/11), thay bằng game
   Giải Đố (g71_giai_do.js).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_games_polish_v105.js
   Kiểm tra: (A) helper hiển thị có dấu + lọc chữ cái đơn; (B) 0 chữ cái
   đơn Latin trong pool của cả 4 game qua nhiều mẫu 4 track (giữ TP 1 âm
   tiết + ZH 1 chữ); (C) bản đồ Rồng Lửa (DOM thật); (D) [gỡ ở v116 cùng
   game Đấu Bài]; (E) Bắn Bong Bóng vẽ chữ có dấu trên canvas (ctx giả).
   Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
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
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 6 file g71 nạp được (eval sạch)", evalOk, evalErr);
check("sw.js bump v105 + nạp đủ 6 file g71; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes("ielts-cache-v359")
  && ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].every(function (f) { return swSrc.includes(f); }));
check("G71 có helper mới v105", ["isSingleLetter", "stripDiacritics", "displayWord"].every(function (f) { return typeof w.G71[f] === "function"; }));

/* ---- (A) Helper hiển thị có dấu + lọc chữ cái đơn ---- */
{
  const G = w.G71;
  check("displayWord: 'banh mi' hiện 'bánh mì' (từ vay, nghĩa có dấu)",
    G.displayWord({ w: "banh mi", vi: "bánh mì" }) === "bánh mì");
  check("displayWord: 'pho' hiện 'phở'",
    G.displayWord({ w: "pho", vi: "phở" }) === "phở");
  check("displayWord: từ Anh thường không đổi ('dirty' vẫn 'dirty')",
    G.displayWord({ w: "dirty", vi: "bẩn" }) === "dirty");
  check("displayWord: chữ Hán không đổi, từ Hangul không đổi",
    G.displayWord({ w: "你好", vi: "xin chào" }) === "你好"
    && G.displayWord({ w: "가족", vi: "gia đình" }) === "가족");
  check("displayWord: thẻ thật trong kho 'banh mi' -> 'bánh mì'",
    (function () {
      const p = G.pool().find(function (x) { return x.w === "banh mi"; });
      return !!p && G.displayWord(p) === "bánh mì" && p.vi === "bánh mì";
    })());
  check("isSingleLetter: 'V'/'a' lọc, 'ab'/물/你 không lọc",
    G.isSingleLetter({ type: "V" }) === true && G.isSingleLetter({ type: "a" }) === true
    && G.isSingleLetter({ type: "ab" }) === false && G.isSingleLetter({ type: "물" }) === false
    && G.isSingleLetter({ w: "你" }) === false && G.isSingleLetter({ type: "shan" }) === false);
  check("kho EN thật có chữ cái đơn (lọc không phải kiểm rỗng)",
    (function () {
      w.eval("state.track='en'");
      return G.pool().filter(function (p) { return G.isSingleLetter(p); }).length > 0;
    })());
}

/* ---- (B) 0 chữ cái đơn trong pool của cả 4 game, 4 track ---- */
{
  const G = w.G71;
  ["en", "zh", "tc", "tp"].forEach(function (tr) {
    w.eval("state.track='" + tr + "'");
    let singles = 0, total = 0, oneSyll = 0, oneHan = 0;
    for (let i = 0; i < 40; i++) {
      const got = G.pickTypingWords(20);
      total += got.words.length;
      got.words.forEach(function (wd) {
        if (G.isSingleLetter(wd)) singles++;
        if (tr === "tp" && wd.type && [...wd.type].length === 1) oneSyll++;
        if (tr === "zh" && wd.w && [...wd.w].length === 1) oneHan++;
      });
    }
    check(tr.toUpperCase() + " pickTypingWords 40 mẫu: 0 chữ cái đơn Latin",
      total > 0 && singles === 0, "total=" + total + " singles=" + singles);
    if (tr === "tp") check("TP giữ từ 1 âm tiết (mẫu có từ 1 âm tiết Hangul)",
      oneSyll > 0, "oneSyll=" + oneSyll);
    if (tr === "zh") check("ZH giữ chữ Hán 1 chữ (mẫu có chữ Hán 1 chữ)",
      oneHan > 0, "oneHan=" + oneHan);
  });
  /* Rồng Bay: vòng theo chủ đề + vòng thường đều không có chữ cái đơn. */
  w.eval("state.track='en'");
  let rbSingles = 0, rbRounds = 0, rbDispOk = true;
  for (let i = 0; i < 20; i++) {
    const rounds = w.G71RongBay.buildThemedRounds(10, 2);
    rbRounds += rounds.length;
    rounds.forEach(function (rd) {
      if (!rd.disp) rbDispOk = false;
      rd.options.forEach(function (o) { if (w.G71.isSingleLetter({ w: o, type: o })) rbSingles++; });
      if (rd.disp && rd.disp[rd.correct] !== undefined) {
        const pc = w.G71.pool().find(function (p) { return p.w === rd.correct; });
        if (pc && rd.disp[rd.correct] !== w.G71.displayWord(pc)) rbDispOk = false;
      }
    });
  }
  check("Rồng Bay buildThemedRounds 20 mẫu: 0 chữ cái đơn, có bản đồ hiển thị đúng",
    rbRounds > 0 && rbSingles === 0 && rbDispOk, "rounds=" + rbRounds + " singles=" + rbSingles);
  /* Bắn Bong Bóng: buildRounds có bản đồ hiển thị đúng. */
  let bbSingles = 0, bbRounds = 0, bbDispOk = true;
  for (let i = 0; i < 20; i++) {
    const rounds = w.G71.buildRounds(15, 3);
    bbRounds += rounds.length;
    rounds.forEach(function (rd) {
      if (!rd.disp) bbDispOk = false;
      if (w.G71.isSingleLetter({ w: rd.correct, type: rd.correct })) bbSingles++;
      rd.options.forEach(function (o) { if (w.G71.isSingleLetter({ w: o, type: o })) bbSingles++; });
      Object.keys(rd.disp || {}).forEach(function (k) {
        const pc = w.G71.pool().find(function (p) { return p.w === k; });
        if (pc && rd.disp[k] !== w.G71.displayWord(pc)) bbDispOk = false;
      });
    });
  }
  check("Bắn Bong Bóng buildRounds 20 mẫu: 0 chữ cái đơn, disp khớp displayWord",
    bbRounds > 0 && bbSingles === 0 && bbDispOk, "rounds=" + bbRounds + " singles=" + bbSingles);
  /* Rồng Lửa: kho vùng không còn chữ cái đơn (hồi quy v102). */
  const RL = w.G71RongLua.logic;
  let rlSingles = 0, rlTotal = 0;
  [1, 2, 3, 4, 5].forEach(function (rg) {
    const words = RL.pickRegionWords(rg, 42, {});
    rlTotal += words.length;
    words.forEach(function (wd) { if (w.G71.isSingleLetter(wd)) rlSingles++; });
  });
  check("Rồng Lửa pickRegionWords 5 vùng × 42: 0 chữ cái đơn",
    rlTotal > 0 && rlSingles === 0, "total=" + rlTotal);
}

/* ---- (C) Rồng Lửa: bản đồ thật (DOM) ---- */
(async function () {
  w.eval("state.track='en'; state.trackChosen = true; state.xp = 0;");
  w.eval("state.rongLua = { gold: 30, dict: {}, unlocked: 1, cleared: {}, shield: 0 };");
  w.eval("go('games')");
  await sleep(30);
  q(w, '[data-g71game="ronglua"]').click();
  await sleep(30);
  const RL = w.G71RongLua;
  const d = RL.debug();
  const mapEl = q(w, "#rlMap");
  check("bản đồ: có đường SVG uốn lượn + 10 nút ải trên đường",
    d.mode === "map" && !!mapEl && !!q(w, "#rlMapSvg") && qa(w, "#rlMap .rlNode").length === 10);
  const names = qa(w, "#rlMap .rlStageName").map(function (el) { return el.textContent.trim(); });
  const expNames = RL.regions[0].stages.slice();
  check("bản đồ: 10 tên ải đúng, không ngắt giữa chừng (white-space:nowrap)",
    names.length === 10 && names.every(function (n, i) { return n === expNames[i]; })
    && qa(w, "#rlMap .rlStageName").every(function (el) { return el.style.whiteSpace === "nowrap"; }),
    names.join(" | "));
  const subs = qa(w, "#rlMap .rlStageSub").map(function (el) { return el.textContent.trim(); });
  check("bản đồ: 10 phụ đề ải RIÊNG từng đôi một (không còn dòng trùng '3 trận · chủ đề')",
    subs.length === 10 && new Set(subs).size === 10, subs.slice(0, 3).join(" | "));
  check("bản đồ: phụ đề ải 1 dùng số thật (4–6 quái/trận, 3 máu)",
    subs[0].indexOf("4–6 quái") >= 0 && subs[0].indexOf("3 máu") >= 0, subs[0]);
  check("bản đồ: phụ đề ải 10 dùng số thật (Trùm Bóng Tối · 30 máu · đổi hệ)",
    subs[9].indexOf("Trùm Bóng Tối") >= 0 && subs[9].indexOf("30 máu") >= 0
    && subs[9].indexOf("Trùm Trùm") < 0 && subs[9].indexOf("đổi hệ") >= 0, subs[9]);
  check("bản đồ: còn dòng thời tiết vùng + Bạn đồng hành (đủ 4 bạn) + nút Từ Điển Rồng",
    (mapEl.textContent || "").indexOf("Mưa phùn") >= 0
    && (mapEl.textContent || "").indexOf("Bạn đồng hành") >= 0
    && (mapEl.textContent || "").indexOf("Sẻ Lửa") >= 0
    && (mapEl.textContent || "").indexOf("Rùa Nước") >= 0
    && !!q(w, "#rlDictBtn"));
  /* Nút Vô Tận chỉ hiện khi đã thắng trùm Núi Lửa (RL.endless) — không
     yêu cầu ở bản đồ mới mở. */
  const tab5 = q(w, '[data-rl-region-tab="5"]');
  check("vùng khóa: tab KHÔNG disabled, chữ chàm đậm đọc được (không xám mờ)",
    tab5 && tab5.disabled === false
    && (tab5.getAttribute("style") || "").indexOf("#1E1B4B") >= 0);
  tab5.click();
  await sleep(30);
  const mapEl5 = q(w, "#rlMap");
  check("bấm tab vùng khóa: xem trước bản đồ kèm banner 'chưa mở', KHÔNG có nút Chơi ải",
    (mapEl5.textContent || "").indexOf("chưa mở") >= 0
    && (mapEl5.textContent || "").indexOf("1000 XP") >= 0
    && qa(w, "#rlMap [data-rl-level]").length === 0);
  q(w, '[data-rl-region-tab="1"]').click();
  await sleep(30);
  check("về vùng 1: chỉ ải 1 có nút Chơi, ải 2 chưa có nút",
    !!q(w, '[data-rl-level="1"]') && !q(w, '[data-rl-level="2"]')
    && qa(w, "#rlMap [data-rl-level]").length === 1);
  q(w, "#g71Exit").click();
  await sleep(20);

  /* ---- (E) Bắn Bong Bóng: chữ vẽ trên canvas là dạng có dấu, không chữ cái đơn ----
     Nhãn bong bóng có thể là cụm từ nhiều chữ (vd "submit a report" —
     collocation lưu dạng w trong kho) nên drawFitText ngắt thành nhiều
     dòng; khẳng định ở mức NHÃN ĐẦY ĐỦ (nội dung game), còn dòng ngắt chỉ
     cần là mảnh của nhãn đó (bỏ dấu "…" cắt dòng ở cuối). */
  const drawnTexts = [];
  const fullLabels = [];
  const origDrawFitText = w.G71.drawFitText;
  w.G71.drawFitText = function (ctx, text) {
    fullLabels.push(String(text));
    return origDrawFitText.apply(this, arguments);
  };
  const fakeCtx = {
    canvas: null, fillStyle: "", strokeStyle: "", lineWidth: 1, font: "", textAlign: "", textBaseline: "", globalAlpha: 1, lineCap: "", lineJoin: "",
    save() {}, restore() {}, clearRect() {}, fillRect() {}, beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {}, arc() {}, ellipse() {}, fill() {}, stroke() {}, translate() {}, scale() {}, rotate() {}, setLineDash() {}, drawImage() {},
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    measureText(t) { return { width: String(t).length * 9 }; },
    fillText(t) { drawnTexts.push(String(t)); },
    strokeText() {}
  };
  w.HTMLCanvasElement.prototype.getContext = function () { return fakeCtx; };
  w.eval("state.track='en'; state.trackChosen = true;");
  w.G71BanBongBong.start();
  await sleep(600);
  const dispSet = new Set();
  w.G71.pool().forEach(function (p) { dispSet.add(p.w); dispSet.add(w.G71.displayWord(p)); });
  const distinctLabels = [...new Set(fullLabels)];
  const badLabels = distinctLabels.filter(function (t) { return /^[A-Za-z]$/.test(t); });
  const unknownLabels = distinctLabels.filter(function (t) { return !dispSet.has(t); });
  check("Bắn Bong Bóng vẽ >= 4 nhãn bong bóng đầy đủ trên canvas (ctx giả)",
    distinctLabels.length >= 4, "labels=" + distinctLabels.join(", "));
  check("Bắn Bong Bóng: không nhãn nào là chữ cái đơn Latin",
    badLabels.length === 0, "bad=" + badLabels.join(","));
  check("Bắn Bong Bóng: mọi nhãn đều là từ thật hoặc dạng hiển thị có dấu trong kho",
    unknownLabels.length === 0, "unknown=" + unknownLabels.join(","));
  const distinctDrawn = [...new Set(drawnTexts)];
  const badLines = distinctDrawn.filter(function (t) {
    if (dispSet.has(t)) return false;
    const bare = t.replace(/…$/, "");
    if (!bare) return false;
    return !distinctLabels.some(function (lb) { return lb.indexOf(bare) >= 0; });
  });
  check("Bắn Bong Bóng: mọi dòng ngắt đều là mảnh của nhãn thật (không chữ lạ)",
    badLines.length === 0, "bad=" + badLines.join(",") + " drawn=" + distinctDrawn.join(", "));
  const exitBtn = q(w, "#g71Exit");
  if (exitBtn) exitBtn.click();
  await sleep(20);

  console.log("TONG GAMES POLISH v105: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})().catch(function (e) {
  console.log("FAIL probe crash :: " + (e && e.stack || e));
  process.exit(1);
});