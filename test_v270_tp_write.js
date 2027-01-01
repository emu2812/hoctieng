/* v270 luong A: Video net chu Hangul TP_WRITE 49/65 — do lai + kiem render.
   (SUA 26/12 v320 GĐ4-C: 45->47 do +2 am tiet 국/잎 co video ca bai; SUA v334 audit de-thi-that: 47->49 do +2 am tiet 밖/읊 co video.)
   Du lieu: TP_STROKES 65 muc (40 chu don + 25 am tiet mau); TP_WRITE_VIDEOS
   49 khoa = 40/40 chu don + 9/25 am tiet (가 한 산 밥 옷 국 잎 밖 읊); 16 am tiet thieu
   (do lai tu du lieu that 26/12, khop danh sach cu tru 국/잎; SUA v334: tru 밖/읊): 어 학 말 집 박
   눈 꽃 물 달 밤 봄 방 강 값 읽 삶 — bai hoc hien cau "Chua co video mau".
   Kiem: T1 dem tong; T2 danh sach thieu day du; T3 seg 32 muc (30 khop chapter
   v248 + 2 FIX-4: 밖/읊, video rieng da xem khung hinh that 27/12); T4 17 muc video
   ca bai dung ID; T5 render 16 thieu -> cau "Chua co video mau", 9 co video
   -> iframe dung ID/seg; T6 11 bai ghep 받침 (TP_HANGUL nhom 5): chi 가 co
   video net, 학 co nut Tap viet nhung chua co video, 9 bai 받침 khong co nut;
   T7 comment v320 ghi ro cach dem; T8 khong chuoi cam.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v270_tp_write.js
   tai ~/workspace/ielts-rebuild/ (mac dinh nap nhap); de chay tren ban sao da
   patch: TPW_DIR=/duong/dan/ban-sao node test_v270_tp_write.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.env.TPW_DIR || "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.indexedDB = makeFakeIDB();
w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
w.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
let evalErr = "";
try {
  w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71);
} catch (e) { evalErr = e.message; }
check("nap khong loi", !evalErr, evalErr);
const S = w.eval("TP_STROKES"), V = w.eval("TP_WRITE_VIDEOS"), H = w.eval("TP_HANGUL");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");

/* --- T1: dem tong --- */
check("T1a TP_STROKES 65 muc", S.length === 65, S.length);
const singles = S.filter(e => ["Phụ âm cơ bản", "Phụ âm căng", "Nguyên âm cơ bản", "Nguyên âm đôi"].indexOf(e.g) >= 0);
const syls = S.filter(e => e.g === "Âm tiết mẫu" || e.g.indexOf("Batchim") === 0);
check("T1b 40 chu don + 25 am tiet mau", singles.length === 40 && syls.length === 25, singles.length + "+" + syls.length);
const keys = Object.keys(V);
check("T1c TP_WRITE_VIDEOS 49 khoa (SUA 26/12 v320 GĐ4-C: 45->47 do +국/잎; SUA v334 audit de-thi-that: 47->49 do +밖/읊)", keys.length === 49, keys.length);
const coveredSingles = singles.filter(e => V[e.han]).length;
const coveredSyls = syls.filter(e => V[e.han]).map(e => e.han);
check("T1d chu don 40/40", coveredSingles === 40, coveredSingles);
check("T1e am tiet 9/25 (가 한 산 밥 옷 국 잎 밖 읊) (SUA v334 audit de-thi-that: 7->9 do +밖/읊)", coveredSyls.length === 9 && ["가", "한", "산", "밥", "옷", "국", "잎", "밖", "읊"].every(h => coveredSyls.indexOf(h) >= 0), coveredSyls.join(" "));
const ids = [...new Set(keys.map(k => (typeof V[k] === "string" ? V[k] : V[k].id)))];
check("T1f 12 video rieng biet (SUA 26/12 v320 GĐ4-C: 8->10 do +uEkRgxEkn0Q/GJQYyrak75U; SUA v334 audit de-thi-that: 10->12 do +56uAOtlVtEU/Hsn1w4ZpcnE)", ids.length === 12, ids.join(","));

/* --- T2: danh sach thieu day du (khong dem gop) --- */
const EXPECT_MISSING = ["어", "학", "말", "집", "박", "눈", "꽃", "물", "달", "밤", "봄", "방", "강", "값", "읽", "삶"]; /* SUA 26/12 v320 GĐ4-C: bo 국/잎 (da co video); SUA v334 audit de-thi-that: bo 밖/읊 (da co video) */
const missing = syls.filter(e => !V[e.han]).map(e => e.han);
check("T2a thieu dung 16 am tiet, dung thu tu TP_STROKES", JSON.stringify(missing) === JSON.stringify(EXPECT_MISSING), missing.join(" "));
const missByGroup = {};
syls.forEach(e => { if (!V[e.han]) { (missByGroup[e.g] = missByGroup[e.g] || []).push(e.han); } });
check("T2b thieu theo nhom: mau 4 + batchim 12 (SUA 26/12 v320 GĐ4-C: mau 5->4 do 국 la am tiet mau, batchim 15->14 do 잎 la Batchim ㅂ; SUA v334 audit de-thi-that: batchim 14->12 do 밖 (Batchim ㄱ)/읊 (Batchim ㄿ) da co video)", (missByGroup["Âm tiết mẫu"] || []).length === 4 && Object.keys(missByGroup).filter(g => g !== "Âm tiết mẫu").reduce((a, g) => a + missByGroup[g].length, 0) === 12, JSON.stringify(missByGroup));

/* --- T3: seg 32 muc (30 khop chapter v248 + 2 FIX-4: 밖/읊 — video rieng, khong phai chapter nhom v248; seg da xem khung hinh that 27/12) --- */
const EXPECT_SEG = { /* han: [id, start, end] — start = moc chapter, end = chapter ke / duration */
  "ㄱ": ["-7RaanNNcJE", 12, 22], "ㄴ": ["-7RaanNNcJE", 22, 32], "ㄷ": ["-7RaanNNcJE", 32, 44], "ㄹ": ["-7RaanNNcJE", 44, 59],
  "ㅁ": ["-7RaanNNcJE", 59, 73], "ㅂ": ["-7RaanNNcJE", 73, 90], "ㅅ": ["-7RaanNNcJE", 90, 102], "ㅇ": ["-7RaanNNcJE", 102, 112],
  "ㅈ": ["-7RaanNNcJE", 112, 127], "ㅊ": ["-7RaanNNcJE", 127, 143], "ㅋ": ["-7RaanNNcJE", 143, 156], "ㅌ": ["-7RaanNNcJE", 156, 170],
  "ㅍ": ["-7RaanNNcJE", 170, 187], "ㅎ": ["-7RaanNNcJE", 187, 223],
  "ㅏ": ["TPSg_hppsi0", 12, 24], "ㅑ": ["TPSg_hppsi0", 24, 39], "ㅓ": ["TPSg_hppsi0", 39, 51], "ㅕ": ["TPSg_hppsi0", 51, 65],
  "ㅗ": ["TPSg_hppsi0", 65, 78], "ㅛ": ["TPSg_hppsi0", 78, 92], "ㅜ": ["TPSg_hppsi0", 92, 104], "ㅠ": ["TPSg_hppsi0", 104, 119],
  "ㅡ": ["TPSg_hppsi0", 119, 129], "ㅣ": ["TPSg_hppsi0", 129, 161],
  "ㄲ": ["GQ3uQhs092s", 255, 275], "ㄸ": ["GQ3uQhs092s", 275, 293], "ㅃ": ["GQ3uQhs092s", 293, 312], "ㅆ": ["GQ3uQhs092s", 312, 329],
  "ㅉ": ["GQ3uQhs092s", 329, 382],
  "가": ["3l9cp5ikdr4", 23, 274],
  "밖": ["56uAOtlVtEU", 244, 248], "읊": ["Hsn1w4ZpcnE", 100, 125] /* SUA v334 audit de-thi-that: +2 seg FIX-4 — khong phai chapter v248; id/start/end lay tu bang chung FIX-4 (da xem khung hinh that 27/12) */
};
const segKeys = keys.filter(k => typeof V[k] === "object");
check("T3a dung 32 muc co seg (SUA v334 audit de-thi-that: 30->32 do +밖/읊)", segKeys.length === 32, segKeys.length);
const segBad = segKeys.filter(k => { const e = EXPECT_SEG[k]; return !e || V[k].id !== e[0] || V[k].start !== e[1] || V[k].end !== e[2]; });
check("T3b 32 seg khop (30 chapter v248 + 2 FIX-4: 밖/읊) (id/start/end)", segBad.length === 0, segBad.join(","));
check("T3c seg end <= duration video (223/161/382/274/456/297)", segKeys.every(k => V[k].end <= { "-7RaanNNcJE": 223, "TPSg_hppsi0": 161, "GQ3uQhs092s": 382, "3l9cp5ikdr4": 274, "56uAOtlVtEU": 456, "Hsn1w4ZpcnE": 297 }[V[k].id]));

/* --- T4: 17 muc video ca bai --- */
const wholeKeys = keys.filter(k => typeof V[k] === "string");
check("T4a dung 17 muc video ca bai (khong seg)", wholeKeys.length === 17, wholeKeys.length);
const dbl = ["ㅐ", "ㅔ", "ㅚ", "ㅟ", "ㅒ", "ㅖ", "ㅘ", "ㅙ", "ㅝ", "ㅞ", "ㅢ"];
check("T4b 11 nguyen am doi -> AlJGz8EVHDw", dbl.every(h => V[h] === "AlJGz8EVHDw"), dbl.filter(h => V[h] !== "AlJGz8EVHDw").join(","));
check("T4c 한/산 -> sG7Rhq4pAQw, 밥 -> MlbM3H9kpjU, 옷 -> ks7Fw7rwnrY",
  V["한"] === "sG7Rhq4pAQw" && V["산"] === "sG7Rhq4pAQw" && V["밥"] === "MlbM3H9kpjU" && V["옷"] === "ks7Fw7rwnrY");
check("T4d moi ID video 11 ky tu", ids.every(id => /^[A-Za-z0-9_-]{11}$/.test(id)), ids.filter(id => !/^[A-Za-z0-9_-]{11}$/.test(id)).join(","));
check("T4e 국 -> uEkRgxEkn0Q (뉴월드잡), 잎 -> GJQYyrak75U ([Learn Korean] Improve your Korean faster) (SUA 26/12 v320 GĐ4-C)",
  V["국"] === "uEkRgxEkn0Q" && V["잎"] === "GJQYyrak75U", "국=" + V["국"] + " 잎=" + V["잎"]);

/* --- T5: render --- */
let renderBad = [];
EXPECT_MISSING.forEach(han => {
  const html = w.eval("tpStrokeVideoHTML(tpStrokeByHan('" + han + "'))");
  if (html.indexOf("<iframe") >= 0 || html.indexOf("Chưa có video mẫu cho chữ " + han) < 0) renderBad.push(han);
});
check("T5a 18 am tiet thieu render dung cau 'Chưa có video mẫu cho chữ X'", renderBad.length === 0, renderBad.join(","));
let renderOk = [];
["가", "한", "산", "밥", "옷", "국", "잎"].forEach(han => {
  const html = w.eval("tpStrokeVideoHTML(tpStrokeByHan('" + han + "'))");
  const idm = html.match(/embed\/([A-Za-z0-9_-]{11})/);
  const exp = typeof V[han] === "string" ? V[han] : V[han].id;
  const segOk = (typeof V[han] === "object") ? html.indexOf("start=" + V[han].start + "&end=" + V[han].end) >= 0 : html.indexOf("start=") < 0;
  if (idm && idm[1] === exp && segOk) renderOk.push(han); else renderBad.push("co-video:" + han);
});
check("T5b 7 am tiet co video render iframe dung ID/seg", renderOk.length === 7, renderOk.join(","));
check("T5c 가 render seg start=23&end=274", (w.eval("tpStrokeVideoHTML(tpStrokeByHan('가'))")).indexOf("start=23&end=274") >= 0);

/* --- T6: 11 bai ghep 받침 --- */
const g5 = H[4].items;
check("T6a TP_HANGUL nhom 5 co 11 bai", g5.length === 11, g5.length);
const wh0 = w.eval("tpHangulStrokeHan(" + JSON.stringify(g5[0]) + ")");
const wh1 = w.eval("tpHangulStrokeHan(" + JSON.stringify(g5[1]) + ")");
check("T6b 'ㄱ + ㅏ = 가' -> Tập viết 가 (co video)", wh0 === "가" && !!V["가"], String(wh0));
check("T6c 'ㅎ + ㅏ + ㄱ = 학' -> Tập viết 학 (chua co video)", wh1 === "학" && !V["학"], String(wh1));
const noBtn = g5.slice(2).filter(it => w.eval("tpHangulStrokeHan(" + JSON.stringify(it) + ")") === null).length;
check("T6d 9 bai 받침 con lai khong co nut Tập viết", noBtn === 9, String(noBtn));

/* --- T7: comment v320 --- */
check("T7a comment ghi 'v334: TP_WRITE_VIDEOS co 49/65' (SUA v334 audit de-thi-that)", cnSrc.indexOf("v334: TP_WRITE_VIDEOS co 49/65") >= 0);
check("T7b comment ghi ro cach dem (40 chu don + 25 am tiet)", cnSrc.indexOf("65 muc TP_STROKES = 40 chu don") >= 0 && cnSrc.indexOf("(7 am tiet mau + 18 batchim)") >= 0);
check("T7c comment ghi 18 am tiet thieu day du", EXPECT_MISSING.every(h => cnSrc.indexOf(h) >= 0));
check("T7d comment ghi chapters chua lay duoc + 꽃 khong them (QT-28)", cnSrc.indexOf("KHONG") >= 0 && cnSrc.indexOf("꽃") >= 0 && cnSrc.indexOf("QT-28") >= 0);
check("T7e khong con comment v269 cu", cnSrc.indexOf("v269: TP_WRITE_VIDEOS co 45/65") < 0);

/* --- T8: khong chuoi cam --- */
check("T8 khong chuoi cam Wav2Vec2", cnSrc.indexOf("Wav2Vec2") < 0);

console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
