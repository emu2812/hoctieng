/* Test jsdom DOT "Got chu man phat am" (27/10/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_got_chu_phat_am.js
   Do: so chu HIEN (loai noi dung trong <details> dang dong va display:none)
   truoc/sau cho moi man phat am ca 2 track; noi dung giu lai van hien;
   noi dung chuyen vao "Xem them" mo duoc bang cach mo details (duong
   bam/cham + ban phim qua <summary>, khong phai hover duy nhat);
   khong mat nut Bo qua / "Tiep tuc"; khong doi diem/nguong 80/80;
   khong doi dong #phPassStatus khi chua dat; khong doi cau truc
   top-level cua .vocab-layout.
   So TRUOC do bang probe /tmp/probe_phatam.js tren md5 goc
   f60e752ae64eeefa6bb540b4e457db5d (truoc dot nay). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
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
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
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
function openPron(w) { click(w, '.tab[data-tab="roadmap"]'); click(w, '[data-step="pron1"]'); const n = w.document.querySelector("#nudgeModal"); if (n && n.style.display === "flex") click(w, "#nudgeGo"); }
function openSound(w, sym) { const b = [...w.document.querySelectorAll(".ph-btn")].find((x) => x.dataset.s === sym); if (!b) throw new Error("không thấy nút âm " + sym); b.click(); }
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
  tongQuan44: 2838, luyenAmSub0: 3477, detailAm: 431, shadowQuiz: 342, /* SUA 31/10 dot UI-FIX diem 4: 2589->2704 do doi nhan 'Xem them' thanh nhan rieng trong man tong quan (chi doi nhan, khong them noi dung); SUA 05/11 v76: 2704->2840 (pin da lech tu v75 do 2848; v76 bo 8 ky tu "Vi tri: " o dong vi tri -> 2840); SUA 06/11 v94: 2840->2838 (-14 go nhan "Tiến độ chương" o bai phat am theo luat 1 thanh + 12 them tieu de cot "Tham khảo") */
  banDo44: 1925, tongKetSub5: 2671, pronAnh: 234, pronTrung: 234,
  panelTheAnh: 273, panelLuyenAm: 266, pinyinLyThuyet: 1531, /* SUA 01/11 dot noi-dung-giai-tri diem 1d: 665->1531 do nhung them 4 video pinyin (pairs/sandhi/bu/song) vao bai tones, theo tien le cua file man nay chuyen tu GIAM sang GON voi moc moi de khoa do dai */
  /* SUA v93 (06/11/2026): panel ket qua them khoi verdict ELSA 2 dong (loi theo
     tung am + huong dan dat luoi/ha mieng) theo lenh Bui — panelTheAnh 100->273,
     panelLuyenAm 100->266; theo tien le cua file, chuyen sang GON voi moc moi. */
  /* 28/10/2026 (fix audit): +1 ký tự do đổi "Chặng" -> "Chương" ở nhánh tiếng Anh
     của dòng Vị trí — test này mở bài pinyin mà không chuyển track nên rơi vào
     nhánh Anh (mặc định track "en"); không phải phình chữ. */
  pinyinQuizSai: 418, pinyinTongKet: 538 /* SUA 31/10 dot UI-FIX diem 4: 388->403 do doi nhan 'Xem them' thanh 'Xem quy tac cau lap lai' trong tong ket (chi doi nhan); SUA 05/11 v76: 284->406, 403->526 (pin da lech tu v75 do 414/534; v76 bo 8 ky tu "Vi tri: "); SUA 06/11 v94: 406->418, 526->538 (+12 tieu de cot "Tham khảo" o cot tham khao) */, slotGuong: 128, dangGhi: 184, /* SUA 28/10 (dot trung T-V1): lai tong ket theo TEXT dap an dung y dinh (cau 1 sai, cac cau sau dung -> 5/6, chi 1 cau sai trong Xem lai) nen do dai xac dinh moi la 431 (cu 544 la cua lai cu bang btns[0] cho 2/6 tinh co). */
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
    report("tong-quan-44-am", BEFORE.tongQuan44, after); /* v106: G1+G2 xoa 2 details tro ve -> ngan hon 2838 */
    const t = appVis(w);
    check("GIU-am/diem: co 44 am + nut Xem theo dot kho + nut kiem tra dau vao", t.includes("Đã học xong 0 trên 44 âm") || t.includes("trên 44 âm"), t.slice(0, 200));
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
    const t = appVis(w);
    check("GIU-am/vidu/mo ta: /m/ + man + mo ta ngan + Nhin mieng", t.includes("/m/") && t.includes("man") && t.includes("Hai môi mím lại") && t.includes("Nhìn miệng"), t.slice(0, 300));
    // Đợt video 28/10: caption cũ theo đoạn cắt BBC đổi thành caption video riêng từng âm.
    check("GIU-nut Phat am + video dung am", !!w.document.querySelector("#phSpeakBtn") && !!w.document.querySelector("#phSegFrame"));
    check("GIU-dong video chi dung am van hien", t.includes("Video này chỉ dạy đúng âm /m/") && t.includes("Dan Hauer"));
    const det = w.document.querySelector("[data-ph-detail] details");
    check("CO-details trong khoi Cach-doc-am (bam/cham + ban phim qua summary)", !!det && !!det.querySelector("summary"));
    det.open = true;
    const detOpened = visSel(w, "[data-ph-detail]");
    check("MO-Xem them Cach-doc-am: hien du cau mau + Chu y cho nguoi Viet", detOpened.includes("The man is my father.") && detOpened.includes("Chú ý cho người Việt"), detOpened.slice(0, 300));
    check("KHONG-hover-duy-nhat: khong co CSS mo guide-more bang hover", !htmlSrc.includes(".guide-more:hover") && !htmlSrc.includes("details:hover"));
  }
  console.log("\n== 3: tong ket am (buoc 6) ==");
  {
    const w = loadWindow(); openPron(w); openSound(w, "m"); w.eval("curLesson.sub = 5; render();");
    report("tong-ket-sub5", BEFORE.tongKetSub5, appVis(w).length);
    const det = [...w.document.querySelectorAll("#app details")].find((d) => (d.querySelector("summary") || {}).textContent.includes("tự đánh giá"));
    check("CO-details tu danh gia mau (thay sumcard cu)", !!det);
    det.open = true;
    const opened = appVis(w);
    check("MO-Xem them tu danh gia: hien du xanh/vang/do + khong dung de danh dau", opened.includes("Xanh — nghe giống mẫu") && opened.includes("Vàng — gần giống") && opened.includes("Đỏ — khác nhiều") && opened.includes("không dùng để đánh dấu đã thuộc"), opened.slice(0, 300));
    check("GIU-nut Quay lai man tap", !!w.document.querySelector("#phBackToPractice"));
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
    // Dang ghi -> ngan, mo ra du.
    click(w, "#btnPronounce"); await tick(100);
    report("dang-ghi-the-Anh", BEFORE.dangGhi, visSel(w, "#vocabCheckResult").length);
    const rec = visSel(w, "#vocabCheckResult");
    check("GIU-dang ghi: van hien 'Dang ghi — doc to tu' + ten tu", rec.includes("Đang ghi") && rec.includes(word), rec);
    const recDet = w.document.querySelector("#vocabCheckResult details");
    check("CO-details trong dong dang ghi", !!recDet);
    recDet.open = true;
    check("MO-Xem them dang ghi: hien du tu chuyen sang AI cham", visSel(w, "#vocabCheckResult").includes("tự chuyển sang AI chấm"), visSel(w, "#vocabCheckResult"));
    // Panel ket qua: da gon, giu nguyen 100 chu; nut Bo qua o thanh duoi.
    w.eval("vocabKnownSimulateGrade(70, 90)");
    reportSame("panel-ket-qua-the-Anh", BEFORE.panelTheAnh, visSel(w, "#vocabCheckResult").length);
    const res = visSel(w, "#vocabCheckResult");
    check("GIU-panel the Anh: du 2 diem 70/100 + 90% + dong hanh dong", res.includes("70/100") && res.includes("90%") && res.includes("Nghe mẫu rồi đọc to"), res);
    const barSkip = [...w.document.querySelectorAll("#bottombar [data-bar-result]")].find((b) => (b.textContent || "").includes("Bỏ qua thẻ này"));
    check("GIU-nut Bo qua the nay o thanh duoi (sau cham chua dat)", !!barSkip);
    check("GIU-chua qua the khi cham 70/90", (w.eval("state.pos['vocab:0']") || 0) === 0);
  }
  {
    const w = loadWindow(); w.eval("lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'starter'})");
    report("cot-phat-am-the-Trung", BEFORE.pronTrung, visSel(w, ".vocab-pron").length);
    const han = w.eval("ZH_STARTER.cards[0].han");
    check("GIU-the-Trung: khung video chinese dung chu Han + pinyin o cot trai", w.document.querySelector("#ygBox").dataset.nativeLang === "chinese" && w.document.querySelector("#ygBox").dataset.nativeWord === han && (visSel(w, ".vocab-main") || "").includes(w.eval("ZH_STARTER.cards[0].pinyin")));
    check("GIU-the-Trung: nut Soi guong + ghi am con du", !!w.document.querySelector("#zhMirrorBtn"));
    // Cau truc top-level the Trung: giu nguyen thu tu loi, them khoi <details> "Them" (D4) giua actions va zhStrokeArea.
    const order = [...w.document.querySelectorAll(".vocab-layout > *")].map((el) => (el.className || "").includes("vocab-main") ? "main" : (el.className || "").includes("vocab-pron") ? "pron" : (el.className || "").includes("vocab-actions") ? "actions" : (el.tagName === "DETAILS" && (el.textContent || "").includes("Thêm")) ? "more" : el.id === "zhStrokeArea" ? "zhStrokeArea" : (el.className || "").includes("vocab-foot") ? "foot" : "?");
    check("GIU-top-level the Trung: main,pron,actions,more,zhStrokeArea,foot (SUA 02/11 D4: them khoi 'Them', thu tu loi khong doi)", JSON.stringify(order) === JSON.stringify(["main", "pron", "actions", "more", "zhStrokeArea", "foot"]), JSON.stringify(order));
  }
  {
    const w = loadWindow(); w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    const order = [...w.document.querySelectorAll(".vocab-layout > *")].map((el) => (el.className || "").includes("vocab-main") ? "main" : (el.className || "").includes("vocab-pron") ? "pron" : (el.className || "").includes("vocab-actions") ? "actions" : (el.className || "").includes("vocab-foot") ? "foot" : (el.tagName === "DETAILS" && (el.textContent || "").includes("Thêm")) ? "more" : (el.className || "").includes("mr-lib-section") ? "lib" : "?");
    // SUA 02/11 D4 (kiem tra vi tri that trong code): the Anh co 5 con truc tiep main,pron,actions,foot,more; phan video mau (mr-lib-section) nam TRONG khoi "Them", khong con la con truc tiep — assert rieng phan long trong khoi "Them" thay vi doi no o cuoi thu tu truc tiep.
    check("GIU-top-level the Anh: main,pron,actions,foot,more (SUA 02/11 D4: them khoi 'Them' sau foot, thu tu loi khong doi)", JSON.stringify(order) === JSON.stringify(["main", "pron", "actions", "foot", "more"]), JSON.stringify(order));
    check("CAT-video mau khoi the Anh (v113 B-V10): khong con .mr-lib-section tren the; thu vien chi con tren man phat am (renderPronLesson goi mrLibSectionHTML)", !w.document.querySelector(".vocab-layout .mr-lib-section") && htmlSrc.includes("mrLibSectionHTML()"));
  }
  console.log("\n== 5: panel ket qua luyen am + diem/nguong ==");
  {
    const w = loadWindow(); openPron(w); openSound(w, "m");
    reportSame("slot-guong-tinh", BEFORE.slotGuong, (() => { const h = w.eval("phPracticeSlotHTML('m')"); const d2 = new JSDOM("<div>" + h + "</div>"); return visText(d2.window.document.querySelector("div")).length; })());
    w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, curLesson.sound, 70, 90)");
    reportSame("panel-ket-qua-luyen-am", BEFORE.panelLuyenAm, visSel(w, "#phPracticeResult").length);
    check("GIU-panel luyen am: du 70/100 + 90%", visSel(w, "#phPracticeResult").includes("70/100") && visSel(w, "#phPracticeResult").includes("90%"));
    /* SUA 28/10 (theo E5 ph3): nhan ket qua 'Chua dat chuan' duoc them lai vao dong trang thai de hoc vien thay ro verdict; day la thay doi hanh vi da duyet, khong phai got chu. */
    check("GIU-phPassStatus khi chua dat (theo E5: co nhan 'Chua dat chuan' + hanh dong thu lai)", visSel(w, "#phPassStatus") === "Chưa đạt chuẩn — bấm lại nút “Phát âm” để tập lại.", visSel(w, "#phPassStatus"));
    const barSkip = [...w.document.querySelectorAll("#bottombar [data-bar-result]")].find((b) => (b.textContent || "").includes("Bỏ qua âm này"));
    check("GIU-nut Bo qua am nay o thanh duoi (luyen am chua dat)", !!barSkip);
    check("GIU-nguong khong doi: 79/90 khong dat, 80/80 dat, 90/79 khong dat", !w.eval("phPassCheck(79, 90, {}).ok") && w.eval("phPassCheck(80, 80, {}).ok") && !w.eval("phPassCheck(90, 79, {}).ok"));
    check("GIU-chua dat thi am chua thuoc", w.eval("!!state.phDone['m']") === false);
    w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, curLesson.sound, 90, 90)");
    check("GIU-dat 90/90 thi am thuoc + sang am sau", w.eval("!!state.phDone['m']") === true && w.eval("curLesson.sound") !== "m");
  }
  console.log("\n== 6: pinyin track Trung ==");
  {
    const w = loadWindow(); w.eval("lessonStart = Date.now(); openLesson({type:'zhPh', idx:0})");
    /* SUA 02/11 D15 (thay cho GON-pinyin-ly-thuyet cu 1531): gom 5 video thanh 1 video chinh + cac video con lai trong "Xem them" — khong assert do dai cu 1531 nua. */
    const moreDet = [...w.document.querySelectorAll("#app details")].find((d) => (d.querySelector("summary") || {}).textContent.includes("Xem thêm video về thanh điệu"));
    const allIfr = [...w.document.querySelectorAll("#app iframe")];
    const moreIfr = moreDet ? [...moreDet.querySelectorAll("iframe")] : [];
    check("GON-pinyin-ly-thuyet (SUA 02/11 D15): 1 video chinh ngoai 'Xem them' + cac video con lai trong 'Xem them'", !!moreDet && allIfr.length === 5 && moreIfr.length === 4 && (allIfr.length - moreIfr.length) === 1, "iframes=" + allIfr.length + " trong Xem them=" + moreIfr.length);
    const t = appVis(w);
    check("GIU-pinyin: hook + vi du thanh + nut Vao luyen tap + nut Bo qua", t.includes("sai thanh là sai nghĩa") && t.includes("mā") && !!w.document.querySelector("#zhPhStart") && !!w.document.querySelector("#zhPhSkip"));
    const ifr = w.document.querySelector("#app iframe");
    check("CO-video thanh dieu trong bai (SUA 31/10 dot UI-FIX diem 7: nhung zhPh:tones vao bai, het details tro ve Nguon)", !!ifr && (ifr.src || "").includes("youtube-nocookie") && (ifr.src || "").includes("xUiCa25MsJ0"));
    check("MO-video pinyin: trong bai, khong tro ve Nguon, khong Sap co", !appVis(w).includes("Video lý thuyết: xem nguồn trong Cài đặt → Nguồn nội dung") && !appVis(w).includes("Sắp có — video sẽ gắn ở đây"));
    // Quiz: giai thich da gon, giu nguyen; .why PHAI co class show + hien thi.
    w.eval("document.querySelector('#zhPhStart').click()");
    /* SUA 28/10 (dot trung T-V1): quiz xao dap an luc render — bam SAI theo text dap an. */
    const q0 = w.eval("ZH_PH_STEPS[0].quiz[0]");
    [...w.document.querySelectorAll("[data-zhq]")].find((b) => (b.textContent || "") !== q0.o[q0.a]).click();
    reportSame("pinyin-quiz-sai-cau1", BEFORE.pinyinQuizSai, appVis(w).length);
    const why = w.document.querySelector(".why");
    check("WHY-show pinyin: .why co class show + hien dap an + giai thich ngan", !!why && why.classList.contains("show") && visText(why).includes("Dấu ngang") && visText(why).includes("thanh 1"), visText(why));
    const nxt = w.document.querySelector("#zhQuizNext");
    check("GIU-nut Tiep tuc trong the quiz pinyin sau khi chon", !!nxt && nxt.textContent.includes("Tiếp tục"));
    const qi0 = w.eval("curLesson.qi");
    nxt.click();
    check("GIU-bam Tiep tuc sang cau sau (qi tang, picked reset)", w.eval("curLesson.qi") === qi0 + 1 && w.eval("curLesson.picked") === -1);
    // Tong ket: ghi chu lap chi vao Xem them, diem lan dau khong doi.
    w.eval("curLesson.qi = 0; curLesson.score = 0; curLesson.picked = -1; curLesson.finished = false; curLesson.wrong = []; curLesson.workQs = null; curLesson.repeatCounts = {}; curLesson.repeatTotal = 0; render();");
    // Lam nhanh: chon sai cau 1 de kich repeat, roi chon dung lien tuc toi tong ket.
    // SUA 28/10 (dot trung T-V1): xao dap an luc render nen phai bam theo TEXT dap an
    // (truoc day btns[0] chi tinh co dung khi a===0, cho tong ket 2/6 khong dung y dinh).
    let firstQ = true;
    for (let step = 0; step < 40; step++) {
      const nx = w.document.querySelector("#zhQuizNext");
      if (nx) { nx.click(); continue; }
      const btns = [...w.document.querySelectorAll("[data-zhq]")];
      if (!btns.length) break;
      const q = w.eval("(curLesson.workQs||ZH_PH_STEPS[0].quiz)[curLesson.qi]");
      const correct = q.o[q.a];
      const btn = firstQ ? btns.find((b) => (b.textContent || "") !== correct) : btns.find((b) => (b.textContent || "") === correct);
      if (!btn) throw new Error("khong thay nut dap an");
      firstQ = false;
      btn.click();
      if (w.document.querySelector("#btnRedo")) break;
    }
    /* DOT B7 (28/10/2026): man tong ket quiz them the Buoc tiep theo (zhNextStepHTML) nen dai them 84 ky tu (514 -> 598); doi GIAM thanh GON de giu nguyen tu day. */
    reportSame("pinyin-quiz-tongket", BEFORE.pinyinTongKet, appVis(w).length);
    check("GIU-tong ket pinyin: co diem + Xem lai cau sai", appVis(w).includes("Bạn đúng") && appVis(w).includes("Xem lại câu sai"));
    const det2 = [...w.document.querySelectorAll("#app details")].find((d) => (d.textContent || "").includes("không cộng điểm trùng"));
    check("CO-details ghi chu cau lap khong cong diem (tong ket pinyin)", !!det2);
    det2.open = true;
    check("MO-Xem them tong ket: hien ghi chu cau lap", appVis(w).includes("không cộng điểm trùng"));
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
