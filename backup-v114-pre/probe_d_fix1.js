// PROBE dot soi D (02/11) - phan 1: C5, D1, D2, C1, D3, D4, D5, D7
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const vc = new VirtualConsole();
vc.on("jsdomError", e => console.log("JSDOM_ERROR: " + (e.message || e)));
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
function ctx05(t) { var out = [], re = /0\/5/g, m; while ((m = re.exec(t))) out.push(JSON.stringify(t.slice(Math.max(0, m.index - 40), m.index + 30))); return out; }

// ---------- C5 + D6 hunt: tong + mine tab ----------
var w = fresh();
w.eval('chooseLandingTrack("en");');
console.log("== C5 tong ==");
console.log("learningSteps EN ch1 = " + w.eval('learningSteps().length'));
console.log("CONTENT: vocab sets=" + w.eval('__CONTENT.vocab.length') + " reading=" + w.eval('__CONTENT.reading.length') + " listening=" + w.eval('__CONTENT.listening.length') + " listeningPlus=" + w.eval('__CONTENT.listeningPlus.length') + " speaking=" + w.eval('__CONTENT.speaking.length') + " roleplay=" + w.eval('__CONTENT.roleplay.length') + " writing=" + w.eval('__CONTENT.writing.length') + " writingDrills=" + w.eval('(__CONTENT.writingDrills||[]).length'));
w.eval('go("mine");');
var mineTxt = txt(w.document.querySelector("#app"));
console.log("mine mastery rows:");
w.document.querySelectorAll("[data-mastery-skill]").forEach(function (el) { console.log("  " + txt(el)); });
console.log("mine 'Muc kho chua xong' line present = " + (mineTxt.indexOf("Mục khó chưa xong") >= 0));
console.log("mine 0/5 contexts: " + JSON.stringify(ctx05(mineTxt)));
console.log("mine buttons near Tien trinh: " + [...w.document.querySelectorAll("#app button")].map(function (b) { return txt(b); }).filter(function (t) { return /khó|lỗi|sai/i.test(t); }).join(" | "));

// ---------- D1 + D2: entry check ----------
w = fresh();
w.eval('chooseLandingTrack("en"); openLesson({type:"entryPlace"});');
var ep = w.document.querySelector('[data-entrypart="zero"]');
if (ep) ep.click();
var q0 = w.eval('__CONTENT.zeroTest[0]');
console.log("== D1/D2 entry check ==");
console.log("Q1 = " + q0.q + " | a=" + q0.a + " | options=" + JSON.stringify(q0.o));
var opts = w.document.querySelectorAll("#quizBox .q-opt");
console.log("so nut dap an Q1 = " + opts.length);
if (opts[q0.a]) opts[q0.a].click();
var appTxt = txt(w.document.querySelector("#app"));
var barTxt = txt(w.document.querySelector("#bottombar"));
console.log("sau tra loi dung: #quizNext visible = " + (w.document.getElementById("quizNext") && w.document.getElementById("quizNext").style.display !== "none"));
console.log("so nut 'Tiếp tục' trong #app = " + [...w.document.querySelectorAll("#app button")].filter(function (b) { return txt(b) === "Tiếp tục →"; }).length);
console.log("nut 'Tiếp tục' o bottombar = " + [...w.document.querySelectorAll("#bottombar button")].map(function (b) { return txt(b); }).join(" | "));
console.log("co 'Bạn tự đánh giá' = " + (appTxt.indexOf("Bạn tự đánh giá") >= 0) + " | co 'Quá dễ' = " + (appTxt.indexOf("Quá dễ") >= 0) + " | co 'Đúng nhưng chưa chắc' = " + (appTxt.indexOf("Đúng nhưng chưa chắc") >= 0));
console.log("nhan #btnBack = " + (w.document.getElementById("btnBack") ? txt(w.document.getElementById("btnBack")) : "KHONG CO"));
w.window.confirm = function () { return false; };
var bb = w.document.getElementById("btnBack");
if (bb) bb.click();
console.log("confirm=false + bam Quay lai -> van o bai (curLesson entryCheck) = " + w.eval('!!(curLesson && curLesson.type==="entryCheck")'));
w.window.confirm = function () { return true; };
var bb2 = w.document.getElementById("btnBack");
if (bb2) bb2.click();
console.log("confirm=true + bam Quay lai -> curLesson null = " + w.eval('curLesson === null'));

// ---------- C1 + D3 + D4: vocab EN ----------
w = fresh();
w.eval('chooseLandingTrack("en"); openLesson({type:"vocab", setIdx:0});');
var card0 = w.eval('__CONTENT.vocab[0].cards[0]');
console.log("== C1/D3/D4 vocab EN set0 card0: w=" + card0.w + " vi=" + card0.vi + " ==");
var fl = w.document.getElementById("vocabFlipBtn");
if (fl) fl.click();
var nx = w.document.getElementById("vocabMultiNext");
if (nx) nx.click();
var panelTxt = txt(w.document.getElementById("vocabMulti"));
console.log("step1 panel text = " + JSON.stringify(panelTxt.slice(0, 220)));
console.log("step1 co nghia Viet '" + card0.vi + "' = " + (panelTxt.indexOf(card0.vi) >= 0) + " | co chinh ta Anh '" + card0.w + "' = " + (panelTxt.indexOf(card0.w) >= 0));
var ti = w.document.getElementById("vocabTypeInp");
if (ti) { ti.value = "zzz"; }
var tc = w.document.getElementById("vocabTypeCheck");
if (tc) tc.click();
console.log("go sai -> typeWhy = " + JSON.stringify(txt(w.document.getElementById("vocabTypeWhy") || { textContent: "" }).slice(0, 160)));
if (ti) { w.document.getElementById("vocabTypeInp").value = card0.w; }
var tc2 = w.document.getElementById("vocabTypeCheck");
if (tc2) tc2.click();
console.log("go dung -> sang step2 (co vocabChoiceListen hoac choice btns) = " + (w.document.querySelectorAll("[data-vkchoice]").length > 0));
var ch = w.eval('vkMultiChoiceEn(__CONTENT.vocab[0].cards[0], __CONTENT.vocab[0].cards, 0, vkMultiKinds(0)[0])');
console.log("step2 kind=" + w.eval('vkMultiKinds(0)[0]') + " q=" + ch.q + " a=" + ch.a);
var wrongIdx = (ch.a + 1) % ch.options.length;
var wb = w.document.querySelector('[data-vkchoice="' + wrongIdx + '"]');
if (wb) wb.click();
console.log("chon sai step2 -> vocabChoiceNext co = " + !!w.document.getElementById("vocabChoiceNext") + " | choiceWhy = " + JSON.stringify(txt(w.document.getElementById("vocabChoiceWhy") || { textContent: "" }).slice(0, 200)));
console.log("step2 choice buttons con bam duoc (khong disabled het) = " + [...w.document.querySelectorAll("[data-vkchoice]")].filter(function (b) { return !b.disabled; }).length + "/" + w.document.querySelectorAll("[data-vkchoice]").length);
console.log("D4: cac nut tren man the step2 = " + [...w.document.querySelectorAll("#app button")].map(function (b) { return txt(b); }).join(" || ").slice(0, 600));

// ---------- D5 + D14: grammar ----------
w = fresh();
w.eval('chooseLandingTrack("en"); openLesson({type:"grammar", gIdx:0});');
var gTxt = txt(w.document.querySelector("#app"));
console.log("== D5 grammar gIdx0 ==");
console.log("co 'Nghe ví dụ trước:' = " + (gTxt.indexOf("Nghe ví dụ trước:") >= 0));
console.log("so nut 🔊 trong man = " + [...w.document.querySelectorAll("#app button")].filter(function (b) { return txt(b).indexOf("🔊") >= 0; }).length);
console.log("phaseBarHTML(1) = " + JSON.stringify(w.eval('phaseBarHTML(1)')) + " | phaseBarHTML(2) = " + JSON.stringify(w.eval('phaseBarHTML(2)')));
console.log("D14: man grammar co 'Pha:' = " + (gTxt.indexOf("Pha:") >= 0));

// ---------- D7: ph map + quiz lock ----------
w = fresh();
w.eval('chooseLandingTrack("en");');
console.log("== D7 ph ==");
console.log("phAllOrder 5 dau = " + w.eval('phAllOrder().slice(0,5).join(",")') + " | phNextSym luc sach = " + w.eval('phNextSym()'));
w.eval('openLesson({type:"pron", step: stepById("pron1"), sound: phNextSym(), sub: 0});');
var phTxt = txt(w.document.querySelector("#app"));
console.log("man pron /m/: co 'quiz chỉ mở sau khi' = " + (phTxt.indexOf("quiz chỉ mở sau khi") >= 0) + " | co 'Hoàn thành' = " + (phTxt.indexOf("Hoàn thành") >= 0));
console.log("phMap guide co 'Học xong âm' = " + (phTxt.indexOf("học xong âm") >= 0) + " | doan map text = " + JSON.stringify(phTxt.slice(phTxt.indexOf("Bản đồ 44 âm"), phTxt.indexOf("Bản đồ 44 âm") + 300)));
console.log("DONE-P1");
