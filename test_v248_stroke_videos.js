/* v248: video net chu ZH 30 -> 2109/2115 + TP 0 -> 30/65.
   ZH: 2.079 video moi da kiem chung (2.015 trainchinese + 64 kenh khac);
   6 chu chua co video tung chu (之 俚 忐 忑 素 霾 — tim 3 vong).
   SUA 26/12: +5 video (俚 素 HanziPaper; 忐 忑 霾 Chinese Dictionary — da kiem yt-dlp co stream) -> 2114/2115, chi con 之 chua co; +5 video nua cho 5 chu moi co net (凳 姻 瓦 亥 帖, worker 2 them S2-1/S2-3) -> 2119/2120, van chi con 之 chua co.
   TP: 30 muc video nhom co chapter YouTube ghi ro tung chu + start/end
   (evidence scratch-v248/tp_videos.json, tp_segs.json); 35 muc chua co
   (11 nguyen am doi + 24 am tiet). Render TP seek dung chapter (mau v247).
   Kiem: (a) cache v248 (am phu dinh dang an toan) + chuoi cam QT-09 = 0;
   (b) dem that ZH 2120/2119/1 + TP 65/30/35 + ID hop le + seg hop le; (SUA 26/12: 2109->2119, 6->1; 2115->2120 do worker 2 them 5 muc net)
   (c) render ZH: 日 co iframe dung ID, 之 khong video + SVG 3 net,
   日 SVG 4 net dung thu tu GF, 语 net #2 = 横折提 (v232);
   (d) render TP: ㄱ iframe seek start=12&end=22 + caption video nhom,
   가 seek 23/274, ㅢ khong video + SVG; (e) text nguoi dung thay ZH/TP.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v248_stroke_videos.js
   tai ~/workspace/ielts-rebuild */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const contentNewSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }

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
      add(v) { const r = mkReq(); const c = Object.assign({}, v); if (st.keyPath && c[st.keyPath] == null) c[st.keyPath] = st.nextId++; st.records.push(c); r._ok(c[st.keyPath]); return r; },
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
  /* PIN-B3 v304 S1: #land* da bo; onboarding 1 man — dat state truc tiep. */
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; render();"); } catch (e) {}
  return { dom, w };
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function openZhStroke(w, han, extra) {
  const ex = extra ? ", " + extra : "";
  w.eval("curLesson={type:'zhStroke', han:'" + han + "'" + ex + "}; renderZhStroke(document.getElementById('app'), curLesson);");
}
function openTpStroke(w, han) {
  w.eval("curLesson={type:'tpStroke', han:'" + han + "'}; renderTpStroke(document.getElementById('app'), curLesson);");
}

(async function main() {
  /* ============ A: cache + chuoi cam ============ */
  console.log("\n== A: cache + chuoi cam ==");
  {
    check("A1 sw.js CACHE_VERSION = ielts-cache-v333; SUA 11/12 v294: cache v293->v294", /var CACHE_VERSION = "ielts-cache-v333"/.test(swSrc));
    check("A2 sw.js v268===0 && v269===1 (am phu dinh dang an toan); SUA 11/12 v294: cache v293->v294", (swSrc.match(/ielts-cache-v304/g) || []).length === 0 && (swSrc.match(/ielts-cache-v333/g) || []).length === 1,
      "v268=" + (swSrc.match(/ielts-cache-v304/g) || []).length + " v269=" + (swSrc.match(/ielts-cache-v333/g) || []).length);
    const noW2v = ["index.html", "sw.js", "content.js", "content-new.js"].every(f => fs.readFileSync(path.join(DIR, f), "utf8").indexOf("Wav2Vec"+"2") < 0);
    check("A3 chuỗi cấm QT-09 = 0 trong 4 file (index/sw/content/content-new)", noW2v);
  }

  /* ============ B: dem ZH ============ */
  console.log("\n== B: dem ZH ==");
  {
    const { w } = loadWindow();
    const zs = w.eval("ZH_STROKES");
    const mv = w.eval("ZH_WRITE_VIDEOS");
    check("B1 ZH_STROKES = 2120 chu (SUA 26/12: 2115->2120, +5 muc net S2-1/S2-3)", Array.isArray(zs) && zs.length === 2120, "found " + (zs && zs.length));
    check("B2 ZH_WRITE_VIDEOS = 2119 muc (SUA 26/12: 2109->2119)", mv && Object.keys(mv).length === 2119, "found " + (mv && Object.keys(mv).length));
    const missing = zs.filter(e => !mv[e.han]);
    check("B3 1 chu chua co video dung la 之 (SUA 26/12: +5 video 俚素忐忑霾)",
      missing.length === 1 && missing.map(e => e.han).sort().join("") === "之",
      "found " + missing.map(e => e.han).join(","));
    const banned = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"];
    check("B4 tat ca 2119 ID dung 11 ky tu, khong ID cam",
      Object.values(mv).every(id => /^[A-Za-z0-9_-]{11}$/.test(id) && !banned.includes(id)));
    const ri = w.eval("zhStrokeByHan('日')");
    check("B5 日 = 4 net dung thu tu GF 0023 (竖、横折、横、横)",
      ri && ri.st.join(",") === "竖,横折,横,横", ri ? ri.st.join(",") : "null");
    const yu = w.eval("zhStrokeByHan('语')");
    check("B6 chu chua 讠: 语 net #2 = 横折提 (v232)",
      yu && yu.st[1] === "横折提", yu ? yu.st.join(",") : "null");
  }

  /* ============ C: dem TP ============ */
  console.log("\n== C: dem TP ==");
  {
    const { w } = loadWindow();
    const ts = w.eval("TP_STROKES");
    const mv = w.eval("TP_WRITE_VIDEOS");
    check("C1 TP_STROKES = 65 muc", Array.isArray(ts) && ts.length === 65, "found " + (ts && ts.length));
    check("C2 TP_WRITE_VIDEOS = 47 muc (SUA v268 V21: +15 — 11 nguyen am doi + 한/산/밥/옷; SUA 26/12 v320 GĐ4-C: +2 — 국/잎)", mv && Object.keys(mv).length === 47, "found " + (mv && Object.keys(mv).length));
    const missing = ts.filter(e => !mv[e.han]);
    const missSyl = ["어", "학", "말", "집", "박", "밖", "눈", "꽃", "물", "달", "밤", "봄", "방", "강", "값", "읽", "삶", "읊"]; /* SUA v268 V21: 11 nguyen am doi + 한/산/밥/옷 da co video; SUA 26/12 v320 GĐ4-C: 국/잎 da co video */
    check("C3 18 chu chua co video = 18 am tiet (11 nguyen am doi da du)",
      missing.length === 18 && missSyl.every(h => missing.some(e => e.han === h)),
      "found " + missing.map(e => e.han).join(","));
    check("C4 tat ca 47 muc: chuoi ID 11 ky tu (video nguyen) hoac {id,start,end} (0 <= start < end) (SUA v268 V21)",
      Object.values(mv).every(x => (typeof x === "string" && /^[A-Za-z0-9_-]{11}$/.test(x)) || (x && /^[A-Za-z0-9_-]{11}$/.test(x.id) && typeof x.start === "number" && typeof x.end === "number" && x.start >= 0 && x.end > x.start)));
    const dur = { "-7RaanNNcJE": 223, "TPSg_hppsi0": 161, "GQ3uQhs092s": 382, "3l9cp5ikdr4": 274 };
    const segOk = Object.entries(mv).every(([h, x]) => typeof x === "string" || x.end <= (dur[x.id] || 0)); /* SUA v268 V21: muc chuoi khong co end */
    check("C5 end <= thoi luong video that (223/161/382/274) — chi ap cho muc {id,start,end}", segOk);
    const perVid = {};
    Object.entries(mv).forEach(([h, x]) => { if (typeof x === "object") (perVid[x.id] = perVid[x.id] || []).push(x.start); }); /* SUA v268 V21: chi nhom muc {id,start,end} */
    const ascOk = Object.values(perVid).every(a => { const s = a.slice().sort((p, q) => p - q); return a.every((v, i) => i === 0 || v > a[i - 1]) && JSON.stringify(a) === JSON.stringify(s); });
    check("C6 chapter tang dan trong moi video (khong trung moc)", ascOk);
    const ga = w.eval("tpStrokeByHan('가')");
    check("C7 가 = 3 net (ㄱ 1 + ㅏ 2)", ga && ga.st.length === 3, ga ? ga.st.join(",") : "null");
  }

  /* ============ D: render ZH ============ */
  console.log("\n== D: render ZH ==");
  {
    const { w } = loadWindow();
    openZhStroke(w, "日");
    check("D1 bai 日 (co video): iframe youtube-nocookie ID DvGtdRrnPw4",
      !!w.document.querySelector("#zhStrokeVideoFrame")
      && (w.document.querySelector("#zhStrokeVideoFrame").getAttribute("src") || "").includes("youtube-nocookie")
      && (w.document.querySelector("#zhStrokeVideoFrame").getAttribute("src") || "").includes("DvGtdRrnPw4"));
    const svgRi = w.document.querySelector('svg[aria-label="Thứ tự nét chữ 日"]');
    check("D2 SVG thu tu net cua 日 co dung 4 path", svgRi && svgRi.querySelectorAll("path").length === 4, svgRi ? svgRi.querySelectorAll("path").length : "no svg");
  }
  {
    const { w } = loadWindow();
    openZhStroke(w, "之");
    check("D3 bai 之 (khong video): khong iframe", !w.document.querySelector("#zhStrokeVideoFrame"));
    check("D4 bai 之 van bao ro 'Chưa có video mẫu' + chi xuong so do thu tu net",
      (txt(w, "#zhStrokeVideo") || "").includes("Chưa có video mẫu") && (txt(w, "#zhStrokeVideo") || "").includes("sơ đồ thứ tự nét"));
    const svg = w.document.querySelector('svg[aria-label="Thứ tự nét chữ 之"]');
    check("D5 SVG thu tu net cua 之 co dung 3 path", svg && svg.querySelectorAll("path").length === 3, svg ? svg.querySelectorAll("path").length : "no svg");
    check("D6 khong co nut cam E1 (Phat/Tam dung/Phat lai)",
      !w.document.querySelector("#zhStrokePlay") && !w.document.querySelector("#zhStrokePause") && !w.document.querySelector("#zhStrokeReplay"));
  }

  /* ============ E: render TP ============ */
  console.log("\n== E: render TP ==");
  {
    const { w } = loadWindow();
    openTpStroke(w, "ㄱ");
    const fr = w.document.querySelector("#tpStrokeVideoFrame");
    const src = fr ? fr.getAttribute("src") || "" : "";
    check("E1 bai ㄱ: iframe seek dung chapter (start=12&end=22)",
      !!fr && src.includes("-7RaanNNcJE") && src.includes("start=12") && src.includes("end=22"), src);
    check("E2 caption noi ro video nhom + moc chapter (từ 0:12 đến 0:22)",
      (txt(w, "#tpStrokeVideo") || "").includes("Video nhóm") && (txt(w, "#tpStrokeVideo") || "").includes("0:12") && (txt(w, "#tpStrokeVideo") || "").includes("0:22"));
    const svg = w.document.querySelector('svg[aria-label="Thứ tự nét chữ ㄱ"]');
    check("E3 SVG thu tu net cua ㄱ co dung 1 path", svg && svg.querySelectorAll("path").length === 1, svg ? svg.querySelectorAll("path").length : "no svg");
  }
  {
    const { w } = loadWindow();
    openTpStroke(w, "가");
    const fr = w.document.querySelector("#tpStrokeVideoFrame");
    const src = fr ? fr.getAttribute("src") || "" : "";
    check("E4 bai 가: iframe seek dung chapter (start=23&end=274)",
      !!fr && src.includes("3l9cp5ikdr4") && src.includes("start=23") && src.includes("end=274"), src);
  }
  {
    const { w } = loadWindow();
    openTpStroke(w, "어"); /* SUA v268 V21: ㅢ da co video — doi mau khong-video sang 어 */
    check("E5 bai 어 (khong video): khong iframe", !w.document.querySelector("#tpStrokeVideoFrame"));
    check("E6 bai 어 van bao ro 'Chưa có video mẫu'",
      (txt(w, "#tpStrokeVideo") || "").includes("Chưa có video mẫu"));
    openTpStroke(w, "ㅢ");
    check("E5b bai ㅢ (co video nguyen): iframe ID AlJGz8EVHDw, khong start/end, caption video mau (SUA v268 V21)",
      !!w.document.querySelector("#tpStrokeVideoFrame")
      && (w.document.querySelector("#tpStrokeVideoFrame").getAttribute("src") || "").includes("AlJGz8EVHDw")
      && (w.document.querySelector("#tpStrokeVideoFrame").getAttribute("src") || "").indexOf("start=") < 0
      && (txt(w, "#tpStrokeVideo") || "").includes("Video mẫu cách viết chữ ㅢ"));
    const svg = w.document.querySelector('svg[aria-label="Thứ tự nét chữ ㅢ"]');
    check("E7 SVG thu tu net cua ㅢ co dung 2 path", svg && svg.querySelectorAll("path").length === 2, svg ? svg.querySelectorAll("path").length : "no svg");
  }

  /* ============ F: text nguoi dung thay ============ */
  console.log("\n== F: text nguoi dung thay ==");
  {
    const { w } = loadWindow();
    w.eval("state.track='zh'; go('practice')");
    /* SUA 13/12 v300 N4: the Viet chu #zhStrokeCard o cum G3 bi park luc mo tab — mo cum truoc roi moi doc. */
    (function () { var c = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
    check("F1 card Viet chu ZH ghi '2.121 chữ — 2.120 chữ có sơ đồ thứ tự nét (2.119 chữ có video mẫu; 1 chữ chưa có: 之; chữ 〇 không có nét nên không có sơ đồ/video)' (SUA 05/12 v284 v284-18; SUA 26/12: 2117->2121, 2115->2120, 2109->2119, 6 chu->1 chu 之)",
      (txt(w, "#zhStrokeCard") || "").includes("2.121 chữ — 2.120 chữ có sơ đồ thứ tự nét (2.119 chữ có video mẫu; 1 chữ chưa có: 之; chữ 〇 không có nét nên không có sơ đồ/video)"));
    w.eval("state.track='tp'; go('practice')");
    /* SUA 13/12 v300 N4: the Viet chu #tpStrokeCard o cum G3 bi park — mo cum truoc roi moi doc. */
    (function () { var c = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
    check("F2 card Viet chu TP ghi '47/65 mục có video mẫu' (SUA v268 V21; SUA 26/12 v320 GĐ4-C: 45->47 do +국/잎)",
      (txt(w, "#tpStrokeCard") || "").includes("47/65 mục có video mẫu"));
  }

  console.log("\nTOTAL: " + total + " checks, " + fails + " FAIL");
  process.exit(fails ? 1 : 0);
})();