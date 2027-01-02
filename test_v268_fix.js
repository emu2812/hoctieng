// test_v268_fix.js — probe mới cho bản gộp v268 (H1/H4/V1-V21/L1-L17 + hồi quy v267).
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v268_fix.js
// tại ~/workspace/ielts-rebuild/ — phải 0 FAIL.
// Mọi số đều đo độc lập bằng hàm thật qua loader gộp (config + content.js + content-new.js
// + inline scripts + g71_*.js trong MỘT chuỗi eval), không tin tóm tắt worker.
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const cnSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const swSrc = fs.readFileSync(DIR + "/sw.js", "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(DIR + "/" + f, "utf8")).join("\n");
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} }));
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  try {
    w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
    console.log("LOAD OK");
  } catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
  return { w, dom };
}
const { w, dom } = loadWindow();
const doc = dom.window.document;
const C = w.__C;
const VI = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i;
// "café" là từ mượn tiếng Anh chuẩn (nhãn bản đồ IELTS) — loại trước khi test VI để khỏi dương tính giả.
const decafe = s => String(s || "").replace(/café/gi, "cafe");
const isVi = s => VI.test(decafe(s));
const nosp = s => (s || "").replace(/\s/g, "").length;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---------- 0. Nguồn: không chuỗi cấm, cache v268 ----------
check("0.1 khong co chuoi cam Wav2Vec2", !htmlSrc.includes("Wav2Vec2") && !cnSrc.includes("Wav2Vec2") && !contentSrc.includes("Wav2Vec2"));
check("0.2 sw.js cache v359; SUA 30/12 v328: bump pin v340->v341; SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('CACHE_VERSION = "ielts-cache-v359"'));
check("0.3 khong con 'cho nang cap' (V17)", (htmlSrc.split("chờ nâng cấp").length - 1) === 0 && (cnSrc.split("chờ nâng cấp").length - 1) === 0,
  "html=" + (htmlSrc.split("chờ nâng cấp").length - 1) + " cn=" + (cnSrc.split("chờ nâng cấp").length - 1));
check("0.4 aiMode skill x4 (V16)", (htmlSrc.split('aiMode:"skill"').length - 1) + (htmlSrc.split("aiMode: 'skill'").length - 1) + (htmlSrc.split('aiMode: "skill"').length - 1) === 4,
  "n=" + ((htmlSrc.split('aiMode:"skill"').length - 1) + (htmlSrc.split("aiMode: 'skill'").length - 1) + (htmlSrc.split('aiMode: "skill"').length - 1)));

// ---------- H1: câu hỏi IELTS bằng tiếng Anh ----------
{
  const rd = C.reading || [];
  let qTotal = 0, qVi = 0, oVi = 0;
  rd.forEach(s => (s.qs || s.questions || []).forEach(q => {
    qTotal++;
    if (isVi(q.q || "")) qVi++;
    (q.o || q.options || []).forEach(o => { if (isVi(String(o))) oVi++; });
  }));
  check("H1 Doc 1024 cau, 0 cau hoi tieng Viet (SUA 19/12 v308: 974 -> 1024 do Đợt A them 10 bai Doc (50 cau); SUA 05/12 v284: 916->946 do +1 bo Doc moi); SUA 06/12 v285: 946->962 do +16 cau Doc van hoa v285-012 (vi=0 giu nguyen); SUA 14/12 v301 DU-EN-08: +3 bai doc Band 5,0 (read:191-193), +12 cau", qTotal === 1024 && qVi === 0, qTotal + " cau, vi=" + qVi);
  check("H1 Doc 0 phuong an tieng Viet", oVi === 0, "vi=" + oVi);
  const lp = C.listeningPlus || [];
  let mcTotal = 0, mcVi = 0, lpQ = 0;
  lp.forEach(s => (s.questions || []).forEach(q => {
    lpQ++;
    if (q.type === "MC") {
      mcTotal++;
      if (isVi(q.q || "")) mcVi++;
      (q.o || q.options || []).forEach(o => { if (isVi(String(o))) mcVi++; });
    }
  }));
  check("H1 Nghe MC 0 tieng Viet (tong 860 cau LP; SUA 19/12 v308: 810 -> 860 do Đợt A them 10 bo Nghe dai (50 cau); SUA 05/12 v284: 770->810 do +8 bo S4; SUA 05/12 v282: 720->770 do V5+L4 +10 cau diagram + L1 +40 cau S1)", lpQ === 860 && mcVi === 0, "lpQ=" + lpQ + " mc=" + mcTotal + " vi=" + mcVi);
}

// ---------- H1b-A: 39 cau MC mock 50/60 sua lai chi so dap an dung (SUA 29/11 v268) ----------
// Worker H1b dich q/o nhung viet lai thu tu lua chon ma giu a=0 -> 39/56 cau cham
// sai dap an. Da sua a theo h1b_a_fix.json (doc tung cau cu TV vs 4 lua chon EN).
// Kiem: dap an dung runtime (sau rotation, giu nguyen van ban) == ban dich dung.
{
  const H1B = JSON.parse(fs.readFileSync(DIR + "/scratch-v268/w-en-mock/data_h1b.json", "utf8"));
  const FIXA = JSON.parse(fs.readFileSync(DIR + "/scratch-v268/w-en-mock/h1b_a_fix.json", "utf8")).fix;
  const byKeyA = {};
  H1B.items.forEach(it => byKeyA[it.key] = it);
  const RM = C.readingMock || [];
  /* SUA 01/12 v270 V7: 7 cau trong FIXA doi dang (MC -> YNNG/MATCH/SC/COMP),
     khong con la MC — mien khoi kiem H1b-A (con 32 cau MC); cau SC/COMP khong
     con o[] nen khong mien se crash o q.o[q.a]. */
  /* SUA 05/12 v282 V7: them 13 cau trong FIXA doi dang (MC -> DLC/YNNG/SAQ/
     MH/MINFO/MATCH/MF/TCOMP/SC/COMP), khong con la MC — mien khoi kiem H1b-A
     (con 19 cau MC): 50-0-3, 50-0-5, 50-1-3, 50-1-5, 50-2-0, 60-0-0, 60-0-1,
     60-0-4, 60-0-7, 60-0-8, 60-1-0, 60-1-2, 60-2-1 (do that so backup-v281-pre
     vs hien tai, measure_v7coords.js; cau moi da pin day du o test_v282_v7.js). */
  const SKIP_V270_V7 = new Set(["50-0-8", "50-1-9", "50-2-8", "50-2-11", "60-0-9", "60-1-10", "60-2-9",
    "50-0-3", "50-0-5", "50-1-3", "50-1-5", "50-2-0", "60-0-0", "60-0-1", "60-0-4", "60-0-7", "60-0-8", "60-1-0", "60-1-2", "60-2-1"]);
  let badA = [];
  Object.keys(FIXA).forEach(key => {
    if (SKIP_V270_V7.has(key)) return;
    const parts = key.split("-").map(Number);
    const pi = parts[0] === 50 ? 12 + parts[1] : 15 + parts[1];
    const q = RM[pi] && RM[pi].questions[parts[2]];
    const it = byKeyA[key];
    if (!q || !it || !it.o) { badA.push(key + ":thieu"); return; }
    if (q.o[q.a] !== it.o[FIXA[key]]) badA.push(key + ": " + JSON.stringify(q.o[q.a]) + " != " + JSON.stringify(it.o[FIXA[key]]));
  });
  check("H1b-A 19 cau MC mock 50/60 dap an dung da sua dung vi tri (SUA v270 V7: tru 7 cau doi dang YNNG/MATCH/SC/COMP; SUA 05/12 v282 V7: tru them 13 cau doi dang DLC/YNNG/SAQ/MH/MINFO/MATCH/MF/TCOMP/SC/COMP)", badA.length === 0, badA.slice(0, 5).join("; "));
}

// ---------- H4: Đọc TOPIK I đúng dạng đề thật ----------
{
  const R = w.TP_MOCK_R;
  check("H4 mock Doc TOPIK I 40 cau x 4 lua chon", R.length === 40 && R.every(q => q.o && q.o.length === 4), "n=" + R.length);
  check("H4 Q16-18 doan y chinh (100-200 ky tu)", R.slice(15, 18).every(q => q.q.includes("중심 내용") && nosp(q.passage) >= 100 && nosp(q.passage) <= 200),
    JSON.stringify(R.slice(15, 18).map(q => nosp(q.passage))));
  check("H4 Q19-26 doan 2-cau-hoi (100-200 ky tu)", R.slice(18, 26).every(q => nosp(q.passage) >= 100 && nosp(q.passage) <= 200),
    JSON.stringify(R.slice(18, 26).map(q => nosp(q.passage))));
  check("H4 Q27-28 sap xep cau (>=90 ky tu)", R.slice(26, 28).every(q => (q.q.includes("순서") || q.q.includes("배열")) && nosp(q.passage) >= 90),
    JSON.stringify(R.slice(26, 28).map(q => nosp(q.passage))));
  check("H4 Q29-40 doan dai 2-cau-hoi (200-300 ky tu)", R.slice(28, 40).every(q => nosp(q.passage) >= 200 && nosp(q.passage) <= 300),
    JSON.stringify(R.slice(28, 40).map(q => nosp(q.passage))));
  check("H4 Q21-22 du 4 lua chon", R[20].o.length === 4 && R[21].o.length === 4);
  check("H4 why Q16-40 tieng Viet 25/25", R.slice(15, 40).every(q => q.why && isVi(q.why)),
    "vi=" + R.slice(15, 40).filter(q => q.why && isVi(q.why)).length + "/25");
  const L = w.TP_MOCK_L;
  check("H4 mock Nghe TOPIK I 30 cau x 4 lua chon", L.length === 30 && L.every(q => q.o && q.o.length === 4), "n=" + L.length);
  check("H4 mock Nghe L25-30 script doi >=100 ky tu", L.slice(24, 30).every(q => q.script && nosp(q.script) >= 100),
    JSON.stringify(L.slice(24, 30).map(q => nosp(q.script))));
}

// ---------- V1: P6 chèn + P7 đa văn bản (3 bài rút gọn TOEIC) ----------
["450", "600", "750"].forEach(lvl => {
  const R = w["TC_MOCK" + lvl + "_R"], L = w["TC_MOCK" + lvl + "_L"];
  const p6 = R.filter(q => q.part === 6), p7 = R.filter(q => q.part === 7);
  const ins = p6.filter(q => q.q.indexOf("Which of the following sentences best fits blank") === 0); /* SUA 23/12 v315 W3-D: stem cloze P6 dich sang EN "Which of the following sentences best fits blank (n)?" — dang cu "[n]" + "phù hợp nhất" khong con; dem theo prefix EN nhu cach v264 (test_v264_tc_mock_ets.js:79) */
  const multi = p7.filter(q => q.kind === "double" || q.kind === "triple");
  check("V1 " + lvl + ": 120 cau (60 Nghe + 60 Doc)", R.length === 60 && L.length === 60, R.length + "+" + L.length);
  check("V1 " + lvl + ": P6 10 cau, 3 cau chen", p6.length === 10 && ins.length === 3, "p6=" + p6.length + " chen=" + ins.length);
  check("V1 " + lvl + ": P7 32 cau, 15 da van ban (12 double + 3 triple) (SUA 05/12 v284: +1 cau double moi moi cap: 450 xe dua don, 600 nghi phep, 750 Delta Foods)", p7.length === 32 && multi.length === 15 &&
    p7.filter(q => q.kind === "double").length === 12 && p7.filter(q => q.kind === "triple").length === 3,
    "p7=" + p7.length + " multi=" + multi.length);
});

// ---------- V9 + V10: đồng hồ mock HSK + nhãn hệ 6 cấp ----------
{
  const expClocks = { 1: [15, 17, 0], 2: [25, 22, 0], 3: [35, 30, 15], 4: [30, 40, 25], 5: [30, 45, 40], 6: [35, 50, 45] };
  const expTotals = { 1: 40, 2: 60, 3: 80, 4: 100, 5: 100, 6: 101 };
  let clockOk = true, clockBad = [];
  for (let h = 1; h <= 6; h++) {
    const got = [w.eval("zhMockMinutes(" + h + ",'listen')"), w.eval("zhMockMinutes(" + h + ",'read')"), w.eval("zhMockMinutes(" + h + ",'write')")];
    if (JSON.stringify(got) !== JSON.stringify(expClocks[h])) { clockOk = false; clockBad.push("HSK" + h + "=" + got.join("/")); }
    const tot = w.eval("zhMockBuild(" + h + ").total");
    if (tot !== expTotals[h]) { clockOk = false; clockBad.push("HSK" + h + " total=" + tot); }
  }
  check("V9 dong ho mock HSK dung gio that + tong cau 40/60/80/100/100/101", clockOk, clockBad.join("; "));
  check("V10 khong con nhan 'theo de mau HSK 3.0'", !cnSrc.includes("theo đề mẫu HSK 3.0") && !htmlSrc.includes("theo đề mẫu HSK 3.0"));
  check("V10 man thi thu HSK co 'chi de tham khao'", htmlSrc.includes("chỉ để tham khảo") || cnSrc.includes("chỉ để tham khảo"));
}

// ---------- V13 + L6 + L8 + L10 (ZH) ----------
{
  check("SUA 30/12 v328: tong Doc 103->161 (+58 bai chặng 7); hskPart van 85; V13 85 bai Doc co hskPart / 161 bai (SUA 21/12 v311 run13-fix: tong 97->103 do +6 bai Doc L-08 chang 1 (khong co hskPart — do that runtime: hskPart van 85), GĐ2) (SUA 05/12 v283: +7 bai Doc V13 moi deu co hskPart; SUA v270: +5 bai moi — 2 bai HSK5 P1 + 3 bai tranh chuyen the); SUA 14/12 v301 DU-ZH-05: hskPart tuong minh 29->85", w.ZH_READING.filter(x => !!x.hskPart).length === 85 && w.ZH_READING.length === 161,
    "hskPart=" + w.ZH_READING.filter(x => !!x.hskPart).length + " tong=" + w.ZH_READING.length);
  const v13ids = ["v268-s6-read-bingju", "v268-s4-read-paixu-1", "v268-s4-read-paixu-2", "v268-s3-read-tiankong-1", "v268-s3-read-tiankong-2", "v268-s5-read-duanwen-1", "v268-s5-read-duanwen-2"];
  check("V13 10 bai Doc moi co mat", v13ids.every(id => w.ZH_READING.some(x => x.id === id)) && w.ZH_READING.filter(x => String(x.id || "").indexOf("v268-") === 0).length === 10,
    "thieu: " + v13ids.filter(id => !w.ZH_READING.some(x => x.id === id)).join(","));
  const mockLQ = w.ZH_MOCK_LISTEN.reduce((a, x) => a + (x.questions || []).length, 0);
  check("L6 mock Nghe ZH van 235 cau (SUA 06/12 v285: 236->235 do bo 1 cau chet HSK2 v285-042)", mockLQ === 235, "n=" + mockLQ);
  const l8ids = ["v214-s6-write-luan-treem", "s6-write-luan-dulich", "s6-write-luan-mangxahoi", "s6-write-luan-ngoaingu", "s6-write-luan-thanhpho", "s6-write-luan-sach", "s6-write-luan-moitruong", "s6-write-luan-tet"];
  let l8ok = true, l8bad = [];
  l8ids.forEach(id => {
    const it = w.ZH_WRITE.find(x => x.id === id);
    if (!it) { l8ok = false; l8bad.push(id + " missing"); return; }
    const han = w.eval("e4ZhCharCount(" + JSON.stringify(it.model) + ")");
    if (!(han >= it.minChars)) { l8ok = false; l8bad.push(id + " han=" + han + " min=" + it.minChars); }
  });
  check("L8 8 bai van mau HSK6 du so chu Han (dem bang e4ZhCharCount)", l8ok, l8bad.join("; "));
  const g = w.ZH_GRAMMAR.find(x => x.id === "s4-suiran");
  const l10q = g && (g.quiz || []).find(q => (q.o || []).indexOf("可是") >= 0);
  check("L10 s4-suiran chi con 1 dap an dung '可是'", !!l10q && JSON.stringify(l10q.o) === JSON.stringify(["如果", "而且", "所以", "可是"]) && l10q.o[l10q.a] === "可是",
    l10q ? JSON.stringify(l10q.o) + " a=" + l10q.a : "no quiz");
}

// ---------- V18 / V19 / V21 / L7 (TP) ----------
{
  const p3 = w.TP_READ.filter(x => x.part === 3);
  check("V18 Doc p3 TOPIK 47 bai, doan van >=200 ky tu, doan bang >=120 ky tu (SUA 05/12 v284: v284-28 4 bai bieu do -> bang ong, 2 bang 155/188 ky tu nhung du du lieu + cau hoi dung)", p3.length === 47 && p3.every(x => nosp(x.passage) >= (x.passage.includes("|") ? 120 : 200)),
    "n=" + p3.length + " min=" + Math.min.apply(null, p3.map(x => nosp(x.passage))));
  const p4 = w.TP_LISTEN.filter(x => x.part === 4);
  check("V19 Nghe p4 TOPIK 22 bai, moi script >=400 ky tu + scriptv", p4.length === 22 && p4.every(x => nosp(x.script) >= 400 && x.scriptv && x.scriptv.length > 50),
    "n=" + p4.length + " min=" + Math.min.apply(null, p4.map(x => nosp(x.script))));
  const wv = w.TP_WRITE_VIDEOS, strokes = w.TP_STROKES;
  const covered = strokes.filter(s => wv[s.han]).length;
  check("V21 video net chu Han 49/65 (SUA 26/12 v320 GĐ4-C: 45->47 do +국/잎; SUA 01/01 v334 audit de-thi-that: 47->49 do +밖/읊)", covered === 49, covered + "/65");
  check("V21 15 muc moi deu la ID YouTube hop le", ["ㅐ", "ㅔ", "ㅚ", "ㅟ", "ㅒ", "ㅖ", "ㅘ", "ㅙ", "ㅝ", "ㅞ", "ㅢ", "한", "산", "밥", "옷"].every(h => typeof wv[h] === "string" && /^[A-Za-z0-9_-]{11}$/.test(wv[h])));
  check("V8 mock TOPIK II Doc 50 bai, Q12 la bang so lieu that (SUA 02/12 v272 R: bo 2 bai bieu do cu, gap bang vao Q12)", w.TP_MOCK2_R.length === 50 && w.TP_MOCK2_R[11].passage.includes("|") && w.TP_MOCK2_R[11].o.length === 4,
    "n=" + w.TP_MOCK2_R.length);
}

// ---------- L7: thi thử TOPIK II 2 đồng hồ (110:00 + 70:00, nghỉ giữa 30 phút) ----------
async function checkL7() {
  try {
    w.tpOpenMock2(null);
    check("L7 mo thi thu TOPIK II: noi 104 nhiem vu + 110/70 phut",
      doc.body.innerHTML.includes("104 nhiệm vụ") && doc.body.innerHTML.includes("110 phút") && doc.body.innerHTML.includes("70 phút"));
    const clock = () => { const e = doc.getElementById("tpMock2Clock"); return e ? e.textContent : "?"; };
    const vis = id => { const e = doc.getElementById(id); return !!(e && e.style.display !== "none"); };
    const startBtn = doc.getElementById("tpMock2Start");
    check("L7 nut Bat dau thi thu co mat", !!startBtn);
    if (startBtn) startBtn.click();
    check("L7 phien 1: dong ho 110:00, 50 cau Nghe", clock() === "110:00" && doc.querySelectorAll("#tpMock2Phase1 .tpq").length === 50,
      "clock=" + clock() + " n=" + doc.querySelectorAll("#tpMock2Phase1 .tpq").length);
    const brk = doc.getElementById("tpMock2BreakBtn");
    check("L7 nut nghi giua co mat", !!brk);
    if (brk) brk.click();
    check("L7 man nghi giua: noi nghi that 30 phut", vis("tpMock2Break") && doc.body.innerHTML.includes("30 phút"));
    const p2btn = doc.getElementById("tpMock2Phase2Btn");
    check("L7 nut sang phien 2 co mat", !!p2btn);
    if (p2btn) p2btn.click();
    check("L7 phien 2: dong ho 70:00, 50 cau Doc", clock() === "70:00" && doc.querySelectorAll("#tpMock2Phase2 .tpq").length === 50,
      "clock=" + clock() + " n=" + doc.querySelectorAll("#tpMock2Phase2 .tpq").length);
    check("L7 tpEst2 mau so dong (dung TP_MOCK2_L/R.length, o index.html)", htmlSrc.includes("TP_MOCK2_L.length") && htmlSrc.includes("TP_MOCK2_R.length"));
  } catch (e) { check("L7 chay luong thi thu (khong crash)", false, e.message); }
}

// ---------- C5 + v118 (hồi quy thật v267) ----------
async function checkRegress() {
  try {
    const g2 = w.stepById("gram2");
    check("C5 stepById('gram2') tim thay (loai grammar, gIdx 2)", !!(g2 && g2.kind === "grammar" && g2.gIdx === 2), JSON.stringify(g2));
    w.state.u8 = { cls: "lop-cau-dau-tien", appeals: [], stars: {}, chest: {}, savedPhrases: {} };
    w.state.skillDone = {}; w.state.progress = {};
    const u8h = w.u8ClassHTML();
    check("C5 lop 'Cau dau tien': 3 nut Vao hoc + tien trinh 0/3",
      (u8h.match(/data-u8classstep/g) || []).length === 3 && u8h.indexOf("Tiến trình lớp: 0/3") >= 0,
      "nut=" + (u8h.match(/data-u8classstep/g) || []).length);
  } catch (e) { check("C5 stepById/u8ClassHTML (khong crash)", false, e.message); }
  try {
    w.state.track = "zh";
    w.go("practice"); w.render();
    await sleep(120);
    /* SUA 13/12 v300 N4: the 'Video on them' #zhReviewVideoCard o cum G5 bi park luc mo tab — mo cum truoc roi moi tim the. */
    (function () { var c = doc.querySelector('#app details.g1-cluster[data-g6="G5"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
    const vd = doc.querySelector("#zhReviewVideoCard");
    check("v118 Luyen tap ZH co the 'Video on them'", !!vd, "no #zhReviewVideoCard");
    if (vd) {
      check("v118 the video mac dinh dong", vd.open === false, "open=" + vd.open);
      check("v118 the video co >=4 iframe", vd.querySelectorAll("iframe").length >= 4, "iframes=" + vd.querySelectorAll("iframe").length);
      check("v118 the video co HSK1 + HSK3", vd.textContent.indexOf("HSK1") >= 0 && vd.textContent.indexOf("HSK3") >= 0);
    }
    check("v118 On tap ZH van giu link sang Luyen tap", !!doc.querySelector("#reviewVideoLink") || htmlSrc.includes("reviewVideoLink"));
  } catch (e) { check("v118 mo Luyen tap ZH (khong crash)", false, e.message); }
}

// ---------- V15: cổng kiểm due ----------
function checkV15() {
  try {
    const today = w.todayStr(), addDays = (d, n) => w.addDaysStr(d, n);
    w.state.hard = { k1: { streak: 1, level: 1, fails: 0, due: addDays(today, 3) } };
    let r = w.hardJudge("k1", true);
    check("V15 hardJudge: dung som (chua den hen) -> null, streak giu nguyen", r === null && w.state.hard.k1.streak === 1, JSON.stringify(w.state.hard.k1));
    w.state.hard.k1.due = today;
    r = w.hardJudge("k1", true);
    check("V15 hardJudge: dung ngay hen -> done", !!(r && r.done), JSON.stringify(r));
    w.state.zhHard = { k3: { streak: 1, level: 1, fails: 0, due: addDays(today, 3) } };
    r = w.zhHardJudge("k3", true);
    check("V15 zhHardJudge: dung som -> null", r === null && w.state.zhHard.k3.streak === 1, JSON.stringify(w.state.zhHard.k3));
    w.state.zhHard.k3.due = today;
    r = w.zhHardJudge("k3", true);
    check("V15 zhHardJudge: dung ngay hen -> done", !!(r && r.done), JSON.stringify(r));
    w.state.pronSrs = { "pron:en:test": { kind: "sound", track: "en", sym: "test", streak: 1, level: 1, fails: 0, due: addDays(today, 3) } };
    r = w.pronSrsJudge("pron:en:test", true);
    check("V15 pronSrsJudge: dung som -> null", r === null && w.state.pronSrs["pron:en:test"].streak === 1, JSON.stringify(w.state.pronSrs["pron:en:test"]));
    w.state.pronSrs["pron:en:test"].due = today;
    r = w.pronSrsJudge("pron:en:test", true);
    check("V15 pronSrsJudge: dung ngay hen -> done", !!(r && r.done), JSON.stringify(r));
  } catch (e) { check("V15 chay 3 ham due-gate (khong crash)", false, e.message); }
}

(async function () {
  await checkL7();
  await checkRegress();
  checkV15();
  console.log("\n=== test_v268_fix: " + total + " checks, " + fails + " FAIL ===");
  process.exit(fails ? 1 : 0);
})();
