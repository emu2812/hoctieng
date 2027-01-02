/* Test jsdom v175 — S16 + S17 cho ZH/TC (+ TP sua kem theo cung mau).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v175_s16_s17.js
   tai ~/workspace/ielts-rebuild
   Duong nguoi dung that (bam nut that, mo bai that; chi dung openLesson/tcOpenStep/
   tpOpenStep de dieu huong nhu cac probe v122/v139/v171/v174 — khong goi thang
   ham render/fixStepHTML de mo man, tru 2 smoke cuoi cho ham dung chung EN):
   - ZH Doc: pha 1 hien % tu moi (dem bang ham that) -> lam sai 1 cau -> goi y
     3 bac + diem S dung thang -> chua 6 buoc -> luyen ngay 1 cau cung dang ->
     ve ket qua; micro-skill zh:read:loc duoc ghi tu bai Doc thuong.
   - ZH ngu phap: goi y 3 bac + diem S; khong co nut chua loi (chi Doc moi co).
   - ZH entry (kiem tra xep chang): KHONG co goi y (deny-list).
   - TC/TP Doc (co doan van): % tu moi + goi y 3 bac + diem S + chua 6 buoc +
     luyen ngay + micro-skill; ngu phap: goi y + diem S, khong chua loi;
     kiem tra cuoi chang: KHONG co goi y.
   - EN khong doi: % tu moi bai 0 van 26/104 (25%); fixStepHTML EN van chay.
   Cache: sw.js = ielts-cache-v201; khong co "Wav2Vec2". */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const swSrc = fs.readFileSync(DIR + "/sw.js", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }
const g71Src = fs.readdirSync(DIR).filter(function (f) { return /^g71_.*\.js$/.test(f); })
  .map(function (f) { return fs.readFileSync(DIR + "/" + f, "utf8"); });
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
  w.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = ""; this.rate = 1; };
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.SpeechRecognition = class {
    constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; }
    start() { const self = this; setTimeout(() => { if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); }
    stop() {}
  };
  try { w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} })); } catch (e) {}
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  return { dom, w };
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
let pass = 0, fail = 0;
const failures = [];
function check(name, ok, info) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + " :: " + (info || "")); }
}
function norm(s) { return (s || "").replace(/\s+/g, " ").trim(); }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.prototype.slice.call(w.document.querySelectorAll(sel)); }
function ev(w, x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function appTxt(w) { const el = w.document.querySelector("#app"); return norm(el ? el.textContent : ""); }
async function landAsGuest(w, landId) {
  const g = q(w, "#landGuest"); if (g) { g.click(); await tick(120); }
  const t = q(w, "#" + landId); if (t) { t.click(); await tick(120); }
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) {}
  await tick(80);
}
function clickEl(w, el) { if (!el) return false; el.click(); return true; }
async function clickSel(w, sel) { const el = q(w, sel); if (!el) return false; el.click(); await tick(80); return true; }
/* Tra loi cau hien tai cua renderZhQuiz: dung = chon dap an dung, sai = chon 1 dap an sai chua bi mo. */
function zhAnswer(w, wantOk) {
  const l = ev(w, "curLesson");
  if (!l || typeof l !== "object") return "no-lesson";
  const isRead = l.type === "zhRead";
  const qs = isRead ? ev(w, "ZH_READING[" + l.idx + "].questions") : ev(w, "ZH_GRAMMAR[" + l.idx + "].quiz");
  const qq = qs[l.qi];
  const btns = qa(w, "[data-zhq]");
  for (const b of btns) {
    if (b.disabled) continue;
    const txt = norm(b.textContent);
    const isCorrect = txt === norm(qq.o[qq.a]);
    if (wantOk ? isCorrect : !isCorrect) { b.click(); return "clicked"; }
  }
  return "no-btn";
}
/* Tra loi 1 khoi quiz TC/TP: blockIdx = chi so khoi; dung/sai theo data-oi (chi so goc). */
function tcTpAnswer(w, blockSel, optSel, blockIdx, wantOk) {
  const app = w.document.getElementById("app");
  const qs = blockSel === ".tcq" ? app._tcQs : app._tpQs;
  if (!qs) return "no-qs";
  const blocks = qa(w, blockSel);
  const block = blocks[blockIdx];
  if (!block) return "no-block";
  const qq = qs[blockIdx];
  const btns = Array.prototype.slice.call(block.querySelectorAll(optSel));
  for (const b of btns) {
    if (b.disabled) continue;
    const isCorrect = (+b.dataset.oi) === qq.a;
    if (wantOk ? isCorrect : !isCorrect) { b.click(); return "clicked"; }
  }
  return "no-btn";
}
function microTotal(w, key) {
  const m = ev(w, "state.microSkill");
  if (!m || typeof m !== "object") return 0;
  return (m[key] && m[key].total) || 0;
}
function findStep(w, track, kind, wantPassage) {
  const stages = track === "tc" ? "TC_STAGES" : "TP_STAGES";
  const meta = track === "tc" ? "tcStepMeta" : "tpStepMeta";
  const arr = track === "tc" ? "TC_READ" : "TP_READ";
  const code = "(function(){ var sts=" + stages + "; for (var s=0;s<sts.length;s++){ var st=sts[s]; for (var i=0;i<st.steps.length;i++){ var id=st.steps[i]; var m=" + meta + "(id); if(!m||m.kind!=='" + kind + "') continue; if(" + (wantPassage ? "true" : "false") + "){ var r=" + arr + "[m.ref]; if(!r||!r.passage) continue; } return id; } } return null; })()";
  return ev(w, code);
}
function stepRef(w, track, id) {
  const meta = track === "tc" ? "tcStepMeta" : "tpStepMeta";
  const m = ev(w, meta + "('" + id + "')");
  return m ? m.ref : -1;
}

(async function main() {
  const { w } = loadWindow();

  /* ---------- c0/c1: cache + chuoi cam ---------- */
  check("c0-cache-v175; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0, "sw.js phai co v175");
  check("c1-no-w2v", htmlSrc.indexOf("Wav2Vec2") < 0 && contentNewSrc.indexOf("Wav2Vec2") < 0 && swSrc.indexOf("Wav2Vec2") < 0, "khong co chuoi cam");
  check("c2-selfrel-tiers", JSON.stringify(ev(w, "SELF_REL_TIERS")) === "[1,0.7,0.4,0.1]", "thang S = 1,0/0,7/0,4/0,1");

  /* ================= ZH DOC (S16 + S17) ================= */
  await landAsGuest(w, "landZh");
  ev(w, "openLesson({type:'zhRead', idx:0})");
  await tick(100);
  const zhStats = ev(w, "zhReadNewWordStats(ZH_READING[0])");
  check("zh1-newwords-hien", appTxt(w).indexOf("từ mới (") >= 0 && appTxt(w).indexOf("chữ Hán") >= 0, appTxt(w).slice(0, 200));
  check("zh2-newwords-dung-dinh-nghia", typeof zhStats === "object" && appTxt(w).indexOf(zhStats.nw.length + "/" + zhStats.content + " từ mới (" + zhStats.pct + "%)") >= 0,
    "ham that: " + JSON.stringify(zhStats));
  check("zh3-newwords-giai-thich", appTxt(w).indexOf("% từ mới tính thế nào?") >= 0 && appTxt(w).indexOf("tối đa 2 bài đọc tiếng Trung") >= 0, "phai ghi ro dinh nghia tren man hinh");
  console.log("  [info] ZH bai 0: " + zhStats.total + " chu Han, " + zhStats.nw.length + "/" + zhStats.content + " tu moi (" + zhStats.pct + "%)");
  await clickSel(w, "#zhReadStart");
  check("zh4-hint-hien", !!q(w, ".zhHintBtn") && appTxt(w).indexOf("Điểm tự làm: 1,0") >= 0, "hang goi y + chip S phai hien o cau 1");
  await clickSel(w, ".zhHintBtn");
  check("zh5-hint-bac1", appTxt(w).indexOf("Gợi ý bậc 1") >= 0 && appTxt(w).indexOf("Điểm tự làm: 0,7") >= 0, "bac 1: tu khoa, S con 0,7");
  await clickSel(w, ".zhHintBtn");
  check("zh6-hint-bac2", appTxt(w).indexOf("Gợi ý bậc 2") >= 0 && appTxt(w).indexOf("Điểm tự làm: 0,4") >= 0 && qa(w, "[data-zhq][disabled]").length === 1, "bac 2: mo 1 dap an sai, S con 0,4");
  await clickSel(w, ".zhHintBtn");
  check("zh7-hint-bac3", appTxt(w).indexOf("Gợi ý bậc 3") >= 0 && appTxt(w).indexOf("Điểm tự làm: 0,1") >= 0 && qa(w, "[data-zhq][disabled]").length === 2, "bac 3: mo them 1 dap an sai, S con 0,1");
  const zhWrong = zhAnswer(w, false);
  await tick(80);
  check("zh8-sai-sau-goi-y", zhWrong === "clicked" && appTxt(w).indexOf("Chưa đúng") >= 0 && appTxt(w).indexOf("Điểm tự làm: 0,1") >= 0, "sai sau bac 3 thi S = 0,1; click=" + zhWrong);
  await clickSel(w, "#zhQuizNext");
  for (let i = 1; i < 5; i++) { zhAnswer(w, true); await tick(80); await clickSel(w, "#zhQuizNext"); }
  check("zh9-tong-ket-S", appTxt(w).indexOf("Điểm tự làm trung bình:") >= 0, "tong ket phai co dong diem S");
  check("zh10-nut-chua-loi", qa(w, "[data-fixstep]").length === 1, "1 cau sai -> 1 nut chua loi 6 buoc");
  const microZhBefore = microTotal(w, "zh:read:loc");
  check("zh11-micro-ghi", microZhBefore >= 5, "micro zh:read:loc total=" + microZhBefore + " (5 cau bai Doc thuong)");
  const srZh = ev(w, "state.selfReliance");
  check("zh12-selfrel-tich-luy", srZh && srZh.n >= 5 && typeof srZh.last === "number", "state.selfReliance=" + JSON.stringify(srZh));
  await clickSel(w, "[data-fixstep]");
  check("zh13-fix-man1", appTxt(w).indexOf("Chữa lỗi 6 bước") >= 0 && appTxt(w).indexOf("Dạng bài: Đọc hiểu tiếng Trung") >= 0 && appTxt(w).indexOf("Từ khóa cần tìm:") >= 0, "man chua loi buoc 1: dang bai + tu khoa");
  for (let s = 1; s <= 5; s++) { await clickSel(w, "#fixNext"); }
  check("zh14-fix-buoc6", !!q(w, "#fixPractice"), "buoc 6 co nut Luyen ngay 1 cau cung dang");
  await clickSel(w, "#fixPractice");
  const pqZh = ev(w, "curLesson.fixStep.pq");
  check("zh15-fix-luyen-ngay", appTxt(w).indexOf("Luyện ngay") >= 0 && pqZh && pqZh.lessonId !== "zhRead:nha", "cau luyen tu bai khac: " + (pqZh && pqZh.lessonId));
  if (pqZh && pqZh.q) {
    const btn = qa(w, "#readFixBox .rf-opt").find(function (b) { return (+b.dataset.i) === pqZh.q.a; });
    if (btn) { btn.click(); await tick(80); }
  }
  check("zh16-fix-luyen-dung", appTxt(w).indexOf("✓ Đúng rồi") >= 0, "tra loi dung cau luyen cung dang");
  await clickSel(w, "#fixExit");
  check("zh17-fix-thoat", appTxt(w).indexOf("Xong bài luyện!") >= 0, "thoat ve man ket qua bai doc");

  /* ================= ZH NGU PHAP (S17) ================= */
  ev(w, "openLesson({type:'zhGram', idx:0})");
  await tick(100);
  await clickSel(w, "#zhGramStart");
  check("zg1-hint-hien", !!q(w, ".zhHintBtn"), "quiz ngu phap ZH co nut goi y");
  await clickSel(w, ".zhHintBtn");
  check("zg2-hint-bac1-S07", appTxt(w).indexOf("Gợi ý bậc 1") >= 0 && appTxt(w).indexOf("Điểm tự làm: 0,7") >= 0, "bac 1 -> S 0,7");
  const zgWrong = zhAnswer(w, false);
  await tick(80);
  check("zg3-sai-S07", zgWrong === "clicked" && appTxt(w).indexOf("Chưa đúng") >= 0 && appTxt(w).indexOf("Điểm tự làm: 0,7") >= 0, "sai sau bac 1 thi S = 0,7");
  await clickSel(w, "#zhQuizNext");
  const gq = ev(w, "ZH_GRAMMAR[0].quiz.length");
  for (let i = 1; i < gq; i++) { zhAnswer(w, true); await tick(80); await clickSel(w, "#zhQuizNext"); }
  check("zg4-tong-ket-S-khong-fix", appTxt(w).indexOf("Điểm tự làm trung bình:") >= 0 && qa(w, "[data-fixstep]").length === 0, "ngu phap co S, khong co nut chua loi (chi Doc moi co)");
  check("zg5-micro-khong-ghi-ngu-phap", microTotal(w, "zh:read:loc") === microZhBefore, "ngu phap khong ghi vao micro Doc (total van " + microZhBefore + ")");

  /* ================= ZH ENTRY — DENY-LIST ================= */
  ev(w, "openLesson({type:'zhEntry', quiz:true})");
  await tick(100);
  check("ze1-entry-khong-goi-y", !q(w, ".zhHintBtn") && !q(w, ".zhSelfRelChip"), "kiem tra xep chang khong co goi y/diem S");

  /* ================= TC DOC (S16 + S17) ================= */
  const tcReadId = findStep(w, "tc", "read", true);
  const tcRef = stepRef(w, "tc", tcReadId);
  check("tc0-tim-buoc-doc", !!tcReadId && tcRef >= 0, "buoc Doc TC co doan van: " + tcReadId + " ref=" + tcRef);
  ev(w, "tcOpenStep('" + tcReadId + "', 'practice')");
  await tick(100);
  const tcStats = ev(w, "tcReadNewWordStats(TC_READ[" + tcRef + "])");
  check("tc1-newwords-hien", appTxt(w).indexOf("từ mới (") >= 0 && appTxt(w).indexOf("bài đọc TOEIC") >= 0, "pha 1 hien % tu moi TOEIC");
  check("tc2-newwords-dung-dinh-nghia", typeof tcStats === "object" && appTxt(w).indexOf(tcStats.nw.length + "/" + tcStats.content + " từ mới (" + tcStats.pct + "%)") >= 0,
    "ham that: " + JSON.stringify(tcStats));
  console.log("  [info] TC bai ref " + tcRef + ": " + tcStats.total + " tu, " + tcStats.nw.length + "/" + tcStats.content + " tu moi (" + tcStats.pct + "%)");
  await clickSel(w, "#tcReadStart");
  check("tc3-hint-hien", qa(w, ".tcHintBtn").length >= 1 && appTxt(w).indexOf("Điểm tự làm: 1,0") >= 0, "quiz Doc TC co nut goi y + chip S");
  const tcHint1 = q(w, ".tcHintBtn"); if (tcHint1) { tcHint1.click(); await tick(80); }
  check("tc4-hint-bac1", appTxt(w).indexOf("Gợi ý bậc 1") >= 0 && appTxt(w).indexOf("Điểm tự làm: 0,7") >= 0, "bac 1 -> S 0,7");
  const tcHint2 = q(w, ".tcHintBtn"); if (tcHint2) { tcHint2.click(); await tick(80); }
  const tcPassageFrag = norm(ev(w, "TC_READ[" + tcRef + "].passage")).slice(0, 30);
  check("tc5-hint-bac2-doan", appTxt(w).indexOf("Gợi ý bậc 2") >= 0 && appTxt(w).indexOf("Đoạn:") >= 0 && appTxt(w).indexOf(tcPassageFrag) >= 0 && appTxt(w).indexOf("Điểm tự làm: 0,4") >= 0,
    "bac 2 hien doan chua dap an (doan van TC), S 0,4; frag=" + tcPassageFrag);
  const tcWrong = tcTpAnswer(w, ".tcq", ".tcopt", 0, false);
  await tick(80);
  check("tc6-sai-co-fix", tcWrong === "clicked" && appTxt(w).indexOf("Chưa đúng") >= 0 && !!q(w, ".tcFixBtn"), "sai cau Doc TC -> co nut Chua loi 6 buoc; click=" + tcWrong);
  await clickSel(w, ".tcFixBtn");
  check("tc7-fix-man1", appTxt(w).indexOf("Chữa lỗi 6 bước") >= 0 && appTxt(w).indexOf("Dạng bài: Đọc hiểu TOEIC") >= 0, "man chua loi TC buoc 1");
  for (let s = 1; s <= 5; s++) { await clickSel(w, "#fixNext"); }
  check("tc8-fix-buoc6", !!q(w, "#fixPractice"), "buoc 6 co nut Luyen ngay");
  await clickSel(w, "#fixPractice");
  const pqTc = ev(w, "tcTpReadFix.pq");
  check("tc9-fix-luyen-ngay", appTxt(w).indexOf("Luyện ngay") >= 0 && pqTc && pqTc.lessonId !== "tcRead:" + tcRef, "cau luyen tu bai TC khac: " + (pqTc && pqTc.lessonId));
  if (pqTc && pqTc.q) {
    const btn = qa(w, "#readFixBox .rf-opt").find(function (b) { return (+b.dataset.i) === pqTc.q.a; });
    if (btn) { btn.click(); await tick(80); }
  }
  check("tc10-fix-luyen-dung", appTxt(w).indexOf("✓ Đúng rồi") >= 0, "tra loi dung cau luyen cung dang");
  await clickSel(w, "#fixExit");
  check("tc11-fix-thoat", qa(w, ".tcq").length >= 1, "thoat ve man lam bai Doc TC");
  const tcQs = ev(w, "document.getElementById('app')._tcQs.length");
  for (let i = 1; i < tcQs; i++) { tcTpAnswer(w, ".tcq", ".tcopt", i, true); await tick(60); }
  check("tc12-tong-ket-S", appTxt(w).indexOf("Điểm tự làm trung bình:") >= 0, "xong bai Doc TC co dong diem S trung binh");
  const tcMicro = microTotal(w, "tc:read:loc") + microTotal(w, "tc:read:gram");
  check("tc13-micro-ghi", tcMicro > 0, "micro TC Doc ghi duoc: loc+gram total=" + tcMicro);

  /* ================= TC NGU PHAP (S17) ================= */
  const tcGramId = findStep(w, "tc", "gram", false);
  check("tg0-tim-buoc-ngu-phap", !!tcGramId, "buoc ngu phap TC: " + tcGramId);
  ev(w, "tcOpenStep('" + tcGramId + "', 'practice')");
  await tick(100);
  await clickSel(w, "#tcGramStart");
  check("tg1-hint-hien", qa(w, ".tcHintBtn").length >= 1, "quiz ngu phap TC co nut goi y");
  const tgHint = q(w, ".tcHintBtn"); if (tgHint) { tgHint.click(); await tick(80); }
  const tgWrong = tcTpAnswer(w, ".tcq", ".tcopt", 0, false);
  await tick(80);
  check("tg2-sai-S07-khong-fix", tgWrong === "clicked" && appTxt(w).indexOf("Điểm tự làm: 0,7") >= 0 && !q(w, ".tcFixBtn"), "sai sau bac 1 thi S 0,7; ngu phap khong co nut chua loi");
  const tgQs = ev(w, "document.getElementById('app')._tcQs.length");
  for (let i = 1; i < tgQs; i++) { tcTpAnswer(w, ".tcq", ".tcopt", i, true); await tick(60); }
  check("tg3-tong-ket-S", appTxt(w).indexOf("Điểm tự làm trung bình:") >= 0, "xong bai ngu phap TC co dong diem S");

  /* ================= TC CHECK — DENY-LIST ================= */
  const tcCheckId = findStep(w, "tc", "check", false);
  check("tk0-tim-buoc-check", !!tcCheckId, "buoc kiem tra cuoi chang TC: " + tcCheckId);
  ev(w, "tcOpenStep('" + tcCheckId + "', 'practice')");
  await tick(100);
  check("tk1-check-khong-goi-y", !q(w, ".tcHintBtn") && !q(w, ".tcSelfRelChip"), "kiem tra cuoi chang TC khong co goi y/diem S");

  /* ================= TP DOC (S16 + S17 — sua kem) ================= */
  const tpReadId = findStep(w, "tp", "read", true);
  const tpRef = stepRef(w, "tp", tpReadId);
  check("tp0-tim-buoc-doc", !!tpReadId && tpRef >= 0, "buoc Doc TP co doan van: " + tpReadId + " ref=" + tpRef);
  ev(w, "tpOpenStep('" + tpReadId + "', 'practice')");
  await tick(100);
  const tpStats = ev(w, "tpReadNewWordStats(TP_READ[" + tpRef + "])");
  check("tp1-newwords-hien", appTxt(w).indexOf("từ mới (") >= 0 && appTxt(w).indexOf("bài đọc tiếng Hàn") >= 0, "pha 1 hien % tu moi TOPIK");
  check("tp2-newwords-dung-dinh-nghia", typeof tpStats === "object" && appTxt(w).indexOf(tpStats.nw.length + "/" + tpStats.content + " từ mới (" + tpStats.pct + "%)") >= 0,
    "ham that: " + JSON.stringify(tpStats));
  console.log("  [info] TP bai ref " + tpRef + ": " + tpStats.total + " tu, " + tpStats.nw.length + "/" + tpStats.content + " tu moi (" + tpStats.pct + "%)");
  await clickSel(w, "#tpReadStart");
  check("tp3-hint-hien", qa(w, ".tpHintBtn").length >= 1 && appTxt(w).indexOf("Điểm tự làm: 1,0") >= 0, "quiz Doc TP co nut goi y + chip S");
  const tpHint1 = q(w, ".tpHintBtn"); if (tpHint1) { tpHint1.click(); await tick(80); }
  check("tp4-hint-bac1", appTxt(w).indexOf("Gợi ý bậc 1") >= 0 && appTxt(w).indexOf("Điểm tự làm: 0,7") >= 0, "bac 1 -> S 0,7");
  const tpHint2 = q(w, ".tpHintBtn"); if (tpHint2) { tpHint2.click(); await tick(80); }
  check("tp5-hint-bac2-doan", appTxt(w).indexOf("Gợi ý bậc 2") >= 0 && appTxt(w).indexOf("Đoạn:") >= 0 && appTxt(w).indexOf("Điểm tự làm: 0,4") >= 0, "bac 2 hien doan chua dap an, S 0,4");
  const tpWrong = tcTpAnswer(w, ".tpq", ".tpopt", 0, false);
  await tick(80);
  check("tp6-sai-co-fix", tpWrong === "clicked" && appTxt(w).indexOf("Chưa đúng") >= 0 && !!q(w, ".tpFixBtn"), "sai cau Doc TP -> co nut Chua loi 6 buoc");
  await clickSel(w, ".tpFixBtn");
  check("tp7-fix-man1", appTxt(w).indexOf("Chữa lỗi 6 bước") >= 0 && appTxt(w).indexOf("Dạng bài: Đọc hiểu TOPIK") >= 0, "man chua loi TP buoc 1");
  for (let s = 1; s <= 5; s++) { await clickSel(w, "#fixNext"); }
  check("tp8-fix-buoc6", !!q(w, "#fixPractice"), "buoc 6 co nut Luyen ngay");
  await clickSel(w, "#fixPractice");
  const pqTp = ev(w, "tcTpReadFix.pq");
  check("tp9-fix-luyen-ngay", appTxt(w).indexOf("Luyện ngay") >= 0 && pqTp && pqTp.lessonId !== "tpRead:" + tpRef, "cau luyen tu bai TP khac: " + (pqTp && pqTp.lessonId));
  if (pqTp && pqTp.q) {
    const btn = qa(w, "#readFixBox .rf-opt").find(function (b) { return (+b.dataset.i) === pqTp.q.a; });
    if (btn) { btn.click(); await tick(80); }
  }
  check("tp10-fix-luyen-dung", appTxt(w).indexOf("✓ Đúng rồi") >= 0, "tra loi dung cau luyen cung dang");
  await clickSel(w, "#fixExit");
  check("tp11-fix-thoat", qa(w, ".tpq").length >= 1, "thoat ve man lam bai Doc TP");
  const tpQs = ev(w, "document.getElementById('app')._tpQs.length");
  for (let i = 1; i < tpQs; i++) { tcTpAnswer(w, ".tpq", ".tpopt", i, true); await tick(60); }
  check("tp12-tong-ket-S", appTxt(w).indexOf("Điểm tự làm trung bình:") >= 0, "xong bai Doc TP co dong diem S trung binh");
  const tpMicro = microTotal(w, "tp:read:loc") + microTotal(w, "tp:read:gram");
  check("tp13-micro-ghi", tpMicro > 0, "micro TP Doc ghi duoc: loc+gram total=" + tpMicro);

  /* ================= TP NGU PHAP (S17 — sua kem) ================= */
  const tpGramId = findStep(w, "tp", "gram", false);
  check("tpg0-tim-buoc-ngu-phap", !!tpGramId, "buoc ngu phap TP: " + tpGramId);
  ev(w, "tpOpenStep('" + tpGramId + "', 'practice')");
  await tick(100);
  await clickSel(w, "#tpGramStart");
  check("tpg1-hint-hien", qa(w, ".tpHintBtn").length >= 1, "quiz ngu phap TP co nut goi y");
  const tpgHint = q(w, ".tpHintBtn"); if (tpgHint) { tpgHint.click(); await tick(80); }
  const tpgWrong = tcTpAnswer(w, ".tpq", ".tpopt", 0, false);
  await tick(80);
  check("tpg2-sai-S07-khong-fix", tpgWrong === "clicked" && appTxt(w).indexOf("Điểm tự làm: 0,7") >= 0 && !q(w, ".tpFixBtn"), "sai sau bac 1 thi S 0,7; ngu phap khong co nut chua loi");
  const tpgQs = ev(w, "document.getElementById('app')._tpQs.length");
  for (let i = 1; i < tpgQs; i++) { tcTpAnswer(w, ".tpq", ".tpopt", i, true); await tick(60); }
  check("tpg3-tong-ket-S", appTxt(w).indexOf("Điểm tự làm trung bình:") >= 0, "xong bai ngu phap TP co dong diem S");

  /* ================= TP CHECK — DENY-LIST ================= */
  const tpCheckId = findStep(w, "tp", "check", false);
  check("tpk0-tim-buoc-check", !!tpCheckId, "buoc kiem tra cuoi chang TP: " + tpCheckId);
  ev(w, "tpOpenStep('" + tpCheckId + "', 'practice')");
  await tick(100);
  check("tpk1-check-khong-goi-y", !q(w, ".tpHintBtn") && !q(w, ".tpSelfRelChip"), "kiem tra cuoi chang TP khong co goi y/diem S");

  /* ================= EN KHONG DOI (smoke) ================= */
  const enStats = ev(w, "readNewWordStats(__TEST_CONTENT.reading[0])");
  check("en1-newwords-v153 (SUA 19/12 v308: 25->24 tu moi, 24%->23% do Đợt A; SUA 29/11 v266 W1: 26->25 tu moi, 25%->24%)", enStats && enStats.pct === 23 && enStats.nw.length === 24 && enStats.content === 104,
    "bai Doc EN 0 van 24/104 tu moi (23%): " + JSON.stringify(enStats));
  const enFix = ev(w, "fixStepHTML({fixStep:{qi:0,step:1,pq:null,pqState:null}}, 'read:0', __TEST_CONTENT.reading[0].questions)");
  check("en2-fix-en-van-chay", typeof enFix === "string" && enFix.indexOf("Chữa lỗi 6 bước") >= 0 && enFix.indexOf("Dạng bài:") >= 0, "fixStepHTML EN khong hong sau khi tong quat hoa");
  const paraZh = ev(w, "hintTierPara(ZH_READING[0].questions[0], 'zhRead:nha', null, 0)");
  check("en3-para-zh", typeof paraZh === "string" && paraZh.indexOf("小明") >= 0, "hintTierPara zhRead tra doan van ZH");
  const paraTc = ev(w, "hintTierPara(TC_READ[" + tcRef + "].qs[0], 'tcRead:" + tcRef + "', null, 0)");
  check("en4-para-tc", typeof paraTc === "string" && paraTc.length > 20, "hintTierPara tcRead tra doan van TC");
  const paraTp = ev(w, "hintTierPara(TP_READ[" + tpRef + "].qs[0], 'tpRead:" + tpRef + "', null, 0)");
  check("en5-para-tp", paraTp === ev(w, "TP_READ[" + tpRef + "].passage"), "hintTierPara tpRead tra dung doan van TP");

  console.log("==== TONG: PASS " + pass + " / FAIL " + fail + " ====");
  if (failures.length) console.log("FAILURES: " + failures.join(", "));
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("FAIL probe-crash :: " + (e && e.stack || e)); process.exit(1); });