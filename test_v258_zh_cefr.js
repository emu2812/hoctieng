/* v258: CEFR C1/C2 CHO TRACK TRUNG (ZH) — zhStageCefr theo tung chang.
   Mapping chot (HSK cu — web giu he 6 cap cu, kem "(uoc luong)"):
   1->A1, 2->A1-A2, 3->A2-B1, 4->B1-B2, 5->B2-C1, 6->B2-C1, 7->C1+ (SUA 29/12 v327: +chang 7 HSK 7-9 o C1+ theo quyet Linh 17:16 29/12 — chon C1+ thay vi C2 vi chua co bang 1-1 chinh thuc cho cap 7-9); ngoai 1-7 -> null.
   Can cu: chuan GF0025-2021 chi doi chieu theo 3 bac (1-3 ~ A1-A2, 4-6 ~ B1-B2,
   7-9 ~ C1-C2), KHONG co bang 1-1 chinh thuc; cac khoang tung chang la noi suy
   tu doi chieu cu<->moi da cong bo + uoc luong cua hiep hoi giao vien chau Au
   (Fachverband Chinesisch 2010: HSK cu 6 ~ B2; Phap: B2-C1) + 4 bang HSK 3.0
   nam 2026 (cap moi 6 = C1 / B2-C1). C2 chi tuong ung HSK 3.0 cap 7-9 — web
   web da day cap 7-9 (chang 7) tu v327 nhung chi gan C1+, KHONG gan C2; KHONG gan C2 cho HSK cu 6 (gia thuyet "HSK 6 ~ C1-C2" KHONG duoc
   xac nhan: nguon duy nhat cham C2 la claim Hanban 2010 da bi bac).
   Kiem theo noi dung that (jsdom loader gop, mau test_v257_tc_grammar.js).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v258_zh_cefr.js
   tai ~/workspace/ielts-rebuild/ (mac dinh doc nhap; dat V258_DIR=/tmp/v258zh-test
   de chay tren ban copy da patch). */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.env.V258_DIR || "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : JSON.stringify(extra)); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {} });
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8")
  + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8")
  + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8")
  + "\n" + inlines
  + "\n;window.__C=CONTENT;");

/* ============ zhStageCefr theo tung chang ============ */
const EXPECT = { 1: ["A1", "A1 (ước lượng)"], 2: ["A1–A2", "A1–A2 (ước lượng)"], 3: ["A2–B1", "A2–B1 (ước lượng)"], 4: ["B1–B2", "B1–B2 (ước lượng)"], 5: ["B2–C1", "B2–C1 (ước lượng)"], 6: ["B2–C1", "B2–C1 (ước lượng)"], 7: ["C1+", "C1+ (ước lượng)"] }; /* SUA 29/12 v327: +chang 7 C1+ */
for (let s = 1; s <= 7; s++) {
  const got = w.eval("zhStageCefr(" + s + ")");
  check("zhStageCefr(" + s + ") code=" + EXPECT[s][0] + " label=" + EXPECT[s][1],
    got && got.code === EXPECT[s][0] && got.label === EXPECT[s][1], got);
  check("zhStageCefr(" + s + ") label co '(ước lượng)'", got && got.label.indexOf("(ước lượng)") >= 0, got && got.label);
}
check("zhStageCefr(0) -> null", w.eval("zhStageCefr(0)") === null);
check("zhStageCefr(8) -> null (SUA 29/12 v327: 7 da co C1+, ngoai la 8)", w.eval("zhStageCefr(8)") === null);
check("khong gan C2 cho bat ky chang HSK cu nao",
  [1, 2, 3, 4, 5, 6].every(function (s) { const z = w.eval("zhStageCefr(" + s + ")"); return z.code.indexOf("C2") < 0 && z.label.indexOf("C1–C2") < 0; }));

/* ============ hien thi tu dong theo ham ============ */
/* SUA 13/12 v300 D I23 (cung goc test_v212_cefr_frame.js D14b): zhStageBanner chi giu nhan CEFR khi st.stage===1; CEFR day du chuyen sang Tro giup #guideStandards. Chang 1 giu nhu cu; chang 2-6 banner KHONG con CEFR (assert vang), anh xa CEFR van ton tai qua zhStageCefr() (da kiem o tren) + cefrGuideHTML(). */
for (let s = 1; s <= 7; s++) {
  if (s === 1) {
    check("zhStageBanner chang 1 chua CEFR " + EXPECT[s][1],
      w.eval("zhStageBanner(ZH_STAGES[0], 0, 10)").indexOf("CEFR " + EXPECT[s][1]) >= 0,
      w.eval("zhStageBanner(ZH_STAGES[0], 0, 10)").slice(0, 120));
  } else {
    check("zhStageBanner chang " + s + " KHONG con CEFR (SUA 13/12 v300 D I23: chi chang 1 giu nhan CEFR)",
      w.eval("zhStageBanner(ZH_STAGES[" + (s - 1) + "], 0, 10)").indexOf("CEFR") < 0,
      w.eval("zhStageBanner(ZH_STAGES[" + (s - 1) + "], 0, 10)").slice(0, 120));
  }
  check("E4_TRACK_CFG.zh.cefrHTML chang " + s + " -> " + EXPECT[s][1],
    w.eval("E4_TRACK_CFG.zh.cefrHTML(" + s + ")").indexOf("<b>" + EXPECT[s][1] + "</b>") >= 0,
    w.eval("E4_TRACK_CFG.zh.cefrHTML(" + s + ")"));
}
function mockLine(hsk) {
  return w.eval("zhMockLine89({hsk:" + hsk + ", date:'26/11', listen:{c:5,n:10}, read:{c:6,n:10}, write:{c:0,n:0}, total:{c:11,n:20}})");
}
check("zhMockLine89 HSK 5 -> B2–C1 (ước lượng)", mockLine(5).indexOf("CEFR (ước lượng): B2–C1 (ước lượng)") >= 0, mockLine(5));
check("zhMockLine89 HSK 6 -> B2–C1 (ước lượng)", mockLine(6).indexOf("CEFR (ước lượng): B2–C1 (ước lượng)") >= 0, mockLine(6));
check("zhMockLine89 HSK 7 -> C1+ (ước lượng) (SUA 29/12 v327)", mockLine(7).indexOf("CEFR (ước lượng): C1+ (ước lượng)") >= 0, mockLine(7));
check("zhMockLine89 HSK 1 -> A1 (ước lượng)", mockLine(1).indexOf("CEFR (ước lượng): A1 (ước lượng)") >= 0, mockLine(1));

/* ============ cefrGuideHTML ZH + nhanh else gop ============ */
w.eval("state.track='zh'");
const gZh = w.eval("cefrGuideHTML()");
check("guide ZH: nhac 'HSK 3.0 cấp 7–9' + '7→C1+' + 'chưa đạt C2' (SUA 29/12 v327: cap 7-9 DA co tren web o muc C1+, khong con 'chưa có trên web')", gZh.indexOf("HSK 3.0 cấp 7–9") >= 0 && gZh.indexOf("7→C1+") >= 0 && gZh.indexOf("chưa đạt C2") >= 0 && gZh.indexOf("chưa có trên web") < 0, gZh.slice(gZh.indexOf("· HSK"), gZh.indexOf("· HSK") + 400));
check("guide ZH: liet ke khoang tung chang (HSK 1→A1 ... 6→B2–C1, 7→C1+) (SUA 29/12 v327: +7→C1+)", ["HSK 1→A1", "2→A1–A2", "3→A2–B1", "4→B1–B2", "5→B2–C1", "6→B2–C1", "7→C1+"].every(function (s) { return gZh.indexOf(s) >= 0; }));
check("guide ZH: khong con cach viet cu 'chỉ ghi khoảng'", gZh.indexOf("chỉ ghi khoảng") < 0);
check("source: khong con 'chỉ trả KHOẢNG theo bậc' (comment v212 cu)", htmlSrc.indexOf("chỉ trả KHOẢNG theo bậc") < 0);
w.eval("state.track='xx'");
const gElse = w.eval("cefrGuideHTML()");
check("guide else (track la): conv HSK moi cung co 'HSK 3.0 cấp 7–9' + '7→C1+' (SUA 29/12 v327: cap 7-9 DA co tren web o C1+)",
  gElse.indexOf("HSK 3.0 cấp 7–9") >= 0 && gElse.indexOf("7→C1+") >= 0 && gElse.indexOf("chưa có trên web") < 0);

/* ============ EN / TC khong doi ============ */
check("EN khong doi: ieltsBandCefr('7,0').code === 'C1'", w.eval("ieltsBandCefr('7,0').code") === "C1");
check("TC khong doi: cefrOfToeic(990).code === 'C1'", w.eval("cefrOfToeic(990).code") === "C1");
check("TC khong doi: cefrOfToeic(600).code === 'B1'", w.eval("cefrOfToeic(600).code") === "B1");

/* ============ Cache v258 (assert am: v257===0 && v258===1) ============ */
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
check("Cache: sw.js ielts-cache-v333 (v268===0 && v269===1); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359",
  (swSrc.match(/ielts-cache-v304/g) || []).length === 0 && (swSrc.match(/ielts-cache-v359/g) || []).length === 1,
  "v268=" + (swSrc.match(/ielts-cache-v304/g) || []).length + " v269=" + (swSrc.match(/ielts-cache-v359/g) || []).length);

console.log("\nTOTAL:", total, "FAIL:", fails);
process.exit(fails ? 1 : 0);