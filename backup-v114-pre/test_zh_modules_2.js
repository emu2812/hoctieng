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
      }, 0); return r;
    },
  };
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
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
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
  check("A1 du 61 kich ban noi (pha 3 + B8 + SUA 31/10 dot 17: chang 1: 10, chang 2: 10, chang 3: 10, chang 4: 10, chang 5: 10, chang 6: 10; cu 51; SUA 01/11 dot noi-dung-giai-tri: chang 1: 10->11 do cum 7)", sp.length === 61 && sp.filter((x) => x.stage === 1).length === 11 && sp.filter((x) => x.stage === 2).length === 10 && sp.filter((x) => x.stage === 3).length === 10 && sp.filter((x) => x.stage === 4).length === 10 && sp.filter((x) => x.stage === 5).length === 10 && sp.filter((x) => x.stage === 6).length === 10, "found " + sp.length);
  let badS = [];
  sp.forEach((s) => {
    if (!(s.id && s.title && s.topic && s.hook && s.note)) badS.push(s.id + ":thieu-truong");
    if (!((s.lines || []).length >= 4)) badS.push(s.id + ":lines");
    (s.lines || []).forEach((ln) => { if (!(ln.sp && ln.han && ln.py && ln.vi)) badS.push(s.id + ":line-truong"); });
    if (!(s.note || "").includes("chờ nâng cấp")) badS.push(s.id + ":thieu-cho-nang-cap");
  });
  check("A2 moi kich ban du truong, >=4 luot du han/py/vi, ghi ro AI cho nang cap", badS.length === 0, badS.join(","));
  const topics = sp.map((x) => x.topic).join("|");
  check("A3 noi du 12 chu de doi song", ["Chào hỏi", "Gia đình", "Trường học", "Mua sắm", "Ăn uống", "Thời tiết", "Đi làm", "Đi lại", "Sức khỏe", "Bạn bè", "Du lịch", "Sở thích"].every((t) => topics.includes(t)), topics);
  /* PHA 3 (probe: nhap vai tong 31 = chang 2: 6, chang 3: 7, chang 4/5/6: 6 moi chang). */
  check("A4 du 32 tinh huong nhap vai (pha 3 + B8: chang 1: 1, chang 2: 6, chang 3: 7, chang 4: 6, chang 5: 6, chang 6: 6)", ro.length === 32 && ro.filter((x) => x.stage === 1).length === 1 && ro.filter((x) => x.stage === 2).length === 6 && ro.filter((x) => x.stage === 3).length === 7 && ro.filter((x) => x.stage === 4).length === 6 && ro.filter((x) => x.stage === 5).length === 6 && ro.filter((x) => x.stage === 6).length === 6, "found " + ro.length);
  let badR = [];
  ro.forEach((r) => {
    if (!(r.id && r.title && r.setting && r.you && r.partner && r.goal && r.tip && r.note)) badR.push(r.id + ":thieu-truong");
    if (!((r.turns || []).some((t) => t.from === "partner") && (r.turns || []).some((t) => t.from === "you"))) badR.push(r.id + ":from");
    (r.turns || []).forEach((t) => { if (!(t.from && t.han && t.py && t.vi)) badR.push(r.id + ":turn-truong"); });
    if (!((r.chunks || []).length >= 3)) badR.push(r.id + ":chunks");
    if (!(r.note || "").includes("chờ nâng cấp")) badR.push(r.id + ":thieu-cho-nang-cap");
  });
  check("A5 moi tinh huong du truong, co ca luot doi tac + luot nguoi hoc, >=3 cum cau", badR.length === 0, badR.join(","));
  const roleTxt = ro.map((x) => x.title + " " + x.setting).join("|");
  check("A6 nhap vai du 8 tinh huong yeu cau", ["cửa hàng", "nhà hàng", "Hỏi đường", "trường", "khám bệnh", "bến xe", "khách sạn", "Gọi điện"].every((t) => roleTxt.toLowerCase().includes(t.toLowerCase())), roleTxt);
  /* PHA 3 (probe: viet tong 32 = order 15, fill 9, free 8). */
  check("A7 du 65 bai viet (SUA 31/10 dot 17: +15 sap xep dot 17, dem that tu mang ZH_WRITE): sap xep 31, dien tu 22, viet tu do 12; cu 45 (16/21/8); SUA 01/11 dot noi-dung-giai-tri: +1 dien tu cum 7 chang 1; SUA 03/11 dot (e2): +4 viet tu do (2 chang 5 + 2 chang 6)", wr.length === 65 && wr.filter((x) => x.kind === "order").length === 31 && wr.filter((x) => x.kind === "fill").length === 22 && wr.filter((x) => x.kind === "free").length === 12, wr.map((x) => x.kind).join(","));
  let badW = [];
  wr.forEach((x) => {
    if (!(x.id && x.title && x.kind && x.prompt && x.note)) badW.push(x.id + ":thieu-truong");
    if (x.kind === "order" && (!((x.words || []).length >= 4) || !x.why)) badW.push(x.id + ":order");
    if (x.kind === "fill" && (!((x.questions || []).length >= 2) || x.questions.some((q) => !(q.q && (q.o || []).length >= 2 && q.a >= 0 && q.why)))) badW.push(x.id + ":fill");
    if (x.kind === "free" && (!(x.model && x.analysis && (x.phrases || []).length >= 2) || !(x.note || "").includes("chưa có AI chấm"))) badW.push(x.id + ":free");
  });
  check("A8 moi bai viet du truong theo dang (sap xep/dien tu/viet tu do doi chieu mau)", badW.length === 0, badW.join(","));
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
  check("B1 mo kich ban chao hoi: thay hook + cach noi nhai + nut Nghe toan doan", appTxt.includes("你好！你叫什么名字？") && appTxt.includes("Cách nói nhại") && !!w.document.querySelector("#zhSpeakAll"), appTxt.slice(0, 200));
  check("B2 kich ban co 4 nut Nghe luot + 4 nut Soi guong + ghi ro khong cham diem AI", qa(w, "[data-zhspeakline]").length === 4 && qa(w, "[data-zhspeakmirror]").length === 4 && appTxt.includes("không chấm điểm AI"), "lines=" + qa(w, "[data-zhspeakline]").length);
  qa(w, "[data-zhspeakline]")[0].click();
  check("B3 bam Nghe luot 1: doc dung cau bang giong zh-CN", !!w.__spoken && w.__spoken.text === "你好！你叫什么名字？" && w.__spoken.lang === "zh-CN", w.__spoken ? w.__spoken.text + "/" + w.__spoken.lang : "không đọc");
  check("B3b M6: moi nghe 1/4 luot thi nut Da luyen xong van khoa (disabled)", !!w.document.querySelector("#zhSpeakDone") && w.document.querySelector("#zhSpeakDone").disabled === true);
  click(w, "#zhSpeakAll");
  const expectAll = w.eval("ZH_SPEAK[0].lines.map(function(l){return l.han;}).join(' ')");
  check("B4 bam Nghe toan doan: doc dung ca doan hoi thoai", !!w.__spoken && w.__spoken.text === expectAll, w.__spoken ? w.__spoken.text : "không đọc");
  click(w, "#zhSpeakDone");
  const finTxt = txt(w, "#app") || "";
  check("B5 bam Da luyen xong: tong ket + ghi zhDone zhSpeak:chaohoi, khong diem AI", finTxt.includes("Xong kịch bản nói!") && w.eval("!!state.zhDone['zhSpeak:chaohoi']") === true && finTxt.includes("chờ nâng cấp"), finTxt.slice(0, 200));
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
  check("C2 vao luyen tap: luot doi tac co nut Nghe, luot nguoi hoc hien du chu + pinyin", qa(w, "[data-zhroleline]").length >= 3 && prTxt.includes("Lượt của bạn — đọc thành tiếng") && prTxt.includes("我想买一件毛衣。") && prTxt.includes("Wǒ xiǎng mǎi yí jiàn máoyī."), "rolelines=" + qa(w, "[data-zhroleline]").length);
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

/* ============ F: viet tu do — 3 buoc, doi chieu 2 cot, luu ca hai ban, khong AI ============ */
console.log("\n== F: viết tự do 3 bước ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("lessonStart = Date.now(); openLesson({type:'zhWrite', idx:6})");
  check("F1 buoc 1: de bai + o go chu Han + ghi cach go pinyin chon chu", (txt(w, "#app") || "").includes("giới thiệu bản thân") && !!w.document.querySelector("#zhWriteDraft") && (txt(w, "#app") || "").includes("gõ pinyin"));
  w.document.querySelector("#zhWriteDraft").value = "大家好！我叫小明。我是学生。";
  click(w, "#zhWriteNext1");
  const cmpTxt = txt(w, "#app") || "";
  check("F2 buoc 2: doi chieu 2 cot (Ban cua ban + Bai mau) + ghi ro chua co AI cham", cmpTxt.includes("Bản của bạn") && cmpTxt.includes("Bài mẫu") && cmpTxt.includes("大家好！我叫小明。我今年二十岁。") && cmpTxt.includes("Chưa có AI chấm"), cmpTxt.slice(0, 300));
  click(w, "#zhWriteNext2");
  check("F3 buoc 3: o viet lai ban sua", !!w.document.querySelector("#zhWriteRewrite"));
  w.document.querySelector("#zhWriteRewrite").value = "大家好！我叫小明。我今年二十岁。我是学生。我喜欢看书。";
  click(w, "#zhWriteSave");
  const finTxt = txt(w, "#app") || "";
  check("F4 luu ban sua: tong ket 3 buoc + luu ca hai ban + ghi zhDone, khong co Band AI", finTxt.includes("hoàn thành bài viết 3 bước") && w.eval("!!state.writingAttempts['zhWrite:viet-gioithieu']") === true && w.eval("state.writingAttempts['zhWrite:viet-gioithieu'].draft") === "大家好！我叫小明。我是学生。" && w.eval("state.writingAttempts['zhWrite:viet-gioithieu'].rewrite").includes("我喜欢看书") && w.eval("!!state.zhDone['zhWrite:viet-gioithieu']") === true && !finTxt.includes("Band AI"), finTxt.slice(0, 200));
}

/* ============ G: ban do co nut 3 phan he moi theo chang ============ */
console.log("\n== G: bản đồ ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("go('roadmap')");
  check("G1 ban do co 61 nut noi + 32 nut nhap vai + 65 nut viet (SUA 31/10 dot 17: cu 51/32/45; SUA 01/11 dot noi-dung-giai-tri: +cum 7 chang 1; SUA 03/11 dot (e2): nut viet +4)", qa(w, "[data-zhspeak]").length === 61 && qa(w, "[data-zhrole]").length === 32 && qa(w, "[data-zhwrite]").length === 65,
    "speak=" + qa(w, "[data-zhspeak]").length + " role=" + qa(w, "[data-zhrole]").length + " write=" + qa(w, "[data-zhwrite]").length);
  check("G2 ban do khong con chu hoc noi cho chang 2-3", !(txt(w, "#app") || "").includes("học nối"));
  const spNode = qa(w, "[data-zhspeak]").find((b) => (b.textContent || "").includes("Nói: Mua quần áo"));
  check("G3 bam nut noi chang 2 (Mua quan ao) tu ban do: mo dung kich ban", !!spNode && (spNode.click(), w.eval("curLesson.type") === "zhSpeak" && w.eval("curLesson.idx") === 3), "cur=" + w.eval("curLesson && curLesson.type"));
  w.eval("go('roadmap')"); // G3 da mo bai noi: quay lai ban do truoc khi bam nut viet.
  const wrNode = qa(w, "[data-zhwrite]").find((b) => (b.textContent || "").includes("Viết: Kể về cuối tuần"));
  check("G4 bam nut viet chang 3 (Ke ve cuoi tuan) tu ban do: mo dung bai viet", !!wrNode && (wrNode.click(), w.eval("curLesson.type") === "zhWrite" && w.eval("curLesson.idx") === 7), "cur=" + w.eval("curLesson && curLesson.type"));
}

/* ============ H: tab Luyen tap co 3 nhom moi ============ */
console.log("\n== H: tab Luyện tập ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("go('practice')");
  const appTxt = txt(w, "#app") || "";
  check("H1 tab Luyen tap co 3 nhom moi (Noi/Nhap vai/Viet chang 1-6, dot B8)", appTxt.includes("Nói chặng 1–6") && appTxt.includes("Nhập vai chặng 1–6") && appTxt.includes("Viết chặng 1–6"), appTxt.slice(0, 400));
  /* PHA 3 — SUA LAI SAU KHI PROBE TAB LUYEN TAP: tab chi liet ke chang 2-4; so nut
     that la noi 8+9+8=25, nhap vai 6+7+6=19, viet 7+7+6=20 (probe). Chang 5-6 vao qua ban do. */
  check("H2 tab Luyen tap co du nut phan he chang 1-6 (61/32/65, SUA 31/10 dot 17: cu 51/32/45; SUA 01/11 dot noi-dung-giai-tri: +cum 7 chang 1; SUA 03/11 dot (e2): nut viet +4)", qa(w, "[data-zhspeak]").length === 61 && qa(w, "[data-zhrole]").length === 32 && qa(w, "[data-zhwrite]").length === 65);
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
  check("I4 xong het phan he chang 2 (ke ca noi/nhap vai/viet): target sang bo chang 3 that", t4 && (t4.type || "").includes("chặng 3") && t4.lesson && t4.lesson.type === "zhVocab", JSON.stringify(t4 && { title: t4.title, type: t4.type }));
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
  const t5 = w2.eval("zhSessionTarget()");
  check("I5 luong chung, xong het chang 2: target sang bo chang 3, khong ket o phan he cu", t5 && t5.lesson && t5.lesson.type === "zhVocab" && (t5.type || "").includes("chặng 3"), JSON.stringify(t5 && { title: t5.title, type: t5.type }));
}

console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
process.exit(0);
