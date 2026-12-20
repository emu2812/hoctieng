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

function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  w.__supabaseReady = Promise.resolve(null);
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  try { var __lg = w.document.querySelector("#landGuest"); if (__lg) __lg.click(); var __le = w.document.querySelector("#landEn"); if (__le) __le.click(); } catch (e) {}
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
  check("X3 sw.js CACHE_VERSION v59 (SUA 04/11 dot v59: bump cache v58 -> v59; SUA 04/11 dot v58: bump cache v57 -> v58; SUA 04/11 dot v57: bump cache v56 -> v57; SUA 04/11 dot v56: bump cache v55 -> v56; SUA 04/11 dot v55: bump cache v54 -> v55; SUA 04/11 dot v54: bump cache v53 -> v54; SUA 03/11 dot dan-xen v47: bump cache v46 -> v47; SUA 03/11 dot Parroto: bump cache v47 -> v48; SUA 03/11 dot do hoa Parroto 4: bump cache v48 -> v49; SUA dot game 03/11: bump cache v49 -> v50; SUA dot link game ngoai 03/11: bump cache v50 -> v51; SUA dot video 03/11: bump cache v51 -> v52; SUA 04/11 dot v53: bump cache v52 -> v53; tang qua v8/v9/v10/v11/v12/v13/v14/v15/v16/v17/v18/v19/v20/v21/v22/v23/v24/v25/v26/v27/v28/v29/v30/v31/v32/v33/v34/v35/v36/v37/v38/v39/v40/v41/v42/v43/v44 o cac dot day), van xu ly push", sw.includes('ielts-cache-v59') && !sw.includes("ielts-cache-v7") && !sw.includes("ielts-cache-v10") && sw.includes("push"));

  // --- Tab Luyen tap ---
  w.eval("go('practice')");
  check("P1a luyen tap dung 1 nut chinh", prim().length === 1);
  check("P1b nut chinh la Tiep theo nen luyen", prim().length === 1 && prim()[0].id === "practiceNextBtn" && prim()[0].textContent.trim() === "Tiếp theo nên luyện");
  check("P1c nut chinh co day noi", !!doc.querySelector("#practiceNextBtn") && typeof doc.querySelector("#practiceNextBtn").onclick === "function");
  const grpIds = ["practiceGrpVocab", "practiceGrpRead", "practiceGrpListen", "practiceGrpSpeak", "practiceGrpWrite", "practiceGrpGram", "practiceGrpTyping", "practiceGrpWeak", "practiceGrpClass", "practiceGrpBk", "practiceGrpExam", "practiceGrpSupport", "practiceGrpEntry", "u7PlayCardPractice", "gd23Practice"];
  check("P2a v113 G1: 12 nhom cu con lai + 10 cum K0-K9; 3 hop da tach/bo (Bk -> K2/K4/K6/K7, gd23 -> K3/K5/K7, Support T4 bo vi trung Ban do)", ["practiceGrpVocab", "practiceGrpRead", "practiceGrpListen", "practiceGrpSpeak", "practiceGrpWrite", "practiceGrpGram", "practiceGrpTyping", "practiceGrpWeak", "practiceGrpClass", "practiceGrpExam", "practiceGrpEntry", "u7PlayCardPractice"].every(id => !!doc.querySelector("#" + id)) && [0,1,2,3,4,5,6,7,8,9].every(i => !!doc.querySelector("#practiceK" + i)) && !doc.querySelector("#practiceGrpBk") && !doc.querySelector("#practiceGrpSupport") && !doc.querySelector("#gd23Practice"));
  check("P2b moi nhom la details dong mac dinh, tru the giai tri la section luon mo; chi K1 mo mac dinh (v113 G1: 1 cum mo)", ["practiceGrpVocab", "practiceGrpRead", "practiceGrpListen", "practiceGrpSpeak", "practiceGrpWrite", "practiceGrpGram", "practiceGrpTyping", "practiceGrpWeak", "practiceGrpClass", "practiceGrpExam", "practiceGrpEntry"].every(id => { const el = doc.querySelector("#" + id); return el && el.tagName === "DETAILS" && !el.hasAttribute("open"); }) && doc.querySelector("#u7PlayCardPractice").tagName === "SECTION" && doc.querySelector("#practiceK1").hasAttribute("open") && [0,2,3,4,5,6,7,8,9].every(i => !doc.querySelector("#practiceK" + i).hasAttribute("open")));
  const vocabBtns = [...doc.querySelectorAll("[data-vocabset]")];
  /* PHA 3: 95 -> 131 nut (them 36 bo tu vung that, probe: 131 bo/2626 the). */
  /* SUA 29/10 (spec 4): 131 -> 143 nut (131 bo cu + 12 bo collocation/phrasal moi). */
  check("P3a danh sach bo tu du 323 nut (143 + 20 bo dot mo rong + 6 bo dot expand2 + 3 bo dot expand3 + 8 bo dot expand4 + 10 bo dot expand5 30/10 + 10 bo dot expand6 30/10 + 10 bo dot expand7 30/10 + 10 bo dot expand8 30/10 + 10 bo dot expand9 30/10 + 10 bo dot expand10 30/10 + 10 bo dot expand11 30/10 + 10 bo dot expand12 31/10 + 43 bo dot expand13 31/10 + 20 bo dot 14 02/11)", vocabBtns.length === 323);
  check("P3b co bo chu cai 69 va 8 bo moi 81-88", [69, 81, 82, 83, 84, 85, 86, 87, 88].every(i => !!doc.querySelector('[data-vocabset="' + i + '"]')));
  const greet = doc.querySelector("#practiceGrpListen");
  check("P4a nhom chao hoi co dung 3 muc", greet && ["Chào hỏi buổi sáng", "Giới thiệu tên", "Tạm biệt"].every(t => greet.innerHTML.includes(t)));
  const sec1 = [...doc.querySelectorAll("#practiceGrpListen details")].find(d => (d.querySelector("summary") || {}).textContent.includes("Section 1"));
  check("P4b Section 1 khong con 3 muc chao hoi", !sec1 || !["Chào hỏi buổi sáng", "Giới thiệu tên", "Tạm biệt"].some(t => sec1.innerHTML.includes(t)));
  check("P4c RB_LISTEN_LABELS dung khoa 96, 97, 107", JSON.stringify(Object.keys(w.eval("RB_LISTEN_LABELS")).map(Number).sort((a, b) => a - b)) === "[96,97,107]");
  check("P6a (DOI 30/10: tro chuyen doi sang trang rieng) Luyen tap chi con nut sang trang Giao tiep ban dia, khong con nut tro chuyen tai cho",
    !!doc.querySelector("#speakToNative") && !doc.querySelector('[data-chat="type"]') && !doc.querySelector('[data-chat="voice"]'));
  var nd = w.eval("(function(){var d=document.createElement('div');viewNative(d);return d;})()"); // DOI 30/10: kiem tra trang rieng tren phan tu roi, khong roi tab Luyen tap (giu nguyen trang thai huong dan cho P7)
  check("P6a2 trang Giao tiep ban dia co 2 nut tro chuyen, nhan Dang mo, deu nut thuong",
    !!nd.querySelector('[data-chat="type"]') && nd.querySelector('[data-chat="type"]').textContent.includes("Đang mở") && !nd.querySelector('[data-chat="type"]').classList.contains("btn-primary")
    && !!nd.querySelector('[data-chat="voice"]') && nd.querySelector('[data-chat="voice"]').textContent.includes("Đang mở") && !nd.querySelector('[data-chat="voice"]').classList.contains("btn-primary"));
  check("P7a huong dan luyen tap hien lan dau", !!doc.querySelector('[data-guide="practiceIntro"]'));
  w.eval("go('practice')");
  check("P7b huong dan luyen tap an lan thu hai", !doc.querySelector('[data-guide="practiceIntro"]'));
  check("P8 tieu de nhom ghi tiep theo", (doc.querySelector("#practiceGrpRead summary") || {}).textContent.includes("tiếp theo:"));

  // --- Go cau: che do Nentang ---
  /* PHA 3: nentang 18 -> 42 bo (go cau tong 131 bo = nentang 42 + coban 27 + nangcao 62, probe). */
  check("T1 typingSets nentang co 42 bo (pha 3)", w.eval("typingSets('nentang').length") === 42);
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
    check("T6 picker (khi chu dong chon bo khac) co 42 bo + nut chinh Go tiep bo ke tiep (pha 3)", tsets.length === 42 && !!doc.querySelector("#tpNextSet") && doc.querySelector("#tpNextSet").textContent.includes("Gõ tiếp bộ kế tiếp"));
    check("T7 picker co du 3 chip che do", !!doc.querySelector('[data-tmode="nentang"]') && !!doc.querySelector('[data-tmode="coban"]') && !!doc.querySelector('[data-tmode="nangcao"]'));
    const first = doc.querySelector("[data-tset]");
    check("T8 nut bo dau tien trong DOM la bo dau tien cua che do", !!first && first.textContent.includes(w.eval("typingSets('nentang')[0].title")));
  }

  // --- Mo bo tu tu do tu tab Luyen tap (khong chip Chuong 1 sai) ---
  w.eval("go('practice')");
  const v69 = doc.querySelector('[data-vocabset="69"]');
  check("F1 co nut mo bo chu cai 69", !!v69);
  if (v69) {
    v69.click();
    const cl = w.eval("curLesson");
    check("F2 mo bo 69 khong kem step chuong 1", !!cl && cl.type === "vocab" && cl.setIdx === 69 && !cl.step);
    check("F3 header bai tu do khong co chip Chuong 1 Buoc", !app.innerHTML.includes("Chương 1 · Bước"));
    check("F4 header bai tu do ghi Bo tu vung", app.innerHTML.includes("Bộ từ vựng"));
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
  check("M1a cua toi dung 1 nut chinh", prim().length === 1);
  check("M1b nut chinh la Hoc tiep", prim().length === 1 && prim()[0].id === "mineNextBtn" && prim()[0].textContent.trim() === "Học tiếp");
  check("M2a du 3 nhom Tai khoan/Tien trinh/Nhac hoc va cai dat", !!doc.querySelector("#mineGrpAccount") && !!doc.querySelector("#mineGrpProgress") && !!doc.querySelector("#mineGrpSettings"));
  check("M2b v113 G1: Tai khoan + Tien trinh MO mac dinh, Cai dat dong mac dinh", ["mineGrpAccount", "mineGrpProgress"].every(id => { const el = doc.querySelector("#" + id); return el && el.tagName === "DETAILS" && el.hasAttribute("open"); }) && (function () { const el = doc.querySelector("#mineGrpSettings"); return el && el.tagName === "DETAILS" && !el.hasAttribute("open"); })());
  check("M2c AI Coach o cum moi M4 AI & Lo trinh rieng (dong mac dinh), khong con trong Cai dat (v113 G1)", !!doc.querySelector("#mineGrpAiPath") && doc.querySelector("#mineGrpAiPath").textContent.includes("AI Coach") && !doc.querySelector("#mineGrpAiPath").hasAttribute("open") && !doc.querySelector("#mineGrpSettings").textContent.includes("AI Coach"));
  check("M2d Gia su AI + Tro chuyen AI o cum M4 AI & Lo trinh rieng, thu gon (v113 G1: code chuyen ca 2 the vao #mineGrpAiPath)", doc.querySelector("#mineGrpAiPath").textContent.includes("Gia sư AI") && doc.querySelector("#mineGrpAiPath").textContent.includes("Trò chuyện với AI") && !doc.querySelector("#mineGrpAiPath").hasAttribute("open"));
  check("M3a huong dan cua toi hien lan dau", !!doc.querySelector('[data-guide="mineIntro"]'));
  w.eval("go('mine')");
  check("M3b huong dan cua toi an lan thu hai", !doc.querySelector('[data-guide="mineIntro"]'));
  check("M4 nut Dang nhap da ha xuong nut thuong", !!doc.querySelector("#accLogin") && !doc.querySelector("#accLogin").classList.contains("btn-primary"));

  // --- Tab Lo trinh: chuong 2-13 ---
  w.eval("go('roadmap')");
  check("R1a lo trinh dung 2 nut chinh (v113 G3 §2.1: #mapNextGo Học tiếp + #mapCh1 Vao hoc chuong 1)", prim().length === 2);
  check("R1b 2 nut chinh la Hoc tiep + Vao hoc chuong 1", prim().length === 2 && prim()[0].id === "mapNextGo" && prim()[1].id === "mapCh1");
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
  check("R3a chuong 2,0 co 91 buoc (SUA 31/10 dot expand18: 78 + 5 Nghe dai + 5 Viet + 3 Noi)", doc.querySelectorAll('[data-rstep^="Band 2,0:"]').length === 91);
  /* SUA 28/10 (dot trung T-V5): 5,5: 115 -> 112 (bo 3 buoc Noi la speaking Roleplay, da co buoc Nhap vai rieng). */
  /* SUA 29/10 (spec 4): chuong 5,5 112 -> 117 buoc (+5 bo moi band 5,5). */
  check("R3b chuong 5,5 co 140 buoc (SUA 30/10: 117 + 21 buoc moi theo band; SUA 31/10 dot expand18: +2 Nghe dai)", doc.querySelectorAll('[data-rstep^="Band 5,5:"]').length === 140);
  check("R3c chuong 7,5+ co 98 buoc (ROADMAP: P0 87 - 4; SUA 31/10 dot expand18: +5 Nghe dai + 3 Viet + 2 Noi; SUA 31/10 dot expand19: +5 Noi)", doc.querySelectorAll('[data-rstep^="Band 7,5+:"]').length === 98);
  /* SUA 28/10 (dot trung T-V5): tong 1139 -> 1127 (bo 12 buoc Noi la speaking Roleplay). */
  /* SUA 29/10 (spec 4): tong buoc 1127 -> 1139 (+12 bo moi). */
  check("R3d tong buoc chuong 2-13 la 1518 (SUA 31/10 dot expand15: 1359 + 18 bai Doc band 2,0-4,5; SUA 31/10 dot expand18: +112 buoc; SUA 31/10 dot expand19: +5 buoc Noi 7,5+; SUA 02/11 dot 14: +24 buoc Band 5,0)", w.eval("rbChSteps('Band 2,0').length + rbChSteps('Band 2,5').length + rbChSteps('Band 3,0').length + rbChSteps('Band 3,5').length + rbChSteps('Band 4,0').length + rbChSteps('Band 4,5').length + rbChSteps('Band 5,0').length + rbChSteps('Band 5,5').length + rbChSteps('Band 6,0').length + rbChSteps('Band 6,5').length + rbChSteps('Band 7,0').length + rbChSteps('Band 7,5+').length") === 1518);
  check("R4a chip chuong 2,0 ghi Da mo 0/92 buoc = tong muc bam duoc (91 buoc + 1 ruong); cong 0/88 buoc tinh cong van con trong than chuong (v96: chip dem tong muc bam duoc, thay cho 0/88 cu)", (() => { const sec = doc.querySelector('[data-ch="Band 2,0"]'); return sec && sec.innerHTML.includes("Đã mở · 0/92 bước") && sec.innerHTML.includes("0/88 bước tính cổng"); })());
  check("R6 du 13 the ghi chu lo trinh + 13 so tay chang, khong co chu NaN lac trong the chuong", doc.querySelectorAll(".u7RoadNote").length === 13 && doc.querySelectorAll(".clGuidebook").length === 13 && ![...doc.querySelectorAll(".chapter-row")].some(s => s.textContent.includes("NaN")));
  const chOpen = doc.querySelector('[data-chopen="Band 2,0"]');
  if (chOpen) {
    chOpen.click();
    const cl = w.eval("curLesson");
    check("R5a bam Mo chuong nay (2,0) mo duoc bai hoc", !!cl && cl.type === "vocab" && !app.innerHTML.includes("Bản đồ 13 chương"));
  }
  w.eval("go('roadmap')");
  const rstep = doc.querySelector('[data-rstep="Band 5,5:0"]');
  if (rstep) {
    rstep.click();
    check("R5b bam buoc lo trinh mo duoc bai hoc", !!w.eval("curLesson") && !app.innerHTML.includes("Bản đồ 13 chương"));
  }

  // --- Du lieu: nhan band + loi ngu phap ---
  /* SUA 28/10 (P2: nhan band dung dau phay): gia tri band doi sang dau phay. */
  check("D1a 8 bo tu dau da gan band dung (SUA 02/11 dot label70: bo 5 xuong 6,5)", w.eval("__TEST_CONTENT.vocab[0].band") === "Band 6,5" && w.eval("__TEST_CONTENT.vocab[1].band") === "Band 7,0" && w.eval("__TEST_CONTENT.vocab[3].band") === "Band 6,5" && w.eval("__TEST_CONTENT.vocab[5].band") === "Band 6,5" && w.eval("__TEST_CONTENT.vocab[7].band") === "Band 7,5+" && w.eval("__TEST_CONTENT.vocab[9].band") === "Band 7,0" && w.eval("__TEST_CONTENT.vocab[11].band") === "Band 6,5" && w.eval("__TEST_CONTENT.vocab[19].band") === "Band 7,0");
  check("D1b bo 25 da sua topic/theme", w.eval("__TEST_CONTENT.vocab[24].topic") === "Từ vựng lớp học đầu tiên" && (w.eval("__TEST_CONTENT.vocab[24].theme") || "").includes("First Classroom Words"));
  check("D2a tram 1 cau 4 va 5 khac nhau", w.eval("__TEST_CONTENT.grammar[0].quiz[4].q") !== w.eval("__TEST_CONTENT.grammar[0].quiz[5].q"));
  check("D2b tram 62 cau 9 khac tram 50 cau 0", w.eval("__TEST_CONTENT.grammar[61].quiz[9].q") !== w.eval("__TEST_CONTENT.grammar[49].quiz[0].q"));
  check("D2c 4 tram du stem da viet lai", w.eval("__TEST_CONTENT.grammar[3].quiz[6].q") === "This book ___ into many languages." && w.eval("__TEST_CONTENT.grammar[5].quiz[6].q") === "___ she was tired, she finished the report." && w.eval("__TEST_CONTENT.grammar[7].quiz[5].q") === "If the sun shines tomorrow, we ___ to the beach." && w.eval("__TEST_CONTENT.grammar[15].quiz[9].q") === "The factory closed last year. ___, hundreds of workers lost their jobs.");
  check("D2d 2 vi du chep nguyen van da viet lai", w.eval("__TEST_CONTENT.vocab[66].cards").find(c => c.w === "cough").ex === "She has a cough, so she drinks warm water." && w.eval("__TEST_CONTENT.vocab[77].cards").find(c => c.w === "laboratory").ex === "The laboratory is closed on Sundays.");
  /* PHA 3: vocab 95 -> 131 bo, ngu phap 64 -> 94 tram, 614 -> 854 cau (probe). */
  /* ROADMAP (28/10/2026): ngu phap 94/854 -> 99/894 (4 ho tu + 1 rut gon, moi tram 8 cau). */
  /* SUA 29/10 (spec 4): tong bo tu 131 -> 143 (ngu phap giu nguyen). */
  check("D3 tong bo tu 323 (143 + 20 dot mo rong + 6 dot expand2 + 3 dot expand3 + 8 bo dot expand4 + 10 bo dot expand5 + 10 bo dot expand6 + 10 bo dot expand7 + 10 bo dot expand8 + 10 bo dot expand9 + 10 bo dot expand10 + 10 bo dot expand11 + 10 bo dot expand12 + 43 bo dot expand13 + 20 bo dot 14), ngu phap 111 tram/964 cau (SUA 31/10 dot expand15: +2 tram Band 0)", w.eval("__TEST_CONTENT.vocab.length") === 323 && w.eval("__TEST_CONTENT.grammar.length") === 111 && w.eval("__TEST_CONTENT.grammar.reduce((a,g)=>a+g.quiz.length,0)") === 964);

  console.log("TOTAL " + total + " PASS " + (total - fails) + " FAIL " + fails);
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.error("ERROR", e); process.exit(2); });
