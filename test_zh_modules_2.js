/* Test jsdom dot 2d "Phan he Trung phan 2: noi + nhap vai + viet" (26/10/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_zh_modules_2.js
   Hoc mau harness tu test_zh_modules_1.js (tach script inline, eval
   config + content + content-new + inline, bo qua man mo dau bang nut
   khach + chon tieng Anh, roi chuyen track sang tieng Trung).
   Assert: (1) du 12 kich ban noi / 8 tinh huong / 8 bai viet, moi muc du
   truong khong rong; (2) luong noi (nghe luot + toan doan bang giong
   zh-CN, soi guong, khong diem AI); (3) nhap vai (thoai doi tac nghe
   duoc, luot nguoi hoc hien du chu + pinyin, tong ket + lam lai);
   (4) viet (sap xep cham dung/sai + sai vao So loi sai, dien tu cham
   ngay, viet tu do doi chieu mau 2 cot + viet lai, luu ca hai ban,
   khong AI cham); (5) ban do + luyen tap du nut 3 phan he moi theo
   chang; (6) session target di qua noi -> nhap vai -> viet sau nghe
   roi moi sang chang ke; (7) khong con chu "hoc noi" cho chang 2-3.
   Khong hoan doi file that. */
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
      }, 0); return r;
    },
  };
}


function openAllLazy(w, tr) {
  /* v170 N3: ban do nap luoi — mo het than chuong/chang chua nap truoc khi dem.
     EN: bam nut [data-chapter] cua section chua [data-lazy-body];
     ZH: bam summary cua details[data-zhlazy]; TC/TP: bam nut [data-stage-node]
     cua section chua [data-lazy-stage]. Nap dong bo ngay khi bam. */
  var guard = 0;
  if (tr === "en") {
    while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
      var sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
      var btn = sec && sec.querySelector("[data-chapter]");
      if (!btn) break;
      btn.click();
    }
  } else if (tr === "zh") {
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 50) { /* SUA 13/12 v300 N5: chặng xa nap luoi thanh nhieu details data-zhlazy — guard 10 khong mo het (moi mo duoc 314/442 bo); tang len 50 de khoi phuc so dem v299. */
      var det = w.document.querySelector("#app [data-zhlazy]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else {
    while (w.document.querySelector("#app [data-lazy-stage]") && guard++ < 10) {
      var sec2 = w.document.querySelector("#app [data-lazy-stage]").closest("section");
      var btn2 = sec2 && sec2.querySelector("[data-stage-node]");
      if (!btn2) break;
      btn2.click();
    }
  }
}

function loadWindow() {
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
  /* PIN-B3 v304 S1: nut land da bo; onboarding 1 man chan tab — dat track ZH + state truc tiep. */
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.track='zh'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return { dom, w };
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function toZh(w) { click(w, '[data-track-switch="zh"]'); }
/* SUA 28/10 (dot trung T-V1): quiz Trung xao dap an luc render — tra loi theo TEXT
   dap an dung, khong bam theo chi so goc. */
function btnZhText(w, q, wrong) {
  const correct = q.o[q.a];
  const btns = qa(w, "[data-zhq]");
  const b = wrong ? btns.find((x) => (x.textContent || "") !== correct) : btns.find((x) => (x.textContent || "") === correct);
  if (!b) throw new Error("không thấy nút đáp án " + (wrong ? "sai" : "đúng") + " câu " + q.q);
  return b;
}
function answerAllZhQuiz(w, qs) {
  for (let i = 0; i < qs.length; i++) {
    btnZhText(w, qs[i], false).click();
    click(w, "#zhQuizNext");
  }
}
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}


/* ============ A: du lieu 3 phan he moi ============ */
console.log("\n== A: dữ liệu 3 phân hệ mới ==");
{
  const { w } = loadWindow();
  const sp = w.eval("ZH_SPEAK"), ro = w.eval("ZH_ROLE"), wr = w.eval("ZH_WRITE");
  /* PHA 3 (probe: noi tong 41 = chang 2: 8, chang 3: 9, chang 4/5/6: 8 moi chang). */
  check("SUA 30/12 v328: Noi 68->90 (+22 kich ban chặng 7); A1 du 90 kich ban noi (SUA 05/12 v283: 67->68 do +1 kich ban Noi van hoa S4 (chang 4: 11->12); SUA v268 L11: chang 1: 11->12, chang 6: 10->11; pha 3 + B8 + SUA 31/10 dot 17: chang 1: 10, chang 2: 10, chang 3: 10, chang 4: 10, chang 5: 10, chang 6: 10; cu 51; SUA 01/11 dot noi-dung-giai-tri: chang 1: 10->11 do cum 7)", sp.length === 90 && sp.filter((x) => x.stage === 1).length === 12 && sp.filter((x) => x.stage === 2).length === 11 && sp.filter((x) => x.stage === 3).length === 11 && sp.filter((x) => x.stage === 4).length === 12 && sp.filter((x) => x.stage === 5).length === 11 && sp.filter((x) => x.stage === 6).length === 11, "found " + sp.length);
  let badS = [];
  sp.forEach((s) => {
    if (!(s.id && s.title && s.topic && s.hook)) badS.push(s.id + ":thieu-truong"); /* SUA 14/12 v301 U1: bo "&& s.note" — U1 bo note boilerplate khoi bai Noi; cau huong dan v294 S2-2 da khoi phuc rieng lam note 68 bai (xem test_v294_fix_f.js S2-2), nhung check cau truc nay khong yeu cau note nua */
    if (!((s.lines || []).length >= 4)) badS.push(s.id + ":lines");
    (s.lines || []).forEach((ln) => { if (!(ln.sp && ln.han && ln.py && ln.vi)) badS.push(s.id + ":line-truong"); });
    /* SUA 14/12 v301 U1: bo yeu cau tung bai "ghi ro khong co AI cham" (SUA v268 V17 cu) — cong bo nay ve Tro giup → Cach tinh diem → "Diem HSK" 1 lan, xem B6 */
  });
  check("A2 moi kich ban du truong, >=4 luot du han/py/vi (SUA 14/12 v301 U1: bo yeu cau note tung bai + 'ghi ro khong co AI cham' tung bai — cong bo AI ve Tro giup 1 lan, xem B6)", badS.length === 0, badS.join(","));
  const topics = sp.map((x) => x.topic).join("|");
  check("A3 noi du 12 chu de doi song", ["Chào hỏi", "Gia đình", "Trường học", "Mua sắm", "Ăn uống", "Thời tiết", "Đi làm", "Đi lại", "Sức khỏe", "Bạn bè", "Du lịch", "Sở thích"].every((t) => topics.includes(t)), topics);
  /* PHA 3 (probe: nhap vai tong 31 = chang 2: 6, chang 3: 7, chang 4/5/6: 6 moi chang). */
  check("SUA 30/12 v328: Nhap vai 39->48 (+9 kich ban chặng 7); A4 du 48 tinh huong nhap vai (SUA 05/12 v283: 38->39 do +1 tinh huong Nhap vai van hoa S4 (chang 4: 7->8); SUA v268 L11: chang 1: 1->2, chang 6: 6->7; pha 3 + B8: chang 1: 1, chang 2: 7, chang 3: 8, chang 4: 7, chang 5: 7, chang 6: 6)", ro.length === 48 && ro.filter((x) => x.stage === 1).length === 2 && ro.filter((x) => x.stage === 2).length === 7 && ro.filter((x) => x.stage === 3).length === 8 && ro.filter((x) => x.stage === 4).length === 8 && ro.filter((x) => x.stage === 5).length === 7 && ro.filter((x) => x.stage === 6).length === 7, "found " + ro.length);
  let badR = [];
  ro.forEach((r) => {
    if (!(r.id && r.title && r.setting && r.you && r.partner && r.goal && r.tip && r.note)) badR.push(r.id + ":thieu-truong");
    if (!((r.turns || []).some((t) => t.from === "partner") && (r.turns || []).some((t) => t.from === "you"))) badR.push(r.id + ":from");
    (r.turns || []).forEach((t) => { if (!(t.from && t.han && t.py && t.vi)) badR.push(r.id + ":turn-truong"); });
    if (!((r.chunks || []).length >= 3)) badR.push(r.id + ":chunks");
    if (!(r.note || "").includes("không có AI chấm")) badR.push(r.id + ":thieu-khong-co-ai-cham"); /* SUA v268 V17 */
  });
  check("A5 moi tinh huong du truong, co ca luot doi tac + luot nguoi hoc, >=3 cum cau", badR.length === 0, badR.join(","));
  const roleTxt = ro.map((x) => x.title + " " + x.setting).join("|");
  check("A6 nhap vai du 8 tinh huong yeu cau", ["cửa hàng", "nhà hàng", "Hỏi đường", "trường", "khám bệnh", "bến xe", "khách sạn", "Gọi điện"].every((t) => roleTxt.toLowerCase().includes(t.toLowerCase())), roleTxt);
  /* PHA 3 (probe: viet tong 32 = order 15, fill 9, free 8). */
  check("SUA 30/12 v328: Viet 77->118 (sap xep 35->41, dien tu 22->30, viet tu do 12->39, bai luan 8 khong doi); A7 du 118 bai viet (SUA 31/10 dot 17: +15 sap xep dot 17, dem that tu mang ZH_WRITE): sap xep 41, dien tu 30, viet tu do 39, bai luan 1; cu 45 (16/21/8); SUA 01/11 dot noi-dung-giai-tri: +1 dien tu cum 7 chang 1; SUA 03/11 dot (e2): +4 viet tu do (2 chang 5 + 2 chang 6); SUA v214 (d): +5 bai Viet mock (order +4, essay +1)", wr.length === 118 && wr.filter((x) => x.kind === "order").length === 41 && wr.filter((x) => x.kind === "fill").length === 30 && wr.filter((x) => x.kind === "free").length === 39 && wr.filter((x) => x.kind === "essay").length === 8, wr.map((x) => x.kind).join(","));
  let badW = [];
  wr.forEach((x) => {
    if (!(x.id && x.title && x.kind && x.prompt)) badW.push(x.id + ":thieu-truong"); /* SUA 14/12 v301 U1: bo "&& x.note" — U1 bo 54 note Viet boilerplate, thong tin chung ve Tro giup 1 lan; giu yeu cau :free ben duoi (bai viet tu do van phai ghi AI cham VIP/tu doi chieu trong note) */
    if (x.kind === "order" && (!((x.words || []).length >= 4) || !x.why)) badW.push(x.id + ":order");
    if (x.kind === "fill" && (!((x.questions || []).length >= 2) || x.questions.some((q) => !(q.q && (q.o || []).length >= 2 && q.a >= 0 && q.why)))) badW.push(x.id + ":fill");
    if (x.kind === "free" && (!(x.model && x.analysis && (x.phrases || []).length >= 2) || !(x.note || "").includes("AI chấm 4 tiêu chí") || !(x.note || "").includes("tự đối chiếu"))) badW.push(x.id + ":free"); /* SUA v268 V16: note moi ghi "AI cham 4 tieu chi cho VIP...; tai khoan thuong tu doi chieu" */
  });
  check("A8 moi bai viet du truong theo dang (sap xep/dien tu/viet tu do doi chieu mau) (SUA 14/12 v301 U1: bo yeu cau note chung tung bai)", badW.length === 0, badW.join(","));
}

/* ============ B: noi — nghe luot + toan doan + shadowing ============ */
console.log("\n== B: nói — nghe lượt + toàn đoạn ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.SpeechSynthesisUtterance = function (t) { this.text = t; };
  w.speechSynthesis = { cancel() {}, speak(u) { w.__spoken = u; }, getVoices() { return []; } };
  w.eval("lessonStart = Date.now(); openLesson({type:'zhSpeak', idx:0})");
  const appTxt = txt(w, "#app") || "";
  check("B1 mo kich ban chao hoi: thay hook + cach noi nhai + nut Nghe toan doan", appTxt.includes("你好！你叫什么名字？") && appTxt.includes("Một lượt một màn") && !!w.document.querySelector("#zhSpeakAll"), appTxt.slice(0, 200));
  check("B2 kich ban co 4 nut Nghe luot + 4 nut Soi guong (SUA 14/12 v301 U1: bo 'ghi ro khong cham diem AI' o man bai — cong bo nay ve Tro giup → Cach tinh diem → \"Diem HSK\" 1 lan, xem B6)", qa(w, "[data-zhspeakline]").length === 1 && qa(w, "[data-zhspeakmirror]").length === 1 /* SUA 11/12 v294: 1 luot/man */, "lines=" + qa(w, "[data-zhspeakline]").length);
  qa(w, "[data-zhspeakline]")[0].click();
  check("B3 bam Nghe luot 1: doc dung cau bang giong zh-CN", !!w.__spoken && w.__spoken.text === "你好！你叫什么名字？" && w.__spoken.lang === "zh-CN", w.__spoken ? w.__spoken.text + "/" + w.__spoken.lang : "không đọc");
  check("B3b M6: moi nghe 1/4 luot thi nut Da luyen xong van khoa (disabled)", !!w.document.querySelector("#zhSpeakDone") && w.document.querySelector("#zhSpeakDone").disabled === true);
  click(w, "#zhSpeakAll");
  const expectAll = w.eval("ZH_SPEAK[0].lines.map(function(l){return l.han;}).join(' ')");
  check("B4 bam Nghe toan doan: doc dung ca doan hoi thoai", !!w.__spoken && w.__spoken.text === expectAll, w.__spoken ? w.__spoken.text : "không đọc");
  click(w, "#zhSpeakDone");
  const finTxt = txt(w, "#app") || "";
  check("B5 bam Da luyen xong: tong ket + ghi zhDone zhSpeak:chaohoi (SUA 14/12 v301 U1b: bo 'khong diem AI' o man ket thuc — U1b cat menh de 'bai luyen nay khong co AI cham 4 tieu chi.' o man nay, cong bo ve Tro giup 1 lan, xem B6)", finTxt.includes("Xong kịch bản nói!") && w.eval("!!state.zhDone['zhSpeak:chaohoi']") === true, finTxt.slice(0, 200));
  /* B6 (SUA 14/12 v301 U1/U1b): cong bo "khong co AI cham" 1 lan o Tro giup — thay cho A2/B2/B5 cu (tung bai Noi + man ket thuc). */
  w.eval("state.track='zh'; viewGuide(document.querySelector('#app'))");
  const guideTxt = txt(w, "#app") || "";
  check("B6 Tro giup → Cach tinh diem → \"Diem HSK\" ghi ro 1 lan: bai luyen Noi khong co AI cham 4 tieu chi, AI cham chi o HSKK VIP (SUA 14/12 v301 U1/U1b: chuyen cong bo 'khong co AI cham' tung bai Noi + man ket thuc ve Tro giup 1 lan)", guideTxt.includes("Điểm HSK") && guideTxt.includes("không có AI chấm 4 tiêu chí") && guideTxt.includes("AI chấm 4 tiêu chí chỉ ở bài thi Nói HSKK, dành cho VIP"), guideTxt.slice(0, 300));
}

/* ============ C: nhap vai — doi tac nghe duoc, luot nguoi hoc du han+py ============ */
console.log("\n== C: nhập vai ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.SpeechSynthesisUtterance = function (t) { this.text = t; };
  w.speechSynthesis = { cancel() {}, speak(u) { w.__spoken = u; }, getVoices() { return []; } };
  w.eval("lessonStart = Date.now(); openLesson({type:'zhRole', idx:0})");
  const thTxt = txt(w, "#app") || "";
  check("C1 man ly thuyet: vai nguoi hoc + vai doi tac + muc tieu + cum cau + nut Vao luyen tap", thTxt.includes("Khách mua hàng") && thTxt.includes("Nhân viên cửa hàng") && thTxt.includes("Hỏi giá") && thTxt.includes("Cụm câu dùng được") && !!w.document.querySelector("#zhRoleStart"), thTxt.slice(0, 200));
  click(w, "#zhRoleStart");
  const prTxt = txt(w, "#app") || "";
  check("C2 vao luyen tap: luot doi tac co nut Nghe, luot nguoi hoc hien du chu + pinyin", qa(w, "[data-zhroleline]").length >= 3 && prTxt.includes("Lượt của bạn — đọc thành tiếng") && prTxt.includes("我想买一件毛衣。") && prTxt.includes("Wǒ xiǎng mǎi yī jiàn máoyī.") /* v168 (N9): pinyin viet thanh goc yī, khong phai dang doc yí */, "rolelines=" + qa(w, "[data-zhroleline]").length);
  qa(w, "[data-zhroleline]")[0].click();
  check("C3 bam Nghe luot doi tac: doc dung cau bang giong zh-CN", !!w.__spoken && w.__spoken.text === "欢迎光临！您想买什么？" && w.__spoken.lang === "zh-CN", w.__spoken ? w.__spoken.text : "không đọc");
  check("C3b M6: moi nghe 1 luot doi tac thi nut Da luyen xong van khoa (disabled)", !!w.document.querySelector("#zhRoleDone") && w.document.querySelector("#zhRoleDone").disabled === true);
  qa(w, "[data-zhroleline]").slice(1).forEach(function (b) { b.click(); });
  click(w, "#zhRoleDone");
  const finTxt = txt(w, "#app") || "";
  check("C4 bam Da luyen xong: tong ket + lam lai + ghi zhDone zhRole:cuahang", finTxt.includes("luyện xong tình huống") && !!w.document.querySelector("#btnRedo") && w.eval("!!state.zhDone['zhRole:cuahang']") === true, finTxt.slice(0, 200));
  click(w, "#btnRedo");
  check("C5 bam Lam lai: tro lai man luyen tap (khong can qua ly thuyet)", !!w.document.querySelector("#zhRoleDone") && (txt(w, "#app") || "").includes("Lượt của bạn — đọc thành tiếng"));
}

/* ============ D: viet sap xep — cham dung/sai, sai vao So loi sai ============ */
console.log("\n== D: viết sắp xếp ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("lessonStart = Date.now(); openLesson({type:'zhWrite', idx:0})");
  check("D1 mo bai sap xep: thay de bai + 5 nut tu", (txt(w, "#app") || "").includes("hôm nay tôi đi học ở trường") && qa(w, "[data-zhorder]").length === 5, "words=" + qa(w, "[data-zhorder]").length);
  // Xep sai co y: bam theo thu tu hien thi (thu tu dao nguoc cua dap an).
  qa(w, "[data-zhorder]").forEach((b) => b.click());
  click(w, "#zhOrderCheck");
  check("D2 xep sai: bao Chua dung + hien cau dung + ghi So loi sai", (txt(w, "#app") || "").includes("Chưa đúng") && (txt(w, "#app") || "").includes("我今天去学校上课") && w.eval("!!state.zhHard['quiz:zhWrite:sapxep-chaohoi:0']") === true, (txt(w, "#app") || "").slice(0, 200));
  click(w, "#zhOrderRetry");
  check("D3 bam Thu lai: nut tu hien lai day du", qa(w, "[data-zhorder]").length === 5);
  ["我", "今天", "去", "学校", "上课"].forEach((wd) => { const b = w.document.querySelector('[data-zhorder="' + wd + '"]'); if (!b) throw new Error("không thấy từ " + wd); b.click(); });
  click(w, "#zhOrderCheck");
  check("D4 xep dung: bao Dung roi + nut Xong bai", (txt(w, "#app") || "").includes("Đúng rồi!") && !!w.document.querySelector("#zhOrderFinish"));
  click(w, "#zhOrderFinish");
  check("D5 xong bai sap xep: tong ket + ghi zhDone zhWrite:sapxep-chaohoi", (txt(w, "#app") || "").includes("Xong bài viết!") && w.eval("!!state.zhDone['zhWrite:sapxep-chaohoi']") === true);
}

/* ============ E: viet dien tu — cham dung/sai ngay ============ */
console.log("\n== E: viết điền từ ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("lessonStart = Date.now(); openLesson({type:'zhWrite', idx:3})");
  check("E1 mo bai dien tu: thay de bai + nut Lam bai (2 cau)", (txt(w, "#app") || "").includes("các câu về gia đình") && !!w.document.querySelector("#zhWriteStart"));
  click(w, "#zhWriteStart");
  check("E2 vao lam bai: hien Cau 1/2", (txt(w, "#app") || "").includes("Câu 1/2"));
  const qs = w.eval("ZH_WRITE[3].questions");
  btnZhText(w, qs[0], true).click(); // chon SAI theo text (xao render)
  check("E3 chon sai cau 1: bao Chua dung + dap an dung", (txt(w, "#app") || "").includes("Chưa đúng") && (txt(w, "#app") || "").includes("四"));
  click(w, "#zhQuizNext");
  const qs2 = w.eval("ZH_WRITE[3].questions");
  btnZhText(w, qs2[1], false).click(); // chon DUNG theo text (xao render)
  click(w, "#zhQuizNext");
  check("E4 lam het 2 cau: tong ket + ghi zhDone + cau sai vao So loi sai", (txt(w, "#app") || "").includes("Xong bài luyện!") && w.eval("!!state.zhDone['zhWrite:dientu-giadinh']") === true && w.eval("!!state.zhHard['quiz:zhWrite:dientu-giadinh:0']") === true, (txt(w, "#app") || "").slice(0, 200));
}

/* ============ F: viet tu do — Builder 6 buoc (v185), doi chieu 2 cot, luu ca hai ban, khong AI ============ */
console.log("\n== F: viết tự do 6 bước ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("lessonStart = Date.now(); openLesson({type:'zhWrite', idx:6})");
  check("F1 buoc 0: de bai + o tom tat de (Builder 6 buoc v185)", (txt(w, "#app") || "").includes("giới thiệu bản thân") && !!w.document.querySelector("#wbRestate"));
  click(w, "#wbNext"); // 0 -> 1
  w.document.querySelector("#wbIdeas").value = "Ý 1: tên.\nÝ 2: tuổi.\nÝ 3: sở thích.";
  click(w, "#wbNext"); // 1 -> 2
  w.document.querySelector("#wbOutline").value = "Mở đầu: chào.\nThân bài: tên, tuổi, sở thích.\nKết bài: hết.";
  click(w, "#wbNext"); // 2 -> 3
  check("F1b buoc 3: o go chu Han + ghi cach go pinyin chon chu", !!w.document.querySelector(".wbSent") && (txt(w, "#app") || "").includes("gõ pinyin"));
  w.document.querySelector(".wbSent").value = "大家好！我叫小明。我是学生。";
  click(w, "#wbNext"); // 3 -> 4
  click(w, "#wbNext"); // 4 -> 5
  const cmpTxt = txt(w, "#app") || "";
  check("F2 buoc 5: doi chieu 2 cot (Ban cua ban + Bai mau) + ghi ro AI cham VIP + tu doi chieu (SUA v268 V16)", cmpTxt.includes("Bản của bạn") && cmpTxt.includes("Bài mẫu") && cmpTxt.includes("大家好！我叫小明。我今年二十岁。") && cmpTxt.includes("AI chấm 4 tiêu chí cho VIP") && cmpTxt.includes("tự đối chiếu"), cmpTxt.slice(0, 300));
  check("F3 buoc 5: o viet lai ban sua", !!w.document.querySelector("#wbRewrite"));
  w.document.querySelector("#wbRewrite").value = "大家好！我叫小明。我今年二十岁。我是学生。我喜欢看书。";
  click(w, "#wbSave");
  const finTxt = txt(w, "#app") || "";
  check("F4 luu ban sua: tong ket 6 buoc + luu ca hai ban + ghi zhDone, khong co Band AI", finTxt.includes("hoàn thành bài viết 6 bước") && w.eval("!!state.writingAttempts['zhWrite:viet-gioithieu']") === true && w.eval("state.writingAttempts['zhWrite:viet-gioithieu'].draft") === "大家好！我叫小明。我是学生。" && w.eval("state.writingAttempts['zhWrite:viet-gioithieu'].rewrite").includes("我喜欢看书") && w.eval("!!state.zhDone['zhWrite:viet-gioithieu']") === true && !finTxt.includes("Band AI"), finTxt.slice(0, 200));
}

/* ============ G: ban do co nut 3 phan he moi theo chang ============ */
console.log("\n== G: bản đồ ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("go('roadmap')");
  openAllLazy(w, "zh"); /* v170 N3: nut module o chang nap luoi */
  check("SUA 30/12 v328: nut noi 68->90, nut nhap vai 39->48, nut viet 77->118 (chặng 7); G1 ban do co 90 nut noi + 48 nut nhap vai + 118 nut viet (SUA 05/12 v283: nut noi 67->68, nut nhap vai 38->39 do van hoa S4; SUA v268 L11) (SUA 31/10 dot 17: cu 51/32/45; SUA 01/11 dot noi-dung-giai-tri: +cum 7 chang 1; SUA 03/11 dot (e2): nut viet +4; SUA v214 (d): nut viet +5)", qa(w, "[data-zhspeak]").length === 90 && qa(w, "[data-zhrole]").length === 48 && qa(w, "[data-zhwrite]").length === 118,
    "speak=" + qa(w, "[data-zhspeak]").length + " role=" + qa(w, "[data-zhrole]").length + " write=" + qa(w, "[data-zhwrite]").length);
  check("G2 ban do khong con chu hoc noi cho chang 2-3", !(txt(w, "#app") || "").includes("học nối"));
  const spNode = qa(w, "[data-zhspeak]").find((b) => (b.textContent || "").includes("Nói: Mua quần áo"));
  check("G3 bam nut noi chang 2 (Mua quan ao) tu ban do: mo dung kich ban", !!spNode && (spNode.click(), w.eval("curLesson.type") === "zhSpeak" && w.eval("curLesson.idx") === 3), "cur=" + w.eval("curLesson && curLesson.type"));
  w.eval("go('roadmap')"); // G3 da mo bai noi: quay lai ban do truoc khi bam nut viet.
  openAllLazy(w, "zh"); /* v170 N3: ban do ve lai trang thai nap luoi */
  const wrNode = qa(w, "[data-zhwrite]").find((b) => (b.textContent || "").includes("Viết: Kể về cuối tuần"));
  check("G4 bam nut viet chang 3 (Ke ve cuoi tuan) tu ban do: mo dung bai viet", !!wrNode && (wrNode.click(), w.eval("curLesson.type") === "zhWrite" && w.eval("curLesson.idx") === 7), "cur=" + w.eval("curLesson && curLesson.type"));
}

/* ============ H: tab Luyen tap co 3 nhom moi ============ */
console.log("\n== H: tab Luyện tập ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("go('practice')");
  /* SUA 13/12 v300 N4: cum G1-G6 bi park luc mo tab — mo het cum truoc roi moi dem/doc. H3 van FAIL: 2 nut chinh o tab Luyen tap — nghi hoi quy cho coordinator quyet, khong doi pin. */
  (function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
  const appTxt = txt(w, "#app") || "";
  check("SUA 30/12 v328: nhan tab Luyen tap 1-6 -> 1-7 (index.html:34981-34983 da doi theo v328 B1); H1 tab Luyen tap co 3 nhom moi (Noi/Nhap vai/Viet chang 1-7, dot B8)", appTxt.includes("Nói chặng 1–7") && appTxt.includes("Nhập vai chặng 1–7") && appTxt.includes("Viết chặng 1–7"), appTxt.slice(0, 400));
  /* PHA 3 — SUA LAI SAU KHI PROBE TAB LUYEN TAP: tab chi liet ke chang 2-4; so nut
     that la noi 8+9+8=25, nhap vai 6+7+6=19, viet 7+7+6=20 (probe). Chang 5-6 vao qua ban do. */
  check("SUA 30/12 v328: nut noi 68->90, nut nhap vai 39->48, nut viet 77->118 (chặng 7); H2 tab Luyen tap co du nut phan he chang 1-6 (90/48/118, SUA 05/12 v283: nut noi 67->68, nut nhap vai 38->39 do van hoa S4; SUA v268 L11: SUA 31/10 dot 17: cu 51/32/45; SUA 01/11 dot noi-dung-giai-tri: +cum 7 chang 1; SUA 03/11 dot (e2): nut viet +4; SUA v214 (d): nut viet 65->70)", qa(w, "[data-zhspeak]").length === 90 && qa(w, "[data-zhrole]").length === 48 && qa(w, "[data-zhwrite]").length === 118);
  check("H3 tab Luyen tap van chi 1 nut chinh (Tiep theo nen luyen)", qa(w, ".btn-primary").length === 1, "found " + qa(w, ".btn-primary").length);
  const rNode = qa(w, "[data-zhrole]").find((b) => (b.textContent || "").includes("Nhập vai: Ở cửa hàng"));
  check("H4 bam nut nhap vai tu tab Luyen tap: mo dung tinh huong", !!rNode && (rNode.click(), w.eval("curLesson.type") === "zhRole" && w.eval("curLesson.idx") === 0), "cur=" + w.eval("curLesson && curLesson.type"));
}

/* ============ I: session target di qua phan he moi dung thu tu sau nghe ============ */
console.log("\n== I: session target ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("state.zhEntryPlaced = {stage: 2, score: 5, total: 10, at: Date.now()}");
  w.eval("zhStageSets(2).forEach(function(d){ state.zhPos[d.key] = d.set.cards.length; })");
  w.eval("ZH_GRAMMAR.forEach(function(g){ if(g.stage===2) state.zhDone['zhGram:'+g.id]=true; }); ZH_READING.forEach(function(r){ if(r.stage===2) state.zhDone['zhRead:'+r.id]=true; }); ZH_LISTENING.forEach(function(r){ if(r.stage===2) state.zhDone['zhListen:'+r.id]=true; });");
  const t1 = w.eval("zhSessionTarget()");
  check("I1 xong het ngu phap/doc/nghe chang 2: target la kich ban noi chang 2 dau tien", t1 && t1.lesson && t1.lesson.type === "zhSpeak" && (t1.type || "").includes("Nói chặng 2"), JSON.stringify(t1 && { title: t1.title, type: t1.type, lesson: t1.lesson }));
  w.eval("ZH_SPEAK.forEach(function(s){ if(s.stage===2) state.zhDone['zhSpeak:'+s.id]=true; });");
  const t2 = w.eval("zhSessionTarget()");
  check("I2 xong het noi chang 2: target la tinh huong nhap vai chang 2 dau tien", t2 && t2.lesson && t2.lesson.type === "zhRole" && (t2.type || "").includes("Nhập vai chặng 2"), JSON.stringify(t2 && { title: t2.title, type: t2.type, lesson: t2.lesson }));
  w.eval("ZH_ROLE.forEach(function(r){ if(r.stage===2) state.zhDone['zhRole:'+r.id]=true; });");
  const t3 = w.eval("zhSessionTarget()");
  check("I3 xong het nhap vai chang 2: target la bai viet chang 2 dau tien", t3 && t3.lesson && t3.lesson.type === "zhWrite" && (t3.type || "").includes("Viết chặng 2"), JSON.stringify(t3 && { title: t3.title, type: t3.type, lesson: t3.lesson }));
  w.eval("ZH_WRITE.forEach(function(x){ if(x.stage===2) state.zhDone['zhWrite:'+x.id]=true; });");
  const t4 = w.eval("zhSessionTarget()");
  /* SUA 29/11 v266 W3 X1: kiem tra cuoi chang la buoc cuoi cua chang — xong het
     phan he thi target la bai kiem tra cuoi chang 2, xong bai kiem tra moi sang chang 3.
     SUA 25/12 GĐ2 B-S3-03: node Viet chu zhStroke chen truoc kiem tra cuoi chang nen
     xong het phan he thi target la buoc Viet chu chang 2 truoc; mo buoc nay tu lo trinh
     (zhOpenTarget -> zhAwardOnce 'zhStroke:stage2') roi lam kiem tra moi sang chang 3. */
  check("I4 xong het phan he chang 2 (ke ca noi/nhap vai/viet): target la buoc Viet chu chang 2 (SUA 25/12 GĐ2: node zhStroke truoc kiem tra cuoi chang)", t4 && t4.lesson && t4.lesson.type === "zhStroke" && (t4.type || "").includes("Viết chữ chặng 2"), JSON.stringify(t4 && { title: t4.title, type: t4.type }));
  w.eval("state.zhDone['zhStroke:stage2']=true;"); /* GĐ2: mo buoc Viet chu tu lo trinh danh dau xong (nhu zhOpenTarget) */
  w.eval("state.zhChapterTestDone[2]=true;");
  const t4b = w.eval("zhSessionTarget()");
  check("I4 xong het phan he chang 2 (ke ca noi/nhap vai/viet): target sang bo chang 3 that — muc ngu phap 把 (SUA 29/12 v327: truoc day la bo tu vung)", t4b && (t4b.type || "").includes("chặng 3") && t4b.lesson && t4b.lesson.type === "zhGram", JSON.stringify(t4b && { title: t4b.title, type: t4b.type }));
  const { w: w2 } = loadWindow();
  toZh(w2);
  w2.eval("ZH_PH_STEPS.forEach(function(s){ state.zhPhDone[s.id]=true; }); state.zhPos['starter']=20;");
  /* PHA 3: danh dau ca 5 bo HSK1 chang 1 xong (truoc day chang 1 chi co khoi dong),
     de I5 xet dung truong hop "xong het chang 2" (giu nguyen ky vong sang chang 3). */
  w2.eval("zhStageSets(1).forEach(function(d){ state.zhPos[d.key] = d.set.cards.length; });");
  w2.eval("zhStageSets(2).forEach(function(d){ state.zhPos[d.key] = d.set.cards.length; });");
  w2.eval("ZH_GRAMMAR.forEach(function(g){ if(g.stage===2) state.zhDone['zhGram:'+g.id]=true; }); ZH_READING.forEach(function(r){ if(r.stage===2) state.zhDone['zhRead:'+r.id]=true; }); ZH_LISTENING.forEach(function(r){ if(r.stage===2) state.zhDone['zhListen:'+r.id]=true; }); ZH_SPEAK.forEach(function(s){ if(s.stage===2) state.zhDone['zhSpeak:'+s.id]=true; }); ZH_ROLE.forEach(function(r){ if(r.stage===2) state.zhDone['zhRole:'+r.id]=true; }); ZH_WRITE.forEach(function(x){ if(x.stage===2) state.zhDone['zhWrite:'+x.id]=true; });");
  /* DOT B8 (28/10/2026): chang 1 nay co mo-dun rieng, truong hop "xong het chang 2" phai danh dau ca mo-dun chang 1 xong thi target moi sang bo chang 3. */
  w2.eval("ZH_GRAMMAR.forEach(function(g){ if(g.stage===1) state.zhDone['zhGram:'+g.id]=true; }); ZH_READING.forEach(function(r){ if(r.stage===1) state.zhDone['zhRead:'+r.id]=true; }); ZH_LISTENING.forEach(function(r){ if(r.stage===1) state.zhDone['zhListen:'+r.id]=true; }); ZH_SPEAK.forEach(function(s){ if(s.stage===1) state.zhDone['zhSpeak:'+s.id]=true; }); ZH_ROLE.forEach(function(r){ if(r.stage===1) state.zhDone['zhRole:'+r.id]=true; }); ZH_WRITE.forEach(function(x){ if(x.stage===1) state.zhDone['zhWrite:'+x.id]=true; });");
  w2.eval("state.zhDone['zhRad:radicals']=true; state.zhDone['zhRad:zhezi']=true;"); /* SUA 19/12 v308: danh dau 2 buoc zhRad moi xong de target khong ket o Bo thu */
  const t5 = w2.eval("zhSessionTarget()");
  /* SUA 29/11 v266 W3 X1: kiem tra cuoi chang la buoc cuoi cua chang — xong het
     chang 1+2 thi target la buoc Viet chu chang 1 (chua xong) — SUA 25/12 GĐ2 B-S3-03:
     node Viet chu zhStroke chen truoc kiem tra cuoi chang nen buoc Viet chu chang 1
     dung truoc ca 2 bai kiem tra; mo xong 2 buoc Viet chu + xong ca 2 bai kiem tra
     moi sang chang 3. */
  check("I5 luong chung, xong het chang 2: target la buoc Viet chu chang 1 (chua xong) (SUA 25/12 GĐ2: node zhStroke truoc kiem tra cuoi chang)", t5 && t5.lesson && t5.lesson.type === "zhStroke" && (t5.type || "").includes("Viết chữ chặng 1"), JSON.stringify(t5 && { title: t5.title, type: t5.type }));
  w2.eval("state.zhDone['zhStroke:stage1']=true; state.zhDone['zhStroke:stage2']=true;"); /* GĐ2: mo 2 buoc Viet chu tu lo trinh danh dau xong (nhu zhOpenTarget) */
  w2.eval("state.zhChapterTestDone[1]=true; state.zhChapterTestDone[2]=true;");
  const t5b = w2.eval("zhSessionTarget()");
  check("I5 luong chung, xong het chang 2: target sang bo chang 3, khong ket o phan he cu — muc ngu phap 把 (SUA 29/12 v327: truoc day la bo tu vung)", t5b && t5b.lesson && t5b.lesson.type === "zhGram" && (t5b.type || "").includes("chặng 3"), JSON.stringify(t5b && { title: t5b.title, type: t5b.type }));
}

console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
process.exit(0);
