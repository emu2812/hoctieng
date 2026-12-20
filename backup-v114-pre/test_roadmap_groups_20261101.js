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
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return { w, html };
}

function main() {
  const { w } = loadWindow();
  const doc = w.document;
  const app = doc.querySelector("#app");
  const txt = (el) => (el ? el.textContent : "");

  function roadmapSections(track) {
    w.eval("state.track='" + track + "'; go('roadmap');");
    // SUA v96 muc 15: loai the cup cuoi lo trinh (#mapCupCard) — khong phai the chang.
    return [...app.querySelectorAll("section.card:not(#mapCupCard)")];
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
      check(track.toUpperCase() + " chang " + (i + 1) + " van giu tien trinh dang chip x/y hoac Chua mo (SUA V32: khong con %)", /Đã mở · \d+\/\d+ bước|Chưa mở/.test(txt(sec)));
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

  checkTrack("tc", "data-tcstep", "data-tcnext", 600, "186,135,161,118"); /* SUA dot (c2): 750 +49, 900 +48; truoc dot (c2): 186/135/112/70=503 */
  checkTrack("tp", "data-tpstep", "data-tpnext", 517, "6,80,79,41,48,54,105,104"); /* SUA 01/11 dot noi-dung-giai-tri: +w2 Cap 1, +w3 Cap 2, +m1-m4 mock rieng Cap 3-6; SUA 02/11 dot 14: cap 3 +2, cap 4 +8, cap 5 +2, cap 6 +2 */

  // Trang thai khoa/mo + hanh vi bam buoc giu nguyen (khong doi wireTc/wireTp).
  roadmapSections("tc");
  var tcBtns = [...app.querySelectorAll("[data-tcstep]")];
  check("TC chang 450 mo, chang 600 mo ngay tu dau (SUA 02/11 A1 mo nhay coc lien chang, khong khoa cung; SUA 06/11 v88: dau mo → doi thanh emoji loai bai — mo/khoa xem o chu trang thai, khong xem o dau)", !tcBtns[0].textContent.includes("Chưa mở") && !tcBtns[133].textContent.includes("Chưa mở"), tcBtns[0].textContent + " / " + tcBtns[133].textContent);
  tcBtns[0].click();
  check("TC bam nut mo vao duoc bai hoc (roi khoi Ban do)", !txt(app).includes("Bản đồ TOEIC"));
  roadmapSections("tp");
  var tpBtns = [...app.querySelectorAll("[data-tpstep]")];
  check("TP Hangul h0 mo, h1 khoa theo thu tu (SUA 06/11 v88: dau →/🔒 doi thanh emoji loai bai 🔤 — mo/khoa xem o chu trang thai, khong xem o dau)", !tpBtns[0].textContent.includes("Chưa mở") && tpBtns[1].textContent.includes("Chưa mở"), tpBtns[0].textContent + " / " + tpBtns[1].textContent);
  tpBtns[1].click();
  check("TP bam nut khoa khong roi khoi Ban do (hop khoa chan)", txt(app).includes("Bản đồ TOPIK"));

  console.log("TONG: " + total + " PASS, " + fails + " FAIL");
  process.exit(fails ? 1 : 0);
}
main();
