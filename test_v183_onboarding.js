/* v183 (SUA v304 S1): ONBOARDING NGÀNH/SỞ THÍCH — màn chào người mới 1 MÀN DUY NHẤT.
   TRUOC v304: onboarding 2 buoc (#onbCard, #onbNext/#onbBack/#onbDone), nut
   "Tiếp tục →" khoa khi chua chon (im lang), the goi y #onbSuggest tren home.
   SAU v304 S1: 1 man duy nhat #onbOneCard — 4 nhom (track / nganh / chu de /
   bat dau tu dau) + nut chinh #onbOneGo LUON bam duoc; thieu lua chon bat buoc
   thi bao ro "Còn thiếu" o #onbOneHint, khong im lang, khong cho di tiep.
   Hoan thanh thi vao thang bai hoc (fresh) hoac bai kiem tra (four/quick),
   khong qua man "Ban muon bat dau tu dau?" nua. The goi y #onbSuggest KHONG
   con tren home (S1 bo theo brief home ≤150 tu + dung 1 nut chinh) — ham
   onbSuggestHTML() van con, logic khop nganh/so thich van duoc kiem truc tiep
   (goi ham) + qua danh sach dong vai; noi dat lai the goi y cho parent quyet.
   Sua nganh/so thich o Ho so VAN dung man 2 buoc cu (#onbCard, onbEdit).
   Probe đi bằng ĐƯỜNG NGƯỜI DÙNG (bấm nút thật, mở màn thật).
   Chạy: PROBE_BASE=.../dryrun-S1 NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v183_onboarding.js
   tại ~/workspace/ielts-rebuild/ (mặc định PROBE_BASE = cây thật).
   Khong hoan doi file that. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.from(w.document.querySelectorAll(sel)); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function appTxt(w) { const el = w.document.querySelector("#app"); return norm(el && el.textContent || ""); }
function countTxt(w, sub) { return appTxt(w).split(sub).length - 1; }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(seedLS, collapseSeed) {
  const html = htmlSrc;
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seedLS || { xp: 0, hard: {}, state: {}, lessons: {} }));
  if (collapseSeed) w.localStorage.setItem("ielts_sb_collapsed", collapseSeed);
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.__spoken = [];
  w.speechSynthesis = { speak: (u) => { w.__spoken.push({ text: u.text, lang: u.lang, rate: u.rate }); }, cancel: () => {}, getVoices: () => [] };
  class FakeMR {
    constructor(stream, opts) { this.stream = stream; this.mimeType = (opts && opts.mimeType) || "audio/webm"; this.state = "inactive"; this.ondataavailable = null; this.onstop = null; }
    start() { this.state = "recording"; if (this.ondataavailable) this.ondataavailable({ data: "audio-chunk" }); }
    stop() { this.state = "inactive"; if (this.onstop) this.onstop(); }
  }
  FakeMR.isTypeSupported = function () { return true; };
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData(buf) { return Promise.resolve({ getChannelData: () => { const a = new Float32Array(48000); for (let i = 0; i < a.length; i++) a[i] = 0.4 * Math.sin(i / 50); return a; } }); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  w.fetch = function () { return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({}); } }); };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__CONTENT = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  return w;
}
function ev(w, code) { return w.eval(code); }
async function goTab(w, tab) { ev(w, "curTab='" + tab + "'; curLesson=null; render();"); await wait(100); }
async function seedGuest(w) {
  ev(w, `state.xp=2; state.track='en'; state.trackChosen=true;
  state.skipped=['classroom','gram0'];
  state.pronDiag={en:{scores:[{sym:'r',score:0,symVi:'âm /r/',target:{kind:'ph',sym:'r'},w:'red',show:'red',read:'/red/',vi:'đỏ'}]}};
  state.wordPron={en:{}};
  saveState();`);
  await goTab(w, "home");
}
function navLabels(w) { return qa(w, "#appSidebarNav .home-navbtn").map(b => norm(b.textContent)); }


(async function () {
  function savedState(w) { try { return JSON.parse(w.localStorage.getItem("ielts_rebuild_v1")); } catch (e) { return null; } }
  async function clickSel(w, sel) { const b = q(w, sel); if (!b) return false; b.click(); await wait(100); return true; }
  /* v313 QT-49: wizard 3 man — man 1 chon ngon ngu, man 2 cach bat dau,
     man 3 khach/dang nhap. Nganh/so thich KHONG o wizard nua (goi y 1 lan
     sau bai hoc dau tien). completeOne: chon track -> Go -> chon cach bat
     dau -> Go -> Go (hoc ngay voi tu cach khach) -> vao thang bai dau. */
  async function completeOne(w, track, start) {
    if (!await clickSel(w, '[data-onb1-track="' + track + '"]')) return false;
    if (!await clickSel(w, "#onbOneGo")) return false; // man 1 -> man 2
    if (start && !await clickSel(w, '[data-onb1-start="' + start + '"]')) return false;
    if (!await clickSel(w, "#onbOneGo")) return false; // man 2 -> man 3
    if (!await clickSel(w, "#onbOneGo")) return false; // man 3 khach -> bai dau
    return true;
  }
  async function freshWizard(w) { // qua landing nhu nguoi that: khach moi, chua chon track
    try { const g = q(w, "#landGuest"); if (g) g.click(); const e2 = q(w, "#landEn"); if (e2) e2.click(); } catch (e) {}
    await wait(100);
  }
  async function goHomeTrack(w, track) { ev(w, "state.track='" + track + "'; state.trackChosen=true; curTab='home'; curLesson=null; render();"); await wait(120); }
  async function freshHome(w, track) { ev(w, "state.track='" + (track || "en") + "'; state.trackChosen=true; curTab='home'; curLesson=null; render();"); await wait(120); }

  /* ---------- C0. Cache + chuỗi cấm (ghep tu manh, khong ghi literal) + đồng bộ ---------- */
  check("C0-cache-v183; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0, "sw.js phải bump ielts-cache-v201");
  var bannedNeedle = ["Wav", "2Vec", "2"].join("");
  check("C0-no-banned-string", htmlSrc.indexOf(bannedNeedle) < 0 && cnSrc.indexOf(bannedNeedle) < 0, "không có chuỗi cấm QT-09 trong index/content-new");
  check("C0-sync-push", htmlSrc.indexOf('row("rb", "onboardingProfile"') >= 0 && htmlSrc.indexOf('row("rb", "onboardingDone"') >= 0, "syncPush phải có 2 row onboarding");
  check("C0-sync-pull", htmlSrc.indexOf('k === "onboardingProfile"') >= 0 && htmlSrc.indexOf('k === "onboardingDone"') >= 0, "syncPull phải khôi phục 2 key onboarding");
  check("C0-merge", htmlSrc.indexOf("merged.onboardingProfile") >= 0 && htmlSrc.indexOf("merged.onboardingDone") >= 0, "mergeGuestIntoAccount phải gộp 2 key onboarding");
  check("C0-state-keys", htmlSrc.indexOf("onboardingProfile: null") >= 0 && htmlSrc.indexOf("onboardingDone: false") >= 0, "freshState phải có 2 key onboarding");

  /* ---------- A. Khách mới EN: onboarding 1 màn, báo rõ khi thiếu, xong vào thẳng bài ---------- */
  let wA = null;
  {
    const w = loadWindow(); await wait(100); wA = w;
    await freshHome(w, "en");
    check("A0-eval-ok", !w.__evalErr, "eval lỗi: " + w.__evalErr);
    check("A1-onb-1-man-hien", !!q(w, "#onbOneCard") && !q(w, "#onbCard"), "khách mới phải thấy #onbOneCard (1 màn), không còn #onbCard");
    check("A2-khong-entry-truoc", !q(w, "#entryWelcome"), "chưa tới lượt thẻ CHÀO BẠN MỚI khi onboarding chưa xong");
    check("A3-man1-khong-nganh", qa(w, "[data-onb-ind]").length === 0, "v313: màn 1 wizard không còn ngành, có " + qa(w, "[data-onb-ind]").length);
    check("A3b-5-track", qa(w, "[data-onb1-track]").length === 5, "màn 1 phải có 5 track, có " + qa(w, "[data-onb1-track]").length);
    check("A3c-man1-khong-so-thich", qa(w, "[data-onb-int]").length === 0, "v313: màn 1 wizard không còn sở thích, có " + qa(w, "[data-onb-int]").length);
    check("A3d-man1-7-dieu-khien", qa(w, "[data-onb1-track]").length + (q(w, "#onbOneGo") ? 1 : 0) + (q(w, "#onbOneSkip") ? 1 : 0) === 7, "v313: màn 1 = 7 (5 viên ngôn ngữ + nút chính + Để sau)");
    check("A3e-man1-khong-login", !q(w, "#onbOneLogin") && !q(w, "#onbOneSignup"), "v313: Đăng nhập/Đăng ký chỉ ở màn cuối wizard, không ở màn 1");
    const goBtn = q(w, "#onbOneGo");
    check("A4-go-luon-bam-duoc", !!goBtn && goBtn.disabled === false, "nút chính Bắt đầu học phải luôn bấm được (không disabled, không im lặng)");
    const onbTxtA = q(w, "#onbOneCard") ? norm(q(w, "#onbOneCard").textContent) : "";
    check("A5-khong-vip", onbTxtA.indexOf("VIP") < 0 && onbTxtA.indexOf("trả phí") < 0 && onbTxtA.indexOf("nâng cấp") < 0, "onboarding không có nhãn VIP/trả phí/nâng cấp");
    check("A6-skip-co", !!q(w, "#onbOneSkip") && norm(q(w, "#onbOneSkip").textContent) === "Để sau" && (q(w, "#onbOneSkip").className || "").indexOf("dimlink") >= 0, "màn 1 phải có link Để sau (dimlink) khi đã chọn track");
    // v313: man 1 track da chon san theo state (freshHome dat track=en) nen Go di tiep sang man 2; bao thieu o man 2 + man 1 (cua so moi chua chon track) kiem rieng o duoi.
    await clickSel(w, "#onbOneGo");
    check("A7a-sang-man2", !!q(w, '[data-onb1-start]') && !q(w, '[data-onb1-track]'), "bấm Go ở màn 1 (đã chọn track) phải sang màn 2 chọn cách bắt đầu");
    await clickSel(w, "#onbOneGo");
    const hintTxt = q(w, "#onbOneHint") ? norm(q(w, "#onbOneHint").textContent) : "";
    check("A7-bao-thieu-cach-bat-dau", hintTxt.indexOf("cách bắt đầu") >= 0 && !!q(w, "#onbOneCard") && ev(w, "state.onboardingDone") === false, "bấm Go ở màn 2 khi chưa chọn phải báo rõ còn thiếu cách bắt đầu, không đi tiếp, có: " + hintTxt.slice(0, 120));
    await clickSel(w, '[data-onb1-start="fresh"]');
    await clickSel(w, "#onbOneGo");
    check("A7b-sang-man3-co-login", !!q(w, "#onbOneLogin") && !!q(w, "#onbOneSignup"), "màn 3 phải có Đăng nhập + Đăng ký");
    await clickSel(w, "#onbOneGo");
    check("A8-vao-thang-bai-dau", ev(w, "curLesson") !== null && !q(w, "#onbOneCard"), "xong wizard (fresh, khách) thì vào thẳng bài học đầu, hết màn onboarding");
    check("A9-luu-profile", ev(w, "JSON.stringify(state.onboardingProfile)") === JSON.stringify({ industry: null, interests: [] }), "v313: wizard không hỏi ngành/sở thích nên profile lưu industry=null, interests=[]: " + ev(w, "JSON.stringify(state.onboardingProfile)"));
    check("A10-done-true", ev(w, "state.onboardingDone") === true, "onboardingDone phải true");
    await goTab(w, "home");
    check("A11-ve-home-hero", !!q(w, "#nextCard") && !q(w, "#onbOneCard") && !q(w, "#entryWelcome"), "về home sau fresh thì thấy hero (fresh đã đặt entrySkipped), không onboarding, không thẻ chào");
    check("A12-home-khong-suggest", !q(w, "#onbSuggest"), "S1: home không còn thẻ gợi ý #onbSuggest (bỏ theo brief home ≤150 từ + 1 nút chính)");
    /* v313: man 1 chua chon ngon ngu -> Go bao ro, khong di tiep (cua so moi, trackChosen=false). */
    {
      const w2 = loadWindow(); await wait(100);
      await freshWizard(w2);
      check("A7c-man1-co-card", !!q(w2, "#onbOneCard"), "khách mới qua landing phải thấy wizard màn 1");
      await clickSel(w2, "#onbOneGo");
      const h2 = q(w2, "#onbOneHint") ? norm(q(w2, "#onbOneHint").textContent) : "";
      check("A7d-bao-thieu-ngon-ngu", h2.indexOf("ngôn ngữ") >= 0 && !!q(w2, "#onbOneCard") && ev(w2, "state.onboardingDone") === false, "bấm Go ở màn 1 khi chưa chọn ngôn ngữ phải báo rõ, không đi tiếp, có: " + h2.slice(0, 120));
    }
    ev(w, "state.onboardingProfile={industry:'cong-so',interests:['am-thuc','du-lich']};"); // v313: goi y theo nganh chi kiem duoc khi profile co nganh (wizard khong hoi nua)
    const sgHtml = ev(w, "onbSuggestHTML('en')");
    check("A13-suggest-ham-van-co", typeof sgHtml === "string" && sgHtml.indexOf("Đóng vai:") >= 0 && (sgHtml.indexOf("Phỏng vấn xin việc bán thời gian") >= 0 || sgHtml.indexOf("Họp nhóm báo cáo tiến độ") >= 0), "hàm gợi ý vẫn trả tình huống đóng vai khớp ngành công sở");
    check("A14-suggest-ly-do", sgHtml.indexOf("Hợp với ngành Công sở / Văn phòng của bạn") >= 0 && sgHtml.indexOf("Học bộ từ:") >= 0, "hàm gợi ý vẫn ghi rõ lý do khớp ngành + bộ từ khớp");
  }

  /* ---------- A8. Tải lại: không hiện onboarding nữa ---------- */
  {
    const saved = savedState(wA);
    check("A15-luu-duoc-state", !!saved && saved.onboardingDone === true, "state đã lưu phải có onboardingDone=true");
    const w = loadWindow(saved); await wait(100);
    await freshHome(w, "en");
    check("A16-tai-lai-khong-onb", !q(w, "#onbOneCard") && !q(w, "#onbCard"), "tải lại vẫn không hiện onboarding");
    check("A17-tai-lai-hero-con", !!q(w, "#nextCard"), "tải lại vẫn thấy hero trang chủ");
  }

  /* ---------- B. Bỏ qua ở màn 1 ---------- */
  {
    const w = loadWindow(); await wait(100);
    await freshHome(w, "en");
    await clickSel(w, "#onbOneSkip");
    check("B0-skip-done", ev(w, "state.onboardingDone") === true, "bỏ qua thì onboardingDone=true");
    check("B1-skip-profile-null", ev(w, "state.onboardingProfile") === null, "bỏ qua thì profile null");
    check("B2-skip-entry-hien", !!q(w, "#entryWelcome") && !q(w, "#onbOneCard"), "bỏ qua thì vào thẳng thẻ CHÀO BẠN MỚI");
  }
  {
    const w = loadWindow(); await wait(100);
    await freshHome(w, "en");
    await clickSel(w, '[data-onb1-track="en"]');
    await clickSel(w, "#onbOneSkip");
    check("B3-skip-sau-khi-chon-done", ev(w, "state.onboardingDone") === true, "bỏ qua sau khi đã chọn vài mục thì onboardingDone=true");
    check("B4-skip-sau-khi-chon-profile-null", ev(w, "state.onboardingProfile") === null, "bỏ qua sau khi đã chọn thì profile vẫn null");
    check("B5-skip-sau-khi-chon-entry-hien", !!q(w, "#entryWelcome") && !q(w, "#onbOneCard"), "bỏ qua sau khi đã chọn thì vào thẳng thẻ CHÀO BẠN MỚI");
  }

  /* ---------- C. Người đã có XP/tiến trình KHÔNG thấy onboarding ---------- */
  {
    const w = loadWindow(); await wait(100);
    await seedGuest(w);
    check("C0-xp2-khong-onb", !q(w, "#onbOneCard") && !q(w, "#onbCard"), "người có XP=2 không thấy onboarding");
    check("C1-xp2-hero-con", !!q(w, "#nextCard"), "người có XP vẫn thấy hero Buổi học hôm nay");
  }
  {
    const w = loadWindow(); await wait(100);
    ev(w, "state.entrySkipped=true; saveState(); curTab='home'; curLesson=null; render();"); await wait(100);
    check("C2-entry-skipped-khong-onb", !q(w, "#onbOneCard") && !q(w, "#onbCard"), "người đã bỏ qua kiểm tra đầu vào không thấy onboarding");
  }
  {
    // v179 hồi quy: XP là chung toàn web — người đã có XP ở track EN cũng
    // không bị onboarding chặn kế hoạch ngày ở ZH/TC/TP.
    const w = loadWindow(); await wait(100);
    ev(w, "state.xp=5; saveState();");
    await goHomeTrack(w, "zh");
    check("C3-xp5-zh-khong-onb", !q(w, "#onbOneCard") && !q(w, "#onbCard"), "người có XP=5 không thấy onboarding ở ZH");
    check("C4-xp5-zh-entry-hien", !!q(w, "#zhEntryWelcome"), "người có XP vẫn thấy thẻ CHÀO BẠN MỚI ZH");
    await goHomeTrack(w, "tc");
    check("C5-xp5-tc-khong-onb", !q(w, "#onbOneCard") && !q(w, "#onbCard"), "người có XP=5 không thấy onboarding ở TC");
    await goHomeTrack(w, "tp");
    check("C6-xp5-tp-khong-onb", !q(w, "#onbOneCard") && !q(w, "#onbCard"), "người có XP=5 không thấy onboarding ở TP");
  }
  {
    // v179 hồi quy: người đã làm chẩn đoán phát âm (có dữ liệu chẩn đoán)
    // không bị onboarding chặn kế hoạch ngày.
    const w = loadWindow(); await wait(100);
    ev(w, `state.pronDiag={en:{scores:[{sym:'r',score:0,symVi:'âm /r/',target:{kind:'ph',sym:'r'},w:'red',show:'red',read:'/red/',vi:'đỏ'}]}}; saveState();`);
    await goHomeTrack(w, "en");
    check("C7-chan-doan-khong-onb", !q(w, "#onbOneCard") && !q(w, "#onbCard"), "người đã làm chẩn đoán không thấy onboarding ở EN");
    await goHomeTrack(w, "zh");
    check("C8-chan-doan-khong-onb-zh", !q(w, "#onbOneCard") && !q(w, "#onbCard"), "người đã làm chẩn đoán EN không thấy onboarding ở ZH");
  }

  /* ---------- D. Gợi ý + đóng vai + hồ sơ (dùng lại wA) ---------- */
  /* PIN F2 v270 (01/12): Đóng vai AI bị cổng chặn từ cửa vào — khách/thường
     không vào được màn chọn tình huống. Set VIP cho wA (CẢ user + vip) trước
     mục D để giữ nguyên toàn bộ ý đồ kiểm gốc D0-D2 (danh sách 6 tình huống,
     tình huống khớp lên đầu kèm ⭐). S1: thẻ gợi ý không còn trên home nên
     D3-D8 kiểm logic gợi ý qua hàm trực tiếp + mở tình huống từ danh sách. */
  {
    const w = wA;
    ev(w, "state.onboardingProfile={industry:'cong-so',interests:['am-thuc','du-lich']}; saveState();"); // v313: muc A luu profile null; muc D kiem logic goi y theo nganh nen dat lai profile cong-so
    ev(w, "authState.user={id:'u1',email:'vip@test.vn'}; authState.vip=true; render();");
    ev(w, "openLesson({type:'roleplayAI', track:'en'});"); await wait(150);
    const scenBtns = qa(w, "[data-rpscen]");
    check("D0-rp-list-co", scenBtns.length === 6, "danh sách đóng vai EN phải có 6 tình huống, có " + scenBtns.length);
    const firstBlock = scenBtns[0] ? norm(scenBtns[0].closest(".qblock").textContent) : "";
    check("D1-rp-khop-len-dau", (firstBlock.indexOf("Phỏng vấn xin việc bán thời gian") >= 0 || firstBlock.indexOf("Họp nhóm báo cáo tiến độ") >= 0) && firstBlock.indexOf("⭐") >= 0, "tình huống khớp phải lên đầu kèm ⭐, có: " + firstBlock.slice(0, 100));
    check("D2-rp-ly-do-dung", firstBlock.indexOf("Hợp với ngành Công sở / Văn phòng của bạn") >= 0, "tình huống đầu phải ghi rõ lý do khớp ngành");
    await goTab(w, "home");
    check("D3-home-khong-suggest", !q(w, "#onbSuggest"), "S1: về trang chủ không còn thẻ gợi ý");
    const sg2 = ev(w, "onbSuggestHTML('en')");
    check("D4-suggest-ham-rp", typeof sg2 === "string" && sg2.indexOf("Đóng vai:") >= 0 && sg2.indexOf("data-onb-rp") >= 0, "hàm gợi ý vẫn có nút vào tình huống đóng vai");
    check("D5-suggest-ham-ly-do", sg2.indexOf("Hợp với ngành Công sở / Văn phòng của bạn") >= 0, "hàm gợi ý vẫn ghi rõ lý do khớp ngành");
    check("D6-suggest-ham-vocab", sg2.indexOf("Học bộ từ:") >= 0 && sg2.indexOf("data-onb-vocab") >= 0, "hàm gợi ý vẫn có bộ từ khớp + nút học");
    ev(w, "openLesson({type:'roleplayAI', track:'en'});"); await wait(150);
    const rpBtn = q(w, "[data-rpscen]");
    check("D7-rp-mo-tu-danh-sach", !!rpBtn, "danh sách đóng vai phải có nút vào tình huống");
    rpBtn.click(); await wait(150);
    check("D8-rp-mo-thang-buoi", ev(w, "curLesson && curLesson.type") === "roleplayAI" && ev(w, "curLesson && curLesson.rpPhase") === "session", "bấm tình huống phải vào thẳng buổi (rpPhase=session), có " + ev(w, "curLesson && curLesson.rpPhase"));
    check("D9-rp-dung-tinh-huong", appTxt(w).indexOf("Phỏng vấn xin việc bán thời gian") >= 0 || appTxt(w).indexOf("Họp nhóm báo cáo tiến độ") >= 0, "buổi mở ra phải đúng tình huống công sở đã gợi ý");
    await goTab(w, "mineSettings"); // v313: muc Nganh/so thich o man Cai dat & tai khoan
    const mineTxt = appTxt(w);
    check("D10-profile-co-muc", mineTxt.indexOf("Hoàn thiện hồ sơ") >= 0, "v313: Cài đặt & tài khoản phải có mục Hoàn thiện hồ sơ (ngành và sở thích)");
    check("D11-profile-dung-nganh", mineTxt.indexOf("Công sở / Văn phòng") >= 0, "hồ sơ phải hiện đúng ngành đã chọn");
    check("D12-profile-dung-so-thich", mineTxt.indexOf("Ẩm thực") >= 0 && mineTxt.indexOf("Du lịch") >= 0, "hồ sơ phải hiện đúng sở thích đã chọn");
    const editBtn = q(w, '[data-adaptive-go="onbEdit"]');
    check("D13-edit-btn-co", !!editBtn, "hồ sơ phải có nút Đổi ngành/sở thích");
    editBtn.click(); await wait(120);
    check("D14-edit-mo-lai-onb-cu", !!q(w, "#onbCard") && !q(w, "#onbOneCard"), "bấm sửa phải mở lại màn onboarding 2 bước cũ");
    const preSel = q(w, '[data-onb-ind="cong-so"]');
    check("D15-edit-chon-san-cu", !!preSel && preSel.className.indexOf("btn-amber") >= 0, "mở lại phải chọn sẵn ngành cũ (cong-so)");
    await clickSel(w, '[data-onb-ind="y-te"]');
    await clickSel(w, "#onbNext");
    const preInt = q(w, '[data-onb-int="am-thuc"]');
    check("D16-edit-so-thich-cu-con", !!preInt && preInt.className.indexOf("btn-amber") >= 0, "mở lại bước 2 phải chọn sẵn sở thích cũ");
    await clickSel(w, "#onbDone");
    check("D17-edit-luu-moi", ev(w, "JSON.stringify(state.onboardingProfile)") === JSON.stringify({ industry: "y-te", interests: ["am-thuc", "du-lich"] }), "sửa xong phải lưu hồ sơ mới: " + ev(w, "JSON.stringify(state.onboardingProfile)"));
    check("D18-edit-ve-cua-toi", ev(w, "curTab") === "mine", "sửa xong phải về tab Của tôi, có curTab=" + ev(w, "curTab"));
    await goTab(w, "mineSettings"); // v313: nganh hien o man Cai dat, khong o man Hoc tap
    check("D19-edit-profile-doi", appTxt(w).indexOf("Y tế") >= 0, "hồ sơ (Cài đặt) phải hiện ngành mới Y tế");
  }

  /* ---------- E. 4 track giống nhau ---------- */
  {
    const w = loadWindow(); await wait(100);
    await goHomeTrack(w, "zh");
    check("E0-zh-onb-hien", !!q(w, "#onbOneCard") && !q(w, "#onbCard"), "khách mới ZH phải thấy onboarding 1 màn");
    check("E1-zh-khong-vip", q(w, "#onbOneCard") && norm(q(w, "#onbOneCard").textContent).indexOf("VIP") < 0, "onboarding ZH không có nhãn VIP");
    await completeOne(w, "zh", "fresh");
    check("E2-zh-luu", ev(w, "JSON.stringify(state.onboardingProfile)") === JSON.stringify({ industry: null, interests: [] }), "v313: ZH lưu sai: " + ev(w, "JSON.stringify(state.onboardingProfile)"));
    check("E3-zh-vao-bai-pinyin-dau", ev(w, "curLesson && curLesson.type") === "zhPh" && ev(w, "curLesson && curLesson.idx") === 0, "xong onboarding ZH (fresh) thì mở bài Pinyin đầu, có type=" + ev(w, "curLesson && curLesson.type"));
    ev(w, "state.onboardingProfile={industry:'y-te',interests:['am-thuc']};");
    const sgZh = ev(w, "onbSuggestHTML('zh')");
    check("E4-zh-suggest-kham-benh", typeof sgZh === "string" && sgZh.indexOf("Khám bệnh") >= 0, "gợi ý ZH cho ngành Y tế phải có tình huống Khám bệnh");
  }
  {
    const w = loadWindow(); await wait(100);
    await goHomeTrack(w, "tc");
    check("E5-tc-onb-hien", !!q(w, "#onbOneCard") && !q(w, "#onbCard"), "khách mới TC phải thấy onboarding 1 màn");
    await completeOne(w, "tc", "fresh");
    check("E6-tc-vao-bai-dau", ev(w, "state.tcEntrySkipped") === true && !q(w, "#onbOneCard"), "xong onboarding TC (fresh) thì đánh dấu tcEntrySkipped và rời onboarding");
    ev(w, "state.onboardingProfile={industry:'cong-so',interests:['kinh-doanh']};");
    const sgTc = ev(w, "onbSuggestHTML('tc')");
    check("E7-tc-suggest-dong-vai", typeof sgTc === "string" && sgTc.indexOf("Đóng vai:") >= 0, "gợi ý TC phải có tình huống đóng vai công sở");
  }
  {
    const w = loadWindow(); await wait(100);
    await goHomeTrack(w, "tp");
    check("E8-tp-onb-hien", !!q(w, "#onbOneCard") && !q(w, "#onbCard"), "khách mới TP phải thấy onboarding 1 màn");
    await completeOne(w, "tp", "fresh");
    check("E9-tp-vao-bai-dau", ev(w, "state.tpEntrySkipped") === true && !q(w, "#onbOneCard"), "xong onboarding TP (fresh) thì đánh dấu tpEntrySkipped và rời onboarding");
    ev(w, "state.onboardingProfile={industry:'du-lich',interests:['du-lich']};");
    const sgTp = ev(w, "onbSuggestHTML('tp')");
    check("E10-tp-suggest-hoi-duong", typeof sgTp === "string" && sgTp.indexOf("Hỏi đường") >= 0, "gợi ý TP cho ngành Du lịch phải có tình huống Hỏi đường");
  }

  /* ---------- F. Không khóa tính năng ---------- */
  {
    const w = loadWindow(); await wait(100);
    await freshHome(w, "en");
    await completeOne(w, "en", "fresh");
    check("F0-khong-so-thich-van-xong", ev(w, "state.onboardingDone") === true && ev(w, "JSON.stringify(state.onboardingProfile)") === JSON.stringify({ industry: null, interests: [] }), "v313: wizard không hỏi ngành/sở thích vẫn xong được, profile industry=null, interests=[]");
    await goTab(w, "practice");
    check("F1-luyen-tap-mo-duoc", norm(q(w, "#app").textContent).length > 50, "sau onboarding tab Luyện tập vẫn mở được");
    await goTab(w, "home");
    check("F2-hero-van-hoc-tiep-duoc", !!q(w, "#entryWelcome") || !!q(w, "#nextCard"), "sau onboarding vẫn có đường vào học (entry hoặc hero)");
  }

  /* ---------- G. Tag đóng vai đủ 24 tình huống ---------- */
  {
    const w = loadWindow(); await wait(100);
    check("G0-tag-du-24", ev(w, "Object.keys(ROLEPLAY_SCEN).map(function(k){return ROLEPLAY_SCEN[k].length;}).join(',')") === "6,6,6,6", "mỗi track phải đủ 6 tình huống");
    check("G1-tag-co-ind-int", ev(w, "Object.keys(ROLEPLAY_SCEN).every(function(k){return ROLEPLAY_SCEN[k].every(function(s){return s.ind && Array.isArray(s.int);});})") === true, "24 tình huống đều phải có ind + int");
    check("G2-tag-khong-bia", ev(w, "ROLEPLAY_SCEN.zh.filter(function(s){return s.ind==='y-te';}).map(function(s){return s.id;}).join(',')") === "zh-doctor", "chỉ zh-doctor được gắn y-te");
  }

  console.log("TOTAL " + total + " FAIL " + fails);
  process.exit(fails ? 1 : 0);
})();
