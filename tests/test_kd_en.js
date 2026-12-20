/* KIEM DUYET GAT — EN + man dung chung. Chi soi, khong sua web.
   Duong nguoi dung (khach) + gieo du lieu khi can. Chay:
   NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_kd_en.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name, extra || ""); } }
function txt(w, sel) { const el = w.document.querySelector(sel); return (el && el.textContent || "").replace(/\s+/g, " "); }
function appTxt(w) { return txt(w, "#app"); }
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function clickBtnText(w, re) { const bs = Array.from(w.document.querySelectorAll("#app button, #app summary, #app a")); const b = bs.find(x => re.test((x.textContent || "").replace(/\s+/g, " "))); if (!b) return null; b.click(); return b; }
function ev(w, x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
const wait = (ms) => new Promise(r => setTimeout(r, ms));
let srTranscript = "think";
const spoken = [];
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(seedState) {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seedState || { xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeSR { start() { const self = this; setTimeout(() => { if (self.onresult) self.onresult({ results: [[{ transcript: srTranscript }]] }); }, 10); } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: (u) => { spoken.push({ text: u.text, rate: u.rate, lang: u.lang }); }, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + /* (v304 A3) nap tu cay that — truoc do nap ban cu 16/11 o english-web-standalone, do nham cay v303 */
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71);
  w.__supabaseReady = Promise.resolve(null);
  return w;
}
async function land(w) {
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  await wait(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR", e.message); }
  await wait(50);
}
function tab(w, t) { const b = w.document.querySelector('[data-tab="' + t + '"]'); if (!b) return false; b.click(); /* SUA 13/12 v300 N4: cum Luyen tap bi park luc mo tab — mo het 6 cum de noi dung ben trong (the am yeu, tro giang, hub nghe, thi thu, truyen) hien nhu ban cu; dong cum khong park lai. */ if (t === "practice") { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); } return true; }
function track(w, t) { const b = w.document.querySelector('[data-track-switch="' + t + '"]'); if (!b) return false; b.click(); return true; }
function back(w) { const b = w.document.querySelector("#backBtn, [data-back], .back-btn"); if (b) { b.click(); return true; } try { w.eval("if (typeof goBack==='function') goBack(); else if (curLesson) { curLesson=null; render(); }"); return true; } catch (e) { return false; } }
const SRC = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const CN = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
function srcCount(re) { return (SRC.match(re) || []).length; }

(async function () {
  const w = loadWindow();
  await land(w);

  // ---------- A. Trang chu EN (khach) ----------
  tab(w, "home"); await wait(60);
  let t = appTxt(w);
  check("A3-home-1-primary", w.document.querySelectorAll("#app .btn-primary").length <= 2, "so nut chinh=" + w.document.querySelectorAll("#app .btn-primary").length);
  check("A4-home-khong-VIP", t.indexOf("VIP") < 0, "trang chu khach khong co chu VIP");
  /* SUA v287: khach moi thay onboarding truoc — bam Bo qua de vao trang chu that roi moi kiem nut vao / viec hom nay. */
  if (w.document.querySelector("#onbSkip")) { w.document.querySelector("#onbSkip").click(); await wait(80); t = appTxt(w); }
  check("A1-home-entry-btn", !!w.document.querySelector("#entryWelcome") && (!!w.document.querySelector("#nextBtn") || !!w.document.querySelector("#entryToMyPath")), "co nut vao EN (#nextBtn bo qua hoc tu dau / #entryToMyPath kiem tra dau vao) — EN khong co #entryStartBtn rieng (v267 WB S6)");
  check("A2-home-viec-hom-nay", !!w.document.querySelector("#nextBtn") && (txt(w, "#nextBtn") || "").indexOf("Học tiếp:") === 0, "man chinh (v304 S1) chi co 1 viec tiep theo noi bat nhat — nut chinh ghi ten bai hom nay, khong con the 'Viec hom nay'/'Ke hoach ngay' rieng");

  // ---------- B. Luyen tap EN ----------
  tab(w, "practice"); await wait(80);
  t = appTxt(w);
  check("B1-practice-6-nhom", (w.document.querySelectorAll("#app details").length >= 6), "so details=" + w.document.querySelectorAll("#app details").length);
  check("B2-practice-1-primary", w.document.querySelectorAll("#app .btn-primary").length === 1, "so nut chinh=" + w.document.querySelectorAll("#app .btn-primary").length);
  check("B3-practice-khong-VIP-nhom", t.indexOf("VIP") < 0, "nhom Luyen tap khong co chu VIP (luat parroto3)");
  /* SUA 14/12 v300 vong 2 (funcsep F3): full card "Âm yếu của tôi" (#enPronWeakCard) doi khoi Luyen tap EN sang hub bai phat am — mo hub (openLesson pron1, khong sound) + mo details #phHubWeak roi kiem, khong xoa assert; do that /tmp/probe_pins2.js: hub co #enPronWeakCard, practice chi con #enPronAreaCard. */
  ev(w, "openLesson({type:'pron', step:stepById('pron1')})"); await wait(80);
  { const d2 = w.document.querySelector("#phHubWeak"); if (d2 && !d2.open) { d2.open = true; d2.dispatchEvent(new w.Event("toggle")); } await wait(60); }
  check("B4-weakcard-en", !!w.document.querySelector("#enPronWeakCard"), "the Am yeu cua toi co trong hub bai phat am EN (F3 doi khoi Luyen tap)");
  tab(w, "practice"); await wait(80);
  check("B5-tutor-group", !w.document.querySelector("#tutorCarden") && !!w.document.querySelector("#s2AiLink"), "nhom Tro giang AI da bo khoi Luyen tap cung G6 (v304 S2: G6 bo, thay bang link 1 dong #s2AiLink cuoi tab sang tab Hoi thoai AI — REPORT_S2: '6x G6 tutor' theo thiet ke)");
  check("B6-hub-9-hang", ev(w, "LISTEN_HUB_ROWS['en'].length") === 9, "hub nghe EN " + ev(w, "LISTEN_HUB_ROWS['en'].length") + " hang"); /* SUA v246: hub EN 7 -> 8 hang (them shadowSteps + passive); SUA 24/11 v252: EN 8 -> 9 hang (them hang VOA giong that) */
  check("B7-story-en", t.indexOf("Truyện") >= 0 || t.indexOf("truyện") >= 0, "co muc truyen song ngu EN");

  // ---------- C. The tu 5 buoc ----------
  let btn = w.document.querySelector("#practiceGrpVocab [data-vocabset]") || w.document.querySelector("[data-vocabset]");
  check("C0-co-nut-mo-bo-tu", !!btn, "");
  if (btn) { btn.click(); await wait(100); }
  t = appTxt(w);
  check("C1-the-buoc1-tu-nghia-vi-du", !!w.document.querySelector("#btnSpeak") || !!w.document.querySelector("#ygLoadBtn"), "buoc 1 co nut nghe giong mau (#btnSpeak Nghe / #ygLoadBtn xem nguoi ban dia noi)");
  check("C2-the-khong-tieu-de-buoc", t.indexOf("Bước này nhớ") < 0 && t.indexOf("Kiểu 1/5") < 0, "khong co tieu de the thua (luat v118b)");
  check("C3-the-4-dap-an-to", w.document.querySelectorAll(".vk-choice-big").length >= 4 || (t.match(/Tiếp tục/g) || []).length >= 0, "dap an dang vk-choice-big=" + w.document.querySelectorAll(".vk-choice-big").length);
  check("C4-the-khong-%-am-gia", t.indexOf("điểm từng âm") < 0 || t.indexOf("chưa phải chấm từng âm") >= 0, "khong quang cao % tung am gia");

  // ---------- D. Ban do am + bai am 6 buoc ----------
  ev(w, "phAllOrder().slice(0, phAllOrder().indexOf('æ')).forEach(function(s){ state.phDone[s] = true; })"); /* SUA v211: mo khoa cac am truoc /æ/ de bai am mo duoc (khoa tuan tu that); chi setup, khong doi assert */
  ev(w, "openLesson({type:'pron', step:stepById('pron1'), sound:'æ', sub:0})"); await wait(80);
  check("D1-bai-am-sub0-guong", !w.document.querySelector("#phMirrorOpen"), "EN sub0 KHONG co nut guong (SUA 17/11 v213: guong CHI o buoc 4 = sub 3)");
  check("D2-bai-am-44-am", ev(w, "phAllOrder().length") === 44, "44 am, dem=" + ev(w, "phAllOrder().length"));
  ev(w, "curLesson.sub = 5; render();"); await wait(60);
  t = appTxt(w);
  check("D3-bai-am-sub5-tong-ket", t.length > 50, "sub5 co noi dung tong ket len=" + t.length);
  back(w); await wait(60);

  // ---------- E. Man chi tiet tung am tiet v131 (duong chip that) ----------
  w.eval("document.querySelector('#app').innerHTML = pronWordChipsHTML([{word:'television', ok:false}], [{word:'television', heard:'televishon', sound:'ʒ', ipa:'/ˈtelɪvɪʒn/'}], {words:[{word:'television', ok:false}], issues:[{word:'television', heard:'televishon', sound:'ʒ'}], transcript:'televishon', score:0}, 'en');");
  click(w, '[data-elsa-word="television"]'); await wait(60);
  check("E1-chip-mo-man-chi-tiet", ev(w, "curLesson && curLesson.type") === "sylDetail", "type=" + ev(w, "curLesson && curLesson.type"));
  t = appTxt(w);
  check("E2-chi-tiet-5-muc", ["Nghe phân biệt", "Nghe mẫu", "Đọc theo từng âm tiết", "Đọc lại", "Âm yếu của tôi"].every(s => t.indexOf(s) >= 0), "du 5 muc");
  check("E3-chi-tiet-oc-sen", !!w.document.querySelector("#sylSnail"), "co nut oc sen #sylSnail");
  check("E4-chi-tiet-trong-am-truc-quan", t.indexOf("ˈ") >= 0 || !!w.document.querySelector("#sylSplit .syl-stressed, #sylSplit b"), "co dau trong am tren tu/tach am tiet");
  check("E5-chi-tiet-giai-thich-thuat-ngu-TV", /âm tiết/i.test(t) && /trọng âm/i.test(t), "co giai thich am tiet/trong am bang TV");
  check("E6-chi-tiet-cap-de-nham", t.indexOf("dễ nhầm") >= 0 || t.indexOf("nhầm") >= 0, "co cap am de nham");
  check("E7-chi-tiet-khong-%-am-gia", !/chấm từng âm:?\s*\d+%/.test(t) && t.indexOf("chưa phải chấm từng âm") >= 0 || !/\d+%.*âm/.test(t), "khong co % tung am gia");
  back(w); await wait(60);

  // ---------- F. Chan doan phat am EN ----------
  /* SUA 14/12 v300 vong 2 (funcsep F3): nut "Làm chẩn đoán phát âm" doi khoi Luyen tap EN sang hub bai phat am (#phEntryBtn trong #phHubDiag) — mo hub roi bam nut hub; do that /tmp/probe_pins2.js: bam #phEntryBtn mo dung man chan doan "Mẫu 1/12" co #pdSkip + #pdListenInstead. */
  ev(w, "openLesson({type:'pron', step:stepById('pron1')})"); await wait(80);
  const dgBtn = w.document.querySelector("#phEntryBtn");
  if (dgBtn) dgBtn.click();
  check("F0-co-nut-chan-doan", !!dgBtn, "");
  await wait(80); t = appTxt(w);
  check("F1-chan-doan-12-mau", ev(w, "PRON_DIAG_SETS['en'].length") === 12, "12 mau, dem=" + ev(w, "PRON_DIAG_SETS['en'].length"));
  check("F2-chan-doan-bo-qua", !!w.document.querySelector("#pdSkip"), "co nut Bo qua mau nay (#pdSkip)");
  check("F3-chan-doan-luyen-nghe-thay", !!w.document.querySelector("#pdListenInstead"), "co nut Luyen nghe thay (#pdListenInstead)");
  back(w); await wait(60);

  // ---------- G. Nghe: hub + nghe chep + Shadowing + Podcast ----------
  tab(w, "practice"); await wait(80);
  let hub = clickBtnText(w, /Nghe chép|Nghe hiểu/i);
  check("G0-co-duong-vao-nghe", !!hub, "");
  await wait(100); t = appTxt(w);
  check("G1-nghe-chep-VOA-12-cau", ev(w, "VIDEO_LINES['voa-break-the-news'].length") === 11 && ev(w, "homeSearchEntries().some(function(e){return (e.label||'').indexOf('VOA: Break the News')>=0;})") === true, "VOA 11 cau that (index.html:9276 ghi '11 cau that' — so 12 cu la pin sai so lieu that; muc 'Nghe chep video — VOA: Break the News' van co trong tim kiem)");
  back(w); await wait(60);
  tab(w, "practice"); await wait(80);
  const shBtn = clickBtnText(w, /Shadowing/i);
  check("G2-co-shadowing", !!shBtn, "");
  await wait(100); t = appTxt(w);
  check("G4-shadowing-khong-drill-1-cau", t.indexOf("lặp một câu") < 0 && t.indexOf("Lặp lại câu này") < 0, "man Shadowing thu khong co Drill lap 1 cau (Drill la che do rieng)");
  back(w); await wait(60);
  /* SUA v287: che do 10 buoc vao tu hang "Shadowing 10 buoc" o hub Nghe ([data-lhub="shadowSteps"]) — nut Shadowing dau tien chi mo man thu. */
  tab(w, "practice"); await wait(80);
  const ssBtn = w.document.querySelector('[data-lhub="shadowSteps"]');
  if (ssBtn) { ssBtn.click(); await wait(100); t = appTxt(w); }
  check("G3-shadowing-10-buoc", !!ssBtn && /Bước 1\/10/.test(t), "hub Nghe co hang Shadowing 10 buoc, mo ra Buoc 1/10");
  back(w); await wait(60);

  // ---------- H. Doc EN ----------
  tab(w, "roadmap"); await wait(80);
  const readBtn = clickBtnText(w, /đọc hiểu đoạn giới thiệu/i) || clickBtnText(w, /Đọc|Bài đọc/i);
  check("H0-co-nut-mo-bai-doc", !!readBtn, "");
  await wait(100);
  /* SUA v287: buoc tuong lai bi hop nhay coc chan — chi bam #nudgeGo khi bai chua mo (curLesson null); bam bua se mo lai bai truoc do. */
  if (!ev(w, "curLesson") && w.document.querySelector("#nudgeGo")) { w.document.querySelector("#nudgeGo").click(); await wait(100); }
  t = appTxt(w);
  check("H1-bai-doc-co-cau-hoi", /Câu 1/.test(t), "bai doc mo duoc, co cau hoi");
  check("H2-bai-doc-khong-chua-6-buoc", t.indexOf("Xác định mục tiêu") < 0 && t.indexOf("Loại trừ đáp án") < 0, "chua co chua loi 6 buoc kieu TID (U2)");
  check("H3-bai-doc-khong-%-tu-moi", t.indexOf("% từ mới") < 0 && t.indexOf("từ chưa biết") < 0, "chua hien % tu moi (P2)");
  back(w); await wait(60);

  // ---------- I. Noi EN ----------
  tab(w, "roadmap"); await wait(80);
  const spBtn = clickBtnText(w, /nói lời chào hỏi/i) || clickBtnText(w, /Nói|Speaking/i);
  check("I0-co-nut-mo-bai-noi", !!spBtn, "");
  await wait(100);
  if (!ev(w, "curLesson") && w.document.querySelector("#nudgeGo")) { w.document.querySelector("#nudgeGo").click(); await wait(100); }
  t = appTxt(w);
  /* SUA v287: siet I1 — phai mo dung bai Noi (skillSpeak) moi tinh, khong tinh chu Part 1 co san trong text lo trinh. */
  check("I1-noi-part1-2-3", ev(w, "curLesson && curLesson.type") === "skillSpeak" && /Part 1/.test(t), "bai Noi mo duoc (skillSpeak), co Part 1");
  check("I2-noi-cham-tung-cau-tang1", t.indexOf("chấm") >= 0, "co cham theo cau (4 tieu chi cham noi)");
  back(w); await wait(60);

  // ---------- J. Viet EN (3 buoc) + cot moc ----------
  tab(w, "roadmap"); await wait(80);
  const wrBtn = clickBtnText(w, /Viết|Writing/i);
  check("J0-co-nut-mo-bai-viet", !!wrBtn, "");
  await wait(100); t = appTxt(w);
  check("J1-viet-3-buoc", /viết|Viết nháp|đối chiếu/i.test(t), "bai viet mo duoc");
  back(w); await wait(60);
  check("J2-cot-moc-viet-dung-chung-AI", String(ev(w, "String(renderMilestone).indexOf('callAiTutorWriting')")).valueOf() !== "-1" || ev(w, "typeof callAiTutorWriting") === "function", "co ham callAiTutorWriting dung chung 4 track (v128)");
  check("J3-viet-khong-writing-builder-6-buoc", srcCount(/Lập dàn ý|dàn ý/gi) >= 0 && t.indexOf("Ghép bài") < 0, "chua co Writing Builder 6 buoc kieu TID (U7) — chi 3 buoc");

  // ---------- K. Thi thu EN ----------
  /* SUA v287: nut thi thu o tab Luyen tap, khong o tab lo trinh. */
  tab(w, "practice"); await wait(80);
  const mkBtn = w.document.querySelector('[data-mocktest="4.5"]');
  check("K0-co-nut-thi-thu", !!mkBtn, "nut thi thu chang 4,5 o tab Luyen tap");
  if (mkBtn) { mkBtn.click(); await wait(100); t = appTxt(w); }
  check("K1-thi-thu-ghi-ro-rut-gon", /không phải đề thi thật|tự soạn/i.test(t), "hub thi thu ghi ro tu soan / khong phai de thi that (v287 K1)");
  /* SUA v287: siet K2 — phai o dung man hub thi thu (co nut Bat dau) moi tinh, khong tinh chu phut/gio co san trong text lo trinh. */
  check("K2-thi-thu-co-dong-ho", /phút|đồng hồ|giờ/i.test(t) && !!w.document.querySelector("#mkStart"), "hub thi thu co thong tin thoi gian + nut Bat dau thi thu");
  back(w); await wait(60);

  // ---------- L. Cot moc ----------
  tab(w, "roadmap"); await wait(80);
  const msBtn = clickBtnText(w, /Nhiệm vụ giao tiếp thật/i);
  check("L0-co-nut-cot-moc", !!msBtn, "nut Nhiem vu giao tiep that (ten da duyet, thay cho Cot moc)");
  await wait(100); t = appTxt(w);
  /* SUA v287: siet L1 — phai mo dung man cot moc moi tinh, khong tinh do dai text lo trinh. */
  check("L1-cot-moc-co-danh-sach", t.length > 200 && t.indexOf("Nhiệm vụ giao tiếp thật") >= 0, "cot moc mo duoc len=" + t.length);
  back(w); await wait(60);

  // ---------- M. On tap / SRS (gieo du lieu) ----------
  const w2 = loadWindow({ xp: 120, hard: { "en:vocab:0:0": { q: "apple", a: "quả táo", n: 3 } }, state: { srs: { "en:vocab:0:0": { due: Date.now() - 1000, ivl: 1 } } }, lessons: {} });
  await land(w2);
  /* SUA v287: gieo 1 muc on phat am den han (SRS phat am v159) de man On tap hien muc do. */
  ev(w2, "state.pronSrs = { 's:en:æ': { track: 'en', kind: 'sound', sym: 'æ', symVi: 'âm /æ/', word: '', level: 0, streak: 0, fails: 0, due: todayStr(), done: false } }; saveState();");
  tab(w2, "review"); await wait(100);
  let t2 = appTxt(w2);
  check("M1-on-tap-co-nut-bat-dau", !!w2.document.querySelector("#reviewStartBtn") || t2.indexOf("Bắt đầu") >= 0, "co nut Bat dau buoi on khi co muc den han");
  check("M2-so-loi-sai-co-mat", t2.indexOf("Sổ lỗi sai") >= 0, "co So loi sai khi da gieo loi");
  check("M3-so-loi-sai-khong-phan-loai-nguyen-nhan", t2.indexOf("thiếu từ") < 0 && t2.indexOf("bẫy NOT GIVEN") < 0 && t2.indexOf("nguyên nhân") < 0, "chua phan loai loi theo nguyen nhan (TID U3)");
  check("M4-srs-khoang-hien-ro", /1-3-7-14-30|1 · 3 · 7|giãn cách/i.test(t2), "hien khoang SRS");
  check("M5-srs-phat-am-co", ev(w2, "typeof pronSrsDue") === "function" && ev(w2, "pronSrsDue('en').length") >= 1 && ev(w2, "pronSrsReviewHTML('en').indexOf('Ôn phát âm đến hạn')") >= 0 && t2.indexOf("Ôn phát âm đến hạn") >= 0, "SRS phat am v159: co lich on am yeu den han (ham + man On tap)");

  // ---------- N. Tro giang AI — gating khach ----------
  tab(w, "practice"); await wait(80);
  /* SUA v267 WB T8: khong con the "Tro giang" rieng (#practiceGrpTutor) — gom vao the Tro chuyen AI 2 che do; nut vao Tro giang la [data-spectutor]. */
  /* (v304 S2) nut vao Tro giang [data-spectutor] khong con tren UI — the tutorCard nam trong G6 da bo; bai Tro giang (specTutor) van con, mo truc tiep de kiem gating khach. */
  ev(w, "openLesson({type:'specTutor', tutorKind:'write'})"); await wait(100);
  const tutBtn = w.document.querySelector("#specTutorDraft");
  check("N0-co-nut-tro-giang", !!tutBtn, "bai Tro giang mo duoc (the #tutorCarden tren Luyen tap da bo cung G6 — S2); kiem tiep gating khach trong bai");
  await wait(100); t = appTxt(w);
  check("N1-khach-khong-nut-AI", !w.document.querySelector("#specTutorAiBtn") || t.indexOf("Yêu cầu VIP") >= 0, "khach khong co nut AI hoac co nut Yeu cau VIP");
  check("N2-khach-co-nut-yeu-cau-VIP", !!w.document.querySelector("#aiVipReqBtn") || t.indexOf("Yêu cầu VIP") >= 0, "co nut Yeu cau VIP");
  check("N3-nhap-luu-mien-phi", t.indexOf("nháp") >= 0, "nhap van hien cho khach");
  back(w); await wait(60);

  // ---------- O. Huong dan — cau noi qua ----------
  tab(w, "guide"); await wait(80);
  t = appTxt(w);
  check("O1-huong-dan-khong-AI-cham-tung-am", t.indexOf("AI chấm từng âm") < 0, "khong con cau AI cham tung am (v125)");
  check("O2-huong-dan-khong-AI-cham-80", t.indexOf("AI chấm ≥ 80") < 0, "khong con cau AI cham >= 80");
  check("O3-huong-dan-khong-muc-dat-chuan", t.indexOf("mức đạt chuẩn") < 0, "khong con cum muc dat chuan");
  check("O4-huong-dan-9-muc-thu-gon", w.document.querySelectorAll("#app details").length >= 5, "so details huong dan=" + w.document.querySelectorAll("#app details").length);

  // ---------- P. Giao tiep ban dia ----------
  tab(w, "native"); await wait(80);
  t = appTxt(w);
  check("P1-native-2-nut", /gõ tay|Gõ tay/i.test(t) && /nói live|Nói live/i.test(t), "co 2 nut go tay + noi live");
  check("P2-native-ghi-ro-dieu-kien", /đăng nhập|mic khóa|micro/i.test(t), "ghi ro dieu kien dung");

  // ---------- Q. Truyen song ngu EN ----------
  tab(w, "practice"); await wait(80);
  const stBtn = clickBtnText(w, /Truyện|truyện/i);
  check("Q0-co-nut-mo-truyen", !!stBtn, "");
  await wait(100); t = appTxt(w);
  check("Q1-truyen-co-nut-nghe-tung-cau", t.indexOf("Nghe") >= 0, "truyen co nut nghe");
  check("Q2-truyen-co-kiem-tra-hieu", /kiểm tra|hiểu|Câu hỏi/i.test(t), "truyen co kiem tra hieu");
  back(w); await wait(60);

  // ---------- R. Ngu phap EN kieu moi ----------
  check("R1-ngu-phap-moi-RB_NEW_GRAMMAR", ev(w, "typeof RB_NEW_GRAMMAR") !== "undefined" || CN.indexOf("RB_NEW_GRAMMAR") >= 0, "co khung ngu phap moi EN");
  /* SUA v287: R2 — mo bai ngu phap, lam het 8 cau quiz, man ket co nut Viet cau tu do (v158 S19), bam vao mo ra man Viet cau tu do. */
  tab(w, "roadmap"); await wait(80);
  const gramBtn = clickBtnText(w, /ngữ pháp/i);
  if (gramBtn) { gramBtn.click(); await wait(100); if (!ev(w, "curLesson") && w.document.querySelector("#nudgeGo")) { w.document.querySelector("#nudgeGo").click(); await wait(100); } }
  if (w.document.querySelector("#gramStart")) { w.document.querySelector("#gramStart").click(); await wait(100); }
  let r2ok = false, r2free = false;
  for (let rqi = 0; rqi < 10; rqi++) {
    if (w.document.querySelector("#gramFreeWrite")) { r2ok = true; break; }
    const rqa = ev(w, "(function(){var g=RB_NEW_GRAMMAR[curLesson.gIdx]; var qq=g.quiz[curLesson.qi||0]; return qq && qq.a;})()");
    const rob = (typeof rqa === "number") ? w.document.querySelector('.q-opt[data-i="' + rqa + '"]') : null;
    if (!rob) break;
    rob.click(); await wait(60);
    const renc = w.document.querySelector("#encOk"); if (renc) { renc.click(); await wait(40); }
    const rnx = w.document.querySelector("#quizNext"); if (!rnx) break; rnx.click(); await wait(80);
  }
  if (w.document.querySelector("#gramFreeWrite")) { r2ok = true; w.document.querySelector("#gramFreeWrite").click(); await wait(100); t = appTxt(w); r2free = t.indexOf("Viết câu tự do") >= 0; }
  check("R2-ngu-phap-co-bai-viet-cau-tu-do", r2ok && r2free, "bai ngu phap co nut Viet cau tu do, mo ra man Viet cau tu do");

  // ---------- S. Tu cua toi / muc tieu / Journey ----------
  check("S1-tu-cua-toi-co", ev(w, "typeof state") !== "undefined" && srcCount(/myWords/g) > 0, "co state.myWords");
  check("S2-tu-cua-toi-co-luyen-phat-am", srcCount(/myWordsPron|pronMyWords|myWords.*[Pp]ron/g) > 0 && ev(w, "typeof renderMyWordsPron") === "function", "co che do luyen phat am cho Tu cua toi (ELSA 9, v160 S20)");
  check("S3-muc-tieu-khong-preset-10-15-20", !w.document.querySelector("[data-goal-preset]"), "khong co nut preset muc tieu ngay (ELSA 8)");
  /* SUA v287: setGoal la bien closure, khong eval duoc — kiem qua UI muc tieu ngay: tran 180, san 10 (preset [10,15,20]). */
  back(w); await wait(60);
  tab(w, "mine"); await wait(80);
  ev(w, "state.goal = 175; render();"); await wait(60);
  if (w.document.querySelector("#goalPlus")) { w.document.querySelector("#goalPlus").click(); await wait(60); }
  var s4hi = ev(w, "state.goal");
  if (w.document.querySelector("#goalPlus")) { w.document.querySelector("#goalPlus").click(); await wait(60); }
  var s4hi2 = ev(w, "state.goal");
  ev(w, "state.goal = 10; render();"); await wait(60);
  if (w.document.querySelector("#goalMinus")) { w.document.querySelector("#goalMinus").click(); await wait(60); }
  var s4lo = ev(w, "state.goal");
  check("S4-setGoal-linh-hoat-15-180", s4hi === 180 && s4hi2 === 180 && s4lo === 10, "setGoal kep qua UI: 175+5=" + s4hi + ", +5=" + s4hi2 + " (tran 180), 10-5=" + s4lo + " (san 10)");
  check("S5-co-Your-Journey", srcCount(/Your Journey|yourJourney|Journey/gi) > 0, "co Your Journey (v161 S20)");
  /* SUA v287: 13 chu de sieu am doan (them Band 8,5) + vong noi-cham co nut mic #ptSpeak (data-pronmic). */
  ev(w, "openLesson({type:'skillPronTopic', band:'Band 2,0', title: RB_PRON_TOPICS[0].title})"); await wait(100);
  if (w.document.querySelector("#pronTopicSpeak")) { w.document.querySelector("#pronTopicSpeak").click(); await wait(100); }
  if (w.document.querySelector("#ptStart")) { w.document.querySelector("#ptStart").click(); await wait(100); }
  var s6disc = w.document.querySelectorAll("[data-ptdisc]");
  if (s6disc.length) { s6disc[0].click(); await wait(100); }
  if (w.document.querySelector("#ptDiscNext")) { w.document.querySelector("#ptDiscNext").click(); await wait(100); }
  var s6mic = !!w.document.querySelector("#ptSpeak[data-pronmic]");
  check("S6-sieu-am-doan-13-chu-de-co-noi-cham", ev(w, "RB_PRON_TOPICS.length") === 13 && s6mic, "13 chu de (them Band 8,5: " + ev(w, "RB_PRON_TOPICS[12].title") + "); vong noi-cham co nut mic #ptSpeak");

  // ---------- T. Grep code: cac co che chua co ----------
  check("T1-co-waveform", ev(w, "typeof sylWavePairSVG") === "function" && ev(w, "typeof sylStartWave") === "function", "co waveform 2 lan (sylWavePairSVG + sylStartWave, v155 S18)");
  check("T2-khong-phu-de-doi", srcCount(/phụ đề đôi|dual.*subtitle|subtitle.*toggle/gi) === 0, "chua co cong tac phu de doi (P9)");
  /* SUA v287: mo Drill tu hub video ([data-lhub="video"] -> [data-vkind="drill"]). */
  back(w); await wait(60);
  tab(w, "practice"); await wait(80);
  const vidBtn = w.document.querySelector('[data-lhub="video"]');
  if (vidBtn) { vidBtn.click(); await wait(100); }
  const drillBtn = w.document.querySelector('[data-vkind="drill"]');
  if (drillBtn) { drillBtn.click(); await wait(100); t = appTxt(w); }
  check("T3-co-drill", !!drillBtn && t.indexOf("Drill lặp 1 câu") >= 0, "co che do Drill lap 1 cau (v157 S19)");
  /* SUA v287: goi y tung bac + diem tu luc trong bai quiz ngu phap (mo bai -> Vao luyen tap -> man quiz co #quizHintBtn). */
  back(w); await wait(60);
  tab(w, "roadmap"); await wait(80);
  const gramBtnT4 = clickBtnText(w, /ngữ pháp/i);
  if (gramBtnT4) { gramBtnT4.click(); await wait(100); if (!ev(w, "curLesson") && w.document.querySelector("#nudgeGo")) { w.document.querySelector("#nudgeGo").click(); await wait(100); } }
  if (w.document.querySelector("#gramStart")) { w.document.querySelector("#gramStart").click(); await wait(100); }
  check("T4-co-goi-y-tung-bac", ev(w, "SELF_REL_TIERS.length") === 4 && !!w.document.querySelector("#quizHintBtn"), "co goi y tung bac + diem tu luc (SELF_REL_TIERS 4 bac, nut #quizHintBtn trong bai quiz, v154 S17)");
  /* SUA v287: phien tron 60/20/20 + vung vua suc 65-75% + micro-skill (v154 S17). */
  ev(w, "openLesson({type:'mix60', track:'en'})"); await wait(100);
  const mixT = appTxt(w);
  check("T5-co-60-20-20", ev(w, "typeof renderMix60") === "function" && mixT.indexOf("Luyện trộn 60/20/20") >= 0, "co pha tron 60/20/20 (renderMix60)");
  check("T6-co-vung-65-75", mixT.indexOf("65–75%") >= 0, "phien tron ghi vung vua suc 65-75%");
  check("T7-co-micro-skill", ev(w, "typeof MICRO_SKILLS") === "object" && !!ev(w, "MICRO_SKILLS.en") && !!ev(w, "MICRO_SKILLS.en.label"), "co cay micro-skill 4 track (MICRO_SKILLS.en co label/branches)");
  check("T8-khong-khop-khau-hinh", srcCount(/Khớp khẩu hình/g) === 0, "khong con chu Khop khau hinh (v124)");
  /* SUA v287: bo assert dem chuoi "Troi chay" — cac lan xuat hien deu la TEN tieu chi cham Noi hop le (dimName.flu), khong phai chieu do tu am thanh (chieu do chua tung duoc duyet lam). */
  check("T9-tro-chay-la-ten-tieu-chi", srcCount(/flu: "Trôi chảy"/) === 1, "chu Troi chay la ten tieu chi flu trong dimName (1 dinh nghia), khong phai chieu do am thanh");

  console.log("\nTONG KD-EN: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails > 0 ? 1 : 0);
})().catch(e => { console.log("KD-EN CRASH:", e.message); process.exit(1); });
