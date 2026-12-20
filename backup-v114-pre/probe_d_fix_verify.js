// VERIFY sau sua dot soi D (02/11)
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const vc = new VirtualConsole();
vc.on("jsdomError", e => { var m = e.message || ""; if (m.indexOf("getContext") < 0) console.log("JSDOM_ERROR: " + m); });
function fresh() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n;globalThis.__CONTENT = (typeof CONTENT !== 'undefined' ? CONTENT : null);");
  w.eval("render();");
  return w;
}
function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }
var pass = 0, fail = 0;
function chk(name, ok, extra) { if (ok) { pass++; console.log("PASS " + name); } else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); } }

// D1+D2+D6: entry check
var w = fresh();
w.eval('chooseLandingTrack("en"); openLesson({type:"entryPlace"});');
w.document.querySelector('[data-entrypart="zero"]').click();
var q0 = w.eval('__CONTENT.zeroTest[0]');
var opts = w.document.querySelectorAll("#quizBox .q-opt");
chk("D6 chip 0 cau ban dau", !!w.document.getElementById("quizCorrectChip") && txt(w.document.getElementById("quizCorrectChip")).indexOf("0/") >= 0, txt(w.document.getElementById("quizCorrectChip") || { textContent: "" }));
opts[q0.a].click();
chk("D1 chi 1 nut Tiep tuc (app)", [...w.document.querySelectorAll("#app button")].filter(function (b) { return txt(b) === "Tiếp tục →"; }).length === 1);
chk("D1 khong nut Tiep tuc o bottombar", [...w.document.querySelectorAll("#bottombar button")].filter(function (b) { return txt(b) === "Tiếp tục →"; }).length === 0);
chk("D2 nhan Thoat bai kiem tra", txt(w.document.getElementById("btnBack")) === "Thoát bài kiểm tra");
w.window.confirm = function () { return false; };
w.document.getElementById("btnBack").click();
chk("D2 confirm=false thi o lai bai", w.eval('!!(curLesson && curLesson.type==="entryCheck")'));
w.window.confirm = function () { return true; };
w.document.getElementById("btnBack").click();
chk("D2 confirm=true thi thoat", w.eval('curLesson === null'));
w.eval('openLesson({type:"entryCheck", part:"zero"});');
w.document.querySelectorAll("#quizBox .q-opt")[q0.a].click();
w.document.getElementById("quizNext").click();
chk("D6 chip 1 cau sau 1 cau dung", !!w.document.getElementById("quizCorrectChip") && txt(w.document.getElementById("quizCorrectChip")).indexOf("1/") >= 0, txt(w.document.getElementById("quizCorrectChip") || { textContent: "" }));

// C1+D3+D4+D16 EN vocab
w = fresh();
w.eval('chooseLandingTrack("en"); openLesson({type:"vocab", setIdx:0});');
var card0 = w.eval('__CONTENT.vocab[0].cards[0]');
w.document.getElementById("vocabFlipBtn").click();
w.document.getElementById("vocabMultiNext").click();
var panelTxt = txt(w.document.getElementById("vocabMulti"));
chk("D3 EN step1 co nghia Viet, khong co chinh ta Anh", panelTxt.indexOf(card0.vi) >= 0 && panelTxt.indexOf(card0.w) < 0, panelTxt.slice(0, 160));
w.document.getElementById("vocabTypeInp").value = card0.w;
w.document.getElementById("vocabTypeCheck").click();
var ch = w.eval('vkMultiChoiceEn(__CONTENT.vocab[0].cards[0], __CONTENT.vocab[0].cards, 0, vkMultiKinds(0)[0])');
var wrongIdx = (ch.a + 1) % ch.options.length;
w.document.querySelector('[data-vkchoice="' + wrongIdx + '"]').click();
var whyTxt = txt(w.document.getElementById("vocabChoiceWhy") || { textContent: "" });
chk("C1 sai thi co huong dan bam dap an dung, chua co nut Tiep", whyTxt.indexOf("bấm vào đáp án đúng để đi tiếp") >= 0 && !w.document.getElementById("vocabChoiceNext"), whyTxt.slice(0, 160));
w.document.querySelector('[data-vkchoice="' + ch.a + '"]').click();
chk("C1 bam dap an dung thi co nut Tiep", !!w.document.getElementById("vocabChoiceNext"));
var appHtml = w.document.querySelector("#app").innerHTML;
chk("D16 EN card khong con dong Pha tinh, co thanh bar", appHtml.indexOf("Pha: <b>1. Lý thuyết</b>") < 0 && !!w.document.querySelector("#app .bar"));
var memoEl = w.document.getElementById("vocabMemoInp");
var inDetails = false; var el = memoEl;
while (el) { if (el.tagName === "DETAILS") { inDetails = true; break; } el = el.parentElement; }
chk("D4 EN meo nho nam trong details Them", inDetails);
var sumTxt = [...w.document.querySelectorAll("#app details summary")].map(function (s) { return txt(s); }).join(" | ");
chk("D4 EN co summary Them", sumTxt.indexOf("Thêm") >= 0, sumTxt.slice(0, 200));

// D3+D4+D16 ZH card
w = fresh();
w.eval('chooseLandingTrack("zh"); openLesson({type:"zhVocab", setKey:"zh:0"});');
var zc = w.eval('__CONTENT.zhVocab[0].cards[0]');
w.document.getElementById("zhFlipBtn").click();
w.document.getElementById("zhMultiNext").click();
var zhPanel = txt(w.document.getElementById("zhMulti"));
chk("D3 ZH step1 co chu Han + nghia", zhPanel.indexOf(zc.han) >= 0 && zhPanel.indexOf(zc.vi) >= 0, zhPanel.slice(0, 160));
var zhActions = txt(w.document.querySelector("#app .vocab-actions"));
chk("D4 ZH hang hanh dong khong con Tra tu/Danh dau kho", zhActions.indexOf("Tra từ") < 0 && zhActions.indexOf("Đánh dấu khó") < 0, zhActions.slice(0, 200));
chk("D16 ZH card co thanh bar", !!w.document.querySelector("#app .bar"));

// D5+D14 grammar
w = fresh();
w.eval('chooseLandingTrack("en"); openLesson({type:"grammar", gIdx:0});');
var gBtns = w.document.querySelectorAll("#app [data-gramex]");
chk("D5 moi vi du co nut Nghe", gBtns.length === w.eval('RB_NEW_GRAMMAR[0].examples.length') && gBtns.length > 0, "buttons=" + gBtns.length);
var gTxt = txt(w.document.querySelector("#app"));
chk("D14 grammar bar Vi du-Quy tac-Thuc hanh", gTxt.indexOf("Ví dụ → Quy tắc → Thực hành") >= 0, gTxt.slice(0, 200));
w.document.getElementById("gramStart").click();
var qBar = txt(w.document.querySelector("#app"));
chk("D14 grammar quiz bar bold Thuc hanh", qBar.indexOf("Ví dụ → Quy tắc → Thực hành") >= 0);

// D7 ph guide
w = fresh();
w.eval('chooseLandingTrack("en"); openLesson({type:"pron", step: stepById("pron1"), sound: phNextSym(), sub: 0});');
chk("D7 ban do co dong Hoan thanh /m/", txt(w.document.querySelector("#app")).indexOf("Hoàn thành âm /m/ để mở âm tiếp theo") >= 0);

// D8 Hangul
w = fresh();
w.eval('chooseLandingTrack("tp"); tpOpenStep("h0", "practice");');
var hgTxt = txt(w.document.querySelector("#app"));
var firstItem = w.eval('TP_HANGUL[0].items[0]');
chk("D8 phien am Latinh khong lo truoc nut", hgTxt.indexOf("Hiện cách đọc") >= 0, "first item r=" + firstItem.r);
// detail chua mo phai display:none (textContent van chua ca doan an nen khong dung text de kiem)
var firstDetail = w.document.querySelector("#app .tphide");
chk("D8 doan phien am an (display none) truoc khi bam", !!firstDetail && firstDetail.style.display === "none", firstDetail ? firstDetail.style.display : "no-detail");
var finBtn = w.document.getElementById("tpFinishBtn");
chk("D8 nut Xong khoa ban dau", !!finBtn && !!finBtn.disabled);
var speaks = w.document.querySelectorAll("#app .tpspeak");
speaks.forEach(function (b) { b.click(); });
chk("D8 nghe du muc thi mo nut Xong", !!finBtn && !finBtn.disabled, "note=" + txt(w.document.getElementById("tpHangulHeardNote") || { textContent: "" }));
var showBtn = w.document.querySelector("#app .tphshow");
if (showBtn) { showBtn.click(); chk("D8 bam Hien cach doc thi hien phien am + doi nut", txt(w.document.querySelector("#app")).indexOf(firstItem.r) >= 0 && txt(showBtn) === "Ẩn cách đọc"); }

// D9a/D9b TC
w = fresh();
w.eval('chooseLandingTrack("tc");');
chk("D9a title TOEIC tu 450", w.document.title.indexOf("Học TOEIC từ 450") === 0, w.document.title);
w.eval('go("practice");');
chk("D9b khong nut Noi/Viet tat o TC", txt(w.document.querySelector("#app")).indexOf("Chưa có trong track này") < 0);

// D9c/D9e/C4 TC vocab+listen
w = fresh();
w.eval('chooseLandingTrack("tc"); tcOpenStep("v0", "practice");');
var tcShow = w.document.querySelector("#app .tcshow");
if (tcShow) { tcShow.click(); chk("D9c TC Hien nghia -> An nghia", txt(tcShow) === "Ẩn nghĩa"); tcShow.click(); chk("D9c TC An nghia -> Hien nghia", txt(tcShow) === "Hiện nghĩa"); }
var visCards = [...w.document.querySelectorAll("#app [data-tcpage]")].filter(function (el) { return el.style.display !== "none"; });
chk("D9e TC chi 1 the hien + dem The 1/N", visCards.length === 1 && txt(w.document.getElementById("tcPageNote")) === "Thẻ 1/" + w.document.querySelectorAll("#app [data-tcpage]").length, "visible=" + visCards.length);
w.document.getElementById("tcPageNext").click();
chk("D9e TC sang the 2", txt(w.document.getElementById("tcPageNote")).indexOf("Thẻ 2/") === 0);
w.eval('tcOpenStep("l0", "practice");');
var lOpts = w.document.querySelectorAll("#app .tcopt");
chk("C4 TC dap an khoa truoc khi nghe", lOpts.length > 0 && [...lOpts].every(function (b) { return b.disabled; }));
w.document.getElementById("tcListenBtn").click();
chk("C4 TC dap an mo sau khi nghe", [...w.document.querySelectorAll("#app .tcopt")].every(function (b) { return !b.disabled; }));

// D9d TC gram
w = fresh();
w.eval('chooseLandingTrack("tc"); tcOpenStep("g0", "practice");');
chk("D9d TC gram man ly thuyet co nut Vao luyen tap, chua co cau hoi", !!w.document.getElementById("tcGramStart") && w.document.querySelectorAll("#app .tcq").length === 0);
w.document.getElementById("tcGramStart").click();
var visQ = [...w.document.querySelectorAll("#app .tcq")].filter(function (el) { return el.style.display !== "none"; });
chk("D9d TC gram moi cau 1 man (1 tcq hien + chip Cau 1/N)", visQ.length === 1 && !!w.document.getElementById("tcPageChip"), "visible=" + visQ.length);

// D9e TP vocab + C4 TP listen
w = fresh();
w.eval('chooseLandingTrack("tp"); tpOpenStep("v0", "practice");');
var visTp = [...w.document.querySelectorAll("#app [data-tppage]")].filter(function (el) { return el.style.display !== "none"; });
chk("D9e TP chi 1 the hien", visTp.length === 1, "visible=" + visTp.length);
w.eval('tpOpenStep("l0", "practice");');
var tpOpts = w.document.querySelectorAll("#app .tpopt");
chk("C4 TP dap an khoa truoc khi nghe", tpOpts.length > 0 && [...tpOpts].every(function (b) { return b.disabled; }));
w.document.getElementById("tpListenBtn").click();
chk("C4 TP dap an mo sau khi nghe", [...w.document.querySelectorAll("#app .tpopt")].every(function (b) { return !b.disabled; }));

// D12 mock
w = fresh();
w.eval('chooseLandingTrack("en"); openLesson({type:"mockTest", milestone:"4.5"});');
chk("D12 vi tri Thi thu Chang 4,5", w.eval('u7PositionText()') === "Vị trí: Thi thử · Chặng 4,5", w.eval('u7PositionText()'));

// D13
w = fresh();
w.eval('chooseLandingTrack("en"); go("practice");');
var sums = [...w.document.querySelectorAll("#app summary")].map(function (s) { return txt(s); });
chk("D13 co Thi cuoi chuong + Thi thu IELTS, khong con Thi chung", sums.some(function (t) { return t.indexOf("Thi cuối chương") === 0 || t.indexOf("🎓 Thi cuối chương") >= 0; }) && sums.some(function (t) { return t.indexOf("Thi thử IELTS") >= 0; }) && !sums.some(function (t) { return t === "🎓 Thi — kiểm tra cuối chương (mở bước tiếp theo) + thi thử đúng format" || t === "🎓 Thi — buổi thi kết thúc đợt + thi thử đúng format"; }), sums.filter(function (t) { return /Thi/i.test(t); }).join(" || ").slice(0, 200));

// D15 zhPh
w = fresh();
w.eval('chooseLandingTrack("zh"); openLesson({type:"zhPh", idx:0});');
// tones step idx? find tones step index
var tonesIdx = w.eval('ZH_PH_STEPS.findIndex(function(s){return s.id==="tones";})');
if (tonesIdx >= 0) { w.eval('openLesson({type:"zhPh", idx:' + tonesIdx + '});'); }
var iframes = w.document.querySelectorAll("#app iframe").length;
var moreTxt = [...w.document.querySelectorAll("#app details summary")].map(function (s) { return txt(s); }).join(" | ");
chk("D15 pinyin tones: video trong Xem them, khong xep chong het", moreTxt.indexOf("Xem thêm video về thanh điệu") >= 0 && iframes === 5, "iframes=" + iframes + " summaries=" + moreTxt.slice(0, 200));

// D18 TP practice
w = fresh();
w.eval('chooseLandingTrack("tp"); go("practice");');
var tpPr = txt(w.document.querySelector("#app"));
var iNext2 = tpPr.indexOf("TIẾP THEO NÊN LUYỆN");
var iEnt2 = tpPr.indexOf("Video — xem cho vui");
chk("D18 giai tri TP ngay duoi Tiep theo (<30% trang)", iEnt2 > iNext2 && iEnt2 < tpPr.length * 0.3, "ent=" + iEnt2 + " total=" + tpPr.length);

// D10 game
w = fresh();
w.eval('chooseLandingTrack("en"); openLesson({type:"game", gameId:"platform"});');
var cv = w.document.getElementById("pfCanvas");
chk("D10 canvas co tabindex=0 va duoc focus", !!cv && cv.getAttribute("tabindex") === "0" && w.document.activeElement === cv, "active=" + (w.document.activeElement ? w.document.activeElement.id : "null"));
var wrapSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8").match(/function pfWrapOptLines\([\s\S]*?\n\}/)[0];
var pfWrap = eval("(" + wrapSrc.replace(/^function pfWrapOptLines/, "function") + ")");
var wrapLs = pfWrap({ font: "", measureText: function (t) { return { width: t.length * 7 }; } }, "to demand public apology", 102);
chk("D10 go chu dai thanh 2 dong vua be", wrapLs.length === 2, JSON.stringify(wrapLs));

// C2 review + mine
w = fresh();
w.eval('chooseLandingTrack("en"); openLesson({type:"entryCheck", part:"zero"});');
var zq2 = w.eval('__CONTENT.zeroTest[0]');
var zo = w.document.querySelectorAll("#quizBox .q-opt");
zo[(zq2.a + 1) % zo.length].click();
w.document.getElementById("btnBack").click();
w.eval('go("review");');
var revT = txt(w.document.querySelector("#app"));
chk("C2 tab On tap co khoi So loi sai chua den han + cau sai", revT.indexOf("Sổ lỗi sai — chưa đến hạn") >= 0 && revT.indexOf(zq2.q) >= 0, revT.slice(0, 300));
w.eval('go("mine");');
var mhBtn = w.document.getElementById("mineHardBtn");
chk("C2 ho so co nut Xem so loi sai", !!mhBtn && txt(mhBtn).indexOf("Xem sổ lỗi sai") >= 0);
if (mhBtn) { mhBtn.click(); chk("C2 nut ho so dan toi tab On tap", w.eval('curTab === "review"')); }

// C5 mastery total
w = fresh();
w.eval('chooseLandingTrack("en"); go("mine");');
var mast = txt(w.document.getElementById("skillMastery") || { textContent: "" });
chk("C5 tong 1044 ro cong thuc", mast.indexOf("Tổng: 0/1044 bài") >= 0 && mast.indexOf("Nghe 386 + Đọc 169 + Nói 237 + Viết 232 + Từ vựng 20") >= 0, mast.slice(-220));

// D17/C3 TP
w = fresh();
w.eval('chooseLandingTrack("tp"); go("home");');
chk("D17 TP home khong con Chua mo", (txt(w.document.querySelector("#app")).match(/Chưa mở/g) || []).length === 0);
var tpV = w.eval('var id=null; TP_STAGES.forEach(function(s){ (s.steps||[]).forEach(function(x){ if(!id && tpStepMeta(x) && tpStepMeta(x).kind==="vocab") id=x; }); }); id');
w.eval('tpOpenStep("' + tpV + '", "home");');
chk("C3 TP vocab dau mo duoc", txt(w.document.querySelector("#app")).indexOf("TỪ VỰNG") >= 0);

// A5 regression: TC practice van render khoi giai tri (dau ' da sua)
w = fresh();
w.eval('chooseLandingTrack("tc"); go("practice");');
var tcPrT = txt(w.document.querySelector("#app"));
chk("A5 TC practice co video Peppa (khong vo script)", tcPrT.indexOf("Peppa Pig: Bữa trưa") >= 0 && tcPrT.indexOf("I'm hungry") >= 0);

// D11 static
var cnew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
chk("D11 khong con 120000 dong", cnew.indexOf("120000 dong") < 0 && cnew.indexOf("120.000 đồng") >= 0);

console.log("VERIFY DONE: PASS=" + pass + " FAIL=" + fail);
setTimeout(function () { process.exit(fail ? 1 : 0); }, 500);
