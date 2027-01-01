// v86 — THONG NHAT BAN DO 4 TRACK THEO MAU HSK.
// Kiem: ca 4 track cung co .path-v; nut chuong/chang la .path-node tron
// (dot + tieu de + mo ta + trang thai); dung 1 "Ban dang o day" + 1 chip
// "Tiep theo" moi track (SUA 15/12 v302 E1-E10: EN khach chua xep lop co 0 co + 0 chip
// vi nextLearnStep()=entryPlace; ZH/TC/TP van 1/1); "Hoc xong lam duoc" co mat; bam nut mo du buoc;
// EN khong con duo-path tren tab Ban do (trang chu giu nguyen duo-path).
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
  // SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
  const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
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


const EXPECT = {
  en: { pathV: 46, pathNode: 2079, /* SUA 01/01 v335: pathNode 2078->2079 do +1 nut buoc tu vung Octanove Band 8,5 */ /* SUA 23/12 v315 G3-B2: pathV 42->46 (+4 duong 4 chuong moi), pathNode 2048->2078 (+30 = +26 buoc 4 chuong moi Band 1,0/1,5/8,0/9,0 (6+6+7+7) +2 gram Band 6,5 -2 gram Band 8,5; do that render main live v320=2048, draft=2078) */ /* SUA 19/12 v308: 1807->2048 Dot A v308 (+241 nut EN) */ /* SUA v304 S1: cua so gan — 29 cu + 13 .path-v phan xa (12 chuong + Band 0), moi chuong them 1 */ /* SUA 15/12 v303 (L-10): +1 reviewMid Band 7,0 */ canDo: 18, chapters: 17, stageNodes: 0, chests: 13 }, /* SUA 23/12 v315 G3-B2: canDo 14->18 + chapters 13->17 do F5b +4 chuong (Band 1,0/1,5/8,0/9,0); chests giu 13 vi ruong 4 chuong moi bi an (W3) */ /* SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), 1803->1806; SUA 07/12 v286: 1802->1803 do 4b them 1 buoc (tong buoc chuong 2,0-7,5+ 1647->1648); SUA 06/12 v285: 1790->1802 do +12 buoc van hoa v285-012 (Doc +4, Noi +4, Nhap vai +4); SUA 05/12 v284: 1775->1790 do +15 buoc v284 (+8 bo Nghe S4 + 3 muc van hoa tranh luan Band 7,0 + 4 drills Band 8,5); SUA 05/12 v282: 1765->1775 do +10 bo Nghe dai §6.8; SUA 04/12 v280: 1764->1765 do +1 bo so dem EN Band 2,0 */ /* SUA 04/12 v279: 1760->1764 do +4 thu Task 1 GT */ /* SUA 03/12 v276: 1716->1760 do +44 nut tu vung Band 8,5 */ /* SUA 29/11 v266 W6: 1702 (đo baseline W6) -> 1714 do +12 mục văn hóa EN */ /* SUA 28/11 v265: +6 nut (6 buoc labelling) */ /* v170 N3: 13 hang (Chuong 1 o the tren) + 1663 nut; SUA 15/11 v193: +23 tram ngu phap EN; SUA 16/11 v203: +14 muc EN trang trong/than mat; SUA 17/11 v213: +2 = buoc Phat am 44 am len dau chuong Band 0 + 1 muc ngu phap EN vao Band 5,0; SUA 20/11 v225: +64 nut (62 buoc Band 8,5 + 2 nut phu chuong moi), pathV 27->29, canDo 13->14 */
  zh: { pathV: 9, pathNode: 1749, /* SUA 29/12 v327: pathV 8->9, pathNode 1311->1548 do +chặng 7 (219 buoc) */ /* SUA 25/12 GĐ2 B-S3-03: 1305->1311 do +6 node Viet chu zhStroke (1 moi chang); SUA 21/12 v311 L-08: 1295->1305 do +10 buoc ZH chang 1 (6 Doc + 4 Nghe); SUA 19/12 v308: 1293->1295 Dot A v308 (+2 nut ZH) */ canDo: 7, /* SUA 29/12 v327: 6->7 do +chặng 7 */ chapters: 0, stageNodes: 0, chests: 0 }, /* SUA 05/12 v284: 1291->1293 do +2 doan Nghe v284-15; SUA 05/12 v283: 1225->1291 do +66 nut (+7 bai Doc V13 + 56 bai Nghe V13 + 3 muc van hoa S4 Doc/Noi/Nhập vai); SUA 01/12 v270 V13: 1220->1225 do +5 bai Doc; SUA 29/11 v266 W6: 1191 (đo baseline W6) -> 1203 do +12 mục văn hóa ZH */ /* SUA v180: 625->627 (+2 nut: 1 buoc sandhi cu tach thanh 3 bai rieng); SUA 15/11 v192: 627->701 (+74 muc ngu phap); SUA 15/11 v194: 701->719 (+18 muc ngu phap); SUA 17/11 v213: 719->753 (+24 muc ngu phap ZH + 10 bo tu vung HSK6); SUA v214: 753->770 (+9 buoc (d): Nghe +4, Viet +5; +8 bo tu vung (b)); SUA v218: 770->1012 (+242 muc ngu phap); SUA 18/11 v219: 1012->1026 (+14 bo tu vung HSK1); SUA 19/11 v220: 1026->1053 (+27 bo tu vung HSK2); SUA 19/11 v221: 1053->1087 (+34 bo tu vung HSK3); SUA 19/11 v222: 1087->1124 (+37 bo tu vung HSK4); SUA 19/11 v223: 1124->1167 (+43 bo tu vung HSK5); SUA 19/11 v224: 1167->1190 (+23 bo tu vung HSK6) */
  tc: { pathV: 14, pathNode: 1119, /* SUA 31/12 v332: 1117->1119 do +2 tram TC g58/g59 vao lo trinh */ canDo: 6, chapters: 6, stageNodes: 6, chests: 0 }, /* SUA 21/12 v310 GĐ3: 1111->1117 do F3 +6 tram TC; SUA 19/12 v308: 10/813/4/4/4 -> 14/1111/6/6/6 Dot A v308 (6 chang, 1104 buoc) */ /* SUA 13/12 v300 N5: pathV 9->10 do +1 duong noi cua doan phan xa chang hien tai (mo details phan xa); SUA 09/12 v287 F-D B21: 812->813 do +1 nut p12 (tong buoc TC 807->808); SUA 04/12 v280: 809->812 do +3 buoc so dem TC v378-v380 */ /* SUA 02/12 v273: 795->809 do +14 bai Viet TC_WRITE w14-w27 vao 4 chang */ /* SUA 29/11 v266 W6: 755 (đo baseline W6) -> 771 do +4 phát âm p8-p11 + 12 mục văn hóa TC */ /* v127: 605+8 bai Noi; SUA v152 S15: 613+8 bai Viet; SUA v167 F3: 621+4 buoc Phat am p0-p3; SUA v214 (f): 625->631 (+6 bai Viet w8-w13); SUA 20/11 v226: 631->660 (+29 bo tu vung TC moi chen xen ke vao chang 450); SUA 22/11 v235: 660->674 (+14 bo tu vung TC moi v319-v332 chen xen ke vao chang 450); SUA 22/11 v236: 674->715 (+41 bo tu vung TC moi v333-v373 chen xen ke vao chang 450); SUA 23/11 v242: 715->719 (+4 bo tu vung TC moi v374-v377 chen xen ke vao khoi Viet chang 450) */
  tp: { pathV: 18, pathNode: 1123, /* SUA 31/12 v332: 1121->1123 do +2 tram TP g325/g326 vao lo trinh */ /* SUA 29/12 v324: 1042->1121 do +79 bo NIKL moi vao TP_STAGES; SUA 27/12 v321: 1011->1042 do +31 bo NIKL 2003 vao TP_STAGES */ /* SUA 25/12 GĐ2 B-S3-03: 17->18, 1010->1011 do +1 buoc Viet chu st0 chang 0; SUA 23/12 v315 G3-B2: 990->1010 do +20 g-step TP chang 7 (TP_GRAMMAR 305->325, TP_STAGES chang 7: 155->175) */ /* SUA 21/12 v311: 989->990 do +v428 (TP_STAGES 980->981); SUA 19/12 v308: 889->989 Dot A v308 (+100 nut TP, TP_STAGES 880->980) */ canDo: 8, chapters: 8, stageNodes: 8, chests: 0 } /* SUA 29/11 v266 W6: 877 -> 889 do +12 mục văn hóa TP */ /* SUA v136: +16 nut bai Noi s0-s15; SUA 27/11 v263: 872->877 = 868 buoc TP_STAGES + 8 nut chang + 1 cup (jsdom verify_tp_map_nodes.js) */
};

["en", "zh", "tc", "tp"].forEach(function (tr) {
  const w = loadWindow();
  const app = goMap(w, tr);
  openAllLazy(w, tr);
  const e = EXPECT[tr];
  check(tr.toUpperCase() + " co duong nut doc .path-v (" + e.pathV + ")", app.querySelectorAll(".path-v").length === e.pathV, "found " + app.querySelectorAll(".path-v").length);
  check(tr.toUpperCase() + " so nut .path-node (" + e.pathNode + ")", app.querySelectorAll(".path-node").length === e.pathNode, "found " + app.querySelectorAll(".path-node").length);
  const nodes = [...app.querySelectorAll(".path-node")];
  const bad = nodes.filter(function (n) { return !n.querySelector(".dot") || !n.querySelector(".pn-title") || !n.querySelector(".pn-st"); });
  check(tr.toUpperCase() + " moi nut .path-node du .dot/.pn-title/.pn-st (SUA v304 S1: ban gon ZH bo dong .pn-type o nut compact)", bad.length === 0, "thieu " + bad.length);
  check(tr.toUpperCase() + (tr === "en" ? " khach chua xep lop: 0 'Bạn đang ở đây' (SUA 15/12 v302 E1-E10)" : " dung 1 'Bạn đang ở đây'"), countTxt(w, "#app", "Bạn đang ở đây") === (tr === "en" ? 0 : 1), "found " + countTxt(w, "#app", "Bạn đang ở đây"));
  const nextChips = [...app.querySelectorAll(".chip.cl-flag")].filter(function (c) { return c.textContent.includes("Tiếp theo"); });
  check(tr.toUpperCase() + (tr === "en" ? " khach chua xep lop: 0 chip 'Tiếp theo' (SUA 15/12 v302 E1-E10)" : " dung 1 chip 'Tiếp theo'"), nextChips.length === (tr === "en" ? 0 : 1), "found " + nextChips.length);
  var canTxt = tr === "zh" ? "Làm được" : "Học xong làm được"; /* SUA v304 S1: summary ZH rut thanh "Làm được" (zhStageGoalsHTML); EN/TC/TP giu nguyen */
  check(tr.toUpperCase() + " '" + canTxt + "' du " + e.canDo + " muc", countTxt(w, "#app", canTxt) === e.canDo, "found " + countTxt(w, "#app", canTxt));
  if (e.chapters) check(tr.toUpperCase() + " du " + e.chapters + " the .chapter-row", app.querySelectorAll(".chapter-row").length === e.chapters, "found " + app.querySelectorAll(".chapter-row").length);
  if (e.stageNodes) check(tr.toUpperCase() + " du " + e.stageNodes + " nut chang [data-stage-node]", app.querySelectorAll("[data-stage-node]").length === e.stageNodes, "found " + app.querySelectorAll("[data-stage-node]").length);
  check(tr.toUpperCase() + " dung 1 hang .step-row.cur", app.querySelectorAll(".step-row.cur").length === (tr === "zh" || tr === "en" ? 0 : 1), "found " + app.querySelectorAll(".step-row.cur").length); /* SUA 15/12 v302 E1-E10: EN khach chua xep lop cung 0 .cur nhu ZH */
});

// ---- EN rieng: 13 nut chuong, chip tien trinh, khong con duo-path, bam mo/gap ----
{
  const w = loadWindow();
  const app = goMap(w, "en");
  const chNodes = [...app.querySelectorAll("[data-chapter]")];
  check("EN du 17 nut chuong [data-chapter] (v170 N3: Chuong 1 o the tren; SUA 20/11 v225: +1 chuong Band 8,5 moi)", chNodes.length === 17, "found " + chNodes.length);
  const badChip = chNodes.filter(function (n) { const c = n.querySelector(":scope > .chip"); return !c || !(/\d+\/\d+/.test(c.textContent) || c.textContent.includes("Sắp mở")); });
  check("EN moi nut chuong co chip tien trinh dang N/M hoac 'Sắp mở'", badChip.length === 0, "thieu " + badChip.length);
  check("EN tab Ban do khong con .duo-path", app.querySelectorAll(".duo-path").length === 0, "found " + app.querySelectorAll(".duo-path").length);
  /* Trang thai moi: ca 12 than chuong deu gap — kiem TRUOC khi mo het (v170 N3). */
  check("EN trang thai moi: ca 17 than chuong deu gap (buoc tiep theo con o Chuong 1) (SUA 20/11 v225: +1 chuong Band 8,5 moi)", app.querySelectorAll(".chapter-body[hidden]").length === 17, "gap " + app.querySelectorAll(".chapter-body[hidden]").length);
  const b20 = q(w, '[data-chapter="Band 2,0"]');
  check("EN co nut chuong Band 2,0", !!b20);
  if (b20) {
    const body20 = q(w, '[data-ch="Band 2,0"] .chapter-body');
    const wasOpen20 = !!body20 && !body20.hasAttribute("hidden");
    b20.click();
    check("EN bam nut chuong Band 2,0 doi trang thai mo/gap", !!body20 && body20.hasAttribute("hidden") === wasOpen20, body20 ? "hidden=" + body20.hasAttribute("hidden") : "khong co body");
    if (!body20.hasAttribute("hidden")) {
      /* SUA v304 S1: cua so gan — mo them details phan xa truoc khi dem du buoc that. */
      var far20 = q(w, '[data-ch-steps="Band 2,0"] [data-lazy-rest-en]');
      if (far20) { var s20 = far20.querySelector("summary"); if (s20) s20.click(); if (far20.open && far20.hasAttribute("data-lazy-rest-en")) far20.dispatchEvent(new w.Event("toggle")); }
      const rows20 = q(w, '[data-ch-steps="Band 2,0"]').querySelectorAll(".step-row");
      const n20 = w.eval("rbChSteps('Band 2,0').length");
      check("EN mo Band 2,0 thay du buoc that cua kho", rows20.length === n20, "rows=" + rows20.length + " data=" + n20);
      check("EN buoc trong chuong la nut .path-node co dot", rows20.length > 0 && [...rows20].every(function (r) { return r.classList.contains("path-node") && !!r.querySelector(".dot"); }), "rows=" + rows20.length);
    }
    b20.click();
    check("EN bam lai nut chuong Band 2,0 tro ve trang thai cu", body20.hasAttribute("hidden") === !wasOpen20);
  }
  const cl = q(w, '[data-step="pron1"]');
  check("EN khach chua xep lop: buoc pron1 (44 am) KHONG co 'Bạn đang ở đây', nextLearnStep() la entryPlace (SUA 15/12 v302 E1-E10)", !!cl && !cl.textContent.includes("Bạn đang ở đây") && w.eval("nextLearnStep().id") === "entryPlace");
  /* Bieu ngu + ruong chi co trong than chuong da nap — mo het truoc khi dem (v170 N3). */
  openAllLazy(w, "en");
  /* SUA 15/12 v303 (GAP): #gateRow cu (hien "(9/11 bước)") DA BO cung #gateBtn; dong luat cong moi nam trong than chuong Band 0 (rbChBody): "Nên học thêm — đã xong 0/11 bước học, cần 9 bước (= 80%, chuẩn nội bộ của web)". Kiem SAU khi mo het lazy. */
  check("EN dong luat mo cong ghi ro can 41/51 buoc hoc (SUA 19/12 v308: 9/11 -> 41/51 do Band 0 gio 51 buoc hoc, ceil(0.8*51)=41; SUA 15/12 v303 GAP: #gateRow cu bo; dong moi trong than chuong Band 0)", (app.textContent || "").includes("đã xong 0/51 bước học, cần 41 bước (= 80%, chuẩn nội bộ của web)"));
  const banners = [...app.querySelectorAll(".chapter-row .unit-banner")];
  check("EN du 17 bieu ngu chuong, cai nao cung co PHẦN (v170 N3: the tren khong lap banner; SUA 20/11 v225: +1 chuong Band 8,5 moi)", banners.length === 17 && banners.every(function (b) { return b.textContent.includes("PHẦN"); }), "found " + banners.length);
  check("EN du 13 ruong [data-chchest] (SUA 20/11 v225: +1 chuong Band 8,5 moi)", app.querySelectorAll("[data-chchest]").length === 13, "found " + app.querySelectorAll("[data-chchest]").length);
  // (v182) Trang chu khong con duo-path — duong di chi con o Ban do.
  w.eval("go('home');");
  check("EN trang chu (v182): khong con #homePath — duong di chi con o Ban do", !q(w, "#homePath"));
  w.eval("go('roadmap');");
  var g86 = 0;
  while (w.document.querySelector("#app [data-lazy-body]") && g86++ < 20) { var s86 = w.document.querySelector("#app [data-lazy-body]").closest("section"); var b86 = s86 && s86.querySelector("[data-chapter]"); if (!b86) break; b86.click(); }
  /* SUA v304 S1: 11 buoc Viet Band 0 nam trong details [data-lazy-band0] — mo ra truoc khi dem. */
  var b086 = w.document.querySelector("[data-lazy-band0]");
  if (b086) { var sb86 = b086.querySelector("summary"); if (sb86) sb86.click(); if (b086.open && b086.hasAttribute("data-lazy-band0")) b086.dispatchEvent(new w.Event("toggle")); }
  var det86 = w.document.querySelector('[data-ch-steps="Band 0"]');
  var sec86 = det86 ? det86.closest("section") : null;
  var main86 = sec86 ? sec86.querySelectorAll(".path-v")[0] : null;
  check("EN Ban do (v182): chuong 1 du 7 nut buoc hoc + 51 nut chi tiet (SUA 19/12 v308: 11->51 Dot A v308 — them 40 buoc nen tang Band 0: 10 Nghe ngan + 10 Nghe dai Section 1 + 10 Doc + 10 Noi; LUU Y: muc nay van ghi nhan 'Viet Band 0' nhung nay chua ca buoc Nghe/Doc/Noi; SUA 29/11 v267 WB T5: Band 0 12->11 nut — bo buoc Phat am khoi danh sach Band 0, con 10 Viet + 1 Tu vung 'Gia dinh (30 tu)'; banner '0/18 buoc (7 mo dau · 10 Viet + 1 Tu vung Band 0)'; SUA 28/11 v266 W1: +1 buoc Tu vung Band 0, 11->12 nut; SUA 17/11 v213 P3-1: buoc Phat am 44 am len dau chuong Band 0, 10->11 nut)", !!sec86 && (main86 ? main86.querySelectorAll(".step-row").length : 0) === 7 && (det86 ? det86.querySelectorAll(".step-row").length : 0) === 51, "nodes=" + (main86 ? main86.querySelectorAll(".step-row").length : 0));
}

// ---- TC/TP rieng: bam nut chang mo than, thu tu buoc giu nguyen ----
["tc", "tp"].forEach(function (tr) {
  const w = loadWindow();
  const app = goMap(w, tr);
  openAllLazy(w, tr);
  const attr = tr === "tc" ? "data-tcstep" : "data-tpstep";
  const firstNode = q(w, "[data-stage-node]");
  check(tr.toUpperCase() + " co nut chang", !!firstNode);
  if (firstNode) {
    const sec = firstNode.closest(".chapter-row");
    const body = sec.querySelector(".stage-body");
    const wasOpen = !body.hasAttribute("hidden");
    firstNode.click();
    check(tr.toUpperCase() + " bam nut chang doi trang thai mo/gap", body.hasAttribute("hidden") === wasOpen, "mo truoc=" + wasOpen + " mo sau=" + !body.hasAttribute("hidden"));
    firstNode.click();
    check(tr.toUpperCase() + " bam lai nut chang tro ve trang thai cu", body.hasAttribute("hidden") === !wasOpen);
  }
  const hereNode = [...app.querySelectorAll(".path-node")].find(function (n) { return (n.textContent || "").includes("Bạn đang ở đây"); });
  check(tr.toUpperCase() + " 'Bạn đang ở đây' nam o nut chang", !!hereNode && hereNode.hasAttribute("data-stage-node"), hereNode ? "node=" + (hereNode.getAttribute("data-stage-node") || hereNode.className) : "khong thay");
  const nextChipBtn = [...app.querySelectorAll(".chip.cl-flag")].find(function (c) { return c.textContent.includes("Tiếp theo"); });
  check(tr.toUpperCase() + " chip 'Tiếp theo' nam o nut buoc", !!nextChipBtn && !!nextChipBtn.closest("button").hasAttribute(attr), nextChipBtn ? "btn=" + nextChipBtn.closest("button").getAttribute(attr) : "khong thay");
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
});

// ---- ZH rieng: khong doi (mau chuan) ----
{
  const w = loadWindow();
  const app = goMap(w, "zh");
  openAllLazy(w, "zh");
  check("SUA 30/12 v328: 1548->1749 (+201 nut chặng 7); ZH khong doi: 1749 nut .path-node (SUA 29/12 v327: 1311->1548 do +chặng 7; SUA 25/12 GĐ2 B-S3-03: 1305->1311 do +6 node Viet chu zhStroke; SUA 21/12 v311 L-08: 1295->1305 do +10 buoc ZH chang 1 (6 Doc + 4 Nghe); SUA 19/12 v308: 1293->1295 Dot A v308; SUA 05/12 v284: 1291->1293 do +2 doan Nghe v284-15; SUA 05/12 v283: 1225->1291 do +66 nut (+7 bai Doc V13 + 56 bai Nghe V13 + 3 muc van hoa S4); SUA 01/12 v270 V13: 1220->1225 do +5 bai Doc) (SUA 01/12 v269: 1219->1220 do +1 nut gateway Pinyin dau chang 1; SUA 29/11 v268: 1203->1219, +10 bai Doc V13 +6 muc van hoa L11/L16) (SUA 29/11 v266 W6: 1191 -> 1203 do +12 mục văn hóa ZH; SUA 23/11 v244: 1164->1169 do +5 muc ngu phap moi; SUA v96 muc 15: +1 nut cup cuoi lo trinh; SUA v172 F5: +1 nut buoc luyen bien dieu; SUA v180: +2 nut tach sandhi thanh 3 bai; SUA 15/11 v192: 627->701 do +74 muc ngu phap; SUA 15/11 v194: 701->719 do +18 muc ngu phap; SUA 17/11 v213: 719->753 do +24 muc ngu phap ZH + 10 bo tu vung HSK6; SUA v214: 753->770 do (d) +9 buoc + (b) +8 bo; SUA v218: 770->1012 do +242 muc ngu phap; SUA 18/11 v219: 1012->1026 do +14 bo tu vung HSK1; SUA 19/11 v220: 1026->1053 do +27 bo tu vung HSK2; SUA 19/11 v221: 1053->1087 do +34 bo tu vung HSK3; SUA 19/11 v222: 1087->1124 do +37 bo tu vung HSK4 moi; SUA 19/11 v223: 1124->1167 do +43 bo tu vung HSK5 moi; SUA 19/11 v224: 1167->1190 do +23 bo tu vung HSK6 moi)", app.querySelectorAll(".path-node").length === 1749, "found " + app.querySelectorAll(".path-node").length); /* SUA 19/11 v224: 1167 -> 1190 nut (+23 bo HSK6 moi); SUA 19/11 v223: 1124 -> 1167 nut (+43 bo HSK5 moi); SUA 19/11 v222: 1087 -> 1124 nut (+37 bo HSK4 moi) */
  check("ZH khong doi: 9 duong .path-v (SUA 29/12 v327: 8->9 do +chặng 7; SUA v96 muc 15: +1 duong cup cuoi lo trinh)", app.querySelectorAll(".path-v").length === 9, "found " + app.querySelectorAll(".path-v").length);
}

console.log("\n" + total + " checks, " + fails + " FAIL");
process.exit(fails === 0 ? 0 : 1);
