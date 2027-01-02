/* Probe v114 — ĐƯỜNG MÒN TRONG RỪNG (đợt 1): bản đồ học thành đường mòn.
   Assert theo THIẾT KẾ (lệnh Bùi 06:17 08/11), không suy từ code vừa viết:
   (a) Mỗi bản đồ (EN/ZH/TC/TP) có đầu đường mòn #trailHead: tiêu đề
       "🌲 Đường mòn trong rừng" + chú thích thu nhặt bài học + 3 mốc chú giải.
   (b) EN: 13 chương, dải rừng theo độ sâu — 5 chương band-1 (cửa rừng nắng),
       4 chương band-2 (lối mòn nắng), 4 chương band-3 (sương mờ bình minh);
       2 mốc độ sâu .trail-depth đúng chữ; thẻ Chương 1 mang forest-band-1.
   (c) TC 6 chặng (2-1-3), TP 8 chặng (3-3-2) cùng dải rừng. [SUA 19/12 v308: TC 4 -> 6 chặng do Đợt A]
   (d) Bất biến: dòng cổng nguyên văn còn đúng 3 lần trong source; đúng 1
       .path-node.cur trên bản đồ EN và mang "Bạn đang ở đây"; số nút bước
       không đổi (đếm [data-step]/[data-rstep] so với bản sao lưu v114-pre).
   (e) CSS: đường mòn là nét đứt nâu hổ phách (repeating-linear-gradient),
       3 ảnh rung-1/2/3.jpg được dùng làm nền dải rừng.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v114_forest_trail.js */
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const PRE = resolveBackupPath("/home/hatch/workspace/luu-tru-web-cu/backup-v114-pre");
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const preSrc = fs.readFileSync(PRE + "/index.html", "utf8");
const configSrc = fs.readFileSync(DIR + "/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0;
function check(name, cond, detail) {
  if (cond) { pass++; console.log("PASS " + name + (detail ? " | " + detail : "")); }
  else { fail++; console.log("FAIL " + name + (detail ? " | " + detail : "")); }
}
function countIn(hay, needle) { return hay.split(needle).length - 1; }

function openAllLazy(w, tr) {
  /* v170 N3: ban do nap luoi — mo het than chuong/chang chua nap truoc khi dem.
     EN: bam nut [data-chapter] cua section chua [data-lazy-body];
     ZH: bam summary cua details[data-zhlazy]; TC/TP: bam nut [data-stage-node]
     cua section chua [data-lazy-stage]. Nap dong bo ngay khi bam. */
  var guard = 0;
  if (tr === "en") {
    while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
      var sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
      var btn = sec && sec.querySelector("[data-chapter]");
      if (!btn) break;
      btn.click();
    }
    /* PIN-B3 v304 S1: mo them details phan xa [data-lazy-rest-en] + Band 0
       [data-lazy-band0] (nap luoi toggle-fill; jsdom toggle bat dong bo nen
       mo tay + dispatch toggle) roi moi dem du — neu khong chi dem duoc cua so gan. */
    var guard2 = 0;
    while (w.document.querySelector("#app [data-lazy-rest-en], #app [data-lazy-band0]") && guard2++ < 60) {
      var det = w.document.querySelector("#app [data-lazy-rest-en], #app [data-lazy-band0]");
      det.open = true;
      det.dispatchEvent(new w.Event("toggle"));
    }
  } else if (tr === "zh") {
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 10) {
      var det = w.document.querySelector("#app [data-zhlazy]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else {
    while (w.document.querySelector("#app [data-lazy-stage]") && guard++ < 10) {
      var sec2 = w.document.querySelector("#app [data-lazy-stage]").closest("section");
      var btn2 = sec2 && sec2.querySelector("[data-stage-node]");
      if (!btn2) break;
      btn2.click();
    }
  }
}

function makeDom() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  let evalErr = "";
  try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n")); }
  catch (e) { evalErr = e.message; }
  if (!evalErr) {
    try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.track='en'; render();"); }
    catch (e) { evalErr = e.message; }
  }
  return { w: w, evalErr: evalErr };
}
function goRoadmap(w, track) {
  w.eval("state.track='" + track + "'; curTab='roadmap'; render();");
}
function txt(el) { return (el && el.textContent || "").replace(/\s+/g, " ").trim(); }

(function () {
  const { w, evalErr } = makeDom();
  check("app nạp được (eval sạch)", !evalErr, evalErr);
  if (evalErr) { console.log("----\nV114-TRAIL: " + pass + " PASS, " + fail + " FAIL"); process.exit(1); }

  /* ---- EN ---- */
  goRoadmap(w, "en");
  const app = w.document.querySelector("#app");
  const th = w.document.querySelector("#trailHead");
  check("EN (a1): có đầu đường mòn #trailHead", !!th);
  check("EN (a2): tiêu đề 'Đường mòn trong rừng'", !!th && txt(th.querySelector("h3")).indexOf("Đường mòn trong rừng") >= 0, th ? txt(th.querySelector("h3")) : "");
  check("EN (a3): chú thích thu nhặt bài học dọc đường", !!th && txt(th).indexOf("thu nhặt từng bài học") >= 0);
  check("EN (a4): chú giải đủ 3 mốc Đã xong / Đang học / Chưa tới",
    !!th && ["Đã xong", "Đang học", "Chưa tới"].every(function (s) { return txt(th).indexOf(s) >= 0; }));
  const ch1CardTop = w.document.querySelector("#roadmapBox") ? w.document.querySelector("#roadmapBox").closest("section.card") : null; /* v170 N3: Chuong 1 o the tren */
  const chRows = app.querySelectorAll(".chapter-row");
  check("EN (b1): đủ 17 hàng chương (v170 N3: Chương 1 ở thẻ trên, không lặp — 17 hàng + 1 thẻ = 18 chương) (SUA 23/12 v315 F5b P2-S2-13: +4 hàng chương đệm/nâng cao; SUA 20/11 v225: +1 hàng chương Band 8,5 mới)", chRows.length === 17, "got " + chRows.length);
  function bandCount(cls) { return Array.from(chRows).filter(function (r) { return r.classList.contains(cls); }).length; }
  check("EN (b2): dải rừng 4-4-9 ở các hàng (SUA 23/12 v315 F5b P2-S2-13: 4-4-5 -> 4-4-9 do 4 chang moi (ci 9..17) roi vao dai 3 theo ham band theo vi tri index.html:10495; SUA 20/11 v225: +1 hang chuong Band 8,5 moi roi vao dai 3) + thẻ Chương 1 là dải cửa rừng thứ 5 (v170 N3: hàng Band 0 bỏ, thẻ trên mang forest-band-1 — xem b7) (SUA 20/11 v225: +1 hang chuong Band 8,5 moi roi vao dai 3)",
    bandCount("forest-band-1") === 4 && bandCount("forest-band-2") === 4 && bandCount("forest-band-3") === 9,
    "b1=" + bandCount("forest-band-1") + " b2=" + bandCount("forest-band-2") + " b3=" + bandCount("forest-band-3"));
  check("EN (b3): chương đầu (Band 0, thẻ Chương 1 trên cùng) ở dải cửa rừng nắng",
    !!ch1CardTop && ch1CardTop.classList.contains("forest-band-1") && txt(ch1CardTop).indexOf("Chương 1") >= 0);
  check("EN (b4): chương cuối (9,0) ở dải sương mờ bình minh (SUA 23/12 v315 F5b P2-S2-13: chuong cuoi moi la Band 9,0, 17 hang; SUA 20/11 v225: chuong cuoi moi la Band 8,5, 13 hang)",
    chRows.length === 17 && chRows[16].classList.contains("forest-band-3") && chRows[16].dataset.ch === "Band 9,0");
  const depths = app.querySelectorAll(".trail-depth");
  check("EN (b5): đúng 2 mốc độ sâu", depths.length === 2, "got " + depths.length);
  check("EN (b6): mốc 1 'Lối mòn nắng', mốc 2 'Sương mờ bình minh'",
    depths.length === 2 && txt(depths[0]).indexOf("Lối mòn nắng") >= 0 && txt(depths[1]).indexOf("Sương mờ bình minh") >= 0,
    Array.from(depths).map(txt).join(" || "));
  const ch1Card = ch1CardTop;
  check("EN (b7): thẻ Chương 1 mang nền rừng cửa rừng (forest-band-1)",
    !!ch1Card && ch1Card.classList.contains("forest-band-1"));
  const curs = app.querySelectorAll(".path-node.cur");
  check("EN (d1): khach chua xep lop khong co buoc hien tai (.cur) tren toan ban do (SUA 15/12 v302 E1-E10: nextLearnStep khach moi = entryPlace; probe jsdom P1: .path-node.cur=0)", curs.length === 0, "got " + curs.length);
  check("EN (d2): khach chua xep lop: toan ban do khong co chu 'Bạn đang ở đây' (SUA 15/12 v302 E1-E10)",
    txt(app).indexOf("Bạn đang ở đây") < 0);
  openAllLazy(w, "en"); /* v170 N3: nut buoc o than chuong nap luoi */
  const stepBtns = app.querySelectorAll("[data-step]").length + app.querySelectorAll("[data-rstep]").length;
  const totalNodes = app.querySelectorAll(".path-node").length;
  /* Đối chiếu render thật với bản sao lưu v114-pre: cùng guest EN, cùng lộ trình. */
  const preDom = new JSDOM(preSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const pw = preDom.window;
  pw.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  pw.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  const preInlines = [];
  const preRe = /<script>([\s\S]*?)<\/script>/g; let pm;
  while ((pm = preRe.exec(preSrc))) preInlines.push(pm[1]);
  let preErr = "";
  try {
    pw.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + preInlines.join("\n"));
    pw.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.track='en'; curTab='roadmap'; render();");
  } catch (e) { preErr = e.message; }
  const preApp = pw.document.querySelector("#app");
  const preStepBtns = preApp ? preApp.querySelectorAll("[data-step]").length + preApp.querySelectorAll("[data-rstep]").length : -1;
  const preNodes = preApp ? preApp.querySelectorAll(".path-node").length : -1;
  check("EN (d3): số nút bước + nút đường render ra KHÔNG ĐỔI so với bản sao lưu v114-pre (trừ 5 nút đường: -1 nút chương Band 0 bỏ khi gộp vào thẻ trên, v170 N3; -4 rương cuối chương của 4 chặng mới Band 1,0/1,5/8,0/9,0 bị ẩn theo W3 — màn đậu ảo 0/0; SUA 23/12 v315 G3-B2: step 2047 không đổi, node 2083->2078, đã đối chiếu render thật draft vs v114-pre: ch-node 18->17, duo-chest 17->13, 51 bước Band 0 vẫn đủ)",
    !preErr && stepBtns === preStepBtns && totalNodes === preNodes - 5,
    "hiện step=" + stepBtns + " node=" + totalNodes + " | trước step=" + preStepBtns + " node=" + preNodes + (preErr ? " preErr=" + preErr : ""));

  /* ---- ZH / TC / TP: chỉ đầu đường mòn + dải rừng ---- */
  [["zh", "Thế giới cấp độ · Tiếng Trung"], ["tc", "Thế giới cấp độ · TOEIC"], ["tp", "Thế giới cấp độ · TOPIK"]].forEach(function (pair) {
    goRoadmap(w, pair[0]);
    const a = w.document.querySelector("#app");
    const t = w.document.querySelector("#trailHead");
    check(pair[0].toUpperCase() + " (a): có đầu đường mòn + tiêu đề rừng",
      !!t && txt(t.querySelector("h3")).indexOf("Đường mòn trong rừng") >= 0);
    const rows = a.querySelectorAll(".chapter-row");
    const b1 = Array.from(rows).filter(function (r) { return r.classList.contains("forest-band-1"); }).length;
    const b2 = Array.from(rows).filter(function (r) { return r.classList.contains("forest-band-2"); }).length;
    const b3 = Array.from(rows).filter(function (r) { return r.classList.contains("forest-band-3"); }).length;
    if (pair[0] === "zh") {
      check("ZH (c): đường mòn dùng chung (path-v + đầu đường mòn), không cần dải chương riêng",
        a.querySelectorAll(".path-v").length >= 1 && b1 + b2 + b3 === 0,
        "path-v=" + a.querySelectorAll(".path-v").length);
    } else if (pair[0] === "tc") {
      check("TC (c): 6 chặng, dải rừng 2-1-3 (SUA 19/12 v308: 4 chặng 2-1-1 -> 6 chặng 2-1-3 do Đợt A them chặng 200 + 960)", rows.length === 6 && b1 === 2 && b2 === 1 && b3 === 3,
        "rows=" + rows.length + " b=" + b1 + "-" + b2 + "-" + b3);
    } else {
      check("TP (c): 8 chặng, dải rừng 3-3-2", rows.length === 8 && b1 === 3 && b2 === 3 && b3 === 2,
        "rows=" + rows.length + " b=" + b1 + "-" + b2 + "-" + b3);
    }
  });

  /* ---- (d/e) bất biến + CSS ---- */
  check("bất biến (d4): dòng cổng (câu mới) còn đúng 2 lần (SUA v306 (b))",
/* SUA 07/12 v286: câu cổng cũ (3 lần) -> câu mới (2 lần) do đổi cổng 80% theo fix_G5_E.md */
  
    countIn(htmlSrc, "Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ.") === 2,
/* SUA 07/12 v286: câu cổng cũ (3 lần) -> câu mới (2 lần) do đổi cổng 80% theo fix_G5_E.md */
  
    "got " + countIn(htmlSrc, "Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ."));
  check("bất biến (d5): dòng band còn 3",
    countIn(htmlSrc, "Band ước lượng, chỉ để tham khảo") === 3);
  check("CSS (e1): đường mòn là nét đứt nâu hổ phách",
    /\.path-v::before\{[^}]*repeating-linear-gradient\(to bottom,#B45309/.test(htmlSrc));
  check("CSS (e2): cả 3 ảnh rừng dùng làm nền dải (rung-1/2/3.jpg)",
    ["rung-1.jpg", "rung-2.jpg", "rung-3.jpg"].every(function (f) { return htmlSrc.indexOf("url(assets/ronglua/" + f + ")") >= 0; }));
  check("CSS (e3): ảnh rừng đã có trong precache sw.js (offline vẫn thấy rừng)",
    fs.readFileSync(DIR + "/sw.js", "utf8").indexOf("assets/ronglua/rung-1.jpg") >= 0
    && fs.readFileSync(DIR + "/sw.js", "utf8").indexOf("assets/ronglua/rung-3.jpg") >= 0);
  check("cache (e4): sw.js đã bump ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359",
    fs.readFileSync(DIR + "/sw.js", "utf8").indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);

  console.log("----");
  console.log("V114-TRAIL: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})();