/* Probe S12 — Rồng Bay Trên Mây: MỌI chữ hiện ĐỦ trên màn dọc (v113 S12).
   Assert theo THIẾT KẾ (ảnh điện thoại thật của Bùi 06:14 08/11), không suy
   từ code vừa viết:
   (a) HUD nghĩa hiện ĐỦ, không "…" — nghĩa dài (>= 25 ký tự) hiện nguyên
       vẹn, khớp đúng 1 vi trong kho thật; span nghĩa không còn ellipsis.
   (b) Pill chủ đề 1 dòng duy nhất, rộng vừa chữ thật, không chui xuống
       dưới cụm vật phẩm; kể cả nhãn dài nhất trong kho + " · ⚡×2".
   (c) Mây làn dưới hiện TRỌN trong canvas 390px: mép dưới mây (bóng mờ /
       viền vàng) <= chiều cao canvas, lề dưới >= 100px.
   (d) Từ mục tiêu TO hơn + NÉT hơn, nổi bật nhất màn: đúng 1 mây/vòng vẽ
       từ mục tiêu ở cỡ >= 22px và có halo (strokeText), các mây khác 18px.
   (e) Bất biến giữ nguyên: luật Rồng Bay (đúng +10, 10 vòng, 3 tim, mây
       vàng +30), dòng cổng nguyên văn x3, dòng band x3, "Sang bước gõ" x7.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_s12_rongbay.js
   tại ~/workspace/ielts-rebuild/
   GIỚI HẠN: jsdom không vẽ pixel canvas thật nên probe stub ctx 2d, ghi
   lại các lệnh vẽ (fillText: chữ + font + tọa độ; ellipse: tâm + bán kính)
   rồi khẳng định hình học lệnh vẽ. Đo pixel thật vẫn cần Bùi kiểm bằng
   mắt trên điện thoại thật (đã đo thêm bằng chrome-headless-shell ở
   390x844 và 360x800 — xem báo cáo S12). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const rbSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_rong_bay.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_dau_bai.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0;
function check(name, cond, detail) {
  if (cond) { pass++; console.log("PASS " + name + (detail ? " | " + detail : "")); }
  else { fail++; console.log("FAIL " + name + (detail ? " | " + detail : "")); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function countIn(hay, needle) { return hay.split(needle).length - 1; }

/* Stub ctx 2d ghi lại lệnh vẽ. measureText phụ thuộc cỡ chữ hiện tại
   (0.5em/ký tự — khớp đo thật trên Chrome: "Chủ đề: Quản lý dự án"
   22 ký tự = 154.25px ở 14px/700, tức 0.50em/ký tự). */
function makeStubCtx() {
  const calls = [];
  const props = { fillStyle: "", strokeStyle: "", globalAlpha: 1, lineWidth: 1,
    font: "", textAlign: "left", lineCap: "butt", lineJoin: "miter",
    shadowColor: "", shadowBlur: 0 };
  function fontSize() {
    const m = /(\d+(?:\.\d+)?)px/.exec(props.font || "");
    return m ? parseFloat(m[1]) : 10;
  }
  function grad() { return { stops: [], addColorStop: function (o, c) { this.stops.push([o, c]); } }; }
  const ctx = new Proxy({}, {
    get: function (t, p) {
      if (p === "calls") return calls;
      if (typeof p === "string" && Object.prototype.hasOwnProperty.call(props, p)) return props[p];
      if (p === "measureText") return function (s) { return { width: String(s).length * fontSize() * 0.5 }; };
      if (p === "createLinearGradient" || p === "createRadialGradient") return grad;
      if (p === "fillText") return function (text, x, y) { calls.push({ op: "fillText", text: String(text), x: x, y: y, font: props.font, size: fontSize() }); };
      if (p === "strokeText") return function (text, x, y) { calls.push({ op: "strokeText", text: String(text), x: x, y: y, font: props.font, size: fontSize() }); };
      if (p === "ellipse") return function (x, y, rx, ry) { calls.push({ op: "ellipse", x: x, y: y, rx: rx, ry: ry }); };
      if (p === "arc") return function (x, y, r) { calls.push({ op: "ellipse", x: x, y: y, rx: r, ry: r }); };
      if (p === "clearRect") return function () { calls.push({ op: "clearRect" }); };
      if (typeof p === "string") return function () {};
      return undefined;
    },
    set: function (t, p, v) { props[p] = v; return true; }
  });
  return ctx;
}
function makeDom() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  const stub = makeStubCtx();
  w.HTMLCanvasElement.prototype.getContext = function (kind) { return kind === "2d" ? stub : null; };
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  let evalErr = "";
  try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
  catch (e) { evalErr = e.message; }
  if (!evalErr) {
    try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.track='en'; render();"); }
    catch (e) { evalErr = e.message; }
  }
  return { dom: dom, w: w, evalErr: evalErr, stub: stub };
}
function q(w, sel) { return w.document.querySelector(sel); }

(async function () {
  const W = 390, H = 772; /* canvas màn dọc 390px: viewport 844 - header ~40 - HUD ~32 */
  const { w, evalErr, stub } = makeDom();
  check("app + g71 nạp được (eval sạch)", !evalErr, evalErr);
  check("G71RongBay.start tồn tại", typeof w.G71RongBay === "object" && typeof w.G71RongBay.start === "function");
  if (evalErr) { console.log("FAIL " + pass + " PASS, " + fail + " FAIL"); process.exit(1); }

  /* Kho thật để đối chiếu nghĩa/từ (qua API kho của game — CONTENT là
     const trong eval nên probe không đọc trực tiếp được). */
  const pool = w.G71.pool();
  const viSet = {}, wSet = {};
  const themes = [];
  pool.forEach(function (c) {
    if (c && c.theme) themes.push(String(c.theme));
    if (c && c.w) wSet[String(c.w)] = true;
    if (c && c.vi) viSet[String(c.vi)] = true;
  });
  function themeShort(theme) { return String(theme || "").split(" - ")[0]; }

  /* ---- 0. Thiết kế ghi trong source (không suy từ code mới) ---- */
  check("thiết kế: làn siết [0.20, 0.48, 0.72] (không còn 0.78)",
    /laneYs = \[H \* 0\.20, H \* 0\.48, H \* 0\.72\]/.test(rbSrc) && rbSrc.indexOf("H * 0.78") < 0);
  check("thiết kế: HUD nghĩa không còn ellipsis/nowrap",
    rbSrc.indexOf("text-overflow:ellipsis") < 0 && /white-space:normal/.test(rbSrc));
  check("thiết kế: pill vẽ 1 dòng (maxLines 1)",
    /drawFitText\(ctx, label, 8 \+ pillW \/ 2, 21, pillW - 16, 14, 9, 1, "700"\)/.test(rbSrc));
  check("thiết kế: pill rộng đo theo chữ thật (measureText), chừa 160px cho cụm vật phẩm",
    /pillW = Math\.min\(Math\.ceil\(ctx\.measureText\(label\)\.width\) \+ 20, W - 160\)/.test(rbSrc));
  check("thiết kế: từ mục tiêu 24px/800 + halo trắng",
    /drawFitText\(ctx, c\.disp \|\| c\.word, cx, cy, cg\.hw \* 2 - 24, 24, 13, 2, "800", "#FFFFFF"\)/.test(rbSrc));

  /* ---- (a) HUD nghĩa: quay nhiều ván tới khi gặp nghĩa dài, rồi đối chiếu ---- */
  let bestMeaning = "";
  for (let attempt = 0; attempt < 40; attempt++) {
    try { w.G71RongBay.start(); } catch (e) { check("start() ván " + attempt + " không lỗi", false, e.message); break; }
    const cv = q(w, "#g71Canvas");
    if (cv) { cv.width = W; cv.height = H; }
    const hud = q(w, "#g71Hud");
    const span = hud ? Array.from(hud.querySelectorAll("span")).find(function (s) { return s.textContent.indexOf("Nghĩa:") === 0; }) : null;
    if (span) {
      const meaning = span.textContent.replace(/^Nghĩa:\s*/, "");
      if (meaning.length > bestMeaning.length) bestMeaning = meaning;
      if (meaning.indexOf("…") >= 0) { check("HUD: không có dấu … ở ván " + attempt, false, span.textContent); }
      if (bestMeaning.length >= 30) break;
    }
    await sleep(10);
  }
  const hud = q(w, "#g71Hud");
  const span = hud ? Array.from(hud.querySelectorAll("span")).find(function (s) { return s.textContent.indexOf("Nghĩa:") === 0; }) : null;
  check("HUD (a1): nghĩa dài nhất gặp được >= 25 ký tự (đủ dài để cắt nếu còn ellipsis)",
    bestMeaning.length >= 25, "dài nhất=" + bestMeaning.length + " :: " + JSON.stringify(bestMeaning));
  check("HUD (a2): nghĩa dài hiện NGUYÊN VẸN, khớp đúng 1 vi trong kho thật (không cắt giữa từ)",
    bestMeaning.length >= 25 && !!viSet[bestMeaning], JSON.stringify(bestMeaning));
  check("HUD (a3): span nghĩa hiện tại không có dấu …",
    !!span && span.textContent.indexOf("…") < 0, span ? span.textContent : "không có span");
  check("HUD (a4): span nghĩa cho xuống dòng (white-space:normal), không ellipsis",
    !!span && /white-space:\s*normal/.test(span.getAttribute("style") || "") && (span.getAttribute("style") || "").indexOf("ellipsis") < 0,
    span ? span.getAttribute("style") : "không có span");

  /* ---- Chạy khung hình thật để ghi lệnh vẽ ---- */
  stub.calls.length = 0;
  await sleep(1600);
  const calls = stub.calls.slice();
  /* Tách khung theo clearRect (mỗi frame vẽ 1 lần). */
  const frames = [[]];
  calls.forEach(function (c) { if (c.op === "clearRect") frames.push([]); else frames[frames.length - 1].push(c); });
  const liveFrames = frames.filter(function (f) { return f.length > 0; });
  check("render: có khung hình canvas ghi được (stub ctx)", liveFrames.length >= 1, "frames=" + liveFrames.length + " calls=" + calls.length);
  const cg = w.G71.cloudGeom(W, H);
  const laneYs = [H * 0.20, H * 0.48, H * 0.72];
  function nearLane(y) {
    for (let i = 0; i < 3; i++) if (y >= laneYs[i] - 12 && y <= laneYs[i] + 40) return i;
    return -1;
  }
  /* Chữ trên mây = fillText gần tâm làn, cỡ >= 18 (mây từ 18px, mục tiêu
     24px; ★/pill/banner nằm ngoài cửa sổ làn hoặc cỡ nhỏ hơn). Không lọc
     theo kho từ vì từ mục tiêu dài có thể ngắt 2 dòng (mỗi dòng là mảnh). */
  function isCloudText(c) { return c.op === "fillText" && nearLane(c.y) >= 0 && c.size >= 18; }

  /* ---- (b) Pill chủ đề ---- */
  let pillOk = 0, pillBad = 0, pillDetail = "";
  liveFrames.forEach(function (f) {
    const pills = f.filter(function (c) { return c.op === "fillText" && c.text.indexOf("Chủ đề:") === 0; });
    if (!pills.length) return;
    if (pills.length === 1 && pills[0].text.indexOf("…") < 0) {
      const cx = pills[0].x;
      const pillW = 2 * (cx - 8);
      const textW = pills[0].text.length * pills[0].size * 0.5;
      if (textW <= pillW - 16 + 0.01 && pillW <= W - 160 + 0.01) { pillOk++; pillDetail = pills[0].text + " | pillW=" + pillW.toFixed(1) + " textW=" + textW.toFixed(1) + " size=" + pills[0].size; }
      else { pillBad++; pillDetail = "vượt: " + pills[0].text + " pillW=" + pillW.toFixed(1) + " textW=" + textW.toFixed(1); }
    } else { pillBad++; pillDetail = "số dòng=" + pills.length + " :: " + JSON.stringify(pills.map(function (p) { return p.text; })); }
  });
  check("pill (b1): mỗi khung đúng 1 dòng, không …, rộng vừa chữ (textW <= pillW-16)",
    pillOk >= 1 && pillBad === 0, pillDetail + " | khung đạt=" + pillOk + " hỏng=" + pillBad);
  check("pill (b2): pill không chui xuống dưới cụm vật phẩm (pillW <= W-160)",
    pillOk >= 1 && pillBad === 0, pillDetail);
  /* Trường hợp xấu nhất: MỌI theme trong kho + " · ⚡×2" ở vòng tốc độ,
     qua đúng chuỗi rút gọn của game (bỏ hậu tố tốc độ, rồi bỏ phụ đề sau
     ": ") — nhãn nào cũng phải 1 dòng, không …, ở cỡ >= 9px. */
  function pillLabelFor(theme, speed) {
    const full = "Chủ đề: " + themeShort(theme) + (speed ? " · ⚡×2" : "");
    let pw = Math.min(Math.ceil(full.length * 14 * 0.5) + 20, W - 160);
    if (pw < 80) pw = 80;
    function fits(txt, size) { return txt.length * size * 0.5 <= pw - 16; }
    if (!fits(full, 9)) {
      const short = "Chủ đề: " + themeShort(theme);
      if (fits(short, 9)) return { label: short, pillW: pw, step: 1 };
      const head = "Chủ đề: " + themeShort(theme).split(": ")[0];
      if (fits(head, 9)) return { label: head, pillW: pw, step: 2 };
    }
    return { label: full, pillW: pw, step: 0 };
  }
  let worstBad = 0, worstDetail = "", fallbackCount = 0, worstLabel = "";
  themes.forEach(function (t) {
    const r = pillLabelFor(t, true);
    if (r.step > 0) fallbackCount++;
    if (r.label.length > worstLabel.length) worstLabel = r.label;
    const stub2 = makeStubCtx();
    const res = w.G71.drawFitText(stub2, r.label, 8 + r.pillW / 2, 21, r.pillW - 16, 14, 9, 1, "700");
    if (res.lines.length !== 1 || res.lines[0].indexOf("…") >= 0 || res.size < 9) {
      worstBad++;
      worstDetail = JSON.stringify(t) + " -> " + JSON.stringify(r.label) + " size=" + res.size + " lines=" + JSON.stringify(res.lines);
    }
  });
  check("pill (b3): mọi theme trong kho + ⚡×2 đều 1 dòng, không …, cỡ >= 9px (đo bằng drawFitText thật)",
    worstBad === 0,
    worstDetail + " | theme cần rút gọn=" + fallbackCount + "/" + themes.length + " | nhãn dài nhất còn lại=" + JSON.stringify(worstLabel));

  /* ---- (c) Mây làn dưới hiện trọn ---- */
  const lane3 = laneYs[2];
  let bandCount = 0, maxBottom = -1, maxBottomDetail = "";
  calls.forEach(function (c) {
    if (c.op === "ellipse" && c.y >= lane3 - 5 && c.y <= lane3 + cg.hh + 10) {
      bandCount++;
      const b = c.y + c.ry;
      if (b > maxBottom) { maxBottom = b; maxBottomDetail = "ellipse y=" + c.y.toFixed(1) + " ry=" + c.ry.toFixed(1); }
    }
  });
  check("mây (c1): có lệnh vẽ mây ở làn dưới (không phải kiểm rỗng)",
    bandCount >= 4, "ellipse trong dải làn dưới=" + bandCount);
  check("mây (c2): mép dưới mây làn dưới <= chiều cao canvas (không cắt)",
    bandCount >= 4 && maxBottom <= H, "mép dưới=" + maxBottom.toFixed(1) + " / H=" + H + " (" + maxBottomDetail + ")");
  check("mây (c3): lề dưới >= 100px (dự phòng mép màn hình thật)",
    bandCount >= 4 && (H - maxBottom) >= 100, "lề dưới=" + (H - maxBottom).toFixed(1) + "px");
  let wordBottomOk = true, wordBottomDetail = "";
  calls.forEach(function (c) {
    if (isCloudText(c) && nearLane(c.y) === 2) {
      const b = c.y + c.size * 0.5;
      if (b > H - 100) { wordBottomOk = false; wordBottomDetail = c.text + " bottom=" + b.toFixed(1); }
      else if (!wordBottomDetail) wordBottomDetail = c.text + " y=" + c.y.toFixed(1) + " size=" + c.size;
    }
  });
  check("mây (c4): chữ trên mây làn dưới nằm gọn trong canvas (đáy chữ <= H-100)",
    wordBottomOk && !!wordBottomDetail, wordBottomDetail);

  /* ---- (d) Từ mục tiêu TO + NÉT nhất ---- */
  let targetOk = 0, targetBad = 0, targetDetail = "";
  liveFrames.forEach(function (f) {
    const words = f.filter(isCloudText);
    if (!words.length) return;
    const big = words.filter(function (c) { return c.size >= 22; });
    /* Từ dài ngắt 2 dòng: các dòng cùng 1 mây có cùng x (tâm mây). */
    const bigXs = Array.from(new Set(big.map(function (c) { return c.x; })));
    const othersSmall = words.every(function (c) { return c.size >= 22 ? bigXs.indexOf(c.x) >= 0 : c.size <= 18; });
    if (bigXs.length !== 1) { targetBad++; targetDetail = "số mây >=22px=" + bigXs.length + " :: " + JSON.stringify(words.map(function (c) { return c.text + "@" + c.size; })); return; }
    const halo = f.some(function (c) { return c.op === "strokeText" && c.x === bigXs[0]; });
    if (halo && othersSmall) { targetOk++; targetDetail = "từ mục tiêu @" + big[0].size + "px + halo (x=" + bigXs[0].toFixed(1) + "); các mây khác 18px"; }
    else { targetBad++; targetDetail = "halo=" + halo + " othersSmall=" + othersSmall + " :: " + JSON.stringify(words.map(function (c) { return c.text + "@" + c.size; })); }
  });
  check("mục tiêu (d1): đúng 1 mây/vòng vẽ từ mục tiêu >= 22px, có halo, các mây khác <= 18px",
    targetOk >= 1 && targetBad === 0, targetDetail + " | khung đạt=" + targetOk + " hỏng=" + targetBad);
  /* Từ to đó phải đúng là từ khớp nghĩa đang hiện trên HUD. */
  let targetIsCorrect = false, targetWord = "";
  liveFrames.forEach(function (f) {
    const big = f.filter(function (c) { return isCloudText(c) && c.size >= 22; });
    if (!big.length) return;
    const byX = {};
    big.forEach(function (c) { (byX[c.x] = byX[c.x] || []).push(c); });
    Object.keys(byX).forEach(function (x) {
      const lines = byX[x].slice().sort(function (a, b) { return a.y - b.y; }).map(function (c) { return c.text; });
      const joined = lines.join(" ");
      if (!targetWord) targetWord = joined;
    });
  });
  if (targetWord) {
    const meaningNow = span ? span.textContent.replace(/^Nghĩa:\s*/, "") : "";
    const cands = [];
    pool.forEach(function (c) { if (c && c.vi === meaningNow) cands.push(String(c.w)); });
    targetIsCorrect = cands.indexOf(targetWord) >= 0;
    check("mục tiêu (d2): từ to nhất đúng là từ khớp nghĩa trên HUD",
      targetIsCorrect, "từ to=" + JSON.stringify(targetWord) + " | nghĩa HUD=" + JSON.stringify(meaningNow) + " | ứng viên=" + JSON.stringify(cands.slice(0, 5)));
  } else {
    check("mục tiêu (d2): từ to nhất đúng là từ khớp nghĩa trên HUD", false, "không tìm thấy từ >=22px");
  }

  /* ---- (e) Bất biến: luật game + dòng chốt ---- */
  const R = w.G71RongBay.logic;
  function mkRounds(n) { const out = []; for (let i = 0; i < n; i++) out.push({ vi: "nghĩa " + i, correct: "w" + i, options: ["w" + i, "x" + i, "y" + i] }); return out; }
  const st = R.createState(mkRounds(2));
  const r1 = R.pick(st, 0);
  check("luật (e1): đúng lần đầu +10, sang vòng 2", r1.correct === true && r1.points === 10 && st.score === 10 && st.round === 1);
  const stG = R.createState(mkRounds(1)); stG.goldenLane = [0];
  const rg = R.pick(stG, 0);
  check("luật (e2): mây vàng +30", rg.golden === true && rg.points === 30);
  check("luật (e3): 10 vòng, 3 tim lúc đầu", R.createState(mkRounds(10)).hearts === 3 && R.createState(mkRounds(10)).rounds.length === 10);
  check("bất biến (e4): dòng cổng nguyên văn còn 3",
    countIn(htmlSrc, "Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó.") === 3);
  check("bất biến (e5): dòng band còn 3",
    countIn(htmlSrc, "Band ước lượng, chỉ để tham khảo") === 3);
  check("bất biến (e6): 'Sang bước gõ' còn 7",
    countIn(htmlSrc, "Sang bước gõ") === 7);
  check("bất biến (e7): comment ghi rõ luật v74 bị ghi đè theo lệnh Bùi v113",
    rbSrc.indexOf("GHI ĐÈ luật HUD 1 dòng v74") >= 0,
    "comment ghi đè còn đó, code cắt đã bỏ");

  console.log("----");
  console.log("S12: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})();
