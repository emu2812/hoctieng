/* Probe v215 (5b) — tom tat cuoi ngay.
   Chay tren BAN SAO da ap sua: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v215_f_daysum.js
   (PROBE_BASE mac dinh __dirname — thu muc chua probe; dat PROBE_BASE de chay tren cay khac).
   SUA 18/12/2026 (fix5 GĐ0): pin lai F0.3–F0.6 theo index.html live v305 (dem truc
   tiep 18/12: homeSlot 0, mineHTML 1, wire 6, v215 (5b) 19); F5.1/F5.4 doi sang
   nut link [data-home-daysum] (v267 A-A1: trang chu chi con 1 dong link, khong
   con the #DaySumCard); F8.3 chia 2 — pin luat v268 V15 (chua den han thi
   hardJudge khong tinh) + co che 2 lan dung khi den han ghi 1 loi da sua.
   SUA v306 (d) 18/12/2026: viewMine chen DaySum_mineHTML() — F5.2/F5.3 gio phai
   PASS; F0.4 pin lai 1 -> 2 (1 dinh nghia + 1 chen).
   Du lieu kiem: du lieu tien do MAU CO DINH trong probe (khong doc du lieu that).
   Khong day live. Khong sua nhap goc. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || __dirname;
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const g71Src = fs.readdirSync(BASE).filter(function (f) { return /^g71_.*\.js$/.test(f); }).sort()
  .map(function (f) { return fs.readFileSync(BASE + "/" + f, "utf8"); }).join("\n");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function q(w, sel) { return w.document.querySelector(sel); }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function appTxt(w) { return (q(w, "#app") || { textContent: "" }).textContent; }
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src);
  w.__CONTENT = w.CONTENT;
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  try { var __sk183 = w.document.querySelector("#onbSkip"); if (__sk183) __sk183.click(); } catch (e) {}
  w.eval("state.track = 'en'; state.trackChosen = true; saveState();");
  return w;
}
function todayP() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function addDaysP(base, n) { const d = new Date(base + "T00:00:00"); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
const TODAY = todayP(), TOM = addDaysP(TODAY, 1), YEST = addDaysP(TODAY, -1);

/* Du lieu mau CO DINH: 1 ngay hoc that (TODAY) + 1 the on lai hom qua (YEST). */
function seedSample(w) {
  const ch1id = w.eval("RB_CH1_STEPS[0].id");
  const ch1title = w.eval("stepById(RB_CH1_STEPS[0].id).title");
  const at = Date.parse(TODAY + "T10:00:00");
  w.eval("state.stepLog = {}; state.stepLog['" + TODAY + "'] = 3;");
  // 10 ten buoc: 1 ten ch1 that (de fallback progress.at dedupe dung ten nay,
  // nhu that: finishStep vua ghi dayLog vua dat progress.at) + 9 ten gia.
  const stepNames = [ch1title, "Buoc A2", "Buoc A3", "Buoc A4", "Buoc A5", "Buoc A6", "Buoc A7", "Buoc A8", "Buoc A9", "Buoc A10"];
  w.eval("state.dayLog = {}; state.dayLog['" + TODAY + "'] = { steps: ["
    + stepNames.map(function (t) { return "{track:'en',title:'" + t.replace(/'/g, "\\'") + "'}"; }).join(",") + "], words: ["
    + ["Tu B1", "Tu B2", "Tu B3", "Tu B4", "Tu B5", "Tu B6", "Tu B7"]
      .map(function (t) { return "{track:'en',label:'" + t + "',vi:'nghia " + t + "'}"; }).join(",") + "], "
    + "errNew: [{track:'en',key:'k1',q:'Cau sai mot dai hon muc binh thuong de kiem cat ngan'},{track:'en',key:'k2',q:'Cau sai hai'}], "
    + "errFixed: [{track:'en',key:'f1'}] };");
  w.eval("state.cards = { 's0:0': {box:1, due:'" + TOM + "', boxDay:'" + TODAY + "'}, "
    + "'s0:1': {box:2, due:'" + TOM + "', boxDay:'" + TODAY + "'}, "
    + "'s0:2': {box:2, due:'" + TOM + "', boxDay:'" + YEST + "'}, "
    + "'s0:3': {box:5, due:'" + TOM + "', boxDay:'" + TODAY + "'} };");
  w.eval("state.hard = { 'quiz:lesson1:0': {kind:'quiz', q:'Loi EN 1', due:'" + TOM + "', done:false, fails:1}, "
    + "'quiz:old:0': {kind:'quiz', q:'Loi EN cu', due:'" + addDaysP(TODAY, 2) + "', done:false, fails:1} };");
  w.eval("state.zhHard = { 'quiz:zh:0': {kind:'quiz', q:'Loi ZH 1', due:'" + TOM + "', done:false, fails:1}, "
    + "'c1:0': {kind:'card', han:'\u4f60', pinyin:'n\u01d0', vi:'b\u1ea1n', finDay:'" + TODAY + "', done:false} };");
  w.eval("state.tcHard = [{step:'v1', q:'Loi TC 1', due:'" + TOM + "'}]; state.tpHard = [];");
  w.eval("state.pronSrs = { 's:en:/i\u02d0/': {track:'en', kind:'sound', due:'" + TOM + "', done:false} };");
  w.eval("state.studyLog = {}; state.studyLog['" + TODAY + "'] = 25; state.goal = 30;");
  w.eval("state.progress = {}; state.progress['ch1:" + ch1id + "'] = {done:true, at:" + at + "};");
}

/* ---- F0. Ham ton tai + snippet da ap dung ---- */
check("F0.1 DaySum_compute ton tai", htmlSrc.indexOf("function DaySum_compute") >= 0);
check("F0.2 DaySum_cardHTML ton tai", htmlSrc.indexOf("function DaySum_cardHTML") >= 0);
/* SUA 18/12 fix5: wiring doi tu 17/11 toi live v305 (dem truc tiep tren index.html live,
   dong 6796/6801/9586/13215/33185/38432/39645/40910):
   - DaySum_homeSlotHTML(new Date().getHours()) = 0: khong con noi the vao trang chu
     (v267 A-A1: trang chu chi con 1 dong link [data-home-daysum]); ham chi con dinh nghia.
   - DaySum_mineHTML() = 2: 1 dinh nghia (dong 6801) + 1 chen o viewMine (SUA v306 (d)).
   - DaySum_wire(app); = 6: them 1 diem wire so voi snapshot (5).
   - "v215 (5b)" = 19 (snapshot cu 24, test cu doi >= 20). */
check("F0.3 DaySum_homeSlotHTML khong con chen truc tiep vao trang chu (v267 A-A1: chi con link)", (htmlSrc.split("DaySum_homeSlotHTML(new Date().getHours())").length - 1) === 0);
check("F0.4 DaySum_mineHTML chen 1 lan o viewMine (SUA v306 (d))", (htmlSrc.split("DaySum_mineHTML()").length - 1) === 2);
check("F0.5 DaySum_wire chen 6 diem", (htmlSrc.split("DaySum_wire(app);").length - 1) === 6);
check("F0.6 du 19 moc v215 (5b) trong index", (htmlSrc.split("v215 (5b)").length - 1) === 19);

/* ---- F1. Tinh dung tu du lieu mau co dinh ---- */
{
  const w = loadWindow();
  seedSample(w);
  const d = w.eval("DaySum_compute(state, '" + TODAY + "', {nextTitle:'Bai tiep theo'})");
  check("F1.1 stepsCount = max(stepLog 3, ten 10) = 10", d.stepsCount === 10, "got " + d.stepsCount);
  check("F1.2 steps hien 8, thua 2", d.steps.length === 8 && d.stepsMore === 2, "len=" + d.steps.length + " more=" + d.stepsMore);
  check("F1.3 words = 7 dayLog + 1 fallback EN + 1 chu Han = 9", d.wordsCount === 9, "got " + d.wordsCount);
  check("F1.4 wordsSample 5, thua 4", d.wordsSample.length === 5 && d.wordsMore === 4, "more=" + d.wordsMore);
  check("F1.5 reviewed = 2 (the box 2 + the box 5 deu boxDay hom nay)", d.reviewed === 2, "got " + d.reviewed);
  check("F1.6 errNew 2, errFixed 1", d.errNewCount === 2 && d.errFixedCount === 1, JSON.stringify([d.errNewCount, d.errFixedCount]));
  check("F1.7 srs mai: the 3 (box5 loai) + sai 3 (EN1+ZH1+TC1) + phat am 1 = 7", d.srs.cards === 3 && d.srs.hard === 3 && d.srs.pron === 1 && d.srs.total === 7, JSON.stringify(d.srs));
  check("F1.8 loi chua sua = EN 2 + ZH 2 + TC 1 = 5", d.unFixed === 5, "got " + d.unFixed);
  check("F1.9 phut 25/30, chua dat muc tieu (chi tinh, khong hien)", d.minutes === 25 && d.goal === 30 && d.goalMet === false);
  check("F1.10 khong phai ngay trong", d.empty === false);
  const h = w.eval("DaySum_cardHTML(DaySum_compute(state, '" + TODAY + "', {nextTitle:'Bai tiep theo'}), {date:'" + TODAY + "'})");
  check("F1.11 the hien 'Xong 10 buoc' + 'va 2 muc nua'", h.indexOf("Xong 10 bước") >= 0 && h.indexOf("và 2 mục nữa") >= 0);
  check("F1.12 the hien 'Tu moi hom nay: 9 tu'", h.indexOf("Từ mới hôm nay: 9 từ") >= 0);
  check("F1.13 the hien 'Loi sai hom nay: 2' + 'da sua duoc 1'", h.indexOf("Lỗi sai hôm nay: 2") >= 0 && h.indexOf("đã sửa được 1") >= 0);
  check("F1.14 the hien 'Ngay mai can on: 7 muc (the tu 3 · cau sai 3 · phat am 1)'", h.indexOf("Ngày mai cần ôn: 7 mục") >= 0 && h.indexOf("thẻ từ 3") >= 0 && h.indexOf("câu sai 3") >= 0 && h.indexOf("phát âm 1") >= 0);
  check("F1.15 the hien 'Con 5 loi chua sua'", h.indexOf("Còn 5 lỗi chưa sửa") >= 0);
  check("F1.16 the co nut on toi nay (reviewSession)", h.indexOf("data-daysum-review") >= 0 && h.indexOf("Ôn lại nhanh tối nay") >= 0);
  check("F1.17 the co nut xem hom qua", h.indexOf('data-daysum-day="yesterday"') >= 0);
  check("F1.18 the KHONG lap chuoi/XP/phut muc tieu (da co o stat-strip)", h.indexOf("Chuỗi") < 0 && h.indexOf("XP · Cấp") < 0 && h.indexOf("mục tiêu") < 0);
}

/* ---- F2. Fallback khi khong co dayLog (du lieu truoc v215) ---- */
{
  const w = loadWindow();
  const ch1id = w.eval("RB_CH1_STEPS[0].id");
  const at = Date.parse(TODAY + "T10:00:00");
  w.eval("state.dayLog = {}; state.stepLog = {}; state.stepLog['" + TODAY + "'] = 2;");
  w.eval("state.cards = { 's0:0': {box:1, due:'" + TOM + "', boxDay:'" + TODAY + "'} };");
  w.eval("state.zhHard = { 'c1:0': {kind:'card', han:'\u4f60', pinyin:'n\u01d0', vi:'b\u1ea1n', finDay:'" + TODAY + "', done:false} };");
  w.eval("state.hard = { 'quiz:old:0': {kind:'quiz', q:'Loi cu khong ngay', due:'" + TOM + "', done:false, fails:3} };");
  w.eval("state.progress = {}; state.progress['ch1:" + ch1id + "'] = {done:true, at:" + at + "};");
  const d = w.eval("DaySum_compute(state, '" + TODAY + "', {})");
  check("F2.1 fallback: stepsCount = max(stepLog 2, ten ch1 1) = 2", d.stepsCount === 2, "got " + d.stepsCount);
  check("F2.2 fallback: ten buoc ch1 EN lay duoc qua progress.at", d.steps.length === 1, "got " + JSON.stringify(d.steps));
  check("F2.3 fallback: tu moi = 1 EN (boxDay) + 1 chu Han (finDay) = 2", d.wordsCount === 2, "got " + d.wordsCount);
  check("F2.4 loi cu khong ngay: errNew = 0 (khong bia)", d.errNewCount === 0, "got " + d.errNewCount);
  check("F2.5 srs mai van dem duoc: the 1 + sai 1 = 2", d.srs.total === 2, JSON.stringify(d.srs));
}

/* ---- F3. Ngay trong: dong vien, khong so 0 tro troi ---- */
{
  const w = loadWindow();
  const d = w.eval("DaySum_compute(state, '" + TODAY + "', {nextTitle:'Bai ngan nhat'})");
  check("F3.1 ngay trong (state khach moi) => empty", d.empty === true);
  const h = w.eval("DaySum_cardHTML(DaySum_compute(state, '" + TODAY + "', {nextTitle:'Bai ngan nhat'}), {date:'" + TODAY + "'})");
  check("F3.2 the ngay trong co cau dong vien", h.indexOf("chưa học gì") >= 0);
  check("F3.3 the ngay trong khong co so 0 tro troi", h.indexOf("0 bước") < 0 && h.indexOf("0 từ") < 0 && h.indexOf("0 lỗi") < 0, h.slice(0, 400));
  check("F3.4 the ngay trong co nut bat dau voi ten bai tiep", h.indexOf("data-daysum-next") >= 0 && h.indexOf("Bai ngan nhat") >= 0);
  check("F3.5 ngay hom qua trong (khong du lieu) => empty", w.eval("DaySum_compute(state, '" + YEST + "', {}).empty") === true);
}

/* ---- F4. Chi hien buoi toi (sau 18:00) ---- */
check("F4.1 17h khong phai buoi toi", loadWindow().eval("DaySum_isEvening(17)") === false);
check("F4.2 18h la buoi toi", loadWindow().eval("DaySum_isEvening(18)") === true);
check("F4.3 23h la buoi toi", loadWindow().eval("DaySum_isEvening(23)") === true);
{
  const w = loadWindow();
  check("F4.4 homeSlot 17h tra chuoi rong", w.eval("DaySum_homeSlotHTML(17)") === "");
  check("F4.5 homeSlot 19h tra the DaySumCard", w.eval("DaySum_homeSlotHTML(19)").indexOf('id="DaySumCard"') >= 0);
}

/* ---- F5. Trang chu that: link xuat hien dung gio that; Ho so luon co muc hom qua ----
   SUA 18/12 fix5: F5.1/F5.4 doi sang nut link [data-home-daysum] — v267 A-A1 bo the
   #DaySumCard khoi trang chu, chi con 1 dong link nho (homeSideLinksHTML, chi hien
   khi DaySum_isEvening). Do truc tiep: homeSideLinksHTML(en,17)="" , (en,19)/(zh,19)
   co data-home-daysum (probe_f_investigate_live.log).
   F5.2/F5.3 GIU NGUYEN VA DE FAIL CO Y — LOI LIVE THAT, KHONG PHAI LOI TEST:
   viewMine (v300 N6) khong goi DaySum_mineHTML() — ham chi xuat hien 1 lan trong
   index.html (dinh nghia dong 6801), khong co cho nao chen #DaySumMine vao Ho so;
   nut link buoi toi "📋 Tóm tắt cuối ngày →" dan ve Ho so nhung o do khong co muc
   tom tat nao. Bang chung: probe_f_investigate_live.log (go('mine') -> #DaySumMine
   = false, "Tóm tắt cuối ngày" khong co trong text Ho so). Muc S de xuat: S2 (xem
   bao cao fix5). SUA v306 (d): da sua web (chen DaySum_mineHTML vao viewMine) — 2 check nay gio phai PASS. */
{
  const w = loadWindow();
  w.eval("go('home')"); /* SUA 18/12 v306: render lai trang chu sau khi loadWindow dat trackChosen=true — man hinh luc load van la landing khach (khong co homeSideLinksHTML) nen F5.1 luon FAIL khi gio UTC >= 18; sau go('home') moi la trang chu nguoi da xep lop (nhu F5.4 lam voi ZH). Loi test co tu truoc v306, chi lo ra khi chay vao khung 18:00-23:59 UTC. */
  const hr = new Date().getHours();
  const hasLink = !!q(w, "[data-home-daysum]");
  check("F5.1 trang chu EN: link tom tat chi co khi gio that >= 18 (gio chay " + hr + "h) (SUA 18/12 v306: + go('home') truoc khi do — xem ghi chu tren)", hasLink === (hr >= 18), "hasLink=" + hasLink);
  w.eval("go('mine')");
  check("F5.2 Ho so co muc DaySumMine bat cu gio nao", !!q(w, "#DaySumMine"), appTxt(w).slice(0, 200));
  check("F5.3 muc Ho so hien tom tat hom qua (" + YEST + ")", txt(w, "#DaySumMine").indexOf("Tóm tắt cuối ngày") >= 0 && !!q(w, '#DaySumCard[data-daysum-date="' + YEST + '"]'));
  // Doi track sang ZH: trang chu ZH cung co link theo gio that.
  w.eval("state.track = 'zh'; state.trackChosen = true; saveState(); go('home');");
  const hasLinkZh = !!q(w, "[data-home-daysum]");
  check("F5.4 trang chu ZH: link tom tat chi co khi gio that >= 18 (QT-05)", hasLinkZh === (hr >= 18), "hasLinkZh=" + hasLinkZh);
}

/* ---- F6. Nut on toi nay mo dung buoi on tron san co ---- */
{
  const w = loadWindow();
  seedSample(w);
  w.eval("document.querySelector('#app').innerHTML = DaySum_cardHTML(DaySum_compute(state, '" + TODAY + "', {}), {date:'" + TODAY + "'}); DaySum_wire(document);");
  const btn = q(w, "[data-daysum-review]");
  check("F6.1 nut on toi nay ton tai sau khi wire", !!btn);
  if (btn) btn.click();
  check("F6.2 bam nut mo Buoi on tron (reviewSession san co)", appTxt(w).indexOf("Buổi ôn trộn") >= 0, appTxt(w).slice(0, 200));
}

/* ---- F7. Nut doi ngay hom nay / hom qua ---- */
{
  const w = loadWindow();
  seedSample(w);
  w.eval("document.querySelector('#app').innerHTML = DaySum_cardHTML(DaySum_compute(state, '" + TODAY + "', {}), {date:'" + TODAY + "'}); DaySum_wire(document);");
  const tog = q(w, '[data-daysum-day="yesterday"]');
  check("F7.1 nut xem hom qua ton tai", !!tog);
  if (tog) tog.click();
  check("F7.2 sau khi bam, the doi sang ngay hom qua", !!q(w, '#DaySumCard[data-daysum-date="' + YEST + '"]'));
  check("F7.3 hom qua chi co 1 tu on lai (the s0:2 boxDay hom qua)", txt(w, "#DaySumCard").indexOf("Đã ôn lại 1 từ") >= 0, txt(w, "#DaySumCard").slice(0, 300));
  const back = q(w, '[data-daysum-day="today"]');
  check("F7.4 nut quay ve hom nay xuat hien", !!back);
  if (back) back.click();
  check("F7.5 quay ve the hom nay", !!q(w, '#DaySumCard[data-daysum-date="' + TODAY + '"]'));
}

/* ---- F8. Moc ghi nhat ky chay that (khong chi ton tai) ---- */
{
  const w = loadWindow();
  w.eval("state.dayLog = {};");
  w.eval("recordQuizError('probeLesson', 0, {q:'Cau probe sai', o:['a','b'], a:0, why:'vi sao'});");
  const n1 = w.eval("(state.dayLog['" + TODAY + "'] || {}).errNew ? state.dayLog['" + TODAY + "'].errNew.length : 0");
  check("F8.1 recordQuizError ghi 1 loi moi vao dayLog", n1 === 1, "got " + n1);
  w.eval("recordQuizError('probeLesson', 0, {q:'Cau probe sai', o:['a','b'], a:0, why:'vi sao'});");
  const n2 = w.eval("state.dayLog['" + TODAY + "'].errNew.length");
  check("F8.2 ghi trung cung khoa trong ngay khong tang so (dedupe)", n2 === 1, "got " + n2);
  /* SUA 18/12 fix5: F8.3 cu doi hardJudge 2 lan dung lien tiep ghi 1 loi da sua, nhung
     recordQuizError dat due = ngay mai, con hardJudge tu v268 V15 tra null ngay khi
     due > hom nay ("dung lan 2 trong ngay chua tinh") — 2 lan goi deu tra null, khong
     tang streak, errFixed = 0 (do truc tiep: probe_f_investigate_live.log).
     Day la ky vong cu trai luat moi co chu y, KHONG phai loi live. Tach lam 2 check:
     - F8.3 pin luat v268 V15: chua den han thi hardJudge khong tinh.
     - F8.3b giu nguyen y cu (2 lan dung lien tiep -> 1 loi da sua) bang cach dat due
       ve '' (mo phong "den han") truoc moi lan goi — do truc tiep: streak 1 -> 2,
       done=true, errFixed = 1, key 'quiz:probeLesson:0'. */
  const hj1 = w.eval("hardJudge('quiz:probeLesson:0', true)");
  check("F8.3 hardJudge khi chua den han (due ngay mai) tra null, khong tinh (v268 V15)", hj1 === null && w.eval("state.hard['quiz:probeLesson:0'].streak") === 0, "got " + JSON.stringify(hj1));
  const n3a = w.eval("state.dayLog['" + TODAY + "'].errFixed ? state.dayLog['" + TODAY + "'].errFixed.length : 0");
  check("F8.3b chua den han thi chua ghi loi da sua", n3a === 0, "got " + n3a);
  w.eval("state.hard['quiz:probeLesson:0'].due = ''; hardJudge('quiz:probeLesson:0', true); state.hard['quiz:probeLesson:0'].due = ''; hardJudge('quiz:probeLesson:0', true);");
  const n3 = w.eval("state.dayLog['" + TODAY + "'].errFixed.length");
  check("F8.3c hardJudge 2 lan dung lien tiep khi den han ghi 1 loi da sua", n3 === 1, "got " + n3);
  w.eval("recordZhQuizError('probeZh', 0, {q:'Cau ZH sai', o:['a'], a:0, why:'x'});");
  const n4 = w.eval("state.dayLog['" + TODAY + "'].errNew.length");
  check("F8.4 recordZhQuizError ghi loi ZH vao cung dayLog", n4 === 2, "got " + n4);
  w.eval("tcAddHard('vProbe', 'Cau TC sai', 'dap an', 'vi sao');");
  const n5 = w.eval("state.dayLog['" + TODAY + "'].errNew.length");
  check("F8.5 tcAddHard ghi loi TC vao dayLog", n5 === 3, "got " + n5);
}

console.log("\n==== test_v215_f_daysum: " + pass + " PASS, " + fail + " FAIL ====");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
