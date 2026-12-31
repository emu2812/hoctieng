/* Probe v216 (1b) — kiem chung khoi phuc 71 cum NEWCOL (expand19) sau dedup HSK1-5.
   Chay trong thu muc lam viec (ban sao): NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v216_restore_newcol.js
   (mac dinh BASE = thu muc chua probe; can co config.js, content.js,
   content-new.js, content-new.js.pre-restore, index.html, g71_*.js.)
   Kiem tren ban sao DA AP snippet_v216_restore_newcol.py (71 lan sua col).
   Khong sua file goc. Khong day live.
   Goc doi chieu: NEWCOL_HAN (172) + KEEPCOL_HAN (12) trich tu test_expand19_hsk.js
   (chi doc) luc chay; bang RESTORED (71) sinh tu edits.json. */
const fs = require("fs");
const { batchPortions, portionOf, oldSetOfCard } = require("./scratch-v230/batch230.js"); /* SUA 21/11 v230: lay batch theo phan the cua bo CU */
const path = require("path");
const vm = require("vm");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || __dirname;
const CN = process.env.PROBE_CN || BASE + "/content-new.js";
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(CN, "utf8");
const preSrc = fs.readFileSync(BASE + "/content-new.js.pre-restore", "utf8");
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

// ---- Du lieu goc (trich tu test_expand19_hsk.js, khong sua) ----
const testSrc = fs.readFileSync("/home/hatch/workspace/ielts-rebuild/test_expand19_hsk.js", "utf8");
function extractMap(name) {
  const m = testSrc.match(new RegExp("const " + name + " = \\{([\\s\\S]*?)\\n\\};"));
  if (!m) throw new Error("no map " + name);
  const sb = {}; vm.createContext(sb);
  vm.runInContext("var M={" + m[1] + "};", sb);
  return sb.M;
}
const NEWCOL_HAN = extractMap("NEWCOL_HAN");
const KEEPCOL_HAN = extractMap("KEEPCOL_HAN");
// 71 lan khoi phuc: [nhom, han, topic bo giu, hsk bo giu, col cu, col moi, setIdx bo giu] (tu edits.json)
const RESTORED = [
  ["C", "疾病", "HSK5 — Sức khỏe và y tế", "HSK5", "疾病预防", "常见疾病", 96],
  ["C", "治疗", "HSK5 — Sức khỏe và y tế", "HSK5", "及时治疗", "积极治疗", 96],
  ["C", "药物", "HSK5 — Sức khỏe và y tế", "HSK5", "药物治疗", "药物过敏", 96],
  ["C", "手术", "HSK5 — Sức khỏe và y tế", "HSK5", "手术成功", "手术风险", 96],
  ["C", "医生", "HSK5 — Sức khỏe và y tế", "HSK5", "家庭医生", "找医生", 96],
  ["C", "医院", "HSK5 — Sức khỏe và y tế", "HSK5", "社区医院", "医院设备", 96],
  ["C", "预防", "HSK5 — Sức khỏe và y tế", "HSK5", "预防为主", "预防方法", 96],
  ["C", "康复", "HSK5 — Sức khỏe và y tế", "HSK5", "康复过程", "康复治疗", 96],
  ["C", "营养", "HSK5 — Sức khỏe và y tế", "HSK5", "营养不错", "营养不良", 96],
  ["C", "锻炼", "HSK5 — Thể dục và sức khỏe cộng đồng", "HSK5", "锻炼一下身体", "锻炼意志", 143],
  ["B", "休息", "HSK5 — Y tế và sức khỏe", "HSK5", "休息一会儿", "休息充足", 161],
  ["C", "睡眠", "HSK5 — Sức khỏe và y tế", "HSK5", "睡眠不好", "睡眠习惯", 96],
  ["C", "血压", "HSK5 — Bệnh viện và điều trị", "HSK5", "测量血压", "血压偏低", 108],
  ["C", "疫苗", "HSK5 — Bệnh viện và điều trị", "HSK5", "疫苗接种", "疫苗接种率", 108],
  ["C", "科学", "HSK5 — Khoa học và môi trường", "HSK5", "科学技术", "科学精神", 58],
  ["C", "发明", "HSK5 — Khoa học và môi trường", "HSK5", "伟大发明", "重要发明", 58],
  ["C", "发现", "HSK5 — Khoa học và môi trường", "HSK5", "重大发现", "发现规律", 58],
  ["C", "实验", "HSK5 — Khoa học và môi trường", "HSK5", "实验结果", "实验成功", 58],
  ["C", "软件", "HSK5 — Khoa học và môi trường", "HSK5", "软件开发", "软件更新", 58],
  ["C", "硬件", "HSK5 — Khoa học và môi trường", "HSK5", "硬件设备", "硬件升级", 58],
  ["C", "安全", "HSK5 — Xã hội và pháp luật", "HSK5", "食品安全问题", "安全意识", 94],
  ["B", "智能", "HSK5 — Khoa học và công nghệ (2)", "HSK5", "智能交通", "智能系统", 162],
  ["C", "交通", "HSK5 — Giao thông và thành phố", "HSK5", "交通情况", "交通便利", 126],
  ["C", "地铁", "HSK5 — Giao thông và thành phố", "HSK5", "地铁二号线", "地铁开通", 126],
  ["C", "出租车", "HSK5 — Giao thông và thành phố", "HSK5", "出租车票", "坐上出租车", 126],
  ["C", "旅行", "HSK5 — Du lịch và văn hóa địa phương", "HSK5", "旅行安排", "旅行社", 144],
  ["C", "游客", "HSK5 — Du lịch và văn hóa địa phương", "HSK5", "游客很多", "游客中心", 144],
  ["C", "景点", "HSK5 — Du lịch và văn hóa địa phương", "HSK5", "景点很多", "景点开放", 144],
  ["C", "门票", "HSK5 — Du lịch và văn hóa địa phương", "HSK5", "门票多少钱", "门票免费", 144],
  ["C", "预订", "HSK5 — Du lịch và văn hóa địa phương", "HSK5", "预订酒店", "预订机票", 144],
  ["C", "行李", "HSK5 — Du lịch và văn hóa địa phương", "HSK5", "行李准备", "行李超重", 144],
  ["C", "海关", "Logistics 3 — Vận chuyển và giao nhận", "HSK5", "海关检查", "海关人员", 2],
  ["B", "换乘", "HSK5 — Giao thông và du lịch", "HSK5", "换乘方便", "换乘公交", 163],
  ["C", "工资", "HSK5 — Xã hội và công việc", "HSK5", "按月发工资", "工资收入", 55],
  ["C", "面试", "HSK5 — Giáo dục nghề nghiệp", "HSK5", "面试通过", "面试结果", 110],
  ["C", "招聘", "HSK5 — Giáo dục nghề nghiệp", "HSK5", "正在招聘两名店员", "招聘广告", 110],
  ["C", "辞职", "HSK5 — Giáo dục nghề nghiệp", "HSK5", "写辞职信", "辞职原因", 110],
  ["C", "升职", "HSK5 — Công việc và xã hội", "HSK5", "获得升职", "升职空间", 50],
  ["B", "加班", "HSK5 — Nghề nghiệp và công việc", "HSK5", "加班到半夜", "加班加点", 164],
  ["C", "报告", "Y tế 2 — Xét nghiệm và chẩn đoán hình ảnh", "HSK5", "检查报告", "年度报告", 5],
  ["C", "合作", "HSK5 — Xã hội và công việc", "HSK5", "合作伙伴", "合作协议", 55],
  ["B", "帮助", "HSK5 — Gia đình và xã hội", "HSK5", "帮助新同事", "帮助很大", 165],
  ["B", "支持", "HSK5 — Gia đình và xã hội", "HSK5", "得到支持", "大力支持", 165],
  ["C", "信任", "HSK5 — Tâm lý và cảm xúc", "HSK5", "彼此信任", "信任危机", 56],
  ["C", "尊重", "HSK5 — Tâm lý và cảm xúc", "HSK5", "互相尊重", "尊重他人", 56],
  ["C", "运动", "HSK5 — Sức khỏe và y tế", "HSK5", "运动对身体好", "运动会", 96],
  ["B", "比赛", "HSK5 — Thể thao và giải trí", "HSK5", "比赛结果", "比赛开始", 166],
  ["C", "冠军", "HSK5 — Thể thao và thi đấu", "HSK5", "冠军奖杯", "冠军队", 127],
  ["C", "裁判", "HSK5 — Thể thao và thi đấu", "HSK5", "裁判判罚", "裁判员", 127],
  ["B", "胜利", "HSK5 — Thể thao và giải trí", "HSK5", "获得胜利", "胜利在望", 166],
  ["C", "健身", "HSK5 — Thể dục và sức khỏe cộng đồng", "HSK5", "健身运动", "健身器材", 143],
  ["C", "跑步", "HSK5 — Thể dục và sức khỏe cộng đồng", "HSK5", "跑步半小时", "跑步机", 143],
  ["C", "游泳", "HSK5 — Thể dục và sức khỏe cộng đồng", "HSK5", "游泳课程", "游泳馆", 143],
  ["C", "电影", "HSK5 — Văn hóa và nghệ thuật", "HSK5", "电影院", "电影票", 57],
  ["C", "奖牌", "HSK5 — Thể thao và thi đấu", "HSK5", "获得奖牌", "奖牌榜", 127],
  ["C", "夏天", "HSK4 — Thời tiết và mùa", "HSK4", "夏天游泳", "夏天到了", 120],
  ["C", "冬天", "HSK4 — Thời tiết và mùa", "HSK4", "冬天雪景", "冬天到了", 120],
  ["C", "晴天", "HSK4 — Thời tiết và du lịch", "HSK4", "晴天出门", "大晴天", 152],
  ["C", "炎热", "HSK4 — Thời tiết và du lịch", "HSK4", "炎热夏天", "炎热难耐", 152],
  ["C", "凉快", "HSK4 — Thời tiết và mùa", "HSK4", "凉快天气", "凉快一下", 120],
  ["C", "潮湿", "HSK4 — Thời tiết và mùa", "HSK4", "潮湿天气", "潮湿闷热", 120],
  ["C", "干燥", "HSK4 — Thời tiết và mùa", "HSK4", "干燥气候", "干燥季节", 120],
  ["C", "彩虹", "HSK4 — Thời tiết và du lịch", "HSK4", "雨后彩虹", "彩虹桥", 152],
  ["C", "水果", "HSK5 — Nông nghiệp và thực phẩm", "HSK5", "水果新鲜", "水果沙拉", 141],
  ["C", "课堂", "HSK4 — Văn hóa và giáo dục", "HSK4", "课堂讨论", "课堂作业", 48],
  ["C", "作业", "HSK5 — Giáo dục trực tuyến", "HSK5", "交作业", "作业本", 181],
  ["C", "成绩", "HSK4 — Văn hóa và giáo dục", "HSK4", "取得好成绩", "成绩单", 48],
  ["C", "图书馆", "HSK5 — Văn hóa và nghệ thuật", "HSK5", "社区图书馆", "图书馆借书", 57],
  ["C", "超市", "HSK4 — Giao thông và thành phố", "HSK4", "超市购物", "大超市", 105],
  ["C", "发票", "HSK5 — Thuế và tài chính cá nhân", "HSK5", "要发票", "索要发票", 139],
  ["C", "质量", "HSK5 — Xã hội và công việc", "HSK5", "保证质量", "质量保证", 55],
];

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;\n" + g71Src + "\n;window.__CONTENT = (typeof CONTENT !== 'undefined' ? CONTENT : null);window.__ZH_STROKES = (typeof ZH_STROKES !== 'undefined' ? ZH_STROKES : null);");
const C = w.__CONTENT;
check("HARNESS eval xong, CONTENT co zhVocab", !!C && Array.isArray(C.zhVocab), "sets=" + (C && C.zhVocab && C.zhVocab.length));
const V = C.zhVocab;
const S = w.__ZH_STROKES;

function findCard(topic, han) {
  /* SUA 21/11 v230: tim theo topic CU cua bo (bo gop doi ten) — setIdx tra ve la chi so CU. */
  const out = [];
  for (let oi = 0; oi < 473; oi++) {
    const p = portionOf(V, oi);
    if (!p || p.topic !== topic) continue;
    (p.cards || []).forEach(function (c, ci) { if (c.han === han) out.push({ setIdx: oi, cardIdx: ci, card: c }); });
  }
  return out;
}
function countInText(src, col) {
  return src.split('col: "' + col + '"').length - 1 + src.split('"col": "' + col + '"').length - 1;
}

// R1: toan web du 172/172 cum NEWCOL dung.
{
  const byHan = {};
  V.forEach(function (s) { (s.cards || []).forEach(function (c) { (byHan[c.han] = byHan[c.han] || []).push(c); }); });
  const miss = Object.keys(NEWCOL_HAN).filter(function (han) {
    return !(byHan[han] || []).some(function (c) { return c.col === NEWCOL_HAN[han]; });
  });
  check("R1 Toan web 172/172 cum NEWCOL dung", miss.length === 0, "thieu: " + miss.join(","));
}
// R2: trong batch slice 155-171 co 58/172 (50 cu + 8 da sua; 63 the giu nam ngoai batch).
{
  const batch = batchPortions(V, 155, 171);
  const bByHan = {};
  batch.forEach(function (s) { (s.cards || []).forEach(function (c) { (bByHan[c.han] = bByHan[c.han] || []).push(c); }); });
  let ok = 0;
  Object.keys(NEWCOL_HAN).forEach(function (han) {
    if ((bByHan[han] || []).some(function (c) { return c.col === NEWCOL_HAN[han]; })) ok++;
  });
  check("R2 Trong batch 58/172 cum NEWCOL dung (50 + 8 da sua)", ok === 58, "got " + ok + "/172");
}
// R3: 0 han trong batch sai col.
{
  const batch = batchPortions(V, 155, 171);
  const bByHan = {};
  batch.forEach(function (s) { (s.cards || []).forEach(function (c) { (bByHan[c.han] = bByHan[c.han] || []).push(c); }); });
  const wrong = [];
  Object.keys(NEWCOL_HAN).forEach(function (han) {
    /* SUA 21/11 v231: bo qua the lap v231 (co khoa gfl) — the lap xoan oc mang cum tu
       thu hai hop le cho cung han (vd 旅行计划, 合作愉快), trong khi col NEWCOL cua
       han do van ton tai o bo khac ngoai batch (R1 PASS); luat 0-sai-col chi ap cho the cu. */
    const hits = (bByHan[han] || []).filter(function (c) { return !("gfl" in c); });
    if (hits.length && !hits.some(function (c) { return c.col === NEWCOL_HAN[han]; })) {
      wrong.push(han + "->" + hits.map(function (c) { return c.col; }).join("/"));
    }
  });
  check("R3 0 han trong batch sai col (SUA 21/11 v231: bo qua the lap co gfl)", wrong.length === 0, wrong.join(" | "));
}
// R4: 0 cum moi co tien to Dangdai.
{
  const bad = RESTORED.filter(function (r) { return (r[5] || "").indexOf("当代") === 0; });
  check("R4 0 cum moi co tien to Dangdai", bad.length === 0, bad.map(function (r) { return r[1] + "=" + r[5]; }).join(" | "));
}
// R5: cum moi nao cung chua han goc.
{
  const bad = RESTORED.filter(function (r) { return (r[5] || "").indexOf(r[1]) === -1; });
  check("R5 Cum moi nao cung chua han goc", bad.length === 0, bad.map(function (r) { return r[1] + "=" + r[5]; }).join(" | "));
}
// R6: 0 trung cum moi-vs-cu (cung han, doi chieu bo 0-154): moi cum (han, NEWCOL)
// chi xuat hien dung 1 lan tren toan web (tren dung the giu); khong the nao khac
// cung han o bo 0-154 mang col do (the giu nam ngoai 0-154 thi o 0-154 phai la 0).
{
  const bad = [];
  RESTORED.forEach(function (r) {
    const han = r[1], col = r[5], keeperSet = r[6];
    let n = 0; const others = [];
    V.forEach(function (s, si) {
      (s.cards || []).forEach(function (c, ci) {
        if (c.han === han && c.col === col) {
          n++;
          /* SUA 21/11 v230: so bo CU chua the (bo gop chua the cua ca bo nhan + donor). */
          const oi = oldSetOfCard(si, ci);
          if (oi <= 154 && oi !== keeperSet) others.push("s" + oi);
        }
      });
    });
    if (n !== 1) bad.push(han + ": (han,col) xuat hien " + n + " lan");
    else if (others.length) bad.push(han + ": trung o bo khac " + others.join(","));
  });
  check("R6 0 trung cum moi-vs-cu (cung han, doi chieu bo 0-154)", bad.length === 0, bad.join(" | "));
}
// R7: 13 cum tien to Dangdai + 12 KEEPCOL con nguyen.
{
  const ddAll = [];
  V.forEach(function (s) { (s.cards || []).forEach(function (c) { if ((c.col || "").indexOf("当代") === 0) ddAll.push(c.han + "=" + c.col); }); });
  const keepOk = Object.keys(KEEPCOL_HAN).every(function (han) {
    return ddAll.indexOf(han + "=" + KEEPCOL_HAN[han]) !== -1;
  });
  check("R7 Toan kho 14 cum tien to Dangdai, du 12 cum giu KEEPCOL (SUA 23/11 v243: 13 -> 14, them the GF moi 当代=当代社会，当代文学，当代青年 o bo#71, gfl 5)", ddAll.length === 14 && keepOk, ddAll.join(" | "));
}
// R8: ZH_STROKES 370 -> 439 (SUA 18/11 v219: +69 muc net HSK1 con thieu).
check("SUA 30/12 v328: 2120->3076 (+956 so do net); SUA 26/12 v320: 2115->2120 do +5 muc net S2-1/S2-3; R8 ZH_STROKES 2120 muc (SUA 18/11 v219: +69 muc net HSK1 con thieu; SUA 21/11 v229: 439 -> 2115, +1676 chu HSK2-6)", !!S && S.length === 3076, "got " + (S && S.length));
// R9: khong the nao bi them/bot — tong the khong doi.
{
  const tot = V.reduce(function (n, s) { return n + s.cards.length; }, 0);
  const batch = batchPortions(V, 155, 171);
  const btot = batch.reduce(function (n, s) { return n + s.cards.length; }, 0);
  check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); R9 Tong the 561 bo / 14346 the; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e); batch 16 bo / 271 the (SUA 23/11 v243: +842 the GF moi, 8802 -> 9644, batch 261 -> 272; SUA 21/11 v231: +266 the lap, batch 214 -> 261 the; SUA 18/11 v219: +14 bo / +280 the HSK1 moi; SUA 19/11 v220: +27 bo / +528 the HSK2 moi; SUA 19/11 v221: +34 bo / +675 the HSK3 moi; SUA 19/11 v223: +43 bo / +844 the HSK5 moi; SUA 19/11 v224: +23 bo / +451 the HSK6 moi); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: 9647->9649 (+2 the 一千/一万 o bo 19/281, ngoai batch 155-171 nen batch van 16 bo; btot do that 271 — ten cu ghi 272 tu v243, check chi assert tot + so bo batch nen so nay chua tung duoc bat)", V.length === 561 && tot === 14400 && batch.length === 16, /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v224: 444 -> 467 bo, 8045 -> 8496 the (+23 bo/451 the HSK6 moi); SUA 19/11 v223: 401 -> 444 bo, 7201 -> 8045 the (+43 bo/844 the HSK5 moi); SUA 19/11 v222: 364 -> 401 bo, 6479 -> 7201 the (+37 bo/722 the HSK4 moi) */ /* SUA 29/12 v327: HSK7 */
    V.length + "/" + tot + " batch=" + batch.length + "/" + btot);
}
// R10: 71 the khoi phuc mang dung col moi tai dung bo giu, du 6 truong, ex chua han.
{
  const bad = [];
  RESTORED.forEach(function (r) {
    const hits = findCard(r[2], r[1]);
    if (hits.length !== 1) { bad.push(r[1] + ": tim thay " + hits.length + " the tai " + r[2]); return; }
    if (hits[0].setIdx !== r[6]) bad.push(r[1] + ": the giu o bo s" + hits[0].setIdx + " (mong s" + r[6] + ")");
    const c = hits[0].card;
    if (c.col !== r[5]) bad.push(r[1] + ": col=" + c.col + " (mong " + r[5] + ")");
    else if (["han", "pinyin", "vi", "col", "ex", "exv"].some(function (f) { return !c[f] || String(c[f]).trim() === ""; })) bad.push(r[1] + ": thieu truong");
    else if ((c.ex || "").indexOf(c.han) === -1) bad.push(r[1] + ": ex khong chua han");
  });
  check("R10 71 the khoi phuc mang dung col moi tai dung bo giu, du 6 truong, ex chua han", bad.length === 0, bad.join(" | "));
}
// R11: dem truong col tren text file so voi ban truoc khoi phuc — col moi tang dung
// 1 lan (tru 3 col da co san o the han khac: 发现规律, 安全意识, 大力支持 -> tang 1 tu 1 len 2),
// col cu giam dung 1 lan (ve 0 neu chi co o the giu, ve 1 neu con song o the khac).
{
  const bad = [], bad2 = [];
  RESTORED.forEach(function (r) {
    const preN = countInText(preSrc, r[5]), postN = countInText(contentNewSrc, r[5]);
    if (postN !== preN + 1) bad.push(r[1] + ": col moi " + r[5] + " " + preN + "->" + postN + " (mong +" + 1 + ")");
    const preO = countInText(preSrc, r[4]), postO = countInText(contentNewSrc, r[4]);
    if (postO !== preO - 1) bad2.push(r[1] + ": col cu " + r[4] + " " + preO + "->" + postO + " (mong -1)");
  });
  check("R11a 71 col moi tang dung 1 lan tren text file", bad.length === 0, bad.join(" | "));
  check("R11b 71 col cu giam dung 1 lan tren text file", bad2.length === 0, bad2.join(" | "));
}
// R12: 71 col moi khong trung nhau.
{
  const cols = RESTORED.map(function (r) { return r[5]; });
  check("R12 71 col khoi phuc khong trung nhau", new Set(cols).size === cols.length,
    cols.filter(function (c, i) { return cols.indexOf(c) !== i; }).join(" | "));
}

console.log("\nTONG v216-1b: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
