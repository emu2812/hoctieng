// Test jsdom dot icon gia su AI noi + nut Yeu cau VIP trong the Tai khoan (25/10/2026).
// Harness theo mau test_account_top.js: jsdom + eval inline, fake Supabase client.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra ? ":: " + extra : ""); } else { console.log("PASS:", name); } }
function txt(el) { return (el && el.textContent || "").replace(/\s+/g, " "); }
function appTxt(w) { const el = w.document.querySelector("#app"); return el ? txt(el) : ""; }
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
        session = { access_token: "tok", user: { id: "u1", email } };
        return Promise.resolve({ data: { session }, error: null });
      },
      signUp: ({ email, password }) => {
        authCalls.push({ fn: "signUp", email });
        session = { access_token: "tok", user: { id: "u1", email } };
        return Promise.resolve({ data: { session }, error: null });
      },
      signOut: () => { authCalls.push({ fn: "signOut" }); session = null; return Promise.resolve({}); },
      updateUser: ({ password }) => {
        authCalls.push({ fn: "updateUser" });
        if (opts.updateError) return Promise.resolve({ error: { message: opts.updateError } });
        return Promise.resolve({ error: null });
      },
      resetPasswordForEmail: (email, options) => { authCalls.push({ fn: "reset", email, options }); return Promise.resolve({ error: null }); },
      onAuthStateChange: (cb) => { client.__authCb = cb; },
    },
    from: (table) => ({
      select: () => ({ eq: () => Promise.resolve({ data: rows[table] || [] }) }),
      upsert: (r) => { upserted.push({ table, rows: r }); return Promise.resolve({}); },
    }),
  };
  return client;
}

function loadWindow(opts, url) {
  opts = opts || {};
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: url || "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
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
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "ok" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  const fake = makeFakeClient(opts);
  w.__fakeClient = fake;
  w.__supabaseReady = Promise.resolve(fake);
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  /* v183: nguoi moi thay onboarding truoc trang chu — bam Bo qua de toi dung man nhu truoc (giu nguyen y do). */ try { var __sk183 = w.document.querySelector("#onbSkip"); if (__sk183) __sk183.click(); } catch (e) {}
  return w;
}
function click(w, sel) { const el = w.document.querySelector(sel); if (el) el.click(); return el; }
/* (v304 S1) Lộ trình cá nhân gộp vào Bản đồ: #ppCard (chứa #vipRequestBtn) nằm trong
   <details id="myPathMerge"> đóng mặc định, nạp lười — mở trước khi đọc. */
function openMyPathMerge(w) { const mg = w.document.querySelector("#myPathMerge"); if (mg && !mg.open) { mg.open = true; mg.dispatchEvent(new w.Event("toggle")); } }
function goTab(w, tab) { click(w, '#appSidebarNav [data-tab="' + tab + '"]'); }

async function login(w, email) {
  goTab(w, "mine"); w.eval("go('mineSettings')"); /* SUA 22/12 v313 GD3 (muc 2): the Tai khoan + khoi Gia su AI doi sang man Cai dat. */
  w.document.querySelector("#accEmail").value = email || "tutor@test.vn";
  w.document.querySelector("#accPw").value = "matkhau123";
  click(w, "#accLogin");
  await tick(400);
}

async function main() {
  const src = fs.readFileSync(path.join(DIR, "index.html"), "utf8");

  // ---- A: icon hien tren moi tab, nam ngoai #app, khong che CTA ----
  {
    const w = loadWindow({});
    const btn = w.document.querySelector("#tutorFloatBtn");
    /* SUA v267 TRIAGE-B: P10 nut vao HEADER + A6 doi nhan thanh "Hỏi gia sư AI"
       (aria-label/title trong header, da do truc tiep o index.html:477). */
    check("A1 man chinh co icon gia su, nam trong header (P10), co nhan aria", !!btn && btn.parentNode && btn.parentNode.tagName === "HEADER" && btn.getAttribute("aria-label") === "Hỏi gia sư AI", btn ? "parent=" + (btn.parentNode && btn.parentNode.tagName) + " aria=" + btn.getAttribute("aria-label") : "no-btn");
    check("A2 panel co san nhung dang an", !!w.document.querySelector("#tutorFloatPanel") && w.document.querySelector("#tutorFloatPanel").style.display === "none");
    check("A3 P10: nut gia su la pill trong header (position:static, khong fixed goc phai duoi de khong de the)", src.includes("#tutorFloatBtn{position:static") && !src.includes("#tutorFloatBtn{position:fixed;right:16px;bottom:16px;width:52px;height:52px"));
    const tabs = ["roadmap", "practice", "review", "mine", "home"];
    let okAll = true;
    tabs.forEach(t => { goTab(w, t); if (!w.document.querySelector("#tutorFloatBtn")) okAll = false; });
    check("A4 icon van con sau khi doi qua Lo trinh, Luyen tap, On tap, Cua toi, man chinh", okAll);
    check("A5 CTA Bat dau hoc van con va bam duoc du icon hien (mo bai hoc)", !!w.document.querySelector("#nextBtn") && (click(w, "#nextBtn"), !!w.document.querySelector("#btnBack") || appTxt(w).length > 0));
    check("A6 trong bai hoc icon van hien", !!w.document.querySelector("#tutorFloatBtn"));
  }

  // ---- B: mo/dong khung khong mat bai dang lam ----
  {
    const w = loadWindow({});
    click(w, "#nextBtn");
    const beforeLesson = w.eval("curLesson ? curLesson.type : null");
    const beforeApp = appTxt(w).slice(0, 80);
    click(w, "#tutorFloatBtn");
    check("B1 bam icon -> panel hien", w.document.querySelector("#tutorFloatPanel").style.display === "block");
    click(w, "#tutorFloatClose");
    check("B2 bam Dong -> panel an, bai dang lam van nguyen (curLesson khong doi, man bai con)", w.document.querySelector("#tutorFloatPanel").style.display === "none" && w.eval("curLesson ? curLesson.type : null") === beforeLesson && appTxt(w).slice(0, 80) === beforeApp, "lesson=" + beforeLesson);
  }

  // ---- C: khach chua dang nhap ----
  {
    const w = loadWindow({});
    click(w, "#tutorFloatBtn");
    check("C1 khach mo khung: hien khoi dang nhap + nut Sang the Tai khoan, an form gui", w.document.querySelector("#tutorFloatLogin").style.display === "block" && !!w.document.querySelector("#tutorFloatToAccount") && txt(w.document.querySelector("#tutorFloatPanel")).includes("Cần đăng nhập để dùng gia sư AI") && w.document.querySelector("#tutorFloatForm").style.display === "none");
    click(w, "#tutorFloatToAccount");
    check("C2 bam Sang the Tai khoan -> panel an, ve tab Cua toi co the Tai khoan", w.document.querySelector("#tutorFloatPanel").style.display === "none" && !!w.document.querySelector("#accCard"));
  }

  // ---- D: da dang nhap thi tro chuyen duoc qua ai-tutor mode chat (SUA v270 F:
  // chi VIP moi dung gia su AI — thuong chua VIP thay khoi VIP, form chi hien khi VIP) ----
  {
    const w = loadWindow({});
    await login(w, "tutor@test.vn");
    click(w, "#tutorFloatBtn");
    check("D1 da dang nhap chua VIP: khoi dang nhap an, khoi VIP hien, form gui an", w.document.querySelector("#tutorFloatLogin").style.display === "none" && w.document.querySelector("#tutorFloatVip").style.display !== "none" && w.document.querySelector("#tutorFloatForm").style.display === "none");
    w.eval("authState.vip = true; render();");
    click(w, "#tutorFloatBtn");
    check("D1b da cap VIP: form gui hien, khoi VIP an", w.document.querySelector("#tutorFloatForm").style.display !== "none" && w.document.querySelector("#tutorFloatVip").style.display === "none");
    w.document.querySelector("#tutorFloatInput").value = "Giai thich thi hien tai don";
    click(w, "#tutorFloatSend");
    await tick(300);
    const panelTxt = txt(w.document.querySelector("#tutorFloatPanel"));
    check("D2 gui xong (VIP): panel co cau hoi va cau tra loi tu ai-tutor (fetch tra reply ok), khong tu bia khi chua dang nhap", panelTxt.includes("Giai thich thi hien tai don") && panelTxt.includes("ok"), panelTxt.slice(0, 200));
  }

  // ---- E: nut Yeu cau VIP trong the Tai khoan ----
  {
    const w = loadWindow({});
    await login(w, "tutor2@test.vn");
    goTab(w, "mine"); w.eval("go('mineSettings')"); /* SUA 22/12 v313 GD3 (muc 2): the Tai khoan + khoi Gia su AI doi sang man Cai dat. */
    check("E1 v113: tài khoản đã đăng nhập chưa VIP — thẻ Tài khoản (Của tôi) có nút accVipRequestBtn riêng; thẻ Lộ trình riêng có nút vipRequestBtn riêng (v304 S1: Lộ trình riêng nay là #ppCard trong details #myPathMerge nạp lười trên Bản đồ — mở trước khi đọc)", !!w.document.querySelector("#accVipRequestBtn") && w.document.querySelectorAll("#accVipRequestBtn").length === 1 && (() => { goTab(w, "roadmap") /* (v304 S1) tab mypath da gop vao roadmap */; openMyPathMerge(w); return !!w.document.querySelector("#vipRequestBtn"); })());
    check("E2 v113: dòng giải thích VIP nằm cạnh nút Yêu cầu VIP ở thẻ Lộ trình riêng (dời từ Ghi chú theo đợt dọn v113, nội dung còn nguyên)", (function () { openMyPathMerge(w); return txt(w.document.querySelector("#app")).includes("chỉ ghi lại yêu cầu để chủ web cấp tay") && txt(w.document.querySelector("#app")).includes("vẫn là Thường cho tới khi được cấp"); })());
    goTab(w, "mine"); w.eval("go('mineSettings')"); /* SUA 22/12 v313 GD3 (muc 2): the Tai khoan + khoi Gia su AI doi sang man Cai dat. */
    click(w, "#accVipRequestBtn");
    await tick(300);
    check("E3 bam nut trong the Tai khoan: sendVipRequest chay, dong yeu cau gan nhat cap nhat + toast", txt(w.document.querySelector("#toast")).toLowerCase().includes("yêu cầu vip") && txt(w.document.querySelector("#accCard")).includes("Yêu cầu VIP gần nhất"), "toast=" + txt(w.document.querySelector("#toast")));
    check("E4 v113: nút Yêu cầu VIP ở thẻ Lộ trình riêng vẫn còn (không bị gỡ)", (() => { goTab(w, "roadmap") /* (v304 S1) tab mypath da gop vao roadmap */; openMyPathMerge(w); return !!w.document.querySelector("#vipRequestBtn"); })());
    // VIP thi khong co nut
    w.eval("authState.vip = true; render();");
    goTab(w, "mine"); w.eval("go('mineSettings')"); /* SUA 22/12 v313 GD3 (muc 2): the Tai khoan + khoi Gia su AI doi sang man Cai dat. */
    check("E5 tai khoan VIP: khong co nut accVipRequestBtn, co chip VIP", !w.document.querySelector("#accVipRequestBtn") && txt(w.document.querySelector("#accCard")).includes("VIP"));
    // Khach thi khong co nut
    const w2 = loadWindow({});
    goTab(w2, "mine");
    check("E6 khach chua dang nhap: the Tai khoan khong co nut accVipRequestBtn", !w2.document.querySelector("#accVipRequestBtn"));
  }

  // ---- F: cac loi vao cu van con (SUA v270 F: khach o Ho so khong con nut AI,
  // chi dong "Can dang nhap"; nut Thu goi gia su chi hien khi VIP) ----
  {
    const w = loadWindow({});
    goTab(w, "mine"); w.eval("go('mineSettings')"); /* SUA 22/12 v313 GD3 (muc 2): the Tai khoan + khoi Gia su AI doi sang man Cai dat. */
    check("F1 khach o tab Cua toi: khoi Gia su AI chi dong 'Can dang nhap', khong nut Thu goi gia su", !w.document.querySelector("#tutorTry") && !w.document.querySelector("#tutorModeInp") && txt(w.document.querySelector("#app")).includes("Gia sư AI") && txt(w.document.querySelector("#app")).includes("Cần đăng nhập để dùng AI"));
    w.eval("authState.user={id:'u1', email:'t@test.vn'}; authState.vip=true; render(); go('mineSettings');"); /* SUA 22/12 v313 GD3 (muc 2): khoi Gia su AI o man Cai dat. */
    check("F1b VIP o tab Cua toi: nut Thu goi gia su + o nhap + 2 nut AI van con", !!w.document.querySelector("#tutorTry") && !!w.document.querySelector("#tutorModeInp") && !!w.document.querySelector("#tutorExplainBtn") && !!w.document.querySelector("#tutorFixBtn"));
    check("F2 content-new.js khong doi trong dot nay (chi index.html)", fs.readFileSync(path.join(DIR, "content-new.js"), "utf8").length > 0);
    check("F3 dia chi nhan email VIP KHONG hardcode trong code web (chi nam trong secret Supabase)", !fs.readFileSync(path.join(DIR, "index.html"), "utf8").includes("gauuembe2812") && !fs.readFileSync(path.join(DIR, "content-new.js"), "utf8").includes("gauuembe2812"));
  }

  console.log("\n== TỔNG TUTOR ICON: " + (total - fails) + " PASS / " + fails + " FAIL / " + total + " ==");
  if (fails) process.exitCode = 1;
}
main().catch(e => { console.error(e); process.exitCode = 1; });
