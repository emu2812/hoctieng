/* Test jsdom v106d "Chip dem cham 1 nhip + phut Hom nay lech nhau + topbar tu an".
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_layout_v106d.js
   Loi 1 (that): chip "✓ Đúng X/N câu" trong bài Nói sau câu 1 đúng vẫn ghi
   "Đúng 0/3 câu" — chip chỉ được vẽ 1 lần lúc render, sau khi trả lời đúng
   không ai cập nhật lại (cùng họ lỗi bàn phím Luyện Gõ v104: UI đọc trạng
   thái TRƯỚC tick). Sua: updateQuizChips() trong renderQuizEngine, gọi
   sau mỗi lần đổi runFirstTry/l.streak (bumpStreak + markWrong) — engine
   dùng chung cho mọi bài quiz (Nói/Đọc/Nghe/ngữ pháp/ôn tập...).
   Loi 2 (that, đã xác minh): trang kết quả bài Nói ghi "Hôm nay: 1/30 phút"
   ở đầu bài nhưng "2/30 phút" ở cột phải. Nguyên nhân: skillHead (chứa
   #lessonGoalStrip) được vẽ TRƯỚC khi logLessonMinutes cộng phút buổi học,
   còn cột phải (applyLessonLayout) vẽ SAU nên đọc số mới. Sua: sau khi ghi
   phút thì refreshGoalStrips() đọc lại số mới cho #lessonGoalStrip (nhánh
   skill của renderQuizEngine); Shadowing thì ghi phút TRƯỚC khi vẽ màn
   tổng kết. Dictation ghi phút trước khi render nên không lệch.
   Loi 3 (còn lại của v106c): dòng chữ ở mép trên, ngay dưới topbar dính
   66px, vẫn bị xén ngang một nửa khi dừng cuộn. Sua: topbar TỰ ẨN khi cuộn
   xuống (>90px) và HIỆN LẠI khi cuộn lên (body.topbar-hidden + transform);
   cột phải dính ở top 78px giữ nguyên.
   Luu y cache: probe nay assert theo sw.js HIEN TAI (ielts-cache-v168) de
   suite chay duoc ngay; khi day v106d, parent bump sw.js len ielts-cache-v168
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
function openLesson(w, lesson) {
  const app = w.document.querySelector("#app");
  w.curLesson = lesson;
  w.runWrong = []; w.runFirstTry = {}; w.lessonStart = Date.now();
  w.render();
  return app;
}
function chipText(w, id) {
  const el = w.document.querySelector("#" + id);
  return el ? (el.textContent || "") : null;
}
/* Bấm đáp án đúng của câu hiện tại (trắc nghiệm) rồi trả về chip đếm. */
function answerCurrentCorrect(w, quiz) {
  const app = w.document.querySelector("#app");
  const qi = w.curLesson.qi || 0;
  const q = quiz[qi];
  if (!q || !q.o) return null;
  const want = q.o[q.a];
  const btns = Array.prototype.slice.call(app.querySelectorAll("#quizBox .q-opt"));
  const btn = btns.filter(function (b) { return (b.textContent || "") === want; })[0];
  if (!btn) return null;
  btn.click();
  return { correct: chipText(w, "quizCorrectChip"), streak: chipText(w, "quizStreakChip") };
}
function clickNext(w) {
  const nx = w.document.querySelector("#quizNext");
  if (nx) nx.click();
}

console.log("\n== 0: cache (theo sw.js hien tai v106c; day v106d thi bump) ==");
check("sw.js CACHE_VERSION dang la ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('CACHE_VERSION = "ielts-cache-v359"'));

console.log("\n== 1: Loi 1 — chip dem dung ngay sau moi cau dung (bai Noi 3 cau) ==");
{
  const w = loadWindow("en");
  const quiz = w.__TEST_CONTENT.speaking[0].quiz;
  check("bai Noi Hometown co dung 3 cau hoi trac nghiem", Array.isArray(quiz) && quiz.length === 3 && !!quiz[0].o, quiz ? ("n=" + quiz.length) : "khong co quiz");
  const app = openLesson(w, { type: "skillSpeak", idx: 0, theoryDone: true, quiz: true, qi: 0, streak: 0, wrongs: 0, revealed: false, hint: "", answered: false });
  check("luc moi vao chip dem la 0/3", chipText(w, "quizCorrectChip") === "✓ Đúng 0/3 câu", chipText(w, "quizCorrectChip"));
  check("luc moi vao chip chuoi la 0", chipText(w, "quizStreakChip") === "🔥 0 lần liên tiếp", chipText(w, "quizStreakChip"));
  let r = answerCurrentCorrect(w, quiz);
  check("sau cau 1 dung chip dem ngay 1/3 (khong cham 1 nhip)", r && r.correct === "✓ Đúng 1/3 câu", r ? r.correct : "khong bam duoc dap an");
  check("sau cau 1 dung chip chuoi la 1", r && r.streak === "🔥 1 lần liên tiếp", r ? r.streak : "khong bam duoc dap an");
  clickNext(w);
  r = answerCurrentCorrect(w, quiz);
  check("sau cau 2 dung chip dem ngay 2/3", r && r.correct === "✓ Đúng 2/3 câu", r ? r.correct : "khong bam duoc dap an");
  check("sau cau 2 dung chip chuoi la 2", r && r.streak === "🔥 2 lần liên tiếp", r ? r.streak : "khong bam duoc dap an");
  clickNext(w);
  r = answerCurrentCorrect(w, quiz);
  check("sau cau 3 dung chip dem ngay 3/3", r && r.correct === "✓ Đúng 3/3 câu", r ? r.correct : "khong bam duoc dap an");
  check("sau cau 3 dung chip chuoi la 3", r && r.streak === "🔥 3 lần liên tiếp", r ? r.streak : "khong bam duoc dap an");
}
console.log("\n== 1b: Loi 1 — tra loi sai thi chip chuoi ve 0, chip dem khong tang ==");
{
  const w = loadWindow("en");
  const quiz = w.__TEST_CONTENT.speaking[0].quiz;
  const app = openLesson(w, { type: "skillSpeak", idx: 0, theoryDone: true, quiz: true, qi: 0, streak: 0, wrongs: 0, revealed: false, hint: "", answered: false });
  let r = answerCurrentCorrect(w, quiz);
  check("cau 1 dung: dem 1/3, chuoi 1", r && r.correct === "✓ Đúng 1/3 câu" && r.streak === "🔥 1 lần liên tiếp", JSON.stringify(r));
  clickNext(w);
  const q2 = quiz[1];
  const wrongBtn = Array.prototype.slice.call(app.querySelectorAll("#quizBox .q-opt")).filter(function (b) { return (b.textContent || "") !== q2.o[q2.a]; })[0];
  check("tim duoc nut sai cho cau 2", !!wrongBtn);
  wrongBtn.click(); /* che do thuong: sai -> render() lai voi goi y */
  check("sau cau 2 sai chip dem van 1/3 (khong tang)", chipText(w, "quizCorrectChip") === "✓ Đúng 1/3 câu", chipText(w, "quizCorrectChip"));
  check("sau cau 2 sai chip chuoi ve 0 ngay (khong giu so cu)", chipText(w, "quizStreakChip") === "🔥 0 lần liên tiếp", chipText(w, "quizStreakChip"));
}
console.log("\n== 1c: Loi 1 — che do thi (mock): chip cung cap nhat sau moi cau ==");
{
  const w = loadWindow("en");
  const app = w.document.querySelector("#app");
  const qs = [{ q: "Câu thi 1", o: ["A", "B", "C"], a: 1, why: "vì B đúng." }, { q: "Câu thi 2", o: ["X", "Y"], a: 0, why: "vì X đúng." }];
  const slot = w.document.createElement("div");
  app.appendChild(slot);
  w.runWrong = []; w.runFirstTry = {};
  w.renderQuizEngine(slot, { type: "test", qi: 0, streak: 0, step: { id: "mock-test", title: "Thi thử" } }, qs, "mock", "mock-test");
  check("mock: chip dem ban dau 0/2", chipText(w, "quizCorrectChip") === "✓ Đúng 0/2 câu", chipText(w, "quizCorrectChip"));
  const btns = Array.prototype.slice.call(slot.querySelectorAll("#quizBox .q-opt"));
  const ok = btns.filter(function (b) { return (b.textContent || "") === "B"; })[0];
  check("mock: tim duoc dap an dung cau 1", !!ok);
  ok.click(); /* mock: finishOneShot, khong render lai */
  check("mock: sau cau 1 dung chip dem ngay 1/2 (qua finishOneShot)", chipText(w, "quizCorrectChip") === "✓ Đúng 1/2 câu", chipText(w, "quizCorrectChip"));
  check("mock: sau cau 1 dung chip chuoi la 1", chipText(w, "quizStreakChip") === "🔥 1 lần liên tiếp", chipText(w, "quizStreakChip"));
}

console.log("\n== 2: Loi 2 — phut Hom nay o dau bai va cot phai khop nhau ==");
{
  const w = loadWindow("en");
  const quiz = w.__TEST_CONTENT.speaking[0].quiz;
  /* Dat truoc 5 phut hom nay de phan biet ro: buoi hoc nay ghi them 1 phut
     (22 giay -> round 0 -> max 1) nen ca hai cho deu phai doc 6/30. */
  if (!w.state.studyLog) w.state.studyLog = {};
  w.state.studyLog[w.todayStr()] = 5;
  const app = openLesson(w, { type: "skillSpeak", idx: 0, theoryDone: true, quiz: true, qi: 2, streak: 2, wrongs: 0, revealed: false, hint: "", answered: false });
  /* runFirstTry cho 2 cau truoc de ket qua tong ket hop le */
  w.runFirstTry = { 0: true, 1: true };
  const r = answerCurrentCorrect(w, quiz);
  check("cau 3 dung: chip dem 3/3 ngay", r && r.correct === "✓ Đúng 3/3 câu", r ? r.correct : "khong bam duoc dap an");
  clickNext(w); /* sang man tong ket: logLessonMinutes chay trong nhanh finish */
  const head = (w.document.querySelector("#lessonGoalStrip") || {}).textContent || "";
  const side = w.document.querySelector(".bento-side");
  const sideText = side ? (side.textContent || "") : "";
  check("man tong ket: khong con dai meta #lessonGoalStrip tren man bai ky nang (v304 S5 §2.8: bo dai meta)", !w.document.querySelector("#lessonGoalStrip"), head || "khong co strip");
  check("man tong ket: khong con cot phai (SUA 13/12 v300 N11: aside.bento-side da bo khoi man bai hoc — khong con 'Tham khảo' / 'Thứ tự học' / 'TIẾN TRÌNH CỦA BẠN' o cot phai)", !w.document.querySelector(".bento-side") && (app.textContent || "").indexOf("TIẾN TRÌNH CỦA BẠN") < 0 && (app.textContent || "").indexOf("Tham khảo") < 0 && (app.textContent || "").indexOf("Thứ tự học") < 0);
  check("man tong ket: noi dung ket qua nam o cot chinh", (app.querySelector(".lesson-main") || {}).textContent ? (app.querySelector(".lesson-main").textContent || "").includes("Hoàn thành bài luyện!") : false);
  check("man tong ket: khong con 'Hôm nay:' nao tren man bai ky nang (v304 S5 §2.8: bo dai meta)", ((app.textContent || "").match(/Hôm nay:/g) || []).length === 0);
}
console.log("\n== 2b: Loi 2 — Shadowing ghi phut TRUOC khi ve man tong ket (kiem theo thu tu code) ==");
{
  const shBlock = htmlSrc.slice(htmlSrc.indexOf("if (l.shadowFinished) {"));
  const logPos = shBlock.indexOf("logLessonMinutes(l);");
  const htmlPos = shBlock.indexOf('app.innerHTML = skillHead("Shadowing');
  check("Shadowing: logLessonMinutes dung TRUOC lenh ve man tong ket", logPos >= 0 && htmlPos >= 0 && logPos < htmlPos, "logPos=" + logPos + " htmlPos=" + htmlPos);
  check("Shadowing: khong con logLessonMinutes sau wireBack() trong khoi finish", !/wireBack\(\);\s*\n\s*logLessonMinutes\(l\);/.test(shBlock.slice(0, 1200)));
}

console.log("\n== 3: Loi 3 — topbar tu an khi cuon xuong, hien lai khi cuon len ==");
check("CSS: topbar co transition transform", /\.app-topbar\{[^}]*transition:transform [^}]*\}/.test(htmlSrc));
check("CSS: body.topbar-hidden dich topbar len -100%", /body\.topbar-hidden \.app-topbar\{transform:translateY\(-100%\)\}/.test(htmlSrc));
check("CSS: topbar van dinh top:0, cao 66px", htmlSrc.includes(".app-topbar{position:sticky;top:0") && htmlSrc.includes("min-height:66px"));
check("JS: co listener scroll dang ky 1 lan (co __topbarHideWired)", htmlSrc.includes("window.__topbarHideWired") && htmlSrc.includes('window.addEventListener("scroll"'));
check("JS: nguong an la >90px khi cuon xuong", htmlSrc.includes("y > __tbLastY && y > 90"));
{
  const w = loadWindow("en");
  const body = w.document.body;
  function setScroll(y) {
    try { Object.defineProperty(w, "scrollY", { value: y, configurable: true }); } catch (e) {}
    w.dispatchEvent(new w.Event("scroll"));
  }
  check("ban dau topbar khong an", !body.classList.contains("topbar-hidden"));
  setScroll(50);
  check("cuon xuong nhe 50px (duoi nguong 90) topbar van hien", !body.classList.contains("topbar-hidden"));
  setScroll(200);
  check("cuon xuong 200px topbar an", body.classList.contains("topbar-hidden"));
  setScroll(350);
  check("cuon xuong tiep 350px topbar van an", body.classList.contains("topbar-hidden"));
  setScroll(300);
  check("cuon len 300px topbar hien lai ngay", !body.classList.contains("topbar-hidden"));
  setScroll(400);
  check("cuon xuong lai 400px (>90) topbar an tro lai", body.classList.contains("topbar-hidden"));
  setScroll(0);
  check("ve dau trang topbar hien", !body.classList.contains("topbar-hidden"));
}

console.log("\n== 4: hieu nang v106b/v106c + cau ghim v106 van nguyen ==");
check("lessonframe khong con position:sticky", !/\.lessonframe\{[^}]*position:sticky/.test(htmlSrc));
check("cot phai fallback top 78px (66+12)", />\.bento-side\{display:block;position:sticky;top:78px\}/.test(htmlSrc));
check("chip Link luyen nghe van co margin-left:8px (v106b giu nguyen)", htmlSrc.includes("#myListenLinkBox h3 .chip{margin-left:8px}"));
check("dong cong Ban do giu nguyen tung chu (SUA 07/12 v286: cau cong cu -> cau moi 'mo luon'; SUA v306 (b): them '(80% là chuẩn nội bộ của web)')", htmlSrc.includes("Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ."));
check("RB_BAND_NOTE (SUA v310 BAND-1: IDP Reading Ai Cap co cong bo duoi 4,0 — Hoc thuat toi 2,5, GT toi 3,0; phan con lai web ngoai suy; SUA v306 (c) cu)", contentNewSrc.includes('var RB_BAND_NOTE = "Band ước lượng, chỉ để tham khảo. Bảng đúng cho bài đủ 40 câu (bài ngắn được quy về 40 câu). Dưới Band 4,0: Đọc Học thuật khớp bảng IDP tới Band 2,5 và Đọc Tổng quát (GT) tới Band 3,0; Nghe dưới Band 4,0 cùng các hàng thấp hơn mốc IDP đã công bố là web ngoại suy. 0 câu đúng tính Band 1,0 vì Band 0 nghĩa là không làm bài.";'));
check("footer van dung 3 dong", htmlSrc.includes("Học ngoại ngữ từ đầu") && htmlSrc.includes("Miễn phí · Không quảng cáo giữa bài.") && htmlSrc.includes("Học từ đầu, tới giao tiếp thật."));
{
  const fm = htmlSrc.match(/<footer id="appFooter">[\s\S]*?<\/footer>/);
  check("footer khong con 'Noi dung tu soan 100%'", !!fm && !fm[0].includes("Nội dung tự soạn 100%"), fm ? fm[0].slice(0, 120) : "khong tim thay footer");
}

console.log("\n==== KẾT QUẢ v106d: PASS " + pass + " / FAIL " + fail + " ====");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }