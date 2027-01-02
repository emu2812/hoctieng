/* Test jsdom v106c "Bo dinh lessonframe + ket qua bai Noi roi vao cot hep".
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_layout_v106c.js
   Loi 1 (that): mep tren noi dung chinh bi xen khi cuon — topbar 66px +
   .lessonframe ~134px dinh thanh khoi duc ~200px, mep duoi xen moi dong chu
   troi qua (Thi thu chang 4,5, ket qua bai Noi, Luyen tap). Sua: BO dinh cua
   .lessonframe (cuon troi di, chi topbar 66px con dinh nhu chuan thuong);
   top dinh cot phai = 66 + 12 = 78px co dinh, khong phu thuoc chieu cao frame.
   Loi 2 (that): trang ket qua bai Noi Hometown bi don vao cot hep ~250px,
   cot chinh giua trong. Nguyen nhan goc: renderSkillSpeak (va Doc/Nghe/
   bkLife) chay quiz trong #quizSlot long — frame long trong slot nen luat
   >.lessonframe{grid-column:1/-1} khong ap dung, lai them 2 <p> dung truoc
   lam lech o luoi: .lesson-main roi vao cot 2 (300px), .bento-side xuong
   hang 3 cot 1 (rong 820px). Sua: applyLessonLayout dua frame ra lam con
   truc tiep cua #app (ngay truoc .lesson-main), dua cac nut dung truoc
   frame (doan gioi thieu bai Noi, khoi bai doc, khung 5 nhip) vao dau
   .lesson-main, xoa #quizSlot rong.
   Luu y cache: probe nay assert theo sw.js HIEN TAI (ielts-cache-v168) de
   suite chay duoc ngay; khi day v106c, parent bump sw.js len ielts-cache-v168
   VA cap nhat check cache o day theo. Khong hoan doi file that. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const TREE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace"; /* chi dung cho duong dan ngoai cay (fixture/snapshot) neu co */
const htmlSrc = fs.readFileSync(TREE + "/index.html", "utf8");
// SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
const configSrc = fs.readFileSync(TREE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(TREE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(TREE + "/content-new.js", "utf8");
const swSrc = fs.readFileSync(TREE + "/sw.js", "utf8");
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
/* Mo phong dat o luoi 2 cot cua #app.lesson-view (viewport >=1200px):
   frame co grid-column:1/-1 (trai ca 2 cot), cac nut khac tu dong theo hang.
   QUAN TRONG: trinh duyet dung che do SPARSE (mac dinh) — con tro tu dong
   chi tien ve truoc, KHONG quay lai lap lo trong da bo qua. Vi du: sau khi
   frame nhay xuong hang 2 (vi hang 1 da co u7Position), o (1,2) con trong
   nhung main KHONG lap vao do ma xuong hang 3 cot 1. Mo phong DENSE (tim o
   trong dau tien) se cho ket qua SAI o truong hop nay. */
function gridPlacement(app) {
  const kids = Array.prototype.slice.call(app.children).filter(function (el) { return el.nodeType === 1; });
  const occupied = {};
  const out = [];
  let curR = 1, curC = 1; /* con tro sparse: chi tien, khong lui */
  kids.forEach(function (el) {
    const isFrame = el.classList.contains("lessonframe");
    let placed = null;
    if (isFrame) {
      for (let r = curR; !placed; r++) {
        if (!occupied[r + ",1"] && !occupied[r + ",2"]) { occupied[r + ",1"] = true; occupied[r + ",2"] = true; placed = { row: r, col: 1, span: 2 }; }
      }
      curR = placed.row + 1; curC = 1;
    } else {
      for (let r = curR; !placed; r++) {
        const c0 = (r === curR) ? curC : 1;
        for (let c = c0; c <= 2; c++) {
          if (!occupied[r + "," + c]) { occupied[r + "," + c] = true; placed = { row: r, col: c, span: 1 }; break; }
        }
      }
      curR = placed.col === 2 ? placed.row + 1 : placed.row;
      curC = placed.col === 2 ? 1 : placed.col + 1;
    }
    out.push({ el: el, row: placed.row, col: placed.col, span: placed.span });
  });
  return out;
}
function cellOf(cells, sel) {
  for (let i = 0; i < cells.length; i++) {
    const el = cells[i].el;
    if (el.matches && el.matches(sel)) return cells[i];
  }
  return null;
}
function openLesson(w, lesson) {
  const app = w.document.querySelector("#app");
  w.curLesson = lesson;
  w.runWrong = []; w.runFirstTry = {}; w.lessonStart = Date.now();
  w.render();
  return app;
}

console.log("\n== 0: cache (theo sw.js hien tai v106b; day v106c thi bump) ==");
check("sw.js CACHE_VERSION dang la ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('CACHE_VERSION = "ielts-cache-v359"'));

console.log("\n== 1: CSS — frame KHONG con dinh, chi topbar dinh ==");
check("lessonframe khong con position:sticky", !/\.lessonframe\{[^}]*position:sticky/.test(htmlSrc));
check("lessonframe khong con top:66px/70px rieng", !htmlSrc.includes(".app-col .lessonframe{top:70px}") && !htmlSrc.includes("body.in-lesson .lessonframe{top:66px}"));
check("lessonframe van co nen + vien duoi (nhan dien khung)", /\.lessonframe\{background:var\(--paper\);padding:8px 0;border-bottom:1\.5px solid var\(--line2\)\}/.test(htmlSrc));
check("topbar van dinh top:0, cao 66px", htmlSrc.includes(".app-topbar{position:sticky;top:0") && htmlSrc.includes("min-height:66px"));
check("bento-side fallback top 78px (66+12)", />\.bento-side\{display:block;position:sticky;top:78px\}/.test(htmlSrc));
check("lesson-side KHONG con rule fallback top 78px (v170 L3: CSS chet da go)", !/>\.lesson-side\{display:block;position:sticky;top:78px\}/.test(htmlSrc) && !/\.lesson-side\{/.test(htmlSrc));
check("khong con top:240px cho cot phai", !htmlSrc.includes("top:240px"));
check("khong con top:120px cho cot phai", !htmlSrc.includes("top:120px"));

console.log("\n== 2: JS — top cot phai co dinh 78px + hoist frame ==");
check("applyLessonLayout KHONG con dat side.style.top (SUA 13/12 v300 N11: cot phai .bento-side da bo khoi man bai hoc)", !htmlSrc.includes('side.style.top = "78px"') && htmlSrc.includes("function applyLessonLayout"));
check("khong con cong thuc 66 + frame.offsetHeight + 12", !htmlSrc.includes("66 + frame.offsetHeight + 12") && !htmlSrc.includes("66 + f.offsetHeight + 12"));
check("co code hoist frame ra truoc .lesson-main", htmlSrc.includes("app.insertBefore(frame, main)"));
check("co code xoa slot rong sau khi hoist", htmlSrc.includes("if (!slot.hasChildNodes()) slot.remove()"));
check("co code dua nut dung truoc frame vao dau .lesson-main", htmlSrc.includes("main.insertBefore(frag, main.firstChild)"));
check("rule chip Link luyen nghe van co margin-left:8px (v106b giu nguyen)", htmlSrc.includes("#myListenLinkBox h3 .chip{margin-left:8px}"));

console.log("\n== 3: chuc nang — trang ket qua bai Noi Hometown ==");
{
  const w = loadWindow("en");
  const app = openLesson(w, { type: "skillSpeak", idx: 0, theoryDone: true, quiz: true, qi: 3, streak: 0, wrongs: 0, revealed: false, hint: "", answered: false });
  const frame = app.querySelector(".lessonframe");
  const main = app.querySelector(".lesson-main");
  const side = app.querySelector(".bento-side");
  check("ket qua Noi: co lessonframe + lesson-main, KHONG con bento-side (SUA 13/12 v300 N11: cot phai 'Tham khảo' da bo)", !!(frame && main) && !side);
  check("ket qua Noi: frame la con truc tiep cua #app (khong long trong #quizSlot)", !!frame && frame.parentNode === app, frame ? ("parent=" + frame.parentNode.tagName + "." + frame.parentNode.className + "#" + frame.parentNode.id) : "khong co frame");
  check("ket qua Noi: #quizSlot da duoc xoa (rong)", !app.querySelector("#quizSlot"));
  check("ket qua Noi: frame dung ngay truoc .lesson-main", !!frame && !!main && frame.nextElementSibling === main);
  check("ket qua Noi: doan gioi thieu da vao dau .lesson-main", !!main && (main.textContent || "").indexOf("Sau khi làm xong, nói lại toàn bộ bài mẫu") === 0);
  check("ket qua Noi: noi dung ket qua nam trong .lesson-main", !!main && (main.textContent || "").includes("Hoàn thành bài luyện!") && (main.textContent || "").includes("Tự đối chiếu"));
  check("ket qua Noi: vi tri tinh duoc cua frame la static (khong dinh)", !!frame && w.getComputedStyle(frame).position === "static", frame ? w.getComputedStyle(frame).position : "khong co frame");
  check("ket qua Noi: khong con .bento-side (SUA 13/12 v300 N11)", !side, side ? "con side" : "khong co side");
  check("ket qua Noi: man ket qua khong con cot phai — khong 'TIEN TRINH CUA BAN' / 'Tham khảo' / 'Thứ tự học' (SUA 13/12 v300 N11)", !app.textContent.includes("TIẾN TRÌNH CỦA BẠN") && !app.textContent.includes("Tham khảo") && !app.textContent.includes("Thứ tự học"));
  check("ket qua Noi: khong con dai meta #lessonGoalStrip tren man bai ky nang (v304 S5 §2.8: bo dai meta)", !w.document.querySelector("#lessonGoalStrip"), w.document.querySelector("#lessonGoalStrip") ? w.document.querySelector("#lessonGoalStrip").textContent : "khong co strip");
  const cells = gridPlacement(app);
  const mCell = cellOf(cells, ".lesson-main"), sCell = cellOf(cells, ".bento-side"), fCell = cellOf(cells, ".lessonframe");
  check("ket qua Noi: frame trai ca 2 cot o hang tren main", !!fCell && fCell.span === 2 && !!mCell && fCell.row < mCell.row, JSON.stringify(cells.map(function (c) { return c.el.className + "@" + c.row + "," + c.col + (c.span === 2 ? "(span)" : ""); })));
  check("ket qua Noi: .lesson-main o cot 1 (cot chinh rong)", !!mCell && mCell.col === 1, mCell ? ("row=" + mCell.row + " col=" + mCell.col) : "khong co main");
  check("ket qua Noi: chi con 1 cot chinh — .lesson-main o cot 1, khong co cot 2 (SUA 13/12 v300 N11)", !!mCell && mCell.col === 1 && !sCell, sCell ? ("con side row=" + sCell.row + " col=" + sCell.col) : "khong co side");
}

console.log("\n== 4: chuc nang — trang lam quiz bai Noi + bai Doc ==");
{
  const w = loadWindow("en");
  const app = openLesson(w, { type: "skillSpeak", idx: 0, theoryDone: true, quiz: true, qi: 0, streak: 0, wrongs: 0, revealed: false, hint: "", answered: false });
  const frame = app.querySelector(".lessonframe");
  const main = app.querySelector(".lesson-main");
  check("quiz Noi: frame la con truc tiep cua #app", !!frame && frame.parentNode === app);
  check("quiz Noi: cau hoi nam trong .lesson-main (cot chinh)", !!main && (main.textContent || "").length > 50);
  const cells = gridPlacement(app);
  const mCell = cellOf(cells, ".lesson-main"), sCell = cellOf(cells, ".bento-side");
  check("quiz Noi: chi con main cot 1, khong co side cot 2 (SUA 13/12 v300 N11)", !!mCell && mCell.col === 1 && !sCell);
}
{
  const w = loadWindow("en");
  const app = openLesson(w, { type: "skillRead", idx: 0, theoryDone: true, quiz: true, qi: 0, streak: 0, wrongs: 0, revealed: false, hint: "", answered: false });
  const frame = app.querySelector(".lessonframe");
  const main = app.querySelector(".lesson-main");
  check("quiz Doc: frame la con truc tiep cua #app", !!frame && frame.parentNode === app);
  check("quiz Doc: khoi bai doc (#readPassage) da vao trong .lesson-main", !!main && !!main.querySelector("#readPassage"), main ? "main khong co #readPassage" : "khong co main");
  check("quiz Doc: bai doc tach cot ly thuyet, cau hoi cot thuc hanh (2 cot) (SUA 13/12 v300 N11: cot phai 'Tham khảo' da bo, chi con 2 cot)", !!main && main.classList.contains("has-cols") && !!main.querySelector(".lesson-col-theory #readPassage") && !!main.querySelector(".lesson-col-practice .qblock"), main ? ("has-cols=" + main.classList.contains("has-cols")) : "khong co main");
  const cells = gridPlacement(app);
  const mCell = cellOf(cells, ".lesson-main"), sCell = cellOf(cells, ".bento-side");
  check("quiz Doc: chi con main cot 1, khong co side cot 2 (SUA 13/12 v300 N11)", !!mCell && mCell.col === 1 && !sCell);
}

console.log("\n== 5: cau ghim v106 van nguyen + hieu nang v106b ==");
check("dong cong Ban do giu nguyen tung chu (SUA 07/12 v286: cau cong cu -> cau moi 'mo luon'; SUA v306 (b): them '(80% là chuẩn nội bộ của web)')", htmlSrc.includes("Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ."));
check("RB_BAND_NOTE (SUA v310 BAND-1: IDP Reading Ai Cap co cong bo duoi 4,0 — Hoc thuat toi 2,5, GT toi 3,0; phan con lai web ngoai suy; SUA v306 (c) cu)", contentNewSrc.includes('var RB_BAND_NOTE = "Band ước lượng, chỉ để tham khảo. Bảng đúng cho bài đủ 40 câu (bài ngắn được quy về 40 câu). Dưới Band 4,0: Đọc Học thuật khớp bảng IDP tới Band 2,5 và Đọc Tổng quát (GT) tới Band 3,0; Nghe dưới Band 4,0 cùng các hàng thấp hơn mốc IDP đã công bố là web ngoại suy. 0 câu đúng tính Band 1,0 vì Band 0 nghĩa là không làm bài.";'));
check("footer van dung 3 dong", htmlSrc.includes("Học ngoại ngữ từ đầu") && htmlSrc.includes("Miễn phí · Không quảng cáo giữa bài.") && htmlSrc.includes("Học từ đầu, tới giao tiếp thật."));
{
  const fm = htmlSrc.match(/<footer id="appFooter">[\s\S]*?<\/footer>/);
  check("footer khong con 'Noi dung tu soan 100%'", !!fm && !fm[0].includes("Nội dung tự soạn 100%"), fm ? fm[0].slice(0, 120) : "khong tim thay footer");
}

console.log("\n==== KẾT QUẢ v106c: PASS " + pass + " / FAIL " + fail + " ====");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }