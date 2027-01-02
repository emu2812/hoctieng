/* Probe v118c — the tu vung: BO NUT VIDEO O BUOC 2 + THU GON THE + CAT GON DAY THE BUOC 2
   + MUC LON CHUP ANH RIENG O G1 (duong nguoi dung that).
   Moi track: vao Luyen tap -> mo nhom G1 (bam summary that) -> mo bo tu
   (bam nut bo that) -> di qua cac buoc bang nut that + tra loi dung.
   Chuan v118c (Bui 08:19, anh dien thoai that the EN "question" buoc 2):
   - NGUYEN NHAN khoang trang: slot video rong (.yg-slot) van giu min-height
     220px truoc khi bam nut (video chi nap sau khi bam) + <p> trang thai rong
     van chiem margin. Sau sua: slot trong co min-height tinh duoc = 0px
     (truoc v118c = 220px); chi khi co video moi giu 220px.
   - Buoc 2 (CHI NGHIA): BO nut video "Xem nguoi ban dia noi" (#ygBox /
     #ygLoadBtn) o CA 4 track; GIU nut Nghe (#btnSpeak / #zhListen / #ttListen);
     hang .vocab-pron gap han (display:none) o buoc 2.
   - Buoc 1/3/4: video VAN con (EN/ZH); TC/TP von khong co video (baseline).
   - Buoc 3 cung thu gon: slot trong van 0px cho toi khi bam nut video.
   Chuan v118c mo rong (Bui 08:24, day the buoc 2 qua thua): buoc 2 BO nut
   Phat am (#btnPronounce EN / #zhMirrorBtn ZH; TC/TP von khong co nut nay
   o buoc 2); nut Nghe + The truoc con lai nho, lang (btn-sm); buoc 3 tro
   lai binh thuong (Phat am tro lai, Nghe ve co thuong).
   v120 (Bui 12:05 09/11): the don gian nhu Duolingo/Memrise — BO HAN nut
   "The truoc" + nut "Bo qua" + nut "Quay lai"; video chi o buoc nghe; nut
   Phat am/Soi guong chi o buoc phat am; moi man dung 1 nut chinh "Tiep tuc".
   Cac assert duoi day da doi theo v120 (xem probe moi test_v120_simple_card.js).
   Chuan v118c doi huong (Bui 08:30, THAY THE viec doi nut chup anh vao khoi
   Them): nut "Chup anh them tu" GO HAN khoi the tu o MOI buoc, ca 4 track;
   thay vao do la MUC LON RIENG o khu Tu vung G1 (tieu de + nut TO btn-primary
   20px + dong cong dung), gan bo "Tu cua toi" (tu chup anh them vao bo nay);
   bam nut lon -> sang tab Cua toi, mo dung khu chup anh (#photoWordSection).
   NGUONG DO KHOANG TRONG (jsdom khong co layout that): slot video trong
   phai co min-height tinh duoc = 0px (khong phai 220px), va hang .vocab-pron
   o buoc 2 phai display:none — ca hai deu cho chieu cao danh san = 0px.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v118c_card_tight.js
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
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;"); }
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
function mhOf(el) { try { return w.getComputedStyle(el).minHeight || ""; } catch (e) { return ""; } }
function dispOf(el) { try { return w.getComputedStyle(el).display || ""; } catch (e) { return ""; } }
function ev(x) { return w.eval(x); }
function noClosedAncestor(el) {
  if (!el) return false;
  var n = el;
  while (n) { if (n.tagName === "DETAILS" && !n.open) return false; n = n.parentElement; }
  return true;
}
function choiceAttr(t) { return t === "en" ? "vkchoice" : t === "zh" ? "zhchoice" : "ttchoice"; }
function nextBtnId(t) { return t === "en" ? "vocabChoiceNext" : t === "zh" ? "zhChoiceNext" : "ttChoiceNext"; }
function heardBtnId(t) { return t === "en" ? "vocabHeardNext" : t === "zh" ? "zhHeardNext" : "ttHeardNext"; }
function listenId(t) { return t === "en" ? "btnSpeak" : t === "zh" ? "zhListen" : "ttListen"; }
function wordSel(t) { return t === "zh" ? "#zhCardHan" : "#cardBig"; }

async function openVocabCard(t) {
  const sw = d.querySelector('[data-track-switch="' + t + '"]');
  if (sw) sw.click();
  await sleep(80);
  const tab = d.querySelector('[data-tab="practice"]');
  if (tab) tab.click();
  await sleep(80);
  /* SUA 22/12 v313 GD3 (muc 5): cum G1–G5 nay nam trong #s2SkillFold (dong mac dinh) — mo fold truoc thi G1 moi thay duoc. */
  const sf = app.querySelector("#s2SkillFold");
  if (sf && !sf.open) { const smf = sf.querySelector(":scope > summary"); if (smf) smf.click(); await sleep(60); }
  const g1 = app.querySelector('[data-g6="G1"]');
  if (!g1) return null;
  if (!g1.open) { const sm = g1.querySelector(":scope > summary"); if (sm) sm.click(); await sleep(60); }
  if (t === "en") {
    const vg = d.querySelector("#practiceGrpVocab");
    if (vg && !vg.open) { const vsm = vg.querySelector(":scope > summary"); if (vsm) vsm.click(); await sleep(60); }
  }
  let btn = null, stepId = null;
  if (t === "en") btn = app.querySelector("#practiceGrpVocab [data-vocabset]") || app.querySelector("[data-vocabset]");
  else if (t === "zh") btn = app.querySelector('[data-zhset]');
  else if (t === "tc") { btn = app.querySelector('[data-tcstep^="v"]'); stepId = btn && btn.getAttribute("data-tcstep"); }
  else { btn = app.querySelector('[data-tpstep^="v"]'); stepId = btn && btn.getAttribute("data-tpstep"); }
  if (!btn) return null;
  let n = btn.parentElement;
  while (n) {
    if (n.tagName === "DETAILS" && !n.open) { const sm = n.querySelector(":scope > summary"); if (sm) { sm.click(); await sleep(40); } }
    n = n.parentElement;
  }
  if (!noClosedAncestor(btn)) return "hidden";
  btn.click();
  await sleep(80);
  return { btn: btn, stepId: stepId };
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

function slotState() {
  const slot = q("#ygSlot");
  if (!slot) return { has: false, empty: null, mh: null };
  return { has: true, empty: slot.childNodes.length === 0, mh: mhOf(slot) };
}

// v118c mo rong (Bui 08:30): muc lon "Chup anh them tu" o khu Tu vung G1.
// Mo tab Luyen tap -> G1 -> (EN: mo them #practiceGrpVocab) -> thay muc.
async function openVocabGroup(t) {
  const sw = d.querySelector('[data-track-switch="' + t + '"]');
  if (sw) sw.click();
  await sleep(80);
  const tab = d.querySelector('[data-tab="practice"]');
  if (tab) tab.click();
  await sleep(80);
  /* SUA 22/12 v313 GD3 (muc 5): cum G1–G5 nay nam trong #s2SkillFold (dong mac dinh) — mo fold truoc thi G1 moi thay duoc. */
  const sf = app.querySelector("#s2SkillFold");
  if (sf && !sf.open) { const smf = sf.querySelector(":scope > summary"); if (smf) smf.click(); await sleep(60); }
  const g1 = app.querySelector('[data-g6="G1"]');
  if (!g1) return null;
  if (!g1.open) { const sm = g1.querySelector(":scope > summary"); if (sm) sm.click(); await sleep(60); }
  if (t === "en") {
    const vg = d.querySelector("#practiceGrpVocab");
    if (vg && !vg.open) { const vsm = vg.querySelector(":scope > summary"); if (vsm) vsm.click(); await sleep(60); }
  }
  return g1;
}
function photoBigId(t) { return "photoEntryBig" + (t === "en" ? "En" : t === "zh" ? "Zh" : t === "tc" ? "Tc" : "Tp"); }
function checkPhotoBig(t) {
  const sec = q("#" + photoBigId(t));
  const btn = sec ? sec.querySelector("[data-photoentry]") : null;
  check(t + ": muc lon Chup anh them tu TON TAI o khu Tu vung G1 (id " + photoBigId(t) + ")", !!sec, sec ? sec.id : "khong thay");
  check(t + ": muc lon THAY DUOC (khong nam trong details dong)", !!sec && noClosedAncestor(sec));
  check(t + ": muc lon co tieu de + dong cong dung 'Chup mot do vat'", !!sec && norm(sec.textContent).includes("Chụp ảnh thêm từ") && norm(sec.textContent).includes("Chụp một đồ vật"));
  check(t + ": nut chup anh TO, noi bat (co 20px, nen ho phach, KHONG phai nut chinh btn-primary — giu luat 1 nut chinh/tab)", !!btn && btn.style.fontSize === "20px" && btn.className.indexOf("btn-primary") < 0 && (btn.getAttribute("style") || "").indexOf("#B45309") >= 0, btn ? "class=" + btn.className + " fs=" + btn.style.fontSize : "khong thay nut");
  return btn;
}

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  check("C0 sw.js CACHE_VERSION la ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("C1 CSS: slot video chi giu 220px khi co noi dung (:not(:empty))", /\.yg-slot:not\(:empty\)\{min-height:220px\}/.test(htmlSrc));
  check("C2 CSS: khong con quy tac slot rong giu 220px", !/\.native-vid \.yg-slot\{min-height:220px\}/.test(htmlSrc));
  check("C3 CSS: dong trang thai video rong bi an (khong de margin <p> rong)", /\.yg-status:empty\{display:none\}/.test(htmlSrc));

  // v118c mo rong (Bui 08:30): bam nut lon o G1 (EN) -> sang tab Cua toi, mo dung khu chup anh.
  {
    await openVocabGroup("en");
    const bigBtn = q("#photoEntryBigEn [data-photoentry]");
    check("EN: muc lon o G1 co nut chup anh de bam", !!bigBtn);
    if (bigBtn) { bigBtn.click(); await sleep(80); }
    check("EN: sau khi bam nut lon: curTab = mineSettings (SUA 22/12 v313 GD3 muc 2: form chup anh doi sang man Cai dat)", ev("curTab") === "mineSettings", "curTab=" + ev("curTab"));
    const det = q("#mineGrpSupplement");
    check("EN: khu Bo sung mo ra + co #photoWordSection + nut Chup/Chon anh", !!det && det.open === true && !!q("#photoWordSection") && !!q("#phFCamera") && !!q("#phFPick"));
  }

  for (const t of ["en", "zh", "tc", "tp"]) {
    await openVocabGroup(t);
    checkPhotoBig(t);
    const opened = await openVocabCard(t);
    check(t + ": mo duoc the tu bang nut bo that trong G1", !!opened && opened !== "hidden", String(opened && opened.btn ? norm(opened.btn.textContent).slice(0, 60) : opened));
    if (!opened || opened === "hidden") continue;
    const hasVideoTrack = (t === "en" || t === "zh");

    // ---- Buoc 1: video con (EN/ZH); TC/TP von khong co video ----
    if (hasVideoTrack) {
      check(t + ": buoc 1 video con (#ygBox + nut Xem nguoi ban dia noi)", !!q("#ygBox") && !!q("#ygLoadBtn"));
      const s1 = slotState();
      check(t + ": buoc 1 slot video TRONG (chua bam nut) + min-height tinh duoc = 0px (truoc v118c: 220px)", s1.has && s1.empty === true && s1.mh === "0px", "empty=" + s1.empty + " mh=" + s1.mh);
      const st1 = q("#ygBox .yg-status");
      check(t + ": buoc 1 dong trang thai video rong bi an (display:none)", !!st1 && dispOf(st1) === "none");
    } else {
      check(t + ": buoc 1 khong co video (TC/TP von khong co #ygBox — baseline)", !q("#ygBox") && !q("#ygLoadBtn"));
      check(t + ": buoc 1 nut Nghe con", !!q("#" + listenId(t)));
    }
    check(t + ": buoc 1 the tu KHONG con nut chup anh (da go han — chi con muc lon o G1)", qa("[data-photoentry]").length === 0, "dem=" + qa("[data-photoentry]").length);

    // ---- Buoc 2: BO video, GIU Nghe, hang pron gap han ----
    const hn = q("#" + heardBtnId(t));
    if (hn) { hn.click(); await sleep(60); }
    const wordEl = q(wordSel(t), app);
    check(t + ": buoc 2 KHONG con nut video (#ygBox + #ygLoadBtn deu mat)", !q("#ygBox") && !q("#ygLoadBtn"));
    if (hasVideoTrack) {
      const pron = q(".vocab-pron");
      check(t + ": buoc 2 hang .vocab-pron gap han (display:none, khong de khoang trong)", !!pron && pron.style.display === "none" && dispOf(pron) === "none", "inline=" + (pron && pron.style.display) + " computed=" + (pron && dispOf(pron)));
    }
    check(t + ": buoc 2 nut Nghe VAN con (" + listenId(t) + ")", !!q("#" + listenId(t)));
    check(t + ": buoc 2 tu van thu nho 28px (step2word — giu luat v118b)", !!wordEl && wordEl.className.indexOf("step2word") >= 0 && fsOf(wordEl) === 28, "fs=" + (wordEl && fsOf(wordEl)));
    check(t + ": buoc 2 the tu KHONG con nut chup anh (da go han — chi con muc lon o G1)", qa("[data-photoentry]").length === 0, "dem=" + qa("[data-photoentry]").length);
    // ---- v118c (Bui 08:24): CAT GON DAY THE BUOC 2 — chi giu Nghe + The truoc (nho, lang) ----
    if (t === "en") {
      check(t + ": buoc 2 KHONG con nut Phat am (#btnPronounce)", !q("#btnPronounce"));
      check(t + ": buoc 2 nut Nghe co thuong (khong btn-sm — v120: Nghe la nut phu, chi Tiep tuc la chinh)", !!q("#btnSpeak") && q("#btnSpeak").className.indexOf("btn-sm") < 0);
      check(t + ": buoc 2 KHONG con nut The truoc (v120 bo — thoat bang X)", !q("#btnPrev"));
    } else if (t === "zh") {
      check(t + ": buoc 2 KHONG con nut Soi guong (#zhMirrorBtn — Phat am cua ZH)", !q("#zhMirrorBtn"));
      check(t + ": buoc 2 nut Nghe co thuong (khong btn-sm — v120)", !!q("#zhListen") && q("#zhListen").className.indexOf("btn-sm") < 0);
      check(t + ": buoc 2 KHONG con nut The truoc (v120 bo)", !q("#zhPrev"));
    } else {
      check(t + ": buoc 2 KHONG co nut Phat am (TC/TP von khong co nut nay o buoc 2 — baseline)", !q("#ttPronBtn") && !q("#ttPronDone") && !q("#ttPronNext"));
      check(t + ": buoc 2 nut Nghe co thuong (khong btn-sm — v120)", !!q("#ttListen") && q("#ttListen").className.indexOf("btn-sm") < 0);
    }
    const ok1 = await passChoiceStep(t);
    check(t + ": buoc 2 tra loi duoc, hien nut sang buoc", ok1);
    if (ok1) { const nb1 = q("#" + nextBtnId(t)); if (nb1) nb1.click(); await sleep(60); }

    // ---- Buoc 3: video TRO LAI (EN/ZH); slot van gap cho toi khi bam nut ----
    if (hasVideoTrack) {
      check(t + ": buoc 3 video KHONG tro lai (v120: video chi o buoc nghe)", !q("#ygBox") && !q("#ygLoadBtn"));
      const pron3 = q(".vocab-pron");
      check(t + ": buoc 3 hang .vocab-pron GAP (display:none — cot pron chi hien o buoc nghe + buoc phat am)", !!pron3 && pron3.style.display === "none" && dispOf(pron3) === "none", "inline=" + (pron3 && pron3.style.display) + " computed=" + (pron3 && dispOf(pron3)));
      check(t + ": buoc 3 khong con slot video (#ygSlot mat — khong co video o buoc 3)", !q("#ygSlot"));
    } else {
      check(t + ": buoc 3 van khong co video (TC/TP baseline)", !q("#ygBox") && !q("#ygLoadBtn"));
      check(t + ": buoc 3 tu an thanh '···'", !!q(wordSel(t), app) && norm(q(wordSel(t), app).textContent) === "···");
    }
    check(t + ": buoc 3 the tu KHONG con nut chup anh (da go han — chi con muc lon o G1)", qa("[data-photoentry]").length === 0, "dem=" + qa("[data-photoentry]").length);
    // v118c (Bui 08:24): buoc 3 tro lai binh thuong (nut Phat am + co chu Nghe tro lai).
    if (t === "en") {
      check(t + ": buoc 3 KHONG con nut Phat am (v120: Phat am chi o buoc 4)", !q("#btnPronounce"));
      check(t + ": buoc 3 nut Nghe co thuong (khong btn-sm)", !!q("#btnSpeak") && q("#btnSpeak").className.indexOf("btn-sm") < 0);
    } else if (t === "zh") {
      check(t + ": buoc 3 KHONG con nut Soi guong (v120: Soi guong chi o buoc 4)", !q("#zhMirrorBtn"));
      check(t + ": buoc 3 nut Nghe co thuong (khong btn-sm)", !!q("#zhListen") && q("#zhListen").className.indexOf("btn-sm") < 0);
    } else {
      check(t + ": buoc 3 nut Nghe tro ve co thuong (khong btn-sm)", !!q("#ttListen") && q("#ttListen").className.indexOf("btn-sm") < 0);
    }
    const ok2 = await passChoiceStep(t);
    check(t + ": buoc 3 tra loi duoc, hien nut sang buoc", ok2);
    if (ok2) { const nb2 = q("#" + nextBtnId(t)); if (nb2) nb2.click(); await sleep(60); }

    // ---- Buoc 4: video VAN con (EN/ZH); TC/TP khong co video ----
    if (hasVideoTrack) {
      check(t + ": buoc 4 video KHONG con (v120: video chi o buoc nghe)", !q("#ygBox") && !q("#ygLoadBtn"));
      const pron4 = q(".vocab-pron");
      check(t + ": buoc 4 hang .vocab-pron HIEN (guong/ket qua cham o buoc phat am)", !!pron4 && pron4.style.display !== "none" && dispOf(pron4) !== "none", "inline=" + (pron4 && pron4.style.display) + " computed=" + (pron4 && dispOf(pron4)));
      /* v124: nut chinh buoc 4 la nut Doc to tang 1 (#enT1Rec/#zhT1Rec); nut guong
         (#btnPronounce/#zhMirrorBtn) chi la nut phu (chi camera, khong cham). */
      if (t === "en") check(t + ": buoc 4 nut Doc to #enT1Rec CO (nut chinh cua buoc phat am), KHONG guong the tu (SUA 11/12 v294)", !!q("#enT1Rec") && q("#enT1Rec").className.indexOf("btn-primary") >= 0 && !q("#btnPronounce"));
      else check(t + ": buoc 4 nut Doc to #zhT1Rec CO (nut chinh cua buoc phat am), nut guong #zhMirrorBtn chi la nut phu", !!q("#zhT1Rec") && q("#zhT1Rec").className.indexOf("btn-primary") >= 0 && !!q("#zhMirrorBtn") && q("#zhMirrorBtn").className.indexOf("btn-primary") < 0);
    } else {
      check(t + ": buoc 4 khong co video (TC/TP baseline)", !q("#ygBox") && !q("#ygLoadBtn"));
    }
    check(t + ": buoc 4 the tu KHONG con nut chup anh (da go han — chi con muc lon o G1)", qa("[data-photoentry]").length === 0, "dem=" + qa("[data-photoentry]").length);

    // Ve lai Luyen tap cho track sau.
    const tab2 = d.querySelector('[data-tab="practice"]');
    if (tab2) tab2.click();
    await sleep(60);
  }

  console.log("\nV118C_SUMMARY passes=" + passes + " fails=" + fails);
  process.exit(fails ? 1 : 0);

  function clickEl(sel) { const el = d.querySelector(sel); if (el) el.click(); }
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });