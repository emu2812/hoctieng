/* test_v229_zh_stroke_data.js — v229: du lieu net cho 1.676 chu ZH con thieu.
   Do buoc 0 (scratch-v229/measure_v229.js): ZH_STROKES 439 chu; 1.676 chu trong
   tu vung HSK1-6 chua co muc net. v229 chen 1.676 muc moi (84 dot) -> 2.115 chu.
   Nguon: GF 0023-2020 (so net + thu tu), hanzi-writer-data (medians -> d),
   KanjiVG (doi chieu ten net), pinyin-data + kho tu vung (pinyin), tu soan (vi).
   Kiem: (a) cache v229 + chuoi cam QT-09 = 0; (b) dem 2120/2119/1 (SUA 24/11 v248; SUA 26/12 v320 GA-fix: 2115->2120 +5 muc net moi, 2109->2119 +10 video, 6->1 chu chua co video: 之);
   (c) du 1.676 chu moi + toan ven du lieu + so net khop GF 0023-2020 tung chu;
   (d) 27 chu doc nhe co note + py co dau; (e) quy tac 讠 #2 = 横折钩, 辶 giu 42;
   (f) zhStrokeOrderSVG + bai viet chu moi (忐) hien muc "Thu tu net" buoc tung net; (SUA 24/11 v248: 阿 da co video, doi sang 忐 — cung 7 net)
   (g) text "2.115 chữ" x3 + zhStrokeNameVi du 23 ten.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v229_zh_stroke_data.js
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

(async function main() {
  /* ============ A: cache + chuoi cam ============ */
  console.log("\n== A: cache + chuoi cam ==");
  {
    check("A1 sw.js CACHE_VERSION = ielts-cache-v359; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328 (P1): v340->v341 theo sw.js hien tai (v349 tu v335, khong phai do v336); SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", /var CACHE_VERSION = "ielts-cache-v359"/.test(swSrc));
    check("A2 sw.js chi co 1 ten cache v359 (khong con v340); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328 (P1): v340->v341 theo sw.js hien tai; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (swSrc.match(/ielts-cache-v340/g) || []).length === 0 && (swSrc.match(/ielts-cache-v359/g) || []).length === 1);
    const noW2v = ["index.html", "sw.js", "content.js", "content-new.js"].every(f => fs.readFileSync(path.join(DIR, f), "utf8").indexOf("Wav2Vec"+"2") < 0);
    check("A3 chuỗi cấm QT-09 = 0 trong 4 file (index/sw/content/content-new)", noW2v);
  }

  /* ============ B: dem + toan ven du lieu ============ */
  console.log("\n== B: dem + toan ven du lieu ==");
  {
    const { w } = loadWindow();
    const zs = w.eval("ZH_STROKES");
    const mv = w.eval("ZH_WRITE_VIDEOS");
    check("B1 ZH_STROKES = 3076 chu (439 cu + 1676 moi v229 + 5 moi S2-1/S2-3 26/12: 亥/凳/姻/帖/瓦 + 956 moi chang 7 v328 30/12) (SUA 26/12 v320 GA-fix: 2115->2120; SUA 30/12 v328: 2120->3076)", Array.isArray(zs) && zs.length === 3076, "found " + (zs && zs.length));
    check("B2 ZH_WRITE_VIDEOS = 2119 muc (SUA 24/11 v248: +2079 video da kiem chung, khong bia ID; SUA 26/12 v320 GA-fix: 2109->2119, +10 video 26/12: 俚 素 忐 忑 霾 + 凳 姻 瓦 亥 帖)", mv && Object.keys(mv).length === 2119, "found " + (mv && Object.keys(mv).length));
    const missing = zs.filter(e => !mv[e.han]);
    check("B3 957 chu chua co video mau (3076-2119) (SUA 24/11 v248; SUA 26/12 v320 GA-fix: 6->1, chi con 之 — 10 video moi 26/12 da them 俚 素 忐 忑 霾 + 凳 姻 瓦 亥 帖; SUA 30/12 v328: 1->957, +956 chu moi chang 7 chua co video)", missing.length === 957, "found " + missing.length);
    const ex = require(path.join(DIR, "scratch-v229", "extract_v229.json"));
    const newChars = ex.missing;
    check("B4 du 1676 chu moi co muc net", newChars.length === 1676 && newChars.every(h => zs.some(e => e.han === h)),
      "new=" + newChars.length + " thieu=" + newChars.filter(h => !zs.some(e => e.han === h)).length);
    check("B5 moi muc: st/d khop, 1-24 net, d chi M/L/Q, toa do 0-100, du py/vi/src (SUA 30/12 v328: cap 23->24 do chu moi 矗 24 net — dung GF/hanzi-writer-data 24 strokes; max toan bo 3076 muc = 24, chi 矗; ke tiep 罐/麟 23)",
      zs.every(e => e.st && e.d && e.st.length === e.d.length && e.st.length >= 1 && e.st.length <= 24
        && e.py && e.vi && e.src
        && e.d.every(d => /^[MLQ0-9,.\s-]+$/.test(d) && d.replace(/[MLQ]/g, " ").trim().split(/[\s,]+/).filter(Boolean).every(n => { const v = Number(n); return !isNaN(v) && v >= 0 && v <= 100; }))));
    const gf = require(path.join(DIR, "scratch-v229", "gf0023_1676.json"));
    const badGF = newChars.filter(h => { const e = zs.find(x => x.han === h); return !e || e.st.length !== gf[h].seq.length; });
    check("B6 so net cua ca 1676 chu moi khop GF 0023-2020", badGF.length === 0, "sai=" + badGF.slice(0, 8).join(","));
    const toneRe = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/;
    const py1676 = require(path.join(DIR, "scratch-v229", "pinyin_1676.json"));
    const lightChars = Object.keys(py1676).filter(h => py1676[h].citationReadings && !["呀", "嘛", "匙"].includes(h));
    check("B7a 27 chu doc nhe co note 'đọc nhẹ' + py co dau thanh", lightChars.length === 27
      && lightChars.every(h => { const e = zs.find(x => x.han === h); return e && e.note.includes("đọc nhẹ") && toneRe.test(e.py); }),
      "light=" + lightChars.length);
    const shi = zs.find(e => e.han === "匙");
    check("B7b 匙 giu 'shi' + note lam ro 2 cach doc (SUA v232: doi chieu xong — 钥匙 doc nhe shi, con doc chí = thia)",
      shi && shi.py === "shi" && shi.note.includes("còn đọc chí"), shi ? shi.py + "|" + shi.note : "null");
    const ya = zs.find(e => e.han === "呀"), ma = zs.find(e => e.han === "嘛");
    check("B7c 呀/嘛 giu py khong dau + khong note (tro tu ngu khi)",
      ya && !toneRe.test(ya.py) && ya.note === "" && ma && !toneRe.test(ma.py) && ma.note === "",
      "ya=" + (ya && ya.py) + " ma=" + (ma && ma.py));
    check("B8a 73 chu bo 讠 co 横折提 o net #2 (SUA v232: quy tac cu 横折钩 SAI — median hw ket thuc hat len = 提; 雕 khong phai bo 讠, giu 横折钩; SUA 30/12 v328: 57->73, +16 chu moi chang 7 co st[1]==横折提)", zs.filter(e => e.st[1] === "横折提").length === 73,
      "found " + zs.filter(e => e.st[1] === "横折提").length);
    const newSet = zs.filter(e => newChars.includes(e.han));
    check("B8b 45 chu MOI co 横折钩 o net #2 (SUA v232: 89-44 chu MOI bo 讠 chuyen sang 横折提)", newSet.filter(e => e.st[1] === "横折钩").length === 45,
      "found " + newSet.filter(e => e.st[1] === "横折钩").length);
    check("B8c 45 chu MOI co net ap chot 横折折撇 (42 chu 辶 giu + 2 chu 及/吸 cung hinh + 1 chu 级 ST-010) (SUA 26/12 v320 GA-fix: 44->45, +1 chu 级: #5 横折->横折折撇, ap chot trong 6 net)",
      newSet.filter(e => e.st.length >= 2 && e.st[e.st.length - 2] === "横折折撇").length === 45,
      "found " + newSet.filter(e => e.st.length >= 2 && e.st[e.st.length - 2] === "横折折撇").length);
    check("B8d 0 ten net '?' trong toan bo 2120 muc (SUA 26/12 v320 GA-fix: 2115->2120)", zs.every(e => e.st.every(n => n !== "?")));
    const names23 = ["横", "竖", "撇", "捺", "点", "横折", "提", "横折钩", "横折提", "竖钩", "竖折", "横钩", "竖折折钩", "横撇", "竖弯钩", "撇折", "弯钩", "斜钩", "横折弯钩", "竖折弯钩", "横折折撇", "竖提", "卧钩", "撇点", "横折折折", "竖折折"];
    check("B9 zhStrokeNameVi dich du 26 ten net (SUA v232: them 横折提; SUA 30/12 v328: +2 ten moi chang 7 — 横折折折 凸 'ngang gập gập gập', 竖折折 鼎 'sổ gập gập') (khong roi ve ten Han)", names23.every(n => { const v = w.eval("zhStrokeNameVi('" + n + "')"); return v && v !== n; }),
      "thieu=" + names23.filter(n => { const v = w.eval("zhStrokeNameVi('" + n + "')"); return !v || v === n; }).join(","));
  }

  /* ============ C: render SVG cho chu moi 阿 ============ */
  console.log("\n== C: render SVG chu moi 阿 ==");
  {
    const { w } = loadWindow();
    const e = w.eval("ZH_STROKES.find(function(x){ return x.han === '阿'; })");
    const svg1 = w.eval("zhStrokeOrderSVG({han:'阿',st:" + JSON.stringify(e.st) + ",d:" + JSON.stringify(e.d) + "},{shown:2})");
    check("C1 SVG 阿 shown=2: 7 path, 2 net dam, 5 net mo",
      (svg1.match(/<path /g) || []).length === 7
      && (svg1.match(/opacity=\"1\"/g) || []).length === 2 && (svg1.match(/opacity=\"0.12\"/g) || []).length === 5);
    const svgAll = w.eval("zhStrokeOrderSVG({han:'阿',st:" + JSON.stringify(e.st) + ",d:" + JSON.stringify(e.d) + "},{shown:7})");
    check("C2 SVG 阿 shown=7: ca 7 net dam, khong co circle",
      (svgAll.match(/opacity=\"1\"/g) || []).length === 7 && !svgAll.includes("<circle"));
    const svgReal = w.eval("zhStrokeOrderSVG({han:'阿',st:" + JSON.stringify(e.st) + ",d:" + JSON.stringify(e.d) + "},{shown:1,cur:0})");
    check("C3 SVG 阿 shown=1 cur=0: 7 path + badge so 1",
      (svgReal.match(/<path /g) || []).length === 7 && svgReal.includes(">1<"));
  }

  /* ============ D: bai viet chu moi 之 (khong video) cho D1/D2 + 忐 cho D3-D9 — SUA 26/12 v320 GA-fix: D1/D2 doi tu 忐 sang 之 vi 忐 da co video mau tu 26/12 (+10 video); 之 la chu duy nhat chua co video ============ */
  console.log("\n== D: bai viet chu moi 忐 ==");
  {
    const { w } = loadWindow();
    openZhStroke(w, "之"); /* SUA 26/12 v320 GA-fix: D1/D2 kiem chu chua co video — doi tu 忐 sang 之 */
    check("D1 khong co iframe video (之 chua co video mau) (SUA 26/12 v320 GA-fix: doi tu 忐 sang 之)", !w.document.querySelector("#zhStrokeVideoFrame"));
    check("D2 van bao ro 'Chưa có video mẫu' + chi xuong so do thu tu net (SUA 26/12 v320 GA-fix: doi tu 忐 sang 之)",
      (txt(w, "#zhStrokeVideo") || "").includes("Chưa có video mẫu") && (txt(w, "#zhStrokeVideo") || "").includes("sơ đồ thứ tự nét"));
    openZhStroke(w, "忐"); /* SUA 26/12 v320 GA-fix: tro lai 忐 cho D3-D9 (kiem SVG thu tu net 7 net) */
    const appTxt = txt(w, "#app") || "";
    check("D3 co muc 'Thứ tự nét'", appTxt.includes("Thứ tự nét"));
    const svg = w.document.querySelector('svg[aria-label="Thứ tự nét chữ 忐"]');
    check("D4 SVG thu tu net cua 忐 co dung 7 path", svg && svg.querySelectorAll("path").length === 7, svg ? svg.querySelectorAll("path").length : "no svg");
    check("D5 danh sach ten net: 7 muc, net 1 to dam mau ho phach + ten Viet 'sổ'",
      qa(w, "#app ol li").length === 7 && (txt(w, "#app") || "").includes("Nét 1:") && (txt(w, "#app") || "").includes("sổ"),
      "li=" + qa(w, "#app ol li").length);
    check("D6 co 3 nut #zhOrderPrev/#zhOrderNext/#zhOrderAll, nut Tiep theo ghi (1/7)",
      !!w.document.querySelector("#zhOrderPrev") && !!w.document.querySelector("#zhOrderNext") && !!w.document.querySelector("#zhOrderAll")
      && (txt(w, "#zhOrderNext") || "").includes("(1/7)"));
    click(w, "#zhOrderNext");
    check("D7 bam Nét tiếp theo: len (2/7), 2 net dam, badge so 2",
      (txt(w, "#zhOrderNext") || "").includes("(2/7)")
      && (w.document.querySelector('svg[aria-label="Thứ tự nét chữ 忐"]') || { querySelectorAll: () => [] }).querySelectorAll('path[opacity="1"]').length === 2);
    click(w, "#zhOrderAll");
    check("D8 bam Hiện hết: nut Tiep theo disabled, ca 7 net dam",
      !!w.document.querySelector("#zhOrderNext[disabled]")
      && (w.document.querySelector('svg[aria-label="Thứ tự nét chữ 忐"]') || { querySelectorAll: () => [] }).querySelectorAll('path[opacity="1"]').length === 7);
    check("D9 bai 忐 hien tong so net 7 + pinyin tǎn + nghia 'hồi hộp (trong 忐忑)'",
      (txt(w, "#app") || "").includes("Tổng số nét: 7") && (txt(w, "#app") || "").includes("tǎn") && (txt(w, "#app") || "").includes("hồi hộp (trong 忐忑)"));
  }

  /* ============ E: text nguoi dung thay ============ */
  console.log("\n== E: text nguoi dung thay ==");
  {
    check("E1 index.html: \"3.077 chữ\" dung 3 cho + \"3.076 chữ\" dung 3 cho + \"2.119 chữ\" dung 2 cho (trong nhan moi), khong con \"2.121 chữ\"/\"2.120 chữ\"/\"2.117 chữ\"/\"2.115 chữ\"/\"439 chữ\" (SUA 30/12 v328: 2.121->3.077, 2.120->3.076) (SUA 05/12 v284 v284-18; SUA v304 S2; SUA 26/12 v320 GA-fix: 2.117->2.121 chu Han rieng biet, 2.115->2.120 chu co so do net, +2.119 video mau — +5 muc net moi +10 video 26/12)",
      (htmlSrc.match(/3\.077 chữ/g) || []).length === 3 && (htmlSrc.match(/3\.076 chữ/g) || []).length === 3 && (htmlSrc.match(/2\.119 chữ/g) || []).length === 2 && (htmlSrc.match(/2\.121 chữ/g) || []).length === 0 && (htmlSrc.match(/2\.120 chữ/g) || []).length === 0 && (htmlSrc.match(/2\.117 chữ/g) || []).length === 0 && (htmlSrc.match(/2\.115 chữ/g) || []).length === 0 && (htmlSrc.match(/439 chữ/g) || []).length === 0,
      "3077x" + (htmlSrc.match(/3\.077 chữ/g) || []).length + " 3076x" + (htmlSrc.match(/3\.076 chữ/g) || []).length + " 2119x" + (htmlSrc.match(/2\.119 chữ/g) || []).length + " 2121x" + (htmlSrc.match(/2\.121 chữ/g) || []).length + " 2120x" + (htmlSrc.match(/2\.120 chữ/g) || []).length + " 2117x" + (htmlSrc.match(/2\.117 chữ/g) || []).length + " 2115x" + (htmlSrc.match(/2\.115 chữ/g) || []).length + " 439x" + (htmlSrc.match(/439 chữ/g) || []).length);
    const { w } = loadWindow();
    w.eval("state.track='zh'; go('practice')");
    /* SUA 13/12 v300 N4: the Viet chu #zhStrokeCard o cum G3 bi park luc mo tab — mo cum truoc roi moi doc. */
    (function () { var c = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
    check("E2 card Viet chu ghi '3.077 chữ — 3.076 chữ có sơ đồ thứ tự nét (2.119 chữ có video mẫu; 957 chữ chưa có video mẫu; chữ 〇 không có nét nên không có sơ đồ/video). Bấm vào một chữ để xem và tập viết.' (SUA 30/12 v328: 2.121->3.077, 2.120->3.076, 1 chu chua co video->957 chu) (SUA 05/12 v284 v284-18; SUA 24/11 v248; SUA 26/12 v320 GA-fix: doi theo text card moi 26/12 — 姻 da co so do/video, chi con 之 chua co video)",
      (txt(w, "#zhStrokeCard") || "").includes("3.077 chữ — 3.076 chữ có sơ đồ thứ tự nét (2.119 chữ có video mẫu; 957 chữ chưa có video mẫu; chữ 〇 không có nét nên không có sơ đồ/video). Bấm vào một chữ để xem và tập viết."));
    check("E3 danh sach viet chu du 3076 nut (SUA 26/12 v320 GA-fix: 2115->2120, +5 muc net moi; SUA 30/12 v328: 2120->3076, +956 muc net moi chang 7)", qa(w, "[data-zhstroke-list]").length === 3076,
      "found " + qa(w, "[data-zhstroke-list]").length);
  }

  console.log("\nRESULT total=" + total + " pass=" + (total - fails) + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})();