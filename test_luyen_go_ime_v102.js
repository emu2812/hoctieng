/* Probe Luyện Gõ v102 — gõ bằng bàn phím gốc khi bàn phím đang composition
   (Bùi báo 15:02 06/11 trên máy thật: "Chạm để gõ nhưng có gõ được đâu").
   Nguyên nhân: nhiều bàn phím Android (Samsung, TECNO...) gõ theo kiểu
   composition — từng phím chỉ đổi chữ đang ghép, compositionend chỉ tới
   khi bấm dấu cách/enter; mà từ trong game không có dấu cách nên game
   (v101: listener input chỉ xử lý khi !composing) bỏ qua toàn bộ phím.
   Sửa v102: track Latin/pinyin (EN/TC/ZH) xử lý ngay cả khi đang ghép;
   riêng TP (Hangul) vẫn chờ compositionend vì chữ đang ghép là jamo dở
   (ㅎ chưa thành 한); syncInput() mỗi khung hình đọc thẳng giá trị ô
   nhập làm lưới an toàn cho bàn phím không bắn sự kiện input đáng tin.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_luyen_go_ime_v102.js
   (không cần canvas thật: ctx ghi — recording stub — như probe v101).
   Kiểm tra:
   A. Tĩnh: cache v102 + dấu vết sửa v102 trong code.
   B. EN cảm ứng: gõ cả từ TRONG LÚC composing vẫn xong từ (không cần
      compositionend); gõ sai trong lúc composing bị loại, không mất tim;
      lưới an toàn syncInput (gán thẳng value, không bắn sự kiện input)
      vẫn cho qua chữ đúng; compositionend sau đó không đếm trùng.
   C. TP cảm ứng (hồi quy): jamo ghép dở KHÔNG được tính (chờ
      compositionend); ghép xong âm tiết mới ăn.
   D. ZH cảm ứng: gõ pinyin trong lúc composing vẫn ăn.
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
const g71Go = g71Src[1];
const g71CommonSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_common.js", "utf8");
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

function makeStubCtx() {
  const calls = [], gradients = [];
  const ctx = {
    calls: calls, gradients: gradients,
    fillStyle: "", strokeStyle: "", globalAlpha: 1, lineWidth: 1, font: "", textAlign: "left",
    shadowColor: "", shadowBlur: 0,
    createLinearGradient: function (x0, y0, x1, y1) {
      const g = { stops: [], addColorStop: function (o, c) { this.stops.push([o, c]); } };
      gradients.push(g); calls.push(["gradient", x0, y0, x1, y1]); return g;
    },
    fillRect: function (x, y, ww, hh) { calls.push(["fillRect", x, y, ww, hh, ctx.fillStyle]); },
    beginPath: function () { calls.push(["beginPath"]); },
    moveTo: function (x, y) { calls.push(["moveTo", x, y]); },
    lineTo: function (x, y) { calls.push(["lineTo", x, y]); },
    arc: function (x, y, r) { calls.push(["arc", x, y, r, ctx.fillStyle]); },
    arcTo: function () { calls.push(["arcTo"]); },
    ellipse: function (x, y, rx, ry) { calls.push(["ellipse", x, y, rx, ry, ctx.fillStyle]); },
    quadraticCurveTo: function () { calls.push(["quadraticCurveTo"]); },
    closePath: function () { calls.push(["closePath"]); },
    fill: function () { calls.push(["fill", ctx.fillStyle, ctx.globalAlpha]); },
    stroke: function () { calls.push(["stroke", ctx.strokeStyle]); },
    save: function () { calls.push(["save"]); },
    restore: function () { calls.push(["restore"]); },
    translate: function (x, y) { calls.push(["translate", x, y]); },
    rotate: function (a) { calls.push(["rotate", a]); },
    scale: function (x, y) { calls.push(["scale", x, y]); },
    clearRect: function () { calls.push(["clearRect"]); },
    drawImage: function () { calls.push(["drawImage"]); },
    fillText: function (txt, x, y) { calls.push(["fillText", String(txt), x, y]); },
    measureText: function (s) { return { width: String(s).length * 9 }; },
    setLineDash: function () {}
  };
  return ctx;
}

function makeDom(track, touch) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.matchMedia = function (q) {
    return { matches: !!touch && String(q).indexOf("coarse") >= 0, media: q,
      addListener: function () {}, removeListener: function () {},
      addEventListener: function () {}, removeEventListener: function () {} };
  };
  const stub = makeStubCtx();
  w.HTMLCanvasElement.prototype.getContext = function (kind) {
    if (kind === "2d") return stub;
    return null;
  };
  let evalOk = true, evalErr = "";
  try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
  catch (e) { evalOk = false; evalErr = e.message; }
  if (evalOk) {
    try { w.eval("state.track = '" + track + "';"); } catch (e) { evalOk = false; evalErr = e.message; }
  }
  return { dom: dom, w: w, stub: stub, evalOk: evalOk, evalErr: evalErr };
}
function makeVisible(st, idx) {
  st.words.forEach(function (wd, i) { wd.y = (i === idx) ? 0.3 : -1; wd.x = 0.5; });
  st.rocks.length = 0; st.graceUntil = 0;
}
function setInput(d, val) {
  const inp = d.w.document.querySelector("#g71TypeInput");
  inp.value = val;
  inp.dispatchEvent(new d.w.Event("input", { bubbles: true }));
  return inp;
}
function firstLongWord(st, minLen) {
  for (let i = 0; i < st.words.length; i++) {
    const t = st.words[i].type || st.words[i].w;
    if (t.length >= minLen) return i;
  }
  return -1;
}

(async function () {
  /* ================= 0. Tĩnh ================= */
  check("sw.js CACHE_VERSION đã lên ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('CACHE_VERSION = "ielts-cache-v359"'));
  check("tĩnh: listener input xử lý cả khi composing (trừ TP)",
    g71Go.includes("if (!composing || !isTpTrack) processInput();"));
  check("tĩnh: có cờ isTpTrack theo track (TP chờ compositionend)",
    g71Go.includes("isTpTrack = (tk === \"tp\")"));
  check("tĩnh: syncInput đọc thẳng value làm lưới an toàn (gọi processInput)",
    g71Go.includes("processInput();") && g71Go.indexOf("lưới an toàn") >= 0);
  check("tĩnh: compositionend vẫn gọi processInput (đường TP)",
    g71Go.includes('addEventListener("compositionend", function () { composing = false; processInput(); });'));
  check("tĩnh: tô sáng từ mục tiêu (targetW) chứ không chỉ từ đang khóa",
    g71Go.includes("targetW = LOGIC.targetWord(st, visY())") && g71Go.includes("(targetW === wd)"));
  check("tĩnh (S11): TP khong con dong cho / ban phim ve — chi con o nhap that (lang ko-KR)",
    !g71Go.includes("Chờ từ rơi xuống…") && !g71Go.includes('id = "g71Kb"') && g71Go.includes('id = "g71TypeInput"'));
  check("tĩnh: paintSpace đã bỏ hai hành tinh có vành (không còn clip-art)",
    g71CommonSrc.indexOf("Hành tinh chàm có vành") < 0 && g71CommonSrc.indexOf("Hành tinh hổ phách đậm") < 0
    && g71CommonSrc.indexOf("#4338CA") < 0);
  /* v102-fix: bàn phím phải đọc trạng thái SAU tick (khớp thanh Nghĩa). */
  var frameSrc = g71Go.slice(g71Go.indexOf("function frame(now)"));
  check("tĩnh (S11): refreshKb da bo (khong con ban phim ve de dong bo); frame van tick logic",
    frameSrc.indexOf("refreshKb") < 0 && frameSrc.indexOf("LOGIC.tick(st, dt, now);") > 0,
    "vị trí tick=" + frameSrc.indexOf("LOGIC.tick(st, dt, now);"));

  /* ================= B. EN cảm ứng: gõ trong lúc composing ================= */
  const dEn = makeDom("en", true);
  check("B0: dom EN cảm ứng eval sạch", dEn.evalOk, dEn.evalErr);
  dEn.w.G71LuyenGo.start();
  await sleep(120);
  const wEn = dEn.w, stEn = wEn.G71LuyenGo._st;
  const input = wEn.document.querySelector("#g71TypeInput");
  check("B1: ô nhập thật tồn tại trên cảm ứng", !!input);
  const ti = firstLongWord(stEn, 3);
  check("B2: có từ dài ≥3 chữ để gõ thử", ti >= 0);
  if (ti >= 0 && input) {
    makeVisible(stEn, ti);
    const tw0 = stEn.words[ti], w0 = tw0.type || tw0.w;
    /* TÁI HIỆN LỖI BÙI BÁO: bàn phím đang composing cả từ, không có
       compositionend (không bấm dấu cách) — v101 bỏ qua toàn bộ. */
    input.dispatchEvent(new wEn.Event("compositionstart", { bubbles: true }));
    for (let i = 0; i < w0.length; i++) setInput(dEn, w0.slice(0, i + 1));
    check("B3: gõ hết từ TRONG LÚC composing (không compositionend) → từ xong, +10 điểm",
      tw0.status === "done" && stEn.cleared === 1 && stEn.score === 10,
      "status=" + tw0.status + " cleared=" + stEn.cleared + " score=" + stEn.score);
    /* Gõ sai trong lúc composing: chỉ gõ lại. */
    let ti2 = -1;
    for (let i = 0; i < stEn.words.length; i++) { if (i !== ti && (stEn.words[i].type || stEn.words[i].w).length >= 3) { ti2 = i; break; } }
    if (ti2 >= 0) {
      makeVisible(stEn, ti2);
      const tw1 = stEn.words[ti2], w1 = tw1.type || tw1.w;
      const first = w1.charAt(0);
      setInput(dEn, first);
      check("B4: gõ đúng chữ đầu trong lúc composing → tiến trình 1",
        tw1.progress === 1, "progress=" + tw1.progress);
      const wrongCh = (w1.charAt(1) === "z") ? "q" : "z";
      setInput(dEn, first + wrongCh);
      check("B5: gõ sai trong lúc composing → ký tự sai bị loại, tiến trình giữ nguyên, không mất tim",
        tw1.progress === 1 && input.value === first && stEn.hearts === 3,
        "progress=" + tw1.progress + " value=" + input.value + " hearts=" + stEn.hearts);
      /* Lưới an toàn syncInput: gán thẳng value, KHÔNG bắn sự kiện input. */
      const second = w1.charAt(1);
      input.value = first + second;
      await sleep(200);
      check("B6: lưới an toàn syncInput — gán thẳng value không bắn input event, chờ frame → chữ đúng vẫn được cho qua",
        tw1.progress === 2, "progress=" + tw1.progress + " value=" + input.value);
      /* compositionend sau đó không đếm trùng. */
      const clearedBefore = stEn.cleared;
      input.dispatchEvent(new wEn.Event("compositionend", { bubbles: true }));
      check("B7: compositionend sau khi đã gõ xong/không đổi → không đếm trùng",
        stEn.cleared === clearedBefore, "cleared=" + stEn.cleared);
    } else {
      check("B4: (bỏ qua vì thiếu từ thứ hai)", false);
      check("B5: (bỏ qua vì thiếu từ thứ hai)", false);
      check("B6: (bỏ qua vì thiếu từ thứ hai)", false);
      check("B7: (bỏ qua vì thiếu từ thứ hai)", false);
    }
  } else {
    check("B3: (bỏ qua vì thiếu từ/ô nhập)", false);
    check("B4: (bỏ qua vì thiếu từ/ô nhập)", false);
    check("B5: (bỏ qua vì thiếu từ/ô nhập)", false);
    check("B6: (bỏ qua vì thiếu từ/ô nhập)", false);
    check("B7: (bỏ qua vì thiếu từ/ô nhập)", false);
  }

  /* ================= C. TP cảm ứng: hồi quy composition Hangul ================= */
  const dTp = makeDom("tp", true);
  check("C0: dom TP cảm ứng eval sạch", dTp.evalOk, dTp.evalErr);
  dTp.w.G71LuyenGo.start();
  await sleep(120);
  const wTp = dTp.w, stTp = wTp.G71LuyenGo._st;
  const inputTp = wTp.document.querySelector("#g71TypeInput");
  const tpi = firstLongWord(stTp, 2);
  check("C1: có từ tiếng Hàn dài ≥2 âm tiết để gõ thử", tpi >= 0);
  if (tpi >= 0 && inputTp) {
    makeVisible(stTp, tpi);
    const twT = stTp.words[tpi], tw = twT.type || twT.w;
    const firstSyl = tw.charAt(0);
    inputTp.dispatchEvent(new wTp.Event("compositionstart", { bubbles: true }));
    /* Gõ cả âm tiết đầu TRONG LÚC composing: TP phải CHỜ compositionend. */
    inputTp.value = firstSyl;
    inputTp.dispatchEvent(new wTp.Event("input", { bubbles: true }));
    await sleep(150);
    check("C2: TP gõ âm tiết trong lúc composing → CHƯA tính (chờ compositionend), tiến trình 0, ô nhập giữ âm tiết",
      twT.progress === 0 && inputTp.value === firstSyl, "progress=" + twT.progress + " value=" + inputTp.value);
    inputTp.dispatchEvent(new wTp.Event("compositionend", { bubbles: true }));
    check("C3: TP compositionend → âm tiết được tính, tiến trình 1",
      twT.progress === 1, "progress=" + twT.progress + " từ=" + tw);
    /* Jamo dở vẫn không tính sai. */
    let tpi2 = -1;
    for (let i = 0; i < stTp.words.length; i++) { if (i !== tpi && (stTp.words[i].type || stTp.words[i].w).length >= 2) { tpi2 = i; break; } }
    if (tpi2 >= 0) {
      makeVisible(stTp, tpi2);
      const twT2 = stTp.words[tpi2];
      inputTp.value = "ㅎ";
      inputTp.dispatchEvent(new wTp.Event("compositionstart", { bubbles: true }));
      inputTp.dispatchEvent(new wTp.Event("input", { bubbles: true }));
      check("C4: TP jamo ghép dở (ㅎ) không bị tính sai (tiến trình 0, ô nhập giữ 'ㅎ')",
        twT2.progress === 0 && inputTp.value === "ㅎ", "progress=" + twT2.progress + " value=" + inputTp.value);
    } else {
      check("C4: (bỏ qua vì thiếu từ thứ hai)", false);
    }
  } else {
    check("C2: (bỏ qua vì thiếu từ/ô nhập)", false);
    check("C3: (bỏ qua vì thiếu từ/ô nhập)", false);
    check("C4: (bỏ qua vì thiếu từ/ô nhập)", false);
  }

  /* ================= D. ZH cảm ứng: pinyin trong lúc composing ================= */
  const dZh = makeDom("zh", true);
  check("D0: dom ZH cảm ứng eval sạch", dZh.evalOk, dZh.evalErr);
  dZh.w.G71LuyenGo.start();
  await sleep(120);
  const wZh = dZh.w, stZh = wZh.G71LuyenGo._st;
  let zhi = -1;
  if (stZh) {
    for (let i = 0; i < stZh.words.length; i++) {
      const wd = stZh.words[i];
      if (wd.type && wd.type !== wd.w && wd.type.length >= 2) { zhi = i; break; }
    }
  }
  check("D1: có từ tiếng Trung kèm pinyin để gõ thử", zhi >= 0);
  if (zhi >= 0) {
    makeVisible(stZh, zhi);
    const twZ = stZh.words[zhi], py = twZ.type;
    const inputZh = wZh.document.querySelector("#g71TypeInput");
    inputZh.dispatchEvent(new wZh.Event("compositionstart", { bubbles: true }));
    setInput(dZh, py.charAt(0));
    check("D2: gõ chữ pinyin đầu TRONG LÚC composing → tiến trình 1",
      twZ.progress === 1, "pinyin=" + py + " progress=" + twZ.progress);
  }

  /* ================= E. v102: tô sáng từ mục tiêu + TP chờ + bỏ hành tinh ================= */
  const dE = makeDom("en", true);
  check("E0: dom EN cảm ứng eval sạch", dE.evalOk, dE.evalErr);
  dE.w.G71LuyenGo.start();
  await sleep(120);
  const wE = dE.w, stE = wE.G71LuyenGo._st;
  const tiE = firstLongWord(stE, 3);
  check("E1: có từ dài ≥3 chữ để kiểm tô sáng", tiE >= 0);
  if (tiE >= 0) {
    makeVisible(stE, tiE);
    check("E2: chưa khóa từ nào (active null) nhưng từ mục tiêu đã có trên màn",
      stE.active === null && wE.G71LuyenGo.logic.targetWord(stE) === stE.words[tiE]);
    dE.stub.calls.length = 0; dE.stub.gradients.length = 0;
    await sleep(120);
    const strokesE = dE.stub.calls.filter(function (c) { return c[0] === "stroke"; }).map(function (c) { return c[1]; });
    check("E3: viên từ mục tiêu (chưa khóa) vẫn có viền hổ phách #F59E0B trong một frame",
      strokesE.indexOf("#F59E0B") >= 0, "strokes=" + strokesE.join(","));
  } else {
    check("E2: (bỏ qua vì thiếu từ)", false);
    check("E3: (bỏ qua vì thiếu từ)", false);
  }
  /* TP desktop: lúc mới mở ván chưa có từ thì hiện dòng chờ, không bàn A–Z. */
  const dTpD = makeDom("tp", false);
  check("E4: dom TP desktop eval sạch", dTpD.evalOk, dTpD.evalErr);
  dTpD.w.G71LuyenGo.start();
  const kbTpD = dTpD.w.document.querySelector("#g71Kb");
  const inpTpD = dTpD.w.document.querySelector("#g71TypeInput");
  check("E5 (S11): TP desktop lúc mới mở (chưa có từ) KHÔNG còn bàn phím vẽ; chỉ có ô nhập gốc (lang ko-KR)",
    !kbTpD && !!inpTpD && inpTpD.getAttribute("lang") === "ko-KR",
    inpTpD ? inpTpD.getAttribute("placeholder") : "no input");
  const stTpD = dTpD.w.G71LuyenGo._st;
  const tpiD = firstLongWord(stTpD, 2);
  if (tpiD >= 0) {
    makeVisible(stTpD, tpiD);
    await sleep(150);
    const twD = stTpD.words[tpiD], firstD = (twD.type || twD.w).charAt(0);
    setInput(dTpD, firstD);
    await sleep(50);
    check("E6 (S11): TP desktop khi từ đã vào màn, gõ âm tiết đầu qua ô nhập gốc → tiến trình 1",
      twD.progress === 1,
      "từ=" + (twD.type || twD.w) + " progress=" + twD.progress);
  } else {
    check("E6: (bỏ qua vì thiếu từ TP)", false);
  }
  /* paintSpace không còn hành tinh: không đĩa #4338CA/#92400E, không vành hổ phách. */
  const ctxP = makeStubCtx();
  dE.w.G71.paintSpace(ctxP, 360, 640, 0);
  const arcsP = ctxP.calls.filter(function (c) { return c[0] === "arc"; }).map(function (c) { return c[4]; });
  const strokesP = ctxP.calls.filter(function (c) { return c[0] === "stroke"; }).map(function (c) { return c[1]; });
  check("E7: paintSpace không còn đĩa hành tinh #4338CA/#92400E",
    arcsP.indexOf("#4338CA") < 0 && arcsP.indexOf("#92400E") < 0, "arcs=" + arcsP.join(","));
  check("E8: paintSpace không còn vành hổ phách (stroke rgba 245,158,11)",
    strokesP.every(function (s) { return String(s).indexOf("245,158,11") < 0; }), "strokes=" + strokesP.join(","));

  /* ================= F. v102-fix: bàn phím theo kịp từ mục tiêu sau khi từ cũ miss ================= */
  const dF = makeDom("tp", false);
  check("F0: dom TP desktop eval sạch", dF.evalOk, dF.evalErr);
  dF.w.G71LuyenGo.start();
  await sleep(120);
  const wF = dF.w, stF = wF.G71LuyenGo._st;
  const kbF = wF.document.querySelector("#g71Kb");
  check("F1b (S11): không còn bàn phím vẽ #g71Kb", !kbF);
  const f1 = firstLongWord(stF, 2);
  let f2 = -1;
  if (f1 >= 0) {
    for (let i = 0; i < stF.words.length; i++) { if (i !== f1 && (stF.words[i].type || stF.words[i].w).length >= 2) { f2 = i; break; } }
  }
  check("F1: có 2 từ TP để kiểm đổi mục tiêu", f1 >= 0 && f2 >= 0);
  if (f1 >= 0 && f2 >= 0) {
    makeVisible(stF, f1);
    /* v105b: frame chỉ coi từ là mục tiêu khi đã vào màn hẳn (y >= visY() = 28/H = 0,187 ở canvas 150px);
       đặt từ thứ hai ở y=0.25 — thấp hơn mục tiêu đầu (y=0.3) để không cướp mục tiêu, nhưng vẫn trong màn để pill
       Nghĩa vẽ ngay sau khi mục tiêu đổi; y=0.15 nằm trên ngưỡng nên pill phải đợi từ rơi qua ngưỡng (~0,43s),
       test chỉ chờ 300ms là thiếu. */
    stF.words[f2].y = 0.25; stF.words[f2].x = 0.3;
    await sleep(150);
    const twF1 = stF.words[f1];
    const fillJoin = function () { return dF.stub.calls.filter(function (c) { return c[0] === "fillText"; }).map(function (c) { return String(c[1]); }).join(" "); };
    check("F2 (S11): mục tiêu đầu là từ đã cho vào màn; bảng Nghĩa (canvas) hiện nghĩa của nó",
      wF.G71LuyenGo.logic.targetWord(stF) === twF1
      && fillJoin().indexOf("Nghĩa:") >= 0 && fillJoin().indexOf(twF1.vi) >= 0,
      "target=" + (twF1.type || twF1.w));
    /* Ép từ mục tiêu rơi khỏi màn → miss ở tick tới, mục tiêu đổi sang từ thứ hai. */
    stF.words[f1].y = 1.03;
    await sleep(600);
    const twF2 = stF.words[f2];
    check("F3: từ cũ đã miss, mục tiêu mới là từ thứ hai",
      stF.words[f1].status === "missed" && wF.G71LuyenGo.logic.targetWord(stF) === twF2,
      "status cũ=" + stF.words[f1].status);
    check("F4 (S11): sau khi mục tiêu đổi, bảng Nghĩa (canvas) theo kịp nghĩa của từ mục tiêu MỚI",
      wF.G71LuyenGo.logic.targetWord(stF) === twF2
      && fillJoin().indexOf("Nghĩa:") >= 0 && fillJoin().indexOf(twF2.vi) >= 0,
      "target mới=" + (twF2.type || twF2.w));
  } else {
    check("F2: (bỏ qua vì thiếu từ)", false);
    check("F3: (bỏ qua vì thiếu từ)", false);
    check("F4: (bỏ qua vì thiếu từ)", false);
  }

  /* ================= G. v103-fix: tim mất trong tick phải xám dần trên HUD ================= */
  const dG = makeDom("tp", false);
  check("G0: dom TP desktop eval sạch", dG.evalOk, dG.evalErr);
  dG.w.G71LuyenGo.start();
  await sleep(120);
  const wG = dG.w, stG = wG.G71LuyenGo._st;
  const stageG = wG.document.querySelector("#g71Stage");
  function grayHearts() { return (stageG.innerHTML.match(/#9CA3AF/g) || []).length; }
  check("G1: lúc mới vào trận HUD có 0 tim xám (3 tim hổ phách)", grayHearts() === 0, "tim xám=" + grayHearts());
  const g1 = firstLongWord(stG, 2);
  check("G2: có từ để ép rơi khỏi màn", g1 >= 0);
  if (g1 >= 0) {
    makeVisible(stG, g1);
    stG.words[g1].y = 1.03; /* miss ở tick tới → mất 1 tim trong tick */
    await sleep(300);
    check("G3: từ đã miss và mất 1 tim", stG.words[g1].status === "missed" && stG.hearts === 2,
      "status=" + stG.words[g1].status + " hearts=" + stG.hearts);
    check("G4: HUD đã xám 1 tim sau khi tim mất trong tick (không chờ gõ phím)",
      grayHearts() === 1, "tim xám=" + grayHearts());
  } else {
    check("G3: (bỏ qua vì thiếu từ)", false);
    check("G4: (bỏ qua vì thiếu từ)", false);
  }

  console.log("TONG LUYEN GO IME v102: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})();