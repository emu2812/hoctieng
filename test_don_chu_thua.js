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
// SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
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
  /* (v304 S1) #landGuest/#landZh/#landEn/#onbSkip da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: chon track theo tham so + xong onboarding. */
  try { w.eval("state.track='" + (track || "en") + "'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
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
/* SUA 13/12 v300 N4: cum Luyen tap bi park luc mo tab — mo het 6 cum truoc roi moi doc text ben trong. */
function openAllClusters(w) {
  ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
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
    appTxt(w, "roadmap");
    /* (v304 S1) ban do nap luoi: mo than chuong Band 2,0 truoc khi dem muc tieu chuong. */
    { var chBtn = w.document.querySelector('#app [data-chapter="Band 2,0"]'); if (chBtn) chBtn.click(); }
    const road = appTxt(w);
    check("A-roadmap khong con ghi chu tach trang meta", !road.includes("Lộ trình riêng đã tách ra thành trang riêng"));
    check("A-roadmap khong con mo ta 13 chuong dai (da rut gon)", !road.includes("Mỗi chương ghi rõ mục tiêu và năng lực làm được") && !road.includes("Chương đã mở có bước học xếp từ kho có sẵn") && !road.includes("kiểm tra tổng hợp đúng các loại bước của chương đó"));
    check("A-roadmap mo ta 13 chuong moi ngan con du (SUA 07/12 v286: cau cong cu -> cau moi 'mo luon'; SUA v306 (b): them '(80% là chuẩn nội bộ của web)'; SUA v106: cau cong rut thanh 1 dong ngan, khong con dinh nghia buoc tinh cong)", road.includes("Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ."));
    check("A-roadmap khong con mo ta trang cap do chung chung", !road.includes("Xem trước khi vào chặng"));
    check("A-roadmap khong con mo ta chat chung chung", !road.includes("Bước sau các chương nói, chia 2 loại riêng"));
    const goal20 = w.eval("RB_CHAPTER_MAP.filter(function(c){return c.band==='Band 2,0';})[0].goal"); /* SUA 23/12 v315 G3-B2: [1] nay la Band 1,0 (chang dem F5b) — lay goal theo band cho dung; goal Band 2,0 moi: 'Hiểu và nói những câu rất đơn giản về bản thân và những việc quen thuộc hằng ngày.' (content-new.js:694); goal cu 'Củng cố nền tảng Band 0...' nay cua Band 1,0 (content-new.js:692) */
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
    check("C-roadmap ZH giu cau chi dan viet chu + tu dien o tab Luyen tap (SUA 26/12 v320: 2.117->2.121 chu rieng biet co so do net, do bang runtime; v304 S1: rut doan gioi thieu — cau cu 'đã mở trong tab Luyện tập' viet lai thanh 'Viết chữ (2.121 chữ) và từ điển ở tab Luyện tập.'; SUA 30/12 v328: 2.121->3.077)", roadZh.includes("Viết chữ (3.077 chữ) và từ điển ở tab Luyện tập."));
    check("A-roadmap ZH van giu cau cau truc 7 chang (SUA 29/12 v327: 6->7 chang do them chang 7 HSK 7-9; v304 S1: rut doan gioi thieu — '6 chặng theo Giáo trình chuẩn HSK' viet lai thanh '6 chặng · Giáo trình chuẩn HSK.')", roadZh.includes("7 chặng · Giáo trình chuẩn HSK"));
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
    check("P-home FAQ band van con (v267 A-A11: FAQ doi ve tab Tro giup — trang chu khong con, tab guide van du)", (() => { const g = appTxt(w, "guide"); return g.includes("Band ước lượng") && g.includes("không phải điểm thi thật") && !home.includes('"Band ước lượng" nghĩa là gì?'); })());
    check("P-home dong bang chuoi van con (v113: dai trang thai doi ve Cua toi #freezeCard, van hien so luot con)", (() => { const m = appTxt(w, "mine"); return m.includes("Đóng băng chuỗi") && m.includes("lượt đóng băng"); })());
    appTxt(w, "practice");
    openAllClusters(w); /* SUA 13/12 v300 N4: cau cong 80% + "May uoc luong" o cum Thi (G4) bi park luc mo tab — mo cum roi doc lai. */
    const prac = appTxt(w);
    check("P-practice moc 80% mo kiem tra van con (cau cong + chi duong Mo o tab The gioi cap do) (SUA 07/12 v286: cau cong cu -> cau moi 'mo luon'; SUA v306 (b): them '(80% là chuẩn nội bộ của web)')", prac.includes("Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ.") && prac.includes("Mở ở tab Thế giới cấp độ."));
    check("P-practice May uoc luong van con", prac.includes("Máy ước lượng"));
    appTxt(w, "guide");
    /* (v304 S3) muc Nguon noi dung nay o trang Chuan tham chieu — bam #guideStandardsLink roi moi doc. */
    { var gsl = w.document.querySelector("#guideStandardsLink"); if (gsl) gsl.click(); }
    const guideTxt = appTxt(w);
    check("P-practice nguon tu soan da go khoi Luyen tap theo v106, con o trang Chuan tham chieu → Nguon noi dung (v304 S3: doi khoi tab Tro giup sang trang Chuan tham chieu #stdSources; SUA 13/12 v300 N6: doi khoi Ho so #mineGrpSources, viet gon lai 'Noi dung bai hoc do web tu soan theo giao trinh...'; cau cu 'Moi bai duoi day...' khong con o dau)", !prac.includes("Nội dung bài học do web tự soạn theo giáo trình của từng kỳ thi") && guideTxt.includes("Nội dung bài học do web tự soạn theo giáo trình của từng kỳ thi"));
    const rev = appTxt(w, "review");
    check("P-review EN lich on van con (man trong)", rev.includes("Lịch ôn:"));
    // Cau tot nghiep 2 lan chi hien khi co muc den han: tao 1 muc kho roi mo lai.
    w.eval("state.hard['t:1'] = {q:'Câu khó mẫu', options:['A','B'], a:0, why:'Vì A đúng', fails:1}; go('review')");
    check("P-review EN tot nghiep 2 lan van con (co muc den han)", appTxt(w).includes("ôn lại đúng 2 lần cách quãng"));
    const road = appTxt(w, "roadmap");
    /* P0-4: cau cong viet chinh xac hon — buoc lam quen khong tinh vao 80%. */
    check("P-roadmap luat mo 80% van con (SUA 07/12 v286: cau cong cu -> cau moi 'mo luon'; SUA v306 (b): them '(80% là chuẩn nội bộ của web)'; SUA v106: cau cong rut thanh 1 dong ngan o dau Ban do)", road.includes("Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ."));
    const mine = appTxt(w, "mine");
    check("P-mine bang XP + diem cua nguoi hoc van con (v304 S1/v300 N6: the #mineStats nay la 'Điểm thưởng' (khong con nhan 'Điểm XP'); 'Thẻ đã thuộc:' con nguyen)", mine.includes("Điểm thưởng") && mine.includes("Thẻ đã thuộc:"));
    const mineSet = appTxt(w, "mineSettings"); // v313: muc Gia su AI o man Cai dat & tai khoan, khong o man Hoc tap nua
    check("P-mine gia su van noi can dang nhap (man Cai dat)", mineSet.includes("Cần đăng nhập để dùng"));
  }
  {
    const { w } = loadWindow("zh");
    const homeZh = appTxt(w, "home");
    check("P-home ZH lich on van con", appTxt(w, "review").includes("Lịch ôn:"));
    check("P-roadmap ZH ghi chu HSKK 13/12 van con (D3b: the day du ve Ban do)", appTxt(w, "roadmap").includes("13/12/2026"));
    check("P-roadmap ZH the thi thu HSK ghi du cau theo de mau (SUA 29/12 v327: them HSK 7-9 du 91 cau ban B; SUA 30/10 dot expand3; SUA 01/11: cau nay o Ban do, khong o Man chinh; SUA v214 (d): HSK1-6 du cau; SUA 17/11 v213: bo chu 'da' — cau hien tai 'HSK1–6 đủ câu theo hệ 6 cấp cũ (HSK 2.0) (40, 60, 80, 100, 100 và 101 câu; không có phần Nói, HSKK riêng) · HSK 7–9 đủ 91 câu theo đề mẫu chính thức HSK 3.0 (bản B).')", appTxt(w, "roadmap").includes("HSK1–6 đủ câu theo hệ 6 cấp cũ (HSK 2.0) (40, 60, 80, 100, 100 và 101 câu; không có phần Nói, HSKK riêng)") && appTxt(w, "roadmap").includes("HSK 7–9 đủ 91 câu theo đề mẫu chính thức HSK 3.0 (bản B"));
    check("P-home ZH kiem tra noi bo khong phai de that van con", homeZh.includes("không phải đề thi HSK thật"));
    appTxt(w, "practice");
    openAllClusters(w); /* SUA 13/12 v300 N4: cau cong 80%/50% o cum Thi (G4) bi park luc mo tab — mo cum roi doc lai. */
    const pracZh = appTxt(w);
    check("P-practice ZH moc 80% + 50% van con (SUA v274: cong 80% chi con la goi y — 'mo khi xong 80%...' thanh 'nen lam khi xong 80%... — chua du van lam duoc de thu suc;'; SUA v106: cau cong rut ngan, het chu chuan noi bo; chuan noi bo ghi o Cai dat → Nguon noi dung)", pracZh.includes("nên làm khi xong 80% số bước học chặng") && pracZh.includes("chưa đủ vẫn làm được để thử sức") && pracZh.includes("từ 50% đúng lần đầu"));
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
    check("N-roadmap EN Hoc tiep dan dung buoc tiep theo (v267 WB S6: bo nut Vao hoc chuong 1 #mapCh1, #mapNextGo thay the)", !w.document.querySelector("#mapCh1") && (() => { const b = w.document.querySelector("#mapNextGo"); if (!b) return false; b.click(); return w.eval("!!curLesson") === true; })());
    appTxt(w, "practice");
    check("N-practice EN dung 1 nut chinh Tiep theo nen luyen", w.document.querySelectorAll("#app .btn-primary").length === 1 && !!w.document.querySelector("#practiceNextBtn"));
    appTxt(w, "review");
    check("N-review EN co nut Hoc tiep buoc ke tiep (man trong)", !!w.document.querySelector("#reviewNextStep") || !!w.document.querySelector("#reviewStartBtn"));
    appTxt(w, "mine");
    check("N-mine EN Hoc tiep thanh link cuoi nhom Tien do (v267 D-D03: bo nut #mineNextBtn, #mineNextLink thay the)", !w.document.querySelector("#mineNextBtn") && !!w.document.querySelector("#mineNextLink") && (() => { w.document.querySelector("#mineNextLink").click(); return w.eval("!!curLesson") === true; })());
    check("N-thanh duoi EN co nut Quay lai", !!w.document.querySelector("#bottombar #bbBack"));
    appTxt(w, "practice"); // tab Cua toi khong co trackSwitch; kiem tra o tab Luyen tap.
    check("N-chuyen track EN hien du 2 nut", !!w.document.querySelector('[data-track-switch="en"]') && !!w.document.querySelector('[data-track-switch="zh"]'));
  }
  {
    const { w } = loadWindow("zh");
    appTxt(w, "home");
    check("N-home ZH co nut kiem tra / hoc tiep", !!w.document.querySelector("#zhEntryStartBtn") || !!w.document.querySelector("#zhNextBtn"));
    appTxt(w, "roadmap");
    check("N-roadmap ZH co ban do chang", appTxt(w).includes("Thế giới cấp độ · Tiếng Trung"));
    appTxt(w, "practice");
    check("N-practice ZH co nut Tiep theo nen luyen", !!w.document.querySelector("#zhPracticeNextBtn"));
    appTxt(w, "review");
    check("N-review ZH co nut Hoc tiep buoc ke tiep", !!w.document.querySelector("#zhReviewNextBtn"));
    appTxt(w, "mine");
    check("N-mine ZH (chung) Hoc tiep thanh link (v267 D-D03: bo nut #mineNextBtn, #mineNextLink thay the)", !w.document.querySelector("#mineNextBtn") && !!w.document.querySelector("#mineNextLink") && (() => { w.document.querySelector("#mineNextLink").click(); return w.eval("!!curLesson") === true; })());
    check("N-thanh duoi ZH co nut Quay lai", !!w.document.querySelector("#bottombar #bbBack"));
  }

  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
