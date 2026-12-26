/* Test dot video 03/11/2026 (Bui giao bo sung cuc nhieu video cho ca 4 track):
   - registry VIDEO_NEW: 90 video (EN 16 day + 4 giai tri, ZH 14 day + 9 giai tri, TC 16 day + 4 giai tri, TP 18 day + 9 giai tri) — v95 them 40 video moi (moi track 6 day + 4 giai tri);
   - moi ID dung dang 11 ky tu, duy nhat, khong trung kho cu, khong co ID cam;
   - khoi video moi hien o tab Luyen tap ca 4 track, khong them nut chinh, khong them nut game;
   - video giai tri moi deu ghi ro "chi xem, chua co bai tap" (chua co phu de that — khong bia phu de);
   - co che 4 dang bai tu cau phu de: adapter + probe render that qua 4 engine voi cau mau TU SOAN
     (KHONG phai phu de that cua video nao): nghe chep, Shadowing, truyen, podcast.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_video6.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  /* PIN-B3 v304 S1: nut land da bo; onboarding 1 man chan tab — dat state truc tiep. */
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); }
function toTrack(w, t) { w.eval("state.track = '" + t + "'; state.trackChosen = true; saveState();"); }
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); }
}

/* ---- Registry (doc truc tiep tu content-new.js, khong qua DOM) ---- */
const w0 = loadWindow();
const VN = w0.eval("VIDEO_NEW");
check("V1 registry du 95 video (SUA 19/12 v308 Dot A: 92->94 do khoi phuc tp-w12/tp-w18; SUA 10/12 v290 W2 DU-C-09: 93->92 do xoa en-e1 video chet MyhDkWM4rR4 oEmbed 404; v126: +zh-e10; v139: +tc-e5 +tp-e10; v95: 50 cu + 40 moi; SUA 28/11 v266 W2: -zh-e7 private da go; SUA 01/12 v271: 92->93, tp-w10/tp-w12/tp-w17/tp-w18 thay bang tp-w10a/b/c + tp-w17a/b; SUA 25/12: 94->95 do +tc-w17)", Array.isArray(VN) && VN.length === 95, VN && VN.length);
const perTrack = {};
VN.forEach(function (v) { perTrack[v.track] = (perTrack[v.track] || 0) + 1; });
check("V2 EN 19 video (SUA 10/12 v290 W2 DU-C-09: 20->19 do xoa en-e1 video chet oEmbed 404; v95: 10 cu + 10 moi)", perTrack.en === 19, JSON.stringify(perTrack));
check("V3 ZH 23 video (14 day + 9 giai tri; v126: +zh-e10 giai tri; SUA 28/11 v266 W2: -zh-e7 giai tri)", perTrack.zh === 23, JSON.stringify(perTrack));
check("V4 TC 22 video (v95: 10 cu + 10 moi; v139: +tc-e5; SUA 25/12: 21->22 do +tc-w17)", perTrack.tc === 22, JSON.stringify(perTrack));
check("V5 TP 31 video (21 day + 10 giai tri; v95: 17 cu + 10 moi; v139: +tp-e10; SUA 01/12 v271: 28->29; SUA 19/12 v308 Dot A: 29->31 do khoi phuc tp-w12/tp-w18 day)", perTrack.tp === 31, JSON.stringify(perTrack));
const dayN = VN.filter(function (v) { return v.kind === "day"; }).length;
const entN = VN.filter(function (v) { return v.kind === "giaitri"; }).length;
const tulN = VN.filter(function (v) { return v.kind === "tulieu"; }).length; /* SUA 08/12 v287 F-D B18: kind tu lieu moi */
check("V6 68 day + 26 giai tri + 1 tu lieu (SUA 19/12 v308 Dot A: day 65->67 do khoi phuc tp-w12/tp-w18; SUA 10/12 v290 W2 DU-C-09: giai tri 27->26 do xoa en-e1 video chet oEmbed 404; SUA 08/12 v287 F-D B18: giai tri 28->27 do zh-e1 chuyen kind->tulieu; v126: +zh-e10 giai tri; v139: +tc-e5 +tp-e10 giai tri; SUA 28/11 v266 W2: -zh-e7 giai tri; SUA 01/12 v271: 64->65 day; SUA 25/12: 67->68 do +tc-w17)", dayN === 68 && entN === 26 && tulN === 1, dayN + "/" + entN + "/" + tulN);
/* SUA 26/12: tp-w3 doi sang 2 video YouTube Khong cong khai (3H4xg_0nPQ4 + VL5KW1WO0uM, Linh quyet 22:45 25/12) — muc nao cung co ID YouTube dung dang; nhanh mp4 tu host (QT-30) da bo, chi giu lam phuong an du phong trong check. */
const idOk = VN.every(function (v) {
  if (v.videos && v.videos.length) return v.videos.every(function (x) { return /^[A-Za-z0-9_-]{11}$/.test(x.id) || (typeof x.mp4 === "string" && /^https:\/\/emu2812\.github\.io\/hoctieng-video\/.+\.mp4$/.test(x.mp4) && typeof x.poster === "string" && /^https:\/\/emu2812\.github\.io\/hoctieng-video\/.+\.(jpg|png)$/.test(x.poster)); });
  return /^[A-Za-z0-9_-]{11}$/.test(v.id);
});
check("V7 moi ID dung dang 11 ky tu YouTube (SUA 26/12: tp-w3 doi sang 2 ID YouTube Khong cong khai; nhanh mp4 tu host QT-30 da bo, chi giu lam du phong)", idOk);
const ids = VN.map(function (v) { return v.id; });
/* SUA 25/12 QT-30: ca mp4 tu host cung phai duy nhat. */
VN.forEach(function (v) { (v.videos || []).forEach(function (x) { if (x.mp4) ids.push(x.mp4); }); });
check("V8 ID duy nhat trong registry", new Set(ids).size === ids.length);
const banned = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
check("V9 khong co ID cam / ID da loai", !VN.some(function (v) { return banned.indexOf(v.id) >= 0; }));
const fieldsOk = VN.every(function (v) {
  return v.key && v.track && (v.kind === "day" || v.kind === "giaitri" || v.kind === "tulieu") && v.title && v.channel && v.lang && v.level && v.note && "ABC".indexOf(v.verify) >= 0;
});
check("V10 moi muc du truong title/channel/lang/level/note/verify (SUA 08/12 v287 F-D B18: kind them tulieu cho zh-e1)", fieldsOk);
const oldIds = new Set();
(function () {
  const gv = w0.eval("GRAMMAR_VIDEOS");
  Object.keys(gv).forEach(function (k) { oldIds.add(gv[k].id); });
  const zw = w0.eval("ZH_WRITE_VIDEOS");
  Object.keys(zw).forEach(function (k) { if (zw[k].id) oldIds.add(zw[k].id); });
  const m = htmlSrc.match(/youtube-nocookie\.com\/embed\/([A-Za-z0-9_-]{11})/g) || [];
  m.forEach(function (x) { oldIds.add(x.split("/embed/")[1]); });
})();
/* SUA 19/12 v308 Dot A A1a: 3 video thu vien tc-w2 (X87J_MStzYM), tc-w3 (F4hCBTSM99U), tc-w11 (qVp_YiFzxTA) duoc tai dung lam GRAMMAR_VIDEOS tcStrategy:0/1/2 (cung title/channel/note) — trung ID co chu y, khong tinh la trung kho cu; V11b ghim dung 3 ID nay. SUA 20/12: tc-w11 doi sang 0KlC00h5x98 (video cu qVp_YiFzxTA chet/private, Linh chon video meo Tieng Anh Moi Ngay thay). SUA 25/12: tc-w11 doi sang tJfFUEiBT8w (0KlC00h5x98 noi dung khong kiem duoc; Linh lay ca 2 video IIG, tc-w17 moi = oEmzTPz4wfQ chi nam trong videos[] cua tcStrategy:2, khong phai id goc). SUA 26/12: tc-w2 doi sang 1qj1_pcChpI (video cu X87J_MStzYM chet/private, Linh chot video co Tham TOEIC thay). */
const V308_REUSED = new Set(["1qj1_pcChpI", "F4hCBTSM99U", "tJfFUEiBT8w"]);
check("V11 khong trung ID kho cu (day + viet chu + nhung cu) (SUA 19/12 v308 Dot A A1a: tru 3 ID tai dung lam tcStrategy:0/1/2)", !VN.some(function (v) { return oldIds.has(v.id) && !V308_REUSED.has(v.id); }), "trung: " + VN.filter(function (v) { return oldIds.has(v.id) && !V308_REUSED.has(v.id); }).map(function (v) { return v.id; }).join(","));
check("V11b 3 ID tai dung dung la tc-w2/tc-w3/tc-w11 = tcStrategy:0/1/2 (SUA 19/12 v308 Dot A A1a)", ["tc-w2", "tc-w3", "tc-w11"].every(function (k, i) { var e = VN.filter(function (v) { return v.key === k; })[0]; var g = w0.eval("GRAMMAR_VIDEOS")["tcStrategy:" + i]; return e && g && e.id === g.id; }), JSON.stringify(["tc-w2", "tc-w3", "tc-w11"].map(function (k, i) { var e = VN.filter(function (v) { return v.key === k; })[0]; var g = w0.eval("GRAMMAR_VIDEOS")["tcStrategy:" + i]; return k + "=" + (e && e.id) + " / tcStrategy:" + i + "=" + (g && g.id); })));
const entStatus = VN.filter(function (v) { return v.kind === "giaitri"; }).every(function (v) {
  var h = w0.eval("videoFormatStatusHTML(" + JSON.stringify(v) + ")");
  var hasLines = w0.eval("(VIDEO_LINES['" + v.key + "'] || []).length") > 0;
  /* v126: video giai tri CO phu de that hien khoi 5 nut bai tap (SUA v157 S19 phan 2/3: +nut Drill) (khong phai dong trang thai lap);
     video chua co phu de that khong hien gi — dung luat B-P3 (chi 1 nhan chung o dau khoi). */
  return hasLines ? (h.indexOf("Nghe chép theo câu") >= 0 && h.indexOf("Shadowing") >= 0 && h.indexOf("Truyện song ngữ") >= 0 && h.indexOf("Podcast") >= 0) : h === "";
});
w0.eval("go('practice')");
w0.eval("if (typeof practiceEntFlush === 'function') practiceEntFlush();");
/* SUA 13/12 v300 N4: khoi giai tri #entVideoBlock o cum G5 bi park luc mo tab — mo cum truoc roi moi doc. */
(function () { var c = w0.document.querySelector('#app details.g1-cluster[data-g6="G5"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w0.Event("toggle")); } })();
check("V12 (B-P3) video giai tri: chua co phu de that thi khong hien dong trang thai lap; co phu de that thi hien 5 nut bai tap (SUA v157 S19 phan 2/3: +nut Drill); chi giu 1 nhan chung o dau khoi giai tri (SUA v304 S1/S2: dong nhan chung 'Chưa có bài tập — chỉ xem' bo, thay bang cau mo dau khoi 'bài tập chỉ mở khi video có phụ đề thật')", entStatus && txt(w0, "#entVideoBlock").indexOf("bài tập chỉ mở khi video có phụ đề thật") >= 0, txt(w0, "#entVideoBlock").slice(0, 120));

/* ---- Khoi video moi o tab Luyen tap ca 4 track ---- */
function practiceBlock(w, track, cardId, expectIframes, expectEnt) {
  toTrack(w, track); w.eval("go('practice')");
  w.eval("if (typeof practiceEntFlush === 'function') practiceEntFlush();");
  /* SUA 13/12 v300 N4: khoi video moi (#videoNewCard) o cum G5 bi park luc mo tab — mo het cum truoc roi moi dem khung cho/iframe. */
  (function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
  const card = q(w, "#" + cardId);
  check("V13-" + track + " co khoi video moi", !!card, txt(w, "#app").slice(0, 200));
  if (!card) return;
  const ifr = card.querySelectorAll("iframe").length;
  const lazyN = card.querySelectorAll(".vid-lazy").length;
  check("V14-" + track + " khoi moi lazy: 0 iframe + " + expectIframes + " khung cho (SUA 29/11 v267 WB T3: khoi nay chi giu video DAY, video giai tri doi sang G5)", ifr === 0 && lazyN === expectIframes, "iframe=" + ifr + " khung cho=" + lazyN);
  /* SUA 29/11 v267 WB T3: video giai tri + dong chu phu de o G5 (#videoNewEnt<track>). */
  const ent = q(w, "#videoNewEnt" + track);
  const entLazy = ent ? ent.querySelectorAll(".vid-lazy").length : -1;
  check("V14b-" + track + " video giai tri o G5: " + expectEnt + " khung cho + dong chu 'xem cho vui' (SUA 01/12 v270: cau doi thanh '...hoac du tu lieu goc de ra bai' theo quyet parent — tc-e5 co bai tap tu mo ta kenh)", !!ent && entLazy === expectEnt && ent.textContent.indexOf("Video giải trí — xem cho vui; bài tập chỉ mở khi video có phụ đề thật hoặc đủ tư liệu gốc để ra bài.") >= 0, "ent=" + (ent ? entLazy : "thieu #videoNewEnt" + track));
  const prim = card.querySelectorAll(".btn-primary").length;
  check("V15-" + track + " khoi moi khong them nut chinh", prim === 0, "co " + prim);
  const gb = card.querySelectorAll("[data-gamebtn]").length;
  check("V16-" + track + " khoi moi khong them nut game", gb === 0, "co " + gb);
  const nocookie = [...card.querySelectorAll("iframe")].every(function (f) { const s = f.getAttribute("src") || ""; return s.indexOf("youtube-nocookie.com/embed/") > 0 && s.slice(-6) === "?rel=0"; });
  check("V17-" + track + " iframe dung youtube-nocookie + rel=0", nocookie);
}
const w1 = loadWindow();
practiceBlock(w1, "en", "videoNewCarden", 16, 3); /* SUA 07/12 v286: expectEnt 4->3 do en-e1 dead (T2 P7) */
const w2 = loadWindow();
practiceBlock(w2, "zh", "videoNewCardzh", 14, 8); /* SUA 08/12 v287 F-D B18: expectEnt 9->8 do zh-e1 chuyen kind giaitri->tulieu; v126: +zh-e10; SUA 28/11 v266 W2: -zh-e7 */
const w3 = loadWindow();
practiceBlock(w3, "tc", "videoNewCardtc", 17, 5); /* v139: +tc-e5; SUA 25/12: 16->17 do +tc-w17 day */
const w4 = loadWindow();
practiceBlock(w4, "tp", "videoNewCardtp", 22, 10); /* v139: +tp-e10; SUA 01/12 v271: 18->19; SUA 19/12 v308 Dot A: 19->21 do khoi phuc tp-w12/tp-w18 day; SUA 25/12 QT-30: 21->22 do tp-w3 co 2 video trong 1 slot (luc do tu host, 26/12 doi sang 2 video YouTube Khong cong khai — so khung cho khong doi) */
/* Tab Luyen tap EN van chi co 1 nut chinh (Tiep theo nen luyen) */
const w5 = loadWindow();
w5.eval("go('practice')");
check("V18 tab Luyen tap EN van chi co 1 nut chinh", qa(w5, "#app .btn-primary").length === 1, "co " + qa(w5, "#app .btn-primary").length);

/* ---- Adapter cau mau tu soan -> 4 engine ---- */
const w6 = loadWindow();
const sample = w6.eval("VIDEO_SAMPLE");
check("V19 cau mau tu soan co 5 cau song ngu", sample && sample.lines && sample.lines.length === 5);
check("V20 cau mau ghi ro KHONG phai phu de that", (sample.title || "").indexOf("câu tự soạn") >= 0);
const sents = w6.eval("splitSentencesEN(videoSampleListenItem().text)");
check("V21 cau mau tach duoc 5 cau nghe chep", sents.length === 5, JSON.stringify(sents));
const storyS = w6.eval("storySentences(videoSampleReadItem())");
check("V22 cau mau tach khop 5 cau EN / 5 cau VI cho truyen", !!storyS && storyS.en.length === 5 && storyS.vi.length === 5);
const rq = w6.eval("videoSampleReadItem().questions");
check("V23 truyen mau co 5 cau hoi trac nghiem hop le", rq.length === 5 && rq.every(function (x) { return x.options && x.options.length === 4 && x.a >= 0 && x.a < 4; }));
const sp = w6.eval("videoSampleSpeakItem()");
check("V24 podcast mau co 5 dong thoai co who/en/vi", sp.lines.length === 5 && sp.lines.every(function (x) { return x.who && x.en && x.vi; }));

/* ---- Probe render that qua 4 engine voi cau mau ---- */
const w7 = loadWindow();
const idx = w7.eval("videoSampleEnsure()");
check("V25 ensure day 3 muc vao dung kho (nghe dai/doc/noi)", typeof idx.listen === "number" && typeof idx.read === "number" && typeof idx.speak === "number");
/* 1. Nghe chep */
w7.eval("openLesson({type:'dictation', idx:" + idx.listen + "})");
check("V26 (B-L8) nghe chep mau: man ly thuyet ghi 3 muc che + luat goi y tru diem/vao So loi sai (so cau xem o man luyen, V27)",
  txt(w7, "#app").indexOf("3 mức che từ") >= 0 && txt(w7, "#app").indexOf("bị trừ điểm và vào Sổ lỗi sai") >= 0 && !!q(w7, "#dcTheoryGo"),
  txt(w7, "#app").slice(0, 300));
click(w7, "#dcTheoryGo");
check("V27 nghe chep mau: man luyen hien Cau 1/5 + muc che + nut goi y",
  txt(w7, "#app").indexOf("Câu 1/5") >= 0 && txt(w7, "#app").indexOf("Dễ — che ít") >= 0 && !!q(w7, "#dcHint"),
  txt(w7, "#app").slice(0, 300));
/* 2. Shadowing qua bai nghe dai */
w7.eval("openLesson({type:'skillListenLong', idx:" + idx.listen + ", shadow:true, shadowMode:'view', shadowIdx:0, shadowTurn:'listen'})");
check("V28 (S9) Shadowing mau: mo truc tiep che do Xem cua bai nghe dai (khong con nut tren bai)",
  txt(w7, "#app").indexOf("Chế độ Xem") >= 0 && qa(w7, "[data-sw]").length > 0,
  txt(w7, "#app").slice(0, 300));
w7.eval("openLesson({type:'skillListenLong', idx:" + idx.listen + ", shadow:true, shadowMode:'practice', shadowIdx:0, shadowTurn:'listen'})");
check("V29 Shadowing mau: man Luyen hien Cau 1/5 (bo dem khop)",
  txt(w7, "#app").indexOf("Câu 1/5") >= 0, txt(w7, "#app").slice(0, 300));
/* 3. Truyen song ngu */
w7.eval("openLesson({type:'story', idx:" + idx.read + "})");
check("V30 truyen mau: hien cau goc + ban dich + nut Minh da doc xong",
  txt(w7, "#app").indexOf("Mum makes lunch for the family today.") >= 0 && txt(w7, "#app").indexOf("Hôm nay mẹ nấu bữa trưa cho cả nhà.") >= 0 && !!q(w7, "#stDone"),
  txt(w7, "#app").slice(0, 300));
click(w7, "#stDone");
check("V31 truyen mau: bam xong moi mo kiem tra hieu 5 cau",
  txt(w7, "#app").indexOf("Who makes lunch for the family today?") >= 0, txt(w7, "#app").slice(0, 300));
/* 4. Podcast */
w7.eval("openLesson({type:'podcast', idx:" + idx.speak + "})");
check("V32 podcast mau: transcript tung cau + nut nghe tu day + nut da nghe xong, khong cham diem",
  txt(w7, "#app").indexOf("Mum makes lunch for the family today.") >= 0 && txt(w7, "#app").indexOf("Nghe từ đây") >= 0 && !!q(w7, "#podDoneBtn") && txt(w7, "#app").indexOf("không chấm điểm") >= 0,
  txt(w7, "#app").slice(0, 300));

/* ---- DOT V54 (04/11/2026): VOA Break the News co du 4 dang bai that + 7 video EN moi ---- */
const w8 = loadWindow();
const voa = w8.eval("VIDEO_LINES['voa-break-the-news']");
check("W1 VOA co 11 dong dung kich ban that (cau dau/cau cuoi/cau dinh nghia) (SUA 07/12 v286: 12->11 theo transcript VOA moi, QD-0612-23)", voa && voa.length === 11 && voa[0].en === "Welcome to English in a Minute." && voa[10].en === "Breaking the news can be a hard thing to do, and so can hearing about it." && voa[9].en.indexOf("to tell someone bad news") >= 0, JSON.stringify(voa && voa.map(function (x) { return x.en; })));
check("W2 VOA dung kich ban that moi (CO Brazil/kinh ram/sach huong dan) (SUA 07/12 v286: DAO NGUOC — ban phac sai dot v53 da duoc thay bang kich ban that co Brazil/kinh ram/sach huong dan, QD-0612-23)", JSON.stringify(voa).indexOf("Brazil") >= 0 && JSON.stringify(voa).indexOf("sunglasses") >= 0 && JSON.stringify(voa).indexOf("guidebook") >= 0);
const voaSents = w8.eval("splitSentencesEN(videoVOAListenItem().text)");
check("W3 VOA tach duoc 11 cau nghe chep (SUA 07/12 v286: 23->11 theo transcript VOA moi)", voaSents.length === 11, JSON.stringify(voaSents));
const voaStory = w8.eval("storySentences(videoVOAReadItem())");
check("W4 VOA truyen tach khop 11 cau EN / 11 cau VI (SUA 07/12 v286: 23->11 theo transcript VOA moi)", !!voaStory && voaStory.en.length === 11 && voaStory.vi.length === 11, voaStory ? (voaStory.en.length + "/" + voaStory.vi.length) : "null");
const voaQ = w8.eval("videoVOAReadItem().questions");
check("W5 VOA truyen co 5 cau hoi hop le, dung 5 chu de yeu cau (SUA 07/12 v286: 5 cau hoi moi theo transcript VOA moi — chuan bi/bao tin/chi mot nguoi/muon/break the news)", voaQ.length === 5 && voaQ.every(function (x) { return x.options && x.options.length === 4 && x.a >= 0 && x.a < 4; }) && /chuẩn bị/.test(voaQ[0].q) && /báo tin/.test(voaQ[1].q) && /chỉ một người/.test(voaQ[2].q) && /mượn/.test(voaQ[3].q) && /break the news/.test(voaQ[4].q), JSON.stringify(voaQ.map(function (x) { return x.q; })));
const voaSp = w8.eval("videoVOASpeakItem()");
check("W6 VOA podcast co 11 dong thoai co who/en/vi, nhan dung thu tu (SUA 07/12 v286: 12->11 theo transcript VOA moi; lines[3].who Andrew, khong con Anna)", voaSp.lines.length === 11 && voaSp.lines.every(function (x) { return x.who && x.en && x.vi; }) && voaSp.lines[0].who === "Lời dẫn" && voaSp.lines[3].who === "Andrew" && voaSp.lines[4].who === "Andrew", JSON.stringify(voaSp.lines.map(function (x) { return x.who; })));
const voaStatus = w8.eval("videoFormatStatusHTML({key:'voa-break-the-news',kind:'giaitri'})");
check("W7 videoFormatStatusHTML hien 5 nut khi co lines (khong con chi xem) (SUA v157 S19 phan 2/3: +nut Drill)", voaStatus.indexOf('data-vvideo="voa-break-the-news"') >= 0 && (voaStatus.match(/data-vkind/g) || []).length === 5 && voaStatus.indexOf("Đã có đủ 5 dạng bài thật") >= 0 && voaStatus.indexOf("chỉ xem") < 0, voaStatus.slice(0, 300));
/* Khoi giai tri EN: 13 video (6 cu + 7 moi), VOA co 5 nut (SUA v157 S19 phan 2/3: +nut Drill), khong con chu thich cu */
const w9 = loadWindow();
w9.eval("go('practice')");
w9.eval("if (typeof practiceEntFlush === 'function') practiceEntFlush();"); // SUA 04/11 dot v59: tai luoi -> flush dong bo truoc khi assert
/* SUA 13/12 v300 N4: khoi giai tri EN #u7PlayCardPractice o cum G5 bi park luc mo tab — mo cum truoc roi moi dem iframe. */
(function () { var c = w9.document.querySelector('#app details.g1-cluster[data-g6="G5"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w9.Event("toggle")); } })();
const enCard = q(w9, "#u7PlayCardPractice");
const enFrames = enCard ? [...enCard.querySelectorAll("iframe")].map(function (f) { return f.getAttribute("src") || ""; }) : [];
const new7 = ["g5jGzseG6fE", "aYeFmyetZQY", "qY6NZS086fg", "jmwkTr5h790", "4104a1Qi1MY", "8fd8VMc9rWc", "gYntyxg0Wzc"];
check("W8 khoi EN co 13 iframe video", enFrames.length === 13, "co " + enFrames.length);
check("W9 khoi EN du 7 ID moi, 3 ID cu chi dinh moi ID xuat hien dung 1 lan", new7.every(function (id) { return enFrames.some(function (s) { return s.indexOf(id) >= 0; }); }) && ["OAyact0jkUU", "qbh8QKSCsxg", "hUuC9GoaELI"].every(function (id) { return enFrames.filter(function (s) { return s.indexOf(id) >= 0; }).length === 1; }), enFrames.join(" | "));
check("W10 (B-P8) khoi EN: VOA khong con chu thich cu/ghi chu nguon dai, van co 'Tu hoc duoc' + 5 nut (SUA v157 S19 phan 2/3: +nut Drill)", !!enCard && enCard.textContent.indexOf("chưa có Vietsub") < 0 && enCard.textContent.indexOf("KHÔNG có rãnh phụ đề rời") < 0 && enCard.textContent.indexOf("Từ học được") >= 0 && qa(w9, '#u7PlayCardPractice [data-vvideo="voa-break-the-news"]').length === 5, "nut VOA: " + qa(w9, '#u7PlayCardPractice [data-vvideo="voa-break-the-news"]').length);
check("W11 (B-P3) 7 video moi EN: khong con dong trang thai lap rieng; chi giu 1 nhan chung o dau khoi (SUA v304 S1/S2: nhu V12 — nhan chung gio la cau 'bài tập chỉ mở khi video có phụ đề thật')", !!enCard && (enCard.textContent.match(/chỉ xem, chưa có bài tập/g) || []).length === 0 && enCard.textContent.indexOf("bài tập chỉ mở khi video có phụ đề thật") >= 0, "dem: " + (enCard.textContent.match(/chỉ xem, chưa có bài tập/g) || []).length);
check("W12 iframe EN moi deu youtube-nocookie + rel=0", enFrames.every(function (s) { return s.indexOf("youtube-nocookie.com/embed/") > 0 && s.slice(-6) === "?rel=0"; }));
/* Khoi giai tri TC: dung chung video tieng Anh voi EN */
const w10 = loadWindow();
toTrack(w10, "tc"); w10.eval("go('practice')");
w10.eval("if (typeof practiceEntFlush === 'function') practiceEntFlush();"); // SUA 04/11 dot v59: tai luoi -> flush dong bo truoc khi assert
/* SUA 13/12 v300 N4: khoi giai tri TC #tcGameCardPractice o cum G5 bi park luc mo tab — mo cum truoc roi moi dem iframe (cung goc khoi EN). */
(function () { var c = w10.document.querySelector('#app details.g1-cluster[data-g6="G5"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w10.Event("toggle")); } })();
const tcCard = q(w10, "#tcGameCardPractice");
const tcFrames = tcCard ? [...tcCard.querySelectorAll("iframe")].map(function (f) { return f.getAttribute("src") || ""; }) : [];
check("W13 khoi TC co 13 iframe video (dung chung voi EN)", tcFrames.length === 13, "co " + tcFrames.length);
check("W14 khoi TC du 7 ID moi + VOA 5 nut (SUA v157 S19 phan 2/3: +nut Drill)", new7.every(function (id) { return tcFrames.some(function (s) { return s.indexOf(id) >= 0; }); }) && qa(w10, '#tcGameCardPractice [data-vvideo="voa-break-the-news"]').length === 5, "nut VOA TC: " + qa(w10, '#tcGameCardPractice [data-vvideo="voa-break-the-news"]').length);
check("W15 (B-P8) khoi TC: VOA khong con chu thich cu/ghi chu nguon dai", !!tcCard && tcCard.textContent.indexOf("chưa có Vietsub") < 0 && tcCard.textContent.indexOf("KHÔNG có rãnh phụ đề rời") < 0);
/* Probe render that 4 engine voi VOA */
const w11 = loadWindow();
const vidx = w11.eval("videoVOAEnsure()");
check("W16 ensure day 3 muc VOA vao dung kho (nghe dai/doc/noi)", typeof vidx.listen === "number" && typeof vidx.read === "number" && typeof vidx.speak === "number");
w11.eval("openLesson({type:'dictation', idx:" + vidx.listen + "})");
check("W17 (B-L8) nghe chep VOA: man ly thuyet ghi 3 muc che + luat goi y tru diem/vao So loi sai (so cau xem o man luyen, W18)",
  txt(w11, "#app").indexOf("3 mức che từ") >= 0 && txt(w11, "#app").indexOf("bị trừ điểm và vào Sổ lỗi sai") >= 0 && !!q(w11, "#dcTheoryGo"),
  txt(w11, "#app").slice(0, 300));
click(w11, "#dcTheoryGo");
check("W18 nghe chep VOA: man luyen hien Cau 1/11 + nut goi y (SUA 07/12 v286: 23->11 theo transcript VOA moi)",
  txt(w11, "#app").indexOf("Câu 1/11") >= 0 && !!q(w11, "#dcHint"),
  txt(w11, "#app").slice(0, 300));
w11.eval("openLesson({type:'skillListenLong', idx:" + vidx.listen + ", shadow:true, shadowMode:'view', shadowIdx:0, shadowTurn:'listen'})");
check("W19 (S9) Shadowing VOA: mo truc tiep che do Xem cua bai nghe dai (khong con nut tren bai)",
  txt(w11, "#app").indexOf("Chế độ Xem") >= 0 && qa(w11, "[data-sw]").length > 0,
  txt(w11, "#app").slice(0, 300));
w11.eval("openLesson({type:'skillListenLong', idx:" + vidx.listen + ", shadow:true, shadowMode:'practice', shadowIdx:0, shadowTurn:'listen'})");
check("W20 Shadowing VOA: man Luyen hien Cau 1/11 (bo dem khop) (SUA 07/12 v286: 23->11 theo transcript VOA moi)",
  txt(w11, "#app").indexOf("Câu 1/11") >= 0, txt(w11, "#app").slice(0, 300));
w11.eval("openLesson({type:'story', idx:" + vidx.read + "})");
check("W21 truyen VOA: hien cau goc + ban dich + nut Minh da doc xong",
  txt(w11, "#app").indexOf("Welcome to English in a Minute.") >= 0 && txt(w11, "#app").indexOf("Chào mừng bạn đến với English in a Minute.") >= 0 && !!q(w11, "#stDone"),
  txt(w11, "#app").slice(0, 300));
click(w11, "#stDone");
check("W22 truyen VOA: bam xong moi mo kiem tra hieu 5 cau (SUA 07/12 v286: cau hoi 1 moi 'Andrew da chuan bi gi cho chuyen cong tac Brazil?' theo transcript VOA moi)",
  txt(w11, "#app").indexOf("Andrew đã chuẩn bị gì cho chuyến công tác Brazil?") >= 0, txt(w11, "#app").slice(0, 300));
w11.eval("openLesson({type:'podcast', idx:" + vidx.speak + "})");
check("W23 podcast VOA: transcript tung cau + nut nghe tu day + moc gio uoc tinh, khong cham diem",
  txt(w11, "#app").indexOf("Welcome to English in a Minute.") >= 0 && txt(w11, "#app").indexOf("Nghe từ đây") >= 0 && !!q(w11, "#podDoneBtn") && txt(w11, "#app").indexOf("không chấm điểm") >= 0 && txt(w11, "#app").indexOf("ước tính") >= 0,
  txt(w11, "#app").slice(0, 300));
/* Bam nut that o 2 khoi (wire rieng VOA, khong dung mau sample-en) */
const w12 = loadWindow();
w12.eval("go('practice')");
w12.eval("if (typeof practiceEntFlush === 'function') practiceEntFlush();"); // SUA 04/11 dot v59: tai luoi -> flush dong bo truoc khi assert
/* SUA 13/12 v300 N4: nut VOA o khoi EN #u7PlayCardPractice (cum G5) bi park — mo cum truoc roi moi bam. */
(function () { var c = w12.document.querySelector('#app details.g1-cluster[data-g6="G5"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w12.Event("toggle")); } })();
click(w12, '#u7PlayCardPractice [data-vvideo="voa-break-the-news"][data-vkind="story"]');
check("W24 bam nut truyen VOA o khoi EN mo dung truyen VOA",
  txt(w12, "#app").indexOf("Welcome to English in a Minute.") >= 0 && !!q(w12, "#stDone"),
  txt(w12, "#app").slice(0, 300));
const w13 = loadWindow();
toTrack(w13, "tc"); w13.eval("go('practice')");
w13.eval("if (typeof practiceEntFlush === 'function') practiceEntFlush();"); // SUA 04/11 dot v59: tai luoi -> flush dong bo truoc khi assert
/* SUA 13/12 v300 N4: nut VOA o khoi TC #tcGameCardPractice (cum G5) bi park — mo cum truoc roi moi bam. */
(function () { var c = w13.document.querySelector('#app details.g1-cluster[data-g6="G5"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w13.Event("toggle")); } })();
click(w13, '#tcGameCardPractice [data-vvideo="voa-break-the-news"][data-vkind="dictation"]');
check("W25 (B-L8) bam nut nghe chep VOA o khoi TC mo dung nghe chep VOA",
  txt(w13, "#app").indexOf("Nghe chép — VOA: Break the News") >= 0 && txt(w13, "#app").indexOf("3 mức che từ") >= 0 && !!q(w13, "#dcTheoryGo"),
  txt(w13, "#app").slice(0, 300));

console.log("TOTAL pass=" + pass + " fail=" + fail);
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
