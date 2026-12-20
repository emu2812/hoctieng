/* Probe v118 — trang chu + the loc Luyen tap (N1) + On tap ZH (N2).
   Duong nguoi dung: chuyen track bang nut that, bam tab that, bam nut
   "Tim bai" that, mo details that.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v118_home_filter.js
   tai ~/workspace/ielts-rebuild/ */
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
function switchTrack(t) {
  const sw = d.querySelector('[data-track-switch="' + t + '"]');
  if (sw) sw.click();
}
function openTab(tab) {
  const el = d.querySelector('[data-tab="' + tab + '"]');
  if (el) el.click();
}
function openDetails(el) {
  if (!el) return false;
  if (!el.open) { const sm = el.querySelector(":scope > summary"); if (sm) { sm.click(); return true; } return false; }
  return true;
}

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  /* ---- Trang chu 4 track: y chinh + bang tien do ---- */
  for (const t of ["en", "zh", "tc", "tp"]) {
    switchTrack(t);
    await sleep(80);
    openTab("home");
    await sleep(80);
    const strip = q("#homeStatusStrip");
    const st = strip ? norm(strip.textContent) : "";
    /* SUA v267 TRIAGE-B (A3): "Tiến độ chặng: X/Y bước" chi giu trong hero, BO khoi
       stat-strip — strip gio hien chip den han on (homeDueStripHTML, da do:
       "Không có mục đến hạn ôn" khi due=0). */
    check("home-" + t + ": strip KHONG con 'Tien do chang' (A3: chi con trong hero) + co chip den han on", !!strip && st.indexOf("Tiến độ chặng") < 0 && st.indexOf("đến hạn ôn") >= 0, st.slice(0, 160));
    check("home-" + t + ": strip KHONG con 'Den han on' (SUA 17/11 v213 P4-6/P5-V1: bo 'Đến hạn ôn: N mục' khoi dai hero; so den han chi con o the hero 'Ôn trước'/muc VIỆC HÔM NAY/Ho so)", !!strip && st.indexOf("Đến hạn ôn") < 0, st.slice(0, 160));
    check("home-" + t + ": strip van co chuoi ngay + XP + phut hom nay", !!strip && /Chuỗi \d+ ngày/.test(st) && /XP/.test(st) && /Hôm nay/.test(st));
    check("home-" + t + ": van co 1 the tiep theo (next-card)", qa(".next-card").length === 1);
  }

  /* ---- N1: the loc Luyen tap o ca 4 track ---- */
  const examOf = { en: "IELTS", zh: "HSK", tc: "TOEIC", tp: "TOPIK" };
  for (const t of ["en", "zh", "tc", "tp"]) {
    switchTrack(t);
    await sleep(80);
    openTab("practice");
    await sleep(80);
    const card = q("#practiceFilterCard");
    check("filter-" + t + ": co the loc #practiceFilterCard", !!card);
    if (!card) continue;
    check("filter-" + t + ": the loc nam NGOAI 6 nhom (khong bi gom vao cum)", !card.closest('[data-g6]'));
    const examSel = q("#pfExam");
    check("filter-" + t + ": muc tieu thi mac dinh la " + examOf[t], !!examSel && examSel.value === examOf[t], "value=" + (examSel && examSel.value));
    const bandOpts = qa("#pfBand option").map(function (o) { return o.value; });
    if (t === "zh") check("filter-zh: muc trinh do la HSK 1-6", ["HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5", "HSK 6"].every(function (v) { return bandOpts.indexOf(v) >= 0; }), bandOpts.join(","));
    if (t === "tc") check("filter-tc: muc trinh do la ten chang TOEIC", bandOpts.some(function (v) { return v.indexOf("Chặng 450") === 0; }), bandOpts.join(" | ").slice(0, 120));
    if (t === "tp") check("filter-tp: muc trinh do la ten chang TOPIK", bandOpts.length > 1 && bandOpts.some(function (v) { return /Cấp|Chặng|TOPIK/.test(v); }), bandOpts.join(" | ").slice(0, 120));
    if (t === "en") check("filter-en: muc trinh do van la band IELTS", bandOpts.some(function (v) { return /Band/.test(v); }), bandOpts.slice(0, 3).join(","));
    openDetails(card);
    await sleep(40);
    const go = q("#pfGo");
    if (go) { go.click(); await sleep(60); }
    const res = q("#pfResults");
    const rt = res ? norm(res.textContent) : "";
    const m = rt.match(/Tìm thấy (\d+) bài/);
    check("filter-" + t + ": bam 'Tim bai' mac dinh tim thay bai (>0)", !!m && +m[1] > 0, rt.slice(0, 100));
    // Loc theo ky nang Tu vung.
    const sk = q("#pfSkill");
    if (sk) { sk.value = "Từ vựng"; }
    if (go) { go.click(); await sleep(60); }
    const rt2 = res ? norm(res.textContent) : "";
    const m2 = rt2.match(/Tìm thấy (\d+) bài/);
    check("filter-" + t + ": loc ky nang 'Tu vung' tim thay bai (>0)", !!m2 && +m2[1] > 0, rt2.slice(0, 100));
    // Bam ket qua dau tien -> mo bai that (TC/TP render truc tiep, khong
    // set curLesson — nhan biet bang viec roi khoi tab Luyen tap + co tieu de bai).
    const first = res ? res.querySelector("[data-pfidx]") : null;
    if (first) { first.click(); await sleep(80); }
    const openedType = w.eval("curLesson && curLesson.type");
    const leftPractice = !q("#practiceFilterCard");
    const hasLesson = !!openedType || !!app.querySelector(".vocab-card") || !!q("h2");
    check("filter-" + t + ": bam ket qua dau tien mo duoc bai (" + openedType + ")", leftPractice && hasLesson);
    openTab("practice");
    await sleep(60);
  }

  /* ---- N1: doi muc tieu thi sang track khac thi bao chuyen track ---- */
  switchTrack("zh");
  await sleep(80);
  openTab("practice");
  await sleep(80);
  const cardZh = q("#practiceFilterCard");
  openDetails(cardZh);
  await sleep(40);
  const examZh = q("#pfExam");
  if (examZh) examZh.value = "TOEIC";
  const goZh = q("#pfGo");
  if (goZh) { goZh.click(); await sleep(60); }
  const resZh = q("#pfResults");
  check("filter-zh: chon muc tieu TOEIC thi bao chuyen track + co nut chuyen", !!resZh && /Bạn đang ở track/.test(norm(resZh.textContent)) && !!q("#pfSwitchTrack"), norm(resZh && resZh.textContent).slice(0, 120));

  /* ---- N2: On tap ZH — video on them doi sang Luyen tap (v267 D-S09) ----
     On tap chi con 1 dong link #reviewVideoLink sang Luyen tap; details video
     (HSK1 + HSK3, mac dinh dong) nam o tab Luyen tap ZH. */
  switchTrack("zh");
  await sleep(80);
  openTab("review");
  await sleep(100);
  const h3s = qa("section.card h3").map(function (h) { return norm(h.textContent); });
  check("review-zh: khong con 2 section video rieng (HSK1/HSK3)", h3s.indexOf("🎬 Video ôn thêm (HSK1)") < 0 && h3s.indexOf("🎬 Video ôn thêm (HSK3)") < 0, h3s.join(" | ").slice(0, 200));
  const vidLine = q("#reviewVideoLink");
  check("review-zh: On tap chi con dong link Video on them sang Luyen tap (D-S09)", !!vidLine && norm(vidLine.textContent).indexOf("Video ôn thêm (HSK1 + HSK3)") >= 0 && !!vidLine.querySelector("button"), vidLine ? norm(vidLine.textContent).slice(0, 120) : "no-link");
  const vidBtn = vidLine && vidLine.querySelector("button");
  if (vidBtn) { vidBtn.click(); await sleep(100); }
  check("review-zh: bam link mo sang tab Luyen tap", !!q("#practiceFilterCard") || norm(app.textContent).indexOf("Luyện tập") >= 0);
  /* SUA 13/12 v300 N4: details 'Video on them' o cum Giai tri G5 bi park luc mo tab
     — mo cum truoc roi moi tim. Dong cum khong park lai. */
  (function () { var c = q('#app details.g1-cluster[data-g6="G5"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
  const vidDetails = qa("details.card").find(function (el) { const s = el.querySelector(":scope > summary"); return s && norm(s.textContent).indexOf("Video ôn thêm") >= 0; });
  /* TRIAGE-B (c) HỒI QUY THẬT — KHÔNG sửa pin: 4 video ôn thêm ZH (HSK1 x3 +
     HSK3 x1, key zhReview:words300/family/objects/hsk3words) MẤT KHỎI UI sau
     D-S09. Bằng chứng jsdom (probe4): review ZH chỉ còn #reviewVideoLink, 0
     iframe; bấm link sang Luyện tập ZH thì KHÔNG có "Video ôn thêm" ở đâu
     (8 iframe kia là video khác); videoSlotIf vẫn trả IFRAME cho cả 4 key
     (dữ liệu còn, chỉ mất đường hiển thị). Nơi render duy nhất (viewReviewZh
     :28177) bị D-S09 replaceWith bằng link, sóng B chưa đặt video vào Luyện
     tập như comment D-S09 hứa ("đặt vào Luyện tập ở đợt sau"). Cùng loại bug
     với u8Daily/quickcheck — cần worker sửa web khôi phục, không pin lấp. */
  check("review-zh: Luyen tap ZH co 1 details 'Video on them' (HSK1 + HSK3)", !!vidDetails);
  check("review-zh: details video mac dinh DONG", !!vidDetails && !vidDetails.open);
  if (vidDetails) {
    openDetails(vidDetails);
    await sleep(60);
    const iframes = qa("iframe", vidDetails);
    const txt = norm(vidDetails.textContent);
    check("review-zh: mo details thay ca video HSK1 + HSK3 (>=4 khung)", iframes.length >= 4 && txt.indexOf("HSK1") >= 0 && txt.indexOf("HSK3") >= 0, "iframes=" + iframes.length);
  }

  console.log("DONE passes=" + passes + " fails=" + fails);
  process.exitCode = fails ? 1 : 0;
})();
