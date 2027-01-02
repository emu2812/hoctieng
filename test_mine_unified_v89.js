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
//  - sw.js da bump ielts-cache-v168.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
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
  const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
  // CONTENT la const — chi thay trong cung 1 lan eval: chup so EN ngay tai day.
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\nwindow.__PROBE89_EN={listen:(CONTENT.listening||[]).length+(CONTENT.listeningPlus||[]).length,read:(CONTENT.reading||[]).length,speak:(CONTENT.speaking||[]).length+(CONTENT.roleplay||[]).length,write:(CONTENT.writing||[]).length+(CONTENT.writingDrills||[]).length,vocab:((CONTENT.vocab||[])[24]?CONTENT.vocab[24].cards.length:0)};");
  try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  /* SUA v304 S1: man mo dau moi la onboarding 1 man (#onbOneCard); #landGuest/#landEn khong con,
     khach chua chon track thi khong co link De sau — dat trang thai khach truc tiep roi bam De sau. */
  try { w.eval("state.authSkipped=true; state.trackChosen=true; state.track='en'; saveState(); render();"); var __sk = w.document.querySelector("#onbOneSkip"); if (__sk) __sk.click(); } catch (e) {}
  return w;
}
let total = 0, fails = 0;
function check(name, ok, info) { total++; if (!ok) { fails++; console.log("FAIL: " + name + (info !== undefined ? " | " + info : "")); } else console.log("ok: " + name); }
function q(w, sel) { return w.document.querySelector(sel); }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function sectionByH3(w, h3) { /* v267 WD S-07: nhom Ho so gio la <details class="card"> voi <summary> lam tieu de (vd #mineGrpGoal), khong chi <section> voi h3 */ const secs = [...w.document.querySelectorAll("#app section.card, #app details.card")]; const s = secs.find(function (x) { const h = x.querySelector("h3") || x.querySelector("summary"); return h && h.textContent.trim() === h3; }); return s ? s.textContent : ""; }
function openSupplement(w) { /* v170 V8: mo details "Noi dung cua ban" de nap than form (than chi nap khi mo) */
  var det = w.document.querySelector("#mineGrpSupplement");
  if (!det) return;
  det.open = true;
  det.dispatchEvent(new w.Event("toggle"));
}
function goMine(w, tr) { w.eval("state.track='" + tr + "'; go('mine');"); openSupplement(w); return q(w, "#app"); }
function goMineSettings(w, tr) { w.eval("state.track='" + tr + "'; go('mineSettings');"); openSupplement(w); return q(w, "#app"); } /* v313: Ho so tach 2 man — muc Cai dat (bo sung/Ghi chu) o man mineSettings */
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
      "Từ vựng": w.eval("zhSets().length"),
      "Dịch": w.eval("ZH_TRANSLATE.length") /* SUA 30/12 v328 B1: +hang Dich (ZH_TRANSLATE = 35 bai; tong 1146+35=1181 khop giao dien) */
    };
    let tot = 0; Object.keys(m).forEach(function (k) { tot += m[k]; });
    return {
      total: tot, mastery: m,
      skill: {
        "Từ vựng (bộ)": w.eval("zhSets().length"), "Mạch pinyin": 7, /* SUA v172 F5: mach Pinyin 4->5 buoc; SUA v180: 5->7 buoc (tach sandhi thanh 3 bai) */
        "Ngữ pháp": w.eval("ZH_GRAMMAR.length"), "Đọc": w.eval("ZH_READING.length"),
        "Nghe": w.eval("ZH_LISTENING.length"), "Nói": w.eval("ZH_SPEAK.length"),
        "Nhập vai": w.eval("ZH_ROLE.length"), "Viết": w.eval("ZH_WRITE.length"), "HSKK Sơ cấp": 1
      }
    };
  }
  if (tr === "tc") {
    const kinds = w.eval("(function(){var c={vocab:0,gram:0,listen:0,read:0,speak:0,write:0,check:0,mock:0}; tcFlatOrder().forEach(function(id){var k=tcStepMeta(id).kind; if(c[k]!=null)c[k]++;}); return c;})()"); /* v127: dem ca speak; SUA v152 S15: dem ca write */
    const m = { "Nghe": kinds.listen, "Đọc": kinds.read, "Nói": kinds.speak, "Viết": kinds.write, "Từ vựng": kinds.vocab }; /* v127: TC da co 8 bai Noi; SUA v152 S15: +8 bai Viet */
    let tot = 0; Object.keys(m).forEach(function (k) { tot += m[k]; });
    return {
      total: tot, mastery: m, none: [], /* SUA v152 S15: TC da co 8 bai Viet, khong con ky nang nao thieu */
      skill: { "Từ vựng (bộ)": kinds.vocab, "Ngữ pháp": kinds.gram, "Nghe Part 1–4": kinds.listen, "Đọc Part 5–7": kinds.read, "Viết": kinds.write, "Kiểm tra cuối chặng": kinds.check, "Thi thử": kinds.mock }
    };
  }
  // tp
  const kinds = w.eval("(function(){var c={hangul:0,vocab:0,gram:0,listen:0,read:0,speak:0,check:0,write:0,mock:0}; tpFlatOrder().forEach(function(id){var k=tpStepMeta(id).kind; if(c[k]!=null)c[k]++;}); return c;})()"); /* v136: dem ca speak (TP da co 16 bai Noi) */
  const m = { "Nghe": kinds.listen, "Đọc": kinds.read, "Nói": kinds.speak, "Viết": kinds.write, "Từ vựng": kinds.vocab }; /* v136: TP da co 16 bai Noi */
  let tot = 0; Object.keys(m).forEach(function (k) { tot += m[k]; });
  return {
    total: tot, mastery: m, none: [], /* v136: TP da co 16 bai Noi, khong con ky nang nao thieu */
    skill: { "Hangul": kinds.hangul, "Từ vựng (bộ)": kinds.vocab, "Ngữ pháp": kinds.gram, "Nghe": kinds.listen, "Đọc": kinds.read, "Viết": kinds.write, "Kiểm tra cuối chặng": kinds.check, "Thi thử": kinds.mock }
  };
}

const ROAD = { en: "18 chương" /* SUA 23/12 v315 F5b P2-S2-13: 14->18 chuong */, zh: "7 chặng" /* SUA 29/12 v327: 6->7 chang do them chang 7 HSK 7-9 */, tc: "6 chặng", tp: "8 chặng" }; /* SUA 19/12 v308: TC 4 -> 6 chặng do Đợt A (them chặng 200 + chặng 960) */ /* SUA 20/11 v225-fix: parent sua index.html roadLabel 13->14 */
const SCOPE_MARKER = { en: "chương 1", zh: "chặng", tc: "200", tp: "Hangul" }; /* SUA 19/12 v308: TC scope hien tai la chặng 200 (chặng đầu mới của Đợt A), khong con 450 */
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
    /* SUA 13/12 v300 N6 + SUA v304 S3: chu 'IELTS' o muc Nguon doi sang trang Chuan tham chieu (#stdExams: 'Chuan IELTS tham chieu') — mo qua link #guideStandardsLink o Tro giup. */
    check("EN: van co chu 'IELTS' o trang Chuan tham chieu #stdExams (khong doi)", (() => { w.eval("go('guide')"); w.document.querySelector("#guideStandardsLink").click(); const ok = txt(w, "#stdExams").toLowerCase().includes("ielts"); w.eval("go('mine')"); return ok; })());
  } else {
    check(tr.toUpperCase() + ": khong con chu 'band' trong tab Cua toi", !mt.includes("band"), (mt.match(/band/g) || []).length + " lan");
    check(tr.toUpperCase() + ": khong con chu 'ielts' trong tab Cua toi", !mt.includes("ielts"), (mt.match(/ielts/g) || []).length + " lan");
  }

  // --- B. Nhan theo track ---
  if (tr === "en") { /* SUA 15/12 v303: khach chua co du lieu — #mineLevel chi bao "chua lam bai kiem tra cuoi chuong nao", KHONG con chu "band"; seed 1 bai kiem tra chuong da qua de muc Danh gia muc do hien ghi chu uoc luong band ("uoc luong band chi o thi thu du 4 ky nang"). */
    w.eval("state.chapterTestDone={'Band 0':true}; state.chapterTestParts={'Band 0':{score:30,total:30,parts:[{name:'Ngữ pháp',c:10,n:10,pct:100},{name:'Đọc',c:10,n:10,pct:100},{name:'Nghe dài',c:10,n:10,pct:100}],ts:1}}; render();");
  }
  if (tr === "tp") check("TP: co chu 'tiếng Hàn'", mineText(w).includes("tiếng Hàn"));
  if (tr === "zh") check("ZH: muc Danh gia muc do nhac 'HSK'", txt(w, "#mineLevel").includes("HSK"));
  if (tr === "tc") check("TC: muc Danh gia muc do nhac 'TOEIC'", txt(w, "#mineLevel").includes("TOEIC"));
  if (tr === "tp") check("TP: muc Danh gia muc do nhac 'TOPIK'", txt(w, "#mineLevel").includes("TOPIK"));
  if (tr === "en") check("EN: muc Danh gia muc do nhac 'band' (uoc luong) (SUA 15/12 v303: seed 1 bai kiem tra chuong da qua — khach chua co du lieu thi #mineLevel khong con chu band)", txt(w, "#mineLevel").toLowerCase().includes("band"));

  // --- C. Lo trinh rieng (khach) ghi dung so chuong/chang ---
  /* v113 G1 M4: Lo trinh rieng tach khoi Cua toi — Cua toi chi con nut link
     "Mo lo trinh rieng →" sang tab Lot trinh rieng; cau khach + so chuong/
     chang (roadLabel) hien o tab Lot trinh rieng (#myPathGuest).
     SUA v304 S1: tab Lo trinh rieng da Gop vao The gioi cap do — go('mypath')
     redirect sang roadmap; so chuong/chang ghi dung tren chinh Ban do
     (the Cup cuoi lo trinh / trailhead: EN '14 chuong', ZH '6 chang',
     TC '4 chang', TP '8 chang'). */
  w.eval("go('mypath')");
  check(tr.toUpperCase() + ": lo trinh rieng ghi dung '" + ROAD[tr] + "' (S1: tren Ban do sau khi gop tab)", (w.document.querySelector("#app").textContent || "").includes(ROAD[tr]), (w.document.querySelector("#app").textContent || "").slice(0, 120));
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
  openSupplement(w); /* v170 V8: render lai lam moi than form — mo lai truoc khi dem muc */
  /* SUA 13/12 v300 N6 + SUA v304 S3: muc 'Tiến độ' doi ten thanh 'Tiến trình của bạn' (khoi #mineGrpNext); muc 'Nguồn nội dung' doi sang trang Chuan tham chieu #stdSources — kiem rieng o duoi. */
  ["5 chấm thành thạo theo từng kỹ năng", "Mục tiêu ngày", "Tiến trình của bạn"].forEach(function (h) {
    check(tr.toUpperCase() + ": co muc '" + h + "' o man Ho so hoc tap", mineText(w).includes(h));
  });
  /* v313: "Ghi chu" (nhan trong form bo sung) + "Noi dung cua ban" doi sang man Cai dat & tai khoan (mineSettings). */
  goMineSettings(w, tr);
  ["Ghi chú", "Nội dung của bạn"].forEach(function (h) {
    check(tr.toUpperCase() + ": co muc '" + h + "' o man Cai dat & tai khoan", mineText(w).includes(h));
  });
  w.eval("go('mine')");
  check(tr.toUpperCase() + ": co muc Nguon o trang Chuan tham chieu (SUA v304 S3: doi khoi Tro giup sang #stdSources, tieu de 'Nguồn')", (() => { w.eval("go('guide')"); w.document.querySelector("#guideStandardsLink").click(); const ok = txt(w, "#stdSources").includes("Nội dung bài học do web tự soạn"); w.eval("go('mine')"); return ok; })());

  // --- G. Muc tieu ngay: pham vi theo track, khong lan 'chuong 1' sang track khac ---
  const goalTxt = sectionByH3(w, "Mục tiêu ngày");
  if (tr === "en") check("EN: Muc tieu ngay nhac 'chương 1'", goalTxt.includes("chương 1"));
  else check(tr.toUpperCase() + ": Muc tieu ngay khong nhac 'chương 1' cua EN", !goalTxt.includes("chương 1"), goalTxt.slice(0, 140));
  const selOpts = [...w.document.querySelectorAll("#planBandSel option")].map(function (o) { return o.textContent; }).join(" | ");
  if (tr === "zh") check("ZH: select muc tieu co 'HSK 1'", selOpts.includes("HSK 1"), selOpts.slice(0, 120));
  if (tr === "tc") check("TC: select muc tieu co 'TOEIC 450'", selOpts.includes("TOEIC 450"), selOpts.slice(0, 120));
  if (tr === "tp") check("TP: select muc tieu co 'TOPIK 1'", selOpts.includes("TOPIK 1"), selOpts.slice(0, 120));
  if (tr !== "en") check(tr.toUpperCase() + ": select muc tieu khong co 'Band'", !selOpts.includes("Band"), selOpts.slice(0, 120));

  // --- H. Bo bo sung mac dinh theo track hien tai (v313: form o man Cai dat) ---
  w.eval("go('mineSettings')");
  openSupplement(w); /* v170 V8: chac chan than form da nap truoc khi doc #myFTrack */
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
     Huong dan → "Cach tinh diem" (#guideScore); SUA v304 S3: Nguon noi dung
     doi tu tab Tro giup sang trang Chuan tham chieu (#stdSources + #stdExams) — mo qua link #guideStandardsLink. */
  w.eval("go('guide')");
  const notesTxt = txt(w, "#guideScore");
  w.document.querySelector("#guideStandardsLink").click();
  const srcTxt = txt(w, "#stdSources") + " " + txt(w, "#stdExams");
  w.eval("go('mine')");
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
check("SUA 31/12 v332: EN tong van 1196->1197 do vocab = so the bo 24 (20->21, +1 the like A12); EN tong van = 1197 (SUA 19/12 v308: 1146 -> 1196 do Đợt A (listen 420->440, read 194->204, speak 259->269, write 253->263, vocab 21); SUA v304 MERGE: pin 1145 cu da loi thoi — dem doc lap tren dryrun-base (v303) + dryrun-S1..S5 + dryrun-merge deu = 1146 (listen 420 + read 194 + speak 259 + write 253 + vocab 20), giao dien cung hien 1146; SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), 1142->1145; SUA 05/12 v284: 1111->1130 do +8 Nghe dai +1 Doc +1 Noi +1 Nhap vai +8 drills Viet; SUA 05/12 v282: 1101->1111 do +10 buoc Nghe dai §6.8; SUA 04/12 v279: 1097->1101 do +4 thu Task 1 GT (viet 154->158); SUA 29/11 v266 W1: +41 tu moi, 1054->1095; SUA 28/11 v265: +6 buoc Nghe labelling; hoi quy, khong doi so lieu EN); SUA 06/12 v285: 1130->1142 do +12 buoc van hoa v285-012 (Doc +4, Noi +4, Nhap vai +4)", expTotals.en === 1197, "EN=" + expTotals.en);

// ---- sw.js bump v89 ----
{
  const sw = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  check("sw.js CACHE_VERSION da len ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", sw.includes("ielts-cache-v359"));
}

console.log("\n" + total + " checks, " + fails + " FAIL");
console.log("Tong bai dem doc lap: " + JSON.stringify(expTotals));
process.exit(fails === 0 ? 0 : 1);