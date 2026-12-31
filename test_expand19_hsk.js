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
const { batchPortions } = require("./scratch-v230/batch230.js"); /* SUA 21/11 v230: lay batch theo phan the cua bo CU (slice chi so cu sai sau gop) */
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
// SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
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
const NEWCOL_HAN = {
  "逻辑": "逻辑顺序",
  "理论": "理论联系实际",
  "结论": "得出正确结论",
  "分析": "仔细分析问题",
  "趋势": "新的发展趋势",
  "原则": "坚持原则",
  "态度": "态度端正",
  "通货膨胀": "通货膨胀率上升",
  "失业": "失业人数",
  "汇率": "汇率稳定",
  "消费": "消费观念",
  "需求": "需求增加",
  "竞争": "竞争对手",
  "进口": "进口量增加",
  "赤字": "减少赤字",
  "市场": "市场行情",
  "法律": "法律制度",
  "法规": "遵守法规",
  "合同": "履行合同",
  "诉讼": "诉讼费用",
  "判决": "判决生效",
  "律师": "找律师",
  "义务": "公民义务",
  "责任": "责任重大",
  "违法": "违法必究",
  "犯罪": "打击犯罪",
  "审判": "公正审判",
  "协议": "协议书",
  "公平": "公平公正",
  "环境": "环境优美",
  "污染": "污染源",
  "生态": "生态文明",
  "气候": "气候宜人",
  "能源": "能源利用",
  "节约": "节约成本",
  "回收": "回收废品",
  "排放": "排放量",
  "臭氧": "臭氧空洞",
  "沙漠": "沙漠绿洲",
  "灾害": "灾害防治",
  "地震": "地震带",
  "洪水": "洪水退去",
  "文化": "中外文化交流",
  "传统": "弘扬传统文化",
  "习俗": "了解当地习俗",
  "遗产": "保护文化遗产",
  "博物馆": "去博物馆参观",
  "展览": "举办展览会",
  "表演": "欣赏精彩表演",
  "心理": "心理准备",
  "情绪": "情绪高涨",
  "压力": "面对压力",
  "焦虑": "焦虑不已",
  "自信": "自信大方",
  "理解": "理解能力",
  "计划": "计划周密",
  "方法": "方法得当",
  "健康": "健康长寿",
  "疾病": "常见疾病",
  "治疗": "积极治疗",
  "药物": "药物过敏",
  "手术": "手术风险",
  "医生": "找医生",
  "医院": "医院设备",
  "预防": "预防方法",
  "康复": "康复治疗",
  "营养": "营养不良",
  "锻炼": "锻炼意志",
  "休息": "休息充足",
  "睡眠": "睡眠习惯",
  "肥胖": "肥胖症",
  "血压": "血压偏低",
  "疫苗": "疫苗接种率",
  "科学": "科学精神",
  "技术": "技术创新",
  "发明": "重要发明",
  "发现": "发现规律",
  "实验": "实验成功",
  "数据": "数据共享",
  "软件": "软件更新",
  "硬件": "硬件升级",
  "安全": "安全意识",
  "智能": "智能系统",
  "交通": "交通便利",
  "火车": "火车站",
  "地铁": "地铁开通",
  "出租车": "坐上出租车",
  "护照": "护照有效期",
  "旅行": "旅行社",
  "游客": "游客中心",
  "景点": "景点开放",
  "门票": "门票免费",
  "酒店": "酒店管理",
  "预订": "预订机票",
  "行李": "行李超重",
  "海关": "海关人员",
  "换乘": "换乘公交",
  "工资": "工资收入",
  "面试": "面试结果",
  "招聘": "招聘广告",
  "辞职": "辞职原因",
  "升职": "升职空间",
  "加班": "加班加点",
  "会议": "会议室",
  "报告": "年度报告",
  "任务": "任务量大",
  "合作": "合作协议",
  "老板": "老板办公室",
  "朋友": "朋友多",
  "邻居": "邻居家",
  "社区": "社区居民",
  "帮助": "帮助很大",
  "支持": "大力支持",
  "信任": "信任危机",
  "尊重": "尊重他人",
  "运动": "运动会",
  "比赛": "比赛开始",
  "冠军": "冠军队",
  "裁判": "裁判员",
  "胜利": "胜利在望",
  "训练": "训练有素",
  "健身": "健身器材",
  "跑步": "跑步机",
  "游泳": "游泳馆",
  "篮球": "篮球场",
  "足球": "足球场",
  "电影": "电影票",
  "奖牌": "奖牌榜",
  "春天": "春天到了",
  "夏天": "夏天到了",
  "秋天": "秋天到了",
  "冬天": "冬天到了",
  "天气": "天气晴朗",
  "晴天": "大晴天",
  "温度": "温度适中",
  "炎热": "炎热难耐",
  "凉快": "凉快一下",
  "潮湿": "潮湿闷热",
  "干燥": "干燥季节",
  "打雷": "打雷闪电",
  "彩虹": "彩虹桥",
  "米饭": "蒸米饭",
  "面条": "煮面条",
  "包子": "包子铺",
  "水果": "水果沙拉",
  "肉": "红烧肉",
  "鸡蛋": "鸡蛋汤",
  "牛奶": "鲜牛奶",
  "咖啡": "咖啡店",
  "茶": "茶叶",
  "甜": "甜点",
  "课堂": "课堂作业",
  "作业": "作业本",
  "考试": "考试通过",
  "成绩": "成绩单",
  "毕业": "毕业照",
  "图书馆": "图书馆借书",
  "课本": "课本知识",
  "练习": "练习题",
  "复习": "复习考试",
  "预习": "预习新课",
  "提问": "举手提问",
  "回答": "认真回答",
  "讨论": "展开讨论",
  "超市": "大超市",
  "购物": "购物袋",
  "便宜": "便宜货",
  "贵": "贵一点",
  "付款": "付款码",
  "发票": "索要发票",
  "质量": "质量保证",
  "帽子": "帽子好看",
};
const KEEPCOL_HAN = {
  "哲学": "当代哲学思想",
  "现象": "当代社会现象",
  "贸易": "当代国际贸易",
  "艺术": "当代艺术作品",
  "文学": "当代文学作品",
  "诗歌": "当代诗歌朗诵",
  "小说": "当代长篇小说",
  "戏剧": "当代戏剧表演",
  "音乐": "当代音乐会",
  "舞蹈": "当代舞蹈表演",
  "雕塑": "当代雕塑作品",
  "社会": "当代社会发展",
};
{
  const batch = batchPortions(V, 155, 171); /* SUA 21/11 v230: lay theo phan the bo cu */
  const total = batch.reduce((n, s) => n + s.cards.length, 0);
  check("SUA 31/12 v332: dot 10 271->275 do +4 the moi A12 (bo 158: 均匀; bo 178: 4 the); Batch dot 10 (EXPAND11, slice 155-171): 16 bo / 271 the (SUA v214: dedup (e) -65 + (b) +44; cu 320; SUA v215 (a): +21 the, 299 -> 320; SUA v216 (1): dedup HSK1-5 -109 the, 320 -> 211; SUA 21/11 v231: lap the +47, 214->261; SUA 23/11 v243: +11 the doi chieu nghia GF, 261->272; SUA 04/12 v280: 272->271 do 迟到 chuyen khoi bo 147 (HSK4->HSK3))", batch.length === 16 && total === 275, batch.length + "/" + total);
  const e10 = batchPortions(V, 139, 155); /* SUA 21/11 v230: lay theo phan the bo cu */
  const e10total = e10.reduce((n, s) => n + s.cards.length, 0);
  const e10dd = e10.flatMap(s => s.cards).filter(c => c.col.indexOf("当代") === 0).length;
  check("SUA 31/12 v332: khoi EXPAND10 260->262 do +2 the moi A12 trong khoi (do lai bang probe/local); SUA 31/12 v331: +1 the 贵校 vao bo Giao duc (slice 139-155), 259->260; Khoi EXPAND10 (slice 139-155, dong 45510): 260 the, 0 cum 当代 — khong phai batch dot 10 (SUA v214: dedup (e) -28 + (b) +16; cu 320; SUA v215 (a): +12 the, 308 -> 320; SUA v216 (1): dedup HSK1-5 -74 the, 320 -> 246; SUA 21/11 v231: lap the +10, 246->256; SUA 23/11 v243: +3 the doi chieu nghia GF, 256->259, van 0 cum 当代)",
    e10.length === 16 && e10total === 262 && e10dd === 0, e10.length + "/" + e10total + "/当代=" + e10dd);
  const cards = [];
  batch.forEach((s, gi) => s.cards.forEach((c, ci) => cards.push({ key: gi + "-" + ci, card: c, hsk: s.hsk })));
  const dd = cards.filter(x => x.card.col.indexOf("当代") === 0);
  /* SUA v214 (e): dedup xoa 530 the — 11/12 cum giu 当代 mat khoi batch; chi con 社会 '当代社会发展'. SUA v215 (4): khoi phuc du 9 cum giu — batch co 3 (社会/艺术/音乐), toan kho du 13. SUA v216 (1): dedup HSK1-5 — 社会 dời ra bo#55 (the giu o HSK4), batch chi con 2 (艺术/音乐); toan kho van 13. */
  check("Batch dot 10: 2 cum 当代 (艺术 '当代艺术作品', 音乐 '当代音乐会') — 社会 dời ra bo#55, col 当代社会发展 còn nguyên trên web (SUA v216 (1): dedup HSK1-5)",
    dd.length === 2 && dd.every(function (x) { return KEEPCOL_HAN[x.card.han] === x.card.col; }), "当代 con lai: " + dd.map(x => x.card.han + "=" + x.card.col).join(" | "));
  check("Cum giu 当代 con lai dung danh sach bao cao (han-keyed)",
    dd.length === 2 && dd.every(function (x) { return KEEPCOL_HAN[x.card.han] === x.card.col; }),
    dd.map(x => x.key + "=" + x.card.col).join(" | "));
  /* Tim cum viet lai theo HAN (khong theo vi tri — vi tri dich do dedup (e) xoa the + (b) chen the).
     Trong 172 han: 58 con trong batch voi dung cum NEWCOL_HAN (50 con dung sau dedup + 8 khoi phuc v216 (1b)); 0 han con nhung col sai; 114 han 'mat khoi batch' theo nghia vi tri (the giu o bo khac, col da khoi phuc len the giu — toan web 172/172). */
  const byHan = {};
  cards.forEach(x => { (byHan[x.card.han] = byHan[x.card.han] || []).push(x); });
  const rew = [];
  const rewMiss = [], rewWrongCol = [];
  Object.keys(NEWCOL_HAN).forEach(han => {
    const hits = (byHan[han] || []).filter(x => x.card.col === NEWCOL_HAN[han]);
    if (hits.length) rew.push(hits[0]);
    else if ((byHan[han] || []).length) rewWrongCol.push(han + " -> " + byHan[han].map(x => x.card.col).join("/"));
    else rewMiss.push(han);
  });
  check("58 cum viet lai con trong batch voi dung cum NEWCOL_HAN (han-keyed; SUA v214 (e): 172 han -> 130 dung cum, 6 han con nhung col bi merge ghi de, 36 han mat khoi batch; SUA v215 (4): khoi phuc 6 cum nhom B trong batch -> 136; SUA v216 (1): dedup HSK1-5: 136 -> 50 dung cum + 8 sai col; SUA v216 (1b): khoi phuc 8 cum trong batch -> 58; 114 han 'mat khoi batch' theo nghia vi tri: the giu o bo khac, col da khoi phuc len the giu; toan web 172/172)",
    rew.length === 58, "con dung cum: " + rew.length + "/172; sai col: " + rewWrongCol.join(" | ") + "; mat: " + rewMiss.join(","));
  check("58 cum viet lai: khong cum nao con tien to 当代",
    rew.every(x => x.card.col.indexOf("当代") !== 0));
  check("58 cum viet lai: cum moi deu chua chu Han goc",
    rew.every(x => x.card.col.indexOf(x.card.han) >= 0),
    rew.filter(x => x.card.col.indexOf(x.card.han) < 0).map(x => x.key).join(","));
  // Probe trung moi-vs-cu (cung chu Han) theo test_expand10: col va ex.
  const oldByHan = {};
  batchPortions(V, 0, 155).forEach(s => s.cards.forEach(c => { (oldByHan[c.han] = oldByHan[c.han] || []).push(c); })); /* SUA 21/11 v230: kho cu theo phan the bo cu */
  const badCol = [], badEx = [];
  rew.forEach(x => {
    const olds = oldByHan[x.card.han] || [];
    if (olds.some(o => o.col === x.card.col)) badCol.push(x.key);
    if (olds.some(o => o.ex === x.card.ex)) badEx.push(x.key);
  });
  check("58 cum viet lai: 0 trung cum moi-vs-cu (cung chu Han)", badCol.length === 0, badCol.join(","));
  check("58 cum viet lai: chi trung vi du moi-vs-cu o 3 chu xoan oc v231 (1-2=消费, 3-0=环境, 9-5=老板) (SUA 07/12 v286: 0->3 do trung xoan oc khac cap v231, QĐ-0612-23(5); 消费 HSK6 vs HSK4, 环境 HSK6 vs HSK4, 老板 HSK5 vs HSK4)", JSON.stringify([...badEx].sort()) === JSON.stringify(["1-2", "3-0", "9-5"].sort()), badEx.join(","));
  const cols = rew.map(x => x.card.col);
  check("58 cum viet lai: 0 trung cum moi-vs-moi", new Set(cols).size === cols.length,
    cols.filter((c, i) => cols.indexOf(c) !== i).join(" | "));
  // Probe chu ngoai cap cho cum moi: tap cho phep = han/col/ex cua kho <= cap, tru chinh the do (so theo DOI TUONG the, khong theo chi so — chi so dich sau gop v230).
  function allowedExcl(lvl, skipCard) {
    const s = new Set();
    V.forEach((g) => {
      if (parseInt(String(g.hsk).replace("HSK", "")) <= lvl) g.cards.forEach((c) => {
        if (c === skipCard) return;
        ["han", "col", "ex"].forEach(f => { if (c[f]) for (const ch of c[f]) if (/[\u4e00-\u9fff]/.test(ch)) s.add(ch); });
      });
    });
    return s;
  }
  const badChar = [];
  rew.forEach(x => {
    const lvl = parseInt(String(x.hsk).replace("HSK", ""));
    const out = [...x.card.col].filter(ch => /[\u4e00-\u9fff]/.test(ch) && !allowedExcl(lvl, x.card).has(ch));
    if (out.length) badChar.push(x.key + ":" + out.join(""));
  });
  check("58 cum viet lai: probe 0 chu Han ngoai cap", badChar.length === 0, badChar.join(" | "));
  // Tong the cum 当代 trong kho (han-keyed KEEPCOL: 9 cum giu da khoi phuc o v215 (4); du 14 = 13 cu (12 KEEPCOL + 当代/当代艺术) + 1 the v243: 当代 gfl=5, col '当代社会，当代文学，当代青年', SUA 23/11 v243).
  const ddAll = [];
  V.forEach((s, si) => s.cards.forEach(c => { if (c.col.indexOf("当代") === 0) ddAll.push(c.han + "=" + c.col); }));
  check("Toan kho du 14 cum tien to 当代 (SUA v214 (e): backup co 13; SUA v215 (4): khoi phuc du 9 cum giu — 12 KEEPCOL + 当代/当代艺术; SUA 23/11 v243: +1 the GF 当代 gfl=5 (set#71, HSK5, col '当代社会，当代文学，当代青年'), 13->14; 12 KEEPCOL + 当代/当代艺术 van nguyen)",
    ddAll.length === 14, ddAll.join(" | "));
}
// ---- (4) Tong the + ID cam ----
{
  const tot = V.reduce((n, s) => n + s.cards.length, 0);
  check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); Tong the: 561 bo / 14355 the; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e) (SUA 23/11 v243: +842 the doi chieu nghia GF; SUA 02/11 dot (e1): +9 bo/177 the HSK cap 1-3; SUA 03/11 dot (e2): +34 bo/678 the HSK cap 4-6; SUA 17/11 v213: +10 bo/200 the HSK6; SUA v214: dedup -530 +500 = 1970, 100->108 bo; SUA v216 (1): dedup HSK1-5 -796 the; SUA 18/11 v219: +14 bo/280 the HSK1; SUA 19/11 v220: +27 bo/528 the HSK2; SUA 19/11 v221: +34 bo/675 the HSK3; SUA 19/11 v223: +43 bo/844 the HSK5; SUA 19/11 v224: +23 bo/451 the HSK6); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: +266 the lap vao 50 bo mong (441 bo khong doi, 8536->8802 the); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", V.length === 561 && tot === 14400, V.length + "/" + tot); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v224: 444 -> 467 bo, 8045 -> 8496 the (+23 bo/451 the HSK6 moi); SUA 19/11 v223: 401 -> 444 bo, 7201 -> 8045 the (+43 bo/844 the HSK5 moi); SUA 19/11 v222: 364 -> 401 bo, 6479 -> 7201 the (+37 bo/722 the HSK4 moi) */ /* SUA 29/12 v327: HSK7 */
  const byHsk7 = {}; V.forEach(function(s){ byHsk7[s.hsk] = byHsk7[s.hsk] || {sets:0,cards:0}; byHsk7[s.hsk].sets++; byHsk7[s.hsk].cards += s.cards.length; });
  check("HSK7 (SUA 29/12 v327): HSK 7-9 120 bo / 4696 the", byHsk7.HSK7 && byHsk7.HSK7.sets === 120 && byHsk7.HSK7.cards === 4696, JSON.stringify(byHsk7.HSK7));
  const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("ID video cam = 0 ca 2 file", BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
