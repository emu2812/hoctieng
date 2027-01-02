/* Test jsdom v170 — Sua giao dien phan bo (N1-N4, V1-V18, L1-L8).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v170_ui_fix.js
   Do: di bang DUONG NGUOI DUNG THAT (bam nut that tren sidebar/ban do/bai hoc),
   khang dinh cac muc da sua theo bao cao soi giao dien 13/11/2026:
   - N1: trang chu hien "Viec hom nay" + "Duong di hien tai" + "Goi y hoc hom nay"
     ma khong can bam mo details (ca 4 track).
   - N2: chuong 1 EN: trang chu dung mau so buoc hoc 0/7, Ban do dung tong
     0/58 buoc (7 mo dau + 51 Band 0 — SUA 19/12 v308: 0/18 -> 0/58 do mo rong Band 0 11 -> 51);
     khong con "0/7 buoc" khong ghi ro, "0/10", "buoc tinh cong"; cau cong giu nguyen verbatim.
   - N3: ban do EN nhe hon ro ret (<70k ky tu, truoc 124.700), tieu de buoc 44 am
     xuat hien 2 lan (buoc Band 0 dau chuong + buoc Chuong 1 — SUA 17/11 v213 P3-1);
     ZH/TC/TP nap luoi (lazy body).
   - N4: the tu hien "The X/N · Buoc X/5" bang chu o ca 5 buoc (EN).
   - V1: man 44 am co nut chinh "Bat dau voi am dau tien chua hoc ->" + chi 1 nut chan doan.
   - V2: bai Nghe listen0 hien "Cau 1/2/3:" truoc tung nhom dap an.
   - V3: bai ch1 co chip "Chuong 1 · Buoc X/7" + man tong ket co nut "Bai tiep theo ->".
   - V4/V5/V6: Luyen tap gon (filter mo, band lon chia chu de, Viet chu gap, nhom TC dong).
   - V7/V8/V9/V10: On tap co the trong + nut hoc; Cua toi nut "Luyen <ten>" + form
     nap luoi; Tro choi chi 1 btn-primary; Giao tiep ban dia co 6 chu de + hoi thoai mau.
   - V13/V14/V15/V16/V17/V18 + L1-L8: banner dong duoc, chip trang thai, nut Kiem tra
     khoa dung luat, phan hoi gon, chu thich che tu, loi cong thong nhat, ten "Rong Lua".
   Khong hoan doi file that. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
/* SUA 07/12 v286: nạp config.js/content.js từ cây nháp (trước đây nạp cây cũ english-web-standalone) do §3.9 */
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }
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
  w.SpeechRecognition = class {
    constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; }
    start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); }
    stop() {}
  };
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  /* PIN-B3 v304 S1: nut land va onbSkip da bo; onboarding 1 man — dat state truc tiep. */
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; render();"); } catch (e) {}
  return { dom, w };
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
let pass = 0, fail = 0;
const failures = [];
function check(name, ok, info) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + " :: " + (info || "")); }
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function norm(s) { return (s || "").replace(/\s+/g, " ").trim(); }
function appTxt(w) { return norm(txt(w, "#app")); }
/* PIN-B3 v304 S1: dashboard "Ke hoach ngay" (#specToday*) + details "Goi y hoc
   hom nay" + khoi "Tu moi"/"Luyen nhanh" (homeWordsHTML/homeQuickHTML) da go
   khoi home — home chi con hero + dong tien do 1 dong (homeProgressLine).
   Logic cac ham specToday*HTML/yourJourneyHTML/homeWordsHTML/homeQuickHTML
   KHONG doi — kiem noi dung bang cach render truc tiep vao div tam (scratch),
   theo dung mau test_spec_dashboard.js / test_v161. */
function scratchHTML(w, html) { const old = w.document.querySelector("#v170Scratch"); if (old) old.remove(); const d = w.document.createElement("div"); d.id = "v170Scratch"; d.innerHTML = html; w.document.body.appendChild(d); return d; }
function specTodayFn(t) { return t === "en" ? "specTodayHTML()" : t === "zh" ? "specTodayZhHTML()" : t === "tc" ? "specTodayTcHTML()" : "specTodayTpHTML()"; }
function click(w, sel) { const el = q(w, sel); if (el) el.click(); return !!el; }
/* Bam nut sidebar theo nhan hien thi (duong nguoi dung that tren desktop; tabbar L2 hien tren mobile). */
function goTab(w, label) {
  const b = qa(w, "#appSidebarNav .home-navbtn").find((x) => norm(x.querySelector(".sb-txt") ? x.querySelector(".sb-txt").textContent : x.textContent) === label);
  if (b) b.click();
  return !!b;
}
function switchTrack(w, t) {
  const b = q(w, '[data-track-switch="' + t + '"]');
  if (b) b.click();
  return !!b;
}
/* Tim nut theo doan chu (trong #app), bam nut dau tien khop. */
function clickBtnText(w, frag) {
  const b = qa(w, "#app button").find((x) => norm(x.textContent).indexOf(frag) >= 0);
  if (b) b.click();
  return b ? norm(b.textContent).slice(0, 80) : null;
}
function findBtnText(w, frag) {
  return qa(w, "#app button").find((x) => norm(x.textContent).indexOf(frag) >= 0) || null;
}
/* Tim details theo chu summary. */
function findDetailsBySummary(w, frag) {
  return qa(w, "#app details").find((d) => { const s = d.querySelector(":scope > summary"); return s && norm(s.textContent).indexOf(frag) >= 0; }) || null;
}
function countOccur(s, sub) { return (s.split(sub).length - 1); }
/* Mo the tu dau tien cua track EN bang duong nguoi dung (Luyen tap -> G1 -> bo tu). */
async function openVocabCardEn(w) {
  const d = w.document, app = d.querySelector("#app");
  goTab(w, "Luyện tập");
  await tick(80);
  const g1 = app.querySelector('[data-g6="G1"]');
  if (!g1) return null;
  if (!g1.open) { const sm = g1.querySelector(":scope > summary"); if (sm) sm.click(); await tick(60); }
  const vg = d.querySelector("#practiceGrpVocab");
  if (vg && !vg.open) { const vsm = vg.querySelector(":scope > summary"); if (vsm) vsm.click(); await tick(60); }
  const btn = app.querySelector("#practiceGrpVocab [data-vocabset]") || app.querySelector("[data-vocabset]");
  if (!btn) return null;
  let n = btn.parentElement;
  while (n) {
    if (n.tagName === "DETAILS" && !n.open) { const sm = n.querySelector(":scope > summary"); if (sm) { sm.click(); await tick(40); } }
    n = n.parentElement;
  }
  btn.click();
  await tick(80);
  return btn;
}
function answerChoiceEn(w, setIdx, pos, step) {
  const a = w.eval("(function(){return vkStepChoice('en', __TEST_CONTENT.vocab[" + setIdx + "].cards[" + pos + "], __TEST_CONTENT.vocab[" + setIdx + "].cards, " + pos + ", " + step + ").a;})()");
  const btn = q(w, '[data-vkchoice="' + a + '"]');
  if (!btn) throw new Error("không thấy nút lựa chọn đúng vkchoice=" + a);
  btn.click();
  return a;
}
function wrongChoiceEn(w, setIdx, pos, step) {
  const a = w.eval("(function(){return vkStepChoice('en', __TEST_CONTENT.vocab[" + setIdx + "].cards[" + pos + "], __TEST_CONTENT.vocab[" + setIdx + "].cards, " + pos + ", " + step + ").a;})()");
  const wrong = (a + 1) % 4;
  const btn = q(w, '[data-vkchoice="' + wrong + '"]');
  if (!btn) throw new Error("không thấy nút lựa chọn sai vkchoice=" + wrong);
  btn.click();
  return wrong;
}

(async function () {
  /* ---------- C0: cache ---------- */
  check("C0 sw.js CACHE_VERSION la ielts-cache-v333 (SUA 29/11 v268: bump cache v267 -> v268); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("C0b sw.js KHONG con ielts-cache-v169", swSrc.indexOf("ielts-cache-v169") < 0);

  /* ---------- A: Trang chu — N1 + L1 + V13 (ca 4 track) ---------- */
  for (const t of ["en", "zh", "tc", "tp"]) {
    const { w } = loadWindow();
    if (t !== "en") { switchTrack(w, t); await tick(80); }
    const tName = t === "en" ? "EN" : t === "zh" ? "ZH" : t === "tc" ? "TC" : "TP";
    const hero = q(w, ".next-card");
    /* PIN-B3 v304 S1: Ke hoach ngay KHONG con tren home — noi dung van du o
       specToday*HTML (kiem o scratch); hero chi con dong tien do 1 dong. */
    const plan = scratchHTML(w, w.eval(specTodayFn(t)));
    check(tName + " home N1: hero trang chu van hien [v182] (S1: chi con dong tien do 1 dong, khong con khoi Ke hoach ngay)", !!hero);
    check(tName + " home N1: (S1) Ke hoach ngay KHONG con tren home, noi dung van du o specToday*HTML (scratch)", !q(w, "#app #specToday") && !q(w, "#app #specTodayZh") && !q(w, "#app #specTodayTc") && !q(w, "#app #specTodayTp") && norm(plan.textContent).length > 60, plan ? "len=" + norm(plan.textContent).length : ""); /* PIN-B3: kiem trong #app — div scratch o cap body cung co id specToday */
    check(tName + " home N1: KHONG con details 'Đường đi hiện tại' tren trang chu [v182]", !findDetailsBySummary(w, "Đường đi"));
    check(tName + " home N1: KHONG con #homePath tren trang chu [v182]", !q(w, "#homePath"));
    /* PIN-B3 v304 S1: details "Goi y hoc hom nay" da bo khoi home (0 lan xuat
       hien trong index.html) — thay bang dong tien do 1 dong + nut "Hoc tiep". */
    const dSug = findDetailsBySummary(w, "Gợi ý học hôm nay");
    check(tName + " home N1: KHONG con details 'Gợi ý học hôm nay' tren trang chu (S1 bo)", !dSug);
    check(tName + " home N1: hero co dong tien do 1 dong thay cho khoi goi y (S1)", !!hero && norm(hero.textContent).indexOf("đã xong") >= 0);
    check(tName + " home N1: hero co nut 'Học tiếp' dan toi buoc tiep theo (S1, thay goi y)", !!findBtnText(w, "Học tiếp"));
    if (t === "en") {
      /* SUA v291 S2-C2: dong "Đã xong X/Y bước chặng này" TRA LAI tren trang chu (thay v213 A2) — hero hien dong dem buoc + thanh bar tien do + uoc tinh. Dong vi tri "Chương 1 · 0/18 bước đã xong" (SUA v288 Đ1 S1-C2 (09/12/2026)) van chi o dai vi tri #u7Position tren Ban do (S-10 + A3). Khong con "0/17" (mau so cu) tren trang chu. */
      check("EN home N2: (S1) dong 'Đã xong 0/58 bước chặng này' + thanh bar van co o yourJourneyHTML (scratch); hero giu dong tien do 1 dong 'Band 0 → Band 1,0 · đã xong 0/58 bước' (SUA 23/12 v315 F5b P2-S2-13: chang tiep theo sau Band 0 nay la Chang dem 1); khong con mau so cu 0/17 (SUA 19/12 v308: 0/18 -> 0/58 do mo rong Band 0 11 -> 51)", (function () { const yj = scratchHTML(w, w.eval("yourJourneyHTML('en')")); const bar = yj.querySelector(".bar i"); return norm(yj.textContent).indexOf("Đã xong 0/58 bước chặng này") >= 0 && !!bar && bar.style.width === "0%" && appTxt(w).indexOf("Band 0 → Band 1,0 · đã xong 0/58 bước") >= 0 && appTxt(w).indexOf("0/17") < 0; })(), "thieu dong dem buoc hoac thay 0/17 trong app");
      check("EN home N2b: dong 'Chương 1 · 0/58 bước đã xong' con o dai vi tri tren Ban do (S-10; SUA v288 Đ1 S1-C2 (09/12/2026): 0/7->0/18; SUA 19/12 v308: 0/18 -> 0/58 do mo rong Band 0 11 -> 51)", await (async function () { goTab(w, "Thế giới cấp độ"); await tick(100); return (txt(w, "#u7Position") || "") === "Chương 1 · 0/58 bước đã xong"; })(), "pos=" + (txt(w, "#u7Position") || ""));
      /* Quay lai trang chu cho cac check V13 tiep theo. */
      goTab(w, "Bắt đầu"); await tick(80);
      check("EN home L1: loi chao dung ten 'Rồng Lửa'", appTxt(w).indexOf("Rồng Lửa") >= 0);
      check("EN home L1: KHONG con '2812' lam ten nguoi dan", appTxt(w).indexOf("2812") < 0, "tim thay 2812 trong app");
      const bn = q(w, "#previewBanner");
      check("EN home V13: co banner khach (#previewBanner)", !!bn && bn.style.display !== "none", bn ? "display=" + bn.style.display : "khong co");
      const bc = q(w, "#authBannerClose");
      check("EN home V13: banner co nut dong ✕ (#authBannerClose)", !!bc);
      if (bc) { bc.click(); await tick(60); }
      check("EN home V13: bam ✕ thi banner an trong phien", !q(w, "#previewBanner") || q(w, "#previewBanner").style.display === "none");
    }
    if (t === "zh" || t === "tc" || t === "tp") {
      /* V11: 3 track kia gio co du 3 khoi nhu EN — SUA v267 TRIAGE-B (A2):
         "Nghe hom nay" bo khoi trang chu (nghe o Luyen tap); "Luyen nhanh"
         gop vao the Tu moi (ZH nhan rieng "Nhan mat chu nhanh ca bo →");
         nut "Khong gian bai hoc video" bo theo #homeMore (workspace van mo
         duoc tu Luyen tap). */
      const a = appTxt(w);
      /* PIN-B3 v304 S1: khoi "Tu moi" (homeWordsHTML) + "Luyen nhanh"
         (homeQuickHTML) da go khoi home — ham van con, chi khong con goi tu
         home. Kiem: home khong con khoi + ham render truc tiep van du. */
      check(tName + " home V11: (S1) home KHONG con khoi 'Từ mới' (da go khoi home)", a.indexOf("Từ mới") < 0);
      check(tName + " home V11: khoi 'Từ mới' van render du khi goi homeWordsHTML truc tiep (scratch)", (function () { const sc = scratchHTML(w, w.eval("homeWordsHTML('" + t + "')")); return norm(sc.textContent).indexOf("Từ mới") >= 0; })());
      check(tName + " home V11: KHONG con khoi 'Nghe hôm nay' tren trang chu (A2)", a.indexOf("Nghe hôm nay") < 0);
      if (t === "zh") {
        check(tName + " home V11: nut luyen nhanh gop vao the Tu moi (A2: 'Nhận mặt chữ nhanh cả bộ →') (scratch homeWordsHTML)", (function () { const sc = scratchHTML(w, w.eval("homeWordsHTML('zh')")); return !!sc.querySelector("[data-home-zhquick]"); })());
        const zq = scratchHTML(w, w.eval("homeWordsHTML('zh')")).querySelector("[data-home-zhquick]");
        if (zq) { w.eval("openLesson({ type: 'zhFace', setKey: '" + zq.getAttribute("data-home-zhquick") + "' })"); await tick(80); }
        check(tName + " home V11: mo bai nhan mat chu ZH dung kieu zhFace (wiring data-home-zhquick, index.html:33148)", w.eval("curLesson && curLesson.type") === "zhFace");
      } else {
        check(tName + " home V11: (S1) home KHONG con khoi 'Luyện nhanh' (da go khoi home)", a.indexOf("Luyện nhanh") < 0);
        check(tName + " home V11: khoi 'Luyện nhanh' van render du khi goi homeQuickHTML truc tiep (scratch)", (function () { const sc = scratchHTML(w, w.eval("homeQuickHTML('" + t + "')")); return norm(sc.textContent).indexOf("Luyện nhanh") >= 0; })());
      }
      check(tName + " home V11: KHONG con nut 'Không gian bài học video' tren trang chu (bo theo #homeMore)", a.indexOf("Không gian bài học video") < 0 && !q(w, "#wsOpenBtn"));
      /* Nghe + video van co o Luyen tap. */
      goTab(w, "Luyện tập"); await tick(100);
      /* SUA 13/12 v300 N4: cum G1-G6 bi park luc mo tab — video o cum G5/G3 bi detach nen text khong con 'Video'; mo het cum truoc roi moi doc. */
      (function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
      const pa = appTxt(w);
      check(tName + " home V11: Luyen tap van co noi dung Nghe", pa.indexOf("Nghe") >= 0);
      check(tName + " home V11: Luyen tap van co video", pa.indexOf("Video") >= 0 || pa.toLowerCase().indexOf("video") >= 0);
      const wsBtn = q(w, "[data-wsvoa]");
      if (wsBtn) { wsBtn.click(); await tick(100); check(tName + " home V11: bam muc nghe video o Luyen tap mo dung Khong gian bai hoc video", w.eval("curLesson && curLesson.type") === "workspace"); }
    }
  }

  /* ---------- B: Ban do EN — N2 + N3 + L4 + L5 + V14 + V18 ---------- */
  {
    const { w } = loadWindow();
    goTab(w, "Thế giới cấp độ");
    await tick(100);
    const mapLen = q(w, "#app").innerHTML.length;
    check("EN map N3: ban do nhe hon ro ret (<70.000 ky tu, truoc 124.700)", mapLen < 70000, "len=" + mapLen);
    const a = appTxt(w);
    /* SUA v267 TRIAGE-B (v266 W1 sua lai): bo dem trung pron1 — chuong 1 co
       18 buoc (7 mo dau + 10 Viet + 1 Tu vung Band 0), nhom Viet Band 0 co 11
       buoc; v266 dem trung pron1 1 lan (19 buoc / 12 buoc). Do bang jsdom. */
    check("EN map N2: nut chuong 1 ghi '0/58' (khong con 0/19 dem trung pron1) (SUA 19/12 v308: 0/18 -> 0/58 do mo rong Band 0 11 -> 51)", a.indexOf("0/58") >= 0 && a.indexOf("0/19") < 0);
    check("SUA 20/12 v308 G5: nhan sua 06:22 20/12: 10 Viet + 40 ky nang + 1 Tu vung (khong con 50 Viet); EN map N2: dong vi tri chuong 1 'Chương 1: Chào hỏi và 44 âm · CEFR Dưới A1 — 0/58 bước (7 mở đầu · 10 Viết + 40 kỹ năng + 1 Từ vựng Band 0)' (SUA 19/12 v308: 0/18 -> 0/58; banner 10 Viết -> 50 Viết)", a.indexOf("Chương 1: Chào hỏi và 44 âm · CEFR Dưới A1 — 0/58 bước (7 mở đầu · 10 Viết + 40 kỹ năng + 1 Từ vựng Band 0)") >= 0);
    check("EN map N2: '0/7 bước' co 3 dang (1 '0/7 bước mở đầu' + 2 chip 'Chưa tới · 0/7 bước' cua 2 chang dem 7 buoc) (SUA 23/12 v315 F5b P2-S2-13: 1->3 do 2 chang dem moi, moi chang 7 buoc that; SUA 17/11 v213 P4-5; dong vi tri gio la 'Chương 1 · 0/58 bước đã xong' (SUA 17/11 v213 P4-5; SUA v288 Đ1 S1-C2 (09/12/2026): dong vi tri dung mau so 18 nhu tieu de chuong; SUA 19/12 v308: 0/18 -> 0/58)", a.indexOf("Chương 1 · 0/58 bước đã xong") >= 0 && a.indexOf("0/7 bước mở đầu") >= 0 && a.split("0/7 bước").length - 1 === 3, "n=" + (a.split("0/7 bước").length - 1));
    check("EN map N2: '0/51' chi o muc con co nhan ('Viết Band 0 (51) — đã xong 0/51 bước') (SUA v267 TRIAGE-B: nhom Viet Band 0 co 11 buoc, khong dem trung pron1; SUA 19/12 v308: 11 -> 51 do Đợt A mở rộng Band 0)", a.indexOf("Viết Band 0 (51) — đã xong 0/51 bước") >= 0);
    check("EN map N2: KHONG con cum 'bước tính cổng'", a.indexOf("bước tính cổng") < 0);
    check("EN map N2: the 'Ôn giữa chương' ghi ro '0/7 bước mở đầu'", a.indexOf("0/7 bước mở đầu") >= 0);
    check("SUA 20/12 v308 G5: nhan sua 06:22 20/12: 10 Viet + 40 ky nang + 1 Tu vung (khong con 50 Viet); EN map N2: tom tat chuong 1 '0/58 bước (7 mở đầu · 10 Viết + 40 kỹ năng + 1 Từ vựng Band 0)' (SUA v267 TRIAGE-B: 19 -> 18, bo dem trung pron1; SUA 19/12 v308: 18 -> 58 do mo rong Band 0 11 -> 51; banner 10 Viết -> 50 Viết)", a.indexOf("0/58 bước (7 mở đầu · 10 Viết + 40 kỹ năng + 1 Từ vựng Band 0)") >= 0);
    check("EN map N2: cau cong GIU NGUYEN verbatim (cau moi; SUA v306 (b))", a.indexOf("Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ.") >= 0); /* SUA 07/12 v286: cau cong cu -> cau moi do doi cong 80% theo fix_G5_E.md (T1 §3.3) */
    check("EN map N3: tieu de buoc 44 am xuat hien 1 lan (SUA v267 TRIAGE-B: pron1 chi dem 1 lan — buoc mo dau chuong; v266 lap 2 lan do dem trung trong nhom Viet Band 0)", countOccur(a, "đọc đúng 44 âm tiếng Anh") === 1, "n=" + countOccur(a, "đọc đúng 44 âm tiếng Anh"));
    check("EN map N3: co tieu de 'The gioi cap do: 17 chuong con lai'", a.indexOf("Thế giới cấp độ: 17 chương còn lại") >= 0);
    const ch1Line = a.indexOf("Chương 1: Chào hỏi và 44 âm · CEFR Dưới A1 — 0/58 bước") >= 0;
    check("EN map V14: dong chuong 1 co tu trang thai + '0/58' (dong vi tri) (SUA v267 TRIAGE-B: 0/19 -> 0/18; SUA 19/12 v308: 0/18 -> 0/58)", ch1Line, "tim 'Chương 1: Chào hỏi và 44 âm · CEFR Dưới A1 — 0/58 bước'");
    check("EN map V14: hang buoc co tu trang thai ('Đang học' o buoc hien tai)", a.indexOf("Đang học") >= 0);
    /* SUA v267 TRIAGE-B (S6): #mapCh1 bo, chi con #mapNextGo "Học tiếp →"
       (mo nextLearnStep, wiring index.html:6625). */
    check("EN map V14: nut 'Học tiếp →' (#mapNextGo) thay #mapCh1 (S6)", !!q(w, "#mapNextGo") && norm(txt(w, "#mapNextGo")) === "Học tiếp →" && !q(w, "#mapCh1"));
    const mng = q(w, "#mapNextGo");
    if (mng) { mng.click(); await tick(100); }
    check("EN map V14: bam 'Học tiếp →' mo dung buoc tiep theo (kiem tra dau vao entryPlace — khach chua xep lop) (SUA 15/12 v302 E1-E10)", w.eval("curLesson && curLesson.type") === "entryPlace", "type=" + w.eval("curLesson && curLesson.type") + " step=" + w.eval("curLesson && curLesson.step && curLesson.step.id"));
    /* SUA v267 TRIAGE-B: bam #mapNextGo da mo bai hoc — quay lai Ban do cho
       cac check L4/L5/lazy phia sau. */
    goTab(w, "Thế giới cấp độ"); await tick(100);
    check("EN map L4: #midReviewCard nam trong #roadmapBox", !!q(w, "#roadmapBox #midReviewCard"));
    check("EN map L5: KHONG con #bkRoadmapCard o ban do", !q(w, "#bkRoadmapCard"));
    check("EN map L5: KHONG con #clCanDo o ban do", !q(w, "#clCanDo"));
    /* Nap luoi: bam chuong Band 3,0 thi moi co nut buoc. */
    const before = qa(w, "#app [data-rstep]").length;
    const ch3Btn = findBtnText(w, "Band 3,0");
    if (ch3Btn) ch3Btn.click();
    await tick(120);
    const after = qa(w, "#app [data-rstep]").length;
    check("EN map N3 lazy: bam chuong Band 3,0 nap nut buoc cua so gan (S1: chuong xa chi nap 10 nut, truoc 0)", !!ch3Btn && after > before, "truoc=" + before + " sau=" + after);
    const ch3Sec = ch3Btn ? ch3Btn.closest("section") : null;
    if (ch3Sec) { [...ch3Sec.querySelectorAll("[data-lazy-rest-en]")].forEach(function (det) { det.open = true; det.dispatchEvent(new w.Event("toggle")); }); }
    await tick(120);
    const afterRest = ch3Sec ? ch3Sec.querySelectorAll("[data-rstep]").length : 0;
    check("EN map N3 lazy: mo details phan xa cua chuong thi nap du 143 nut buoc (S1: 143 buoc Band 3,0; SUA 19/12 v308: 118 -> 143 do Đợt A mở rộng Band 3,0: +25 bước)", afterRest === 143, "n=" + afterRest);
    /* SUA 15/12 v303 (GAP): #gateRow cu DA BO cung #gateBtn; dong luat cong moi nam trong than chuong Band 0 (rbChBody) — mo het than chuong con lazy roi doc lai. */
    var guardV18 = 0;
    while (w.document.querySelector("#app [data-lazy-body]") && guardV18++ < 20) { var secV18 = w.document.querySelector("#app [data-lazy-body]").closest("section"); var btnV18 = secV18 && secV18.querySelector("[data-chapter]"); if (!btnV18) break; btnV18.click(); }
    await tick(100);
    const a2 = appTxt(w);
    check("EN map V18: dong luat mo cong Band 0 (0/51 buoc hoc, can 41 buoc = 80%) (SUA 15/12 v303 GAP: #gateRow cu bo; dong moi trong than chuong Band 0; SUA 19/12 v308: 0/11 can 9 -> 0/51 can 41 do mo rong Band 0)", a2.indexOf("đã xong 0/51 bước học, cần 41 bước (= 80%, chuẩn nội bộ của web)") >= 0);
  }

  /* ---------- C: Ban do ZH — N3 + L7 + V12 ---------- */
  {
    const { w } = loadWindow();
    switchTrack(w, "zh"); await tick(80);
    goTab(w, "Thế giới cấp độ");
    await tick(100);
    const nodes = qa(w, "#app .path-node").length;
    check("ZH map N3: nut buoc trong DOM < 319 (SUA 05/12 v283: 316->318 do +2 nut chang 4 (1 Noi + 1 Nhap vai van hoa s4-duanwujie), nang nguong 317->319 — do that bang jsdom; SUA 01/12 v270: 313->316 do +3 nut chang 1, nang nguong 314->317; 7 Pinyin + 135 chang 1 + 173 chang 2 + 1 cup = 316 — do that bang jsdom; SUA 01/12 v269: 312->313 do +1 nut gateway Pinyin, nang nguong 313->314; SUA 29/11 v268 L11+L16: 309->312 do +3 bai van hoa Tra chang 1, nang nguong 310->313; truoc 623; SUA v218: 7 Pinyin + 112 chang 1 + 137 chang 2 + 1 cup = 257 — tang do +25/+51 buoc ngu phap moi, lazy chang 3-6 van giu; SUA 21/11 v227: 7 Pinyin + 127 chang 1 + 165 chang 2 + 1 cup = 300, nang nguong 300 -> 310)", nodes < 319, "n=" + nodes);
    const lazy = qa(w, "#app [data-zhlazy]").length;
    check("ZH map N3: co 7 details lazy (chặng sau chua nap) (SUA 29/12 v327: 6->7 do +chặng 7; SUA 13/12 v300 N5: 4->6 do +6 details phan xa)", lazy === 7, "n=" + lazy);
    const a = appTxt(w);
    check("ZH map L7: tom tat 'Các bước học (N)' co tong trong ngoac", /Các bước học\s*\(\d+\)/.test(a));
    const hskk = qa(w, "#app section.card, #app .card").find((s) => { const h = s.querySelector("h3"); return h && norm(h.textContent).indexOf("HSKK") >= 0; });
    check("ZH map V12: the HSKK co details gap (cau truc trong details)", !!hskk && !!hskk.querySelector("details"), hskk ? "co details=" + !!hskk.querySelector("details") : "khong thay the HSKK (h3)");
  }

  /* ---------- D: Ban do TC/TP — N3 + V14 ---------- */
  for (const t of ["tc", "tp"]) {
    const { w } = loadWindow();
    switchTrack(w, t); await tick(80);
    goTab(w, "Thế giới cấp độ");
    await tick(100);
    const lazy = qa(w, "#app [data-lazy-stage]").length;
    const exp = t === "tc" ? 5 : 7; /* SUA 19/12 v308: TC 3 -> 5 do Đợt A: 4 -> 6 chặng */
    check(t.toUpperCase() + " map N3: " + exp + " chặng lazy (chua nap body) (SUA 13/12 v300 N5: TC 2->3, TP 6->7 do gapping cua so xa them 1 chang lazy moi track; SUA 19/12 v308: TC 3 -> 5 do 4 -> 6 chặng)", lazy === exp, "n=" + lazy);
    const a = appTxt(w);
    check(t.toUpperCase() + " map V14: chip chặng dung tu trang thai (khong con 'Đã mở')", a.indexOf("Đã mở ·") < 0 && /(Chưa tới|Đang học|Đã xong)/.test(a));
  }

  /* ---------- E: Man 44 am — V1 + L8 ---------- */
  {
    const { w } = loadWindow();
    goTab(w, "Thế giới cấp độ");
    await tick(100);
    const opened = clickBtnText(w, "Phát âm · 44 âm");
    await tick(100);
    check("V1: mo duoc man 44 am tu ban do", !!opened, String(opened));
    const psn = q(w, "#phStartNext");
    check("V1: co nut chinh #phStartNext", !!psn);
    check("V1: nut chinh ghi 'Bắt đầu với âm đầu tiên chưa học →'", !!psn && norm(psn.textContent) === "Bắt đầu với âm đầu tiên chưa học →", psn ? norm(psn.textContent) : "");
    check("V1: nut chinh la btn-primary", !!psn && psn.className.indexOf("btn-primary") >= 0);
    const diagCount = qa(w, "#app button").filter((b) => norm(b.textContent).toLowerCase().indexOf("chẩn đoán") >= 0).length;
    check("V1: chi con 1 nut 'chẩn đoán' (khong trung)", diagCount === 1, "n=" + diagCount);
    const adv = q(w, "#phAdvGo");
    check("L8: co nut 'Xem 26 video nâng cao →' (#phAdvGo)", !!adv && norm(adv.textContent) === "Xem 26 video nâng cao →");
    const ws = q(w, "#phAdvWorkshop");
    check("L8: details #phAdvWorkshop ton tai va DONG (khach moi chua hoc xong 44 am)", !!ws && !ws.open, ws ? "open=" + ws.open : "khong co");
    if (adv) { adv.click(); await tick(60); }
    check("L8: bam nut nang cao thi details mo ra", !!q(w, "#phAdvWorkshop") && q(w, "#phAdvWorkshop").open);
  }

  /* ---------- F: Bai Nghe ch1 — V2 + V3 ---------- */
  {
    const { w } = loadWindow();
    goTab(w, "Thế giới cấp độ");
    await tick(100);
    const opened = clickBtnText(w, "Nghe · Chào hỏi");
    await tick(80);
    /* SUA 15/12 v302 E1-E10: khach chua xep lop bam buoc sau trong chuong 1 KHONG hien hop thoai nhay coc (mo tu do; index.html openStep: nextLearnStep()=entryPlace, order -1 nen khong nhac). Hop thoai chi hien khi da xep/bo qua kiem tra. */
    const nm = q(w, "#nudgeModal");
    const nudgeShown = nm && nm.style.display === "flex";
    check("V3 (luat nhay coc — SUA 15/12 v302 E1-E10): khach chua xep lop bam buoc sau KHONG hien hop thoai 'Bạn đang nhảy cóc'", !nudgeShown, nm ? "display=" + nm.style.display : "khong co modal");
    if (nudgeShown) { click(w, "#nudgeGo"); await tick(100); }
    const a = appTxt(w);
    check("V3: bai ch1 co chip breadcrumb 'Chương 1 · Bước 4/7'", a.indexOf("Chương 1 · Bước 4/7") >= 0);
    check("V2: bai Nghe hien 'Câu 1:' truoc nhom dap an", a.indexOf("Câu 1:") >= 0);
    check("V2: bai Nghe hien 'Câu 2:' truoc nhom dap an", a.indexOf("Câu 2:") >= 0);
    check("V2: bai Nghe hien 'Câu 3:' truoc nhom dap an", a.indexOf("Câu 3:") >= 0);
    check("V2: bai Nghe co du 12 nut dap an (3 cau x 4)", qa(w, "#app .ch1opt").length === 12, "n=" + qa(w, "#app .ch1opt").length);
    /* Tra loi dung ca 3 cau (RB_CH1_LISTEN: a=0 ca 3 cau), roi bam Hoan thanh. */
    for (let qi = 0; qi < 3; qi++) {
      const b = q(w, '.ch1opt[data-qi="' + qi + '"][data-oi="0"]');
      check("V3: cau " + (qi + 1) + " co nut dap an dung de bam", !!b);
      if (b) { b.click(); await tick(60); }
    }
    const fb = q(w, "#ch1FinishBtn");
    check("V3: co nut 'Đã học xong bài này (+10 XP)'", !!fb);
    if (fb) { fb.click(); await tick(80); }
    const nb = q(w, "#ch1NextBtn");
    check("V3: man tong ket co nut 'Bài tiếp theo →' (#ch1NextBtn)", !!nb && norm(nb.textContent) === "Bài tiếp theo →", nb ? norm(nb.textContent) : "khong co");
    check("V3: nut bai tiep theo la btn-primary", !!nb && nb.className.indexOf("btn-primary") >= 0);
    if (nb) { nb.click(); await tick(100); }
    check("V3: bam 'Bài tiếp theo' mo dung buoc tiep theo (kiem tra dau vao entryPlace — khach chua xep lop) (SUA 15/12 v302 E1-E10)", w.eval("curLesson && curLesson.type") === "entryPlace" && appTxt(w).indexOf("Kiểm tra trình độ đầu vào") >= 0, appTxt(w).slice(0, 120));
  }

  /* ---------- G: The tu EN — N4 + V16 + V17 (du 5 buoc) ---------- */
  {
    const { w } = loadWindow();
    const btn = await openVocabCardEn(w);
    check("N4: mo duoc the tu EN bang nut bo that trong G1", !!btn, btn ? norm(btn.textContent).slice(0, 60) : "khong thay nut");
    if (btn) {
      const setIdx = w.eval("curLesson.setIdx");
      const total = w.eval("__TEST_CONTENT.vocab[" + setIdx + "].cards.length");
      const cnt = () => norm(txt(w, "#vkStepCount") || "");
      check("N4 buoc 1: bo dem 'Thẻ 1/" + total + " · Bước 1/5'", cnt() === "Thẻ 1/" + total + " · Bước 1/5", cnt());
      const hn = q(w, "#vocabHeardNext"); if (hn) { hn.click(); await tick(60); }
      check("N4 buoc 2: bo dem 'Thẻ 1/" + total + " · Bước 2/5'", cnt() === "Thẻ 1/" + total + " · Bước 2/5", cnt());
      /* V16: tra loi SAI o buoc 2 — phan hoi gon, chi ghi dap an dung 1 lan. */
      const a2 = w.eval("(function(){return vkStepChoice('en', __TEST_CONTENT.vocab[" + setIdx + "].cards[0], __TEST_CONTENT.vocab[" + setIdx + "].cards, 0, 1).a;})()");
      const wrong2 = (a2 + 1) % 4;
      const wb2 = q(w, '[data-vkchoice="' + wrong2 + '"]');
      check("V16: buoc 2 co nut dap an sai de bam", !!wb2);
      if (wb2) { wb2.click(); await tick(60); }
      const why2 = norm(txt(w, "#vocabChoiceWhy") || "");
      /* SUA v267 TRIAGE-B (T15): phan hoi sai gio la 1 dong "Chưa đúng — đáp
         án là X." (index.html:14974), khong con "đáp án đúng:". */
      check("V16: phan hoi sai co 'Chưa đúng' + 'đáp án là' (T15)", why2.indexOf("Chưa đúng") >= 0 && why2.indexOf("đáp án là") >= 0, why2.slice(0, 120));
      check("V16: phan hoi sai GON (< 160 ky tu, khong lap 'Đáp án đúng là')", why2.length > 0 && why2.length < 160 && why2.indexOf("Đáp án đúng là") < 0, "len=" + why2.length + " :: " + why2.slice(0, 120));
      const nb1 = q(w, "#vocabChoiceNext"); if (nb1) { nb1.click(); await tick(60); }
      check("N4 buoc 3: bo dem 'Thẻ 1/" + total + " · Bước 3/5'", cnt() === "Thẻ 1/" + total + " · Bước 3/5", cnt());
      check("V17: buoc 3 co chu thich che tu ('đang được che đi')", appTxt(w).indexOf("đang được che đi") >= 0);
      /* V16 (T15): phan hoi sai gio la 1 dong "Chưa đúng — đáp án là X."
         (index.html:14974); khong con "đáp án đúng: X" lap 2 lan. */
      wrongChoiceEn(w, setIdx, 0, 2);
      await tick(60);
      const why3 = norm(txt(w, "#vocabChoiceWhy") || "");
      check("V16 buoc 3: phan hoi sai co 'Chưa đúng' + 'đáp án là' (T15)", why3.indexOf("Chưa đúng") >= 0 && why3.indexOf("đáp án là") >= 0, why3.slice(0, 120));
      check("V16 buoc 3: why KHONG con 'Đáp án đúng là' (het lap 2 lan) + GON (< 160 ky tu)", why3.length > 0 && why3.length < 160 && why3.indexOf("Đáp án đúng là") < 0, "len=" + why3.length + " :: " + why3.slice(0, 120));
      const nb2 = q(w, "#vocabChoiceNext"); if (nb2) { nb2.click(); await tick(60); }
      check("N4 buoc 4: bo dem 'Thẻ 1/" + total + " · Bước 4/5'", cnt() === "Thẻ 1/" + total + " · Bước 4/5", cnt());
      const wordEn = w.eval("__TEST_CONTENT.vocab[" + setIdx + "].cards[0].w");
      w.__srTx = wordEn; w.__srErr = null;
      click(w, "#enT1Rec"); await tick(150);
      check("N4 buoc 4: doc to dung tu -> 'Đã đọc ✓'", appTxt(w).indexOf("Đã đọc ✓") >= 0);
      const pn = q(w, "#vocabPronNext"); if (pn) { pn.click(); await tick(60); }
      check("N4 buoc 5: bo dem 'Thẻ 1/" + total + " · Bước 5/5'", cnt() === "Thẻ 1/" + total + " · Bước 5/5", cnt());
      check("V17: buoc 5 co chu thich che tu ('đang được che đi')", appTxt(w).indexOf("đang được che đi") >= 0);
      /* V16: bam Kiem tra khi chua go gi — chi nhac go, khong liet ke 8 chu thieu. */
      const chk0 = q(w, "#vocabTypeCheck"); if (chk0) { chk0.click(); await tick(60); }
      const why5 = norm(txt(w, "#vocabTypeWhy") || "");
      check("V16: buoc 5 go trong -> nhac 'Bạn chưa gõ từ nào'", why5.indexOf("Bạn chưa gõ từ nào") >= 0, why5.slice(0, 120));
      check("V16: buoc 5 go trong KHONG liet ke chu thieu", why5.indexOf("thiếu chữ") < 0 && why5.indexOf("thừa chữ") < 0, why5.slice(0, 120));
      const inp = q(w, "#vocabTypeInp");
      if (inp) { inp.value = wordEn; }
      const chk = q(w, "#vocabTypeCheck"); if (chk) { chk.click(); await tick(60); }
      check("N4 buoc 5: go dung -> co nut hoan thanh the (#vocabMultiFinish)", !!q(w, "#vocabMultiFinish"));
      const fin = q(w, "#vocabMultiFinish"); if (fin) { fin.click(); await tick(80); }
      check("N4: xong the 1 -> sang the 2, bo dem 'Thẻ 2/" + total + " · Bước 1/5'", cnt() === "Thẻ 2/" + total + " · Bước 1/5", cnt());
    }
  }

  /* ---------- H: Tab Luyen tap — V4 + V5 + V6 + V15 ---------- */
  {
    const { w } = loadWindow();
    goTab(w, "Luyện tập");
    await tick(100);
    /* SUA 13/12 v300 N4: o loc band + cac details band o cum G1 bi park luc mo tab — mo het cum truoc roi moi kiem. */
    (function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
    const fc = q(w, "#practiceFilterCard");
    check("V4: the loc Luyen tap (#practiceFilterCard) DONG mac dinh (SUA 22/12 v313 GD3 muc 5 khu tru: bo loc dong de khu tru; truoc mo san)", !!fc && !fc.open, fc ? "open=" + fc.open : "khong co");
    const bf = q(w, "#enVocabBandFilter");
    check("V4: co o loc band ngay dau nhom Tu vung (#enVocabBandFilter)", !!bf);
    check("V4: o loc band co 16 lua chon (15 band + 'Mọi band') (SUA 15/12 v303 L-08: +1 nhom 'Chưa xếp band' do bo phu 422 khong gan band; SUA 20/11 v225: +1 band Band 8,5 moi)", !!bf && bf.options.length === 16 && [...bf.options].some(function(o){return o.textContent.indexOf("Chưa xếp band · 1 bộ") >= 0;}), bf ? "n=" + bf.options.length : "");
    const bands = qa(w, "#app [data-vband]");
    check("V4: co 15 details band tu vung (data-vband) (SUA 15/12 v303 L-08: +1 nhom 'Chưa xếp band' (bo phu 422); SUA 20/11 v225: +1 band Band 8,5 moi)", bands.length === 15, "n=" + bands.length);
    const openBands = bands.filter((d) => d.open);
    check("V4: chi mo nhom band hien tai (Band 0) voi khach moi", openBands.length === 1 && norm(openBands[0].querySelector("summary").textContent).indexOf("Band 0") >= 0, "mo=" + openBands.length);
    const b70 = bands.find((d) => norm(d.querySelector("summary").textContent).indexOf("Band 7,0") >= 0);
    check("V4: tim thay nhom Band 7,0", !!b70);
    if (b70) {
      const themes = ["Học thuật & giáo dục", "Môi trường & bền vững", "Kinh tế & công việc", "Y tế & sức khỏe", "Xã hội & văn hóa", "Khoa học & công nghệ", "Luật & chính sách", "Đô thị & đời sống", "Chủ đề khác"];
      const b70Txt = norm(b70.textContent);
      const missing = themes.filter((th) => b70Txt.indexOf(th) < 0);
      check("V4: Band 7,0 (146 bo) chia du 9 nhom chu de", missing.length === 0, "thieu: " + missing.join(", "));
      const themeDets = qa(w, "#app [data-vband]").find((d) => d === b70) ? [...b70.querySelectorAll("details")] : [];
      check("V4: Band 7,0 co 9 details nhom chu de (khong tuong 146 nut)", themeDets.length === 9, "n=" + themeDets.length);
      const b70Btns = b70.querySelectorAll("[data-vocabset]").length;
      check("V4: Band 7,0 van du 146 nut bo (chi chia nhom, khong mat bo)", b70Btns === 146, "n=" + b70Btns);
    }
    const readDets = qa(w, "#app #practiceGrpRead details").filter((d) => /Band /.test(norm(d.querySelector("summary") ? d.querySelector("summary").textContent : "")));
    const openReads = readDets.filter((d) => d.open);
    check("V4: nhom Doc chi mo band hien tai (Band 0)", openReads.length === 1 && /Band 0/.test(norm(openReads[0].querySelector("summary").textContent)), "mo=" + openReads.length);
    const a = appTxt(w);
    check("V15: Luyen tap EN — nut Kiem tra chuong mo luon (SUA v274: cổng 80% chỉ còn là gợi ý — hien 'Tiếp theo', khong con 'Chưa mở')", a.indexOf("Tiếp theo: Bài kiểm tra cuối chương 1") >= 0 && a.indexOf("Chưa mở: Bài kiểm tra cuối chương 1") < 0);
  }
  {
    const { w } = loadWindow();
    switchTrack(w, "zh"); await tick(80);
    goTab(w, "Luyện tập");
    await tick(100);
    /* SUA 13/12 v300 N4: details 'Viết chữ' o cum G3 bi park luc mo tab — mo het cum truoc roi moi kiem. */
    (function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
    const wc = findDetailsBySummary(w, "Viết chữ");
    check("V5: ZH co details 'Viết chữ'", !!wc);
    check("V5: 'Viết chữ' GAP mac dinh (khong tuong ~30 nut chu don)", !!wc && !wc.open, wc ? "open=" + wc.open : "");
    const a = appTxt(w);
    check("V5: tieu de HSK1 ghi '(29 tập)'", a.indexOf("(29 tập)") >= 0);
  }
  {
    const { w } = loadWindow();
    switchTrack(w, "tc"); await tick(80);
    goTab(w, "Luyện tập");
    await tick(100);
    /* SUA 13/12 v300 N4: nut bo tu vung TC o cum G1 bi park luc mo tab — mo het cum truoc roi moi dem. */
    (function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
    const tcSets = qa(w, "#app [data-tcstep^='v']");
    check("V6: TC co nut bo tu vung", tcSets.length > 0, "n=" + tcSets.length);
    const with2 = tcSets.filter((b) => norm(b.textContent).indexOf("(2)") >= 0);
    check("V6: ten bo TC khong con '(2)' trung lap (da doi ten phan biet)", with2.length === 0, "con: " + with2.slice(0, 3).map((b) => norm(b.textContent).slice(0, 50)).join(" | "));
    const vgSec = qa(w, "#app section.card").find((s) => /Từ vựng.*\(\d+ bộ\)/.test(norm(s.textContent)));
    check("V6: tim thay khu Tu vung TC", !!vgSec);
    if (vgSec) {
      const dets = [...vgSec.querySelectorAll(":scope > details")];
      check("V6: TC co 6 nhom tu vung theo chặng (SUA 19/12 v308: 4 -> 6 do Đợt A: TC 4 -> 6 chặng)", dets.length === 6, "n=" + dets.length);
      check("V6: khach moi (chua xong bo nao) — ca 6 nhom deu DONG (SUA 19/12 v308: 4 -> 6)", dets.length === 6 && dets.every((d) => !d.open), "mo=" + dets.filter((d) => d.open).length);
    }
    const a = appTxt(w);
    check("V15: Luyen tap TC — nut Kiem tra mo luon (SUA v274: cổng 80% chỉ còn là gợi ý — hien 'Tiếp theo: Kiểm tra cuối chặng', khong con 'Chưa mở')", a.indexOf("Tiếp theo: Kiểm tra cuối chặng") >= 0 && a.indexOf("Chưa mở: Kiểm tra cuối chặng") < 0);
  }

  /* ---------- I: On tap / Cua toi / Tro choi / Giao tiep / Lo trinh / Huong dan ---------- */
  for (const t of ["en", "zh", "tc", "tp"]) {
    const { w } = loadWindow();
    if (t !== "en") { switchTrack(w, t); await tick(80); }
    goTab(w, "Ôn tập");
    await tick(80);
    const a = appTxt(w);
    check(t.toUpperCase() + " V7: On tap khach moi co the trong dung chu bao cao", a.indexOf("Chưa có gì để ôn — học xong bài đầu tiên, từ nào sai sẽ tự vào Sổ lỗi sai và hiện ở đây") >= 0);
    check(t.toUpperCase() + " V7: On tap co nut 'Học bài đầu tiên →'", a.indexOf("Học bài đầu tiên →") >= 0);
  }
  {
    const { w } = loadWindow();
    goTab(w, "Hồ sơ của tôi");
    await tick(100);
    const microBtns = qa(w, "#app button").filter((b) => /^Luyện /.test(norm(b.textContent)) && b.id !== "mineWeakPracticeBtn");
    check("V8: co 19 nut micro-skill dang 'Luyện <tên kỹ năng>' o track EN dang mo (SUA 22/12 v313 GD3: tru #mineWeakPracticeBtn 'Luyện điểm yếu…' — nut loi vao luyen diem yeu moi cua GĐ2 muc 2, khong phai nut cay micro-skill; SUA 13/12 v300 N6 QT-34: Ho so chi giu cay micro-skill cua track dang mo — 57 nut 4 track -> 19 nut track EN; cac track khac xem o tab Luyen tap cua track do)", microBtns.length === 19, "n=" + microBtns.length);
    const bareLuyen = qa(w, "#app button").filter((b) => norm(b.textContent) === "Luyện");
    check("V8: KHONG con nut nao chi ghi 'Luyện' (ten chi 1 lan, trong nut)", bareLuyen.length === 0, "n=" + bareLuyen.length);
    /* SUA 22/12 v313 GD3 (muc 2): form 'Nội dung của bạn' doi sang man Cai dat (mineSettings) — kiem o do, theo dung mau goMineSettings cua test_mine_unified_v89. */
    w.eval("go('mineSettings')"); await tick(100);
    const sup = findDetailsBySummary(w, "Nội dung của bạn");
    check("V8: co details 'Nội dung của bạn'", !!sup);
    check("V8: tom tat chi hien so luong ('— 0 từ cá nhân')", !!sup && norm(sup.querySelector("summary").textContent).indexOf("— 0 từ cá nhân") >= 0, sup ? norm(sup.querySelector("summary").textContent).slice(0, 80) : "");
    check("V8: form nang CHUA nap truoc khi mo details (#myFTrack chua co)", !q(w, "#myFTrack"));
    if (sup && !sup.open) { const sm = sup.querySelector(":scope > summary"); if (sm) sm.click(); await tick(100); }
    check("V8: mo details thi form moi nap (#myFTrack co)", !!q(w, "#myFTrack"));
  }
  {
    const { w } = loadWindow();
    goTab(w, "Trò chơi");
    await tick(100);
    const prim = qa(w, "#app .btn-primary").length;
    check("V9: tab Tro choi chi con dung 1 btn-primary (hero Rồng Lửa)", prim === 1, "n=" + prim);
    check("V9: co 5 nut game [data-g71game] (4 luoi + 1 hero) (SUA 13/12 v299 E3: the Rong Lua G1 da bo, Rong Lua chi o hero G0)", qa(w, "#app [data-g71game]").length === 5, "n=" + qa(w, "#app [data-g71game]").length);
  }
  {
    const { w } = loadWindow();
    goTab(w, "Luyện nói với AI");
    await tick(100);
    const a = appTxt(w);
    const topics = ["Giới thiệu bản thân", "Hỏi đường và chỉ đường", "Đặt món ăn", "Mua sắm và hỏi giá", "Nói về công việc", "Hỏi thăm sức khỏe"];
    const missing = topics.filter((t) => a.indexOf(t) < 0);
    check("V10: Giao tiep ban dia co du 6 chu de goi y", missing.length === 0, "thieu: " + missing.join(", "));
    const btnWithOpen = qa(w, "#app button").filter((b) => norm(b.textContent).indexOf("— Đang mở") >= 0);
    check("V10: '— Đang mở' KHONG con trong ten nut (da thanh chip rieng)", btnWithOpen.length === 0, "n=" + btnWithOpen.length);
    const chips = qa(w, "#app .chip, #app span").filter((s) => norm(s.textContent) === "Chỉ VIP");
    check("V10: co chip 'Chỉ VIP' rieng (SUA 05/12 v284: 'Đang mở'->'Chỉ VIP' do tro chuyen AI chi mo cho VIP, v284-04c)", chips.length === 2, "n=" + chips.length);
    check("V10: co bai hoi thoai mau (kem dich tieng Viet)", a.indexOf("hội thoại mẫu") >= 0 || a.indexOf("Hội thoại mẫu") >= 0);
  }
  /* V10: hoi thoai mau dung ngon ngu tung track (di bang duong nguoi dung that). */
  for (const [t, marker] of [["zh", "你好"], ["tc", "I'm Linh"], ["tp", "안녕하세요"]]) {
    const { w } = loadWindow();
    switchTrack(w, t); await tick(80);
    goTab(w, "Luyện nói với AI");
    await tick(100);
    const sec = qa(w, "#app section.card").find((s) => norm(s.textContent).indexOf("Bài hội thoại mẫu") >= 0);
    check("V10 " + t.toUpperCase() + ": hoi thoai mau dung ngon ngu track ('" + marker + "')", !!sec && norm(sec.textContent).indexOf(marker) >= 0);
  }
  {
    const { w } = loadWindow();
    /* PIN-B3 v304 S1: sidebar bo muc "Lo trinh rieng"; go("mypath") redirect sang roadmap. */
    w.eval("go('mypath')");
    await tick(80);
    const a2 = appTxt(w);
    check("V10: Lo trinh rieng (khach) — go('mypath') redirect sang roadmap (S1) + co ban xem truoc lo trinh cua chinh nguoi hoc", w.eval("curTab") === "roadmap" && (a2.indexOf("đã xong") >= 0 || a2.indexOf("Đã xong") >= 0));
    goTab(w, "Trợ giúp");
    await tick(80);
    /* SUA 13/12 v300 B/N13: 5 nut chuyen track doi khoi #app sang sidebar #sbTrackSwitch — dem o sidebar. */
    const ts = qa(w, "#sbTrackSwitch [data-track-switch]").length;
    check("L6: tab Huong dan co bo doi track o sidebar (5 nut) (SUA 10/12 v289: track 5 them nut t5)", ts === 5, "n=" + ts);
    /* SUA v267 TRIAGE-B (D-D12): bo 2 the EN-only (#bkRoadmapCard, #clCanDo)
       khoi Tro giup — chi giu 1 dong link #guideBkGo (→ Luyen tap) +
       #guideClGo (→ Ho so cua toi, SUA 29/11 v268 H5: can-do ve Ho so ->
       Nguon noi dung). Viec doi nguyen the sang Luyen tap/Ban do can
       song B. Da xac minh bang jsdom: 2 link deu co + bam mo dung tab. */
    check("L5: tab Huong dan (EN) KHONG con #bkRoadmapCard (D-D12)", !q(w, "#bkRoadmapCard"));
    check("L5: tab Huong dan (EN) KHONG con #clCanDo (D-D12)", !q(w, "#clCanDo"));
    check("L5: tab Huong dan (EN) co link #guideBkGo thay the", !!q(w, "#guideBkGo"));
    check("L5: tab Huong dan (EN) KHONG con link #guideClGo (SUA 13/12 v300 D/N11: bo wiring guideClGo — nut CEFR o Tro giup da bo; #guideAccount chi con dong huong dan 'bấm “Tải lại từ tài khoản” ở mục Hồ sơ của tôi → Tài khoản')", !q(w, "#guideClGo"));
    const gbk = q(w, "#guideBkGo"); if (gbk) { gbk.click(); await tick(80); }
    check("L5: bam #guideBkGo mo dung tab Luyện tập", w.eval("curTab") === "practice");
    goTab(w, "Trợ giúp"); await tick(80);
    check("L5: #guideAccount huong dan ve Ho so → Tài khoản (thay cho link #guideClGo da bo)", (txt(w, "#guideAccount") || "").indexOf("Hồ sơ của tôi → Tài khoản") >= 0);
  }

  /* ---------- J: Kiem tra tinh (L2/L3) ---------- */
  var tbI = htmlSrc.indexOf('<nav class="tabbar" id="tabBar">');
  var tbBlock = tbI >= 0 ? htmlSrc.slice(tbI, htmlSrc.indexOf("</nav>", tbI)) : "";
  check("L2: KHONG con <nav id=\"tabBar\"> trong DOM [v182: thanh ben la dieu huong duy nhat]", tbI < 0);
  {
    const wJ = loadWindow().w;
    const sbTabs = qa(wJ, "#appSidebarNav [data-tab]").map(function (x) { return x.getAttribute("data-tab"); });
    /* SUA v267 TRIAGE-B: thu tu thanh ben theo thu tu menu Bui chot 20:24
       27/11 (Bat dau → Lo trinh ca nhan → The gioi cap do → Luyen tap → On
       tap → Hoi thoai AI → Tro choi → Ho so cua toi → Tro giup). */
    check("L2: thanh ben du 8 nut [data-tab] dung thu tu [v182; SUA v304 S1: bo muc Lo trinh rieng (go('mypath') redirect sang roadmap)]", sbTabs.length === 8 && sbTabs.join(",") === "home,roadmap,practice,review,native,games,mine,guide", "n=" + sbTabs.length + " " + sbTabs.join(","));
  }
  check("L2: desktop (>900px) AN tabbar", htmlSrc.indexOf("@media(min-width:901px){.tabbar{display:none}}") >= 0);
  var mobLine = (htmlSrc.match(/@media\(max-width:900px\)\{[^\n]*\}/) || [""])[0];
  check("L2: mobile (<=900px) KHONG an tabbar", mobLine.indexOf(".tabbar{display:none}") < 0);
  check("L3: CSS .lesson-side chet da duoc xoa", htmlSrc.indexOf(".lesson-side") < 0, "con " + (htmlSrc.match(/\.lesson-side/g) || []).length + " lan");
  check("L3: CSS .bento-side GIU (van dung o :2920)", htmlSrc.indexOf(".bento-side") >= 0);

  console.log("\n=== v170 UI fix: PASS " + pass + " / FAIL " + fail + " ===");
  if (failures.length) console.log("FAILURES:\n- " + failures.join("\n- "));
  process.exit(fail ? 1 : 0);
})();