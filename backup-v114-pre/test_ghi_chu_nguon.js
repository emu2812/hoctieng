/* Test jsdom DOT 3b "Ghi chu + Nguon noi dung" (27/10/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_ghi_chu_nguon.js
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
function loadWindow(track) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const t = w.document.querySelector(track === "zh" ? "#landZh" : "#landEn"); if (t) t.click(); } catch (e) {}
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
    check("CO-muc Nguon noi dung trong tab Cua toi (details)", !!srcs && srcs.tagName === "DETAILS");
    const xpDet1 = [...w.document.querySelectorAll("#app details")].find((d) => (d.querySelector("summary") || {}).textContent.includes("Cách nhận XP"));
    check("DONG-mac dinh (G2): muc 'Cách nhận XP' co trong #mineStats (nha moi cua bang XP)", !!xpDet1);
    check("DONG-mac dinh: Nguon noi dung dong", !!srcs && !srcs.open && !srcs.hasAttribute("open"));
    check("KHONG-gop (G2): Nguon dung rieng, khong chua muc Ghi chu (da xoa)", !!srcs && !srcs.querySelector("#mineGrpNotes"));
    check("KHONG-why: khong co khoi .why trong hai muc", w.document.querySelectorAll("#mineGrpNotes .why, #mineGrpSources .why").length === 0);
    check("GIU-mine dung 1 nut chinh", w.document.querySelectorAll("#app .btn-primary").length === 1);
    const st = txt(w, "#mineGrpSources");
    check("NHOM-Nguon co du 5 nhom", st.includes("Nội dung tự soạn") && st.includes("Chuẩn IELTS tham chiếu") && st.includes("Chuẩn HSK") && st.includes("Chuẩn nội bộ của web") && st.includes("Nguồn video"));
    appTxt(w, "guide");
    const gsc1 = txt(w, "#guideScore");
    const grv1 = txt(w, "#guideReview");
    check("NHOM-(G2) 3 nhom Ghi chu doi ve Huong dan: Cach tinh diem + Luat dat/khong dat o #guideScore, On tap o #guideReview", gsc1.includes("Cách tính điểm") && gsc1.includes("Luật đạt/không đạt cần biết") && grv1.includes("Ôn tập") && grv1.includes("Sổ lỗi sai"));
  }
  console.log("\n== 2: (D) trong Ghi chu ==");
  {
    const w = loadWindow("en");
    appTxt(w, "mine");
    const st2 = txt(w, "#mineGrpSources");
    appTxt(w, "guide");
    const gscD = txt(w, "#guideScore");
    check("D1-(G2) bang quy doi 40 cau->band o tab Huong dan → Cach tinh diem (v113 khoi phuc: '15–18' + 'bang Doc lam bang chung' + dong band uoc luong ngan)", gscD.includes("15–18") && gscD.includes("dùng bảng Đọc làm bảng chung") && gscD.includes("Band ước lượng, chỉ để tham khảo"));
    check("D2-(G2) 'trung binh 4 tieu chi' o tab Huong dan → Cach tinh diem (v113 khoi phuc); ten 4 tieu chi con trong prompt AI", gscD.includes("trung bình 4 tiêu chí") && htmlSrc.indexOf("Nói trôi chảy và mạch lạc") >= 0);
    appTxt(w, "mine"); /* quay lại tab Của tôi cho D3/D4 (details Cách nhận XP ở #mineStats) */
    check("D3-Task 2 gap doi da het (v106)", htmlSrc.indexOf("Task 2 nặng gấp đôi Task 1") < 0);
    const xpDet = [...w.document.querySelectorAll("#app details")].find((d) => (d.querySelector("summary") || {}).textContent.includes("Cách nhận XP"));
    const xpTxt = xpDet ? xpDet.textContent.replace(/\s+/g, " ").trim() : "";
    check("D4-(G2) bang XP doi ve details 'Cách nhận XP' trong #mineStats (du + moc cap)", xpTxt.includes("Học xong một bài: +10 XP") && xpTxt.includes("Chuỗi 100 ngày: +400 XP") && xpTxt.includes("cấp 9 từ 2000 XP") && xpTxt.includes("700 XP"));
    appTxt(w, "guide");
    const grv = txt(w, "#guideReview");
    check("D5-(G2) SRS doi ve #guideReview: tot nghiep 2 lan lien tiep + lam sai tinh lai tu dau; lich 1-3-7-14-30 o muc Nguon", grv.includes("2 lần liên tiếp") && grv.includes("làm sai thì tính lại từ đầu") && st2.includes("1-3-7-14-30"));
    const prac = appTxt(w, "practice");
    check("D6-(G2) cong 80% (dong day du) con o Luyen tap", prac.includes("Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó."));
    { const wz = loadWindow("zh"); appTxt(wz, "guide"); const gscZh = txt(wz, "#guideScore"); check("D6b-(G2) luat 50% chang Trung doi ve #guideScore (cua so ZH)", gscZh.includes("50% đúng lần đầu")); }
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
    const st = txt(w, "#mineGrpSources");
    const stHtml = (w.document.querySelector("#mineGrpSources") || {}).innerHTML || "";
    appTxt(w, "guide");
    const gac = txt(w, "#guideAccount");
    const grv3 = txt(w, "#guideReview");
    const gsc3 = txt(w, "#guideScore");
    check("B7-(G2) VIP doi ve #guideAccount: 'Tải lại từ tài khoản' con", gac.includes("Tải lại từ tài khoản"));
    { const wz = loadWindow("zh"); appTxt(wz, "practice"); const k7 = [...wz.document.querySelectorAll("#app details")].find((d) => (d.querySelector("summary") || {}).textContent.includes("K7")); const k7t = k7 ? k7.textContent.replace(/\s+/g, " ").trim() : ""; check("B2-(G2) HSKK doi ve K7 Luyen tap ZH: 27 cau + khong gop noi vao de tung cap", k7t.includes("27 câu") && k7t.includes("không gộp") && htmlSrc.indexOf("HSKK thi nói riêng") < 0); }
    check("P3-uoc luong phat am da het trong Ghi chu (v106)", htmlSrc.indexOf("chỉ là ước lượng tại chỗ, không tính đạt chuẩn") < 0);
    check("P4-do mo ham tu gan da het trong Ghi chu (v106)", htmlSrc.indexOf("do trang tự gán, tương đối") < 0);
    check("P8a-quiz video duy nhat da het trong Ghi chu (v106)", htmlSrc.indexOf("quiz sau video duy nhất còn lại") < 0);
    check("P8b-(G2) cau SRS shadow ngan da het; quy tac chung (loi vao So loi sai) con o #guideReview", htmlSrc.indexOf("Câu sai trong quiz shadowing") < 0 && grv3.includes("Sổ lỗi sai"));
    check("P8c-lam lai khong xoa loi da het trong Ghi chu (v106)", htmlSrc.indexOf("Làm lại quiz không xóa lỗi đã vào Sổ lỗi sai") < 0);
    check("P10-(G2) camera/mic doi ve #guideScore", gsc3.includes("camera/mic bị từ chối thì không tính đạt chuẩn"));
    check("P13-(G2) cau AI Trung ngan o tab Huong dan → Cach tinh diem (v113 khoi phuc)", gsc3.includes("Thẻ từ tiếng Trung cần AI chấm"));
    check("B5-dem that trong Nguon", st.includes("Số lượng đếm thật từ kho, không ghi số mẫu"));
    check("B4-khoang trong 86 sach trong Nguon", st.includes("khoảng trống mà 86 sách không có đủ"));
    check("B6-cau tu soan trong Nguon", st.includes("câu tự soạn, dùng được thật trong giao tiếp"));
    check("B3-nghien cuu 23/10 trong Nguon", st.includes("23/10 (Cambridge / IDP / British Council)") && st.includes("không tin hoàn toàn"));
    check("B1-he E xuat xu trong Nguon", st.includes("Bùi gửi") && st.includes("25/10/2026") && st.includes("GF 0025-2021"));
    check("P11-YouGlish trong Nguon", st.includes("nguồn YouGlish") && st.includes("chế độ hạn chế đã bật") && st.includes("không rời khỏi bài học"));
    // SUA 29/10/2026 (dot video nhom E): 2 video pinyin doi sang giao vien Viet da kiem
    // chung bang trinh duyet — zhPh:tones b783_f6QlKI -> xUiCa25MsJ0 (Tieng Trung 21 Ngay),
    // zhPh:sandhi rxNHIdn_xjE -> 3EGz8TjLG_I (Tieng Trung 21 Ngay). 3 video con lai giu nguyen.
    // SUA 29/10/2026 (dot E3): zhPh:pairs QoT57Mai2CM -> QoT57Mai2CM (Cuong Pham), zhPh:song ovh5asU80nI -> ovh5asU80nI (Tieng Trung Thuong Hai); y test khong doi (video that, khong Sap co, khong link watch).
    // Y test khong doi: video pinyin trong Nguon la video that (khong "Sap co"), khong link watch.
    check("P15-video ly thuyet pinyin that trong Nguon", stHtml.includes("xUiCa25MsJ0") && stHtml.includes("QoT57Mai2CM") && stHtml.includes("3EGz8TjLG_I") && stHtml.includes("TsohG90lZcc") && stHtml.includes("ovh5asU80nI") && stHtml.includes("không link ra YouTube") && !stHtml.includes("Video lý thuyết pinyin: Sắp có") && !stHtml.includes("youtube.com/watch"));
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
    check("CU-mine XP (G2): bang XP doi vao details 'Cách nhận XP' (du list, khong con tro ve Ghi chu)", !!xpDet && xpDetTxt.includes("Học xong một bài: +10 XP") && xpDetTxt.includes("cấp 9 từ 2000 XP") && !xpDetTxt.includes("Xem bảng XP đầy đủ"));
    check("CU-mine XP tieu de van con (test cu don_chu_thua)", mine.includes("Cách nhận XP"));
    const freezeTxt = txt(w, "#freezeCard");
    check("CU-mine freeze: het quy tac dut that + het tro ve Ghi chu (v106)", !!freezeTxt && !freezeTxt.includes("không trừ oan") && !freezeTxt.includes("Xem cách nhận và giữ lượt trong Cài đặt → Ghi chú"));
    // VIP: can trang thai da dang nhap moi thay the Tai khoan.
    w.eval("authState.user = {email:'t@t.com'}; authState.vip = false; go('mine')");
    const acc = txt(w, "#accCard");
    check("CU-VIP: het cap tay + het tro ve Ghi chu (v106)", !!acc && !acc.includes("cấp tay") && !acc.includes("xem quy trình cấp trong Cài đặt → Ghi chú"));
  }
  {
    const w = loadWindow("zh");
    const homeZh = appTxt(w, "home");
    check("CU-systemE (G2): home ZH het xuat xu, bang so van con (3600/5400); con tien do chang hien tai", !homeZh.includes("Bùi gửi") && !homeZh.includes("hệ F") && homeZh.includes("3600") && homeZh.includes("5400") && homeZh.includes("0/76 bước học"));
    appTxt(w, "practice");
    const k7 = [...w.document.querySelectorAll("#app details")].find((d) => (d.querySelector("summary") || {}).textContent.includes("K7"));
    const k7t = k7 ? k7.textContent.replace(/\s+/g, " ").trim() : "";
    check("CU-hskk (G2): HSKK doi ve K7 ZH: 27 cau + 13/12/2026 van con, het cau bang chung", k7t.includes("27 câu") && k7t.includes("13/12/2026") && !k7t.includes("chưa có bằng chứng chính thức"));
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
    check("GIU-video ban dia: nut xem + Powered by YouGlish van con", !!w.document.querySelector("#ygLoadBtn") && pronCol.includes("Powered by YouGlish.com"));
    const foot = txt(w, ".vocab-foot");
    check("CU-chan the: het khong tinh dat chuan + het tro ve Ghi chu (v106)", !foot.includes("không tính đạt chuẩn") && !(txt(w, "#app") || "").includes("xem quy tắc trong Cài đặt → Ghi chú"));
    // Shadow quiz: goi truc tiep ham render.
    const intro = w.eval("phShadowQuizHTML({}, 'm')");
    check("CU-shadow intro: het quiz duy nhat + het tro ve (v106)", !intro.includes("quiz sau video duy nhất còn lại") && !intro.includes("xem ghi chú trong Cài đặt → Ghi chú"));
    const fin = w.eval("phShadowQuizHTML({shadow:{sym:'m', started:true, finished:true, firstN:1, wrongList:[0]}}, 'm')");
    check("CU-shadow tong ket: het cau SRS dai + lam lai + het tro ve, cau moi con (v106)", !fin.includes("để ôn lại theo lịch 1-3-7-14-30 ngày") && !fin.includes("Làm lại không xóa lỗi đã vào Sổ lỗi sai") && !fin.includes("xem lịch ôn trong Cài đặt → Ghi chú") && !fin.includes("xem quy tắc lỗi cũ trong Cài đặt → Ghi chú") && fin.includes("Các câu này đã vào Sổ lỗi sai để ôn lại."));
    // Ly thuyet pinyin (track Trung).
    const wz = loadWindow("zh");
    wz.eval("lessonStart = Date.now(); openLesson({type:'zhPh', idx:0})");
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
    check("BV-practice (G2): moc 80% (dong day du) con o Luyen tap", prac.includes("Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó."));
    check("BV-practice Viet giu luong 3 buoc + format GT", prac.includes("viết bản nháp") && prac.includes("General Training Task 1"));
    const rev = appTxt(w, "review");
    check("BV-review lich on ngan van con", rev.includes("Lịch ôn:"));
    const road = appTxt(w, "roadmap");
    /* P0-4: cau cong viet chinh xac hon — buoc lam quen khong tinh vao 80%. */
    check("BV-roadmap (G2): moc 80% (dong day du) + so buoc tinh cong truc tiep theo chuong", road.includes("Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó.") && road.includes("bước tính cổng, cần "));
    const mine = appTxt(w, "mine");
    check("BV-mine diem gon nguoi hoc van con", mine.includes("Thẻ đã thuộc:") && mine.includes("Cách nhận XP"));
    // Cau lap khong cong diem: giu tai cho (ly do: giai thich diem vua hien).
    const wz = loadWindow("zh");
    wz.eval("lessonStart = Date.now(); openLesson({type:'zhPh', idx:0}); document.querySelector('#zhPhStart').click()");
    const a = wz.eval("ZH_PH_STEPS[0].quiz[0].a");
    wz.document.querySelector('[data-zhq="' + (a === 0 ? 1 : 0) + '"]').click();
    const qi0 = wz.eval("curLesson.qi");
    const nx = wz.document.querySelector("#zhQuizNext");
    if (nx) nx.click();
    // Di thang toi tong ket bang cach lam dung lien tuc.
    for (let step = 0; step < 40; step++) {
      const nx2 = wz.document.querySelector("#zhQuizNext");
      if (nx2) { nx2.click(); continue; }
      const btns = wz.document.querySelectorAll("[data-zhq]");
      if (!btns.length) break;
      btns[0].click();
      if (wz.document.querySelector("#btnRedo")) break;
    }
    check("GIU-cau lap tai cho: tong ket co khong cong diem trung", appTxt(wz).includes("không cộng điểm trùng"));
    void qi0;
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
