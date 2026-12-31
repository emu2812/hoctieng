// Test dot BAN-DO (01/11/2026) + SUA 01/11 dot dan-xen: Ban do TOEIC/TOPIK
// hien nut theo DUNG thu tu buoc di hoc (xen ke), khong con chia khoi theo
// loai nhu dot ban-do (chia khoi = don cuc, hoc chan). Moi nut kem nhan loai
// trong tieu de. Giu nguyen: tieu de chang, trang thai khoa/mo,
// nut "Hoc tiep", hanh vi bam buoc, khong nut chi hien so.
// SUA V32 01/11 (UI Ban do kieu IELTS): the chang la chapter-row — tieu de o
// <b> dau the (khong con h3), tien trinh hien chip "Da mo · x/y buoc" hoac
// "Chua mo" (khong con phan tram % trong tieu de).
//   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_roadmap_groups_20261101.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  /* SUA v304 S1: man chao moi — khong con #landGuest/#landEn o luong chinh; vao thang bang state (trackChosen + onboardingDone) roi go(tab). */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState();"); } catch (e) {}
  return { w, html };
}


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
  } else if (tr === "zh") {
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 10) {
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
    /* SUA 13/12 v300 N5: mo them details phan xa [data-lazy-rest] (cua so xa)
       — neu khong, chi dem duoc nut gan (TC 516 thay vi 808). */
    var guard2 = 0;
    var far = w.document.querySelector("#app [data-lazy-rest]");
    while (far && guard2++ < 10) {
      var sum2 = far.querySelector("summary");
      if (!sum2) break;
      sum2.click();
      if (far.open && far.hasAttribute("data-lazy-rest")) far.dispatchEvent(new w.Event("toggle"));
      far = w.document.querySelector("#app [data-lazy-rest]");
    }
  }
}

function main() {
  const { w } = loadWindow();
  const doc = w.document;
  const app = doc.querySelector("#app");
  const txt = (el) => (el ? el.textContent : "");

  function roadmapSections(track) {
    w.eval("state.track='" + track + "'; go('roadmap');");
    openAllLazy(w, track);
    // SUA v96 muc 15: loai the cup cuoi lo trinh (#mapCupCard) — khong phai the chang.
    // SUA v213 17/11: loai ca the Luyen Noi thi rieng (#tcSpeakCard/#tpSpeakCard) — the thong tin, khong phai the chang.
    return [...app.querySelectorAll("section.card:not(#mapCupCard):not(#tcSpeakCard):not(#tpSpeakCard)")];
  }
  function checkTrack(track, btnAttr, nextAttr, totalSteps, stageLens) {
    var secs = roadmapSections(track);
    var stages = w.eval(track === "tc" ? "TC_STAGES" : "TP_STAGES");
    var exp = stages.map(function (st) { return { title: st.title, steps: st.steps.slice() }; });
    check(track.toUpperCase() + " so the chang Ban do = " + exp.length, secs.length === exp.length, secs.length + " sections");
    check(track.toUpperCase() + " do dai chang = " + stageLens, w.eval((track === "tc" ? "TC_STAGES" : "TP_STAGES") + ".map(function(s){return s.steps.length;}).join(',')") === stageLens);
    var allIds = [];
    secs.forEach(function (sec, i) {
      var e = exp[i];
      check(track.toUpperCase() + " chang " + (i + 1) + " tieu de dung (" + e.title + ")", txt(sec.querySelector("b")).includes(e.title));
      check(track.toUpperCase() + " chang " + (i + 1) + " van giu tien trinh dang chip x/y theo tu trang thai (v170 V14: khong con 'Đã mở')", /(Đang học|Chưa tới|Đã xong) · \d+\/\d+ bước/.test(txt(sec)));
      // SUA 01/11 dot dan-xen: khong con khoi nhom; nut trong the theo DUNG
      // thu tu buoc di hoc (xen ke), moi nut kem nhan loai trong tieu de.
      check(track.toUpperCase() + " chang " + (i + 1) + " khong con khoi nhom v29", sec.querySelectorAll("[data-roadmap-group]").length === 0);
      var ids = [...sec.querySelectorAll("[" + btnAttr + "]")].map(function (b) { return b.dataset[track === "tc" ? "tcstep" : "tpstep"]; });
      /* v113 G3: nut buoc hien tai (.cur) duoc doi len ngay duoi nut Hoc tiep, ngoai the chang — van la nut cua chang do, tinh vao thu tu hoc (khach moi: buoc dau chang 1). */
      if (i === 0) {
        var promoted = doc.querySelector("#app > .path-node.cur[" + btnAttr + "]");
        if (promoted) { var pid = promoted.dataset[track === "tc" ? "tcstep" : "tpstep"]; if (pid && ids.indexOf(pid) < 0) ids.unshift(pid); }
      }
      check(track.toUpperCase() + " chang " + (i + 1) + " nut theo dung thu tu buoc di hoc, khong mat/trung", JSON.stringify(ids) === JSON.stringify(e.steps), ids.slice(0, 8).join(",") + " vs " + e.steps.slice(0, 8).join(","));
      allIds.push.apply(allIds, ids);
      // Loai bai nhin thay ngay tu dau: nut thu 2 trong the da khac loai
      // nut dau (xen ke), khong phai cuon qua het mot loai moi thay loai khac.
      // (Chang Hangul chi co 2 loai nen mien dieu kien nay.)
      var allKinds = new Set(ids.map(function (id) { return id[0]; }));
      if (allKinds.size >= 3) {
        var kinds = ids.map(function (id) { return id[0]; });
        check(track.toUpperCase() + " chang " + (i + 1) + " xen ke ngay tu dau (10 nut dau co >= 3 loai)", new Set(kinds.slice(0, 10)).size >= 3, kinds.slice(0, 10).join(","));
      }
    });
    var flat = exp.reduce(function (a, e) { return a.concat(e.steps); }, []);
    check(track.toUpperCase() + " tong nut Ban do = " + totalSteps + ", khop du lieu, khong mat/trung buoc",
      allIds.length === totalSteps && JSON.stringify(allIds.slice().sort()) === JSON.stringify(flat.slice().sort()),
      allIds.length + " nut");
    // Khong con nut chi hien so (loi .map truyen index lam label cu).
    var bareNum = [...app.querySelectorAll("[" + btnAttr + "]")].filter(function (b) { return /^\d+ [→🔒✓]/.test(txt(b).trim()); });
    check(track.toUpperCase() + " khong con nut Ban do chi hien so (loi label cu)", bareNum.length === 0, bareNum.slice(0, 3).map(function (b) { return txt(b); }).join(" | "));
    check(track.toUpperCase() + " van co nut 'Hoc tiep'", !!app.querySelector("[" + nextAttr + "]"));
  }

  checkTrack("tc", "data-tcstep", "data-tcnext", 1112, "149,306,174,192,143,148"); /* SUA 31/12 v332: tong nut TC 1110->1112 do +g59 A13 vao lo trinh */ /* SUA 19/12 v308: Đợt A: 4 chặng [304,172,189,143]=808 -> 6 chặng [145,306,173,192,143,145]=1104 (them chặng 200 mới 145 bước + chặng 960 145 bước); SUA 09/12 v287 F-D B21: +p12 (chang 600), 807->808 */ /* SUA 02/12 v273: 790 -> 804, chang 298/167/185/140 -> 301/171/189/143 (SUA 02/12 v273: +14 bai Viet w14-w27); SUA 29/11 v268 V2+V3: 766 -> 790, chang 296/156/178/136 -> 298/167/185/140 do +18 tram g22-g39 +6 bai Doc r120-r125; SUA 29/11 v266 W4: 714 -> 750, +8 nhap vai o0-o31 + 4 phat am p4-p7 */ /* SUA 20/11 v226: 626 -> 655 (+29 buoc v290-v318); SUA 22/11 v235: 655 -> 669 (+14 buoc v319-v332); SUA 22/11 v236: 669 -> 710 (+41 buoc v333-v373); SUA 23/11 v242: 710 -> 714 (+4 buoc v374-v377) */ /* SUA v152 S15: +8 bai Viet w0-w7, 608->616; SUA v167 F3: +4 buoc phat am p0-p3, 616->620; SUA v214: +6 bai Viet w8-w13, 620->626; SUA dot (c2): 750 +49, 900 +48; truoc dot (c2): 186/135/112/70=503 */
  checkTrack("tp", "data-tpstep", "data-tpnext", 1114, "14,157,138,50,146,174,212,223"); /* SUA 31/12 v332: tong nut TP 1112->1114 do +g325/g326 A13 vao lo trinh */ /* SUA 21/12 v311: 152->153 do +v428; tong 980->981 */ /* SUA 19/12 v308: Đợt A phan bo lai chang TP: 13,144,132,50,105,116,165,155=880 -> 13,152,138,50,139,168,165,155=980 -> 13,153,138,50,139,168,165,155=981 (SUA 21/12 v311: +v428); SUA 29/11 v268 L16: chang 13/144/132/50/105/116/165/155 -> 15/146/134/52/103/114/163/153 do phan bo lai 12 bai van hoa, tong 880 khong doi; SUA 02/12 v275: gom lai 3/chang 4-7, tro ve 13/144/132/50/105/116/165/155; SUA 27/11 v263: 540->817, +277 g-step TP */ /* SỬA v136 đợt bài Nói TP: +16 bài Nói s0-s15, 517→533; SUA v172 F4: +7 buoc bien am b0-b6, 533→540 */ /* SUA 01/11 dot noi-dung-giai-tri: +w2 Cap 1, +w3 Cap 2, +m1-m4 mock rieng Cap 3-6; SUA 02/11 dot 14: cap 3 +2, cap 4 +8, cap 5 +2, cap 6 +2 */ /* SUA 27/12 v321: tong TP 1002->1033, lens moi 14,154,138,50,145,174,174,184 do 31 bo NIKL vao lo trinh */ /* SUA 29/12 v324: tong TP 1033->1112, lens moi do +79 bo NIKL moi */

  // Trang thai khoa/mo + hanh vi bam buoc giu nguyen (khong doi wireTc/wireTp).
  roadmapSections("tc");
  var tcBtns = [...app.querySelectorAll("[data-tcstep]")];
  check("TC chang 450 mo, chang 600 mo ngay tu dau (SUA 02/11 A1 mo nhay coc lien chang, khong khoa cung; SUA 06/11 v88: dau mo → doi thanh emoji loai bai — mo/khoa xem o chu trang thai, khong xem o dau)", !tcBtns[0].textContent.includes("Chưa mở") && !tcBtns[133].textContent.includes("Chưa mở"), tcBtns[0].textContent + " / " + tcBtns[133].textContent);
  tcBtns[0].click();
  check("TC bam nut mo vao duoc bai hoc (roi khoi The gioi cap do)", !txt(app).includes("Thế giới cấp độ · TOEIC"));
  roadmapSections("tp");
  var tpBtns = [...app.querySelectorAll("[data-tpstep]")];
  check("TP Hangul h0 mo, h1 khoa theo thu tu (SUA 06/11 v88: dau →/🔒 doi thanh emoji loai bai 🔤 — mo/khoa xem o chu trang thai, khong xem o dau)", !tpBtns[0].textContent.includes("Chưa mở") && tpBtns[1].textContent.includes("Chưa mở"), tpBtns[0].textContent + " / " + tpBtns[1].textContent);
  tpBtns[1].click();
  check("TP bam nut khoa khong roi khoi The gioi cap do (hop khoa chan)", txt(app).includes("Thế giới cấp độ · TOPIK"));

  console.log("TONG: " + total + " PASS, " + fails + " FAIL");
  process.exit(fails ? 1 : 0);
}
main();
