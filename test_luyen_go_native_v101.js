/* Probe Luyện Gõ v101 — bàn phím gốc điện thoại + giao diện làm lại
   (phán quyết của Bùi 06/11: "Giao diện xấu thế đồng thời cố gắng lấy
   của gõ của bàn phím trong điện thoại ấy, ngôn ngữ nào thì bàn phím đó").
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_luyen_go_native_v101.js
   (không cần canvas thật: probe tự gắn ctx ghi — recording stub — vào
   HTMLCanvasElement.prototype.getContext trước khi start()).
   Kiểm tra:
   A. LOGIC targetWord + cổng y>=0: Nghĩa luôn khớp đúng từ mục tiêu đã
      vào màn; gõ/chạm không khóa được từ còn trên mép màn (tái hiện
      đúng ảnh Bùi gửi: "lớn tuổi" trong khi các từ thấy được là
      sanitise/medicine/pottery).
   B. Tim SVG hổ phách/xám (ART_DIRECTION §9), không ký tự ♥/♡.
   C. paintSpace + drawShip chỉ dùng màu hệ (chàm + hổ phách + teal).
   D. Cảm ứng EN: ô nhập thật tồn tại + focus, lang/inputmode đúng,
      bàn phím tự vẽ KHÔNG còn, tiêu đề đủ, HUD tim SVG; gõ qua ô nhập
      (đúng/sai/hết từ); thanh Nghĩa khớp từ mục tiêu; một frame vẽ
      toàn màu hệ.
   E. Desktop: vẫn có bàn phím tự vẽ, không có ô nhập, keydown chơi được.
   F. Cảm ứng ZH: lang=zh-Latn, inputmode=latin; gõ pinyin qua ô nhập.
   G. Cảm ứng TP: lang=ko-KR, inputmode=text (chuẩn WHATWG không có
      keyword hangul); chữ đang ghép dở không tính sai, ghép xong khớp đúng.
   H. Cảm ứng TC: lang=en, inputmode=latin (bàn Latin như EN).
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

/* ---- ctx ghi (recording stub, theo mẫu probe v99): jsdom không có
   canvas 2D nên ghi lại mọi lệnh vẽ để kiểm nền + tàu + viên từ +
   thanh Nghĩa bằng hình ảnh thật (lệnh vẽ). ---- */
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

/* ---- Màu hệ ART_DIRECTION.md (chàm + hổ phách + teal + trắng). ---- */
const PALETTE = { "04060F": 1, "0B1030": 1, "1E1B4B": 1, "312E81": 1, "4338CA": 1,
  "A5B4FC": 1, "C7D2FE": 1, "B45309": 1, "F59E0B": 1, "FBBF24": 1, "FDE68A": 1,
  "FFFBEB": 1, "0D9488": 1, "92400E": 1, "FFFFFF": 1, "FFF": 1, "9CA3AF": 1 };
function collectHexes(ctx) {
  const out = [];
  function scan(s) {
    (String(s).match(/#[0-9A-Fa-f]{3,6}/g) || []).forEach(function (h) {
      const n = h.slice(1).toUpperCase();
      if (out.indexOf(n) < 0) out.push(n);
    });
  }
  ctx.calls.forEach(function (c) {
    for (let i = 1; i < c.length; i++) if (typeof c[i] === "string") scan(c[i]);
  });
  ctx.gradients.forEach(function (g) { g.stops.forEach(function (s) { scan(s[1]); }); });
  return out;
}

/* ---- Dựng một jsdom đã nạp app + g71, track + cảm ứng/desktop theo ý. ---- */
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
/* Cho đúng 1 từ vào màn (từ mục tiêu), các từ khác giấu trên mép. */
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
  /* ================= 0. Tĩnh + cache ================= */
  check("sw.js CACHE_VERSION đã lên ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('CACHE_VERSION = "ielts-cache-v359"'));
  check("tĩnh: ô nhập thật + composition + lang/inputmode trong code LG",
    g71Go.includes('id = "g71TypeInput"') && g71Go.includes("compositionstart") && g71Go.includes("compositionend")
    && g71Go.includes('setAttribute("lang"') && g71Go.includes('setAttribute("inputmode"'));
  check("tĩnh: LG không còn gọi drawRocket/drawDragon (bỏ rồng cưỡi tên lửa)",
    g71Go.indexOf("G71.drawRocket") < 0 && g71Go.indexOf("G71.drawDragon") < 0 && g71Go.includes("drawShip(ctx, shipPx"));
  check("tĩnh (S11): bàn phím vẽ #g71Kb ĐÃ BỎ — chỉ còn ô nhập thật", !g71Go.includes('id = "g71Kb"'));
  check("tĩnh: thanh Nghĩa dùng targetWord, không dùng trực tiếp từ đang khóa",
    g71Go.includes("LOGIC.targetWord(st, visY())") && g71Go.indexOf('Nghĩa: " + st.words[st.active].vi') < 0);

  /* ================= A. LOGIC: targetWord + cổng y>=0 ================= */
  const d0 = makeDom("en", false);
  check("A0: app + 6 file g71 nạp được (eval sạch)", d0.evalOk, d0.evalErr);
  const L0 = d0.w.G71LuyenGo.logic;
  const stA = L0.createState([
    { w: "sanitise", vi: "khử trùng" }, { w: "medicine", vi: "thuốc" },
    { w: "pottery", vi: "đồ gốm" }, { w: "elderly", vi: "lớn tuổi" }
  ], "Du lịch");
  /* Tái hiện ảnh Bùi gửi: 3 từ đầu đã vào màn, "elderly" còn trên mép. */
  stA.words[0].y = 0.3; stA.words[1].y = 0.2; stA.words[2].y = 0.1;
  check("A1: targetWord = từ rơi thấp nhất đã vào màn (sanitise)",
    L0.targetWord(stA) === stA.words[0]);
  const rE = L0.typeLetter(stA, "e", 1000);
  check("A2: gõ 'e' (chữ đầu của 'elderly' chưa vào màn) KHÔNG khóa từ đó — gõ sai, active vẫn null",
    rE.ok === false && rE.wrong === true && stA.active === null);
  check("A3: sau khi gõ sai, targetWord vẫn là sanitise → Nghĩa hiện đúng nghĩa của nó",
    L0.targetWord(stA) === stA.words[0] && L0.targetWord(stA).vi === "khử trùng");
  L0.lockWord(stA, 3);
  check("A4: lockWord từ chưa vào màn bị từ chối (active vẫn null)", stA.active === null);
  L0.lockWord(stA, 1);
  check("A5: lockWord từ đã vào màn được (active = 1)", stA.active === 1);
  check("A6: targetWord ưu tiên từ đang khóa (medicine) thay vì từ thấp nhất",
    L0.targetWord(stA) === stA.words[1]);
  const stB = L0.createState([{ w: "cat", vi: "mèo" }], "T");
  check("A7: chưa có từ nào vào màn → targetWord null (Nghĩa không hiện lung tung)",
    L0.targetWord(stB) === null);
  const rB = L0.typeLetter(stB, "c", 1000);
  check("A8: gõ khi từ chưa vào màn → wrong, không khóa", rB.ok === false && rB.wrong === true && stB.active === null);
  L0.tick(stB, 2.0, 1000);
  check("A9: sau khi từ vào màn (tick 2s), targetWord thấy nó", L0.targetWord(stB) === stB.words[0]);
  const rC = L0.typeLetter(stB, "c", 1100);
  check("A10: gõ đúng chữ đầu khi từ đã vào màn → khóa + tiến trình 1",
    rC.ok === true && stB.active === 0 && stB.words[0].progress === 1);

  /* ================= B. Tim SVG ================= */
  const G = d0.w.G71;
  const h3 = G.hearts(3), h0 = G.hearts(0), h2 = G.hearts(2);
  check("B1: hearts(3) = 3 SVG hổ phách, không ký tự ♥/♡",
    h3.indexOf("<svg") >= 0 && h3.indexOf("♥") < 0 && h3.indexOf("♡") < 0 && (h3.match(/#F59E0B/g) || []).length === 3);
  check("B2: hearts(0) = 3 SVG xám", h0.indexOf("<svg") >= 0 && (h0.match(/#9CA3AF/g) || []).length === 3);
  check("B3: hearts(2) = 2 SVG hổ phách + 1 SVG xám",
    (h2.match(/#F59E0B/g) || []).length === 2 && (h2.match(/#9CA3AF/g) || []).length === 1 && (h2.match(/<svg/g) || []).length === 3);

  /* ================= C. Bảng màu paintSpace + drawShip ================= */
  const ctxC = makeStubCtx();
  G.paintSpace(ctxC, 800, 600, 0);
  const stops = [];
  ctxC.gradients.forEach(function (g) { g.stops.forEach(function (s) { stops.push(s[1]); }); });
  check("C1: gradient nền 4 điểm toàn chàm (#04060F/#0B1030/#1E1B4B/#312E81)",
    stops.length === 4 && stops[0] === "#04060F" && stops[1] === "#0B1030" && stops[2] === "#1E1B4B" && stops[3] === "#312E81",
    stops.join(","));
  const hexC = collectHexes(ctxC);
  const badC = hexC.filter(function (h) { return !PALETTE[h]; });
  check("C2: paintSpace không dùng màu ngoài hệ (không #7DD3FC/#A78BFA/#F472B6/#C98A5B/xám)",
    badC.length === 0, "lạ: " + badC.join(",") + " | thấy: " + hexC.join(","));
  const ctxD = makeStubCtx();
  d0.w.G71LuyenGo.drawShip(ctxD, 100, 100, 40, 1);
  const hexD = collectHexes(ctxD);
  check("C3: tàu dùng đúng màu hệ (thân kem, mũi/cánh hổ phách đậm, cửa sổ teal, lửa hổ phách)",
    ["FFFBEB", "B45309", "0D9488", "F59E0B", "FDE68A"].every(function (c) { return hexD.indexOf(c) >= 0; }),
    hexD.join(","));
  check("C4: tàu KHÔNG còn màu cũ (rồng xanh lá #1E9E6A, lửa cam #F05A28, cửa sổ xanh #7DD3FC)",
    ["1E9E6A", "F05A28", "7DD3FC"].every(function (c) { return hexD.indexOf(c) < 0; }));

  /* ================= E. Desktop (dùng d0: matchMedia coarse=false) ================= */
  d0.w.G71LuyenGo.start();
  await sleep(120);
  const wD = d0.w, stD = wD.G71LuyenGo._st;
  check("E0: trận desktop đã bắt đầu (có _st)", !!stD);
  check("E1 (S11): desktop KHÔNG còn bàn phím tự vẽ #g71Kb", !wD.document.querySelector("#g71Kb"));
  check("E2 (S11): desktop CÓ ô nhập thật (dùng bàn phím gốc)", !!wD.document.querySelector("#g71TypeInput"));
  const inpD = wD.document.querySelector("#g71TypeInput");
  check("E3 (S5+S11): không còn #g71Hint; ô nhập thật có placeholder nhắc gõ",
    !wD.document.querySelector("#g71Hint") && !!inpD && (inpD.getAttribute("placeholder") || "").indexOf("gõ") >= 0,
    inpD ? inpD.getAttribute("placeholder") : "no input");
  const tdi = firstLongWord(stD, 3);
  check("E4: có từ dài ≥3 chữ để gõ thử bằng phím vật lý", tdi >= 0);
  if (tdi >= 0 && stD) {
    makeVisible(stD, tdi);
    const twD = stD.words[tdi], wdD = twD.type || twD.w;
    wD.document.dispatchEvent(new wD.KeyboardEvent("keydown", { key: wdD.charAt(0) }));
    check("E5: keydown desktop gõ đúng chữ đầu → tiến trình 1 (bàn phím vật lý vẫn chơi được)",
      twD.progress === 1, "từ=" + wdD + " progress=" + twD.progress);
  }

  /* ================= D. Cảm ứng EN: ô nhập + gõ qua input + Nghĩa ================= */
  const dEn = makeDom("en", true);
  check("D0: dom EN cảm ứng eval sạch", dEn.evalOk, dEn.evalErr);
  dEn.w.G71LuyenGo.start();
  await sleep(120);
  const wEn = dEn.w, stEn = wEn.G71LuyenGo._st;
  check("D1: trận cảm ứng đã bắt đầu (có _st)", !!stEn);
  const input = wEn.document.querySelector("#g71TypeInput");
  check("D2: ô nhập thật tồn tại trên cảm ứng", !!input);
  check("D3: bàn phím tự vẽ KHÔNG còn trong DOM ở chế độ cảm ứng", !wEn.document.querySelector("#g71Kb"));
  if (input) {
    check("D4: input lang=en, inputmode=latin (bàn Latin)", input.getAttribute("lang") === "en" && input.getAttribute("inputmode") === "latin");
    check("D5: input tắt tự sửa/gợi ý (autocapitalize/autocorrect/autocomplete off, spellcheck false)",
      input.getAttribute("autocapitalize") === "off" && input.getAttribute("autocorrect") === "off"
      && input.getAttribute("autocomplete") === "off" && input.getAttribute("spellcheck") === "false");
    check("D6: input được focus ngay khi trận bắt đầu (bàn phím gốc mở lên)", wEn.document.activeElement === input);
    check("D7: input có placeholder rõ ràng", (input.getAttribute("placeholder") || "").indexOf("gõ") >= 0);
  }
  const h2En = wEn.document.querySelector("#g71Stage h2");
  check("D8: tiêu đề đủ '⌨️ Luyện Gõ', không kèm chủ đề gây cắt", !!h2En && h2En.textContent === "⌨️ Luyện Gõ", h2En ? h2En.textContent : "no h2");
  const hudHtml = (wEn.document.querySelector("#g71Hud") || {}).innerHTML || "";
  check("D9: HUD có tim SVG hổ phách, không ký tự ♥", hudHtml.indexOf("<svg") >= 0 && hudHtml.indexOf("♥") < 0);
  check("D10 (S5+S11): không còn #g71Hint; ô nhập thật (placeholder nhắc gõ) thay cho hint",
    !wEn.document.querySelector("#g71Hint") && !!input && (input.getAttribute("placeholder") || "").indexOf("gõ") >= 0,
    input ? input.getAttribute("placeholder") : "no input");
  const ti = firstLongWord(stEn, 3);
  check("D11: có từ dài ≥3 chữ để gõ thử qua ô nhập", ti >= 0);
  if (ti >= 0 && stEn) {
    makeVisible(stEn, ti);
    const tw0 = stEn.words[ti], w0 = tw0.type || tw0.w;
    const first = w0.charAt(0);
    check("D12: từ mục tiêu đúng là từ đã cho vào màn", wEn.G71LuyenGo.logic.targetWord(stEn) === tw0);
    setInput(dEn, first);
    check("D13: gõ đúng chữ đầu qua ô nhập → tiến trình 1, ô nhập giữ đúng tiền tố",
      tw0.progress === 1 && input.value === first, "progress=" + tw0.progress + " value=" + input.value);
    const wrongCh = (w0.charAt(1) === "z") ? "q" : "z";
    setInput(dEn, first + wrongCh);
    check("D14: gõ sai qua ô nhập → chỉ gõ lại: tiến trình giữ nguyên, ký tự sai bị loại, không mất tim",
      tw0.progress === 1 && input.value === first && stEn.hearts === 3,
      "progress=" + tw0.progress + " value=" + input.value + " hearts=" + stEn.hearts);
    for (let i = 1; i < w0.length; i++) setInput(dEn, w0.slice(0, i + 1));
    check("D15: gõ hết từ qua ô nhập → từ xong, +10 điểm, ô nhập trống cho từ mới",
      tw0.status === "done" && stEn.score === 10 && input.value === "",
      "status=" + tw0.status + " score=" + stEn.score + " value=" + input.value);
    /* Thanh Nghĩa: cho từ khác vào màn, chờ một frame rồi đọc lệnh vẽ. */
    let ti2 = -1;
    for (let i = 0; i < stEn.words.length; i++) { if (i !== ti && (stEn.words[i].type || stEn.words[i].w).length >= 3) { ti2 = i; break; } }
    if (ti2 >= 0) {
      makeVisible(stEn, ti2);
      /* v102: cho thêm một từ KHÔNG phải mục tiêu vào màn (y=0.15, cao
         hơn mục tiêu y=0.3) để D18 kiểm được cả hai loại viền. */
      let ti3 = -1;
      for (let i = 0; i < stEn.words.length; i++) { if (i !== ti && i !== ti2 && (stEn.words[i].type || stEn.words[i].w).length >= 3) { ti3 = i; break; } }
      if (ti3 >= 0) { stEn.words[ti3].y = 0.15; stEn.words[ti3].x = 0.2; }
      const tw1 = stEn.words[ti2];
      dEn.stub.calls.length = 0; dEn.stub.gradients.length = 0;
      await sleep(90);
      const texts = dEn.stub.calls.filter(function (c) { return c[0] === "fillText"; }).map(function (c) { return c[1]; });
      /* drawFitText có thể ngắt Nghĩa thành 2 dòng (canvas probe chỉ
         300px) nên nối các dòng bằng dấu cách rồi mới đối chiếu. */
      /* SUA 20/11 v226-fix (D16 flaky, KHONG do v226): thanh Nghia ve
         bang drawFitText toi da 2 dong, nghia dai bi cat boi "…" nen
         "Nghia: " + vi day du khong bao gio xuat hien — tu kich hoat
         (brood/circuit/resuscitate/laryngitis) deu co tu v225 (backup),
         chay lap 3 lan tren cung du lieu: PASS, PASS, FAIL. Kiem dung
         bat bien that: dong dau thanh Nghia phai la tien to cua nghia
         day du cua tu muc tieu (du dai de nhan dien), dong nao khac la
         ve sai nghia — van bat duoc loi ve nghia cua tu khac.
         SUA 10/12 v291-fix (D16 flaky, KHONG do v291): tu duoc xao
         ngau nhien (pickTypingWords shuffle) nen ti2 co the la tu co
         nghia ngan — vd "ticket" vi "vé": thanh Nghia ve DUNG
         "Nghĩa: vé" (9 ky tu, la nghia day du) nhung guard l>=10 danh
         truot (suite v291 chay 1 lan FAIL, chay lai 3 lan PASS).
         Bat bien that: dong la tien to cua nghia day du, VA (du dai
         de nhan dien HOAC chinh la nghia day du). */
      const meanLines = texts.filter(function (t) { return t.indexOf("Nghĩa: ") === 0; });
      check("D16: thanh Nghĩa vẽ đúng nghĩa của từ mục tiêu hiện tại",
        meanLines.length > 0 && meanLines.every(function (ln) { var l = ln.replace(/\s+$/, ""); var full = "Nghĩa: " + tw1.vi; return full.indexOf(l) === 0 && (l.length >= 10 || l === full); }),
        texts.join(" | "));
      const fills = dEn.stub.calls.filter(function (c) { return c[0] === "fill"; }).map(function (c) { return c[1]; });
      const strokes = dEn.stub.calls.filter(function (c) { return c[0] === "stroke"; }).map(function (c) { return c[1]; });
      /* v267 S-6: thanh Nghĩa đổi sang pill hổ phách nhạt trên đầu viên từ mục tiêu — nền rgba(254,243,199,.95) + viền #F59E0B, không còn nền chàm đậm cũ. */
      check("D17: thanh Nghĩa nền hổ phách nhạt rgba(254,243,199,.95) + viền hổ phách, không còn nền chàm cũ",
        fills.indexOf("rgba(254,243,199,.95)") >= 0 && strokes.indexOf("#F59E0B") >= 0 && fills.indexOf("rgba(30,27,75,.85)") < 0);
      /* v102: chuẩn mới — từ MỤC TIÊU (chưa khóa) cũng viền hổ phách
         (D18 cũ "viền chàm nhạt khi chưa khóa" đã thay: mục tiêu viền
         hổ phách, từ khác viền chàm nhạt). */
      check("D18: viên từ mục tiêu viền hổ phách, viên khác viền chàm nhạt, nền chàm đậm",
        fills.indexOf("#1E1B4B") >= 0 && strokes.indexOf("#F59E0B") >= 0 && strokes.indexOf("#C7D2FE") >= 0,
        "strokes=" + strokes.join(","));
      const hexF = collectHexes(dEn.stub);
      const badF = hexF.filter(function (h) { return !PALETTE[h]; });
      check("D19: mọi màu vẽ trong một frame đều thuộc hệ (không màu ngoài bảng)",
        badF.length === 0, "lạ: " + badF.join(",") + " | thấy: " + hexF.join(","));
    } else {
      check("D16: có từ thứ hai để kiểm thanh Nghĩa", false, "không tìm được từ thứ hai");
      check("D17: (bỏ qua vì thiếu từ thứ hai)", false);
      check("D18: (bỏ qua vì thiếu từ thứ hai)", false);
      check("D19: (bỏ qua vì thiếu từ thứ hai)", false);
    }
  } else {
    check("D12: (bỏ qua vì thiếu từ để gõ)", false);
    check("D13: (bỏ qua vì thiếu từ để gõ)", false);
    check("D14: (bỏ qua vì thiếu từ để gõ)", false);
    check("D15: (bỏ qua vì thiếu từ để gõ)", false);
    check("D16: (bỏ qua vì thiếu từ để gõ)", false);
    check("D17: (bỏ qua vì thiếu từ để gõ)", false);
    check("D18: (bỏ qua vì thiếu từ để gõ)", false);
    check("D19: (bỏ qua vì thiếu từ để gõ)", false);
  }

  /* ================= F. Cảm ứng ZH: pinyin ================= */
  const dZh = makeDom("zh", true);
  check("F0: dom ZH cảm ứng eval sạch", dZh.evalOk, dZh.evalErr);
  dZh.w.G71LuyenGo.start();
  await sleep(120);
  const wZh = dZh.w, stZh = wZh.G71LuyenGo._st;
  const inputZh = wZh.document.querySelector("#g71TypeInput");
  check("F1: ZH có ô nhập", !!inputZh);
  if (inputZh) {
    check("F2: ZH lang=zh-Latn, inputmode=latin (gõ pinyin bằng chữ Latin)",
      inputZh.getAttribute("lang") === "zh-Latn" && inputZh.getAttribute("inputmode") === "latin");
  }
  let zhi = -1;
  if (stZh) {
    for (let i = 0; i < stZh.words.length; i++) {
      const wd = stZh.words[i];
      if (wd.type && wd.type !== wd.w && wd.type.length >= 2) { zhi = i; break; }
    }
  }
  check("F3: có từ tiếng Trung kèm pinyin để gõ thử", zhi >= 0);
  if (zhi >= 0) {
    makeVisible(stZh, zhi);
    const twZ = stZh.words[zhi], py = twZ.type;
    setInput(dZh, py.charAt(0));
    check("F4: gõ đúng chữ pinyin đầu qua ô nhập → tiến trình 1", twZ.progress === 1, "pinyin=" + py);
  }

  /* ================= G. Cảm ứng TP: Hangul + IME composition ================= */
  const dTp = makeDom("tp", true);
  check("G0: dom TP cảm ứng eval sạch", dTp.evalOk, dTp.evalErr);
  dTp.w.G71LuyenGo.start();
  await sleep(120);
  const wTp = dTp.w, stTp = wTp.G71LuyenGo._st;
  const inputTp = wTp.document.querySelector("#g71TypeInput");
  check("G1: TP có ô nhập", !!inputTp);
  if (inputTp) {
    check("G2: TP lang=ko-KR, inputmode=text (bàn Hangul theo lang — chuẩn WHATWG không có keyword hangul)",
      inputTp.getAttribute("lang") === "ko-KR" && inputTp.getAttribute("inputmode") === "text");
  }
  const tpi = firstLongWord(stTp, 2);
  check("G3: có từ tiếng Hàn dài ≥2 âm tiết để gõ thử", tpi >= 0);
  if (tpi >= 0 && inputTp) {
    makeVisible(stTp, tpi);
    const twT = stTp.words[tpi], tw = twT.type || twT.w;
    const firstSyl = tw.charAt(0);
    /* Đang ghép dở: compositionstart + input với jamo ㅎ → KHÔNG tính sai. */
    inputTp.value = "ㅎ";
    inputTp.dispatchEvent(new wTp.Event("compositionstart", { bubbles: true }));
    inputTp.dispatchEvent(new wTp.Event("input", { bubbles: true }));
    check("G4: chữ Hangul đang ghép dở không bị tính sai (tiến trình 0, ô nhập giữ 'ㅎ')",
      twT.progress === 0 && inputTp.value === "ㅎ", "progress=" + twT.progress + " value=" + inputTp.value);
    /* Ghép xong: compositionend với âm tiết đầy đủ → khớp đúng từ. */
    inputTp.value = firstSyl;
    inputTp.dispatchEvent(new wTp.Event("compositionend", { bubbles: true }));
    inputTp.dispatchEvent(new wTp.Event("input", { bubbles: true }));
    check("G5: ghép xong âm tiết đầu qua IME → tiến trình 1, ô nhập giữ âm tiết",
      twT.progress === 1 && inputTp.value === firstSyl, "progress=" + twT.progress + " value=" + inputTp.value + " từ=" + tw);
  }

  /* ================= H. Cảm ứng TC: bàn Latin ================= */
  const dTc = makeDom("tc", true);
  check("H0: dom TC cảm ứng eval sạch", dTc.evalOk, dTc.evalErr);
  dTc.w.G71LuyenGo.start();
  await sleep(120);
  const inputTc = dTc.w.document.querySelector("#g71TypeInput");
  check("H1: TC có ô nhập lang=en, inputmode=latin (bàn Latin như EN)",
    !!inputTc && inputTc.getAttribute("lang") === "en" && inputTc.getAttribute("inputmode") === "latin");

  console.log("TONG LUYEN GO NATIVE v101: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})();