// Test tài khoản + lộ trình riêng + VIP (đợt tài khoản, 25/10/2026).
// Harness theo mẫu test_chat_split.js: jsdom + eval inline, fake Supabase client,
// fetch stub theo hàm máy chủ (ai-tutor / pronounce / vip-request).
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok) { total++; if (!ok) { fails++; console.log("FAIL:", name); } else { console.log("PASS:", name); } }
function txt(el) { return (el && el.textContent || "").replace(/\s+/g, " "); }
const tick = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return {
    open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  };
}

function makeFakeClient(opts) {
  opts = opts || {};
  let session = opts.session || null;
  const upserted = [], authCalls = [];
  const rows = opts.rows || {};
  const client = {
    __upserted: upserted, __authCalls: authCalls,
    auth: {
      getSession: () => Promise.resolve({ data: { session } }),
      signInWithPassword: ({ email, password }) => {
        authCalls.push({ fn: "signIn", email });
        if (opts.signInError) return Promise.resolve({ error: { message: opts.signInError } });
        session = { access_token: "tok123", user: { id: "u1", email } };
        return Promise.resolve({ data: { session }, error: null });
      },
      signUp: ({ email, password }) => {
        authCalls.push({ fn: "signUp", email });
        if (opts.signUpError) return Promise.resolve({ error: { message: opts.signUpError } });
        if (opts.signUpNoSession) return Promise.resolve({ data: { session: null }, error: null });
        session = { access_token: "tok123", user: { id: "u1", email } };
        return Promise.resolve({ data: { session }, error: null });
      },
      signOut: () => { authCalls.push({ fn: "signOut" }); session = null; return Promise.resolve({}); },
      updateUser: ({ password }) => {
        authCalls.push({ fn: "updateUser" });
        if (opts.updateError) return Promise.resolve({ error: { message: opts.updateError } });
        return Promise.resolve({ error: null });
      },
      resetPasswordForEmail: (email) => { authCalls.push({ fn: "reset", email }); if (opts.resetError) return Promise.resolve({ error: { message: opts.resetError } }); return Promise.resolve({ error: null }); },
      onAuthStateChange: (cb) => { client.__authCb = cb; },
    },
    from: (table) => ({
      select: () => ({ eq: () => Promise.resolve({ data: rows[table] || [] }) }),
      upsert: (r) => { upserted.push({ table, rows: r }); return Promise.resolve({}); },
    }),
  };
  return client;
}

function loadWindow(opts) {
  opts = opts || {};
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake";
  w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeSR { constructor() { this.started = false; } start() { this.started = true; } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  const fetchCalls = [];
  w.__fetchCalls = fetchCalls;
  w.fetch = (url, init) => {
    const body = init && init.body ? JSON.parse(init.body) : {};
    fetchCalls.push({ url, body });
    if (String(url).includes("vip-request")) {
      if (opts.vipMode === "404") return Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
      if (opts.vipMode === "recorded") return Promise.resolve({ ok: true, json: () => Promise.resolve({ emailed: false }) });
      return Promise.resolve({ ok: true, json: () => Promise.resolve({ emailed: true }) });
    }
    if (String(url).includes("pronounce")) return Promise.resolve({ ok: true, json: () => Promise.resolve({ score: 90, transcript: "hello", words: [], issues: [] }) });
    if (opts.fetchMode === "429") return Promise.resolve({ ok: false, status: 429, json: () => Promise.resolve({ error: "rate" }) });
    return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Giải thích lộ trình: học phần yếu trước nhé." }) });
  };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  const fake = makeFakeClient(opts);
  w.__fakeClient = fake;
  w.__supabaseReady = Promise.resolve(fake);
  /* (v304 S1) man mo dau cu #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding, roi render — khach van la khach. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}

function click(w, sel) { const el = w.document.querySelector(sel); if (el) el.click(); return el; }
/* (v304 S1) the Lo trinh rieng (#ppCard) nam trong <details id="myPathMerge"> nap luoi
   tren Ban do — mo details + dispatch toggle tay (jsdom toggle bat dong bo) moi co #ppCard. */
function openMyPathMerge(w) { const mg = w.document.querySelector("#myPathMerge"); if (mg && !mg.open) { mg.open = true; mg.dispatchEvent(new w.Event("toggle")); } return mg; }
function goMine(w) { click(w, '#appSidebarNav [data-tab="mine"]'); w.eval("go('mineSettings')"); } /* SUA 22/12 v313 GD3 (muc 2): the Tai khoan (#accCard) doi sang man Cai dat — goMine cua file nay chi dung cho cac luong tai khoan. */
function goHome(w) { click(w, '#appSidebarNav [data-tab="home"]'); }
async function loginAs(w) {
  await w.eval("authRefresh()");
  await tick(200);
  w.eval("render()");
  await tick(50);
}

async function main() {
  // ---- A: khách ----
  {
    const w = loadWindow({});
    /* SUA 02/11 VIP 1b: lần vẽ đầu cố ý hiện "Đang tải tài khoản…" cho tới khi authRefresh xong, nên mô phỏng auth đã xong rồi mới kiểm tra banner khách. */
    await tick(200); w.eval("authState.authLoading=false; render()");
    check("A1 khách: banner nói rõ chế độ khách + hướng đăng nhập ở Hồ sơ của tôi", txt(w.document.querySelector("#previewBanner")).includes("chế độ khách") && txt(w.document.querySelector("#previewBanner")).includes("Hồ sơ của tôi"));
    goMine(w);
    check("A2 khách: thẻ Tài khoản có Đăng nhập/Đăng ký/Quên mật khẩu, ghi lưu trên máy", !!w.document.querySelector("#accLogin") && !!w.document.querySelector("#accSignup") && !!w.document.querySelector("#accForgot") && txt(w.document.querySelector("#accCard")).includes("lưu trên máy"));
    check("A3 khách: Cua toi co link sang Lo trinh ca nhan o dau nhom Tien do (v267 WD A-A5/C6: #minePathLinkBtn doi thanh #minePathLinkTop), nhom AI gop vao Cai dat (SUA 22/12 v313 GD3 muc 2: #mineGrpAccount da bo — AI la details 'Hỏi gia sư AI' tren man Cai dat (SUA W1-D: doi nhan 'Gia sư AI' -> 'Hỏi gia sư AI'); truoc SUA 13/12 v300 N6: bo #mineGrpAiPath, AI o trong #mineGrpAccount), khong co ppCard", (() => { w.eval("go('mine')"); const okMine = !!w.document.querySelector("#minePathLinkTop") && !w.document.querySelector("#ppCard"); w.eval("go('mineSettings')"); return okMine && [...w.document.querySelectorAll("#app details")].some(function (el) { return (txt(el.querySelector("summary")) || "").indexOf("Hỏi gia sư AI") >= 0; }); })());
    check("A3b khách: (v304 S1) go('mypath') redirect sang Ban do — h2 'Thế giới cấp độ' + lo trinh 18 chuong (SUA 23/12 v315 F5b P2-S2-13: 14->18 chuong; SUA 20/11 v225-fix: parent sua index.html roadLabel 13->14)", (() => { w.eval("go('mypath')"); const h2 = txt(w.document.querySelector("#app h2")); const t = txt(w.document.querySelector("#app")); w.eval("go('mineSettings')"); return !!w.document.querySelector("#accCard") && h2.includes("Thế giới cấp độ") && t.includes("18 chương"); })());
    let errTutor = "", errPron = "";
    try { await w.eval("callAiTutor('Xin chào')"); } catch (e) { errTutor = String(e); }
    try { await w.eval("callPronounce('aGVsbG8=', 'audio/webm', 'hello')"); } catch (e) { errPron = String(e); }
    check("A4 khách: gia sư AI báo cần đăng nhập ở Hồ sơ của tôi, không còn 'giai đoạn 2'", errTutor.includes("Cần đăng nhập") && errTutor.includes("Hồ sơ của tôi") && !errTutor.includes("giai đoạn 2"));
    check("A5 khách: chấm phát âm AI báo cần đăng nhập ở Hồ sơ của tôi", errPron.includes("Cần đăng nhập") && errPron.includes("Hồ sơ của tôi"));
    check("A6 khách: tu man chinh bam tab Ho so cua toi thi thay the Tai khoan (v267 WA A1/A8: bo nut Dang nhap #loginLink o man chinh, dang nhap o tab Ho so) (SUA 22/12 v313 GD3 muc 2: the Tai khoan o man Cai dat)", (() => { goHome(w); click(w, '#appSidebarNav [data-tab="mine"]'); w.eval("go('mineSettings')"); return !!w.document.querySelector("#accCard"); })());
  }

  // ---- B: đăng nhập / đăng ký / đổi mật khẩu / quên mật khẩu / đăng xuất ----
  {
    const w = loadWindow({});
    goMine(w);
    w.document.querySelector("#accEmail").value = "hocvien@test.vn";
    w.document.querySelector("#accPw").value = "matkhau123";
    click(w, "#accLogin");
    await tick(400);
    check("B1 đăng nhập thành công: thẻ Tài khoản hiện email + trạng thái Thường", txt(w.document.querySelector("#accCard")).includes("hocvien@test.vn") && txt(w.document.querySelector("#accCard")).includes("Thường"));
    goHome(w);
    check("B2 đã đăng nhập: banner hiện email, the Tai khoan o Ho so hien email (v267 WA A1: bo nut #loginLink o man chinh)", txt(w.document.querySelector("#previewBanner")).includes("hocvien@test.vn") && (() => { goMine(w); return txt(w.document.querySelector("#accCard")).includes("hocvien@test.vn"); })());
    let reply = "";
    try { reply = await w.eval("callAiTutor('Xin chào')"); } catch (e) { reply = "ERR:" + e; }
    check("B3 đã đăng nhập: gia sư AI gọi được, không còn báo cần đăng nhập", typeof reply === "string" && reply.length > 0 && !reply.includes("Cần đăng nhập"));
    goMine(w);
    w.document.querySelector("#accNewPw").value = "matkhaumoi123";
    click(w, "#accChangePw");
    await tick(200);
    check("B4 đổi mật khẩu: toast báo đã đổi, client ghi nhận updateUser", txt(w.document.querySelector("#toast")).includes("Đã đổi mật khẩu") && w.__fakeClient.__authCalls.some(c => c.fn === "updateUser"));
    click(w, "#accLogout");
    await tick(200);
    check("B5 đăng xuất: về lại thẻ khách có nút Đăng nhập", !!w.document.querySelector("#accLogin") && txt(w.document.querySelector("#accCard")).includes("Chưa đăng nhập"));
  }
  {
    const w = loadWindow({ signInError: "Invalid login credentials" });
    goMine(w);
    w.document.querySelector("#accEmail").value = "sai@test.vn";
    w.document.querySelector("#accPw").value = "sai12345";
    click(w, "#accLogin");
    await tick(200);
    check("B6 sai mật khẩu: báo đúng mã thật bằng tiếng Việt đơn giản", txt(w.document.querySelector("#toast")).includes("Sai email hoặc mật khẩu"));
  }
  {
    const w = loadWindow({ signUpError: "User already registered" });
    goMine(w);
    w.document.querySelector("#accEmail").value = "co@test.vn";
    w.document.querySelector("#accPw").value = "matkhau123";
    click(w, "#accSignup");
    await tick(200);
    check("B7 email đã dùng: báo đúng mã thật", txt(w.document.querySelector("#toast")).includes("đã đăng ký"));
  }
  {
    const w = loadWindow({});
    goMine(w);
    w.document.querySelector("#accEmail").value = "quen@test.vn";
    click(w, "#accForgot");
    await tick(200);
    check("B8 quên mật khẩu: toast báo đã gửi email đặt lại", txt(w.document.querySelector("#toast")).includes("Đã gửi email đặt lại mật khẩu"));
  }
  {
    const w = loadWindow({});
    check("B9 authErrorText dịch đúng 3 mã thật", w.eval("authErrorText({message:'Invalid login credentials'})").includes("Sai email") && w.eval("authErrorText({message:'Password should be at least 6 characters'})").includes("6 ký tự") && w.eval("authErrorText({message:'Failed to fetch'})").includes("Mất mạng"));
    check("B9b authErrorText dịch mã chờ của Supabase (kèm số giây, không còn chữ seconds thô)", w.eval("authErrorText({message:'For security purposes, you can only request this after 57 seconds.'})").includes("57 giây") && !w.eval("authErrorText({message:'For security purposes, you can only request this after 57 seconds.'})").includes("seconds"));
    check("B9c nut Quen mat khau tro ve dia chi live moi (khong phai slb-md.github.io/ielts cu)", (function () { var src = fs.readFileSync(path.join(DIR, "index.html"), "utf8"); return src.includes('redirectTo: "https://emu2812.github.io/hoctieng/"') && !src.includes("slb-md.github.io"); })());
  }
  {
    const w = loadWindow({ resetError: "For security purposes, you can only request this after 57 seconds." });
    goMine(w);
    w.document.querySelector("#accEmail").value = "quen@test.vn";
    click(w, "#accForgot");
    await tick(300);
    const fb = w.document.querySelector("#accForgot");
    const fw = w.document.querySelector("#accForgotWait");
    check("B9d gioi han gui lai: nut Quen mat khau khoa + dem nguoc hien ngay tai nut (khong bam trung duoc)", !!fb && fb.disabled === true && (fb.textContent || "").includes("giây") && !!fw && (fw.textContent || "").includes("giây"));
    w.eval("if (window.__accForgotTimer) clearInterval(window.__accForgotTimer)");
  }
  {
    const w = loadWindow({});
    goMine(w);
    w.document.querySelector("#accEmail").value = "quen@test.vn";
    click(w, "#accForgot");
    await tick(300);
    const fb = w.document.querySelector("#accForgot");
    check("B9e gui thanh cong: nut khoa 60 giay chong bam trung (link cu khoi het han)", !!fb && fb.disabled === true && (fb.textContent || "").includes("giây"));
    w.eval("if (window.__accForgotTimer) clearInterval(window.__accForgotTimer)");
  }

  // ---- C: gộp tiến trình khách -> tài khoản (giữ phần tài khoản đã có) ----
  {
    const merged = loadWindow({}).eval("mergeGuestIntoAccount({progress:{'ch1:classroom':{done:true}}, cards:{a:{box:1}}, hard:{}, xp:50, goal:30, pace:'vua', skipped:[], phSkipped:[], chatStars:[], xpClaimed:{}}, {progress:{'ch1:pron1':{done:true}}, cards:{}, hard:{}, xp:200, goal:45, pace:'ky', skipped:[], phSkipped:[], chatStars:[], xpClaimed:{}})");
    /* SUA 28/10 (L6): gop XP CONG DON (khach 50 + tai khoan 200 = 250), khong lay XP tai khoan. */
    check("C1 gộp: XP cộng dồn + nhịp độ của tài khoản, lấy bước tài khoản + KHÔNG còn bước classroom (SUA 15/12 v303: merge chay migration L-08, xoa progress ch1:classroom vi noi dung doi 100%; quyet parent 17:50 15/12 chap nhan reset)", merged.state.xp === 250 && merged.state.pace === "ky" && !merged.state.progress["ch1:classroom"] && merged.state.progress["ch1:pron1"]);
    check("C2 gộp: thẻ khách sang tài khoản, báo cáo ghi giữ nguyên", merged.state.cards.a && merged.report.keptAccount === true && merged.report.note.includes("giữ nguyên"));
    const merged2 = loadWindow({}).eval("mergeGuestIntoAccount({progress:{'ch1:classroom':{done:true}}, cards:{}, hard:{}, xp:10, goal:30, pace:'vua', skipped:[], phSkipped:[], chatStars:[], xpClaimed:{}}, {progress:{}, cards:{}, hard:{}})");
    check("C3 gộp: tài khoản trống thì đưa tiến trình khách lên, TRỪ bước classroom đã reset (SUA 15/12 v303: migration L-08 trong merge xoa ch1:classroom)", !merged2.state.progress["ch1:classroom"] && merged2.state.xp === 10 && merged2.report.note.includes("chưa có tiến trình"));
  }
  {
    // Đăng nhập thật qua luồng: khách đã có 1 bước xong, tài khoản đã có 1 bước khác.
    const w = loadWindow({ rows: { progress: [{ section: "rb", item_key: "progress", state: { "ch1:pron1": { done: true } } }, { section: "meta", item_key: "xp", state: { total: 200, claimed: {} } }], saved_words: [], study_log: [] } });
    w.eval("state.progress['ch1:classroom'] = {done:true}; state.xp = 50; saveState();");
    goMine(w);
    w.document.querySelector("#accEmail").value = "gop@test.vn";
    w.document.querySelector("#accPw").value = "matkhau123";
    click(w, "#accLogin");
    await tick(500);
    check("C4 luồng đăng nhập: gộp xong giữ cả bước khách và bước tài khoản, XP cộng dồn 250", !!w.eval("state.progress['ch1:classroom']") && !!w.eval("state.progress['ch1:pron1']") && w.eval("state.xp") === 250 && txt(w.document.querySelector("#accCard")).includes("Gộp tiến trình"));
    click(w, "#accSync");
    await tick(300);
    const allRows = [].concat(...w.__fakeClient.__upserted.map(u => Array.isArray(u.rows) ? u.rows : [u.rows]));
    check("C5 đồng bộ: đẩy lên progress/saved_words/study_log, KHÔNG BAO GIỜ đẩy cờ vip", allRows.length > 0 && !allRows.some(r => r.item_key === "vip"));
  }

  // ---- D: lộ trình riêng ----
  /* PIN F2 v270 (01/12): cổng chặn thường chưa VIP dùng AI giải thích lộ trình
     — nút #ppExplainBtn chỉ còn với VIP. Mục D chạy dưới quyền VIP: thêm row
     meta/vip (đúng mẫu mục E) để D5 gọi được AI; D1-D4, D6 giữ nguyên. */
  {
    const w = loadWindow({ session: { access_token: "tok123", user: { id: "u1", email: "rieng@test.vn" } }, rows: { progress: [{ section: "meta", item_key: "vip", state: { v: true } }], saved_words: [], study_log: [] } });
    await loginAs(w);
    w.eval("state.progress['ch1:classroom'] = {done:true}; state.chapterTestParts = {'Band 0':{score:13, total:20, parts:[{name:'Âm và chào hỏi', c:4, n:10, pct:40}, {name:'Từ lớp học', c:9, n:10, pct:90}], ts:1}}; state.hard = {k1:{done:false}}; state.pace='vua'; render();"); /* SUA 15/12 v303: lastTest da bo — personalWeakInfo nay doc chapterTestParts (phan yeu nhat = phan pct thap nhat cua bai gan nhat) */
    await tick(100);
    /* v113 M4: the Lo trinh rieng (#ppCard) tach khoi Cua toi sang tab
       Lot trinh rieng — D1-D5 kiem o tab Lot trinh rieng.
       (v304 S1) tab da gop vao Ban do; #ppCard trong details #myPathMerge nap luoi. */
    w.eval("go('mypath')");
    openMyPathMerge(w);
    const pp = txt(w.document.querySelector("#ppCard"));
    check("D1 lộ trình riêng: đúng tên 'Cá nhân hóa cực chi tiết', điểm yếu Âm và chào hỏi lên đầu + lý do %", pp.includes("Cá nhân hóa cực chi tiết") && pp.includes("44 âm") && pp.includes("40%"));
    check("D2 lộ trình riêng: có buổi Ôn điểm yếu vì Sổ lỗi sai đến hạn", pp.includes("Ôn điểm yếu"));
    check("D3 đổi nhịp sang Kỹ: vẫn giữ bước đã xong, thêm Ôn kỹ sau mỗi bước", (() => { click(w, '#ppCard [data-pace="ky"]'); openMyPathMerge(w); /* (v304 S1) setPace render lai Ban do lam details dong lai — mo lai moi doc duoc #ppCard */ const t2 = txt(w.document.querySelector("#ppCard")); return w.eval("state.pace") === "ky" && w.eval("state.progress['ch1:classroom'].done") === true && t2.includes("Ôn kỹ:"); })());
    check("D4 đổi nhịp sang Tăng tốc: vẫn giữ bước đã xong", (() => { openMyPathMerge(w); click(w, '#ppCard [data-pace="nhanh"]'); return w.eval("state.pace") === "nhanh" && w.eval("state.progress['ch1:classroom'].done") === true; })());
    check("D5 nút AI giải thích: gọi ai-tutor, hiện câu giải thích trong thẻ", await (async () => { openMyPathMerge(w); click(w, "#ppExplainBtn"); await tick(300); openMyPathMerge(w); /* render sau tra loi AI dong details lai — mo lai moi doc duoc #ppCard */ return txt(w.document.querySelector("#ppCard")).includes("Giải thích lộ trình"); })());
    check("D6 khách ở tab Lộ trình: không có thẻ lộ trình riêng, vẫn thấy chương 1 chuẩn", (() => { const wg = loadWindow({}); click(wg, '#appSidebarNav [data-tab="roadmap"]'); return !wg.document.querySelector("#ppRoadmap") && txt(wg.document.querySelector("#app")).includes("Chương 1: Chào hỏi và 44 âm"); })());
  }

  // ---- E: VIP ----
  {
    const w = loadWindow({ session: { access_token: "tok123", user: { id: "u1", email: "vip@test.vn" } }, rows: { progress: [{ section: "meta", item_key: "vip", state: { v: true } }], saved_words: [], study_log: [] } });
    await loginAs(w);
    goMine(w);
    check("E1 cờ VIP đọc từ tài khoản: thẻ Tài khoản hiện chip VIP, không có nút Yêu cầu VIP", txt(w.document.querySelector("#accCard")).includes("VIP") && !w.document.querySelector("#vipRequestBtn"));
    /* v113 M4: nut AI soan lo trinh rieng (#vipComposeBtn) o trong #ppCard,
       nay o tab Lot trinh rieng. */
    w.eval("go('mypath')");
    openMyPathMerge(w);
    check("E1b VIP: (v304 S1) mo details Lo trinh ca nhan tren Ban do — co nut AI soan lo trinh rieng", !!w.document.querySelector("#vipComposeBtn"));
    /* SUA 02/11 VIP 4a: soạn lộ trình giờ yêu cầu điền đủ 3 ô chẩn đoán trước khi gọi AI. */
    w.document.querySelector("#ppDiagLevel").value = "Band 5,0"; w.document.querySelector("#ppDiagTarget").value = "6,5"; w.document.querySelector("#ppDiagMinutes").value = "30";
    click(w, "#vipComposeBtn");
    await tick(100);
    check("E2 VIP soạn: gọi thật mode roadmap, hiện bản AI, không còn dòng chờ mở rộng máy chủ", await (async () => { await tick(200); const pp = w.eval("state.personalPath"); return pp && pp.source === "ai" && (pp.note || "").includes("Giải thích lộ trình") && !txt(w.document.querySelector("#ppCard")).includes("chờ mở rộng máy chủ") && w.__fetchCalls.some(c => String(c.url).includes("ai-tutor") && c.body.mode === "roadmap"); })());
  }
  {
    const w = loadWindow({ session: { access_token: "tok123", user: { id: "u1", email: "thuong@test.vn" } } });
    await loginAs(w);
    goMine(w);
    check("E3 chưa VIP: thẻ Tài khoản hiện Thường + có nút Yêu cầu VIP ở thẻ Tài khoản", txt(w.document.querySelector("#accCard")).includes("Thường") && !!w.document.querySelector("#accVipRequestBtn"));
    /* v113 M4: nut Yeu cau VIP trong #ppCard (#vipRequestBtn) nay o tab
       Lot trinh rieng; nut AI soan (#vipComposeBtn) chi co khi da VIP. */
    w.eval("go('mypath')");
    openMyPathMerge(w);
    check("E3b chưa VIP: (v304 S1) mo details Lo trinh ca nhan tren Ban do — co nut Yeu cau VIP, khong co nut AI soan", !!w.document.querySelector("#vipRequestBtn") && !w.document.querySelector("#vipComposeBtn"));
    click(w, "#vipRequestBtn");
    await tick(300);
    check("E4 yêu cầu VIP (máy chủ ghi + gửi mail): toast báo đã gửi về Gmail chủ web, lưu trạng thái sent", txt(w.document.querySelector("#toast")).includes("Gmail") && w.eval("state.vipRequests").length === 1 && w.eval("state.vipRequests")[0].status === "sent" && w.__fetchCalls.some(c => String(c.url).includes("vip-request") && c.body.email === "thuong@test.vn"));
  }
  {
    const w = loadWindow({ session: { access_token: "tok123", user: { id: "u1", email: "thuong2@test.vn" } }, vipMode: "404" });
    await loginAs(w);
    w.eval("go('mypath')");
    openMyPathMerge(w);
    click(w, "#vipRequestBtn");
    await tick(300);
    check("E5 yêu cầu VIP khi hàm chưa mở (404): lưu máy pending, không mất yêu cầu", w.eval("state.vipRequests").length === 1 && w.eval("state.vipRequests")[0].status === "pending" && txt(w.document.querySelector("#toast")).includes("lưu trên máy"));
  }
  {
    const w = loadWindow({});
    await w.eval("sendVipRequest()");
    await tick(200);
    check("E6 chưa đăng nhập bấm yêu cầu VIP: báo cần đăng nhập, không gọi mạng", txt(w.document.querySelector("#toast")).includes("Cần đăng nhập") && !w.__fetchCalls.some(c => String(c.url).includes("vip-request")));
  }
  {
    const src = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
    check("E7 an toàn: trang không chứa địa chỉ Gmail công khai hay khóa gửi mail", !src.includes("nguyenhailinh") && !src.includes("RESEND_API_KEY") && !src.includes("gmail.com"));
    check("E8 an toàn: code đồng bộ không có dòng đẩy cờ vip", !/row\("meta", "vip"|row\("rb", "vip"/.test(src));
  }

  console.log("TOTAL:", total, "FAIL:", fails);
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
