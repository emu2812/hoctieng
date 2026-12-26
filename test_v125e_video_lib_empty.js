/* Test jsdom v125e: muc "Video mau cua ban" (bai am EN buoc 1) AN khi thu vien
   trong, HIEN lai khi co >=1 video mau, AN lai sau khi xoa het.
   - Khach moi mo bai am: section van co trong DOM nhung display:none (khong
     thay tieu de, khong thay nut "Xoa het video").
   - Gieo 1 video mau dung (moment) -> muc hien, dem "Thu vien: 1 video mau dung.",
     nut "Xoa het video" thay duoc.
   - Bam "Xoa het video" 2 lan (xac nhan) -> muc an lai.
   - Khu video khac khong doi: VIDEO_NEW 92 video (v126: +zh-e10; v139: +tc-e5 +tp-e10; SUA 29/11 v266: 93->92 do zh-e7 khong con trong thu vien — da 92 tu dau v266, truoc song 6; song nao go thi can doi chieu snapshot v265)
     (tieu de + nut xoa + ghi chu rieng tu) de hien lai khi co video.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v125e_video_lib_empty.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8"); // SUA r2 v304: loader ve cay that
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8"); // SUA r2 v304: loader ve cay that
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

/* ---- IndexedDB giả (copy tu test_phat_am_the_tu.js — du cho mrDb/mrVidAll/mrVidAddFull/mrVidDelete/mrVidClear) ---- */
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
  w.URL.createObjectURL = () => "blob:fake-video";
  w.URL.revokeObjectURL = () => {};
  try {
    Object.defineProperty(w.navigator, "mediaDevices", {
      value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) },
      configurable: true,
    });
  } catch (e) { w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }; }
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.SpeechRecognition = class {
    constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; }
    start() { const self = this; setTimeout(() => { if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); }
    stop() {}
  };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  w.eval("state.track='en'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); // SUA r2 v304 S1: #land* da bo — dat state truc tiep (mau PIN-A3)
  return { dom, w };
}
function click(w, sel) {
  const el = w.document.querySelector(sel);
  if (!el) throw new Error("không thấy " + sel);
  el.click();
  return el;
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 40));
async function waitFor(w, fn, ms) {
  const end = Date.now() + (ms || 800);
  while (Date.now() < end) { try { if (fn()) return true; } catch (e) {} await tick(40); }
  return false;
}
function openPronTable(w) {
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  click(w, '[data-step="pron1"]');
  const nudge = w.document.querySelector("#nudgeModal");
  if (nudge && nudge.style.display === "flex") click(w, "#nudgeGo");
}
function openSound(w, sym) {
  const btns = Array.from(w.document.querySelectorAll(".ph-btn"));
  const b = btns.find((x) => x.dataset.s === sym);
  if (!b) throw new Error("không thấy nút âm " + sym);
  b.click();
  return b;
}
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function secOf(w) { return w.document.querySelector(".mr-lib-section"); }
function isHidden(sec) { return !!sec && sec.style.display === "none"; }
function isShown(sec) { return !!sec && sec.style.display !== "none"; }

(async function main() {
  /* ============ A: khach moi, thu vien trong -> muc AN ============ */
  console.log("\n== A: thu vien trong -> an ==");
  {
    const { w } = loadWindow();
    openPronTable(w);
    openSound(w, "m");
    const settled = await waitFor(w, () => {
      const c = w.document.querySelector(".mr-lib-count");
      return c && (c.textContent || "").includes("chưa có video mẫu nào");
    });
    const sec = secOf(w);
    check("A1 bai am EN KHONG thu vien/xoa video tren man bai (SUA 11/12 v294 QT-34)", !sec && !w.document.querySelector(".mr-clear"));
    check("A2 kho IndexedDB van con ham mrRenderLib", w.eval("typeof mrRenderLib") === "function");
  }

  /* ============ B: gieo 1 video -> muc HIEN ============ */
  console.log("\n== B: co 1 video -> hien ==");
  {
    const { w } = loadWindow();
    openPronTable(w);
    openSound(w, "m");
    w.eval("document.querySelector('#app').insertAdjacentHTML('beforeend', mrLibSectionHTML()); wireMrLibSection(document.querySelector('.mr-lib-section'));"); await waitFor(w, () => { const c = w.document.querySelector(".mr-lib-count"); return c && (c.textContent || "").includes("chưa có video mẫu nào"); });
    await w.eval('mrVidAddFull({sym:"m", ts:Date.now(), blob:null, shot:"data:image/png;base64,AAA", kind:"moment", score:90}).then(function(){ mrRenderLib(document.querySelector(".mr-lib-section")); });');
    const shown = await waitFor(w, () => isShown(secOf(w)));
    const sec = secOf(w);
    check("B1 co 1 video mau: muc HIEN lai (display khong phai none)", shown && isShown(sec), sec ? "display=" + JSON.stringify(sec.style.display) : "khong co section");
    check("B2 dem dung 'Thu vien: 1 video mau dung.'", !!sec && ((sec.querySelector(".mr-lib-count") || {}).textContent || "") === "Thư viện: 1 video mẫu đúng.");
    check("B3 danh sach co dung 1 muc video + nut 'Xoa het video' thay duoc", !!sec && sec.querySelectorAll(".mr-item").length === 1 && !!sec.querySelector(".mr-clear") && isShown(sec));
    check("B4 tieu de + ghi chu rieng tu van du khi hien", !!sec && (sec.textContent || "").includes("Video mẫu của bạn") && (sec.textContent || "").includes("Riêng tư"));
  }

  /* ============ C: xoa het video -> muc AN lai ============ */
  console.log("\n== C: xoa het -> an lai ==");
  {
    const { w } = loadWindow();
    openPronTable(w);
    openSound(w, "m");
    w.eval("document.querySelector('#app').insertAdjacentHTML('beforeend', mrLibSectionHTML()); wireMrLibSection(document.querySelector('.mr-lib-section'));"); await waitFor(w, () => { const c = w.document.querySelector(".mr-lib-count"); return c && (c.textContent || "").includes("chưa có video mẫu nào"); });
    await w.eval('mrVidAddFull({sym:"m", ts:Date.now(), blob:null, shot:"data:image/png;base64,AAA", kind:"moment", score:90}).then(function(){ mrRenderLib(document.querySelector(".mr-lib-section")); });');
    await waitFor(w, () => isShown(secOf(w)));
    const cl = w.document.querySelector(".mr-clear");
    check("C0 truoc khi xoa: muc dang hien + co nut xoa", isShown(secOf(w)) && !!cl);
    cl.click(); /* lan 1: armed, doi text xac nhan */
    check("C1 bam lan 1: chua xoa, nut doi sang text xac nhan", (cl.textContent || "").includes("Bấm lại để xác nhận") && isShown(secOf(w)));
    cl.click(); /* lan 2: xoa that */
    const hiddenAgain = await waitFor(w, () => isHidden(secOf(w)), 1200);
    check("C2 bam lan 2 (xac nhan xoa): muc AN lai (display:none)", hiddenAgain, secOf(w) ? "display=" + JSON.stringify(secOf(w).style.display) : "khong co section");
    check("C3 sau khi xoa het: dem ve 'chua co video mau nao' + section van trong DOM", !!secOf(w) && ((secOf(w).querySelector(".mr-lib-count") || {}).textContent || "") === "Thư viện: chưa có video mẫu nào.");
  }

  /* ============ D: khu video khac khong doi ============ */
  console.log("\n== D: khu video khac khong doi ==");
  {
    const { w } = loadWindow();
    check("D1 VIDEO_NEW 95 video (SUA 19/12 v308 Dot A: 92->94 do khoi phuc tp-w12/tp-w18; SUA 10/12 v290 W2 DU-C-09: 93->92 do xoa en-e1 video chet MyhDkWM4rR4 oEmbed 404; v126: +zh-e10; v139: +tc-e5 +tp-e10; video day + giai tri khac khong doi; SUA 29/11 v266: 93->92 do zh-e7 khong con trong thu vien; SUA 01/12 v271: 92->93, tp-w10/tp-w12/tp-w17/tp-w18 thay bang tp-w10a/b/c + tp-w17a/b; SUA 26/12 v319: 94->95 do thêm tc-w17 (oEmzTPz4wfQ, IIG, cấu trúc đề thi TOEIC); tp-w3 vẫn 1 mục, nay có 2 video con (3H4xg_0nPQ4 + VL5KW1WO0uM))", w.eval("(typeof VIDEO_NEW !== 'undefined' ? VIDEO_NEW.length : -1)") === 95, "len=" + w.eval("(typeof VIDEO_NEW !== 'undefined' ? VIDEO_NEW.length : -1)"));
    check("D2 markup muc van du: tieu de + nut xoa + ghi chu rieng tu", (() => { const h = w.eval("mrLibSectionHTML()"); return h.includes("Video mẫu của bạn") && h.includes("Xóa hết video") && h.includes("Riêng tư"); })());
    check("D3 mrLibSectionHTML chi dinh nghia, khong goi tren man bai (SUA 11/12 v294)", (htmlSrc.match(/mrLibSectionHTML\(\)/g) || []).length === 1, "count=" + (htmlSrc.match(/mrLibSectionHTML\(\)/g) || []).length);
  }

  console.log("\nTONG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
})();
