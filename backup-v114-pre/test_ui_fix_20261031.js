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
function loadWindow(track) {
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: track || "en", progress: {}, xp: 0, cards: {}, hard: {}, pos: {}, skipped: [] }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
    fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
function go(w, track, tab) { w.eval("state.track='" + track + "'; curTab='" + tab + "'; render();"); }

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
      check("Hang 7 loai " + track + "/" + tab + ": du " + (track === "tc" ? 5 : 7) + " nut, khong nut chinh (SUA 02/11 D9b: track TOEIC chi co Nghe-Doc nen an han nut Noi/Viet, con 5 nut)", !!row && btns.length === (track === "tc" ? 5 : 7) && prim.length === 0, "buttons=" + btns.length + " primary=" + prim.length);
    }
    if (tab === "practice" && track === "tc") check("Hang 7 loai tc/" + tab + ": nut Noi/Viet vang mat han (SUA 02/11 D9b: an han, khong phai nut tat co ghi chu)", ![...btns].some(b => (b.textContent || "").includes("Nói") || (b.textContent || "").includes("Viết")));
    if (tab === "practice" && track === "tp") check("Hang 7 loai tp/" + tab + ": Noi tat, ghi ro chua co", [...btns].filter(b => b.disabled).length === 1);
  }
}

/* (2) Tuong tu vung gap nhom + tim kiem; select HSK optgroup */
{
  const w = loadWindow("tc");
  go(w, "tc", "practice");
  const wrap = w.document.querySelector("#tcVocabGroups");
  check("Tu vung TOEIC gap 4 nhom chang, 290 nut (SUA 02/11 dot 14: +3 bo)", !!wrap && wrap.querySelectorAll("details").length === 4 && wrap.querySelectorAll("button").length === 290,
    "groups=" + (wrap ? wrap.querySelectorAll("details").length : 0) + " buttons=" + (wrap ? wrap.querySelectorAll("button").length : 0));
  check("Tu vung TOEIC co o tim kiem", !!w.document.querySelector("#tcVocabSearch"));
  const w2 = loadWindow("tp");
  go(w2, "tp", "practice");
  const wrap2 = w2.document.querySelector("#tpVocabGroups");
  check("Tu vung TOPIK gap 7 nhom chang, 319 nut (SUA 02/11 dot 14: +6 bo; SUA 02/11 dot (d1): +57 bo tu vung Cap 5)", !!wrap2 && wrap2.querySelectorAll("details").length === 7 && wrap2.querySelectorAll("button").length === 319,
    "groups=" + (wrap2 ? wrap2.querySelectorAll("details").length : 0) + " buttons=" + (wrap2 ? wrap2.querySelectorAll("button").length : 0));
  const w3 = loadWindow("zh");
  go(w3, "zh", "practice");
  const sel = w3.document.querySelector("#zhFaceSet");
  check("Nhan mat chu HSK: 7 optgroup theo chang, 272 lua chon (SUA 02/11 dot (e1): 229->238; SUA 03/11 dot (e2): 238->272)", !!sel && sel.querySelectorAll("optgroup").length === 7 && sel.options.length === 272,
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
  const onBtns = [...w.document.querySelectorAll("#trackSwitch button")].filter(b => b.classList.contains("on"));
  check("Thanh ngon ngu " + track + ": chi 1 nut sang", onBtns.length === 1, "on=" + onBtns.length);
}
{
  const w = loadWindow("zh");
  go(w, "zh", "home");
  const onBtns = [...w.document.querySelectorAll("#trackSwitch button")].filter(b => b.classList.contains("on"));
  check("Thanh ngon ngu zh: chi 1 nut sang", onBtns.length === 1);
}

/* (6) Ban do EN: mot con so moi chuong; het nhan Xem them chung chung */
{
  const w = loadWindow("en");
  go(w, "en", "roadmap");
  const html = w.document.querySelector("#app").innerHTML;
  check("Ban do EN: het nhan 'Xem thêm' chung chung", !/<summary><b>Xem thêm<\/b><\/summary>/.test(html));
  check("Ban do EN: du 13 nut So tay chuong (khong xoa nut, khong them nut)", w.document.querySelectorAll("[data-gbopen]").length === 13, "n=" + w.document.querySelectorAll("[data-gbopen]").length);
  const chips = [...w.document.querySelectorAll(".chapter-row > .row > .chip")].map(c => c.textContent);
  check("Ban do EN: moi hang chuong co 1 chip so dang N/M", chips.length > 0 && chips.every(c => /\d+\/\d+/.test(c) || /Sắp mở/.test(c)), chips.join(" | ").slice(0, 200));
  check("Ban do EN: chip Band 0 ghi '0/17 bước' (v96: mot con so duy nhat Chuong 1 = 7 buoc mo dau + 10 buoc Viet, thay cho 'buoc Viet' rieng)", chips.some(c => /0\/17 bước/.test(c)));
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
  check("sw.js byte-identical v59 (SUA 04/11 dot v59: bump cache v58 -> v59; SUA 04/11 dot v58: bump cache v57 -> v58; SUA 04/11 dot v57: bump cache v56 -> v57; SUA 04/11 dot v56: bump cache v55 -> v56; SUA 04/11 dot v55: bump cache v54 -> v55; SUA 04/11 dot v54: bump cache v53 -> v54; SUA 03/11 dot dan-xen v47: bump cache v46 -> v47; SUA 03/11 dot Parroto: bump cache v47 -> v48; SUA 03/11 dot do hoa Parroto 4: bump cache v48 -> v49; SUA dot game 03/11: bump cache v49 -> v50; SUA dot link game ngoai 03/11: bump cache v50 -> v51; SUA dot video 03/11: bump cache v51 -> v52; SUA 04/11 dot v53: bump cache v52 -> v53; SUA 02/11 dot v39 mock TOEIC: bump cache v38 -> v39; SUA dot (c1): bump cache v39 -> v40; SUA dot (c2): bump cache v40 -> v41; SUA dot (d1): bump cache v41 -> v42; SUA dot (d2a): bump cache v42 -> v43; SUA dot (d2b): bump cache v43 -> v44; SUA dot (e1): bump cache v44 -> v45; SUA 03/11 dot (e2): bump cache v45 -> v46, chi doi chuoi CACHE_VERSION)", md5 === "37972ea7cb3e71c53e4676bf99fcdc74", "md5=" + md5);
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
   danh sach xen ke duy nhat tu zhStageSeq(1); 59 nut module van du, khong trung. */
{
  const w = loadWindow("zh");
  go(w, "zh", "roadmap");
  const app = w.document.querySelector("#app");
  const headers = [...app.querySelectorAll("h3")].map(h => h.textContent).filter(t => /^\d\. /.test(t));
  const s1 = [...app.querySelectorAll("button[data-zhgram],button[data-zhread],button[data-zhlisten],button[data-zhspeak],button[data-zhrole],button[data-zhwrite]")].filter(b => /chặng 1/.test(b.textContent));
  const keys = s1.map(b => { for (const a of ["zhgram", "zhread", "zhlisten", "zhspeak", "zhrole", "zhwrite"]) if (b.dataset[a] !== undefined) return a + ":" + b.dataset[a]; return "?"; });
  check("Chang 1 HSK khong con cum chu diem (dan xen)", headers.length === 0, headers.join(" | "));
  check("Chang 1 HSK: 59 nut module, khong trung", s1.length === 59 && new Set(keys).size === 59, "n=" + s1.length + " unique=" + new Set(keys).size);
  const MODKIND = { zhgram: "zhGram", zhread: "zhRead", zhlisten: "zhListen", zhspeak: "zhSpeak", zhrole: "zhRole", zhwrite: "zhWrite" };
  const domKeys = [...app.querySelectorAll("button")].filter(b => /chặng 1/.test(b.textContent) && (b.dataset.zhset !== undefined || Object.keys(MODKIND).some(a => b.dataset[a] !== undefined))).map(b => {
    if (b.dataset.zhset !== undefined) return "zhVocab:" + b.dataset.zhset;
    for (const a of Object.keys(MODKIND)) if (b.dataset[a] !== undefined) return MODKIND[a] + ":" + b.dataset[a];
    return "?";
  });
  const expKeys = w.eval("zhStageSeq(1).map(function(it){ var ls = it.target.lesson; return ls.type + ':' + (ls.setKey || ls.idx); })");
  check("Chang 1 HSK: thu tu nut khop thu tu di hoc xen ke", JSON.stringify(domKeys) === JSON.stringify(expKeys), "dom=" + domKeys.length + " exp=" + expKeys.length);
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
