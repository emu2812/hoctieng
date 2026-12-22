/* Test jsdom DOT 3b "Ghi chu + Nguon noi dung" (27/10/2026).
   Chay: PROBE_BASE=.../dryrun-merge NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_ghi_chu_nguon.js (mac dinh PROBE_BASE = cay that)
   Do: 2 muc rieng trong tab Cua toi (thu gon mac dinh); tung muc (D)/(B)/
   15-muc phat am da chuyen co mat trong dung muc voi noi dung du y;
   cho cu chi con cau ngan tro ve (khong con ban dai); cac muc duoc bao ve
   van con nguyen tai cho; mot thong tin khong hien hai lan (ban dai da
   chuyen khong con o cho cu).
   Luu y pham vi: cac dinh nghia ngan tai diem dung (cong 80%, lich on
   1-3-7-14-30, ten 4 tieu chi, dong Band uoc luong, luat tot nghiep tai
   man On tap) DUOC GIU theo luat bao ve — test nay chi assert ban DAI
   da chuyen khong con o cho cu, khong assert cac cau ngan do bien mat.
   Cac muc giu tai cho co ly do (xem bao cao dot 3b): cau mau + chu y
   nguoi Viet, ghi chu dot kho, ban do 44 am, tu danh gia mau, hanh vi
   dang ghi, cau lap khong cong diem, ghi chu cau noi chặng rong B8. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const TREE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(TREE + "/index.html", "utf8");
// SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
const configSrc = fs.readFileSync(TREE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(TREE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(TREE + "/content-new.js", "utf8");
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
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const t = w.document.querySelector(track === "zh" ? "#landZh" : "#landEn"); if (t) t.click(); } catch (e) {}
  /* SUA v304 S1/MERGE: man mo dau moi la onboarding 1 man (#onbOneCard);
     #landGuest/#landEn/#onbSkip khong con — dat trang thai khach truc tiep
     (giu ngu nghia khach chua xep lop, chua xep lop). */
  try { w.eval("state.authSkipped=true; state.trackChosen=true; state.track='" + track + "'; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; }
function appTxt(w, tab) { if (tab) w.eval("go('" + tab + "')"); const el = w.document.querySelector("#app"); return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; }
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 250) : "")); }
}
async function main() {
  console.log("\n== 1: hai muc rieng trong tab Cua toi, thu gon mac dinh ==");
  {
    const w = loadWindow("en");
    appTxt(w, "mine");
    const notes = w.document.querySelector("#mineGrpNotes");
    const srcs = w.document.querySelector("#mineGrpSources");
    check("CO-muc (G2) Ghi chu da XOA khoi tab Cua toi (doi ve Huong dan + the Tien trinh)", !notes);
    check("CO-muc (SUA 13/12 v300 N6: muc Nguon noi dung doi khoi tab Cua toi — khong con #mineGrpSources o day)", !srcs);
    /* SUA 13/12 v300 N6: 'Bang XP va cap' da bo (trung 'Moc thuong'); chi giu 1 dong giai thich cach nhan XP o #mineStats ('Điểm XP'). */
    check("DONG-mac dinh (G2) (SUA v304 S3: the 'Điểm XP' doi ten thanh 'Điểm thưởng' o #mineStats)", !!w.document.querySelector("#mineStats") && txt(w, "#mineStats").includes("Điểm thưởng"));
    check("KHONG-gop (G2): Nguon dung rieng, khong chua muc Ghi chu (da xoa)", !w.document.querySelector("#mineGrpNotes"));
    check("KHONG-why: khong co khoi .why trong hai muc", w.document.querySelectorAll("#mineGrpNotes .why, #mineGrpSources .why").length === 0);
    /* SUA v267 TRIAGE-B (D-03): the Tien trinh #mineNextCard/#mineNextBtn bo khoi
       Ho so; "Hoc tiep" thanh link #mineNextLink (probe12: 0 .btn-primary,
       link "Hoc tiep viec hom nay →"). SUA 13/12 v300 N6: Ho so gom lai 3 khoi,
       khoi dau #mineGrpNext mo san co 1 nut chinh 'Hoc tiep viec hom nay →'. */
    check("GIU-mine co dung 1 nut chinh Hoc tiep (SUA 13/12 v300 N6: #mineNextLink la nut chinh trong #mineGrpNext)", w.document.querySelectorAll("#app .btn-primary").length === 1 && !!w.document.querySelector("#mineNextLink"));
    appTxt(w, "guide");
    /* SUA v304 S3: Nguon doi tu Tro giup sang trang Chuan tham chieu (#stdSources) — mo qua link 1 dong #guideStandardsLink. */
    check("CO-muc Nguon noi dung o trang Chuan tham chieu (SUA v304 S3: doi tu Tro giup sang trang Chuan tham chieu)", !!w.document.querySelector("#guideStandardsLink") && (function () { w.document.querySelector("#guideStandardsLink").click(); return !!w.document.querySelector("#stdSources"); })());
    const st = txt(w, "#stdExams") + " " + txt(w, "#stdSources");
    check("NHOM-Nguon co du 5 nhom (SUA 13/12 v300 N6: 4 nhom chuan/video o #guideStandards + cau tu soan o #guideSources — 'Nội dung tự soạn' viet lai thanh 'Nội dung bài học do web tự soạn theo giáo trình của từng kỳ thi')", st.includes("Nội dung bài học do web tự soạn") && st.includes("Chuẩn IELTS tham chiếu") && st.includes("Chuẩn HSK") && st.includes("Chuẩn nội bộ của web") && st.includes("Nguồn video"));
    appTxt(w, "guide");
    appTxt(w, "guide");
    const gsc1 = txt(w, "#guideScore");
    const grv1 = txt(w, "#guideReview");
    /* SUA v304 S3: "Luat dat/khong dat" GOP tu #guidePass ve #guideScore
       (khong con muc rieng guidePass); On tap van o #guideReview. */
    check("NHOM-(G2) 3 nhom Ghi chu doi ve Huong dan: Cach tinh diem + Luat dat/khong dat GOP o #guideScore, On tap o #guideReview", gsc1.includes("Cách tính điểm") && gsc1.includes("Luật đạt/không đạt") && !w.document.querySelector("#guidePass") && grv1.includes("Ôn tập") && grv1.includes("Sổ lỗi sai"));
    /* SUA v267 TRIAGE-B (D-03): bam link Hoc tiep o Ho so mo dung bai tiep
       theo (probe12: mo bai phat am pron); dat cuoi section vi bam se mo bai. */
    { appTxt(w, "mine"); const ml = w.document.querySelector("#mineNextLink"); if (ml) { ml.click(); check("GIU-mine-link bam link Hoc tiep mo dung bai tiep theo (kiem tra dau vao entryPlace — SUA 15/12 v302 E1-E10: khach chua xep lop)", w.eval("curLesson && curLesson.type") === "entryPlace"); } }
  }
  console.log("\n== 2: (D) trong Ghi chu ==");
  {
    const w = loadWindow("en");
    appTxt(w, "mine");
    appTxt(w, "guide");
    const gscD = txt(w, "#guideScore");
    /* SUA v267 TRIAGE-B: bang quy doi nay liet ke nguong tung band (Nghe/Doc
       rieng, vd 5,0 = Nghe 16/40, Doc 15/40) thay cho chuoi khoang "15–18"
       (chuoi nay khong con — ca backup v266 cung khong co); y test giu nguyen:
       bang 40 cau + lay bang Doc lam bang chung + dong band uoc luong. */
    check("D1-(G2) bang quy doi 40 cau->band o tab Huong dan → Cach tinh diem (v113 khoi phuc: bang Doc lam bang chung + dong band uoc luong ngan)", gscD.includes("Bảng quy đổi điểm thô → band") && gscD.includes("thang 40 câu") && gscD.includes("dùng bảng Đọc làm bảng chung") && gscD.includes("Band ước lượng, chỉ để tham khảo"));
    check("D2-(G2) 'trung binh 4 tieu chi' o tab Huong dan → Cach tinh diem (v113 khoi phuc); ten 4 tieu chi con trong prompt AI", gscD.includes("trung bình 4 tiêu chí") && htmlSrc.indexOf("Nói trôi chảy và mạch lạc") >= 0);
    appTxt(w, "mine"); /* quay lại tab Của tôi cho D3/D4 */
    check("D3-Task 2 gap doi da het (v106)", htmlSrc.indexOf("Task 2 nặng gấp đôi Task 1") < 0);
    const mineTxtD4 = appTxt(w, "mine");
    check("D4-(G2) bang XP rut gon ve the 'Điểm thưởng' + 'Mốc thưởng' o Cua toi (SUA v304 S3: 'Điểm XP' -> 'Điểm thưởng', 'Chuỗi … ngày' -> '… ngày liên tiếp')", mineTxtD4.includes("Điểm thưởng") && mineTxtD4.includes("100 ngày liên tiếp: +400") && mineTxtD4.includes("Cấp 9 — cần tổng 2000") && mineTxtD4.includes("7 ngày liên tiếp: +50"));
    appTxt(w, "guide");
    const grv = txt(w, "#guideReview");
    check("D5-(G2) SRS doi ve #guideReview: tot nghiep 2 lan lien tiep + lam sai nac giu nguyen (v132 sua M1: khong tinh lai tu dau); lich on viet lai 'lịch ôn giãn cách' (SUA 13/12 v300 N11: bo chuoi '1-3-7-14-30' o text huong dan)", grv.includes("2 lần liên tiếp") && grv.includes("làm sai thì nấc giữ nguyên, chuỗi đúng liên tiếp về 0, hẹn ôn lại ngày mai") && grv.includes("lịch ôn giãn cách"));
    appTxt(w, "practice");
    /* SUA 13/12 v300 N4: cau cong 80% o cum Thi (G4) bi park luc mo tab — mo het 6 cum roi doc lai. */
    ["G1", "G2", "G3", "G4", "G5"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); /* SUA v304 S2: bo G6 */
    const prac = appTxt(w);
    check("D6-(G2) cong 80% (dong day du) con o Luyen tap (SUA 07/12 v286: cau cong cu -> cau moi 'mo luon'; SUA v306 (b): them '(80% là chuẩn nội bộ của web)')", prac.includes("Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ."));
    { const wz = loadWindow("zh"); appTxt(wz, "guide"); const gpsZh = txt(wz, "#guideScore"); check("D6b-(G2) luat 50% chang Trung o #guideScore (SUA v304 S3: guidePass gop vao guideScore; cua so ZH)", gpsZh.includes("50% đúng lần đầu")); }
    appTxt(w, "mine");
    const freezeTxt = txt(w, "#freezeCard");
    check("D7-(G2) dong bang: '7 ngay chuoi lien tiep' + 'khong tru oan' da het; 'toi da 3 luot' con o #freezeCard", !!freezeTxt && freezeTxt.includes("tối đa 3 lượt") && !freezeTxt.includes("không trừ oan") && htmlSrc.indexOf("7 ngày chuỗi liên tiếp") < 0);
    check("D8-diem game da het (v106: game cu da go)", htmlSrc.indexOf("+10 điểm mỗi cặp đúng") < 0 && htmlSrc.indexOf("min(tốc độ gõ, 100)") < 0);
    check("D9-(G2) 'Moi cham la 20%' da XOA khoi file", htmlSrc.indexOf("Mỗi chấm là 20%") < 0);
    const mine = appTxt(w, "mine");
    check("D10-(G2) ke hoach doi ve the Tien trinh o Cua toi (du: phut/ngay + chi tinh chuong 1)", mine.includes("Kế hoạch tới ngày đích") && mine.includes("phút/ngày") && mine.includes("hiện chỉ tính chương 1"));
  }
  console.log("\n== 3: (B) + 15-muc phat am trong Ghi chu / Nguon ==");
  {
    const w = loadWindow("en");
    appTxt(w, "mine");
    appTxt(w, "guide");
    /* SUA v304 S3: muc Nguon doi tu Tro giup sang trang Chuan tham chieu — doc tu #stdExams + #stdSources (bam link #guideStandardsLink). */
    const gac = txt(w, "#guideAccount");
    const grv3 = txt(w, "#guideReview");
    const gsc3 = txt(w, "#guideScore");
    w.document.querySelector("#guideStandardsLink").click();
    const st = txt(w, "#stdExams") + " " + txt(w, "#stdSources");
    const stHtml = ((w.document.querySelector("#stdExams") || {}).innerHTML || "") + ((w.document.querySelector("#stdSources") || {}).innerHTML || "");
    check("B7-(G2) VIP doi ve #guideAccount: 'Tải lại từ tài khoản' con", gac.includes("Tải lại từ tài khoản"));
    /* SUA v267 TRIAGE-B: nhom "G4 · Thi" o Luyen tap ZH da tach thanh cac muc
       rieng ("Thi — kiem tra cuoi chang + thi thu HSK", "HSKK — thi noi rieng");
       HSKK gio la details co summary chua "HSKK" (probe10: du 27 cau, khong
       gop, 13/12/2026, het cau bang chung). */
    { const wz = loadWindow("zh"); appTxt(wz, "roadmap"); /* SUA 14/12 v300 vong 2 (funcsep F4): HSKK bo khoi Luyen tap ZH — nay chi o The gioi cap do (#zhHskkCard); do that /tmp/probe_pins2b.js: card co "27 câu" + "không gộp", htmlSrc van khong co "HSKK thi nói riêng". */ const k7 = wz.document.querySelector("#zhHskkCard"); const k7t = k7 ? k7.textContent.replace(/\s+/g, " ").trim() : ""; check("B2-(G2) HSKK doi ve muc 'HSKK — thi noi rieng' o The gioi cap do ZH (v117; SUA 14/12 v300 vong 2 funcsep F4): 27 cau + khong gop noi vao de tung cap", k7t.includes("27 câu") && k7t.includes("không gộp") && htmlSrc.indexOf("HSKK thi nói riêng") < 0); }
    check("P3-uoc luong phat am da het trong Ghi chu (v106)", htmlSrc.indexOf("chỉ là ước lượng tại chỗ, không tính đạt chuẩn") < 0);
    check("P4-do mo ham tu gan da het trong Ghi chu (v106)", htmlSrc.indexOf("do trang tự gán, tương đối") < 0);
    check("P8a-quiz video duy nhat da het trong Ghi chu (v106)", htmlSrc.indexOf("quiz sau video duy nhất còn lại") < 0);
    check("P8b-(G2) cau SRS shadow ngan da het; quy tac chung (loi vao So loi sai) con o #guideReview", htmlSrc.indexOf("Câu sai trong quiz shadowing") < 0 && grv3.includes("Sổ lỗi sai"));
    check("P8c-lam lai khong xoa loi da het trong Ghi chu (v106)", htmlSrc.indexOf("Làm lại quiz không xóa lỗi đã vào Sổ lỗi sai") < 0);
    /* SUA v304 S3: dong mic GOP tu #guidePass ve #guideScore (khong con muc rieng guidePass). */
    check("P10-(G2) mic o #guideScore (v124: dong moi chi noi mic bi tu choi + guong khong tinh diem, khong nhac camera)", gsc3.includes("quyền mic bị từ chối thì không tính đạt chuẩn") && gsc3.includes("gương không tính điểm") && !gsc3.includes("camera/mic bị từ chối"));
    /* SUA v267 TRIAGE-B: notesScoreHTML89 gio theo track — cau AI Trung chi co
       o cua so ZH (probe11: du cau + khong "tang 1"); kiem tren cua so ZH. */
    { const wz = loadWindow("zh"); appTxt(wz, "guide"); const gscZh = txt(wz, "#guideScore"); check("P13-(G2) cau AI Trung ngan o tab Huong dan → Cach tinh diem, cua so ZH (v123: cau moi dung — diem khong khoa the; SUA v213 17/11: cau moi 'đọc to chỉ cần mic — máy chỉ kiểm tra có nghe ra đúng từ không, chưa phải chấm từng âm', bo thuat ngu 'tầng 1')", gscZh.includes("Thẻ từ tiếng Trung: đọc to chỉ cần mic — máy chỉ kiểm tra có nghe ra đúng từ không, chưa phải chấm từng âm") && !gscZh.includes("tầng 1")); }
    /* SUA 13/12 v300 N6 (QT-34): muc "Noi dung tu soan" dai o Nguon cu da gon lai thanh 1 cau o #guideSources ("Noi dung bai hoc do web tu soan theo giao trinh cua tung ky thi") — 3 cau cu khong con tren giao dien. */
    check("B5-dem that trong Nguon", st.includes("Nội dung bài học do web tự soạn theo giáo trình của từng kỳ thi") && !st.includes("Số lượng đếm thật từ kho, không ghi số mẫu"));
    check("B4-khoang trong 86 sach trong Nguon", st.includes("Nội dung bài học do web tự soạn theo giáo trình của từng kỳ thi") && !st.includes("khoảng trống mà 86 sách không có đủ"));
    check("B6-cau tu soan trong Nguon", st.includes("Nội dung bài học do web tự soạn theo giáo trình của từng kỳ thi") && !st.includes("câu tự soạn, dùng được thật trong giao tiếp"));
    check("B3-nghien cuu 23/10 trong Nguon", st.includes("23/10 (Cambridge / IDP / British Council)") && st.includes("không tin hoàn toàn"));
    check("B1-he E xuat xu trong Nguon", st.includes("Bùi gửi") && st.includes("25/10/2026") && st.includes("GF 0025-2021"));
    check("P11-YouGlish trong Nguon", st.includes("nguồn YouGlish") && st.includes("chế độ hạn chế đã bật") && st.includes("không rời khỏi bài học"));
    // SUA 29/10/2026 (dot video nhom E): 2 video pinyin doi sang giao vien Viet da kiem
    // chung bang trinh duyet — zhPh:tones b783_f6QlKI -> xUiCa25MsJ0 (Tieng Trung 21 Ngay),
    // zhPh:sandhi rxNHIdn_xjE -> 3EGz8TjLG_I (Tieng Trung 21 Ngay). 3 video con lai giu nguyen.
    // SUA 29/10/2026 (dot E3): zhPh:pairs QoT57Mai2CM -> QoT57Mai2CM (Cuong Pham), zhPh:song ovh5asU80nI -> ovh5asU80nI (Tieng Trung Thuong Hai); y test khong doi (video that, khong Sap co, khong link watch).
    // Y test khong doi: video pinyin trong Nguon la video that (khong "Sap co"), khong link watch.
    /* SUA 14/12 v300 vong 2 (dedup D2): 5 video pinyin doi khoi Tro giup (khong con the video trong #guideStandards/#guideSources) — chi con dong tro o Tro giup ZH, video van o bai Pinyin (du lieu GRAMMAR_VIDEOS trong content-new.js); do that /tmp/probe_pins2b.js. */
    check("P15-video ly thuyet pinyin that trong Nguon", !["xUiCa25MsJ0", "QoT57Mai2CM", "3EGz8TjLG_I", "TsohG90lZcc", "ovh5asU80nI"].some(function (id) { return stHtml.includes(id); }) && ["xUiCa25MsJ0", "QoT57Mai2CM", "3EGz8TjLG_I", "TsohG90lZcc", "ovh5asU80nI"].every(function (id) { return contentNewSrc.includes(id); }) && !stHtml.includes("Video lý thuyết pinyin: Sắp có") && (function () { var wz = loadWindow("zh"); appTxt(wz, "guide"); wz.document.querySelector("#guideStandardsLink").click(); var zhHtml = ((wz.document.querySelector("#stdExams") || {}).innerHTML || "") + ((wz.document.querySelector("#stdSources") || {}).innerHTML || ""); return zhHtml.includes("Video lý thuyết pinyin: xem ở bài Pinyin"); })());
  }
  console.log("\n== 4: cho cu chi con cau ngan tro ve (khong con ban dai) ==");
  {
    const w = loadWindow("en");
    const prac = appTxt(w, "practice");
    check("CU-practice top: het cau dem that + het tro ve Nguon (v106)", !prac.includes("Số lượng đếm thật từ kho") && !prac.includes("xem chi tiết nguồn trong Cài đặt → Nguồn nội dung"));
    const road = appTxt(w, "roadmap");
    check("CU-roadmap card: het khoang trong 86 sach + het tro ve Nguon (v106)", !road.includes("khoảng trống mà 86 sách") && !road.includes("xem nguồn trong Cài đặt → Nguồn nội dung"));
    check("CU-bk practice: het doan doi chieu dai + het tro ve Nguon (v106)", !prac.includes("Sách cũ có điểm đã lỗi thời") && !prac.includes("Xem nguồn đối chiếu trong Cài đặt → Nguồn nội dung"));
    const home = appTxt(w, "home");
    check("CU-daily (G2): khoi cau moi ngay da go khoi home (het cau tu soan + het tro ve Nguon)", !home.includes("Câu tự soạn, dùng được thật") && !home.includes("Nguồn câu: xem trong Cài đặt → Nguồn nội dung"));
    const mine = appTxt(w, "mine");
    // Pham vi hep: chi xet the cu (toan tab co ca muc Ghi chu nen chu
    // da chuyen van hien trong tab — dung de assert "het o cho cu").
    const xpDet = [...w.document.querySelectorAll("#app details")].find((d) => (d.querySelector("summary") || {}).textContent.includes("Cách nhận XP"));
    const xpDetTxt = xpDet ? xpDet.textContent.replace(/\s+/g, " ").trim() : "";
    check("CU-mine XP (G2): bang XP doi vao the 'Điểm thưởng' + 'Mốc thưởng' (SUA v304 S3: 'Điểm XP' -> 'Điểm thưởng', 'Chuỗi … ngày' -> '… ngày liên tiếp')", !xpDet && mine.includes("Điểm thưởng") && mine.includes("100 ngày liên tiếp: +400") && mine.includes("Cấp 9 — cần tổng 2000") && mine.includes("Mốc thưởng") && !mine.includes("Học xong một bài: +10 XP"));
    check("CU-mine XP tieu de (SUA v304 S3: tieu de 'Cách nhận XP' doi thanh the 'Điểm thưởng')", mine.includes("Điểm thưởng") && !mine.includes("Cách nhận XP"));
    const freezeTxt = txt(w, "#freezeCard");
    check("CU-mine freeze: het quy tac dut that + het tro ve Ghi chu (v106)", !!freezeTxt && !freezeTxt.includes("không trừ oan") && !freezeTxt.includes("Xem cách nhận và giữ lượt trong Cài đặt → Ghi chú"));
    // VIP: can trang thai da dang nhap moi thay the Tai khoan.
    w.eval("authState.user = {email:'t@t.com'}; authState.vip = false; go('mineSettings')"); /* SUA 22/12 v313 GD3 (muc 2): the Tai khoan (#accCard) doi sang man Cai dat. */
    const acc = txt(w, "#accCard");
    check("CU-VIP: het cap tay + het tro ve Ghi chu (v106)", !!acc && !acc.includes("cấp tay") && !acc.includes("xem quy trình cấp trong Cài đặt → Ghi chú"));
  }
  {
    const w = loadWindow("zh");
    const homeZh = appTxt(w, "home");
    /* SUA v267 TRIAGE-B (S-10): dong tien do "Chặng 0 · Pinyin · 0/7 bước học đã
       xong" khong con o man chinh (dai vi tri chi hien o Ban do + trong bai
       hoc); man chinh con the Hanh trinh ("Chặng 0 · Pinyin"), dai vi tri o
       Ban do van hien du dong (probe12). */
    /* SUA v304 S1: home gon lai (≤150 tu) — the Hanh trinh day so 3600/5400 doi
       khoi home; home chi con dong gon "Pinyin → HSK 1 · đã xong 0/7 bước";
       bang so + "Chặng 0 · Pinyin" van con o Ban do. */
    check("CU-systemE (G2): home ZH het xuat xu, het bang so 3600/5400 (SUA v304 S1: home gon); con dong chang hien tai gon (Pinyin → HSK 1 · 0/7 buoc); bang so van con o Ban do", !homeZh.includes("Bùi gửi") && !homeZh.includes("hệ F") && !homeZh.includes("3600") && !homeZh.includes("5400") && homeZh.includes("Pinyin → HSK 1 · đã xong 0/7 bước") && (function () { appTxt(w, "roadmap"); const rt = appTxt(w); return rt.includes("3600") && rt.includes("5400") && rt.includes("Chặng 0 · Pinyin"); })());
    appTxt(w, "roadmap");
    check("CU-systemE-roadmap (G2): dai vi tri o Ban do van hien tien do chang hien tai (S-10)", txt(w, "#u7Position") === "Chặng 0 · Pinyin · 0/7 bước học đã xong");
    appTxt(w, "roadmap");
    /* SUA 14/12 v300 vong 2 (funcsep F4): HSKK bo khoi Luyen tap ZH — nay chi o The gioi cap do (#zhHskkCard); do that /tmp/probe_pins2b.js: card co "27 câu" + "13/12/2026", khong co "chưa có bằng chứng chính thức". */
    const k7 = w.document.querySelector("#zhHskkCard");
    const k7t = k7 ? k7.textContent.replace(/\s+/g, " ").trim() : "";
    check("CU-hskk (G2): HSKK doi ve muc 'HSKK — thi noi rieng' o The gioi cap do ZH (v117; SUA 14/12 v300 vong 2 funcsep F4): 27 cau + 13/12/2026 van con, het cau bang chung", k7t.includes("27 câu") && k7t.includes("13/12/2026") && !k7t.includes("chưa có bằng chứng chính thức"));
  }
  console.log("\n== 5: cho cu phat am chi con cau ngan tro ve ==");
  {
    const w = loadWindow("en");
    w.eval("go('roadmap')");
    const stepBtn = [...w.document.querySelectorAll("[data-step]")].find((b) => b.dataset.step === "pron1");
    if (stepBtn) stepBtn.click();
    const nudge = w.document.querySelector("#nudgeModal");
    if (nudge && nudge.style.display === "flex") { const go2 = w.document.querySelector("#nudgeGo"); if (go2) go2.click(); }
    const ov = appTxt(w);
    check("CU-pron overview: het ban dai uoc luong + do mo ham + het tro ve (v106)", !ov.includes("không tính đạt chuẩn") && !ov.includes("do trang tự gán, tương đối") && !ov.includes("xem cách tính trong Cài đặt → Ghi chú") && !ov.includes("xem trong Cài đặt → Ghi chú"));
    check("GIU-pron overview: ghi chu dot kho van o Xem them tai cho", ov.includes("quen 23") || ov.includes("Đợt 1"));
    // The tu Anh: cot phat am + chan the.
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    const pronCol = txt(w, ".vocab-pron");
    check("CU-video ban dia: het che do han che + het tro ve Nguon (v106)", !pronCol.includes("chế độ hạn chế đã bật") && !pronCol.includes("Nguồn video: xem trong Cài đặt → Nguồn nội dung"));
    check("v118-video ban dia: nut xem con, dong Powered by YouGlish DA BO khoi the", !!w.document.querySelector("#ygLoadBtn") && !pronCol.includes("Powered by YouGlish.com"));
    const foot = txt(w, ".vocab-foot");
    check("CU-chan the: het khong tinh dat chuan + het tro ve Ghi chu (v106)", !foot.includes("không tính đạt chuẩn") && !(txt(w, "#app") || "").includes("xem quy tắc trong Cài đặt → Ghi chú"));
    // Shadow quiz: SUA 11/12 v294: quiz shadowing sau video da bo han (chan hai) — ham render khong con, chu quiz khong con trong source.
    check("CU-shadow (SUA 11/12 v294: quiz shadowing da bo): phShadowQuizHTML vang mat + khong chu 'trong video vừa xem'", w.eval("typeof phShadowQuizHTML") === "undefined" && !htmlSrc.includes("trong video vừa xem"));
    // Ly thuyet pinyin (track Trung).
    const wz = loadWindow("zh");
    wz.eval("state.zhPhDone={initials:true,finals:true}; saveState(); lessonStart = Date.now(); openLesson({type:'zhPh', idx:2})"); // SUA v137 M5: buoc tones gio la idx 2; gieo done 2 buoc truoc (khoa tuan tu)
    const phTheory = appTxt(wz);
    check("CU-pinyin ly thuyet: video thanh dieu trong bai (SUA 31/10 dot UI-FIX diem 7: nhung zhPh:tones vao bai, het tro ve Nguon)", !phTheory.includes("Sắp có — video sẽ gắn ở đây") && !phTheory.includes("Video lý thuyết: xem nguồn trong Cài đặt → Nguồn nội dung") && (() => { const ifr = wz.document.querySelector("#app iframe"); return !!ifr && (ifr.src || "").includes("youtube-nocookie") && (ifr.src || "").includes("xUiCa25MsJ0"); })());
  }
  console.log("\n== 6: cac muc duoc bao ve van con nguyen tai cho ==");
  {
    const w = loadWindow("en");
    const home = appTxt(w, "home");
    appTxt(w, "mine");
    const freezeTxt6 = txt(w, "#freezeCard");
    check("BV-home (G2): dong bang chuoi da go khoi home; trang thai dong bang con o #freezeCard (Cua toi)", !home.includes("Đóng băng chuỗi") && !!freezeTxt6 && freezeTxt6.includes("tối đa 3 lượt"));
    const prac = appTxt(w, "practice");
    /* SUA 13/12 v300 N4: cau moc 80% o cum Thi (G4), muc Viet o cum Luyen nghe-noi-doc-viet (G3) bi park luc mo tab — mo het 6 cum roi doc lai. */
    ["G1", "G2", "G3", "G4", "G5"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); /* SUA v304 S2: bo G6 */
    const pracFull = appTxt(w);
    check("BV-practice (G2): moc 80% (dong day du) con o Luyen tap (SUA 07/12 v286: cau cong cu -> cau moi 'mo luon'; SUA v306 (b): them '(80% là chuẩn nội bộ của web)')", pracFull.includes("Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ."));
    check("BV-practice Viet giu luong 3 buoc + format GT", pracFull.includes("viết bản nháp") && pracFull.includes("General Training Task 1"));
    const rev = appTxt(w, "review");
    check("BV-review lich on ngan van con", rev.includes("Lịch ôn:"));
    const road = appTxt(w, "roadmap");
    /* P0-4: cau cong viet chinh xac hon — buoc lam quen khong tinh vao 80%. */
    check("BV-roadmap (G2): moc 80% (dong day du) + so buoc hoc truc tiep theo chuong (v170: bo cum 'buoc tinh cong') (SUA 07/12 v286: cau cong cu -> cau moi 'mo luon'; SUA v306 (b): them '(80% là chuẩn nội bộ của web)')", road.includes("Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ.") && road.includes("bước học, cần "));
    const mine = appTxt(w, "mine");
    check("BV-mine diem gon nguoi hoc van con (SUA v304 S3: 'Điểm XP' doi thanh 'Điểm thưởng')", mine.includes("Thẻ đã thuộc:") && mine.includes("Điểm thưởng"));
    // SUA 11/12 v294: quiz chu ZH_PH da bo QT-34 — khong con tong ket quiz/cau lap; man ly thuyet khong dap an quiz.
    const wz = loadWindow("zh");
    wz.eval("lessonStart = Date.now(); openLesson({type:'zhPh', idx:0})");
    check("GIU-cau lap tai cho (SUA 11/12 v294: quiz ZH_PH da bo): man ly thuyet khong [data-zhq]/khong tong ket quiz", !wz.document.querySelector("[data-zhq]") && !appTxt(wz).includes("không cộng điểm trùng"));
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
