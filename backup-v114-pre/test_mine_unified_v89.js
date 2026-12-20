// v89 — THONG NHAT TAB "CUA TOI" THEO TUNG TRACK.
// Kiem o moi track (khach, chua dang nhap, chua hoc gi):
//  - Khong crash khi mo tab "Cua toi".
//  - ZH/TC/TP: khong con chu "Band"/"IELTS" trong noi dung tab
//    (tru 2 o chon: #trackSwitch va #myFTrack — deu la o chon liet ke ca 4 track).
//    EN giu nguyen "Band" (doi chieu khong rong).
//  - TP: co chu "tiếng Hàn".
//  - Lo trinh rieng (khach) ghi dung: EN 13 chuong, ZH 6 chang, TC 4 chang, TP 8 chang.
//  - Tien trinh tong #skillMastery "Tong: X/Y bai": Y khop so lieu that dem
//    DOC LAP trong probe tu mang du lieu goc cua track (khong tin so giao dien).
//    Khung 5 ky nang: Nghe/Doc/Noi/Viet/Tu vung (hang loai chua co ghi
//    "chưa có trong track này", khong ghi 0/0); moi track co tong rieng.
//  - Tung hang ky nang trong .sumcard "Muc do tung ky nang" khop so dem doc lap.
//  - Bo bo sung (#myFSet) mac dinh theo track hien tai, khong con bo EN.
//  - Khung muc giong nhau ca 4 track (cung cac muc chinh).
//  - buildPersonalPath89() tra ve dung scope/due cho tung track.
//  - sw.js da bump ielts-cache-v113.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  w.__supabaseReady = Promise.resolve(null);
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  // CONTENT la const — chi thay trong cung 1 lan eval: chup so EN ngay tai day.
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\nwindow.__PROBE89_EN={listen:(CONTENT.listening||[]).length+(CONTENT.listeningPlus||[]).length,read:(CONTENT.reading||[]).length,speak:(CONTENT.speaking||[]).length+(CONTENT.roleplay||[]).length,write:(CONTENT.writing||[]).length+(CONTENT.writingDrills||[]).length,vocab:((CONTENT.vocab||[])[24]?CONTENT.vocab[24].cards.length:0)};");
  try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}
let total = 0, fails = 0;
function check(name, ok, info) { total++; if (!ok) { fails++; console.log("FAIL: " + name + (info !== undefined ? " | " + info : "")); } else console.log("ok: " + name); }
function q(w, sel) { return w.document.querySelector(sel); }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function sectionByH3(w, h3) { const secs = [...w.document.querySelectorAll("#app section.card")]; const s = secs.find(function (x) { const h = x.querySelector("h3"); return h && h.textContent.trim() === h3; }); return s ? s.textContent : ""; }
function goMine(w, tr) { w.eval("state.track='" + tr + "'; go('mine');"); return q(w, "#app"); }
// Noi dung tab "Cua toi" tru 3 o chon liet ke ca 4 track (#trackSwitch, #myFTrack, #phFTrack — o chon Track cua form chup anh v109).
function mineText(w) {
  const app = q(w, "#app");
  const clone = app.cloneNode(true);
  const ts = clone.querySelector("#trackSwitch"); if (ts) ts.remove();
  const ft = clone.querySelector("#myFTrack"); if (ft) ft.remove();
  const pt = clone.querySelector("#phFTrack"); if (pt) pt.remove();
  return clone.textContent || "";
}
function parseFrac(t) { const m = String(t).match(/(\d+)\s*\/\s*(\d+)\s*(bài|bộ|bước|\()/); return m ? { done: +m[1], total: +m[2] } : null; }

// ---- So lieu that dem doc lap trong probe (tu mang goc cua track) ----
function expectedTotals(w, tr) {
  if (tr === "en") {
    const e = w.__PROBE89_EN;
    return {
      total: e.listen + e.read + e.speak + e.write + e.vocab,
      mastery: { "Nghe": e.listen, "Đọc": e.read, "Nói": e.speak, "Viết": e.write, "Từ vựng": e.vocab },
      skill: { "Từ vựng (chương 1)": null, "Ngữ pháp (chương 1)": null } // EN chi kiem ton tai, khong dem lai
    };
  }
  if (tr === "zh") {
    const m = {
      "Nghe": w.eval("ZH_LISTENING.length"),
      "Đọc": w.eval("ZH_READING.length"),
      "Nói": w.eval("ZH_SPEAK.length+ZH_ROLE.length"),
      "Viết": w.eval("ZH_WRITE.length"),
      "Từ vựng": w.eval("zhSets().length")
    };
    let tot = 0; Object.keys(m).forEach(function (k) { tot += m[k]; });
    return {
      total: tot, mastery: m,
      skill: {
        "Từ vựng (bộ)": w.eval("zhSets().length"), "Mạch pinyin": 4,
        "Ngữ pháp": w.eval("ZH_GRAMMAR.length"), "Đọc": w.eval("ZH_READING.length"),
        "Nghe": w.eval("ZH_LISTENING.length"), "Nói": w.eval("ZH_SPEAK.length"),
        "Nhập vai": w.eval("ZH_ROLE.length"), "Viết": w.eval("ZH_WRITE.length"), "HSKK Sơ cấp": 1
      }
    };
  }
  if (tr === "tc") {
    const kinds = w.eval("(function(){var c={vocab:0,gram:0,listen:0,read:0,check:0,mock:0}; tcFlatOrder().forEach(function(id){var k=tcStepMeta(id).kind; if(c[k]!=null)c[k]++;}); return c;})()");
    const m = { "Nghe": kinds.listen, "Đọc": kinds.read, "Từ vựng": kinds.vocab };
    let tot = 0; Object.keys(m).forEach(function (k) { tot += m[k]; });
    return {
      total: tot, mastery: m, none: ["Nói", "Viết"],
      skill: { "Từ vựng (bộ)": kinds.vocab, "Ngữ pháp": kinds.gram, "Nghe Part 1–4": kinds.listen, "Đọc Part 5–7": kinds.read, "Kiểm tra cuối chặng": kinds.check, "Thi thử": kinds.mock }
    };
  }
  // tp
  const kinds = w.eval("(function(){var c={hangul:0,vocab:0,gram:0,listen:0,read:0,check:0,write:0,mock:0}; tpFlatOrder().forEach(function(id){var k=tpStepMeta(id).kind; if(c[k]!=null)c[k]++;}); return c;})()");
  const m = { "Nghe": kinds.listen, "Đọc": kinds.read, "Viết": kinds.write, "Từ vựng": kinds.vocab };
  let tot = 0; Object.keys(m).forEach(function (k) { tot += m[k]; });
  return {
    total: tot, mastery: m, none: ["Nói"],
    skill: { "Hangul": kinds.hangul, "Từ vựng (bộ)": kinds.vocab, "Ngữ pháp": kinds.gram, "Nghe": kinds.listen, "Đọc": kinds.read, "Viết": kinds.write, "Kiểm tra cuối chặng": kinds.check, "Thi thử": kinds.mock }
  };
}

const ROAD = { en: "13 chương", zh: "6 chặng", tc: "4 chặng", tp: "8 chặng" };
const SCOPE_MARKER = { en: "chương 1", zh: "chặng", tc: "450", tp: "Hangul" };
const expTotals = {};

["en", "zh", "tc", "tp"].forEach(function (tr) {
  let w, app;
  try {
    w = loadWindow();
    app = goMine(w, tr);
  } catch (e) {
    check(tr.toUpperCase() + " mo tab Cua toi khong crash", false, String(e && e.message));
    return;
  }
  check(tr.toUpperCase() + " mo tab Cua toi khong crash, co #skillMastery", !!app && !!q(w, "#skillMastery"));
  const exp = expectedTotals(w, tr);
  expTotals[tr] = exp.total;

  // --- A. "Band"/"IELTS" ---
  const mt = mineText(w).toLowerCase();
  if (tr === "en") {
    check("EN: van co chu 'Band' (khong doi)", mt.includes("band"));
    check("EN: van co chu 'IELTS' (khong doi)", mt.includes("ielts"));
  } else {
    check(tr.toUpperCase() + ": khong con chu 'band' trong tab Cua toi", !mt.includes("band"), (mt.match(/band/g) || []).length + " lan");
    check(tr.toUpperCase() + ": khong con chu 'ielts' trong tab Cua toi", !mt.includes("ielts"), (mt.match(/ielts/g) || []).length + " lan");
  }

  // --- B. Nhan theo track ---
  if (tr === "tp") check("TP: co chu 'tiếng Hàn'", mineText(w).includes("tiếng Hàn"));
  if (tr === "zh") check("ZH: muc Danh gia muc do nhac 'HSK'", txt(w, "#mineLevel").includes("HSK"));
  if (tr === "tc") check("TC: muc Danh gia muc do nhac 'TOEIC'", txt(w, "#mineLevel").includes("TOEIC"));
  if (tr === "tp") check("TP: muc Danh gia muc do nhac 'TOPIK'", txt(w, "#mineLevel").includes("TOPIK"));
  if (tr === "en") check("EN: muc Danh gia muc do nhac 'band' (uoc luong)", txt(w, "#mineLevel").toLowerCase().includes("band"));

  // --- C. Lo trinh rieng (khach) ghi dung so chuong/chang ---
  /* v113 G1 M4: Lo trinh rieng tach khoi Cua toi — Cua toi chi con nut link
     "Mo lo trinh rieng →" sang tab Lot trinh rieng; cau khach + so chuong/
     chang (roadLabel) hien o tab Lot trinh rieng (#myPathGuest). */
  w.eval("go('mypath')");
  check(tr.toUpperCase() + ": lo trinh rieng ghi dung '" + ROAD[tr] + "'", txt(w, "#myPathGuest").includes(ROAD[tr]), txt(w, "#myPathGuest").slice(0, 120));
  w.eval("go('mine')");

  // --- D. Tien trinh tong #skillMastery khop so lieu that ---
  const mstTxt = txt(w, "#skillMastery");
  const totM = mstTxt.match(/Tổng:\s*(\d+)\s*\/\s*(\d+)\s*bài/);
  check(tr.toUpperCase() + ": #skillMastery co dong Tong X/Y bai", !!totM, mstTxt.slice(0, 80));
  if (totM) {
    check(tr.toUpperCase() + ": tong bai = " + exp.total + " (dem doc lap)", +totM[2] === exp.total, "giao dien " + totM[1] + "/" + totM[2]);
    check(tr.toUpperCase() + ": khach chua hoc nen da xong = 0", +totM[1] === 0, "giao dien " + totM[1]);
  }
  // Tung hang ky nang trong #skillMastery.
  const rows = [...w.document.querySelectorAll("#skillMastery p[data-mastery-skill]")];
  Object.keys(exp.mastery).forEach(function (name) {
    const row = rows.find(function (r) { return r.getAttribute("data-mastery-skill") === name; });
    check(tr.toUpperCase() + ": hang '" + name + "' co trong 5 cham", !!row);
    if (row) {
      const f = parseFrac(row.textContent);
      check(tr.toUpperCase() + ": hang '" + name + "' tong = " + exp.mastery[name] + " (dem doc lap)", !!f && f.total === exp.mastery[name], row.textContent.trim().slice(0, 100));
      if (f) check(tr.toUpperCase() + ": hang '" + name + "' da xong = 0", f.done === 0, row.textContent.trim().slice(0, 60));
    }
  });
  if (exp.none) exp.none.forEach(function (name) {
    const row = rows.find(function (r) { return r.getAttribute("data-mastery-skill") === name; });
    check(tr.toUpperCase() + ": hang '" + name + "' ghi 'chưa có trong track này' (khong ghi 0/0)", !!row && row.textContent.includes("chưa có trong track này"), row ? row.textContent.trim().slice(0, 100) : "thieu hang");
  });

  // --- E. Muc do tung ky nang (.sumcard, nam ngay sau #mineLevel) khop so dem doc lap ---
  const skillRows = [...w.document.querySelectorAll("#app .sumcard p")];
  if (tr !== "en") {
    check(tr.toUpperCase() + ": co hang muc do tung ky nang (.sumcard)", skillRows.length > 0, "rows=" + skillRows.length);
    Object.keys(exp.skill).forEach(function (label) {
      const row = skillRows.find(function (r) { return (r.textContent || "").indexOf(label + ":") === 0; });
      const want = exp.skill[label];
      check(tr.toUpperCase() + ": hang muc do '" + label + "' tong = " + want, !!row && (function () { const f = parseFrac(row.textContent); return !!f && f.total === want; })(), row ? row.textContent.trim().slice(0, 90) : "thieu hang");
    });
  } else {
    check("EN: van co hang muc do tung ky nang (hoi quy)", skillRows.length > 0, "rows=" + skillRows.length);
  }

  // --- F. Khung muc giong nhau ca 4 track ---
  /* v113: muc "Bo sung noi dung" doi ten thanh "Noi dung cua ban" (cung form
     bo sung, id mineGrpSupplement khong doi); "Ghi chu" doi nha sang tab
     Huong dan → muc "Cach tinh diem" (xem muc I). */
  ["5 chấm thành thạo theo từng kỹ năng", "Mục tiêu ngày", "Tiến trình của tôi", "Ghi chú", "Nguồn nội dung", "Nội dung của bạn"].forEach(function (h) {
    check(tr.toUpperCase() + ": co muc '" + h + "'", mineText(w).includes(h));
  });

  // --- G. Muc tieu ngay: pham vi theo track, khong lan 'chuong 1' sang track khac ---
  const goalTxt = sectionByH3(w, "Mục tiêu ngày");
  if (tr === "en") check("EN: Muc tieu ngay nhac 'chương 1'", goalTxt.includes("chương 1"));
  else check(tr.toUpperCase() + ": Muc tieu ngay khong nhac 'chương 1' cua EN", !goalTxt.includes("chương 1"), goalTxt.slice(0, 140));
  const selOpts = [...w.document.querySelectorAll("#planBandSel option")].map(function (o) { return o.textContent; }).join(" | ");
  if (tr === "zh") check("ZH: select muc tieu co 'HSK 1'", selOpts.includes("HSK 1"), selOpts.slice(0, 120));
  if (tr === "tc") check("TC: select muc tieu co 'TOEIC 450'", selOpts.includes("TOEIC 450"), selOpts.slice(0, 120));
  if (tr === "tp") check("TP: select muc tieu co 'TOPIK 1'", selOpts.includes("TOPIK 1"), selOpts.slice(0, 120));
  if (tr !== "en") check(tr.toUpperCase() + ": select muc tieu khong co 'Band'", !selOpts.includes("Band"), selOpts.slice(0, 120));

  // --- H. Bo bo sung mac dinh theo track hien tai ---
  const ftrack = q(w, "#myFTrack");
  check(tr.toUpperCase() + ": o Track bo bo sung mac dinh = '" + tr + "'", !!ftrack && ftrack.value === tr, ftrack ? "value=" + ftrack.value : "khong thay #myFTrack");
  const setOptsTxt = [...w.document.querySelectorAll("#myFSet option")].map(function (o) { return o.textContent; }).join(" | ");
  if (tr !== "en") {
    check(tr.toUpperCase() + ": danh sach bo bo sung khong co 'Band'", !setOptsTxt.toLowerCase().includes("band"), setOptsTxt.slice(0, 120));
    check(tr.toUpperCase() + ": danh sach bo bo sung khong co 'IELTS'", !setOptsTxt.toLowerCase().includes("ielts"), setOptsTxt.slice(0, 120));
  } else {
    check("EN: danh sach bo bo sung van la bo IELTS (co 'Band')", setOptsTxt.includes("Band"));
  }

  // --- I. Ghi chu + Nguon noi dung theo track ---
  /* v113: muc Ghi chu (Cach tinh diem / on tap / quy tac) doi nha sang tab
     Huong dan → "Cach tinh diem" (#guideScore); Nguon noi dung o nguyen
     Cua toi (#mineGrpSources). */
  w.eval("go('guide')");
  const notesTxt = txt(w, "#guideScore");
  w.eval("go('mine')");
  const srcTxt = txt(w, "#mineGrpSources");
  if (tr === "zh") {
    check("ZH: Ghi chu nhac 'HSK', khong 'Band'", notesTxt.includes("HSK") && !notesTxt.toLowerCase().includes("band"));
    check("ZH: Nguon noi dung nhac 'HSK'", srcTxt.includes("HSK"));
  }
  if (tr === "tc") {
    check("TC: Ghi chu nhac 'TOEIC', khong 'Band'", notesTxt.includes("TOEIC") && !notesTxt.toLowerCase().includes("band"));
    check("TC: Nguon noi dung nhac 'TOEIC'", srcTxt.includes("TOEIC"));
  }
  if (tr === "tp") {
    check("TP: Ghi chu nhac 'TOPIK', khong 'Band'", notesTxt.includes("TOPIK") && !notesTxt.toLowerCase().includes("band"));
    check("TP: Nguon noi dung nhac 'TOPIK'", srcTxt.includes("TOPIK"));
  }
  if (tr === "en") check("EN: Ghi chu van nhac 'Band'", notesTxt.includes("Band"));

  // --- J. buildPersonalPath89 truc tiep ---
  if (tr !== "en") {
    try {
      const pp = w.eval("buildPersonalPath89('" + tr + "')");
      check(tr.toUpperCase() + ": buildPersonalPath89 tra ve toi da 5 buoc", pp && pp.items && pp.items.length <= 5 && pp.items.length > 0, "items=" + (pp && pp.items ? pp.items.length : "?"));
      const scopeLbl = w.eval("trackCurrentScope89().scopeLabel");
      check(tr.toUpperCase() + ": buildPersonalPath89 scopeLabel khop trackCurrentScope89 ('" + scopeLbl + "')", pp && pp.scopeLabel === scopeLbl, "scopeLabel=" + (pp && pp.scopeLabel));
      check(tr.toUpperCase() + ": scopeLabel chua dau hieu chang hien tai ('" + SCOPE_MARKER[tr] + "')", pp && String(pp.scopeLabel).indexOf(SCOPE_MARKER[tr]) >= 0, "scopeLabel=" + (pp && pp.scopeLabel));
      check(tr.toUpperCase() + ": buildPersonalPath89 dueCount la so", pp && typeof pp.dueCount === "number", "dueCount=" + (pp && pp.dueCount));
      check(tr.toUpperCase() + ": buildPersonalPath89 buoc dau co cach mo (open object hoac review)", pp && pp.items[0] && pp.items[0].open && typeof pp.items[0].open === "object", "open=" + JSON.stringify(pp && pp.items[0] && pp.items[0].open));
    } catch (e) {
      check(tr.toUpperCase() + ": buildPersonalPath89 chay khong loi", false, String(e && e.message));
    }
  }
});

// ---- Tong moi track khac nhau ----
check("Tong bai 4 track khac nhau (EN/ZH/TC/TP)", expTotals.en !== expTotals.zh && expTotals.en !== expTotals.tc && expTotals.en !== expTotals.tp && expTotals.zh !== expTotals.tc && expTotals.zh !== expTotals.tp && expTotals.tc !== expTotals.tp,
  JSON.stringify(expTotals));
check("EN tong van = 1048 (hoi quy, khong doi so lieu EN)", expTotals.en === 1048, "EN=" + expTotals.en);

// ---- sw.js bump v89 ----
{
  const sw = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  check("sw.js CACHE_VERSION da len ielts-cache-v113", sw.includes("ielts-cache-v113"));
}

console.log("\n" + total + " checks, " + fails + " FAIL");
console.log("Tong bai dem doc lap: " + JSON.stringify(expTotals));
process.exit(fails === 0 ? 0 : 1);
