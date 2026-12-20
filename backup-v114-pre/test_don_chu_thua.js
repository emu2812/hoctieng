/* Test jsdom DOT 3a "Don chu thua" (26/10/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_don_chu_thua.js
   Hoc mau harness tu test_track_trung_dot1.js (fake IDB, speech, eval
   config + content + content-new + script inline cua index.html).
   Do: in so do chu (#app textContent, gom ca nhom thu gon dang dong)
   truoc/sau cho 5 man chinh x 2 track; assert cac chuoi danh sach (A)
   da xoa khong con hien, cac chuoi duoc bao ve van con, cac man chinh
   2 track render khong loi, nut chinh/thanh duoi con du.
   Luu y do: so do o day la toan bo text trong #app (ke ca details dong)
   nen giam chu yeu phan anh chu da xoa khoi DOM. */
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
      transaction(names) { return { objectStore: (n) => mkStore(rec.stores[n]) }; },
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

function loadWindow(track) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try {
    Object.defineProperty(w.navigator, "mediaDevices", {
      value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) },
      configurable: true,
    });
  } catch (e) { w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }; }
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  try {
    const g = w.document.querySelector("#landGuest"); if (g) g.click();
    const t = w.document.querySelector(track === "zh" ? "#landZh" : "#landEn"); if (t) t.click();
  } catch (e) {}
  return { dom, w };
}
function appTxt(w, tab) {
  if (tab) w.eval("go('" + tab + "')");
  const el = w.document.querySelector("#app");
  const t = (el ? el.textContent : "").replace(/\s+/g, " ").trim();
  return t;
}
function measure(w, tab) {
  const t = appTxt(w, tab);
  return { chars: t.length, words: t ? t.split(" ").length : 0, text: t };
}
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 200) : "")); }
}

async function main() {
  /* ============ DO LUONG: 5 man x 2 track, cua so moi moi track ============ */
  console.log("\n== DO LUONG (ky tu / tu trong #app, gom ca details dong) ==");
  const tabs = ["home", "roadmap", "practice", "review", "mine"];
  for (const track of ["en", "zh"]) {
    const { w } = loadWindow(track);
    for (const tab of tabs) {
      const m = measure(w, tab);
      console.log("DO " + track + "/" + tab + ": " + m.chars + " ky tu, " + m.words + " tu");
      check("DO-" + track + "-" + tab + " render khong rong", m.chars > 100);
    }
  }

  /* ============ A: cac chuoi da xoa khong con hien ============ */
  console.log("\n== A: chuoi da xoa ==");
  {
    const { w } = loadWindow("en");
    const home = appTxt(w, "home");
    check("A-home khong con FAQ phi", !home.includes("Học có mất phí không") && !home.includes("không bán khóa học"));
    check("A-home khong con doan choi thu trong Xem them", !home.includes("Chơi thử một ván nối từ nhanh"));
    const prac = appTxt(w, "practice");
    check("A-practice khong con doan Xem them lap guide", !prac.includes("Luyện riêng theo từng kỹ năng, đúng format thi") && !prac.includes("không còn là cửa riêng"));
    check("A-practice khong con mo ta ngu phap cu", !prac.includes("Kho ngữ pháp tự soạn cũ"));
    check("A-practice khong con mo ta bo tu chung chung", !prac.includes("Bộ từ theo chặng"));
    check("A-practice khong con cau band go cau lap chip", !prac.includes("Nền tảng: câu Band 0"));
    check("A-practice khong con 2 doan game lap nut", !prac.includes("Chơi thử một ván nối từ nhanh") && !prac.includes("Chơi để ôn từ vựng, nghe, gõ câu"));
    check("A-practice khong con mo ta GĐ2/GĐ3 lap nut", !prac.includes("Đề tự sinh trộn dạng từ kho câu sẵn có"));
    check("A-practice khong con mo ta kiem tra dau vao chung chung", !prac.includes("Làm để biết mình đang ở đâu"));
    const rev = appTxt(w, "review");
    check("A-review EN khong con doan Xem them ve lich on lap the", !rev.includes("Ôn giãn cách là ôn lại đúng lúc sắp quên"));
    const road = appTxt(w, "roadmap");
    check("A-roadmap khong con ghi chu tach trang meta", !road.includes("Lộ trình riêng đã tách ra thành trang riêng"));
    check("A-roadmap khong con mo ta 13 chuong dai (da rut gon)", !road.includes("Mỗi chương ghi rõ mục tiêu và năng lực làm được") && !road.includes("Chương đã mở có bước học xếp từ kho có sẵn") && !road.includes("kiểm tra tổng hợp đúng các loại bước của chương đó"));
    check("A-roadmap mo ta 13 chuong moi ngan con du (SUA v106: cau cong rut thanh 1 dong ngan, khong con dinh nghia buoc tinh cong)", road.includes("Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó."));
    check("A-roadmap khong con mo ta trang cap do chung chung", !road.includes("Xem trước khi vào chặng"));
    check("A-roadmap khong con mo ta chat chung chung", !road.includes("Bước sau các chương nói, chia 2 loại riêng"));
    const goal20 = w.eval("RB_CHAPTER_MAP[1].goal");
    const goalCount = road.split(goal20).length - 1;
    check("A-roadmap muc tieu chuong 2,0 chi hien 1 lan (het ban lap trong Ghi chu lo trinh)", goalCount === 1, "count=" + goalCount + " goal=" + goal20);
    const mine = appTxt(w, "mine");
    check("A-mine khong con doan nhap email lap nut", !mine.includes("Nhập email + mật khẩu rồi bấm"));
    check("A-mine khong con ten model/supabase meta", !mine.includes("gemini-3.5-flash") && !mine.includes("qua Supabase"));
    check("A-mine khong con ten mode noi bo", !mine.includes("mode explain, AI sửa câu dùng mode fix"));
    check("A-mine khong con header phu trang tri", !w.document.querySelector("header .sub"));
    w.eval("state.migrated = true; go('mine')");
    check("A-mine khong con ghi chu chuyen tien trinh meta", !appTxt(w).includes("Đã chuyển tiến trình cũ của bạn"));
  }
  {
    const { w } = loadWindow("zh");
    const revZh = appTxt(w, "review");
    check("A-review ZH khong con cau lich on lap the", !revZh.includes("Ôn giãn cách là ôn lại đúng lúc sắp quên"));
    const roadZh = appTxt(w, "roadmap");
    /* KHOI PHUC (26/10): cau kiem ke chang 2-3 + viet chu/tu dien o tab
       Luyen tap tuong la lap, nhung test_zh_modules_4 F3 chung minh no la
       chi dan vi tri duy nhat tren man Ban do (ban do khong hien the viet
       chu/tu dien) -> GIU lai, ghi danh sach (C), KHONG xoa. */
    check("C-roadmap ZH giu cau chi dan viet chu + tu dien o tab Luyen tap", roadZh.includes("đã mở trong tab Luyện tập"));
    check("A-roadmap ZH van giu cau cau truc 6 chang", roadZh.includes("6 chặng theo Giáo trình chuẩn HSK"));
    check("A-toan trang khong con ten model meta (ca khung gia su noi)", !w.document.body.textContent.includes("gemini-3.5-flash"));
  }
  {
    // Cac chuoi da xoa khong con trong source index.html (tru ban lap muc tieu: ban hien van o the chuong).
    const gone = [
      "Ôn giãn cách là ôn lại đúng lúc sắp quên",
      "Luyện riêng theo từng kỹ năng, đúng format thi",
      "không còn là cửa riêng",
      "Kho ngữ pháp tự soạn cũ",
      "Bộ từ theo chặng",
      "Chơi thử một ván nối từ nhanh",
      "Chơi để ôn từ vựng, nghe, gõ câu",
      "Đề tự sinh trộn dạng từ kho câu sẵn có",
      "Làm để biết mình đang ở đâu",
      "Nền tảng: câu Band 0",
      "Nhập email + mật khẩu rồi bấm",
      "gemini-3.5-flash",
      "mode explain, AI sửa câu dùng mode fix",
      "Lộ trình riêng đã tách ra thành trang riêng",
      "Mỗi chương ghi rõ mục tiêu và năng lực làm được",
      "Xem trước khi vào chặng",
      "Bước sau các chương nói, chia 2 loại riêng",
      "Học có mất phí không",
      "Đã chuyển tiến trình cũ của bạn",
      "không vội, không rối",
    ];
    gone.forEach((s) => check("A-source khong con: " + s.slice(0, 40), !htmlSrc.includes(s)));
  }

  /* ============ BAO VE: cac chuoi khong duoc xoa van con ============ */
  console.log("\n== BAO VE ==");
  {
    const { w } = loadWindow("en");
    const home = appTxt(w, "home");
    check("P-home FAQ band van con", home.includes("Band ước lượng") && home.includes("không phải điểm thi thật"));
    check("P-home dong bang chuoi van con (v113: dai trang thai doi ve Cua toi #freezeCard, van hien so luot con)", (() => { const m = appTxt(w, "mine"); return m.includes("Đóng băng chuỗi") && m.includes("lượt đóng băng"); })());
    const prac = appTxt(w, "practice");
    check("P-practice moc 80% mo kiem tra van con (cau cong NGUYEN VAN + chi duong Mo o tab Ban do)", prac.includes("Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó.") && prac.includes("Mở ở tab Bản đồ."));
    check("P-practice May uoc luong van con", prac.includes("Máy ước lượng"));
    const mineTxt = appTxt(w, "mine");
    check("P-practice nguon tu soan da go khoi Luyen tap theo v106, con o Cai dat → Nguon noi dung (SUA v106: chi tiet Xem nguon noi dung o muc video da xoa; cau nguon con o sourcesSelfHTML89)", !prac.includes("Mọi bài dưới đây đều từ kho tự soạn của web") && mineTxt.includes("Mọi bài dưới đây đều từ kho tự soạn của web"));
    const rev = appTxt(w, "review");
    check("P-review EN lich on van con (man trong)", rev.includes("Lịch ôn:"));
    // Cau tot nghiep 2 lan chi hien khi co muc den han: tao 1 muc kho roi mo lai.
    w.eval("state.hard['t:1'] = {q:'Câu khó mẫu', options:['A','B'], a:0, why:'Vì A đúng', fails:1}; go('review')");
    check("P-review EN tot nghiep 2 lan van con (co muc den han)", appTxt(w).includes("ôn lại đúng 2 lần cách quãng"));
    const road = appTxt(w, "roadmap");
    /* P0-4: cau cong viet chinh xac hon — buoc lam quen khong tinh vao 80%. */
    check("P-roadmap luat mo 80% van con (SUA v106: cau cong rut thanh 1 dong ngan o dau Ban do)", road.includes("Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó."));
    const mine = appTxt(w, "mine");
    check("P-mine bang XP + diem cua nguoi hoc van con", mine.includes("Cách nhận XP") && mine.includes("Thẻ đã thuộc:"));
    check("P-mine gia su van noi can dang nhap", mine.includes("Cần đăng nhập để dùng"));
  }
  {
    const { w } = loadWindow("zh");
    const homeZh = appTxt(w, "home");
    check("P-home ZH lich on van con", appTxt(w, "review").includes("Lịch ôn:"));
    check("P-roadmap ZH ghi chu HSKK 13/12 van con (D3b: the day du ve Ban do)", appTxt(w, "roadmap").includes("13/12/2026"));
    check("P-roadmap ZH the thi thu HSK ghi du cau theo de mau (SUA 30/10 dot expand3; SUA 01/11: cau nay o Ban do, khong o Man chinh)", appTxt(w, "roadmap").includes("HSK2 và HSK3 đã đủ câu theo đề mẫu HSK 3.0"));
    check("P-home ZH kiem tra noi bo khong phai de that van con", homeZh.includes("không phải đề thi HSK thật"));
    const pracZh = appTxt(w, "practice");
    check("P-practice ZH moc 80% + 50% van con (SUA v106: cau cong rut ngan, het chu chuan noi bo; chuan noi bo ghi o Cai dat → Nguon noi dung)", pracZh.includes("mở khi xong 80% số bước học chặng;") && pracZh.includes("từ 50% đúng lần đầu"));
    // So loi sai ZH: tao 1 muc kho roi mo lai tab On tap.
    w.eval("state.zhHard['t:1'] = {kind:'quiz', q:'Câu khó mẫu', options:['A','B'], a:0, why:'Vì A đúng', fails:1}; go('review')");
    /* SUA 28/10 (L2): nut "Da nho roi" gio chi doi ngay on, khong tinh on dung. */
    check("P-review ZH nut Da nho roi chi doi ngay on van con", appTxt(w).includes("chỉ dời ngày ôn"));
  }

  /* ============ MAN CHINH + NUT CHINH / THANH DUOI ============ */
  console.log("\n== MAN CHINH + NUT ==");
  {
    const { w } = loadWindow("en");
    appTxt(w, "home");
    check("N-home EN co nut vao / kiem tra dau vao", !!w.document.querySelector("#entryStartBtn") || !!w.document.querySelector("#nextBtn"));
    appTxt(w, "roadmap");
    check("N-roadmap EN co nut Vao hoc chuong 1", !!w.document.querySelector("#mapCh1"));
    appTxt(w, "practice");
    check("N-practice EN dung 1 nut chinh Tiep theo nen luyen", w.document.querySelectorAll("#app .btn-primary").length === 1 && !!w.document.querySelector("#practiceNextBtn"));
    appTxt(w, "review");
    check("N-review EN co nut Hoc tiep buoc ke tiep (man trong)", !!w.document.querySelector("#reviewNextStep") || !!w.document.querySelector("#reviewStartBtn"));
    appTxt(w, "mine");
    check("N-mine EN dung 1 nut chinh Hoc tiep", w.document.querySelectorAll("#app .btn-primary").length === 1 && !!w.document.querySelector("#mineNextBtn"));
    check("N-thanh duoi EN co nut Quay lai", !!w.document.querySelector("#bottombar #bbBack"));
    appTxt(w, "practice"); // tab Cua toi khong co trackSwitch; kiem tra o tab Luyen tap.
    check("N-chuyen track EN hien du 2 nut", !!w.document.querySelector('[data-track-switch="en"]') && !!w.document.querySelector('[data-track-switch="zh"]'));
  }
  {
    const { w } = loadWindow("zh");
    appTxt(w, "home");
    check("N-home ZH co nut kiem tra / hoc tiep", !!w.document.querySelector("#zhEntryStartBtn") || !!w.document.querySelector("#zhNextBtn"));
    appTxt(w, "roadmap");
    check("N-roadmap ZH co ban do chang", appTxt(w).includes("Bản đồ tiếng Trung"));
    appTxt(w, "practice");
    check("N-practice ZH co nut Tiep theo nen luyen", !!w.document.querySelector("#zhPracticeNextBtn"));
    appTxt(w, "review");
    check("N-review ZH co nut Hoc tiep buoc ke tiep", !!w.document.querySelector("#zhReviewNextBtn"));
    appTxt(w, "mine");
    check("N-mine ZH (chung) co nut Hoc tiep", !!w.document.querySelector("#mineNextBtn"));
    check("N-thanh duoi ZH co nut Quay lai", !!w.document.querySelector("#bottombar #bbBack"));
  }

  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
