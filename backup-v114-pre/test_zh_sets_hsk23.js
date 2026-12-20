/* Test jsdom dot 2b "Bo tu HSK2/HSK3 that — het cau noi hoc noi" (26/10/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_zh_sets_hsk23.js
   Hoc mau harness tu test_track_trung_dot1.js (tach script inline, eval
   config + content + content-new + inline, bo qua man mo dau bang nut
   khach + chon tieng Anh, roi chuyen track sang tieng Trung).
   Assert: (1) them dung 8 bo moi (4 HSK2 + 4 HSK3, moi bo 20 the),
   moi the du 6 truong khong rong, pinyin co dau thanh, vi du chua dung
   chu Han cua the; (2) khong trung chu Han trong cac bo moi, khong trung
   voi bo khoi dong + 8 bo cu; (3) ZH_STAGE_SETS(2/3) tro dung bo moi;
   (4) ban do chang 2-3 hien duong vao bo that, khong con chu "hoc noi" /
   "chua co bo tu rieng", khong con nut cau noi; (5) session target
   chang 2-3 tra ve bo that (va khi hoc xong het chang 2 thi di tiep
   sang chang 3, khong gan nhan hoc noi). Khong hoan doi file that. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

function makeFakeIDB() {
  const dbs = {};
  function mkReq() {
    const r = { result: undefined, error: undefined, onsuccess: null, onerror: null, onupgradeneeded: null };
    r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); };
    r._err = (e) => { r.error = e; setTimeout(() => { if (r.onerror) r.onerror({ target: r }); }, 0); };
    return r;
  }
  function mkStore(st) {
    return {
      getAll() { const r = mkReq(); r._ok(st.records.slice()); return r; },
      add(v) { const r = mkReq(); const c = Object.assign({}, v); if (st.autoIncrement && c[st.keyPath] == null) c[st.keyPath] = st.nextId++; st.records.push(c); r._ok(c[st.keyPath]); return r; },
      delete(id) { const r = mkReq(); st.records = st.records.filter((x) => x[st.keyPath] !== id); r._ok(undefined); return r; },
      clear() { const r = mkReq(); st.records = []; r._ok(undefined); return r; },
      openCursor() {
        const r = mkReq(); let i = 0;
        const fire = () => {
          if (i < st.records.length) { const cur = { value: st.records[i], continue: () => { i++; setTimeout(fire, 0); } }; r.result = cur; if (r.onsuccess) r.onsuccess({ target: r }); }
          else { r.result = null; if (r.onsuccess) r.onsuccess({ target: r }); }
        };
        setTimeout(fire, 0); return r;
      },
    };
  }
  function mkDB(rec) {
    return {
      objectStoreNames: { contains: (n) => !!rec.stores[n] },
      createObjectStore(n, opts) { const st = { name: n, keyPath: opts && opts.keyPath, autoIncrement: !!(opts && opts.autoIncrement), records: [], nextId: 1 }; rec.stores[n] = st; return st; },
      transaction(names) { return { objectStore: (n) => mkStore(rec.stores[n]) }; },
      close() {},
    };
  }
  return {
    open(name, version) {
      const r = mkReq();
      setTimeout(() => {
        let rec = dbs[name]; const isNew = !rec;
        if (isNew) { rec = { version: version || 1, stores: {} }; dbs[name] = rec; }
        const db = mkDB(rec); r.result = db;
        if (isNew && r.onupgradeneeded) r.onupgradeneeded({ target: r });
        if (r.onsuccess) r.onsuccess({ target: r });
      }, 0);
      return r;
    },
  };
}

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return { dom, w };
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
const TONE = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/;
const NEW_TOPICS = ["Gia đình và đời sống hằng ngày", "Thời gian", "Ăn uống", "Đi lại và mua sắm",
  "Học tập và công việc", "Du lịch", "Sức khỏe", "Xã hội và giao tiếp"];

/* ============ A: du lieu 8 bo moi ============ */
console.log("\n== A: dữ liệu 8 bộ mới ==");
{
  const { w } = loadWindow();
  const zv = w.eval("__TEST_CONTENT.zhVocab");
  /* PHA 3: 18 -> 27 bo (them 9 bo that: HSK1 5 + HSK2 2 + HSK3 2, probe). */
  check("A1 tong 271 bo zhVocab (SUA 30/10 dot expand5: 70 + 21 bo; SUA 02/11 dot (e1): +9 bo; SUA 03/11 dot (e2): +34 bo)", zv.length === 271, "found " + zv.length);
  const hsk2 = zv.filter((s) => s.hsk === "HSK2");
  const hsk3 = zv.filter((s) => s.hsk === "HSK3");
  /* PHA 3: HSK2 4 -> 6, HSK3 4 -> 6 (moi cap them 2 bo that, probe). */
  check("A2 dung 10 bo HSK2 + 25 bo HSK3 (SUA 30/10 dot expand5: +4 bo HSK3; SUA 02/11 dot (e1): +1 bo HSK2 + 5 bo HSK3)", hsk2.length === 10 && hsk3.length === 25,
    "HSK2=" + hsk2.length + " HSK3=" + hsk3.length);
  check("A3 8 bo moi dung chu de dot 2b (gia dinh/thoi gian/an uong/di lai + hoc tap/du lich/suc khoe/xa hoi)",
    NEW_TOPICS.every((t) => [...hsk2, ...hsk3].some((s) => s.topic === t)),
    [...hsk2, ...hsk3].map((s) => s.topic).join(" | "));
  const news = [...hsk2, ...hsk3];
  check("A4 moi bo moi 20 the", news.every((s) => s.cards.length === 20),
    news.map((s) => s.cards.length).join(","));
  let badField = [], badTone = [], badEx = [];
  news.forEach((s) => s.cards.forEach((c) => {
    if (!(c.han && c.pinyin && c.vi && c.col && c.ex && c.exv)) badField.push(c.han);
    if (!TONE.test(c.pinyin || "")) badTone.push(c.han + ":" + c.pinyin);
    if (!(c.ex || "").includes(c.han)) badEx.push(c.han);
  }));
  check("A5 moi the moi du 6 truong khong rong (han/pinyin/vi/col/ex/exv)", badField.length === 0, badField.join(","));
  check("A6 pinyin moi the deu co dau thanh", badTone.length === 0, badTone.join(","));
  check("A7 vi du cua moi the deu chua dung chu Han cua the", badEx.length === 0, badEx.join(","));
  check("A8 moi bo moi co hskNote gon (ghi ro nhan la muc dat) [v106]",
    news.every((s) => typeof s.hskNote === "string" && s.hskNote.includes("mức đặt")),
    news.map((s) => (s.hskNote || "").slice(0, 40)).join(" | "));
}

/* ============ B: trung chu Han — chuan xoan oc (dot 3 + dot mo rong 30/10) ============ */
console.log("\n== B: trùng chữ Hán (chuẩn xoắn ốc đợt 3 + đợt mở rộng) ==");
{
  const { w } = loadWindow();
  const zv = w.eval("__TEST_CONTENT.zhVocab");
  // Bo cuc hien tai: 18 bo cu (0-17) + 9 bo pha 3 (18-26) + 10 bo dot 1 (27-36)
  // + 3 bo HSK1 dot 2 (37-39). Batch dot 1 noi bo 200/200 khong trung cum cu
  // cho cung tu (probe dot 1); batch dot 2 noi bo 45/45 khong trung.
  // Lap xoan oc CHOT GIU: tu co ban duoc phep lap lai o bo cap cao hon voi
  // cum/vi du moi (HSK la he tich luy). Test ghim dung cac danh sach xoan oc
  // da ghi — trung moi ngoai danh sach se FAIL.
  const oldHans = zv.slice(0, 18).flatMap((s) => s.cards.map((c) => c.han));
  const batchHans = zv.slice(18, 27).flatMap((s) => s.cards.map((c) => c.han));
  const starterHans = w.eval("ZH_STARTER.cards").map((c) => c.han);
  const dupBatch = batchHans.filter((h, i) => batchHans.indexOf(h) !== i);
  check("B1 batch pha 3 noi bo 180 the khong trung", batchHans.length === 180 && dupBatch.length === 0,
    "total=" + batchHans.length + " dup=" + [...new Set(dupBatch)].join(","));
  const spiralOld = ["爸爸", "妈妈", "哥哥", "姐姐", "弟弟", "妹妹", "孩子", "现在", "早上", "晚上", "中午", "米饭", "面条", "苹果", "香蕉", "鸡蛋", "牛奶", "茶", "咖啡", "水果", "肉", "鱼", "学习", "商店", "地铁", "公共汽车", "出租车", "火车", "飞机", "自行车", "房间"];
  const vsOld = [...new Set(batchHans)].filter((h) => oldHans.includes(h));
  check("B2 trung voi bo cu CHI dung danh sach xoan oc 31 chu", vsOld.length === spiralOld.length && spiralOld.every((h) => vsOld.includes(h)),
    "vsOld=" + vsOld.join(","));
  const spiralStarter = ["我", "你", "朋友", "人", "今天", "老师", "学生"];
  const vsStarter = [...new Set(batchHans)].filter((h) => starterHans.includes(h));
  check("B3 trung voi bo khoi dong CHI dung danh sach xoan oc 7 chu", vsStarter.length === spiralStarter.length && spiralStarter.every((h) => vsStarter.includes(h)),
    "vsStarter=" + vsStarter.join(","));
  // ---- Dot mo rong 30/10 ----
  const expHans = zv.slice(27, 50).flatMap((s) => s.cards.map((c) => c.han)); // SUA 30/10 dot expand3: gioi han batch cu (4 bo moi nam o 50-53, khong thuoc pham vi B3b)
  const dupExp = expHans.filter((h, i) => expHans.indexOf(h) !== i);
  const dupExpSet = [...new Set(dupExp)];
  check("B1a batch dot 1 noi bo 200 the khong trung", zv.slice(27, 37).flatMap((s) => s.cards.map((c) => c.han)).length === 200
    && zv.slice(27, 37).flatMap((s) => s.cards.map((c) => c.han)).filter((h, i, a) => a.indexOf(h) !== i).length === 0);
  check("B1b batch dot 2 noi bo 45 the khong trung (SUA 30/10 dot expand2: gioi han slice 37-40; 10 bo moi nam o 40-49)", zv.slice(37, 40).flatMap((s) => s.cards.map((c) => c.han)).length === 45
    && zv.slice(37, 40).flatMap((s) => s.cards.map((c) => c.han)).filter((h, i, a) => a.indexOf(h) !== i).length === 0);
  /* SUA 30/10 dot expand2: B1c chi tinh batch dot mo rong cu (27-40); trung cua
     dot expand2 ghim rieng o B1d/B1e theo luat brief (trung dau tu duoc phep,
     cum/vi du phai khac — luat cum/vi du ghim o test_expand2_hsk). */
  const expOldHans = zv.slice(27, 40).flatMap((s) => s.cards.map((c) => c.han));
  const dupExpOldSet = [...new Set(expOldHans.filter((h, i) => expOldHans.indexOf(h) !== i))];
  check("B1c batch dot mo rong cu gop 245 the chi trung dung 5 chu xoan oc", dupExpOldSet.length === 5
    && ["热", "冷", "医生", "市场", "斤"].every((h) => dupExpOldSet.includes(h)), "dup=" + dupExpOldSet.join(","));
  const exp2Hans = zv.slice(40, 50).flatMap((s) => s.cards.map((c) => c.han)); // SUA 30/10 dot expand3: gioi han batch dot 2 (4 bo moi nam o 50-53)
  check("B1d batch dot expand2 noi bo 200 the khong trung", exp2Hans.length === 200
    && exp2Hans.filter((h, i) => exp2Hans.indexOf(h) !== i).length === 0);
  const crossExp = [...new Set(exp2Hans)].filter((h) => new Set(expOldHans).has(h));
  check("B1e trung dot expand2 voi batch cu dung 30 chu cot loi (SUA 30/10 dot expand2)", crossExp.length === 30
    && ["社会", "文化", "经济", "教育", "环境", "严重", "努力", "成功", "失败", "经验", "能力", "健康", "安全", "习惯", "合作", "锻炼", "休息", "城市", "农村", "交通", "污染", "节约", "气候", "季节", "温度", "方向", "质量", "传统", "治疗", "检查"].every((h) => crossExp.includes(h)), "cross=" + crossExp.join(","));
  const spiralExpOld = ["早上", "中午", "晚上", "明天", "昨天", "星期", "小时", "现在", "时候", "面包", "牛奶", "鸡蛋", "米饭", "面条", "茶", "咖啡", "水果", "苹果", "香蕉", "肉", "菜", "爷爷", "奶奶", "外公", "外婆", "儿子", "女儿", "丈夫", "妻子", "家人", "商店", "便宜", "贵", "找钱", "打折", "公共汽车", "地铁", "出租车", "火车", "飞机", "自行车", "红绿灯", "开车", "走路", "过马路", "方向", "地图", "医院", "医生", "护士", "生病", "感冒", "发烧", "咳嗽", "头疼", "肚子疼", "药", "检查", "健康", "锻炼", "休息", "疼", "舒服", "治疗", "办公室", "同事", "经理", "报告", "任务", "加班", "请假", "社会", "文化", "传统", "习惯", "以后"];
  const vsExpOld = [...new Set(expOldHans)].filter((h) => oldHans.includes(h));
  check("B2b batch dot mo rong cu trung voi bo cu CHI dung danh sach xoan oc 72 chu", vsExpOld.length === spiralExpOld.length && spiralExpOld.every((h) => vsExpOld.includes(h)) && vsExpOld.every((h) => spiralExpOld.includes(h)),
    "vsExpOld=" + vsExpOld.join(","));
  const vsExp2Old = [...new Set(exp2Hans)].filter((h) => oldHans.includes(h));
  check("B2c batch dot expand2 trung voi 18 bo goc dung 45 chu cot loi (SUA 30/10 dot expand2)", vsExp2Old.length === 45
    && ["社会", "文化", "参加", "选择", "决定", "讨论", "建议", "意见", "结果", "方法", "关系", "活动", "计划", "健康", "负责", "习惯", "态度", "精神", "锻炼", "休息", "营养", "感谢", "道歉", "商量", "邀请", "方向", "成本", "合同", "谈判", "需求", "传统", "课程", "教材", "课堂", "作业", "考试", "成绩", "毕业", "心理", "睡眠", "症状", "治疗", "检查", "预防", "卫生"].every((h) => vsExp2Old.includes(h)), "vsExp2Old=" + vsExp2Old.join(","));
  const spiralExpStarter = ["今天", "谢谢", "对不起", "没关系", "再见", "请", "姓", "叫"];
  const vsExpStarter = [...new Set(expHans)].filter((h) => starterHans.includes(h));
  check("B3b batch dot mo rong trung voi bo khoi dong CHI dung danh sach xoan oc 8 chu", vsExpStarter.length === spiralExpStarter.length && spiralExpStarter.every((h) => vsExpStarter.includes(h)) && vsExpStarter.every((h) => spiralExpStarter.includes(h)),
    "vsExpStarter=" + vsExpStarter.join(","));
}

/* ============ C: ánh xạ chặng ============ */
console.log("\n== C: ánh xạ chặng ==");
{
  const { w } = loadWindow();
  const s2 = w.eval("ZH_STAGE_SETS(2)");
  const s3 = w.eval("ZH_STAGE_SETS(3)");
  const zv = w.eval("__TEST_CONTENT.zhVocab");
  /* PHA 3: chang 2 them 2 bo HSK2 (chi so 23-24), chang 3 them 2 bo HSK3 (25-26). */
  check("C1 ZH_STAGE_SETS(2) tra 10 chi so, deu la bo HSK2 (SUA 30/10: chi so 8-11 + 23-24 + 31-33; SUA 02/11 dot (e1): them 231)",
    s2.length === 10 && s2.join(",") === "8,9,10,11,23,24,31,32,33,231" && s2.every((i) => zv[i].hsk === "HSK2"),
    JSON.stringify(s2));
  check("C2 ZH_STAGE_SETS(3) tra 25 chi so, deu la bo HSK3 (SUA 30/10 dot expand5: them chi so 71-74; SUA 02/11 dot (e1): them 232-236)",
    s3.length === 25 && s3.join(",") === "12,13,14,15,25,26,34,35,40,41,42,43,44,64,65,66,71,72,73,74,232,233,234,235,236" && s3.every((i) => zv[i].hsk === "HSK3"),
    JSON.stringify(s3));
}

/* ============ D: ban do chang 2-3 ============ */
console.log("\n== D: bản đồ chặng 2-3 ==");
{
  const { w } = loadWindow();
  click(w, '[data-track-switch="zh"]');
  w.eval("go('roadmap')");
  const appTxt = txt(w, "#app") || "";
  /* SUA 28/10 (dot trung T-V3): ban do co 28 duong vao bo tu (1 khoi dong + 27 zhVocab, gom 5 bo HSK1). */
  check("D1 ban do co 272 duong vao bo tu (SUA 30/10 dot expand10: 1 khoi dong + 228 zhVocab; SUA 02/11 dot (e1): 1 khoi dong + 237 zhVocab; SUA 03/11 dot (e2): 1 khoi dong + 271 zhVocab)", qa(w, "[data-zhset]").length === 272,
    "found " + qa(w, "[data-zhset]").length);
  check("D2 ban do khong con nut cau noi data-zhbridge", qa(w, "[data-zhbridge]").length === 0,
    "found " + qa(w, "[data-zhbridge]").length);
  check("D3 ban do khong con chu 'chua co bo tu rieng' / 'hoc noi' (chang 2-3 co bo that)",
    !appTxt.includes("chưa có bộ từ riêng") && !appTxt.includes("học nối"),
    appTxt.slice(0, 200));
  check("D4 du 8 chu de moi deu co mat tren ban do",
    NEW_TOPICS.every((t) => appTxt.includes(t)), NEW_TOPICS.filter((t) => !appTxt.includes(t)).join(","));
  const firstNew = qa(w, "[data-zhset]").find((b) => (b.textContent || "").includes("Gia đình"));
  check("D5 bam nut bo Gia dinh tu ban do: mo dung the tu Trung", !!firstNew
    && (firstNew.click(), w.eval("curLesson.type") === "zhVocab" && !!w.document.querySelector("#zhCardHan")),
    "cur=" + w.eval("curLesson && curLesson.type"));
}

/* ============ E: session target chang 2-3 ============ */
console.log("\n== E: session target chặng 2-3 ==");
{
  const { w } = loadWindow();
  click(w, '[data-track-switch="zh"]');
  w.eval("state.zhEntryPlaced = {stage: 2, score: 5, total: 10, at: Date.now()}");
  const t2 = w.eval("zhSessionTarget()");
  check("E1 xep chang 2: session target la bo HSK2 dau tien (Gia dinh), khong nhan hoc noi",
    t2 && t2.lesson && t2.lesson.type === "zhVocab" && t2.title.includes("Gia đình")
    && !(t2.type || "").includes("học nối") && (t2.type || "").includes("chặng 2"),
    JSON.stringify(t2 && { title: t2.title, type: t2.type, lesson: t2.lesson }));
  w.eval("state.zhEntryPlaced = {stage: 3, score: 7, total: 10, at: Date.now()}");
  const t3 = w.eval("zhSessionTarget()");
  check("E2 xep chang 3: session target la bo HSK3 dau tien (Hoc tap va cong viec), khong nhan hoc noi",
    t3 && t3.lesson && t3.lesson.type === "zhVocab" && t3.title.includes("Học tập và công việc")
    && !(t3.type || "").includes("học nối") && (t3.type || "").includes("chặng 3"),
    JSON.stringify(t3 && { title: t3.title, type: t3.type, lesson: t3.lesson }));
  w.eval("state.zhEntryPlaced = {stage: 2, score: 5, total: 10, at: Date.now()}");
  w.eval("zhStageSets(2).forEach(function(d){ state.zhPos[d.key] = d.set.cards.length; })");
  const t2done = w.eval("zhSessionTarget()");
  /* Dot 2c (26/10/2026) DOI CO LY DO: them ngu phap/doc/nghe chang 2-3 vao
     luong chang (sau bo tu cua chang, truoc khi sang chang ke) nen hoc xong
     het bo chang 2 thi diem tiep theo la tram ngu phap chang 2 dau tien, KHONG
     con nhay thang sang bo chang 3. E3b khoa them: xong het phan he chang 2
     thi moi sang bo chang 3 that. */
  check("E3 [2c] hoc xong het bo chang 2: di tiep toi tram ngu phap chang 2 (了), khong quay ve hoc noi",
    t2done && t2done.lesson && t2done.lesson.type === "zhGram" && (t2done.type || "").includes("Ngữ pháp chặng 2") && !(t2done.type || "").includes("học nối"),
    JSON.stringify(t2done && { title: t2done.title, type: t2done.type, lesson: t2done.lesson }));
  w.eval("ZH_GRAMMAR.forEach(function(g){ if(g.stage===2) state.zhDone['zhGram:'+g.id]=true; }); ZH_READING.forEach(function(r){ if(r.stage===2) state.zhDone['zhRead:'+r.id]=true; }); ZH_LISTENING.forEach(function(r){ if(r.stage===2) state.zhDone['zhListen:'+r.id]=true; });");
  const t2done2 = w.eval("zhSessionTarget()");
  /* Dot 2d DOI CO LY DO: thu tu chang doi thanh ngu phap/doc/nghe -> noi ->
     nhap vai -> viet roi moi sang chang ke, nen xong het ngu phap/doc/nghe
     chang 2 thi diem tiep theo la kich ban noi chang 2, KHONG con nhay
     thang sang bo chang 3. E3c khoa them: xong het ca noi/nhap vai/viet
     chang 2 thi moi sang bo chang 3 that. */
  check("E3b [2d] hoc xong het bo + ngu phap/doc/nghe chang 2: di tiep toi kich ban noi chang 2",
    t2done2 && t2done2.lesson && t2done2.lesson.type === "zhSpeak" && (t2done2.type || "").includes("Nói chặng 2") && !(t2done2.type || "").includes("học nối"),
    JSON.stringify(t2done2 && { title: t2done2.title, type: t2done2.type }));
  w.eval("ZH_SPEAK.forEach(function(s){ if(s.stage===2) state.zhDone['zhSpeak:'+s.id]=true; }); ZH_ROLE.forEach(function(r){ if(r.stage===2) state.zhDone['zhRole:'+r.id]=true; }); ZH_WRITE.forEach(function(x){ if(x.stage===2) state.zhDone['zhWrite:'+x.id]=true; });");
  const t2done3 = w.eval("zhSessionTarget()");
  check("E3c [2d] hoc xong het bo + phan he chang 2 (ke ca noi/nhap vai/viet): di tiep sang bo chang 3 that",
    t2done3 && (t2done3.type || "").includes("chặng 3") && !(t2done3.type || "").includes("học nối"),
    JSON.stringify(t2done3 && { title: t2done3.title, type: t2done3.type }));
}

console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
process.exit(0);
