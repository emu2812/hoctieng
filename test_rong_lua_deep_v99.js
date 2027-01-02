/* Probe Rồng Lửa lớp sâu v99 (Chặng 6, phần 2).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_rong_lua_deep_v99.js
   Kiểm tra:
   A. Lớp sâu — (1) thời tiết/mùa theo vùng ảnh hưởng hệ chiêu ×1,5, hiện rõ
      trên HUD + bản đồ; (2) quái yếu theo nhóm từ (từ thật: độ dài + chủ đề),
      đúng nhóm ×2, nhãn hiện trên thẻ quái; (3) bạn đồng hành mở khóa bằng
      trùm vùng, hỗ trợ +1 sát thương hệ / hồi 1 tim sau trận thắng; (4) từ
      quá hạn SRS bị bắt cóc — ải giải cứu riêng, thắng ôn lại đúng lịch SRS
      (EN/TC/TP/ZH); (5) ghép cụm từ/câu thật thành chiêu combo (từ cuối ×3),
      sai chỉ gõ lại.
   B. Sửa lỗi render v98 — (1) thẻ từ không chồng khi quái tụ lại;
      (2) nút "?" bấm được (overlay nằm trong khung canvas, không phủ tiêu đề);
      (3) màn thua có nền trận mờ phía sau; (4) ải 1: gợi ý khóa + khóa sẵn
      quái đầu + quái nhẹ nhàng 30 giây đầu; (5) bàn phím chừa khoảng an toàn.
   C. Nền vùng 2–5 bằng hình ảnh thật — jsdom không có canvas 2D nên dùng
      ctx ghi (recording stub): kiểm từng vùng có đủ lớp nền + màu đúng hệ
      nghệ thuật (chàm + hổ phách + teal) + lớp thời tiết riêng từng vùng.
      Trình duyệt thật/máy thật KHÔNG đo được bằng probe này — cần kiểm live.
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
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 6 file g71 nạp được (eval sạch)", evalOk, evalErr);
const RL = w.G71RongLua, L = RL && RL.logic, G71 = w.G71;
check("G71RongLua + logic + 5 vùng tồn tại", !!RL && !!L && Array.isArray(RL.regions) && RL.regions.length === 5);
check("sw.js CACHE_VERSION đã lên ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('CACHE_VERSION = "ielts-cache-v359"'));

/* ---- ctx ghi (recording stub): jsdom không có canvas 2D nên ghi lại mọi
   lệnh vẽ để kiểm nền + thời tiết + thẻ quái bằng hình ảnh thật (lệnh vẽ). ---- */
function makeStubCtx() {
  const calls = [], gradients = [];
  const ctx = {
    calls: calls, gradients: gradients,
    fillStyle: "", strokeStyle: "", globalAlpha: 1, lineWidth: 1, font: "", textAlign: "left",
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
function countCalls(ctx, kind) { return ctx.calls.filter(function (c) { return c[0] === kind; }).length; }

/* ================= A1. Thời tiết/mùa theo vùng ================= */
{
  const w1 = L.weatherFor(1), w2 = L.weatherFor(2), w3 = L.weatherFor(3), w4 = L.weatherFor(4), w5 = L.weatherFor(5);
  check("thời tiết 5 vùng đúng thiết kế (mưa/hội lửa/giông/tuyết/nóng) — v100: vùng 2 đổi thành Đêm Hội Lửa cho hợp cảnh đêm",
    w1.key === "rain" && w1.element === "water" && w1.season === "Mùa xuân"
    && w2.key === "firefest" && w2.element === "fire" && w2.season === "Mùa hè" && w2.name === "Đêm Hội Lửa"
    && w3.key === "storm" && w3.element === "elec" && w3.season === "Mùa thu"
    && w4.key === "snow" && w4.element === "water" && w4.season === "Mùa đông"
    && w5.key === "heat" && w5.element === "fire" && w5.season === "Mùa khô");
  check("mức tăng thời tiết ×1,5 cho đúng hệ, 1 cho hệ khác",
    L.weatherMult("water", 1) === 1.5 && L.weatherMult("fire", 1) === 1
    && L.weatherMult("fire", 2) === 1.5 && L.weatherMult("elec", 3) === 1.5
    && L.weatherMult("water", 4) === 1.5 && L.weatherMult("fire", 5) === 1.5
    && L.weatherMult("elec", 1) === 1);
  check("damageFor giữ nguyên khi không có thời tiết; ×1,5 làm tròn số nguyên",
    L.damageFor(3, 1, true, 0) === 2 && L.damageFor(3, 1, false, 0) === 1
    && L.damageFor(3, 1, true, 0, 1.5) === 3 && L.damageFor(3, 1, false, 0, 1.5) === 2
    && L.damageFor(3, 1, true, 2, 1.5) === 9 && L.damageFor(9, 1, true, 0, 1.5) === 5);
  /* Tích hợp trong trận: vùng 1 mưa → chiêu Nước được tăng, chiêu Lửa không. */
  const stW = L.createBattle([{ w: "cat", vi: "mèo" }], { level: 1, battle: 1, region: 1, hearts: 5, element: "water" });
  stW.words[0].weak = "water"; stW.words[0].groupWeak = "emotion";
  let rW = L.typeLetter(stW, "c", 1000, "water", 1);
  rW = L.typeLetter(stW, "a", 1100, "water", 1);
  rW = L.typeLetter(stW, "t", 1200, "water", 1);
  check("trận vùng 1: chiêu Nước đúng hệ thời tiết +50% (sát thương 3, có cờ)",
    rW.dmg === 3 && rW.weatherBoost === true && rW.match === true, "dmg=" + rW.dmg);
  const stF = L.createBattle([{ w: "dog", vi: "chó" }], { level: 1, battle: 1, region: 1, hearts: 5, element: "fire" });
  stF.words[0].weak = "water"; stF.words[0].groupWeak = "emotion";
  let rF = L.typeLetter(stF, "d", 1000, "fire", 1);
  rF = L.typeLetter(stF, "o", 1100, "fire", 1);
  rF = L.typeLetter(stF, "g", 1200, "fire", 1);
  check("trận vùng 1: chiêu Lửa sai hệ thời tiết không tăng (sát thương 1, không cờ)",
    rF.dmg === 1 && rF.weatherBoost === false && rF.match === false, "dmg=" + rF.dmg);
}

/* ================= A2. Quái yếu theo nhóm từ ================= */
{
  const gLong = L.wordGroups({ w: "waterfall", type: "waterfall", theme: "Nature", vi: "thác nước" });
  const gEmo = L.wordGroups({ w: "happy", type: "happy", theme: "Feelings", vi: "vui vẻ" });
  const gNone = L.wordGroups({ w: "cat", type: "cat", theme: "", vi: "mèo" });
  check("nhóm từ từ dữ liệu thật: dài + thiên nhiên / cảm xúc / không nhóm",
    gLong.indexOf("long") >= 0 && gLong.indexOf("nature") >= 0
    && gEmo.indexOf("emotion") >= 0 && gEmo.indexOf("long") < 0
    && gNone.length === 0, JSON.stringify([gLong, gEmo, gNone]));
  const stG = L.createBattle([{ w: "waterfall", vi: "thác nước", theme: "Nature", type: "waterfall" }],
    { level: 2, battle: 1, region: 1, hearts: 5, element: "fire" });
  stG.words[0].weak = "fire"; stG.words[0].groupWeak = "long";
  let rG = null;
  "waterfall".split("").forEach(function (ch, i) { rG = L.typeLetter(stG, ch, 1000 + i * 100, "fire", 1); });
  check("đúng nhóm từ quái sợ: sát thương ×2 (3 → 6), quái chết, có cờ",
    rG.dmg === 6 && rG.groupHit === true && rG.killed === true, "dmg=" + rG.dmg);
  const stG2 = L.createBattle([{ w: "waterfall", vi: "thác nước", theme: "Nature", type: "waterfall" }],
    { level: 2, battle: 1, region: 1, hearts: 5, element: "fire" });
  stG2.words[0].weak = "fire"; stG2.words[0].groupWeak = "emotion";
  let rG2 = null;
  "waterfall".split("").forEach(function (ch, i) { rG2 = L.typeLetter(stG2, ch, 1000 + i * 100, "fire", 1); });
  check("sai nhóm từ quái sợ: không nhân đôi (sát thương 3), quái còn 1 máu",
    rG2.dmg === 3 && rG2.groupHit === false && stG2.words[0].hp === 1, "dmg=" + rG2.dmg);
  /* Nhãn nhóm từ hiện trên thẻ quái (vẽ bằng stub). */
  const stub = makeStubCtx();
  const mTag = { w: "waterfall", vi: "thác nước", type: "waterfall", weak: "fire", groupWeak: "long",
    groups: ["long", "nature"], hp: 4, maxHp: 4, progress: 0, status: "advancing", x: 0.5, y: 0.4, isBoss: false };
  RL.art.drawMonster(stub, mTag, 800, 500, 1000, false);
  /* v267 C-3: BỎ nhãn "Sợ từ…" trên quái — yếu hệ hiện bằng huy hiệu (đĩa màu hệ + icon) KÈM tên hệ bằng chữ ngay cạnh ("Lửa"). */
  check("nhãn điểm yếu hệ vẽ trên thẻ quái (tên hệ 'Lửa', không còn 'Sợ từ…')",
    stub.calls.some(function (c) { return c[0] === "fillText" && String(c[1]) === "Lửa"; })
    && !stub.calls.some(function (c) { return c[0] === "fillText" && String(c[1]).indexOf("Sợ từ") >= 0; }),
    JSON.stringify(stub.calls.filter(function (c) { return c[0] === "fillText"; }).map(function (c) { return c[1]; })));
}

/* ================= A3. Bạn đồng hành ================= */
{
  check("mở khóa bạn đồng hành theo trùm vùng đã qua",
    JSON.stringify(RL.unlockedCompanions({ progress: { "1": { cleared: { "10": true } } } })) === '["sparrow"]'
    && JSON.stringify(RL.unlockedCompanions({ progress: { "1": { cleared: { "10": true } }, "2": { cleared: { "10": true } }, "4": { cleared: { "10": true } } } })) === '["sparrow","turtle","rabbit"]'
    && RL.unlockedCompanions({ progress: { "1": { cleared: {} } } }).length === 0);
  check("bạn đồng hành: Sẻ Lửa Lửa +1, Đom Đóm Điện +1, Rùa Nước hồi 1 tim",
    L.companionDmgBonus("fire", ["sparrow"]) === 1 && L.companionDmgBonus("water", ["sparrow"]) === 0
    && L.companionDmgBonus("elec", ["firefly", "sparrow"]) === 1 && L.companionDmgBonus("fire", []) === 0
    && L.companionHeal(["turtle"]) === 1 && L.companionHeal([]) === 0 && L.companionHeal(["sparrow"]) === 0);
  const stC = L.createBattle([{ w: "cat", vi: "mèo" }], { level: 1, battle: 1, region: 1, hearts: 5, element: "fire" });
  stC.words[0].weak = "fire"; stC.words[0].groupWeak = "emotion";
  let rC = null;
  "cat".split("").forEach(function (ch, i) { rC = L.typeLetter(stC, ch, 1000 + i * 100, "fire", 1, ["sparrow"]); });
  check("Sẻ Lửa: chiêu Lửa +1 (2 → 3), có cờ compBonus",
    rC.dmg === 3 && rC.compBonus === 1, "dmg=" + rC.dmg);
  const stC0 = L.createBattle([{ w: "cat", vi: "mèo" }], { level: 1, battle: 1, region: 1, hearts: 5, element: "fire" });
  stC0.words[0].weak = "fire"; stC0.words[0].groupWeak = "emotion";
  let rC0 = null;
  "cat".split("").forEach(function (ch, i) { rC0 = L.typeLetter(stC0, ch, 1000 + i * 100, "fire", 1, []); });
  check("chưa mở bạn đồng hành: sát thương giữ nguyên (2), compBonus 0",
    rC0.dmg === 2 && rC0.compBonus === 0, "dmg=" + rC0.dmg);
}

/* ================= A5. Ghép cụm từ/câu (logic thuần) ================= */
{
  const phEn = L.phraseFor({ w: "agreement", vi: "thỏa thuận", col: "reach an agreement", ex: "Both companies reached an agreement yesterday." }, []);
  check("cụm EN từ col thật: 3 từ, đúng thứ tự",
    !!phEn && phEn.display === "reach an agreement" && phEn.parts.length === 3
    && phEn.parts.map(function (p) { return p.type; }).join("|") === "reach|an|agreement");
  const phTc = L.phraseFor({ w: "contract", vi: "hợp đồng", col: "sign a contract", ex: "Please sign the contract." }, []);
  check("cụm TC từ col thật: 'sign a contract'",
    !!phTc && phTc.parts.length === 3 && phTc.parts[0].type === "sign");
  w.eval("state.track = 'tp';");
  const phTp = L.phraseFor({ w: "가족", vi: "gia đình", col: "", ex: "이것은 가족입니다." }, []);
  w.eval("state.track = 'en';");
  check("cụm TP từ câu ví dụ thật: 2 từ, bỏ dấu câu cuối",
    !!phTp && phTp.display === "이것은 가족입니다" && phTp.parts.length === 2
    && phTp.parts[0].type === "이것은" && phTp.parts[1].type === "가족입니다");
  check("không có col/ex thì không có cụm (quái thường)",
    L.phraseFor({ w: "cat", vi: "mèo", col: "", ex: "" }, []) === null
    && L.phraseFor({ w: "cat", vi: "mèo" }, []) === null);
  check("phraseSpaced nối các từ bằng dấu cách",
    L.phraseSpaced({ parts: [{ text: "reach", type: "reach" }, { text: "an", type: "an" }] }) === "reach an");
  /* Chơi quái cụm thật: từng từ một chiêu, từ cuối ×3. */
  const phrase = { display: "reach an agreement", vi: "thỏa thuận",
    parts: [{ text: "reach", type: "reach" }, { text: "an", type: "an" }, { text: "agreement", type: "agreement" }] };
  const stP = L.createBattle([{ w: "agreement", vi: "thỏa thuận", theme: "Business",
    type: "reachanagreement", headType: "agreement", phrase: phrase }],
    { level: 10, battle: 2, region: 1, hearts: 5, element: "fire" });
  stP.words[0].weak = "fire"; stP.words[0].groupWeak = "emotion";
  check("quái cụm: HP 12 (ải 10 vùng 1), isPhrase đúng",
    stP.words[0].hp === 12 && stP.words[0].isPhrase === true && stP.words[0].phrase.parts.length === 3);
  let rP = null;
  "reach".split("").forEach(function (ch, i) { rP = L.typeLetter(stP, ch, 1000 + i * 100, "fire", 1, []); });
  check("từ 1 trong cụm xong: một chiêu (sát thương 2), quái còn 10 máu, chưa combo",
    rP.completed === true && rP.part === true && rP.comboPart === false && rP.dmg === 2 && stP.words[0].hp === 10, "dmg=" + rP.dmg);
  "an".split("").forEach(function (ch, i) { rP = L.typeLetter(stP, ch, 2000 + i * 100, "fire", 1, []); });
  check("từ 2 trong cụm xong: chiêu combo ×2 (sát thương 4), quái còn 6 máu",
    rP.completed === true && rP.part === true && rP.comboPart === false && rP.dmg === 4 && stP.words[0].hp === 6, "dmg=" + rP.dmg);
  "agreement".split("").forEach(function (ch, i) { rP = L.typeLetter(stP, ch, 3000 + i * 100, "fire", 1, []); });
  check("từ cuối cụm: chiêu combo ×3 (sát thương 27), quái chết",
    rP.completed === true && rP.comboPart === true && rP.dmg === 27 && rP.killed === true, "dmg=" + rP.dmg);
  /* Dấu cách + gõ sai giữa cụm (trận riêng, sau khi xong từ 1 để có combo). */
  const stP2 = L.createBattle([{ w: "agreement", vi: "thỏa thuận", theme: "Business",
    type: "reachanagreement", headType: "agreement", phrase: phrase }],
    { level: 10, battle: 2, region: 1, hearts: 5, element: "fire" });
  stP2.words[0].weak = "fire"; stP2.words[0].groupWeak = "emotion";
  let rP2 = null;
  "reach".split("").forEach(function (ch, i) { rP2 = L.typeLetter(stP2, ch, 1000 + i * 100, "fire", 1, []); });
  const comboBefore = stP2.combo, progBefore = stP2.words[0].progress;
  const rSp = L.typeLetter(stP2, " ", 2000, "fire", 1, []);
  check("dấu cách ở quái cụm: bỏ qua, không mất combo, không tiến trình",
    rSp.ok === true && rSp.ignored === true && stP2.combo === comboBefore && stP2.words[0].progress === progBefore);
  const rWr = L.typeLetter(stP2, "x", 2100, "fire", 1, []);
  check("gõ sai giữa cụm: combo về 0, tiến trình giữ nguyên",
    rWr.wrong === true && stP2.combo === 0 && stP2.words[0].progress === progBefore);
  /* Thẻ cụm vẽ đúng (v117): dòng trên là nghĩa Việt, dòng dưới là gợi ý
     chữ đầu + ô trống — từ ẩn trong lúc đánh, đánh trúng mới hiện lại
     từ đầy đủ kèm nghĩa. */
  const stubP = makeStubCtx();
  const mP = { w: "agreement", vi: "thỏa thuận", type: "reachanagreement", weak: "fire", groupWeak: "emotion",
    groups: ["long"], phrase: phrase, isPhrase: true, partIdx: 0,
    hp: 12, maxHp: 12, progress: 5, status: "advancing", x: 0.5, y: 0.4, isBoss: false };
  check("thẻ cụm: pillLines ra nghĩa + gợi ý (từ 1 đã gõ xong hiện đủ, từ sau chỉ chữ đầu)",
    L.pillLines(mP).top === "thỏa thuận" && L.pillLines(mP).bot === "r e a c h  a _  a _ _ _ _ _ _ _ _",
    JSON.stringify(L.pillLines(mP)));
  RL.art.drawMonsterPill(stubP, mP, 800, 500, 1000, false);
  check("thẻ cụm vẽ nghĩa Việt trên thẻ, không vẽ nguyên cụm (v117: từ ẩn trong lúc đánh)",
    stubP.calls.some(function (c) { return c[0] === "fillText" && String(c[1]) === "thỏa thuận"; })
    && !stubP.calls.some(function (c) { return c[0] === "fillText" && String(c[1]) === "reach an agreement"; }));
}

/* ================= A5 (tiếp). Tỉ lệ cụm theo track + A4. Cứu từ (logic thuần) ================= */
{
  /* Tỉ lệ cụm thật trong kho từng track (đếm thật, không bịa). */
  const rates = w.eval("(function(){ var out = {}; ['en','zh','tc','tp'].forEach(function (tk) {"
    + " state.track = tk; var pool = G71.pool(); var n = 0, tot = 0;"
    + " pool.forEach(function (p) { tot++; try { if (G71RongLua.logic.phraseFor(p, pool)) n++; } catch (e) {} });"
    + " out[tk] = n + '/' + tot; }); state.track = 'en'; return JSON.stringify(out); })()");
  const rateObj = JSON.parse(rates);
  function rateNum(s) { const p = String(s).split("/"); return p[1] > 0 ? (+p[0]) / (+p[1]) : 0; }
  check("kho cụm thật: EN/TC (col) phủ đa số; ZH tách được ít nhất 1 cụm (SUA 29/12 v324: TP tách riêng 2 check dưới — 79 bộ mới chưa có ex nên không tính chung vào ngưỡng 80%)",
    rateNum(rateObj.en) >= 0.8 && rateNum(rateObj.tc) >= 0.8
    && rateNum(rateObj.zh) > 0,
    "tỉ lệ cụm: " + rates);
  /* SUA 29/12 v324: TP tách phạm vi — bộ cũ (chỉ số 0–459) pin phủ câu ví dụ bằng
     đúng hàm phraseFor thật; 79 bộ mới (460–538) pin đúng 3.890 thẻ và 0 thẻ có ex
     (thẻ mới chưa có ví dụ ex/exv — bổ sung sau theo quyết, KHÔNG bịa ví dụ).
     Không hạ ngưỡng chung, không giấu số thiếu. */
  const tpPhrase = w.eval("(function(){ var V = (typeof TP_VOCAB !== 'undefined' ? TP_VOCAB : _globalObject.TP_VOCAB); state.track = 'tp';"
    + " function cnt(a, b) { var tot = 0, n = 0, exn = 0; for (var i = a; i <= b; i++) { (V[i].cards || []).forEach(function (c) { tot++; if (c.ex) exn++; var p = null; try { p = G71RongLua.logic.phraseFor({ w: c.w, vi: c.vi, ex: c.ex || '' }, []); } catch (e) {} if (p) n++; }); } return tot + '/' + n + '/' + exn; }"
    + " var out = { old: cnt(0, 459), nw: cnt(460, 538) }; state.track = 'en'; return JSON.stringify(out); })()");
  const tpPh = JSON.parse(tpPhrase);
  check("SUA 31/12 v332: bo cu 10293/10373->10298/10378 do +5 the A12 vao bo cu (phrase +5, withEx +5); SUA 29/12 v324: TP bộ cũ (0–459) phủ câu ví dụ 10298/10378 (phraseFor thật, ex ≥2 từ)",
    tpPh.old === "10378/10298/10378", "cũ tot/phrase/withEx = " + tpPh.old);
  check("SUA 01/01 v337: TP 79 bộ mới (460–538) đúng 3892 thẻ (3.890 + 고/로맨틱하다), 3892 thẻ có ex, phraseFor tach duoc 3892; SUA 29/12 v324: TP 79 bộ mới (460–538) đúng 3890 thẻ và 0 thẻ có ex (chưa có ví dụ, bổ sung sau)",
    tpPh.nw === "3892/3892/3892", "mới tot/phrase/withEx = " + tpPh.nw);
  /* ZH: một cụm tách được thật — các đoạn đều có pinyin tra từ kho. */
  const zhEx = w.eval("(function(){ state.track = 'zh'; var pool = G71.pool();"
    + " for (var i = 0; i < pool.length; i++) { var ph = null;"
    + " try { ph = G71RongLua.logic.phraseFor(pool[i], pool); } catch (e) {}"
    + " if (ph) return JSON.stringify({ w: pool[i].w, col: pool[i].col, parts: ph.parts }); }"
    + " state.track = 'en'; return ''; })()");
  check("cụm ZH mẫu: tách col thành ≥2 đoạn, mỗi đoạn có pinyin",
    !!zhEx && JSON.parse(zhEx).parts.length >= 2
    && JSON.parse(zhEx).parts.every(function (p) { return p.text && p.type; }), zhEx);
  w.eval("state.track = 'en';");
}
{
  /* EN: từ quá hạn trong state.cards. */
  w.eval("state.cards = { 's0:0': { box: 1, due: '2020-01-01' } };");
  const kidsEn = RL.findKidnapped();
  check("từ EN quá hạn SRS xuất hiện trong danh sách bị bắt cóc",
    kidsEn.length >= 1 && kidsEn[0].key === "s0:0" && kidsEn[0].w && kidsEn[0].vi && kidsEn[0].track === "en",
    "tìm được: " + kidsEn.length + " từ, từ đầu: " + (kidsEn[0] && kidsEn[0].w));
  const beforeDue = w.eval("state.cards['s0:0'].due");
  const okRev = RL.reviewKidnapped({ key: "s0:0", track: "en" });
  const afterEn = w.eval("state.cards['s0:0']");
  check("cứu từ EN: ôn lại đúng lịch SRS (nấc 1 → 2, hẹn lại ngày mới)",
    okRev === true && afterEn.box === 2 && afterEn.due && afterEn.due !== beforeDue && afterEn.due > "2026-11-06",
    "nấc=" + afterEn.box + " hẹn=" + afterEn.due);
  /* ZH: mục hard loại card quá hạn. */
  w.eval("state.track = 'zh'; state.zhHard = { 'test:0': { kind: 'card', han: '你好', pinyin: 'nǐhǎo', vi: 'xin chào', setKey: 'test', idx: 0, fails: 0, streak: 0, level: 0, due: '2020-01-01' } };");
  const kidsZh = RL.findKidnapped();
  check("từ ZH quá hạn (zhHard loại card) xuất hiện trong danh sách bị bắt cóc",
    kidsZh.length >= 1 && kidsZh[0].w === "你好" && kidsZh[0].type === "nihao" && kidsZh[0].track === "zh",
    "tìm được: " + kidsZh.length);
  RL.reviewKidnapped({ key: "test:0", track: "zh" });
  const afterZh = w.eval("state.zhHard['test:0']");
  check("cứu từ ZH: streak +1, hẹn lại theo lịch SRS",
    afterZh.streak === 1 && afterZh.due && afterZh.due > "2026-11-06", "streak=" + afterZh.streak + " hẹn=" + afterZh.due);
  /* TC/TP: thẻ quá hạn theo tcDueCards90/tpDueCards90. */
  const tcId = w.eval("(function(){ var o = tcFlatOrder(); for (var i = 0; i < o.length; i++) { var m = tcStepMeta(o[i]); if (m && m.kind === 'vocab') return o[i]; } return ''; })()");
  w.eval("state.track = 'tc'; state.cards = {}; state.cards['tc:" + tcId + ":0'] = {box:2, due:'2020-01-01'};"); // v103: kho the chung, khoa "tc:{stepId}:{i}" 
  const kidsTc = RL.findKidnapped();
  check("từ TC quá hạn xuất hiện trong danh sách bị bắt cóc",
    kidsTc.length >= 1 && kidsTc[0].key === "tc:" + tcId + ":0" && kidsTc[0].track === "tc", "tìm được: " + kidsTc.length);
  RL.reviewKidnapped({ key: "tc:" + tcId + ":0", track: "tc" }); // v103: khoa kho chung
  const afterTc = w.eval("state.cards['tc:" + tcId + ":0']"); // v103: reviewKidnapped dung vocabBoxJudge tren kho chung 
  check("cứu từ TC: nấc 2 → 3, hẹn lại theo lịch SRS",
    afterTc.box === 3 && afterTc.due && afterTc.due > "2026-11-06", "nấc=" + afterTc.box + " hẹn=" + afterTc.due);
  const tpId = w.eval("(function(){ var o = tpFlatOrder(); for (var i = 0; i < o.length; i++) { var m = tpStepMeta(o[i]); if (m && m.kind === 'vocab') return o[i]; } return ''; })()");
  w.eval("state.track = 'tp'; state.cards = {}; state.cards['tp:" + tpId + ":0'] = {box:1, due:'2020-01-01'};"); // v103: kho the chung, khoa "tp:{stepId}:{i}" 
  const kidsTp = RL.findKidnapped();
  check("từ TP quá hạn xuất hiện trong danh sách bị bắt cóc",
    kidsTp.length >= 1 && kidsTp[0].key === "tp:" + tpId + ":0" && kidsTp[0].track === "tp", "tìm được: " + kidsTp.length);
  RL.reviewKidnapped({ key: "tp:" + tpId + ":0", track: "tp" }); // v103: khoa kho chung
  const afterTp = w.eval("state.cards['tp:" + tpId + ":0']"); // v103: reviewKidnapped dung vocabBoxJudge tren kho chung 
  check("cứu từ TP: nấc 1 → 2, hẹn lại theo lịch SRS",
    afterTp.box === 2 && afterTp.due && afterTp.due > "2026-11-06", "nấc=" + afterTp.box + " hẹn=" + afterTp.due);
  w.eval("state.track = 'en'; state.cards = {}; state.zhHard = {};");
  check("không còn từ quá hạn thì danh sách bị bắt cóc rỗng",
    RL.findKidnapped().length === 0);
}

/* ================= B1. Thẻ từ không chồng khi quái tụ lại ================= */
{
  const stub = makeStubCtx();
  const ms = [
    { w: "waterfall", type: "waterfall", status: "advancing", x: 0.5, y: 0.30, isBoss: false },
    { w: "environment", type: "environment", status: "advancing", x: 0.5, y: 0.32, isBoss: false },
    { w: "temperature", type: "temperature", status: "advancing", x: 0.5, y: 0.34, isBoss: false }
  ];
  L.layoutPills(stub, ms, 800, 500);
  function rect(m) {
    const py = Math.max(m.y * 500, 64);
    const cy = py + 24 * 1.05 + (m._pillDy || 0);
    return { l: m._pillX - m._pillTw / 2, r: m._pillX + m._pillTw / 2, t: cy - m._pillH / 2, b: cy + m._pillH / 2 };
  }
  const rs = ms.map(rect);
  let overlap = false;
  for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
    if (rs[i].l < rs[j].r + 8 && rs[j].l < rs[i].r + 8 && rs[i].t < rs[j].b + 4 && rs[j].t < rs[i].b + 4) overlap = true;
  }
  check("3 quái tụ lại: thẻ từ không chồng nhau sau khi xếp",
    !overlap && ms.every(function (m) { return typeof m._pillX === "number" && typeof m._pillDy === "number"; }),
    "dy=" + ms.map(function (m) { return m._pillDy; }).join(","));
  check("xếp thẻ thật sự dời ít nhất một thẻ (không phải giữ nguyên rồi báo qua)",
    ms.some(function (m) { return m._pillDy !== 0; }), "dy=" + ms.map(function (m) { return m._pillDy; }).join(","));
  check("thẻ đã dời vẫn nằm trong sân (không tràn mép dưới)",
    rs.every(function (r) { return r.t >= 4 && r.b <= 500 - 4; }));
}

/* ================= C. Nền vùng 2–5 bằng hình ảnh thật (ctx ghi) ================= */
{
  const PALETTE_HEX = ["#04060F", "#0B1030", "#1E1B4B", "#312E81", "#4338CA", "#A5B4FC", "#C7D2FE",
    "#B45309", "#F59E0B", "#FBBF24", "#FDE68A", "#FFFBEB", "#0D9488", "#9CA3AF", "#E5E7EB", "#92400E"];
  const PALETTE_RGBA = ["rgba(13,148,136,", "rgba(245,158,11,", "rgba(255,255,255,", "rgba(165,180,252,",
    "rgba(251,191,36,", "rgba(253,230,138,", "rgba(4,6,15,", "rgba(0,0,0,"];
  function paletteOk(ctx) {
    const bad = [];
    ctx.calls.forEach(function (c) {
      ["fill", "stroke", "arc", "ellipse", "fillRect"].forEach(function (k) {
        if (c[0] !== k) return;
        const col = (k === "fill" || k === "arc" || k === "ellipse") ? c[1] : (k === "stroke" ? c[1] : c[5]);
        if (typeof col !== "string" || !col) return;
        if (PALETTE_HEX.indexOf(col) < 0 && !PALETTE_RGBA.some(function (p) { return col.indexOf(p) === 0; })) bad.push(col);
      });
    });
    return bad;
  }
  for (let r = 1; r <= 5; r++) {
    const stub = makeStubCtx();
    RL.art.paint(stub, 800, 500, 1000, r);
    const gradOk = stub.gradients.some(function (g) {
      const cols = g.stops.map(function (s) { return s[1]; });
      return cols.indexOf("#04060F") >= 0 && cols.indexOf("#1E1B4B") >= 0;
    });
    const fullBg = stub.calls.some(function (c) {
      return c[0] === "fillRect" && c[1] === 0 && c[2] === 0 && c[3] === 800 && c[4] === 500 && typeof c[5] === "object";
    });
    const bad = paletteOk(stub);
    check("nền vùng " + r + ": gradient chàm nền + phủ kín sân + đủ lớp vẽ + đúng bảng màu",
      gradOk && fullBg && stub.calls.length >= 20 && bad.length === 0,
      "lệnh vẽ=" + stub.calls.length + ", màu lạ=" + JSON.stringify(bad.slice(0, 3)));
  }
  const s2 = makeStubCtx(); RL.art.paint(s2, 800, 500, 1000, 2);
  check("nền Làng Chài: có cửa sổ đèn hổ phách (fillRect #FBBF24)",
    s2.calls.some(function (c) { return c[0] === "fillRect" && c[5] === "#FBBF24"; }));
  const s3 = makeStubCtx(); RL.art.paint(s3, 800, 500, 1000, 3);
  check("nền Thành Phố: nhiều tòa nhà + cửa sổ (fillRect ≥ 15)",
    countCalls(s3, "fillRect") >= 15, "fillRect=" + countCalls(s3, "fillRect"));
  const s4 = makeStubCtx(); RL.art.paint(s4, 800, 500, 1000, 4);
  check("nền Hang Pha Lê: tinh thể hình tam giác (closePath ≥ 5)",
    countCalls(s4, "closePath") >= 5, "closePath=" + countCalls(s4, "closePath"));
  const s5 = makeStubCtx(); RL.art.paint(s5, 800, 500, 1000, 5);
  check("nền Núi Lửa: núi + dòng dung nham (quadraticCurveTo ≥ 2, có hồ dung nham)",
    countCalls(s5, "quadraticCurveTo") >= 2 && s5.calls.some(function (c) { return c[0] === "ellipse"; }),
    "quad=" + countCalls(s5, "quadraticCurveTo"));
  const s1 = makeStubCtx(); RL.art.paint(s1, 800, 500, 1000, 1);
  check("nền Rừng Xanh (bản vẽ code khi chưa có ảnh): cây + đom đóm (arc ≥ 10)",
    countCalls(s1, "arc") >= 10, "arc=" + countCalls(s1, "arc"));
  /* Lớp thời tiết từng vùng. */
  const wt = [[1, "rain"], [2, "firefest"], [3, "storm"], [4, "snow"], [5, "heat"]];
  wt.forEach(function (pair) {
    const r = pair[0];
    const stub = makeStubCtx();
    RL.art.paintWeather(stub, 800, 500, 100, r);
    let ok = false, detail = "";
    if (r === 1) { ok = countCalls(stub, "stroke") >= 20; detail = "stroke=" + countCalls(stub, "stroke"); }
    if (r === 2) { ok = countCalls(stub, "arc") >= 10 && countCalls(stub, "ellipse") >= 2; detail = "arc=" + countCalls(stub, "arc") + " ellipse=" + countCalls(stub, "ellipse"); }
    if (r === 3) { ok = countCalls(stub, "fillRect") >= 1 && countCalls(stub, "stroke") >= 1; detail = "fillRect=" + countCalls(stub, "fillRect") + " stroke=" + countCalls(stub, "stroke"); }
    if (r === 4) { ok = countCalls(stub, "arc") >= 20; detail = "arc=" + countCalls(stub, "arc"); }
    if (r === 5) { ok = countCalls(stub, "arc") >= 10; detail = "arc=" + countCalls(stub, "arc"); }
    const bad = paletteOk(stub);
    check("thời tiết vùng " + r + " (" + pair[1] + "): hiệu ứng riêng hiện rõ + đúng bảng màu",
      ok && bad.length === 0, detail + ", màu lạ=" + JSON.stringify(bad.slice(0, 3)));
  });
}

/* ================= DOM thật: B2/B3/B4/B5 + giải cứu + chơi vùng mới ================= */
function key(ch) {
  w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: ch }));
}
function typeMonsterWord(b) {
  let idx = -1;
  for (let i = 0; i < b.words.length; i++) if (b.words[i].status === "advancing") { idx = i; break; }
  if (idx < 0) return false;
  L.lockMonster(b, idx);
  const wd = b.words[idx].w;
  for (let j = 0; j < wd.length; j++) key(wd[j]);
  return true;
}
async function winBattle() {
  for (let guard = 0; guard < 600; guard++) {
    const d = RL.debug();
    if (!d.battle || d.battle.over) return d.battle && d.battle.over;
    if (!typeMonsterWord(d.battle)) {
      /* v117: quái sau ở trạng thái "waiting", chỉ kích hoạt ở tick (rAF)
         khi quái trước đã hạ — chờ 1 nhịp rồi thử lại. */
      await sleep(40);
      continue;
    }
    await sleep(30);
  }
  return "guard";
}

(async function () {
  /* --- B2/B4/B5: bản đồ + ải 1 vùng 1 --- */
  w.eval("state.track = 'en'; state.xp = 0; state.rongLua = null; state.cards = {}; state.zhHard = {};");
  RL.start();
  await sleep(30);
  let d = RL.debug();
  check("bản đồ hiện: có dòng thời tiết vùng 1 (Mưa phùn, Nước +50%)",
    !!w.document.querySelector("#rlMap")
    && (w.document.querySelector("#rlMap").textContent || "").indexOf("Mưa phùn") >= 0
    && (w.document.querySelector("#rlMap").textContent || "").indexOf("Nước +50%") >= 0);
  check("bản đồ hiện mục bạn đồng hành (5 bạn v117, đều khóa khi chưa qua trùm)",
    (w.document.querySelector("#rlMap").textContent || "").indexOf("Bạn đồng hành") >= 0
    && (w.document.querySelector("#rlMap").textContent || "").indexOf("Sẻ Lửa") >= 0
    && (w.document.querySelector("#rlMap").textContent || "").indexOf("Rùa Nước") >= 0);
  check("B2: overlay bản đồ nằm trong khung canvas (không phủ tiêu đề)",
    !!w.document.querySelector("#rlMap")
    && w.document.querySelector("#rlMap").parentNode === w.document.querySelector("#g71CanvasWrap")
    && w.document.querySelector("#g71Help").parentNode !== w.document.querySelector("#rlMap"));
  /* S5 (v117): "?" mở hộp hướng dẫn tại chỗ, không rời game. */
  w.document.querySelector("#g71Help").click();
  await sleep(10);
  check("B2 (S5): bấm '?' trên bản đồ mở hộp hướng dẫn tại chỗ, sân còn, tab không đổi",
    !!w.document.querySelector("#g71Stage") && !!w.document.querySelector("#g71HelpBox")
    && w.eval("curTab") !== "guide");
  /* Mở lại bản đồ (openStage dỡ sân cũ kèm hộp) để vào ải 1. */
  RL.start();
  await sleep(30);
  /* Vào ải 1 vùng 1. */
  w.document.querySelector('[data-rl-level="1"]').click();
  await sleep(30);
  d = RL.debug();
  check("B4: vào ải 1 vùng 1 — quái đầu tiên đã khóa sẵn (active khác null)",
    d.mode === "battle" && d.battle && d.battle.active !== null, "active=" + (d.battle && d.battle.active));
  /* v267 D-D13: luật dời khỏi #guideGames (chỉ còn stub + link); luật khóa quái + gõ từ nằm ở thẻ Rồng Lửa trong tab Trò chơi. */
  check("B4 (S5/D-D13): luật khóa quái + gõ từ ở thẻ Rồng Lửa tab Trò chơi (chạm quái để khóa, gõ đúng từ để tung chiêu); quái đầu đã khóa sẵn (check trên)",
    htmlSrc.indexOf("Chạm quái để khóa") >= 0 && htmlSrc.indexOf("gõ đúng từ tung chiêu") >= 0);
  check("B4: trận ải 1 ở chế độ nhẹ nhàng (gentle)",
    d.battle && d.battle.gentle === true);
  /* v267 S-5: thanh hệ + ô nhập gộp thành MỘT hàng #rlBattleRow (flex:none, phần tử cuối của sân); ô nhập flex:1 chung hàng với nút hệ. */
  const kbEl = w.document.querySelector("#rlTypeInput");
  const kbRow = w.document.querySelector("#rlBattleRow");
  check("B5 (S-5): hàng hệ + ô nhập #rlBattleRow không co (flex:none) + là phần tử cuối của sân + ô nhập flex:1 + placeholder nhắc gõ",
    !!kbEl && !!kbRow
    && (kbRow.style.flex === "none" || kbRow.style.flex === "0 0 auto")
    && (kbEl.style.flex === "1" || kbEl.style.flex === "1 1 0%")
    && (kbEl.getAttribute("placeholder") || "").indexOf("gõ") >= 0
    && !!w.document.querySelector("#g71Stage")
    && w.document.querySelector("#g71Stage").lastElementChild === kbRow,
    "rowFlex=" + (kbRow && kbRow.style.flex) + " flex=" + (kbEl && kbEl.style.flex) + " placeholder=" + (kbEl && kbEl.getAttribute("placeholder")));
  /* Nhẹ nhàng (logic thuần): 30 giây đầu quái đi chậm một nửa và không bắn. */
  const gb = L.createBattle([{ w: "cat", vi: "mèo" }], { level: 1, battle: 1, region: 1, hearts: 5 });
  check("B4 (logic): trận ải 1 vùng 1 gentle = true, vùng khác ải 1 gentle = false",
    gb.gentle === true
    && L.createBattle([{ w: "cat", vi: "mèo" }], { level: 1, battle: 1, region: 4, hearts: 5 }).gentle === false
    && L.createBattle([{ w: "cat", vi: "mèo" }], { level: 2, battle: 1, region: 1, hearts: 5 }).gentle === false);
  gb.words[0].y = 0.3; gb.words[0].fireIn = 0;
  L.tick(gb, 0.1, 1000);
  check("B4 (logic): 30 giây đầu quái không bắn",
    gb.bolts.length === 0, "bolts=" + gb.bolts.length);
  const yBefore = gb.words[0].y, sp = gb.words[0].speed;
  L.tick(gb, 1.0, 2000);
  check("B4 (logic): 30 giây đầu quái đi chậm một nửa",
    Math.abs((gb.words[0].y - yBefore) - sp * 0.5) < 0.001, "dy=" + (gb.words[0].y - yBefore) + " nửa tốc=" + sp * 0.5);
  for (let i = 0; i < 31; i++) { gb.words[0].y = 0.05; gb.words[0].speed = 0.01; gb.words[0].fireIn = 0; L.tick(gb, 1.0, 3000 + i * 1000); }
  gb.words[0].y = 0.3; gb.words[0].fireIn = 0;
  const boltsBefore = gb.bolts.length;
  L.tick(gb, 0.1, 40000);
  check("B4 (logic): sau 30 giây quái bắn lại bình thường",
    gb.bolts.length > boltsBefore, "trước=" + boltsBefore + " sau=" + gb.bolts.length);
  /* B3: thua ải — màn thua có nền trận mờ phía sau. */
  d.battle.hearts = 1;
  d.battle.words[0].y = 0.99;
  L.tick(d.battle, 0.5, Date.now());
  key("a");
  for (let w8 = 0; w8 < 25 && RL.debug().mode === "battle"; w8++) await sleep(20);
  d = RL.debug();
  const loseBox = w.document.querySelector("#rlLose");
  check("B3: thua ải hiện màn 'Hết tim rồi!'",
    d.mode === "over" && !!loseBox);
  /* jsdom chuẩn hóa "rgba(4,6,15,.55)" thành "rgba(4, 6, 15, 0.55)" — bỏ khoảng trắng rồi so. */
  const loseBg = ((loseBox && loseBox.style.background) || "").replace(/\s/g, "");
  check("B3: nền màn thua là tối mờ (rgba 4,6,15) — trận đấu còn thấy phía sau",
    !!loseBox && loseBg.indexOf("4,6,15") >= 0 && loseBg.indexOf("255,247,232") < 0,
    "background=" + (loseBox && loseBox.style.background));
  check("B3: màn thua nằm trong khung canvas, canvas trận vẫn còn (nền trận giữ lại)",
    !!loseBox && loseBox.parentNode === w.document.querySelector("#g71CanvasWrap")
    && !!w.document.querySelector("#g71Canvas"));
  w.document.querySelector("#rlLoseMap").click();
  await sleep(20);

  /* --- A4 (DOM): ải giải cứu từ quá hạn --- */
  /* Mồi: tìm một từ EN quá hạn gõ được trong bộ 0 (qua findKidnapped, không chạm CONTENT). */
  let seed = null;
  for (let i = 0; i < 40 && !seed; i++) {
    w.eval("state.cards = { 's0:" + i + "': { box: 1, due: '2020-01-01' } };");
    const k = RL.findKidnapped();
    if (k.length && G71.isTypeable(k[0])) seed = { key: "s0:" + i, w: k[0].w };
  }
  check("tìm được từ EN quá hạn gõ được để làm mồi giải cứu", !!seed, seed && seed.w);
  w.eval("state.cards = { '" + seed.key + "': { box: 1, due: '2020-01-01' } };");
  w.document.querySelector('[data-rl-region-tab="1"]').click();
  await sleep(20);
  check("A4 (DOM): bản đồ hiện thẻ giải cứu khi có từ quá hạn",
    (w.document.querySelector("#rlMap").textContent || "").indexOf("Giải cứu từ bị bắt cóc") >= 0
    && !!w.document.querySelector("#rlRescueBtn"));
  w.document.querySelector("#rlRescueBtn").click();
  await sleep(30);
  d = RL.debug();
  check("A4 (DOM): vào ải giải cứu — quái mang đúng từ quá hạn",
    d.mode === "battle" && d.run && d.run.rescue === true && d.battle
    && d.battle.words.some(function (wd) { return wd.w === seed.w; }),
    "từ quái: " + (d.battle && d.battle.words.map(function (wd) { return wd.w; }).join(", ")));
  check("A4 (DOM): HUD ải giải cứu ghi rõ 'Giải cứu từ'",
    (w.document.querySelector("#g71Hud").textContent || "").indexOf("Giải cứu từ") >= 0);
  const overRescue = await winBattle();
  for (let w8 = 0; w8 < 25 && RL.debug().mode === "battle"; w8++) await sleep(20);
  d = RL.debug();
  const rescueBoxEl = w.document.querySelector("#g71EndScreen");
  /* v121: man ket thuc la man rieng (#g71EndScreen, con truc tiep cua
     #g71Stage), KHONG con nam trong #g71CanvasWrap (khung canvas da an)
     — doc chu o vi tri moi, dong thoi khang dinh thiet ke moi. */
  const rescueBox = ((rescueBoxEl && rescueBoxEl.textContent)
    || (w.document.querySelector("#g71CanvasWrap").textContent || ""));
  check("A4 (DOM): thắng ải giải cứu — hiện 'Đã cứu 1 từ!'",
    overRescue === "win" && rescueBox.indexOf("Đã cứu 1 từ!") >= 0, "over=" + overRescue);
  check("A4 (v121): màn kết thúc là màn riêng ngoài khung canvas",
    !!rescueBoxEl && rescueBoxEl.parentNode === w.document.querySelector("#g71Stage")
    && (w.document.querySelector("#g71CanvasWrap").style.display || "") === "none");
  const afterSeed = w.eval("state.cards['" + seed.key + "']");
  check("A4 (DOM): từ đã cứu được ôn lại đúng lịch SRS (nấc 1 → 2, hẹn mới)",
    afterSeed && afterSeed.box === 2 && afterSeed.due && afterSeed.due > "2026-11-06",
    "nấc=" + (afterSeed && afterSeed.box) + " hẹn=" + (afterSeed && afterSeed.due));
  w.document.querySelector("#g71Exit").click();
  await sleep(20);

  /* --- Chơi vòng thật ở vùng mới (Làng Chài) với lớp sâu bật --- */
  w.eval("state.track = 'en'; state.xp = 100; state.rongLua = null; state.cards = {}; state.zhHard = {};");
  RL.start();
  await sleep(30);
  w.document.querySelector('[data-rl-region-tab="2"]').click();
  await sleep(20);
  check("vùng 2 mở nhờ XP 100: bản đồ hiện Làng Chài + thời tiết Đêm Hội Lửa (v100)",
    (w.document.querySelector("#rlMap").textContent || "").indexOf("Làng Chài") >= 0
    && (w.document.querySelector("#rlMap").textContent || "").indexOf("Đêm Hội Lửa") >= 0);
  w.document.querySelector('[data-rl-level="1"]').click();
  await sleep(30);
  d = RL.debug();
  check("trận vùng 2: HUD hiện thời tiết (Đêm Hội Lửa: Lửa +50%) (v100)",
    d.mode === "battle" && (w.document.querySelector("#g71Hud").textContent || "").indexOf("Đêm Hội Lửa") >= 0
    && (w.document.querySelector("#g71Hud").textContent || "").indexOf("+50%") >= 0);
  const overR2 = await winBattle();
  d = RL.debug();
  check("chơi thật vùng 2 ải 1 trận 1: thắng, vào cửa hàng, vàng +20",
    overR2 === "win" && d.mode === "shop" && d.rl.gold === 20, "over=" + overR2 + " mode=" + d.mode + " gold=" + (d.rl && d.rl.gold));
  w.document.querySelector("#rlShopMap").click();
  await sleep(20);

  /* --- Bạn đồng hành Rùa Nước hồi tim sau trận thắng --- */
  w.eval("state.rongLua = { gold: 0, dict: {}, shield: 0, progress: { '2': { unlocked: 10, cleared: { '10': true } } }, region: 3 };");
  w.document.querySelector("#g71Exit").click();
  await sleep(20);
  RL.start();
  await sleep(30);
  check("bản đồ hiện Rùa Nước đã mở khóa (thắng trùm Làng Chài)",
    (w.document.querySelector("#rlMap").textContent || "").indexOf("Rùa Nước") >= 0
    && (w.document.querySelector("#rlMap").textContent || "").indexOf("✅") >= 0);
  w.document.querySelector('[data-rl-region-tab="1"]').click();
  await sleep(20);
  w.document.querySelector('[data-rl-level="1"]').click();
  await sleep(30);
  d = RL.debug();
  check("trận có Rùa Nước: nhãn bạn đồng hành hiện trong thanh hệ",
    ((w.document.querySelector("#rlCompanionTag") || {}).textContent || "").indexOf("Rùa Nước") >= 0);
  d.battle.hearts = 3;
  const overH = await winBattle();
  d = RL.debug();
  check("Rùa Nước hồi 1 tim sau trận thắng (3 → 4 tim, vào cửa hàng)",
    overH === "win" && d.mode === "shop" && d.run.hearts === 4, "over=" + overH + " hearts=" + (d.run && d.run.hearts));
  w.document.querySelector("#g71Exit").click();
  await sleep(20);

  console.log("TONG RONG LUA SAU V99: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})().catch(function (e) {
  console.log("FAIL probe crash :: " + (e && e.stack || e));
  process.exit(1);
});