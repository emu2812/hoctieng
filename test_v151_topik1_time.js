/* Probe v151 S14: the thi thu TOPIK I tren Ban do ghi "70 câu · 100 phút".
   So 100 phut lay tu man chi tiet cua chinh the do (tpOpenMock, index.html:
   "70 câu: 35 câu Nghe + 35 câu Đọc, thời gian tham khảo 100 phút" — khop
   de thi that TOPIK I dang giay: Nghe 30 + Doc 40 = 70 cau, 100 phut).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v151_topik1_time.js
   Duong nguoi dung that: khach -> chon track TOPIK -> tab Ban do -> the thi
   thu TOPIK I (nut data-tpstep="m0") -> bam mo man chi tiet.
   Ky vong: the m0 ghi dung "Thi thử TOPIK I rút gọn (70 câu · 100 phút)";
   man chi tiet van ghi du 70 cau + 100 phut; nut Bat dau thi thu van co;
   the TOPIK II m1-m4 GIU NGUYEN (khong ghi gio tren the — ngoai pham vi S14,
   chi bao trang thai); the thi thu EN/ZH/TC khong doi.
   Khong day live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const commonSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_common.js", "utf8");
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + commonSrc); }
catch (e) { evalOk = false; evalErr = e.message; }

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
const d = w.document;
const app = d.querySelector("#app");
function q(s) { return d.querySelector(s); }
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function switchTrack(t) { const b = d.querySelector('[data-track-switch="' + t + '"]'); if (!b) return false; b.click(); return true; }
function clickTab(tab) { const b = d.querySelector('[data-tab="' + tab + '"]'); if (!b) return false; b.click(); return true; }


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
  }
}

(async function () {
  check("A0 eval OK", evalOk, evalErr);
  check("A1 cache v268 (SUA 29/11 v268: v267->v268); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf("ielts-cache-v359") >= 0, "sw.js");
  check("A2 tieu de m0 trong tpStepMeta (SUA 28/11 v265: bo chu 'rut gon')", w.eval("tpStepMeta('m0').title") === "Thi thử TOPIK I (70 câu · 100 phút)", w.eval("tpStepMeta('m0').title"));
  if (!evalOk) { console.log("TONG V151 TOPIK1 TIME: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail)); process.exit(1); }

  /* Qua man chao khach nhu v149 (khong thi nut doi track chua co trong DOM). */
  try { const lg = q("#landGuest"); if (lg) lg.click(); const le = q("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  /* B. Duong nguoi dung that: khach -> track TP -> Ban do -> the m0. */
  check("B0 chuyen track TP", switchTrack("tp"));
  await sleep(60);
  check("B1 mo tab Ban do", clickTab("roadmap"));
  await sleep(60);
  openAllLazy(w, "tp"); /* v170 N3: the m0/m1-m4 o chang nap luoi */
  const m0Btn = q('[data-tpstep="m0"]');
  check("B2 the m0 co tren Ban do", !!m0Btn, m0Btn ? "" : "khong thay nut data-tpstep=m0");
  const m0Title = m0Btn ? norm(m0Btn.querySelector(".pn-title") ? m0Btn.querySelector(".pn-title").textContent : m0Btn.textContent) : "";
  check("B3 the m0 ghi dung '70 câu · 100 phút' (SUA 28/11 v265: bo chu 'rut gon')", m0Title === "Thi thử TOPIK I (70 câu · 100 phút)", m0Title);
  check("B4 the m0 khong con dang cu chi '70 câu)' don doc", m0Title.indexOf("(70 câu)") < 0, m0Title);
  const m0Type = m0Btn ? norm(m0Btn.querySelector(".pn-type") ? m0Btn.querySelector(".pn-type").textContent : "") : "";
  check("B5 the m0 van nhan loai 'Thi thử'", m0Type === "Thi thử", m0Type);

  /* C. The TOPIK II m1-m4 GIU NGUYEN (khong ghi gio tren the) — ngoai pham vi S14. */
  const expII = {
    m1: "Thi thử TOPIK II — Cấp 3 (đủ 104 nhiệm vụ)",
    m2: "Thi thử TOPIK II — Cấp 4 (đủ 104 nhiệm vụ)",
    m3: "Thi thử TOPIK II — Cấp 5 (đủ 104 nhiệm vụ)",
    m4: "Thi thử TOPIK II — Cấp 6 (đủ 104 nhiệm vụ)"
  };
  Object.keys(expII).forEach(function (id) {
    const t = w.eval("tpStepMeta('" + id + "').title");
    check("C-" + id + " the TOPIK II giu nguyen, khong ghi gio", t === expII[id], t);
    const b = q('[data-tpstep="' + id + '"]');
    const bt = b ? norm(b.querySelector(".pn-title") ? b.querySelector(".pn-title").textContent : b.textContent) : "";
    check("C-" + id + "-map the TOPIK II tren Ban do giu nguyen", bt === expII[id], bt);
  });

  /* D. Bam the m0 -> mo man chi tiet, van ghi du 70 cau + 100 phut. */
  if (m0Btn) m0Btn.click();
  await sleep(60);
  const h2 = q("h2");
  check("D1 man chi tiet mo dung 'Thi thử TOPIK I' (SUA 28/11 v265: bo chu 'rut gon')", !!h2 && norm(h2.textContent) === "Thi thử TOPIK I", h2 ? norm(h2.textContent) : "khong thay h2");
  const bodyTxt = norm(app.textContent);
  check("D2 man chi tiet ghi 70 cau", bodyTxt.indexOf("70 câu") >= 0, bodyTxt.slice(0, 200));
  check("D3 man chi tiet ghi 100 phut (khop so tren the)", bodyTxt.indexOf("100 phút") >= 0, bodyTxt.slice(0, 200));
  check("D4 man chi tiet ghi 30 Nghe + 40 Doc (SUA 28/11 v265: TOPIK I theo de that)", bodyTxt.indexOf("30 câu Nghe") >= 0 && bodyTxt.indexOf("40 câu Đọc") >= 0, bodyTxt.slice(0, 200));
  check("D5 nut 'Bắt đầu thi thử' van co", !!q("#tpMockStart"), "man chi tiet");
  check("D6 man chi tiet van co nut sang TOPIK II", !!q("#tpMock2Btn"), "man chi tiet");

  /* E. The thi thu track khac khong doi. */
  check("E1 TOEIC m0 (SUA 23/12 v315 W3-B: title 203->200 cau; SUA 23/12 v315 F1: title 200->203 cau, +1 nhom don P7)", w.eval("tcStepMeta('m0').title") === "Thi thử TOEIC chặng 900 — 200 câu", w.eval("tcStepMeta('m0').title"));
  check("E2 TOEIC m450 giu nguyen", w.eval("tcStepMeta('m450').title") === "Thi thử TOEIC chặng 450 — 120 câu", w.eval("tcStepMeta('m450').title"));

  /* F. Mo ta muc Thi thu o tab Luyen tap TP van ghi du 70 cau + 100 phut. */
  switchTrack("tp"); await sleep(60);
  clickTab("practice"); await sleep(60);
  /* SUA 13/12 v300 N4: muc Thi thu o cum G4 bi park luc mo tab — mo cum truoc roi moi doc. */
  (function () { var c = d.querySelector('#app details.g1-cluster[data-g6="G4"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
  const pracTxt = norm(app.textContent);
  check("F1 tab Luyen tap TP van co muc Thi thu TOPIK I (SUA 28/11 v265: bo chu 'rut gon')", pracTxt.indexOf("Thi thử TOPIK I") >= 0, "luyen tap TP");
  check("F2 mo ta Luyen tap ghi 70 cau + 100 phut", pracTxt.indexOf("70 câu") >= 0 && pracTxt.indexOf("100 phút") >= 0, "luyen tap TP");

  console.log("TONG V151 TOPIK1 TIME: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail));
  process.exit(fail ? 1 : 0);
})();