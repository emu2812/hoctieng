/* v128: COT MOC VIET DUNG CHUNG callAiTutorWriting + parseAiDetailReply (ca 4 track).
   - Du lieu: MILESTONES write: EN 3, ZH 1, TC 1, TP 2 (tong 7). Dinh chinh brief:
     "ZH 2 Viet / TC 0 Viet" la so buoc lo trinh (TC_STAGES w*=0), khong phai cot moc;
     cot moc Viet TC da co tu truoc (tc:750), ZH co 1 (zh:4).
   - VIP: ZH/TC/TP goi dung ham callAiTutorWriting (mode writing) nhu EN, chi khac
     nhan de (Viết tiếng Trung / Viết email công việc tiếng Anh / Viết tiếng Hàn);
     tra ve du 4 tieu chi + band co cau truc (parseAiDetailReply full).
   - AI loi 403: bao loi ro, KHONG luu moc, ban nhap giu nguyen, bam cham lai duoc.
   - Khong VIP: khong co nut AI, khong goi fetch ai-tutor, chi tu doi chieu.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v128_ms_write.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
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
const AIW = "TIÊU CHÍ: Trả lời đúng yêu cầu đề | Band 6 | Đủ ý chính.\nTIÊU CHÍ: Mạch lạc và liên kết | Band 6 | Nối ý ổn.\nTIÊU CHÍ: Từ vựng | Band 6 | Đủ dùng.\nTIÊU CHÍ: Ngữ pháp và câu | Band 6 | Ít lỗi.\nBAND CHUNG: 6\nTỐT: Câu mở rõ ý — Mở đầu đúng đề.\nSỬA: Câu yếu — Sai trật tự từ — Sửa thành: Câu đúng.\nKHUYẾN NGHỊ: Câu thường — Nên dùng từ đắt hơn — Viết lại: Câu hay hơn.";
function loadWindow(opts) {
  opts = opts || {};
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, progress: {}, cards: {}, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: [], testDone: false, xpClaimed: {}, migrated: false }));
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
      return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: w.__stubAiReply || AIW }) });
    }
    return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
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
/* v185: mo cot moc Viet roi di Builder 0->5 (nhap 1 cau = toan bo ban nhap de
   msDraft khop draft). Giu nguyen y do: nut AI o buoc 5, goi dung duong v128. */
function openMsWrite(w, track, stageKey, draft) {
  w.eval("openLesson({type:'milestone', track:'" + track + "', stageKey:" + (typeof stageKey === "string" ? "'" + stageKey + "'" : stageKey) + "})");
  function clickId(id) { const el = w.document.querySelector(id); if (!el) return false; el.click(); return true; }
  if (!clickId("#wbNext")) return false; // buoc 0 -> 1
  const ideas = w.document.querySelector("#wbIdeas"); if (!ideas) return false;
  ideas.value = "Ý 1: mở đầu rõ ý.\nÝ 2: có ví dụ.";
  if (!clickId("#wbNext")) return false; // buoc 1 -> 2
  const ol = w.document.querySelector("#wbOutline"); if (!ol) return false;
  ol.value = "Mở đầu: trả lời thẳng đề.\nThân bài: ý 1 + ví dụ.\nKết bài: tóm lại ý kiến.";
  if (!clickId("#wbNext")) return false; // buoc 2 -> 3
  const s0 = w.document.querySelector(".wbSent"); if (!s0) return false;
  s0.value = draft;
  if (!clickId("#wbNext")) return false; // buoc 3 -> 4
  if (!clickId("#wbNext")) return false; // buoc 4 -> 5
  return appTxt(w).indexOf("Bước 5: Chấm + so bài mẫu") >= 0;
}

(async () => {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");

  // ---------- (1) Muc code: dung chung 1 duong, het nhanh chat tho ----------
  check("C1 callAiTutorWriting co tham so examLabel tuy chon",
    html.indexOf("function callAiTutorWriting(taskLabel, prompt, essay, examLabel)") >= 0);
  check("C2 nhan de mac dinh van la Writing IELTS (EN khong doi)",
    html.indexOf('(examLabel || "Writing IELTS")') >= 0);
  check("C3 cot moc Viet khong con nhanh callAiTutorChat prompt2",
    html.indexOf('callAiTutorChat([{ role: "user", text: prompt2 }])') === -1 && html.indexOf("prompt2") === -1);
  check("C4 nhan de theo track co du ca 3",
    html.indexOf('track === "zh" ? "Viết tiếng Trung"') >= 0 && html.indexOf('"Viết email công việc tiếng Anh"') >= 0 && html.indexOf('"Viết tiếng Hàn"') >= 0);

  // ---------- (2) Du lieu: dem cot moc Viet theo track ----------
  {
    const w = loadWindow({});
    const d = w.eval("(() => { const o = {}; Object.keys(MILESTONES).forEach(tr => { o[tr] = Object.keys(MILESTONES[tr]).filter(k => MILESTONES[tr][k].kind === 'write').length; }); o.total = o.en + o.zh + o.tc + o.tp; return o; })()");
    check("D1 cot moc Viet: EN 3, ZH 1, TC 1, TP 2 (tong 7)", d.en === 3 && d.zh === 1 && d.tc === 1 && d.tp === 2 && d.total === 7, JSON.stringify(d));
    check("D2 TC co 42 buoc Viet o lo trinh (SUA 19/12 v308: 28->42 do Đợt A them 14 bai Viet w28-w41; SUA 02/12 v273: 14->28 do +14 bai Viet w14-w27; SUA v152 S15: w0-w7, 2/chang; SUA v214 (f): +w8-w13, 5/4/2/3 moi chang; w* thuoc lo trinh, khong phai cot moc)",
      w.eval("TC_STAGES.map(function(s){return s.steps;}).flat().filter(function(x){return /^w\\d+$/.test(x);}).length") === 42);
  }

  // ---------- (3) VIP: ZH/TC/TP cham co cau truc nhu EN ----------
  async function vipWriteFlow(track, stageKey, draft, label, labelBad) {
    const w = loadWindow({ loggedIn: true, vip: true });
    const ok = openMsWrite(w, track, stageKey, draft);
    if (!ok) return { ok: false, why: "khong mo duoc cot moc " + track + ":" + stageKey };
    if (!w.document.querySelector("#wbAiBtn")) return { ok: false, why: "khong co nut AI " + track };
    click(w, "#wbAiBtn");
    await wait(400);
    const calls = w.__aiCalls;
    const body = calls.length ? calls[0].body : null;
    return { w: w, ok: true, calls: calls, body: body, label: label, labelBad: labelBad };
  }
  {
    const r = await vipWriteFlow("zh", 4, "我家有四口人：爸爸、妈妈、弟弟和我。爸爸是老师，妈妈是护士。我爱我的家。", "Viết tiếng Trung", "Writing IELTS");
    check("Z1 VIP cot moc Viet ZH: goi ai-tutor mode writing, nhan de tieng Trung",
      r.ok && r.calls.length === 1 && r.body && r.body.mode === "writing" && (r.body.message || "").indexOf("Viết tiếng Trung") >= 0 && (r.body.message || "").indexOf("Writing IELTS") === -1, r.ok ? JSON.stringify((r.body && r.body.message || "").slice(0, 120)) : r.why);
    check("Z2 VIP cot moc Viet ZH: hien du 4 tieu chi + band co cau truc",
      r.ok && appTxt(r.w).indexOf("Trả lời đúng yêu cầu đề") >= 0 && appTxt(r.w).indexOf("Mạch lạc và liên kết") >= 0 && appTxt(r.w).indexOf("Band bản nháp (Máy ước lượng)") >= 0, r.ok ? appTxt(r.w).slice(0, 200) : "");
    check("Z3 VIP cot moc Viet ZH: parse full, overall = 6",
      r.ok && r.w.eval("curLesson.msAi && curLesson.msAi.parsed && curLesson.msAi.parsed.full") === true && r.w.eval("curLesson.msAi.parsed.overall") === 6);
  }
  {
    const r = await vipWriteFlow("tc", 750, "Dear Anna, I am writing to ask if we can move tomorrow's meeting to Thursday at 9 o'clock. I have an urgent task tomorrow morning. Please let me know if Thursday works for you. Thank you, Lan", "Viết email công việc tiếng Anh", "Writing IELTS");
    check("T1 VIP cot moc Viet TC: goi ai-tutor mode writing, nhan de email cong viec",
      r.ok && r.calls.length === 1 && r.body && r.body.mode === "writing" && (r.body.message || "").indexOf("Viết email công việc tiếng Anh") >= 0, r.ok ? JSON.stringify((r.body && r.body.message || "").slice(0, 120)) : r.why);
    check("T2 VIP cot moc Viet TC: hien du 4 tieu chi + band co cau truc",
      r.ok && appTxt(r.w).indexOf("Trả lời đúng yêu cầu đề") >= 0 && appTxt(r.w).indexOf("Band bản nháp (Máy ước lượng)") >= 0, r.ok ? appTxt(r.w).slice(0, 200) : "");
    check("T3 VIP cot moc Viet TC: parse full, overall = 6",
      r.ok && r.w.eval("curLesson.msAi && curLesson.msAi.parsed && curLesson.msAi.parsed.full") === true && r.w.eval("curLesson.msAi.parsed.overall") === 6);
  }
  {
    const r = await vipWriteFlow("tp", 3, "이번 주말에 저는 친구와 함께 서울에 갈 거예요. 토요일 오전에 경복궁에 갈 거예요. 저는 이번 주말이 정말 기대돼요.", "Viết tiếng Hàn", "Writing IELTS");
    check("P1 VIP cot moc Viet TP: goi ai-tutor mode writing, nhan de tieng Han",
      r.ok && r.calls.length === 1 && r.body && r.body.mode === "writing" && (r.body.message || "").indexOf("Viết tiếng Hàn") >= 0 && (r.body.message || "").indexOf("Writing IELTS") === -1, r.ok ? JSON.stringify((r.body && r.body.message || "").slice(0, 120)) : r.why);
    check("P2 VIP cot moc Viet TP: hien du 4 tieu chi + band co cau truc",
      r.ok && appTxt(r.w).indexOf("Trả lời đúng yêu cầu đề") >= 0 && appTxt(r.w).indexOf("Band bản nháp (Máy ước lượng)") >= 0, r.ok ? appTxt(r.w).slice(0, 200) : "");
    check("P3 VIP cot moc Viet TP: parse full, overall = 6",
      r.ok && r.w.eval("curLesson.msAi && curLesson.msAi.parsed && curLesson.msAi.parsed.full") === true && r.w.eval("curLesson.msAi.parsed.overall") === 6);
  }
  {
    const r = await vipWriteFlow("en", "Band 4,0", "On a normal day, I get up at 6 o'clock. I have breakfast and go to school.", "Writing IELTS", null);
    check("E1 VIP cot moc Viet EN: nhan de van Writing IELTS (khong doi)",
      r.ok && r.calls.length === 1 && r.body && (r.body.message || "").indexOf("Writing IELTS") >= 0, r.ok ? JSON.stringify((r.body && r.body.message || "").slice(0, 120)) : r.why);
    check("E2 VIP cot moc Viet EN: parse full nhu cu",
      r.ok && r.w.eval("curLesson.msAi && curLesson.msAi.parsed && curLesson.msAi.parsed.full") === true && r.w.eval("curLesson.msAi.parsed.overall") === 6);
  }

  // ---------- (4) AI loi 403: bao loi ro, khong luu moc, ban nhap giu nguyen ----------
  {
    const w = loadWindow({ loggedIn: true, vip: true });
    w.__stubAiFail = 403;
    const ok = openMsWrite(w, "zh", 4, "我家有四口人。爸爸是老师，妈妈是护士。我爱我的家。");
    check("F0 mo duoc cot moc Viet ZH de thu loi 403", ok);
    click(w, "#wbAiBtn");
    await wait(400);
    /* SUA v270 (F P8): aiErrMessage 403 vip_required gio tra dung thong bao VIP
       cua may chu, khong con chu "(ma loi 403)" — chu 403 cu den tu cau sai
       "Khoa AI khong con hop le" (F STATUS: che mat thong bao VIP that). Y do
       goc "loi hien ro, khong tu cham thay" van giu: kiem thong bao VIP hien
       ro + dong "khong tinh la AI cham". */
    check("F1 AI loi 403: hien loi ro (thong bao VIP dung cua may chu), khong tu cham thay (SUA v270 F P8: 403 vip_required khong con ma 403 trong thong bao)",
      appTxt(w).indexOf("chỉ mở cho tài khoản VIP") >= 0 && appTxt(w).indexOf("không tính là AI chấm") >= 0, appTxt(w).slice(0, 300));
    check("F2 AI loi 403: KHONG luu moc (milestoneDone rong)",
      !w.eval("state.milestoneDone && state.milestoneDone['zh:4']"));
    check("F3 AI loi 403: ban nhap giu nguyen de cham lai",
      w.eval("curLesson.msDraft") === "我家有四口人。爸爸是老师，妈妈是护士。我爱我的家。");
    check("F4 AI loi 403: nut cham lai van con (bam duoc khi AI khoe)",
      !!w.document.querySelector("#wbAiBtn") && !w.document.querySelector("#wbAiBtn").disabled);
    check("F5 AI loi 403: khong co band AI nao duoc ghi",
      w.eval("!(curLesson.msAi && curLesson.msAi.parsed)"));
  }

  // ---------- (5) Khong VIP: khong nut AI, khong goi fetch, chi tu doi chieu ----------
  {
    const w = loadWindow({ loggedIn: true });
    const ok = openMsWrite(w, "tc", 750, "Dear Anna, I am writing to ask if we can move tomorrow's meeting to Thursday at 9 o'clock. Please let me know if Thursday works for you. Thank you, Lan");
    check("N0 mo duoc cot moc Viet TC (khong VIP)", ok);
    check("N1 khong VIP: khong co nut AI cham", !w.document.querySelector("#wbAiBtn"));
    check("N2 khong VIP: hien tu doi chieu, ghi ro khong phai diem may cham",
      appTxt(w).indexOf("Tự đối chiếu theo bảng tiêu chí") >= 0 && appTxt(w).indexOf("không phải điểm máy chấm") >= 0);
    check("N3 khong VIP: khong goi fetch ai-tutor (khong goi Gemini)",
      w.__aiCalls.length === 0, "calls=" + w.__aiCalls.length);
  }

  // ---------- (6) parseAiDetailReply truc tiep: du 4 tieu chi + overall = trung binh ----------
  {
    const w = loadWindow({});
    const p = w.eval("parseAiDetailReply(" + JSON.stringify(AIW) + ", 'writing')");
    check("R1 parse du 4 tieu chi task/coh/lex/gram",
      p.full === true && p.criteria.length === 4 && p.criteria.map(c => c.key).join(",") === "task,coh,lex,gram", JSON.stringify(p.criteria.map(c => c.key)));
    check("R2 parse overall = 6 (trung binh 4 tieu chi)", p.overall === 6);
    check("R3 parse tach duoc TOT/SUA/KHUYEN NGHI",
      p.good.length === 1 && p.fix.length === 1 && p.tips.length === 1);
  }

  console.log("\nTONG V128 MS WRITE: " + (total - fails) + " PASS, " + fails + " FAIL");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log("ERROR:", e && e.stack || e); process.exit(1); });
