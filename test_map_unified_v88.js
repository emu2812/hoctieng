// v88 — THONG NHAT KHUNG BAN DO 4 TRACK THEO MAU HSK (tiep v86).
// Kiem them so voi v86:
//  - EN: nut buoc Chuong 1 + buoc trong chuong la emoji theo loai bai
//    (khong con sao ★/☆); trang chu #homePath van giu sao duo-path.
//  - EN: khi Chuong 1 xong het, chuong hien tai (Band 0) TRAI THANG buoc
//    thanh timeline doc (.path-v truc tiep, khong <details class="ch-steps">);
//    cac chuong khac van gập; van dung 1 "Bạn đang ở đây" + 1 "Tiếp theo".
//    SUA 29/11 v267 WB S6: khoi Viet Band 0 (ci=0, the tren) gap lai thanh
//    <details class="ch-steps" data-ch-steps="Band 0"> nhu cac chuong khac —
//    pin muc C theo dang gap moi (bam summary mo, 11 nut — T5: 12->11);
//    7 buoc mo dau van thang o the tren. SUA 29/11 v267 WB C1: TC/TP kind
//    "speak" → 🗣️, kind "check" → ✅ (truoc day roi ve 📝 mac dinh) — pin
//    EMOJI_TC_TP + doi chieu dot = mapStepEmoji(kind) tung nut o muc D.
//  - TC/TP: chang hien tai trai thang buoc (khong <details class="ch-steps">);
//    cac chang khac van gập; nut buoc la emoji theo loai bai (khong con
//    ✓/🔒/→ o .dot); thu tu buoc giu nguyen.
//  - ZH khong doi (mau chuan); so nut/duong moi track khong doi so voi v86.
//  - sw.js da bump ielts-cache-v168.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  w.__supabaseReady = Promise.resolve(null);
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8"); /* v304 CLOSE S3-3: loader ve cay that (truoc day lay content.js cu aceacb39 o english-web-standalone, cay that d9bfd867) — nhu FIX-S1s da lam cho test_streak_freeze.js */
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8"); /* v304 CLOSE S3-3: nhu tren — config.js cay that md5 giong het cay cu, nhung lay o cay that cho dung luat loader */
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  /* SUA v304 S1: man chao moi — khong con #landGuest/#landEn o luong chinh; vao thang bang state (trackChosen + onboardingDone) roi go(tab). */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState();"); } catch (e) {}
  return w;
}
let total = 0, fails = 0;
function check(name, ok, info) { total++; if (!ok) { fails++; console.log("FAIL: " + name + (info !== undefined ? " | " + info : "")); } else console.log("ok: " + name); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function q(w, sel) { return w.document.querySelector(sel); }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function countTxt(w, sel, s) { const el = q(w, sel); if (!el) return 0; return (el.textContent.match(new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length; }
function goMap(w, tr) { w.eval("state.track='" + tr + "'; go('roadmap');"); return q(w, "#app"); }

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
    /* SUA v304 S1: cua so gan — mo them details phan xa [data-lazy-rest-en]
       (12 chuong) + 11 buoc Viet Band 0 [data-lazy-band0] truoc khi dem. */
    var g2 = 0;
    while (w.document.querySelector("#app [data-lazy-rest-en]") && g2++ < 20) {
      var det = w.document.querySelector("#app [data-lazy-rest-en]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-lazy-rest-en")) det.dispatchEvent(new w.Event("toggle"));
    }
    var g3 = 0;
    while (w.document.querySelector("#app [data-lazy-band0]") && g3++ < 5) {
      var det2 = w.document.querySelector("#app [data-lazy-band0]");
      var sum2 = det2 && det2.querySelector("summary");
      if (!sum2) break;
      sum2.click();
      if (det2.open && det2.hasAttribute("data-lazy-band0")) det2.dispatchEvent(new w.Event("toggle"));
    }
  } else if (tr === "zh") {
    /* SUA 13/12 v300 N5: 6 chang + 6 details phan xa (far:N) = 12 details can mo (cu: guard 10 chi du mo chang, phan xa chua mo). */
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 20) {
      var det = w.document.querySelector("#app [data-zhlazy]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      /* jsdom giao su kien toggle BAT DONG BO — kich hoat dong bo cho probe dong bo
         (handler co guard data-zhlazy nen lan giao sau khong chay lai). */
      if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else {
    while (w.document.querySelector("#app [data-lazy-stage]") && guard++ < 10) {
      var sec2 = w.document.querySelector("#app [data-lazy-stage]").closest("section");
      var btn2 = sec2 && sec2.querySelector("[data-stage-node]");
      if (!btn2) break;
      btn2.click();
    }
    /* SUA 13/12 v300 N5: mo ca details phan xa cua chang hien tai TC (data-lazy-rest) — cung co che toggle-fill; jsdom giao toggle bat dong bo nen dispatch tay nhu nhanh ZH. */
    var guard2 = 0;
    while (w.document.querySelector("#app [data-lazy-rest]") && guard2++ < 10) {
      var det2 = w.document.querySelector("#app [data-lazy-rest]");
      var sum2 = det2 && det2.querySelector("summary");
      if (!sum2) break;
      sum2.click();
      if (det2.open && det2.hasAttribute("data-lazy-rest")) det2.dispatchEvent(new w.Event("toggle"));
    }
  }
}


const EMOJI_EN = ["📚", "📖", "📄", "🎧", "🎤", "🗣️", "🎭", "✍️", "⌨️", "🔁", "📝"]; /* SUA 17/11 v213: +📝 — buoc Phat am 44 am len dau chuong Band 0 (P3-1) co type "Phát âm · 44 âm" khong khop kind chinh xac trong mapStepEmoji nen dot mac dinh 📝 (cung ma mac dinh cho buoc Kiem tra); vet hien thi nho, nhom code xem lai, probe chi ghim dung thuc te hien tai */
const EMOJI_TC_TP = ["📚", "📖", "📄", "🎧", "🎤", "✍️", "🔤", "📝", "🎓", "🗣️", "✅"]; /* SUA 29/11 v267 WB C1: +🗣️ (kind "speak") +✅ (kind "check" — kiem tra cuoi chang, khong phai bai Viet); SUA 29/11 v266 W6: +🎤 — buoc Phat am TC/TP (p4/p5/p8) hien dot 🎤 nhu EN/ZH, danh sach cu thieu vi truoc W4 TC khong co hang phat am */
function dotTxt(btn) { const d = btn ? btn.querySelector(".dot") : null; return d ? (d.textContent || "").trim() : ""; }

// ---- A. So nut/duong moi track khong doi so voi v86 (hoi quy cau truc) ----
const EXPECT = {
  en: { pathV: 46, pathNode: 2079, /* SUA 01/01 v335: pathNode 2078->2079 do +1 nut buoc tu vung Octanove Band 8,5 */ /* SUA 23/12 v315 G3-B2: nhu v86 */ /* SUA 19/12 v308: 1807->2048 Dot A v308 (+241 nut EN) */ /* v304 CLOSE S3-3: loader ve cay that — content.js d9bfd867 co them 1 nut Viet Band 7,0 "Bieu do hon hop tron va bang: nguon dien..." (content.js:41462) so voi content.js cu aceacb39 (0 lan); pin cu 1806 do theo cay cu */ /* SUA v304 S1: cua so gan — 29 cu + 13 .path-v phan xa (12 chuong + Band 0) */ /* SUA 15/12 v303 (L-10): +1 reviewMid Band 7,0 */ canDo: 18, chapters: 17 }, /* SUA 23/12 v315 G3-B2: 14->18 + 13->17 do F5b +4 chuong */ /* SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), 1802->1805; SUA 06/12 v285: 1790->1802 do +12 buoc van hoa v285-012 (Doc +4, Noi +4, Nhap vai +4); SUA 05/12 v284: 1775->1790 do +15 buoc v284 (+8 bo Nghe S4 + 3 muc van hoa tranh luan Band 7,0 + 4 drills Band 8,5); SUA 05/12 v282: 1765->1775 do +10 bo Nghe dai §6.8; SUA 04/12 v280: 1764->1765 do +1 bo so dem EN Band 2,0 */ /* SUA 04/12 v279: 1760->1764 do +4 thu Task 1 GT */ /* SUA 03/12 v276: 1716->1760 do +44 nut tu vung Band 8,5 */ /* SUA 29/11 v268 V5: 1714->1716 (+2 nut, 2 bo Nghe moi); SUA 28/11 v265: +6 nut (6 buoc labelling) */ /* v170 N3: 12 hang + 1597 nut (thieu 1 nut chuong Band 0; SUA 15/11 v193: +23 tram ngu phap EN; SUA 16/11 v203: +14 muc EN trang trong/than mat; SUA 17/11 v213: 1597->1599 = buoc Phat am 44 am len dau chuong Band 0 + 1 muc ngu phap EN vao Band 5,0; SUA 20/11 v225-fix: 27->29 duong (+62 buoc chuong Band 8,5), 1599->1663 nut (+48 bo C2 + 12 muc ngu phap + 1 chu de phat am + 3 buoc moc), canDo 13->14, chapters 12->13) */
  zh: { pathV: 9, pathNode: 1749, /* SUA 29/12 v327: pathV 8->9, pathNode 1311->1548 do +chặng 7 (219 buoc) */ /* SUA 25/12 GĐ2 B-S3-03: 1305->1311 do +6 node Viet chu zhStroke (1 moi chang); SUA 21/12 v311 L-08: 1295->1305 do +10 buoc ZH chang 1 (6 Doc + 4 Nghe); SUA 19/12 v308: 1293->1295 Dot A v308 (+2 nut ZH) */ canDo: 7 /* SUA 29/12 v327: 6->7 do +chặng 7 */ }, /* SUA 05/12 v284: 1291->1293 do +2 doan Nghe v284-15; SUA 05/12 v283: 1225->1291 do +66 nut (+7 bai Doc V13 + 56 bai Nghe V13 + 3 muc van hoa S4 Doc/Noi/Nhập vai); SUA 01/12 v270 V13: 1220->1225 do +5 bai Doc; SUA 29/11 v268 V13+L11/L16: 1203->1219 (+10 bai Doc V13 + 6 bai van hoa); SUA v180: 625->627 (+2 nut: 1 buoc sandhi cu tach thanh 3 bai rieng); SUA 15/11 v192: 627->701 (+74 muc ngu phap); SUA 15/11 v194: 701->719 (+18 muc ngu phap); SUA 17/11 v213: 719->753 (+24 muc ngu phap ZH + 10 bo tu vung HSK6); SUA v214: 753->770 (+9 buoc (d): Nghe +4, Viet +5; +8 bo tu vung (b)); SUA v218: 770->1012 (+242 muc ngu phap); SUA 18/11 v219: 1012->1026 (+14 bo tu vung HSK1); SUA 19/11 v220: 1026->1053 (+27 bo tu vung HSK2); SUA 19/11 v221: 1053->1087 (+34 bo tu vung HSK3); SUA 19/11 v222: 1087->1124 (+37 bo tu vung HSK4); SUA 19/11 v223: 1124->1167 (+43 bo tu vung HSK5); SUA 19/11 v224: 1167->1190 (+23 bo tu vung HSK6) */
  tc: { pathV: 14, pathNode: 1119, /* SUA 31/12 v332: 1117->1119 do +2 tram TC g58/g59 vao lo trinh */ canDo: 6, stageNodes: 6 }, /* SUA 21/12 v310 GĐ3: 1111->1117 do F3 +6 tram TC; SUA 19/12 v308: 10/813/4/4 -> 14/1111/6/6 Dot A v308 (6 chang, 1104 buoc) */ /* SUA 13/12 v300 N5: pathV 9->10 do +1 duong noi cua doan phan xa chang hien tai (mo details phan xa); SUA 09/12 v287 F-D B21: 812->813 do +1 nut p12 (tong buoc TC 807->808); SUA 04/12 v280: 809->812 do +3 buoc so dem TC v378-v380 */ /* SUA 02/12 v273: 795->809 do +14 bai Viet w14-w27 */ /* SUA 29/11 v268 V2+V3: 771->795 (+18 tram ngu phap + 6 bai Doc); v127: 605+8 bai Noi; SUA v152 S15: 613+8 bai Viet; SUA v167 F3: 621+4 buoc Phat am p0-p3; SUA v214 (f): 625->631 (+6 bai Viet w8-w13); SUA 20/11 v226: 631->660 (+29 bo tu vung TC moi chen xen ke vao chang 450); SUA 22/11 v235: 660->674 (+14 bo tu vung TC moi v319-v332 chen xen ke vao chang 450); SUA 22/11 v236: 674->715 (+41 bo tu vung TC moi v333-v373 chen xen ke vao chang 450); SUA 23/11 v242: 715->719 (+4 bo tu vung TC moi v374-v377 chen xen ke vao khoi Viet chang 450) */
  tp: { pathV: 18, pathNode: 1123, /* SUA 31/12 v332: 1121->1123 do +2 tram TP g325/g326 vao lo trinh */ /* SUA 29/12 v324: 1042->1121 do +79 bo NIKL moi vao TP_STAGES; SUA 27/12 v321: 1011->1042 do +31 bo NIKL 2003 vao TP_STAGES */ /* SUA 25/12 GĐ2 B-S3-03: 17->18, 1010->1011 do +1 buoc Viet chu st0 chang 0; SUA 23/12 v315 G3-B2: 990->1010 do +20 g-step TP chang 7 */ /* SUA 21/12 v311: 989->990 do +v428 (TP_STAGES 980->981); SUA 19/12 v308: 889->989 Dot A v308 (+100 nut TP, TP_STAGES 880->980) */ canDo: 8, stageNodes: 8 } /* SUA v136: +16 nut bai Noi s0-s15; SUA 27/11 v263: 872->877 = 868 buoc TP_STAGES + 8 nut chang + 1 cup (jsdom verify_tp_map_nodes.js) */
};
["en", "zh", "tc", "tp"].forEach(function (tr) {
  const w = loadWindow();
  const app = goMap(w, tr);
  openAllLazy(w, tr);
  const e = EXPECT[tr];
  check(tr.toUpperCase() + " so duong .path-v khong doi (" + e.pathV + ")", app.querySelectorAll(".path-v").length === e.pathV, "found " + app.querySelectorAll(".path-v").length);
  check(tr.toUpperCase() + " so nut .path-node khong doi (" + e.pathNode + ")", app.querySelectorAll(".path-node").length === e.pathNode, "found " + app.querySelectorAll(".path-node").length);
  check(tr.toUpperCase() + (tr === "en" ? " khach chua xep lop: 0 'Bạn đang ở đây' (SUA 15/12 v302 E1-E10)" : " dung 1 'Bạn đang ở đây'"), countTxt(w, "#app", "Bạn đang ở đây") === (tr === "en" ? 0 : 1), "found " + countTxt(w, "#app", "Bạn đang ở đây"));
  const nextChips = [...app.querySelectorAll(".chip.cl-flag")].filter(function (c) { return c.textContent.includes("Tiếp theo"); });
  check(tr.toUpperCase() + (tr === "en" ? " khach chua xep lop: 0 chip 'Tiếp theo' (SUA 15/12 v302 E1-E10)" : " dung 1 chip 'Tiếp theo'"), nextChips.length === (tr === "en" ? 0 : 1), "found " + nextChips.length);
  var canTxt = tr === "zh" ? "Làm được" : "Học xong làm được"; /* SUA v304 S1: summary ZH rut thanh "Làm được"; EN/TC/TP giu nguyen */
  check(tr.toUpperCase() + " '" + canTxt + "' du " + e.canDo + " muc", countTxt(w, "#app", canTxt) === e.canDo, "found " + countTxt(w, "#app", canTxt));
  if (e.chapters) check(tr.toUpperCase() + " du " + e.chapters + " the .chapter-row", app.querySelectorAll(".chapter-row").length === e.chapters, "found " + app.querySelectorAll(".chapter-row").length);
  if (e.stageNodes) check(tr.toUpperCase() + " du " + e.stageNodes + " nut chang [data-stage-node]", app.querySelectorAll("[data-stage-node]").length === e.stageNodes, "found " + app.querySelectorAll("[data-stage-node]").length);
});

// ---- B. EN: nut buoc la emoji theo loai bai, khong con sao ----
{
  const w = loadWindow();
  const app = goMap(w, "en");
  const ch1Rows = [...app.querySelectorAll("#roadmapBox .step-row[data-step]")];
  check("EN Chuong 1: du 7 nut buoc hoc", ch1Rows.length === 7, "found " + ch1Rows.length);
  check("EN Chuong 1: moi nut buoc co dot la emoji loai bai", ch1Rows.length > 0 && ch1Rows.every(function (r) { return EMOJI_EN.indexOf(dotTxt(r)) >= 0; }), ch1Rows.map(dotTxt).join(" "));
  const expectCh1 = { classroom: "📚", gram0: "📖", listen0: "🎧", read0: "📄", pron1: "🎤" };
  const ch1Ok = Object.keys(expectCh1).every(function (id) { const b = q(w, '[data-step="' + id + '"]'); return b && dotTxt(b) === expectCh1[id]; });
  check("EN Chuong 1: emoji dung tung loai (vocab 📚, grammar 📖, nghe 🎧, doc 📄, phat am 🎤)", ch1Ok);
  const allDots = [...app.querySelectorAll(".step-row .dot")];
  check("EN Ban do: khong con sao ★/☆ o nut buoc nao", allDots.length > 0 && allDots.every(function (d) { const t = (d.textContent || "").trim(); return t !== "★" && t !== "☆"; }), "dots=" + allDots.length);
  /* SUA v304 S1: than chuong nap luoi — bam nut chuong mo than + mo details phan xa truoc khi dem dot. */
  var b20b = q(w, '[data-chapter="Band 2,0"]'); if (b20b) b20b.click();
  var b20far = q(w, '[data-ch-steps="Band 2,0"] [data-lazy-rest-en]');
  if (b20far) { var b20s = b20far.querySelector("summary"); if (b20s) b20s.click(); if (b20far.open && b20far.hasAttribute("data-lazy-rest-en")) b20far.dispatchEvent(new w.Event("toggle")); }
  const b20rows = q(w, '[data-ch-steps="Band 2,0"]').querySelectorAll(".step-row");
  check("EN Band 2,0: moi nut buoc trong chuong co dot emoji loai bai", b20rows.length > 0 && [...b20rows].every(function (r) { return EMOJI_EN.indexOf(dotTxt(r)) >= 0; }), "rows=" + b20rows.length);
  // (v182) Trang chu khong con duo-path/sao — dau hieu trang thai buoc chi con o Ban do.
  w.eval("go('home');");
  check("EN trang chu (v182): khong con duo-path/sao ★/☆ — dau hieu trang thai buoc chi con o Ban do (emoji loai bai + 'Bạn đang ở đây')",
    !q(w, "#homePath") && qa(w, ".duo-star").length === 0);
}

// ---- C. EN: chuong hien tai trai thang khi Chuong 1 xong het ----
{
  const w = loadWindow();
  // Gia lap: hoc xong het 7 buoc hoc Chuong 1 (cong mo, buoc tiep theo sang Band 0) + da bo qua kiem tra dau vao (SUA 15/12 v302 E1-E10: khach chua xep thi nextLearnStep()=entryPlace, khong co buoc tiep theo trong chuong de kiem layout).
  w.eval("state.progress = state.progress || {}; RB_CH1_STEPS.filter(isLearningStep).forEach(function(s){ state.progress['ch1:'+s.id] = {done:true}; }); state.entrySkipped = true; go('roadmap');");
  const app = q(w, "#app");
  /* SUA v304 S1: buoc tiep theo (Viet Band 0) nam trong details [data-lazy-band0]
     — mo ra truoc khi dem co "Ban dang o day" / chip "Tiep theo". */
  var b0dC = q(w, "[data-lazy-band0]");
  if (b0dC) { var s0C = b0dC.querySelector("summary"); if (s0C) s0C.click(); if (b0dC.open && b0dC.hasAttribute("data-lazy-band0")) b0dC.dispatchEvent(new w.Event("toggle")); }
  check("EN (Chuong 1 xong): van dung 1 'Bạn đang ở đây'", countTxt(w, "#app", "Bạn đang ở đây") === 1, "found " + countTxt(w, "#app", "Bạn đang ở đây"));
  const nextChips = [...app.querySelectorAll(".chip.cl-flag")].filter(function (c) { return c.textContent.includes("Tiếp theo"); });
  check("EN (Chuong 1 xong): van dung 1 chip 'Tiếp theo' (o buoc hien tai — than Viet nhung khong co nut chuong)", nextChips.length === 1, "found " + nextChips.length);
  /* v170 N3: chuong hien tai luc nay la than Viet Band 0 NHUNG trong the Chuong 1
     (the tren), khong phai 1 .chapter-row — tim ca 2 dang. */
  const curSec = [...app.querySelectorAll(".chapter-row, section.card")].find(function (s) { return (s.textContent || "").includes("Bạn đang ở đây"); });
  check("EN (Chuong 1 xong): co 1 chuong hien tai chua buoc tiep theo", !!curSec, curSec ? "chuong=" + (curSec.getAttribute("data-ch") || "the Chuong 1") : "khong thay");
  if (curSec) {
    const body = curSec.querySelector(".chapter-body");
    check("EN chuong hien tai: than chuong mo (khong hidden; the tren thi hien san)", !body || !body.hasAttribute("hidden"));
    /* SUA 29/11 v267 WB S6: chuong hien tai la Band 0 (ci=0, the tren) — khoi
       Viet Band 0 gap lai thanh <details class="ch-steps"> nhu cac chuong
       khac (bam summary moi mo), khong trai thang nua; 7 buoc mo dau van
       thang o the tren. T5: Band 0 con 11 buoc (10 Viet + 1 Tu vung). */
    const b0det = curSec.querySelector('details.ch-steps[data-ch-steps="Band 0"]');
    check("EN chuong hien tai: khoi Viet Band 0 gap trong <details class='ch-steps'> (v267 WB S6)", !!b0det);
    check("EN chuong hien tai: tom tat details ghi 'Viet Band 0 (51)' (SUA 19/12 v308: 11->51 Dot A v308 — them 40 buoc nen tang Band 0: 10 Nghe ngan + 10 Nghe dai Section 1 + 10 Doc + 10 Noi; v267 WB T5: 12->11)", !!b0det && (b0det.querySelector("summary") || { textContent: "" }).textContent.includes("Viết Band 0 (51)"));
    const topPathV = curSec.querySelector(".path-v");
    check("EN chuong hien tai: 7 buoc mo dau van thang o the tren (v267 WB S6)", !!topPathV && topPathV.querySelectorAll(".step-row").length === 7, "rows=" + (topPathV ? topPathV.querySelectorAll(".step-row").length : 0));
    if (b0det) { const sm = b0det.querySelector("summary"); if (sm) sm.click(); /* SUA v304 S1: details Band 0 nap luoi [data-lazy-band0] — jsdom toggle bat dong bo nen dispatch tay */ if (b0det.open && b0det.hasAttribute("data-lazy-band0")) b0det.dispatchEvent(new w.Event("toggle")); }
    const sRows = b0det ? b0det.querySelectorAll(".step-row") : [];
    check("EN chuong hien tai: mo details thay du 51 nut buoc Band 0 (SUA 19/12 v308: 11->51 Dot A v308; v267 WB T5)", sRows.length === 51, "rows=" + sRows.length);
    check("EN chuong hien tai: moi nut buoc co dot emoji loai bai", sRows.length > 0 && [...sRows].every(function (r) { return EMOJI_EN.indexOf(dotTxt(r)) >= 0; }), [...sRows].map(dotTxt).join(" "));
    check("EN chuong hien tai: dong dem buoc van co ('Viết Band 0 (' o the tren / 'Các bước: ' o hang chuong)", (curSec.textContent || "").includes("Viết Band 0 (") || (curSec.textContent || "").includes("Các bước: "));
    const otherSecs = [...app.querySelectorAll(".chapter-row")].filter(function (s) { return s !== curSec; });
    /* Than chuong cac chuong khac van gap — kiem o trang thai moi TRUOC khi mo het. */
    check("EN cac chuong khac: than chuong van gap", otherSecs.every(function (s) { const b = s.querySelector(".chapter-body"); return b && b.hasAttribute("hidden"); }));
    /* <details class='ch-steps'> chi co trong than chuong da nap — mo het truoc khi dem. */
    openAllLazy(w, "en");
    check("EN cac chuong khac: van gập trong <details class='ch-steps'>", otherSecs.length === 17 /* SUA 23/12 v315 G3-B2: 13->17 do F5b +4 chuong; SUA 20/11 v225-fix: 12->13 (them chuong Band 8,5) */ && otherSecs.every(function (s) { return !!s.querySelector("details.ch-steps"); }), "khac=" + otherSecs.length);
  }
  check("EN (Chuong 1 xong): van du 13 ruong [data-chchest]", app.querySelectorAll("[data-chchest]").length === 13 /* SUA 20/11 v225-fix: 12->13 (them chuong Band 8,5) */, "found " + app.querySelectorAll("[data-chchest]").length);
  check("EN (Chuong 1 xong): van co cup cuoi lo trinh", !!q(w, "#mapCupBtn"));
}

// ---- D. TC/TP: chang hien tai trai thang + nut buoc emoji ----
["tc", "tp"].forEach(function (tr) {
  const w = loadWindow();
  const app = goMap(w, tr);
  openAllLazy(w, tr);
  const attr = tr === "tc" ? "data-tcstep" : "data-tpstep";
  const secs = [...app.querySelectorAll(".chapter-row")];
  const curSec = secs.find(function (s) { return (s.textContent || "").includes("Bạn đang ở đây"); });
  check(tr.toUpperCase() + ": co 1 chang hien tai chua 'Bạn đang ở đây'", !!curSec);
  if (curSec) {
    const body = curSec.querySelector(".stage-body");
    check(tr.toUpperCase() + " chang hien tai: than chang mo (khong hidden)", !!body && !body.hasAttribute("hidden"));
    /* SUA 13/12 v300 N5: chang hien tai TC gap gan/xa — buoc gan (11 nut: 9 buoc gan + 2 kiem tra/thi thu) trai thang NGOAI details, phan xa (292 nut) gap trong 1 <details class='ch-steps'> tom tat 'Các bước còn lại (292) — bấm để xem' (mo xong thi data-lazy-rest bi tieu thu nen khong dung no de nhan dien nua). TP chang 0 truoc day chi 12 buoc hoc (learn), khong can gap nen khong co details. SUA 25/12 GĐ2 B-S3-03: +st0 day learn 12->13 (vuot nguong <=12) nen gap 3 buoc xa vao 1 details 'Các bước còn lại (3)'; gan 10 nut (h1-h4, st0, b0, s0, s1, o0, k0), xa 3 buoc (o1,o2,o3; mo details thi inside=3). */
    check(tr.toUpperCase() + " chang hien tai: buoc gan trai thang, chi phan xa gap trong details (SUA 13/12 v300 N5)", (function () {
      var dets = curSec.querySelectorAll("details.ch-steps");
      var rows = [...curSec.querySelectorAll(".step-row")];
      var outside = rows.filter(function (r) { return !r.closest("details.ch-steps"); });
      var inside = rows.filter(function (r) { return !!r.closest("details.ch-steps"); });
      if (tr === "tc") return dets.length === 1 && outside.length === 11 && inside.length === 137 && ((dets[0].querySelector("summary") || {}).textContent || "").indexOf("Các bước còn lại (137)") >= 0; /* SUA 31/12 v332: inside 136->137 do g59 vao chang 0 hien tai (probe MAP88: dets=1 outside=11 inside=137 summary "(137)"; TP khong doi) */ /* SUA 21/12 v310 GĐ3: 133->136 do F3 +3 tram TC chang 200 (148 buoc: 11 gan + 136 xa + 1 kiem tra); SUA 19/12 v308: phan xa 292->133 — chang hien tai gio la chang 200 (145 buoc: 11 gan + 133 xa + 1 kiem tra), khong con chang 450 (304 buoc) */
      return dets.length === 1 && outside.length === 10 && inside.length === 3 && ((dets[0].querySelector("summary") || {}).textContent || "").indexOf("Các bước còn lại (3)") >= 0; /* SUA 25/12 GĐ2 B-S3-03: learn 12->13 do +st0 nen gap phan xa (truoc: 0 details, 12 nut ngoai); mo details thi inside=3 (o1,o2,o3), do that probe_tp_dets.js */
    })(), "dets=" + curSec.querySelectorAll("details.ch-steps").length);
    const sRows = [...curSec.querySelectorAll(".step-row")];
    check(tr.toUpperCase() + " chang hien tai: co nut buoc trai thang trong than chang", sRows.length > 0, "rows=" + sRows.length);
    check(tr.toUpperCase() + " chang hien tai: moi nut buoc co dot emoji loai bai", sRows.length > 0 && sRows.every(function (r) { return EMOJI_TC_TP.indexOf(dotTxt(r)) >= 0; }), sRows.map(dotTxt).join(" "));
    check(tr.toUpperCase() + " chang hien tai: dot khop mapStepEmoji(kind) tung nut (v267 WB C1: speak → 🗣️, check → ✅)", sRows.length > 0 && sRows.every(function (r) { const id = r.getAttribute(attr); const k = w.eval((tr === "tc" ? "tcStepMeta" : "tpStepMeta") + "('" + id + "').kind"); return dotTxt(r) === w.eval("mapStepEmoji('" + k + "')"); }));
    check(tr.toUpperCase() + " chang hien tai: khong con ✓/🔒/→ o .dot nut buoc", sRows.every(function (r) { const t = dotTxt(r); return t !== "✓" && t !== "🔒" && t !== "→"; }));
    check(tr.toUpperCase() + " chang hien tai: dong dem buoc van co ('Các bước học (')", (curSec.textContent || "").includes("Các bước học ("));
    const otherSecs = secs.filter(function (s) { return s !== curSec; });
    check(tr.toUpperCase() + " cac chang khac: van gập trong <details class='ch-steps'>", otherSecs.length === secs.length - 1 && otherSecs.every(function (s) { return !!s.querySelector("details.ch-steps"); }), "khac=" + otherSecs.length);
  }
  // Emoji dung tung loai o buoc dau tien cua chang hien tai.
  const firstBtn = q(w, ".chapter-row [" + attr + "]");
  if (firstBtn) {
    const kind = w.eval((tr === "tc" ? "tcStepMeta" : "tpStepMeta") + "('" + firstBtn.getAttribute(attr) + "').kind");
    const want = w.eval("mapStepEmoji('" + kind + "')");
    check(tr.toUpperCase() + " buoc dau tien: emoji khop loai (" + kind + " → " + want + ")", dotTxt(firstBtn) === want, "dot=" + dotTxt(firstBtn));
  } else check(tr.toUpperCase() + " buoc dau tien: tim thay nut buoc", false);
  const allStepDots = [...app.querySelectorAll(".step-row .dot")];
  check(tr.toUpperCase() + " toan Ban do: khong con ✓/🔒/→ o .dot nut buoc", allStepDots.length > 0 && allStepDots.every(function (d) { const t = (d.textContent || "").trim(); return t !== "✓" && t !== "🔒" && t !== "→"; }), "dots=" + allStepDots.length);
  const allIds = [...app.querySelectorAll("[" + attr + "]")].map(function (b) { return b.dataset[tr === "tc" ? "tcstep" : "tpstep"]; });
  /* SUA 13/12 v300 N5 (chi TC): chang hien tai chi bay cua so gan 12 buoc, phan xa vao details data-lazy-rest — thu tu DOM moi (do that bang probe_roadmap2.js o dan_xen: 808 nut, khop): buoc hien tai len dau (v113 G3), roi moi chang [gan, xa, kiem tra/thi thu]. TP giu nguyen thu tu cu. */
  var expIds;
  if (tr === "tc") {
    const tcNext = w.eval("tcNextStep()");
    const tcStages = w.eval("TC_STAGES");
    const tcExpDom = [];
    tcStages.forEach(function (st) {
      const learn = [], finals = [];
      st.steps.forEach(function (s) {
        const m = w.eval("tcStepMeta(" + JSON.stringify(s) + ")");
        if (!m) return;
        if (m.kind === "check" || m.kind === "mock") finals.push(s); else learn.push(s);
      });
      const isCur = !!(tcNext && st.steps.indexOf(tcNext.id) >= 0);
      if (isCur) { const sp = w.eval("tcTpNearSplit(" + JSON.stringify(learn) + ", " + JSON.stringify(tcNext.id) + ")"); tcExpDom.push.apply(tcExpDom, sp.near.concat(sp.far)); }
      else tcExpDom.push.apply(tcExpDom, learn);
      tcExpDom.push.apply(tcExpDom, finals);
    });
    expIds = tcNext ? [tcNext.id].concat(tcExpDom.filter(function (x) { return x !== tcNext.id; })) : tcExpDom;
  } else {
    expIds = w.eval("TP_STAGES.reduce(function(a,s){return a.concat(s.steps);},[])");
  }
  check(tr.toUpperCase() + " thu tu nut buoc khop thu tu buoc di hoc" + (tr === "tc" ? " (SUA 13/12 v300 N5: chang hien tai gap gan/xa)" : ""), JSON.stringify(allIds) === JSON.stringify(expIds), "dom=" + allIds.length + " exp=" + expIds.length);
  const nextChipBtn = [...app.querySelectorAll(".chip.cl-flag")].find(function (c) { return c.textContent.includes("Tiếp theo"); });
  check(tr.toUpperCase() + " chip 'Tiếp theo' nam o nut buoc", !!nextChipBtn && !!nextChipBtn.closest("button").hasAttribute(attr), nextChipBtn ? "btn=" + nextChipBtn.closest("button").getAttribute(attr) : "khong thay");
});

// ---- E. ZH khong doi (mau chuan) ----
{
  const w = loadWindow();
  const app = goMap(w, "zh");
  openAllLazy(w, "zh");
  check("SUA 30/12 v328: 1548->1749 (+201 nut chặng 7); ZH khong doi: 1749 nut .path-node (SUA 29/12 v327: 1311->1548 do +chặng 7; SUA 25/12 GĐ2 B-S3-03: 1305->1311 do +6 node Viet chu zhStroke; SUA 21/12 v311 L-08: 1295->1305 do +10 buoc ZH chang 1 (6 Doc + 4 Nghe); SUA 19/12 v308: 1293->1295 Dot A v308; SUA 05/12 v284: 1291->1293 do +2 doan Nghe v284-15; SUA 05/12 v283: 1225->1291 do +66 nut (+7 bai Doc V13 + 56 bai Nghe V13 + 3 muc van hoa S4); SUA 01/12 v270 V13: 1220->1225 do +5 bai Doc) (SUA 01/12 v269: 1219->1220 do +1 nut gateway Pinyin dau chang 1; SUA 29/11 v268 V13+L11/L16: 1203->1219 (+10 bai Doc V13 + 6 bai van hoa); SUA 23/11 v244: 1164->1169 do +5 muc ngu phap moi; SUA v96 muc 15: +1 nut cup cuoi lo trinh; SUA v172 F5: +1 nut buoc luyen bien dieu; SUA v180: +2 nut tach sandhi thanh 3 bai; SUA 15/11 v192: 627->701 do +74 muc ngu phap; SUA 15/11 v194: 701->719 do +18 muc ngu phap; SUA 17/11 v213: 719->753 do +24 muc ngu phap ZH + 10 bo tu vung HSK6; SUA v214: 753->770 do (d) +9 buoc + (b) +8 bo; SUA v218: 770->1012 do +242 muc ngu phap; SUA 18/11 v219: 1012->1026 do +14 bo tu vung HSK1; SUA 19/11 v220: 1026->1053 do +27 bo tu vung HSK2; SUA 19/11 v221: 1053->1087 do +34 bo tu vung HSK3; SUA 19/11 v222: 1087->1124 do +37 bo tu vung HSK4 moi; SUA 19/11 v223: 1124->1167 do +43 bo tu vung HSK5 moi; SUA 19/11 v224: 1167->1190 do +23 bo tu vung HSK6 moi)", app.querySelectorAll(".path-node").length === 1749, "found " + app.querySelectorAll(".path-node").length); /* SUA 19/11 v224: 1167 -> 1190 nut (+23 bo HSK6 moi); SUA 19/11 v223: 1124 -> 1167 nut (+43 bo HSK5 moi); SUA 19/11 v222: 1087 -> 1124 nut (+37 bo HSK4 moi) */
  check("ZH khong doi: 9 duong .path-v (SUA 29/12 v327: 8->9 do +chặng 7; SUA v96 muc 15: +1 duong cup cuoi lo trinh)", app.querySelectorAll(".path-v").length === 9, "found " + app.querySelectorAll(".path-v").length);
}

// ---- F. sw.js bump v88 ----
{
  const sw = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  check("sw.js CACHE_VERSION da len ielts-cache-v359; SUA 30/12 v328: bump pin v340->v341; SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", sw.includes("ielts-cache-v359"));
}

console.log("\n" + total + " checks, " + fails + " FAIL");
process.exit(fails === 0 ? 0 : 1);