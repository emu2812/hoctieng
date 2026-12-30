// test_v290_wave2_a4a5.js — pin v290 W2 A4/A5 (chuyen tu scratch-v290/probe_w2_a4a5.js, 10/12/2026).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v290_wave2_a4a5.js
/* v290 W2 — S2-A4 (Noi/Viet/Nhap vai vao G3 TC/TP) + S2-A5 (muc Viet TP co tieu de, sau Doc).
   Hoi quy EN/ZH khong doi. */
const H = require("fs").readFileSync("/home/hatch/workspace/ielts-rebuild/scratch-v290/_harness.js", "utf8");
eval(H);
var __check0 = check; var __total = 0;
check = function (name, cond, got) { __total++; __check0(name, cond, got); };
/* PIN-B3 v304 S2: G3 gom thanh nhom ky nang L1 (Phat am -> Nghe -> Noi -> Doc -> Viet -> Video);
   #tcSpeakSec/#tcRoleSec cung nam trong nhom Noi, #tcWriteSec trong nhom Viet — khong con la con truc tiep cua G3.
   grpIdx = chi so nhom L1 (con truc tiep cua G3) chua phan tu. */
function grpIdx(g3, el) { var n = -1; Array.prototype.forEach.call(g3.children, function (c, i) { if (c.contains(el)) n = i; }); return n; }
function beforeInDoc(a, b) { return !!(a.compareDocumentPosition(b) & 4); }

// ---- TC ----
(function () {
  const { w } = loadWindow();
  const d = goPractice(w, "#landTc", "tc");
  const g3 = g3Of(d);
  check("tc: G3 ton tai", !!g3, null);
  const sp = d.querySelector("#tcSpeakSec"), wr = d.querySelector("#tcWriteSec"), ro = d.querySelector("#tcRoleSec");
  check("tc: 3 muc ton tai trong G3", !!(sp && wr && ro && g3.contains(sp) && g3.contains(wr) && g3.contains(ro)), null);
  check("tc: Noi 18 nut (SUA 19/12 v308: 12->18 do Đợt A +6 bai Noi TC)", sp ? sp.querySelectorAll("[data-tcstep]").length === 18 : false, sp ? sp.querySelectorAll("[data-tcstep]").length : null);
  check("tc: Viet 42 nut (SUA 19/12 v308: 28->42 do Đợt A +14 bai Viet TC)", wr ? wr.querySelectorAll("[data-tcstep]").length === 42 : false, wr ? wr.querySelectorAll("[data-tcstep]").length : null);
  check("tc: Nhap vai 54 nut (SUA 19/12 v308: 36->54 do Đợt A +18 bai Nhap vai TC)", ro ? ro.querySelectorAll("[data-tcstep]").length === 54 : false, ro ? ro.querySelectorAll("[data-tcstep]").length : null);
  check("tc: tieu de Noi ghi 18 bai (SUA 19/12 v308: 12->18 bai)", sp && sp.querySelector("h3").textContent.indexOf("18 bài") >= 0, sp ? sp.querySelector("h3").textContent : null);
  check("tc: ghi chu Noi noi ro TOEIC L&R khong co Noi", sp && sp.textContent.indexOf("TOEIC L&R thi thật không có phần Nói") >= 0, null);
  check("tc: ghi chu Viet noi ro TOEIC L&R khong co Viet", wr && wr.textContent.indexOf("TOEIC L&R thi thật không có phần Viết") >= 0, null);
  const lr = lastReadIdx(g3);
  check("tc: thu tu nhom S2: Noi(+Nhap vai) truoc Doc, Viet sau Doc (idx Doc=" + lr + ")", lr >= 0 && grpIdx(g3, sp) < lr && grpIdx(g3, ro) < lr && grpIdx(g3, wr) > lr, [lr, grpIdx(g3, sp), grpIdx(g3, wr), grpIdx(g3, ro)]);
  check("tc: thu tu Noi -> Nhap vai (cung nhom Noi) -> Doc -> Viet", grpIdx(g3, sp) === grpIdx(g3, ro) && beforeInDoc(sp, ro) && grpIdx(g3, sp) < lr && lr < grpIdx(g3, wr), [grpIdx(g3, sp), grpIdx(g3, ro), lr, grpIdx(g3, wr)]);
  // Bam that: nut dau moi muc mo dung bai
  [["tcSpeakSec", "tcStepMeta"], ["tcWriteSec", "tcStepMeta"], ["tcRoleSec", "tcStepMeta"]].forEach(function (t) {
    const sec = d.querySelector("#" + t[0]);
    const btn = sec.querySelector("[data-tcstep]");
    check("tc: nut dau " + t[0] + " co onclick", !!(btn && btn.onclick), null);
    const sid = btn ? btn.dataset.tcstep : "";
    const metaTitle = sid ? w.eval(t[1] + "('" + sid + "').title") : "";
    const expect = metaTitle.replace(/^(Nói|Viết|Nhập vai):\s*/, "");
    let h2 = "";
    try { btn.click(); h2 = (d.querySelector("h2") || {}).textContent || ""; } catch (e) { h2 = "THROW:" + e.message; }
    check("tc: bam nut dau " + t[0] + " mo dung bai (" + sid + ")", h2.indexOf(expect) >= 0, { h2: h2.slice(0, 60), expect: expect });
    w.eval("go('practice');");
    /* SUA 13/12 v300 N4: quay lai tab Luyen tap thi cum lai bi park — mo het cum truoc vong lap ke (neu khong #tcSpeakSec bi detach, sec null gay crash dong 30). */
    ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = d.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
  });
})();

// ---- TP (A4 + A5) ----
(function () {
  const { w } = loadWindow();
  const d = goPractice(w, "#landTp", "tp");
  const g3 = g3Of(d);
  const sp = d.querySelector("#tpSpeakSec"), wr = d.querySelector("#tpWriteSec"), ro = d.querySelector("#tpRoleSec");
  check("tp: 3 muc ton tai trong G3", !!(sp && wr && ro && g3.contains(sp) && g3.contains(wr) && g3.contains(ro)), null);
  check("tp: Noi 20 nut", sp ? sp.querySelectorAll("[data-tpstep]").length === 20 : false, sp ? sp.querySelectorAll("[data-tpstep]").length : null);
  check("tp: Viet 12 nut", wr ? wr.querySelectorAll("[data-tpstep]").length === 12 : false, wr ? wr.querySelectorAll("[data-tpstep]").length : null);
  check("tp: Nhap vai 36 nut", ro ? ro.querySelectorAll("[data-tpstep]").length === 36 : false, ro ? ro.querySelectorAll("[data-tpstep]").length : null);
  check("tp: tieu de Viet dung '✍️ Viết — 12 bài (TOPIK II 51–54 + luyện viết Cấp 1–6)'", wr && wr.querySelector("h3").textContent.indexOf("Viết — 12 bài (TOPIK II 51–54 + luyện viết Cấp 1–6)") >= 0, wr ? wr.querySelector("h3").textContent : null);
  check("tp: ghi chu Viet giu nguyen cau goc", wr && wr.textContent.indexOf("Bài Viết TOPIK II (51–54) trước đây chỉ có trong Thế giới cấp độ — nay có ở đây. TOPIK I thi thật không có phần Viết.") >= 0, null);
  const lr = lastReadIdx(g3);
  check("tp: thu tu nhom S2: Noi(+Nhap vai) truoc Doc, Viet sau Doc (idx Doc=" + lr + ")", lr >= 0 && grpIdx(g3, sp) < lr && grpIdx(g3, ro) < lr && grpIdx(g3, wr) > lr, [lr, grpIdx(g3, sp), grpIdx(g3, wr), grpIdx(g3, ro)]);
  check("tp: thu tu Noi -> Nhap vai (cung nhom Noi) -> Doc -> Viet", grpIdx(g3, sp) === grpIdx(g3, ro) && beforeInDoc(sp, ro) && grpIdx(g3, sp) < lr && lr < grpIdx(g3, wr), [grpIdx(g3, sp), grpIdx(g3, ro), lr, grpIdx(g3, wr)]);
  // A5: khong con hang Viet khong tieu de o dau G3
  const firstRow = g3.children[1];
  check("tp: khong con hang Viet tran o dau G3 (con dau tien sau Phat am la video/hub, khong phai hang Viet)", !(firstRow && firstRow.className === "row" && firstRow.querySelector("[data-tpstep]")), firstRow ? firstRow.tagName + "." + firstRow.className : null);
  check("tp: chi 1 muc Viet (khong trung)", d.querySelectorAll("#tpWriteSec").length === 1, d.querySelectorAll("#tpWriteSec").length);
  [["tpSpeakSec", "tpStepMeta"], ["tpWriteSec", "tpStepMeta"], ["tpRoleSec", "tpStepMeta"]].forEach(function (t) {
    const sec = d.querySelector("#" + t[0]);
    const btn = sec.querySelector("[data-tpstep]");
    check("tp: nut dau " + t[0] + " co onclick", !!(btn && btn.onclick), null);
    const sid = btn ? btn.dataset.tpstep : "";
    const metaTitle = sid ? w.eval(t[1] + "('" + sid + "').title") : "";
    const expect = metaTitle.replace(/^(Nói|Viết|Nhập vai):\s*/, "");
    let h2 = "";
    try { btn.click(); h2 = (d.querySelector("h2") || {}).textContent || ""; } catch (e) { h2 = "THROW:" + e.message; }
    check("tp: bam nut dau " + t[0] + " mo dung bai (" + sid + ")", h2.indexOf(expect) >= 0, { h2: h2.slice(0, 60), expect: expect });
    w.eval("go('practice');");
    /* SUA 13/12 v300 N4: quay lai tab Luyen tap thi cum lai bi park — mo het cum truoc vong lap ke (neu khong #tpSpeakSec bi detach, sec null gay crash). */
    ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = d.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
  });
})();

// ---- Hoi quy EN / ZH ----
(function () {
  const { w } = loadWindow();
  const d = goPractice(w, "#landEn", "en");
  const g3 = d.querySelector("#practiceG3");
  check("en: muc Noi van co (166 kich ban) (SUA 19/12 v308: 156->166 do +10 bai Noi C2 (178 tong - 12 Nhap vai))", g3.textContent.indexOf("166 kịch bản") >= 0, null);
  check("en: muc Viet van co (169 bai) (SUA 19/12 v308: 159->169 do +10 bai Viet C2)", g3.textContent.indexOf("169 bài") >= 0, null);
  check("en: muc Nhap vai van co (91 tinh huong)", g3.textContent.indexOf("91 tình huống") >= 0, null);
})();
(function () {
  const { w } = loadWindow();
  const d = goPractice(w, "#landZh", "zh");
  const g3 = g3Of(d);
  check("zh: Noi chặng 1–7 (90 kich ban) van co (SUA 30/12 v328: 1–6 (68) -> 1–7 (90) do +22 kich ban chặng 7)", g3.textContent.indexOf("Nói chặng 1–7 (90 kịch bản)") >= 0, null);
  check("zh: Nhap vai chặng 1–7 (48 tinh huong) van co (SUA 30/12 v328: 1–6 (39) -> 1–7 (48) do +9 tinh huong chặng 7)", g3.textContent.indexOf("Nhập vai chặng 1–7 (48 tình huống)") >= 0, null);
  check("zh: Viet chặng 1–7 (118 bai) van co (SUA 30/12 v328: 1–6 (77) -> 1–7 (118) do +41 bai Viet chặng 7)", g3.textContent.indexOf("Viết chặng 1–7 (118 bài)") >= 0, null);
})();

console.log("TONG " + __total + " FAIL " + FAIL);
process.exit(FAIL ? 1 : 0);
