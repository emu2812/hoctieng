/* Test jsdom DOT "Got chu man phat am" (27/10/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_got_chu_phat_am.js
   Do: so chu HIEN (loai noi dung trong <details> dang dong va display:none)
   truoc/sau cho moi man phat am ca 2 track; noi dung giu lai van hien;
   noi dung chuyen vao "Xem them" mo duoc bang cach mo details (duong
   bam/cham + ban phim qua <summary>, khong phai hover duy nhat);
   v120 (Bui 12:09 09/11): nut "Bo qua the nay" BO HAN khoi the tu (ca trong
   the lan o thanh duoi) — probe nay doi theo: khong con assert giu nut Bo qua
   o the tu; chi giu "Tiep tuc"; khong doi diem/nguong 80/80;
   khong doi dong #phPassStatus khi chua dat (v122: dong #phPassStatus +
   panel #phPracticeResult cua bai am da GO — ket qua doc to hien o khoi
   tang 1 man Noi); khong doi cau truc top-level cua .vocab-layout.
   So TRUOC do bang probe /tmp/probe_phatam.js tren md5 goc
   f60e752ae64eeefa6bb540b4e457db5d (truoc dot nay). */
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
function makeFakeIDB() {
  const dbs = {};
  function mkReq() { const r = { result: undefined, error: undefined, onsuccess: null, onerror: null, onupgradeneeded: null }; r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); }; return r; }
  function mkStore(st) { return { getAll() { const r = mkReq(); r._ok(st.records.slice()); return r; }, add(v) { const r = mkReq(); const c = Object.assign({}, v); if (st.autoIncrement && c[st.keyPath] == null) c[st.keyPath] = st.nextId++; st.records.push(c); r._ok(c[st.keyPath]); return r; }, delete(id) { const r = mkReq(); st.records = st.records.filter((x) => x[st.keyPath] !== id); r._ok(undefined); return r; }, clear() { const r = mkReq(); st.records = []; r._ok(undefined); return r; }, openCursor() { const r = mkReq(); let i = 0; const fire = () => { if (i < st.records.length) { const cur = { value: st.records[i], continue: () => { i++; setTimeout(fire, 0); } }; r.result = cur; if (r.onsuccess) r.onsuccess({ target: r }); } else { r.result = null; if (r.onsuccess) r.onsuccess({ target: r }); } }; setTimeout(fire, 0); return r; } }; }
  function mkDB(rec) { return { objectStoreNames: { contains: (n) => !!rec.stores[n] }, createObjectStore(n, opts) { const st = { name: n, keyPath: opts && opts.keyPath, autoIncrement: !!(opts && opts.autoIncrement), records: [], nextId: 1 }; rec.stores[n] = st; return st; }, transaction(names) { return { objectStore: (n) => mkStore(rec.stores[n]) }; }, close() {} }; }
  return { open(name, version) { const r = mkReq(); setTimeout(() => { let rec = dbs[name]; const isNew = !rec; if (isNew) { rec = { version: version || 1, stores: {} }; dbs[name] = rec; } const db = mkDB(rec); r.result = db; if (isNew && r.onupgradeneeded) r.onupgradeneeded({ target: r }); if (r.onsuccess) r.onsuccess({ target: r }); }, 0); return r; } };
}
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  /* v124: stub SR tang 1 chuan — w.__srTx la transcript tra ve, w.__srErr la loi. */
  w.SpeechRecognition = class { constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; } start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); } stop() {} };
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  w.eval("state.track='en'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); // SUA r2 v304 S1: #land* da bo — dat state truc tiep (mau PIN-A3)
  return w;
}
function visText(root) {
  if (!root) return "";
  let out = "";
  const walk = (node) => {
    if (node.nodeType === 3) { out += node.textContent; return; }
    if (node.nodeType !== 1) return;
    const st = node.getAttribute && node.getAttribute("style");
    if (st && /display\s*:\s*none/.test(st)) return;
    if (node.tagName === "DETAILS" && !node.open) { const sum = node.querySelector("summary"); if (sum) out += sum.textContent; return; }
    for (const ch of node.childNodes) walk(ch);
  };
  walk(root);
  return out.replace(/\s+/g, " ").trim();
}
function visSel(w, sel) { const el = w.document.querySelector(sel); return el ? visText(el) : ""; }
function appVis(w) { return visText(w.document.querySelector("#app")); }
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function openPron(w) { click(w, '#appSidebarNav [data-tab="roadmap"]'); click(w, '[data-step="pron1"]'); const n = w.document.querySelector("#nudgeModal"); if (n && n.style.display === "flex") click(w, "#nudgeGo"); }
function openSound(w, sym) { const b = [...w.document.querySelectorAll(".ph-btn")].find((x) => x.dataset.s === sym); if (!b) throw new Error("không thấy nút âm " + sym); b.click(); }
/* v120: nut Phat am/Soi guong chi o buoc phat am (buoc 4) — di den buoc 4 bang nut that. */
function answerChoiceEn(w, pos, step) {
  const a = w.eval("(function(){return vkStepChoice('en', __TEST_CONTENT.vocab[0].cards[0], __TEST_CONTENT.vocab[0].cards, " + pos + ", " + step + ").a;})()");
  const btn = w.document.querySelector('[data-vkchoice="' + a + '"]');
  if (!btn) throw new Error("không thấy nút lựa chọn đúng vkchoice=" + a);
  btn.click();
  return a;
}
async function toStep4En(w) {
  click(w, "#vocabHeardNext"); await tick(60);
  answerChoiceEn(w, 0, 1); await tick(60);
  click(w, "#vocabChoiceNext"); await tick(60);
  answerChoiceEn(w, 0, 2); await tick(60);
  click(w, "#vocabChoiceNext"); await tick(60);
}
function answerChoiceZh(w, pos, step) {
  const a = w.eval("(function(){return vkStepChoice('zh', ZH_STARTER.cards[0], ZH_STARTER.cards, " + pos + ", " + step + ").a;})()");
  const btn = w.document.querySelector('[data-zhchoice="' + a + '"]');
  if (!btn) throw new Error("không thấy nút lựa chọn đúng zhchoice=" + a);
  btn.click();
  return a;
}
async function toStep4Zh(w) {
  click(w, "#zhHeardNext"); await tick(60);
  answerChoiceZh(w, 0, 1); await tick(60);
  click(w, "#zhChoiceNext"); await tick(60);
  answerChoiceZh(w, 0, 2); await tick(60);
  click(w, "#zhChoiceNext"); await tick(60);
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 250) : "")); }
}
/* So TRUOC (probe truoc dot) -> so SAU (do lai trong test nay). */
const BEFORE = {
  /* SUA 29/10 dot C2: tongQuan44 2439 -> 2589 (khong phai phinh chu):
     slot video ly thuyet cua man tong quan doi tu note BBC ngan
     ("Phat am nang cao: nuot am /t/.", khong co moc doan) sang note
     video moi day tieng Viet kem co bat buoc + moc doan 7:29-13:22,
     tang rong 212 ky tu so voi pre-C2 (2377 -> 2589). Theo tien le
     cua file (cac man pinyin chuyen sang GON sau thay doi co y),
     man nay chuyen tu GIAM sang GON voi moc moi de khoa do dai. */
  tongQuan44: 342, /* SUA 30/12 v330 PR-SYS INF-07: 339->342 (+3: header buoc pron1 "Phát âm · 44 âm" -> "Phát âm · Mỹ 43 âm" — them "Mỹ " 3 ky tu; "đọc đúng 44 âm" -> "đọc đúng 43 âm" va "Đã học xong 0 trên 44 âm" -> "trên 43 âm" cung do dai; da doi chieu truc tiep text hien thi main (339) vs nhap (342) bang probe: chi khac dung 3 ky tu nay, noi dung con lai giong het; theo tien le cua file, moc moi de khoa do dai. */ /* SUA 22/12 v313 GD3 (muc 4 khu tru): 543->339 (-204: gap ban do 44 am + cac muc phu vao details dong #phHubMap/#phHubMore — chi con summary hien; da doi chieu truc tiep text hien thi baseline v317 (543) vs nhap v313 (339) bang probe: chu mat dung la noi dung trong details dong (Chan doan/Am yeu/Sieu doan/Ban do am...), mo het details ra van du (9157 ky tu); theo tien le cua file, moc moi de khoa do dai. */ /* SUA r2 v304 S5: 562->543 (-19: bo dai meta "Chương 1 · Bước 1/7" khoi man bai — doi chieu truc tiep text hien thi v303 (562) vs v304 (543) bang probe diag r2_gon44: chi mat dung chuoi 19 ky tu nay, noi dung con lai giong het; theo tien le cua file, moc moi de khoa do dai. */ /* SUA 13/12 v300 N1: 3590->562 — hub phat am gap gon theo QT-34 (REPORT_A N1: tu nhin thay EN 747->141; 4 nhom vao details dong); theo tien le cua file, moc moi de khoa do dai. */ /* SUA 11/12 v294: 3402->3590 (+188 nut/dong sieu doan + perception mot cho o ban do am, them co y QT-34 phu can thiet gon mot cho; moc moi khoa do dai) */ /* SUA 29/11 v267 WB T16: 3488->3402 (-86: bo hop sidebar "TIẾN TRÌNH CỦA BẠN" khoi sidebar bai hoc lesson-3col — da doi chieu text v266 vs v267 bang probe diff_gon.js, chuoi mat dung 86 ky tu "TIẾN TRÌNH CỦA BẠN🔥 Chuỗi 0 ngày · 0 XPHôm nay: 0/30 phút đã ghi nhận0 mục đến hạn ôn"; SUA v213 (17/11/2026): 3487->3488 (+1: song 44 am [23,15,6]->[23,11,10] — nhan "Đợt 3 (6 âm)" thanh "(10 âm)"; Đợt 2 "15"->"11" cung do dai; theo tien le cua file, moc moi de khoa do dai. SUA v211 (17/11/2026): 3003->3487 (+484: khoa tuan tu phat am that — cau moi "Học theo thứ tự: xong âm trước mới mở âm sau..." o tieu de ban do + " 🔒 Chưa mở" tren cac nut am khoa + doi mo ta details; theo tien le cua file, moc moi de khoa do dai. SUA v182 (14/11/2026): 3013->3003 (-10: bo tien to "Học xong: " o tieu de buoc theo luat gon v182); theo tien le cua file, moc moi de khoa do dai. SUA v170 (13/11/2026): 2977->3013 (+36: +34 nut moi "Bắt đầu với âm đầu tiên chưa học →" +23 "Xem 26 video nâng cao →" (L8) -21 an nut chan doan trung trong the Am yeu (V1); theo tien le cua file, moc moi de khoa do dai. */ luyenAmSub0: 3477, /* SUA v122 (09/11/2026): 3349->2977 (-372) do bo mo ta khoa tuan tu o ban do 44 am + sua mo ta muc Da bo qua — bo co y theo lenh Bui (mo het 44 am); theo tien le cua file, moc moi de khoa do dai. SUA v119b (09/11/2026): 2838->3349 (+511) do them muc "Am yeu cua toi" (ELSA muc 2) vao khu phat am — them co y theo lenh Bui; theo tien le cua file, man nay chuyen tu GIAM sang GON voi moc moi de khoa do dai. */ detailAm: 431, shadowQuiz: 342, /* SUA 31/10 dot UI-FIX diem 4: 2589->2704 do doi nhan 'Xem them' thanh nhan rieng trong man tong quan (chi doi nhan, khong them noi dung); SUA 05/11 v76: 2704->2840 (pin da lech tu v75 do 2848; v76 bo 8 ky tu "Vi tri: " o dong vi tri -> 2840); SUA 06/11 v94: 2840->2838 (-14 go nhan "Tiến độ chương" o bai phat am theo luat 1 thanh + 12 them tieu de cot "Tham khảo") */
  banDo44: 1925, tongKetSub5: 2671, pronAnh: 234, pronTrung: 234,
  panelLuyenAm: 266, pinyinLyThuyet: 1531, /* SUA v120 (09/11/2026): 273->248 (-25) do BO dong "Bỏ qua không tính là đạt." o panel the tu — dong nay chi con nghia khi co nut Bo qua, nut da bo han theo lenh Bui 12:09 09/11; theo tien le cua file, moc moi de khoa do dai. SUA 01/11 dot noi-dung-giai-tri diem 1d: 665->1531 do nhung them 4 video pinyin (pairs/sandhi/bu/song) vao bai tones, theo tien le cua file man nay chuyen tu GIAM sang GON voi moc moi de khoa do dai */
  /* SUA v93 (06/11/2026): panel ket qua them khoi verdict ELSA 2 dong (loi theo
     tung am + huong dan dat luoi/ha mieng) theo lenh Bui — panelTheAnh 100->273,
     panelLuyenAm 100->266; theo tien le cua file, chuyen sang GON voi moc moi. */
  /* 28/10/2026 (fix audit): +1 ký tự do đổi "Chặng" -> "Chương" ở nhánh tiếng Anh
     của dòng Vị trí — test này mở bài pinyin mà không chuyển track nên rơi vào
     nhánh Anh (mặc định track "en"); không phải phình chữ. */
  pinyinQuizSai: 333, /* SUA v288 Đ1 S1-C2 (09/12/2026): 332->333 (+1: dong Vi tri "Chuong 1 · 0/7 buoc da xong" thanh "0/18" — thong nhat mau so Chuong 1 = 18; theo tien le cua file, moc moi de khoa do dai). */ /* SUA 29/11 v267 WB T16: 418->332 (-86: cung hop sidebar "TIẾN TRÌNH CỦA BẠN" nhu tren; SUA v213 (17/11/2026): 419->418 (-1: dong Vi tri "Chương 1 · 0/17 bước đã xong" thanh "0/7" — Tien do chang theo dinh nghia moi scope89 = 7 buoc hoc; theo tien le cua file, moc moi de khoa do dai. SUA v170 (13/11/2026): 418->419 (+1: "0/7" -> "0/17" (N2); moc moi. */ pinyinTongKet: 718 /* SUA v288 Đ1 S1-C2 (09/12/2026): 717->718 (+1: dong Vi tri "0/7"->"0/18"; moc moi). */ /* SUA 29/11 v267 WB T16: 807->717 (-87: hop sidebar nhu tren, "10 XP" dai hon "0 XP" 1 ky tu; SUA v215 (5d) (17/11/2026): 570->804 (+234: man tong ket them ghi chu do kho chung DiffAdj_noteHTML — nhan nac + verdict + 2 nut chinh tay ±1 + dong giai thich khong khoa/khong doi diem; dung thiet ke (5d), moc moi de khoa do dai. SUA v213 (17/11/2026): 571->570 (-1: cung dong Vi tri "0/17"->"0/7" nhu tren; moc moi. SUA v170 (13/11/2026): 566->571 (+5: +1 "0/7"->"0/17" (N2) +4 "2812"->"Rồng Lửa" (L1); moc moi. */ /* SUA 31/10 dot UI-FIX diem 4: 388->403 do doi nhan 'Xem them' thanh 'Xem quy tac cau lap lai' trong tong ket (chi doi nhan); SUA 05/11 v76: 284->406, 403->526 (pin da lech tu v75 do 414/534; v76 bo 8 ky tu "Vi tri: "); SUA 06/11 v94: 406->418, 526->538 (+12 tieu de cot "Tham khảo" o cot tham khao); SUA v137 M5: 538->566 (+28: the Buoc tiep theo gio goi ten buoc rules "Quy tắc viết pinyin hay nhầm" (28 ky tu) thay cho finals "Vận mẫu cơ bản" (14 ky tu), x 2 lan nhac ten) */, slotGuong: 166, /* SUA v213 (17/11/2026): 169->166 (-3: slot guong "soi quỹ đạo miệng" thanh "soi miệng mình" — bo thuat ngu "quỹ đạo" theo thiet ke v213; theo tien le cua file, moc moi de khoa do dai. SUA v124 (10/11/2026): 128->169 do slot guong doi sang loi chi-nhin "Đang mở camera để soi quỹ đạo miệng — chỉ nhìn, không ghi âm, không chấm điểm." — doi co y theo thiet ke guong chi-camera; theo tien le cua file, moc moi de khoa do dai. Panel "Dang ghi" + panel ket qua 2 diem cu (dangGhi/panelTheAnh) da GO han o v124 — khong con moc. */
};
function report(name, before, after) {
  console.log("DO " + name + ": truoc=" + before + " sau=" + after + " giam=" + (before - after));
  check("GIAM-" + name, after < before, "truoc=" + before + " sau=" + after);
}
function reportSame(name, before, after) {
  console.log("DO " + name + ": truoc=" + before + " sau=" + after + " (da gon, giu nguyen)");
  check("GON-" + name, after === before, "truoc=" + before + " sau=" + after);
}
async function main() {
  console.log("\n== 1: tong quan 44 am ==");
  {
    const w = loadWindow(); openPron(w);
    const after = appVis(w).length;
    reportSame("tong-quan-44-am", BEFORE.tongQuan44, after); /* v119b: muc "Am yeu cua toi" them co y — khoa do dai o 3349, tang nua la phinh chu. */
    const t = appVis(w);
    check("GIU-am/diem: co 44 am + nut Xem theo dot kho + nut kiem tra dau vao", t.includes("Đã học xong 0 trên 44 âm") || t.includes("trên 44 âm") || t.includes("Đã học xong 0 trên 43 âm") || t.includes("trên 43 âm"), t.slice(0, 200)); /* SUA 30/12 v330 PR-SYS INF-07: chap nhan ca 2 khung (Anh 44 / My 43) */
    check("GIU-nut: co Lam kiem tra dau vao + Xem theo dot kho", !!w.document.querySelector("#phEntryBtn") && !!w.document.querySelector("#phViewWave"));
    // Mo details: ghi chu dot kho + uoc luong hien du.
    [...w.document.querySelectorAll("#app details")].forEach((d) => { d.open = true; });
    const opened = appVis(w);
    check("MO-Xem them tong quan: ghi chu dot kho giu tai cho, uoc luong + do mo ham da het tro ve Ghi chu (v106)", opened.includes("tiếng Việt có âm gần giống") && !opened.includes("xem cách tính trong Cài đặt → Ghi chú") && !opened.includes("xem trong Cài đặt → Ghi chú") && !opened.includes("không tính đạt chuẩn") && !opened.includes("do trang tự gán, tương đối"), opened.slice(0, 300));
  }
  console.log("\n== 2: bai luyen am m, buoc 1 ==");
  {
    const w = loadWindow(); openPron(w); openSound(w, "m");
    report("luyen-am-sub0", BEFORE.luyenAmSub0, appVis(w).length);
    report("khoi-Cach-doc-am", BEFORE.detailAm, visSel(w, "[data-ph-detail]").length);
    report("ban-do-44-am", BEFORE.banDo44, visSel(w, "#phMap").length);
    report("quiz-shadowing", BEFORE.shadowQuiz, visSel(w, "#phShadowQuiz").length);
    /* SUA 11/12 v294: bai am 7 man — sub0 neo, sub1 video, sub2 khau hinh <=3 dong + nhan dien. */
    const t = appVis(w);
    check("GIU-am/vidu/mo ta (SUA 11/12 v294): sub0 neo /m/ + man, chua video/mo ta dai", t.includes("/m/") && t.includes("man") && t.includes("Neo âm") && !w.document.querySelector("#phSegFrame"), t.slice(0, 300));
    w.eval("curLesson.sub = 1; render();");
    const t1 = appVis(w);
    check("GIU-video dung am o sub1 (SUA 11/12 v294: man video chi xem)", !!w.document.querySelector("#phSegFrame") && t1.includes("Video dạy âm /m/") && t1.includes("Dan Hauer"));
    w.eval("curLesson.sub = 2; render();");
    const t2 = appVis(w);
    check("GIU-khau hinh o sub2 (SUA 12/12 v295: pin cu doi chu Nhin mieng khong co tren man sub2 ca o baseline v294, doi sang tieu de Khau hinh that; SUA 11/12 v294): mo ta ngan + Khau hinh + nut Nghe neo", t2.includes("Hai môi mím lại") && t2.includes("Khẩu hình âm /m/") && !!w.document.querySelector("#phHearEx"), t2.slice(0, 300));
    check("CO-details trong khoi Cach-doc-am (SUA 11/12 v294: khoi details cu da bo, khau hinh gon <=3 dong o sub2)", !w.document.querySelector("[data-ph-detail] details"));
    check("KHONG-hover-duy-nhat: khong co CSS mo guide-more bang hover", !htmlSrc.includes(".guide-more:hover") && !htmlSrc.includes("details:hover"));
  }
  console.log("\n== 3: kiem tra + thuoc (SUA 11/12 v294: sub6) ==");
  {
    const w = loadWindow(); openPron(w); openSound(w, "m"); w.eval("curLesson.sub = 6; render();");
    const t = appVis(w);
    check("GIU-kiem tra 3 cau + bo qua o sub6, khong details tu danh gia mau cu", t.includes("Câu kiểm tra 1/3") && t.includes("Câu kiểm tra 3/3") && t.includes("Bỏ qua âm này") && ![...w.document.querySelectorAll("#app details")].some((d) => (d.querySelector("summary") || {}).textContent.includes("tự đánh giá")), t.slice(0, 300));
    check("GIU-nut Am sau o man kiem tra", !!w.document.querySelector("#phNextSound2"));
  }
  console.log("\n== 4: cot phat am the tu Anh + Trung ==");
  {
    const w = loadWindow(); w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    report("cot-phat-am-the-Anh", BEFORE.pronAnh, visSel(w, ".vocab-pron").length);
    const word = (w.document.querySelector("#cardBig") || {}).textContent;
    check("GIU-the-Anh: video ban dia dung tu + nut Xem nguoi ban dia noi", !!w.document.querySelector("#ygBox") && w.document.querySelector("#ygBox").dataset.nativeWord === word && !!w.document.querySelector("#ygLoadBtn"));
    check("GIU-the-Anh: tu + IPA van hien o cot trai", (visSel(w, ".vocab-main") || "").includes(word));
    const det = w.document.querySelector(".vocab-pron details");
    check("CO-details Xem them trong khung video ban dia da het (v106: het tro ve Nguon)", !det);
    check("MO-khung video ban dia sach: het tro ve Nguon + het che do han che (v106)", !visSel(w, ".vocab-pron").includes("Nguồn video: xem trong Cài đặt → Nguồn nội dung") && !visSel(w, ".vocab-pron").includes("chế độ hạn chế đã bật"));
    // v124: buoc 4 chi con TANG 1 (SR nhi phan, chi mic) — khong con trang
    // thai "Dang ghi", khong con panel ket qua 2 diem 70/100 + 90%, khong
    // tu sang buoc go. Nut Phat am (#btnPronounce) chi la guong (chi camera).
    // (a) Trang thai dau buoc 4: nut Doc to + cau mac dinh, chua "Da doc ✓",
    // chua nut Tiep tuc, khong chu "Dang ghi" / diem %.
    await toStep4En(w);
    const res0 = visSel(w, "#enT1Res");
    check("GIU-buoc4-tang1: co nut Doc to (chi mic) + cau mac dinh, chua 'Đã đọc ✓', chua nut Tiep tuc, khong 'Dang ghi'", !!w.document.querySelector("#enT1Rec") && res0.includes("máy chấm từng âm (máy ước lượng); chưa có mục chấm thì dùng cách nghe ra đúng từ") /* SUA 11/12 v293: cau mac dinh buoc 4 doi theo cham tung am */ && !res0.includes("%") && !appVis(w).includes("Đã đọc ✓") && !w.document.querySelector("#vocabPronNext") && !appVis(w).includes("Đang ghi — đọc to từ"), res0);
    // (b) Doc sai -> verdict nhi phan (co tu nghe duoc), khong %, van o
    // buoc 4, co nut Tiep tuc; wordPron {ai:0, sym, word} duoc luu.
    w.__srTx = "zzzqqq";
    click(w, "#enT1Rec"); await tick(150);
    const resWrong = visSel(w, "#enT1Res");
    check("GIU-doc-sai: '✗ Máy chưa nghe ra từ' + tu nghe duoc, khong %, van o buoc 4, co nut Tiep tuc", resWrong.includes("✗ Máy chưa nghe ra từ") && resWrong.includes("zzzqqq") && !resWrong.includes("%") && !w.document.querySelector("#vocabTypeInp") && !!w.document.querySelector("#vocabPronNext"), resWrong);
    check("GIU-doc-sai-luu: wordPron {ai:0, sym, word} (gom Am yeu)", w.eval("(function(){ var wp = state.wordPron || {}; for (var k in wp) if (wp[k] && wp[k].word === " + JSON.stringify(word) + " && wp[k].ai === 0 && wp[k].sym === '') /* SUA 11/12 v294: SR khong suy am sai */ return true; return false; })()") === true);
    const barSkip = [...w.document.querySelectorAll("#bottombar [data-bar-result]")].find((b) => (b.textContent || "").includes("Bỏ qua thẻ này"));
    check("BO-nut Bo qua the nay (v120: bo han ca the lan thanh duoi — duong di tiep la 'Tiếp tục →' trong the)", !barSkip && ![...w.document.querySelectorAll("button")].some((b) => (b.textContent || "").trim() === "Bỏ qua thẻ này") && !!w.document.querySelector("#vocabPronNext"));
    check("GIU-chua qua the khi doc sai (khong tu sang buoc go)", (w.eval("state.pos['vocab:0']") || 0) === 0 && !w.document.querySelector("#vocabTypeInp"));
    // (c) Bam Tiep tuc moi sang buoc go (khong tu sang).
    click(w, "#vocabPronNext"); await tick(60);
    check("GIU-bam-Tiep-tuc: sang buoc 5 (go)", !!w.document.querySelector("#vocabTypeInp"));
  }
  {
    // (d) Cua so moi: guong rieng + doc dung.
    const w = loadWindow(); w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    await toStep4En(w);
    const word2 = (w.document.querySelector("#cardBig") || {}).textContent;
    await tick(150);
    check("GIU-guong-rieng (SUA 11/12 v294: guong thuong truc the tu da bo, chi o man cum/cau bai am): the tu khong nut guong, khong nut Tiep tuc truoc khi doc", !w.document.querySelector("#btnPronounce") && !w.document.querySelector("#vocabPronNext") && !appVis(w).includes("Đã đọc ✓"));
    w.__srTx = word2;
    click(w, "#enT1Rec"); await tick(150);
    const resOk = visSel(w, "#enT1Res");
    check("GIU-doc-dung: '✓ Máy nghe ra đúng từ' + ten tu, khong %, co 'Đã đọc ✓' + nut Tiep tuc, chua sang buoc go", resOk.includes("✓ Máy nghe ra đúng từ") && resOk.includes(word2) && !resOk.includes("%") && appVis(w).includes("Đã đọc ✓") && !!w.document.querySelector("#vocabPronNext") && !w.document.querySelector("#vocabTypeInp"), resOk);
    check("GIU-doc-dung-luu: wordPron {ai:100, sym, word}", w.eval("(function(){ var wp = state.wordPron || {}; for (var k in wp) if (wp[k] && wp[k].word === " + JSON.stringify(word2) + " && wp[k].ai === 100 && wp[k].sym === '') return true; return false; })()") === true);
  }
  {
    const w = loadWindow(); w.eval("lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'starter'})");
    report("cot-phat-am-the-Trung", BEFORE.pronTrung, visSel(w, ".vocab-pron").length);
    const han = w.eval("ZH_STARTER.cards[0].han");
    check("GIU-the-Trung: khung video chinese dung chu Han + pinyin o cot trai", w.document.querySelector("#ygBox").dataset.nativeLang === "chinese" && w.document.querySelector("#ygBox").dataset.nativeWord === han && (visSel(w, ".vocab-main") || "").includes(w.eval("ZH_STARTER.cards[0].pinyin")));
    check("GIU-the-Trung (v120): buoc 1 KHONG co nut Soi guong (chi o buoc phat am)", !w.document.querySelector("#zhMirrorBtn"));
    await toStep4Zh(w);
    check("GIU-the-Trung (v120): buoc 4 nut Soi guong + ghi am CO", !!w.document.querySelector("#zhMirrorBtn"));
    // Cau truc top-level the Trung: giu nguyen thu tu loi, them khoi <details> "Them" (D4) giua actions va zhStrokeArea.
    const order = [...w.document.querySelectorAll(".vocab-layout > *")].map((el) => (el.className || "").includes("vocab-main") ? "main" : (el.className || "").includes("vocab-pron") ? "pron" : (el.className || "").includes("vocab-actions") ? "actions" : (el.tagName === "DETAILS" && (el.textContent || "").includes("Thêm")) ? "more" : el.id === "zhStrokeArea" ? "zhStrokeArea" : (el.className || "").includes("vocab-foot") ? "foot" : (el.querySelector && el.querySelector("[data-photoentry]")) ? "photo" : "?");
    check("GIU-top-level the Trung (v120): main,pron,actions,zhStrokeArea (khoi Them + chan the da BO HAN)", JSON.stringify(order) === JSON.stringify(["main", "pron", "actions", "zhStrokeArea"]), JSON.stringify(order));
  }
  {
    const w = loadWindow(); w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    const order = [...w.document.querySelectorAll(".vocab-layout > *")].map((el) => (el.className || "").includes("vocab-main") ? "main" : (el.className || "").includes("vocab-pron") ? "pron" : (el.className || "").includes("vocab-actions") ? "actions" : (el.className || "").includes("vocab-foot") ? "foot" : (el.querySelector && el.querySelector("[data-photoentry]")) ? "photo" : (el.tagName === "DETAILS" && (el.textContent || "").includes("Thêm")) ? "more" : (el.className || "").includes("mr-lib-section") ? "lib" : "?");
    // SUA 02/11 D4 (kiem tra vi tri that trong code): the Anh co 5 con truc tiep main,pron,actions,foot,more; phan video mau (mr-lib-section) nam TRONG khoi "Them", khong con la con truc tiep — assert rieng phan long trong khoi "Them" thay vi doi no o cuoi thu tu truc tiep.
    // v118c: nut 'Chup anh them tu' (data-photoentry) GO HAN khoi the tu, thanh muc lon rieng o G1.
    check("GIU-top-level the Anh (v120): main,pron,actions (chan the + khoi Them da BO HAN)", JSON.stringify(order) === JSON.stringify(["main", "pron", "actions"]), JSON.stringify(order));
    check("CAT-video mau khoi the Anh (v113 B-V10): khong con .mr-lib-section tren the; thu vien chi con tren man phat am (renderPronLesson goi mrLibSectionHTML)", !w.document.querySelector(".vocab-layout .mr-lib-section") && htmlSrc.includes("mrLibSectionHTML()"));
  }
  console.log("\n== 5: panel ket qua luyen am + diem/nguong ==");
  {
    const w = loadWindow(); openPron(w); openSound(w, "m");
    reportSame("slot-guong-tinh", BEFORE.slotGuong, (() => { const h = w.eval("phPracticeSlotHTML('m')"); const d2 = new JSDOM("<div>" + h + "</div>"); return visText(d2.window.document.querySelector("div")).length; })());
    // v122: panel ket qua AI/guomg cu (#phPracticeResult) + dong trang thai
    // (#phPassStatus) da GO khoi bai am; ket qua doc to hien o khoi tang 1
    // (nhi phan, khong % gia). Kiem ham thuan verdict tang 1 thay cho do dai panel.
    const vOk = w.eval("pronTier1VerdictHTML(true, 'man')");
    const vNo = w.eval("pronTier1VerdictHTML(false, 'men')");
    check("GIU-panel luyen am (v122): verdict tang 1 dung la 'Máy nghe ra' + ghi ro chua phai diem tung am, khong % gia", vOk.includes("Máy nghe ra") && vOk.includes("chưa phải điểm từng âm") && !vOk.includes("%"), vOk);
    check("GIU-panel luyen am (v122): verdict tang 1 sai la 'Máy chưa nghe ra' + tu nghe duoc, khong % gia", vNo.includes("Máy chưa nghe ra") && vNo.includes("men") && !vNo.includes("%"), vNo);
    check("GIU-khong con #phPassStatus trong bai am (v122: dong trang thai gia da go)", !w.document.querySelector("#phPassStatus"));
    w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, curLesson.sound, 70, 90)");
    const barSkip = [...w.document.querySelectorAll("#bottombar [data-bar-result]")].find((b) => (b.textContent || "").includes("Bỏ qua âm này"));
    check("GIU-nut Bo qua am nay o thanh duoi (luyen am chua dat)", !!barSkip);
    check("GIU-nguong (v124): chi diem tieng AI quyet dinh — 79/90 khong dat, 80/80 dat, 90/79 DAT (guong khong gat cong: mirror 0 van dat, mirror 100 khong cuu 79)", !w.eval("phPassCheck(79, 90, {}).ok") && w.eval("phPassCheck(80, 80, {}).ok") && w.eval("phPassCheck(90, 79, {}).ok") && w.eval("phPassCheck(90, 0, {}).ok") && !w.eval("phPassCheck(79, 100, {}).ok"));
    check("GIU-chua dat thi am chua thuoc", w.eval("!!state.phDone['m']") === false);
    w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, curLesson.sound, 90, 90)");
    check("GIU-dat 90/90 thi am thuoc + sang am sau", w.eval("!!state.phDone['m']") === true && w.eval("curLesson.sound") !== "m");
  }
  console.log("\n== 6: pinyin track Trung ==");
  {
    const w = loadWindow(); w.eval("state.zhPhDone={initials:true,finals:true}; saveState(); lessonStart = Date.now(); openLesson({type:'zhPh', idx:2}) // SUA v137 M5: buoc tones gio la idx 2; gieo done 2 buoc truoc (khoa tuan tu)");
    /* SUA 02/11 D15 (thay cho GON-pinyin-ly-thuyet cu 1531): gom 5 video thanh 1 video chinh + cac video con lai trong "Xem them" — khong assert do dai cu 1531 nua. */
    const moreDet = [...w.document.querySelectorAll("#app details")].find((d) => (d.querySelector("summary") || {}).textContent.includes("Xem thêm video về thanh điệu"));
    const allIfr = [...w.document.querySelectorAll("#app iframe")];
    const moreIfr = moreDet ? [...moreDet.querySelectorAll("iframe")] : [];
    check("GON-pinyin-ly-thuyet (SUA 02/11 D15): 1 video chinh ngoai 'Xem them' + cac video con lai trong 'Xem them'", !!moreDet && allIfr.length === 5 && moreIfr.length === 4 && (allIfr.length - moreIfr.length) === 1, "iframes=" + allIfr.length + " trong Xem them=" + moreIfr.length);
    /* SUA 13/12 v300 N11: hook chuyen vao TRONG details "Xem quy tac + meo" (dong mac dinh) — mo details roi moi doc text nhin thay. */
    { const det = [...w.document.querySelectorAll("#app details")].find((d) => (d.querySelector("summary") || {}).textContent.includes("Xem quy tắc + mẹo")); if (det) det.open = true; }
    const t = appVis(w);
    check("GIU-pinyin: hook + vi du thanh + nut Vao luyen tap + nut Bo qua", t.includes("sai thanh là sai nghĩa") && t.includes("mā") && !!w.document.querySelector("#zhPhStart") && !!w.document.querySelector("#zhPhSkip"));
    const ifr = w.document.querySelector("#app iframe");
    check("CO-video thanh dieu trong bai (SUA 31/10 dot UI-FIX diem 7: nhung zhPh:tones vao bai, het details tro ve Nguon)", !!ifr && (ifr.src || "").includes("youtube-nocookie") && (ifr.src || "").includes("xUiCa25MsJ0"));
    check("MO-video pinyin: trong bai, khong tro ve Nguon, khong Sap co", !appVis(w).includes("Video lý thuyết: xem nguồn trong Cài đặt → Nguồn nội dung") && !appVis(w).includes("Sắp có — video sẽ gắn ở đây"));
    // SUA 11/12 v294: quiz chu ZH_PH da bo QT-34 — hoc xong buoc thanh dieu sang buoc ke, khong dap an quiz.
    w.eval("document.querySelector('#zhPhStart').click()");
    check("WHY-show pinyin (SUA 11/12 v294: quiz da bo): khong [data-zhq], sang buoc ke", !w.document.querySelector("[data-zhq]") && w.eval("curLesson.idx") === 3);
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
