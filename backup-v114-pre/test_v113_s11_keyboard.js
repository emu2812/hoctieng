/* Probe S11 — BỎ bàn phím vẽ, dùng ô nhập thật mở bàn phím gốc.
   Assert theo THIẾT KẾ (Bùi 06:12 08/11: bàn phím vẽ chiếm ~40% màn
   hình trong khi máy đã có bàn phím gốc), không suy từ code vừa viết.
   (a) Không còn nút bàn phím vẽ nào render (#g71KbRl, #g71Kb, nút A–Z).
   (b) Ô nhập thật tồn tại, đúng lang/inputmode theo track (EN/ZH/TP).
   (c) Gõ qua ô nhập (dispatch input) thì game nhận ký tự — đo bằng
       state thật (progress/hp/cleared/score), không đo bằng code mới.
   (d) Gõ phím vật lý (dispatch keydown) vẫn chạy như cũ.
   (e) Nút đổi hệ 1/2/3 còn nguyên và hoạt động (Rồng Lửa).
   Case đối chứng suy từ thiết kế: bàn phím gốc thay bàn phím vẽ thì
   gõ thật vẫn đánh được, gõ sai vẫn chỉ gõ lại, không mất tim.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_s11_keyboard.js
   tại ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_dau_bai.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const rlSrc = g71Src[4], goSrc = g71Src[1];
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

function makeStubCtx() {
  const calls = [];
  const ctx = {
    calls: calls, fillStyle: "", strokeStyle: "", globalAlpha: 1, lineWidth: 1,
    font: "", textAlign: "left", shadowColor: "", shadowBlur: 0,
    createLinearGradient: function () { const g = { stops: [], addColorStop: function (o, c) { this.stops.push([o, c]); } }; return g; },
    fillRect: function () {}, beginPath: function () {}, moveTo: function () {}, lineTo: function () {},
    arc: function () {}, arcTo: function () {}, ellipse: function () {}, quadraticCurveTo: function () {},
    closePath: function () {}, fill: function () {}, stroke: function () {}, save: function () {},
    restore: function () {}, translate: function () {}, rotate: function () {}, scale: function () {},
    clearRect: function () {}, drawImage: function () {}, fillText: function () {},
    measureText: function (s) { return { width: String(s).length * 9 }; }, setLineDash: function () {}
  };
  return ctx;
}
function makeDom(track, touch) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.matchMedia = function (q) {
    return { matches: !!touch && String(q).indexOf("coarse") >= 0, media: q,
      addListener: function () {}, removeListener: function () {},
      addEventListener: function () {}, removeEventListener: function () {} };
  };
  const stub = makeStubCtx();
  w.HTMLCanvasElement.prototype.getContext = function (kind) { return kind === "2d" ? stub : null; };
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  let evalErr = "";
  try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
  catch (e) { evalErr = e.message; }
  if (!evalErr) {
    try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.track='" + track + "'; state.rongLua={gold:30,dict:{},unlocked:1,cleared:{},shield:0}; render();"); }
    catch (e) { evalErr = e.message; }
  }
  return { dom: dom, w: w, evalErr: evalErr };
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.from(w.document.querySelectorAll(sel)); }
function azButtons(w) {
  return qa(w, "#g71Stage button").filter(function (b) { return /^[A-Z]$/.test(norm(b.textContent)); });
}
function setInput(w, inp, val) {
  inp.value = val;
  inp.dispatchEvent(new w.Event("input", { bubbles: true }));
}
function keydown(w, key) {
  w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: key, bubbles: true }));
}
/* Từ mục tiêu Rồng Lửa — cùng luật chọn như game (quái đang khóa, nếu
   không thì quái thấp nhất còn tiến). */
function rlTarget(battle) {
  if (!battle || !battle.words) return null;
  if (battle.active !== null && battle.words[battle.active] && battle.words[battle.active].status === "advancing") return battle.words[battle.active];
  var low = null;
  battle.words.forEach(function (wd) { if (wd.status === "advancing" && (!low || wd.y > low.y)) low = wd; });
  return low;
}
function rlLongWord(battle, minLen) {
  for (var i = 0; i < battle.words.length; i++) {
    var wd = battle.words[i], t = wd.type || wd.w;
    if (wd.status === "advancing" && wd.progress === 0 && t.length >= minLen) return wd;
  }
  return null;
}
function makeVisibleGo(st, idx) {
  st.words.forEach(function (wd, i) { wd.y = (i === idx) ? 0.3 : -1; wd.x = 0.5; });
  st.rocks.length = 0; st.graceUntil = 0;
}
function goLongWord(st, minLen) {
  for (var i = 0; i < st.words.length; i++) {
    var t = st.words[i].type || st.words[i].w;
    if (t.length >= minLen) return i;
  }
  return -1;
}
function wrongCharFor(type) {
  var second = type.charAt(1);
  return second === "z" ? "q" : "z";
}

async function testRL(track, expLang, expInputmode) {
  var tag = "rl-" + track;
  var d = makeDom(track, false);
  var w = d.w;
  check(tag + ": eval sach", d.evalErr === "", d.evalErr);
  if (d.evalErr) { try { w.close(); } catch (e) {} return; }
  w.eval("G71RongLua.start()");
  await sleep(150);
  var topBtn = q(w, "#rlNextLevelTop") || q(w, '[data-rl-level="1"]');
  check(tag + ": co nut Choi ai 1", !!topBtn);
  if (topBtn) topBtn.click();
  await sleep(300);
  var dbg = w.G71RongLua.debug();
  check(tag + ": vao tran battle", dbg.mode === "battle" && !!dbg.battle, "mode=" + dbg.mode);
  if (dbg.mode !== "battle" || !dbg.battle) { try { w.close(); } catch (e) {} return; }
  var battle = dbg.battle;
  /* (a) Không còn nút bàn phím vẽ nào. */
  check(tag + ": khong con #g71KbRl", !q(w, "#g71KbRl"));
  check(tag + ": khong con #g71Kb", !q(w, "#g71Kb"));
  check(tag + ": khong con nut A-Z tu ve", azButtons(w).length === 0, "n=" + azButtons(w).length);
  /* (b) Ô nhập thật, đúng lang/inputmode theo track. */
  var inp = q(w, "#rlTypeInput");
  check(tag + ": co o nhap that #rlTypeInput", !!inp);
  if (inp) {
    check(tag + ": lang=" + expLang, inp.getAttribute("lang") === expLang, "lang=" + inp.getAttribute("lang"));
    check(tag + ": inputmode=" + expInputmode, inp.getAttribute("inputmode") === expInputmode, "inputmode=" + inp.getAttribute("inputmode"));
    check(tag + ": o nhap hien trong tran (block)", inp.style.display === "block", "display=" + inp.style.display);
    check(tag + ": o nhap 1 dong gon (khong phai div ban phim)", inp.tagName === "INPUT" && inp.type === "text", "tag=" + inp.tagName);
  } else {
    check(tag + ": lang=" + expLang, false); check(tag + ": inputmode=" + expInputmode, false);
    check(tag + ": o nhap hien trong tran (block)", false); check(tag + ": o nhap 1 dong gon", false);
  }
  /* (c) Gõ qua ô nhập — đo bằng state thật. */
  var tw = rlTarget(battle);
  var type = tw ? (tw.type || tw.w) : "";
  check(tag + ": co tu muc tieu >=2 ky tu", !!tw && type.length >= 2, "tu=" + type);
  /* TP: composition Hangul — cho compositionend (code moi processRlInput).
     Chay NGAY khi vao tran (active = tu muc tieu), truoc khi go thuong. */
  if (track === "tp" && tw && type.length >= 2 && inp) {
    var syl = type.charAt(0);
    inp.dispatchEvent(new w.Event("compositionstart", { bubbles: true }));
    inp.value = syl;
    inp.dispatchEvent(new w.Event("input", { bubbles: true }));
    await sleep(120);
    check(tag + ": TP go am tiet trong luc composing -> CHO (progress 0, o nhap giu am tiet)",
      tw.progress === 0 && inp.value === syl, "progress=" + tw.progress + " value=" + inp.value);
    inp.dispatchEvent(new w.Event("compositionend", { bubbles: true }));
    check(tag + ": TP compositionend -> am tiet duoc tinh, progress 1",
      tw.progress === 1, "progress=" + tw.progress + " tu=" + type);
    /* Jamo do: ghep do trong luc composing roi compositionend -> bi loai, khong mat tien trinh. */
    inp.dispatchEvent(new w.Event("compositionstart", { bubbles: true }));
    inp.value = syl + "ㅎ";
    inp.dispatchEvent(new w.Event("input", { bubbles: true }));
    await sleep(120);
    check(tag + ": TP jamo do trong luc composing -> CHO (progress 1, o nhap giu)",
      tw.progress === 1 && inp.value === syl + "ㅎ", "progress=" + tw.progress + " value=" + inp.value);
    inp.dispatchEvent(new w.Event("compositionend", { bubbles: true }));
    check(tag + ": TP compositionend jamo do -> bi loai, progress giu 1, o nhap ve tien to dung",
      tw.progress === 1 && inp.value === syl, "progress=" + tw.progress + " value=" + inp.value);
  }
  if (tw && type.length >= 2 && inp) {
    var first = type.charAt(0);
    setInput(w, inp, first);
    check(tag + ": go chu dau qua o nhap -> progress 1", tw.progress === 1, "progress=" + tw.progress + " value=" + inp.value);
    var wrong = wrongCharFor(type);
    setInput(w, inp, first + wrong);
    check(tag + ": go sai qua o nhap -> loai ky tu, progress giu 1, khong mat tim",
      tw.progress === 1 && inp.value === first && battle.hearts === 5,
      "progress=" + tw.progress + " value=" + inp.value + " hearts=" + battle.hearts);
    var hp0 = tw.hp;
    setInput(w, inp, type);
    check(tag + ": go het tu qua o nhap -> quai mat mau/chet",
      tw.hp < hp0 || tw.status === "done", "hp " + hp0 + "->" + tw.hp + " status=" + tw.status);
    check(tag + ": go het tu -> o nhap xoa sach", inp.value === "", "value=" + inp.value);
  } else {
    check(tag + ": go chu dau qua o nhap -> progress 1", false);
    check(tag + ": go sai qua o nhap -> loai ky tu", false);
    check(tag + ": go het tu qua o nhap -> quai mat mau/chet", false);
    check(tag + ": go het tu -> o nhap xoa sach", false);
  }
  /* (d) Phím vật lý vẫn chạy. */
  var tw2 = rlLongWord(battle, 2);
  if (tw2) {
    var t2 = tw2.type || tw2.w;
    keydown(w, t2.charAt(0));
    check(tag + ": phim vat ly (keydown) -> progress 1", tw2.progress === 1, "tu=" + t2 + " progress=" + tw2.progress);
  } else {
    check(tag + ": phim vat ly (keydown) -> progress 1", false, "het tu dai");
  }
  /* (e) Nút đổi hệ 1/2/3 còn nguyên và hoạt động. */
  var elBtns = qa(w, "[data-rl-el]");
  check(tag + ": du 3 nut doi he", elBtns.length === 3, "n=" + elBtns.length);
  keydown(w, "2");
  check(tag + ": phim 2 -> he Nuoc", w.G71RongLua.debug().battle.element === "water", "el=" + w.G71RongLua.debug().battle.element);
  keydown(w, "1");
  check(tag + ": phim 1 -> he Lua", w.G71RongLua.debug().battle.element === "fire", "el=" + w.G71RongLua.debug().battle.element);
  /* Thoát trận: ô nhập biến mất cùng sân. */
  var ex = q(w, "#g71Exit");
  if (ex) ex.click();
  await sleep(80);
  var inpAfter = q(w, "#rlTypeInput");
  check(tag + ": thoat tran -> o nhap khong con hien", !inpAfter || inpAfter.style.display === "none",
    "con=" + !!inpAfter + " display=" + (inpAfter && inpAfter.style.display));
  try { w.close(); } catch (e) {}
}

async function testLG(track, expLang, expInputmode, touch) {
  var tag = "lg-" + track + (touch ? "-touch" : "-desktop");
  var d = makeDom(track, touch);
  var w = d.w;
  check(tag + ": eval sach", d.evalErr === "", d.evalErr);
  if (d.evalErr) { try { w.close(); } catch (e) {} return; }
  w.eval("G71LuyenGo.start()");
  await sleep(150);
  var st = w.G71LuyenGo._st;
  check(tag + ": van chay (20 tu, 3 tim)", !!st && st.total === 20 && st.hearts === 3,
    st ? ("total=" + st.total + " hearts=" + st.hearts) : "no _st");
  if (!st) { try { w.close(); } catch (e) {} return; }
  /* (a) Không còn bàn phím vẽ. */
  check(tag + ": khong con #g71Kb", !q(w, "#g71Kb"));
  check(tag + ": khong con #g71KbToggle", !q(w, "#g71KbToggle"));
  check(tag + ": khong con nut A-Z tu ve", azButtons(w).length === 0, "n=" + azButtons(w).length);
  /* (b) Ô nhập thật, đúng lang/inputmode. */
  var inp = q(w, "#g71TypeInput");
  check(tag + ": co o nhap that #g71TypeInput", !!inp);
  if (inp) {
    check(tag + ": lang=" + expLang, inp.getAttribute("lang") === expLang, "lang=" + inp.getAttribute("lang"));
    check(tag + ": inputmode=" + expInputmode, inp.getAttribute("inputmode") === expInputmode, "inputmode=" + inp.getAttribute("inputmode"));
  } else {
    check(tag + ": lang=" + expLang, false); check(tag + ": inputmode=" + expInputmode, false);
  }
  /* (c) Gõ qua ô nhập — đo bằng state thật. */
  var ti = goLongWord(st, 3);
  check(tag + ": co tu dai >=3 chu", ti >= 0);
  if (ti >= 0 && inp) {
    makeVisibleGo(st, ti);
    var tw0 = st.words[ti], w0 = tw0.type || tw0.w;
    var first = w0.charAt(0);
    setInput(w, inp, first);
    check(tag + ": go chu dau qua o nhap -> progress 1", tw0.progress === 1, "progress=" + tw0.progress);
    var wrong = wrongCharFor(w0);
    setInput(w, inp, first + wrong);
    check(tag + ": go sai qua o nhap -> loai ky tu, progress giu 1, khong mat tim",
      tw0.progress === 1 && inp.value === first && st.hearts === 3,
      "progress=" + tw0.progress + " value=" + inp.value + " hearts=" + st.hearts);
    setInput(w, inp, w0);
    check(tag + ": go het tu qua o nhap -> tu xong, +10 diem",
      tw0.status === "done" && st.cleared === 1 && st.score === 10,
      "status=" + tw0.status + " cleared=" + st.cleared + " score=" + st.score);
  } else {
    check(tag + ": go chu dau qua o nhap -> progress 1", false);
    check(tag + ": go sai qua o nhap -> loai ky tu", false);
    check(tag + ": go het tu qua o nhap -> tu xong, +10 diem", false);
  }
  /* (d) Phím vật lý vẫn chạy. */
  var ti2 = -1;
  for (var i = 0; i < st.words.length; i++) {
    if (i !== ti && (st.words[i].type || st.words[i].w).length >= 3) { ti2 = i; break; }
  }
  if (ti2 >= 0) {
    makeVisibleGo(st, ti2);
    var tw1 = st.words[ti2], w1 = tw1.type || tw1.w;
    keydown(w, w1.charAt(0));
    check(tag + ": phim vat ly (keydown) -> progress 1", tw1.progress === 1, "tu=" + w1 + " progress=" + tw1.progress);
  } else {
    check(tag + ": phim vat ly (keydown) -> progress 1", false, "thieu tu thu hai");
  }
  try { w.close(); } catch (e) {}
}

/* TP Luyện Gõ: composition Hangul trên DOM MỚI (không chung DOM với các
   lượt gõ trước — từ đang khóa còn dở sẽ khiến ký tự gõ vào từ khác bị
   loại đúng luật, không phải lỗi composition; test cũ v102 cũng dùng
   DOM riêng cho mục này). */
async function testLG_TP_Composition() {
  var tag = "lg-tp-composition";
  var d = makeDom("tp", false);
  var w = d.w;
  check(tag + ": eval sach", d.evalErr === "", d.evalErr);
  if (d.evalErr) { try { w.close(); } catch (e) {} return; }
  w.eval("G71LuyenGo.start()");
  await sleep(150);
  var st = w.G71LuyenGo._st;
  var inp = q(w, "#g71TypeInput");
  check(tag + ": co van + o nhap", !!st && !!inp);
  if (!st || !inp) { try { w.close(); } catch (e) {} return; }
  var ti = goLongWord(st, 2);
  check(tag + ": co tu Hangul >=2 am tiet", ti >= 0);
  if (ti < 0) { try { w.close(); } catch (e) {} return; }
  makeVisibleGo(st, ti);
  var twT = st.words[ti], twS = twT.type || twT.w;
  var syl = twS.charAt(0);
  inp.dispatchEvent(new w.Event("compositionstart", { bubbles: true }));
  inp.value = syl;
  inp.dispatchEvent(new w.Event("input", { bubbles: true }));
  await sleep(120);
  check(tag + ": go am tiet trong luc composing -> CHO (progress 0, o nhap giu am tiet)",
    twT.progress === 0 && inp.value === syl, "progress=" + twT.progress + " value=" + inp.value);
  inp.dispatchEvent(new w.Event("compositionend", { bubbles: true }));
  check(tag + ": compositionend -> am tiet duoc tinh, progress 1",
    twT.progress === 1, "progress=" + twT.progress + " tu=" + twS);
  /* Jamo dở: không bị tính sai. */
  var ti2 = -1;
  for (var i = 0; i < st.words.length; i++) {
    if (i !== ti && (st.words[i].type || st.words[i].w).length >= 2) { ti2 = i; break; }
  }
  if (ti2 >= 0) {
    makeVisibleGo(st, ti2);
    var twT2 = st.words[ti2];
    inp.value = "ㅎ";
    inp.dispatchEvent(new w.Event("compositionstart", { bubbles: true }));
    inp.dispatchEvent(new w.Event("input", { bubbles: true }));
    check(tag + ": jamo ghep do (ㅎ) khong bi tinh sai (progress 0, o nhap giu 'ㅎ')",
      twT2.progress === 0 && inp.value === "ㅎ", "progress=" + twT2.progress + " value=" + inp.value);
  } else {
    check(tag + ": jamo ghep do (ㅎ) khong bi tinh sai", false, "thieu tu thu hai");
  }
  try { w.close(); } catch (e) {}
}

(async function () {
  /* 0. Tĩnh: không còn code bàn phím vẽ; còn ô nhập thật; đếm kiểm giữ nguyên. */
  check("tinh-rl: khong con dinh nghia refreshKbRl", rlSrc.indexOf("function refreshKbRl") < 0);
  check("tinh-rl: khong con loi goi refreshKbRl()", rlSrc.indexOf("refreshKbRl();") < 0);
  check("tinh-rl: khong con id g71KbRl", rlSrc.indexOf("g71KbRl") < 0);
  check("tinh-rl: khong con ctrlBar", rlSrc.indexOf("ctrlBar") < 0);
  check("tinh-rl: co o nhap rlTypeInput", rlSrc.indexOf('id = "rlTypeInput"') >= 0);
  check("tinh-rl: giu feed/onKey", rlSrc.indexOf("function feed(ch)") >= 0 && rlSrc.indexOf("function onKey(e)") >= 0);
  check("tinh-lg: khong con id g71Kb", goSrc.indexOf('id = "g71Kb"') < 0);
  check("tinh-lg: khong con refreshKb", goSrc.indexOf("refreshKb") < 0);
  check("tinh-lg: khong con kbToggle/setKbVisible", goSrc.indexOf("kbToggle") < 0 && goSrc.indexOf("setKbVisible") < 0);
  check("tinh-lg: co o nhap g71TypeInput", goSrc.indexOf('id = "g71TypeInput"') >= 0);
  check("tinh-lg: giu feed/onKey/processInput/syncInput",
    goSrc.indexOf("function feed(ch)") >= 0 && goSrc.indexOf("function onKey(e)") >= 0
    && goSrc.indexOf("function processInput") >= 0 && goSrc.indexOf("function syncInput") >= 0);
  function countInFile(s) { return htmlSrc.split(s).length - 1; }
  check("dem: dong cong nguyen van = 3",
    countInFile("Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó.") === 3,
    "n=" + countInFile("Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó."));
  check("dem: dong band = 3", countInFile("Band ước lượng, chỉ để tham khảo") === 3,
    "n=" + countInFile("Band ước lượng, chỉ để tham khảo"));
  check("dem: 'Sang bước gõ' = 7", countInFile("Sang bước gõ") === 7, "n=" + countInFile("Sang bước gõ"));
  check("dem: rlWordLine trong g71_rong_lua.js = 3", rlSrc.split("rlWordLine").length - 1 === 3,
    "n=" + (rlSrc.split("rlWordLine").length - 1));

  /* 1. Rồng Lửa 3 track. */
  await testRL("en", "en", "latin");
  await testRL("zh", "zh-Latn", "latin");
  await testRL("tp", "ko-KR", "text");
  /* 2. Luyện Gõ 3 track (desktop) + 1 lượt cảm ứng EN. */
  await testLG("en", "en", "latin", false);
  await testLG("zh", "zh-Latn", "latin", false);
  await testLG("tp", "ko-KR", "text", false);
  await testLG_TP_Composition();
  await testLG("en", "en", "latin", true);

  console.log("S11_SUMMARY pass=" + pass + " fail=" + fail);
  console.log("DONE");
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("FATAL " + (e && e.stack || e)); process.exit(1); });
