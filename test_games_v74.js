/* Probe đồ họa + bố cục sân 3 game v74 cho điện thoại dọc.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_games_v74.js
   Kiểm tra những gì jsdom đo được: HUD một dòng, hướng dẫn thu gọn sau
   nút "?", tim thống nhất, chữ tự thu/ngắt vừa vật chứa (mock canvas),
   mây neo mép phải không tràn, bong bóng mỗi khe một viên không chồng nhau,
   logic thắng/thua/XP không đổi, cache bump v74, mục Bổ sung nội dung còn
   nguyên. Vẻ đẹp render thật + cảm giác máy thật KHÔNG đo được bằng probe
   này — cần kiểm live + điện thoại thật của Bùi. Không đẩy live. */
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

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 4 file g71 nạp được (eval sạch)", evalOk, evalErr);
const G = w.G71;
check("helper đồ họa v74 tồn tại", G && ["clamp", "fitSize", "wrapLines", "fitFont", "drawFitText",
  "cloudGeom", "drawCloudWide", "bubbleSlotX", "bubbleRadius",
  "paintSpace", "paintSky", "paintSea"].every(function (k) { return typeof G[k] === "function"; }));

/* ---- Tim thống nhất ---- */
{
  const h3 = G.hearts(3), h0 = G.hearts(0), h2 = G.hearts(2);
  check("tim đầy là SVG hổ phách, không còn ký tự ♥/♡ (SUA 06/11 v101: tim vector theo ART_DIRECTION §9)",
    h3.indexOf("<svg") >= 0 && h3.indexOf("♥") < 0 && h3.indexOf("♡") < 0 && h3.indexOf("❤") < 0
    && (h3.match(/#F59E0B/g) || []).length === 3);
  check("tim mất là SVG xám, không lẫn ♥", h0.indexOf("<svg") >= 0 && h0.indexOf("♥") < 0 && (h0.match(/#9CA3AF/g) || []).length === 3);
  check("2 tim: đúng 2 SVG hổ phách + 1 SVG xám", (h2.match(/#F59E0B/g) || []).length === 2 && (h2.match(/#9CA3AF/g) || []).length === 1 && (h2.match(/<svg/g) || []).length === 3);
}

/* ---- Căn chữ thuần (không cần canvas thật) ---- */
{
  const m = function (t, sz) { return t.length * sz * 0.55; };
  const s1 = G.fitSize(m, "communication", 120, 18, 11);
  check("fitSize thu chữ dài vừa 120px", s1 < 18 && m("communication", s1) <= 120, "size=" + s1);
  const s1b = G.fitSize(m, "cross-cultural communication", 120, 18, 11);
  check("fitSize chạm sàn min khi chữ quá dài", s1b === 11);
  const s2 = G.fitSize(m, "cat", 120, 18, 11);
  check("fitSize giữ nguyên chữ ngắn", s2 === 18);
  /* wrapLines nhận hàm đo 1 đối số (cỡ chữ đã gắn sẵn), như drawFitText dùng. */
  const m16 = function (t) { return m(t, 16); };
  const lines = G.wrapLines(m16, "to bridge the digital divide", 100);
  check("wrapLines ngắt cụm dài thành nhiều dòng vừa khung", lines.length >= 2
    && lines.every(function (ln) { return m16(ln) <= 100; }), JSON.stringify(lines));
  const one = G.wrapLines(m, "cross-cultural", 50);
  check("wrapLines giữ từ đơn dài nguyên một dòng để thu sau", one.length === 1 && one[0] === "cross-cultural");
}

/* ---- drawFitText qua mock canvas ---- */
function mockCtx() {
  let size = 16;
  const ctx = {
    calls: [], _font: "",
    save() {}, restore() {},
    measureText(t) { return { width: t.length * size * 0.55 }; },
    fillText(t, x, y) { this.calls.push(["fill", t, x, y]); },
    strokeText(t, x, y) { this.calls.push(["stroke", t, x, y]); }
  };
  Object.defineProperty(ctx, "font", {
    get() { return this._font; },
    set(v) { this._font = v; const mm2 = /(\d+)px/.exec(v); if (mm2) size = parseInt(mm2[1], 10); }
  });
  ctx._size = function () { return size; };
  return ctx;
}
{
  const ctx = mockCtx();
  const r = G.drawFitText(ctx, "cross-cultural communication", 180, 100, 120, 18, 11, 2, "700");
  const fills = ctx.calls.filter(function (c) { return c[0] === "fill"; });
  const okW = fills.every(function (c) { return c[1].length * r.size * 0.55 <= 120 + 0.01; });
  check("drawFitText: từ dài thu nhỏ + ngắt 2 dòng, không dòng nào quá khung",
    r.size < 18 && r.lines.length === 2 && okW, "size=" + r.size + " lines=" + JSON.stringify(r.lines));
  const ctx2 = mockCtx();
  const r2 = G.drawFitText(ctx2, "cross-cultural communication", 180, 100, 30, 18, 11, 1, "700");
  const last = ctx2.calls.filter(function (c) { return c[0] === "fill"; }).pop();
  check("drawFitText: khung quá hẹp thì cắt bằng … trong 1 dòng",
    r2.lines.length === 1 && /…$/.test(r2.lines[0]) && last[1].length * r2.size * 0.55 <= 30 + 0.01,
    JSON.stringify(r2.lines));
  const ctx3 = mockCtx();
  const r3 = G.drawFitText(ctx3, "a folk tale", 100, 50, 200, 16, 10, 3, "700", "rgba(255,255,255,.9)");
  check("drawFitText: halo vẽ viền trắng trước chữ", ctx3.calls.some(function (c) { return c[0] === "stroke"; }) && r3.size === 16);
}

/* ---- Mây Rồng Bay: neo mép phải, không tràn, không chạm làn kề ---- */
{
  const cases = [[360, 640], [390, 844], [320, 568], [1200, 800]];
  const ok = cases.every(function (c) {
    const W = c[0], H = c[1], g = G.cloudGeom(W, H);
    return g.cx + g.hw <= W - 12 + 0.01
      && g.cx - g.hw > W * 0.3
      && 2 * g.hh <= 0.28 * H - 8;
  });
  check("cloudGeom: mây trong mép phải, trái mây ngoài vùng rồng, 2 mây kề không chạm", ok,
    cases.map(function (c) { const g = G.cloudGeom(c[0], c[1]); return c[0] + "x" + c[1] + " hw=" + g.hw.toFixed(1) + " hh=" + g.hh.toFixed(1) + " cx=" + g.cx.toFixed(1); }).join(" | "));
}

/* ---- Bong bóng: mỗi khe một viên, bán kính không vượt khe ---- */
{
  const words = ["cat", "live shopping", "a folk tale", "to bridge the digital divide", "cross-cultural communication"];
  const ok = [320, 360, 390, 1200].every(function (W) {
    const slotW = W / 4;
    const radiiOk = words.every(function (wd) {
      const r = G.bubbleRadius(wd, slotW);
      return r <= slotW / 2 - 6 + 0.01 && r >= 24;
    });
    /* 4 khe thật (slot 0..3), mỗi khe thử bằng từ dài nhất. */
    const slotsOk = [0, 1, 2, 3].every(function (i) {
      const r = G.bubbleRadius("to bridge the digital divide", slotW);
      const cx = G.bubbleSlotX(W, 4, i);
      return cx - r >= 0 && cx + r <= W;
    });
    return radiiOk && slotsOk;
  });
  const rLong = G.bubbleRadius("to bridge the digital divide", 90);
  check("bubbleRadius + slotX: 4 khe không chồng nhau, từ dài nhất vẫn vừa khe 90px", ok && 2 * rLong <= 90 - 12, "r=" + rLong);
}

/* ---- Sân khấu: HUD một dòng, hướng dẫn thu gọn, canvas không tràn ---- */
{
  const stg = G.openStage("Tiêu đề rất dài để kiểm tra cắt dấu … xem có tràn không", function () {}); /* S5: openStage(title, onClose[, helpText]) — v117 them tham so helpText (tuy chon) */
  try {
    const hud = stg.hud;
    check("HUD sân khấu một dòng, không xuống dòng", hud.style.whiteSpace === "nowrap" && hud.style.flexWrap !== "wrap");
    const h2 = stg.el.querySelector("h2");
    check("tiêu đề sân khấu cắt bằng dấu …", h2 && h2.style.textOverflow === "ellipsis" && h2.style.overflow === "hidden");
    check("có nút ? hướng dẫn, KHÔNG còn thẻ gợi ý #g71Hint (S5: gợi ý dời về tab Hướng dẫn)",
      !!stg.helpBtn && !stg.hint && !w.document.querySelector("#g71Hint"));
    stg.helpBtn.click();
    /* S5 (v117): "?" mở hộp hướng dẫn tại chỗ, không rời sân khấu. */
    check("bấm ? mở hộp hướng dẫn tại chỗ, sân còn, tab không đổi",
      !!w.document.querySelector("#g71Stage") && !!w.document.querySelector("#g71HelpBox")
      && w.eval("curTab") !== "guide");
    check("khung canvas có overflow hidden", stg.wrap.style.overflow === "hidden");
    check("sân khấu có hàm resize theo dõi kích thước thật", typeof stg.resize === "function");
    check("nút Thoát có trong sân khấu", !!stg.el.querySelector("#g71Exit"));
  } finally {
    stg.close();
  }
  check("đóng sân khấu gỡ khỏi DOM", !w.document.querySelector("#g71Stage"));
}

/* ---- Tĩnh: 3 game dùng helper mới, không đổi logic ---- */
{
  const srcs = { go: g71Src[1], dragon: g71Src[2], bubble: g71Src[3] };
  check("tĩnh go (S11): HUD một dòng + chữ vừa viên thuốc + nền vũ trụ + ô nhập gốc thay bàn phím vẽ",
    srcs.go.includes("flex:none") && srcs.go.includes("text-overflow:ellipsis")
    && srcs.go.includes("fitFont") && srcs.go.includes("paintSpace") && srcs.go.includes('id = "g71TypeInput"'));
  check("tĩnh dragon: mây rộng + chữ vừa mây + nền trời + biểu ngữ vừa khung",
    srcs.dragon.includes("cloudGeom") && srcs.dragon.includes("drawCloudWide")
    && srcs.dragon.includes("drawFitText") && srcs.dragon.includes("paintSky"));
  check("tĩnh bubble: khe riêng + chữ vừa bong bóng + nền biển + pháo/rắn lớn hơn",
    srcs.bubble.includes("slotBounds") && srcs.bubble.includes("drawFitText")
    && srcs.bubble.includes("paintSea") && srcs.bubble.includes("H - 64"));
  check("logic không đổi: LG +10, RB +10, BB +9, thắng +10 XP",
    srcs.go.includes("st.score += 10") && srcs.dragon.includes("st.score += 10")
    && srcs.bubble.includes("st.score += 9") && g71Src[0].includes("awardXp(10)"));
  const L = w.G71LuyenGo.logic, R = w.G71RongBay.logic, B = w.G71BanBongBong.logic;
  const stW = L.createState([{ w: "a", vi: "một" }], "T");
  L.tick(stW, 2.0, 1000); /* SUA 06/11 v101: từ phải vào màn (y >= 0) mới gõ được */
  L.typeLetter(stW, "a", 1000);
  const stR = R.createState([{ vi: "mèo", correct: "cat", options: ["cat", "dog", "bird"] }]);
  const stB = B.createState([{ vi: "nghĩa", correct: "cat", options: ["cat", "dog", "bird", "fish"] }]);
  check("logic spot: LG thắng, RB đúng +10, BB đúng +9",
    stW.over === "win" && R.pick(stR, 0).correct === true && stR.score === 10
    && B.pop(stB, "cat").correct === true && stB.score === 9);
}

/* ---- Cache + phạm vi ---- */
check("sw.js bump v77 + nạp 5 file g71, không nạp file cũ (SUA 05/11 lat cat Rong Lua v77: bump cache v76 -> v77); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes("ielts-cache-v359")
  && ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js"].every(function (f) { return swSrc.includes(f); })
  && !/word_adventure|language_quest|coop_room/.test(swSrc));
check("mục Bổ sung nội dung còn nguyên (không đụng v73)", htmlSrc.includes("mineGrpSupplement"));

console.log("TONG GAMES v74: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);