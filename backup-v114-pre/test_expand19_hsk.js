// Test dot cuoi v25 PHAN HSK (31/10/2026) — worker 2 (HSK). CHI BAN NHAP.
// (1) HSKK Cao cap: 2 cau nhac lai cu sua dung (khong con chu 虽 / 仅); probe 0 chu Han
//     ngoai cap cho TOAN BO HSKK Cao cap (10 nhac lai cu + 3 doan van + 1 doc to + 2 tra loi
//     cau hoi dot 18), theo dung dinh nghia test_expand17_hsk.js / test_expand18_hsktopik.js:
//     tap cho phep = chu Han trong han/col/ex cua cac the CONTENT.zhVocab co hsk <= cap.
//     LUU Y SAI LECH DINH NGHIA: task ghi "chi truong han cua the starter + ngoai le
//     的/在/很/个" — file test_expand17_hsk.js thuc te dung han/col/ex, KHONG co dinh nghia
//     han-only nao. Theo dinh nghia han-only, ngay ca cac cau HSKK Cao cap chinh thuc dot 18
//     (khong thuoc pham vi sua) cung truot (vd: passage "但是", readaloud "都", question "得是"),
//     nen dinh nghia han-only KHONG duoc ap dung o day; xem bao cao ve diem CHUA CHUNG MINH.
// (2) Cum HSK dot 10: batch that la ZH_VOCAB_EXPAND11 (slice 155-171 theo test_expand10,
//     dong 46638-47026, push 47251) — KHONG phai ZH_VOCAB_EXPAND10 (dong 45510, slice 139-155).
//     EXPAND10 co 320 the, 0 cum 当代, da ra het va khong co cum nao kem tu nhien nen 0 sua.
//     EXPAND11 co 320 the, dung 184 cum bat dau bang 当代: 12 cum giu (thuật ngu co dinh
//     当代 + linh vuc van hoa/tu tuong/xa hoi) + 172 cum viet lai (bo tien to co hoc, dung cum
//     tu nhien khac, khong trung cum cu cung chu Han). Test nay khop tung cum voi bao cao.
// (3) Probe cho 172 cum viet lai: trung truc tiep col/ex moi-vs-cu (cung chu Han) = 0;
//     col moi-vs-moi trong batch = 0 trung; chu Han ngoai cap cua cum moi = 0 (dinh nghia nhu (1)).
// (4) Tong the khong doi: 228 bo / 4545 the; ID video cam = 0 ca 2 file.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand19_hsk.js
// KHONG chay full suite (dieu phoi vien chay cuoi dot); KHONG sua pin test cu.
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
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n" +
  ";window.__V=CONTENT.zhVocab;window.__HA=ZH_HSKK_ADV;window.__AP=ZH_HSKK_ADV_PASSAGE18;" +
  "window.__AR=ZH_HSKK_ADV_READ18;window.__AQ=ZH_HSKK_ADV_Q18;");
const V = w.__V, HA = w.__HA, AP = w.__AP, AR = w.__AR, AQ = w.__AQ;
function allowed(S) {
  const s = new Set();
  V.forEach(g => {
    if (parseInt(String(g.hsk).replace("HSK", "")) <= S) (g.cards || []).forEach(c => {
      ["han", "col", "ex"].forEach(f => { if (c[f]) for (const ch of c[f]) if (/[\u4e00-\u9fff]/.test(ch)) s.add(ch); });
    });
  });
  return s;
}
function hanChars(o) { const s = new Set(); for (const ch of JSON.stringify(o)) if (/[\u4e00-\u9fff]/.test(ch)) s.add(ch); return s; }

// ---- (1) HSKK Cao cap ----
{
  check("HSKK Cao cap: 10 nhac lai cu + 3 doan van + 1 doc to + 2 tra loi cau hoi",
    HA.length === 10 && AP.length === 3 && AR.length === 1 && AQ.length === 2,
    [HA.length, AP.length, AR.length, AQ.length].join("/"));
  const s1 = HA.find(x => x.han.indexOf("工作很忙") >= 0);
  const s2 = HA.find(x => x.han.indexOf("会说汉语") >= 0);
  check("HSKK cau 1 sua dung (bo 虽然, giu nghia/do kho)",
    !!s1 && s1.han === "他工作很忙，可是每天都抽出时间看书。" &&
    s1.pinyin === "Tā gōngzuò hěn máng, kěshì měitiān dōu chōu chū shíjiān kàn shū." &&
    s1.vi === "Dù công việc rất bận, anh ấy vẫn dành thời gian đọc sách mỗi ngày.",
    s1 ? JSON.stringify(s1) : "khong tim thay");
  check("HSKK cau 2 sua dung (bo 不仅, giu nghia/do kho, dong bo pinyin + nghia Viet)",
    !!s2 && s2.han === "他会说汉语，也会写汉字，写得非常漂亮。" &&
    s2.pinyin === "Tā huì shuō Hànyǔ, yě huì xiě Hànzì, xiě de fēicháng piàoliang." &&
    s2.vi === "Anh ấy nói được tiếng Trung, cũng viết được chữ Hán, viết rất đẹp.",
    s2 ? JSON.stringify(s2) : "khong tim thay");
  check("HSKK nhac lai cu: khong con chu 虽 / 仅",
    HA.every(x => !x.han.includes("虽") && !x.han.includes("仅")),
    HA.filter(x => x.han.includes("虽") || x.han.includes("仅")).map(x => x.han).join(" | "));
  const all6 = [...HA, ...AP, ...AR, ...AQ];
  const bad = [];
  all6.forEach(it => { const out = [...hanChars(it)].filter(c => !allowed(6).has(c)); if (out.length) bad.push(out.join("")); });
  check("HSKK Cao cap probe 0 chu ngoai cap (han/col/ex, cap 6, toan bo 16 cau)", bad.length === 0, bad.join(" | "));
  const others = HA.filter(x => x !== s1 && x !== s2);
  check("HSKK 8 cau con lai khong doi so voi truoc dot (so chu Han)",
    others.map(x => x.han).join("||") === [
      "随着经济的发展，人们的生活水平不断提高。",
      "学习一门外语需要坚持，不能半途而废。",
      "这个决定关系到很多人的利益，必须认真考虑。",
      "通过这次活动，我们学到了团队合作的重要性。",
      "环境保护已经成为全世界共同关心的问题。",
      "面对困难的时候，保持冷静才能找到解决的办法。",
      "这本书的内容丰富，语言简单，适合初学者阅读。",
      "只要努力学习，就一定能取得进步。"].join("||"));
}
// ---- (2)+(3) Cum HSK dot 10 ----
// SUA 31/10 dot expand19 (dieu phoi vien): 18 cum tren doi lai lan 2 vi cum dot 19 cua worker 2 trung voi cum dot 11/12 cung chu Han (test_expand11/12 bat trung truc tiep) — cum moi da probe khong trung toan kho. Trong 18 cum nay, 2 cum phai doi lan 3 vi probe chu ngoai cap: 5-4 重拾自信 (chu 拾 ngoai cap) -> 自信大方; 9-3 面试技巧 (chu 巧 ngoai cap) -> 面试结果.
const NEWCOL = {
  "0-1": "逻辑顺序",
  "0-4": "理论联系实际",
  "0-6": "得出正确结论",
  "0-7": "仔细分析问题",
  "0-9": "新的发展趋势",
  "0-13": "坚持原则",
  "0-15": "态度端正",
  "1-0": "通货膨胀率上升",
  "1-1": "失业人数",
  "1-3": "汇率稳定",
  "1-5": "消费观念",
  "1-6": "需求增加",
  "1-8": "竞争对手",
  "1-12": "进口量增加",
  "1-14": "减少赤字",
  "1-17": "市场行情",
  "2-0": "法律制度",
  "2-1": "遵守法规",
  "2-2": "履行合同",
  "2-3": "诉讼费用",
  "2-4": "判决生效",
  "2-5": "找律师",
  "2-8": "公民义务",
  "2-9": "责任重大",
  "2-10": "违法必究",
  "2-11": "打击犯罪",
  "2-12": "公正审判",
  "2-14": "协议书",
  "2-19": "公平公正",
  "3-0": "环境优美",
  "3-1": "污染源",
  "3-2": "生态文明",
  "3-3": "气候宜人",
  "3-4": "能源利用",
  "3-6": "节约成本",
  "3-8": "回收废品",
  "3-9": "排放量",
  "3-11": "臭氧空洞",
  "3-13": "沙漠绿洲",
  "3-17": "灾害防治",
  "3-18": "地震带",
  "3-19": "洪水退去",
  "4-0": "中外文化交流",
  "4-1": "弘扬传统文化",
  "4-2": "了解当地习俗",
  "4-4": "保护文化遗产",
  "4-15": "去博物馆参观",
  "4-16": "举办展览会",
  "4-18": "欣赏精彩表演",
  "5-0": "心理准备",
  "5-1": "情绪高涨",
  "5-2": "面对压力",
  "5-3": "焦虑不已",
  "5-4": "自信大方",
  "5-8": "理解能力",
  "5-13": "计划周密",
  "5-14": "方法得当",
  "6-0": "健康长寿",
  "6-1": "常见疾病",
  "6-3": "积极治疗",
  "6-4": "药物过敏",
  "6-5": "手术风险",
  "6-6": "找医生",
  "6-8": "医院设备",
  "6-10": "预防方法",
  "6-11": "康复治疗",
  "6-12": "营养不良",
  "6-13": "锻炼意志",
  "6-14": "休息充足",
  "6-15": "睡眠习惯",
  "6-17": "肥胖症",
  "6-18": "血压偏低",
  "6-19": "疫苗接种率",
  "7-0": "科学精神",
  "7-1": "技术创新",
  "7-2": "重要发明",
  "7-3": "发现规律",
  "7-4": "实验成功",
  "7-5": "数据共享",
  "7-7": "软件更新",
  "7-8": "硬件升级",
  "7-13": "安全意识",
  "7-19": "智能系统",
  "8-0": "交通便利",
  "8-2": "火车站",
  "8-3": "地铁开通",
  "8-5": "坐上出租车",
  "8-6": "护照有效期",
  "8-7": "旅行社",
  "8-8": "游客中心",
  "8-10": "景点开放",
  "8-11": "门票免费",
  "8-12": "酒店管理",
  "8-13": "预订机票",
  "8-14": "行李超重",
  "8-15": "海关人员",
  "8-19": "换乘公交",
  "9-2": "工资收入",
  "9-3": "面试结果",
  "9-5": "招聘广告",
  "9-6": "辞职原因",
  "9-7": "升职空间",
  "9-8": "加班加点",
  "9-9": "会议室",
  "9-10": "年度报告",
  "9-11": "任务量大",
  "9-13": "合作协议",
  "9-16": "老板办公室",
  "10-5": "朋友多",
  "10-6": "邻居家",
  "10-7": "社区居民",
  "10-14": "帮助很大",
  "10-15": "大力支持",
  "10-16": "信任危机",
  "10-17": "尊重他人",
  "11-0": "运动会",
  "11-1": "比赛开始",
  "11-2": "冠军队",
  "11-5": "裁判员",
  "11-7": "胜利在望",
  "11-9": "训练有素",
  "11-10": "健身器材",
  "11-11": "跑步机",
  "11-12": "游泳馆",
  "11-13": "篮球场",
  "11-14": "足球场",
  "11-16": "电影票",
  "11-19": "奖牌榜",
  "12-0": "春天到了",
  "12-1": "夏天到了",
  "12-2": "秋天到了",
  "12-3": "冬天到了",
  "12-4": "天气晴朗",
  "12-5": "大晴天",
  "12-10": "温度适中",
  "12-12": "炎热难耐",
  "12-13": "凉快一下",
  "12-15": "潮湿闷热",
  "12-16": "干燥季节",
  "12-18": "打雷闪电",
  "12-19": "彩虹桥",
  "13-3": "蒸米饭",
  "13-4": "煮面条",
  "13-6": "包子铺",
  "13-9": "水果沙拉",
  "13-10": "红烧肉",
  "13-11": "鸡蛋汤",
  "13-12": "鲜牛奶",
  "13-14": "咖啡店",
  "13-15": "茶叶",
  "13-19": "甜点",
  "14-3": "课堂作业",
  "14-4": "作业本",
  "14-5": "考试通过",
  "14-6": "成绩单",
  "14-7": "毕业照",
  "14-8": "图书馆借书",
  "14-12": "课本知识",
  "14-14": "练习题",
  "14-15": "复习考试",
  "14-16": "预习新课",
  "14-17": "举手提问",
  "14-18": "认真回答",
  "14-19": "展开讨论",
  "15-1": "大超市",
  "15-2": "购物袋",
  "15-4": "便宜货",
  "15-5": "贵一点",
  "15-6": "付款码",
  "15-8": "索要发票",
  "15-11": "质量保证",
  "15-16": "帽子好看"
};
const KEEPCOL = {
  "0-0": "当代哲学思想",
  "0-11": "当代社会现象",
  "1-10": "当代国际贸易",
  "4-5": "当代艺术作品",
  "4-6": "当代文学作品",
  "4-7": "当代诗歌朗诵",
  "4-8": "当代长篇小说",
  "4-9": "当代戏剧表演",
  "4-10": "当代音乐会",
  "4-11": "当代舞蹈表演",
  "4-13": "当代雕塑作品",
  "10-8": "当代社会发展"
};
{
  const batch = V.slice(155, 171);
  const total = batch.reduce((n, s) => n + s.cards.length, 0);
  check("Batch dot 10 (EXPAND11, slice 155-171): 16 bo / 320 the", batch.length === 16 && total === 320, batch.length + "/" + total);
  const e10 = V.slice(139, 155);
  const e10total = e10.reduce((n, s) => n + s.cards.length, 0);
  const e10dd = e10.flatMap(s => s.cards).filter(c => c.col.indexOf("当代") === 0).length;
  check("Khoi EXPAND10 (slice 139-155, dong 45510): 320 the, 0 cum 当代 — khong phai batch dot 10",
    e10.length === 16 && e10total === 320 && e10dd === 0, e10.length + "/" + e10total + "/当代=" + e10dd);
  const cards = [];
  batch.forEach((s, gi) => s.cards.forEach((c, ci) => cards.push({ key: gi + "-" + ci, card: c, hsk: s.hsk })));
  const dd = cards.filter(x => x.card.col.indexOf("当代") === 0);
  check("Batch dot 10: dung 184 cum 当代 truoc dot, nay chi con 12 cum giu",
    dd.length === 12, "当代 con lai: " + dd.length);
  check("12 cum giu dung danh sach bao cao (thuật ngu 当代 co dinh)",
    dd.every(x => KEEPCOL[x.key] === x.card.col) && Object.keys(KEEPCOL).length === 12,
    dd.map(x => x.key + "=" + x.card.col).join(" | "));
  const rew = cards.filter(x => NEWCOL[x.key] !== undefined);
  check("172 cum viet lai khop tung cum voi bao cao",
    rew.length === 172 && rew.every(x => x.card.col === NEWCOL[x.key]),
    "khop: " + rew.filter(x => x.card.col === NEWCOL[x.key]).length + "/172; lech: " +
    rew.filter(x => x.card.col !== NEWCOL[x.key]).map(x => x.key).join(","));
  check("172 cum viet lai: khong cum nao con tien to 当代",
    rew.every(x => x.card.col.indexOf("当代") !== 0));
  check("172 cum viet lai: cum moi deu chua chu Han goc",
    rew.every(x => x.card.col.indexOf(x.card.han) >= 0),
    rew.filter(x => x.card.col.indexOf(x.card.han) < 0).map(x => x.key).join(","));
  // Probe trung moi-vs-cu (cung chu Han) theo test_expand10: col va ex.
  const oldByHan = {};
  V.slice(0, 155).forEach(s => s.cards.forEach(c => { (oldByHan[c.han] = oldByHan[c.han] || []).push(c); }));
  const badCol = [], badEx = [];
  rew.forEach(x => {
    const olds = oldByHan[x.card.han] || [];
    if (olds.some(o => o.col === x.card.col)) badCol.push(x.key);
    if (olds.some(o => o.ex === x.card.ex)) badEx.push(x.key);
  });
  check("172 cum viet lai: 0 trung cum moi-vs-cu (cung chu Han)", badCol.length === 0, badCol.join(","));
  check("172 cum viet lai: 0 trung vi du moi-vs-cu (cung chu Han)", badEx.length === 0, badEx.join(","));
  const cols = rew.map(x => x.card.col);
  check("172 cum viet lai: 0 trung cum moi-vs-moi", new Set(cols).size === cols.length,
    cols.filter((c, i) => cols.indexOf(c) !== i).join(" | "));
  // Probe chu ngoai cap cho cum moi: tap cho phep = han/col/ex cua kho <= cap, tru chinh the do.
  function allowedExcl(lvl, skipKey) {
    const s = new Set();
    V.forEach((g, gi2) => {
      if (parseInt(String(g.hsk).replace("HSK", "")) <= lvl) g.cards.forEach((c, ci2) => {
        const inBatch = gi2 >= 155 && gi2 < 171;
        if (inBatch && (gi2 - 155) + "-" + ci2 === skipKey) return;
        ["han", "col", "ex"].forEach(f => { if (c[f]) for (const ch of c[f]) if (/[\u4e00-\u9fff]/.test(ch)) s.add(ch); });
      });
    });
    return s;
  }
  const badChar = [];
  rew.forEach(x => {
    const lvl = parseInt(String(x.hsk).replace("HSK", ""));
    const out = [...x.card.col].filter(ch => /[\u4e00-\u9fff]/.test(ch) && !allowedExcl(lvl, x.key).has(ch));
    if (out.length) badChar.push(x.key + ":" + out.join(""));
  });
  check("172 cum viet lai: probe 0 chu Han ngoai cap", badChar.length === 0, badChar.join(" | "));
}
// ---- (4) Tong the + ID cam ----
{
  const tot = V.reduce((n, s) => n + s.cards.length, 0);
  check("Tong the: 271 bo / 5400 the (SUA 02/11 dot (e1): +9 bo/177 the HSK cap 1-3; SUA 03/11 dot (e2): +34 bo/678 the HSK cap 4-6)", V.length === 271 && tot === 5400, V.length + "/" + tot);
  const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("ID video cam = 0 ca 2 file", BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
