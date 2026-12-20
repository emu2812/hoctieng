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
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return { dom, w };
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function toZh(w) { click(w, '[data-track-switch="zh"]'); }
function toPracticeZh(w) { toZh(w); w.eval("go('practice')"); }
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
    check("A1 du 30 chu co du lieu net", Array.isArray(zs) && zs.length === 30, "found " + (zs && zs.length));
    check("A2 moi chu: so net == so path, <=6 net", zs.every((e) => e.st.length === e.d.length && e.st.length >= 1 && e.st.length <= 6), zs.map((e) => e.han + e.st.length).join(" "));
    check("A3 han khong trung, moi chu 1 ky tu", new Set(zs.map((e) => e.han)).size === 30 && zs.every((e) => e.han.length === 1));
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
    check("B2 co muc Viet chu (#zhStrokeCard) + ghi ro pham vi Dot 1", !!w.document.querySelector("#zhStrokeCard") && (txt(w, "#zhStrokeCard") || "").includes("Đợt 1: 30 chữ nét đơn giản — sẽ bổ sung dần"));
    check("B3 danh sach viet chu du 30 nut", qa(w, "[data-zhstroke-list]").length === 30, "found " + qa(w, "[data-zhstroke-list]").length);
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
    check("D3 the 你 chua co du lieu net: ghi dung cau 'Chưa có thứ tự nét cho chữ này'", (txt(w, "#app") || "").includes("Chưa có thứ tự nét cho chữ này"));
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
    check("E7 bam Ve danh sach viet chu: ve tab Luyen tap Trung", !!w.document.querySelector("#zhStrokeCard"));
    check("E8 chu khong co video: ham video bao loi ro, khong khung trong lang le", w.eval("zhStrokeVideoHTML({han:'你'})").includes("Chưa có video mẫu") && !w.eval("zhStrokeVideoHTML({han:'你'})").includes("<iframe"));
    check("E9 ban do video du 30/30, ID khop tung chu, dung dinh dang, khong ID cam", (() => { const mv = w.eval("ZH_WRITE_VIDEOS"); const zs = w.eval("ZH_STROKES"); const banned = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"]; return mv && Object.keys(mv).length === 30 && zs.every((e) => mv[e.han] && /^[A-Za-z0-9_-]{11}$/.test(mv[e.han]) && !banned.includes(mv[e.han])); })());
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
    check("F3 ban do ghi dung hien trang: viet chu + tu dien da mo trong tab Luyen tap", roadTxt.includes("đã mở trong tab Luyện tập"));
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
