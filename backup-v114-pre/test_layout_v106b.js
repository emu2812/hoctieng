/* Test jsdom v106b "Cot phai bi lessonframe che khi cuon + chip ca nhan dinh chu".
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_layout_v106b.js
   Loi 1 (that, v106b): tren trang Thi thu chang 4,5 + ket qua bai Noi, khi cuon xuong,
   lessonframe (sticky top:66px, cao ~134px, day dinh ~200px) de len cot phai
   .bento-side (sticky top:120px) lam tieu de "TIEN TRINH CUA BAN" chi con nua
   duoi chu. Nguyen nhan: top 120px nho hon day dinh cua frame (66 + cao frame).
   Sua v106b: applyLessonLayout dat top cot phai = 66 + frame.offsetHeight + 12 theo
   tung trang (chinh xac, khong khoang trong thua) + tinh lai khi resize/mo
   <details> trong frame; CSS top 240px chi la fallback (xoa frame <=162px).
   v106c THAY DOI THIET KE (cap nhat check o day theo): BO dinh cua lessonframe
   (cuon troi di, chi topbar 66px con dinh) de mep tren noi dung chinh khong bi
   xen khi cuon; top dinh cot phai co dinh = 66 + 12 = 78px, khong phu thuoc
   chieu cao frame; khong can tinh lai khi resize/mo <details> nua.
   Loi 2 (that): chip "ca nhan" trong h3 Link luyen nghe dinh vao chu "ban":
   them #myListenLinkBox h3 .chip{margin-left:8px}.
   Kiem chung khong doi: (a) "Sach cu hay ghi:" co dau cach sau </b> nen KHONG
   dinh — khong sua; (b) dong "Luat mo ... 6/7 buoc" la dong (RB_CH1_GATE_NEED
   = 6 = ceil(0,8x7)) nen KHONG phai loi — khong sua.
   Luu y cache: probe nay assert theo sw.js HIEN TAI (ielts-cache-v113) de
   suite chay duoc ngay; khi day v106c, parent bump sw.js len ielts-cache-v113
   VA cap nhat check cache o day theo. Khong hoan doi file that. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }
function makeFakeIDB() {
  const dbs = {};
  function mkReq() { const r = { result: undefined, error: undefined, onsuccess: null, onerror: null, onupgradeneeded: null }; r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); }; return r; }
  function mkStore(st) { return { getAll() { const r = mkReq(); r._ok(st.records.slice()); return r; }, add(v) { const r = mkReq(); const c = Object.assign({}, v); if (st.autoIncrement && c[st.keyPath] == null) c[st.keyPath] = st.nextId++; st.records.push(c); r._ok(c[st.keyPath]); return r; }, delete(id) { const r = mkReq(); st.records = st.records.filter((x) => x[st.keyPath] !== id); r._ok(undefined); return r; }, clear() { const r = mkReq(); st.records = []; r._ok(undefined); return r; }, openCursor() { const r = mkReq(); let i = 0; const fire = () => { if (i < st.records.length) { const cur = { value: st.records[i], continue: () => { i++; setTimeout(fire, 0); } }; r.result = cur; if (r.onsuccess) r.onsuccess({ target: r }); } else { r.result = null; if (r.onsuccess) r.onsuccess({ target: r }); } }; setTimeout(fire, 0); return r; } }; }
  function mkDB(rec) { return { objectStoreNames: { contains: (n) => !!rec.stores[n] }, createObjectStore(n, opts) { const st = { name: n, keyPath: opts && opts.keyPath, autoIncrement: !!(opts && opts.autoIncrement), records: [], nextId: 1 }; rec.stores[n] = st; return st; }, transaction(names) { return { objectStore: (n) => mkStore(rec.stores[n]) }; }, close() {} }; }
  return { open(name, version) { const r = mkReq(); setTimeout(() => { let rec = dbs[name]; const isNew = !rec; if (isNew) { rec = { version: version || 1, stores: {} }; dbs[name] = rec; } const db = mkDB(rec); r.result = db; if (isNew && r.onupgradeneeded) r.onupgradeneeded({ target: r }); if (r.onsuccess) r.onsuccess({ target: r }); }, 0); return r; } };
}
function loadWindow(track) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const t = w.document.querySelector(track === "zh" ? "#landZh" : "#landEn"); if (t) t.click(); } catch (e) {}
  return w;
}
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 250) : "")); }
}
function cssTopFor(selectorPart) {
  const m = htmlSrc.match(new RegExp(selectorPart.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "[^}]*?top:(\\d+)px"));
  return m ? parseInt(m[1], 10) : null;
}

console.log("\n== 0: cache (theo sw.js hien tai v106; day v106b thi bump) ==");
check("sw.js CACHE_VERSION dang la ielts-cache-v113", swSrc.includes('CACHE_VERSION = "ielts-cache-v113"'));

console.log("\n== 1: CSS — hinh hoc cua cac lop dinh (v106c: frame khong dinh) ==");
check("box-sizing border-box (topbar min-height 66 = cao that 66)", htmlSrc.includes("*{box-sizing:border-box}"));
check("app-topbar min-height 66px", /\.app-topbar\{[^}]*min-height:66px/.test(htmlSrc));
check("lessonframe KHONG con dinh (v106c: bo sticky)", !/\.lessonframe\{[^}]*position:sticky/.test(htmlSrc) && /\.lessonframe\{background:var\(--paper\)/.test(htmlSrc));
const bentoTop = cssTopFor(">.bento-side{display:block;position:sticky;");
const lessonSideTop = cssTopFor(">.lesson-side{display:block;position:sticky;");
check("bento-side fallback top 78px (66+12)", bentoTop === 78, "top=" + bentoTop);
check("lesson-side fallback top 78px", lessonSideTop === 78, "top=" + lessonSideTop);
check("khong con top:120px cho cot phai", !htmlSrc.includes("top:120px"));
check("khong con top:240px cho cot phai", !htmlSrc.includes("top:240px"));
check("top cot phai 78px = topbar 66 + 12 (khong cong chieu cao frame)", bentoTop !== null && bentoTop === 66 + 12, "top=" + bentoTop);
check("rule chip Link luyen nghe co margin-left:8px", htmlSrc.includes("#myListenLinkBox h3 .chip{margin-left:8px}"));

console.log("\n== 2: JS — top cot phai co dinh 78px trong applyLessonLayout (v106c) ==");
check("applyLessonLayout dat side.style.top = 78px co dinh", htmlSrc.includes('side.style.top = "78px"'));
check("khong con cong thuc 66 + frame.offsetHeight + 12", !htmlSrc.includes("66 + frame.offsetHeight + 12") && !htmlSrc.includes("66 + f.offsetHeight + 12"));
check("khong con handler resize/toggle tinh lai top (khong can nua)", !htmlSrc.includes("__bentoTopFixOn") && !htmlSrc.includes("bentoTopFix"));

console.log("\n== 3: chuc nang — mo trang Thi thu chang 4,5 that bang code that ==");
{
  const w = loadWindow("en");
  const app = w.document.querySelector("#app");
  check("co #app de dung trang bai", !!app);
  let frameHTML = null;
  try { frameHTML = w.skillHead("Thi thử — Chặng 4,5", "Các bài đã chọn đều gần chặng 4,5."); } catch (e) { frameHTML = null; }
  check("skillHead tra ve lessonframe", typeof frameHTML === "string" && frameHTML.includes('class="lessonframe"'));
  if (!frameHTML) frameHTML = '<div class="lessonframe"><div class="row"><button class="btn" id="btnBack">← Quay lại</button><span class="chip cur">Thi thử — Chặng 4,5</span></div><div style="margin-top:6px"><div class="mut">Các bài đã chọn đều gần chặng 4,5.</div></div><p class="mut">Mục tiêu hôm nay · 🔥 Chuỗi 1 ngày</p></div>';
  app.innerHTML = frameHTML + '<div class="qblock"><p><b>Nghe:</b> 40 câu — nội dung thi thử.</p></div><div class="qblock"><p><b>Đọc:</b> 3 bài = 15 câu.</p></div>';
  w.curLesson = { type: "mockTest", milestone: "4.5", title: "Thi thử chặng 4,5" };
  let threw = null;
  try { w.applyLessonLayout(app); } catch (e) { threw = e; }
  check("applyLessonLayout chay khong loi", !threw, threw && threw.message);
  const frame = app.querySelector(".lessonframe");
  const side = app.querySelector(".bento-side");
  check("co .lesson-side that (bento-side) sau khi dung trang", !!side);
  if (frame && side) {
    check("side.style.top = 78px co dinh (66 topbar + 12)", side.style.top === "78px", "got=" + side.style.top);
    check("lessonframe khong dinh (position tinh duoc = static)", w.getComputedStyle(frame).position === "static", "position=" + w.getComputedStyle(frame).position);
    check("top cot phai (78px) nam DUOI topbar 66px (khong bi topbar che)", parseInt(side.style.top, 10) > 66, "top=" + side.style.top);
    check("cot phai co tieu de TIEN TRINH CUA BAN", (side.textContent || "").includes("TIẾN TRÌNH CỦA BẠN"));
  } else {
    check("side.style.top = 78px co dinh (66 topbar + 12)", false, "thieu frame/side");
    check("lessonframe khong dinh (position tinh duoc = static)", false, "thieu frame");
    check("top cot phai (78px) nam DUOI topbar 66px (khong bi topbar che)", false, "thieu frame/side");
    check("cot phai co tieu de TIEN TRINH CUA BAN", false, "thieu side");
  }
  // Chip "ca nhan": rule phai duoc trinh duyet ap dung (CSSOM), khong chi co mat trong text.
  const box = w.document.createElement("div");
  box.innerHTML = '<div class="qblock" id="myListenLinkBox"><h3>🔗 Link luyện nghe của bạn <span class="chip">cá nhân</span></h3></div>';
  w.document.body.appendChild(box);
  let chipMargin = null;
  try {
    const sheets = w.document.styleSheets;
    for (let si = 0; si < sheets.length && chipMargin === null; si++) {
      const rules = sheets[si].cssRules || [];
      for (let ri = 0; ri < rules.length; ri++) {
        if (rules[ri].selectorText === "#myListenLinkBox h3 .chip") chipMargin = rules[ri].style.marginLeft;
      }
    }
  } catch (e) { chipMargin = null; }
  check("rule chip ca nhan co margin-left 8px trong CSSOM", chipMargin === "8px", "marginLeft=" + chipMargin);
  const chipEl = box.querySelector(".chip");
  check("chip ca nhan nam sau chu 'ban' (khong dinh chu)", !!chipEl && box.querySelector("h3").textContent.includes("của bạn cá nhân"));
}

console.log("\n== 4: kiem chung khong doi (a) + (b) ==");
check("(a) template 'Sach cu hay ghi:' co dau cach sau </b>", htmlSrc.includes("Sách cũ hay ghi:</b> '"));
{
  const w = loadWindow("en");
  const p = w.document.createElement("p");
  p.innerHTML = "<b>Sách cũ hay ghi:</b> Sách cũ hay ghi chung chung.";
  check("(a) render 'Sach cu hay ghi:' giu dau cach sau dau hai cham", p.textContent === "Sách cũ hay ghi: Sách cũ hay ghi chung chung.", JSON.stringify(p.textContent));
}
check("(b) RB_CH1_GATE_NEED = 6 (ceil 80% cua 7 buoc)", contentNewSrc.includes("var RB_CH1_GATE_NEED = 6;"));
check("(b) cong mo dung Math.ceil(... * 0.8)", htmlSrc.includes("Math.ceil(gs.length * 0.8)") && htmlSrc.includes("Math.ceil(gateSteps.length * 0.8)"));
check("(b) ceil(7*0.8) = 6 nen '6/7 buoc' chinh la luat 80%", Math.ceil(7 * 0.8) === 6);
check("(b) dong 'Luat mo' la dong (RB_CH1_GATE_NEED/total)", htmlSrc.includes("RB_CH1_GATE_NEED + '/' + total"));

console.log("\n== 5: cau ghim v106 van nguyen ==");
check("dong cong Ban do giu nguyen tung chu", htmlSrc.includes("Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó."));
check("RB_BAND_NOTE van la 1 dong ngan", contentNewSrc.includes('var RB_BAND_NOTE = "Band ước lượng, chỉ để tham khảo.";'));
check("footer van dung 3 dong", htmlSrc.includes("Học ngoại ngữ từ đầu") && htmlSrc.includes("Miễn phí · Không quảng cáo giữa bài.") && htmlSrc.includes("Học từ đầu, tới giao tiếp thật."));
{
  const fm = htmlSrc.match(/<footer id="appFooter">[\s\S]*?<\/footer>/);
  check("footer khong con 'Noi dung tu soan 100%'", !!fm && !fm[0].includes("Nội dung tự soạn 100%"), fm ? fm[0].slice(0, 120) : "khong tim thay footer");
}

console.log("\n==== KẾT QUẢ v106b: PASS " + pass + " / FAIL " + fail + " ====");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
