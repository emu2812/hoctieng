/* v291 wave3: ENTRY TEST ZH/TC/TP — dieu tra bang code + probe bam xuyen flow.
   BOI CANH: brief wave3 cho rang entry test ZH/TC/TP "chi la mot bai trac
   nghiem chu, KHONG phai kiem tra 4 ky nang" trong khi nhan web noi "4 ky nang".
   Probe nay KIEM CHUNG bang cach bam that qua tung phase (Nghe/Doc/Noi/Viet)
   tren ca 3 track (khach + da dang nhap + VIP), doi chieu EN, va soat toan bo
   nhan "4 ky nang" / "Kiem tra dau vao" trong index.html.
   KHONG bump cache, KHONG day live. Chi doc + chay jsdom tren nhap.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v291_wave3_entry.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(cjsPath, cnPath, htmlPath) {
  const htmlSrc = fs.readFileSync(htmlPath, "utf8");
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(cjsPath, "utf8") + "\n" + fs.readFileSync(cnPath, "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__C = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__evalErr = evalErr;
  return w;
}
function validMC(q) {
  const opts = q.o || q.options;
  return Array.isArray(opts) && opts.length >= 2 && typeof q.a === "number" && q.a >= 0 && q.a < opts.length && opts.every(o => typeof o === "string" && o.trim());
}
function appHTML(w) { return w.document.getElementById("app").innerHTML; }
function clickId(w, id) {
  const el = w.document.getElementById(id);
  if (!el) throw new Error("khong thay #" + id);
  el.click();
}
function clickSel(w, sel) {
  const el = w.document.querySelector(sel);
  if (!el) throw new Error("khong thay " + sel);
  el.click();
}
/* Tra loi 1 cau quiz engine (phase mode): bam dap an data-i=a, roi nut Tiep tuc. */
function ansQ(w, a) {
  const b = w.document.querySelector('#quizBox .q-opt[data-i="' + a + '"]');
  if (!b) throw new Error("khong thay .q-opt[data-i=" + a + "]");
  b.click();
  const nx = w.document.getElementById("quizNext");
  if (!nx) throw new Error("khong thay #quizNext sau khi tra loi");
  nx.click();
}
function e4t(w) { return w.eval("curLesson.e4t || curLesson.e4"); }
function phase(w) { const e = e4t(w); return e ? e.phase : -1; }

const SRC = fs.readFileSync(path.join(DIR, "index.html"), "utf8");

/* ============ S0: nap + du lieu goc entryFour 3 track ============ */
const wZh = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
check("S0 nap khong loi (ZH window)", !wZh.__evalErr, wZh.__evalErr);
check("S0a ZH_LISTENING[37] TON TAI, chang 1, >=3 cau MC (lieu brief noi thieu?)", (() => {
  const it = wZh.eval("ZH_LISTENING[37]");
  return !!it && it.stage === 1 && Array.isArray(it.questions) && it.questions.length >= 3 && it.questions.slice(0, 3).every(validMC) && (it.lines || []).length > 0;
})(), "len=" + wZh.eval("ZH_LISTENING.length"));
check("S0b ZH_LISTENING[5] chang 3, 3 cau MC; ZH_READING[4] chang 3, 5 cau MC, co pinyin+vi", (() => {
  const it5 = wZh.eval("ZH_LISTENING[5]"), rd = wZh.eval("ZH_READING[4]");
  return it5 && it5.stage === 3 && (it5.questions || []).slice(0, 3).every(validMC) &&
    rd && rd.stage === 3 && rd.text && rd.pinyin && rd.vi && (rd.questions || []).length === 5 && rd.questions.every(validMC);
})());
check("S0c TC_LISTEN[6]/[8] moi doan 3 cau MC; TC_READ[11] 4 cau + extra = 5 cau MC", (() => {
  const a = wZh.eval("TC_LISTEN[6]"), b = wZh.eval("TC_LISTEN[8]"), rd = wZh.eval("TC_READ[11]"), ex = wZh.eval("TC4_READ.extra");
  return a && (a.qs || []).length === 3 && a.qs.every(validMC) && b && (b.qs || []).length === 3 && b.qs.every(validMC) &&
    rd && (rd.qs || []).length === 4 && rd.qs.every(validMC) && Array.isArray(ex) && ex.length === 1 && validMC(ex[0]);
})());
check("S0d TP_LISTEN[6]/[8] moi doan 3 cau MC; TP_READ[10] 4 cau + extra = 5 cau MC", (() => {
  const a = wZh.eval("TP_LISTEN[6]"), b = wZh.eval("TP_LISTEN[8]"), rd = wZh.eval("TP_READ[10]"), ex = wZh.eval("TP4_READ.extra");
  return a && (a.qs || []).length === 3 && a.qs.every(validMC) && b && (b.qs || []).length === 3 && b.qs.every(validMC) &&
    rd && (rd.qs || []).length === 4 && rd.qs.every(validMC) && Array.isArray(ex) && ex.length === 1 && validMC(ex[0]);
})());
check("S0e Noi: ZH/TC/TP moi track 3 cau, co nghia Viet; Viet: bai mau trong 30-50 don vi + 4 tieu chi x muc 3/4/5/6/7", (() => {
  const zhS = wZh.eval("ZH4_SPEAK"), tcS = wZh.eval("TC4_SPEAK"), tpS = wZh.eval("TP4_SPEAK");
  if (![zhS, tcS, tpS].every(s => Array.isArray(s) && s.length === 3 && s.every(x => x.vi))) return false;
  if (wZh.eval("e4ZhCharCount(ZH4_WRITE.model)") < 30 || wZh.eval("e4ZhCharCount(ZH4_WRITE.model)") > 50) return false;
  if (wZh.eval("e4WordCount(TC4_WRITE.model)") < 30 || wZh.eval("e4WordCount(TC4_WRITE.model)") > 50) return false;
  if (wZh.eval("e4WordCount(TP4_WRITE.model)") < 30 || wZh.eval("e4WordCount(TP4_WRITE.model)") > 50) return false;
  return ["ZH4_WRITE", "TC4_WRITE", "TP4_WRITE"].every(k => { const c = wZh.eval(k + ".criteria"); return Array.isArray(c) && c.length === 4 && c.every(x => x.lv && x.lv[3] && x.lv[4] && x.lv[5] && x.lv[6] && x.lv[7]); });
})(), "ZH model=" + wZh.eval("e4ZhCharCount(ZH4_WRITE.model)") + " chu; TC=" + wZh.eval("e4WordCount(TC4_WRITE.model)") + " tu; TP=" + wZh.eval("e4WordCount(TP4_WRITE.model)") + " tu");
check("S0f e4SpeakMatch: doc dung tuyet doi -> 1,0 o ca 3 track; rong -> 0", (() => {
  const zh = wZh.eval("ZH4_SPEAK[0].han"), tc = wZh.eval("TC4_SPEAK[0].en"), tp = wZh.eval("TP4_SPEAK[0].ko");
  const m1 = wZh.eval("e4SpeakMatch(" + JSON.stringify(zh) + "," + JSON.stringify(zh) + ",'zh')");
  const m2 = wZh.eval("e4SpeakMatch(" + JSON.stringify(tc) + "," + JSON.stringify(tc) + ",'tc')");
  const m3 = wZh.eval("e4SpeakMatch(" + JSON.stringify(tp) + "," + JSON.stringify(tp) + ",'tp')");
  const m0 = wZh.eval("e4SpeakMatch(''," + JSON.stringify(zh) + ",'zh')");
  return m1.ratio === 1 && m2.ratio === 1 && m3.ratio === 1 && m0.ratio === 0;
})());

/* ============ S1: nhan — the chao + typeMap + nut buoc (tinh, source + render) ============ */
check("S1a typeMap: zhEntryFour='Kiem tra dau vao 4 ky nang'; zhEntry='Kiem tra trinh do HSK' (KHONG noi 4 ky nang)", SRC.includes('zhEntry: "Kiểm tra trình độ HSK"') && SRC.includes('zhEntryFour: "Kiểm tra đầu vào 4 kỹ năng"'));
check("S1b typeMap: entryCheck='(trắc nghiệm)'; tcEntry/tpEntry chi noi trinh do, KHONG noi 4 ky nang", SRC.includes('entryCheck: "Kiểm tra trình độ đầu vào (trắc nghiệm)"') && SRC.includes('tcEntry: "Kiểm tra trình độ TOEIC"') && SRC.includes('tpEntry: "Kiểm tra trình độ TOPIK"'));
check("S1c the chao 3 track: nut chinh 'Kiem tra dau vao 4 ky nang' + nut phu 'Kiem tra nhanh (chỉ trắc nghiệm)'", ["zh", "tc", "tp"].every(t => SRC.includes('id="' + t + 'EntryStartBtn">Kiểm tra đầu vào 4 kỹ năng') && SRC.includes('id="' + t + 'EntryQuickBtn">Kiểm tra nhanh (chỉ trắc nghiệm)')));
check("S1d khong co mini key nao gan nhan '4 ky nang': gia tri cua zhEntry/tcEntry/tpEntry deu khong chua '4 kỹ năng'", !/"(zhEntry|tcEntry|tpEntry)":\s*"[^"]*4 kỹ năng/.test(SRC));
check("S1d2 nhan '4 ky nang' chi gan voi key Four: zhEntryFour + entryFour", /zhEntryFour:\s*"Kiểm tra đầu vào 4 kỹ năng"/.test(SRC) && /entryFour:\s*"Kiểm tra đầu vào 4 kỹ năng"/.test(SRC));
check("S1e ham render mini cu (renderZhEntry/renderTcEntry/renderTpEntry, dong 30286-30513) khong he noi '4 kỹ năng'", (() => {
  const seg = SRC.split("\n").slice(30285, 30513).join("\n");
  return !seg.includes("4 kỹ năng");
})());
check("S1f todayStartTask: ZH/TC/TP -> action *EntryFour + title '4 ky nang'; EN -> action 'entry' (man chon)", (() => {
  const t = wZh.eval("todayStartTask('zh')"), t2 = wZh.eval("todayStartTask('tc')"), t3 = wZh.eval("todayStartTask('tp')"), te = wZh.eval("todayStartTask('en')");
  return t.action === "zhEntryFour" && t2.action === "tcEntryFour" && t3.action === "tpEntryFour" && t.title.includes("4 kỹ năng") && te.action === "entry";
})());
/* The chao render that (nguoi moi, onboarding xong) — nut chinh mo dung entryFour.
   SUA 21/12 v311 S6b: ham nay truoc day tra CHUOI LOI khi that bai — check() truthy-based nen
   chuoi loi = PASS GIA (nhu v291 cu, 7 cho da sua errs.join->false nhung chua gom checkWelcome).
   Nay tra false khi loi (log ly do ra console de chan doan), chi tra true khi that su dat. */
function checkWelcome(w, track, viewFn, startBtn, quickBtn, entryType, miniType) {
  try {
    w.eval("state.track='" + track + "'; state.onboardingDone=true;");
    w.eval(viewFn + "(document.getElementById('app'));");
    const h = appHTML(w);
    if (!h.includes(track + "EntryWelcome")) { console.log("checkWelcome " + track + ": the chao khong hien (onboarding/plan che?)"); return false; }
    if (!h.includes("Kiểm tra đầu vào 4 kỹ năng") || !h.includes("Kiểm tra nhanh (chỉ trắc nghiệm)")) { console.log("checkWelcome " + track + ": thieu nhan tren the chao"); return false; }
    clickId(w, startBtn);
    if (w.eval("curLesson.type") !== entryType) { console.log("checkWelcome " + track + ": nut chinh mo sai type: " + w.eval("curLesson.type")); return false; }
    if (phase(w) !== 0) { console.log("checkWelcome " + track + ": khong vao phase 0"); return false; }
    w.eval("state.track='" + track + "'; state.onboardingDone=true;");
    w.eval(viewFn + "(document.getElementById('app'));");
    clickId(w, quickBtn);
    if (w.eval("curLesson.type") !== miniType) { console.log("checkWelcome " + track + ": nut phu mo sai type: " + w.eval("curLesson.type")); return false; }
    return true;
  } catch (e) { console.log("checkWelcome " + track + " LOI: " + e.message); return false; }
}
const wZhW = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
check("S1g the chao ZH render that: nut chinh -> zhEntryFour phase 0; nut phu -> zhEntry (mini)", checkWelcome(wZhW, "zh", "viewHomeZh", "zhEntryStartBtn", "zhEntryQuickBtn", "zhEntryFour", "zhEntry"));
const wTcW = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
check("S1h the chao TC render that: nut chinh -> tcEntryFour phase 0; nut phu -> tcEntry (mini)", checkWelcome(wTcW, "tc", "viewHomeTc", "tcEntryStartBtn", "tcEntryQuickBtn", "tcEntryFour", "tcEntry"));
const wTpW = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
check("S1i the chao TP render that: nut chinh -> tpEntryFour phase 0; nut phu -> tpEntry (mini)", checkWelcome(wTpW, "tp", "viewHomeTp", "tpEntryStartBtn", "tpEntryQuickBtn", "tpEntryFour", "tpEntry"));

/* ============ S2-S4: bam xuyen flow entryFour tung track (khach) ============ */
function listenQs(w, track, seg) {
  if (track === "zh") return w.eval("ZH_LISTENING[ZH4_LISTEN[" + seg + "].li].questions.slice(0,3)");
  if (track === "tc") return w.eval("TC_LISTEN[TC4_LISTEN[" + seg + "].li].qs");
  return w.eval("TP_LISTEN[TP4_LISTEN[" + seg + "].li].qs");
}
function readQs(w, track) {
  if (track === "zh") return w.eval("ZH_READING[ZH4_READ.ri].questions");
  if (track === "tc") return w.eval("TC_READ[TC4_READ.ri].qs.concat(TC4_READ.extra)");
  return w.eval("TP_READ[TP4_READ.ri].qs.concat(TP4_READ.extra)");
}
function writeModel(w, track) {
  if (track === "zh") return w.eval("ZH4_WRITE.model");
  if (track === "tc") return w.eval("TC4_WRITE.model");
  return w.eval("TP4_WRITE.model");
}
function writeKeys(w, track) {
  return w.eval((track === "zh" ? "ZH4_WRITE" : track === "tc" ? "TC4_WRITE" : "TP4_WRITE") + ".criteria").map(c => c.key);
}
/* Chay tron 1 luot: Nghe 6/6, Doc 4/5 (sai 1 cau), Noi bo qua, Viet tu cham muc 6. */
function runFullFlow(w, track, entryType, expStage, expStageLabel) {
  const errs = [];
  try {
    w.eval("openLesson({type:'" + entryType + "'})");
    let h = appHTML(w);
    if (phase(w) !== 0 || !h.includes("Bắt đầu kiểm tra") || !h.includes("1. Nghe") || !h.includes("4. Viết") || !h.includes("6 câu") || !h.includes("5 câu") || !h.includes("30–50")) errs.push("phase0 thieu noi dung gioi thieu");
    clickId(w, "e4tStart");
    /* Phase 1: 2 doan nghe. */
    for (let seg = 0; seg < 2; seg++) {
      if (phase(w) !== 1) { errs.push("khong vao phase 1 (seg " + seg + ")"); break; }
      const st = w.document.getElementById("e4tLisStart");
      if (!st || !st.disabled) errs.push("nut Lam cau hoi phai disabled truoc khi nghe (seg " + seg + ")");
      clickId(w, "e4tLisPlay");
      const st2 = w.document.getElementById("e4tLisStart");
      if (!st2 || st2.disabled) errs.push("nut Lam cau hoi khong mo sau khi nghe (seg " + seg + ")");
      clickId(w, "e4tLisStart");
      const qs = listenQs(w, track, seg);
      if (!appHTML(w).includes("Câu 1/3")) errs.push("quiz Nghe seg " + seg + " khong hien cau 1/3");
      qs.forEach(q => ansQ(w, q.a));
    }
    if (phase(w) !== 2) errs.push("sau 2 doan Nghe khong sang phase 2, phase=" + phase(w));
    const e4a = e4t(w);
    if (!e4a || e4a.listen.c !== 6 || e4a.listen.n !== 6) errs.push("Nghe ghi sai: " + JSON.stringify(e4a && e4a.listen));
    /* Phase 2: Doc — 4 dung + 1 sai (cau 3). */
    h = appHTML(w);
    const passageOk = track === "zh" ? h.includes("Ngày đầu đi làm") : track === "tc" ? h.includes("SALES ASSISTANT") : h.includes("민준");
    if (!passageOk) errs.push("phase 2 khong hien bai doc");
    if (!h.includes("Bản dịch tiếng Việt")) errs.push("phase 2 thieu ban dich Viet");
    clickId(w, "e4tReadStart");
    const rqs = readQs(w, track);
    rqs.forEach((q, i) => { if (i === 2) { const wrong = (q.a + 1) % q.o.length; ansQ(w, wrong); } else ansQ(w, q.a); });
    if (phase(w) !== 3) errs.push("sau Doc khong sang phase 3, phase=" + phase(w));
    const e4b = e4t(w);
    if (!e4b || !e4b.read || e4b.read.c !== 4 || e4b.read.n !== 5) errs.push("Doc ghi sai (can 4/5): " + JSON.stringify(e4b && e4b.read));
    /* Phase 3: Noi — jsdom khong co SR -> nut ghi am disabled, bo qua duoc. */
    h = appHTML(w);
    const rec = w.document.getElementById("e4tSpkRec");
    if (!rec || !rec.disabled) errs.push("nut ghi am Noi phai disabled khi khong co SpeechRecognition");
    if (!w.document.getElementById("e4tSpkSkip")) errs.push("thieu nut Bo qua phan Noi");
    if (!h.includes("không tính là trượt") && !h.includes("không tính trượt")) errs.push("phase 3 thieu cau 'khong tinh truot'");
    clickId(w, "e4tSpkSkip");
    if (phase(w) !== 4) errs.push("sau bo qua Noi khong sang phase 4, phase=" + phase(w));
    if (!e4t(w).speak.skipped) errs.push("speak.skipped khong true");
    /* Phase 4: Viet — bai mau, tu cham 4 tieu chi muc 6. */
    const ta = w.document.getElementById("e4tWriteArea");
    if (!ta) errs.push("thieu textarea Viet");
    else { ta.value = writeModel(w, track); }
    clickId(w, "e4tWriteSave");
    h = appHTML(w);
    if (!h.includes("Đối chiếu 2 cột") || !h.includes("Bài mẫu")) errs.push("sau luu nhap thieu man doi chieu 2 cot");
    if (!!w.document.getElementById("e4tWriteAi")) errs.push("khach (khong VIP) lai thay nut AI cham");
    writeKeys(w, track).forEach(k => clickSel(w, '[data-e4tcrit="' + k + ':6"]'));
    h = appHTML(w);
    if (!h.includes("Tự đánh giá chung")) errs.push("tu cham 4 tieu chi xong khong hien danh gia chung");
    const doneBtn = w.document.getElementById("e4tWriteDone");
    if (!doneBtn || doneBtn.disabled) errs.push("nut Xem ket qua disabled sau khi tu cham du");
    clickId(w, "e4tWriteDone");
    /* Phase 5: ket qua. */
    if (phase(w) !== 5) errs.push("khong sang phase 5, phase=" + phase(w));
    h = appHTML(w);
    ["Kết quả", "Nghe:", "Đọc:", "Nói:", "Viết:", "chưa đo được", "ước lượng"].forEach(s => { if (!h.includes(s)) errs.push("ket qua thieu '" + s + "'"); });
    if (!h.includes(expStageLabel)) errs.push("ket qua thieu muc chung " + expStageLabel);
    const sk = track === "zh" ? "zhEntryFour" : track === "tc" ? "tcEntryFour" : "tpEntryFour";
    const pk = track === "zh" ? "zhEntryPlaced" : track === "tc" ? "tcEntryPlaced" : "tpEntryPlaced";
    const st = w.eval("state." + sk), pl = w.eval("state." + pk);
    if (!st || st.stage !== expStage) errs.push("state." + sk + ".stage can " + expStage + ", duoc " + JSON.stringify(st && st.stage));
    if (!pl || pl.stage !== expStage) errs.push("state." + pk + ".stage can " + expStage + ", duoc " + JSON.stringify(pl && pl.stage));
    if (!st || st.speak !== null) errs.push("speak bo qua phai luu null, duoc " + JSON.stringify(st && st.speak));
    if (!st || !st.write || st.write.level == null) errs.push("write tu cham phai co level");
    if (!w.eval("curLesson.placedTarget")) errs.push("thieu placedTarget sau ket qua");
    if (!w.eval("state.skillDone && state.skillDone['" + sk + "']")) errs.push("skillDone[" + sk + "] khong duoc danh dau");
    /* Lam lai. */
    clickId(w, "e4tRedo");
    if (phase(w) !== 0) errs.push("nut Lam lai khong ve phase 0");
  } catch (e) { errs.push("NGOAI LE: " + e.message); }
  return errs;
}
check("S2 flow ZH (khach): Nghe 6/6 + Doc 4/5 + Noi bo qua + Viet muc 6 -> HSK 4, state + placedTarget dung", (() => {
  const errs = runFullFlow(wZh, "zh", "zhEntryFour", 4, "HSK 4");
  return errs.length === 0 ? true : false;
})());
const wTc = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
check("S3 flow TC (khach): Nghe 6/6 + Doc 4/5 + Noi bo qua + Viet muc 6 -> chang 3 (TOEIC ~750), state + placedTarget dung", (() => {
  const errs = runFullFlow(wTc, "tc", "tcEntryFour", 3, "TOEIC ~750");
  return errs.length === 0 ? true : false;
})());
const wTp = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
check("S4 flow TP (khach): Nghe 6/6 + Doc 4/5 + Noi bo qua + Viet muc 6 -> chang 6 (TOPIK II Cap 6? kiem theo stageLabel)", (() => {
  const errs = runFullFlow(wTp, "tp", "tpEntryFour", 6, wTp.eval("E4_TRACK_CFG.tp.stageLabel(6)"));
  return errs.length === 0 ? true : false;
})());

/* ============ S5: Noi DO DUOC (inject ban ghi giong that) + Viet qua ngan ============ */
function runSpeakMeasured(w, track, entryType) {
  const errs = [];
  try {
    /* Sau redo o S2-S4, e4t da reset ve phase 0. Chay nhanh Nghe+Doc toan dung. */
    w.eval("openLesson({type:'" + entryType + "'})");
    clickId(w, "e4tStart");
    for (let seg = 0; seg < 2; seg++) {
      clickId(w, "e4tLisPlay"); clickId(w, "e4tLisStart");
      listenQs(w, track, seg).forEach(q => ansQ(w, q.a));
    }
    clickId(w, "e4tReadStart");
    readQs(w, track).forEach(q => ansQ(w, q.a));
    if (phase(w) !== 3) { errs.push("khong vao phase 3, phase=" + phase(w)); return errs; }
    /* Gia lap may nghe ra dung tuyet doi 3/3 cau (nhu SR tra ve transcript == cau mau). */
    w.eval("(function(){var l=curLesson, cfg=E4_TRACK_CFG." + track + "; l.e4t.speak.res = cfg.speak.map(function(s){var r=cfg.speakText(s); var m=e4SpeakMatch(r, r, cfg.track); return {transcript:r, hit:m.hit, total:m.total, ratio:m.ratio};}); render();})()");
    const h = appHTML(w);
    if (!h.includes("Bạn đã đọc xong 3/3 câu")) errs.push("sau khi co ban ghi Noi khong hien 'Da doc xong 3/3 cau'");
    if (!h.includes("Máy nghe được")) errs.push("thieu dong 'May nghe duoc' o man Noi");
    clickId(w, "e4tSpkToWrite");
    if (phase(w) !== 4) errs.push("sau Noi do duoc khong sang phase 4");
    /* Viet qua ngan -> 'chua do duoc'. */
    const ta = w.document.getElementById("e4tWriteArea");
    ta.value = track === "zh" ? "你好" : track === "tc" ? "Hello" : "안녕";
    clickId(w, "e4tWriteSave");
    const h2 = appHTML(w);
    if (!h2.includes("quá ngắn") || !h2.includes("chưa đủ để chấm")) errs.push("Viet qua ngan khong canh bao 'qua ngan/chua du de cham'");
    clickId(w, "e4tWriteDone");
    if (phase(w) !== 5) errs.push("khong sang phase 5 sau Viet qua ngan");
    const h3 = appHTML(w);
    if (!h3.includes("chưa đo được (bài quá ngắn)")) errs.push("ket qua Viet qua ngan thieu 'chua do duoc (bai qua ngan)'");
    const sk = track === "zh" ? "zhEntryFour" : track === "tc" ? "tcEntryFour" : "tpEntryFour";
    const st = w.eval("state." + sk);
    if (!st || !st.speak || st.speak.ratio !== 1) errs.push("speak do duoc phai luu ratio 1, duoc " + JSON.stringify(st && st.speak));
    if (!st || st.write !== null) errs.push("write qua ngan phai luu null, duoc " + JSON.stringify(st && st.write));
    /* Nghe 6/6 + Doc 5/5 + Noi 1,0 -> mean 1,0 -> chang cao nhat. */
    const expTop = track === "tc" ? 4 : track === "zh" ? 7 : 7; /* SUA 29/12 v327: zh 6->7 do +chặng 7 */
    if (!st || st.stage !== expTop) errs.push("chang cao nhat can " + expTop + ", duoc " + JSON.stringify(st && st.stage));
  } catch (e) { errs.push("NGOAI LE: " + e.message); }
  return errs;
}
check("S5a ZH: Noi do duoc 3/3 (ratio 1) + Viet qua ngan -> Viet null, Noi co muc, chang 7 (SUA 29/12 v327: chang 6 truoc day)", (() => {
  const errs = runSpeakMeasured(wZh, "zh", "zhEntryFour");
  return errs.length === 0 ? true : false;
})());
check("S5b TC: Noi do duoc 3/3 (ratio 1) + Viet qua ngan -> Viet null, Noi co muc, chang 4", (() => {
  const errs = runSpeakMeasured(wTc, "tc", "tcEntryFour");
  return errs.length === 0 ? true : false;
})());
check("S5c TP: Noi do duoc 3/3 (ratio 1) + Viet qua ngan -> Viet null, Noi co muc, chang 7", (() => {
  const errs = runSpeakMeasured(wTp, "tp", "tpEntryFour");
  return errs.length === 0 ? true : false;
})());

/* ============ S6: doi chieu EN entryFour (cung cau truc phase) ============ */
const wEn = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
check("S6a EN entryFour: du lieu ENTRY4_* du (Nghe 2 doan x 3, Doc 5 cau, Noi 3 cau, Viet 30-50 tu)", (() => {
  const L = wEn.eval("ENTRY4_LISTEN"), R = wEn.eval("ENTRY4_READ"), S = wEn.eval("ENTRY4_SPEAK"), W = wEn.eval("ENTRY4_WRITE");
  if (!Array.isArray(L) || L.length !== 2) return false;
  const okL = L.every(s => { const it = wEn.eval("window.__C.listeningPlus") [s.lp]; return it && (it.questions || []).slice(0, s.take).length === 3; });
  const rd = wEn.eval("window.__C.reading")[R.rd];
  const okR = rd && (rd.questions || []).length === 5;
  const okS = Array.isArray(S) && S.length === 3 && S.every(x => x.en && x.vi);
  const okW = W && W.prompt && W.model && wEn.eval("e4WordCount(ENTRY4_WRITE.model)") >= 30 && wEn.eval("e4WordCount(ENTRY4_WRITE.model)") <= 50 && (W.criteria || []).length === 4;
  return okL && okR && okS && okW;
})(), "EN model=" + wEn.eval("e4WordCount(ENTRY4_WRITE.model)") + " tu");
check("S6b EN entryFour bam xuyen: Nghe 6/6 + Doc 4/5 + Noi bo qua + Viet tu cham -> ra band + entryPlaced part=four", (() => {
  try {
    wEn.eval("openLesson({type:'entryFour'})");
    if (phase(wEn) !== 0 || !appHTML(wEn).includes("Bắt đầu kiểm tra")) { console.log("S6b: phase 0 EN thieu"); return false; }
    clickId(wEn, "e4Start");
    for (let seg = 0; seg < 2; seg++) {
      clickId(wEn, "e4LisPlay"); clickId(wEn, "e4LisStart");
      const qs = wEn.eval("window.__C.listeningPlus[ENTRY4_LISTEN[" + seg + "].lp].questions.slice(0, ENTRY4_LISTEN[" + seg + "].take)");
      qs.forEach(q => ansQ(wEn, q.a));
    }
    if (phase(wEn) !== 2) { console.log("S6b: EN khong sang phase 2"); return false; }
    clickId(wEn, "e4ReadStart");
    const rqs = wEn.eval("window.__C.reading[ENTRY4_READ.rd].questions");
    rqs.forEach((q, i) => { if (i === 2) ansQ(wEn, (q.a + 1) % (q.options || q.o).length); else ansQ(wEn, q.a); }); /* SUA 21/12 v311 S6b: cau Doc EN dung truong 'options', khong phai 'o' (q.o undefined -> throw 'reading length', PASS GIA do chuoi loi truthy) */
    if (phase(wEn) !== 3) { console.log("S6b: EN khong sang phase 3"); return false; }
    clickId(wEn, "e4SpkSkip");
    if (phase(wEn) !== 4) { console.log("S6b: EN khong sang phase 4"); return false; }
    const ta = wEn.document.getElementById("e4WriteArea");
    ta.value = wEn.eval("ENTRY4_WRITE.model");
    clickId(wEn, "e4WriteSave");
    wEn.eval("ENTRY4_WRITE.criteria").forEach(c => clickSel(wEn, '[data-e4crit="' + c.key + ':6"]'));
    clickId(wEn, "e4WriteDone");
    if (phase(wEn) !== 5) { console.log("S6b: EN khong sang phase 5"); return false; }
    const st = wEn.eval("state.entryFour"), pl = wEn.eval("state.entryPlaced");
    const h = appHTML(wEn);
    if (!(st && st.band && pl && pl.part === "four" && h.includes("Kết quả") && h.includes("chưa đo được"))) { console.log("S6b: band/placed sai: " + JSON.stringify({ band: st && st.band, pl })); return false; }
    return true;
  } catch (e) { console.log("S6b NGOAI LE: " + e.message); return false; }
})());

/* ============ S7: da dang nhap (TC) + VIP (ZH man Viet) ============ */
const wTcLogin = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
wTcLogin.eval("authState = {user:{email:'kiemthu@test.vn'}};");
check("S7a TC da dang nhap: flow day du nhu khach, state luu dung", (() => {
  const errs = runFullFlow(wTcLogin, "tc", "tcEntryFour", 3, "TOEIC ~750");
  return errs.length === 0 ? true : false;
})());
const wZhVip = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
wZhVip.eval("authState = {user:{email:'vip@test.vn'}, vip:true};");
check("S7b ZH VIP: man Viet tu cham HIEN nut 'AI chấm 4 tiêu chí' (khach thi khong)", (() => {
  try {
    wZhVip.eval("(function(){curLesson={type:'zhEntryFour'}; renderZhEntryFour(document.getElementById('app'), curLesson); curLesson.e4t.phase=4; curLesson.e4t.write={draft:ZH4_WRITE.model, saved:true, self:{}, ai:null, aiBusy:false, aiErr:''}; render();})()");
    return !!wZhVip.document.getElementById("e4tWriteAi");
  } catch (e) { console.log("S7b NGOAI LE: " + e.message); return false; } /* SUA 21/12 v311 S6b: cung mau PASS GIA (chuoi loi truthy) nhu S6b — tra false thay vi chuoi */
})());

/* ============ S8: mini cu van nguyen + khong doi ten key dat chung (ghi nhan) ============ */
check("S8 mini cu nguyen ven: ZH_ENTRY_QS 16 cau; TC_ENTRY_QS 16 cau; TP_ENTRY_QS 16 cau; ham xep chang mini dung", (() => {
  return wZh.eval("ZH_ENTRY_QS").length === 16 && wZh.eval("zhEntryStageFor(15,16)") === 6 &&
    wZh.eval("TC_ENTRY_QS").length === 16 && wZh.eval("TP_ENTRY_QS").length === 16 &&
    wZh.eval("tcEntryStageFor(11,16)") === 3 && wZh.eval("tpEntryStageFor(15,16)") === 7; /* SUA 19/12 v308: entry TC 12->16 cau (A4) */
})());

console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
