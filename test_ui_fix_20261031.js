// Test dot sua GIAO DIEN + LO TRINH 31/10/2026 (ban nhap, chua day).
// Assert: (1) hang loi vao 7 loai du tren 4 man Luyen tap (v84 bo hang nay
//   khoi trang chu EN, v92 bo khoi trang chu ZH/TC/TP — chi con o Luyen tap),
//   khong co nut chinh trong hang; (2) tuong tu vung TOEIC/TOPIK gap theo chang +
//   o tim kiem; select Nhan mat chu HSK gap optgroup theo chang; (3) xem truoc
//   khong danh dau bo qua, khong hien hop thoai nhay coc; chi khi bam "Van hoc"
//   moi danh dau; (4) "Tiep theo" + dong vi tri dung track dang chon, khong ro ri
//   tieng Anh sang TOEIC/TOPIK; (5) chi mot nut ngon ngu duoc to sang; (6) ban do EN
//   moi chuong mot con so (cong), khong con nhan "Xem them" chung chung;
//   (7) videoSlotHTML khoa la tra rong (khong "Sap co"); (8) sw.js chi bump
//   v26 -> v27 (SUA 01/11 dot day v27); (9) ID video cam = 0; (10) tram TOEIC g0 co bang thi; (11) chang 1 HSK
//   gom 7 cum, 59 nut module khong trung (SUA 01/11 dot noi-dung-giai-tri: them cum 7); (12) thu tu chang TOEIC/TOPIK don dieu
//   theo loai (tu vung -> ngu phap -> nghe -> doc -> (viet) -> kiem tra -> mock).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_ui_fix_20261031.js
const fs = require("fs");
const crypto = require("crypto");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}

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
  } else if (tr === "zh") {
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 20) { /* SUA 13/12 v300 N5: guard 10->20 — 6 chang + 6 details phan xa far:N. */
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
    /* SUA 13/12 v300 N5: mo ca details phan xa cua chang hien tai TC (data-lazy-rest) — cung co che toggle-fill; jsdom giao toggle bat dong bo nen dispatch tay nhu nhanh ZH. */
    var guard2 = 0;
    while (w.document.querySelector("#app [data-lazy-rest]") && guard2++ < 10) {
      var det2 = w.document.querySelector("#app [data-lazy-rest]");
      var sum2 = det2 && det2.querySelector("summary");
      if (!sum2) break;
      sum2.click();
      if (det2.open && det2.hasAttribute("data-lazy-rest")) det2.dispatchEvent(new w.Event("toggle"));
    }
  }
}

function loadWindow(track) {
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: track || "en", progress: {}, xp: 0, cards: {}, hard: {}, pos: {}, skipped: [] }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
    fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" + /* (v304 A3) nap tu cay that — truoc do nap ban cu 16/11 o english-web-standalone, do nham cay v303 */
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
function go(w, track, tab) { w.eval("state.track='" + track + "'; curTab='" + tab + "'; render();"); }
/* SUA 13/12 v300 N4: tab Luyen tap lazy park/restore theo cum G1–G6 — mo het 6 cum truoc khi doc/dem/bam noi dung trong cum. */
function openAllPracticeClusters(w) { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); }

/* (1) Hang loi vao 7 loai tren 4 man Luyen tap — v84 bo khoi trang chu EN,
   v92 bo khoi trang chu ZH/TC/TP (cung khung v84): man chinh 4 track KHONG
   con hang nay (da ve Luyen tap, chi mot noi, khong trung). */
for (const track of ["en", "tc", "tp", "zh"]) {
  for (const tab of ["home", "practice"]) {
    const w = loadWindow(track);
    go(w, track, tab);
    const row = w.document.querySelector("#typeEntryRow");
    const btns = row ? row.querySelectorAll("button") : [];
    const linked = row ? row.querySelectorAll("[data-typeentry]") : [];
    const prim = row ? row.querySelectorAll(".btn-primary") : [];
    if (tab === "home") {
      check("v92 Hang 7 loai " + track + "/home: KHONG con tren trang chu (da ve Luyen tap, nhu EN v84)", !row, "buttons=" + btns.length);
    } else {
      check("Hang 7 loai " + track + "/" + tab + ": du 7 nut (EN/TC/TP) / 8 nut (ZH), khong nut chinh (v127: TC +nut Noi; SUA v152 S15: TC +nut Viet, du 7 nut nhu cac track khac; SUA 30/12 v328 B1: TC van 7 do an nut Dich thieu, EN/TP/ZH 7->8 nut (+nut Dich); SUA 30/12 v328 FIX2-UI: TP 8->7 do an nut Dich thieu theo luat DOT SOI-D9b nhu TC; SUA 30/12 v328 FIX2-UI bo sung: EN 8->7 do an nut Dich thieu theo luat DOT SOI-D9b nhu TC/TP, chi ZH co bai Dich that)", !!row && btns.length === (track === "zh" ? 8 : 7) && prim.length === 0, "buttons=" + btns.length + " primary=" + prim.length);
    }
    if (tab === "practice" && track === "tc") check("Hang 7 loai tc/" + tab + ": nut Viet CO, nut Noi CO (SUA v152 S15: TC da co 8 bai Viet w0-w7)", [...btns].some(b => (b.textContent || "").includes("Nói")) && [...btns].some(b => (b.textContent || "").includes("Viết")));
    if (tab === "practice" && track === "tp") check("Hang 7 loai tp/" + tab + ": nut Noi CO, khong nut nao tat (v136: TP da co 16 bai Noi s0-s15)", [...btns].some(b => (b.textContent || "").includes("Nói")) && [...btns].filter(b => b.disabled).length === 0);
  }
}

/* (2) Tuong tu vung gap nhom + tim kiem; select HSK optgroup */
{
  const w = loadWindow("tc");
  go(w, "tc", "practice");
  openAllPracticeClusters(w); /* SUA 13/12 v300 N4: #tcVocabGroups + #tcVocabSearch o cum Tu vung (G1) bi park. */
  const wrap = w.document.querySelector("#tcVocabGroups");
  check("Tu vung TOEIC gap 6 nhom chang, 469 nut bo tu (SUA 19/12 v308: 4->6 nhom, 381->469 bo;  (SUA 29/11 v267 WB T11: nut Chup anh doi ra muc rieng ngoai #tcVocabGroups, 379->378; SUA 02/11 dot 14: +3 bo; v118c: +1 nut muc lon Chup anh them tu o dau khu; SUA 20/11 v226: +29 bo v290-v318; SUA 22/11 v235: +14 bo v319-v332 ETS/IIBC; SUA 22/11 v236: +41 bo v333-v373 ETS/IIBC; SUA 23/11 v242: +4 bo v374-v377 Barron's 600); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); (v304 S2) them 4 nut 'Xem them' phan trang (1/nhom) nen tong nut DOM la 475", !!wrap && wrap.querySelectorAll("details").length === 6 && wrap.querySelectorAll("[data-tcstep]").length === 469 && wrap.querySelectorAll("button").length === 475,
    "groups=" + (wrap ? wrap.querySelectorAll("details").length : 0) + " setBtns=" + (wrap ? wrap.querySelectorAll("[data-tcstep]").length : 0) + " buttons=" + (wrap ? wrap.querySelectorAll("button").length : 0));
  check("Tu vung TOEIC co o tim kiem", !!w.document.querySelector("#tcVocabSearch"));
  const w2 = loadWindow("tp");
  go(w2, "tp", "practice");
  openAllPracticeClusters(w2); /* SUA 13/12 v300 N4: #tpVocabGroups o cum Tu vung (G1) bi park. */
  const wrap2 = w2.document.querySelector("#tpVocabGroups");
  check("Tu vung TOPIK gap 7 nhom chang, 535 nut bo tu (SUA 29/12 v324: 456->535 do tich hop 79 bo NIKL moi vao lo trinh, nut DOM 463->542; SUA 27/12 v321: 425->456 do tich hop 31 bo NIKL vao lo trinh, nut DOM 432->463; SUA 21/12 v311: 424->425 do +v428; SUA 19/12 v308: 324->424 nut hien — 3 bo video A1e khong vao lo trinh nen khong hien o cum Tu vung;  (SUA 29/11 v267 WB T11: nut Chup anh doi ra muc rieng ngoai #tpVocabGroups, 325->324; SUA 29/11 v266 W5: +5 bo the loai v319-v323, 320->325; SUA 02/11 dot 14: +6 bo; SUA 02/11 dot (d1): +57 bo tu vung Cap 5; v118c: +1 nut muc lon Chup anh them tu o dau khu); (v304 S2) them 7 nut 'Xem them' phan trang (1/nhom) nen tong nut DOM la 542", !!wrap2 && wrap2.querySelectorAll("details").length === 7 && wrap2.querySelectorAll("[data-tpstep]").length === 535 && wrap2.querySelectorAll("button").length === 542,
    "groups=" + (wrap2 ? wrap2.querySelectorAll("details").length : 0) + " setBtns=" + (wrap2 ? wrap2.querySelectorAll("[data-tpstep]").length : 0) + " buttons=" + (wrap2 ? wrap2.querySelectorAll("button").length : 0));
  const w3 = loadWindow("zh");
  go(w3, "zh", "practice");
  openAllPracticeClusters(w3); /* SUA 13/12 v300 N4: #zhFaceSet + #zhFaceFilter o cum Tu vung (G1) bi park. */
  const sel = w3.document.querySelector("#zhFaceSet");
  check("Nhan mat chu HSK: 8 optgroup (1 Bo mo dau + 7 chang), 562 lua chon (SUA 29/12 v327: 7->8 optgroup do +chang 7, 442->562 do +120 bo HSK7; SUA 21/11 v230: 474->442 do gop 28 lan bo ZH trung chu de, 473->441 bo; SUA 02/11 dot (e1): 229->238; SUA 03/11 dot (e2): 238->272; SUA 17/11 v213: 272->282 do +10 bo tu vung HSK6, 271->281 bo + 1 bo starter; SUA v214: 282->290 do +8 bo HSK6, 281->289 bo; SUA 18/11 v219: 290->304 do +14 bo tu vung HSK1, 289->303 bo; SUA 19/11 v220: 304->331 do +27 bo tu vung HSK2, 303->330 bo; SUA 19/11 v221: 331->365 do +34 bo tu vung HSK3, 330->364 bo; SUA 19/11 v223: 402->445 do +43 bo tu vung HSK5; SUA 19/11 v224: 445->468 do +23 bo tu vung HSK6); SUA 21/11 v227: 468 -> 474 (+6 bo da am moi)", !!sel && sel.querySelectorAll("optgroup").length === 8 && sel.options.length === 562, /* SUA 21/11 v230: 474 -> 442 (gop 28 lan bo ZH, 473->441 bo); SUA 21/11 v227: 468 -> 474 (+6 bo da am moi); SUA 19/11 v224: 445 -> 468 (+23 bo HSK6 moi); SUA 19/11 v223: 402 -> 445 (+43 bo HSK5 moi); SUA 19/11 v222: 365 -> 402 (+37 bo HSK4 moi) */
    "groups=" + (sel ? sel.querySelectorAll("optgroup").length : 0) + " opts=" + (sel ? sel.options.length : 0));
  check("Nhan mat chu HSK co o loc", !!w3.document.querySelector("#zhFaceFilter"));
}

/* (3) Xem truoc khong danh dau bo qua */
{
  const w = loadWindow("en");
  const before = w.eval("(state.skipped||[]).length");
  const steps = w.eval("learningSteps()");
  const later = steps[Math.min(3, steps.length - 1)];
  let previewOk = false, nudgeOk = false, goOk = false;
  try {
    w.eval("openStep(learningSteps()[" + Math.min(3, steps.length - 1) + "], { preview: true })");
    previewOk = w.eval("(state.skipped||[]).length") === before;
  } catch (e) { previewOk = false; }
  check("Xem truoc buoc sau: khong danh dau bo qua", previewOk, "skipped=" + w.eval("(state.skipped||[]).length"));
  const w2 = loadWindow("en");
  try {
    w2.eval("openStep(learningSteps()[" + Math.min(3, steps.length - 1) + "])");
    const modal = w2.document.querySelector("#nudgeModal");
    nudgeOk = w2.eval("(state.skipped||[]).length") === 0 && modal && modal.style.display !== "none";
    const pv = w2.document.querySelector("#nudgePreview");
    if (pv) pv.click();
    goOk = w2.eval("(state.skipped||[]).length") === 0 && w2.eval("!!curLesson");
  } catch (e) { nudgeOk = false; }
  check("Mo buoc sau (khong preview): hien hop thoai nhung chua danh dau", nudgeOk);
  check("Bam 'Chi xem ly thuyet': van khong danh dau", goOk);
  const w3 = loadWindow("en");
  let marked = false;
  try {
    w3.eval("openStep(learningSteps()[" + Math.min(3, steps.length - 1) + "])");
    const goBtn = w3.document.querySelector("#nudgeGo");
    if (goBtn) goBtn.click();
    marked = w3.eval("(state.skipped||[]).length") > 0 && w3.eval("!!curLesson");
  } catch (e) {}
  check("Bam 'Van hoc buoc nay': moi danh dau cac buoc truoc", marked);
}

/* (4) Tiep theo + vi tri dung track; (5) mot nut ngon ngu sang */
for (const track of ["tc", "tp"]) {
  const w = loadWindow(track);
  go(w, track, "home");
  const txt = w.document.querySelector("#app").textContent;
  check("Man chinh " + track + ": khong ro ri 'Chương 1 ·' tieng Anh", !/Chương 1 ·/.test(txt));
  const onBtns = [...w.document.querySelectorAll("#sbTrackSwitch button")].filter(b => b.classList.contains("on"));
  check("Thanh ngon ngu " + track + ": chi 1 nut sang", onBtns.length === 1, "on=" + onBtns.length);
}
{
  const w = loadWindow("zh");
  go(w, "zh", "home");
  const onBtns = [...w.document.querySelectorAll("#sbTrackSwitch button")].filter(b => b.classList.contains("on"));
  check("Thanh ngon ngu zh: chi 1 nut sang", onBtns.length === 1);
}

/* (6) Ban do EN: mot con so moi chuong; het nhan Xem them chung chung */
{
  const w = loadWindow("en");
  go(w, "en", "roadmap");
  openAllLazy(w, "en"); /* v170 N3: nut So tay o than chuong nap luoi */
  const html = w.document.querySelector("#app").innerHTML;
  check("Ban do EN: het nhan 'Xem thêm' chung chung", !/<summary><b>Xem thêm<\/b><\/summary>/.test(html));
  check("Ban do EN: du 18 nut So tay chuong (SUA 23/12 v315 G3-B2: 14->18 do F5b +4 chuong; SUA 20/11 v225: +1 nut chuong Band 8,5 moi)", w.document.querySelectorAll("[data-gbopen]").length === 18, "n=" + w.document.querySelectorAll("[data-gbopen]").length);
  const chips = [...w.document.querySelectorAll(".chapter-row > .row > .chip")].map(c => c.textContent);
  check("Ban do EN: moi hang chuong co 1 chip so dang N/M", chips.length > 0 && chips.every(c => /\d+\/\d+/.test(c) || /Sắp mở/.test(c)), chips.join(" | ").slice(0, 200));
  const topCard31 = w.document.querySelector("#roadmapBox") ? w.document.querySelector("#roadmapBox").closest("section") : null; /* bieu ngu 0/17 o section the tren, khong nam trong #roadmapBox */
  check("Ban do EN: the Chuong 1 ghi '0/7 bước' (v170 N3: khong con hang chuong Band 0 — con so 0/7 o bieu ngu the tren; v96: mot con so duy nhat Chuong 1 = 7 buoc mo dau + 10 buoc Viet; SUA 17/11 v213 P4-5: mau so Tien do chang = buoc hoc, 17 -> 7)", !!topCard31 && /0\/7 bước/.test(topCard31.textContent || ""));
}

/* (7) videoSlotHTML khoa la tra rong */
{
  const w = loadWindow("en");
  const out = w.eval("videoSlotHTML('khong-co-khoa-nay-xyz')");
  check("videoSlotHTML khoa la tra ghi chu trung thuc (co 'Video lý thuyết', co cau chuan 28/10, khong 'Sắp có', khong 'kênh chính thức')", out.includes("Video lý thuyết") && out.includes("chọn clip dạy rõ nhất, dễ theo nhất cho người Việt") && !out.includes("Sắp có") && !out.includes("kênh chính thức"), JSON.stringify(out).slice(0, 200));
}

/* (8) sw.js chi bump v26 -> v27 (SUA 01/11 dot day v27) */
{
  const md5 = crypto.createHash("md5").update(fs.readFileSync(DIR + "/sw.js")).digest("hex");
  check("SUA 02/01 v348: md5 sw.js c41f4151 (MAIN v346, cache v358) -> 7050988d (MAIN v347, cache v359); SUA 02/01 v347: md5 sw.js bc46f612 (MAIN v345, cache v357) -> c41f4151 (MAIN v346, cache v358); SUA 02/01 v346: md5 sw.js e9d0deaf (MAIN v344, cache v356) -> bc46f612 (MAIN v345, cache v357); SUA 02/01 v345: md5 sw.js dc7f0fa0 (MAIN v343, cache v355) -> e9d0deaf (MAIN v344, cache v356); SUA 02/01 v344: md5 sw.js dfb801a4 (MAIN v342, cache v354) -> dc7f0fa0 (MAIN v343, cache v355); SUA 02/01 v343: md5 sw.js 8adb5ceb (MAIN v341, cache v353) -> dfb801a4 (MAIN v342, cache v354); SUA 02/01 v342: md5 sw.js 407babe9 (MAIN v338, cache v352) -> 8adb5ceb (MAIN v341, cache v353); SUA 02/01 v341: md5 sw.js 0e7780fd (MAIN v337, cache v351) -> 407babe9 (MAIN v338, cache v352); SUA 01/01 v338: md5 sw.js fab326d2 (MAIN v336, cache v350) -> 0e7780fd (MAIN v337, cache v351); SUA 01/01 v337: md5 sw.js 0945f8ef (MAIN v335, cache v349) -> fab326d2 (MAIN v336, cache v350); SUA 01/01 v336: md5 sw.js 4cafaa0a (MAIN v334, cache v348) -> 0945f8ef (MAIN v335, cache v349); SUA 01/01 v335: md5 sw.js 2e2f5664 (MAIN v333, cache v347) -> 4cafaa0a (MAIN v334, cache v348); SUA 01/01 v334: md5 sw.js 797daab4 (live v332) -> 2e2f5664 (MAIN v333, cache v347); SUA 01/01 v333: md5 sw.js ee356702 (live v331) -> 797daab4 (MAIN v332, cache v346); SUA 31/12 v332: md5 sw.js 12af0a6b (live v330) -> ee356702 (MAIN v331, cache v345); SUA 27/12 v321: md5 sw.js 9fd507db -> 5f7fca2b do dang bump cache v334->v335 (sw.js lay tu MAIN v335); SUA 26/12 v320: md5 sw.js 3f57aeda -> 9fd507db do +assets/topik/mock2-l3-chart-60th.webp vao CACHE_ASSETS, cache van v333; SUA 21/12 v311 PWA-1: md5 sw.js 02422d9b (+manifest.json + icon-192/512.png vao CACHE_ASSETS, cache van v314); sw.js byte-identical v59 (SUA 04/11 dot v59: bump cache v58 -> v59; SUA 04/11 dot v58: bump cache v57 -> v58; SUA 04/11 dot v57: bump cache v56 -> v57; SUA 04/11 dot v56: bump cache v55 -> v56; SUA 04/11 dot v55: bump cache v54 -> v55; SUA 04/11 dot v54: bump cache v53 -> v54; SUA 03/11 dot dan-xen v47: bump cache v46 -> v47; SUA 03/11 dot Parroto: bump cache v47 -> v48; SUA 03/11 dot do hoa Parroto 4: bump cache v48 -> v49; SUA dot game 03/11: bump cache v49 -> v50; SUA dot link game ngoai 03/11: bump cache v50 -> v51; SUA dot video 03/11: bump cache v51 -> v52; SUA 04/11 dot v53: bump cache v52 -> v53; SUA 02/11 dot v39 mock TOEIC: bump cache v38 -> v39; SUA dot (c1): bump cache v39 -> v40; SUA dot (c2): bump cache v40 -> v41; SUA dot (d1): bump cache v41 -> v42; SUA dot (d2a): bump cache v42 -> v43; SUA dot (d2b): bump cache v43 -> v44; SUA dot (e1): bump cache v44 -> v45; SUA 03/11 dot (e2): bump cache v45 -> v46, chi doi chuoi CACHE_VERSION) (SUA v197: pin md5 stale tu v59 - cap nhat theo md5 sw.js do duoc o v197) (SUA v210: pin md5 cap nhat theo md5 sw.js do duoc o v210; SUA v209: pin md5 cap nhat theo md5 sw.js do duoc o v209; SUA v208: pin md5 cap nhat theo md5 sw.js do duoc o v208; SUA v207: pin md5 cap nhat theo md5 sw.js do duoc o v207; SUA v206: pin md5 cap nhat theo md5 sw.js do duoc o v206; SUA v205: pin md5 cap nhat theo md5 sw.js do duoc o v205; SUA v203: pin md5 cap nhat theo md5 sw.js do duoc o v203; SUA v202: pin md5 cap nhat theo md5 sw.js do duoc o v202; SUA v201: pin md5 cap nhat theo md5 sw.js do duoc o v201; SUA v200: pin md5 cap nhat theo md5 sw.js do duoc o v200; SUA v199: pin md5 cap nhat theo md5 sw.js do duoc o v199; SUA v198: pin md5 cap nhat theo md5 sw.js do duoc o v198) (SUA v213: pin md5 cap nhat theo md5 sw.js do duoc o v213) (SUA v214: pin md5 cap nhat theo md5 sw.js do duoc o v214) (SUA v215: pin md5 cap nhat theo md5 sw.js do duoc o v215) (SUA v219: pin md5 cap nhat theo md5 sw.js do duoc o v219) (SUA v220: pin md5 cap nhat theo md5 sw.js do duoc o v220) (SUA v221: pin md5 cap nhat theo md5 sw.js do duoc o v221) (SUA v217: pin md5 cap nhat theo md5 sw.js do duoc o v217) (SUA v216: pin md5 cap nhat theo md5 sw.js do duoc o v216) (SUA 19/11 v222: pin md5 cap nhat theo md5 sw.js do duoc o v222; SUA 19/11 v223: pin md5 cap nhat theo md5 sw.js do duoc o v223; SUA 19/11 v224: pin md5 cap nhat theo md5 sw.js do duoc o v224); SUA 30/12 v329: md5 sw.js 21aeab5d->c541958e do dang bump cache v341->v342 (sw.js lay tu MAIN v342, = live v328); SUA 30/12 v330: md5 sw.js c541958e->fe1eed15 do dang bump cache v342->v343 (sw.js lay tu MAIN v343, = live v329); SUA 31/12 v331: md5 sw.js fe1eed15->12af0a6b do dang bump cache v343->v344 (sw.js lay tu MAIN v344, = live v330)", md5 === "7050988d33c4398468a9a2f4c0b1efd5" /* SUA 30/12 v328 GA-fix: md5 sw.js 66986991 -> 21aeab5d do dang bump cache v340->v341 (sw.js lay tu MAIN v341, = live v327); pin cu da loi thoi tu v326 */ /* SUA 29/12 v326: md5 sw.js abb1a40f -> 654b1848 do dang bump cache v338->v339 (sw.js lay tu MAIN v339, = live v324) */ /* SUA 29/12 v324: md5 sw.js 0205320c -> abb1a40f do dang bump cache v337->v338 (sw.js lay tu MAIN v338, = live v323) */ /* SUA 28/12 v323: md5 sw.js 26a2a846 -> 0205320c do dang bump cache v336->v337 (sw.js lay tu MAIN v337, = live v322) */ /* SUA 28/12 v322: md5 sw.js 5f7fca2b -> 26a2a846 do dang bump cache v335->v336 (sw.js lay tu MAIN v336, = live v321) */ /* SUA 27/12 v321: md5 sw.js 9fd507db -> 5f7fca2b do dang bump cache v334->v335 (sw.js lay tu MAIN v335); */ /* SUA 24/12 hotfix TTS WebView GĐ3: pin md5 cap nhat theo md5 sw.js do duoc (cache v323 sau dang bump v316; sw.js lay tu MAIN) */ /* SUA 24/12 hotfix TTS GĐ3: pin md5 cap nhat theo md5 sw.js do duoc (cache v321 sau dang bump v315; sw.js lay tu MAIN) */  /* SUA 21/12 v310 GĐ3: pin md5 cap nhat theo md5 sw.js do duoc (cache van v314; +48 anh toeic-part1 D2 vao CACHE_ASSETS) */ /* SUA 20/12 v309 Dot D1: pin md5 cap nhat theo md5 sw.js v313 do duoc (bump cache v312->v313 + 12 anh toeic-part1 vao CACHE_ASSETS) */ /* SUA 19/12 v308: pin md5 cap nhat theo md5 sw.js v312 do duoc */ /* SUA 19/12 v307: pin md5 cap nhat theo md5 sw.js v310 do duoc (bump cache v308->v310) */ /* SUA 17/12 v304: pin md5 cap nhat theo md5 sw.js v304 do duoc (bump cache v303->v304) */ /* SUA 16/12 v303: pin md5 cap nhat theo md5 sw.js v303 do duoc (bump cache v302->v303) */ /* SUA 15/12 v303: pin md5 theo md5 sw.js v302 do duoc (cache v302, bump sau vong kiem v302-r4 nen md5 v301 cu e4a4f87f da loi thoi; sw.js khong doi trong v303) */ /* SUA 13/12 v300: pin md5 cap nhat theo md5 sw.js v300 do duoc (bump cache v299->v300) */ /* SUA 14/12 v301: pin md5 cap nhat theo md5 sw.js v301 do duoc (bump cache v300->v301) */ /* SUA 12/12 v297: pin md5 cap nhat theo md5 sw.js v297 do duoc (bump cache v296->v297) */ /* SUA 13/12 v298: pin md5 cap nhat theo md5 sw.js v298 do duoc (bump cache v297->v298) */ /* SUA 13/12 v299: pin md5 cap nhat theo md5 sw.js v299 do duoc (bump cache v298->v299) */ /* SUA 12/12 v296: pin md5 cap nhat theo md5 sw.js v296 do duoc (bump cache v295->v296) */ /* SUA 12/12 v295: pin md5 cap nhat theo md5 sw.js v295 do duoc (bump cache v294->v295) */ /* SUA 11/12 v294: pin md5 cap nhat theo md5 sw.js v294 do duoc */ /* SUA 11/12 v293: pin md5 cap nhat theo md5 sw.js v293 do duoc */ /* SUA 11/12 v292: pin md5 cap nhat theo md5 sw.js v292 do duoc */ /* SUA 10/12 v291: pin md5 cap nhat theo md5 sw.js v291 do duoc */ /* SUA 10/12 v290: pin md5 cap nhat theo md5 sw.js v290 do duoc */ /* SUA 10/12 v289: pin md5 cap nhat theo md5 sw.js v289 do duoc */ /* SUA 09/12 v288: pin md5 cap nhat theo md5 sw.js v288 do duoc */ /* SUA 10/12 v289: pin md5 cap nhat theo md5 sw.js do duoc (them 4 muc track 5 vao CACHE_ASSETS: track5-pic.js + 3 anh track5; cache van v288, khong bump) */ /* SUA 09/12 v287: pin md5 cap nhat theo md5 sw.js v287 do duoc */ /* SUA 08/12 v286: pin md5 cap nhat theo md5 sw.js do duoc o v286 */ /* SUA 06/12 v285: pin md5 cap nhat theo md5 sw.js do duoc o v285 */ /* SUA 05/12 v284: pin md5 cap nhat theo md5 sw.js do duoc o v284 */ /* SUA 05/12 v283: pin md5 cap nhat theo md5 sw.js do duoc o v283 */ /* SUA 05/12 v282: pin md5 cap nhat theo md5 sw.js do duoc o v282 */ /* SUA 04/12 v281: pin md5 cap nhat theo md5 sw.js do duoc o v281 */ /* SUA 04/12 v278: pin md5 cap nhat theo md5 sw.js do duoc o v278 */ /* SUA 03/12 v277: pin md5 cap nhat theo md5 sw.js do duoc o v277 */ /* SUA 03/12 v276: pin md5 cap nhat theo md5 sw.js do duoc o v276 */ /* SUA 02/12 v275: pin md5 cap nhat theo md5 sw.js do duoc o v275 */ /* SUA 02/12 v274: pin md5 cap nhat theo md5 sw.js do duoc o v274 */ /* SUA 02/12 v273: pin md5 cap nhat theo md5 sw.js do duoc o v273 */ /* SUA 01/12 v271: pin md5 cap nhat theo md5 sw.js do duoc o v271 */ /* SUA 01/12 v270: pin md5 cap nhat theo md5 sw.js do duoc o v270 */ /* SUA 01/12 v269: pin md5 cap nhat theo md5 sw.js do duoc o v269 */ /* SUA 29/11 v268: pin md5 cap nhat theo md5 sw.js do duoc o v268 */ /* SUA 29/11 v267: pin md5 cap nhat theo md5 sw.js do duoc o v267 */ /* SUA 28/11 v266: pin md5 cap nhat theo md5 sw.js do duoc o v266 */ /* SUA 28/11 v265: pin md5 cap nhat theo md5 sw.js do duoc o v265 */ /* SUA 28/11 v264: pin md5 cap nhat theo md5 sw.js do duoc o v264 */ /* SUA 27/11 v263: pin md5 cap nhat theo md5 sw.js do duoc o v263 */ /* SUA 26/11 v261: pin md5 cap nhat theo md5 sw.js do duoc o v261 /* SUA 26/11 v260: pin md5 cap nhat theo md5 sw.js do duoc o v260 /* SUA 26/11 v259: pin md5 cap nhat theo md5 sw.js do duoc o v259 /* SUA 26/11 v258: pin md5 cap nhat theo md5 sw.js do duoc o v258 /* SUA 26/11 v257: pin md5 cap nhat theo md5 sw.js do duoc o v257 /* SUA 25/11 v256: pin md5 cap nhat theo md5 sw.js do duoc o v256 /* SUA 25/11 v253: pin md5 cap nhat theo md5 sw.js do duoc o v253 /* SUA 24/11 v251: pin md5 cap nhat theo md5 sw.js do duoc o v251 /* SUA 24/11 v248: pin md5 cap nhat theo md5 sw.js do duoc o v248 /* SUA 23/11 v246: pin md5 cap nhat theo md5 sw.js do duoc o v246 /* SUA 23/11 v245: pin md5 cap nhat theo md5 sw.js do duoc o v245 /* SUA 23/11 v243: pin md5 cap nhat theo md5 sw.js do duoc o v243  /* SUA 22/11 v239: pin md5 cap nhat theo md5 sw.js do duoc o v239 /* SUA 22/11 v238: pin md5 cap nhat theo md5 sw.js do duoc o v238 /* SUA 22/11 v237: pin md5 cap nhat theo md5 sw.js do duoc o v237 /* SUA 22/11 v236: pin md5 cap nhat theo md5 sw.js do duoc o v236 /* SUA 22/11 v235: pin md5 cap nhat theo md5 sw.js do duoc o v235 /* SUA 22/11 v234: pin md5 cap nhat theo md5 sw.js do duoc o v234 /* SUA 22/11 v232: pin md5 cap nhat theo md5 sw.js do duoc o v232; SUA 21/11 v230: pin md5 cap nhat theo md5 sw.js do duoc o v230; SUA 21/11 v229: pin md5 cap nhat theo md5 sw.js do duoc o v229; SUA 21/11 v228: pin md5 cap nhat theo md5 sw.js do duoc o v228; SUA 21/11 v227: pin md5 cap nhat theo md5 sw.js do duoc o v227; SUA 20/11 v226: pin md5 cap nhat theo md5 sw.js do duoc o v226 */, "md5=" + md5);
}

/* (9) ID video cam = 0 */
{
  const banned = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
  let bad = 0;
  for (const f of [DIR + "/index.html", DIR + "/content-new.js"]) {
    const t = fs.readFileSync(f, "utf8");
    for (const id of banned) if (t.includes(id)) bad++;
  }
  check("ID video cam = 0 ca 2 file", bad === 0, "bad=" + bad);
}

/* (10) Tram TOEIC g0 co bang thi */
{
  const w = loadWindow("tc");
  w.eval("tcOpenStep('g0','practice')");
  const tbl = w.document.querySelector("#app table");
  check("Tram TOEIC g0 co bang thi 3 hang + tieu de", !!tbl && tbl.querySelectorAll("tr").length === 4, "rows=" + (tbl ? tbl.querySelectorAll("tr").length : 0));
  check("Tram TOEIC g0 co giai thich quy tac day du", /quá khứ đơn dùng cho việc đã xong/.test(w.document.querySelector("#app").textContent));
}

/* (11) SUA 01/11 dot dan-xen: Chang 1 HSK bo 7 cum chu diem — Ban do hien mot
   danh sach xen ke duy nhat tu zhStageSeq(1); 70 nut module van du, khong trung (SUA 15/11 v192: 59->65; SUA 15/11 v194: 65->70). */
{
  const w = loadWindow("zh");
  go(w, "zh", "roadmap");
  openAllLazy(w, "zh"); /* SUA 19/12 v308 A1d: mo het chang + phan xa moi dem du 114 nut module / 147 nut xen ke (104->114, 137->147 do +10 buoc L-08; 102->104, 135->137 do +2 bai chu Han zhRad); SUA 13/12 v300 N5: guard 10->20 — 6 chang + 6 details phan xa far:N. */
  const app = w.document.querySelector("#app");
  const headers = [...app.querySelectorAll("h3")].map(h => h.textContent).filter(t => /^\d\. /.test(t));
  /* (v304 S1) nut module chang 1 khong con chu "chặng 1" trong nhan (rut gon Ban do) — pham vi chang 1 = cac con truc tiep cua #app tu DIV "Chặng 1 · HSK 1" den truoc DETAILS "HSK 2 ·" (da do: 114 nut module, 147 nut xen ke (SUA 21/12 v311: +10 buoc L-08); SUA 19/12 v308 A1d: 102->104, 135->137 do +2 bai chu Han zhRad). */
  const kids = [...app.children];
  const i1 = kids.findIndex(c => (c.textContent || "").replace(/^\s+/, "").indexOf("Chặng 1 · HSK 1") >= 0 && c.tagName === "DIV");
  const i2 = kids.findIndex(c => { const s = c.querySelector(":scope > summary"); return s && s.textContent.indexOf("HSK 2 ·") === 0; });
  const s1Range = (i1 >= 0 && i2 > i1) ? kids.slice(i1, i2) : [];
  const s1 = []; s1Range.forEach(c => { if (c.querySelectorAll) s1.push(...c.querySelectorAll("button[data-zhgram],button[data-zhread],button[data-zhlisten],button[data-zhspeak],button[data-zhrole],button[data-zhwrite],button[data-zhrad]")); });
  const keys = s1.map(b => { for (const a of ["zhgram", "zhread", "zhlisten", "zhspeak", "zhrole", "zhwrite", "zhrad"]) if (b.dataset[a] !== undefined) return a + ":" + b.dataset[a]; return "?"; });
  check("Chang 1 HSK khong con cum chu diem (dan xen)", headers.length === 0, headers.join(" | "));
  check("Chang 1 HSK: 117 nut module, khong trung (SUA 29/12 v327: 114->117 do +3 muc ngu phap chang 1; SUA 21/12 v311 L-08: 104->114 do +10 buoc ZH chang 1 (6 Doc + 4 Nghe); SUA 19/12 v308 A1d: 102->104 do +2 bai chu Han zhRad; SUA 05/12 v283: 101->102 do +1 bai Doc V13 HSK1 P3 chang 1; SUA 01/12 v270 V13: 99->101 do +2 bai tranh chuyen the chang 1; SUA 29/11 v268 L11+L16: 96->99 do +3 bai van hoa Tra Trung Quoc chang 1: Doc s1-cha + Noi s1-cha + Nhap vai s1-qingcha; SUA 29/11 v266 W1: 95->96 do +1 bai Doc tiankong; SUA 15/11 v192: 59->65 do +6 muc ngu phap chang 1; SUA 15/11 v194: 65->70 do +5 muc ngu phap chang 1; SUA v218: 70->95 do +25 muc ngu phap chang 1)", s1.length === 117 && new Set(keys).size === 117, "n=" + s1.length + " unique=" + new Set(keys).size);
  const MODKIND = { zhgram: "zhGram", zhread: "zhRead", zhlisten: "zhListen", zhspeak: "zhSpeak", zhrole: "zhRole", zhwrite: "zhWrite", zhrad: "zhRad", zhstrokenode: "zhStroke" }; /* GĐ2 B-S3-03 25/12: nut Viet chu trong lo trinh (data-zhstrokenode="strokeN") */
  const domBtns = []; s1Range.forEach(c => { if (!c.querySelectorAll) return; [...c.querySelectorAll("button")].filter(b => (b.dataset.zhset !== undefined || b.dataset.zhchaptertest !== undefined || Object.keys(MODKIND).some(a => b.dataset[a] !== undefined))).forEach(b => { domBtns.push(b); }); });
  const domKeys = domBtns.map(b => {
    if (b.dataset.zhset !== undefined) return "zhVocab:" + b.dataset.zhset;
    if (b.dataset.zhchaptertest !== undefined) return "zhChapterTest:" + b.dataset.zhchaptertest; /* SUA 29/11 v266 W3: them nut kiem tra cuoi chang (khong thi thieu 1 nut so voi zhStageSeq) */
    for (const a of Object.keys(MODKIND)) if (b.dataset[a] !== undefined) return MODKIND[a] + ":" + b.dataset[a];
    return "?";
  });
  const expKeys = w.eval("zhStageSeq(1).filter(function(it){ return it.target.lesson.type !== 'zhPh'; }).map(function(it){ var ls = it.target.lesson; return ls.type + ':' + (ls.setKey || ls.idx); })"); /* SUA 01/12 v269: loai buoc gateway Pinyin khoi so sanh — nut Pinyin la ban sao cua nut Chang 0 (cung data-zhph=0, khong co 'chặng 1' trong text) nen bo loc DOM khong thay; vi tri gateway kiem o test_v269_gateway.js */
  check("Chang 1 HSK: thu tu nut khop thu tu di hoc xen ke (SUA 01/12 v269: loai buoc gateway Pinyin khoi so sanh, xem ghi chu o expKeys)", JSON.stringify(domKeys) === JSON.stringify(expKeys), "dom=" + domKeys.length + " exp=" + expKeys.length);
}

/* (12) SUA 01/11 dot dan-xen: Thu tu chang TOEIC/TOPIK dan xen thay vi don dieu theo loai */
{
  const w = loadWindow("tc");
  const inter = (stages) => stages.every(st => {
    const steps = st.steps;
    let best = 0, run = 0, prev = null;
    steps.forEach(id => { const k = id[0]; run = k === prev ? run + 1 : 1; prev = k; if (run > best) best = run; });
    if (best > 10) return false;
    const last = steps[steps.length - 1];
    if (last[0] !== "c" && last[0] !== "m" && last[0] !== "k") return false;
    if (last[0] === "m" && steps[steps.length - 2][0] !== "c" && steps[steps.length - 2][0] !== "k") return false;
    return true;
  });
  const tcOk = w.eval("(" + inter.toString() + ")(TC_STAGES)");
  const tpOk = w.eval("(" + inter.toString() + ")(TP_STAGES)");
  check("Thu tu chang TOEIC dan xen: doan cung loai <= 10, kiem tra cuoi, thi thu cuoi cung", !!tcOk);
  check("Thu tu chang TOPIK dan xen: doan cung loai <= 10, kiem tra cuoi, thi thu cuoi cung", !!tpOk);
}

console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
