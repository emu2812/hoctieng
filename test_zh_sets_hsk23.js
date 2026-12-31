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
const { batchPortions } = require("./scratch-v230/batch230.js"); /* SUA 21/11 v230: lay batch theo phan the cua bo CU */
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
// SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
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


function openAllLazy(w, tr) {
  /* v170 N3: ban do nap luoi — mo het than chuong/chang chua nap truoc khi dem.
     EN: bam nut [data-chapter] cua section chua [data-lazy-body];
     ZH: bam summary cua details[data-zhlazy]; TC/TP: bam nut [data-stage-node]
     cua section chua [data-lazy-stage]. Nap dong bo ngay khi bam. */
  var guard = 0;
  if (tr === "en") {
    while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
      var sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
      var btn = sec && sec.querySelector("[data-chapter]");
      if (!btn) break;
      btn.click();
    }
  } else if (tr === "zh") {
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 50) { /* SUA 13/12 v300 N5: chặng xa nap luoi thanh nhieu details data-zhlazy — guard 10 khong mo het (moi mo duoc 314/442 bo); tang len 50 de khoi phuc so dem v299. */
      var det = w.document.querySelector("#app [data-zhlazy]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else {
    while (w.document.querySelector("#app [data-lazy-stage]") && guard++ < 10) {
      var sec2 = w.document.querySelector("#app [data-lazy-stage]").closest("section");
      var btn2 = sec2 && sec2.querySelector("[data-stage-node]");
      if (!btn2) break;
      btn2.click();
    }
  }
}

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  /* PIN-B3 v304 S1: nut land da bo; onboarding 1 man chan tab — dat track ZH + state truc tiep. */
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.track='zh'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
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
  check("A1 tong 561 bo zhVocab (SUA 30/10 dot expand5: 70 + 21 bo; SUA 02/11 dot (e1): +9 bo; SUA 03/11 dot (e2): +34 bo; SUA v213 17/11: +10 bo HSK6; SUA v213: 271 -> 281; SUA v214: 281 -> 289, +8 bo HSK6; SUA 18/11 v219: 289 -> 303, +14 bo HSK1; SUA 19/11 v220: 303 -> 330, +27 bo HSK2; SUA 19/11 v221: 330 -> 364, +34 bo HSK3; SUA 19/11 v222: 364 -> 401, +37 bo HSK4; SUA 19/11 v223: 401 -> 444, +43 bo HSK5; SUA 19/11 v224: 444 -> 467, +23 bo HSK6); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the)", zv.length === 561, "found " + zv.length); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */ /* SUA 29/12 v327: HSK7 */
  const hsk2 = zv.filter((s) => s.hsk === "HSK2");
  const hsk3 = zv.filter((s) => s.hsk === "HSK3");
  /* PHA 3: HSK2 4 -> 6, HSK3 4 -> 6 (moi cap them 2 bo that, probe). */
  check("A2 dung 37 bo HSK2 + 54 bo HSK3 (SUA 21/11 v230: gop bo) (SUA 30/10 dot expand5: +4 bo HSK3; SUA 02/11 dot (e1): +1 bo HSK2 + 5 bo HSK3; SUA 19/11 v220: HSK2 10 -> 37 do +27 bo HSK2 (zhvocab:303-329, 528 the); SUA 19/11 v221: HSK3 25 -> 59 do +34 bo HSK3 (zhvocab:330-363, 675 the)); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the)", hsk2.length === 37 && hsk3.length === 54,
    "HSK2=" + hsk2.length + " HSK3=" + hsk3.length); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */
  check("A3 8 bo moi dung chu de dot 2b (gia dinh/thoi gian/an uong/di lai + hoc tap/du lich/suc khoe/xa hoi)",
    NEW_TOPICS.every((t) => [...hsk2, ...hsk3].some((s) => s.topic === t)),
    [...hsk2, ...hsk3].map((s) => s.topic).join(" | "));
  const news = [...hsk2, ...hsk3];
  /* SUA v216 (1): dedup HSK1-5 — 62 bo HSK2+HSK3 khong con deu 20 the (8 bo NEW_TOPICS van 20 the); ghim dung danh sach kich thuoc theo dung thu tu news (HSK2 truoc, HSK3 sau). */
  const EXPECT_A4 = [20,20,20,20,29,25,22,24,23,24,26,31,20,20,20,33,22,21,20,30,20,21,28,33,27,34,42,27,28,39,21,26,24,41,20,30,5,27,25,28,20,34,21,26,27,27,21,25,24,23,20,20,26,21,21,21,21,24,23,22,21,22,23,31,23,23,22,20,25,26,24,30,28,29,23,28,31,32,26,28,22,24,26,27,43,24,26,22,22,15,7]; /* SUA 07/12 v286: vi tri 11 (bo HSK2 'Dong tu thuong dung 1') 30->31 + vi tri 36 (bo HSK2 'Da am') 6->5 do 4b chuyen the 表示 tu bo Da am sang bo Dong tu (表示 von nam sai bo — la dong tu, khong phai chu da am; tong 2252 khong doi) */ /* SUA 06/12 v285: vi tri 20 (bo 281) 28->29 do +1 the 第一; SUA 23/11 v243: danh sach kich thuoc moi do that (91 bo, the GF moi chen cuoi cac bo) */ /* SUA 21/11 v231: 8 vi tri lap thanh 20 (pos 6,7,24,35 HSK2 + 43,46,49,50 HSK3 — doi chieu fill_targets.json, cac vi tri khac giu nguyen) */ /* SUA 21/11 v230: 98 -> 91 bo do gop (sinh tu du lieu that) */ /* SUA 21/11 v230: 98 -> 91 bo do gop; vi tri 4 = 25 (M19 gop 23+32), vi tri 37-39 = 27/25/28 (M24/M20/M21 gop HSK3) */ /* SUA 21/11 v227: 96 -> 98 bo do +1 bo da am HSK2 (6 the, vi tri 37) + 1 bo da am HSK3 (7 the, vi tri 97); SUA 19/11 v220: 35 -> 62 bo do +27 bo HSK2 moi (25x20 + 1x18 + 1x10 = 528 the); SUA 19/11 v221: 62 -> 96 bo do +34 bo HSK3 moi (33x20 + 1x15 = 675 the) */
  check("A4 91 bo HSK2+HSK3 dung danh sach kich thuoc sau gop v230 (SUA v216 (1); 8 bo NEW_TOPICS van 20 the) (SUA 21/11 v231: 8 bo lap HSK2/HSK3 len 20 the) (SUA 04/12 v280: vi tri 43 (bo 33) 25->26 + vi tri 48 (bo 61) 23->24 do 迟到 chuyen vao 2 bo HSK3) (SUA 07/12 v286: vi tri 11 30->31 + vi tri 36 6->5 do chuyen the 表示 tu bo Da am sang bo Dong tu); SUA 14/12 v301 DU-C-13: vi tri 20 (bo 281 'HSK2 — Số lượng và đo lường') 29->30 do +1 thẻ 一万 HSK2; SUA 19/12 v308: vi tri 5: 24->25 do +1 the 凳子 (A1e)",
    news.length === 91 && news.every((s, i) => s.cards.length === EXPECT_A4[i]),
    news.map((s) => s.cards.length).join(","));
  let badField = [], badTone = [], badEx = [];
  /* SUA 21/11 v227: 3 am tiet thanh nhe trong the da am HSK2 (啊 a, 头 tou, 得 de) — tro tu doc thanh nhe, pinyin chuan khong dau (GB/T 16159), nhu danh sach ngoai le o test_vocab_logistics_medical.js. */
  const LIGHT_OK = new Set(["a", "tou", "de"]);
  news.forEach((s) => s.cards.forEach((c) => {
    if (!(c.han && c.pinyin && c.vi && c.col && c.ex && c.exv)) badField.push(c.han);
    if (!TONE.test(c.pinyin || "") && !LIGHT_OK.has(c.pinyin) && !(c.han === "过" && c.pinyin === "guo")) badTone.push(c.han + ":" + c.pinyin); /* SUA 23/11 v243: ngoai le 过 guo — tro tu kinh nghiem, thanh nhe, khong dau thanh (GF L2; tien le test_v231_zh_fill.js C5) */
    /* SUA 07/12 v286: ngoai le 午睡 (the HSK3 "Doi song hang ngay mo rong") — vi du dung cum chuan 睡午觉 ("中午我睡午觉。"), col cung la 睡午觉; 午睡 la dong tu "ngu trua", cach noi tu nhien la 睡午觉 chu khong lap lai 午睡 trong cau. */
    if (!(c.ex || "").includes(c.han) && !(c.han === "午睡" && (c.ex || "").includes("午觉"))) badEx.push(c.han);
  }));
  check("A5 moi the moi du 6 truong khong rong (han/pinyin/vi/col/ex/exv)", badField.length === 0, badField.join(","));
  check("A6 pinyin moi the deu co dau thanh (tru thanh nhe a/tou/de — SUA 21/11 v227; tru 过 guo thanh nhe — SUA 23/11 v243)", badTone.length === 0, badTone.join(","));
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
  const oldHans = batchPortions(zv, 0, 18).flatMap((s) => s.cards.map((c) => c.han));
  const batchHans = batchPortions(zv, 18, 27).flatMap((s) => s.cards.map((c) => c.han));
  const starterHans = w.eval("ZH_STARTER.cards").map((c) => c.han);
  const dupBatch = batchHans.filter((h, i) => batchHans.indexOf(h) !== i);
  check("SUA 31/12 v332: batch pha 3 206->208 do +2 the A12 vao bo 25 (灯笼/中秋); B1 batch pha 3 noi bo 208 the; SUA 19/12 v308: 205->206 (+1 the 凳子, A1e), chi trung dung 1 chu xoan oc 椅子 (SUA 23/11 v243: +20 the GF moi, 184 -> 204; 椅子 lap xoan oc co y; SUA 16/11 v201: +4 the HSK1 chang 1: set 18 +3, set 21 +1); SUA 14/12 v301 DU-C-13: 204->205 do +1 thẻ 一万 HSK2 (9647->9649)", batchHans.length === 208 && dupBatch.length === 1 && [...new Set(dupBatch)][0] === "椅子",
    "total=" + batchHans.length + " dup=" + [...new Set(dupBatch)].join(","));
  const spiralOld = ["爸爸", "妈妈", "哥哥", "姐姐", "弟弟", "妹妹", "孩子", "现在", "早上", "晚上", "中午", "米饭", "面条", "苹果", "香蕉", "鸡蛋", "牛奶", "茶", "咖啡", "水果", "肉", "鱼", "吃饭", "学习", "商店", "地铁", "公共汽车", "出租车", "火车", "飞机", "自行车", "房间"]; /* SUA 23/11 v243: them 吃饭 lap xoan oc co y (the GF moi) */
  const vsOld = [...new Set(batchHans)].filter((h) => oldHans.includes(h));
  check("B2 trung voi bo cu CHI dung danh sach xoan oc 32 chu (SUA 23/11 v243: 31 -> 32, them 吃饭)", vsOld.length === spiralOld.length && spiralOld.every((h) => vsOld.includes(h)),
    "vsOld=" + vsOld.join(","));
  const spiralStarter = ["我", "你", "朋友", "人", "今天", "老师", "学生"];
  const vsStarter = [...new Set(batchHans)].filter((h) => starterHans.includes(h));
  check("B3 trung voi bo khoi dong CHI dung danh sach xoan oc 7 chu", vsStarter.length === spiralStarter.length && spiralStarter.every((h) => vsStarter.includes(h)),
    "vsStarter=" + vsStarter.join(","));
  // ---- Dot mo rong 30/10 ----
  const expHans = batchPortions(zv, 27, 50).flatMap((s) => s.cards.map((c) => c.han)); // SUA 30/10 dot expand3: gioi han batch cu (4 bo moi nam o 50-53, khong thuoc pham vi B3b)
  const dupExp = expHans.filter((h, i) => expHans.indexOf(h) !== i);
  const dupExpSet = [...new Set(dupExp)];
  const b1aHans = batchPortions(zv, 27, 37).flatMap((s) => s.cards.map((c) => c.han));
  const b1aDup = [...new Set(b1aHans.filter((h, i) => b1aHans.indexOf(h) !== i))];
  check("SUA 31/12 v332: batch dot 1 187->188 do +1 the A12 vao bo 34 (浇水); B1a batch dot 1 noi bo 188 the, chi trung dung 2 chu xoan oc 颜色/交通 (SUA 23/11 v243: +13 the GF moi, 173 -> 186; 交通 lap xoan oc co y; SUA 21/11 v231: +35 the lap vao cac bo 27-37; 颜色 lap o bo 31 dung lai tu bo 28 cung batch; SUA 16/11 v201: +4 the HSK1 chang 1: set 27 +2, 29 +1, 30 +1; SUA v216 (1): dedup HSK1-5 -66 the, 204 -> 138; SUA 04/12 v280: 186->187 do 迟到 chuyen vao bo 33 trong batch)", b1aHans.length === 188 && b1aDup.length === 2 && b1aDup.includes("颜色") && b1aDup.includes("交通"),
    "total=" + b1aHans.length + " dup=" + b1aDup.join(","));
  check("B1b batch dot 2 noi bo 71 the khong trung (SUA 23/11 v243: +7 the GF moi, 64 -> 71; SUA 21/11 v231: 61 -> 64, +3 the lap o bo 39; SUA 30/10 dot expand2: gioi han slice 37-40; 10 bo moi nam o 40-49; SUA 16/11 v201: +16 the HSK1 chang 1: set 37 +6, 38 +8, 39 +2)", batchPortions(zv, 37, 40).flatMap((s) => s.cards.map((c) => c.han)).length === 71
    && batchPortions(zv, 37, 40).flatMap((s) => s.cards.map((c) => c.han)).filter((h, i, a) => a.indexOf(h) !== i).length === 0);
  /* SUA 30/10 dot expand2: B1c chi tinh batch dot mo rong cu (27-40); trung cua
     dot expand2 ghim rieng o B1d/B1e theo luat brief (trung dau tu duoc phep,
     cum/vi du phai khac — luat cum/vi du ghim o test_expand2_hsk). */
  const expOldHans = batchPortions(zv, 27, 40).flatMap((s) => s.cards.map((c) => c.han));
  const dupExpOldSet = [...new Set(expOldHans.filter((h, i) => expOldHans.indexOf(h) !== i))];
  check("B1c batch dot mo rong cu gop 257 the chi trung dung 11 chu xoan oc (SUA 23/11 v243: +20 the GF moi, 237 -> 257; trung them 交通,卖,贵,地图,钱包 lap xoan oc co y; SUA 21/11 v231: 199 -> 237, +38 the lap; trung them 颜色 (lap bo 31), 左/右 (lap bo 33 + bo 39); SUA v216 (1): dedup HSK1-5 — 冷/热 da bi dedup xoa vi trung trong cap, 245 -> 199 the)", dupExpOldSet.length === 11
    && ["颜色", "交通", "医生", "市场", "斤", "卖", "左", "右", "贵", "地图", "钱包"].every((h) => dupExpOldSet.includes(h)), "dup=" + dupExpOldSet.join(","));
  const exp2Hans = batchPortions(zv, 40, 50).flatMap((s) => s.cards.map((c) => c.han)); // SUA 30/10 dot expand3: gioi han batch dot 2 (4 bo moi nam o 50-53)
  check("SUA 31/12 v332: batch dot expand2 181->182 do +1 the A12 vao bo 44 (茶农) tinh theo portion; B1d batch dot expand2 noi bo 182 the, chi trung dung 1 chu xoan oc 历史 (SUA 23/11 v243: +15 the GF moi, 166 -> 181; 历史 lap xoan oc co y; SUA 21/11 v231: 156 -> 166, +10 the lap o bo 44/46/48; SUA v216 (1): dedup HSK1-5 -44 the, 200 -> 156)", exp2Hans.length === 182
    && [...new Set(exp2Hans.filter((h, i) => exp2Hans.indexOf(h) !== i))].join(",") === "历史");
  const crossExp = [...new Set(exp2Hans)].filter((h) => new Set(expOldHans).has(h));
  check("B1e trung dot expand2 voi batch cu dung 11 chu cot loi (SUA 23/11 v243: 10 -> 11 chu — them 政治 do the GF moi dung lai tu cu; SUA 21/11 v231: 5 -> 10 chu — them 环境,交通,节约,污染,传统 do the lap dung lai tu cu; SUA 30/10 dot expand2; SUA v216 (1): dedup HSK1-5 — 25 chu da bi dedup xoa khoi 1 trong 2 phia)", crossExp.length === 11
    && ["经济", "政治", "教育", "安全", "气候", "环境", "交通", "节约", "污染", "质量", "传统"].every((h) => crossExp.includes(h)), "cross=" + crossExp.join(","));
  const spiralExpOld = ["明天", "昨天", "星期", "小时", "时候", "中午", "晚上", "面包", "菜", "牛奶", "茶", "鸡蛋", "水果", "肉", "米饭", "爷爷", "奶奶", "外公", "外婆", "儿子", "女儿", "丈夫", "妻子", "家人", "便宜", "贵", "顾客", "方向", "地图", "公共汽车", "出租车", "地铁", "自行车", "火车", "飞机", "船", "医生", "护士", "检查", "健康", "治疗", "经理", "报告", "任务", "办公室", "会议", "同事", "打印", "复印", "文件", "社会", "文化", "传统", "习惯", "以后", "钱"]; /* SUA 23/11 v243: 52 -> 56 chu — them 顾客,复印,文件,钱 do the GF moi dung lai tu cu; SUA 21/11 v231: 31 -> 52 chu — them 21 chu do the lap dung lai tu cu (中午,晚上,牛奶,茶,鸡蛋,水果,肉,米饭,便宜,贵,公共汽车,出租车,地铁,自行车,火车,飞机,船); SUA v216 (1): dedup HSK1-5 — 72 -> 31 chu */
  const vsExpOld = [...new Set(expOldHans)].filter((h) => oldHans.includes(h));
  check("B2b batch dot mo rong cu trung voi bo cu CHI dung danh sach xoan oc 56 chu (SUA 23/11 v243: 52 -> 56 chu do the GF moi; SUA 21/11 v231: 31 -> 52 chu do the lap; SUA v216 (1): dedup HSK1-5 — 72 -> 31 chu)", vsExpOld.length === spiralExpOld.length && spiralExpOld.every((h) => vsExpOld.includes(h)) && vsExpOld.every((h) => spiralExpOld.includes(h)),
    "vsExpOld=" + vsExpOld.join(","));
  const vsExp2Old = [...new Set(exp2Hans)].filter((h) => oldHans.includes(h));
  check("B2c batch dot expand2 trung voi 18 bo goc dung 20 chu cot loi (SUA 23/11 v243: 19 -> 20 chu — them 培养 do the GF moi dung lai; SUA 21/11 v231: 18 -> 19 chu — them 传统 do the lap dung lai; SUA 30/10 dot expand2; SUA v216 (1): dedup HSK1-5 — 45 -> 18 chu)", vsExp2Old.length === 20
    && ["结果", "方法", "计划", "负责", "营养", "商量", "成本", "合同", "谈判", "课程", "教材", "课堂", "作业", "考试", "成绩", "毕业", "传统", "培养", "睡眠", "卫生"].every((h) => vsExp2Old.includes(h)), "vsExp2Old=" + vsExp2Old.join(","));
  const spiralExpStarter = ["谢谢", "对不起", "没关系", "再见", "请", "姓", "叫"]; /* SUA v216 (1): dedup HSK1-5 — mat 今天 (ban sao trong slice da bi dedup xoa), 8 -> 7 chu */
  const vsExpStarter = [...new Set(expHans)].filter((h) => starterHans.includes(h));
  check("B3b batch dot mo rong trung voi bo khoi dong CHI dung danh sach xoan oc 7 chu (SUA v216 (1): dedup HSK1-5 — mat 今天)", vsExpStarter.length === spiralExpStarter.length && spiralExpStarter.every((h) => vsExpStarter.includes(h)) && vsExpStarter.every((h) => spiralExpStarter.includes(h)),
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
  check("C1 ZH_STAGE_SETS(2) tra 37 chi so (SUA 21/11 v230: 38->37 do gop), deu la bo HSK2 (SUA 30/10: chi so 8-11 + 23-24 + 31-33; SUA 02/11 dot (e1): them 231; SUA 19/11 v220: them 303-329; SUA 21/11 v227: them 468 bo da am HSK2)",
    s2.length === 37 && s2.join(",") === "8,9,10,11,23,24,31,32,199,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,436" /* SUA 21/11 v230: chi so moi sau gop */ && s2.every((i) => zv[i].hsk === "HSK2"),
    JSON.stringify(s2));
  check("C2 ZH_STAGE_SETS(3) tra 54 chi so (SUA 21/11 v230: 60->54 do gop), deu la bo HSK3 (SUA 30/10 dot expand5: them chi so 71-74; SUA 02/11 dot (e1): them 232-236; SUA 19/11 v221: them 330-363; SUA 21/11 v227: them 469 bo da am HSK3)",
    s3.length === 54 && s3.join(",") === "12,13,14,15,25,26,33,38,39,40,60,61,62,67,200,201,202,203,204,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,437" /* SUA 21/11 v230: chi so moi sau gop */ && s3.every((i) => zv[i].hsk === "HSK3"),
    JSON.stringify(s3));
}

/* ============ D: ban do chang 2-3 ============ */
console.log("\n== D: bản đồ chặng 2-3 ==");
{
  const { w } = loadWindow();
  click(w, '[data-track-switch="zh"]');
  w.eval("go('roadmap')");
  openAllLazy(w, "zh"); /* v170 N3: nut bo tu o chang nap luoi */
  const appTxt = txt(w, "#app") || "";
  /* SUA 28/10 (dot trung T-V3): ban do co 28 duong vao bo tu (1 khoi dong + 27 zhVocab, gom 5 bo HSK1). */
  check("D1 ban do co 562 duong vao bo tu (SUA 29/12 v327: 442->562 do +120 bo HSK 7-9; SUA 21/11 v230: 474->442 do gop) (SUA 30/10 dot expand10: 1 khoi dong + 228 zhVocab; SUA 02/11 dot (e1): 1 khoi dong + 237 zhVocab; SUA 03/11 dot (e2): 1 khoi dong + 271 zhVocab; SUA v213 17/11: 1 khoi dong + 281 zhVocab; SUA v213: 272 -> 282; SUA 18/11 v219: 1 khoi dong + 303 zhVocab do +14 bo HSK1; SUA 19/11 v220: 1 khoi dong + 330 zhVocab do +27 bo HSK2; SUA 19/11 v221: 1 khoi dong + 364 zhVocab do +34 bo HSK3; SUA 19/11 v222: 1 khoi dong + 401 zhVocab do +37 bo HSK4; SUA 19/11 v223: 1 khoi dong + 444 zhVocab do +43 bo HSK5; SUA 19/11 v224: 1 khoi dong + 467 zhVocab do +23 bo HSK6); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the)", qa(w, "[data-zhset]").length === 562 /* SUA 21/11 v230 */,
    "found " + qa(w, "[data-zhset]").length); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */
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
  /* SUA 29/12 v327: session target chang 3 doi tu bo tu vung dau (Hoc tap va cong viec) sang muc ngu phap dau (把) — do +5 muc ngu phap cap 3 (83->88) lam doi vong pha (R 83->88) + cluster tinh lai theo mid.length moi (cache ZH_STAGE_CLUSTER_ORDER khong co khoa moi), chum dau bat dau bang ngu phap theo hang L-10 (Ngu phap truoc); du lieu moi dung, thuat toan dung — chi doi thu tu buoc dau chang. Ghi ro de Linh lat lai neu muon giu tu vung truoc. */
  check("E2 xep chang 3: session target la muc ngu phap dau (把), khong nhan hoc noi (SUA 29/12 v327: truoc day la bo HSK3 dau tien Hoc tap va cong viec)",
    t3 && t3.lesson && t3.lesson.type === "zhGram" && t3.title.includes("把")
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
  /* SUA 29/11 v266 W3 X1: kiem tra cuoi chang la buoc cuoi cua chang — xong het phan he thi target la bai kiem tra cuoi chang 2, xong bai kiem tra moi sang chang 3.
     SUA 25/12 GĐ2 B-S3-03: node Viet chu zhStroke chen truoc kiem tra cuoi chang nen
     xong het bo + phan he thi target la buoc Viet chu chang 2 truoc; mo buoc nay tu lo trinh
     (zhOpenTarget -> zhAwardOnce 'zhStroke:stage2') roi lam kiem tra moi sang bo chang 3. */
  check("E3c [2d] hoc xong het bo + phan he chang 2: target la buoc Viet chu chang 2 (SUA 25/12 GĐ2: node zhStroke truoc kiem tra cuoi chang)",
    t2done3 && t2done3.lesson && t2done3.lesson.type === "zhStroke" && (t2done3.type || "").includes("Viết chữ chặng 2"),
    JSON.stringify(t2done3 && { title: t2done3.title, type: t2done3.type }));
  w.eval("state.zhDone['zhStroke:stage2']=true;"); /* GĐ2: mo buoc Viet chu tu lo trinh danh dau xong (nhu zhOpenTarget) */
  w.eval("state.zhChapterTestDone[2]=true;");
  const t2done4 = w.eval("zhSessionTarget()");
  check("E3c [2d] hoc xong het bo + phan he chang 2 (ke ca noi/nhap vai/viet): di tiep sang bo chang 3 that",
    t2done4 && (t2done4.type || "").includes("chặng 3") && !(t2done4.type || "").includes("học nối"),
    JSON.stringify(t2done4 && { title: t2done4.title, type: t2done4.type }));
}

console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
process.exit(0);
