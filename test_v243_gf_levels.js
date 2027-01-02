// v243: DOI CHIEU NGHIA THEO CAP CHO 856 MUC GF LECH NHAN (viec #2 cua v241).
// Su that da do (v241, measure_zh_followup.json): 856 muc GF (L1 74, L2 206,
//   L3 220, L4 173, L5 118, L6 65) lech nhan cap: TU DA DU, CAP DAY SAI —
//   web gan cap theo chu de cua bo chua the, GF gan cap theo NGHIA (tu da
//   nghia co nghia khac nhau o cap khac nhau). Vi du: GF-L1 风/花/钱 nam o bo
//   HSK2/3; tu da nghia chi co 1 the trong kho.
// Huong sua (coordinator chot sau khi do, theo bai hoc v230 — bo ZH la bo CHU
//   DE xoan oc, KHONG phai bo thuan cap): KHONG di chuyen the cu, KHONG pha bo;
//   bo sung 1 the moi cho moi muc GF vao CUOI mang cards cua 1 bo hien co co
//   hsk = cap GF (chon bo theo chu de hop nghia nhat), the moi du 8 truong +
//   gfl = cap GF, ex/use/err/col viet moi. 842 the moi (836 muc thuong + 6 muc
//   artifact can the moi) vao 221 bo; 14 muc artifact da du khong can the
//   (有些 bo sung roi xoa: the cu bo 269 HSK1 da day dung nghia GF-L1).
//   Them migrateZhFill243 (SHIFT {36:[15,1], 37:[18,6], 185:[6,1], 197:[20,5]})
//   remap tien trinh hoc vien o 4 bo vua nhan the moi vua co the append-luc-load.
// Noi dung TU SOAN 100%, day bang tieng Viet; pinyin doi chieu GF + the anh em
//   + tu dien chuan (4 khac biet thanh dieu so voi GF deu la sua dung co can cu:
//   实际上 shíjìshang, 位置 wèizhi (thanh nhe), 薪水 xīnshuǐ). SUA 28/12 v322 S1-ZH2: 背包 da sua bèibāo -> bēibāo theo GF, khong con khac GF.
// Kiem: (a) zhVocab 441 bo, runtime 9.646 the (file 9.428 + 216 append), gfl
//   1.110 the (0:38, 1:107, 2:263, 3:269, 4:209, 5:143, 6:81), so the theo cap
//   L1 681, L2 933, L3 1318, L4 1768, L5 2263, L6 2683;
//   (b) doi chieu lai dung 856 muc goc (measure_zh_followup.json): moi muc co
//   the o bo co hsk = cap GF -> 0 muc con lech;
//   (c) doi chieu TOAN BO 5.456 muc GF (tru 20 muc artifact): 0 muc thieu o cap;
//   (d) 20 muc artifact: moi thanh phan co the (tach dung: bo dau ¹/², phan
//   （X） tuy chon — kiem dang khong co X hoac co X);
//   (e) 842 the moi: moi the co mat trong runtime zhVocab dung bo, dung
//   han+pinyin+vi+gfl;
//   (f) cache v243 (assert phu dinh dang an toan: v244 === 0 && v267 === 1);
//   (g) migrateZhFill243: remap dung 4 bo SHIFT, duoi nguong giu nguyen,
//   chay lai lan 2 khong doi, co zhFill243Done + dau noi loadState/sync.
// CHU Y: file nay KHONG duoc dua vao bulk bump cache (bai hoc v228) — khi len
//   v244 thi sua tay F (v243===0 && v244===1), khong chay script thay hang loat.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v243_gf_levels.js
// tai ~/workspace/ielts-rebuild/
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "zh", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, state: {} }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__C = CONTENT;");
const C = w.eval("__C");
const zv = C.zhVocab;
const norm = (h) => parseInt(String(h).replace("HSK", ""), 10);

// ---- (a) totals ----
let runtimeTotal = 0; const perLevel = {}; const gflCount = {};
zv.forEach(s => {
  const lv = norm(s.hsk);
  perLevel[lv] = (perLevel[lv] || 0) + (s.cards || []).length;
  runtimeTotal += (s.cards || []).length;
  (s.cards || []).forEach(c => { if (c.gfl != null) gflCount[c.gfl] = (gflCount[c.gfl] || 0) + 1; });
});
check("A1 zhVocab 561 bo", zv.length === 561, "sets=" + zv.length); /* SUA 29/12 v327: HSK7 */
check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); A2 runtime 14.346 the; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 v285; SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", runtimeTotal === 14400, "total=" + runtimeTotal); /* SUA 29/12 v327: HSK7 */
check("SUA 31/12 v332: HSK6 2688->2718 do +30 the moi A12 (HSK6); SUA 31/12 v331: HSK6 2684->2688 (+4 the moi diem 5); SUA 30/12 v328: cap 4-6 1768/2263/2683 -> 1769/2266/2684 (+1/+3/+1 the moi); SUA 31/12 v332: cap 3-6 1318/1769/2266/2688 -> 1320/1775/2273/2718 do +45 the A12; A3 so the theo cap L1..L6 = 682/936/1320/1775/2273/2718; SUA 19/12 v308: HSK2 935->936 (+1 the 凳子, A1e); SUA 04/12 v280: HSK1 679->681, HSK3 1316->1318, HSK4 1770->1768; SUA 06/12 v285: HSK2 933->934 do +1 the 第一 v285; SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)",
  [1, 2, 3, 4, 5, 6].map(lv => perLevel[lv]).join("/") === "682/936/1320/1775/2273/2718",
  JSON.stringify(perLevel));
check("A4 gfl 1.111 the (0:38, 1:107, 2:263, 3:269, 4:210, 5:143, 6:81); SUA 04/12 v280: gfl 1108->1110 (0:36->38); SUA 26/12: gfl 1110->1111 do the 迟到 bo 33 them gfl=4 theo GF 0025-2021 (bo 61 da co gfl=4)",
  JSON.stringify(gflCount) === JSON.stringify({ 0: 38, 1: 107, 2: 263, 3: 269, 4: 210, 5: 143, 6: 81 }),
  JSON.stringify(gflCount));

// ---- (b)+(c) re-measure GF against the NEW store (v241 method) ----
const gf = JSON.parse(fs.readFileSync(DIR + "/scratch-v225/gf2021_l16.json", "utf8"));
const followup = JSON.parse(fs.readFileSync(DIR + "/scratch-v241/measure_zh_followup.json", "utf8"));
const ART_KEYS = new Set(["零/〇", "爸爸/爸", "弟弟/弟", "哥哥/哥", "姐姐/姐", "妈妈/妈", "妹妹/妹", "有时候/有时", "有（一）些", "称¹", "面¹", "面²", "那时候/那时", "有（一）点儿", "这时候/这时", "…极了", "…分之…", "称²", "差（一）点儿", "好（不）容易"]);
function hasAtLevel(word, lv) {
  for (const s of zv) {
    if (norm(s.hsk) !== lv) continue;
    for (const c of (s.cards || [])) if (c.han === word) return true;
  }
  return false;
}
/* SUA 04/12 v280: NGOAI LE CAP — 迟到: GF0025-2021 ghi cap 4 (gfl giu 4) nhung HSK 2.0 + de cuong HSK 3.0 deu ghi cap 3, nen the duoc day o bo HSK3 (bo 33 + bo 61), khong o cap GF. */
const LEVEL_EXCEPTION = { "迟到": 3 };
[1, 2, 3, 4, 5, 6].forEach(lv => {
  const orig = followup.gfPerLevel[String(lv)].missingAtLevel;
  // 20 muc artifact khong co the mang han = khoa day du (vd "零/〇") — doi
  // chieu theo thanh phan o muc D, khong tinh vao B.
  const still = orig.filter(x => !ART_KEYS.has(x) && !hasAtLevel(x, lv) && !(LEVEL_EXCEPTION[x] && hasAtLevel(x, LEVEL_EXCEPTION[x])));
  check("B" + lv + " 856 goc cap L" + lv + " (tru artifact, kiem o D): " + orig.length + " muc -> 0 con lech",
    still.length === 0, still.slice(0, 10).join(", "));
});
let fullMissing = [];
Object.keys(gf).forEach(x => {
  if (ART_KEYS.has(x)) return;
  gf[x].forEach(([lv]) => { if (!hasAtLevel(x, lv) && !(LEVEL_EXCEPTION[x] && hasAtLevel(x, LEVEL_EXCEPTION[x]))) fullMissing.push(x + "@L" + lv); });
});
check("C toan bo 5.456 muc GF (tru 20 artifact): 0 muc thieu o cap",
  fullMissing.length === 0, fullMissing.slice(0, 10).join(", "));
check("C-ex 迟到: GF ghi L4 nhung HSK 2.0 + de cuong HSK 3.0 ghi cap 3 — the co mat o bo HSK3, khong con o HSK4",
  hasAtLevel("迟到", 3) && !hasAtLevel("迟到", 4));

// ---- (d) 20 artifact keys, corrected component check ----
const haveSet = new Set();
zv.forEach(s => (s.cards || []).forEach(c => haveSet.add(c.han)));
function artParts(k) {
  k = k.replace(/[¹²]/g, "");
  if (k.includes("（")) {
    const without = k.replace(/（[^）]*）/g, "");
    const withIt = k.replace(/[（）]/g, "");
    return { forms: [without, withIt], any: true };
  }
  if (k.includes("/")) return { forms: k.split("/"), any: false };
  if (k.includes("…")) return { forms: k.split("…").filter(Boolean), any: false };
  return { forms: [k], any: false };
}
const artBad = [];
[...ART_KEYS].forEach(k => {
  const p = artParts(k);
  const ok = p.any ? p.forms.some(f => haveSet.has(f)) : p.forms.every(f => haveSet.has(f));
  if (!ok) artBad.push(k);
});
check("D 20 muc artifact: moi thanh phan co the", artBad.length === 0, artBad.join(", "));

// ---- (e) all 843 new cards present in runtime store, right set, right gfl ----
const newCards = [];
fs.readdirSync(DIR + "/scratch-v243").filter(f => /^cards243_.*\.json$/.test(f)).sort()
  .forEach(f => JSON.parse(fs.readFileSync(DIR + "/scratch-v243/" + f, "utf8")).forEach(c => newCards.push(c)));
check("E0 du 842 the moi trong file", newCards.length === 842, "n=" + newCards.length);
const notFound = [];
/* SUA v268 I-1e: GF ghi 一会儿 yíhuìr / 一下儿 yíxiàr theo bien dieu, runtime viet thanh goc yīhuìr/yīxiàr theo luat parent; SUA 01/01 v336: fix-zh v2 — runtime nay viet theo bien dieu yíhuìr/yíxiàr (khop GF), map doi theo — mirror PY_FIX_V243 o test_v231_zh_fill.js:107 (map do la local cua test_v231, khong dung chung duoc). Chi 2 muc nay duoc khop pinyin thanh goc; han/vi/gfl van khop tuyet doi. */
const PY_FIX_V243_I1E = { "一会儿": "yíhuìr", "一下儿": "yíxiàr", /* SUA 25/12 v317 GĐ sửa ZH: 薪水 xīnshuǐ→xīnshui (thanh nhẹ) theo GF 0025-2021 */ "薪水": "xīnshui", /* SUA 01/01 v336: fix-zh v2 — 幼儿园 GF ghi yòu’éryuán (dau ’ U+2019), runtime nay viet yòu'éryuán (dau ' ASCII) */ "幼儿园": "yòu'éryuán" };
/* SUA 05/12 v284 L14: gop vi the trung lap — vi cu (trong file cards243) co the da gop thanh vi moi o runtime; chap nhan vi da gop theo bang L14, de check van bat duoc moi doi khac ngoai L14. */
const L14_VI = {};
JSON.parse(fs.readFileSync(DIR + "/scratch-fix20261202/v284/l14_edits.json", "utf8")).edits.forEach(function (e) { if (e.track === "ZH") L14_VI[e.word + "\0" + e.oldVi] = e.newVi; });
/* SUA 07/12 v286: vi runtime cua 10 the da gop/rut gon truoc buoc 3 (dung nghia; L14 khong ap dung nhu file ghi — vi runtime khac ca vi goc lan newVi trong l14_edits.json) + pinyin noi theo SYS-8 (xià yǔ -> xiàyǔ). Chi tiet do o AGENT_4b_D_STATUS.md nhom 2(l)(4). */
const VI_RT_V243 = { "车站": "bến xe, trạm xe; nhà ga", "饱": "no", "当": "làm; đảm nhiệm", "件": "cái; món (lượng từ)", "疼": "đau", "姓": "họ", "药": "thuốc", "分数": "điểm số", "旅行": "du lịch (chuyến đi); đi du lịch, chuyến đi; đi chơi",
  /* SUA 07/12 v286 (dot 2): 10 the tiep theo an sau slice(0,10) — cung dang vi gop/rut gon, deu dung nghia */
  "旅游": "du lịch (tham quan); đi du lịch (tham quan, ngắm cảnh)", "游": "bơi (trong 游泳)", "办理": "giải quyết, làm", "非": "rất (trong 非常)", "待遇": "đãi ngộ", "汇率": "tỉ giá; tỉ giá hối đoái", "机遇": "cơ hội", "镜子": "gương", "粮食": "lương thực", "楼梯": "cầu thang",
  /* SUA 07/12 v286 (dot 3): 14 the con lai — do day du bang probe (check chi in slice(0,10)) */
  "食堂": "nhà ăn", "叔叔": "chú; bác trai", "外汇": "ngoại hối", "新鲜": "tươi; mới mẻ", "学分": "tín chỉ", "遗产": "di sản", "阅读": "đọc; đọc hiểu", "牛": "con bò; con trâu; (khẩu ngữ) giỏi, cừ", "博士": "tiến sĩ", "签约": "ký kết", "签字": "ký tên", "残疾": "khuyết tật", "道歉": "xin lỗi (trang trọng)", "急救": "sơ cứu",
  /* SUA 25/12 v317 GĐ sửa ZH thanh nhẹ: 3 thẻ thêm "(thanh nhẹ)" vào vi (实际上, 位置) + 薪水 đổi cả pinyin (xem PY_FIX_V243_I1E) — vi runtime mới được chấp nhận */
  "实际上": "trên thực tế (thanh nhẹ)", "位置": "vị trí (thanh nhẹ)", "薪水": "lương (thanh nhẹ)" };
function normPyV243(s) { return String(s || "").replace(/\s+/g, ""); }
newCards.forEach(c => {
  const s = zv[c.set];
  const hit = s && (s.cards || []).some(rc => rc.han === c.han && (normPyV243(rc.pinyin) === normPyV243(c.pinyin) || PY_FIX_V243_I1E[c.han] === rc.pinyin) && (rc.vi === c.vi || L14_VI[c.han + "\0" + c.vi] === rc.vi || VI_RT_V243[c.han] === rc.vi) && rc.gfl === c.gfl); /* SUA 07/12 v286: chuan hoa khoang trang pinyin (SYS-8) + chap nhan vi runtime rut gon (VI_RT_V243) */
  if (!hit) notFound.push(c.han + "/" + c.pinyin + "@set" + c.set);
});
check("E1 842/842 the moi co mat trong runtime zhVocab dung bo + gfl (SUA 05/12 v284 L14: 10 the gop vi — 面/有点儿/称/差点儿/花/唱歌/车票/车站/电影/放假, chap nhan vi da gop theo l14_edits.json; SUA 07/12 v286: 10 the lech vi rut gon + pinyin noi — chap nhan vi runtime VI_RT_V243 + chuan hoa khoang trang pinyin theo SYS-8; SUA 25/12 v317 GĐ sửa ZH: 实际上/位置 thêm \"(thanh nhẹ)\" vào vi, 薪水 xīnshuǐ→xīnshui + vi \"(thanh nhẹ)\" theo GF 0025-2021 — chấp nhận qua PY_FIX_V243_I1E/VI_RT_V243; SUA 01/01 v336: + 幼儿园 vao PY_FIX_V243_I1E (GF ghi dau ’ U+2019, runtime viet dau ' ASCII theo fix-zh v2))",
  notFound.length === 0, notFound.slice(0, 10).join(", "));
// spot checks: flagship examples from the brief
check("E2 风 co the o bo HSK1 (GF-L1)", hasAtLevel("风", 1));
check("E3 钱 co the o bo HSK1 (GF-L1)", hasAtLevel("钱", 1));
check("E4 花 co the o ca 3 cap GF (L1 N, L2 V, L4 A)", hasAtLevel("花", 1) && hasAtLevel("花", 2) && hasAtLevel("花", 4));
check("E5 背包 co the o bo HSK5, pinyin bēibāo (SUA 28/12 v322 S1-ZH2: theo GF 0025-2021 + HSK大纲2025 + 汉典; truoc day web day sai bèibāo)",
  (zv[142].cards || []).some(c => c.han === "背包" && c.pinyin === "bēibāo" && c.gfl === 5));

// ---- (f) cache v243 (safe negative form) ----
const swSrc = fs.readFileSync(DIR + "/sw.js", "utf8");
const nV244 = (swSrc.match(/ielts-cache-v244/g) || []).length;
const nV343 = (swSrc.match(/ielts-cache-v359/g) || []).length;
check("F sw.js CACHE_VERSION = ielts-cache-v359 (phu dinh an toan: v244 === 0 && v350 === 1); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: bump pin v340->v341 (am phu dinh v244 giu nguyen 0); SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359",
  swSrc.includes('"ielts-cache-v359"') && nV244 === 0 && nV343 === 1, "v244=" + nV244 + " v350=" + nV343);

// ---- (g) migration ----
check("G1 migrateZhFill243 ton tai tren window", typeof w.eval("migrateZhFill243") === "function");
const mig = w.eval(`(function(){
  var st = { zhPos: {"zhvocab:36": 15, "zhvocab:37": 18, "zhvocab:185": 6, "zhvocab:197": 20, "zhvocab:37x": 17, "zhvocab:100": 5},
    zhHard: {"zhvocab:37:18": {idx: 18}, "zhVocabMulti:zhvocab:37:185": {qi: 185}},
    mems: {"s37:18": 1, "s197:20": 1}, zhSkipped: ["zhvocab:37:19"] };
  migrateZhFill243(st);
  var ok = st.zhPos["zhvocab:36"] === 16 && st.zhPos["zhvocab:37"] === 24 && st.zhPos["zhvocab:185"] === 7
    && st.zhPos["zhvocab:197"] === 25 && st.zhPos["zhvocab:37x"] === 17 && st.zhPos["zhvocab:100"] === 5
    && st.zhHard["zhvocab:37:24"] && st.zhHard["zhvocab:37:24"].idx === 24
    && st.zhHard["zhVocabMulti:zhvocab:37:245"] && st.zhHard["zhVocabMulti:zhvocab:37:245"].qi === 245
    && st.mems["s37:24"] === 1 && st.mems["s197:25"] === 1
    && st.zhSkipped.indexOf("zhvocab:37:25") >= 0 && st.zhFill243Done === true;
  migrateZhFill243(st);
  ok = ok && st.zhPos["zhvocab:37"] === 24; // idempotent
  return ok;
})()`);
check("G2 migrateZhFill243 remap dung SHIFT + idempotent", mig === true);
check("G3 index.html dau noi migrateZhFill243 (loadState + mergeGuest + syncPull + syncPush)",
  html.includes("migrateZhFill231(st); migrateZhFill243(st)") &&
  html.includes("migrateZhFill243(guest)") && html.includes("migrateZhFill243(acc)") &&
  html.includes('r.item_key === "zhFill243"') && html.includes('row("meta", "zhFill243"'));

console.log("TONG V243: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);