// test_p0_canonical.js — P0-4: mot nguon chuan duy nhat cho nhan/so lieu + probe nhat quan cheo.
// Nguon chuan: p0_canonical.json (IELTS<->CEFR theo ielts.org/IDP; TOEIC<->CEFR theo
// ETS "Mapping the TOEIC Tests on the CEFR"; Band 0 = 51 buoc hoc, do that 19/12/2026
// (A4 v308 dua 40 bai ky nang vao lo trinh; SUA 19/12 v308).
// QT-38 (19/12 v308): §0 chi kiem DINH DANG cua canonical, KHONG pin literal gia tri
// (vd 51) — gia tri duoc doi chieu voi runtime o (4b); pin literal trung lap la ly do
// goc R1 khien 1 thay doi noi dung vo hang chuc test (xem AGENT_v308_INTEGRATOR_STATUS.md §11).
//
// EXPECTED-FAIL (cho Dot B sua noi dung) — cac FAIL tren cay hien tai la LOI THAT, khong
// phai suite hong; coordinator v308 khong duoc "sua probe cho xanh" ma phai sua noi dung:
//   (1) RB_STAGE_INFO cefr lech o 4.0 ("A2+ -> B1-"), 5.5 ("B1+"), 7.0 ("B2+").
//   (3) TC_STAGES cefr lech o 750 (ghi "B2", dung B1) va 900 (ghi "C1", dung B2).
//   (4) DA SUA v308 (script 24, 19/12): Band 0 gio 51 buoc, cefrCoverageHTML ghi dung
//       "51 buoc" (truoc: learn "8 buoc", cau cu lan lon 8/10/11).
//   (5) DA SUA v308 (A4, 19/12): Band 8,5 da co 10 bai ky nang moi (kho khong con 0 bai).
//   (6) DA SUA v308 (A5, 19/12): regionPoolNote da ap, ban do vung co ghi chu.
//   Do that chay lai 19/12: TONG 71 PASS 66 FAIL 5 — dung 5 FAIL cua (1)x3 + (3)x2.
//   LUU Y: khoi P0_MUTATE=fix mo phong sua trong bo nho van dung chuoi cu "8 buoc"/"11 buoc"
//   (khong con trong cay sau script 24) nen simulation nay LOI THOI — can cap nhat khi
//   Dot B dung lai, khong dung de ket luan hien tai.
// Cac muc khac (bang mock IELTS_BAND_CEFR, ham cefrOfToeic, dem buoc Band 0 = 51,
// can-vs-kho cac band con lai) PASS ngay tren cay hien tai.
//
// DRY-RUN CHUNG MINH PROBE PHAT HIEN DUOC CA LOI LAN SUA (khong FAIL mai mai):
//   P0_MUTATE=fix node test_p0_canonical.js
// che do nay sua cac gia tri lech TRONG BO NHO tren ban sao (khong doi file tren dia):
// RB_STAGE_INFO cefr -> dung canonical; TC_STAGES cefr -> dung cefrOfToeic;
// learn Band 0 "8 buoc" -> "11 buoc"; cau cu trong cefrCoverageHTML -> 11 buoc;
// can Band 8,5 bo cau hua Viet/Noi; chen lenh goi regionPoolNote(curRegion) vao showMap()
// (y patch A5). Ky vong: TONG ... FAIL 0.
//
// Chay: cd ~/workspace/ielts-rebuild && NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules NODE_OPTIONS="--max-old-space-size=2048 --expose-gc" node test_p0_canonical.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const MUTATE = process.env.P0_MUTATE === "fix";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const CANON = JSON.parse(fs.readFileSync(path.join(DIR, "p0_canonical.json"), "utf8"));
console.log("CHE DO:", MUTATE ? "P0_MUTATE=fix (mo phong sua dung trong bo nho, khong doi file dia)" : "that (cay hien tai, expected-fail cho Dot B)");
console.log("CANON version " + CANON.version + " updated " + CANON.updated);

// ---------- 0. Ban than p0_canonical.json phai dung dinh dang ----------
check("canon: version = 1", CANON.version === 1, JSON.stringify(CANON.version));
check("canon: ielts_cefr du 10 band 4.0-8.5", Object.keys(CANON.ielts_cefr || {}).length === 10 &&
  ["4.0", "4.5", "5.0", "5.5", "6.0", "6.5", "7.0", "7.5", "8.0", "8.5"].every(function (k) { return CANON.ielts_cefr[k]; }),
  JSON.stringify(CANON.ielts_cefr));
check("canon: toeic thresholds tang dan 0/120/225/550/785/945 -> null/A1/A2/B1/B2/C1",
  JSON.stringify((CANON.toeic_cefr_thresholds || []).map(function (t) { return t.min; })) === "[0,120,225,550,785,945]" &&
  JSON.stringify((CANON.toeic_cefr_thresholds || []).map(function (t) { return t.label; })) === "[null,\"A1\",\"A2\",\"B1\",\"B2\",\"C1\"]",
  JSON.stringify(CANON.toeic_cefr_thresholds));
check("canon: band0_steps la so nguyen duong (QT-38 19/12 v308: bo pin literal 51 — gia tri duoc doi chieu voi runtime o (4b) rbChSteps(\'Band 0\')", Number.isInteger(CANON.band0_steps) && CANON.band0_steps > 0, JSON.stringify(CANON.band0_steps));
check("canon: band0_cefr = Pre-A1", CANON.band0_cefr === "Pre-A1", JSON.stringify(CANON.band0_cefr));

// Ham doc lap tu bang canonical (khong dung ham cua web) de doi chieu TOEIC.
function canonToeicLabel(score) {
  var s = +score, out = null;
  (CANON.toeic_cefr_thresholds || []).forEach(function (t) { if (s >= t.min) out = t.label; });
  return out;
}

// ---------- Nap runtime (mau test_v307_video_replace.js) ----------
let htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines0 = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
let inlines = inlines0;
let g71Files = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort();
let g71ByFile = {};
g71Files.forEach(function (f) { g71ByFile[f] = fs.readFileSync(path.join(DIR, f), "utf8"); });
let g71Src = g71Files.map(f => g71ByFile[f]).join("\n");

if (MUTATE) {
  // (4c) Cau cu trong cefrCoverageHTML (index.html inline script) -> 11 buoc.
  // Chu y: ham nam trong `inlines` (da tach tu htmlSrc truoc do) nen phai sua ca hai.
  var oldCov = "nằm ở 8 bước Chương 1 (mục Bắt đầu), không nằm trong 10 bước này";
  var newCov = "nằm ở 11 bước học Band 0 trong Chương 1, đã tính trong 11 bước này";
  if (inlines.indexOf(oldCov) >= 0) { inlines = inlines.replace(oldCov, newCov); htmlSrc = htmlSrc.replace(oldCov, newCov); }
  else console.log("MUTATE WARN: khong tim thay cau cefrCoverageHTML cu de sua");
  // (6) Chen lenh goi regionPoolNote vao showMap() (y patch A5 §5b) — chi sua ban sao
  // trong bo nho cua g71_rong_lua.js; g71Src (chuoi nap) duoc ghep lai ngay sau do.
  var anchor = "      + '<p class=\"mut\" style=\"margin:4px 0 12px;\">' + reg.desc + '</p>';";
  var rlSrc = g71ByFile["g71_rong_lua.js"];
  if (rlSrc && rlSrc.indexOf(anchor) >= 0) {
    g71ByFile["g71_rong_lua.js"] = rlSrc.replace(anchor, anchor + "\n    var __poolNote = regionPoolNote(curRegion);\n    if (__poolNote) html += '<p class=\"mut\" style=\"margin:4px 0 12px;\">' + esc(__poolNote) + '</p>';");
    g71Src = g71Files.map(function (f) { return g71ByFile[f]; }).join("\n");
  } else console.log("MUTATE WARN: neo showMap khong tim thay trong g71_rong_lua.js");
}

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };

if (MUTATE) {
  // (1) RB_STAGE_INFO cefr -> dung canonical (ke ca Band 0 -> Pre-A1).
  w.eval("(function(){ var m = " + JSON.stringify(CANON.ielts_cefr) + "; " +
    "Object.keys(RB_STAGE_INFO).forEach(function(k){ var nk = k.replace(/^Band\\s*/,'').replace(/,/g,'.').replace(/\\+$/,''); " +
    "if (m[nk]) RB_STAGE_INFO[k].cefr = m[nk]; }); RB_STAGE_INFO['Band 0'].cefr = 'Pre-A1'; })();");
  // (3) TC_STAGES cefr -> dung cefrOfToeic (ham nay DUNG).
  w.eval("TC_STAGES.forEach(function(s){ var c = cefrOfToeic(s.score); s.cefr = c ? c.code : null; });");
  // (4a) learn Band 0 "8 buoc" -> "11 buoc".
  w.eval("RB_STAGE_INFO['Band 0'].learn = RB_STAGE_INFO['Band 0'].learn.replace('8 bước', '11 bước');");
  // (5) Band 8,5: bo cau can hua Viet/Noi (phuong an sua Dot B: khong hua khi chua co bai).
  w.eval("(function(){ RB_CHAPTER_MAP.forEach(function(c){ if (c.band === 'Band 8,5') c.can = c.can.filter(function(x){ return x.indexOf('Viết đoạn văn') < 0; }); }); })();");
}

// ---------- 1. RB_STAGE_INFO cefr khop canonical ----------
// Quy tac: nhan diem chinh xac; dau "-" cuoi (vd "B1-") la bien duoi cung cap, van tinh
// la cap do; bat ky dang khoang nao khac ("+", "->", "–") deu FAIL.
function normBandKey(k) { return String(k).replace(/^Band\s*/i, "").replace(/,/g, ".").replace(/\+$/, ""); }
function cefrOk(actual, expected) {
  if (actual === expected) return true;
  if (actual === expected + "-") return true; // bien duoi cung cap
  return false;
}
(function () {
  var info = get("RB_STAGE_INFO");
  Object.keys(info).forEach(function (k) {
    var nk = normBandKey(k);
    var exp = nk === "0" ? CANON.band0_cefr : CANON.ielts_cefr[nk];
    if (exp === undefined) { console.log("INFO: band " + k + " (cefr '" + info[k].cefr + "') ngoai bang canonical 4.0-8.5 — khong doi chieu o muc nay"); return; }
    check("(1) RB_STAGE_INFO " + k + " cefr = " + exp, cefrOk(info[k].cefr, exp), "thuc te: '" + info[k].cefr + "'");
  });
  if (!info["Band 8,0"]) console.log("INFO: canonical co 8.0 -> C1 nhung lo trinh khong co chuong Band 8,0 (nhay 7,5+ -> 8,5); bang mock van co 8.0, khong tinh la loi nhan");
})();

// ---------- 2. Bang band->CEFR o man ket qua thi thu (mock) ----------
// Bang IELTS_BAND_CEFR (index.html) duoc man ket qua mock dung qua ieltsBandCefr()
// (index.html:31449: 'Overall uoc luong ... CEFR (tham khao)' goi ieltsBandCefr).
(function () {
  Object.keys(CANON.ielts_cefr).forEach(function (bk) {
    var bandLabel = "Band " + bk.replace(".", ",");
    var got = get("ieltsBandCefr('" + bandLabel + "')");
    check("(2) mock ieltsBandCefr " + bandLabel + " = " + CANON.ielts_cefr[bk],
      !!got && got.code === CANON.ielts_cefr[bk], JSON.stringify(got));
  });
})();

// ---------- 3. TC_STAGES cefr khop cefrOfToeic + canonical ----------
// cefrOfToeic (index.html:11989) la ham DUNG — probe doi chieu no voi canonical
// bang cac moc bien truoc, roi doi chieu cefr luu san trong TC_STAGES voi ca hai.
(function () {
  var bounds = [0, 119, 120, 224, 225, 549, 550, 784, 785, 944, 945, 990];
  var bad = bounds.filter(function (s) {
    var c = get("cefrOfToeic(" + s + ")");
    return !c || c.code !== canonToeicLabel(s);
  });
  check("(3) cefrOfToeic khop canonical o 12 moc bien (0/119/120/224/225/549/550/784/785/944/945/990)",
    bad.length === 0, bad.length ? "lech o: " + bad.join(",") : "");
  var stages = get("TC_STAGES");
  stages.forEach(function (st) {
    var exp = canonToeicLabel(st.score);
    var fn = get("cefrOfToeic(" + st.score + ")");
    check("(3) TC_STAGES " + st.score + " cefr luu san = " + exp, st.cefr === exp,
      "luu san: '" + st.cefr + "' (cefrOfToeic: '" + (fn && fn.code) + "')");
  });
})();

// ---------- 4. Band 0: "8 buoc" vs do that 11 buoc ----------
(function () {
  var learn = get("RB_STAGE_INFO['Band 0'].learn");
  check("(4a) RB_STAGE_INFO Band 0 learn khong chua '8 bước'", String(learn).indexOf("8 bước") < 0,
    "thuc te learn co: 'Ngoài 8 bước trong chương này...'");
  var n = get("rbChSteps('Band 0').length");
  check("(4b) rbChSteps('Band 0') = band0_steps (" + CANON.band0_steps + ")", n === CANON.band0_steps, "do that: " + n);
  var cov = String(get("cefrCoverageHTML()"));
  var m = cov.match(/<p><b>Dưới A1:<\/b>[\s\S]*?<\/p>/);
  check("(4c) cefrCoverageHTML co hang 'Dưới A1'", !!m, "khong tim thay hang Duoi A1");
  if (m) {
    var row = m[0];
    check("(4c) hang Duoi A1 ghi dung '" + CANON.band0_steps + " bước'", row.indexOf(CANON.band0_steps + " bước") >= 0, row.slice(0, 220));
    check("(4c) hang Duoi A1 khong con '8 bước'", row.indexOf("8 bước") < 0, row.slice(0, 220));
    check("(4c) hang Duoi A1 khong con '10 bước'", row.indexOf("10 bước") < 0, row.slice(0, 220));
  }
})();

// ---------- 5. can-vs-kho: chặng hứa kỹ năng nào thì kho phải có bài kỹ năng đó ----------
// Kho that = loai buoc trong rbChSteps(band); rieng Band 0 cong them 7 buoc mo dau
// cua Chuong 1 (learningSteps(): 44 am + Nghe/Noi/Doc gioi thieu) vi do moi la toan bo
// duong hoc cua chặng. "Viết" chi tinh loai buoc dung "Viết" (khong tinh "Luyện viết":
// RB_STAGE_INFO Band 8,5 noi ro luyen viet khong phai bai ky nang Viet).
// "Đọc đúng 44 âm" la phat am, khong phai bai Doc — khong doi hoi loai buoc Doc.
(function () {
  var SKILLS = [
    { name: "Nghe", kws: ["nghe"], matchType: function (t) { return t.indexOf("Nghe") === 0; } },
    { name: "Đọc", kws: ["đọc"], skipIf: /44 âm/, matchType: function (t) { return t === "Đọc"; } },
    { name: "Nói", kws: ["nói", "thảo luận"], matchType: function (t) { return t === "Nói"; } },
    { name: "Viết", kws: ["viết"], matchType: function (t) { return t === "Viết"; } }
  ];
  function khoTypes(band) {
    var types = {};
    var steps = get("rbChSteps('" + band + "')");
    (steps || []).forEach(function (s) { types[s.type] = true; });
    if (band === "Band 0") {
      var intro = get("learningSteps()");
      (intro || []).forEach(function (s) { types[String(s.type).split("·")[0].trim()] = true; });
    }
    return types;
  }
  var chapters = get("RB_CHAPTER_MAP");
  chapters.forEach(function (ch) {
    if (!Array.isArray(ch.can)) return;
    var kho = khoTypes(ch.band);
    console.log("KHO " + ch.band + ": " + Object.keys(kho).join(", "));
    SKILLS.forEach(function (sk) {
      var promised = ch.can.filter(function (c) {
        var lc = String(c).toLowerCase();
        if (sk.skipIf && sk.skipIf.test(c)) return false;
        return sk.kws.some(function (kw) { return lc.indexOf(kw) >= 0; });
      });
      if (!promised.length) return;
      var have = Object.keys(kho).some(function (t) { return sk.matchType(t); });
      check("(5) can-vs-kho " + ch.band + ": can hứa '" + sk.name + "' thì kho có bài " + sk.name,
        have, have ? "" : "can: [" + promised.join(" | ") + "] — kho " + ch.band + " co 0 bai " + sk.name +
        " (loai buoc that: " + Object.keys(kho).join(", ") + ")");
    });
  });
})();

// ---------- 6. Dead-code/render: regionPoolNote ----------
// Chi tinh file runtime (index.html, content.js, content-new.js, config.js, sw.js,
// g71_*.js); file test (vd test_rong_lua_5vung_v98.js) goi ham de kiem thi khong tinh
// la call-site that — ghi chu khong bao gio hien cho nguoi hoc neu chi co test goi.
(function () {
  var files = [{ name: "index.html", src: htmlSrc }, { name: "config.js", src: configSrc },
    { name: "content.js", src: contentSrc }, { name: "content-new.js", src: cnSrc },
    { name: "sw.js", src: fs.readFileSync(path.join(DIR, "sw.js"), "utf8") }];
  // Quet tren dung chuoi da nap (o che do MUTATE la ban sao da chen lenh goi).
  g71Files.forEach(function (f) { files.push({ name: f, src: g71ByFile[f] }); });
  var hits = [];
  files.forEach(function (f) {
    f.src.split("\n").forEach(function (line, i) {
      if (line.indexOf("regionPoolNote") < 0) return;
      var kind = /function\s+regionPoolNote\s*\(/.test(line) ? "dinh-nghia"
        : /regionPoolNote\s*:\s*regionPoolNote/.test(line) ? "export" : "CALL-SITE";
      hits.push(f.name + ":" + (i + 1) + " [" + kind + "]");
    });
  });
  var calls = hits.filter(function (h) { return h.indexOf("CALL-SITE") >= 0; });
  console.log("regionPoolNote hits (runtime): " + (hits.join(" ; ") || "(khong co)"));
  check("(6) regionPoolNote co call-site trong file runtime (ngoai dinh nghia + export)",
    calls.length >= 1, calls.length ? calls.join("; ") : "chi co dinh nghia + export — ham chet, ghi chu khong bao gio hien");
  // Render that: track TOEIC, vung 1 kho mong (16 tu < 42) -> ban do phai hien ghi chu.
  w.eval("state.track = 'tc';");
  var note = get("G71RongLua.logic.regionPoolNote(1)");
  check("(6) regionPoolNote(1) o track TOEIC tra ghi chu kho mong (khong rong)",
    typeof note === "string" && note.length > 0 && note.indexOf("còn ít") >= 0, JSON.stringify(note));
  var renderOk = false, renderErr = "";
  try {
    w.eval("G71RongLua.start();");
    var mapEl = w.document.getElementById("rlMap");
    renderOk = !!mapEl && mapEl.textContent.indexOf("còn ít") >= 0;
    if (!mapEl) renderErr = "khong co #rlMap sau start()";
    else if (!renderOk) renderErr = "rlMap khong chua ghi chu 'còn ít' (note van nam trong ham, chua render)";
  } catch (e) { renderErr = "start() loi: " + e.message; }
  check("(6) render that: ban do Rồng Lửa (TOEIC, vùng 1) hiện ghi chú kho mỏng",
    renderOk, renderErr);
})();

console.log("TONG " + total + " PASS " + (total - fails) + " FAIL " + fails);
process.exit(fails ? 1 : 0);
