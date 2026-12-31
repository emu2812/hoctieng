/* Probe v215 (4) — kiem chung khoi phuc col cum Dangdai / cum viet lai sau dedup (e).
   Chay trong thu muc lam viec (ban sao): NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v215_d_dangdai.js
   (mac dinh BASE = thu muc chua probe; can co config.js, content.js,
   content-new.js, index.html, g71_*.js.)
   Kiem tren ban sao DA AP snippet_v215_d_dangdai.py (47 lan sua col).
   Khong sua file goc. Khong day live. */
const fs = require("fs");
const { batchPortions } = require("./scratch-v230/batch230.js"); /* SUA 21/11 v230: lay batch theo phan the cua bo CU */
const path = require("path");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || __dirname;
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71 = fs.readdirSync(BASE).filter(function (f) { return /^g71_.*\.js$/.test(f); }).sort();
const g71Src = g71.map(function (f) { return fs.readFileSync(BASE + "/" + f, "utf8"); }).join("\n;\n");

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;\n" + g71Src + "\n;window.__CONTENT = (typeof CONTENT !== 'undefined' ? CONTENT : null);");
const C = w.__CONTENT;
check("HARNESS eval xong, CONTENT co zhVocab", !!C && Array.isArray(C.zhVocab), "sets=" + (C && C.zhVocab && C.zhVocab.length));
const V = C.zhVocab;

// ---- Du lieu goc (copy tu test_expand19_hsk.js, khong sua) ----
const KEEPCOL_HAN = {
  "哲学": "当代哲学思想", "现象": "当代社会现象", "贸易": "当代国际贸易",
  "艺术": "当代艺术作品", "文学": "当代文学作品", "诗歌": "当代诗歌朗诵",
  "小说": "当代长篇小说", "戏剧": "当代戏剧表演", "音乐": "当代音乐会",
  "舞蹈": "当代舞蹈表演", "雕塑": "当代雕塑作品", "社会": "当代社会发展",
};
// 47 lan khoi phuc: [nhom, han, topic bo giu, col cu, col moi]
const RESTORED = [
  ["A", "哲学", "HSK6 — Triết học và tư tưởng", "哲学思考", "当代哲学思想"],
  ["A", "现象", "HSK6 — Triết học và tư tưởng (2)", "常见现象", "当代社会现象"],
  ["A", "艺术", "HSK6 — Văn hóa và nghệ thuật", "艺术教育", "当代艺术作品"],
  ["A", "文学", "HSK6 — Văn học và nghệ thuật (2)", "文学创作", "当代文学作品"],
  ["A", "诗歌", "HSK6 — Văn học và nghệ thuật (2)", "诗歌朗诵", "当代诗歌朗诵"],
  ["A", "小说", "HSK6 — Văn học và nghệ thuật (2)", "小说情节", "当代长篇小说"],
  ["A", "音乐", "HSK6 — Văn hóa và nghệ thuật", "音乐教育", "当代音乐会"],
  ["A", "舞蹈", "HSK6 — Văn học và nghệ thuật (2)", "舞蹈训练", "当代舞蹈表演"],
  ["A", "雕塑", "HSK6 — Nghệ thuật đương đại", "雕塑艺术", "当代雕塑作品"],
  ["B", "通货膨胀", "HSK6 — Kinh tế vĩ mô (2)", "通货膨胀压力", "通货膨胀率上升"],
  ["B", "法规", "HSK6 — Pháp luật và xã hội", "法规要求", "遵守法规"],
  ["B", "义务", "HSK6 — Pháp luật và xã hội", "义务范围", "公民义务"],
  ["B", "责任", "HSK6 — Pháp luật và xã hội", "负起责任", "责任重大"],
  ["B", "节约", "HSK6 — Môi trường và tài nguyên", "节约资源", "节约成本"],
  ["B", "回收", "HSK6 — Môi trường và tài nguyên", "回收渠道", "回收废品"],
  ["C", "逻辑", "HSK6 — Học thuật và nghiên cứu", "逻辑严密", "逻辑顺序"],
  ["C", "理论", "HSK6 — Học thuật và nghiên cứu", "理论学习", "理论联系实际"],
  ["C", "结论", "HSK6 — Học thuật và nghiên cứu", "结论可靠", "得出正确结论"],
  ["C", "分析", "HSK6 — Học thuật và nghiên cứu", "认真分析", "仔细分析问题"],
  ["C", "态度", "HSK6 — Tâm lý và hành vi", "端正态度", "态度端正"],
  ["C", "竞争", "HSK6 — Kinh tế học và chính sách", "竞争压力", "竞争对手"],
  ["C", "合同", "Logistics 4 — Quản trị logistics", "签合同", "履行合同"],
  ["C", "诉讼", "HSK6 — Kinh tế và pháp luật", "诉讼案件", "诉讼费用"],
  ["C", "判决", "HSK6 — Kinh tế và pháp luật", "法院判决", "判决生效"],
  ["C", "律师", "HSK6 — Kinh tế và pháp luật", "律师建议", "找律师"],
  ["C", "违法", "HSK6 — Kinh tế và pháp luật", "违法成本", "违法必究"],
  ["C", "协议", "HSK6 — Chính trị và quốc tế", "签订协议", "协议书"],
  ["C", "污染", "HSK6 — Sinh học và môi trường", "污染来源", "污染源"],
  ["C", "生态", "HSK6 — Sinh học và môi trường", "生态建设", "生态文明"],
  ["C", "气候", "HSK6 — Biến đổi khí hậu và chính sách", "气候特点", "气候宜人"],
  ["C", "排放", "HSK6 — Sinh học và môi trường", "排放问题", "排放量"],
  ["C", "臭氧", "HSK6 — Sinh học và môi trường", "臭氧层", "臭氧空洞"],
  ["C", "灾害", "HSK6 — Biến đổi khí hậu và chính sách", "自然灾害", "灾害防治"],
  ["C", "地震", "HSK6 — Khoa học và môi trường", "发生地震", "地震带"],
  ["C", "洪水", "HSK6 — Khoa học và môi trường", "洪水过后", "洪水退去"],
  ["C", "文化", "HSK6 — Lịch sử và văn hóa", "文化自信", "中外文化交流"],
  ["C", "传统", "HSK6 — Lịch sử và văn hóa", "传统观念", "弘扬传统文化"],
  ["C", "习俗", "HSK6 — Lịch sử và văn hóa", "地方习俗", "了解当地习俗"],
  ["C", "遗产", "HSK6 — Lịch sử và văn hóa", "遗产保护", "保护文化遗产"],
  ["C", "博物馆", "HSK6 — Lịch sử và văn hóa", "博物馆展品", "去博物馆参观"],
  ["C", "展览", "HSK6 — Văn học và nghệ thuật (2)", "展览门票", "举办展览会"],
  ["C", "心理", "HSK6 — Tâm lý và cảm xúc", "心理负担", "心理准备"],
  ["C", "情绪", "HSK6 — Tâm lý và cảm xúc", "情绪不好", "情绪高涨"],
  ["C", "焦虑", "HSK6 — Tâm lý và cảm xúc", "焦虑不安", "焦虑不已"],
  ["C", "自信", "HSK6 — Tâm lý và cảm xúc", "恢复自信", "自信大方"],
  ["C", "理解", "HSK6 — Tâm lý và hành vi", "增进理解", "理解能力"],
  ["C", "方法", "Y tế 4 — Nghiên cứu y khoa và y đức", "研究方法", "方法得当"],
];
// (C) 4 cum KHONG sua (con song dung col o bo khac): [han, topic, col]
const KEPT_C = [
  ["失业", "HSK6 — Xã hội và dân sinh", "失业人数"],
  ["进口", "HSK6 — Kinh tế và chính sách", "进口量增加"],
  ["赤字", "HSK6 — Kinh tế học và chính sách", "减少赤字"],
  ["法律", "HSK6 — Kinh tế và pháp luật", "法律制度"],
];

function findCard(topic, han) {
  const out = [];
  V.forEach(function (s, si) {
    if (s.topic !== topic) return;
    (s.cards || []).forEach(function (c, ci) { if (c.han === han) out.push({ setIdx: si, cardIdx: ci, card: c }); });
  });
  return out;
}

// D1: tung the khoi phuc mang dung col goc, tai dung bo giu.
{
  const bad = [];
  RESTORED.forEach(function (r) {
    const hits = findCard(r[2], r[1]);
    if (hits.length !== 1) { bad.push(r[1] + ": tim thay " + hits.length + " the tai " + r[2]); return; }
    if (hits[0].card.col !== r[4]) bad.push(r[1] + ": col=" + hits[0].card.col + " (mong " + r[4] + ")");
  });
  check("D1 47 the khoi phuc mang dung col goc tai dung bo giu", bad.length === 0, bad.join(" | "));
}
// D2: toan kho co 13 cum tien to Dangdai (12 KEEPCOL + the 当代/当代艺术).
{
  const ddAll = [];
  V.forEach(function (s) { (s.cards || []).forEach(function (c) { if ((c.col || "").indexOf("当代") === 0) ddAll.push(c.han + "=" + c.col); }); });
  const keepOk = Object.keys(KEEPCOL_HAN).every(function (han) {
    return ddAll.indexOf(han + "=" + KEEPCOL_HAN[han]) !== -1;
  });
  check("D2 Toan kho co 14 cum tien to Dangdai, du 12 cum giu KEEPCOL (SUA 23/11 v243: 13 -> 14, them the GF moi 当代=当代社会，当代文学，当代青年 o bo#71, gfl 5)", ddAll.length === 14 && keepOk, ddAll.join(" | "));
}
// D3: batch dot 10 (slice 155-171) co 2 cum Dangdai: 艺术 + 音乐 (SUA v216 (1): dedup HSK1-5 — 社会 dời ra bo#55, col 当代社会发展 còn nguyên trên web).
{
  const batch = batchPortions(V, 155, 171);
  const dd = [];
  batch.forEach(function (s) { (s.cards || []).forEach(function (c) { if ((c.col || "").indexOf("当代") === 0) dd.push(c.han + "=" + c.col); }); });
  check("D3 Batch dot 10 co 2 cum Dangdai (艺术/音乐) — 社会 dời ra bo#55 (SUA v216 (1): dedup HSK1-5)", dd.length === 2 &&
    dd.indexOf("艺术=当代艺术作品") !== -1 && dd.indexOf("音乐=当代音乐会") !== -1,
    dd.join(" | "));
}
// D4: (C) 4 cum khong sua van giu dung col o bo khac.
{
  const bad = [];
  KEPT_C.forEach(function (r) {
    const hits = findCard(r[1], r[0]);
    if (hits.length !== 1 || hits[0].card.col !== r[2]) bad.push(r[0] + ": " + hits.map(function (h) { return h.card.col; }).join("/"));
  });
  check("D4 (C) 4 cum khong sua van giu dung col o bo khac", bad.length === 0, bad.join(" | "));
}
// D5: khong the nao bi them/bot — tong the khong doi.
{
  const tot = V.reduce(function (n, s) { return n + s.cards.length; }, 0);
  const batch = batchPortions(V, 155, 171);
  const btot = batch.reduce(function (n, s) { return n + s.cards.length; }, 0);
  check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); SUA 31/12 v332: batch 271->275 do +4 the A12 trong lat cat; D5 Tong the 561 bo / 14346 the; batch 16 bo / 275 the (SUA 19/12 v308: 9649 -> 9650 do Đợt A them 1 the ZH; SUA 23/11 v243: +842 the GF moi, 8802 -> 9644, batch 261 -> 272; SUA 21/11 v231: +266 the lap, batch +47 the; SUA v215 (a): +190 the, 5596 -> 5786, batch 299 -> 320; SUA v216 (1): dedup HSK1-5 -796 the, batch 320 -> 211; SUA 18/11 v219: +14 bo / +280 the HSK1 moi, 289/4996 -> 303/5276; SUA 19/11 v220: +27 bo / +528 the HSK2 moi, 303/5276 -> 330/5804; SUA 19/11 v221: +34 bo / +675 the HSK3 moi, 330/5804 -> 364/6479; SUA 19/11 v223: +43 bo / +844 the HSK5 moi, 364/6479 -> 401/7201 -> 444/8045; SUA 19/11 v224: +23 bo / +451 the HSK6 moi, 444/8045 -> 467/8496); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); batch 272->271 do 迟到 chuyen khoi bo 147 ra khoi lat cat; SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", V.length === 561 && tot === 14400 && batch.length === 16 && btot === 275, /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v224: 444 -> 467 bo, 8045 -> 8496 the (+23 bo/451 the HSK6 moi); SUA 19/11 v223: 401 -> 444 bo, 7201 -> 8045 the (+43 bo/844 the HSK5 moi); SUA 19/11 v222: 364 -> 401 bo, 6479 -> 7201 the (+37 bo/722 the HSK4 moi) */ /* SUA 29/12 v327: HSK7 */
    V.length + "/" + tot + " batch=" + batch.length + "/" + btot);
}
// D6: HSK6 van 0 trung noi bo (dedup E4/E5 khong vo).
{
  const hsk6 = V.filter(function (s) { return s.hsk === "HSK6"; });
  const all6 = [];
  hsk6.forEach(function (s) { (s.cards || []).forEach(function (c) { all6.push(c); }); });
  const uniq = new Set(all6.map(function (c) { return c.han; }));
  check("SUA 31/12 v332: tu rieng 2683->2713 do +30 the moi A12 (HSK6); SUA 31/12 v331: the 2684->2688, tu rieng 2679->2683 (+4 the moi diem 5); SUA 30/12 v328: the 2683->2684, tu rieng 2678->2679 (+1 the 暴发); D6 HSK6 2688 the / 2683 tu rieng (4 cap da am co y: 涨/冲/当/蒙; SUA 23/11 v243: +65 the GF moi, 2618 -> 2683, +4 tu rieng; SUA v215 (a): 1970 -> 2160; SUA 21/11 v227: +7 the da am, +3 tu rieng)", all6.length === 2718 && uniq.size === 2713,
    "the=" + all6.length + " rieng=" + uniq.size); /* SUA 21/11 v227: HSK6 2611 -> 2618 the, 2611 -> 2614 tu rieng (+7 the da am, +3 tu rieng); SUA 19/11 v224: HSK6 2160 -> 2611 the/tu rieng (+451 the HSK6 moi) */
}
// D7: 47 the khoi phuc van du 6 truong, ex van chua dung chu Han.
{
  const bad = [];
  RESTORED.forEach(function (r) {
    const hits = findCard(r[2], r[1]);
    if (!hits.length) return;
    const c = hits[0].card;
    if (["han", "pinyin", "vi", "col", "ex", "exv"].some(function (f) { return !c[f] || String(c[f]).trim() === ""; })) bad.push(r[1] + ": thieu truong");
    else if ((c.ex || "").indexOf(c.han) === -1) bad.push(r[1] + ": ex khong chua han");
  });
  check("D7 47 the khoi phuc du 6 truong, ex chua dung chu Han", bad.length === 0, bad.join(" | "));
}
// D8: dem truong col tren text file — col moi xuat hien dung so lan cho phep,
// col cu chi con o the khac (neu co) hoac mat han.
{
  // Col moi: 1 lan, tru 2 col da co san o the tu khac (回收废品 o 废品, 弘扬传统文化 o 弘扬) -> 2 lan.
  // SUA 29/12 v327: 气候宜人 -> 2 lan do the moi HSK 7-9 宜人 (dot 21, No. 10260) cung dung col nay voi the cu 气候.
  const sharedNew = { "回收废品": 2, "弘扬传统文化": 2, "气候宜人": 2 };
  const bad = [];
  RESTORED.forEach(function (r) {
    const want = sharedNew[r[4]] || 1;
    const n = contentNewSrc.split('col: "' + r[4] + '"').length - 1 + contentNewSrc.split('"col": "' + r[4] + '"').length - 1;
    if (n !== want) bad.push(r[1] + ": col moi " + r[4] + " xuat hien " + n + " lan (mong " + want + ")");
  });
  check("D8 47 col moi xuat hien dung so lan (1x; 2x neu da co o the tu khac)", bad.length === 0, bad.join(" | "));
  // Col cu: 0 lan, tru 2 col con song o the khac (法院判决, 研究方法) -> 1 lan.
  // SUA v216 (1): dedup HSK1-5 xoa the mang col cu 节约资源 (the 节约 con lai mang col tu exSource) nen 节约资源 ve 0 lan.
  const sharedOld = { "法院判决": 1, "研究方法": 1 };
  const bad2 = [];
  RESTORED.forEach(function (r) {
    const want = sharedOld[r[3]] || 0;
    const n = contentNewSrc.split('col: "' + r[3] + '"').length - 1 + contentNewSrc.split('"col": "' + r[3] + '"').length - 1;
    if (n !== want) bad2.push(r[1] + ": col cu " + r[3] + " con " + n + " lan (mong " + want + ")");
  });
  check("D8b 47 col cu da bi thay the (0x; 1x neu con song o the khac)", bad2.length === 0, bad2.join(" | "));
}
// D9: 47 col moi khong trung nhau.
{
  const cols = RESTORED.map(function (r) { return r[4]; });
  check("D9 47 col khoi phuc khong trung nhau", new Set(cols).size === cols.length,
    cols.filter(function (c, i) { return cols.indexOf(c) !== i; }).join(" | "));
}

console.log("\nTONG v215-d: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
