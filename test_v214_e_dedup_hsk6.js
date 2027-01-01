/* Probe v214 (e) — kiem chung dedup noi bo HSK6 cu SAU khi ap dung.
   Chay: PROBE_BASE=<thu-muc-kiem-chung> NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v214_e_dedup_hsk6.js
   (mac dinh BASE = thu muc chua probe nay; can co config.js, content.js,
   content-new.js, index.html, g71_*.js + hsk6_deduped_sets.json + hsk6_merge_log.json
   + hsk6_unique_words.txt + hsk6_500_cards.json.)
   SUA v214 dot 3: (b) +500 ap sau (e) nen so lieu doi — probe nay gio kiem tren
   nhap CUOI (dedup + 500). Phan loai bo neo theo MARKER TOPIC (khong theo vi tri):
   113 bo cu = 90 bo goc + 23 bo v224 (khong thuoc khoi D v213, khong thuoc 8 bo moi (b)), 10 bo khoi D,
   8 bo moi (b). 340 the (b) noi vao 58 bo cu (0 the vao khoi D — kiem bang
   hsk6_500_cards.json: set < 281, khong set nao 271-280); 160 the lap 8 bo moi.
   Bat bien dedup E4-E10 giu nguyen; E1/E2/E3/E11/E12/E13 cap nhat theo so cuoi
   (HSK6 131 bo / 2.611 the; zhVocab 289/5.786 — xem test_v214_b_hsk6_500.js; SUA v215 (a); SUA 19/11 v224: HSK6 108->131 bo, 2160->2611 the).
   Khong day live. Khong sua file goc. */
const fs = require("fs");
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

const D_TOPICS = new Set(["HSK6 — Thành ngữ kinh điển (1)", "HSK6 — Thành ngữ kinh điển (2)",
  "HSK6 — Từ ngữ hành chính trang trọng", "HSK6 — Kinh tế số và công nghệ mới",
  "HSK6 — Môi trường và phát triển xanh", "HSK6 — Y tế và sức khỏe cộng đồng",
  "HSK6 — Pháp luật và tư pháp", "HSK6 — Giáo dục và nghiên cứu học thuật",
  "HSK6 — Văn hóa và đời sống đương đại", "HSK6 — Cảm xúc và tâm lý nâng cao"]);
const NEW_TOPICS = new Set(["HSK6 — Động từ thường dùng 1", "HSK6 — Động từ thường dùng 2",
  "HSK6 — Động từ thường dùng 3", "HSK6 — Tính từ và phó từ thường dùng",
  "HSK6 — Đời sống và giao tiếp", "HSK6 — Từ và cụm từ thường dùng 1",
  "HSK6 — Từ và cụm từ thường dùng 2", "HSK6 — Từ và cụm từ thường dùng 3"]);
const hsk6 = (C.zhVocab || []).filter(function (s) { return s.hsk === "HSK6"; });
const hsk6old = hsk6.filter(function (s) { return !D_TOPICS.has(s.topic) && !NEW_TOPICS.has(s.topic); });
const hsk6d = hsk6.filter(function (s) { return D_TOPICS.has(s.topic); });
const hsk6new = hsk6.filter(function (s) { return NEW_TOPICS.has(s.topic); });
function allCards(list) { const o = []; list.forEach(function (s) { (s.cards || []).forEach(function (c) { o.push(c); }); }); return o; }
const oldCards = allCards(hsk6old), dCards = allCards(hsk6d), newCards = allCards(hsk6new), all6 = allCards(hsk6);
const uniq = function (cards) { return new Set(cards.map(function (c) { return c.han; })); };

check("E1 HSK6 132 bo (114 cu + 10 D + 8 moi (b); cu = 90 goc + 23 v224); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the)", hsk6.length === 132 && hsk6old.length === 114 && hsk6d.length === 10 && hsk6new.length === 8,
  "bo=" + hsk6.length + " cu=" + hsk6old.length + " D=" + hsk6d.length + " moi=" + hsk6new.length); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v224: HSK6 108 -> 131 bo (+23 bo HSK6 moi) */
check("SUA 31/12 v332: bo cu 2305->2334 do +29 the A12 vao 17 bo cu; SUA 31/12 v331: bo cu 2301->2305 (+4 the moi diem 5); E2 HSK6 cu (114 bo): 1.800 goc -> 2.334 (1.800 + 451 v224; dedup 1.270 + 340 noi (b) + 190 v215 (a), 0 vao khoi D); SUA 23/11 v243: +42 the GF moi vao 24 bo cu, 2258 -> 2300; SUA 21/11 v227: +7 the da am HSK6 (v227); SUA 30/12 v328: +1 the 暴发 vao bo Y tế 3", oldCards.length === 2334, "thuc te=" + oldCards.length); /* SUA 21/11 v227: +7 the da am HSK6 (v227); SUA 19/11 v224: cu 1800 -> 2251 (+451 the HSK6 moi) */
check("SUA 31/12 v332: HSK6 2688->2718 do +30 the moi A12 (HSK6); SUA 31/12 v331: HSK6 2684->2688 (+4 the moi diem 5); E3 HSK6 tong: 2.688 the (1800 cu + 200 D + 160 moi + 451 v224); SUA 23/11 v243: +65 the GF moi (42 bo cu + 19 khoi D + 4 bo moi), 2618 -> 2683; SUA 21/11 v227: +7 the da am HSK6 (v227); SUA 30/12 v328: +1 the 暴发 vao bo Y tế 3", all6.length === 2718 && newCards.length === 164, "thuc te=" + all6.length + " moi=" + newCards.length); /* SUA 21/11 v227: +7 the da am HSK6 (v227); SUA 19/11 v224: HSK6 2160 -> 2611 the (+451 the HSK6 moi) */
check("SUA 31/12 v332: bo cu 2305->2334 the, 2301->2330 tu rieng do +29 the A12 (29 han moi); SUA 31/12 v331: bo cu 2301->2305 the, 2297->2301 tu rieng (+4 the moi diem 5); E4 HSK6 cu: 2.334 the, 2.330 tu rieng (3 cap da am co y trong khoi cu: 涨 zhǎng/zhàng, 冲 chōng/chòng, 蒙 méng/mēng — moi cap 2 the chung 1 han; 当 dāng o khoi moi (NEW_TOPICS) nen khong tinh o day; SUA 23/11 v243: +42 the / +41 tu rieng; SUA 21/11 v227)", uniq(oldCards).size === 2330 && oldCards.length === 2334,
  "rieng=" + uniq(oldCards).size + " the=" + oldCards.length);
check("SUA 31/12 v332: tu rieng 2683->2713 do +30 the moi A12 (HSK6); SUA 31/12 v331: the 2684->2688, tu rieng 2679->2683 (+4 the moi diem 5); E5 HSK6 tong: 2.688 the, 2.683 tu rieng (4 cap da am co y: 涨 zhǎng/zhàng, 冲 chōng/chòng, 当 dāng/dàng, 蒙 méng/mēng — moi cap 2 the chung 1 han; SUA 23/11 v243: +65 the / +64 tu rieng; SUA 21/11 v227: +7 the da am HSK6, +3 tu rieng)", uniq(all6).size === 2713 && all6.length === 2718,
  "rieng=" + uniq(all6).size + " the=" + all6.length);
check("SUA 31/12 v332: khoi D 219->220 do +1 the A12 白头偕老 vao bo Thanh ngu kinh dien (1); E6 Khoi D: 220 the / 220 tu rieng (SUA 23/11 v243: +19 the GF moi vao 4 bo D — Y tế và sức khỏe cộng đồng +10, Pháp luật và tư pháp +2, Giáo dục và nghiên cứu học thuật +4, Cảm xúc và tâm lý nâng cao +3; truoc: 200 the / 200 tu rieng)", dCards.length === 220 && uniq(dCards).size === 220,
  "the=" + dCards.length + " rieng=" + uniq(dCards).size);
const crossOldD = oldCards.filter(function (c) { return uniq(dCards).has(c.han); });
check("E7 Khong trung giua khoi cu va khoi D", crossOldD.length === 0, "trung=" + crossOldD.length);
check("E8 Khong bo HSK6 cu nao rong sau dedup", hsk6old.every(function (s) { return (s.cards || []).length > 0; }),
  "bo nho nhat=" + Math.min.apply(null, hsk6old.map(function (s) { return (s.cards || []).length; })));
const REQ = ["han", "pinyin", "vi", "col", "ex", "exv"];
const missing = all6.filter(function (c) { return REQ.some(function (f) { return !c[f] || String(c[f]).trim() === ""; }); });
check("E9 Moi the HSK6 du 6 truong (han/pinyin/vi/col/ex/exv)", missing.length === 0,
  "thieu=" + missing.length + " " + JSON.stringify(missing.slice(0, 3)));
const exNoHan = all6.filter(function (c) { return (c.ex || "").indexOf(c.han) === -1; });
check("E10 Moi the HSK6 co ex chua dung chu Han cua the", exNoHan.length === 0,
  "vi pham=" + exNoHan.length + " " + JSON.stringify(exNoHan.slice(0, 3)));
const V243_ADDED_BY_TOPIC = {"HSK6 — Chính trị và quốc tế": 2, "HSK6 — Khoa học và công nghệ": 2, "HSK6 — Xã hội và dân sinh": 3, "HSK6 — Văn hóa và nghệ thuật": 1, "HSK6 — Tài chính ngân hàng và tín dụng": 4, "HSK6 — Y tế công cộng và phòng dịch": 1, "HSK6 — Giao thông đô thị và quy hoạch": 4, "HSK6 — Du lịch bền vững": 2, "HSK6 — Quản trị nhân sự và văn hóa doanh nghiệp": 3, "HSK6 — Triết học hiện đại và tư duy phản biện": 1, "HSK6 — Tâm lý học và hành vi": 1, "HSK6 — Thể thao chuyên nghiệp và huấn luyện": 2, "HSK6 — Logistics và vận tải hàng hóa": 2, "HSK6 — Tâm lý xã hội và hành vi tập thể": 1, "HSK6 — Từ hư và liên từ": 2, "HSK6 — Phó từ và trạng từ": 1, "HSK6 — Động từ giao tiếp và nhận thức": 1, "HSK6 — Động từ cảm xúc và quan hệ": 1, "HSK6 — Tính từ mô tả 1": 1, "HSK6 — Xã hội và tổ chức": 1, "HSK6 — Thể thao và giải trí": 1, "HSK6 — Ăn uống và đời sống": 3, "HSK6 — Công việc và kinh tế": 1, "HSK6 — Danh từ trừu tượng": 1}; /* SUA 31/12 v331: 4 the moi diem 5 (khong co gfl) chen vao duoi 2 bo cu — Lich su va van minh +3, Giao duc dai hoc va nghien cuu +1; dem vao do dai duoi nhung loai khoi so thu tu (nhu the GF v243 o tren). */
const V331_ADDED_BY_TOPIC = {"HSK6 — Lịch sử và văn minh": 3, "HSK6 — Giáo dục đại học và nghiên cứu": 1};
const V332_ADDED_BY_TOPIC = {"HSK6 — Kinh tế và chính sách": 1, "HSK6 — Văn học và ngôn ngữ": 2, "HSK6 — Khoa học và khám phá": 2, "HSK6 — Lịch sử và văn hóa": 1, "HSK6 — Sinh học và môi trường": 2, "HSK6 — Khoa học và công nghệ": 1, "HSK6 — Xã hội và dân sinh": 1, "HSK6 — Giáo dục đại học và nghiên cứu": 2, "HSK6 — Môi trường và tài nguyên": 1, "HSK6 — Tài nguyên nước và an ninh lương thực": 2, "HSK6 — Truyền thông số và mạng xã hội": 3, "HSK6 — Giao thông đô thị và quy hoạch": 1, "HSK6 — Du lịch bền vững": 4, "HSK6 — Khoa học vũ trụ và khám phá": 1, "HSK6 — Thể thao chuyên nghiệp và huấn luyện": 1, "HSK6 — Kiến trúc và không gian sống": 3, "HSK6 — Bảo hiểm và quản lý rủi ro cá nhân": 1}; /* SUA 31/12 v332: +29 the A12 vao 17 bo cu, do bang probe E11 (tail - want) */
const V331_ADDED_HAN = new Set(["制瓷", "陶工", "瓷土", "贵校"]);
const V332_ADDED_HAN = new Set(["妨碍", "悼词", "逝者", "地幔", "世界屋脊", "烽火台", "银杏", "禁渔", "易燃", "事务", "专科", "医科大学", "均匀", "农作物", "浇花", "链接", "删除", "署", "窄", "奇松", "痕迹", "篝火", "干粮", "月壤", "雄鹰", "村寨", "长廊", "胡同", "参保"]); /* SUA 31/12 v332: 29 han A12 o bo cu (xem V332_ADDED_BY_TOPIC) */
/* SUA 23/11 v243: so the GF moi them vao tung bo cu HSK6 (do that so voi ban pre-v243) */
// Doi chieu tung bo cu voi file da giao hsk6_deduped_sets.json (SUA v214 dot 3:
// (b) noi 340 the vao CUOI cards cua 58 bo cu nen phan dedup phai la TIEN TO
// dung cua bo hien tai, phan duoi phai khop dung the moi cua (b) theo topic.)
/* SUA 05/12 v284 L14: gop vi the trung lap (185 the o phan dedup + 3 the o duoi) — vi cu (trong file giao) co the da gop thanh vi moi o runtime; chuan hoa vi theo bang L14 (l14_edits.json) truoc khi so, de check van bat duoc moi doi khac ngoai L14. */
const L14_VI = {};
JSON.parse(fs.readFileSync(path.join(BASE, "scratch-fix20261202", "v284", "l14_edits.json"), "utf8")).edits.forEach(function (e) { if (e.track === "ZH") L14_VI[e.word + "\0" + e.oldVi] = e.newVi; });
function l14norm(card) { const nv = card && L14_VI[card.han + "\0" + card.vi]; return nv ? Object.assign({}, card, { vi: nv }) : card; }
const expected = JSON.parse(fs.readFileSync(path.join(BASE, "hsk6_deduped_sets.json"), "utf8"));
const added500 = JSON.parse(fs.readFileSync(path.join(BASE, "hsk6_500_cards.json"), "utf8"));
const added190 = JSON.parse(fs.readFileSync(path.join(BASE, "hsk6_190_cards.json"), "utf8")); // SUA v215 (a)
const FIELDS5 = ["pinyin", "vi", "col", "ex", "exv"];
/* SUA 07/12 v286: E11 chap nhan cac thay doi da duyet o 4b (bang chung probe_v214e: 19 diff o 5 bo) — (1) pinyin noi lien S3-C (got = exp bo khoang trang); (2) vi rut gon gloss lap L14 theo G5-C S3-01 (got ngan hon want + moi tu trong got deu co trong want); (3) ex bo dem ，值得思考 (B4a S2-13, fix_G4_ZH). */
function pyJoined214e(got, exp) { return typeof got === "string" && typeof exp === "string" && got === exp.replace(/\s+/g, ""); }
function viCondensed214e(got, want) {
  if (typeof got !== "string" || typeof want !== "string") return false;
  if (got.length >= want.length) return false;
  var wset = {};
  (want.toLowerCase().match(/[a-zà-ỹ0-9]+/g) || []).forEach(function (w) { wset[w] = 1; });
  return (got.toLowerCase().match(/[a-zà-ỹ0-9]+/g) || []).every(function (w) { return wset[w]; });
}
function fieldOk214e(f, got, want) {
  if (got === want) return true;
  if (f === "pinyin") return pyJoined214e(got, want);
  if (f === "vi") return viCondensed214e(got, want);
  if (f === "ex") return typeof got === "string" && typeof want === "string" && want.replace("，值得思考", "") === got;
  return false;
}
/* SUA 07/12 v286: 23 gia tri sua cu the o 4b (probe_v214e5: 119 use + 23 gia tri) — B4a S2: 基因 exv (S2-25), 合作 exv (S2-30), 军队 col (S2-31), 探测 exv (S2-33), 博物馆 exv (S1-04), 行为艺术 exv (S2-45), 停火 exv (S2-46), 谈判代表 vi/col/ex/exv (S2-50), 奖学金 exv (S2-60), 校园 exv (S2-61), 手术 exv (S2-62), 治疗 exv (S2-63), 急诊 exv (S2-64), 处方 ex/exv (S2-65), 阅读 ex/exv (S2-66); read_B9 D: 仲裁 vi, 邻里 vi, 急诊 vi; duoi: 便 vi/ex/exv + 端午节 exv (v214b B9, read_B4a S3-08/S3-10), 4 col fix_G5_C:39 (col==han -> cum tu dung that: 一带一路/机器学习/深度学习/数字货币). */
const E11_FIX = {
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
  "想不到:pinyin": "xiǎngbudào",
  "想不到:vi": "không ngờ (thanh nhẹ)",
  "最后一公里:pinyin": "zuìhòuyìgōnglǐ",
  "儒家:pinyin": "Rújiā",
  "道家:pinyin": "Dàojiā",
  "一带一路:pinyin": "Yídàiyílù",
  "区域一体化:pinyin": "qūyù yìtǐhuà",
  "经济一体化:pinyin": "jīngjì yìtǐhuà",
  "条例草案:pinyin": "tiáolì cǎo'àn",
  "沟通障碍:pinyin": "gōutōng zhàng'ài"
}; /* SUA 01/01 v336 GA-fix: +8 pinyin theo quy uoc moi fix-zh v2 (最后一公里/儒家/道家/一带一路/区域一体化/经济一体化/条例草案/沟通障碍) */ /* SUA 25/12 v318 GA-fix: +想不到 pinyin xiǎngbùdào->xiǎngbudào + vi "(thanh nhẹ)" theo GF 0025-2021 (audit neutralDiff: 不 thanh nhẹ; the them #9 o bo "Triết học và tư tưởng (2)", doi chieu voi hsk6_500_cards.json) */
function useSpiral214e(got, want) {
  if (typeof got !== "string") return false;
  if (!got.startsWith("Ôn xoắn ốc: đã học ở bộ ")) return false;
  if (want === undefined || want === null) return true;
  return got === want + " Ôn xoắn ốc: đã học ở bộ " + got.split("Ôn xoắn ốc: đã học ở bộ ")[1];
}
/* SUA 09/12 v287 F-C L14: chap nhan ghi chu "Phân biệt: " append vao `use` (E11: 59 the — 56 note-only + 2 vi rut gon + 1 pinyin noi, deu da duoc test chap nhan tru rule `use`) — chi khi use goc khong co "Phân biệt: " (tien le normL14Use test_v211 D12i-a); neu use goc da co ghi chu thi so khop tuyet doi, khong strip. */
function useL14_214e(got, want) {
  if (typeof got !== "string") return false;
  if (want === undefined || want === null || want === "") return got.indexOf("Phân biệt: ") === 0;
  if (want.indexOf("Phân biệt: ") >= 0) return false;
  return got.indexOf(want + " Phân biệt: ") === 0;
}
/* SUA 14/12 v301: + V301_FIX_ZH (v301_fix_zh.json — cung bang nhu E10 test_v216_dedup: 382 gia tri use/err cua 191 the WR-ZH o HSK6 goc, doi chieu multiset text voi wr_zh_all.json 382/382; E11 chi lech 5 the trong so nay: 采购/外包/最后一公里/准时制/逆向物流, bo Logistics 4) — chi chap nhan lech use/err dung gia tri bang theo han, cac truong khac van so khop tuyet doi. */
const V301_FIX_ZH = JSON.parse(fs.readFileSync(path.join(BASE, "v301_fix_zh.json"), "utf8"));
function useV301FixZh214e(han, f, v) { const t = V301_FIX_ZH[han + ":" + f]; return t !== undefined && t === v; }
/* SUA 24/12 v316: + V316_FIX_ZH (v316_fix_zh.json, cung bang E10 test_v216_dedup — 2.012 gia tri use/err cua 1.095 the WR-ZH v316 trong pham vi E11, doi chieu danh tinh the voi edits_wr_zh.jsonl 2012/2012, 0 mo ho, 0 lech gia tri; tap con cua 3.714 gia tri E10) — chi chap nhan lech use/err dung gia tri bang theo han, cac truong khac van so khop tuyet doi. */
const V316_FIX_ZH = JSON.parse(fs.readFileSync(path.join(BASE, "v316_fix_zh.json"), "utf8"));
function useV316FixZh214e(han, f, v) { const t = V316_FIX_ZH[han + ":" + f]; return t !== undefined && t === v; }
/* SUA 25/12 v317 GĐ2 B-S2-01/B-S3-05: + V317_FIX_ZH (v317_fix_zh.json, cung bang E10 test_v216_dedup — 98 gia tri use GĐ2 trong pham vi E11, doi chieu danh tinh the voi dump E11 98/98, 0 err diff; tap con cua 103 gia tri E10) — chi chap nhan lech use/err dung gia tri bang theo han, cac truong khac van so khop tuyet doi. */
const V317_FIX_ZH = JSON.parse(fs.readFileSync(path.join(BASE, "v317_fix_zh.json"), "utf8"));
function useV317FixZh214e(han, f, v) { const t = V317_FIX_ZH[han + ":" + f]; return t !== undefined && t === v; }
function sameCard214e(got, want) {
  if (!got || !want) return false;
  if (got.han !== want.han) return false;
  var keys = {};
  Object.keys(got).forEach(function (k) { keys[k] = 1; });
  Object.keys(want).forEach(function (k) { keys[k] = 1; });
  return Object.keys(keys).every(function (k) {
    if (k === "use") return got[k] === want[k] || useSpiral214e(got[k], want[k]) || useL14_214e(got[k], want[k]) || useV301FixZh214e(got.han, "use", got[k]) || useV316FixZh214e(got.han, "use", got[k]) || useV317FixZh214e(got.han, "use", got[k]);
    if (k === "err") return got[k] === want[k] || useV301FixZh214e(got.han, "err", got[k]) || useV316FixZh214e(got.han, "err", got[k]) || useV317FixZh214e(got.han, "err", got[k]); /* SUA 14/12 v301 WR-ZH: err dung gia tri writer */
    if (FIELDS5.indexOf(k) >= 0) return E11_FIX[got.han + ":" + k] === got[k] || fieldOk214e(k, got[k], want[k]);
    return JSON.stringify(got[k]) === JSON.stringify(want[k]);
  });
}
let setMismatch = [];
expected.forEach(function (exp) {
  const got = hsk6old.filter(function (s) { return s.topic === exp.topic; })[0];
  if (!got) { setMismatch.push(exp.topic + ": khong thay bo"); return; }
  const gotCards = got.cards || [];
  const gotHan = gotCards.map(function (c) { return c.han; });
  const expHan = exp.cards.map(function (c) { return c.han; });
  if (JSON.stringify(gotHan.slice(0, expHan.length)) !== JSON.stringify(expHan)) setMismatch.push(exp.topic + ": phan dedup khong phai tien to");
  exp.cards.forEach(function (ec, ei) { if (!sameCard214e(gotCards[ei], l14norm(ec))) setMismatch.push(exp.topic + ": noi dung the dedup khac (" + (gotCards[ei] && gotCards[ei].han) + ")"); }); /* SUA 07/12 v286: so tung the theo quy tac 4b (pinyin noi / vi rut gon / ex bo dem) thay vi so JSON tuyet doi */
  const tail = gotCards.slice(exp.cards.length);
  const wantTail = added500.filter(function (c) { return c.topic === exp.topic; });
  // SUA v215 (a): duoi gom 340 the (b) + 190 the (a) noi tiep sau (cung thu tu file giao).
  const wantTail190 = added190.filter(function (c) { return c.topic === exp.topic; });
  /* SUA 23/11 v243: the GF moi (co gfl) chen vao duoi — co bo chen GIUA khoi (b) va (a) (vd 'Triết học…': 理智 gfl 6 nam sau 2 the (b), truoc 14 the (a)) — nen loc the gfl khoi duoi truoc khi so, dong thoi kiem dung so the GF moi theo bang duoi day (do that so voi ban pre-v243, 24 bo cu, tong +42 the). */
  const tailNoGfl = tail.filter(function (c) { return c.gfl === undefined && !V331_ADDED_HAN.has(c.han) && !V332_ADDED_HAN.has(c.han); }); /* SUA 31/12 v332: loai them 29 the A12 khoi so thu tu duoi; SUA 31/12 v331: loai 4 the moi diem 5 khoi so thu tu duoi */
  if (tail.length !== wantTail.length + wantTail190.length + (V243_ADDED_BY_TOPIC[exp.topic] || 0) + (V331_ADDED_BY_TOPIC[exp.topic] || 0) + (V332_ADDED_BY_TOPIC[exp.topic] || 0)) { setMismatch.push(exp.topic + ": duoi them " + tail.length + " the, mong " + (wantTail.length + wantTail190.length + (V243_ADDED_BY_TOPIC[exp.topic] || 0) + (V331_ADDED_BY_TOPIC[exp.topic] || 0))); return; }
  tailNoGfl.forEach(function (c, i) {
    const want = l14norm(i < wantTail.length ? wantTail[i] : wantTail190[i - wantTail.length]);
    if (c.han !== want.han || FIELDS5.some(function (f) { return E11_FIX[c.han + ":" + f] !== c[f] && !fieldOk214e(f, c[f], want[f]); })) setMismatch.push(exp.topic + ": the them #" + i + " khac (" + c.han + ")");
  }); /* SUA 07/12 v286: duoi cung so theo quy tac 4b */
});
check("E11 Tung bo cu: phan dedup khop dung hsk6_deduped_sets.json (tien to) + duoi khop dung 340 the (b) + 190 the (a) v215 + the GF moi v243 (SUA 05/12 v284 L14: 185 the dedup + 3 the duoi gop vi, chuan hoa vi theo l14_edits.json; SUA 23/11 v243; SUA 07/12 v286: +19 diff 4b da duyet — 12 pinyin noi S3-C, 5 vi rut gon S3-01, 2 ex bo dem S2-13; +119 use 'On xoan oc' v231 + 23 gia tri sua cu the B4a S2 / read_B9 D) (SUA 09/12 v287 F-C L14: +59 the gan ghi chu \"Phân biệt: \" vao use — 56 note-only + 2 vi rut gon (签约, 签字) + 1 pinyin noi (同行评审), chap nhan qua useL14_214e); SUA 14/12 v301 WR-ZH: + V301_FIX_ZH chap nhan 5 the chi doi use/err dung gia tri writer jsonl (采购/外包/最后一公里/准时制/逆向物流; SUA 24/12 v316: + V316_FIX_ZH chap nhan 2.012 gia tri use/err cua 1.095 the WR-ZH v316 (doi chieu danh tinh the 2012/2012); SUA 25/12 v317 GĐ2: + V317_FIX_ZH chap nhan 98 gia tri use GĐ2 (doi chieu dump E11 98/98); SUA 25/12 v318 GA-fix: + E11_FIX 想不到 pinyin xiǎngbudào + vi 'không ngờ (thanh nhẹ)' theo GF 0025-2021; SUA 01/01 v336 GA-fix: +8 pinyin E11_FIX (最后一公里/儒家/道家/一带一路/区域一体化/经济一体化/条例草案/沟通障碍) theo quy uoc moi fix-zh v2)", setMismatch.length === 0,
  setMismatch.slice(0, 5).join(" | "));
// Quy tac gop vi: 56 nhom co vi khac nhau -> 56 the gop co vi chua "; ".
// Cong 1 the don goc da co "; " trong nghia (镜头 bo#222: "ống kính; cảnh quay") -> 57 goc.
// Khoi D (200 the) co 63 the vi chua "; "; (b) them 218 the moi co vi chua "; "
// -> tong tren toan HSK6 = 57 + 63 + 218 = 338 (do dem thuc te tren nhap cuoi).
// SUA v215 (a): (a) them 124 the moi co vi chua "; " -> tong 57 + 63 + 218 + 124 = 462.
// SUA 19/11 v224: v224 them 201 the moi co vi chua "; " -> tong 462 + 201 = 663.
const viMerged = all6.filter(function (c) { return (c.vi || "").indexOf("; ") !== -1; });
const mergeLog = JSON.parse(fs.readFileSync(path.join(BASE, "hsk6_merge_log.json"), "utf8"));
const mergedHans = new Set(mergeLog.filter(function (m) { return m.viMerged; }).map(function (m) { return m.han; }));
mergedHans.add("镜头");
const mergedSet = new Set(viMerged.map(function (c) { return c.han; }));
const missingHans = [...mergedHans].filter(function (h) { return !mergedSet.has(h); });
const origStillThere = missingHans.length === 0; /* SUA 05/12 v284 L14: 2 the gop ve dang khong con '; ' (公正 "công bằng; công bằng, chính trực" -> "công bằng, chính trực"; 课程 "khóa học; môn học" -> "khóa học, môn học") nen origStillThere=false la dung moi — kiem missingHans dung 2 the nay o E12 duoi. */
const fiveHundredHans = new Set(added500.map(function (c) { return c.han; }));
const newSemi = viMerged.filter(function (c) { return fiveHundredHans.has(c.han); }).length;
const dHans = new Set(dCards.map(function (c) { return c.han; }));
const dSemi = viMerged.filter(function (c) { return dHans.has(c.han); }).length;
check("SUA 31/12 v331: 835->838 (+3 the moi co '; ' trong vi: 制瓷/陶工/瓷土; 贵校 khong co); E12 Dung 838 the co vi chua '; ' (SUA 07/12 v286: 860->835 do G5-C S3-01 rut gon 23 vi AppA trong HSK6 + 公正/课程 ve dang khong '; ' — tong -25; +3 the moi co '; ' la 便/好不容易; missingHans 2->5; newSemi 223->224 do 便/好不容易; dSemi 67->65) (693 cu + 167 gop vi L14 v284; trong do khoi D 66->67, the moi (b) 222->223, (a) 124 giu nguyen, v224 201->215; 2 the goc 公正/课程 gop ve dang khong con '; ' nen missingHans dung 2 the nay) (SUA 05/12 v284 L14; SUA 23/11 v243: 670 -> 693; SUA 21/11 v227: 663 -> 670)", viMerged.length === 838 && JSON.stringify(missingHans.sort()) === JSON.stringify(["伦理", "公正", "制裁", "死亡率", "课程"]) && newSemi === 224 && dSemi === 65,
  "thuc te=" + viMerged.length + " thieu=" + JSON.stringify(missingHans) + " moi=" + newSemi + " D=" + dSemi);
// Danh sach tu rieng sau dedup (1.470 dong) van la tap con dung cua kho HSK6 cuoi:
// moi tu trong file deu co trong kho, kho co 2.611 tu rieng, 690 tu moi (500 (b) + 190 (a) v215) la
// dung phan bu (khong tu nao trong file 1.470).
const wordList = fs.readFileSync(path.join(BASE, "hsk6_unique_words.txt"), "utf8").trim().split("\n");
const wordSet = new Set(wordList);
const all6Set = uniq(all6);
const newNotInList = added500.filter(function (c) { return !wordSet.has(c.han); }).length;
const newNotInList190 = added190.filter(function (c) { return !wordSet.has(c.han); }).length; // SUA v215 (a)
check("SUA 31/12 v331: kho tu rieng 2679->2683 (+4 the moi diem 5); E13 hsk6_unique_words.txt: 1.470 dong, khong trung, deu co trong kho; kho 2.683 tu rieng, 690 tu moi (500 (b) + 190 (a) v215) nam ngoai file (SUA 23/11 v243: kho 2614 -> 2678 tu rieng;; SUA 30/12 v328: +1 the 暴发 vao bo Y tế 3; SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the)",
  wordList.length === 1470 && wordSet.size === 1470 && [...wordSet].every(function (h) { return all6Set.has(h); })
  && all6Set.size === 2713 && newNotInList === 500 && newNotInList190 === 190,
  "dong=" + wordList.length + " rieng=" + wordSet.size + " kho-rieng=" + all6Set.size + " moi-ngoai-file=" + newNotInList + " moi190-ngoai-file=" + newNotInList190); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v224: kho tu rieng HSK6 2160 -> 2611 (+451 the HSK6 moi) */

console.log("\nTONG v214-e: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
