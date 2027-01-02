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
   SUA 29/11 v267 WB T16: hop "TIEN TRINH CUA BAN" o cot phai da bo co chu
   dich (so lieu da co o trang Bat dau / On tap + #lessonGoalStrip dau bai
   cua skillHead) nen check tieu de o muc 3 doi thanh: cot phai KHONG con
   tieu de + strip dau man van co "Hom nay: X/30 phut" (giong v106c/v106d).
   Luu y cache: probe nay assert theo sw.js HIEN TAI (ielts-cache-v168) de
   suite chay duoc ngay; khi day v106c, parent bump sw.js len ielts-cache-v168
   VA cap nhat check cache o day theo. Khong hoan doi file that. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
// SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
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
check("sw.js CACHE_VERSION dang la ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('CACHE_VERSION = "ielts-cache-v359"'));

console.log("\n== 1: CSS — hinh hoc cua cac lop dinh (v106c: frame khong dinh) ==");
check("box-sizing border-box (topbar min-height 66 = cao that 66)", htmlSrc.includes("*{box-sizing:border-box}"));
check("app-topbar min-height 66px", /\.app-topbar\{[^}]*min-height:66px/.test(htmlSrc));
check("lessonframe KHONG con dinh (v106c: bo sticky)", !/\.lessonframe\{[^}]*position:sticky/.test(htmlSrc) && /\.lessonframe\{background:var\(--paper\)/.test(htmlSrc));
const bentoTop = cssTopFor(">.bento-side{display:block;position:sticky;");
const lessonSideTop = cssTopFor(">.lesson-side{display:block;position:sticky;");
check("bento-side fallback top 78px (66+12)", bentoTop === 78, "top=" + bentoTop);
check("lesson-side KHONG con rule CSS (v170 L3: CSS chet da go; cot phai chi con .bento-side top 78px)", lessonSideTop === null && !/\.lesson-side\{/.test(htmlSrc), "top=" + lessonSideTop);
check("khong con top:120px cho cot phai", !htmlSrc.includes("top:120px"));
check("khong con top:240px cho cot phai", !htmlSrc.includes("top:240px"));
check("top cot phai 78px = topbar 66 + 12 (khong cong chieu cao frame)", bentoTop !== null && bentoTop === 66 + 12, "top=" + bentoTop);
check("rule chip Link luyen nghe co margin-left:8px", htmlSrc.includes("#myListenLinkBox h3 .chip{margin-left:8px}"));

console.log("\n== 2: JS — top cot phai co dinh 78px trong applyLessonLayout (v106c) ==");
check("applyLessonLayout KHONG con dat side.style.top (SUA 13/12 v300 N11: cot phai .bento-side da bo khoi man bai hoc — ham chi con tach .lesson-main + 2 cot ly thuyet/thuc hanh)", !htmlSrc.includes('side.style.top = "78px"') && htmlSrc.includes("function applyLessonLayout"));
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
  check("khong con .bento-side that sau khi dung trang (SUA 13/12 v300 N11: cot phai 'Tham khảo' da bo)", !side);
  if (frame) {
    check("lessonframe khong dinh (position tinh duoc = static)", w.getComputedStyle(frame).position === "static", "position=" + w.getComputedStyle(frame).position);
    /* SUA 13/12 v300 N11: cot phai da bo han — man bai khong con 'TIEN TRINH CUA BAN' / 'Tham khảo' / 'Thứ tự học' o bat ky cho nao. */
    check("man bai khong con cot phai T16: khong 'TIEN TRINH CUA BAN' / 'Tham khảo' / 'Thứ tự học' (SUA 13/12 v300 N11)", !app.textContent.includes("TIẾN TRÌNH CỦA BẠN") && !app.textContent.includes("Tham khảo") && !app.textContent.includes("Thứ tự học"));
    /* SUA 29/11 v267 WB T16 (giong v106c/v106d): phut Hom nay van o dau man
       trong #lessonGoalStrip (skillHead) — probe: "Hom nay: 0/30 phut...". */
    check("phut Hom nay van o dau man #lessonGoalStrip (v267 WB T16: thay hop Tien trinh)",
      (function () { var g = app.querySelector("#lessonGoalStrip"); return !!g && (g.textContent || "").includes("Hôm nay:") && (g.textContent || "").indexOf("/30 phút") >= 0; })());
    check("co .lesson-main boc than bai (v94 tach cot van con)", !!app.querySelector(".lesson-main"));
  } else {
    check("lessonframe khong dinh (position tinh duoc = static)", false, "thieu frame");
    check("man bai khong con cot phai T16: khong 'TIEN TRINH CUA BAN' / 'Tham khảo' / 'Thứ tự học' (SUA 13/12 v300 N11)", false, "thieu frame");
    check("phut Hom nay van o dau man #lessonGoalStrip (v267 WB T16)", false, "thieu frame");
    check("co .lesson-main boc than bai (v94 tach cot van con)", false, "thieu frame");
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
check("(b) cong mo dung Math.ceil(... * 0.8) (SUA v274: bien gs doi ten thanh steps — hanh vi khong doi, van ceil(0.8 x tong))", htmlSrc.includes("Math.ceil(steps.length * 0.8)") && htmlSrc.includes("Math.ceil(gateSteps.length * 0.8)"));
check("(b) ceil(7*0.8) = 6 nen '6/7 buoc' chinh la luat 80%", Math.ceil(7 * 0.8) === 6);
check("(b) dong 'Luat mo' trong than chuong Band 0 ghi dung can 9/11 buoc hoc (SUA 15/12 v303 GAP: #gateRow cu + bieu thuc Math.ceil(ch1WSteps.length * 0.8) DA BO; dong moi trong rbChBody: 'đã xong dc/gateSteps.length bước học, cần need bước (= 80%, chuẩn nội bộ của web)')", htmlSrc.includes("bước học, cần ' + need + ' bước (= 80%, chuẩn nội bộ của web)"));

console.log("\n== 5: cau ghim v106 van nguyen ==");
check("dong cong Ban do giu nguyen tung chu (SUA 07/12 v286: cau cong cu -> cau moi 'mo luon'; SUA v306 (b): them '(80% là chuẩn nội bộ của web)')", htmlSrc.includes("Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ."));
check("RB_BAND_NOTE (SUA v310 BAND-1: IDP Reading Ai Cap co cong bo duoi 4,0 — Hoc thuat toi 2,5, GT toi 3,0; phan con lai web ngoai suy; SUA v306 (c) cu)", contentNewSrc.includes('var RB_BAND_NOTE = "Band ước lượng, chỉ để tham khảo. Bảng đúng cho bài đủ 40 câu (bài ngắn được quy về 40 câu). Dưới Band 4,0: Đọc Học thuật khớp bảng IDP tới Band 2,5 và Đọc Tổng quát (GT) tới Band 3,0; Nghe dưới Band 4,0 cùng các hàng thấp hơn mốc IDP đã công bố là web ngoại suy. 0 câu đúng tính Band 1,0 vì Band 0 nghĩa là không làm bài.";'));
check("footer van dung 3 dong", htmlSrc.includes("Học ngoại ngữ từ đầu") && htmlSrc.includes("Miễn phí · Không quảng cáo giữa bài.") && htmlSrc.includes("Học từ đầu, tới giao tiếp thật."));
{
  const fm = htmlSrc.match(/<footer id="appFooter">[\s\S]*?<\/footer>/);
  check("footer khong con 'Noi dung tu soan 100%'", !!fm && !fm[0].includes("Nội dung tự soạn 100%"), fm ? fm[0].slice(0, 120) : "khong tim thay footer");
}

console.log("\n==== KẾT QUẢ v106b: PASS " + pass + " / FAIL " + fail + " ====");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }