/* Test jsdom dot 2f "Tu dien bam tra + Viet chu tuong tac track Trung" (26/10/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_zh_modules_4.js
   Hoc mau harness tu test_zh_modules_3.js (tach script inline, eval
   config + content + content-new + inline, bo qua man mo dau bang nut
   khach + chon tieng Anh, roi chuyen track sang tieng Trung).
   Assert: (1) ZH_STROKES du 30 chu, moi chu so net == so path, <=6 net,
   han khong trung; (2) tab Luyen tap Trung co o "Tra tu" + muc "Viet chu"
   (30 nut, ghi ro "Dot 1: 30 chu net don gian — se bo sung dan"); (3) tra tu
   tim duoc theo ca 3 cach (chu Han, pinyin khong dau, nghia Viet co/khong
   dau), khong thay thi bao trung thuc "Chua co tu nay trong kho", nut
   "Toi the" mo dung the/bo; (4) bam chu Han tren the tu vung mo dung popup
   tu dien cua tu do; (5) man viet chu: video mau youtube-nocookie cua dung chu (27/10/2026:
   bo hoat hinh net ve AI theo lenh Bui, thay bang video tim san), co nut
   Nghe doc chu (zh-CN), khung tap viet + nut Hien mau mo + nut Cham diem
   (may uoc luong);
   (6) the chua co du lieu net hien dung cau "Chua co thu tu net cho chu nay";
   (7) ghi chu "se mo o dot sau" ve 2 muc nay da het; (8) session target
   KHONG doi trong dot nay (khong co zhStroke/zhDict), khong them khoa
   state; (9) tab Luyen tap track Anh khong bi anh huong. Khong hoan doi
   file that. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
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
      }, 0); return r;
    },
  };
}

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try {
    Object.defineProperty(w.navigator, "mediaDevices", {
      value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) },
      configurable: true,
    });
  } catch (e) { w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }; }
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  /* PIN-B3 v304 S1: nut land da bo; onboarding 1 man chan tab — dat track ZH + state truc tiep. */
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.track='zh'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return { dom, w };
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function toZh(w) { click(w, '[data-track-switch="zh"]'); }
function toPracticeZh(w) { toZh(w); w.eval("go('practice')"); /* SUA 13/12 v300 N4: cum G1-G6 bi park luc mo tab — mo het cum truoc roi moi kiem (khoi phuc hanh vi v299 cho moi caller). */ ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); }
function openStarterCard(w, idx) {
  w.eval("state.zhPos['starter'] = " + idx + "; openLesson({type:'zhVocab', setKey:'starter'})");
}
function setDictQuery(w, q) {
  const inp = w.document.querySelector("#zhDictInput");
  if (!inp) throw new Error("không thấy #zhDictInput");
  inp.value = q;
  click(w, "#zhDictBtn");
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

async function main() {
  /* ============ A: du lieu net ============ */
  console.log("\n== A: du lieu net ==");
  {
    const { w } = loadWindow();
    const zs = w.eval("ZH_STROKES");
    check("SUA 30/12 v328: 2120->3076 (+956 so do net); A1 du 2120 chu co du lieu net (SUA v213: 30 -> 50 do +20 chu: 日月山川田口目耳手足心木土竹大下中王白石; SUA v214 (c): 50 -> 368 do +318 chu HSK1; SUA v215 (b): 368 -> 370, +2 chu 是/呢; SUA 18/11 v219: 370 -> 439, +69 chu HSK1; SUA 21/11 v229: 439 -> 2115, +1676 chu HSK2-6; SUA 26/12: 2115 -> 2120, +5 chu 凳姻瓦亥帖 S2-1/S2-3)", Array.isArray(zs) && zs.length === 3076, "found " + (zs && zs.length));
    check("A2 moi chu: so net == so path, <=24 net (SUA v213: cap 6 -> 7 — chi 足 co 7 net, cac chu khac <=6; SUA v214 (c): cap 7 -> 17 — chu nhieu net nhat la 臂 17 net, cac chu HSK1 moi co toi 17 net; SUA 21/11 v229: cap 17 -> 23 — chu nhieu net nhat la 罐 23 net; SUA 30/12 v328: cap 23 -> 24 — chu nhieu net nhat la 矗 24 net, dung GF/hanzi-writer-data)", zs.every((e) => e.st.length === e.d.length && e.st.length >= 1 && e.st.length <= 24), zs.map((e) => e.han + e.st.length).join(" "));
    check("SUA 30/12 v328: 2120->3076 (+956 so do net); A3 han khong trung, moi chu 1 ky tu (SUA v213: 30 -> 50 chu; SUA v214 (c): 50 -> 368 chu; SUA v215 (b): 368 -> 370, +2 chu 是/呢; SUA 18/11 v219: 370 -> 439, +69 chu HSK1; SUA 21/11 v229: 439 -> 2115, +1676 chu HSK2-6; SUA 26/12: 2115 -> 2120)", new Set(zs.map((e) => e.han)).size === 3076 && zs.every((e) => e.han.length === 1));
    check("A4 mau: 人 2 net (撇,捺), 好 6 net, 早 6 net dung thu tu", (() => {
      const by = (h) => zs.find((e) => e.han === h);
      return by("人").st.join("|") === "撇|捺" && by("好").st.length === 6 && by("早").st.join("|") === "竖|横折|横|横|横|竖";
    })(), zs.filter((e) => ["人", "好", "早"].includes(e.han)).map((e) => e.han + ":" + e.st.join(",")).join(" ; "));
    check("A5 moi chu co pinyin + nghia + nguon tu kho", zs.every((e) => e.py && e.vi && e.src));
  }

  /* ============ B: tab Luyen tap Trung ============ */
  console.log("\n== B: tab Luyen tap Trung ==");
  {
    const { w } = loadWindow();
    toPracticeZh(w);
    check("B1 co o Tra tu (#zhDictCard + input + nut)", !!w.document.querySelector("#zhDictCard") && !!w.document.querySelector("#zhDictInput") && !!w.document.querySelector("#zhDictBtn"));
    check("B2 co muc Viet chu (#zhStrokeCard) + ghi ro pham vi 3077 chu (SUA 30/12 v328: 2121->3077, 2120->3076, 1 chu chua co video->957 chu) (SUA 05/12 v284: 2115->2117 do v284-18 nhan them chu 〇 (khong co net) + 姻 (chua co so do/video) vao pham vi viet chu, 2.115 chu van co so do; SUA v213: 30 -> 50 chu; SUA v214 (c): 50 -> 368 chu, text doi thanh '370 chữ — sẽ bổ sung dần' (SUA v215 (b): 368 -> 370); SUA 18/11 v219: 370 -> 439, text doi thanh '439 chữ — sẽ bổ sung dần'; SUA 21/11 v228: text doi thanh '439 chữ — mỗi chữ đều có sơ đồ thứ tự nét (30 chữ có thêm video mẫu)'; SUA 21/11 v229: text doi thanh '2.115 chữ — mỗi chữ đều có sơ đồ thứ tự nét (30 chữ có thêm video mẫu)'; SUA 24/11 v248: text doi thanh '2.115 chữ — mỗi chữ đều có sơ đồ thứ tự nét (2.109 chữ có video mẫu; 6 chữ chưa có: 之 俚 忐 忑 素 霾)'; SUA 26/12: text doi thanh '2.121 chữ — 2.120 chữ có sơ đồ thứ tự nét (2.119 chữ có video mẫu; 1 chữ chưa có: 之; chữ 〇 không có nét nên không có sơ đồ/video)')", !!w.document.querySelector("#zhStrokeCard") && (txt(w, "#zhStrokeCard") || "").includes("3.077 chữ — 3.076 chữ có sơ đồ thứ tự nét (2.119 chữ có video mẫu; 957 chữ chưa có video mẫu; chữ 〇 không có nét nên không có sơ đồ/video)"));
    check("SUA 30/12 v328: 2120->3076 (+956 so do net); B3 danh sach viet chu du 2120 nut (SUA v213: 30 -> 50 chu; SUA v214 (c): 50 -> 368 nut; SUA v215 (b): 368 -> 370 nut; SUA 18/11 v219: 370 -> 439 nut; SUA 21/11 v229: 439 -> 2115 nut; SUA 26/12: 2115 -> 2120 nut)", qa(w, "[data-zhstroke-list]").length === 3076, "found " + qa(w, "[data-zhstroke-list]").length);
    check("B4 bam chu trong danh sach: mo dung man viet chu do", (() => {
      const b = w.document.querySelector('[data-zhstroke-list="水"]');
      if (!b) return false;
      b.click();
      return w.eval("curLesson") && w.eval("curLesson.type") === "zhStroke" && w.eval("curLesson.han") === "水";
    })());
  }

  /* ============ C: tra tu 3 cach + khong thay + toi the ============ */
  console.log("\n== C: tra tu ==");
  {
    const { w } = loadWindow();
    toPracticeZh(w);
    setDictQuery(w, "你");
    check("C1 tra theo chu Han 你: thay dung the (nǐ — bạn)", (txt(w, "#zhDictResults") || "").includes("nǐ") && (txt(w, "#zhDictResults") || "").includes("bạn"));
    setDictQuery(w, "xiexie");
    check("C2 tra theo pinyin khong dau xiexie: thay 谢谢 (xièxie — cảm ơn)", (txt(w, "#zhDictResults") || "").includes("谢谢") && (txt(w, "#zhDictResults") || "").includes("xièxie"));
    setDictQuery(w, "cảm ơn");
    check("C3 tra theo nghia Viet co dau 'cảm ơn': thay 谢谢", (txt(w, "#zhDictResults") || "").includes("谢谢"));
    setDictQuery(w, "cam on");
    check("C4 tra theo nghia Viet khong dau 'cam on': thay 谢谢", (txt(w, "#zhDictResults") || "").includes("谢谢"));
    setDictQuery(w, "zzzqqq");
    check("C5 khong thay: bao trung thuc 'Chưa có từ này trong kho'", (txt(w, "#zhDictResults") || "").includes("Chưa có từ này trong kho"));
    setDictQuery(w, "cảm ơn");
    const g = w.document.querySelector("[data-zhdictgoto]");
    check("C6 ket qua co nut Toi the", !!g);
    if (g) g.click();
    check("C7 bam Toi the: mo dung the tu vung 谢谢 (bo khoi dong, vi tri 7)", w.eval("curLesson") && w.eval("curLesson.type") === "zhVocab" && w.eval("curLesson.setKey") === "starter" && w.eval("state.zhPos['starter']") === 7 && (txt(w, "#zhCardHan") || "") === "谢谢", "type=" + (w.eval("curLesson") && w.eval("curLesson.type")) + " pos=" + w.eval("state.zhPos['starter']") + " han=" + txt(w, "#zhCardHan"));
  }

  /* ============ D: bam chu Han tren the -> popup + nut net ============ */
  console.log("\n== D: popup tu dien tren the ==");
  {
    const { w } = loadWindow();
    toZh(w);
    openStarterCard(w, 0);
    check("D1 the dau bo khoi dong la 你", (txt(w, "#zhCardHan") || "") === "你");
    click(w, "#zhCardHan");
    check("D2 bam chu Han: mo popup dung tu (你, nǐ, bạn)", !!w.document.querySelector("#zhDictPopup") && (txt(w, "#zhDictPopup") || "").includes("nǐ") && (txt(w, "#zhDictPopup") || "").includes("bạn"));
    /* SUA v214 (c): 你 da co du lieu net (7 net) nen doi sang 是 (the 3 bo khoi dong) — 1 trong 2 chu HSK1 chua co net (cung 呢). SUA v215 (b): 是/呢 da co du lieu net — popup cho 是 gio co nut 'Xem cách viết: 是', khong con cau 'Chưa có...'. */
    { const cl0 = w.document.querySelector("#zhPopClose"); if (cl0) cl0.click(); }
    openStarterCard(w, 3);
    check("D3a the 3 bo khoi dong la 是", (txt(w, "#zhCardHan") || "") === "是");
    click(w, "#zhCardHan");
    check("D3 the 是 da co du lieu net (SUA v215 (b)): co nut 'Xem cách viết: 是', khong con cau 'Chưa có thứ tự nét cho chữ này'", (txt(w, "#app") || "").includes("Xem cách viết: 是") && !!w.document.querySelector('[data-zhstroke="是"]') && !(txt(w, "#app") || "").includes("Chưa có thứ tự nét cho chữ này"));
    const cl = w.document.querySelector("#zhPopClose");
    if (cl) cl.click();
    check("D4 bam Dong: popup bien mat", !w.document.querySelector("#zhDictPopup"));
    openStarterCard(w, 19);
    check("D5 the 人 co du lieu net: co nut 'Xem cách viết: 人'", (txt(w, "#app") || "").includes("Xem cách viết: 人") && !!w.document.querySelector('[data-zhstroke="人"]'));
    const sb = w.document.querySelector('[data-zhstroke="人"]');
    if (sb) sb.click();
    check("D6 bam nut net: mo man viet chu 人", w.eval("curLesson") && w.eval("curLesson.type") === "zhStroke" && w.eval("curLesson.han") === "人");
    openStarterCard(w, 8);
    check("D7 the 2 chu 再见: co nut net cho chu thanh phan (再/见)", !!w.document.querySelector('[data-zhstroke="再"]') && !!w.document.querySelector('[data-zhstroke="见"]'));
  }

  /* ============ E: man viet chu ============ */
  /* SUA 28/10 (dot gan video thay): video chu Nhan doi tu hIZjig-uYMI sang Yhihx--4_-Q —
     video cu mo thu that chi hien chu hoan chinh san, khong ve tung net theo thu tu; video moi
     trainchinese da mo thu that ve dung thu tu pie truoc, na sau. Khong phai test hong. */
  console.log("\n== E: man viet chu ==");
  {
    const { w } = loadWindow();
    toZh(w);
    w.SpeechSynthesisUtterance = function (t) { this.text = t; };
    w.speechSynthesis = { cancel() {}, speak(u) { w.__spoken = u; }, getVoices() { return []; } };
    w.eval("lessonStart = Date.now(); openLesson({type:'zhStroke', han:'人'})");
    /* 27/10/2026 — DOI HANH VI THEO LENH BUI: bo hoat hinh net ve AI, thay bang
       video mau. Cac check E1/E2/E4-E9 cu (nut Phat/Tam dung/Phat lai/Tung net,
       dong "Net x/y", dem path SVG) da doi thanh check video; khong phai test hong. */
    check("E1 man viet chu 人: co iframe video mau youtube-nocookie (ID Yhihx--4_-Q) + nut Nghe doc chu, KHONG con nut Phat/Tam dung/Phat lai/Tung net/khung net", !!w.document.querySelector("#zhStrokeVideoFrame") && (w.document.querySelector("#zhStrokeVideoFrame").getAttribute("src") || "").includes("youtube-nocookie") && (w.document.querySelector("#zhStrokeVideoFrame").getAttribute("src") || "").includes("Yhihx--4_-Q") && !!w.document.querySelector("#zhStrokeListen") && !w.document.querySelector("#zhStrokePlay") && !w.document.querySelector("#zhStrokePause") && !w.document.querySelector("#zhStrokeReplay") && !w.document.querySelector("#zhStrokeNext") && !w.document.querySelector("#zhStrokePrev") && !w.document.querySelector("#zhStrokeStage") && !w.document.querySelector("#zhStrokeInfo"));
    check("E2 hien tong so net + video mau, khong co link Mo tren YouTube", (txt(w, "#app") || "").includes("Tổng số nét: 2") && !!w.document.querySelector("#zhStrokeVideoFrame") && !(txt(w, "#app") || "").includes("Mở trên YouTube"));
    check("E3 co khung tap viet + nut Hien mau mo + nut Viet tu tri nho, KHONG con nut Cham diem / ghi may uoc luong", !!w.document.querySelector("#zhWriteCanvas") && !!w.document.querySelector("#zhCanvasModel") && !!w.document.querySelector("#zhRecallBtn") && !w.document.querySelector("#zhCanvasScore") && !(txt(w, "#app") || "").includes("máy ước lượng") && !(txt(w, "#app") || "").includes("Chấm điểm"));
    click(w, "#zhStrokeNextChar");
    check("E4 bam Chu sau: sang chu 上, iframe doi sang ID video cua 上 (nlOf7i1B8n4)", w.eval("curLesson") && w.eval("curLesson.han") === "上" && (w.document.querySelector("#zhStrokeVideoFrame").getAttribute("src") || "").includes("nlOf7i1B8n4"));
    click(w, "#zhStrokePrevChar");
    check("E5 bam Chu truoc: ve chu 人, iframe ve ID video cua 人 (Yhihx--4_-Q)", w.eval("curLesson") && w.eval("curLesson.han") === "人" && (w.document.querySelector("#zhStrokeVideoFrame").getAttribute("src") || "").includes("Yhihx--4_-Q"));
    click(w, "#zhStrokeListen");
    check("E6 bam Nghe doc chu: doc dung chu 人 bang giong zh-CN", !!w.__spoken && w.__spoken.text === "人" && w.__spoken.lang === "zh-CN", w.__spoken ? w.__spoken.text + "/" + w.__spoken.lang : "không đọc");
    click(w, "#zhStrokeBackList");
    /* SUA 13/12 v300 N4 (sua 14/12): #zhStrokeCard o cum G3 — ve danh sach thi tab render lai, cum dong + park; mo G3 truoc roi moi kiem (nhu test_zh_stroke_nav.js N9). */
    (function () { var c = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
    check("E7 bam Ve danh sach viet chu: ve tab Luyen tap Trung", !!w.document.querySelector("#zhStrokeCard"));
    check("E8 chu khong co video: ham video bao loi ro, khong khung trong lang le (SUA 24/11 v248: 你 da co video, doi sang 之)", w.eval("zhStrokeVideoHTML({han:'之'})").includes("Chưa có video mẫu") && !w.eval("zhStrokeVideoHTML({han:'之'})").includes("<iframe"));
    check("E9 ban do video du 2119/3076 chu, ID khop tung chu, dung dinh dang, khong ID cam; 957 chu chua co video (之 + 956 chu moi chang 7) (SUA 24/11 v248: +2079 video da kiem chung; SUA 26/12: +10 video 俚素忐忑霾凳姻瓦亥帖; SUA 30/12 v328: 1->957 chu chua co video, missing6 mo rong thanh danh sach day du 957 chu)", (() => { const mv = w.eval("ZH_WRITE_VIDEOS"); const zs = w.eval("ZH_STROKES"); const banned = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"]; const missing6 = ["之","丐","丘","丙","丛","丫","丸","丹","乃","乖","乞","亦","亩","亭","仆","仇","仙","伐","伺","佑","佣","侃","侈","侍","侣","侥","侨","侮","俊","俏","俘","俭","俯","倔","倘","倚","倦","催","僧","僵","僻","兀","兆","兜","兢","兹","兽","冗","冤","冶","凄","凋","凌","凑","凝","凤","凯","凰","凸","凹","函","凿","刁","刨","刹","剃","削","剔","剥","劈","劫","勉","勋","勒","勘","募","勾","勿","匪","卉","卓","卜","卤","卦","卵","厄","叛","叨","叭","叮","叼","吏","君","吝","吟","吩","吭","吻","吼","呈","呐","呕","呛","呜","呵","呻","咐","咕","咙","咧","咽","哀","哄","哆","哑","哗","哨","哺","哼","哽","唆","唐","唠","唬","唾","啃","啬","啰","啸","喇","喉","喘","喧","嗅","嗓","嗜","嗦","嘀","嘈","嘱","嘲","噩","嚏","嚣","嚷","囊","囚","囱","坊","坎","坑","坟","坠","坪","坷","垂","垦","垫","垮","堕","堡","堪","塌","塘","墅","墟","壳","夯","夷","奚","奠","奢","奥","奴","奸","妄","妆","妒","妖","妨","姆","姜","姿","娇","婉","婪","婿","媚","媲","嫁","嫂","嫉","嫩","嬉","孔","孕","孪","宰","寐","寝","寡","寥","寨","尸","屁","屈","屉","屎","屑","屠","屡","屹","屿","岂","岔","岖","岩","岭","岳","峙","峡","峭","峻","崎","崖","崛","崩","嵌","巡","巷","帆","帐","帕","帚","帜","帷","幄","幢","庇","庙","廓","廷","弈","弛","弥","弦","彬","彰","徊","徐","徘","徙","徽","怂","怖","怠","怡","怯","恍","恕","恤","恭","恳","恼","恿","悦","悴","悼","惋","惕","惬","惭","惮","惹","愣","慎","慑","慷","憋","憔","憧","憨","憬","懈","戈","戳","扒","扛","扯","扳","抉","抖","抛","抠","抡","抨","抹","拄","拇","拌","拎","拓","拙","拢","拦","拧","拯","拱","拳","拴","拽","挎","挚","挟","挠","挪","挽","捂","捅","捆","捍","捎","捏","捞","捣","捧","捶","捷","掀","掐","掠","掰","掷","掺","揉","揍","揠","揣","揪","揽","搀","搁","搂","搅","搏","搓","携","摧","撇","撒","撕","撬","撰","撵","撼","擅","擎","攀","攒","攘","敛","敞","敦","敷","斟","斥","斧","斩","旬","旭","旷","昂","昔","昧","昼","晃","晶","暄","暧","暨","暮","曙","曝","曰","朦","朱","朴","朽","杖","杜","杨","枉","枕","枚","枢","枣","枯","柄","柏","柬","柳","栋","栖","栽","桂","框","桑","桨","桩","桶","梢","梭","梳","棍","棘","棱","棺","椭","椰","楷","榨","槐","槛","橱","檐","歪","歹","歼","殃","殷","毅","毙","毯","氏","氓","汪","汹","沏","沐","沛","沧","沸","沼","沾","泌","泞","泣","泰","泽","洲","洽","浊","浑","浩","浴","浸","涂","涌","涕","涛","涡","涤","涩","涮","涯","涵","淀","淆","淌","淤","淳","渊","渗","渣","渺","湃","湛","溃","溅","溜","溢","溪","溯","溶","溺","滔","滤","滨","漆","漾","潇","潦","潭","澄","澈","澎","澜","瀑","瀚","灶","灼","灿","炊","炖","炫","炬","烁","烘","烛","烹","焕","焙","焚","焰","煌","煎","煲","煽","熄","熏","熙","熨","燕","爪","爹","牡","犀","犬","狈","狡","狭","狸","狼","猎","猖","猩","猾","玄","琐","瑕","瑞","瑰","璀","璨","瓣","甘","甩","甸","畏","畔","畜","畴","畸","疆","疙","疤","疵","痕","痪","痰","痹","瘟","瘤","瘩","瘫","瘸","癌","皱","盏","盯","盹","眉","眨","眯","眶","眺","睐","睦","睬","睹","瞄","瞎","瞒","瞩","瞪","瞻","矗","矢","矣","矫","砌","砸","碟","碧","磅","磊","磕","礁","祀","祈","祭","祷","祸","禽","禾","秃","秤","秧","秽","稀","稚","稠","稻","稽","窃","窄","窍","窑","窒","窘","窜","窝","窟","窥","窿","竖","竣","竭","竿","笛","笼","筐","筒","篷","簇","簸","籽","粒","粕","粪","粹","糙","紊","絮","纤","纬","纱","纺","纽","绅","绊","绑","绞","绯","绰","绳","绵","绷","绽","缀","缅","缆","缉","缕","缚","缝","缠","缤","缸","罕","罗","翁","翔","翘","翠","翼","耍","耘","耸","耽","耿","聆","聋","肆","肇","肖","肢","肴","肾","胎","胚","胧","脊","腊","腔","腕","腥","腹","腾","膛","臀","臣","舔","舵","舶","艇","芒","芝","芬","芭","芳","芽","苍","苛","苟","茁","茂","茉","茎","茫","荆","荡","荤","荧","荫","荷","莅","莉","莲","莹","莽","菇","菩","萌","萍","萎","萝","萧","萨","董","葱","蒂","蒜","蒸","蔑","蔓","蔚","蔼","蔽","蕴","蕾","藐","藤","藻","蘑","蘸","虏","虐","虔","虾","蚀","蚊","蛀","蛮","蜡","蝇","螃","螺","蟹","衅","衍","衔","衷","袍","袱","裔","裳","裸","褒","覆","觅","誓","譬","讥","讳","讹","诀","诠","诡","诧","诫","诬","诱","诽","谍","谎","谜","谤","谴","豚","豹","贞","贤","贩","贪","贬","贮","贱","贼","贾","贿","赁","赂","赃","赋","赎","赐","赘","赫","赴","趁","趴","跤","跷","踊","踹","蹊","蹋","蹦","蹬","蹭","躁","躯","轰","轴","轿","辕","辖","辗","辙","辜","辨","辫","辰","辱","辽","迄","迈","迪","迭","迸","逊","逗","逝","逞","逮","遏","遛","遣","遥","遮","邃","邪","鄙","酌","酗","酝","酣","酥","酪","酬","酵","酿","钉","钙","钝","钞","钧","钮","铲","铸","锄","锈","锐","锡","锤","锲","镶","闺","阀","阁","阎","阱","陈","陋","陡","陨","陵","隘","隙","隶","雀","雁","雅","雌","霉","霍","霸","靴","靶","鞭","顷","颂","颇","颊","颓","颖","颠","颤","飘","飙","饪","饲","饵","饶","馁","馅","馋","馨","驭","驮","驯","驰","骇","骏","骚","骤","髓","髦","魁","魄","魔","鲤","鲸","鳄","鸦","鸽","鹅","鹏","鹤","鹰","鹿","麟","黎","黏","鼎","龟"]; return mv && Object.keys(mv).length === 2119 && zs.every((e) => mv[e.han] ? (/^[A-Za-z0-9_-]{11}$/.test(mv[e.han]) && !banned.includes(mv[e.han])) : missing6.includes(e.han)) && missing6.every((h) => !mv[h]); })());
  }

  /* ============ F: ghi chu dot sau + session target + track Anh ============ */
  console.log("\n== F: ghi chu + session target + track Anh ==");
  {
    const { w } = loadWindow();
    toZh(w);
    w.eval("go('roadmap')");
    const roadTxt = txt(w, "#app") || "";
    check("F1 ban do het cau 'viết chữ và từ điển bấm tra sẽ mở ở đợt sau'", !roadTxt.includes("viết chữ và từ điển bấm tra sẽ mở ở đợt sau"));
    check("F2 ban do het cum cu 'từ điển bấm tra, thi thử HSK) vẫn mở ở đợt sau'", !roadTxt.includes("từ điển bấm tra, thi thử HSK) vẫn mở ở đợt sau"));
    check("F3 ban do ghi dung hien trang: viet chu + tu dien da mo trong tab Luyen tap (SUA v304 S1: doan gioi thieu ban do rut gon — cau cu 'da mo trong tab Luyen tap' doi thanh 'Viết chữ (2.121 chữ) và từ điển ở tab Luyện tập.'; SUA 26/12: 2117->2121; SUA 30/12 v328: 2.121->3.077)", roadTxt.includes("Viết chữ (3.077 chữ) và từ điển ở tab Luyện tập"));
    const tgt = w.eval("zhSessionTarget()");
    check("F4 session target KHONG doi: khong phai zhStroke/zhDict", !!tgt && tgt.lesson && tgt.lesson.type !== "zhStroke" && tgt.lesson.type !== "zhDict", JSON.stringify(tgt && tgt.lesson));
    check("F5 khong them khoa state zhStroke/zhDict", w.eval("!('zhStroke' in state) && !('zhDict' in state)") === true);
    w.eval("state.track = 'en'; go('practice')");
    check("F6 tab Luyen tap track Anh khong co khoi Tra tu / Viet chu cua Trung", !w.document.querySelector("#zhDictCard") && !w.document.querySelector("#zhStrokeCard"));
  }

  console.log("\n==== KET QUA: PASS " + pass + " / FAIL " + fail + " ====");
  if (failures.length) console.log("FAILURES: " + failures.join(" | "));
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack ? e.stack : e)); process.exit(1); });
