/* v129: TRO GIANG AI SANG ZH/TC/TP — nhom practiceGrpTutor du 4 track.
   - Nhom Tro giang co o tab Luyen tap ca 4 track, nguyen the trong G6, 2 nut Noi/Viet;
     the hien ro "AI nâng cấp chỉ mở cho tài khoản VIP" khi khong VIP.
   - Mo bai specTutor theo track: tieu de + vi du + placeholder theo track; prompt AI
     giu y goc + vai tro theo track (HSK/HSKK, TOEIC, TOPIK); ban nhap luu RIENG theo track.
   - VIP: ban trong -> khong goi AI; AI tra ve -> doi chieu 2 cot; prompt gui di dung mode chat.
   - VIP + AI loi 403: bao loi ro co ma 403, khong co ban nang cap, ban nhap giu nguyen.
   - Khong VIP: khong co nut AI, co thong bao + nut Yeu cau VIP; an danh goi thang
     callAiTutorChat thi bao loi dang nhap, khong goi fetch ai-tutor.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v129_tutor.js */
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BACKUP = resolveBackupPath("/home/hatch/workspace/luu-tru-web-cu/backup-v129-pre");
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function txt(w, sel) { const el = w.document.querySelector(sel); return (el && el.textContent || "").replace(/\s+/g, " "); }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}

function loadWindow(opts, dir) {
  opts = opts || {};
  dir = dir || DIR;
  const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.SpeechRecognition = class { start() {} stop() {} }; w.webkitSpeechRecognition = w.SpeechRecognition;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.__aiCalls = [];
  w.fetch = (url, fOpts) => {
    const u = String(url || "");
    if (u.includes("ai-tutor")) {
      let body = null; try { body = JSON.parse((fOpts && fOpts.body) || "{}"); } catch (e) {}
      w.__aiCalls.push({ url: u, body: body });
      if (w.__stubAiFail) return Promise.resolve({ ok: false, status: w.__stubAiFail, json: () => Promise.resolve({ error: "vip_required" }) });
      return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: w.__stubAiReply || "BẢN NÂNG CẤP GIỮ Ý: bài đã nâng cấp." }) });
    }
    return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71);
  if (opts.loggedIn) {
    w.__supabaseReady = Promise.resolve({ auth: { getSession: () => Promise.resolve({ data: { session: { access_token: "tok" } } }) } });
  } else {
    w.__supabaseReady = Promise.resolve(null);
  }
  /* SUA v270 (cong F/F2): pin VIP phai set CA authState.user + authState.vip
     (chi vip=true ma khong co user van la khach). */
  if (opts.vip) w.eval("authState.user = {id:'u1', email:'vip@test.vn'}; authState.vip = true;");
  return w;
}
async function land(w) {
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await wait(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; render();"); } catch (e) { console.log("LAND_ERR", e.message); } /* PIN-B3 v304 S1: onboarding 1 man chan tab khi chua xong */
  await wait(50);
}
function switchTrack(w, t) { const b = w.document.querySelector('[data-track-switch="' + t + '"]'); if (!b) return false; b.click(); return true; }
function clickTab(w, tab) { const b = w.document.querySelector('[data-tab="' + tab + '"]'); if (!b) return false; b.click(); return true; }
/* PIN-B3 v304 S2: G6 da bo han khoi tab Luyen tap (the Tro giang + [data-spectutor]
   khong con trong DOM); mo bai specTutor truc tiep bang openLesson — bai hoc van
   ton tai (renderSpecTutor), chi mat loi vao UI o G6 (xem ghi chu cuoi bao cao). */
function openTutor(w, kind) { w.eval("lessonStart=Date.now(); runWrong=[]; runFirstTry={}; openLesson({type:'specTutor', tutorKind:'" + kind + "'});"); }
function savedState(w) { try { return JSON.parse(w.localStorage.getItem("ielts_rebuild_v1") || "{}"); } catch (e) { return {}; } }
function slotDraft(w, t) {
  const st = savedState(w).specTutor || {};
  if (t === "en") return st.draft || "";
  return ((st.byTrack || {})[t] || {}).draft || "";
}

const DRAFTS = {
  en: "Mở bài: Học trực tuyến.\nThân bài: Tiết kiệm thời gian.",
  zh: "开头：网课越来越流行。第一段：节省时间。",
  tc: "Subject: Meeting on Friday.\nHi Anna, I would like to move our meeting to 10 a.m.",
  tp: "서론: 온라인 수업이 늘고 있다.\n본론: 시간을 아낄 수 있다."
};
const TITLES = {
  en: { w: "Trợ giảng — Dàn ý Writing", s: "Trợ giảng — Câu trả lời Speaking" },
  zh: { w: "Trợ giảng — Dàn ý Viết (HSK)", s: "Trợ giảng — Câu trả lời Nói (HSKK)" },
  tc: { w: "Trợ giảng — Dàn ý Email (TOEIC)", s: "Trợ giảng — Câu trả lời Nói (TOEIC)" },
  tp: { w: "Trợ giảng — Dàn ý Viết (TOPIK)", s: "Trợ giảng — Câu trả lời Nói (TOPIK)" }
};
const MARKERS = { en: { w: "IELTS", s: "IELTS" }, zh: { w: "HSK", s: "HSKK" }, tc: { w: "TOEIC", s: "TOEIC" }, tp: { w: "TOPIK", s: "TOPIK" } }; /* ZH: Viet = HSK, Noi = HSKK */

(async () => {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");

  // ---------- C. Muc code ----------
  /* SUA 29/11 v267 WB T8: 1 the "Trò chuyện AI" 2 che do (Hoi bai + Tro giang)
     thay cho nhom Tro giang rieng; specTutorGroupHTML + #practiceGrpTutor da bo,
     the moi la tutorCardHTML(track) dat nguyen vao G6. */
  check("C1 helper tutorCardHTML co mat, the Tro giang het cau 'chi co o IELTS' (SUA 29/11 v267 WB T8: 1 the 2 che do thay nhom rieng)",
    html.indexOf("function tutorCardHTML(track)") >= 0 && html.indexOf("specTutorGroupHTML") === -1 && html.indexOf("đang chờ nâng cấp cho track này") === -1 && html.indexOf("chỉ có ở IELTS") === -1);
  const swSrc129 = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  const oldCache = "ielts-cache-v" + "128"; /* ghep dong de script bump cache sau nay khong sua nham dong kiem tra nay */
  check("C2 cache v129 trong sw.js, khong con chuoi v128; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359",
    swSrc129.indexOf("ielts-cache-v359") >= 0 && swSrc129.indexOf(oldCache) === -1 && html.indexOf(oldCache) === -1);
  {
    const wOld = loadWindow({}, BACKUP);
    const wNew = loadWindow({});
    check("C3 prompt EN write byte-identical voi ban v128",
      wOld.eval("specTutorPrompt('write','DRAFT_X')") === wNew.eval("specTutorPrompt('write','DRAFT_X')"));
    check("C4 prompt EN speak byte-identical voi ban v128",
      wOld.eval("specTutorPrompt('speak','DRAFT_Y')") === wNew.eval("specTutorPrompt('speak','DRAFT_Y')"));
    for (const t of ["zh", "tc", "tp"]) {
      const pw = wNew.eval("specTutorPrompt('write','DRAFT_Z','" + t + "')");
      const ps = wNew.eval("specTutorPrompt('speak','DRAFT_Z','" + t + "')");
      check("C5 prompt " + t + " giu y goc + vai tro theo track + chua ban hoc vien",
        pw.indexOf("giữ nguyên ý") >= 0 && pw.indexOf("giữ nguyên thứ tự ý") >= 0 && pw.indexOf("không viết thay") >= 0 &&
        ps.indexOf("giữ nguyên ý") >= 0 && ps.indexOf("không thêm ý mới") >= 0 &&
        pw.indexOf("DRAFT_Z") >= 0 && ps.indexOf("DRAFT_Z") >= 0 &&
        pw.indexOf(MARKERS[t].w) >= 0 && ps.indexOf(MARKERS[t].s) >= 0,
        pw.slice(0, 80) + " || " + ps.slice(0, 80));
    }
  }

  // ---------- P. Tab Luyen tap khach: nhom Tro giang du 4 track ----------
  const wg = loadWindow({});
  await land(wg);
  for (const t of ["en", "zh", "tc", "tp"]) {
    switchTrack(wg, t); await wait(80); clickTab(wg, "practice"); await wait(80);
    /* PIN-B3 v304 S2: G6 bo han — tab Luyen tap chi con 1 dong link #s2AiLink sang
       tab Hoi thoai AI; the Tro giang #tutorCard<track> + [data-spectutor] khong con. */
    check("P-" + t + "-s2ailink tab Luyen tap co link 1 dong #s2AiLink sang Hoi thoai AI (S2 thay G6)",
      !!wg.document.querySelector("#s2AiLink"));
    check("P-" + t + "-nog6 khong con cum G6 trong tab Luyen tap (S2 bo han)",
      !wg.document.querySelector('[data-g6="G6"]'));
    check("P-" + t + "-notutorcard khong con the Tro giang #tutorCard" + t + " trong tab Luyen tap (S2 bo G6)",
      !wg.document.querySelector("#tutorCard" + t));
    check("P-" + t + "-nospectutor khong con nut Tro giang [data-spectutor] trong tab Luyen tap (S2 bo G6)",
      wg.document.querySelectorAll("[data-spectutor]").length === 0);
  }
  /* Link #s2AiGo dan sang tab Hoi thoai AI that. */
  clickTab(wg, "practice"); await wait(80);
  { const ago = wg.document.querySelector("#s2AiGo"); check("P-s2aigo bam link mo tab Hoi thoai AI", !!ago && (ago.click(), true) && wg.eval("curTab") === "native"); await wait(80); }

  // ---------- G. Khong VIP: cong VIP o man Tro giang (khach, ZH) ----------
  switchTrack(wg, "zh"); await wait(80); clickTab(wg, "practice"); await wait(80);
  openTutor(wg, "write"); await wait(80);
  check("G-zh-nogo khong VIP thi khong co nut AI nang cap", !wg.document.querySelector("#specTutorGo"));
  check("G-zh-notice co thong bao VIP + nut Yeu cau VIP",
    appTxt(wg).indexOf("AI nâng cấp chỉ mở cho tài khoản VIP") >= 0 && !!wg.document.querySelector("#aiVipReqBtn"));
  check("G-zh-save van luu duoc ban nhap mien phi",
    !!wg.document.querySelector("#specTutorSave") && !!wg.document.querySelector("#specTutorDraft"));

  // ---------- F. VIP: luong day du 4 track, chung 1 cua so (kiem ca tach ban nhap theo track) ----------
  const wv = loadWindow({ loggedIn: true, vip: true });
  await land(wv);
  for (const t of ["en", "zh", "tc", "tp"]) {
    clickTab(wv, "practice"); await wait(80); /* ve tab Luyen tap truoc de thoat bai hoc cu — nut doi track khong co trong man bai hoc */
    check("F-" + t + "-switchtrack doi track thanh cong", switchTrack(wv, t)); await wait(80);
    clickTab(wv, "practice"); await wait(80);
    openTutor(wv, "write"); await wait(80);
    check("F-" + t + "-open mo dung bai specTutor loai write",
      wv.eval("curLesson && curLesson.type") === "specTutor" && wv.eval("curLesson.tutorKind") === "write");
    check("F-" + t + "-title tieu de theo track", appTxt(wv).indexOf(TITLES[t].w) >= 0);
    check("F-" + t + "-isolated mo bai moi thi o nhap trong (ban nhap luu rieng theo track)",
      (wv.document.querySelector("#specTutorDraft") || {}).value === "");
    const calls0 = wv.__aiCalls.length;
    click(wv, "#specTutorGo"); await wait(80);
    check("F-" + t + "-empty ban trong bam AI thi khong goi AI",
      wv.eval("curLesson.tutorBusy") !== true && wv.__aiCalls.length === calls0);
    const ta = wv.document.querySelector("#specTutorDraft");
    ta.value = DRAFTS[t];
    click(wv, "#specTutorSave"); await wait(60);
    check("F-" + t + "-save ban nhap luu rieng theo track",
      slotDraft(wv, t).indexOf(DRAFTS[t].split("\n")[0]) >= 0, JSON.stringify(savedState(wv).specTutor || {}).slice(0, 160));
    click(wv, "#specTutorSpeak"); await wait(80);
    check("F-" + t + "-switch doi sang Noi giu nguyen ban nhap + doi tieu de",
      (wv.document.querySelector("#specTutorDraft") || {}).value.indexOf(DRAFTS[t].split("\n")[0]) >= 0 &&
      appTxt(wv).indexOf(TITLES[t].s) >= 0);
    wv.__stubAiReply = "BẢN NÂNG CẤP GIỮ Ý (" + t + "): bài đã nâng cấp, giữ đúng ý của bạn.";
    const calls1 = wv.__aiCalls.length;
    click(wv, "#specTutorGo"); await wait(500);
    const calls = wv.__aiCalls;
    check("F-" + t + "-ai goi ai-tutor dung mode chat, prompt dung vai tro track",
      calls.length === calls1 + 1 && calls[calls.length - 1].body && calls[calls.length - 1].body.mode === "chat" &&
      (calls[calls.length - 1].body.message || "").indexOf(MARKERS[t].s) >= 0, /* luong nay gui prompt Noi */
      calls.length ? JSON.stringify(calls[calls.length - 1].body).slice(0, 140) : "no call");
    check("F-" + t + "-twocol AI tra ve hien doi chieu 2 cot (ban goc + ban nang cap)",
      appTxt(wv).indexOf("BẢN NÂNG CẤP GIỮ Ý (" + t + ")") >= 0 && appTxt(wv).indexOf(DRAFTS[t].split("\n")[0]) >= 0);
  }

  // ---------- H. VIP + AI loi 403 (ZH) ----------
  const w403 = loadWindow({ loggedIn: true, vip: true });
  await land(w403);
  switchTrack(w403, "zh"); await wait(80); clickTab(w403, "practice"); await wait(80);
  openTutor(w403, "write"); await wait(80);
  w403.document.querySelector("#specTutorDraft").value = DRAFTS.zh;
  w403.__stubAiFail = 403;
  click(w403, "#specTutorGo"); await wait(500);
  /* SUA v270 (F P8): aiErrMessage 403 vip_required gio tra dung thong bao VIP
     cua may chu, khong con chu "(ma loi 403)" — chu 403 cu den tu cau sai
     "Khoa AI khong con hop le" (F STATUS: che mat thong bao VIP that). Y do
     goc "loi hien ro" van giu: kiem thong bao VIP hien ro. */
  check("H-403-err bao loi ro (thong bao VIP dung cua may chu) (SUA v270 F P8: 403 vip_required khong con ma 403 trong thong bao)", appTxt(w403).indexOf("chỉ mở cho tài khoản VIP") >= 0, appTxt(w403).slice(0, 200));
  check("H-403-noup khong co ban nang cap", appTxt(w403).indexOf("BẢN NÂNG CẤP GIỮ Ý") === -1);
  check("H-403-draft ban nhap giu nguyen sau loi",
    (w403.document.querySelector("#specTutorDraft") || {}).value.indexOf("网课越来越流行") >= 0);
  check("H-403-nostate khong ghi ban nang cap vao state",
    !((savedState(w403).specTutor || {}).byTrack || {}).zh || !((savedState(w403).specTutor.byTrack.zh || {}).upgraded));
  check("H-403-retry nut cham lai con va bam duoc", !!w403.document.querySelector("#specTutorGo"));

  // ---------- I. An danh: goi thang callAiTutorChat ----------
  const wa = loadWindow({});
  const r = await wa.eval("(async () => { try { await callAiTutorChat([{role:'user',text:'xin chào'}]); return 'RESOLVED'; } catch (e) { return 'REJECTED: ' + (e && e.message || e); } })()");
  check("I-anon-reject an danh bi bao loi dang nhap", typeof r === "string" && r.indexOf("Cần đăng nhập") >= 0, r);
  check("I-anon-nofetch an danh khong goi fetch ai-tutor", wa.__aiCalls.length === 0);

  console.log("\nTONG V129 TUTOR: " + (total - fails) + " PASS, " + fails + " FAIL");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log("FAIL: test crash :: " + (e && e.stack || e)); process.exit(1); });