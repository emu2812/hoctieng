/* Test jsdom dot 2a "Track Trung — SRS + So loi sai + phien on tron" (26/10/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_zh_review_srs.js
   (timeout 180). Hoc mau harness tu test_track_trung_dot1.js: nap index.html +
   config.js + content.js + content-new.js, khong hoan doi file that.
   Kiem: (1) muc den han xep sai nhieu nhat truoc; (2) sai -> fails+1 + due
   ngay mai; (3) dung -> len level + doi due dung bang 1-3-7-14-30; (4) 2 lan
   dung cach quang -> tot nghiep; (5) sai quiz pinyin -> vao so, sai kiem tra
   dau vao -> khong vao so; (6) muc zhHard cu khong truong moi van render
   khong loi; (7) dong "se co o dot sau" da het; (8) phien on tron <=20 cau
   va cap nhat state; (9) nut "Da nho roi" khong xoa thang nua. */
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
      }, 0);
      return r;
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
/* SUA 28/10 (dot trung T-V1): quiz Trung xao dap an luc render — bam theo TEXT dap an. */
function btnZhText(w, sel, q, wrong) {
  const correct = q.o[q.a];
  const btns = qa(w, sel);
  const b = wrong ? btns.find((x) => (x.textContent || "") !== correct) : btns.find((x) => (x.textContent || "") === correct);
  if (!b) throw new Error("khong thay nut dap an " + (wrong ? "sai" : "dung"));
  return b;
}
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function toReview(w) { w.eval("state.track = 'zh'; state.trackChosen = true; go('review')"); }
function openPhQuiz(w, idx) {
  w.eval("state.zhPhDone={initials:true,finals:true,tones:true,rules:true}; saveState(); lessonStart = Date.now(); openLesson({type:'zhPh', idx:" + idx + ", quiz:true, sdPhase:3, qi:0, score:0, picked:-1, finished:false, wrong:[]})");
}
function openEntryQuiz(w) {
  w.eval("lessonStart = Date.now(); openLesson({type:'zhEntry', quiz:true, sdPhase:3, qi:0, score:0, picked:-1, finished:false, wrong:[]})");
}
function bodyTxt(w) { return w.document.body.textContent || ""; }

async function main() {
  /* ============ A: xep hang den han ============ */
  console.log("\n== A: xếp hạng đến hạn ==");
  {
    const { w } = loadWindow();
    w.eval("(function(){ var t = todayStr(); state.zhHard = {"
      + "'starter:0': {kind:'card', han:'你', pinyin:'nǐ', vi:'bạn', setKey:'starter', idx:0, fails:1, streak:0, level:0, due:t},"
      + "'starter:1': {kind:'card', han:'好', pinyin:'hǎo', vi:'tốt; khỏe', setKey:'starter', idx:1, fails:3, streak:0, level:0, due:addDaysStr(t,-1)},"
      + "'starter:2': {kind:'card', han:'我', pinyin:'wǒ', vi:'tôi', setKey:'starter', idx:2, fails:9, streak:0, level:0, due:addDaysStr(t,1)}"
      + "}; })()");
    const order = w.eval("zhDueHard().map(function(x){return x.key;}).join(',')");
    check("A1 đến hạn chỉ gồm mục due <= hôm nay (loại mục due ngày mai dù sai 9 lần)", order === "starter:1,starter:0", "order=" + order);
    check("A2 sai nhiều nhất lên đầu (fails 3 trước fails 1)", order.indexOf("starter:1") < order.indexOf("starter:0"));
    toReview(w);
    check("A3 tab Ôn tập có khu 'Sổ lỗi sai — điểm yếu của bạn' + nút chính 'Bắt đầu buổi ôn' (chuẩn v90)", bodyTxt(w).includes("Sổ lỗi sai — điểm yếu của bạn") && !!w.document.querySelector("#zhReviewStartBtn"));
    const bt = bodyTxt(w);
    /* SUA 06/11 v91: A4 cu do bang mat chu Han 好/你 trong bodyTxt, nhung the
       den han co y KHONG hien mat chu Han (chong lo dap an truoc buoi on,
       thiet ke tu v89) nen o v90 no dau nho -1 (好 khong co trong body);
       v91 them cau chao tieng Trung "你好！" trong chatGreeting lam -1 bien
       mat -> FAIL. Do lai dung thu hien that trong khu den han: nhan
       "Da sai N lan" (the sai 3 lan truoc the sai 1 lan), chi trong #app
       de khong dinh ma nguon cua script noi tuyen. */
    const appTxt91 = w.document.querySelector("#app").textContent;
    check("A4 trong khu đến hạn, thẻ sai 3 lần hiện trước thẻ sai 1 lần", appTxt91.indexOf("Đã sai 3 lần") >= 0 && appTxt91.indexOf("Đã sai 3 lần") < appTxt91.indexOf("Đã sai 1 lần"), appTxt91.slice(700, 900));
  }

  /* ============ B/C/D: judge truc tiep ============ */
  console.log("\n== B/C/D: judge SRS trực tiếp ==");
  {
    const { w } = loadWindow();
    const tomorrow = w.eval("addDaysStr(todayStr(), 1)");
    const plus3 = w.eval("addDaysStr(todayStr(), 3)");
    w.eval("(function(){ var t = todayStr(); state.zhHard = {'starter:0': {kind:'card', han:'你', pinyin:'nǐ', vi:'bạn', setKey:'starter', idx:0, fails:2, streak:1, level:1, due:t}}; })()");
    w.eval("zhHardJudge('starter:0', false)");
    check("B1 sai → fails+1 (2→3)", w.eval("state.zhHard['starter:0'].fails") === 3);
    check("B2 sai → streak về 0 + due ngày mai", w.eval("state.zhHard['starter:0'].streak") === 0 && w.eval("state.zhHard['starter:0'].due") === tomorrow, "due=" + w.eval("state.zhHard['starter:0'].due") + " expect=" + tomorrow);
    const c1r = w.eval("zhHardJudge('starter:0', true)");
    check("C1 đúng trong ngày sau khi sai → cổng V15 chặn: judge trả null, streak 0/level 1/due ngày mai không đổi (SUA v268 V15: dung lan 2 trong ngay chua tinh)", c1r === null && w.eval("state.zhHard['starter:0'].streak") === 0 && w.eval("state.zhHard['starter:0'].level") === 1 && w.eval("state.zhHard['starter:0'].due") === tomorrow, "streak=" + w.eval("state.zhHard['starter:0'].streak") + " level=" + w.eval("state.zhHard['starter:0'].level") + " due=" + w.eval("state.zhHard['starter:0'].due"));
    // Đúng lần đầu từ level 0 phải dời đúng bảng: level 0→1, due +3 ngày (RB[1]=3)
    w.eval("(function(){ var t = todayStr(); state.zhHard['starter:1'] = {kind:'card', han:'好', pinyin:'hǎo', vi:'tốt; khỏe', setKey:'starter', idx:1, fails:0, streak:0, level:0, due:t}; })()");
    w.eval("zhHardJudge('starter:1', true)");
    check("C2 đúng lần đầu từ level 0 → level 1, due = hôm nay + 3 ngày (đúng bảng 1-3-7-14-30)", w.eval("state.zhHard['starter:1'].level") === 1 && w.eval("state.zhHard['starter:1'].due") === plus3, "due=" + w.eval("state.zhHard['starter:1'].due") + " expect=" + plus3);
    // 2 lần đúng cách quãng → tốt nghiệp
    w.eval("(function(){ var t = todayStr(); state.zhHard['starter:2'] = {kind:'card', han:'我', pinyin:'wǒ', vi:'tôi', setKey:'starter', idx:2, fails:0, streak:0, level:0, due:t}; })()");
    w.eval("zhHardJudge('starter:2', true)");
    check("D1 đúng lần 1 chưa tốt nghiệp (done falsy, còn due)", !w.eval("state.zhHard['starter:2'].done") && !!w.eval("state.zhHard['starter:2'].due"));
    w.eval("state.zhHard['starter:2'].due = todayStr()");
    w.eval("zhHardJudge('starter:2', true)");
    check("D2 đúng lần 2 cách quãng → tốt nghiệp (done=true, due rỗng)", w.eval("state.zhHard['starter:2'].done") === true && w.eval("state.zhHard['starter:2'].due") === "");
    check("D3 mục đã tốt nghiệp không còn đến hạn", w.eval("zhDueHard().map(function(x){return x.key;}).join(',')").indexOf("starter:2") < 0);
  }

  /* ============ E: ghi loi quiz pinyin vs kiem tra dau vao ============ */
  console.log("\n== E: ghi lỗi quiz ==");
  {
    const { w } = loadWindow();
    const tomorrow = w.eval("addDaysStr(todayStr(), 1)");
    openPhQuiz(w, 4); /* SUA 11/12 v294: quiz sandhi */
    const q0 = w.eval("ZH_PH_STEPS[4].quiz[0]");
    btnZhText(w, "[data-zhq]", q0, true).click(); // chon SAI theo text (xao render)
    const keys = w.eval("Object.keys(state.zhHard).join(',')");
    check("E1 sai quiz pinyin (buoc initials, buoc 0 moi) → vào sổ zhHard (khóa quiz:zhPh:sandhi33:0) (SUA v137 M5: truoc day buoc 0 la tones)", keys.includes("quiz:zhPh:sandhi33:0"), "keys=" + keys);
    check("E2 mục lỗi quiz có fails=1 + due ngày mai + giữ đúng câu gốc", w.eval("state.zhHard['quiz:zhPh:sandhi33:0'].fails") === 1 && w.eval("state.zhHard['quiz:zhPh:sandhi33:0'].due") === tomorrow && w.eval("state.zhHard['quiz:zhPh:sandhi33:0'].q") === q0.q, "due=" + w.eval("state.zhHard['quiz:zhPh:sandhi33:0'].due"));
    check("E3 mục lỗi quiz giữ options/a/why gốc", w.eval("state.zhHard['quiz:zhPh:sandhi33:0'].a") === q0.a && w.eval("state.zhHard['quiz:zhPh:sandhi33:0'].why") === q0.why);
  }
  {
    const { w } = loadWindow();
    openEntryQuiz(w);
    const q0 = w.eval("ZH_ENTRY_QS[0]");
    btnZhText(w, "[data-zhq]", q0, true).click(); // chon SAI theo text (xao render)
    const keys = w.eval("Object.keys(state.zhHard).join(',')");
    check("E4 sai kiểm tra đầu vào → KHÔNG vào sổ zhHard", !keys.includes("quiz:") && keys === "", "keys=" + keys);
  }

  /* ============ F: muc cu + nut Da nho roi moi ============ */
  console.log("\n== F: mục cũ + nút Đã nhớ rồi mới ==");
  {
    const { w } = loadWindow();
    const plus3 = w.eval("addDaysStr(todayStr(), 3)");
    w.eval("state.zhHard = {'starter:0': {han:'你', pinyin:'nǐ', vi:'bạn', setKey:'starter', idx:0}}");
    let threw = false;
    try { toReview(w); } catch (e) { threw = true; }
    check("F1 mục zhHard cũ không trường mới vẫn render không lỗi", !threw && bodyTxt(w).includes("你"));
    check("F2 mục cũ coi như đến hạn ngay (có khu Sổ lỗi sai — điểm yếu của bạn, chuẩn v90)", bodyTxt(w).includes("Sổ lỗi sai — điểm yếu của bạn"));
    /* Chi kiem tra trong #app (body.textContent con gom ca text trong <script>,
       noi van co cac dong "se co o dot sau" hop le cua muc khac). */
    check("F3 dòng 'Sổ lỗi sai và lịch ôn giãn cách cho track Trung sẽ có ở đợt sau' đã hết", !(txt(w, "#app") || "").includes("Sổ lỗi sai và lịch ôn giãn cách cho track Trung sẽ có ở đợt sau"));
    const doneBtn = w.document.querySelector('[data-zhhard-done="starter:0"]');
    check("F4 vẫn có nút 'Đã nhớ rồi' cho thẻ khó cũ", !!doneBtn);
    if (doneBtn) doneBtn.click();
    /* v267 WD S-04: bam lan 1 CHI hoi xac nhan tai cho ("Ban da nho chua?"),
       chua hoan ngay on — muc van trong zhHard, due van chua co. */
    check("F5 bấm Đã nhớ rồi lần 1 chỉ hiện xác nhận 'Bạn đã nhớ chưa?' (chưa hoãn, mục vẫn trong zhHard)", !!w.eval("state.zhHard['starter:0']") && bodyTxt(w).includes("Bạn đã nhớ chưa?") && w.eval("state.zhHard['starter:0'].due") === undefined);
    const yesBtn = [...w.document.querySelectorAll(".btn-amber")].find(b => (b.textContent || "").includes("Đã nhớ"));
    check("F5b co nut xac nhan 'Đã nhớ ✓'", !!yesBtn);
    if (yesBtn) yesBtn.click();
    /* SUA 28/10 (L2): "Da nho roi" chi doi ngay on (level 0 -> +1 ngay), KHONG tinh streak. */
    check("F6 bấm 'Đã nhớ ✓' (honest): chỉ dời ngày ôn, không tính streak", w.eval("state.zhHard['starter:0'].streak") === undefined && !!w.eval("state.zhHard['starter:0'].due"), "streak=" + w.eval("state.zhHard['starter:0'].streak") + " due=" + w.eval("state.zhHard['starter:0'].due"));
    check("F7 sau khi xac nhan, mục chưa tốt nghiệp và không còn đến hạn hôm nay", !w.eval("state.zhHard['starter:0'].done") && w.eval("zhDueHard().length") === 0);
    w.eval("state.zhHard['starter:0'].due = todayStr()");
    toReview(w);
    const doneBtn2 = w.document.querySelector('[data-zhhard-done="starter:0"]');
    if (doneBtn2) doneBtn2.click();
    const yesBtn2 = [...w.document.querySelectorAll(".btn-amber")].find(b => (b.textContent || "").includes("Đã nhớ"));
    if (yesBtn2) yesBtn2.click();
    /* SUA 28/10 (L2): bam lan 2 cung chi doi ngay on — khong bao gio tot nghiep bang nut nay. */
    check("F8 bấm lần 2 ở lần đến hạn sau (honest): vẫn KHÔNG tốt nghiệp", w.eval("state.zhHard['starter:0'].done") !== true);
  }

  /* ============ G: phien on tron <=20 + cap nhat state ============ */
  console.log("\n== G: phiên ôn trộn ==");
  {
    const { w } = loadWindow();
    const tomorrow = w.eval("addDaysStr(todayStr(), 1)");
    const plus3 = w.eval("addDaysStr(todayStr(), 3)");
    w.eval("(function(){ state.zhHard = {}; ZH_STARTER.cards.forEach(function(c, i){ state.zhHard['starter:' + i] = {kind:'card', han:c.han, pinyin:c.pinyin, vi:c.vi, setKey:'starter', idx:i, fails:0, streak:0, level:0, due:''}; }); for (var j = 0; j < 5; j++) { state.zhHard['quiz:fake:' + j] = {kind:'quiz', lesson:'fake', qi:j, q:'Câu giả ' + j, options:['A','B','C','D'], a:0, why:'Vì A.', streak:0, level:0, fails:0, due:''}; } })()");
    check("G0 chuẩn bị 25 mục đến hạn", w.eval("zhDueHard().length") === 25);
    toReview(w);
    click(w, "#zhReviewStartBtn");
    check("G1 phiên ôn mở, câu đầu hiển thị dạng Câu 1/20 (tối đa 20 dù có 25 mục)", (txt(w, "#app") || "").includes("Câu 1/20") && w.eval("curLesson.qs.length") === 20, "qsLen=" + w.eval("curLesson.qs.length"));
    check("G2 mọi câu trong phiên đều có đủ 4 đáp án", w.eval("curLesson.qs.every(function(q){ return q.o && q.o.length === 4; })") === true);
    const k0 = w.eval("curLesson.qs[0].key");
    btnZhText(w, "[data-zhrev]", w.eval("curLesson.qs[0]"), false).click(); // tra loi DUNG theo text
    check("G3 trả lời đúng câu 1 → streak 1 + level 1 + due +3 ngày cho mục đó", w.eval("state.zhHard['" + k0 + "'].streak") === 1 && w.eval("state.zhHard['" + k0 + "'].level") === 1 && w.eval("state.zhHard['" + k0 + "'].due") === plus3, "key=" + k0);
    check("G4 sau khi trả lời đúng có ghi chú chưa tốt nghiệp (chưa đủ 2 lần)", bodyTxt(w).includes("Chưa tốt nghiệp"));
    click(w, "#zhRevNext");
    check("G5 sang câu 2/20", (txt(w, "#app") || "").includes("Câu 2/20"));
    const k1 = w.eval("curLesson.qs[1].key");
    btnZhText(w, "[data-zhrev]", w.eval("curLesson.qs[1]"), true).click(); // tra loi SAI theo text
    check("G6 trả lời sai câu 2 → fails+1 + streak 0 + due ngày mai", w.eval("state.zhHard['" + k1 + "'].fails") === 1 && w.eval("state.zhHard['" + k1 + "'].streak") === 0 && w.eval("state.zhHard['" + k1 + "'].due") === tomorrow, "key=" + k1);
    click(w, "#zhRevNext");
    for (let step = 0; step < 30; step++) {
      const qi = w.eval("curLesson.qi");
      if (qi == null || qi >= w.eval("curLesson.qs.length")) break;
      const btn = btnZhText(w, "[data-zhrev]", w.eval("curLesson.qs[" + qi + "]"), false);
      btn.click();
      const nx = w.document.querySelector("#zhRevNext");
      if (nx) nx.click();
    }
    check("G7 cuối phiên có tổng kết 'Xong buổi ôn!' + số đúng", bodyTxt(w).includes("Xong buổi ôn!") && bodyTxt(w).includes("19/20"));
    check("G8 tổng kết giữ dòng trung thực 'chưa tốt nghiệp' cho mục chưa đủ 2 lần", bodyTxt(w).includes("chưa tốt nghiệp"));
    check("G9 cuối phiên có nút làm lại + quay về Ôn tập", !!w.document.querySelector("#zhRevAgain") && !!w.document.querySelector("#zhRevBack"));
    click(w, "#zhRevBack");
    check("G10 bấm Về Ôn tập → quay lại tab Ôn tập track Trung", bodyTxt(w).includes("Ôn tập") && bodyTxt(w).includes("Lịch ôn"));
  }

  /* ============ H: tot nghiep ngay trong phien ============ */
  console.log("\n== H: tốt nghiệp trong phiên ==");
  {
    const { w } = loadWindow();
    w.eval("(function(){ var t = todayStr(); state.zhHard = {'starter:0': {kind:'card', han:'你', pinyin:'nǐ', vi:'bạn', setKey:'starter', idx:0, fails:0, streak:1, level:1, due:t}}; })()");
    toReview(w);
    click(w, "#zhReviewStartBtn");
    btnZhText(w, "[data-zhrev]", w.eval("curLesson.qs[0]"), false).click();
    click(w, "#zhRevNext");
    check("H1 đúng lần 2 trong phiên → tổng kết ghi tốt nghiệp 1 mục", bodyTxt(w).includes("Tốt nghiệp trong buổi này: 1 mục"), bodyTxt(w).slice(0, 300));
    check("H2 mục đã tốt nghiệp trong state (done=true)", w.eval("state.zhHard['starter:0'].done") === true);
    check("H3 sau tốt nghiệp, mục không còn đến hạn", w.eval("zhDueHard().length") === 0);
  }

  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
