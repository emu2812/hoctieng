// test_v267_games.js — Sóng C v267 (GAME): T-1–T-6, C-1–C-9, S-1–S-11.
// Chạy hàm game THẬT qua jsdom: start() thật + frame() thật (ctx 2D giả ghi
// lại mọi lệnh vẽ, rAF tự bước theo đồng hồ giả) + LOGIC thật + DOM thật.
// Vì jsdom trên VM không có node-canvas (getContext = null), harness này
// stub HTMLCanvasElement.getContext bằng ctx giả trước khi start().
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v267_games.js
// tại ~/workspace/ielts-rebuild/
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = BASE + "/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(DIR + "/" + f, "utf8")).join("\n");
const rbSrc = fs.readFileSync(DIR + "/g71_rong_bay.js", "utf8");
const bbSrc = fs.readFileSync(DIR + "/g71_ban_bong_bong.js", "utf8");
const lgSrc = fs.readFileSync(DIR + "/g71_luyen_go.js", "utf8");
const gdSrc = fs.readFileSync(DIR + "/g71_giai_do.js", "utf8");
const rlSrc = fs.readFileSync(DIR + "/g71_rong_lua.js", "utf8");
const commonSrc = fs.readFileSync(DIR + "/g71_common.js", "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : String(extra).slice(0, 500)); } else { console.log("PASS:", name); } }
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- harness: 1 env, ctx giả + rAF tự bước + đồng hồ giả ---------- */
let nowVar = 1000;
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
function makeCtx(canvas) {
  const calls = [];
  const ctx = { canvas, calls, _fillStyle: "#000", _strokeStyle: "#000", _lineWidth: 1, _font: "10px sans-serif", _textAlign: "left", _globalAlpha: 1, _lineCap: "butt", _lineJoin: "miter", _shadowColor: "rgba(0,0,0,0)", _shadowBlur: 0 };
  ["fillStyle", "strokeStyle", "lineWidth", "font", "textAlign", "globalAlpha", "lineCap", "lineJoin", "shadowColor", "shadowBlur"].forEach(p => {
    Object.defineProperty(ctx, p, { get() { return this["_" + p]; }, set(v) { this["_" + p] = v; }, configurable: true });
  });
  ctx.save = function () { calls.push({ m: "save" }); };
  ctx.restore = function () { calls.push({ m: "restore" }); };
  ctx.translate = function () {}; ctx.rotate = function () {}; ctx.scale = function () {};
  ctx.clearRect = function () { calls.push({ m: "clearRect" }); };
  ctx.fillRect = function (x, y, ww, hh) { calls.push({ m: "fillRect", x, y, w: ww, h: hh, fs: this.fillStyle }); };
  ctx.beginPath = function () {}; ctx.moveTo = function () {}; ctx.lineTo = function () {};
  ctx.closePath = function () {}; ctx.quadraticCurveTo = function () {}; ctx.arc = function () {};
  ctx.ellipse = function () {}; ctx.arcTo = function () {}; ctx.rect = function () {};
  ctx.fill = function () { calls.push({ m: "fill", fs: this.fillStyle }); };
  ctx.stroke = function () { calls.push({ m: "stroke", ss: this.strokeStyle, lw: this.lineWidth }); };
  ctx.setLineDash = function () {};
  ctx.fillText = function (t, x, y) { calls.push({ m: "fillText", text: String(t), x, y, font: this.font, fs: this.fillStyle }); };
  ctx.strokeText = function (t, x, y) { calls.push({ m: "strokeText", text: String(t), x, y, font: this.font, ss: this.strokeStyle, lw: this.lineWidth }); };
  ctx.drawImage = function () { calls.push({ m: "drawImage" }); };
  ctx.measureText = function (t) {
    const mm = /(\d+(?:\.\d+)?)px/.exec(this.font || "");
    const sz = mm ? parseFloat(mm[1]) : 10;
    return { width: String(t).length * sz * 0.55 };
  };
  ctx.createLinearGradient = function () { return { addColorStop() {} }; };
  ctx.createRadialGradient = function () { return { addColorStop() {} }; };
  return ctx;
}
w.HTMLCanvasElement.prototype.getContext = function () { if (!this._fctx) this._fctx = makeCtx(this); return this._fctx; };
w.HTMLCanvasElement.prototype.getBoundingClientRect = function () {
  const ww = this.width || 360, hh = this.height || 500;
  return { left: 0, top: 0, width: ww, height: hh, right: ww, bottom: hh };
};
let rafQ = [];
w.requestAnimationFrame = function (cb) { rafQ.push(cb); return rafQ.length; };
try { Object.defineProperty(w.performance, "now", { value: function () { return nowVar; }, configurable: true }); } catch (e) {}
try { w.Date.now = function () { return nowVar; }; } catch (e) {}
let loadErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;"); console.log("LOAD OK"); }
catch (e) { loadErr = e.message; console.log("LOAD FAIL:", e.message); }
check("LOAD OK", loadErr === "", loadErr);
const ev = (x) => { try { return w.eval(x); } catch (e) { return "EVALERR:" + e.message; } };
const G71 = ev("window.G71");
ev("state.track='en'");
function step(ms) {
  nowVar += ms;
  const q = rafQ.splice(0);
  q.forEach(cb => { try { cb(nowVar); } catch (e) { console.log("FRAME ERR:", e.message); } });
}
function steps(n, ms) { for (let i = 0; i < n; i++) step(ms || 50); }
function canvas() { const cv = w.document.querySelector("#g71Canvas"); if (cv) { cv.width = 360; cv.height = 500; } return cv; }
function ctxCalls() { const cv = w.document.querySelector("#g71Canvas"); return (cv && cv._fctx) ? cv._fctx.calls : []; }
function newCalls(from) { return ctxCalls().slice(from); }
function texts(calls, re) { return calls.filter(c => c.m === "fillText" && re.test(c.text)); }
function key(k) { w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: k })); }
function clickCanvas(x, y) { const cv = w.document.querySelector("#g71Canvas"); cv.dispatchEvent(new w.MouseEvent("click", { clientX: x, clientY: y, bubbles: true })); }
function exitStage() { const b = w.document.querySelector("#g71Exit"); if (b) b.click(); rafQ = []; }

(async function main() {
  /* ================= RỒNG BAY: S-1, S-2, S-10, C-2 ================= */
  ev("window.G71RongBay.start()");
  let cv = canvas();
  check("RB start: canvas 360x500", !!cv && cv.width === 360, "");
  const hudRB = w.document.querySelector("#g71Hud");
  check("RB S-1 HUD không còn nghĩa", hudRB && hudRB.textContent.indexOf("Nghĩa:") < 0, hudRB && hudRB.textContent);
  check("RB C-2 cụm vật phẩm xuống hàng riêng top:42px", (w.document.querySelector("#g71Items") || { style: {} }).style.top === "42px");
  steps(4, 50);
  let c0 = ctxCalls();
  /* SUA 03/12 v275: chap nhan pill 13-20px (drawFitText co xuong toi 13px khi nghia dai >~65 ky tu; probe 200 round that: 6 round co xuong 15-19px). Cu chi /20px/ nen FAIL moi khi gap nghia dai. */
  let meanPill = texts(c0, /^Nghĩa: /).filter(c => /(1[3-9]|20)px/.test(c.font));
  check("RB S-1 pill nghĩa 13–20px/800 trên đầu rồng (20px danh định; nghĩa dài co tới 13px)", meanPill.length > 0, JSON.stringify(meanPill.slice(0, 1)));
  // Xác định làn mây mục tiêu (chữ 24px) rồi lái rồng sang làn sai để ép banner "Sai rồi!"
  let wrongAt = -1, wrongWord = "";
  for (let s = 0; s < 400 && wrongAt < 0; s++) {
    const mark = ctxCalls().length;
    step(50);
    const fresh = newCalls(mark);
    if (!wrongWord) {
      const tgt = fresh.filter(c => c.m === "fillText" && /24px/.test(c.font));
      if (tgt.length) {
        const ty = tgt[0].y;
        const lane = (ty < 170) ? 0 : (ty < 300) ? 1 : 2;
        const wrongLane = (lane + 1) % 3;
        // làn hiện tại = 1; bấm phím để sang làn sai
        if (wrongLane === 0) key("ArrowUp");
        else if (wrongLane === 2) key("ArrowDown");
      }
    }
    const bad = texts(fresh, /^Sai rồi! Đáp án:/);
    if (bad.length) { wrongAt = nowVar; wrongWord = bad[0].text; }
    if (ev("document.querySelector('#g71Hud')") && w.document.body.textContent.indexOf("Hết tim rồi!") >= 0) break;
  }
  check("RB S-2 ép được banner sai (bay vào mây sai)", wrongAt > 0, wrongWord);
  if (wrongAt > 0) {
    // banner còn hiện trong 900ms đầu sau khi sai
    let m1 = ctxCalls().length; steps(10, 50); // +500ms
    check("RB S-2 banner sai còn hiện ở +500ms", texts(newCalls(m1), /^Sai rồi! Đáp án:/).length > 0);
    // giữa các đợt phải hiện "Đợt N — chuẩn bị!" (S-10), không hiện nghĩa cũ
    check("RB S-10 khoảng nghỉ hiện 'Đợt … — chuẩn bị!'", texts(newCalls(m1), /chuẩn bị!/).length > 0);
    // sau khi đợt mới bắt đầu (+1300ms), banner cũ phải biến mất: đo cửa sổ SAU +1300ms
    steps(16, 50); // tổng +1300ms kể từ lúc sai
    let m2 = ctxCalls().length; steps(8, 50); // cửa sổ (+1300ms, +1700ms]
    const win2 = newCalls(m2);
    check("RB S-2 banner sai ĐÃ BIẾN sau khi đợt mới bắt đầu", texts(win2, /^Sai rồi! Đáp án:/).length === 0, JSON.stringify(texts(win2, /^Sai rồi!/).slice(0, 1)));
    /* SUA 03/12 v275: chap nhan pill 13-20px (nghia dai co xuong toi 13px theo drawFitText; cu /20px/ FAIL khi dot moi gap nghia dai — probe 200 round: 6 round co xuong 15-19px). */
    check("RB S-10 đợt mới có pill nghĩa trở lại", texts(win2, /^Nghĩa: /).filter(c => /(1[3-9]|20)px/.test(c.font)).length > 0);
  }
  check("RB S-2 source: bannerUntil 1200ms ở cả 5 chỗ gán", (rbSrc.match(/bannerUntil = now \+ 1200/g) || []).length === 5);
  check("RB S-2 source: chỉ vẽ khi còn hạn + xóa ở spawnWave", rbSrc.indexOf("banner && now < bannerUntil") >= 0 && rbSrc.indexOf("banner = \"\";") >= 0);
  check("RB C-2 source: pill dùng hết chiều rộng (W - 16)", rbSrc.indexOf("W - 16") >= 0 && rbSrc.indexOf("W - 160") < 0);
  exitStage();

  /* ================= BẮN BÓNG: C-1, C-5, C-7, S-3, S-4 ================= */
  check("BB C-5 bubbleRadius('scalability',90) = 39 (bóng to theo từ)", G71.bubbleRadius("scalability", 90) === 39, String(G71.bubbleRadius("scalability", 90)));
  check("BB C-5 bubbleRadius tối thiểu 34", G71.bubbleRadius("a", 90) === 34, String(G71.bubbleRadius("a", 90)));
  check("BB C-5 source: chữ bóng 2 dòng, tối thiểu 13px", bbSrc.indexOf("16, 13, 2") >= 0 && bbSrc.indexOf("16, 10, 3") < 0);
  check("BB C-7 source: rắn vẽ sau nền biển, trước pháo (lớp dưới), thu nhỏ 16 trên điện thoại", bbSrc.indexOf("W < 560 ? 16 : 18") >= 0 && bbSrc.indexOf("G71.drawSnake(ctx, W - 56, H - 36, W < 560") > bbSrc.indexOf("G71.paintSea(ctx, W, H, now);") && bbSrc.indexOf("G71.drawSnake(ctx, W - 56, H - 36, W < 560") < bbSrc.indexOf("drawGun(ctx, W, H, aim);"));
  ev("window.G71BanBongBong.start()");
  cv = canvas();
  const hudBB = w.document.querySelector("#g71Hud");
  check("BB S-4/C-1 HUD chỉ Điểm + Tim, không nghĩa, không …", hudBB && hudBB.textContent.indexOf("Nghĩa:") < 0 && hudBB.textContent.indexOf("…") < 0, hudBB && hudBB.textContent);
  steps(3, 50);
  /* SUA 03/12 v275: chap nhan pill 13-20px (cung co che nhu RB S-1/S-10: nghia dai co xuong toi 13px theo drawFitText; chay le 03/12: 1 lan 61/63, 2 FAIL vi pill co xuong — S-4 FAIL + vong lai S-3 ket vi khong doc duoc nghia). */
  let bbMean = texts(ctxCalls(), /^Nghĩa: /).filter(c => /(1[3-9]|20)px/.test(c.font));
  check("BB S-4 pill nghĩa 13–20px/800 trên đầu pháo (20px danh định; nghĩa dài co tới 13px)", bbMean.length > 0, JSON.stringify(bbMean.slice(0, 1)));
  // Bắn vào một bóng SAI: đọc từ đúng từ pill nghĩa -> pool, rồi click bóng khác
  let bbWrongAt = -1, bbCorrect = "";
  const pool = G71.pool();
  for (let attempt = 0; attempt < 12 && bbWrongAt < 0; attempt++) {
    const mark = ctxCalls().length;
    steps(2, 50);
    const fresh = newCalls(mark);
    const mean = texts(ctxCalls(), /^Nghĩa: /).filter(c => /(1[3-9]|20)px/.test(c.font)); /* SUA 03/12 v275: nhu S-4 — doc ca pill co xuong 13px, khong thi vong lai ket. */
    if (!mean.length) continue;
    const vi = mean[mean.length - 1].text.replace(/^Nghĩa: /, "");
    const hit = pool.filter(p => p.vi === vi);
    bbCorrect = hit.length ? hit[0].w : "";
    // bóng = chữ 16px/13px trên nền bóng (không phải pill nghĩa 20px, không phải "Nghĩa:")
    const bubs = fresh.filter(c => c.m === "fillText" && /1[36]px/.test(c.font) && c.text.indexOf("Nghĩa:") < 0 && c.text.indexOf("Sai rồi!") < 0);
    const wrong = bubs.filter(c => c.text !== bbCorrect);
    if (!wrong.length) continue;
    clickCanvas(wrong[0].x, wrong[0].y);
    for (let s = 0; s < 40 && bbWrongAt < 0; s++) {
      const mk2 = ctxCalls().length;
      step(50);
      const bad = texts(newCalls(mk2), /^Sai rồi! Đáp án:/);
      if (bad.length) bbWrongAt = nowVar;
    }
  }
  check("BB S-3 bắn sai hiện banner đáp án đúng", bbWrongAt > 0, "correct=" + bbCorrect);
  if (bbWrongAt > 0) {
    let m1 = ctxCalls().length; steps(10, 50);
    const w1 = newCalls(m1);
    check("BB S-3 banner sai còn hiện ở +500ms", texts(w1, /^Sai rồi! Đáp án:/).length > 0);
    check("BB S-3 bóng đúng tô viền hổ phách 4px", w1.some(c => c.m === "stroke" && c.ss === "#F59E0B" && c.lw === 4));
    let m2 = ctxCalls().length; steps(24, 50); // tổng +1700ms kể từ lúc sai
    let m3 = ctxCalls().length; steps(8, 50); // cửa sổ (+1700ms, +2100ms]
    check("BB S-3 banner sai tự ẩn sau 1,5 giây", texts(newCalls(m3), /^Sai rồi! Đáp án:/).length === 0);
  }
  exitStage();

  /* ================= LUYỆN GÕ: C-6, S-6, T-6 ================= */
  ev("window.G71LuyenGo.start()");
  cv = canvas();
  const lgSt = ev("window.G71LuyenGo._st");
  check("LG start: có state trận", !!lgSt, "");
  // Đợi viên từ vào màn (targetWord khác null)
  let tw = null;
  for (let s = 0; s < 120 && !tw; s++) { step(50); tw = ev("window.G71LuyenGo.logic.targetWord(window.G71LuyenGo._st, 28/500)"); }
  check("LG S-6 có từ mục tiêu đang rơi", !!tw, "");
  if (tw) {
    const meanCalls = texts(ctxCalls(), /^Nghĩa: /);
    /* SUA 03/12 v275: chap nhan pill 13-20px (cung co che nhu RB/BB: nghia dai co xuong toi 13px theo drawFitText). */
    check("LG S-6 pill nghĩa 13–20px/800 theo viên rơi (20px danh định; nghĩa dài co tới 13px)", meanCalls.filter(c => /(1[3-9]|20)px/.test(c.font)).length > 0, JSON.stringify(meanCalls.slice(-1)));
    check("LG C-6 không còn bảng nghĩa đáy sân (15px ở y~H-21) (SUA 05/12 v284: chi tinh 15px o day san y>=460 — pill S-6 theo vien roi dung drawFitText 20->13px nen nghia vua co the ve 15px o y tren, khong phai bang day; bang cu o y~479)", meanCalls.filter(c => /15px/.test(c.font) && c.y >= 460).length === 0);
    check("LG C-6 source: bảng nghĩa đáy sân đã xóa", lgSrc.indexOf("H - 38, mw, 34") < 0);
    // T-6: ô nhập đang focus (start() đã focus) -> gõ 1 chữ đúng, chữ đã gõ KHÔNG tô hổ phách
    const seq = tw.seq || tw.type || tw.w;
    const typeInput = w.document.querySelector("#g71TypeInput");
    check("LG T-6 ô nhập focus sau khi mở game", w.document.activeElement === typeInput);
    let m1 = ctxCalls().length;
    key(seq.charAt(0));
    step(50);
    const doneFocused = newCalls(m1).filter(c => c.m === "fillText" && c.text === seq.slice(0, 1));
    check("LG T-6 focus: chữ đã gõ hiện trắng trên viên (không tô hổ phách)", doneFocused.length > 0 && doneFocused.every(c => c.fs !== "#FDE68A"), JSON.stringify(doneFocused.slice(0, 2)));
    // blur rồi gõ tiếp -> chữ đã gõ tô hổ phách nhạt như cũ
    try { typeInput.blur(); } catch (e) {}
    check("LG T-6 ô nhập đã blur", w.document.activeElement !== typeInput);
    let m2 = ctxCalls().length;
    key(seq.charAt(1));
    step(50);
    const doneBlur = newCalls(m2).filter(c => c.m === "fillText" && c.text === seq.slice(0, 2));
    check("LG T-6 blur (phím vật lý): chữ đã gõ tô hổ phách #FDE68A", doneBlur.length > 0 && doneBlur.some(c => c.fs === "#FDE68A"), JSON.stringify(doneBlur.slice(0, 2)));
  }
  exitStage();

  /* ================= GIẢI ĐỐ: T-5, S-9, S-11 ================= */
  ev("window.G71GiaiDo.start()");
  const hudGD = w.document.querySelector("#g71Hud");
  check("GD T-5 HUD không còn 'Câu x/10'", hudGD && hudGD.textContent.indexOf("Câu ") < 0, hudGD && hudGD.textContent);
  const eyebrow = w.document.querySelector("#gdEyebrow");
  check("GD T-5 eyebrow thẻ vẫn giữ 'CÂU 1/10'", !!eyebrow && eyebrow.textContent.indexOf("CÂU 1/10") === 0, eyebrow && eyebrow.textContent);
  const inputRow = w.document.querySelector("#gdInputRow");
  check("GD S-11 ô nhập sticky bottom", !!inputRow && inputRow.style.position === "sticky" && inputRow.style.bottom === "0px", inputRow && inputRow.style.cssText);
  check("GD S-11 source: câu gap dài >90 ký tự thu prompt xuống 19px", gdSrc.indexOf("prompt.length > 90") >= 0 && gdSrc.indexOf('"19px"') >= 0);
  check("GD S-9 source: tự chuyển 2500ms, có ghi chú đồng nghĩa thì không tự chuyển", gdSrc.indexOf("}, 2500);") >= 0 && gdSrc.indexOf("!r.viaSynonym") >= 0 && gdSrc.indexOf("}, 900);") < 0);
  // S-9 hành vi: trả lời đúng -> 1200ms sau vẫn ở câu 1; ~3000ms sau mới sang câu 2
  const gdSt = ev("window.G71GiaiDo._st");
  const q0 = gdSt.qs[0];
  const inp = w.document.querySelector("#gdAnswer");
  inp.value = q0.answer;
  w.document.querySelector("#gdSubmit").click();
  check("GD S-9 trả lời đúng hiện 'Đúng rồi!'", w.document.querySelector("#gdFeedback").textContent.indexOf("Đúng rồi!") >= 0);
  await sleep(1200);
  check("GD S-9 sau 1,2 giây vẫn ở câu 1 (chưa tự chuyển)", ev("window.G71GiaiDo._st.idx") === 0, String(ev("window.G71GiaiDo._st.idx")));
  await sleep(1800);
  check("GD S-9 sau ~3 giây đã sang câu 2", ev("window.G71GiaiDo._st.idx") === 1, String(ev("window.G71GiaiDo._st.idx")));
  exitStage();

  /* ================= RỒNG LỬA: T-1–T-4, C-3, C-4, C-8, C-9, S-5, S-7, S-8 ================= */
  try { Object.defineProperty(w, "innerWidth", { value: 360, configurable: true }); } catch (e) {}
  ev("window.G71RongLua.start()");
  check("RL T-4 bản đồ không còn nút #rlNextLevelTop", !w.document.querySelector("#rlNextLevelTop"));
  const banImg = [...w.document.querySelectorAll("#rlMap img")].filter(i => parseInt(i.style.height || "0", 10) > 100)[0];
  check("RL C-9 banner bản đồ co còn 180px khi màn hẹp 360px", !!banImg && banImg.style.height === "180px", banImg && banImg.style.height);
  check("RL C-9 source: màn rộng giữ ~300px", rlSrc.indexOf("var __banH = 300;") >= 0);
  const lvBtn = w.document.querySelector("[data-rl-level='1']");
  check("RL map: còn nút 'Chơi ải 1' trong thẻ ải", !!lvBtn, "");
  if (lvBtn) lvBtn.click();
  cv = canvas();
  const rlRow = w.document.querySelector("#rlBattleRow");
  check("RL S-5 có hàng chung #rlBattleRow đang hiện", !!rlRow && rlRow.style.display === "flex", rlRow && rlRow.style.display);
  check("RL S-5 #rlElBar + #rlTypeInput cùng nằm trong #rlBattleRow", !!rlRow && rlRow.querySelector("#rlElBar") && rlRow.querySelector("#rlTypeInput"));
  const hudRL = w.document.querySelector("#g71Hud");
  check("RL T-1/T-2 không còn dòng #rlWordLine", !w.document.querySelector("#rlWordLine"));
  check("RL T-2 HUD không còn tim trùng '❤️×'", hudRL && hudRL.textContent.indexOf("❤️×") < 0, hudRL && hudRL.textContent);
  check("RL T-3 HUD không còn span hệ '🔥 Lửa'", hudRL && hudRL.textContent.indexOf("🔥 Lửa") < 0, hudRL && hudRL.textContent);
  check("RL S-8 HUD không còn 'Quái còn' khi chỉ 1 quái", hudRL && hudRL.textContent.indexOf("Quái còn") < 0, hudRL && hudRL.textContent);
  check("RL T-1 source: không còn tạo #rlWordLine (chỉ còn code xóa phòng thủ)", (rlSrc.match(/getElementById\("rlWordLine"\)/g) || []).length === 2 && rlSrc.indexOf('__wl.id = "rlWordLine"') < 0);
  check("RL T-4 source: không còn tạo #rlNextLevelTop", rlSrc.indexOf('id = "rlNextLevelTop"') < 0);
  check("RL S-8 source: khóa quái chỉ khi ≥2 quái cùng lúc", rlSrc.indexOf("__advN >= 2 && best !== null") >= 0);
  // Đợi quái vào màn rồi kiểm C-3 (tên hệ, không nhãn "Sợ từ…")
  steps(60, 50);
  const rlCalls = ctxCalls();
  check("RL C-3 không còn vẽ nhãn 'Sợ từ…'", texts(rlCalls, /Sợ từ/).length === 0);
  const elName = texts(rlCalls, /^(Lửa|Nước|Điện)$/).filter(c => /12px/.test(c.font));
  check("RL C-3 quái hiện tên hệ 12px cạnh huy hiệu", elName.length > 0, JSON.stringify(elName.slice(0, 1)));
  // Gõ đúng 1 từ để ép float đáp án (T-1 + C-4)
  const dbg = ev("window.G71RongLua.debug()");
  const b = dbg && dbg.battle;
  check("RL battle đang chạy", !!b, "");
  if (b) {
    const tgt = b.words.filter(x => x.status === "advancing")[0] || b.words[0];
    const seq = tgt.seq || tgt.type || tgt.w;
    for (let i = 0; i < seq.length; i++) { key(seq.charAt(i)); step(50); }
    const fcalls = ctxCalls();
    const floats = texts(fcalls, new RegExp("^" + tgt.w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$")).filter(c => /17px/.test(c.font));
    check("RL T-1 float đánh trúng chỉ giữ tên từ (không kèm nghĩa)", floats.length > 0, JSON.stringify(floats.slice(0, 1)));
    const strokes = fcalls.filter(c => c.m === "strokeText" && c.text === tgt.w);
    check("RL C-4 chữ nổi có viền 4px (strokeText lw=4)", strokes.length > 0 && strokes.some(c => c.lw === 4), JSON.stringify(strokes.slice(0, 1)));
    check("RL C-8 source: rắn bạn đồng hành offset -84/+30", rlSrc.indexOf("battle.dragon.x * W - 84") >= 0 && rlSrc.indexOf("battle.dragon.y * H + 30") >= 0);
    // S-7: 6 giây không tương tác -> gợi ý hiện
    let m7 = ctxCalls().length;
    step(6000);
    const hint = texts(newCalls(m7), /Bấm vào quái để xem từ|Gõ từ trên quái để tung chiêu/);
    check("RL S-7 sau 5 giây không tương tác hiện gợi ý", hint.length > 0, JSON.stringify(hint.slice(0, 1)));
    check("RL S-7 source: vùng 2 có gợi ý riêng", rlSrc.indexOf("Bấm vào quái để xem từ") >= 0 && rlSrc.indexOf("now - lastAct > 5000") >= 0);
  }
  exitStage();

  /* ---------- hồi quy LOGIC (luật chơi cốt lõi không đổi) ---------- */
  ev("state.track='en'");
  const RB = ev("window.G71RongBay.logic");
  let rbst = RB.createState([{ vi: "quả táo", correct: "apple", options: ["apple", "banana", "cat"] }]);
  let rr = RB.pick(rbst, 0);
  check("LOGIC RB pick đúng +10, sang vòng 2", rr && rr.correct === true && rbst.score === 10 && rbst.round === 1, JSON.stringify(rr));
  const BB = ev("window.G71BanBongBong.logic");
  let bbst = BB.createState([{ vi: "quả táo", correct: "apple", options: ["apple", "banana", "cat", "dog"] }]);
  let br = BB.pop(bbst, "banana");
  check("LOGIC BB bắn sai mất 1 tim (3->2)", br && br.correct === false && bbst.hearts === 2, JSON.stringify(br));
  const LG = ev("window.G71LuyenGo.logic");
  let lgst = LG.createState([{ w: "apple", vi: "quả táo", type: "apple" }]);
  lgst.words[0].y = 0.5;
  let lr = LG.typeLetter(lgst, "a", Date.now());
  check("LOGIC LG gõ đúng 1 chữ ok", lr && lr.ok === true, JSON.stringify(lr));
  const GD = ev("window.G71GiaiDo.logic");
  let gdst = GD.createState([{ kind: "meaning", w: "apple", vi: "quả táo", answer: "apple", display: "apple", ex: "" }]);
  let gr = GD.submit(gdst, "apple", "en");
  check("LOGIC GD nộp đúng +10", gr && gr.correct === true && gdst.score === 10, JSON.stringify(gr));
  const RL = ev("window.G71RongLua.logic");
  let rlb = RL.createBattle([{ w: "apple", vi: "quả táo", type: "apple" }], { level: 1, region: 1 });
  check("LOGIC RL createBattle 1 quái advancing", rlb.words.length === 1 && rlb.words[0].status === "advancing", "");

  console.log("\n==== v267 games: " + (total - fails) + "/" + total + " PASS, " + fails + " FAIL ====");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log("PROBE CRASH:", e && e.stack || e); process.exit(2); });
