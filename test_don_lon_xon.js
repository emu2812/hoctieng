// Test dot DON LON XON + RUT GON CHU (25/10/2026):
// tab Luyen tap 1 nut chinh + nhom thu gon + du 89 bo tu + go cau Nentang,
// tab Cua toi 1 nut chinh + 3 nhom, lo trinh chuong 2-13 mo buoc tu kho,
// nhan band/nhom nghe da sua, loi ngu phap da sua, kiem tra dau vao,
// huong dan chi hien lan dau, cache v3 (doi tu v2 o dot don code thua).
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok) { total++; if (!ok) { fails++; console.log("FAIL:", name); } else { console.log("PASS:", name); } }


function openAllLazy(w, tr) {
  /* v170 N3: ban do nap luoi — mo het than chuong/chang chua nap truoc khi dem.
     EN: bam nut [data-chapter] cua section chua [data-lazy-body];
     ZH: bam summary cua details[data-zhlazy]; TC/TP: bam nut [data-stage-node]
     cua section chua [data-lazy-stage]. Nap dong bo ngay khi bam. */
  var guard = 0;
  if (tr === "en") {
    while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
      var sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
      var btn = sec && sec.querySelector("[data-chapter]");
      if (!btn) break;
      btn.click();
    }
    /* (v304 S1) them lop 2: mo details [data-lazy-rest-en] moi co du buoc cua chuong. */
    var g2 = 0;
    while (w.document.querySelector("#app [data-lazy-rest-en]") && g2++ < 20) {
      var det = w.document.querySelector("#app [data-lazy-rest-en]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-lazy-rest-en")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else if (tr === "zh") {
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 10) {
      var det = w.document.querySelector("#app [data-zhlazy]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else {
    while (w.document.querySelector("#app [data-lazy-stage]") && guard++ < 10) {
      var sec2 = w.document.querySelector("#app [data-lazy-stage]").closest("section");
      var btn2 = sec2 && sec2.querySelector("[data-stage-node]");
      if (!btn2) break;
      btn2.click();
    }
  }
}

function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  // SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
  const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  w.__supabaseReady = Promise.resolve(null);
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return { w, html, sw: fs.readFileSync(path.join(DIR, "sw.js"), "utf8") };
}

async function main() {
  const { w, html, sw } = loadWindow();
  const doc = w.document;
  const app = doc.querySelector("#app");
  const prim = () => [...doc.querySelectorAll("#app .btn-primary")];

  // --- Source: khong dua tro lai tinh nang da go ---
  check("X1 index khong co btnMirror/vocabMirrorSlot", !html.includes("btnMirror") && !html.includes("vocabMirrorSlot"));
  check("X2 index khong co nut Toi khong biet", !html.includes("Tôi không biết"));
  /* Đợt dọn code thừa: CACHE_VERSION v2 -> v3 theo đúng quy tắc "đợt nào đổi file
   tĩnh thì đổi CACHE_VERSION"; phần còn lại của assert (không còn v1, vẫn xử lý
   push) giữ nguyên. BẢO TRÌ 27/10 (không đụng sw.js theo ràng buộc đợt): phiên
   bản đã lên hợp lệ qua các lần đẩy v8/v9/v10/v11 (live đã kiểm chứng v11) nên
   chốt kỳ vọng về v11 hiện tại; ý assert không đổi (đã tăng khỏi các bản cũ,
   vẫn xử lý push). Lưu ý 'ielts-cache-v11' chứa chuỗi con 'ielts-cache-v1' nên
   không dùng lại điều kiện !includes v1 cũ. */
  /* PHA 3 (27/10/2026): X3 doi v12 -> v13 — lech tu dot day v13 (cache live la
     ielts-cache-v13), khong phai do pha 3; sw.js khong doi trong pha 3. */
  /* DAY V15 (27/10/2026): X3 doi v13 -> v15 theo bump cache cho ban day v15 (sw.js ielts-cache-v15). */
  /* DOT V18 (28/10/2026): X3 doi v15 -> v18 theo bump cache cho ban day v18 (sw.js ielts-cache-v18). */
  /* DOT V19 (28/10/2026): X3 doi v18 -> v19 theo bump cache cho ban day sua loi (sw.js ielts-cache-v19). */
  /* DOT V20 (28/10/2026): X3 doi v19 -> v20 theo bump cache cho ban day 2 video ngu phap Viet (sw.js ielts-cache-v20). */
  /* DOT V21 (29/10/2026): X3 doi v20 -> v21 theo bump cache cho ban day tong hop (sw.js ielts-cache-v21). */
  /* DOT V22 (29/10/2026): X3 doi v21 -> v22 theo bump cache cho ban day dot 2 (sw.js ielts-cache-v22). */
  /* DOT V23 (30/10/2026): X3 doi v22 -> v23 theo bump cache cho ban day dot 3-9 (sw.js ielts-cache-v23). */
  /* DOT V24 (31/10/2026): X3 doi v23 -> v24 theo bump cache cho ban day dot 10-15 + giao dien (sw.js ielts-cache-v24). */
  /* DOT V25 (31/10/2026): X3 doi v24 -> v25 theo bump cache cho ban day dot 16-19 (sw.js ielts-cache-v25). */
  /* DOT V26 (31/10/2026): X3 doi v25 -> v26 theo bump cache cho ban day sua quen mat khau (sw.js ielts-cache-v26). */
  /* DOT V27 (01/11/2026): X3 doi v26 -> v27 theo bump cache cho ban day giao dien + lo trinh (sw.js ielts-cache-v27). */
  /* DOT V28 (01/11/2026): X3 doi v27 -> v28 theo bump cache cho ban day trang gioi thieu (sw.js ielts-cache-v28). */
  /* DOT V30 (01/11/2026): X3 doi v31 -> v32 theo bump cache cho ban day v32 (sw.js ielts-cache-v32). */
  /* DOT V35 (02/11/2026): X3 doi v33 -> v34 theo bump cache cho ban day v34 (sw.js ielts-cache-v35). */
  /* DOT V36 (02/11/2026): X3 doi v35 -> v36 theo bump cache cho ban day dot 14 (sw.js ielts-cache-v36). */
  /* DOT V37 (02/11/2026): X3 doi v36 -> v37 theo bump cache cho ban day label70 (sw.js ielts-cache-v37). */
  /* DOT V39 (02/11/2026): X3 doi v38 -> v39 theo bump cache cho ban mock TOEIC (sw.js ielts-cache-v39). */
  /* DOT V40 (02/11/2026): X3 doi v39 -> v40 theo bump cache cho ban bu Part TOEIC 450/600 dot (c1) (sw.js ielts-cache-v40). */
  /* DOT V41 (02/11/2026): X3 doi v40 -> v41 theo bump cache cho ban bu Part TOEIC 750/900 dot (c2) (sw.js ielts-cache-v41). */
  /* DOT V42 (02/11/2026): X3 doi v41 -> v42 theo bump cache cho ban bu tu vung TOPIK Cap 5 dot (d1) (sw.js ielts-cache-v42). */
/* DOT V45 (02/11/2026): X3 doi v44 -> v45 theo bump cache cho ban bu tu vung HSK cap 1-3 dot (e1) (sw.js ielts-cache-v45). */
/* DOT V120 (09/11/2026): X3 doi v59 -> v120 theo bump cache cho ban day v120 (sw.js ielts-cache-v168). */
  check("X3 sw.js CACHE_VERSION v300 (DOT V120 09/11: bump cache v59 -> v120; chuoi cu chi ghi lich su cac dot truoc), van xu ly push; SUA 13/12 v300: cache v299->v300; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", sw.includes('ielts-cache-v359') && !sw.includes("ielts-cache-v7") && !sw.includes("ielts-cache-v10") && sw.includes("push"));

  // --- Tab Luyen tap ---
  w.eval("go('practice')");
  check("P1a luyen tap dung 1 nut chinh", prim().length === 1);
  check("P1b nut chinh la Tiep theo nen luyen", prim().length === 1 && prim()[0].id === "practiceNextBtn" && prim()[0].textContent.trim() === "Tiếp theo nên luyện");
  check("P1c nut chinh co day noi", !!doc.querySelector("#practiceNextBtn") && typeof doc.querySelector("#practiceNextBtn").onclick === "function");
  /* SUA 13/12 v300 N4: cac nhom con trong cum Luyen tap bi park luc mo tab — mo het 6 cum (mo cum tra noi dung ve; dong cum khong park lai) roi dong lai het de P2b van thay 6 cum dong mac dinh. Luat 1-mo (v117b L4): mo cum sau dong cum truoc, chi cum mo cuoi (G6) con mo nen phai dong tay sau khi mo het. */
  function openAllClusters() { ["G1", "G2", "G3", "G4", "G5"] /* (v304 S2) G6 da bo */.forEach(function (g6) { var c = doc.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); }
  function closeAllClusters() { ["G1", "G2", "G3", "G4", "G5"] /* (v304 S2) G6 da bo */.forEach(function (g6) { var c = doc.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c) c.open = false; }); }
  openAllClusters(); closeAllClusters();
  const grpIds = ["practiceGrpVocab", "practiceGrpRead", "practiceGrpListen", "practiceGrpSpeak", "practiceGrpWrite", "practiceGrpGram", "practiceGrpTyping", "practiceGrpWeak", "practiceGrpClass", "practiceGrpBk", "practiceGrpExam", "practiceGrpSupport", "practiceGrpEntry", "u7PlayCardPractice", "gd23Practice"];
  check("P2a v117: 10 nhom cu con lai + 5 nhom G1-G5 (v304 S2: G6 da bo — AI chi con link #s2AiLink cuoi tab; #practiceGrpWeak da doi sang tab On tap #s2WeakRow, khong con o Luyen tap); 3 hop da tach/bo (Bk -> G2/G3/G4, gd23 -> G3/G4, Support T4 bo vi trung Ban do); nhom Entry (practiceGrpEntry) doi sang Lo trinh ca nhan theo funcsep F1 v300 — xem P2a2 (SUA 14/12 v300 vong 2)", ["practiceGrpVocab", "practiceGrpRead", "practiceGrpListen", "practiceGrpSpeak", "practiceGrpWrite", "practiceGrpGram", "practiceGrpTyping", "practiceGrpClass", "practiceGrpExam", "u7PlayCardPractice"].every(id => !!doc.querySelector("#" + id)) && [1,2,3,4,5].every(i => !!doc.querySelector("#practiceG" + i)) && !doc.querySelector("#practiceGrpBk") && !doc.querySelector("#practiceGrpSupport") && !doc.querySelector("#gd23Practice") && !doc.querySelector("#practiceGrpEntry") && !doc.querySelector("#practiceGrpWeak") && !!doc.querySelector("#s2AiLink"));
  check("P2b moi nhom la details dong mac dinh, tru the giai tri la section luon mo; v117b: ca 5 nhom G1-G5 deu dong mac dinh (v304 S2: G6 da bo; #practiceGrpWeak da doi sang tab On tap) (khong tu mo nhom chua bai tiep theo) (SUA 13/12 v300 N4: nhom con chi hien sau khi mo cum cha — da mo + dong lai het cum o tren truoc khi kiem, trang thai dong cua nhom con/cum khong doi) (SUA 14/12 v300 vong 2: practiceGrpEntry doi sang Lo trinh ca nhan theo funcsep F1, khong con trong danh sach nay)", ["practiceGrpVocab", "practiceGrpRead", "practiceGrpListen", "practiceGrpSpeak", "practiceGrpWrite", "practiceGrpGram", "practiceGrpTyping", "practiceGrpClass", "practiceGrpExam"].every(id => { const el = doc.querySelector("#" + id); return el && el.tagName === "DETAILS" && !el.hasAttribute("open"); }) && doc.querySelector("#u7PlayCardPractice").tagName === "SECTION" && [1,2,3,4,5].every(i => !doc.querySelector("#practiceG" + i).hasAttribute("open")));
  const vocabBtns = [...doc.querySelectorAll("[data-vocabset]")];
  /* PHA 3: 95 -> 131 nut (them 36 bo tu vung that, probe: 131 bo/2626 the). */
  /* SUA 29/10 (spec 4): 131 -> 143 nut (131 bo cu + 12 bo collocation/phrasal moi). */
  check("SUA 01/01 v335: 574->575 do +1 bo moi Octanove; P3a danh sach bo tu du 574 nut (SUA 19/12 v308: 423->574 do Đợt A +151 bộ từ lõi EN; 143 + 20 bo dot mo rong + 6 bo dot expand2 + 3 bo dot expand3 + 8 bo dot expand4 + 10 bo dot expand5 30/10 + 10 bo dot expand6 30/10 + 10 bo dot expand7 30/10 + 10 bo dot expand8 30/10 + 10 bo dot expand9 30/10 + 10 bo dot expand10 30/10 + 10 bo dot expand11 30/10 + 10 bo dot expand12 31/10 + 43 bo dot expand13 31/10 + 20 bo dot 14 02/11 + 6 bo Band 0 v213 17/11 + 48 bo Band 8,5 v225 20/11 + 44 bo Band 8,5 v276 03/12 + 1 bo so dem v280 + 1 bo phu 422 v303 L-08); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280)", vocabBtns.length === 575);
  check("P3b co bo chu cai 69 va 8 bo moi 81-88", [69, 81, 82, 83, 84, 85, 86, 87, 88].every(i => !!doc.querySelector('[data-vocabset="' + i + '"]')));
  const greet = doc.querySelector("#practiceGrpListen");
  check("P4a nhom chao hoi co dung 3 muc", greet && ["Chào hỏi buổi sáng", "Giới thiệu tên", "Tạm biệt"].every(t => greet.innerHTML.includes(t)));
  const sec1 = [...doc.querySelectorAll("#practiceGrpListen details")].find(d => (d.querySelector("summary") || {}).textContent.includes("Section 1"));
  check("P4b Section 1 khong con 3 muc chao hoi", !sec1 || !["Chào hỏi buổi sáng", "Giới thiệu tên", "Tạm biệt"].some(t => sec1.innerHTML.includes(t)));
  check("P4c RB_LISTEN_LABELS dung khoa 96, 97, 107", JSON.stringify(Object.keys(w.eval("RB_LISTEN_LABELS")).map(Number).sort((a, b) => a - b)) === "[96,97,107]");
  check("P6a (DOI 30/10: tro chuyen doi sang trang rieng) Luyen tap chi con nut sang trang Giao tiep ban dia, khong con nut tro chuyen tai cho",
    !!doc.querySelector("#speakToNative") && !doc.querySelector('[data-chat="type"]') && !doc.querySelector('[data-chat="voice"]'));
  var nd = w.eval("(function(){var d=document.createElement('div');viewNative(d);return d;})()"); // DOI 30/10: kiem tra trang rieng tren phan tu roi, khong roi tab Luyen tap (giu nguyen trang thai huong dan cho P7)
  check("P6a2 trang Giao tiep ban dia co 2 nut tro chuyen, chip Chi VIP ke ben, deu nut thuong (SUA 05/12 v284: 'Dang mo'->'Chi VIP' v284-04; v170 V10: 'Dang mo' ra chip rieng ke nut, khong con trong chu nut)",
    !!nd.querySelector('[data-chat="type"]') && nd.querySelector('[data-chat="type"]').parentElement.textContent.includes("Chỉ VIP") && !nd.querySelector('[data-chat="type"]').classList.contains("btn-primary")
    && !!nd.querySelector('[data-chat="voice"]') && nd.querySelector('[data-chat="voice"]').parentElement.textContent.includes("Chỉ VIP") && !nd.querySelector('[data-chat="voice"]').classList.contains("btn-primary"));
  check("P7a huong dan luyen tap hien lan dau", !!doc.querySelector('[data-guide="practiceIntro"]'));
  w.eval("go('practice')");
  check("P7b huong dan luyen tap an lan thu hai", !doc.querySelector('[data-guide="practiceIntro"]'));
  /* (v304 S2) P2a3 dat sau P7a/P7b: sang tab On tap se lam mat huong dan practiceIntro hien lan dau o tren. */
  check("P2a3 (v304 S2) 'Ôn điểm yếu' nay o tab Ôn tập #s2WeakRow (không còn ở Luyện tập)", (() => { w.eval("go('review')"); const ok = !!doc.querySelector("#s2WeakRow") && doc.querySelector("#s2WeakRow").textContent.includes("Ôn điểm yếu"); w.eval("go('practice')"); openAllClusters(); return ok; })());
  openAllClusters(); /* SUA 13/12 v300 N4: go('practice') o P7b render lai tab, cum lai bi park — mo lai truoc khi doc #practiceGrpRead. */
  check("P8 tieu de nhom ghi tiep theo", (doc.querySelector("#practiceGrpRead summary") || {}).textContent.includes("tiếp theo:"));
  /* SUA 14/12 v300 vong 2 (funcsep F1): kiem tra dau vao doi khoi Luyen tap sang Lo trinh ca nhan — nut #myPathEntryBtn mo dung entryPlace; do that /tmp/probe_pins2_p2.js. Dat sau P7a/P7b vi go('practice') lan 2 se an huong dan practiceIntro lan dau. Sau do quay lai Luyen tap + mo lai cum cho muc T. */
  w.eval("go('roadmap')"); /* (v304 S1) mypath da gop vao roadmap; nut kiem tra dau vao nay la #mapEntryBtn */
  check("P2a2 v300 F1: kiem tra dau vao chi o Lo trinh ca nhan (#mapEntryBtn mo entryPlace), khong con o Luyen tap", !!doc.querySelector("#mapEntryBtn") && (function () { doc.querySelector("#mapEntryBtn").click(); return w.eval("curLesson && curLesson.type") === "entryPlace"; })());
  w.eval("go('practice')"); openAllClusters();

  // --- Go cau: che do Nentang ---
  /* PHA 3: nentang 18 -> 55 bo (SUA 07/12 v286: 42->55 do 4b them 13 bo go cau; go cau tong 131 bo = nentang 55 + coban 14 + nangcao 62, probe). */
  check("T1 typingSets nentang co 55 bo (pha 3) (SUA 07/12 v286: 42->55 do 4b them 13 bo go cau)", w.eval("typingSets('nentang').length") === 55);
  check("T2 typingSets coban toan level 5.", w.eval("typingSets('coban')").every(s => (s.level || "").includes("5,") || (s.level || "").includes("5.")));
  check("T3 typingSets nangcao toan level 6./7.", w.eval("typingSets('nangcao')").every(s => (s.level || "").includes("6,") || (s.level || "").includes("7,") || (s.level || "").includes("6.") || (s.level || "").includes("7.")));
  const nentangBtn = doc.querySelector('[data-typingmode="nentang"]');
  check("T4 co chip Nentang trong tab Luyen tap", !!nentangBtn);
  if (nentangBtn) {
    nentangBtn.click();
    // Dot sua 7 diem Duolingo: bam tu tab Luyen tap vao thang bai (bo ke tiep chua xong), khong mo picker.
    check("T5 go cau tu tab Luyen tap vao thang bai, khong mo picker", !!w.eval("curLesson") && w.eval("curLesson.type") === "skillTyping" && w.eval("curLesson.setIdx") >= 0 && !!doc.querySelector("#tpTheoryGo") && !doc.querySelector("[data-tset]"));
    // Picker chi con khi chu dong: dat co pick roi render lai.
    w.eval("curLesson.setIdx = undefined; curLesson.pick = true; render();");
    const tsets = [...doc.querySelectorAll("[data-tset]")];
    check("T6 picker (khi chu dong chon bo khac) co 55 bo + nut chinh Go tiep bo ke tiep (pha 3) (SUA 07/12 v286: 42->55 do 4b them 13 bo go cau)", tsets.length === 55 && !!doc.querySelector("#tpNextSet") && doc.querySelector("#tpNextSet").textContent.includes("Gõ tiếp bộ kế tiếp"));
    check("T7 picker co du 3 chip che do", !!doc.querySelector('[data-tmode="nentang"]') && !!doc.querySelector('[data-tmode="coban"]') && !!doc.querySelector('[data-tmode="nangcao"]'));
    const first = doc.querySelector("[data-tset]");
    check("T8 nut bo dau tien trong DOM la bo dau tien cua che do", !!first && first.textContent.includes(w.eval("typingSets('nentang')[0].title")));
  }

  // --- Mo bo tu tu do tu tab Luyen tap (khong chip Chuong 1 sai) ---
  w.eval("go('practice')");
  openAllClusters(); /* SUA 13/12 v300 N4: go('practice') render lai tab, cum lai bi park — mo lai truoc khi tim nut bo tu. */
  const v69 = doc.querySelector('[data-vocabset="69"]');
  check("F1 co nut mo bo chu cai 69", !!v69);
  if (v69) {
    v69.click();
    const cl = w.eval("curLesson");
    check("F2 mo bo 69 khong kem step chuong 1", !!cl && cl.type === "vocab" && cl.setIdx === 69 && !cl.step);
    check("F3 header bai tu do khong co chip Chuong 1 Buoc", !app.innerHTML.includes("Chương 1 · Bước"));
    check("F4 (v120) the tu do: KHONG con tieu de 'Bộ từ vựng' (tieu de bai da bo) — dau the la thanh tien do + nut dong", !app.innerHTML.includes("Bộ từ vựng") && !!w.document.querySelector(".vk-progress") && !!w.document.querySelector("#vkCloseBtn"));
  }

  // --- Kiem tra dau vao ---
  w.eval("go('practice')");
  check("E0 kho trial 16 cau, zeroTest 6 cau", w.eval("__TEST_CONTENT.trial.length") === 16 && w.eval("__TEST_CONTENT.zeroTest.length") === 6);
  const ez = doc.querySelector('[data-entrycheck="zero"]');
  if (ez) {
    ez.click();
    const cl = w.eval("curLesson");
    check("E1a mo kiem tra Band 0: 6 cau, cau 1 hien ra", !!cl && cl.type === "entryCheck" && cl.part === "zero" && app.innerHTML.includes("Câu 1/6"));
  }
  w.eval("go('practice')");
  const et = doc.querySelector('[data-entrycheck="trial"]');
  if (et) {
    et.click();
    const cl = w.eval("curLesson");
    check("E1b mo kiem tra Band 5,0-7,5+: 16 cau, cau 1 hien ra", !!cl && cl.type === "entryCheck" && cl.part === "trial" && app.innerHTML.includes("Câu 1/16"));
  }

  // --- Tab Cua toi ---
  w.eval("go('mine')");
  check("M1a cua toi co dung 1 nut chinh Hoc tiep (SUA 13/12 v300 N6: Ho so gom lai 3 khoi, khoi dau #mineGrpNext mo san co 1 nut chinh 'Hoc tiep viec hom nay →' #mineNextLink — truoc day 0 nut chinh vi Hoc tiep chi la link)", prim().length === 1 && prim()[0].id === "mineNextLink" && prim()[0].textContent.trim() === "Học tiếp việc hôm nay →");
  check("M1b cua toi khong con #mineNextBtn, co link mineNextLink (v267 WD D-03)", !doc.querySelector("#mineNextBtn") && !!doc.querySelector("#mineNextLink"));
  check("M2a Ho so hoc tap du 2 nhom chinh: Hoc tiep (#mineGrpNext) / Lich su & moc (#mineGrpHistory) (v313: #mineGrpAccount cu da mat, Tai khoan & cai dat tach sang man rieng)", !!doc.querySelector("#mineGrpNext") && !!doc.querySelector("#mineGrpHistory") && !doc.querySelector("#mineGrpAccount"));
  check("M2b v267 WD S-08 (SUA 13/12 v300 N6): Hoc tiep MO mac dinh, Lich su & moc DONG (v313: man Hoc tap)", (function () { const el = doc.querySelector("#mineGrpNext"); return el && el.tagName === "DETAILS" && el.hasAttribute("open"); })() && (function () { const el = doc.querySelector("#mineGrpHistory"); return el && el.tagName === "DETAILS" && !el.hasAttribute("open"); })());
  check("M3a huong dan cua toi khong con hien (v267 WD D-08: bo mineIntroCard, thanh link mineGuideLink Xem huong dan)", !doc.querySelector('[data-guide="mineIntro"]') && !!doc.querySelector("#mineGuideLink"));
  w.eval("go('mine')");
  check("M3b huong dan cua toi an lan thu hai", !doc.querySelector('[data-guide="mineIntro"]'));
  w.eval("go('mineSettings')"); // v313: AI + tai khoan o man Cai dat & tai khoan
  check("M2a2 man Cai dat co tieu de 'Cài đặt & tài khoản' + the Tai khoan", doc.querySelector("#app").textContent.includes("Cài đặt & tài khoản") && !!doc.querySelector("#accEmail"));
  check("M2c AI Coach o man Cai dat, thu gon (v313: AI gop vao 1 details '🤖 AI — Gia sư AI' o man Cai dat, dong mac dinh)", (() => { const acc = doc.querySelector("#app"); if (!acc) return false; const det = [...acc.querySelectorAll("details")].find(d => d.textContent.includes("AI Coach")); return !!det && !det.hasAttribute("open") && acc.textContent.includes("AI Coach"); })());
  check("M2d Gia su AI o man Cai dat, thu gon (v304 S4: AI chi con 1 cua duy nhat la tab Hoi thoai AI — 'Trò chuyện với AI' khong con hang rieng trong Tai khoan)", (() => { const acc = doc.querySelector("#app"); if (!acc) return false; const det = [...acc.querySelectorAll("details")].find(d => d.textContent.includes("Gia sư AI")); return !!det && !det.hasAttribute("open") && !acc.textContent.includes("Trò chuyện với AI"); })());
  check("M4 nut Dang nhap la nut chinh (man Cai dat) (SUA W1-D SETTINGS-02b: #accLogin them btn-primary — dao nguoc pin cu 'ha xuong nut thuong' thoi v304)", !!doc.querySelector("#accLogin") && doc.querySelector("#accLogin").classList.contains("btn-primary"));

  // --- Tab Lo trinh: chuong 2-13 ---
  w.eval("go('roadmap')");
  openAllLazy(w, "en"); /* v170 N3: than chuong nap luoi */
  check("R1a lo trinh dung 1 nut chinh (v267 WB S6: bo #mapCh1, chi con #mapNextGo Hoc tiep)", prim().length === 1);
  check("R1b 1 nut chinh la Hoc tiep (#mapNextGo)", prim().length === 1 && prim()[0].id === "mapNextGo" && prim()[0].textContent.trim() === "Học tiếp →");
  const bands = ["Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5", "Band 4,0", "Band 4,5", "Band 5,0", "Band 5,5", "Band 6,0", "Band 6,5", "Band 7,0", "Band 7,5+"];
  check("R2a 12 chuong sau deu co danh sach buoc va nut Mo chuong nay", bands.every(b => !!doc.querySelector('[data-ch-steps="' + b + '"]') && !!doc.querySelector('[data-chopen="' + b + '"]')));
  /* P0-7: drills 5,5 doi het ve 5,0 nen 5,5 thieu dung Luyen viet (ton dong giai doan 2: bo sung drills paraphrase+ moi cho 5,5); 6,0 van du. */
  check("R2b chuong 6,0 khong co dong Chua co buoc; chuong 5,5 NAY DA CO Luyen viet (SUA 30/10: +4 drills 5,5 — day la TIEN BO, khong phai loi)", (() => { const s55 = doc.querySelector('[data-ch="Band 5,5"]'); const s60 = doc.querySelector('[data-ch="Band 6,0"]'); return s55 && !s55.innerHTML.includes("Chưa có bước: Luyện viết") && s60 && !s60.innerHTML.includes("Chưa có bước"); })());
  check("R2c chuong 2,0 ghi thieu dung 4 loai", (() => { const sec = doc.querySelector('[data-ch="Band 2,0"]'); return sec && ["Nghe dài", "Nhập vai", "Viết", "Luyện viết"].every(t => sec.innerHTML.includes(t)); })());
  /* PHA 3 (ban do 788 -> 1122 buoc, probe test_phase3_counts): 2,0: 36 -> 70;
     5,5: 101 -> 123; 7,5+: 64 -> 86; tong 788 -> 1122; chip 2,0: 36 -> 70 buoc.
     P0 (28/10/2026): 2,0: 70 -> 74 (pron + typing ve thap); 5,5: 123 -> 109
     (drills ra, typing ra, viet + vocab vao); 7,5+: 86 -> 87 (pron); tong 1122 -> 1134. */
  /* ROADMAP (28/10/2026): 2,0: 74 -> 75 (+1 on xen ke); 5,5: 109 -> 115
     (+1 on xen ke +2 viet +1 rut gon +1 mediation +1 nghe nhanh);
     7,5+: 87 -> 83 (-6 go cau -1 tram #33 +1 on xen ke +1 mediation +1 nghe nhanh);
     tong 1134 -> 1139. */
  check("R3a chuong 2,0 co 111 buoc (SUA 19/12 v308: 95->111 do Đợt A +16 buoc; SUA 04/12 v280: 94->95 do +1 bo so dem Band 2,0; SUA 29/11 v267 WB S7: gram2 doi xuong chuong 2, 93->94; SUA 29/11 v266: +1 buoc, 92->93; SUA 31/10 dot expand18: 78 + 5 Nghe dai + 5 Viet + 3 Noi; SUA 15/11 v193: +1 tram ngu phap 2,0)", doc.querySelectorAll('[data-rstep^="Band 2,0:"]').length === 111);
  /* SUA 28/10 (dot trung T-V5): 5,5: 115 -> 112 (bo 3 buoc Noi la speaking Roleplay, da co buoc Nhap vai rieng). */
  /* SUA 29/10 (spec 4): chuong 5,5 112 -> 117 buoc (+5 bo moi band 5,5). */
  check("R3b chuong 5,5 co 221 buoc (SUA 19/12 v308: 159->221 do Đợt A +62 buoc; SUA 05/12 v282: 157->159 do +2 bo S1 Band 5,5; SUA 04/12 v279: 156->157 do +4 thu Task 1 GT; SUA 28/11 v265: +1 buoc labelling; SUA 30/10: 117 + 21 buoc moi theo band; SUA 31/10 dot expand18: +2 Nghe dai; SUA 15/11 v193: +3 tram ngu phap 5,5; SUA 16/11 v203: +3 muc EN trang trong/than mat 5,5; SUA 28/11 v266 W1: +6 buoc (Doc/Noi/Viet moi); SUA 29/11 v266 W6: +3 muc van hoa, 153->156)", doc.querySelectorAll('[data-rstep^="Band 5,5:"]').length === 221);
  check("R3c chuong 7,5+ co 102 buoc (SUA 05/12 v284: 100->102 do +2 buoc Band 7,5+ (+2 bo Nghe S4 idx 156,161); SUA 04/12 v279: 99->100 do +4 thu Task 1 GT; ROADMAP: P0 87 - 4; SUA 31/10 dot expand18: +5 Nghe dai + 3 Viet + 2 Noi; SUA 31/10 dot expand19: +5 Noi; SUA 15/11 v193: +1 tram ngu phap 7,5+)", doc.querySelectorAll('[data-rstep^="Band 7,5+:"]').length === 102);
  /* SUA 28/10 (dot trung T-V5): tong 1139 -> 1127 (bo 12 buoc Noi la speaking Roleplay). */
  /* SUA 29/10 (spec 4): tong buoc 1127 -> 1139 (+12 bo moi). */
  check("R3d tong buoc chuong 2-13 la 1805 (SUA 23/12 v315 F5b P2-S2-08: 1803->1805 do 2 muc ngu phap EN chuyen Band 8,5 -> Band 6,5; SUA 19/12 v308: 1652->1803 do Đợt A +151 buoc (tong buoc EN 1773->2014 tru Band 0 51 va Band 8,5 160); SUA 15/12 v303 L-09/L-10: 1651->1652 do +1 buoc on xen ke (reviewMid) o Band 7,0 (rbChSteps Band 7,0: 279->280); SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), 1648->1651; SUA 07/12 v286: 1647->1648 do 4b them 1 buoc; SUA 05/12 v284: 1624->1635 do +11 buoc (6,0 +2, 6,5 +2, 7,0 +5, 7,5+ +2); SUA 05/12 v282: 1614->1624 do +10 bo LP moi: 2 diagram Section 4 + 8 Section 1; SUA 04/12 v280: 1613->1614 do +1 bo so dem Band 2,0; SUA 04/12 v279: 1609->1613 do +4 thu Task 1 GT; SUA 29/11 v268 V5: 1607->1609 (+1 buoc chuong 6,5 + 1 buoc chuong 7,0); SUA 29/11 v267 WB S7: gram2 ve Band 2,0, 1606->1607; SUA 28/11 v265: +6 buoc labelling; SUA 31/10 dot expand15: 1359 + 18 bai Doc band 2,0-4,5; SUA 31/10 dot expand18: +112 buoc; SUA 31/10 dot expand19: +5 buoc Noi 7,5+; SUA 02/11 dot 14: +24 buoc Band 5,0; SUA 15/11 v193: +23 tram ngu phap EN; SUA 16/11 v203: +14 muc EN trang trong/than mat; SUA 17/11 v213: +1 tram ngu phap Band 5,0; SUA 28/11 v266 W1: +29 buoc; SUA 29/11 v266 W6: +12 muc van hoa, 1594->1606); SUA 06/12 v285: +12 buoc van hoa v285-012", w.eval("rbChSteps('Band 2,0').length + rbChSteps('Band 2,5').length + rbChSteps('Band 3,0').length + rbChSteps('Band 3,5').length + rbChSteps('Band 4,0').length + rbChSteps('Band 4,5').length + rbChSteps('Band 5,0').length + rbChSteps('Band 5,5').length + rbChSteps('Band 6,0').length + rbChSteps('Band 6,5').length + rbChSteps('Band 7,0').length + rbChSteps('Band 7,5+').length") === 1805);
  check("R4a chip chuong 2,0 ghi Chua toi 0/112 buoc = tong muc bam duoc (111 buoc + 1 ruong); cong da xong 0/108 buoc hoc van con trong than chuong (SUA 19/12 v308: 96->112 buoc, 92->108 cong do Đợt A Band 2,0 95->111 buoc; v170 V14: chip dung tu trang thai, bo 'Da mo'; bo cum 'buoc tinh cong'; SUA 29/11 v267 WB S7: buoc 93 -> 94, cong 90 -> 91; SUA 04/12 v280: buoc 94->95, cong 91->92 (+1 bo so dem Band 2,0); SUA 29/11 v266: buoc 92 -> 93, cong 89 -> 90; SUA 15/11 v193: buoc 91 -> 92, cong 88 -> 89)", (() => { const sec = doc.querySelector('[data-ch="Band 2,0"]'); return sec && sec.innerHTML.includes("Chưa tới · 0/112 bước") && sec.innerHTML.includes("đã xong 0/108 bước học"); })());
  check("R6 du 18 the ghi chu lo trinh + 18 so tay chang, khong co chu NaN lac trong the chuong (SUA 23/12 v315 F5b P2-S2-13: 14->18 do +4 chang dem/nang cao; SUA 20/11 v225: +1 chuong Band 8,5 moi)", doc.querySelectorAll(".u7RoadNote").length === 18 && doc.querySelectorAll(".clGuidebook").length === 18 && ![...doc.querySelectorAll(".chapter-row")].some(s => s.textContent.includes("NaN")));
  const chOpen = doc.querySelector('[data-chopen="Band 2,0"]');
  if (chOpen) {
    chOpen.click();
    const cl = w.eval("curLesson");
    check("R5a bam Mo chuong nay (2,0) mo duoc bai hoc", !!cl && cl.type === "vocab" && !app.innerHTML.includes("Thế giới cấp độ: 13 chương còn lại"));
  }
  w.eval("go('roadmap')");
  openAllLazy(w, "en"); /* v170 N3: buoc Band 5,5 o than chuong nap luoi */
  const rstep = doc.querySelector('[data-rstep="Band 5,5:0"]');
  if (rstep) {
    rstep.click();
    check("R5b bam buoc lo trinh mo duoc bai hoc", !!w.eval("curLesson") && !app.innerHTML.includes("Thế giới cấp độ: 13 chương còn lại"));
  }

  // --- Du lieu: nhan band + loi ngu phap ---
  /* SUA 28/10 (P2: nhan band dung dau phay): gia tri band doi sang dau phay. */
  check("D1a 8 bo tu dau da gan band dung (SUA 02/11 dot label70: bo 5 xuong 6,5)", w.eval("__TEST_CONTENT.vocab[0].band") === "Band 6,5" && w.eval("__TEST_CONTENT.vocab[1].band") === "Band 7,0" && w.eval("__TEST_CONTENT.vocab[3].band") === "Band 6,5" && w.eval("__TEST_CONTENT.vocab[5].band") === "Band 6,5" && w.eval("__TEST_CONTENT.vocab[7].band") === "Band 7,5+" && w.eval("__TEST_CONTENT.vocab[9].band") === "Band 7,0" && w.eval("__TEST_CONTENT.vocab[11].band") === "Band 6,5" && w.eval("__TEST_CONTENT.vocab[19].band") === "Band 7,0");
  check("D1b bo lop hoc cu nay o bo phu 422 (SUA 15/12 v303 L-08: bo 24 doi thanh bo chao hoi, bo cu doi thanh bo phu 422 giu nguyen topic/theme)", w.eval("__TEST_CONTENT.vocab[422].topic") === "Từ vựng lớp học đầu tiên (bổ trợ)" && (w.eval("__TEST_CONTENT.vocab[422].theme") || "").includes("First Classroom Words"));
  check("D2a tram 1 cau 4 va 5 khac nhau", w.eval("__TEST_CONTENT.grammar[0].quiz[4].q") !== w.eval("__TEST_CONTENT.grammar[0].quiz[5].q"));
  check("D2b tram 62 cau 9 khac tram 50 cau 0", w.eval("__TEST_CONTENT.grammar[61].quiz[9].q") !== w.eval("__TEST_CONTENT.grammar[49].quiz[0].q"));
  check("D2c 4 tram du stem da viet lai", w.eval("__TEST_CONTENT.grammar[3].quiz[6].q") === "This book ___ into many languages." && w.eval("__TEST_CONTENT.grammar[5].quiz[6].q") === "___ she was tired, she finished the report." && w.eval("__TEST_CONTENT.grammar[7].quiz[5].q") === "If the sun shines tomorrow, we ___ to the beach." && w.eval("__TEST_CONTENT.grammar[15].quiz[9].q") === "The factory closed last year. ___, hundreds of workers lost their jobs.");
  check("D2d 2 vi du chep nguyen van da viet lai (SUA 29/11 v268 L2: laboratory trung bo 7 nen bo 77 doi thanh research centre; SUA 02/12 v274: cough don ve bo 106, bo 66 khong con cough)", w.eval("__TEST_CONTENT.vocab[106].cards").find(c => c.w === "cough").ex === "He has a bad cough." && !w.eval("__TEST_CONTENT.vocab[66].cards").some(c => c.w === "cough") && w.eval("__TEST_CONTENT.vocab[77].cards").find(c => c.w === "research centre").ex === "She works at a research centre in Hanoi." && !w.eval("__TEST_CONTENT.vocab[77].cards").some(c => c.w === "laboratory"));
  /* PHA 3: vocab 95 -> 131 bo, ngu phap 64 -> 94 tram, 614 -> 854 cau (probe). */
  /* ROADMAP (28/10/2026): ngu phap 94/854 -> 99/894 (4 ho tu + 1 rut gon, moi tram 8 cau). */
  /* SUA 29/10 (spec 4): tong bo tu 131 -> 143 (ngu phap giu nguyen). */
  check("SUA 01/01 v335: 574->575 do +1 bo moi Octanove; D3 tong bo tu 574 (SUA 19/12 v308: 423->574 do Đợt A +151 bộ từ lõi EN; 143 + 20 dot mo rong + 6 dot expand2 + 3 dot expand3 + 8 bo dot expand4 + 10 bo dot expand5 + 10 bo dot expand6 + 10 bo dot expand7 + 10 bo dot expand8 + 10 bo dot expand9 + 10 bo dot expand10 + 10 bo dot expand11 + 10 bo dot expand12 + 43 bo dot expand13 + 20 bo dot 14 + 6 bo Band 0 v213 + 48 bo Band 8,5 v225 + 44 bo Band 8,5 v276 + 1 bo so dem v280 + 1 bo phu 422 v303 L-08), ngu phap 161 tram/1386 cau (SUA 20/11 v225: +12 tram/+120 cau EN C2 moi; SUA 31/10 dot expand15: +2 tram Band 0; SUA 15/11 v193: +23 tram; SUA 17/11 v213: +1 tram/+6 cau); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280)", w.eval("__TEST_CONTENT.vocab.length") === 575 && w.eval("__TEST_CONTENT.grammar.length") === 161 && w.eval("__TEST_CONTENT.grammar.reduce((a,g)=>a+g.quiz.length,0)") === 1386 /* SUA 20/11 v225: 329->377, 149->161, 1266->1386; SUA v213: 148->149, 1260->1266 */);

  console.log("TOTAL " + total + " PASS " + (total - fails) + " FAIL " + fails);
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.error("ERROR", e); process.exit(2); });