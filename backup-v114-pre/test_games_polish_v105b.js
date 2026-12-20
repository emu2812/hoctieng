/* Probe đợt v105b — vá 10 lỗi render thật bắt được trên live v105
   (kiểm render 20:27–20:30 06/11, có ảnh chụp thật):
   (1) Đấu Bài viền lá không theo hệ (buildDeck xáo lại hệ mỗi lần);
   (2) Đấu Bài chữ lá cắt mép trái; (3) lá cuối màn chọn bộ giãn hết
   hàng; (4) mô tả cũ "1 lá/lượt"; (5) Bắn Bong Bóng bong bóng cắt nửa
   mép trên/dưới; (6) Luyện Gõ viên mới kẹt nửa dưới HUD; (7) Luyện Gõ
   2 viên chồng cắt chữ; (8) Rồng Lửa mở bản đồ lần đầu hiện Vùng 2;
   (9) "bánh mì" có dấu khi ép kho loanword; (10) súng Bắn Bong Bóng
   vẫn đọc đơn giản.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_games_polish_v105b.js
   Kiểm tra: (A) Đấu Bài logic + DOM thật (viền theo hệ, bo 20px, grid,
   mô tả mới); (B) Bắn Bong Bóng (bong bóng trọn màn, súng rõ, "bánh
   mì"); (C) Luyện Gõ (pillRect, tách viên, minY, viên không kẹp HUD,
   "bánh mì"); (D) Rồng Lửa mở Vùng 1 lần đầu.
   Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_dau_bai.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const g71DauBaiSrc = g71Src[5], g71BbSrc = g71Src[3], g71GoSrc = g71Src[1], g71RlSrc = g71Src[4];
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
check("sw.js bump v105b + nạp đủ 6 file g71", swSrc.includes("ielts-cache-v113")
  && ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_dau_bai.js"].every(function (f) { return swSrc.includes(f); }));

/* ---- (A1) Đấu Bài logic: hệ ổn định theo từ, giữ hệ đã lưu ---- */
{
  const L = w.G71DauBai.logic;
  check("elFor: cùng từ luôn cùng hệ qua nhiều lần gọi, chỉ 1 trong 3 hệ",
    ["mend", "whistle", "lonely", "channel", "apple", "elephant", "homework", "beautiful"].every(function (wd) {
      var e1 = L.elFor(wd), e2 = L.elFor(wd), e3 = L.elFor(wd);
      return e1 === e2 && e2 === e3 && ["fire", "water", "elec"].indexOf(e1) >= 0;
    }));
  check("buildDeck: cùng 12 từ gọi 2 lần cho cùng hệ từng lá (không xáo lại)",
    (function () {
      var words = ["cat", "dog", "elephant", "apple", "mend", "whistle", "lonely", "channel", "homework", "beautiful", "tiger", "lion"]
        .map(function (wd) { return { w: wd, vi: "nghĩa" }; });
      var d1 = L.buildDeck(words), d2 = L.buildDeck(words);
      return d1.every(function (c, i) { return c.el === d2[i].el; });
    })());
  check("buildDeck giữ hệ đã lưu của lá (mend Điện vẫn Điện, mend Lửa vẫn Lửa)",
    L.buildDeck([{ w: "mend", vi: "vá, sửa", el: "elec" }])[0].el === "elec"
    && L.buildDeck([{ w: "mend", vi: "vá, sửa", el: "fire" }])[0].el === "fire");
  check("buildDeck lá chưa có hệ thì suy từ từ (bằng elFor)",
    L.buildDeck([{ w: "mend", vi: "vá, sửa" }])[0].el === L.elFor("mend"));
  check("buildDeck phân bố đủ 3 hệ trên 60 từ kho EN (mỗi hệ >= 10 lá)",
    (function () {
      var pool = w.G71.pool().slice(0, 60);
      var deck = L.buildDeck(pool);
      var cnt = { fire: 0, water: 0, elec: 0 };
      deck.forEach(function (c) { cnt[c.el] = (cnt[c.el] || 0) + 1; });
      return cnt.fire >= 10 && cnt.water >= 10 && cnt.elec >= 10;
    })(), JSON.stringify((function () {
      var deck = L.buildDeck(w.G71.pool().slice(0, 60));
      var cnt = { fire: 0, water: 0, elec: 0 };
      deck.forEach(function (c) { cnt[c.el] = (cnt[c.el] || 0) + 1; });
      return cnt;
    })()));
  check("tĩnh: lá bài bo 20px theo ART_DIRECTION, không còn flex:1 1 150px",
    g71DauBaiSrc.indexOf("flex:1 1 150px") < 0 && g71DauBaiSrc.indexOf("border-radius:20px") >= 0);
  check("tĩnh: vòng chọn dùng màu hệ (không còn cố định #F59E0B cho vòng chọn)",
    g71DauBaiSrc.indexOf("box-shadow:0 0 0 3px ' + el.color") >= 0
    && g71DauBaiSrc.indexOf("box-shadow:0 0 0 3px #F59E0B") < 0);
  check("tĩnh: chữ trên lá có overflow-wrap:break-word (không cắt mép)",
    g71DauBaiSrc.indexOf("overflow-wrap:break-word") >= 0);
  check("tĩnh: khung lá dùng grid auto-fill minmax(150px,1fr) (lá cuối không giãn)",
    g71DauBaiSrc.indexOf("display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))") >= 0);
  check("mô tả Đấu Bài theo luật mới (3 ⚡, nhiều lá/lượt, tự xây bộ bài), không còn '1 lá/lượt'",
    htmlSrc.indexOf("Mỗi lượt bốc 1 lá, đánh 1 lá") < 0
    && htmlSrc.indexOf("Mỗi lượt có 3 ⚡, đánh được nhiều lá tới khi hết năng lượng") >= 0
    && htmlSrc.indexOf("tự xây từ bộ sưu tập") >= 0);
}

/* ---- (B0) Bắn Bong Bóng tĩnh: sinh + hồi sinh kẹp trong màn ---- */
{
  check("tĩnh: spawnBubble không còn sinh dưới đáy (H+40) hay trên mép (-60)",
    g71BbSrc.indexOf("H + 40") < 0 && g71BbSrc.indexOf("top ? -60") < 0
    && g71BbSrc.indexOf("y = Math.max(r, H - r - slot * stag)") >= 0);
  check("tĩnh: bong bóng chạm mép trên thì nổi lại từ đáy (b.y - b.r <= 0 -> H - b.r)",
    g71BbSrc.indexOf("if (b.y - b.r <= 0)") >= 0 && g71BbSrc.indexOf("b.y = H - b.r;") >= 0);
  check("tĩnh: súng có bệ hình thang + nòng chàm dày 17 + đầu nòng hổ phách dày 17 (v105c: nòng dày hơn + cổ súng để hàn vào thân khi ngắm chéo)",
    g71BbSrc.indexOf("ctx.lineWidth = 17") >= 0
    && g71BbSrc.indexOf("ctx.lineTo(cx0 + 27, H - 4)") >= 0);
  check("tĩnh: đạn xuất phát từ đầu nòng (62px theo hướng ngắm)",
    g71BbSrc.indexOf("Math.cos(aim) * 62") >= 0);
}

/* ---- (C0) Luyện Gõ logic: pillRect + tách viên + minY ---- */
{
  const L = w.G71LuyenGo.logic;
  const stP = L.createState([{ w: "scientist", vi: "nhà khoa học", type: "scientist" }], "test");
  stP.canvasW = 360; stP.canvasH = 500;
  const wd0 = stP.words[0]; wd0.x = 0.5; wd0.y = 0.5;
  const r0 = L.pillRect(stP, wd0);
  check("pillRect 1 dòng: rộng theo chữ (9*10+28=118), cao 36px, tâm đúng vị trí",
    r0.w === 118 && r0.h === 36 && Math.abs((r0.x0 + r0.x1) / 2 - 180) < 1 && Math.abs((r0.y0 + r0.y1) / 2 - 250) < 1,
    JSON.stringify(r0));
  const stZ = L.createState([{ w: "你好", vi: "xin chào", type: "nihao" }], "test");
  stZ.canvasW = 360; stZ.canvasH = 500;
  const wdZ = stZ.words[0]; wdZ.x = 0.5; wdZ.y = 0.5;
  const rZ = L.pillRect(stZ, wdZ);
  check("pillRect 2 dòng (ZH): cao 56px (28+28)", rZ.h === 56, JSON.stringify(rZ));
  /* Tách dọc: 2 viên cùng cột, y cách nhau 0.03 (15px) — chồng 21px. */
  const stV = L.createState([
    { w: "scientist", vi: "nhà khoa học", type: "scientist" },
    { w: "apologise", vi: "xin lỗi", type: "apologise" }], "test");
  stV.canvasW = 360; stV.canvasH = 500;
  stV.words[0].x = 0.5; stV.words[0].y = 0.50; stV.words[0].speed = 0.08;
  stV.words[1].x = 0.5; stV.words[1].y = 0.53; stV.words[1].speed = 0.08;
  const y0b = stV.words[0].y, y1b = stV.words[1].y;
  for (let i = 0; i < 60; i++) L.tick(stV, 0.016, 1000 + i * 16);
  const ra = L.pillRect(stV, stV.words[0]), rb = L.pillRect(stV, stV.words[1]);
  const oyV = Math.min(ra.y1, rb.y1) - Math.max(ra.y0, rb.y0);
  const oxV = Math.min(ra.x1, rb.x1) - Math.max(ra.x0, rb.x0);
  check("tách viên dọc: 2 viên cùng cột sau 60 tick không còn chồng (chân dung vẽ thật)",
    !(oxV > 1 && oyV > 1), "ox=" + oxV.toFixed(1) + " oy=" + oyV.toFixed(1));
  check("tách dọc chỉ đẩy viên thấp xuống, không đẩy viên trên lên (rơi tự nhiên 0.077)",
    stV.words[0].y >= y0b + 0.077 - 0.005 && stV.words[0].y <= y0b + 0.077 + 0.005
    && stV.words[1].y > y1b + 0.077 + 0.01,
    "y0=" + stV.words[0].y.toFixed(3) + " y1=" + stV.words[1].y.toFixed(3));
  /* Tách ngang: 2 viên cùng hàng, x cách nhau 0.07 — chồng ngang 34.8px < cao 36px. */
  const stH = L.createState([
    { w: "cat", vi: "con mèo", type: "cat" },
    { w: "dog", vi: "con chó", type: "dog" }], "test");
  stH.canvasW = 360; stH.canvasH = 500;
  stH.words[0].x = 0.50; stH.words[0].y = 0.50; stH.words[0].speed = 0.08;
  stH.words[1].x = 0.57; stH.words[1].y = 0.50; stH.words[1].speed = 0.08;
  const gap0 = Math.abs(stH.words[1].x - stH.words[0].x);
  for (let i = 0; i < 60; i++) L.tick(stH, 0.016, 1000 + i * 16);
  const rh0 = L.pillRect(stH, stH.words[0]), rh1 = L.pillRect(stH, stH.words[1]);
  const gap1 = Math.abs(stH.words[1].x - stH.words[0].x);
  const oxH = Math.min(rh0.x1, rh1.x1) - Math.max(rh0.x0, rh1.x0);
  const oyH = Math.min(rh0.y1, rh1.y1) - Math.max(rh0.y0, rh1.y0);
  check("tách viên ngang: 2 viên cùng hàng tách xa nhau, không còn chồng",
    gap1 > gap0 + 0.02 && !(oxH > 1 && oyH > 1),
    "gap=" + gap0.toFixed(3) + "->" + gap1.toFixed(3) + " ox=" + oxH.toFixed(1) + " oy=" + oyH.toFixed(1));
  /* minY: từ ở y=0.05 (py=25 trên H=500, viên chưa hiện trọn) — mặc định
     vẫn là mục tiêu (hành vi cũ), với minY=0.1 thì không. */
  const stM = L.createState([{ w: "apple", vi: "quả táo", type: "apple" }], "test");
  stM.words[0].y = 0.05; stM.words[0].speed = 0.08;
  check("minY: từ y=0.05 là mục tiêu với minY mặc định, không phải với minY=0.1",
    L.targetWord(stM) === stM.words[0] && L.targetWord(stM, 0.1) === null);
  /* y=0.05 < visY 0.056 nên KHÔNG phải mục tiêu với visY() — kiểm thật: */
  check("minY: từ y=0.05 không phải mục tiêu với visY()=0.056",
    L.targetWord(stM, 0.056) === null);
  const stM2 = L.createState([{ w: "apple", vi: "quả táo", type: "apple" }], "test");
  stM2.words[0].y = 0.10; stM2.words[0].speed = 0.08;
  check("minY: từ y=0.10 là mục tiêu với visY()=0.056",
    L.targetWord(stM2, 0.056) === stM2.words[0]);
  const stT1 = L.createState([{ w: "apple", vi: "quả táo", type: "apple" }], "test");
  stT1.words[0].y = 0.05; stT1.words[0].speed = 0.08;
  const rT1 = L.typeLetter(stT1, "a", 1000, 0.1);
  const stT2 = L.createState([{ w: "apple", vi: "quả táo", type: "apple" }], "test");
  stT2.words[0].y = 0.05; stT2.words[0].speed = 0.08;
  const rT2 = L.typeLetter(stT2, "a", 1000);
  check("minY: typeLetter từ y=0.05 bị chặn với minY=0.1, gõ được với minY mặc định",
    rT1.ok === false && rT1.wrong === true && rT2.ok === true && stT2.words[0].progress === 1);
  const stL1 = L.createState([{ w: "apple", vi: "quả táo", type: "apple" }], "test");
  stL1.words[0].y = 0.05;
  L.lockWord(stL1, 0, 0.1);
  const stL2 = L.createState([{ w: "apple", vi: "quả táo", type: "apple" }], "test");
  stL2.words[0].y = 0.05;
  L.lockWord(stL2, 0);
  check("minY: lockWord từ y=0.05 không khóa với minY=0.1, khóa được với minY mặc định",
    stL1.active === null && stL2.active === 0);
  check("tĩnh: code live truyền visY() vào mọi chỗ đọc từ mục tiêu (frame + kb + gõ + khóa)",
    (g71GoSrc.match(/LOGIC\.targetWord\(st, visY\(\)\)/g) || []).length >= 4
    && g71GoSrc.indexOf("LOGIC.typeLetter(st, ch, Date.now(), visY())") >= 0
    && g71GoSrc.indexOf("LOGIC.lockWord(st, best, visY())") >= 0
    && g71GoSrc.indexOf("st.canvasW = cv.width; st.canvasH = cv.height;") >= 0);
  check("tĩnh: viên chỉ vẽ khi hiện trọn (py < halfH thì bỏ, halfH 28/18)",
    g71GoSrc.indexOf("var halfH = twoLine ? 28 : 18;") >= 0
    && g71GoSrc.indexOf("if (py < halfH || py > H + 30) return;") >= 0);
}

/* ---- (D0) Rồng Lửa tĩnh: khách mới mở Vùng 1 ---- */
{
  const RL = w.G71RongLua.logic;
  check("hasAnyCleared: chưa thắng ải nào -> false; đã thắng 1 ải -> true; cleared rỗng -> false",
    RL.hasAnyCleared({ progress: { "1": { unlocked: 1, cleared: {} } } }) === false
    && RL.hasAnyCleared({ progress: { "1": { unlocked: 2, cleared: { "1": true } } } }) === true
    && RL.hasAnyCleared({}) === false && RL.hasAnyCleared(null) === false);
  check("tĩnh: start() mở Vùng 1 khi chưa thắng ải nào, giữ vùng xa nhất khi đã thắng",
    g71RlSrc.indexOf("curRegion = hasAnyCleared(RL) ? Math.min(RL.region, 5) : 1;") >= 0);
}

/* ---- (A2) Đấu Bài DOM thật: viền theo hệ + grid + bo 20px ---- */
(async function () {
  w.eval("state.track='en'; state.trackChosen = true; state.xp = 100;");
  w.eval("state.dauBai = undefined;");
  w.eval("go('games')");
  await sleep(30);
  q(w, '[data-g71game="daubai"]').click();
  await sleep(30);
  const DB = w.G71DauBai;
  let dbg = DB.debug();
  const EL = w.G71DauBai.logic.elements;
  function borderHex(el) {
    const s = el.getAttribute("style") || "";
    const m = s.match(/border:\s*2px solid\s*(#[0-9A-Fa-f]{6})/);
    return m ? m[1].toUpperCase() : null;
  }
  check("Đấu Bài: màn chọn bộ đủ 12 lá, khung lá là grid auto-fill minmax(150px,1fr)",
    dbg.mode === "deck" && qa(w, "#dbDeck [data-db-deck-card]").length === 12
    && qa(w, "#dbDeck div").some(function (el) {
      return el.style.display === "grid" && (el.style.gridTemplateColumns || "").indexOf("minmax(150px,1fr)") >= 0;
    }));
  check("Đấu Bài màn chọn bộ: viền mỗi lá ĐÚNG màu hệ của lá đó (so với db.cards)",
    (function () {
      const cards = qa(w, "#dbDeck [data-db-deck-card]");
      if (cards.length !== 12) return false;
      return cards.every(function (el) {
        const key = el.getAttribute("data-db-deck-card");
        const c = dbg.db.cards[key];
        if (!c) return false;
        const exp = (EL[c.el] || EL.fire).color.toUpperCase();
        return borderHex(el) === exp;
      });
    })());
  check("Đấu Bài màn chọn bộ: mọi lá bo 20px, không flex:1 1 150px",
    qa(w, "#dbDeck [data-db-deck-card]").every(function (el) {
      return el.style.borderRadius === "20px" && (el.getAttribute("style") || "").indexOf("flex:1 1 150px") < 0;
    }));
  /* Vào trận: tay bài 3 lá, khung tay cũng grid, viền theo hệ. */
  q(w, "#dbStart").click();
  await sleep(30);
  dbg = DB.debug();
  const m0 = dbg.match;
  check("Đấu Bài trận: khung tay bài là grid auto-fill minmax(150px,1fr)",
    dbg.mode === "battle" && qa(w, "#dbArena [data-db-card]").length === 3
    && qa(w, "#dbArena div").some(function (el) {
      return el.style.display === "grid" && (el.style.gridTemplateColumns || "").indexOf("minmax(150px,1fr)") >= 0;
    }));
  check("Đấu Bài trận: viền mỗi lá ở tay ĐÚNG màu hệ của lá đó (so với match.pHand)",
    (function () {
      const cards = qa(w, "#dbArena [data-db-card]");
      if (cards.length !== m0.pHand.length) return false;
      return cards.every(function (el, i) {
        const exp = (EL[m0.pHand[i].el] || EL.fire).color.toUpperCase();
        return borderHex(el) === exp;
      });
    })());
  check("Đấu Bài trận: lá ở tay bo 20px, chữ có overflow-wrap (không cắt mép)",
    qa(w, "#dbArena [data-db-card]").every(function (el) {
      return el.style.borderRadius === "20px" && (el.innerHTML || "").indexOf("overflow-wrap:break-word") >= 0;
    }));
  q(w, "#g71Exit").click();
  await sleep(20);

  /* ---- (B) Bắn Bong Bóng: bong bóng trọn màn + súng rõ (ctx ghi lại) ---- */
  const fullLabels = [];
  const origDrawFitText = w.G71.drawFitText;
  w.G71.drawFitText = function (ctx, text) {
    fullLabels.push(String(text));
    return origDrawFitText.apply(this, arguments);
  };
  const arcs = [], strokes = [], fills = [], fillTexts = [];
  let curPath = [];
  const fakeCtx = {
    canvas: null, fillStyle: "", strokeStyle: "", lineWidth: 1, font: "", textAlign: "", textBaseline: "", globalAlpha: 1, lineCap: "", lineJoin: "",
    save() {}, restore() {}, clearRect() {}, fillRect() {}, beginPath() { curPath = []; }, closePath() {},
    moveTo(x, y) { curPath.push({ x: x, y: y }); },
    lineTo(x, y) { curPath.push({ x: x, y: y }); },
    quadraticCurveTo() {}, arcTo() {},
    arc(x, y, r) { curPath.push({ x: x, y: y, r: r, arc: true }); arcs.push({ x: x, y: y, r: r }); },
    ellipse() {}, fill() { fills.push({ style: this.fillStyle, pts: curPath.slice() }); },
    stroke() { strokes.push({ style: this.strokeStyle, w: this.lineWidth, pts: curPath.slice() }); },
    translate() {}, scale() {}, rotate() {}, setLineDash() {}, drawImage() {},
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    measureText(t) { return { width: String(t).length * 9 }; },
    fillText(t) { fillTexts.push(String(t)); },
    strokeText() {}
  };
  w.HTMLCanvasElement.prototype.getContext = function () { return fakeCtx; };
  w.eval("state.track='en'; state.trackChosen = true;");
  w.G71BanBongBong.start();
  await sleep(600);
  const cvEl = q(w, "#g71Canvas");
  const BW = cvEl ? cvEl.width : 300, BH = cvEl ? cvEl.height : 150;
  const bigArcs = arcs.filter(function (a) { return a.r >= 24; });
  const outArcs = bigArcs.filter(function (a) {
    return a.x - a.r < 0 || a.x + a.r > BW || a.y - a.r < 0 || a.y + a.r > BH;
  });
  check("Bắn Bong Bóng: mọi bong bóng (cung r>=24) luôn TRỌN trong màn suốt 600ms",
    bigArcs.length >= 4 && outArcs.length === 0,
    "W=" + BW + " H=" + BH + " arcs=" + bigArcs.length + " out=" + JSON.stringify(outArcs.slice(0, 3)));
  check("Bắn Bong Bóng: súng có nòng chàm đậm dày 17px + đầu nòng hổ phách dày 17px (v105c: dày hơn + cổ súng)",
    strokes.some(function (s) { return s.style === "#1E1B4B" && s.w === 17; })
    && strokes.some(function (s) { return s.style === "#F59E0B" && s.w === 17; }),
    "strokes=" + JSON.stringify(strokes.slice(0, 8).map(function (s) { return [s.style, s.w]; })));
  check("Bắn Bong Bóng: súng có bệ hình thang chàm đậm chạm tới cát (y >= H-10, 4 điểm, dưới rộng hơn trên)",
    fills.some(function (f) {
      if (f.style !== "#1E1B4B" || !f.pts || f.pts.length !== 4) return false;
      const ys = f.pts.map(function (p) { return p.y; }), xs = f.pts.map(function (p) { return p.x; });
      const maxY = Math.max.apply(null, ys), minY = Math.min.apply(null, ys);
      const topW = Math.max.apply(null, f.pts.filter(function (p) { return p.y === minY; }).map(function (p) { return p.x; }))
        - Math.min.apply(null, f.pts.filter(function (p) { return p.y === minY; }).map(function (p) { return p.x; }));
      const botW = Math.max.apply(null, f.pts.filter(function (p) { return p.y === maxY; }).map(function (p) { return p.x; }))
        - Math.min.apply(null, f.pts.filter(function (p) { return p.y === maxY; }).map(function (p) { return p.x; }));
      return maxY >= BH - 10 && (maxY - minY) >= 40 && botW > topW;
    }), "H=" + BH);
  const exitBtn = q(w, "#g71Exit");
  if (exitBtn) exitBtn.click();
  await sleep(20);

  /* ---- (B3) "bánh mì" có dấu: ép kho loanword cho Bắn Bong Bóng ---- */
  /* start() chốt rounds.length >= 11 (chưa đủ từ thì thoát) nên ép
     kho phải trả đủ 11 vòng loanword giống nhau. */
  const origBuildRounds = w.G71.buildRounds;
  w.G71.buildRounds = function () {
    const rd = { vi: "bánh mì", correct: "banh mi",
      options: ["banh mi", "apple", "book", "water"],
      disp: { "banh mi": "bánh mì", "apple": "apple", "book": "book", "water": "water" } };
    const out = [];
    for (let i = 0; i < 11; i++) out.push(rd);
    return out;
  };
  fullLabels.length = 0;
  w.eval("state.track='en'; state.trackChosen = true;");
  w.G71BanBongBong.start();
  await sleep(500);
  const bbLabels = [...new Set(fullLabels)];
  check("Bắn Bong Bóng ép loanword: bong bóng hiện 'bánh mì' có dấu, không hiện 'banh mi'",
    bbLabels.indexOf("bánh mì") >= 0 && bbLabels.indexOf("banh mi") < 0,
    "labels=" + bbLabels.join(", "));
  w.G71.buildRounds = origBuildRounds;
  const exitBtn2 = q(w, "#g71Exit");
  if (exitBtn2) exitBtn2.click();
  await sleep(20);

  /* ---- (C1) Luyện Gõ live: viên không kẹp HUD + "bánh mì" ---- */
  const origRr = w.G71.rr;
  const rrLog = [];
  w.G71.rr = function (ctx, x, y, w2, h, r) {
    rrLog.push({ x: x, y: y, w: w2, h: h });
    return origRr.apply(this, arguments);
  };
  const origPick = w.G71.pickTypingWords;
  w.G71.pickTypingWords = function () {
    return { theme: "test", words: [
      { w: "scientist", vi: "nhà khoa học", type: "scientist" },
      { w: "apologise", vi: "xin lỗi", type: "apologise" }] };
  };
  w.eval("state.track='en'; state.trackChosen = true;");
  w.eval("go('games')");
  await sleep(30);
  q(w, '[data-g71game="go"]').click();
  await sleep(100);
  const stGo = w.G71LuyenGo._st;
  const cvGo = q(w, "#g71Canvas");
  const GH = cvGo ? cvGo.height : 150;
  stGo.words[0].x = 0.5; stGo.words[0].y = 0.02; /* viên mới, tâm chỉ cách mép 3px */
  stGo.words[1].x = 0.5; stGo.words[1].y = 0.50; /* viên đã vào màn */
  rrLog.length = 0;
  await sleep(150);
  const pillRr = rrLog.filter(function (r) { return r.h === 34 || r.h === 54; });
  check("Luyện Gõ live: không viên nào vẽ kẹp mép trên (mọi viên rr đều y >= 0)",
    pillRr.length > 0 && pillRr.every(function (r) { return r.y >= 0; }),
    "H=" + GH + " rr=" + JSON.stringify(pillRr.slice(0, 6)));
  check("Luyện Gõ live: viên đã vào màn (y=0.5) vẫn vẽ đủ (rr 34px quanh y=" + Math.round(0.5 * GH - 18) + ")",
    pillRr.some(function (r) { return r.h === 34 && r.y >= 0.5 * GH - 23 && r.y <= 0.5 * GH - 13; }),
    "rr=" + JSON.stringify(pillRr.slice(0, 6)));
  const exitBtn3 = q(w, "#g71Exit");
  if (exitBtn3) exitBtn3.click();
  await sleep(20);

  /* ---- (C2) "bánh mì" có dấu: ép kho loanword cho Luyện Gõ ---- */
  w.G71.pickTypingWords = function () {
    return { theme: "test", words: [{ w: "banh mi", vi: "bánh mì", type: "banh mi" }] };
  };
  fillTexts.length = 0;
  w.eval("state.track='en'; state.trackChosen = true;");
  w.eval("go('games')");
  await sleep(30);
  q(w, '[data-g71game="go"]').click();
  await sleep(100);
  const stLoan = w.G71LuyenGo._st;
  stLoan.words[0].x = 0.5; stLoan.words[0].y = 0.50;
  fillTexts.length = 0;
  await sleep(150);
  check("Luyện Gõ ép loanword: viên hiện 'bánh mì' có dấu, không hiện 'banh mi'",
    fillTexts.some(function (t) { return t === "bánh mì"; })
    && !fillTexts.some(function (t) { return t === "banh mi"; }),
    "fillTexts=" + [...new Set(fillTexts)].join(" | "));
  check("Luyện Gõ ép loanword: chuỗi gõ vẫn là Latin 'banh mi' (gõ 'b' ăn)",
    (function () {
      const L = w.G71LuyenGo.logic;
      const st = L.createState([{ w: "banh mi", vi: "bánh mì", type: "banh mi" }], "test");
      st.words[0].y = 0.5;
      const r = L.typeLetter(st, "b", 1000);
      return r.ok === true && st.words[0].progress === 1;
    })());
  w.G71.pickTypingWords = origPick;
  w.G71.rr = origRr;
  const exitBtn4 = q(w, "#g71Exit");
  if (exitBtn4) exitBtn4.click();
  await sleep(20);

  /* ---- (D) Rồng Lửa: khách mới mở Vùng 1, khách cũ mở vùng đã thắng ---- */
  w.eval("state.track='en'; state.trackChosen = true; state.xp = 150; state.rongLua = undefined;");
  w.eval("go('games')");
  await sleep(30);
  q(w, '[data-g71game="ronglua"]').click();
  await sleep(30);
  const h3new = (q(w, "#rlMap h3") || {}).textContent || "";
  check("Rồng Lửa khách mới (XP 150 đủ mở Vùng 2, chưa thắng ải nào): mở bản đồ ở Vùng 1 Rừng Xanh",
    h3new.indexOf("Rừng Xanh") >= 0 && h3new.indexOf("Vùng 1") >= 0, "h3=" + h3new);
  q(w, "#g71Exit").click();
  await sleep(20);
  w.eval("state.rongLua = { gold: 0, shield: 0, dict: {}, region: 2, progress: { '1': { unlocked: 10, cleared: { '1': true } } } };");
  w.eval("go('games')");
  await sleep(30);
  q(w, '[data-g71game="ronglua"]').click();
  await sleep(30);
  const h3old = (q(w, "#rlMap h3") || {}).textContent || "";
  check("Rồng Lửa khách cũ (đã thắng ải 1 Vùng 1): mở bản đồ ở Vùng 2 Làng Chài",
    h3old.indexOf("Làng Chài") >= 0 && h3old.indexOf("Vùng 2") >= 0, "h3=" + h3old);
  q(w, "#g71Exit").click();
  await sleep(20);

  console.log("TONG GAMES POLISH v105b: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})().catch(function (e) {
  console.log("FAIL probe crash :: " + (e && e.stack || e));
  process.exit(1);
});
