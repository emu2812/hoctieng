/* Test dot phuong phap v97 (Giai doan 3 — methods-platform):
   - Flashcard co dien (moi): lat the + tu danh gia 4 muc, anh xa vao SRS
     co san, giu luat tot nghiep box 5, giu lich 1-3-7-14-30.
   - Khoi "Phuong phap hoc goi y" trong bai tu vung EN (CHUA CO -> CO):
     nut Flashcard / Kiem tra tri nho / Lich on, gan dung bo tu nay.
   - SRS thich ung nhe DA CO SAN (khong code moi): dueHard sap fails giam
     dan, buoi on tron lay cau sai cu truoc.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_methods_v97.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__CONTENT = (typeof CONTENT !== 'undefined' ? CONTENT : null);");
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return w;
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); }
function appTxt(w) { return txt(w, "#app"); }
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); }
}

/* ---- Ham moi ton tai ---- */
const w0 = loadWindow();
check("M1 ton tai vocabFlashGrade97 + renderVocabFlash + vocabMethodsHTML97",
  typeof w0.eval("vocabFlashGrade97") === "function" && typeof w0.eval("renderVocabFlash") === "function" && typeof w0.eval("vocabMethodsHTML97") === "function");
check("M2 sw.js CACHE_VERSION len ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0 && swSrc.indexOf("ielts-cache-v304") < 0);

/* ---- Khoi phuong phap trong bai tu vung EN ---- */
const w1 = loadWindow();
w1.eval("openLesson({type:'vocab', setIdx:0})");
    /* v118: khoi "Phuong phap hoc goi y" da roi khoi the tu — 3 nut che do hoc
       nam trong khoi "Them" thu gon, van gan dung bo tu nay. */
    check("M3 bai tu vung KHONG con khoi #vocabMethods97 (v118)", !q(w1, "#vocabMethods97"));
    check("M4 (v120) khoi 'Them' DA BO — the tu khong con nut che do hoc flash/quick/review",
      !q(w1, '[data-meth="flash"]') && !q(w1, '[data-meth="quick"]') && !q(w1, '[data-meth="review"]') && !q(w1, '[data-meth="game"]'),
      appTxt(w1).slice(0, 200));
    check("M5 (v120) nhan 'Cach hoc khac cho bo tu nay' DA BO theo khoi 'Them'", (appTxt(w1) || "").indexOf("Cách học khác cho bộ từ này") < 0);
check("M6 bai tu vung van hien the binh thuong (khong vo man hoc)", !!q(w1, "#cardBig") && !!q(w1, "#vocabMulti"));

/* ---- Che do Flashcard (v120: nut che do hoc tren the da bo — mo truc tiep bang openLesson) ---- */
w1.eval("openLesson({type:'vocabFlash', setIdx:0})");
check("M7 nut Flashcard mo bai vocabFlash", w1.eval("curLesson && curLesson.type") === "vocabFlash" && appTxt(w1).indexOf("Flashcard") >= 0);
const firstW = w1.eval("__CONTENT.vocab[0].cards[0].w");
check("M8 mat truoc hien tu + nut Lat the, CHUA hien nghia, chua co nut danh gia",
  txt(w1, "#cardBig").indexOf(firstW) >= 0 && !!q(w1, "#flFlip") && !q(w1, "#vocabMeaningBody") && !q(w1, "[data-flgrade]"),
  "cardBig=" + txt(w1, "#cardBig"));
click(w1, "#flFlip");
const firstVi = w1.eval("__CONTENT.vocab[0].cards[0].vi");
check("M9 lat the xong hien nghia + du 4 nut tu danh gia",
  !!q(w1, "#vocabMeaningBody") && txt(w1, "#vocabMeaningBody").indexOf(firstVi) >= 0 && qa(w1, "[data-flgrade]").length === 4,
  txt(w1, "#vocabMeaningBody").slice(0, 120));

/* ---- Danh gia "Nho tot" (grade 2) tren the moi: +1 nac, hen +1 ngay ---- */
const w2 = loadWindow();
const t2 = w2.eval("todayStr()");
w2.eval("openLesson({type:'vocabFlash', setIdx:0})");
click(w2, "#flFlip");
click(w2, '[data-flgrade="2"]');
const st2 = w2.eval("state.cards['s0:0']");
check("SUA 31/12 v332 B4: tu danh gia sau khi lat the (data-flgrade) KHONG con tang nac SRS (g=2/3 ha ve 1) — can Linh chot truoc khi gop; M10 Nho tot: the moi GIU nac 0, hen +1 ngay (chi hen lai, khong tang nac)",
  st2 && st2.box === 0 && st2.due === w2.eval("addDaysStr('" + t2 + "', 1)"), JSON.stringify(st2));

/* ---- Danh gia "Rat de" (grade 3) tren the moi: +1 nac, lich thua 1 nac ---- */
const w3 = loadWindow();
const t3 = w3.eval("todayStr()");
w3.eval("openLesson({type:'vocabFlash', setIdx:0})");
click(w3, "#flFlip");
click(w3, '[data-flgrade="3"]');
const st3 = w3.eval("state.cards['s0:0']");
check("SUA 31/12 v332 B4: tu danh gia sau khi lat the KHONG con tang nac SRS (g=2/3 ha ve 1) — can Linh chot truoc khi gop; M11 Rat de: the moi GIU nac 0, hen +1 ngay (chi hen lai, khong tang nac)",
  st3 && st3.box === 0 && st3.due === w3.eval("addDaysStr('" + t3 + "', 1)"), JSON.stringify(st3));

/* ---- "Chua nho" (grade 0) tren the nac 2 den han: giu nac, hen mai ---- */
const w4 = loadWindow();
const t4 = w4.eval("todayStr()");
w4.eval("state.cards['s0:0'] = {box:2, due: todayStr()}; saveState();");
w4.eval("openLesson({type:'vocabFlash', setIdx:0})");
click(w4, "#flFlip");
click(w4, '[data-flgrade="0"]');
const st4 = w4.eval("state.cards['s0:0']");
check("M12 Chua nho: the nac 2 den han GIU nac 2, hen mai",
  st4 && st4.box === 2 && st4.due === w4.eval("addDaysStr('" + t4 + "', 1)"), JSON.stringify(st4));

/* ---- "Kho nho" (grade 1) tren the nac 2: giu nac, hen mai ---- */
const w5 = loadWindow();
const t5 = w5.eval("todayStr()");
w5.eval("state.cards['s0:0'] = {box:2, due: todayStr()}; saveState();");
w5.eval("openLesson({type:'vocabFlash', setIdx:0})");
click(w5, "#flFlip");
click(w5, '[data-flgrade="1"]');
const st5 = w5.eval("state.cards['s0:0']");
check("M13 Kho nho: the nac 2 GIU nac 2, hen mai",
  st5 && st5.box === 2 && st5.due === w5.eval("addDaysStr('" + t5 + "', 1)"), JSON.stringify(st5));

/* ---- Chong tot nghiep som: the nac 4 + Rat de -> nac 5 (khong 6) ---- */
const w6 = loadWindow();
w6.eval("state.cards['s0:0'] = {box:4, due: todayStr()}; saveState();");
w6.eval("openLesson({type:'vocabFlash', setIdx:0})");
click(w6, "#flFlip");
click(w6, '[data-flgrade="3"]');
const st6 = w6.eval("state.cards['s0:0']");
check("SUA 31/12 v332 B4: tu danh gia sau khi lat the KHONG con tang nac SRS (g=2/3 ha ve 1) — can Linh chot truoc khi gop; M14 the nac 4 + Rat de GIU nac 4", st6 && st6.box === 4, JSON.stringify(st6));

/* ---- The da nac 5 khong vao phien; bo thuoc het thi bao ro ---- */
const w7 = loadWindow();
const nCards = w7.eval("__CONTENT.vocab[0].cards.length");
w7.eval("__CONTENT.vocab[0].cards.forEach(function (_, i) { state.cards['s0:' + i] = {box:5, due: addDaysStr(todayStr(), 30)}; }); saveState();");
w7.eval("openLesson({type:'vocabFlash', setIdx:0})");
check("M15 bo thuoc het (toan nac 5) thi bao ro, khong crash",
  appTxt(w7).indexOf("đã thuộc hết") >= 0, appTxt(w7).slice(0, 200));

/* ---- Di het phien: tong ket dem dung so luong tung muc ---- */
const w8 = loadWindow();
const n8 = w8.eval("__CONTENT.vocab[0].cards.length");
w8.eval("openLesson({type:'vocabFlash', setIdx:0})");
let guard = 0;
while (guard < n8 + 2 && !q(w8, "#flAgain")) {
  if (q(w8, "#flFlip")) click(w8, "#flFlip");
  if (q(w8, '[data-flgrade="2"]')) click(w8, '[data-flgrade="2"]');
  guard++;
}
check("M16 di het phien: tong ket ghi dung " + n8 + " the Nho tot",
  !!q(w8, "#flAgain") && appTxt(w8).indexOf("Nhớ tốt: " + n8) >= 0, "guard=" + guard + " :: " + appTxt(w8).slice(0, 300));

/* ---- Nut Kiem tra tri nho + Lich on trong khoi phuong phap ---- */
const w9 = loadWindow();
/* v120: nut che do hoc tren the da bo — mo che do Kiem tra tri nho truc tiep. */
w9.eval("openLesson({type:'vocabQuick', setIdx:0})");
check("M17 (v120) che do Kiem tra tri nho (vocabQuick) van mo duoc truc tiep", w9.eval("curLesson && curLesson.type") === "vocabQuick" && appTxt(w9).indexOf("Kiểm tra nhanh cả bộ") >= 0);
const w10 = loadWindow();
/* v120: nut Lich on tren the da bo — tab On tap van mo duoc truc tiep. */
w10.eval("go('review')");
check("M18 (v120) tab On tap van mo duoc (nut Lich on tren the da bo)", w10.eval("curTab") === "review", "curTab=" + w10.eval("curTab"));

/* ---- Man ket thuc bo tu vung co nut flashcard ---- */
const w11 = loadWindow();
const n11 = w11.eval("__CONTENT.vocab[0].cards.length");
w11.eval("state.pos['vocab:0'] = " + n11 + "; saveState();");
w11.eval("openLesson({type:'vocab', setIdx:0})");
const finBtns = qa(w11, "#app button").filter(function (b) { return (b.textContent || "").indexOf("Học lại bằng flashcard") >= 0; });
check("M19 man xong bo co nut 'Học lại bằng flashcard'", finBtns.length === 1, "tim thay " + finBtns.length);
if (finBtns.length) { finBtns[0].click(); check("M20 nut o man xong bo mo dung vocabFlash", w11.eval("curLesson && curLesson.type") === "vocabFlash"); }
else check("M20 nut o man xong bo mo dung vocabFlash", false, "khong co nut de bam");

/* ---- SRS thich ung nhe DA CO SAN: fails cao on truoc ---- */
const w12 = loadWindow();
w12.eval("state.hard = {k1:{kind:'quiz', q:'q1', options:['a'], a:0, fails:1}, k3:{kind:'quiz', q:'q3', options:['a'], a:0, fails:3}, k5:{kind:'quiz', q:'q5', options:['a'], a:0, fails:5}}; saveState();");
const dueOrder = w12.eval("dueHard().map(function (d) { return d.key; })");
check("M21 dueHard sap fails giam dan (5,3,1) — uu tien sai nhieu",
  JSON.stringify(dueOrder) === '["k5","k3","k1"]', JSON.stringify(dueOrder));
const mixFirst = w12.eval("reviewMixQuestions()[0] && reviewMixQuestions()[0].key");
check("M22 buoi on tron lay cau sai nhieu nhat len dau", mixFirst === "k5", "qs[0].key=" + mixFirst);

/* ---- Khong co che gay ap luc trong phan hoc; khong them state moi ---- */
const w13 = loadWindow();
w13.eval("openLesson({type:'vocabFlash', setIdx:0})");
check("M23 che do flashcard khong co dong ho dem nguoc / hien thi mang",
  !q(w13, '[id*="timer"], [class*="timer"], [id*="countdown"]') && appTxt(w13).indexOf("mất 1 mạng") < 0 && appTxt(w13).indexOf("bảng xếp hạng") < 0);
check("M24 flashcard khong them khoa state moi (chi dung state.cards)",
  w13.eval("typeof state.flash") === "undefined" && w13.eval("typeof state.flashGrade") === "undefined");

/* ---- setIdx sai khong crash ---- */
const w14 = loadWindow();
let crash = false;
try { w14.eval("openLesson({type:'vocabFlash', setIdx:99999})"); } catch (e) { crash = true; }
check("M25 vocabFlash setIdx sai thi thoat an toan, khong crash",
  !crash && w14.eval("curLesson") === null, "curLesson=" + w14.eval("curLesson && curLesson.type"));

console.log("TOTAL pass=" + pass + " fail=" + fail);
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }