/* Probe so lieu mau thuan — v96 (Chặng 5 tiep: sua cac so lieu mau thuan tren man hinh).
   Kiem TUNG muc 2-15 bang so dem that tu du lieu trong code (khong assert theo
   chuoi co dinh trong code cu):
   2. EN chuong 1 mot con so duy nhat 17 (7 mo dau + 10 Viet Band 0).
   3. Moi chuong EN: so ghi = so nut bam duoc (buoc + ruong cuoi chuong).
   4. Cong: tong buoc va mau so khop du lieu that (pn-type 92, cong 0/88).
   5. Cup cuoi: 13 chuong — 0/13 kiem tra (Band 0 khong dem doi).
   6. On tap: tong buoi on va cac hang co so, cong lai khop (13 = 8 + 5; 30 hang).
   7. ZH thieu Ngay 17: web GHI RO la thieu (playlist goc that su khong co Ngay 17).
   8. TC: tong buoc moi chang = hoc + kiem tra/thi thu, khop nut render.
   9. Chang 900 TC co thi thu rieng (m0 = thi thu chặng 900, du 200 cau).
   10. "6 kiem tra" chang 450 TC: khong ton tai tren man hinh — TC that co 4 kiem tra + 4 thi thu.
   11. TP: tong buoc moi chang = hoc + kiem tra/thi thu, khop nut render.
   12. Thi thu TOPIK I: mo ta 70 cau, 100 phut, khop nut (70 cau).
   13. Khong con tieu de trung: TC/TP/ZH; het "Nghe: Nghe:" o TP.
   14. Thu tu 2 nut cuoi giong nhau o thanh tab tren va sidebar.
   15. Cup cuoi co o ca 4 track, dem dung kiem tra cuoi chang that.
   16. sw.js bump ielts-cache-v113.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_numbers_v96.js
   Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const swSrc = fs.readFileSync(BASE + "/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return w;
}
function toTrack(w, t) { w.eval("state.track = '" + t + "'; state.trackChosen = true; saveState();"); }
function h3s(w) { return qa(w, "#app h3").map(function (h) { return h.textContent.trim(); }); }
function sectionByH3(w, h3txt) {
  const h = qa(w, "#app h3").filter(function (x) { return x.textContent.trim().indexOf(h3txt) === 0; })[0];
  return h ? h.closest("section") : null;
}

/* ---- 2. EN chuong 1: mot con so 17 ---- */
{
  const w = loadWindow();
  w.eval("go('roadmap')");
  const strip = qa(w, "#app .unit-banner b")[0];
  check("2a Dai Chuong 1 ghi 0/17 buoc", !!strip && strip.textContent.indexOf("0/17 bước") >= 0, strip ? strip.textContent : "khong thay strip");
  const b0 = q(w, '#app section[data-ch="Band 0"] .ch-node');
  check("2b Hang Band 0 chip ghi 0/17 buoc", !!b0 && b0.textContent.indexOf("0/17 bước") >= 0, b0 ? b0.textContent.replace(/\s+/g, " ") : "khong thay hang Band 0");
  check("2c Hang Band 0 pn-type ghi 17 buoc", !!b0 && b0.textContent.indexOf("17 bước") >= 0);
  const b0body = q(w, '#app section[data-ch="Band 0"] .chapter-body');
  check("2d Giai thich Band 0 ghi 17 buoc = 10 Viet + 7 mo dau", !!b0body && b0body.textContent.indexOf("Chương 1 có 17 bước") >= 0);
  const gate = q(w, "#gateRow");
  check("2e Luat mo kiem tra van giu 6/7 buoc mo dau", !!gate && gate.textContent.indexOf("6/7 bước") >= 0, gate ? gate.textContent.replace(/\s+/g, " ") : "khong thay gateRow");
}

/* ---- 3+4. Moi chuong EN: so ghi = so nut bam duoc; cong giu rieng ---- */
{
  const w = loadWindow();
  w.eval("go('roadmap')");
  let allOk = true, detail = "";
  qa(w, '#app section[data-ch]').forEach(function (sec) {
    const band = sec.dataset.ch;
    if (band === "Band 0") return;
    const node = sec.querySelector(".ch-node");
    const pnType = node ? (node.querySelector(".pn-type") || {}).textContent || "" : "";
    const chip = node ? (node.querySelector(".chip") || {}).textContent || "" : "";
    const mPn = pnType.match(/(\d+) bước/);
    const mChip = chip.match(/(\d+)\/(\d+) bước/);
    const btns = sec.querySelectorAll(".step-row").length + sec.querySelectorAll(".duo-chest").length;
    const steps = w.eval("rbChSteps('" + band + "').length");
    const gate = w.eval("rbGateSteps('" + band + "').length");
    if (!mPn || +mPn[1] !== btns || +mPn[1] !== steps + 1) { allOk = false; detail += band + ": pn-type=" + (mPn && mPn[1]) + " nut=" + btns + " buoc=" + steps + "; "; }
    if (!mChip || +mChip[1] !== 0 || +mChip[2] !== btns) { allOk = false; detail += band + ": chip=" + chip + " nut=" + btns + "; "; }
    const bodyTxt = sec.textContent;
    if (bodyTxt.indexOf("0/" + gate + " bước tính cổng") < 0) { allOk = false; detail += band + ": than chuong thieu 0/" + gate + " buoc tinh cong; "; }
  });
  check("3 Chuong EN (ci>0): pn-type + chip = so nut bam duoc (buoc + ruong)", allOk, detail);
  const b20 = q(w, '#app section[data-ch="Band 2,0"] .ch-node');
  check("4a Band 2,0 pn-type 92 buoc (91 buoc + 1 ruong)", !!b20 && b20.textContent.indexOf("92 bước") >= 0, b20 ? b20.textContent.replace(/\s+/g, " ") : "");
  const b20body = q(w, '#app section[data-ch="Band 2,0"] .chapter-body');
  check("4b Band 2,0 than chuong van ghi cong 0/88 buoc tinh cong", !!b20body && b20body.textContent.indexOf("0/88 bước tính cổng") >= 0);
}

/* ---- 5. Cup cuoi EN: 0/13 ---- */
{
  const w = loadWindow();
  const cc = w.eval("mapCupCounts()");
  check("5a mapCupCounts khach moi = 0/13", cc.passed === 0 && cc.total === 13, JSON.stringify(cc));
  w.eval("go('roadmap')");
  check("5b The cup ghi Da qua 0/13 kiem tra cuoi chuong", txt(w, "#mapCupBtn").indexOf("Đã qua 0/13 kiểm tra cuối chương") >= 0, txt(w, "#mapCupBtn").replace(/\s+/g, " "));
  const w2 = loadWindow();
  w2.eval("state.testDone = true; state.chapterTestDone = {\"Band 0\": true, \"Band 2,0\": true}; saveState();");
  const cc2 = w2.eval("mapCupCounts()");
  check("5c Band 0 khong dem doi: testDone + Band 0 + Band 2,0 = 2/13", cc2.passed === 2 && cc2.total === 13, JSON.stringify(cc2));
}

/* ---- 6. On tap: tong va hang khop nhau ---- */
{
  const w = loadWindow();
  w.eval("(function(){var t=new Date();function ds(off){var d=new Date(t);d.setDate(d.getDate()+off);return d.toISOString().slice(0,10);}state.hard={};for(var i=0;i<8;i++)state.hard['q-due'+i]={q:'Câu sai đến hạn '+(i+1),due:ds(-1),fails:2,done:false};for(var j=0;j<17;j++)state.hard['q-undue'+j]={q:'Câu sai chưa đến hạn '+(j+1),due:ds(5),fails:1,done:false};state.cards={};for(var k=0;k<5;k++)state.cards['s0:'+k]={due:ds(-2),box:2};saveState();})()");
  w.eval("go('review')");
  const hs = h3s(w);
  check("6a EN buoi on ghi 13 muc (8 cau loi sai + 5 the)", hs.some(function (h) { return h.indexOf("Ôn 13 mục đến hạn (8 câu lỗi sai + 5 thẻ)") >= 0; }), hs.join(" | "));
  /* v113 G1: 2 muc So loi sai gom vao details #reviewGrpHard (h3 trong: "Den han (8)" / "Chua den han (17)"); The den han thanh details #reviewGrpCards (tieu de khong kem so — dem theo .sumcard). */
  const grpHard = q(w, "#reviewGrpHard"), grpCards = q(w, "#reviewGrpCards");
  const hardTxt = grpHard ? grpHard.textContent : "";
  check("6b EN So loi sai — diem yeu ghi (8)", !!grpHard && hardTxt.indexOf("Đến hạn (8)") >= 0);
  check("6c EN So loi sai — chua den han ghi (17)", !!grpHard && hardTxt.indexOf("Chưa đến hạn (17)") >= 0);
  const nCard2 = grpCards ? grpCards.querySelectorAll(".sumcard").length : -1;
  check("6d EN The den han (5)", !!grpCards && nCard2 === 5, "cards=" + nCard2);
  const nDue = q(w, "#reviewList") ? q(w, "#reviewList").querySelectorAll(".sumcard").length : -1;
  const nAllHard = grpHard ? grpHard.querySelectorAll(".sumcard").length : -1;
  const nUndue = (nAllHard >= 0 && nDue >= 0) ? nAllHard - nDue : -1;
  check("6e EN so hang hien dung 8 + 17 + 5 = 30", nDue === 8 && nUndue === 17 && nCard2 === 5, "due=" + nDue + " undue=" + nUndue + " card=" + nCard2);
}
{
  // TC + TP: seed 2 loi den han + 1 chua den han + 1 the den han
  ["tc", "tp"].forEach(function (tr) {
    const w = loadWindow(); toTrack(w, tr);
    const hardKey = tr === "tc" ? "tcHard" : "tpHard";
    const boxKey = tr === "tc" ? "tcCardBox" : "tpCardBox";
    const dueKey = tr === "tc" ? "tcCardDue" : "tpCardDue";
    w.eval("(function(){function ds(off){var d=new Date();d.setDate(d.getDate()+off);return d.toISOString().slice(0,10);}state." + hardKey + "=[{q:'Loi 1',ans:'a',why:'w',due:ds(-1),fails:1,step:'v0'},{q:'Loi 2',ans:'a',why:'w',due:ds(-2),fails:2,step:'v1'},{q:'Loi 3',ans:'a',why:'w',due:ds(5),fails:1,step:'v2'}];state." + boxKey + "={'v0:0':2};state." + dueKey + "={'v0:0':ds(-1)};saveState();})()");
    w.eval("go('review')");
    const hs = h3s(w);
    /* v113 G1: giong EN — 2 muc So loi sai gom vao #reviewGrpHard, The den han thanh #reviewGrpCards. */
    const grpHard2 = q(w, "#reviewGrpHard"), grpCards2 = q(w, "#reviewGrpCards");
    const hardTxt2 = grpHard2 ? grpHard2.textContent : "";
    check("6f " + tr.toUpperCase() + " buoi on ghi 3 muc (2 cau loi sai + 1 the)", hs.some(function (h) { return h.indexOf("Ôn 3 mục đến hạn (2 câu lỗi sai + 1 thẻ)") >= 0; }), hs.join(" | "));
    check("6g " + tr.toUpperCase() + " So loi sai — diem yeu ghi (2)", !!grpHard2 && hardTxt2.indexOf("Đến hạn (2)") >= 0);
    check("6h " + tr.toUpperCase() + " So loi sai — chua den han ghi (1)", !!grpHard2 && hardTxt2.indexOf("Chưa đến hạn (1)") >= 0);
    check("6i " + tr.toUpperCase() + " The den han (1)", !!grpCards2 && grpCards2.querySelectorAll(".sumcard").length === 1, "cards=" + (grpCards2 ? grpCards2.querySelectorAll(".sumcard").length : -1));
  });
}

/* ---- 7. ZH thieu Ngay 17: web ghi ro la thieu ---- */
{
  const w = loadWindow(); toTrack(w, "zh");
  w.eval("go('practice')");
  const appTxt = w.eval("document.querySelector('#app').textContent");
  check("7a Luyen nghe HSK1 ghi 29 tap — thieu Ngay 17", appTxt.indexOf("29 tập — thiếu Ngày 17") >= 0);
  check("7b Ghi chu giai thich playlist goc thieu Ngay 17", appTxt.indexOf("trang playlist thiếu Ngày 17 nên chỉ gắn được 29 tập") >= 0);
  const n = w.eval("Object.keys(GRAMMAR_VIDEOS).filter(function(k){return k.indexOf('zhPractice:xiaoyun')===0;}).length");
  check("7c Dung 29 slot xiaoyun, khong co xiaoyun17", n === 29 && !w.eval("!!GRAMMAR_VIDEOS['zhPractice:xiaoyun17']"), "n=" + n);
}

/* ---- 8. TC: tong buoc moi chang khop nut render ---- */
{
  const w = loadWindow(); toTrack(w, "tc");
  w.eval("go('roadmap')");
  let allOk = true, detail = "";
  const secs = qa(w, "#app .chapter-row");
  check("8a TC co dung 4 the chang", secs.length === 4, "sections=" + secs.length);
  secs.forEach(function (sec, i) {
    const node = sec.querySelector(".stage-node");
    const pnType = node ? (node.querySelector(".pn-type") || {}).textContent || "" : "";
    const chip = node ? (node.querySelector(".chip.cur") || {}).textContent || "" : "";
    const mPn = pnType.match(/(\d+) bước \((\d+) học · (\d+) kiểm tra\/thi thử\)/);
    const mChip = chip.match(/(\d+)\/(\d+) bước/);
    const exp = w.eval("(function(){var st=TC_STAGES[" + i + "];var learn=0,fin=0,ids=[];st.steps.forEach(function(s){var m=tcStepMeta(s);if(!m)return;if(m.kind==='check'||m.kind==='mock')fin++;else learn++;ids.push(s);});return [learn,fin,ids];})()");
    let btns = sec.querySelectorAll(".step-row").length;
    /* v113 G3: nut buoc hien tai (.cur) duoc doi len ngay duoi nut Hoc tiep, ngoai the chang — van tinh vao tong nut cua chang do. */
    const promoted = q(w, "#app > .path-node.cur.step-row");
    if (promoted && !sec.contains(promoted) && exp[2].indexOf(promoted.getAttribute("data-tcstep")) >= 0) btns += 1;
    if (!mPn || +mPn[1] !== exp[0] + exp[1] || +mPn[2] !== exp[0] || +mPn[3] !== exp[1]) { allOk = false; detail += "chang" + (i + 1) + ": pn-type=" + pnType + " that=" + exp + "; "; }
    if (!mChip || +mChip[1] !== 0 || +mChip[2] !== exp[0] + exp[1]) { allOk = false; detail += "chang" + (i + 1) + ": chip=" + chip + "; "; }
    if (btns !== exp[0] + exp[1]) { allOk = false; detail += "chang" + (i + 1) + ": nut render=" + btns + " that=" + (exp[0] + exp[1]) + "; "; }
    if (sec.textContent.indexOf("Kiểm tra/thi thử (" + exp[1] + ")") < 0) { allOk = false; detail += "chang" + (i + 1) + ": thieu tieu de dem kiem tra/thi thu; "; }
  });
  check("8b TC moi chang: pn-type + chip + nut render = hoc + kiem tra/thi thu", allOk, detail);
}

/* ---- 9. Chang 900 TC co thi thu rieng ---- */
{
  const w = loadWindow(); toTrack(w, "tc");
  const t0 = w.eval("tcStepMeta('m0').title");
  check("9a m0 doi ten thanh thi thu chặng 900 — du 200 cau", t0 === "Thi thử TOEIC chặng 900 — đủ 200 câu", t0);
  w.eval("go('roadmap')");
  const secs = qa(w, "#app .chapter-row");
  const s900 = secs[3];
  const m0btn = s900 ? s900.querySelector('[data-tcstep="m0"]') : null;
  check("9b The chang 900 co nut m0", !!m0btn, m0btn ? m0btn.textContent.replace(/\s+/g, " ") : "khong thay");
  check("9c Nut m0 trong chang 900 ghi chặng 900", !!m0btn && m0btn.textContent.indexOf("chặng 900") >= 0);
  w.eval("go('practice')");
  const hs = h3s(w);
  check("9d Luyen tap co muc Thi thu TOEIC theo chang (khong tach muc 200 cau rieng)", hs.some(function (h) { return h === "Thi thử TOEIC theo chặng"; }) && !hs.some(function (h) { return h === "Thi thử TOEIC đủ 200 câu"; }), hs.join(" | "));
  const mockSec = sectionByH3(w, "Thi thử TOEIC theo chặng");
  const mockBtns = mockSec ? ["m450", "m600", "m750", "m0"].filter(function (id) { return !!mockSec.querySelector('[data-tcstep="' + id + '"]'); }) : [];
  check("9e Muc thi thu theo chang co du 4 nut (450/600/750/900)", mockBtns.length === 4, "co: " + mockBtns.join(","));
  check("9f Mo ta muc thi thu neu ro chang 900 du 200 cau, 120 phut", !!mockSec && mockSec.textContent.indexOf("Chặng 900: đủ 200 câu, 120 phút") >= 0);
}

/* ---- 10. "6 kiem tra" chang 450 TC: khong ton tai ---- */
{
  const w = loadWindow(); toTrack(w, "tc");
  let found = [];
  ["roadmap", "practice", "mine", "home"].forEach(function (tab) {
    w.eval("go('" + tab + "')");
    const t = w.eval("document.querySelector('#app').textContent");
    if (t.indexOf("6 kiểm tra") >= 0) found.push(tab);
  });
  check("10a Khong co chu '6 kiểm tra' tren bat ky tab TC nao", found.length === 0, "tim thay o: " + found.join(","));
  const kc = w.eval("tcTpKindCounts89(true)");
  check("10b TC that co 4 kiem tra cuoi chang + 4 thi thu", kc.check && kc.check[1] === 4 && kc.mock && kc.mock[1] === 4, JSON.stringify(kc));
  check("10c Source index.html khong co chu '6 kiểm tra'", htmlSrc.indexOf("6 kiểm tra") < 0);
}

/* ---- 11. TP: tong buoc moi chang khop nut render ---- */
{
  const w = loadWindow(); toTrack(w, "tp");
  w.eval("go('roadmap')");
  let allOk = true, detail = "";
  const secs = qa(w, "#app .chapter-row");
  check("11a TP co dung 8 the chang", secs.length === 8, "sections=" + secs.length);
  secs.forEach(function (sec, i) {
    const node = sec.querySelector(".stage-node");
    const pnType = node ? (node.querySelector(".pn-type") || {}).textContent || "" : "";
    const chip = node ? (node.querySelector(".chip.cur") || {}).textContent || "" : "";
    const mPn = pnType.match(/(\d+) bước \((\d+) học · (\d+) kiểm tra\/thi thử\)/);
    const mChip = chip.match(/(\d+)\/(\d+) bước/);
    const exp = w.eval("(function(){var st=TP_STAGES[" + i + "];var learn=0,fin=0,ids=[];st.steps.forEach(function(s){var m=tpStepMeta(s);if(!m)return;if(m.kind==='check'||m.kind==='mock')fin++;else learn++;ids.push(s);});return [learn,fin,ids];})()");
    let btns = sec.querySelectorAll(".step-row").length;
    /* v113 G3: nut buoc hien tai (.cur) duoc doi len ngay duoi nut Hoc tiep, ngoai the chang — van tinh vao tong nut cua chang do. */
    const promoted = q(w, "#app > .path-node.cur.step-row");
    if (promoted && !sec.contains(promoted) && exp[2].indexOf(promoted.getAttribute("data-tpstep")) >= 0) btns += 1;
    if (!mPn || +mPn[1] !== exp[0] + exp[1] || +mPn[2] !== exp[0] || +mPn[3] !== exp[1]) { allOk = false; detail += "chang" + (i + 1) + ": pn-type=" + pnType + " that=" + exp + "; "; }
    if (!mChip || +mChip[1] !== 0 || +mChip[2] !== exp[0] + exp[1]) { allOk = false; detail += "chang" + (i + 1) + ": chip=" + chip + "; "; }
    if (btns !== exp[0] + exp[1]) { allOk = false; detail += "chang" + (i + 1) + ": nut render=" + btns + " that=" + (exp[0] + exp[1]) + "; "; }
  });
  check("11b TP moi chang: pn-type + chip + nut render = hoc + kiem tra/thi thu", allOk, detail);
  const hangul = secs[0] ? secs[0].querySelector(".stage-node .pn-type").textContent : "";
  check("11c Chang Hangul ghi 6 buoc (5 hoc · 1 kiem tra/thi thu)", hangul.indexOf("6 bước (5 học · 1 kiểm tra/thi thử)") >= 0, hangul);
}

/* ---- 12. Thi thu TOPIK I: 70 cau, 100 phut ---- */
{
  const w = loadWindow(); toTrack(w, "tp");
  const t0 = w.eval("tpStepMeta('m0').title");
  check("12a Nut m0 ghi Thi thu TOPIK I rut gon (70 cau)", t0 === "Thi thử TOPIK I rút gọn (70 câu)", t0);
  const n = w.eval("TP_MOCK_L.length + TP_MOCK_R.length");
  check("12b Kho thi thu TOPIK I that co 70 cau (35 Nghe + 35 Doc)", n === 70 && w.eval("TP_MOCK_L.length") === 35 && w.eval("TP_MOCK_R.length") === 35, "n=" + n);
  w.eval("go('practice')");
  const sec = sectionByH3(w, "Thi thử TOPIK I rút gọn");
  check("12c Mo ta ghi 70 cau, 100 phut (khong con 20 cau, 20 phut)", !!sec && sec.textContent.indexOf("70 câu") >= 0 && sec.textContent.indexOf("100 phút") >= 0 && sec.textContent.indexOf("20 câu, 20 phút") < 0, sec ? sec.textContent.replace(/\s+/g, " ").slice(0, 160) : "khong thay muc");
}

/* ---- 13. Khong con tieu de trung ---- */
{
  const w = loadWindow(); toTrack(w, "tc");
  const tcDups = w.eval("(function(){var seen={},d=[];TC_STAGES.forEach(function(st){st.steps.forEach(function(s){var m=tcStepMeta(s);if(!m)return;if(seen[m.title])d.push(m.title);seen[m.title]=1;});});return d;})()");
  check("13a TC het tieu de buoc trung tren Ban do", tcDups.length === 0, "trung: " + tcDups.join(" | "));
  const readTitles = w.eval("TC_READ.map(function(r){return r.title;})");
  check("13b TC_READ chi con 1 'Hoan thanh cau: cuoc hop' + 1 ban doi ten", readTitles.filter(function (t) { return t === "Hoàn thành câu: cuộc họp"; }).length === 1 && readTitles.filter(function (t) { return t === "Hoàn thành câu: cuộc họp bị dời lại"; }).length === 1, "dem: " + readTitles.filter(function (t) { return t.indexOf("cuộc họp") >= 0; }).join(" | "));
  const wtp = loadWindow(); toTrack(wtp, "tp");
  const tpDups = wtp.eval("(function(){var seen={},d=[];TP_STAGES.forEach(function(st){st.steps.forEach(function(s){var m=tpStepMeta(s);if(!m)return;if(seen[m.title])d.push(m.title);seen[m.title]=1;});});return d;})()");
  check("13c TP het tieu de buoc trung tren Ban do", tpDups.length === 0, "trung: " + tpDups.join(" | "));
  const tpDouble = wtp.eval("(function(){var d=[];TP_STAGES.forEach(function(st){st.steps.forEach(function(s){var m=tpStepMeta(s);if(m&&m.title.indexOf('Nghe: Nghe:')>=0)d.push(m.title);});});return d;})()");
  check("13d TP het 'Nghe: Nghe:'", tpDouble.length === 0, "con: " + tpDouble.slice(0, 3).join(" | "));
  const wzh = loadWindow(); toTrack(wzh, "zh");
  const zhDups = wzh.eval("(function(){var seen={},d=[];zhSets().forEach(function(x){if(seen[x.set.topic])d.push(x.set.topic);seen[x.set.topic]=1;});return d;})()");
  check("13e ZH het chu de bo trung (ke ca Nhan mat chu)", zhDups.length === 0, "trung: " + zhDups.join(" | "));
}

/* ---- 14. Thu tu 2 nut cuoi giong nhau ---- */
{
  const w = loadWindow();
  const navTail = w.eval("HOME_NAV_MAP.slice(-2).map(function(e){return e.target;})");
  check("14a Sidebar 2 muc cuoi: Cua toi roi Huong dan (v113: 9 tab, Tro choi len thu 5)", JSON.stringify(navTail) === '["mine","guide"]', JSON.stringify(navTail));
  const tabTail = qa(w, "#tabBar .tab").map(function (b) { return b.dataset.tab; }).slice(-2);
  check("14b Thanh tab tren 2 nut cuoi: Cua toi roi Huong dan (v113: 9 tab)", JSON.stringify(tabTail) === '["mine","guide"]', JSON.stringify(tabTail));
}

/* ---- 15. Cup cuoi o ca 4 track ---- */
{
  const wen = loadWindow();
  wen.eval("go('roadmap')");
  check("15a Cup EN: Da qua 0/13 kiem tra cuoi chuong", txt(wen, "#mapCupBtn").indexOf("Đã qua 0/13 kiểm tra cuối chương") >= 0);
  const wzh = loadWindow(); toTrack(wzh, "zh");
  wzh.eval("go('roadmap')");
  check("15b Cup ZH: Da qua 0/6 kiem tra cuoi chang", txt(wzh, "#zhMapCupBtn").indexOf("Đã qua 0/6 kiểm tra cuối chặng") >= 0, txt(wzh, "#zhMapCupBtn").replace(/\s+/g, " "));
  check("15c Cup ZH ghi Lo trinh HSK · 6 chang", txt(wzh, "#zhMapCupBtn").indexOf("Lộ trình HSK · 6 chặng") >= 0);
  const wtc = loadWindow(); toTrack(wtc, "tc");
  wtc.eval("go('roadmap')");
  check("15d Cup TC: Da qua 0/4 kiem tra cuoi chang", txt(wtc, "#tcMapCupBtn").indexOf("Đã qua 0/4 kiểm tra cuối chặng") >= 0, txt(wtc, "#tcMapCupBtn").replace(/\s+/g, " "));
  const wtp = loadWindow(); toTrack(wtp, "tp");
  wtp.eval("go('roadmap')");
  check("15e Cup TP: Da qua 0/8 kiem tra cuoi chang", txt(wtp, "#tpMapCupBtn").indexOf("Đã qua 0/8 kiểm tra cuối chặng") >= 0, txt(wtp, "#tpMapCupBtn").replace(/\s+/g, " "));
  // Mo phong tien trinh: cup dem dung so kiem tra da qua
  const wzh2 = loadWindow(); toTrack(wzh2, "zh");
  wzh2.eval("state.zhChapterTestDone = {1: true, 3: true}; saveState(); go('roadmap');");
  check("15f Cup ZH dem dung 2/6 khi qua 2 chang", txt(wzh2, "#zhMapCupBtn").indexOf("Đã qua 2/6 kiểm tra cuối chặng") >= 0, txt(wzh2, "#zhMapCupBtn").replace(/\s+/g, " "));
  const wtc2 = loadWindow(); toTrack(wtc2, "tc");
  wtc2.eval("state.tcDone = {c0: true, c2: true}; saveState(); go('roadmap');");
  check("15g Cup TC dem dung 2/4 khi qua 2 chang", txt(wtc2, "#tcMapCupBtn").indexOf("Đã qua 2/4 kiểm tra cuối chặng") >= 0, txt(wtc2, "#tcMapCupBtn").replace(/\s+/g, " "));
  const wtp2 = loadWindow(); toTrack(wtp2, "tp");
  wtp2.eval("state.tpDone = {k0: true}; saveState(); go('roadmap');");
  check("15h Cup TP dem dung 1/8 khi qua 1 chang", txt(wtp2, "#tpMapCupBtn").indexOf("Đã qua 1/8 kiểm tra cuối chặng") >= 0, txt(wtp2, "#tpMapCupBtn").replace(/\s+/g, " "));
}

/* ---- 16. Cache bump ---- */
check("16 sw.js CACHE_VERSION len ielts-cache-v113", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v113"') >= 0);

console.log("\nTONG NUMBERS v96: " + pass + " PASS, " + fail + " FAIL");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
