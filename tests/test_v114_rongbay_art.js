/* Probe v114 — Rồng Bay: MỘT hướng nghệ thuật thống nhất (ART_DIRECTION.md).
   Assert theo THIẾT KẾ, không suy từ code vừa viết:
   (a) Rồng vẽ lại đúng bảng chàm + hổ phách + teal: thân chàm #312E81,
       cánh/sừng hổ phách #F59E0B, bụng hổ phách nhạt #FDE68A, điểm sáng
       trắng mờ trên-trái; KHÔNG còn xanh lá #1E9E6A / san hô #FF6B4A /
       vàng #FFC800 / #FFB800 trong drawDragon.
   (b) Bầu trời đúng bảng: gradient chàm nhạt #C7D2FE → kem #FFFBEB, mặt
       trời hổ phách #F59E0B, núi chàm nhạt/teal; KHÔNG còn #BFE6F5 /
       #FDE047 / xanh da trời #7DD3FC trong paintSky.
   (c) Rồng TO hơn: cỡ vẽ 52 (cũ 38) + quầng hổ phách sau lưng; dịch phải
       34px để đuôi không chạm mép trái màn dọc.
   (d) Pháo hạt, mây giông, băng-rôn, viền khiên chỉ dùng màu trong bảng:
       pháo #F59E0B/#0D9488/#FBBF24/#A5B4FC/trắng; giông chàm #312E81 +
       chớp #FBBF24; đúng = teal #0D9488, sai = hổ phách đậm #92400E
       (không đỏ #DC2626, không xám #475569).
   (e) Bất biến S12: làn [0.20,0.48,0.72], pill 1 dòng đo theo chữ thật,
       từ mục tiêu 24px/800 + halo trắng.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v114_rongbay_art.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(DIR + "/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const commonSrc = fs.readFileSync(DIR + "/g71_common.js", "utf8");
const rbSrc = fs.readFileSync(DIR + "/g71_rong_bay.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(DIR + "/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0;
function check(name, cond, detail) {
  if (cond) { pass++; console.log("PASS " + name + (detail ? " | " + detail : "")); }
  else { fail++; console.log("FAIL " + name + (detail ? " | " + detail : "")); }
}
function span(src, start, end) { return src.slice(src.indexOf(start), src.indexOf(end, src.indexOf(start))); }
const PALETTE = ["#04060F", "#0B1030", "#1E1B4B", "#312E81", "#4338CA", "#A5B4FC", "#C7D2FE",
  "#B45309", "#F59E0B", "#FBBF24", "#FDE68A", "#FFFBEB", "#0D9488", "#92400E",
  "#FFFFFF", "#ffffff", "#1F2430", "#fff", "rgba(255,255,255,.35)"];

/* ctx ghi lại mọi lần gán fillStyle/strokeStyle + điểm dừng gradient. */
function makeRecCtx() {
  const sets = [], stops = [];
  function grad() { return { stops: stops, addColorStop: function (o, c) { stops.push(c); } }; }
  const target = {};
  const ctx = new Proxy(target, {
    get: function (t, p) {
      if (p === "sets") return sets;
      if (p === "stops") return stops;
      if (p === "measureText") return function (s) { return { width: String(s).length * 10 }; };
      if (p === "createLinearGradient" || p === "createRadialGradient") return grad;
      if (typeof p === "string") return function () {};
      return undefined;
    },
    set: function (t, p, v) {
      if (p === "fillStyle" || p === "strokeStyle") sets.push(String(v));
      t[p] = v; return true;
    }
  });
  return ctx;
}

(function () {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  let evalErr = "";
  try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
  catch (e) { evalErr = e.message; }
  check("app + g71 nạp được (eval sạch)", !evalErr, evalErr);
  if (evalErr) { console.log("----\nV114-RBART: " + pass + " PASS, " + fail + " FAIL"); process.exit(1); }

  const dg = span(commonSrc, "function drawDragon", "/* Rắn xanh lá");
  const sky = span(commonSrc, "function paintSky", "/* v105: bien sau");

  /* ---- (a) rồng ---- */
  check("rồng (a1): không còn màu ngoài bảng trong drawDragon",
    ["#1E9E6A", "#FF6B4A", "#FFC800", "#FFB800"].every(function (c) { return dg.indexOf(c) < 0; }),
    "còn: " + ["#1E9E6A", "#FF6B4A", "#FFC800", "#FFB800"].filter(function (c) { return dg.indexOf(c) >= 0; }).join(","));
  check("rồng (a2): thân chàm + cánh/sừng hổ phách + bụng hổ phách nhạt",
    dg.indexOf("#312E81") >= 0 && dg.indexOf("#F59E0B") >= 0 && dg.indexOf("#FDE68A") >= 0);
  check("rồng (a3): điểm sáng trắng mờ trên-trái (ánh sáng trên-trái)",
    dg.indexOf("rgba(255,255,255,.35)") >= 0 && dg.indexOf("-s * 0.35, -s * 0.42") >= 0);
  const rc = makeRecCtx();
  w.G71.drawDragon(rc, 0, 0, 52);
  const used = Array.from(new Set(rc.sets));
  check("rồng (a4): màu vẽ runtime CHỈ trong bảng + trung tính cho phép",
    used.length > 0 && used.every(function (c) { return PALETTE.indexOf(c) >= 0; }),
    "dùng: " + used.join(", "));
  check("rồng (a5): runtime có đủ 3 màu chủ đạo (chàm thân, hổ phách cánh, nhạt bụng)",
    used.indexOf("#312E81") >= 0 && used.indexOf("#F59E0B") >= 0 && used.indexOf("#FDE68A") >= 0);

  /* ---- (b) bầu trời ---- */
  check("trời (b1): không còn màu ngoài bảng trong paintSky",
    ["#BFE6F5", "#FDE047", "#7DD3FC"].every(function (c) { return sky.indexOf(c) < 0; }),
    "còn: " + ["#BFE6F5", "#FDE047", "#7DD3FC"].filter(function (c) { return sky.indexOf(c) >= 0; }).join(","));
  check("trời (b2): gradient chàm nhạt → kem, mặt trời hổ phách",
    sky.indexOf("#C7D2FE") >= 0 && sky.indexOf("#FFFBEB") >= 0 && sky.indexOf("#F59E0B") >= 0);
  const sc = makeRecCtx();
  w.G71.paintSky(sc, 390, 772, 0);
  check("trời (b3): điểm dừng gradient runtime chỉ chàm nhạt + kem",
    sc.stops.length === 2 && sc.stops[0] === "#C7D2FE" && sc.stops[1] === "#FFFBEB",
    "stops=" + JSON.stringify(sc.stops));
  check("trời (b4): runtime có mặt trời hổ phách + núi teal",
    sc.sets.indexOf("#F59E0B") >= 0 && sc.sets.some(function (c) { return c.indexOf("13,148,136") >= 0; }),
    "sets=" + Array.from(new Set(sc.sets)).join(", "));

  /* ---- (c) rồng to + nét ---- */
  check("to (c1): rồng vẽ cỡ 52 (cũ 38)", /drawDragon\(ctx, 0, 0, 52\)/.test(rbSrc) && rbSrc.indexOf("drawDragon(ctx, 0, 0, 38)") < 0);
  check("to (c2): có quầng hổ phách sau lưng rồng",
    rbSrc.indexOf('rgba(245,158,11,.20)') >= 0 && /ctx\.ellipse\(0, 0, 78, 52/.test(rbSrc));
  check("to (c3): dịch phải 34px để đuôi không chạm mép trái màn dọc",
    rbSrc.indexOf("W * LOGIC.dragonX + 34 + dj") >= 0);

  /* ---- (d) pháo/giông/băng-rôn/khiên ---- */
  check("pháo (d1): chỉ màu trong bảng (không #FFC800/#1E9E6A)",
    rbSrc.indexOf('"#FFC800"') < 0 && rbSrc.indexOf('"#1E9E6A"') < 0
    && rbSrc.indexOf('"#F59E0B", "#0D9488", "#FBBF24", "#A5B4FC", "#ffffff"') >= 0);
  check("giông (d2): mây chàm đậm + chớp hổ phách nhạt",
    rbSrc.indexOf('ctx.fillStyle = "#312E81"') >= 0 && rbSrc.indexOf('ctx.fillStyle = "#FBBF24"') >= 0
    && rbSrc.indexOf("#475569") < 0 && rbSrc.indexOf("#FDE047") < 0);
  check("băng-rôn (d3): đúng = teal, sai = hổ phách đậm (không đỏ #DC2626)",
    rbSrc.indexOf('"#0D9488" : "#92400E"') >= 0 && rbSrc.indexOf("#DC2626") < 0);
  check("khiên (d4): viền hổ phách nhạt #FDE68A",
    rbSrc.indexOf("border:2px solid #FDE68A") >= 0 && rbSrc.indexOf("#F3D9A4") < 0);

  /* ---- (e) bất biến S12 ---- */
  check("bất biến (e1): làn siết [0.20, 0.48, 0.72]",
    /laneYs = \[H \* 0\.20, H \* 0\.48, H \* 0\.72\]/.test(rbSrc));
  check("bất biến (e2): pill 1 dòng, rộng đo theo chữ thật",
    /drawFitText\(ctx, label, 8 \+ pillW \/ 2, 21, pillW - 16, 14, 9, 1, "700"\)/.test(rbSrc));
  check("bất biến (e3): từ mục tiêu 24px/800 + halo trắng",
    /drawFitText\(ctx, c\.disp \|\| c\.word, cx, cy, cg\.hw \* 2 - 24, 24, 13, 2, "800", "#FFFFFF"\)/.test(rbSrc));
  check("bất biến (e4): luật Rồng Bay giữ nguyên (đúng +10, 10 vòng, 3 tim, mây vàng +30)",
    rbSrc.indexOf("buildThemedRounds(10, 2)") >= 0 && rbSrc.indexOf("hearts: 3") >= 0);

  console.log("----");
  console.log("V114-RBART: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})();
