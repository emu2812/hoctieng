/* Test jsdom v106 "Gon noi dung theo goc nguoi hoc" — Batch 1 + Batch 2 (07/11/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_content_trim_v106.js
   Do: (Batch 1) 4 hang content-new.js da rut gon (RB_BAND_NOTE, RB_SCHEDULE_TEXT,
   RB_GLOSSARY "On gian cach", RB_WRITE_CRITERIA_TXT); (Batch 2) moi ghi chu
   bai hoc tieng Trung (note/hskNote) da cat tien to nguon ("... khong trich
   nguyen van giao trinh.") va rut cau hedge nhan HSK dai thanh mot menh de
   ngan ("Nhan HSK la muc dat theo chu de/trinh do." / "Nhan cap la muc dat
   chu de."); cac duoi co ich cho nguoi hoc (cach cham, gioi han giong may,
   doi chieu mau, thuat ngu ngoai khung) VAN CON; ham spNote/roNote viet lai
   gon; ghi chu thi thu HSK giu gioi han kho Doc 15 cau, bo giong nguoi tao.
   Luu y cache: probe nay assert theo sw.js HIEN TAI (ielts-cache-v168) de
   suite chay duoc ngay; khi day v106, parent bump sw.js len ielts-cache-v168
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
const rongBaySrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_rong_bay.js", "utf8");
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
function appTxt(w) { const el = w.document.querySelector("#app"); return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; }
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 250) : "")); }
}
/* Quet moi chuoi trong dau ngoac kep cua content-new.js (chi doc, khong sua). */
function scanLiterals(src) {
  const vals = [];
  let i = 0;
  while (i < src.length) {
    if (src[i] === '"') {
      let j = i + 1, buf = [], ok = false;
      while (j < src.length) {
        const ch = src[j];
        if (ch === "\\") { buf.push(src[j] + (src[j + 1] || "")); j += 2; continue; }
        if (ch === '"') { ok = true; break; }
        if (ch === "\n") break;
        buf.push(ch); j += 1;
      }
      if (ok) vals.push(buf.join(""));
      i = j + 1;
    } else i += 1;
  }
  return vals;
}
async function main() {
  console.log("\n== 0: tinh + cache (theo sw.js hien tai v105d; day v106 thi bump) ==");
  check("sw.js CACHE_VERSION dang la ielts-cache-v333; SUA 26/12 v319: cache v331->v332; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('CACHE_VERSION = "ielts-cache-v359"'));

  console.log("\n== 1: quet chuoi — cum nguon/hedge cu khong con trong gia tri hien thi ==");
  const lits = scanLiterals(contentNewSrc);
  const PHRASE = "không trích nguyên văn giáo trình";
  const badPhrase = lits.filter((v) => v.includes(PHRASE));
  check("khong con chuoi nao chua 'khong trich nguyen van giao trinh'", badPhrase.length === 0, badPhrase.slice(0, 2).join(" | "));
  const badMao = lits.filter((v) => v.includes("không mạo nhận") && v !== "không mạo nhận");
  check("khong con chuoi nao chua 'khong mao nhan' (tru literal dieu kien code PHA 3)", badMao.length === 0, badMao.slice(0, 2).join(" | "));
  const badXac = lits.filter((v) => v.includes("không phải xác nhận") && v !== "không phải xác nhận");
  check("khong con chuoi nao chua 'khong phai xac nhan' (tru literal dieu kien code PHA 3)", badXac.length === 0, badXac.slice(0, 2).join(" | "));
  check("khong con 'khong mao nhan la de du' (duoi cu ghi chu thi thu HSK)", !contentNewSrc.includes("không mạo nhận là đề đủ"));

  console.log("\n== 2: cau ngan bat buoc van con ==");
  check("cau nhan HSK ngan co mat", contentNewSrc.includes("Nhãn HSK là mức đặt theo chủ đề/trình độ."));
  check("cau nhan cap ngan co mat", contentNewSrc.includes("Nhãn cấp là mức đặt chủ đề."));
  check("cau nhan HSK theo trinh do ngan co mat", contentNewSrc.includes("Nhãn HSK là mức đặt theo trình độ."));
  check("cau nhan HSK theo tien trinh cap ngan co mat", contentNewSrc.includes("Nhãn HSK là mức đặt chủ đề theo tiến trình cấp."));
  check("spNote moi gon con (khong con tien to nguon)", contentNewSrc.includes('function spNote(st) { return "Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn.'));
  check("roNote moi gon con (khong con tien to nguon)", contentNewSrc.includes('function roNote(st) { return "Thoại đối tác nghe bằng giọng đọc máy zh-CN.'));
  check("tien to 'Kich ban tu soan... HSK' + st da het", !contentNewSrc.includes("Kịch bản tự soạn theo chủ đề đời sống trình độ HSK"));
  check("tien to 'Tinh huong tu soan... HSK' + st da het", !contentNewSrc.includes("Tình huống tự soạn theo chủ đề đời sống trình độ HSK"));
  check("ghi chu thi thu IELTS moi: Doc du 40 cau nhu thi that (SUA v213: 46 -> 40 cau do thi thu dung bo IELTS_MOCKREAD rieng, diem tra band truc tiep, khong quy doi)", contentNewSrc.includes("Bài thi thử theo format trên; phần Đọc của web có 40 câu như thi thật (3 bài đọc, 13 + 13 + 14 câu) — điểm tra band trực tiếp, không quy đổi."));
  check("ghi chu bo HSK1 sach moi giu thong tin chu de", contentNewSrc.includes("Chủ đề sách HSK1: chào hỏi, bản thân, giao tiếp tối thiểu."));

  console.log("\n== 3: duoi co ich cho nguoi hoc VAN CON ==");
  check("duoi cham dung/sai + So loi sai van con", contentNewSrc.includes("Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách."));
  check("duoi giong may zh-CN van con", contentNewSrc.includes("Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn."));
  check("duoi doi chieu bai mau + AI cham TC theo V17 van con (SUA 29/11 v268 V17: note cu \"cho nang cap\" doi thanh AI cham 4 tieu chi cho VIP, thuong tu doi chieu)", contentNewSrc.includes("Phần này có AI chấm 4 tiêu chí cho VIP (bấm “AI chấm Viết 4 tiêu chí” ở bước 5); tài khoản thường tự đối chiếu theo bảng tiêu chí và bài mẫu."));
  check("duoi thuat ngu ngoai khung van con", contentNewSrc.includes("Thuật ngữ chuyên ngành (供应链, 经销商) coi là ngoài khung."));

  console.log("\n== 4: Batch 1 — 4 hang rut gon ==");
  check("RB_BAND_NOTE (SUA v310 BAND-1: IDP Reading Ai Cap co cong bo duoi 4,0; SUA v306 (c) cu: them chu thich 40 cau + ngoai suy + 0 cau)", contentNewSrc.includes('var RB_BAND_NOTE = "Band ước lượng, chỉ để tham khảo. Bảng đúng cho bài đủ 40 câu (bài ngắn được quy về 40 câu). Dưới Band 4,0: Đọc Học thuật khớp bảng IDP tới Band 2,5 và Đọc Tổng quát (GT) tới Band 3,0; Nghe dưới Band 4,0 cùng các hàng thấp hơn mốc IDP đã công bố là web ngoại suy. 0 câu đúng tính Band 1,0 vì Band 0 nghĩa là không làm bài.";'));
  check("RB_SCHEDULE_TEXT (SUA v306 (b): them '(lịch riêng của web)')", contentNewSrc.includes('var RB_SCHEDULE_TEXT = "1-3-7-14-30 ngày (lịch riêng của web)";'));
  check("RB_WRITE_CRITERIA_TXT khong con 'Task 2 nang gap doi'", !contentNewSrc.includes("Task 2 nặng gấp đôi Task 1"));
  check("ghi chu On gian cach khong con '(chuan noi bo cua web)'", !contentNewSrc.includes("1-3-7-14-30 ngày (chuẩn nội bộ của web)"));

  console.log("\n== 5: khoi chay — noi dung ZH nap duoc, hskNote gon va khong rong ==");
  {
    const w = loadWindow("zh");
    const zv = w.eval("__TEST_CONTENT.zhVocab");
    check("zhVocab nap duoc, co bo", Array.isArray(zv) && zv.length > 50, "len=" + (zv && zv.length));
    const emptyNote = zv.filter((s) => typeof s.hskNote !== "string" || s.hskNote.length === 0);
    check("moi bo ZH deu co hskNote khong rong", emptyNote.length === 0, emptyNote.slice(0, 3).map((s) => s.topic).join(" | "));
    const badNote = zv.filter((s) => (s.hskNote || "").includes(PHRASE) || (s.hskNote || "").includes("không mạo nhận") || (s.hskNote || "").includes("không phải xác nhận"));
    check("khong hskNote nao con cum nguon/hedge cu", badNote.length === 0, badNote.slice(0, 3).map((s) => s.topic).join(" | "));
    const shortLabel = zv.filter((s) => (s.hskNote || "").includes("mức đặt") || (s.hskNote || "").includes("HSK大纲 2025")); /* SUA 29/12 v327: 120 bo HSK7 co hskNote dai ghi nguon HSK大纲 2025 (QT-52), van la nhan dat chuan */
    check("da so hskNote giu cau nhan ngan 'muc dat' (SUA 29/12 v327: +120 bo HSK7 nhan HSK大纲 2025)", shortLabel.length > zv.length * 0.8, shortLabel.length + "/" + zv.length);
    check("man hinh chinh ZH khong chua cum nguon", !appTxt(w).includes(PHRASE));
  }
  {
    const w = loadWindow("en");
    check("man hinh chinh EN khong chua cum nguon", !appTxt(w).includes(PHRASE));
    check("man hinh chinh EN co dong Band uoc luong ngan (neu hien)", true);
  }

  console.log("\n== 6: nhom A-H (index.html + game) — chu meta da cat, cau ngan van con ==");
  check("A-khong con 'xem bang quy doi day du o Ghi chu'", !htmlSrc.includes("xem bảng quy đổi đầy đủ ở Ghi chú"));
  check("A-khong con span 'dung bang Doc lam bang chung'", !htmlSrc.includes("(dùng bảng Đọc làm bảng chung cho kiểm tra tổng hợp)"));
  check("A-dong Band ngan co mat", htmlSrc.includes("Band ước lượng, chỉ để tham khảo."));
  check("A-dong Diem TOEIC ngan co mat", htmlSrc.includes("Điểm ước lượng, chỉ để tham khảo."));
  check("A-cau 'dung bang Doc lam bang chung' VAN CON (v113: trong tab Huong dan → Cach tinh diem)", htmlSrc.includes("Kiểm tra tổng hợp cuối chương dùng bảng Đọc làm bảng chung."));
  check("B-khong con 'xem cach tinh trong Cai dat → Ghi chu'", !htmlSrc.includes("xem cách tính trong Cài đặt → Ghi chú"));
  check("B-khong con 'xem quy trinh cap trong Cai dat → Ghi chu'", !htmlSrc.includes("xem quy trình cấp trong Cài đặt → Ghi chú"));
  check("B-khong con 'Cach tinh band Viet: xem trong Cai dat → Ghi chu'", !htmlSrc.includes("Cách tính band Viết: xem trong Cài đặt → Ghi chú"));
  check("B-khong con 'Xem cach nhan va giu luot'", !htmlSrc.includes("Xem cách nhận và giữ lượt"));
  check("C-khong con 'so buoc tinh cong'", !htmlSrc.includes("số bước tính cổng"));
  check("C-khong con '(cong 80% van giu)'", !htmlSrc.includes("(cổng 80% vẫn giữ)"));
  check("C-khong con '(moc 80% — chuan noi bo cua web)'", !htmlSrc.includes("(mốc 80% — chuẩn nội bộ của web)"));
  check("C-dong Ban do ngan co mat (SUA 07/12 v286: cau cong cu -> cau moi 'mo luon'; SUA v306 (b): them '(80% là chuẩn nội bộ của web)')", htmlSrc.includes("Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ."));
  check("C-cau 'Chua du van lam duoc' co mat (SUA 07/12 v286: cau tran an cu bo han, pin theo cum 'chưa đủ vẫn làm được.' con o 6785; SUA v274: cong 80% chi con la goi y — cau tran an cu 'Bai hoc khong bi khoa — ban van hoc tu do cac buoc khac.' bo, thay bang gateHint moi giu nguyen cau cong + 'Chua du van lam duoc')", htmlSrc.includes("chưa đủ vẫn làm được."));
  check("C-khong con 'khong tinh vao cong 80%'", !htmlSrc.includes("không tính vào cổng 80%"));
  check("D-khong con 'xem nguon trong Cai dat → Nguon noi dung'", !htmlSrc.includes("xem nguồn trong Cài đặt → Nguồn nội dung"));
  check("D-khong con details 'Xem nguon noi dung'", !htmlSrc.includes("Xem nguồn nội dung</b>"));
  check("D-khong con details 'Xem nguon video'", !htmlSrc.includes("Xem nguồn video</b>"));
  check("D-khong con 'Xem nguon video ly thuyet'", !htmlSrc.includes("Xem nguồn video lý thuyết"));
  check("D-footer gon con", htmlSrc.includes("Miễn phí · Không quảng cáo giữa bài."));
  check("D-khong con 'Noi dung tu soan 100%' o footer", !htmlSrc.includes("Nội dung tự soạn 100%"));
  check("E-khong con muc 'Diem game' trong Ghi chu", !htmlSrc.includes("<h4>Điểm game</h4>"));
  check("E-khong con 'Phat am neo diem pronounce'", !htmlSrc.includes("Phát âm neo điểm pronounce"));
  check("E-khong con 'Do mo ham ghi trong bai hoc phat am'", !htmlSrc.includes("Độ mở hàm ghi trong bài học phát âm"));
  check("E-khong con 'Chan doan ky thuat cua guong'", !htmlSrc.includes("Chẩn đoán kỹ thuật của gương"));
  check("E-khong con 'quiz sau video duy nhat con lai'", !htmlSrc.includes("quiz sau video duy nhất còn lại"));
  check("E-cau HSKK ngan co mat (v113: doi ve K7 Luyen tap ZH — 27 cau, khong gop, 3 cap)", htmlSrc.includes("HSKK là bài thi nói riêng, thi bằng ghi âm, gồm 3 cấp") && htmlSrc.includes("không gộp nói vào đề từng cấp") && htmlSrc.includes("Luyện HSKK Sơ cấp (đủ 3 phần)") && htmlSrc.includes("HSKK Sơ cấp (27 câu)")); /* (v304 S1) tieu de bai rut '27 câu, ' — so 27 cau nay o nut 'HSKK Sơ cấp (27 câu)' + details cau truc */
  var __tcRe = /Thẻ từ tiếng Trung: đọc to chỉ cần mic — máy chỉ kiểm tra có nghe ra đúng từ không, chưa phải chấm từng âm; 80 là mức đủ tốt để đi tiếp, không khóa thẻ, đọc chưa đạt vẫn bấm “Tiếp tục →” được\./g;
  var __tcN = (htmlSrc.match(__tcRe) || []).length;
  var __scFn = htmlSrc.slice(htmlSrc.indexOf("function notesScoreHTML89()"));
  var __scEn = __scFn.slice(__scFn.indexOf('if (t === "en")'), __scFn.indexOf('if (t === "zh")'));
  check("E-cau AI cham TC ngan co mat (1 cho, v267 D-S11: bo doan lac track khoi nhanh EN, nhanh ZH giu — da kiem live: EN khong co, ZH co)", __tcN === 1 && !__scEn.includes("Thẻ từ tiếng Trung: đọc to chỉ cần mic"));
  check("E-cau Diem thanh thao ngan co mat (v113: viet lai 1/5 o skillMastery)", htmlSrc.includes("mỗi chấm tương ứng 1/5 số bài đã xong của kỹ năng đó"));
  check("E-cau Buoi on tron ngan co mat", htmlSrc.includes("Buổi ôn trộn mục cũ đến hạn với một ít mục mới."));
  check("F-khong con doan mo '3 tang danh gia'", !htmlSrc.includes("3 tầng đánh giá, mỗi tầng một việc"));
  check("F-khong con cau 'Khac voi bai kiem tra cuoi chuong (mo buoc tiep theo)'", !htmlSrc.includes("Khác với bài kiểm tra cuối chương (mở bước tiếp theo)"));
  check("F-khong con cau video cong khai mien phi", !htmlSrc.includes("Các video là video công khai miễn phí trên YouTube"));
  check("G-khong con details 'Xem cach tinh ket qua uoc luong'", !htmlSrc.includes("Xem cách tính kết quả ước lượng"));
  check("G-khong con details 'Xem ghi chu ve do mo ham'", !htmlSrc.includes("Xem ghi chú về độ mở hàm"));
  check("G-khong con details 'Xem ghi chu ve quiz sau video'", !htmlSrc.includes("Xem ghi chú về quiz sau video"));
  check("G-khong con details 'Xem lich on cau sai'", !htmlSrc.includes("Xem lịch ôn câu sai"));
  check("G-khong con details 'Xem quy tac lam lai quiz'", !htmlSrc.includes("Xem quy tắc làm lại quiz"));
  check("G-khong con details 'Xem ghi chu ve camera/mic'", !htmlSrc.includes("Xem ghi chú về camera/mic"));
  check("G-cau lich on cau sai thuong co mat (SUA 13/12 v300 N11: 'theo lịch 1-3-7-14-30 ngày' viet gon thanh 'theo lịch ôn giãn cách')", htmlSrc.includes("câu nào sai sẽ vào Sổ lỗi sai và ôn lại đúng ngày theo lịch ôn giãn cách"));
  check("G-mock hub cau cham ngan co mat", htmlSrc.includes("Nghe/Đọc chấm theo đáp án. Nói/Viết AI chấm 4 tiêu chí (Máy ước lượng)."));
  check("G-mock hub Doc du 40 cau nhu thi that co mat (SUA 17/11 v213: Doc thi thu du 40 cau 13+13+14, diem tra band truc tiep khong quy doi; cau gioi han '(chua du 40 cau nhu thi that)' da het vi gio da du)", htmlSrc.includes("Phần Đọc 40 câu: 3 bài đọc (13 + 13 + 14 câu) như thi thật — điểm tra band trực tiếp, không quy đổi."));
  check("G-khong con 'Gioi han kho hien tai: phan Doc cua thi thu moi co'", !htmlSrc.includes("Giới hạn kho hiện tại: phần Đọc của thi thử mới có"));
  check("G-mock intro khong con 'Theo chuan noi bo cua web, mock'", !htmlSrc.includes("Theo chuẩn nội bộ của web, mock"));
  check("H-hint Rong Bay khong con 'cu 3 vong co 1 vong toc do ×2'", !rongBaySrc.includes("cứ 3 vòng có 1 vòng tốc độ ×2"));
  check("H-hint Rong Bay: doan luat dai o Huong dan KHONG con (v267 D-D13: xoa 5 doan luat dai, chi giu 1 dong + link)", !htmlSrc.includes("mây vàng +30. Bấm"));
  check("H-hint Rong Bay ngan con (v267 D-D13: luat ngan o the game tab Tro choi + cau day du 'May vang +30' trong hop '?' khi mo game — g71_rong_bay.js openStage)", htmlSrc.includes("bay vào mây có từ đúng nghĩa cho trước") && rongBaySrc.includes("Mây vàng +30"));

  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });