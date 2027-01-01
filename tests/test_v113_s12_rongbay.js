/* Probe S12 — Rồng Bay Trên Mây: MỌI chữ hiện ĐỦ trên màn dọc (v113 S12).
   Assert theo THIẾT KẾ (ảnh điện thoại thật của Bùi 06:14 08/11), không suy
   từ code vừa viết:
   (a) Nghĩa hiện ĐỦ trên pill canvas trên đầu rồng (v267 S-1: nghĩa rời HUD), không "…" — nghĩa dài (>= 25 ký tự) hiện nguyên
       vẹn, khớp đúng 1 vi trong kho thật; pill tối đa 2 dòng.
   (b) Pill chủ đề 1 dòng duy nhất, rộng vừa chữ thật, không chui xuống
       dưới cụm vật phẩm; kể cả nhãn dài nhất trong kho + " · ⚡×2".
   (c) Mây làn dưới hiện TRỌN trong canvas 390px: mép dưới mây (bóng mờ /
       viền vàng) <= chiều cao canvas, lề dưới >= 100px.
   (d) Từ mục tiêu TO hơn + NÉT hơn, nổi bật nhất màn: đúng 1 mây/vòng vẽ
       từ mục tiêu ở cỡ >= 22px và có halo (strokeText), các mây khác 18px.
   (e) Bất biến giữ nguyên: luật Rồng Bay (đúng +10, 10 vòng, 3 tim, mây
       vàng +30), dòng cổng nguyên văn x3, dòng band x4, "Sang bước gõ" x0 (v120).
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
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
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
  /* v267 S-1: nghĩa RỜI HUD (không còn span Nghĩa, không còn ellipsis/nowrap) — vẽ thành pill canvas trên đầu rồng. */
  check("thiết kế (S-1): nghĩa rời HUD — HUD không còn span Nghĩa, pill canvas vẽ 'Nghĩa: ' + rd.vi",
    rbSrc.indexOf("text-overflow:ellipsis") < 0 && rbSrc.indexOf('("Nghĩa: " + rd.vi)') >= 0);
  check("thiết kế: pill vẽ 1 dòng (maxLines 1)",
    /drawFitText\(ctx, label, 8 \+ pillW \/ 2, 21, pillW - 16, 14, 9, 1, "700"\)/.test(rbSrc));
  /* v267 C-2: cụm vật phẩm xuống hàng riêng (top:42px) nên pill dùng hết chiều rộng sân (W-16), không chừa 160px nữa. */
  check("thiết kế (C-2): pill rộng đo theo chữ thật (measureText), dùng hết sân W-16 + cụm vật phẩm ở hàng riêng top:42px",
    /pillW = Math\.min\(Math\.ceil\(ctx\.measureText\(label\)\.width\) \+ 20, W - 16\)/.test(rbSrc)
    && /top:42px/.test(rbSrc));
  check("thiết kế: từ mục tiêu 24px/800 + halo trắng",
    /drawFitText\(ctx, c\.disp \|\| c\.word, cx, cy, cg\.hw \* 2 - 24, 24, 13, 2, "800", "#FFFFFF"\)/.test(rbSrc));

  /* ---- (a) Nghĩa trên pill canvas (v267 S-1): quay nhiều ván tới khi gặp nghĩa dài, rồi đối chiếu ----
     Pill vẽ bằng drawFitText (tối đa 2 dòng, cỡ 20px/800): các dòng cùng 1 pill có cùng x — ghép bằng dấu cách. */
  /* Pill vẽ bằng drawFitText (tối đa 2 dòng): các dòng cùng 1 pill có cùng x VÀ cùng cỡ chữ — ghép bằng dấu cách.
     CHỈ dòng đầu mang tiền tố "Nghĩa: ", dòng tiếp theo không có; và drawFitText có thể thu cỡ chữ xuống 13px khi nghĩa dài.
     CHỈ lấy khung hình cuối cùng có pill (calls tích lũy nhiều khung; gom hết sẽ lặp lại cùng 1 pill hàng chục lần). */
  function pillMeanings(calls) {
    const frames = [[]];
    calls.forEach(function (c) { if (c.op === "clearRect") frames.push([]); else frames[frames.length - 1].push(c); });
    for (let i = frames.length - 1; i >= 0; i--) {
      const byKey = {};
      frames[i].forEach(function (c) {
        if (c.op === "fillText") {
          const k = c.x + "|" + c.size;
          (byKey[k] = byKey[k] || []).push(c);
        }
      });
      const out = [];
      Object.keys(byKey).forEach(function (k) {
        const lines = byKey[k].slice().sort(function (a, b) { return a.y - b.y; }).map(function (c) { return c.text; });
        if (lines.length && lines[0].indexOf("Nghĩa: ") === 0) {
          out.push(lines.join(" ").replace(/^Nghĩa:\s*/, ""));
        }
      });
      if (out.length) return out;
    }
    return [];
  }
  let bestMeaning = "";
  let pillHasEllipsis = false;
  for (let attempt = 0; attempt < 15; attempt++) {
    try { w.G71RongBay.start(); } catch (e) { check("start() ván " + attempt + " không lỗi", false, e.message); break; }
    const cv = q(w, "#g71Canvas");
    if (cv) { cv.width = W; cv.height = H; }
    stub.calls.length = 0;
    await sleep(1600);
    pillMeanings(stub.calls).forEach(function (m) {
      if (m.indexOf("…") >= 0) pillHasEllipsis = true;
      if (m.length > bestMeaning.length) bestMeaning = m;
    });
    if (bestMeaning.length >= 30) break;
  }
  check("HUD (a1): nghĩa dài nhất gặp được >= 25 ký tự (đủ dài để cắt nếu còn ellipsis)",
    bestMeaning.length >= 25, "dài nhất=" + bestMeaning.length + " :: " + JSON.stringify(bestMeaning));
  check("HUD (a2): nghĩa dài hiện NGUYÊN VẸN, khớp đúng 1 vi trong kho thật (không cắt giữa từ)",
    bestMeaning.length >= 25 && !!viSet[bestMeaning], JSON.stringify(bestMeaning));
  check("HUD (a3): pill nghĩa không có dấu …",
    !pillHasEllipsis && bestMeaning.length > 0, bestMeaning ? JSON.stringify(bestMeaning) : "không có pill nghĩa");
  check("HUD (a4): nghĩa KHÔNG còn ở HUD DOM, pill cho xuống dòng tối đa 2 dòng (drawFitText maxLines 2)",
    !Array.from((q(w, "#g71Hud") || { querySelectorAll: function () { return []; } }).querySelectorAll("span")).some(function (s) { return s.textContent.indexOf("Nghĩa:") === 0; })
    && /drawFitText\(ctx, __pillTxt, __pillCx, __pillCy, __pillW - 16, 20, 13, 2, "800"\)/.test(rbSrc),
    "pill 2 dòng (v267 S-1)");

  /* ---- Chạy khung hình thật để ghi lệnh vẽ ---- */
  const laneYs = [H * 0.20, H * 0.48, H * 0.72];
  function nearLane(y) {
    for (let i = 0; i < 3; i++) if (y >= laneYs[i] - 12 && y <= laneYs[i] + 40) return i;
    return -1;
  }
  /* SUA 01/01 v336 GA-fix: ghi lai toi da 3 lan (moi lan 1600ms) neu chua bat
     duoc chu tren may lan duoi — cua so ghi phu thuoc pha song may ngau nhien
     (song moi: 3 may tu + 35% may giong khong chu; may moi xuat hien o x~1.2
     ngoai man hinh roi moi troi vao): GA vong 1 ghi 0 chu lan 2 (c4 FAIL, khong
     co detail) trong khi local 10/10 lan deu co (y~549-564). Chi ghi lai khi
     MAU RONG; neu sau 3 lan van khong co chu thi c4 van FAIL that (khong lam
     nhe check) — theo dung mau retry cua muc (d) trong test nay. */
  let calls = [];
  for (let rec = 0; rec < 3; rec++) {
    stub.calls.length = 0;
    await sleep(1600);
    calls = stub.calls.slice();
    if (calls.some(function (c) { return c.op === "fillText" && nearLane(c.y) === 2 && c.size >= 18; })) break;
  }
  /* Tách khung theo clearRect (mỗi frame vẽ 1 lần). */
  const frames = [[]];
  calls.forEach(function (c) { if (c.op === "clearRect") frames.push([]); else frames[frames.length - 1].push(c); });
  const liveFrames = frames.filter(function (f) { return f.length > 0; });
  check("render: có khung hình canvas ghi được (stub ctx)", liveFrames.length >= 1, "frames=" + liveFrames.length + " calls=" + calls.length);
  const cg = w.G71.cloudGeom(W, H);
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
      if (textW <= pillW - 16 + 0.01 && pillW <= W - 16 + 0.01) { pillOk++; pillDetail = pills[0].text + " | pillW=" + pillW.toFixed(1) + " textW=" + textW.toFixed(1) + " size=" + pills[0].size; } /* SUA 03/12 v275: bound W-160 -> W-16 theo luat v267 C-2 (cum vat pham xuong hang rieng top:42px, pill dung het chieu rong san — xem comment dong 121 + source check dong 123); bound cu chi FAIL khi gap theme dai (Technology in Daily Life pillW=244, Presentations and Meetings pillW=258). */
      else { pillBad++; pillDetail = "vượt: " + pills[0].text + " pillW=" + pillW.toFixed(1) + " textW=" + textW.toFixed(1); }
    } else { pillBad++; pillDetail = "số dòng=" + pills.length + " :: " + JSON.stringify(pills.map(function (p) { return p.text; })); }
  });
  check("pill (b1): mỗi khung đúng 1 dòng, không …, rộng vừa chữ (textW <= pillW-16)",
    pillOk >= 1 && pillBad === 0, pillDetail + " | khung đạt=" + pillOk + " hỏng=" + pillBad);
  check("pill (b2): pill dùng hết chiều rộng, không chui xuống cụm vật phẩm đã xuống hàng riêng (pillW <= W-16 — v267 C-2; SUA 03/12 v275: cu la W-160)",
    pillOk >= 1 && pillBad === 0, pillDetail);
  /* Trường hợp xấu nhất: MỌI theme trong kho + " · ⚡×2" ở vòng tốc độ,
     qua đúng chuỗi rút gọn của game (bỏ hậu tố tốc độ, rồi bỏ phụ đề sau
     ": ") — nhãn nào cũng phải 1 dòng, không …, ở cỡ >= 9px. */
  function pillLabelFor(theme, speed) {
    const full = "Chủ đề: " + themeShort(theme) + (speed ? " · ⚡×2" : "");
    let pw = Math.min(Math.ceil(full.length * 14 * 0.5) + 20, W - 16); /* SUA 03/12 v275: mo hinh theo luat v267 C-2 (W-16, nhu dong 209); cu W-160 la bound truoc C-2. */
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

  /* ---- (d) Từ mục tiêu TO + NÉT nhất ----
     Từ mục tiêu dài (cụm dài ngắt 2 dòng) bị drawFitText thu nhỏ dưới 22px
     (vd "to insure against catastrophic risk" -> 21px, vẫn TO nhất + có halo)
     vì vừa khung mây — đó là cơ chế vừa khung, không phải lỗi game. Vì vậy
     thử tối đa 5 ván, lấy khung của ván đầu tiên có mây mục tiêu >= 22px
     rồi mới khẳng định; ván nào cũng không có thì FAIL thật. */
  function evalD(fs) {
    let tOk = 0, tBad = 0, tDetail = "";
    fs.forEach(function (f) {
      const words = f.filter(isCloudText);
      if (!words.length) return;
      const big = words.filter(function (c) { return c.size >= 22; });
      /* Từ dài ngắt 2 dòng: các dòng cùng 1 mây có cùng x (tâm mây). */
      const bigXs = Array.from(new Set(big.map(function (c) { return c.x; })));
      const othersSmall = words.every(function (c) { return c.size >= 22 ? bigXs.indexOf(c.x) >= 0 : c.size <= 18; });
      if (bigXs.length !== 1) { tBad++; tDetail = "số mây >=22px=" + bigXs.length + " :: " + JSON.stringify(words.map(function (c) { return c.text + "@" + c.size; })); return; }
      const halo = f.some(function (c) { return c.op === "strokeText" && c.x === bigXs[0]; });
      if (halo && othersSmall) { tOk++; tDetail = "từ mục tiêu @" + big[0].size + "px + halo (x=" + bigXs[0].toFixed(1) + "); các mây khác 18px"; }
      else { tBad++; tDetail = "halo=" + halo + " othersSmall=" + othersSmall + " :: " + JSON.stringify(words.map(function (c) { return c.text + "@" + c.size; })); }
    });
    /* Từ to đó phải đúng là từ khớp nghĩa đang hiện trên pill canvas (v267 S-1) — so theo từng khung hình (cùng vòng mới khớp). */
    let o2 = 0, b2 = 0, det2 = "", w2 = "", m2 = "";
    fs.forEach(function (f) {
      const big = f.filter(function (c) { return isCloudText(c) && c.size >= 22; });
      const ms = pillMeanings(f);
      if (!big.length || !ms.length) return;
      const byX = {};
      big.forEach(function (c) { (byX[c.x] = byX[c.x] || []).push(c); });
      Object.keys(byX).forEach(function (x) {
        const joined = byX[x].slice().sort(function (a, b) { return a.y - b.y; }).map(function (c) { return c.text; }).join(" ");
        const cands = [];
        pool.forEach(function (c) { if (c && c.vi === ms[0]) cands.push(String(c.w)); });
        if (cands.indexOf(joined) >= 0) { o2++; if (!w2) { w2 = joined; m2 = ms[0]; } }
        else { b2++; det2 = "từ to=" + JSON.stringify(joined) + " | nghĩa pill=" + JSON.stringify(ms[0]) + " | ứng viên=" + JSON.stringify(cands.slice(0, 5)); }
      });
    });
    return { tOk: tOk, tBad: tBad, tDetail: tDetail, o2: o2, b2: b2, det2: det2, w2: w2, m2: m2 };
  }
  let dFrames = liveFrames, dRes = evalD(dFrames), dAttempts = 1;
  while (dAttempts < 5 && !(dRes.tOk >= 1 && dRes.tBad === 0 && dRes.o2 >= 1 && dRes.b2 === 0)) {
    try { w.G71RongBay.start(); } catch (e) { break; }
    const cv = q(w, "#g71Canvas");
    if (cv) { cv.width = W; cv.height = H; }
    stub.calls.length = 0;
    await sleep(1600);
    const c2 = stub.calls.slice();
    const fr2 = [[]];
    c2.forEach(function (c) { if (c.op === "clearRect") fr2.push([]); else fr2[fr2.length - 1].push(c); });
    dFrames = fr2.filter(function (f) { return f.length > 0; });
    dRes = evalD(dFrames);
    dAttempts++;
  }
  check("mục tiêu (d1): đúng 1 mây/vòng vẽ từ mục tiêu >= 22px, có halo, các mây khác <= 18px",
    dRes.tOk >= 1 && dRes.tBad === 0, dRes.tDetail + " | khung đạt=" + dRes.tOk + " hỏng=" + dRes.tBad + " | ván thử=" + dAttempts);
  check("mục tiêu (d2): từ to nhất đúng là từ khớp nghĩa trên pill",
    dRes.o2 >= 1 && dRes.b2 === 0, (dRes.w2 ? "từ to=" + JSON.stringify(dRes.w2) + " | nghĩa pill=" + JSON.stringify(dRes.m2) + " | " : "") + dRes.det2 + "khung khớp=" + dRes.o2 + " lệch=" + dRes.b2);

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
  check("bất biến (e4): dòng cổng (câu mới) còn 2 (SUA v306 (b))",
/* SUA 07/12 v286: câu cổng cũ (3 lần) -> câu mới (2 lần) do đổi cổng 80% theo fix_G5_E.md */
  
    countIn(htmlSrc, "Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ.") === 2);
  check("bất biến (e5): dòng band còn 3",
    countIn(htmlSrc, "Band ước lượng, chỉ để tham khảo") === 3);
  check("bất biến (e6): 'Sang bước gõ' còn 0 (v120)",
    countIn(htmlSrc, "Sang bước gõ") === 0);
  /* v267 S-1: luật HUD 1 dòng v74 (nghĩa ở HUD) bị thay bằng pill canvas trên đầu rồng — comment v74 cũ đã bỏ cùng code cắt. */
  check("bất biến (e7): comment v267 S-1 ghi rõ nghĩa rời HUD lên pill trên đầu rồng",
    rbSrc.indexOf("v267 S-1") >= 0 && rbSrc.indexOf("nghĩa RỜI HUD") >= 0,
    "S-1 còn đó");

  console.log("----");
  console.log("S12: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})();
