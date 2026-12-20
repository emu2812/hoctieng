/* AUDIT2 EN — NHOM UU TIEN 1: noi dung thua va lap (trong man + xuyen man).
   [Goc-4 + TAP TRUNG + DE HIEU] Luat: 1 thong tin chi hien 1 lan tren 1 man;
   ban lap giu ban trong luong doc chinh, xoa ban o vi tri phu; chu meta ve web
   (khong day them gi cho nguoi hoc) thi an/chuyen vao Ghi chu, KHONG xoa cac
   muc duoc giu nguyen theo brief (dong band uoc luong, 4 tieu chi, moc 80%,...).
   (a) Man chinh nguoi moi: loi chao "Chao ban moi" xuat hien 2 lan — hero
       "Chào bạn mới! Cùng 2812 bắt đầu nhé." + the entry "CHÀO BẠN MỚI / Bạn
       muốn bắt đầu từ đâu?". Ky vong: 1 loi chao.
   (b) Bai phat am buoc 1: huong dan "bam Phat am" lap 2 lan — muc tieu buoc
       ("Xem video, đọc miêu tả, rồi bấm nút “Phát âm” để tập ngay.") + hop
       tap ("Bấm “Phát âm” là tập luôn: camera + mic cùng một lần..."). Ky vong:
       giu 1 ban trong luong doc chinh.
   (c) The tu sau khi bat guong: khoi soi guong hien chu meta/chan doan ky thuat
       "Chẩn đoán gương — ... Chi tiết — Gửi: 0 · Kết quả: 0 ..." — chu danh cho
       nguoi debug, khong day them gi cho nguoi hoc. Ky vong: khong hien tren
       man hoc (an hoac chuyen vao Ghi chu).
   (d) Xuyen man: cau "Các câu này đã vào Sổ lỗi sai để ôn lại sau." lap nguyen
       van o 4 ham tom tat quiz khac nhau trong index.html (quizEngine,
       chapterTest, test, shadow...). Ky vong: rut gon ve 1 dang chuan (vd chip)
       hoac chi hien day du o lan dau, cac lan sau rut gon — khong phai xoa
       thong tin So loi sai, chi bot lap.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_en_dup_content.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = []; const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
function makeFakeIDB() {
  const dbs = {};
  function mkReq() { const r = { result: undefined, error: undefined, onsuccess: null, onerror: null, onupgradeneeded: null }; r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); }; return r; }
  function mkStore(st) { return { getAll() { const r = mkReq(); r._ok(st.records.slice()); return r; }, add(v) { const r = mkReq(); const c = Object.assign({}, v); if (st.autoIncrement && c[st.keyPath] == null) c[st.keyPath] = st.nextId++; st.records.push(c); r._ok(c[st.keyPath]); return r; }, delete(id) { const r = mkReq(); st.records = st.records.filter((x) => x[st.keyPath] !== id); r._ok(undefined); return r; }, clear() { const r = mkReq(); st.records = []; r._ok(undefined); return r; }, openCursor() { const r = mkReq(); let i = 0; const fire = () => { if (i < st.records.length) { const cur = { value: st.records[i], continue: () => { i++; setTimeout(fire, 0); } }; r.result = cur; if (r.onsuccess) r.onsuccess({ target: r }); } else { r.result = null; if (r.onsuccess) r.onsuccess({ target: r }); } }; setTimeout(fire, 0); return r; } }; }
  function mkDB(rec) { return { objectStoreNames: { contains: (n) => !!rec.stores[n] }, createObjectStore(n, opts) { const st = { name: n, keyPath: opts && opts.keyPath, autoIncrement: !!(opts && opts.autoIncrement), records: [], nextId: 1 }; rec.stores[n] = st; return st; }, transaction(names) { return { objectStore: (n) => mkStore(rec.stores[n]) }; }, close() {}, }; }
  return { open(name, version) { const r = mkReq(); setTimeout(() => { let rec = dbs[name]; const isNew = !rec; if (isNew) { rec = { version: version || 1, stores: {} }; dbs[name] = rec; } const db = mkDB(rec); r.result = db; if (isNew && r.onupgradeneeded) r.onupgradeneeded({ target: r }); if (r.onsuccess) r.onsuccess({ target: r }); }, 0); return r; } };
}
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return { dom, w };
}
function visText(root) {
  if (!root) return "";
  let out = "";
  const walk = (node) => {
    if (node.nodeType === 3) { out += node.textContent + " "; return; }
    if (node.nodeType !== 1) return;
    const st = node.getAttribute && node.getAttribute("style");
    if (st && /display\s*:\s*none/.test(st)) return;
    if (node.tagName === "DETAILS" && !node.open) { const sum = node.querySelector("summary"); if (sum) out += sum.textContent + " "; return; }
    for (const ch of node.childNodes) walk(ch);
  };
  walk(root); return out.replace(/\s+/g, " ").trim();
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) { if (cond) { pass++; console.log("PASS " + name); } else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); } }
async function main() {
  {
    const { w } = loadWindow();
    const vis = visText(w.document.querySelector("#app")).toLowerCase();
    const n = (vis.match(/chào bạn mới/g) || []).length;
    check("DUP-A man chinh nguoi moi: 'Chào bạn mới' chi 1 lan", n === 1, "dem=" + n);
  }
  {
    const { w } = loadWindow();
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'pron', step:{id:'pron1',title:'Phat am',type:'Phat am'}, sound:'m', sub:0})");
    const vis = visText(w.document.querySelector("#app"));
    const both = vis.includes("rồi bấm nút “Phát âm” để tập ngay") && vis.includes("Bấm “Phát âm” là tập luôn");
    check("DUP-B bai phat am buoc 1: chi 1 ban huong dan 'bam Phat am' (khong ca muc tieu buoc + hop tap)", !both, "ca hai ban deu co mat");
  }
  {
    const { w } = loadWindow();
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    /* v120: nut Phat am chi o buoc phat am (buoc 4) — di den buoc 4 bang nut that roi moi mo guong. */
    w.document.querySelector("#vocabHeardNext").click(); await tick(60);
    for (let st = 1; st <= 2; st++) {
      const a = w.eval("(function(){var pos=state.pos['vocab:0'] || 0;var c=__TEST_CONTENT.vocab[0].cards[pos];return vkStepChoice('en', c, __TEST_CONTENT.vocab[0].cards, pos, " + st + ").a;})()");
      w.document.querySelector('[data-vkchoice="' + a + '"]').click();
      w.document.querySelector("#vocabChoiceNext").click(); await tick(60);
    }
    /* SUA 11/12 v294: guong thuong truc the tu da bo (QT-34) — khong con nut guong de bam. */ await tick(150);
    const vis = visText(w.document.querySelector("#app"));
    check("DUP-C the tu buoc 4 (SUA 11/12 v294: guong da bo khoi the): khong nut guong, khong chu chan doan ky thuat 'Chẩn đoán gương'", !w.document.querySelector("#btnPronounce") && !vis.includes("Chẩn đoán gương"), vis.slice(vis.indexOf("Chẩn đoán"), vis.indexOf("Chẩn đoán") + 160));
  }
  {
    const n = (htmlSrc.match(/Các câu này đã vào Sổ lỗi sai để ôn lại sau\./g) || []).length;
    check("DUP-D xuyen man: cau 'Các câu này đã vào Sổ lỗi sai...' chi 1 ban chuan trong code", n <= 1, "lap " + n + " lan trong index.html");
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
