/* v147: S10 — THE "VIEC HOM NAY" GAN AM YEU + 1 TU CON SAI + KE HOACH NGAY
   3 NHIEM VU + DONG HANH TRINH; KHACH MOI 4 TRACK DEU THAY THE (1 VIEC BAT DAU).
   - Goc van de: specTodayItems/specTodayTpItems khong lay am yeu vao ke hoach
     (grep pronWeak/Coach = 0); khach moi TP: viewHomeTp tra "" khi fresh nen
     khong thay the hom nay (EN/ZH/TC cung an the khi fresh: todayHTML = "").
   - Sua: (1) the hom nay lay toi da 2 am yeu tu pronWeakData (cung nguon voi the
     "Am yeu cua toi": state.pronDiag + state.wordPron) + 1 tu con sai tu So loi
     sai (EN: tu da luu kind "srs" qi "w:..."; ZH: the tu kind "card" trong
     zhHard; TC/TP: tu con sai dau tien cua am yeu -> man chi tiet tung am
     tiet); moi viec bam duoc toi dung cho luyen (am yeu -> bai am bang
     pronDiagLearn; tu sai -> tab On tap / bo tu / man chi tiet).
     (2) khach moi 4 track deu thay the hom nay (1 viec bat dau: kiem tra xep
     chang); (3) the chi trinh bay toi da 3 nhiem vu (ke hoach ngay — 3 nhiệm
     vụ) + 1 dong Hanh trinh (chang hien tai + chuoi ngay + XP); muc cho cham
     (thi thu/kiem tra dot) roi ngoai 3 nhiem vu thi hien them o dong rieng.
     Ten the khong doi (thong nhat ten thuoc P3, dot rieng).
   - Duong nguoi dung that: khach -> trang chu tung track -> mo the
     "Viec hom nay" -> bam tung viec (am yeu / tu sai / bat dau) -> mo dung
     cho luyen. Kiem ca 4 track.
   SUA v304 S1: dashboard "Kế hoạch ngày" (specToday*) KHÔNG còn trên Trang chủ
   (brief Bước 1: home ≤150 từ + 1 nút chính) — logic specTodayItems/HTML/Go
   không đổi, chỉ không còn call site trên home. Test này viết lại: nội dung
   the kiểm qua render specToday*HTML() vào div tạm (scratch); routing kiểm
   bằng gọi specTodayGo(action) trực tiếp (wiring [data-spec-today] trên home
   đã gỡ); đồng thời assert home KHÔNG còn #specToday* (mọi track).
   Chay: PROBE_BASE=.../dryrun-S1 NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v147_today_weak.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
function todayTxt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent.replace(/\s+/g, " ") : ""; }
function todayStr() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(seed) {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seed || {}));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeSR { start() { const self = this; setTimeout(() => { if (self.onresult) self.onresult({ results: [[{ transcript: "" }]] }); }, 10); } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71);
  w.__supabaseReady = Promise.resolve(null);
  w.__CONTENT = w.eval("typeof CONTENT !== 'undefined' ? CONTENT : null");
  return w;
}
async function landGuest(w, landId) {
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const lt = landId && w.document.querySelector(landId); if (lt) lt.click(); } catch (e) {}
  await wait(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.migrated=true; render();"); } catch (e) { console.log("LAND_ERR", e.message); }
  /* SUA v304 S1: onboarding 1 man; #onbSkip khong con — bam De sau (#onbOneSkip) de toi dung man nhu truoc. */
  try { const __sk = w.document.querySelector("#onbOneSkip"); if (__sk) __sk.click(); } catch (e) {}
  await wait(50);
  await wait(50);
}
async function goHome(w) { try { w.eval("authState.authLoading=false; render(); go('home');"); } catch (e) {} await wait(80); }
function clickBtn(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function todayBtns(w, cardSel) { const card = w.document.querySelector(cardSel); return card ? [...card.querySelectorAll("[data-spec-today]")] : []; }
/* SUA v304 S1: render HTML dashboard vao div tam trong cung cua so de kiem
   noi dung/nut ma khong can no con tren Trang chu (S1 go khoi home). */
function scratchHTML(w, html) { const d = w.document.createElement("div"); d.innerHTML = html; w.document.body.appendChild(d); return d; }

(async function main() {
  const idxSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  const t = todayStr();

  /* A. Chuoi tinh. */
  const todaySrc = idxSrc.slice(idxSrc.indexOf("function specTodayItems"), idxSrc.indexOf("function specTodayHTML"));
  check("A1-specTodayItems EN co chuoi pronWeak/Am yeu (S10 muc 1)",
    todaySrc.indexOf("pronWeak") >= 0 || todaySrc.indexOf("Âm yếu") >= 0);
  check("A2-specTodayItems EN co chuoi '3 nhiệm vụ' (ke hoach ngay)",
    todaySrc.indexOf("3 nhiệm vụ") >= 0 || todaySrc.indexOf("3 nhiem vu") >= 0);
  check("A3-cache v147 trong sw.js, khong con v146; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359",
    swSrc.indexOf("ielts-cache-v359") >= 0 && swSrc.indexOf("ielts-cache-v304") < 0);
  check("A4-khong con cua an the hom nay khi fresh (fresh ? \"\" : specToday)",
    idxSrc.indexOf('fresh ? "" : specToday') < 0 && idxSrc.indexOf('(!fresh) ? specTodayHTML') < 0);
  check("A5-specTodayGo co nhanh weak/sylw/entry (mo bai am / man chi tiet / kiem tra)",
    idxSrc.indexOf('parts[0] === "weak"') >= 0 && idxSrc.indexOf('parts[0] === "sylw"') >= 0 &&
    idxSrc.indexOf('parts[0] === "entry"') >= 0 && idxSrc.indexOf('parts[0] === "tpEntry"') >= 0);

  /* B. EN nguoi cu: am yeu + tu con sai (srs w:) + ke hoach 3 nhiem vu + Hanh trinh. */
  {
    const seed = {
      entrySkipped: true, track: "en", trackChosen: true, authSkipped: true, migrated: true,
      progress: {}, xp: 120, cards: {}, pos: {},
      pronDiag: { en: { weak: [{ sym: "θ", symVi: "âm /θ/ — đầu lưỡi chạm răng", target: { kind: "ph", sym: "θ" } }], scores: [{ sym: "θ", score: 0, w: "think", show: "think", read: "θɪŋk", vi: "nghĩ" }] } },
      wordPron: { "en:three": { ai: 40, sym: "θ", word: "three", date: t } },
      hard: { "srs:w:banana": { kind: "srs", qi: "w:banana", q: "Từ đã lưu: banana — nghĩa tiếng Việt là gì?", options: ["chuối", "táo"], a: 0, why: "banana — chuối", streak: 0, level: 0, fails: 2, due: t, done: false } },
    };
    const w = loadWindow(seed);
    await goHome(w);
    scratchHTML(w, w.eval("specTodayHTML(sessionTarget())")); /* S1: the hom nay chi con o scratch */
    const txt = todayTxt(w, "#specToday");
    check("B1-EN home KHÔNG còn the hom nay (S1 gỡ #specToday khỏi home; nội dung kiểm ở scratch)", !w.document.querySelector("#app #specToday"), txt.slice(0, 120));
    check("B2-EN the co viec am yeu /θ/ (1 am, 2 tu con sai think + three)",
      txt.indexOf("Luyện âm yếu /θ/") >= 0 && txt.indexOf("2 từ còn sai") >= 0, txt.slice(0, 300));
    check("B3-EN the co 1 tu con sai tu So loi sai: banana",
      txt.indexOf("Ôn từ còn sai: banana") >= 0, txt.slice(0, 300));
    check("B4-EN the co dong Ke hoach ngay + Hanh trinh (Band 0) (SUA v213: the hom nay khong con Chuoi/XP — Chuoi + XP chi con o trang Chu, khong o the hom nay)",
      txt.indexOf("Kế hoạch ngày") >= 0 && txt.indexOf("Hành trình của bạn") >= 0 &&
      txt.indexOf("Band 0") >= 0 && txt.indexOf("Chào hỏi và 44 âm") >= 0 && txt.indexOf("Chuỗi") < 0 && txt.indexOf("XP") < 0, txt.slice(0, 300));
    check("B5-EN ke hoach toi da 3 nhiem vu (plan=3: am yeu + tu sai + buoc tiep)",
      w.eval("specTodayItems().plan.length") === 3 && txt.indexOf("3 việc hôm nay") >= 0,
      "plan=" + w.eval("specTodayItems().plan.length") + " items=" + w.eval("specTodayItems().items.length"));
    check("B6-EN khong trung viec (moi action 1 lan trong the)",
      new Set(todayBtns(w, "#specToday").map(b => b.dataset.specToday)).size === todayBtns(w, "#specToday").length);
    // B7: bam viec am yeu -> mo bai am EN (pron, am θ).
    const wB = loadWindow(seed);
    await goHome(wB);
    wB.eval("phAllOrder().slice(0, phAllOrder().indexOf('θ')).forEach(function(s){ state.phDone[s] = true; })"); /* SUA v211: mo khoa cac am truoc /θ/ de nut am yeu mo dung bai am */
    wB.eval("specTodayGo('weak:en:0')"); /* S1: wiring [data-spec-today] tren home da go — goi truc tiep */
    await wait(60);
    check("B7-bam am yeu /θ/ mo bai am EN (pron, am θ)",
      wB.eval("curLesson && curLesson.type") === "pron" && wB.eval("curLesson.sound") === "θ",
      JSON.stringify(wB.eval("curLesson")));
    // B8: bam viec tu sai -> tab On tap (So loi sai).
    const wC = loadWindow(seed);
    await goHome(wC);
    scratchHTML(wC, wC.eval("specTodayHTML(sessionTarget())")); /* S1: the hom nay chi con o scratch — can render de tim nut */
    const wb = [...wC.document.querySelectorAll('#specToday [data-spec-today]')].find(b => (b.dataset.specToday || "") === "review");
    check("B8-bam tu con sai banana mo tab On tap", !!wb, "buttons=" + todayBtns(wC, "#specToday").map(b => b.dataset.specToday).join(","));
    if (wb) { wC.eval("specTodayGo('review')"); /* S1: goi truc tiep thay bam nut */ await wait(60); check("B8b-sau bam: dang o tab On tap", wC.eval("curTab") === "review", "curTab=" + wC.eval("curTab")); }
  }

  /* C. EN khach moi: thay the hom nay (1 viec bat dau). */
  {
    const w = loadWindow({});
    await landGuest(w, "#landEn");
    await goHome(w);
    scratchHTML(w, w.eval("specTodayHTML(null)")); /* S1: the hom nay chi con o scratch; khach moi that: nextCard=null nhu home cu */
    const txt = todayTxt(w, "#specToday");
    check("C1-EN moi: home KHÔNG còn the hom nay (S1 gỡ #specToday; nội dung kiểm ở scratch)", !w.document.querySelector("#app #specToday"));
    check("C2-EN moi: co viec bat dau (kiem tra trinh do dau vao)",
      txt.indexOf("Bắt đầu: kiểm tra trình độ đầu vào") >= 0, txt.slice(0, 200));
    check("C3-EN moi: the co dong Ke hoach ngay + Hanh trinh",
      txt.indexOf("Kế hoạch ngày") >= 0 && txt.indexOf("Hành trình của bạn") >= 0, txt.slice(0, 200));
    const w2 = loadWindow({});
    await landGuest(w2, "#landEn");
    await goHome(w2);
    w2.eval("specTodayGo('entry')"); /* S1: goi truc tiep thay bam nut */
    await wait(60);
    check("C4-bam viec bat dau mo kiem tra dau vao EN (entryPlace)",
      w2.eval("curLesson && curLesson.type") === "entryPlace", JSON.stringify(w2.eval("curLesson")));
  }

  /* D. ZH nguoi cu: 2 am yeu + tu con sai (the card zhHard) + Hanh trinh chang HSK. */
  {
    const seed = {
      track: "zh", trackChosen: true, authSkipped: true, migrated: true,
      zhEntrySkipped: true, zhPos: {}, zhDone: {}, xp: 80,
      pronDiag: { zh: { weak: [{ sym: "zh", symVi: "thanh mẫu zh — quặt lưỡi", target: { kind: "zhPron", sym: "zh" } }], scores: [{ sym: "zh", score: 0, w: "中国", show: "中国", read: "Zhōngguó", vi: "Trung Quốc" }] } },
      wordPron: { "zh:你好": { ai: 50, sym: "thanh 3", word: "你好", date: t } },
      zhHard: { "starter:0": { kind: "card", setKey: "starter", idx: 0, han: "你", pinyin: "nǐ", vi: "bạn", level: 0, streak: 0, fails: 1, due: t } },
    };
    const w = loadWindow(seed);
    await goHome(w);
    scratchHTML(w, w.eval("specTodayZhHTML(zhSessionTarget() ? zhSessionTarget().title : null)")); /* S1: the hom nay chi con o scratch */
    const txt = todayTxt(w, "#specTodayZh");
    check("D1-ZH home KHÔNG còn the hom nay (S1 gỡ #specTodayZh; nội dung kiểm ở scratch)", !w.document.querySelector("#app #specTodayZh"), txt.slice(0, 120));
    check("D2-ZH the co 2 viec am yeu (/zh/ + /thanh 3/)",
      txt.indexOf("Luyện âm yếu /zh/") >= 0 && txt.indexOf("Luyện âm yếu /thanh 3/") >= 0, txt.slice(0, 400));
    check("D3-ZH the co 1 tu con sai tu So loi sai: 你 (nǐ)",
      txt.indexOf("Ôn từ còn sai: 你 (nǐ)") >= 0, txt.slice(0, 400));
    check("D4-ZH the co Ke hoach ngay + Hanh trinh (Chặng 0 · Pinyin -> HSK 1) (SUA v213: nguoi moi ZH = chang 0 Pinyin, 7 buoc)",
      txt.indexOf("Kế hoạch ngày") >= 0 && txt.indexOf("Hành trình của bạn") >= 0 &&
      txt.indexOf("Chặng 0") >= 0 && txt.indexOf("Pinyin") >= 0 && txt.indexOf("HSK 1") >= 0, txt.slice(0, 300));
    check("D5-ZH ke hoach toi da 3 nhiem vu (plan=3)",
      w.eval("specTodayZhItems().plan.length") === 3,
      "plan=" + w.eval("specTodayZhItems().plan.length") + " items=" + w.eval("specTodayZhItems().items.length"));
    // D6: bam am yeu zh -> bai am ZH (zhPron).
    const wD = loadWindow(seed);
    await goHome(wD);
    wD.eval("zhPronSounds().slice(0, zhPronSounds().findIndex(function(x){return x.sym==='zh';})).forEach(function(x){ state.zhPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 'zh' de nut am yeu mo dung bai am */
    wD.eval("specTodayGo('weak:zh:0')"); /* S1: goi truc tiep thay bam nut */
    await wait(60);
    check("D6-bam am yeu /zh/ mo bai am ZH (zhPron)",
      wD.eval("curLesson && curLesson.type") === "zhPron", JSON.stringify(wD.eval("curLesson")));
    // D7: bam tu sai -> mo bo tu chua tu do (zhVocab starter).
    const wE = loadWindow(seed);
    await goHome(wE);
    wE.eval("specTodayGo('zhVocab:starter')"); /* S1: goi truc tiep thay bam nut */
    await wait(60);
    check("D7-bam tu con sai 你 mo bo tu ZH (zhVocab)",
      wE.eval("curLesson && curLesson.type") === "zhVocab", JSON.stringify(wE.eval("curLesson")));
  }

  /* E. TP khach moi: thay the hom nay (1 viec bat dau). */
  {
    const w = loadWindow({});
    await landGuest(w, "#landTp");
    await goHome(w);
    scratchHTML(w, w.eval("specTodayTpHTML(tpNextStep() ? tpNextStep().id : null)")); /* S1: the hom nay chi con o scratch */
    const txt = todayTxt(w, "#specTodayTp");
    check("E1-TP moi: home KHÔNG còn the hom nay (S1 gỡ #specTodayTp; nội dung kiểm ở scratch)", !w.document.querySelector("#app #specTodayTp"), txt.slice(0, 120));
    check("E2-TP moi: co viec bat dau (kiem tra dau vao 4 ky nang)",
      txt.indexOf("Bắt đầu: kiểm tra đầu vào 4 kỹ năng") >= 0, txt.slice(0, 200));
    check("E3-TP moi: the co Ke hoach ngay + Hanh trinh",
      txt.indexOf("Kế hoạch ngày") >= 0 && txt.indexOf("Hành trình của bạn") >= 0, txt.slice(0, 200));
    const w2 = loadWindow({});
    await landGuest(w2, "#landTp");
    await goHome(w2);
    w2.eval("specTodayGo('tpEntryFour')"); /* S1: goi truc tiep thay bam nut */
    await wait(60);
    check("E4-bam viec bat dau mo kiem tra dau vao TP 4 ky nang (tpEntryFour)",
      w2.eval("curLesson && curLesson.type") === "tpEntryFour", JSON.stringify(w2.eval("curLesson")));
  }

  /* F. TC nguoi cu: am yeu + tu con sai (duong du phong qua am yeu -> man chi tiet). */
  {
    const seed = {
      track: "tc", trackChosen: true, authSkipped: true, migrated: true,
      tcEntrySkipped: true, tcDone: {}, tcHard: [], xp: 60,
      wordPron: { "tc:think": { ai: 40, sym: "θ", word: "think", date: t } },
    };
    const w = loadWindow(seed);
    await goHome(w);
    scratchHTML(w, w.eval("specTodayTcHTML(tcNextStep() ? tcNextStep().id : null)")); /* S1: the hom nay chi con o scratch */
    const txt = todayTxt(w, "#specTodayTc");
    check("F1-TC home KHÔNG còn the hom nay (S1 gỡ #specTodayTc; nội dung kiểm ở scratch)", !w.document.querySelector("#app #specTodayTc"), txt.slice(0, 120));
    check("F2-TC the co viec am yeu /θ/ + tu con sai think (duong du phong)",
      txt.indexOf("Luyện âm yếu /θ/") >= 0 && txt.indexOf("Ôn từ còn sai: think") >= 0, txt.slice(0, 300));
    check("F3-TC the co Ke hoach ngay + Hanh trinh (TOEIC)",
      txt.indexOf("Kế hoạch ngày") >= 0 && txt.indexOf("Hành trình của bạn") >= 0 &&
      txt.indexOf("TOEIC") >= 0, txt.slice(0, 300));
    // F4: bam tu sai -> man chi tiet tung am tiet (sylDetail).
    const wF = loadWindow(seed);
    await goHome(wF);
    wF.eval("specTodayGo('sylw:tc:0:0')"); /* S1: goi truc tiep thay bam nut */
    await wait(60);
    check("F4-bam tu con sai think mo man chi tiet tung am tiet (sylDetail)",
      wF.eval("curLesson && curLesson.type") === "sylDetail", JSON.stringify(wF.eval("curLesson")));
    // F5: bam am yeu -> bai am (pron, am θ) theo thiet ke chung TC.
    const wG = loadWindow(seed);
    await goHome(wG);
    wG.eval("phAllOrder().slice(0, phAllOrder().indexOf('θ')).forEach(function(s){ state.phDone[s] = true; })"); /* SUA v211: mo khoa cac am truoc /θ/ de nut am yeu mo dung bai am */
    wG.eval("specTodayGo('weak:tc:0')"); /* S1: goi truc tiep thay bam nut */
    await wait(60);
    check("F5-bam am yeu /θ/ mo bai am (pron)",
      wG.eval("curLesson && curLesson.type") === "pron", JSON.stringify(wG.eval("curLesson")));
  }

  /* G. Gioi han 3 nhiem vu + muc cho cham hien rieng (EN, nhieu viec). */
  {
    const seed = {
      entrySkipped: true, track: "en", trackChosen: true, authSkipped: true, migrated: true,
      progress: {}, xp: 1250, cards: { "s0:0": { box: 0, due: "2020-01-01" } }, pos: { "vocab:1": 5 },
      pronDiag: { en: { weak: [{ sym: "θ", symVi: "âm /θ/", target: { kind: "ph", sym: "θ" } }], scores: [{ sym: "θ", score: 0, w: "think", show: "think", read: "θɪŋk", vi: "nghĩ" }] } },
      wordPron: {},
      hard: { "quiz:x:0": { kind: "quiz", q: "Câu sai cũ", options: ["a", "b"], a: 0, why: "vì sao", fails: 1, due: "2020-01-01" } },
      mockPending: { milestone: "4.5" },
    };
    const w = loadWindow(seed);
    await goHome(w);
    scratchHTML(w, w.eval("specTodayHTML(sessionTarget())")); /* S1: the hom nay chi con o scratch */
    const d = w.eval("specTodayItems()");
    check("G1-nhieu viec: plan dung 3, items day du hon 3",
      d.plan.length === 3 && d.items.length > 3, "plan=" + d.plan.length + " items=" + d.items.length);
    check("G2-muc cho cham (mock) roi ngoai plan thi hien o dong rieng (extras)",
      d.extras.length === 1 && d.extras[0].kind === "mock" &&
      todayTxt(w, "#specToday").indexOf("Đang chờ chấm") >= 0, JSON.stringify(d.extras));
    check("G3-tieu de dem theo plan (3 việc hôm nay), khong dem full items",
      todayTxt(w, "#specToday").indexOf("3 việc hôm nay") >= 0, todayTxt(w, "#specToday").slice(0, 200));
  }

  /* H. Khach moi ZH/TC: thay the hom nay (1 viec bat dau). */
  {
    const wZh = loadWindow({});
    await landGuest(wZh, "#landZh");
    await goHome(wZh);
    scratchHTML(wZh, wZh.eval("specTodayZhHTML(zhSessionTarget() ? zhSessionTarget().title : null)")); /* S1: the hom nay chi con o scratch */
    check("H1-ZH moi: home KHÔNG còn the hom nay; scratch co the + viec bat dau HSK",
      !wZh.document.querySelector("#app #specTodayZh") &&
      !!wZh.document.querySelector("#specTodayZh") &&
      todayTxt(wZh, "#specTodayZh").indexOf("Bắt đầu: kiểm tra đầu vào 4 kỹ năng") >= 0,
      todayTxt(wZh, "#specTodayZh").slice(0, 200));
    const wTc = loadWindow({});
    await landGuest(wTc, "#landTc");
    await goHome(wTc);
    scratchHTML(wTc, wTc.eval("specTodayTcHTML(tcNextStep() ? tcNextStep().id : null)")); /* S1: the hom nay chi con o scratch */
    check("H2-TC moi: home KHÔNG còn the hom nay; scratch co the + viec bat dau TOEIC",
      !wTc.document.querySelector("#app #specTodayTc") &&
      !!wTc.document.querySelector("#specTodayTc") &&
      todayTxt(wTc, "#specTodayTc").indexOf("Bắt đầu: kiểm tra đầu vào 4 kỹ năng") >= 0,
      todayTxt(wTc, "#specTodayTc").slice(0, 200));
  }

  console.log("\nTONG V147 TODAY WEAK: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error("CRASH", e); process.exit(1); });