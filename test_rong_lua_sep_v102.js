/* Probe Rồng Lửa tách quái thật — v102 (Chặng 6, phần 4).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_rong_lua_sep_v102.js
   Kiểm tra:
   A. Hộp chân dung quái (monsterFootprint): đúng hình học vẽ thật
      (nhãn "Sợ…" trên ~54px, thẻ dưới tới +25+pillH/2, kể cả kẹp mép).
   B. Kịch bản live v100 (cột dọc 4 quái TP, khoảng sinh 0,18, cùng tốc
      độ, rồng đứng giữa): sau ổn định, 0 cặp quái ĐÃ VÀO MÀN chồng hộp
      chân dung — cả canvas 360x500 lẫn 360x400 (nhỏ), cả thẻ 1 dòng
      (TP) lẫn 2 dòng (ZH); quái vẫn giữ cột (không bị quăng ra mép).
   C. Mô phỏng 15 quái 60 giây (canvas 360x400): 0 cặp đã vào màn chồng.
   D. Trùm không bị đẩy.
   E. Quái vẫn tiến tới + vẫn trôi về phía rồng (luật v83 giữ nguyên).
   F. Lọc chữ cái đơn: quái không còn mang từ 1 chữ cái Latin (vd "R");
      từ Hàn 1 âm tiết / chữ Hán 1 chữ vẫn giữ; TOEIC vùng 1 mỏng vẫn
      đủ 42 từ (hồi quy v98).
   G. Không có canvas thật (fallback 360x500): vẫn tách (hồi quy v100 B3).
   H. Quái đang vào màn (kẹp mép trên) được tách best-effort (xòe ngang).
   Quái đang vào màn (y*H<64) vẽ kẹp ở mép trên nên không thể hết chồng
   hoàn toàn khi 4 quái cùng vào — probe chỉ khẳng định 0 chồng với quái
   đã vào màn (đúng lỗi live v100), phần đang vào chỉ kiểm xòe ngang.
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
const rlSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_rong_lua.js", "utf8");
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
check("frame() ghi kích cỡ canvas thật vào battle trước tick()", rlSrc.indexOf("battle.canvasW = _cv0.width") >= 0 && rlSrc.indexOf("battle.canvasH = _cv0.height") >= 0);
check("logic có monsterFootprint + isSingleLetter", !!L && typeof L.monsterFootprint === "function" && typeof L.isSingleLetter === "function");

/* ================= A. Hộp chân dung ================= */
(function () {
  if (!L) return;
  var m1 = { w: "word0", vi: "nghĩa 0", type: "word0", groupWeak: "emotion", x: 0.5, y: 0.30 };
  var f1 = L.monsterFootprint(m1, 360, 500);
  check("A1: hộp quái 360x500 rộng ~0,28, cao ~0,21 (thân+thẻ 2 dòng v117; v267 C-3 bỏ hộp nhãn 'Sợ từ…' nên hẹp hơn 0,29 cũ)",
    (f1.x1 - f1.x0) > 0.27 && (f1.x1 - f1.x0) < 0.29 && (f1.y1 - f1.y0) > 0.205 && (f1.y1 - f1.y0) < 0.22,
    "w=" + (f1.x1 - f1.x0).toFixed(3) + " h=" + (f1.y1 - f1.y0).toFixed(3));
  var m2 = { w: "雪", vi: "tuyết", type: "xue", groupWeak: "nature", x: 0.5, y: 0.30 };
  var f2 = L.monsterFootprint(m2, 360, 500);
  check("A2: hộp quái 2 dòng (ZH) cao ~0,21",
    (f2.y1 - f2.y0) > 0.205 && (f2.y1 - f2.y0) < 0.22,
    "h=" + (f2.y1 - f2.y0).toFixed(3));
  var m3 = { w: "word0", vi: "nghĩa 0", type: "word0", groupWeak: "long", x: 0.06, y: 0.30 };
  var f3 = L.monsterFootprint(m3, 360, 500);
  check("A3: quái sát mép trái — hộp tính cả thẻ bị kẹp mép (x0<0,06, vẫn rộng)",
    f3.x0 < 0.06 && (f3.x1 - f3.x0) > 0.25,
    "x0=" + f3.x0.toFixed(3) + " w=" + (f3.x1 - f3.x0).toFixed(3));
})();

/* Đếm ĐỘ DAI DẲNG của chồng hộp chân dung giữa các quái ĐÃ VÀO MÀN
   (y*H>=64, vẽ ở vị trí thật). Chồng thoáng 2–3 tick trong lúc tách chưa
   xong là vô hình với người chơi; lỗi thật là chồng KẸT (nhãn bị che
   nhiều giây như live v100). Dung sai 0,002 (~1px). Ngưỡng hỏng: cặp nào
   chồng liên tiếp > 30 tick (0,5 giây). */
function simRuns(makeBattle, W, H, targetSeconds) {
  var totalTicks = 0, maxPersist = 0, worstPersist = "", maxDev = 0, runs = 0;
  while (totalTicks < targetSeconds * 60 && runs < 12) {
    var b = makeBattle();
    b.canvasW = W; b.canvasH = H;
    runs++;
    var persist = {};
    for (var t = 0; t < targetSeconds * 60; t++) {
      L.tick(b, 1 / 60, 1000 + totalTicks * 16);
      totalTicks++;
      if (b.over) break;
      if (t < 10) continue;
      var seen = {};
      var adv = b.words.filter(function (wd) { return wd.status === "advancing"; });
      for (var a = 0; a < adv.length; a++) for (var c = a + 1; c < adv.length; c++) {
        var A = adv[a], B = adv[c];
        if (A.isBoss || B.isBoss) continue;
        if (A.y * H < 64 || B.y * H < 64) continue;
        var FA = L.monsterFootprint(A, W, H), FB = L.monsterFootprint(B, W, H);
        var ox = Math.min(FA.x1, FB.x1) - Math.max(FA.x0, FB.x0);
        var oy = Math.min(FA.y1, FB.y1) - Math.max(FA.y0, FB.y0);
        if (ox > 0.002 && oy > 0.002) {
          var k = A.w + "/" + B.w; seen[k] = 1;
          persist[k] = (persist[k] || 0) + 1;
          if (persist[k] > maxPersist) { maxPersist = persist[k]; worstPersist = k + " ox=" + ox.toFixed(3) + " oy=" + oy.toFixed(3) + " (tick " + t + ")"; }
        }
      }
      Object.keys(persist).forEach(function (k) { if (!seen[k]) delete persist[k]; });
      /* Độ lệch cột chỉ đo khi mọi quái đã vào màn và đã có thời gian
         trôi về cột rồng (quái cuối vào ~13,6s + ~3,6s trôi). */
      if (t > 1200) {
        var allEntered = b.words.every(function (wd) { return wd.status !== "advancing" || wd.y * H >= 64; });
        if (allEntered) {
          b.words.forEach(function (wd) {
            if (wd.status === "advancing") maxDev = Math.max(maxDev, Math.abs(wd.x - 0.5));
          });
        }
      }
    }
  }
  return { maxPersist: maxPersist, worstPersist: worstPersist, ticks: totalTicks, runs: runs, maxDev: maxDev };
}

var tpWords = [
  { w: "폭설", vi: "bão tuyết", type: "폭설" },
  { w: "강수량", vi: "lượng mưa", type: "강수량" },
  { w: "온난화", vi: "nóng lên toàn cầu", type: "온난화" },
  { w: "스키니진", vi: "quần skinny jeans", type: "스키니진" }
];
var zhWords = [
  { w: "雪", vi: "tuyết", type: "xue" },
  { w: "雨", vi: "mưa", type: "yu" },
  { w: "风", vi: "gió", type: "feng" },
  { w: "云", vi: "mây", type: "yun" }
];
function columnBattle(words) {
  return function () {
    var b = L.createBattle(words, { level: 1, battle: 1, region: 1, hearts: 999 });
    b.words.forEach(function (wd) { wd.x = 0.5; }); /* cột dọc giữa màn như live */
    b.dragon = { x: 0.5, y: 0.85 };
    return b;
  };
}

/* ================= B. Kịch bản live v100 ================= */
(function () {
  if (!L) return;
  var r1 = simRuns(columnBattle(tpWords), 360, 500, 60);
  check("B1: cột 4 quái TP 360x500, 60 giây: không cặp đã vào màn nào chồng kẹt >0,5 giây",
    r1.maxPersist <= 30, "dai nhất=" + r1.maxPersist + " tick " + r1.worstPersist + " ticks=" + r1.ticks + " runs=" + r1.runs);
  var r2 = simRuns(columnBattle(tpWords), 360, 400, 60);
  check("B2: cột 4 quái TP 360x400 (canvas nhỏ), 60 giây: không cặp đã vào màn nào chồng kẹt >0,5 giây",
    r2.maxPersist <= 30, "dai nhất=" + r2.maxPersist + " tick " + r2.worstPersist);
  var r3 = simRuns(columnBattle(zhWords), 360, 400, 60);
  check("B3: cột 4 quái ZH 2 dòng 360x400, 60 giây: không cặp đã vào màn nào chồng kẹt >0,5 giây",
    r3.maxPersist <= 30, "dai nhất=" + r3.maxPersist + " tick " + r3.worstPersist);
  check("B4: quái vẫn giữ cột (không bị quăng ra mép khi tách)",
    r1.maxDev < 0.30 && r2.maxDev < 0.30,
    "lệch x lớn nhất=" + r1.maxDev.toFixed(3) + "/" + r2.maxDev.toFixed(3));
})();

/* ================= C. 15 quái 60 giây ================= */
(function () {
  if (!L) return;
  var words15 = [];
  for (var i = 0; i < 15; i++) words15.push({ w: "word" + i, vi: "nghĩa " + i, type: "word" + i });
  var r = simRuns(function () {
    return L.createBattle(words15, { level: 10, battle: 3, region: 5, hearts: 999 });
  }, 360, 400, 60);
  check("C: 15 quái 60 giây 360x400: không cặp đã vào màn nào chồng kẹt >0,5 giây",
    r.maxPersist <= 30, "dai nhất=" + r.maxPersist + " tick " + r.worstPersist + " ticks=" + r.ticks + " runs=" + r.runs);
})();

/* ================= D. Trùm không bị đẩy ================= */
(function () {
  if (!L) return;
  var words = [{ w: "bossmonster", vi: "trùm", type: "bossmonster" }];
  for (var i = 0; i < 2; i++) words.push({ w: "word" + i, vi: "nghĩa " + i, type: "word" + i });
  var b = L.createBattle(words, { level: 10, battle: 3, region: 5, boss: true, hearts: 99 });
  b.canvasW = 360; b.canvasH = 500;
  var bx0 = b.words[0].x;
  b.dragon = { x: bx0, y: 0.85 }; /* trung hòa lực trôi về rồng để chỉ còn lực tách */
  b.words[1].x = b.words[0].x; b.words[1].y = b.words[0].y; /* quái con chồng hẳn lên trùm */
  b.words[1].speed = 0.01; b.words[0].speed = 0.01;
  for (var t = 0; t < 5; t++) L.tick(b, 0.1, 1000 + t * 100);
  check("D: trùm không bị tách đẩy (x giữ nguyên khi rồng đứng đúng cột trùm)",
    b.words[0].x === bx0,
    "xTrùm=" + b.words[0].x.toFixed(3) + " (ban đầu " + bx0.toFixed(3) + ")");
})();

/* ================= E. Tiến tới + trôi về rồng ================= */
(function () {
  if (!L) return;
  var b = L.createBattle([{ w: "word0", vi: "nghĩa 0", type: "word0" }], { level: 1, battle: 1, region: 2, hearts: 99 });
  b.canvasW = 360; b.canvasH = 500;
  b.words[0].x = 0.1; b.words[0].y = 0.2; b.words[0].speed = 0.05;
  b.dragon = { x: 0.5, y: 0.85 };
  var x0 = b.words[0].x, y0 = b.words[0].y;
  for (var t = 0; t < 60; t++) L.tick(b, 0.1, 1000 + t * 100);
  check("E: quái lẻ vẫn tiến tới (y tăng) + trôi về phía rồng (x tăng về 0,5)",
    b.words[0].y > y0 + 0.2 && b.words[0].x > x0 + 0.05 && b.words[0].x <= 0.5,
    "x " + x0.toFixed(2) + "→" + b.words[0].x.toFixed(2) + ", y " + y0.toFixed(2) + "→" + b.words[0].y.toFixed(2));
})();

/* ================= F. Lọc chữ cái đơn ================= */
(function () {
  if (!L) return;
  check("F1 (unit): 'R' là chữ cái đơn, 'cat' không phải, '물' (1 âm tiết Hàn) không phải, 'shui' không phải, pinyin 'a' là chữ cái đơn",
    L.isSingleLetter({ w: "R", type: "R" }) === true
    && L.isSingleLetter({ w: "cat", type: "cat" }) === false
    && L.isSingleLetter({ w: "물", type: "물" }) === false
    && L.isSingleLetter({ w: "水", type: "shui" }) === false
    && L.isSingleLetter({ w: "啊", type: "a" }) === true);
  var bad = [], total = 0;
  ["en", "zh", "tc", "tp"].forEach(function (tk) {
    w.eval("state.track = '" + tk + "';");
    for (var r = 1; r <= 5; r++) {
      var got = L.pickRegionWords(r, 42, {});
      total += got.length;
      got.forEach(function (p) { if (L.isSingleLetter(p)) bad.push(tk + " v" + r + ":" + p.w); });
    }
    var nat = L.pickNatureWords(50, {});
    total += nat.length;
    nat.forEach(function (p) { if (L.isSingleLetter(p)) bad.push(tk + " nature:" + p.w); });
  });
  check("F2 (lấy mẫu): 4 track × 5 vùng × 42 từ + nature: 0 từ 1 chữ cái Latin",
    bad.length === 0, "tổng từ=" + total + " lỗi=" + bad.slice(0, 5).join(","));
  w.eval("state.track = 'tc';");
  var thin = L.pickRegionWords(1, 42, {});
  check("F3 (hồi quy v98): TOEIC vùng 1 mỏng vẫn đủ 42 từ (bù kho chung)",
    thin.length === 42 && new Set(thin.map(function (c) { return c.w; })).size === 42,
    "n=" + thin.length);
})();

/* ================= G. Fallback không canvas (hồi quy v100 B3) ================= */
(function () {
  if (!L) return;
  function mkWords(n) {
    var out = [];
    for (var i = 0; i < n; i++) out.push({ w: "word" + i, vi: "nghĩa " + i, type: "word" + i });
    return out;
  }
  var bo = L.createBattle(mkWords(4), { level: 1, battle: 1, region: 1, hearts: 5 });
  var advCount = function (b) { return b.words.filter(function (wd) { return wd.status === "advancing"; }).length; };
  check("G (hồi quy v100 B3, v117): từng con một — lúc mở trận chỉ 1 quái advancing, còn lại waiting",
    advCount(bo) === 1 && bo.words[0].status === "advancing"
    && bo.words.slice(1).every(function (wd) { return wd.status === "waiting"; }),
    "status=" + bo.words.map(function (wd) { return wd.status; }).join(","));
  L.lockMonster(bo, 0);
  for (var round = 0; round < 5 && bo.words[0].status !== "done"; round++) {
    "word0".split("").forEach(function (ch, i) { L.typeLetter(bo, ch, 1000 + round * 1000 + i * 100, "fire", 1, []); });
  }
  for (var i = 0; i < 5; i++) L.tick(bo, 0.1, 2000 + i * 100);
  check("G (v117): hạ quái đầu + tick thì quái 2 advancing, vẫn chỉ 1 quái đánh",
    advCount(bo) === 1 && bo.words[1].status === "advancing" && bo.words[0].status === "done",
    "status=" + bo.words.map(function (wd) { return wd.status; }).join(","));
})();

/* ================= H. Quái vào màn từng con một (v117) =================
   Thiết kế mới: mỗi lúc chỉ 1 quái vào màn; quái sau ở trạng thái
   "waiting" và chỉ kích hoạt (x ngẫu nhiên 0.15–0.85, y=-0.15) khi quái
   trước đã hạ — nên kiểm xòe ngang cũ không còn ý nghĩa. */
(function () {
  if (!L) return;
  var b = L.createBattle(tpWords, { level: 1, battle: 1, region: 1, hearts: 999 });
  b.canvasW = 360; b.canvasH = 500;
  b.dragon = { x: 0.5, y: 0.85 };
  var adv0 = b.words.filter(function (wd) { return wd.status === "advancing"; });
  check("H (v117): lúc mở trận chỉ 1 quái vào màn, còn lại waiting",
    adv0.length === 1 && b.words.slice(1).every(function (wd) { return wd.status === "waiting"; }),
    "adv=" + adv0.length + " status=" + b.words.map(function (wd) { return wd.status; }).join(","));
  L.lockMonster(b, 0);
  var t0 = b.words[0].type || b.words[0].w;
  for (var round = 0; round < 5 && b.words[0].status !== "done"; round++) {
    t0.split("").forEach(function (ch, i) { L.typeLetter(b, ch, 1000 + round * 1000 + i * 100, "fire", 1, []); });
  }
  for (var t = 0; t < 10; t++) L.tick(b, 1 / 60, 2000 + t * 16);
  var w2 = b.words[1];
  check("H (v117): hạ quái 1 + tick thì quái 2 kích hoạt ở mép trên (y<0,05, x trong [0.15, 0.85])",
    b.words[0].status === "done" && w2.status === "advancing" && w2.y < 0.05 && w2.x >= 0.15 && w2.x <= 0.85,
    "quai2 status=" + w2.status + " x=" + w2.x.toFixed(2) + " y=" + w2.y.toFixed(2));
})();

console.log("TONG RONG LUA SEP v102: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);