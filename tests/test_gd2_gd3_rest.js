/* Test jsdom GĐ2 còn lại + GĐ3 (đợt chắt lọc 25/10/2026).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_gd2_gd3_rest.js
   Harness như test_gd2 (jsdom + eval inline, fake IDB/MediaRecorder).
   Assert từng mục mới + luật cũ còn nguyên (không nút Gương riêng ở thẻ từ,
   không chữ Đã/Chưa thuộc ở thẻ từ, thi Nói/Viết vẫn chỉ AI chấm). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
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
      transaction(names) { const arr = Array.isArray(names) ? names : [names]; return { objectStore: (n) => mkStore(rec.stores[n]) }; },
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
class FakeRecorder {
  static isTypeSupported(m) { return /webm/.test(m); }
  constructor(stream, options) { this.stream = stream; this.mimeType = (options && options.mimeType) || ""; this.state = "inactive"; this.ondataavailable = null; this.onstop = null; }
  start() { this.state = "recording"; }
  stop() {
    if (this.state === "inactive") return;
    this.state = "inactive";
    setTimeout(() => {
      if (this.ondataavailable) this.ondataavailable({ data: new Blob(["x".repeat(500)], { type: "video/webm" }) });
      if (this.onstop) this.onstop();
    }, 0);
  }
}
function loadWindow(seed) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  w.MediaRecorder = FakeRecorder;
  try {
    Object.defineProperty(w.navigator, "mediaDevices", {
      value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) },
      configurable: true,
    });
  } catch (e) { w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }; }
  w.URL.createObjectURL = () => "blob:fake-video";
  w.URL.revokeObjectURL = () => {};
  if (seed) w.localStorage.setItem("ielts_rebuild_v1", seed);
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  /* SUA 20/12 v308 G5: #landGuest/#landEn da bo tu v304 — man dau duy nhat la onbOneHTML,
     khong co 2 nut nay nen click cu khong lam gi, state.trackChosen van false -> go('practice')
     ve lai man chao, khong co [data-skillread] (crash run5). Vao bang state nhu
     test_numbers_v96.js (v304 S1). */
  w.eval("state.track = 'en'; state.trackChosen = true; state.onboardingDone = true; saveState();");
  return { dom, w };
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 40));
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent || "" : ""; }
function appTxt(w) { const a = w.document.querySelector("#app"); return a ? a.textContent || "" : ""; }
function qblockTxt(w) { const q = w.document.querySelector(".qblock"); return q ? q.textContent || "" : ""; }
function stateJSON(w, expr) { try { return JSON.parse(w.eval("JSON.stringify(" + expr + ")")); } catch (e) { return null; } }
/* SUA 20/12 v308 crash-fix: mo cum Luyen tap truoc khi bam nut trong cum —
   tu v300 N4 cac cum G1..G6 bi lazy-park ra khoi DOM (practiceLazyParkClusters),
   chi vao lai DOM khi mo cum (practiceLazyRestoreCluster, nhu practiceMockTopGo
   tu lam). Set .open=true kieu JS khong ban event toggle trong jsdom nen phai
   goi restore truc tiep. */
function openPracticeClusters(w) { w.eval("(function(){['G1','G2','G3','G4','G5'].forEach(function(g){var c=document.querySelector('#app details.g1-cluster[data-g6=\"'+g+'\"]'); if(c){practiceLazyRestoreCluster(c); c.open=true;}});})()"); }
function goPractice(w) { click(w, '#appSidebarNav [data-tab="practice"]'); openPracticeClusters(w); }
function goReview(w) { click(w, '#appSidebarNav [data-tab="review"]'); }
function goMine(w) { click(w, '#appSidebarNav [data-tab="mine"]'); }
/* SUA v267: nut #mapGo tren trang chu da bo (song A don trang chu — chi con thanh ben) — vao Ban do qua thanh ben (dieu huong duy nhat). */
function goRoadmap(w) { click(w, '#appSidebarNav [data-tab="roadmap"]'); }
function openVocab(w) { w.eval("openStep(stepById('classroom'), {noNudge:true})"); /* v166 F0: the tu lop hoc gio la buoc 2 */ }
function seedBase(extra) {
  const base = { progress: {}, cards: {}, hard: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false, skillDone: {} };
  return JSON.stringify(Object.assign(base, extra || {}));
}

async function main() {
  console.log("\n== R0: luật cũ còn nguyên (nguồn) ==");
  {
    check("R0a nguồn không còn nút Gương riêng ở thẻ từ", !/btnMirror/.test(htmlSrc) && !/vocabMirrorSlot/.test(htmlSrc));
    check("R0b nguồn không có nút Tôi-không-biết", !htmlSrc.includes("Tôi không biết"));
    check("R0c nguồn không có bản đồ nhóm chữ cái / video bài hát chữ cái đưa lại", !htmlSrc.includes("Bản đồ bảng chữ cái"));
  }

  console.log("\n== R1: b9 nạp từ 2 vòng x 5 từ ==");
  {
    const { w } = loadWindow();
    openVocab(w);
    check("R1a (v120) thẻ đầu KHONG con dem Vong (chan the da bo); tien do o thanh tren 1/20 (5%)", !w.document.querySelector("#vocabRound") && (w.document.querySelector(".vk-progress") || {}).getAttribute("aria-valuenow") === "5", txt(w, ".vk-progress"));
    check("R1b (v120) thẻ đầu không có dải nghỉ vòng (chan the + dai nghi da bo)", !w.document.querySelector("#vocabRoundPause") && !w.document.querySelector("#vocabRoundNext"));
  }
  {
    const { w } = loadWindow(seedBase({ pos: { "vocab:24": 5 }, srsSet24Done: true })); /* SUA 15/12 v303 L-08: them co srsSet24Done de migration khong doi pos vocab:24=5 sang bo phu 422 (khong co thi thanh tien do ve 0/20) */
    openVocab(w);
    check("SUA 31/12 v332: bo 24 20->21 the do +1 the like A12, the 6: 6/21 = 29% (round(6/21*100)); R1c (v120) ở thẻ thứ 6 KHONG con dem Vong; thanh tien do 6/21 (29%)", !w.document.querySelector("#vocabRound") && (w.document.querySelector(".vk-progress") || {}).getAttribute("aria-valuenow") === "29", txt(w, ".vk-progress"));
    check("R1d (v120) het vong 1 KHONG con diem dung nghi vong (dai nghi da bo — hoc lien tuc)", !w.document.querySelector("#vocabRoundPause") && !w.document.querySelector("#vocabRoundNext"));
    check("R1e (v120) the thu 6 van la the tu binh thuong, khong bi chan boi dai nghi", !!w.document.querySelector(".vocab-card"));
  }

  console.log("\n== R2: the tu CHI AI cham — khoi tu cham 4 muc DA GO theo yeu cau Bui 25/10 (doi vi hanh vi moi, khong phai noi test) ==");
  {
    const { w } = loadWindow();
    openVocab(w);
    check("R2a thẻ từ KHÔNG còn chip tự chấm 4 mức nào", w.document.querySelectorAll(".vocab-self-rate").length === 0, "count=" + w.document.querySelectorAll(".vocab-self-rate").length);
    check("R2b thẻ từ KHÔNG còn khối/dòng ghi chú tự chấm", !w.document.querySelector("#vocabSelfRate") && !w.document.querySelector("#vocabSelfRateNote"));
    check("R2c không còn hàm ghi tự chấm mới (gd23SelfRateSet/gd23SelfRateHTML đã gỡ)", w.eval("typeof gd23SelfRateSet") === "undefined" && w.eval("typeof gd23SelfRateHTML") === "undefined");
    check("R2d (v120) (v113 G3 §4): thẻ từ vẫn chỉ có AI chấm: buoc 1 KHONG co nut Phat am (chi o buoc phat am); luat AI cham van o Huong dan #guideVocab (SUA v213 17/11: cau moi '...nghe ra đúng từ hay không...', bo '(chấm tầng 1...)' + 'quỹ đạo miệng')", !w.document.querySelector("#btnPronounce") && htmlSrc.includes("Bước 4 đọc to — máy chỉ kiểm tra có nghe ra đúng từ hay không"));
    check("R2f thẻ từ không có chữ Đã thuộc / Chưa thuộc", !qblockTxt(w).includes("Đã thuộc") && !qblockTxt(w).includes("Chưa thuộc"));
    check("R2g (v120) thẻ từ không có nút Gương riêng (DOM); nut Phat am chi o buoc 4 (buoc 1 khong co)", !w.document.querySelector("#btnMirror") && !w.document.querySelector("#vocabMirrorSlot") && !w.document.querySelector("#btnPronounce"));
  }

  console.log("\n== R3: b13/b16 từ điển bấm tra trong bài đọc ==");
  {
    const { w } = loadWindow();
    goPractice(w);
    click(w, "[data-skillread]");
    click(w, "#readTheoryGo");
    check("R3a bài đọc có từ bấm được + hộp tra từ", w.document.querySelectorAll(".dict-word").length > 10 && !!w.document.querySelector("#dictBox") && !!w.document.querySelector("#dictInp") && !!w.document.querySelector("#dictBtn"), "dict-words=" + w.document.querySelectorAll(".dict-word").length);
    const inp = w.document.querySelector("#dictInp");
    inp.value = "alphabet"; click(w, "#dictBtn");
    check("R3b tra từ có trong kho thì hiện nghĩa tiếng Việt đơn giản", (txt(w, "#dictResult") || "").includes("bảng chữ cái"), txt(w, "#dictResult"));
    inp.value = "zzzzqq"; click(w, "#dictBtn");
    check("R3c tra từ không có trong kho thì ghi rõ chưa có trong kho, không bịa nghĩa", (txt(w, "#dictResult") || "").includes("chưa có trong kho"), txt(w, "#dictResult"));
    const d = w.eval('gd23DictLookup("alphabet")');
    check("R3d hàm tra từ: alphabet tìm thấy, từ lạ không tìm thấy", d && d.found === true && w.eval('gd23DictLookup("zzzzqq").found') === false);
  }

  console.log("\n== R4: b20 khung 5 nhịp cho bài nghe ==");
  {
    const { w } = loadWindow();
    goPractice(w);
    click(w, "[data-skilllistenlong]");
    click(w, "#lpTheoryGo");
    const frame = txt(w, "#listenFrame");
    const names = ["Nghe lấy ý chính", "Nghe lấy chi tiết", "Đối chiếu đáp án", "Nghe lại đoạn khó", "Ôn từ mới"];
    const orderOk = names.every((n, i) => i === 0 || frame.indexOf(names[i - 1]) < frame.indexOf(n));
    check("R4a khung 5 nhịp hiển thị đủ 5 nhịp theo đúng thứ tự", names.every((n) => frame.includes(n)) && orderOk, frame.slice(0, 160));
    check("R4b ban đầu đang ở nhịp 1", frame.includes("Nhịp 1") && frame.includes("Đang ở nhịp này"));
    click(w, "#listenNext");
    check("R4c bấm sang nhịp tiếp theo thì chuyển sang nhịp 2", txt(w, "#listenFrame").includes("Nhịp 2 — Nghe lấy chi tiết") && txt(w, "#listenFrame").includes("Đang ở nhịp này"));
    click(w, "#lpPlay");
    click(w, "#lpStart");
    check("R4d bấm Làm bài thì khung chuyển tới nhịp 3 Đối chiếu đáp án", txt(w, "#listenFrame").includes("Nhịp 3 — Đối chiếu đáp án") && !!w.document.querySelector("#quizBox .q-opt, #quizBox #quizInp"));
  }

  console.log("\n== R5: c3 đề trộn + d13 đúng-nhưng-chưa-chắc ==");
  {
    const { w } = loadWindow();
    goPractice(w);
    click(w, "[data-mixedquiz]");
    click(w, "#mixedTheoryNext");
    check("R5a đề trộn mở đúng màn, ghi rõ không phải đề thi thật", appTxt(w).includes("Đề tự sinh trộn dạng") && appTxt(w).includes("không phải đề thi thật"));
    const kinds = w.eval("curLesson.qs.map(function(q){return q.kind;})");
    check("R5b đề trộn có đủ 3 dạng: trắc nghiệm, đúng/sai, điền từ", kinds.includes("mc") && kinds.includes("tf") && kinds.includes("fill"), kinds.join(","));
    const a0 = w.eval("curLesson.qs[0].a");
    click(w, '.q-opt[data-i="' + a0 + '"]');
    const unsureBtn = w.document.querySelector("#quizUnsureBtn");
    check("R5c trả lời đúng thì hiện nút Đúng nhưng chưa chắc", !!unsureBtn && unsureBtn.style.display === "inline-block");
    click(w, "#quizUnsureBtn");
    const unsure = stateJSON(w, "state.unsure");
    const hard = stateJSON(w, "state.hard");
    check("R5d đánh dấu chưa chắc thì câu vào hàng đợi ôn, không tính là sai", unsure && unsure["mixedQuiz:0"] && !(hard && hard["quiz:mixedQuiz:0"]), JSON.stringify(unsure));
    check("R5e đánh dấu chưa chắc không trừ điểm, không chuyển câu", (w.eval("curLesson.qi") || 0) === 0 && stateJSON(w, "state.xp") === 0);
    click(w, "#quizNext");
    check("R5f sang câu tiếp theo bình thường sau khi đánh dấu", w.eval("curLesson.qi") === 1);
    goReview(w);
    check("R5g tab Ôn tập hiện mục đúng-nhưng-chưa-chắc để ôn lại sau", !!w.document.querySelector("#unsureList") && (txt(w, "#unsureList") || "").includes("không tính là sai"));
  }

  console.log("\n== R6: c20 luyện nói cloze ==");
  {
    const { w } = loadWindow();
    goPractice(w);
    click(w, "[data-clozespeak]");
    click(w, "#clozeTheoryNext");
    const it = w.eval("curLesson.items[0]");
    check("R6a câu cloze có chỗ trống và từ đích đã học", !!it && it.blanked.includes("___") && !!it.target, it ? it.blanked : "không có items");
    check("R6b kiểm tra bản ghi: nói đủ cả câu thì đủ, thiếu từ đích thì báo rõ từ thiếu",
      w.eval('gd23CheckClozeSpeech(curLesson.items[0].full, curLesson.items[0].full).ok') === true &&
      w.eval('gd23CheckClozeSpeech("hello", curLesson.items[0].full).missing.indexOf(curLesson.items[0].target.toLowerCase()) >= 0'));
    const typed = w.document.querySelector("#clozeTyped");
    typed.value = it.full; click(w, "#clozeCheckTyped");
    check("R6c gõ đủ cả câu thì báo Đủ cả câu", (txt(w, "#clozeResult") || "").includes("Đủ cả câu"), txt(w, "#clozeResult"));
    typed.value = it.full.replace(new RegExp(it.target + "(?![A-Za-z])"), "").replace(/\s+/g, " ").trim(); click(w, "#clozeCheckTyped");
    check("R6d gõ thiếu từ đích thì báo rõ Thiếu từ đích", (txt(w, "#clozeResult") || "").includes("Thiếu từ đích: " + it.target), txt(w, "#clozeResult"));
  }

  console.log("\n== R7: d11 trộn 20% mới + 80% cũ ==");
  {
    const cards = {};
    for (let i = 0; i < 4; i++) cards["s24:" + i] = { box: 1, due: "2026-01-01" };
    const { w } = loadWindow(seedBase({ cards }));
    goReview(w);
    check("R7a hàng đợi ôn trộn hiện rõ 80% cũ + 20% mới", !!w.document.querySelector("#reviewMix") && (txt(w, "#reviewMix") || "").includes("80% mục cũ + 20% mục mới"));
    /* SUA v267 D-02 (dueCountAll): cau doi "4 mục cũ đến hạn" -> "4 mục đến hạn (4 mục trong phiên trộn)"; so luong + "1 thẻ mới làm quen" + khong chip giu nguyen. */
    check("R7b 4 mục cũ đến hạn thì có đúng 1 mục mới (chỉ hiện số lượng, không chip từng thẻ)", (txt(w, "#reviewMix") || "").includes("4 thẻ đến hạn") && (txt(w, "#reviewMix") || "").includes("1 thẻ mới làm quen") && !w.document.querySelector("#reviewMix .chip"));
  }

  console.log("\n== R8: d16 quiz chỉ từ dấu không biết trong video ==");
  {
    const { w } = loadWindow();
    goPractice(w);
    click(w, "[data-videounknown]");
    check("R8a màn đánh dấu video liệt kê đủ 44 đoạn âm", w.document.querySelectorAll("[data-vmark]").length === 44, "count=" + w.document.querySelectorAll("[data-vmark]").length);
    check("R8b ghi rõ video phát âm giữ nguyên quiz shadowing, không chen thêm quiz vào bài đó (SUA 12/12 v295: pin cu ghi sai nguyen van, cau that tren man la cau nay)", appTxt(w).includes("Bài âm chính không có quiz sau video."));
    const first = w.document.querySelector("[data-vmark]");
    const sym = first.dataset.vmark;
    first.click();
    check("R8c đánh dấu 1 đoạn thì nút đổi thành đã đánh dấu", (first.textContent || "").includes("Đã đánh dấu không biết") || (w.document.querySelector("[data-vmark]").textContent || "").includes("Đã đánh dấu"));
    const vu = stateJSON(w, "state.videoUnknown");
    check("R8d dấu đã lưu", !!(vu && vu[sym]));
    click(w, "#vuQuiz");
    const exWord = w.eval('phEntry("' + sym + '").w');
    check("R8e quiz sinh ra chỉ hỏi đoạn đã đánh dấu (từ ví dụ của đoạn đó)", appTxt(w).includes(exWord), "sym=" + sym + " word=" + exWord);
  }

  console.log("\n== R9: e12 ôn giữa chương ==");
  {
    const { w } = loadWindow(seedBase({}));
    goRoadmap(w);
    check("R9a chưa tới nửa chương thì ghi rõ chưa mở", !!w.document.querySelector("#midReviewCard") && (txt(w, "#midReviewCard") || "").includes("Chưa mở"));
  }
  {
    const { w } = loadWindow(seedBase({ progress: { "ch1:classroom": { done: true }, "ch1:gram0": { done: true }, "ch1:listen0": { done: true }, "ch1:gram1": { done: true } }, srsSet24Done: true })); // SUA 01/11 dot V7: nua chuong 7 buoc la 4 buoc; SUA 20/12 v308 crash-fix: migration v303 L-08 (migrateSrsSet24Greeting, index.html:5040) xoa progress ch1:classroom khi load neu thieu co srsSet24Done -> chi dem 3/7, R9b FAIL + crash #midReviewBtn (mau R1c cung file)
    goRoadmap(w);
    check("R9b học được nửa chương (4/7 bước, SUA 01/11 dot V7) thì mở buổi ôn giữa chương", !!w.document.querySelector("#midReviewBtn"), txt(w, "#midReviewCard"));
    click(w, "#midReviewBtn");
    check("R9c buổi ôn giữa chương trộn câu từ bước đã học xong", appTxt(w).includes("Ôn giữa chương") && appTxt(w).includes("Trộn câu từ các bước bạn đã học xong") && !!w.document.querySelector(".q-opt, #quizInp"));
  }

  console.log("\n== R10: GĐ3 gõ dịch khoan dung + nghiêm ngặt theo trình độ ==");
  {
    const { w } = loadWindow();
    check("R10a mức nghiêm ngặt: chặng thấp khoan, giữa vừa, cao chặt",
      w.eval('gd23Strictness("Band 2,0").key') === "khoan" && w.eval('gd23Strictness("Band 5,0").key') === "vua" && w.eval('gd23Strictness("Band 7,5+").key') === "chat");
    check("R10b khoan dung: sai 1-2 ký tự vẫn đúng + báo lỗi nhỏ; vừa chỉ cho 1; chặt bắt đúng cả dấu câu",
      w.eval('gd23TolerantCheck("helo", "hello", gd23Strictness("Band 2,0")).ok') === true &&
      w.eval('gd23TolerantCheck("hlo", "hello", gd23Strictness("Band 5,0")).ok') === false &&
      w.eval('gd23TolerantCheck("hlo", "hello", gd23Strictness("Band 2,0")).ok') === true &&
      w.eval('gd23TolerantCheck("hello", "hello.", gd23Strictness("Band 7,5+")).ok') === false &&
      w.eval('gd23TolerantCheck("hello.", "hello.", gd23Strictness("Band 7,5+")).ok') === true &&
      (w.eval('gd23TolerantCheck("helo", "hello", gd23Strictness("Band 2,0")).minor') || []).length > 0);
  }
  {
    const { w } = loadWindow();
    goPractice(w);
    click(w, "[data-mixedquiz]");
    click(w, "#mixedTheoryNext");
    check("R10c giao diện bài luyện ghi rõ mức nghiêm ngặt đang áp dụng (SUA 20/12 v308 Dot B: nhan nguoi dung la 'dễ — gõ sai 1–2 chữ vẫn tính đúng' — bo 'dễ/vừa/chặt' nhat quan, 'khoan dung' chi la ten noi bo (key 'khoan'); R10a/R10b da ghim hanh vi qua API)", !!w.document.querySelector("#quizStrictChip") && (txt(w, "#quizStrictChip") || "").includes("dễ") && (txt(w, "#quizStrictChip") || "").includes("1–2 chữ"));
    // Đi tới câu điền từ thứ 3 (thứ tự trộn: mc, tf, fill).
    const a0 = w.eval("curLesson.qs[0].a"); click(w, '.q-opt[data-i="' + a0 + '"]'); click(w, "#quizNext");
    const a1 = w.eval("curLesson.qs[1].a"); click(w, '.q-opt[data-i="' + a1 + '"]'); click(w, "#quizNext");
    const alt = w.eval("curLesson.qs[2].answer.split('|')[0]");
    const typo = alt.length > 3 ? alt.slice(0, -1) : alt + "x";
    const inp = w.document.querySelector("#quizInp");
    inp.value = typo; click(w, "#quizSend");
    check("R10d gõ điền từ sai 1 ký tự ở chặng thấp vẫn tính đúng và báo rõ lỗi nhỏ", (txt(w, "#quizWhy") || "").includes("Có lỗi nhỏ") && (txt(w, "#quizWhy") || "").includes("vẫn tính đúng"), txt(w, "#quizWhy"));
  }

  console.log("\n== R11: GĐ3 5 chấm thành thạo ==");
  {
    const sd = {};
    for (let i = 0; i < 24; i++) sd["read:" + i] = true;
    const cards = {};
    for (let i = 0; i < 4; i++) cards["s24:" + i] = { box: 1, due: "2027-01-01" };
    // SUA 20/12 v308 Dot B (R11c): them srsSet24Done de migration v303 L-08 khong doi 4 the s24 sang bo phu 422 — test ve hien thi thanh thao cua bo 24 mau hien tai (chao hoi), khong phai ve migration; cung mau R9b + SUA 15/12 v303.
    const { w } = loadWindow(seedBase({ skillDone: sd, cards, srsSet24Done: true }));
    goMine(w);
    const rows = w.document.querySelectorAll("[data-mastery-skill]");
    check("R11a Của tôi có 5 hàng kỹ năng, mỗi hàng đúng 5 chấm", rows.length === 5 && Array.from(rows).every((r) => {
      const dots = r.querySelector(".mastery-dots");
      return dots && (dots.textContent || "").replace(/[^●○]/g, "").length === 5;
    }), "rows=" + rows.length);
    check("R11b ghi rõ 5 chấm là mức theo tiến trình, không phải điểm thi", appTxt(w).includes("không phải điểm thi") && !!w.document.querySelector("#skillMastery"));
    const readRow = Array.from(rows).find((r) => r.dataset.masterySkill === "Đọc");
    const vocabRow = Array.from(rows).find((r) => r.dataset.masterySkill === "Từ vựng");
    const writeRow = Array.from(rows).find((r) => r.dataset.masterySkill === "Viết");
    check("SUA 31/12 v332: Tu vung 4/20 (20%) = 1 cham -> 4/21 (19%) = 0 cham do bo 24 20->21 the (+like A12); R11c Đọc 24/143 (17%) = 0 chấm (SUA 30/10: tong bai Doc 123 -> 143), Từ vựng 4/21 (19%) = 0 chấm, Viết 0 bài = 0 chấm",
      readRow && readRow.textContent.includes("0/5 chấm") && vocabRow && vocabRow.textContent.includes("0/5 chấm") && writeRow && writeRow.textContent.includes("0/5 chấm"),
      (readRow ? readRow.textContent : "") + " | " + (vocabRow ? vocabRow.textContent : ""));
  }
  {
    // SUA 20/12 v308 Dot C C4 R11c: nguoi hoc cu (4 the cu s422 box 1, da migrate)
    // thay hang Tu vung 0/20 (bo 24 mau moi) NHUNG co dong rieng bo phu 422 + nut mo bo.
    const cards = {};
    for (let i = 0; i < 4; i++) cards["s422:" + i] = { box: 1, due: "2027-01-01" };
    const { w } = loadWindow(seedBase({ cards, srsSet24Done: true }));
    goMine(w);
    const rows = w.document.querySelectorAll("[data-mastery-skill]");
    const vocabRow = Array.from(rows).find((r) => r.dataset.masterySkill === "Từ vựng");
    check("SUA 31/12 v332: hang Tu vung 0/20->0/21 do bo 24 20->21 the (+like A12); dong bo phu 422 van 4/20 the da thuoc (bo phu khong doi); R11d nguoi cu: Tu vung van 0/21 (bo 24 mau moi) nhung co dong rieng bo phu 422: 4/20 the da thuoc + nut Mo bo nay",
      rows.length === 5 && vocabRow && vocabRow.textContent.includes("0/5 chấm") && vocabRow.textContent.includes("0/21") && !!w.document.querySelector("#masterySuppOpen") && appTxt(w).includes("4/20 thẻ đã thuộc") && appTxt(w).includes("Từ vựng lớp học đầu tiên (bổ trợ)"),
      (vocabRow ? vocabRow.textContent : "") + " | " + appTxt(w).slice(0, 300));
    click(w, "#masterySuppOpen");
    await tick(60);
    check("R11d2 nut Mo bo nay mo dung bo phu 422 (the alphabet, The 1/20)",
      appTxt(w).includes("alphabet") && appTxt(w).includes("Thẻ 1/20"),
      appTxt(w).slice(0, 200));
  }
  {
    // SUA 20/12 v308 Dot C C4 R11c: nguoi moi (chi the s24) KHONG thay dong bo phu, khong co nut.
    const cards = {};
    for (let i = 0; i < 4; i++) cards["s24:" + i] = { box: 1, due: "2027-01-01" };
    const { w } = loadWindow(seedBase({ cards, srsSet24Done: true }));
    goMine(w);
    check("R11e nguoi moi: khong co dong bo phu 422, khong co nut Mo bo nay",
      !w.document.querySelector("#masterySuppOpen") && !appTxt(w).includes("Từ vựng lớp học đầu tiên (bổ trợ)"),
      appTxt(w).slice(0, 300));
  }

  console.log("\n== R12: GĐ3 Speech Analyzer 5 mảng ==");
  {
    const { w } = loadWindow();
    const sample = "Hello. My name is Linh. I like school because it is good. Firstly, I learn English every day.";
    const res = w.eval("gd23AnalyzeSpeech(" + JSON.stringify(sample) + ", null)");
    check("R12a phân tích đủ 5 mảng, phát âm + ngữ pháp chưa có số đo thì ghi rõ chưa đo được",
      res && res.pronunciation.detail.includes("chưa đo được") && res.grammar.detail.includes("chưa đo được") &&
      res.fluency.detail.includes("Số từ:") && res.vocabulary.detail.includes("Từ khác nhau:") && res.coherence.detail.includes("firstly"));
    const res2 = w.eval("gd23AnalyzeSpeech(" + JSON.stringify(sample) + ", 85)");
    check("R12b có điểm AI chấm sẵn thì mảng phát âm mới hiện số", res2 && res2.pronunciation.detail.includes("85%"));
    goPractice(w);
    click(w, "[data-speechanalyzer]");
    const ta = w.document.querySelector("#saTranscript");
    ta.value = sample; click(w, "#saGo");
    const areas = w.document.querySelectorAll("[data-speech-area]");
    check("R12c giao diện analyzer hiện đủ 5 mảng", areas.length === 5, "areas=" + areas.length);
    const gramRow = Array.from(areas).find((r) => r.dataset.speechArea === "Ngữ pháp");
    const pronRow = Array.from(areas).find((r) => r.dataset.speechArea === "Phát âm");
    check("R12d mảng chưa đo được ghi rõ, không bịa số %", gramRow && gramRow.textContent.includes("chưa đo được") && !/%/.test(gramRow.textContent) && pronRow && pronRow.textContent.includes("chưa đo được") && !/%/.test(pronRow.textContent));
  }

  console.log("\n== R13: luật cũ — thi Nói/Viết vẫn chỉ AI chấm ==");
  {
    const { w } = loadWindow();
    /* v104: duong AI cham chi mo cho VIP — cua so test mo phong VIP de kiem
       duong AI (duong thuong co thong bao VIP + bang tu doi chieu duoc kiem o
       test_writing_ai_only.js / test_ai_grading_v104.js). */
    w.eval("authState.vip = true");
    goPractice(w);
    click(w, "[data-skillwrite]");
    click(w, "#wrTheoryGo");
    // Builder v185: di 0 -> 5, 1 cau = ban nhap
    click(w, "#wbNext");
    w.document.querySelector("#wbIdeas").value = "Ý 1: giới thiệu.\nÝ 2: thích tiếng Anh.";
    click(w, "#wbNext");
    w.document.querySelector("#wbOutline").value = "Mở đầu: chào.\nThân bài: giới thiệu.\nKết bài: hết.";
    click(w, "#wbNext");
    w.document.querySelector(".wbSent").value = "Hello, my name is Linh. I like English very much.";
    click(w, "#wbNext");
    click(w, "#wbNext");
    check("R13a bài Viết bước 5 có nút AI chấm, không có nút tự chấm thẻ", !!w.document.querySelector("#wrAiBtn") && !w.document.querySelector(".vocab-self-rate") && appTxt(w).includes("AI chấm 4 tiêu chí"));
    w.document.querySelector("#wbRewrite").value = "Hello, my name is Linh. I like English very much. I study every day.";
    click(w, "#wbSave");
    check("R13b chưa AI chấm thì không lưu được, báo rõ chỉ có AI chấm, không tự chấm", (txt(w, "#toast") || "").includes("chỉ có AI chấm, không tự chấm"), txt(w, "#toast"));
  }

  console.log("\n== TỔNG KẾT ==");
  console.log("PASS: " + pass + " | FAIL: " + fail);
  if (failures.length) console.log("FAILURES:\n" + failures.map((f) => " - " + f).join("\n"));
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
