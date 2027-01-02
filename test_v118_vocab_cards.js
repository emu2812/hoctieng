/* Probe v118 — the tu vung 4 track (duong nguoi dung that).
   Moi track: vao Luyen tap -> mo nhom G1 (bam summary that) -> mo bo tu
   (bam nut bo that) -> kiem the buoc 0, roi di tiep toi buoc 2 (v118b:
   CHI NGHIA — tu thu nho 28px, KHONG dong hoi) bang cach bam nut that,
   roi toi buoc 3 (v118b: CHI DIEN VAO NGU CANH — tu an "···", dong hoi
   van hien); ZH di tiep toi buoc 4 (v118b: KHONG nhan 'Kieu 4/5' /
   'Buoc nay nho', co nut ghi am #zhPronCheck).
   Chuan v118: tu + cach doc + nghia la thu DUY NHAT to va noi bat; 1 nut
   Nghe; khong cot phai; khong khoi phuong phap; khong dong Powered by
   YouGlish; tien do chi o thanh tren .vk-progress.
   SUA v120 (09/11): nut "Da nghe" doi thanh "Tiep tuc" VA la btn-primary
   (buoc nghe co DUNG 1 nut chinh); khoi "Them" + nut che do hoc DA BO han;
   chan the (chi so "The 1/") DA BO — tien do chi o thanh tren.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v118_vocab_cards.js
   tai ~/workspace/ielts-rebuild/ */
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

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n")); }
catch (e) { evalErr = e.message; }
console.log("EVAL_OK=" + (evalErr === "") + (evalErr ? " ERR=" + evalErr : ""));

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
const d = w.document;
const app = d.querySelector("#app");
function q(s, root) { return (root || d).querySelector(s); }
function qa(s, root) { return Array.prototype.slice.call((root || d).querySelectorAll(s)); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function fsOf(el) { try { return parseFloat(w.getComputedStyle(el).fontSize) || 0; } catch (e) { return 0; } }
function noClosedAncestor(el) {
  if (!el) return false;
  var n = el;
  while (n) { if (n.tagName === "DETAILS" && !n.open) return false; n = n.parentElement; }
  return true;
}
function choiceAttr(t) { return t === "en" ? "vkchoice" : t === "zh" ? "zhchoice" : "ttchoice"; }
function nextBtnId(t) { return t === "en" ? "vocabChoiceNext" : t === "zh" ? "zhChoiceNext" : "ttChoiceNext"; }
function heardBtnId(t) { return t === "en" ? "vocabHeardNext" : t === "zh" ? "zhHeardNext" : "ttHeardNext"; }
function listenModelId(t) { return t === "en" ? "vocabListenModel" : t === "zh" ? "zhListenModel" : "ttListenModel"; }
function listenBtnId(t) { return t === "en" ? "btnSpeak" : t === "zh" ? "zhListen" : "ttListen"; }
function wordSel(t) { return t === "zh" ? "#zhCardHan" : "#cardBig"; }

async function openVocabCard(t) {
  const sw = d.querySelector('[data-track-switch="' + t + '"]');
  if (sw) sw.click();
  await sleep(80);
  const tab = d.querySelector('[data-tab="practice"]');
  if (tab) tab.click();
  await sleep(80);
  const g1 = app.querySelector('[data-g6="G1"]');
  if (!g1) return null;
  if (!g1.open) { const sm = g1.querySelector(":scope > summary"); if (sm) sm.click(); await sleep(60); }
  if (t === "en") {
    const vg = d.querySelector("#practiceGrpVocab");
    if (vg && !vg.open) { const vsm = vg.querySelector(":scope > summary"); if (vsm) vsm.click(); await sleep(60); }
  }
  let btn = null;
  if (t === "en") btn = app.querySelector("#practiceGrpVocab [data-vocabset]") || app.querySelector("[data-vocabset]");
  else if (t === "zh") btn = app.querySelector('[data-zhset]');
  else if (t === "tc") btn = app.querySelector('[data-tcstep^="v"]');
  else btn = app.querySelector('[data-tpstep^="v"]');
  if (!btn) return null;
  // Mo het cac details to tien dang dong (bo tu nam trong nhom gap theo band/cap).
  let n = btn.parentElement;
  while (n) {
    if (n.tagName === "DETAILS" && !n.open) { const sm = n.querySelector(":scope > summary"); if (sm) { sm.click(); await sleep(40); } }
    n = n.parentElement;
  }
  if (!noClosedAncestor(btn)) return "hidden";
  btn.click();
  await sleep(80);
  return btn;
}

async function passChoiceStep(t) {
  const attr = choiceAttr(t), nb = nextBtnId(t);
  for (let i = 0; i < 6; i++) {
    if (d.querySelector("#" + nb)) return true;
    const btns = qa("[data-" + attr + "]");
    if (!btns.length) return false;
    btns[i % btns.length].click();
    await sleep(60);
  }
  return !!d.querySelector("#" + nb);
}

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  check("C0 sw.js CACHE_VERSION la ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);

  for (const t of ["en", "zh", "tc", "tp"]) {
    const opened = await openVocabCard(t);
    check(t + ": mo duoc the tu bang nut bo that trong G1", !!opened && opened !== "hidden", String(opened && opened.textContent ? norm(opened.textContent).slice(0, 60) : opened));
    if (!opened || opened === "hidden") continue;
    const card = app.querySelector(".vocab-card");
    check(t + ": the tu render (.vocab-card)", !!card);
    if (!card) continue;
    const wordEl = q(wordSel(t), card);
    const focusEl = q(".vocab-focus-line", card);
    check(t + ": tu to nhat the (>=56px)", !!wordEl && fsOf(wordEl) >= 56, "fs=" + (wordEl && fsOf(wordEl)));
    check(t + ": dong trong tam (cach doc + nghia) co class vocab-focus-line, >=24px", !!focusEl && fsOf(focusEl) >= 24 && norm(focusEl.textContent).length > 0, "fs=" + (focusEl && fsOf(focusEl)));
    check(t + ": tu to hon dong trong tam", !!wordEl && !!focusEl && fsOf(wordEl) > fsOf(focusEl));
    check(t + ": khong con nut 'Nghe giong mau' trung (" + listenModelId(t) + ")", !q("#" + listenModelId(t)));
    const lb = q("#" + listenBtnId(t));
    check(t + ": con dung 1 nut Nghe tren the (" + listenBtnId(t) + ")", !!lb && /Nghe/.test(lb.textContent || ""));
    const hn = q("#" + heardBtnId(t));
    check(t + ": nut sang buoc la 'Tiếp tục →' VA la btn-primary (v120: buoc nghe co DUNG 1 nut chinh)", !!hn && hn.className.includes("btn-primary") && /Tiếp tục/.test(hn.textContent || ""));
    check(t + ": khong con khoi #vocabMethods97 tren the", !q("#vocabMethods97"));
    check(t + ": khong con chu 'Phuong phap hoc goi y' tren the", norm(app.textContent).indexOf("Phương pháp học gợi ý") < 0);
    check(t + ": khong con dong 'Powered by YouGlish.com'", norm(app.textContent).indexOf("Powered by YouGlish.com") < 0);
    check(t + ": khong con cot phai 'TIEN TRINH CUA BAN' tren the", !app.querySelector(".bento-side"));
    const up = q("#u7Position");
    check(t + ": dong vi tri #u7Position an tren the", !up || up.style.display === "none" || norm(up.textContent) === "");
    check(t + ": khong con thanh tien do 5 nac (.bar) tren the", !q(".vocab-card .bar"));
    const footP = qa("p", app).find(function (p) { return /Thẻ \d+\//.test(norm(p.textContent)); });
    check(t + ": bo dem chu 'Thẻ 1/N · Bước 1/5' CO mat o chan the (v170 N4: EN/ZH N=20, TC N=12 Dot A bo A1 moi, TP N=20) (SUA 19/12 v308 Dot A: TC 15->12 do bo TC dau tien gio la v381 bo A1 moi 12 the; SUA 20/12 v308 Dot B verifier: G2 dedup xoa the trung welcome da co o bo 353, bo 381 con 11 the, tu rieng 6153 khong doi) (SUA 21/12 v311 run13-fix: TP 15->20 do bo TP dau tien gio la v428 bo 'Chao hoi va gioi thieu' 20 the (L-08)) + tien do o thanh tren .vk-progress", !!footP && norm(footP.textContent).indexOf((t === "en") ? "Thẻ 1/21 · Bước 1/5" : (t === "tc") ? "Thẻ 1/11 · Bước 1/5" : "Thẻ 1/20 · Bước 1/5" /* SUA 31/12 v332: EN 1/20->1/21 do bo 24 +1 the like A12; ZH van 1/20 */) >= 0 && !!q(".vk-progress"), norm(footP && footP.textContent).slice(0, 80));
    const photo = q("[data-photoentry]");
    check(t + ": the tu KHONG con nut chup anh (v118c: go han khoi the — chi con muc lon o G1)", !photo, "tim thay=" + (photo ? (photo.textContent || "").trim().slice(0, 40) : "khong"));
    const them = qa("details").find(function (el) { const s = el.querySelector(":scope > summary"); return s && /^Thêm/.test(norm(s.textContent)); });
    check(t + ": (v120) khoi 'Them' DA BO han (khong con details 'Thêm')", !them);
    check(t + ": (v120) KHONG con nut che do hoc nao tren the (khoi 'Them' da bo)", !q('[data-meth="flash"]') && !q('[data-meth="quick"]') && !q('[data-meth="review"]'));

    // Di toi buoc 2 (v118b: CHI NGHIA): bam Da nghe -> tu thu nho 28px lam de bai, KHONG dong hoi.
    const hn2 = q("#" + heardBtnId(t));
    if (hn2) { hn2.click(); await sleep(60); }
    const word2 = q(wordSel(t), app);
    check(t + ": buoc 2 tu thu nho 28px (step2word, lam de bai)", !!word2 && word2.className.indexOf("step2word") >= 0 && fsOf(word2) === 28, "fs=" + (word2 && fsOf(word2)) + " cls=" + (word2 && word2.className));
    check(t + ": buoc 2 KHONG con dong hoi 20px lap tu", !q(".vocab-card p[style*='font-size:20px']"));
    // Tra loi dung buoc chon nghia -> bam Sang buoc -> buoc 3 (v118b: CHI DIEN VAO NGU CANH).
    const ok1 = await passChoiceStep(t);
    check(t + ": tra loi dung buoc chon nghia, hien nut sang buoc", ok1);
    if (ok1) { const nb1 = q("#" + nextBtnId(t)); if (nb1) nb1.click(); await sleep(60); }
    const word3 = q(wordSel(t), app);
    check(t + ": buoc 3 tu an thanh '···' (dap an khong bay san)", !!word3 && norm(word3.textContent) === "···", "big=" + (word3 && norm(word3.textContent)));
    check(t + ": buoc 3 dong hoi van hien (cau ngu canh / nghia lam de bai)", !!q(".vocab-card p[style*='font-size:20px']"));

    if (t === "zh") {
      // Di tiep toi buoc 4: tra loi dung buoc dung trong cau -> bam Sang buoc ghi am.
      const ok2 = await passChoiceStep(t);
      check("zh: tra loi dung buoc dung trong cau, hien nut sang buoc ghi am", ok2);
      if (ok2) { const nb2 = q("#zhChoiceNext"); if (nb2) nb2.click(); await sleep(60); }
      check("zh: buoc 4 (v118b) KHONG con nhan 'Kieu 4/5' / 'Buoc nay nho'; co nut doc to #zhT1Rec (SUA 11/12 v294)", norm(app.textContent).indexOf("Kiểu 4/5") < 0 && norm(app.textContent).indexOf("Bước này nhớ:") < 0 && !!q("#zhT1Rec"), norm(app.textContent).slice(0, 200));
    }
    // Ve lai Luyen tap cho track sau.
    const tab2 = d.querySelector('[data-tab="practice"]');
    if (tab2) tab2.click();
    await sleep(60);
  }

  // Kiem truc tiep helper: chu khong co du lieu net thi khong hien ghi chu trong.
  const strokeEmpty = w.eval("(function(){ try { return zhStrokeAreaHTML({han:'\u9f98'}); } catch(e){ return 'ERR:'+e.message; } })()");
  check("ZH: zhStrokeAreaHTML(chu khong co net) tra ve chuoi rong", strokeEmpty === "", JSON.stringify(strokeEmpty));

  console.log("DONE passes=" + passes + " fails=" + fails);
  process.exitCode = fails ? 1 : 0;
})();