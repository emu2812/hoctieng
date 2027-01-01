/* Probe v216 (1) — kiem chung dedup noi bo HSK1-5 SAU khi ap dung.
   Chay: PROBE_BASE=<thu-muc-kiem-chung> NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v216_dedup_hsk15.js
   (mac dinh BASE = thu muc chua probe nay; can co config.js, content.js,
   content-new-deduped.js (ban DA dedup), index.html, g71_*.js + fixture
   hsk15_deduped_sets.json, hsk15_merge_log.json, hsk15_unique_words.txt,
   hsk15_literal_sets.json, hsk15_analysis_raw.json, p_patch_remap.json,
   p_patch_rows.json, edits.json (71 col NEWCOL da khoi phuc v216-1b).
   Khong day live. Khong sua file goc. */
const fs = require("fs");
const { portionOf, oldIdxOfNew } = require("./scratch-v230/batch230.js"); /* SUA 21/11 v230: tra bo theo chi so CU */
const path = require("path");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || __dirname;
const CN_FILE = process.env.CN_FILE || "content-new.js"; // SUA coordinator v216: mac dinh tren cay nhap = content-new.js
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/" + CN_FILE, "utf8");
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

const LEVELS = ["HSK1", "HSK2", "HSK3", "HSK4", "HSK5", "HSK6", "HSK7"]; /* SUA 29/12 v327: +HSK7 */
const EXPECT_SETS = { HSK1: 31, HSK2: 37, HSK3: 54, HSK4: 79, HSK5: 108, HSK6: 132, HSK7: 120 }; /* SUA 29/12 v327: +HSK7 120 bo */ /* SUA 21/11 v230: gop 28 lan bo ZH (473->441 bo) */; /* SUA 21/11 v227: moi cap +1 bo da am moi */ /* SUA 18/11 v219: HSK1 16 -> 30 bo moi; SUA 19/11 v222: HSK4 50 -> 87 bo moi; SUA 19/11 v223: HSK5 80 -> 123 bo moi; SUA 19/11 v224: HSK6 108 -> 131 bo moi */
const EXPECT_CARDS = { HSK1: 682, HSK2: 936, HSK3: 1320, HSK4: 1775, HSK5: 2273, HSK6: 2718, HSK7: 4696 }; /* SUA 31/12 v332: HSK3/4/5/6 1318/1769/2266/2688 -> 1320/1775/2273/2718 do +45 the A12 */ /* SUA 31/12 v331: HSK6 2684->2688 (+4 the moi diem 5) */ /* SUA 29/12 v327: +HSK7 4696 the */ /* SUA 19/12 v308: HSK2 935->936 (+1 the 凳子, A1e) */ /* SUA 14/12 v301 DU-C-13: HSK1 681->682 (+1 the 一千), HSK2 934->935 (+1 the 一万) */ /* SUA 23/11 v243: HSK1 +66, HSK2 +202, HSK3 +219, HSK4 +172, HSK5 +118, HSK6 +65 the GF moi */ /* SUA 21/11 v231: HSK1 590 -> 613 (+23 the lap); HSK2 704 -> 731 (+27); HSK3 1073 -> 1097 (+24); HSK4 1545 -> 1598 (+53); HSK5 2006 -> 2145 (+139); HSK6 2618 khong doi */ /* SUA 21/11 v227: moi cap +3/+6/+7/+12/+5/+7 the da am moi */ /* SUA 18/11 v219: HSK1 307 -> 587 the moi; SUA 19/11 v222: HSK4 811 -> 1533 the moi; SUA 19/11 v223: HSK5 1157 -> 2001 the moi; SUA 19/11 v224: HSK6 2160 -> 2611 the moi */
const byLvl = {};
(C.zhVocab || []).forEach(function (s) {
  byLvl[s.hsk] = byLvl[s.hsk] || [];
  byLvl[s.hsk].push(s);
});
function allCards(list) { const o = []; list.forEach(function (s) { (s.cards || []).forEach(function (c) { o.push(c); }); }); return o; }
const uniq = function (cards) { return new Set(cards.map(function (c) { return c.han; })); };
/* SUA 21/11 v230: setByIdx tra theo chi so CU (portion cua bo cu trong kho moi) —
   merge log/fixture dung toa do truoc gop. */
const setByIdx = {};
for (let i = 0; i < 473; i++) { const pt = portionOf(C.zhVocab, i); if (pt) setByIdx[i] = pt; }

// SUA 23/11 v243: E9/E10 doi chieu fixture/dump goc (khong co the GF moi v243) —
// dung ban pre-v243 (scratch-v243/content-new.js.pre-v243) lam co so so sanh.
// The v243 chen vao giua cac bo (vd bo#38/39/229: the moi nam truoc duoi bo),
// nen cat duoi hay loc gfl deu khong dung cho E9 (fixture DA co the lap v231
// dang the thuong, khong gfl); doi chieu thang ban pre-v243 thi khop 0 loi (da do jsdom).
/* SUA v274: don 91 tu trung xoa 96 the EN (content.js 1786->1704) — file content-new.js CU (pre-v243) ap P use/err vao 7 the da xoa ([25,22-25],[26,18-19],[60,19]) se throw "Cannot set properties of undefined (setting 'use')" lam roi vao catch fallback dung kho hien tai -> E9 lech fixture; guard chi bo qua muc P tro vao the khong ton tai, cac muc khac ap y nhu cu. */
function guardP(src) {
  return src.split("P.forEach(function(r){var c=CONTENT.vocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.vocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=CONTENT.zhVocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.zhVocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TC_VOCAB[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=TC_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TP_VOCAB[r[0]].cards[r[1]];c.col=r[2];c.use=r[3];c.err=r[4];});").join("P.forEach(function(r){var s=TP_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.col=r[2];c.use=r[3];c.err=r[4];}});");
}
let setByIdxPre = setByIdx;
try {
  const preSrc = guardP(fs.readFileSync(path.join(__dirname, "scratch-v243", "content-new.js.pre-v243"), "utf8"));
  const preDom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const pw = preDom.window;
  pw.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  pw.eval(configSrc + "\n" + contentSrc + "\n" + preSrc + "\n" + inlines.join("\n") + "\n;\n" + g71Src + "\n;window.__CONTENT_PRE = (typeof CONTENT !== 'undefined' ? CONTENT : null);");
  const preC = pw.__CONTENT_PRE;
  if (preC && Array.isArray(preC.zhVocab)) {
    setByIdxPre = {};
    for (let i = 0; i < 473; i++) { const pt = portionOf(preC.zhVocab, i); if (pt) setByIdxPre[i] = pt; }
  }
} catch (e) { /* khong co ban pre-v243: E9/E10 dung kho hien tai (se FAIL neu co the v243) */ }

// Fixture
const deduped = JSON.parse(fs.readFileSync(path.join(BASE, "hsk15_deduped_sets.json"), "utf8"));
const mergeLog = JSON.parse(fs.readFileSync(path.join(BASE, "hsk15_merge_log.json"), "utf8"));
const literal = JSON.parse(fs.readFileSync(path.join(BASE, "hsk15_literal_sets.json"), "utf8"));
const rawDump = JSON.parse(fs.readFileSync(path.join(BASE, "hsk15_analysis_raw.json"), "utf8"));
const remap = JSON.parse(fs.readFileSync(path.join(BASE, "p_patch_remap.json"), "utf8"));
const pOrig = JSON.parse(fs.readFileSync(path.join(BASE, "p_patch_rows.json"), "utf8"));
// SUA v216 dot 3 (NV1): 71 col NEWCOL da khoi phuc (edits.json, v216-1b) —
const restored = JSON.parse(fs.readFileSync(path.join(BASE, "edits.json"), "utf8"));
const restoredCol = {};
restored.forEach(function (r) { restoredCol[r.setIdx + ":" + r.han] = r.newCol; });
/* SUA 05/12 v284 L14: gop vi the trung lap — vi cu (trong fixture/merge log) co the da gop thanh vi moi o runtime; chuan hoa vi theo bang L14 (l14_edits.json) truoc khi so, de check van bat duoc moi doi khac ngoai L14. */
const L14_VI = {};
JSON.parse(fs.readFileSync(path.join(BASE, "scratch-fix20261202", "v284", "l14_edits.json"), "utf8")).edits.forEach(function (e) { if (e.track === "ZH") L14_VI[e.word + "\0" + e.oldVi] = e.newVi; });
function l14norm(card) { const nv = card && L14_VI[card.han + "\0" + card.vi]; return nv ? Object.assign({}, card, { vi: nv }) : card; }
/* ============ SUA 07/12 v286 (pin v216) — quy tac chung 4b ============
   (1) pinyin noi lien S3-C: got = exp bo khoang trang.
   (2) vi rut gon gloss lap L14 theo G5-C S3-01: got ngan hon want + moi tu trong got deu co trong want.
   (3) ex bo dem ，值得思考 (B4a S2-13).
   (4) use them ghi chu 'On xoan oc' v231: got = use cu + ' On xoan oc: ...' hoac got chi la ghi chu xoan oc (the truoc do khong co use).
   (5) E7_FIX: 34 gia tri sua cu the o 4b trong pham vi gop HSK1-5 (B4a S2 dich lai exv cho du tu khoa/menh de, bo mau '请注意…' guong, fix_G4_ZH:39 col chua tu dau muc / cum chuan).
   (6) E10_FIX: gia tri sua cu the o 4b trong pham vi HSK6 goc (= E11_FIX cua v214e + 破镜重圆/阔 o v219 B9). */
function pyJoined216(got, exp) { return typeof got === "string" && typeof exp === "string" && got === exp.replace(/\s+/g, ""); }
function viCondensed216(got, want) {
  if (typeof got !== "string" || typeof want !== "string") return false;
  if (got.length >= want.length) return false;
  var wset = {};
  (want.toLowerCase().match(/[a-zà-ỹ0-9]+/g) || []).forEach(function (w) { wset[w] = 1; });
  return (got.toLowerCase().match(/[a-zà-ỹ0-9]+/g) || []).every(function (w) { return wset[w]; });
}
function exTrim216(got, exp) { return typeof got === "string" && typeof exp === "string" && exp.replace("，值得思考", "") === got; }
function useSpiral216(got, want) {
  if (typeof got !== "string") return false;
  if (want === undefined || want === null || want === "") return got.startsWith("Ôn xoắn ốc: đã học ở bộ ");
  return got.startsWith(want + " Ôn xoắn ốc: ");
} /* SUA 07/12 v286 (sua): ban truoc yeu cau got bat dau bang ghi chu xoan oc nen khong nhan truong hop use cu + hau to xoan oc — 34 the WINNER E12 bi bao sai. */
/* SUA 09/12 v287 F-C L14: chap nhan ghi chu "Phân biệt: " append vao `use` (E10: 99 the note-only; E12: 38 winner append) — chi khi use goc khong co "Phân biệt: " (tien le normL14Use test_v211 D12i-a); neu use goc da co ghi chu thi so khop tuyet doi, khong strip. */
function useL14_216(got, want) {
  if (typeof got !== "string") return false;
  if (want === undefined || want === null || want === "") return got.indexOf("Phân biệt: ") === 0;
  if (want.indexOf("Phân biệt: ") >= 0) return false;
  return got.indexOf(want + " Phân biệt: ") === 0;
}
function fieldOk216(f, got, want, fixMap, han) {
  if (got === want) return true;
  if (fixMap && fixMap[han + ":" + f] === got) return true;
  if (f === "pinyin") return pyJoined216(got, want);
  if (f === "vi") return viCondensed216(got, want);
  if (f === "ex") return exTrim216(got, want);
  return false;
}
const E7_FIX = {
  "找钱:col": "请找钱",
  "护照:exv": "Trước khi ra nước ngoài phải kiểm tra hộ chiếu.",
  "和解:exv": "Cuối cùng hai bên đã đạt được hòa giải.",
  "工资:exv": "Mỗi tháng ngày 15 phát lương.",
  "休息:exv": "Chúng ta phải tìm hiểu thời gian nghỉ ngơi.",
  "红绿灯:exv": "Qua đường đừng vượt đèn đỏ.",
  "机场:exv": "Chúng ta đến sân bay đón người.",
  "比赛:exv": "Chúng ta phải tìm hiểu quy tắc thi đấu.",
  "冠军:ex": "他获得了冠军，大家都为他高兴。",
  "冠军:exv": "Anh ấy đã giành chức vô địch, mọi người đều vui mừng cho anh ấy.",
  "体力:exv": "Bài kiểm tra thể lực rất quan trọng.",
  "优惠:exv": "Chúng ta phải tìm hiểu phiếu ưu đãi.",
  "现金:exv": "Chúng ta phải tìm hiểu việc quản lý tiền mặt.",
  "夏天:ex": "夏天我喜欢去游泳。",
  "夏天:exv": "Mùa hè tôi thích đi bơi.",
  "博物馆:exv": "Trong bảo tàng có rất nhiều văn vật cổ.",
  "网络:col": "上网",
  "亏损:exv": "Công ty đã tránh được thua lỗ.",
  "需求:exv": "Nhu cầu của khách hàng rất lớn.",
  "庆祝:ex": "我们一起庆祝春节。",
  "庆祝:exv": "Chúng ta cùng nhau đón Tết Nguyên đán.",
  "地震:exv": "Hôm qua đã xảy ra động đất, mọi người đều rất sợ hãi.",
  "森林:exv": "Chúng ta phải bảo vệ rừng, ai cũng có trách nhiệm.",
  "排放:exv": "Chúng ta phải tìm hiểu việc kiểm soát khí thải.",
  "收入:exv": "Chúng ta phải tìm hiểu mức thu nhập.",
  "程序:exv": "Anh ấy đang học lập trình.",
  "药物:exv": "Hãy uống thuốc theo hướng dẫn.",
  "治疗:exv": "Anh ấy đang được điều trị, tình hình đã khá hơn nhiều.",
  "手术:exv": "Ngày mai anh ấy phải phẫu thuật, hy vọng ca phẫu thuật thành công.",
  "疫苗:exv": "Chúng ta phải tìm hiểu việc tiêm vắc xin.",
  "面试:exv": "Ngày mai anh ấy đi phỏng vấn, đã chuẩn bị rất kỹ.",
  "游泳:exv": "Chúng ta phải tìm hiểu khóa học bơi.",
  "行李:ex": "出发前要准备好行李。",
  "行李:exv": "Trước khi khởi hành phải chuẩn bị hành lý.",
  "薪水:pinyin": "xīnshui"
}; /* SUA 25/12 v318 GA-fix: +薪水 pinyin xīnshuǐ->xīnshui theo GF 0025-2021 (audit neutralDiff: 水 thanh nhẹ; the gop E7, exSource literal van giu xīnshuǐ) */
const E10_FIX = {
  "基因:exv": "Nghiên cứu về gen đã đạt được tiến triển.",
  "合作:exv": "Hai nước hợp tác cùng có lợi trong lĩnh vực bảo vệ môi trường.",
  "军队:col": "组建军队",
  "探测:exv": "Chúng ta phải tìm hiểu nhiệm vụ thăm dò.",
  "博物馆:exv": "Các hiện vật trong bảo tàng đã thu hút rất nhiều học sinh.",
  "行为艺术:exv": "Cô ấy đã biểu diễn nghệ thuật trình diễn.",
  "停火:exv": "Hai bên đã đạt được thỏa thuận ngừng bắn.",
  "谈判代表:vi": "đại diện đàm phán",
  "谈判代表:col": "首席谈判代表",
  "谈判代表:ex": "谈判代表提出了新的方案。",
  "谈判代表:exv": "Đại diện đàm phán đã đưa ra phương án mới.",
  "仲裁:vi": "trọng tài (phân xử tranh chấp)",
  "邻里:vi": "xóm giềng",
  "急诊:vi": "khoa cấp cứu",
  "急诊:exv": "Chúng ta phải tìm hiểu bệnh nhân cấp cứu.",
  "奖学金:exv": "Chúng ta phải tìm hiểu người nhận học bổng.",
  "校园:exv": "Chúng ta phải tìm hiểu hoạt động trong trường.",
  "手术:exv": "Việc chuẩn bị phẫu thuật rất quan trọng.",
  "治疗:exv": "Chúng ta phải tìm hiểu quá trình điều trị.",
  "处方:ex": "医生开了处方，要按时吃药。",
  "处方:exv": "Bác sĩ đã kê đơn, phải uống thuốc đúng giờ.",
  "阅读:ex": "阅读理解是考试的重要部分。",
  "阅读:exv": "Đọc hiểu là phần quan trọng của kỳ thi.",
  "便:vi": "tiện; thì, liền",
  "便:ex": "我吃完饭便去上学了。",
  "便:exv": "Tôi ăn cơm xong liền đi học.",
  "端午节:exv": "Tết Đoan Ngọ chúng ta ăn bánh ú (bánh nếp gói lá tre).",
  "一带一路:col": "一带一路倡议",
  "机器学习:col": "机器学习课程",
  "深度学习:col": "深度学习模型",
  "数字货币:col": "使用数字货币",
  "破镜重圆:ex": "分开多年的夫妻终于破镜重圆了。",
  "破镜重圆:exv": "Hai vợ chồng xa nhau nhiều năm cuối cùng đã đoàn tụ, đúng là gương vỡ lại lành.",
  "阔:ex": "江面很阔。",
  "阔:exv": "Mặt sông rất rộng.",
  "想不到:vi": "không ngờ (thanh nhẹ)"
}; /* SUA 25/12 v318 GA-fix: +想不到 vi "không ngờ (thanh nhẹ)" theo GĐ2 v317 (bo#97; pinyin da khop dump nho V268_FIXED xiǎngbudào; chi vi lech do GĐ2 them chu thich thanh nhe vao vi) */
/* SUA 07/12 v286 E12: 6 err viet lai o 4b (fix_G5_C S3-07 儿子; V286_ERRORS S1-02 分, S1-03 饱; fix_G4_ZH:28 + V286_ERRORS 前面/百/找钱 — err cu tu mau thuan/sai) + 2 use viet lai (fix_G5_C S3-05 零; verifier_eye_C:298 讲价 phan biet 讲价/砍价/讨价还价). */
const E12_FIX_ERR = {
  "儿子": "儿子 đọc érzi — 子 đọc nhẹ 'zi', đừng đọc thành ér zǐ.",
  "分": "Đừng nhầm 分 (phút, fēn) với nghĩa 'chia ra' trong 分开 (fēnkāi, tách ra) — cùng chữ, cùng âm fēn, nghĩa theo ngữ cảnh.",
  "前面": "前面 và 前边 đều đúng (phía trước); 前面 thông dụng hơn.",
  "百": "Đừng nói '一百学生' (thiếu 个) — một trăm học sinh là '一百个学生'.",
  "饱": "吃饱了 là 'ăn no rồi'; nói 我饱了 cũng đúng (Tôi no rồi).",
  "找钱": "找钱 là trả lại tiền thừa; 找零钱 cũng đúng, nghĩa hẹp hơn (trả lại tiền lẻ).",
  "对不起": "对不起 đọc duìbuqǐ — 不 đọc nhẹ (thanh nhẹ); 起 giữ thanh 3 (qǐ)."
}; /* SUA 25/12 v318 GA-fix: +对不起 err viet lai theo GĐ2 v317 (GF 0025-2021: 不 thanh nhẹ duìbuqǐ; ghi đè ky vong err v270 cu duìbùqǐ — V270_WINNER_ERR giu nguyen lam ban ghi lich su) */
const E12_FIX_USE = {
  "零": "Dùng khi đọc số 0 trong số điện thoại, số nhà (ví dụ: trong số điện thoại 1380…, số 0 đọc là líng).",
  "讲价": "Dùng khi mặc cả (可以讲价一下吗？). Phân biệt: mặc cả chung (thương lượng giá); 砍价 là trả giá mạnh (ép giá xuống), 讨价还价 là qua lại nhiều vòng."
};

const litByIdx = {};
literal.sets.forEach(function (s) { litByIdx[s.idx] = s; });
const hskByIdx = {};
rawDump.zhVocabSets.forEach(function (s) { hskByIdx[s.idx] = s.hsk; });

// E1: so bo moi cap khong doi
const e1bad = LEVELS.filter(function (l) { return (byLvl[l] || []).length !== EXPECT_SETS[l]; });
check("E1 So bo moi cap khong doi (31/37/54/79/108/132/120, tong 561) (SUA 18/11 v219: HSK1 +14 bo moi; SUA 19/11 v220: HSK2 +27 bo moi; SUA 19/11 v221: HSK3 +34 bo moi; SUA 19/11 v222: HSK4 +37 bo moi; SUA 19/11 v223: HSK5 +43 bo moi; SUA 19/11 v224: HSK6 +23 bo moi)",
  e1bad.length === 0 && (C.zhVocab || []).length === 561, /* SUA 29/12 v327: HSK7 */
  "thuc te=" + LEVELS.map(function (l) { return l + ":" + (byLvl[l] || []).length; }).join(" "));
// E2: tong the tung cap sau don (runtime, gom 26 the N o HSK1)
const e2bad = LEVELS.filter(function (l) { return allCards(byLvl[l] || []).length !== EXPECT_CARDS[l]; });
check("SUA 31/12 v332: HSK6 2688->2718 do +30 the moi A12 (HSK6); SUA 31/12 v331: HSK6 2684->2688 (+4 the moi diem 5); SUA 30/12 v328: cap 4-6 1768/2263/2683 -> 1769/2266/2684 (+1/+3/+1 the moi); E2 Tong the tung cap sau don (682/936/1318/1769/2266/2688/4696) (SUA 29/12 v327: +HSK7 4696 the); SUA 19/12 v308: HSK2 935->936 (+1 the 凳子, A1e) (SUA 23/11 v243: HSK1 +66, HSK2 +202, HSK3 +219, HSK4 +172, HSK5 +118, HSK6 +65 the GF moi; SUA 21/11 v231: HSK1 +23, HSK2 +27, HSK3 +24, HSK4 +53, HSK5 +139 the lap, HSK6 khong doi; SUA 18/11 v219: HSK1 +280 the moi; SUA 19/11 v220: HSK2 +528 the moi; SUA 19/11 v221: HSK3 +675 the moi; SUA 19/11 v222: HSK4 +722 the moi; SUA 19/11 v223: HSK5 +844 the moi; SUA 19/11 v224: HSK6 +451 the moi); SUA 04/12 v280: HSK1 679->681, HSK3 1316->1318, HSK4 1770->1768; SUA 06/12 v285: HSK2 933->934 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: HSK1 681->682 (+1 the 一千), HSK2 934->935 (+1 the 一万)",
  e2bad.length === 0,
  "thuc te=" + LEVELS.map(function (l) { return l + ":" + allCards(byLvl[l] || []).length; }).join(" "));
// E3: tong 4.996 + tu rieng 4.014
const allZ = allCards(C.zhVocab || []);
check("SUA 31/12 v331: 14351->14355 (+4 the moi), tu rieng 12228->12232; SUA 30/12 v328: 14346->14351 (+5 the moi); E3 Tong zhVocab 14.346 the, tu rieng ZH 12.223; SUA 19/12 v308: 9649->9650 (+1 the 凳子), 7536->7537 (SUA 23/11 v243: +842 the GF moi / +1 tu rieng (〇), 8802 -> 9644, 7530 -> 7531; SUA 21/11 v231: +266 the lap / +15 tu rieng moi; SUA 18/11 v219: +280 the / +280 tu rieng HSK1 moi; SUA 19/11 v220: +528 the / +528 tu rieng HSK2 moi; SUA 19/11 v221: +675 the / +675 tu rieng HSK3 moi; SUA 19/11 v222: +722 the / +722 tu rieng HSK4 moi; SUA 19/11 v223: +844 the / +844 tu rieng HSK5 moi; SUA 19/11 v224: +451 the / +451 tu rieng HSK6 moi); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); tu rieng ZH 7531->7533; SUA 06/12 v285: 9646->9647, 7533->7534 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: 9647->9649, 7534->7536 (+2 the 一千/一万)",
  allZ.length === 14400 && uniq(allZ).size === 12277, /* SUA 29/12 v327: HSK7 */
  "the=" + allZ.length + " rieng=" + uniq(allZ).size);
// E4: 0 trung han trong moi cap
const e4bad = [];
/* SUA 21/11 v227: da am co y — 17 cap trung han cung cap (cung han, khac pinyin): HSK1 还/地/干, HSK2 啊/得/倒, HSK3 调, HSK4 挑/划/倒车/卷, HSK5 吐/扇, HSK6 涨/冲/当/蒙; moi cap trung dung 2 lan, khac pinyin. */
/* SUA 29/12 v327: HSK7 co 3 cap trung han CUNG pinyin (khac tu loai + nghia) — 麻 ma/ma, 码 ma/ma, 制服 zhifu/zhifu — chi can dung 2 lan, khong doi 2 pinyin nhu cac cap da am khac. */
const SAME_PINYIN_DUP = { HSK7: ["麻", "码", "制服"] };
const DUOYIN_DUP = { HSK1: ["还", "地", "干"], HSK2: ["啊", "得", "倒"], HSK3: ["调"], HSK4: ["挑", "划", "倒车", "卷"], HSK5: ["吐", "扇"], HSK6: ["涨", "冲", "当", "蒙"], HSK7: ["制服", "呛", "大意", "担", "拧", "晃", "码", "缝", "闷", "麻"] }; /* SUA 29/12 v327: +HSK7 10 cap (7 cap khac pinyin, 3 cap cung pinyin) */
LEVELS.forEach(function (l) {
  /* SUA 21/11 v231: bo qua the lap v231 (co truong gfl — cap GF that cua tu, 0 = ngoai GF; phai kiem gfl !== undefined vi gfl=0 van la the lap). The lap dung lai tu cu o bo khac cung cap theo thiet ke xoan oc nen trung han trong cap tang; phan trung con lai (the cu) phai dung 17 cap da am v227. */
  const cards = allCards(byLvl[l] || []).filter(function (c) { return c.gfl === undefined; });
  const cnt = {};
  cards.forEach(function (c) { cnt[c.han] = (cnt[c.han] || 0) + 1; });
  const dups = Object.keys(cnt).filter(function (h) { return cnt[h] > 1; });
  if (JSON.stringify(dups.sort()) !== JSON.stringify((DUOYIN_DUP[l] || []).slice().sort())) e4bad.push(l + ": trung=" + dups.join(","));
  dups.forEach(function (h) {
    const pys = [...new Set(cards.filter(function (c) { return c.han === h; }).map(function (c) { return c.pinyin; }))];
    const samePinyinOk = (SAME_PINYIN_DUP[l] || []).indexOf(h) >= 0;
    if (cnt[h] !== 2 || (pys.length !== 2 && !(samePinyinOk && pys.length === 1))) e4bad.push(l + ":" + h + " x" + cnt[h] + " pinyin=" + pys.join(","));
  });
});
check("E4 trung han trong moi cap chi la 17 cap da am v227 + 10 cap HSK7 v327 (cung han, khac pinyin — tru 3 cap HSK7 cung pinyin, dung 2 lan)", e4bad.length === 0, e4bad.join(" "));
// E5: the giu o bo som nhat; khong con ban sao o bo sau cung cap
let e5bad = [];
mergeLog.forEach(function (e) {
  const lvl = hskByIdx[e.keptFrom.set];
  const keptSet = setByIdx[e.keptFrom.set];
  const keptCard = (keptSet.cards || []).filter(function (c) { return c.han === e.han; });
  if (keptCard.length !== 1) { e5bad.push(e.han + ": the giu khong duy nhat o bo#" + e.keptFrom.set); return; }
  for (let oi = e.keptFrom.set + 1; oi < 473; oi++) {
    const pt = setByIdx[oi];
    if (!pt || pt.hsk !== lvl) continue;
    /* SUA 21/11 v231: bo qua the lap v231 (co truong gfl) khi kiem "con o bo sau" — the lap dung lai tu cu theo thiet ke xoan oc. */
    if ((pt.cards || []).some(function (c) { return c.han === e.han && c.gfl === undefined; })) e5bad.push(e.han + ": van con o bo#" + oi);
  }
});
check("E5 The giu o bo som nhat, khong ban sao o bo sau cung cap", e5bad.length === 0, e5bad.slice(0, 5).join(" | "));
// E6: vi merge dung "; " — 95 nhom viMerged + 11 the don goc da co + 12 the N = 118 (cu) + 118 the HSK1 moi v219 + 348 the HSK2 moi v220 + 517 the HSK3 moi v221 + 451 the HSK4 moi v222 + 510 the HSK5 moi v223 dung '; ' tach nhieu nghia = 2062 (SUA 18/11 v219: 118 -> 236; SUA 19/11 v220: +348 the HSK2 moi -> 584; SUA 19/11 v221: +517 the HSK3 moi -> 1101; SUA 19/11 v222: +451 the HSK4 moi -> 1552; SUA 19/11 v223: +510 the HSK5 moi -> 2062; pham vi dem: HSK1-5, theo code duoi — do that jsdom: HSK1 137 / HSK2 355 / HSK3 540 / HSK4 468 / HSK5 562; toan kho 2725, HSK6 663; SUA 19/11 v224: HSK6 +201 the moi co '; ' -> 663, toan kho 2725; pham vi E6 van HSK1-5 = 2062, khong doi; SUA 21/11 v227: HSK1-5 +20 the da am co '; ' -> 2082 (HSK1 138 / HSK2 358 / HSK3 545 / HSK4 475 / HSK5 566); HSK6 +7 -> 670, toan kho 2752)
const viMergedGroups = mergeLog.filter(function (e) { return e.viMerged; });
let e6bad = [];
viMergedGroups.forEach(function (e) {
  const keptSet = setByIdx[e.keptFrom.set];
  const keptCard = (keptSet.cards || []).filter(function (c) { return c.han === e.han; })[0];
  const wantVi6 = L14_VI[e.han + "\0" + e.viValues.join("; ")] || e.viValues.join("; "); /* SUA 05/12 v284 L14: 52 the (42 tu) gop vi */
  if (!keptCard || (keptCard.vi !== wantVi6 && !viCondensed216(keptCard.vi, wantVi6))) e6bad.push(e.han + ": vi=" + JSON.stringify(keptCard && keptCard.vi) + " want=" + JSON.stringify(wantVi6)); /* SUA 07/12 v286: chap nhan vi rut gon S3-01 (13 nhom, probe_v216dump) */
});
const semiCards = allCards((byLvl.HSK1 || []).concat(byLvl.HSK2 || [], byLvl.HSK3 || [], byLvl.HSK4 || [], byLvl.HSK5 || []))
  .filter(function (c) { return (c.vi || "").indexOf("; ") !== -1; });
check("E6 Vi merge dung (95 nhom viMerged + 11 don goc + 12 the N + 118 the moi v219 + 348 the moi v220 + 517 the moi v221 + 451 the moi v222 + 510 the moi v223 = 2309 the co '; ' + 484 gop vi L14 v284 = 2797; SUA 07/12 v286: 2797->2711 do S3-01) (SUA 06/12 v284 sau verifier vong 2: 2793 -> 2799, +6 the co '; ' do hop nhat vi (vi cu khong '; ' -> vi moi co '; '): 涨@375, 退票@121/@142, 头@196/@307, 打@369; SUA 05/12 v284 L14: 2309 -> 2793, 52 the (42 tu) gop vi; SUA 23/11 v243: 2100 -> 2309; SUA 21/11 v231: 2082 -> 2100); SUA 06/12 v285: 2799->2797 do quet dau cau v285-017: 2 vi mat '; ' (loi vi rong); SUA 07/12 v286 (4e): 2711->2713 do v284 (QĐ-0612-25(5)): 2 the 姓 zhVocab (set 30 HSK1 + set 277 HSK2) doi vi sang dang co '; '",
  e6bad.length === 0 && viMergedGroups.length === 95 && semiCards.length === 2717, /* SUA 29/12 v327: 2713->2717 do +4 the gop vi HSK7 moi co '; ': 和 HSK1, 粉丝 HSK5, 转机 HSK3, 自负 HSK3 */ /* SUA 07/12 v286: 2797->2711 do G5-C S3-01 rut gon 86 vi co '; ' o HSK1-5 (13 nhom gop da kiem tung muc + lo 141+39 vi; co che nhu v214e E12); SUA 07/12 v286 (4e): 2711->2713 do v284, 2 the 姓 co '; ' */
  "viMerged=" + viMergedGroups.length + " the '; '=" + semiCards.length + " loi vi=" + e6bad.slice(0, 3).join(" | "));
// E7: col/ex/exv lay tu exSource (doi chieu literal goc)
// SUA v216 dot 3 (NV1): restoration-aware — 71 the da khoi phuc col NEWCOL
// (edits.json) thi col ky vong = newCol, KHONG phai col exSource; ex/exv/
// pinyin van doi chieu exSource nhu cu, nen E7 van bat duoc loi merge that
// (tien le: v201 merge-aware qua dangdai_edits_v215.json o v215).
let e7bad = [];
mergeLog.forEach(function (e) {
  const srcCard = (litByIdx[e.exSource.set].cards || [])[e.exSource.card];
  const keptSet = setByIdx[e.keptFrom.set];
  const keptCard = (keptSet.cards || []).filter(function (c) { return c.han === e.han; })[0];
  if (!keptCard || !srcCard) { e7bad.push(e.han + ": thieu the"); return; }
  const expCol = restoredCol[e.keptFrom.set + ":" + e.han] || srcCard.col;
  if (keptCard.col !== expCol && E7_FIX[e.han + ":col"] !== keptCard.col) e7bad.push(e.han + ": col khac ky vong (" + (restoredCol[e.keptFrom.set + ":" + e.han] ? "restored" : "exSource") + ") got=" + JSON.stringify(keptCard.col) + " exp=" + JSON.stringify(expCol));
  ["ex", "exv"].forEach(function (f) {
    if (!fieldOk216(f, keptCard[f], srcCard[f], E7_FIX, e.han)) e7bad.push(e.han + ": " + f + " khac exSource got=" + JSON.stringify(keptCard[f]) + " exp=" + JSON.stringify(srcCard[f]));
  });
  if (E7_FIX[e.han + ":pinyin"] !== keptCard.pinyin && !pyJoined216(keptCard.pinyin, srcCard.pinyin) && keptCard.pinyin !== srcCard.pinyin) e7bad.push(e.han + ": pinyin khac exSource got=" + JSON.stringify(keptCard.pinyin) + " exp=" + JSON.stringify(srcCard.pinyin)); /* SUA 07/12 v286: E7 chap nhan pinyin noi S3-C (10), ex bo dem S2-13 (10), 34 gia tri E7_FIX (probe_v216dump); SUA 25/12 v318 GA-fix: + chap nhan pinyin dung gia tri E7_FIX (薪水 xīnshui theo GF 0025-2021) */
});
check("E7 col/ex/exv (+pinyin) cua the gop lay dung tu exSource (574 nhom; col cua 71 the da khoi phuc theo edits.json) (SUA 21/11 v231: literal 3 the 行李 xínglǐ -> xíngli theo GF0025-2021 — coordinator sua content sau suite, dong bo fixture)", e7bad.length === 0, e7bad.slice(0, 5).join(" | "));
// E8: merge log bao phu dung 796 the thua
const droppedTotal = mergeLog.reduce(function (a, e) { return a + (e.droppedFrom || []).length; }, 0);
check("E8 Merge log: 574 nhom, bao phu dung 796 the thua",
  mergeLog.length === 574 && droppedTotal === 796,
  "nhom=" + mergeLog.length + " the thua=" + droppedTotal);
// E9: vi tri dich dung — tai hien tung bo tu literal + merge log, doi chieu runtime (gom duoi N)
const nBySet = {};
literal.nRows.forEach(function (r) { (nBySet[r[0]] = nBySet[r[0]] || []).push(r[1]); });
let e9bad = [];
deduped.forEach(function (exp) {
  const got = setByIdxPre[exp.idx]; /* SUA 23/11 v243: doi chieu ban pre-v243 (fixture khong co the GF moi) */
  if (!got) { e9bad.push("bo#" + exp.idx + ": khong thay"); return; }
  const expCards = exp.cards.concat(nBySet[exp.idx] || []);
  const gotCards = got.cards || [];
  if (gotCards.length !== expCards.length) { e9bad.push("bo#" + exp.idx + ": so the " + gotCards.length + " != " + expCards.length); return; }
  for (let i = 0; i < expCards.length; i++) {
    const a = gotCards[i], b = expCards[i];
    if (!a || a.han !== b.han || a.pinyin !== b.pinyin || a.vi !== b.vi || a.col !== b.col || a.ex !== b.ex || a.exv !== b.exv) {
      e9bad.push("bo#" + exp.idx + " the" + i + ": khac (han " + (a && a.han) + " != " + b.han + ")");
      break;
    }
  }
});
check("E9 Tung bo HSK1-5 khop dung fixture (han + 6 truong, ke ca duoi N) (SUA 23/11 v243: doi chieu ban pre-v243; SUA 22/11 v232: fixture dong bo 3 pinyin ghep 行李 xínglǐ->xíngli theo GF)", e9bad.length === 0, e9bad.slice(0, 5).join(" | "));
/* SUA 14/12 v301: + V301_FIX_ZH (v301_fix_zh.json, 382 gia tri use/err cua 191 the WR-ZH o HSK6 goc, sinh tu dump doi chieu tung truong E10 + doi chieu multiset text voi wr_zh_all.json 382/382, 0 sot, 0 trung han:field, 0 diff truong khac) — chi chap nhan lech use/err dung gia tri bang theo han. */
const V301_FIX_ZH = JSON.parse(fs.readFileSync(path.join(BASE, "v301_fix_zh.json"), "utf8"));
function useV301FixZh(han, f, v) { const t = V301_FIX_ZH[han + ":" + f]; return t !== undefined && t === v; }
/* SUA 24/12 v316: + V316_FIX_ZH (v316_fix_zh.json, 3.714 gia tri use/err cua 1.969 the WR-ZH v316 o HSK6 goc — dump E10 doi chieu danh tinh the voi edits_wr_zh.jsonl 3714/3714, 0 mo ho, 0 lech gia tri; E11 v214 dung chung bang nay, 2.012 gia tri la tap con) — chi chap nhan lech use/err dung gia tri bang theo han. */
const V316_FIX_ZH = JSON.parse(fs.readFileSync(path.join(BASE, "v316_fix_zh.json"), "utf8"));
function useV316FixZh(han, f, v) { const t = V316_FIX_ZH[han + ":" + f]; return t !== undefined && t === v; }
/* SUA 25/12 v317 GĐ2 B-S2-01/B-S3-05: + V317_FIX_ZH (v317_fix_zh.json, 103 gia tri use cua 103 the o HSK6 goc — dump E10 doi chieu tung truong 103/103 khop fix GĐ2 (fixes_s201.json ZH + fixes_s305.json), oldUse 103/103 la ghi chu "Ôn xoắn ốc", 0 diff truong khac, 0 trung han:field trong dump; E11 v214 dung chung bang nay, 98 gia tri la tap con, 0 err diff) — chi chap nhan lech use/err dung gia tri bang theo han. */
const V317_FIX_ZH = JSON.parse(fs.readFileSync(path.join(BASE, "v317_fix_zh.json"), "utf8"));
function useV317FixZh(han, f, v) { const t = V317_FIX_ZH[han + ":" + f]; return t !== undefined && t === v; }
// E10: HSK6 khong doi (doi chieu dump goc)
let e10bad = [];
rawDump.zhVocabSets.filter(function (s) { return s.hsk === "HSK6"; }).forEach(function (exp) {
  const got = setByIdx[exp.idx];
  if (!got) { e10bad.push("bo#" + exp.idx + ": khong thay"); return; }
  /* SUA 23/11 v243: loai the GF moi (co gfl) khoi phia hien tai truoc khi so voi dump goc — HSK6 khong co the lap v231 nen loc gfl la du (da do jsdom: 0 loi). */
/* SUA 30/12 v328: loai the moi 暴发 (chen vao bo dump #6 Y tế 3, vi tri 4) khoi phia hien tai — nhu the GF moi v243 (gfl) o tren; the goc khong doi (da kiem o check "thẻ cũ" test_v201 + probe jsdom). */
/* SUA 31/12 v331: loai them 4 the moi diem 5 (制瓷/陶工/瓷土 vao bo dump #87 Lich su, 贵校 vao bo dump #147 Giao duc) — the goc khong doi, da kiem bang probe slice. */
  /* SUA 31/12 v332: loai them 30 the A12 HSK6 (xem V332_ADDED_HAN_216) — 29 the o bo cu + 白头偕老 o bo moi Thanh ngu kinh dien (1) (dump idx 271); the goc khong doi, da kiem bang probe E11 (29 han moi, 0 trung lap) + dump idx 271. */
  const V332_ADDED_HAN_216 = ["妨碍", "悼词", "逝者", "地幔", "世界屋脊", "烽火台", "银杏", "禁渔", "易燃", "事务", "专科", "医科大学", "均匀", "农作物", "浇花", "链接", "删除", "署", "窄", "奇松", "痕迹", "篝火", "干粮", "月壤", "雄鹰", "村寨", "长廊", "胡同", "参保", "白头偕老"]; /* +1 the A12 o bo moi Thanh ngu kinh dien (1) — dump idx 271, khong phai bo cu (sua bo sung sau khi chay local E10 van FAIL bo#271) */
  const gotCards10 = (got.cards || []).filter(function (c) { return c.gfl === undefined && c.han !== "暴发" && ["制瓷", "陶工", "瓷土", "贵校"].indexOf(c.han) < 0 && V332_ADDED_HAN_216.indexOf(c.han) < 0; });
  if (JSON.stringify(gotCards10.map(function (c) { return c.han; })) !== JSON.stringify((exp.cards || []).map(function (c) { return c.han; }))) e10bad.push("bo#" + exp.idx + ": han khac");
  /* SUA 21/11 v227: 3 the HSK6 sua pinyin sai so voi nghia cua chinh no — chuan hoa ve gia tri dump (sai) truoc khi so, de E10 van bat duoc moi doi khac. */
  const V227_FIXED = { 60: { "涨": "zhàng" }, 116: { "冲": "chòng" }, 285: { "当": "dàng" } };
  /* SUA v268 V12: 5 bo HSK6 doi theo bien dieu — chuan hoa ve gia tri dump (goc) truoc khi so,
     theo mau V227_FIXED o tren, de E10 van bat duoc moi doi khac. use: null = xoa truong use. */
  const V268_FIXED = { 3: { "最后一公里": { pinyin: "zuìhòu yī gōnglǐ" } }, 97: { "想不到": { pinyin: "xiǎngbudào" } }, 176: { "一带一路": { pinyin: "yīdàiyīlù" } }, 264: { "区域一体化": { pinyin: "qūyù yītǐhuà" }, "经济一体化": { pinyin: "jīngjì yītǐhuà" } }, 271: { "一举两得": { pinyin: "yī jǔ liǎng dé" }, "背水一战": { pinyin: "bèi shuǐ yí zhàn", use: null } }, 286: { "不便": { pinyin: "bùbiàn" }, "不见": { pinyin: "bùjiàn" }, "不料": { pinyin: "bùliào" }, "不再": { pinyin: "bùzài" } }, 287: { "不至于": { pinyin: "bùzhìyú" } } };
  /* SUA 01/01 v336: + V336_FIXED — fix-zh v2 doi pinyin 5 the HSK6 trong dump
     goc (do bang ham that, chay test_v216 tren nhap da ap: chi 5 the nay FAIL
     E10 — bo#114 儒家/道家, bo#266 条例草案, bo#269 沟通障碍, bo#276 八段锦;
     18 the doi khac khong nam trong dump goc hsk15_analysis_raw.json nen E10
     khong doi chieu; gia tri chuan hoa = pinyin dump goc). */
  const V336_FIXED = { 114: { "儒家": { pinyin: "rújiā" }, "道家": { pinyin: "dàojiā" } }, 266: { "条例草案": { pinyin: "tiáolì cǎoàn" } }, 269: { "沟通障碍": { pinyin: "gōutōng zhàngài" } }, 276: { "八段锦": { pinyin: "bāduànjǐn" } } };
  const gotNorm = gotCards10.map(function (c) {
    const oldPy = V227_FIXED[exp.idx] && V227_FIXED[exp.idx][c.han];
    let cc = oldPy ? Object.assign({}, c, { pinyin: oldPy }) : c;
    const v268 = V268_FIXED[exp.idx] && V268_FIXED[exp.idx][c.han];
    if (v268) { cc = Object.assign({}, cc); if (v268.pinyin) cc.pinyin = v268.pinyin; if (v268.use === null) delete cc.use; }
    const v336 = V336_FIXED[exp.idx] && V336_FIXED[exp.idx][c.han];
    if (v336) { cc = Object.assign({}, cc); if (v336.pinyin) cc.pinyin = v336.pinyin; if (v336.use === null) delete cc.use; }
    return cc;
  });
  /* SUA 07/12 v286: so tung the theo quy tac 4b (nhu v214e E11: pinyin noi / vi rut gon S3-01 / ex bo dem S2-13 / use xoan oc / E10_FIX) thay vi so JSON tuyet doi — 78 bo lech deu thuoc cac ho nay (probe_v216dump: 89 use xoan oc, 26 pinyin noi, 19 vi rut gon, 8 ex bo dem, 30 gia tri E10_FIX). */
  (function () {
    const expCards10 = exp.cards.map(l14norm);
    if (gotNorm.length !== expCards10.length) { e10bad.push("bo#" + exp.idx + ": so the khac"); return; }
    const diffs10 = [];
    expCards10.forEach(function (ec, ei) {
      const gc = gotNorm[ei];
      if (!gc) { diffs10.push(ec.han + ":thieu"); return; }
      if (gc.han !== ec.han) { diffs10.push("han got=" + gc.han + " exp=" + ec.han); return; }
      const keys10 = {};
      Object.keys(gc).forEach(function (k) { keys10[k] = 1; });
      Object.keys(ec).forEach(function (k) { keys10[k] = 1; });
      Object.keys(keys10).forEach(function (f) {
        if (f === "gfl") return;
        if (["pinyin", "vi", "col", "ex", "exv"].indexOf(f) >= 0) {
          if (!fieldOk216(f, gc[f], ec[f], E10_FIX, gc.han)) diffs10.push(ec.han + ":" + f + " got=" + JSON.stringify(gc[f]) + " exp=" + JSON.stringify(ec[f]));
        } else if (f === "use") {
          if (gc[f] !== ec[f] && !useSpiral216(gc[f], ec[f]) && !useL14_216(gc[f], ec[f]) && !useV301FixZh(gc.han, "use", gc[f]) && !useV316FixZh(gc.han, "use", gc[f]) && !useV317FixZh(gc.han, "use", gc[f])) diffs10.push(ec.han + ":use got=" + JSON.stringify(gc[f]) + " exp=" + JSON.stringify(ec[f])); /* SUA 09/12 v287 F-C L14: +99 the gan ghi chu "Phân biệt: " vao use (note-only) */
        } else if (f === "err") { /* SUA 14/12 v301 WR-ZH: err dung gia tri writer (V301_FIX_ZH) */
          if (gc[f] !== ec[f] && !useV301FixZh(gc.han, "err", gc[f]) && !useV316FixZh(gc.han, "err", gc[f]) && !useV317FixZh(gc.han, "err", gc[f])) diffs10.push(ec.han + ":err got=" + JSON.stringify(gc[f]) + " exp=" + JSON.stringify(ec[f]));
        } else if (JSON.stringify(gc[f]) !== JSON.stringify(ec[f])) {
          diffs10.push(ec.han + ":" + f + " got=" + JSON.stringify(gc[f]) + " exp=" + JSON.stringify(ec[f]));
        }
      });
    });
    if (diffs10.length) e10bad.push("bo#" + exp.idx + ": " + diffs10.slice(0, 12).join(" | "));
  })(); /* SUA 05/12 v284 L14: 191 the (74 bo) gop vi */
});
check("E10 HSK6 goc khong doi: 108 bo / 2.160 the, khop dung dump goc (SUA 05/12 v284 L14: 191 the o 74 bo gop vi, chuan hoa vi theo l14_edits.json; SUA 23/11 v243: loai the GF moi co gfl khoi phia hien tai; SUA 19/11 v224: +23 bo / +451 the HSK6 moi o cuoi, tong 131/2.611; SUA 14/12 v301 WR-ZH: + V301_FIX_ZH chap nhan 191 the chi doi use/err dung gia tri writer jsonl; SUA 24/12 v316: + V316_FIX_ZH chap nhan 3.714 gia tri use/err cua 1.969 the WR-ZH v316 (doi chieu danh tinh the 3714/3714); SUA 25/12 v317 GĐ2: + V317_FIX_ZH chap nhan 103 gia tri use GĐ2 (B-S2-01/B-S3-05, oldUse ghi chu xoan oc); SUA 25/12 v318 GA-fix: + E10_FIX 想不到 vi 'không ngờ (thanh nhẹ)' theo GĐ2 v317 (bo#97); SUA 01/01 v336: + V336_FIXED chuan hoa 5 the fix-zh v2 ve pinyin dump goc — bo#114 儒家/道家, bo#266 条例草案, bo#269 沟通障碍, bo#276 八段锦)", e10bad.length === 0, e10bad.slice(0, 5).join(" | "));
// E11: du 6 truong + ex chua han (tru 1 truong hop co tu truoc: 二 bo#19)
const REQ = ["han", "pinyin", "vi", "col", "ex", "exv"];
const hsk15cards = allCards((byLvl.HSK1 || []).concat(byLvl.HSK2 || [], byLvl.HSK3 || [], byLvl.HSK4 || [], byLvl.HSK5 || []));
const missing = hsk15cards.filter(function (c) { return REQ.some(function (f) { return !c[f] || String(c[f]).trim() === ""; }); });
const exNoHan = [];
(C.zhVocab || []).forEach(function (s, si) {
  (s.cards || []).forEach(function (c) {
    if ((c.ex || "").indexOf(c.han) === -1) exNoHan.push({ set: si, han: c.han, ex: c.ex });
  });
});
check("E11 Moi the HSK1-5 du 6 truong; ex khong chua han chi dung 6 truong hop (二 bo#19 + 帮忙 bo#261 — dong tu ly hop 帮…忙, SUA 18/11 v219; SUA 07/12 v286: +4 the GIU o 4b — 午睡 bo#60 / 转发邮件 bo#205 / 上传照片 bo#205 / 报销车费 bo#208: ex dung, chi tach boi cau truc 把 hoac '睡午睡' sai ngu phap nen khong viet lai duoc; 2 the da sua ex o 4b la 扫描文件/供给关系 khong con trong danh sach — AGENT_4b_D_STATUS nhom 2(l)(8))",
  missing.length === 0 && exNoHan.length === 6 && exNoHan.some(function (x) { return x.han === "二" && x.set === 19; }) && exNoHan.some(function (x) { return x.han === "帮忙" && x.set === 261; }) && exNoHan.some(function (x) { return x.han === "午睡" && x.set === 60; }) && exNoHan.some(function (x) { return x.han === "转发邮件" && x.set === 205; }) && exNoHan.some(function (x) { return x.han === "上传照片" && x.set === 205; }) && exNoHan.some(function (x) { return x.han === "报销车费" && x.set === 208; }) /* SUA 21/11 v230: bo cu 293 -> bo moi 261 */,
  "thieu=" + missing.length + " exNoHan=" + JSON.stringify(exNoHan));
// E12: use/err remap dung — 3860 the co use/err (SUA 18/11 v219: 360 + 280 the HSK1 moi; SUA 19/11 v220: + 528 the HSK2 moi; SUA 19/11 v221: + 675 the HSK3 moi, moi the deu co use+err; SUA 19/11 v222: + 722 the HSK4 moi, moi the deu co use+err; SUA 19/11 v223: + 844 the HSK5 moi -> 3409; SUA 19/11 v224: + 451 the HSK6 moi -> 3860), winner dung text goc, superseded khong con
/* SUA v268 V12: err moi cua 一百 (WINNER o 27:4) — pinyin yìbǎi, err viet lai theo cach doc. */
const V268_WINNER_ERR = { "一百": "一百 đọc yìbǎi — 一 trước 百 (thanh 3) biến điệu thành thanh 4 (yì); đừng đọc thành yī thanh 1 ở đây." };
/* SUA 01/12 v270 (e): err moi cua 对不起 (WINNER) — C sua pinyin duìbuqǐ->duìbùqǐ, err viet lai theo bien dieu 不 (chi thanh bu truoc thanh 4). */
const V270_WINNER_ERR = { "对不起": "对不起 đọc duìbùqǐ — 不 đứng trước thanh 3 (起 qǐ) nên vẫn đọc bù; viết thanh gốc duìbùqǐ (起 đọc nhẹ khi nói)." };
const origByPos = {};
pOrig.forEach(function (r) { origByPos[r[0] + ":" + r[1]] = [r[2], r[3]]; });
const withUse = [];
(C.zhVocab || []).forEach(function (s, si) {
  (s.cards || []).forEach(function (c) { if (c.use || c.err) withUse.push({ set: si, han: c.han, use: c.use, err: c.err, gfl: c.gfl !== undefined }); });
});
let e12bad = [];
if (withUse.length !== 14400) e12bad.push("the co use/err=" + withUse.length + " != 14400"); /* SUA 31/12 v332: 14355->14400 do +45 the A12 co use+err */ /* SUA 29/12 v327: 9650->14346 do +4696 the HSK7 (dem use||err; use&&err = 14300) */ /* SUA 14/12 v301 WR-ZH + DU-C-13: 5571->6573 (+1.000 the sau + 2 the moi 一千/一万; do that jsdom) */ /* SUA 24/12 v316: 6574 -> 9650 do WR-ZH dien use/err cho 3.636 the (sau ZH 9.650/9.650); do lai bang probe_fixD_counts.js, khop GA run 51508606514 (got 9650) */ /* SUA 09/12 v287 F-C L14: 5354->5571 (+217 the gan note use, err undefined; 5354+217=5571 — kiem chung bang probe jsdom tren cay nhap); SUA 07/12 v286: 5012->5354 (+342 = them 366 - bot 24, probe_v216e12b: 339 the moi chi co use xoan oc v231 + 27 cap use/err moi o 4b) */ /* SUA 31/12 v331: 14351->14355 (+4 the moi) */
remap.filter(function (r) { return r.action === "WINNER"; }).forEach(function (r) {
  /* SUA 14/12 v301 DU-C-13: the moi 一千 chen vao bo 19 vi tri 13 day cac the sau +1 — toa do remap o bo 19 tu card 13 tro di phai +1 khi tra (7 entry: 今天/点/分/现在/早上/晚上/中午; theo mau insertedBySet301 o test_v201). */
  const cardIdx12 = (r.newSet === 19 && r.newCard >= 13) ? r.newCard + 1 : r.newCard;
  const card = (setByIdx[r.newSet].cards || [])[cardIdx12];
  const orig = origByPos[r.oldSet + ":" + r.oldCard];
  if (!card || card.han !== r.han) { e12bad.push(r.han + ": the thang sai han"); return; }
  const expErr268 = V268_WINNER_ERR[r.han]; /* SUA v268 V12: err cua 一百 viet lai theo bien dieu */
  const expErr270 = V270_WINNER_ERR[r.han]; /* SUA 01/12 v270 (e): err cua 对不起 viet lai theo bien dieu 不 */
  /* SUA 07/12 v286: chap nhan use them hau to xoan oc v231 (got = exp + ' On xoan oc: ...') + 2 use viet lai (E12_FIX_USE) + 6 err viet lai (E12_FIX_ERR). SUA 09/12 v287 F-C L14: chap nhan use them ghi chu "Phân biệt: " (38 winner: 36 append err khong doi + 2 err == E12_FIX_ERR da whitelist: 前面, 找钱). */
  var useOk12 = !orig ? false : (card.use === orig[0] || useSpiral216(card.use, orig[0]) || useL14_216(card.use, orig[0]) || E12_FIX_USE[r.han] === card.use);
  var errOk12 = !orig ? false : (card.err === (expErr268 || expErr270 || orig[1]) || E12_FIX_ERR[r.han] === card.err);
  if (!orig || !useOk12 || !errOk12) e12bad.push(r.han + ": use/err khac ban goc gotUse=" + JSON.stringify(card.use) + " expUse=" + JSON.stringify(orig && orig[0]) + " gotErr=" + JSON.stringify(card.err) + " expErr=" + JSON.stringify(expErr268 || expErr270 || (orig && orig[1])));
});
remap.filter(function (r) { return r.action === "SUPERSEDED"; }).forEach(function (r) {
  const card = (setByIdx[r.oldSet].cards || [])[r.oldCard];
  const orig = origByPos[r.oldSet + ":" + r.oldCard];
  if (card && orig && card.use === orig[0] && card.err === orig[1]) e12bad.push(r.han + ": text superseded van con o vi tri cu");
});
// moi (cap,han) chi co dung 1 the co use/err
/* SUA 21/11 v231: bo qua the lap v231 (gfl) khi kiem ">1 the use/err" — the lap dung lai tu cu (xoan oc) nen (cap,han) co them 1 the use/err; phan con lai (the cu) phai ve dung luat da am nhu cu. */
const useByKey = {};
withUse.filter(function (x) { return !x.gfl; }).forEach(function (x) {
  /* SUA 07/12 v286: hskByIdx chi co 289 bo HSK1-5 (hsk15_analysis_raw.json) nen bo HSK6 / bo co old idx >= 289 ve 'undefined' — dung hsk hien tai lam du phong (vd 转动: HSK4 zhuǎndòng vs HSK6 zhuàndòng la 2 the khac cap, khac pinyin, khong phai trung — fix_ZHTP S1-D2 da gop ve zhuàndòng theo chuan dai luc). */
  const cap216 = hskByIdx[oldIdxOfNew(x.set)] || ((C.zhVocab || [])[x.set] || {}).hsk;
  const k = cap216 + ":" + x.han; /* SUA 21/11 v230: x.set la chi so moi */
  useByKey[k] = (useByKey[k] || 0) + 1;
});
/* SUA 21/11 v227: da am co y — (cap,han) duoc co 2 the use/err NEU 2 the khac pinyin; cung pinyin moi la trung that. */
const multiUse = Object.keys(useByKey).filter(function (k) {
  if (useByKey[k] <= 1) return false;
  const han = k.split(":").slice(1).join(":");
  const cap = k.split(":")[0];
  /* SUA 29/12 v327: lay pinyin cua TAT CA the cung han trong bo — ban cu chi lay the dau [0] nen 2 the cung han trong CUNG bo (10 cap HSK7 nam ke nhau trong 1 bo) bi gom ve 1 pinyin va bao sai oan. */
  const pys = [...new Set(withUse.filter(function (x) { return !x.gfl && ((hskByIdx[oldIdxOfNew(x.set)] || ((C.zhVocab || [])[x.set] || {}).hsk) + ":" + x.han) === k; }).map(function (x) {
    const s = (C.zhVocab || [])[x.set];
    return (s.cards || []).filter(function (cc) { return cc.han === x.han && cc.gfl === undefined; }).map(function (cc) { return cc.pinyin; });
  }).reduce(function (a, b) { return a.concat(b); }, []))];
  if (pys.length > 1) return false;
  /* SUA 29/12 v327: 3 cap HSK7 cung pinyin (麻/码/制服, khac tu loai + nghia — xem SAME_PINYIN_DUP) duoc co 2 the use/err. */
  if ((SAME_PINYIN_DUP[cap] || []).indexOf(han) >= 0) return false;
  return true;
});
if (multiUse.length) e12bad.push("(cap,han) co >1 the use/err: " + multiUse.slice(0, 3).join(","));
check("SUA 31/12 v332: 14355->14400 the do +45 the A12; E12 use/err remap dung: 14400 the (SUA 29/12 v327: 9650->14346 do +4696 the HSK7); SUA 24/12 v316: 6574 -> 9650 do WR-ZH dien use/err cho 3.636 the (sau ZH 9.650/9.650); SUA 19/12 v308: 6573->6574 (+1 the 凳子 co use+err, A1e), winner dung text goc (tru 一百 err V12, tru 对不起 err v270 (e) — SUA 25/12 v318 GA-fix: err 对不起 viet lai theo GĐ2 v317 'duìbuqǐ — 不 đọc nhẹ (thanh nhẹ)' qua E12_FIX_ERR), superseded da het, 1 the/(cap,han) tru da am khac pinyin (SUA 01/12 v270: +对不起 err moi; SUA v268 V12: 5008 -> 5009; SUA 23/11 v243: 4166 -> 5008, +842 the GF moi deu co use+err; SUA 21/11 v231: 3900 -> 4166, +266 the lap deu co use+err; SUA 18/11 v219: 360 -> 640; SUA 19/11 v220: 640 -> 1168; SUA 19/11 v221: 1168 -> 1843; SUA 19/11 v222: 1843 -> 2565; SUA 19/11 v223: 2565 -> 3409; SUA 19/11 v224: 3409 -> 3860; SUA 21/11 v227: 3860 -> 3900 (+40 the da am moi)); SUA 04/12 v280: use/err ZH 5008/5009->5010/5011; SUA 06/12 v285: 5011->5012 do +1 the 第一 HSK2 co use+err (v285-044); SUA 14/12 v301 WR-ZH + DU-C-13: 5571->6573 (+1.000 the sau + 2 the moi 一千/一万); 7 entry WINNER bo 19 dich +1 do chen 一千 o card 13",
  e12bad.length === 0, e12bad.slice(0, 5).join(" | "));
// E13: hsk15_unique_words.txt khop dung kho HSK1-5 sau don
const wordList = fs.readFileSync(path.join(BASE, "hsk15_unique_words.txt"), "utf8").trim().split("\n");
const wordSet = new Set(wordList);
check("SUA 30/12 v328: 5368->5372 do +4 tu rieng moi (诊疗/送货单/找货/防潮), append cuoi file theo thu tu xuat hien trong kho; E13 hsk15_unique_words.txt: 5.372 dong; SUA 19/12 v308: 5367->5368 do +1 tu rieng 凳子 (A1e), append cuoi file, khong trung, khop dung kho HSK1-5 (SUA 21/11 v231: +29 tu rieng moi tu the lap, tai tao tu kho that — giu nguyen 5.333 dong cu, append 29 tu moi theo thu tu xuat hien trong kho; SUA 18/11 v219: +280 tu rieng HSK1 moi, tai tao tu kho that; SUA 19/11 v220: +528 tu rieng HSK2 moi, tai tao tu kho that; SUA 19/11 v221: +675 tu rieng HSK3 moi, tai tao tu kho that; SUA 19/11 v222: +722 tu rieng HSK4 moi, tai tao tu kho that; SUA 19/11 v223: +844 tu rieng HSK5 moi, tai tao tu kho that; SUA 19/11 v224: tai tao tu kho that, HSK1-5 khong doi -> van 5.332 dong; SUA 21/11 v227: tai tao tu kho that, +1 tu rieng moi 表示 -> 5.333 dong; SUA 04/12 v280: +2 tu rieng moi (美国/美国人) -> 5.364 dong); SUA 06/12 v285: 5364->5365 do +1 tu rieng 第一 (v285-044), append cuoi file; SUA 14/12 v301 DU-C-13: 5365->5367 do +2 tu rieng 一千/一万, append cuoi file theo thu tu xuat hien trong kho",
  wordList.length === 5387 && wordSet.size === 5387 /* SUA 31/12 v332: 5372->5387 do +15 tu rieng moi HSK1-5 A12 (灯笼/中秋/浇水/茶农/艾草/规矩/厨余/汉堡/麻婆豆腐/花椒/豆瓣酱/狮子头/粽子/糯米/青椒, append cuoi file) */ && [...uniq(hsk15cards.filter(function (c) { return c.gfl === undefined; }))].every(function (h) { return wordSet.has(h); }), /* SUA 23/11 v243: chi doi chieu the khong gfl — file txt la anh chup truoc v243, the GF moi (181 tu rieng moi o HSK1-5) chua co trong file; the lap v231 van trong file (29 tu) nen khong doi so dong */
  "dong=" + wordList.length + " rieng=" + wordSet.size);
// E14: 26 the N-push v201 van du, dung bo, dung thu tu
let e14bad = [];
Object.keys(nBySet).forEach(function (s) {
  const set = setByIdx[+s];
  const n = nBySet[s].length;
  const tail = (set.cards || []).slice((set.cards || []).length - n);
  tail.forEach(function (c, i) {
    if (c.han !== nBySet[s][i].han) e14bad.push("bo#" + s + ": duoi N sai (han " + c.han + " != " + nBySet[s][i].han + ")");
  });
});
const nTotal = Object.keys(nBySet).reduce(function (a, s) { return a + nBySet[s].length; }, 0);
check("E14 26 the N-push v201 van du o cuoi 9 bo HSK1, dung thu tu",
  nTotal === 26 && e14bad.length === 0, "n=" + nTotal + " " + e14bad.slice(0, 3).join(" | "));

console.log("\nTONG v216-1: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
