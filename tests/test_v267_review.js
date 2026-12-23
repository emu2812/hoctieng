// Probe v267 SONG D — On tap + Ho so + AI + Tro giup.
// Chay: PROBE_BASE=.../dryrun-merge NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node ~/workspace/ielts-rebuild/test_v267_review.js (mac dinh PROBE_BASE = cay that)
// Moi muc sua co it nhat 1 assert. D-02: seed N muc den han, assert ca 4 man cung mot tong.
// S-03 (SUA v270 F): khach mo chat voice thay man cong dang nhap (khong mic, khong SR);
// VIP mo chat voice trong jsdom (khong co SR) thi mic khong tu bat — giu y do kiem goc.
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(DIR + "/config.js", "utf8"); /* SUA v304 MERGE: config doc tu cay duoc test (md5 giong cay that) */
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const cnSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(DIR + "/" + f, "utf8")).join("\n");
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.Element.prototype.scrollIntoView = function () { (w.__sivCalls = w.__sivCalls || []).push(this.id || this.className); };
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  return w;
}
const q = (w, s) => w.document.querySelector(s);
const qa = (w, s) => [...w.document.querySelectorAll(s)];
const appTxt = w => w.document.getElementById("app").textContent;
let pass = 0, fail = 0;
const failed = [];
function ck(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failed.push(name); console.log("FAIL " + name + (extra !== undefined ? " :: " + extra : "")); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
function enterAsGuest(w) {
  try { const g = q(w, "#landGuest"); if (g) g.click(); const e2 = q(w, "#landEn"); if (e2) e2.click(); } catch (e) {}
  try { const sk = q(w, "#onbSkip"); if (sk) sk.click(); } catch (e) {}
}
function seedEN(w) {
  const t = w.eval("todayStr()");
  const d2 = w.eval("addDaysStr(todayStr(), 2)");
  const dm1 = w.eval("addDaysStr(todayStr(), -1)");
  const dm2 = w.eval("addDaysStr(todayStr(), -2)");
  w.eval("state.track='en'; state.trackChosen=true; state.onboardingDone=true; state.xp=120; state.goal=30;"
    + "state.checkin={}; state.studyLog={};"
    + "state.checkin['" + t + "']=true; state.checkin['" + dm1 + "']=true; state.checkin['" + dm2 + "']=true; state.studyLog['" + t + "']=25;"
    + "state.hard={'h1':{q:'Q1 sai?',options:['A dung','B sai'],a:0,why:'vi A',kind:'quiz',due:'" + t + "',fails:2,level:0,streak:0,done:false,cause:'vocab'},"
    + "'h2':{q:'Q2 sai?',options:['C dung','D sai'],a:0,why:'vi C',kind:'quiz',due:'" + t + "',fails:1,level:0,streak:0,done:false,cause:'grammar'},"
    + "'h3':{q:'Q3 chua den han?',options:['E dung','F sai'],a:0,why:'vi E',kind:'quiz',due:'" + d2 + "',fails:1,level:0,streak:0,done:false,cause:'vocab'}};"
    + "state.cards={'s0:0':{due:'" + t + "',box:1}};"
    + "state.pronSrs={'s:en:θ':{track:'en',kind:'sound',sym:'θ',symVi:'',word:'',level:0,streak:0,fails:0,due:'" + t + "',done:false}};"
    + "state.unsure={'l1:0':{lesson:'l1',qi:0,q:'Cau chua chac?',ans:'dap an',why:'vi...',at:'" + t + "'}};"
    + "if(!state.u8) state.u8={}; state.u8.savedPhrases={'p1':{en:'break the ice',vi:'pha vo bau khong khi',due:'" + t + "',done:false,level:0}};"
    + "state.mockTests=[{milestone:'5.5',date:'" + t + "',listen:5.5,read:5.5,write:5,speak:5,overall:5.5}];"
    + "state.onboardingProfile={industry:'it',interests:['music']}; saveState();");
  return t;
}
function clusterOrder(w) {
  return qa(w, "#app > section, #app > details").map(e => {
    const h = e.querySelector(":scope > h3") || e.querySelector(":scope > summary");
    return (e.id || e.tagName) + "::" + (h ? h.textContent.trim().slice(0, 40) : "?");
  });
}
async function main() {
  // ============ 1. D-02 + A13 + C-01 + S-02 (seed EN: 2 loi den han + 1 the + 1 phat am = 4) ============
  let w = loadWindow(); enterAsGuest(w); seedEN(w);
  ck("D-02: dueCountAll('en').total = 4", w.eval("dueCountAll('en').total") === 4, String(w.eval("dueCountAll('en').total")));
  ck("D-02: adaptiveDueCounts('en').total = 4", w.eval("adaptiveDueCounts('en').total") === 4, JSON.stringify(w.eval("adaptiveDueCounts('en')")));
  ck("D-02: gd23ReviewMix.dueN = 4", w.eval("gd23ReviewMix().dueN") === 4, String(w.eval("gd23ReviewMix().dueN")));
  w.eval("go('home');");
  ck("D-02/S-02: hero trang chu 'Ôn 4 câu trong phiên trộn'", appTxt(w).includes("Ôn 4 câu trong phiên trộn"));
  ck("A13: home strip co '🔁 4 mục đến hạn ôn →'", appTxt(w).includes("🔁 4 mục đến hạn ôn →"));
  ck("C-01: stat-strip dung luoi auto-fit (CSS)", /\.stat-strip\{display:grid;grid-template-columns:repeat\(auto-fit,minmax\(130px,1fr\)\)/.test(htmlSrc));
  w.eval("go('review');");
  ck("D-02: hero On tap 'Ôn 4 câu trong phiên trộn'", !!q(w, "#reviewStartCard") && q(w, "#reviewStartCard").textContent.includes("Ôn 4 câu trong phiên trộn"));
  ck("D-02/S-02: hero On tap ghi ro phat am on rieng", (q(w, "#reviewStartCard").textContent + " " + (q(w, "#reviewMix") ? q(w, "#reviewMix").textContent : "")).includes("phát âm ôn riêng"));
  ck("D-02: mix ghi dung tong 4 muc", appTxt(w).includes("4 mục đến hạn") || (q(w, "#reviewMix") && q(w, "#reviewMix").textContent.includes("4")));
  w.eval("go('mine');");
  ck("D-02: dong den han Ho so = 4 muc (dueCountAll)", !!q(w, "#mineDueLink") && q(w, "#mineDueLink").textContent.includes("4 mục đến hạn ôn"), q(w, "#mineDueLink") ? q(w, "#mineDueLink").textContent.trim() : "no link");
  q(w, "#mineDueLink").click();
  ck("D-02: bam dong den han Ho so sang tab On tap", appTxt(w).includes("Ôn tập"));
  // D-02 cac track khac: ZH=2, TC=3, TP=3
  for (const [tr, total] of [["zh", 2], ["tc", 3], ["tp", 3]]) {
    const w2 = loadWindow(); enterAsGuest(w2);
    const t2 = w2.eval("todayStr()");
    const d2 = w2.eval("addDaysStr(todayStr(), 2)");
    if (tr === "zh") w2.eval("state.track='zh'; state.trackChosen=true; state.onboardingDone=true; state.xp=120;"
      + "state.zhHard={'z1':{q:'Q zh sai?',options:['A','B'],a:0,why:'vi A',kind:'quiz',due:'" + t2 + "',fails:1,level:0,streak:0,done:false,cause:'vocab'},"
      + "'z2':{q:'Q zh undue?',options:['A','B'],a:0,why:'vi A',kind:'quiz',due:'" + d2 + "',fails:1,level:0,streak:0,done:false,cause:'vocab'}};"
      + "state.pronSrs={'s:zh:zh':{track:'zh',kind:'sound',sym:'zh',symVi:'',word:'',level:0,streak:0,fails:0,due:'" + t2 + "',done:false}}; saveState();");
    if (tr === "tc") w2.eval("state.track='tc'; state.trackChosen=true; state.onboardingDone=true; state.xp=120;"
      + "state.tcHard=[{step:'v0',q:'Q tc sai?',ans:'A',why:'vi A',due:'" + t2 + "',fails:1,level:0,streak:0,done:false},"
      + "{step:'v1',q:'Q tc undue?',ans:'A',why:'vi A',due:'" + d2 + "',fails:1,level:0,streak:0,done:false}];"
      + "state.cards={'tc:v0:0':{due:'" + t2 + "',box:1}};"
      + "state.pronSrs={'s:tc:θ':{track:'tc',kind:'sound',sym:'θ',symVi:'',word:'',level:0,streak:0,fails:0,due:'" + t2 + "',done:false}}; saveState();");
    if (tr === "tp") w2.eval("state.track='tp'; state.trackChosen=true; state.onboardingDone=true; state.xp=120;"
      + "state.tpHard=[{step:'v0',q:'Q tp sai?',ans:'A',why:'vi A',due:'" + t2 + "',fails:1,level:0,streak:0,done:false},"
      + "{step:'v1',q:'Q tp undue?',ans:'A',why:'vi A',due:'" + d2 + "',fails:1,level:0,streak:0,done:false}];"
      + "state.cards={'tp:v0:0':{due:'" + t2 + "',box:1}};"
      + "state.pronSrs={'s:tp:ㄱ':{track:'tp',kind:'sound',sym:'ㄱ',symVi:'',word:'',level:0,streak:0,fails:0,due:'" + t2 + "',done:false}}; saveState();");
    ck("D-02 " + tr.toUpperCase() + ": dueCountAll.total = " + total, w2.eval("dueCountAll('" + tr + "').total") === total, String(w2.eval("dueCountAll('" + tr + "').total")));
    ck("D-02 " + tr.toUpperCase() + ": adaptiveDueCounts.total = " + total, w2.eval("adaptiveDueCounts('" + tr + "').total") === total, JSON.stringify(w2.eval("adaptiveDueCounts('" + tr + "')")));
    w2.eval("go('review');");
    const sessN = tr === "zh" ? w2.eval("zhReviewSessionQuestions().length") : tr === "tc" ? w2.eval("tcTpReviewSessionQuestions(true).length") : w2.eval("tcTpReviewSessionQuestions(false).length"); /* W1-D REVIEW-01: hero = do dai phien that (khong gom phat am on rieng, khong gom muc kho gia khong vao phien) — tong dueCountAll khong bang do dai phien o seed nay */
    ck("D-02/S-02 " + tr.toUpperCase() + ": hero On tap ghi dung tong phien " + sessN, appTxt(w2).includes("Ôn " + sessN + " câu trong phiên trộn"), (q(w2, "#app h3") || { textContent: "" }).textContent.slice(0, 100));
  }

  // ============ 2. S-01 + D-04 + S-06 + S-09 + D-10 + D-11 (tab On tap, 4 track) ============
  w = loadWindow(); enterAsGuest(w); seedEN(w);
  w.eval("go('review');");
  let enTxt = appTxt(w);
  ck("S-01 EN: Nhiem vu thuc chien con", enTxt.includes("Nhiệm vụ thực chiến"));
  ck("D-04 EN: khong con reviewGrpMock", !q(w, "#reviewGrpMock"));
  ck("S-01 EN: Lich su thi thu trong muc Danh gia qua trinh", enTxt.includes("Lịch sử thi thử"));
  ck("D-10 EN: khong con '(0 lỗi)'", !enTxt.includes("(0 lỗi)"));
  ck("D-11 EN: 'Cụm đã lưu đến hạn ôn' x1", (enTxt.match(/Cụm đã lưu đến hạn ôn/g) || []).length === 1, String((enTxt.match(/Cụm đã lưu đến hạn ôn/g) || []).length));
  ck("S-06 EN: unsure nam trong reviewGrpHard", !!q(w, "#reviewGrpHard #unsureList"));
  ck("S-06 EN: co cum Cai dat on", !!q(w, "#reviewGrpSettings"));
  ck("S-06 EN: co cum Phat am gom", !!q(w, "#reviewGrpPron"));
  let enOrder = clusterOrder(w).map(s => s.split("::")[0]);
  ck("S-06 EN: thu tu 8 cum (SUA v304 S2: hang On diem yeu #s2WeakRow dung dau)", JSON.stringify(enOrder) === JSON.stringify(["s2WeakRow", "reviewStartCard", "reviewGrpHard", "reviewGrpCards", "reviewGrpPron", "reviewGrpSaved", "reviewGrpEval", "reviewGrpSettings"]), enOrder.join(" > "));
  for (const tr of ["zh", "tc", "tp"]) {
    const w2 = loadWindow(); enterAsGuest(w2);
    const t2 = w2.eval("todayStr()");
    const d2 = w2.eval("addDaysStr(todayStr(), 2)");
    if (tr === "zh") w2.eval("state.track='zh'; state.trackChosen=true; state.onboardingDone=true; state.xp=120;"
      + "state.zhHard={'k1':{q:'Q1 ZH?',options:['A','B'],a:0,why:'vi A',kind:'quiz',due:'" + t2 + "',fails:1,done:false},"
      + "'k2':{q:'Q2 ZH chua den han?',options:['C','D'],a:0,why:'vi C',kind:'quiz',due:'" + d2 + "',fails:1,done:false}};"
      + "state.zhMockTests=[{hsk:3,date:'" + t2 + "',listen:{c:20,n:30},read:{c:25,n:30},write:{n:0},total:{c:45,n:60}}]; saveState();");
    if (tr === "tc") w2.eval("state.track='tc'; state.trackChosen=true; state.onboardingDone=true; state.xp=120;"
      + "state.tcHard=[{q:'Q1 TC?',ans:'A',why:'vi A',due:'" + t2 + "',fails:1,done:false,step:'tcGram1',cause:'vocab'}];"
      + "state.tcMockTests=[{milestone:'tc-mock-600',at:Date.now(),l:60,nl:100,r:55,nr:100,est:600}]; saveState();");
    if (tr === "tp") w2.eval("state.track='tp'; state.trackChosen=true; state.onboardingDone=true; state.xp=120;"
      + "state.tpHard=[{q:'Q1 TP?',ans:'A',why:'vi A',due:'" + t2 + "',fails:1,done:false,step:'tpGram1',cause:'vocab'}]; saveState();");
    w2.eval("go('review');");
    const rTxt = appTxt(w2);
    ck("S-01 " + tr.toUpperCase() + ": Nhiem vu thuc chien con", rTxt.includes("Nhiệm vụ thực chiến"));
    ck("D-04 " + tr.toUpperCase() + ": khong con reviewGrpMock", !q(w2, "#reviewGrpMock"));
    ck("D-10 " + tr.toUpperCase() + ": khong con '(0 lỗi)'", !rTxt.includes("(0 lỗi)"));
    ck("S-09 " + tr.toUpperCase() + ": KHONG con placeholder 'Chưa có — sẽ có sau' (SUA 13/12 v299 E4 QT-34: dao quyet v267 D-S06/S-09, cum rong bo han khoi DOM)", !rTxt.includes("Chưa có — sẽ có sau"));
    const ord = clusterOrder(w2).map(s => s.split("::")[0]);
    ck("S-06 " + tr.toUpperCase() + ": thu tu cum dung (SUA v304 S2: s2WeakRow dung dau, roi start,hard,?,pron,saved,eval,settings)", ord[0] === "s2WeakRow" && ord[1].indexOf("ReviewStartCard") >= 0 && ord.indexOf("reviewGrpEval") === ord.length - 2 && ord[ord.length - 1] === "reviewGrpSettings", ord.join(" > "));
    if (tr === "zh") {
      ck("S-01 ZH: Lich su thi thu HSK trong ev", rTxt.includes("Lịch sử thi thử HSK"));
      ck("S-09 ZH: video thanh dong link #reviewVideoLink", !!q(w2, "#reviewVideoLink"));
      ck("D-04 ZH: khong con cum 'Mốc đã thi thử'", !qa(w2, "#app > section h3").some(h => h.textContent.includes("Mốc đã thi thử")));
    }
    if (tr === "tc") ck("S-01 TC: Lich su thi thu TOEIC con", rTxt.includes("Lịch sử thi thử TOEIC"));
  }
  // ============ 3. D-01/D-03/D-05/D-06/D-07/D-08/S-07/S-08/D-14/C-05 (Ho so) ============
  w = loadWindow(); enterAsGuest(w); seedEN(w);
  w.eval("go('mine');");
  const mTxt = appTxt(w);
  ck("D-03: khong con mineNextCard", !q(w, "#mineNextCard"));
  ck("D-03: co mineNextLink cuoi nhom Hoc tiep (SUA 13/12 v300 C: Ho so gom 3 khoi — #mineGrpNext dau, mo san; #mineGrpProgress cu da mat)", !!q(w, "#mineGrpNext #mineNextLink"));
  ck("D-08: khong con mineIntroCard", !q(w, "#mineIntroCard"));
  ck("D-08: co mineIntroLink cuoi Ho so hoc tap (SUA 22/12 v313 GD3 muc 2: link o cuoi man Hoc tap, khong con trong nhom Tai khoan & cai dat — #mineGrpAccount da bo)", !!q(w, "#mineIntroLink"));
  ck("D-01: '120 XP' x1 ngoai danh sach moc/bang XP", (mTxt.replace(q(w, "#milestoneCard").textContent, "").replace(q(w, "#mineStats").textContent, "").match(/120 XP/g) || []).length === 1);
  ck("D-01: 'Chuỗi 3 ngày' x1", (mTxt.match(/Chuỗi 3 ngày/g) || []).length === 1, String((mTxt.match(/Chuỗi 3 ngày/g) || []).length));
  ck("D-01: 'Cấp 2' x1 ngoai danh sach Moc thuong", (mTxt.replace(q(w, "#milestoneCard").textContent, "").match(/Cấp 2/g) || []).length === 1);
  ck("D-01: '25 phút' x0 ngoai bieu do SVG", [...w.document.getElementById("app").querySelectorAll("p, span, li, h3, h4")].filter(e => /25 phút/.test(e.textContent)).length === 0);
  ck("D-01: mineStats chi giu 'Còn X điểm nữa lên cấp' (SUA v304 S3: XP -> diem)", !!q(w, "#mineStats") && q(w, "#mineStats").textContent.includes("Còn 100 điểm nữa lên cấp 3") && !q(w, "#mineStats").textContent.includes("120 XP · Cấp"));
  ck("D-01: khong con 'Bạn đang có 120 XP'", !mTxt.includes("Bạn đang có 120 XP"));
  ck("D-05: khong con lich thang #clCal", !q(w, "#clCal"));
  ck("D-05: co Tom tat cuoi ngay #DaySumMine (SUA 18/12 v306 (d): khoi phuc F5.2/F5.3 — DaySum_mineHTML() truoc chi dinh nghia khong noi nao goi; v306 goi trong viewMine sau summaryCardHTML; test_v215_f_daysum.js PASS 0 FAIL)", !!q(w, "#DaySumMine"));
  ck("D-05: heatmap van con (#heatCard)", !!q(w, "#heatCard"));
  ck("D-05: khong con huy hieu chuoi U12", !q(w, '[data-u12-badge="streak7"]') && !q(w, '[data-u12-badge="streak30"]'));
  ck("D-05: khong con sign last7mins", !q(w, '[data-u12-sign="last7mins"]'));
  ck("D-06: Nganh va so thich trong Cai dat & tai khoan (SUA 22/12 v313 GD3 muc 2: muc doi sang man Cai dat, tieu de 'Hoàn thiện hồ sơ — ngành và sở thích'; #mineGrpAccount da bo)", (() => { w.eval("go('mineSettings')"); const t = appTxt(w); const ok = t.includes("Hoàn thiện hồ sơ") && t.includes("ngành và sở thích"); w.eval("go('mine')"); /* quay lai man Hoc tap cho cac check sau (D-07, S-07, C-05, D-14, S-08) */ return ok; })());
  ck("D-07: microTree — chi cay track hien tai, KHONG con details 'Xem cây kỹ năng các track khác' (SUA 13/12 v300 N6 QT-34: Ho so chi giu cay track dang mo; cung goc test_v213_ui.js F4/F5)", !!q(w, "#mineGrpMicro") && !q(w, "#mineGrpMicro").textContent.includes("Xem cây kỹ năng các track khác") && q(w, "#mineGrpMicro").textContent.indexOf("Tiếng Trung · HSK") < 0 && q(w, "#mineGrpMicro").textContent.indexOf("TOEIC") < 0 && q(w, "#mineGrpMicro").textContent.indexOf("TOPIK") < 0);
  ck("S-07: 3 nhom chinh Ho so tach 2 man (SUA 22/12 v313 GD3 muc 2: Hoc tiep + Lich su & moc o man Hoc tap; Tai khoan & cai dat o man Cai dat — #mineGrpAccount da bo)", (() => { w.eval("go('mine')"); const okMine = !!q(w, "#mineGrpNext") && !!q(w, "#mineGrpHistory"); w.eval("go('mineSettings')"); return okMine && !!q(w, "#accCard") && (q(w, "#app h2") || { textContent: "" }).textContent.includes("Cài đặt"); })());
  w.eval("go('mine')"); /* quay lai man Hoc tap cho cac check sau (S-07 mo san, Lich su, C-05, D-14, S-08) */
  ck("S-07: Nhom Hoc tiep mo san", q(w, "#mineGrpNext").open === true);
  ck("S-07: Lich su & moc la details dong trong Lich su", !!q(w, "#mineGrpHistory details") && q(w, "#mineGrpHistory details").open === false);
  ck("C-05: mineProgressSummary thanh 4 chip", qa(w, "#mineProgressSummary .chip").length === 4, String(qa(w, "#mineProgressSummary .chip").length));
  ck("D-14: quickCheckBtn CO lai ngay duoi tom tat (trong Hoc tiep) — FIX-QUICKCHECK khoi phuc duong mo D-14 xoa nham (SUA 13/12 v300 C: #mineGrpProgress cu -> #mineGrpNext)", !!q(w, "#mineGrpNext #quickCheckBtn") && (q(w, "#quickCheckBtn").textContent || "").includes("Kiểm tra nhanh (trắc nghiệm ngắn)"));
  ck("D-14: mineHardBtn ngay duoi tom tat (trong Hoc tiep) (SUA 13/12 v300 C: #mineGrpProgress cu -> #mineGrpNext)", !!q(w, "#mineGrpNext #mineHardBtn"));
  ck("S-08: khach — man Hoc tap KHONG hien the Tai khoan (SUA 22/12 v313 GD3 muc 2: the Tai khoan chi o man Cai dat; #mineGrpAccount da bo)", !q(w, "#accCard"));
  ck("S-08: co dong 'Đăng nhập để lưu tiến trình' cuoi Ho so", !!q(w, "#mineLoginLink"));
  q(w, "#mineLoginLink").click();
  ck("S-08: bam mineLoginLink sang man Cai dat co the Tai khoan (SUA 22/12 v313 GD3 muc 2)", w.eval("curTab") === "mineSettings" && !!q(w, "#accCard"));

  // ============ 4. S-04 + S-05 + C-02 (muc loi sai, 4 track) ============
  w = loadWindow(); enterAsGuest(w);
  {
    const t = w.eval("todayStr()");
    const d2 = w.eval("addDaysStr(todayStr(), 2)");
    w.eval("state.track='en'; state.trackChosen=true; state.onboardingDone=true; state.xp=120; state.goal=30;"
      + "state.hard={'h1':{q:'Q1 sai?',options:['A dung','B sai'],a:0,why:'vi A',kind:'quiz',due:'" + t + "',fails:2,level:0,streak:0,done:false,cause:'vocab'},"
      + "'h3':{q:'Q3 chua den han?',options:['E dung','F sai'],a:0,why:'vi E',kind:'quiz',due:'" + d2 + "',fails:1,level:0,streak:0,done:false,cause:'vocab'}};"
      + "state.u8={savedPhrases:{'p1':{en:'break the ice',vi:'pha vo bau khong khi',due:'" + t + "',done:false,level:0}}}; saveState();");
  }
  w.eval("go('review');");
  // C-02 truoc (khi h1 van den han)
  ck("C-02 EN: khong con nut Luu meo rieng", !qa(w, "#app button").some(b => b.textContent === "Lưu mẹo"));
  ck("C-02 EN: o nhap meo an mac dinh", !!q(w, '[data-memo="h1"]') && q(w, '[data-memo="h1"]').hidden === true);
  ck("C-02 EN: co nut Them meo", qa(w, "#app button").some(b => b.textContent === "Thêm mẹo"));
  q(w, '[data-memo-edit="h1"]').click();
  const memoInp = q(w, '[data-memo="h1"]');
  ck("C-02 EN: bam Them meo -> o nhap hien", memoInp.hidden === false);
  memoInp.value = "nho A vi...";
  memoInp.dispatchEvent(new w.Event("blur", { bubbles: true }));
  ck("C-02 EN: blur luu meo vao state", w.eval("state.hard['h1'].memo") === "nho A vi...");
  ck("C-02 EN: sau blur hien 'Mẹo nhớ: ...' + nut Sua meo", appTxt(w).includes("Mẹo nhớ: nho A vi...") && qa(w, "#app button").some(b => b.textContent === "Sửa mẹo"));
  // S-05 EN (h1 van den han -> cum chua den han chi co h3)
  ck("S-05 EN: co nut Hien dap an o cum chua den han", qa(w, "[data-show-answer]").length === 1, String(qa(w, "[data-show-answer]").length));
  const ansBox = q(w, "[data-answer-box]");
  ck("S-05 EN: hop dap an an (hidden)", !!ansBox && ansBox.hidden === true);
  q(w, "[data-show-answer]").click();
  ck("S-05 EN: bam Hien dap an -> hop hien, nut tu an", ansBox.hidden === false && q(w, "[data-show-answer]").style.display === "none");
  // S-04 EN
  w.eval("go('review');");
  const dueBefore = w.eval("state.hard['h1'].due");
  q(w, '[data-hard-ok="h1"]').click();
  ck("S-04 EN: bam lan 1 hien 'Bạn đã nhớ chưa?', chua hoan", appTxt(w).includes("Bạn đã nhớ chưa?") && w.eval("state.hard['h1'].due") === dueBefore);
  [...w.document.querySelectorAll("#app button")].find(b => b.textContent === "Chưa, ôn lại").click();
  ck("S-04 EN: bam 'Chưa, ôn lại' -> nut cu tro lai, van chua hoan", !!q(w, '[data-hard-ok="h1"]') && w.eval("state.hard['h1'].due") === dueBefore);
  q(w, '[data-hard-ok="h1"]').click();
  [...w.document.querySelectorAll("#app button")].find(b => b.textContent === "Đã nhớ ✓").click();
  ck("S-04 EN: bam 'Đã nhớ ✓' -> hoan due", w.eval("state.hard['h1'].due") !== dueBefore, w.eval("state.hard['h1'].due"));
  // S-04 u8 (cum da luu)
  w.eval("go('review');");
  const pBtn = q(w, '[data-u8phraseok="p1"]');
  ck("S-04 u8: co nut Da on xong cum da luu", !!pBtn);
  if (pBtn) {
    const lvBefore = w.eval("state.u8.savedPhrases['p1'].level");
    pBtn.click();
    ck("S-04 u8: bam lan 1 hien xac nhan, chua tang level", appTxt(w).includes("Bạn đã nhớ chưa?") && w.eval("state.u8.savedPhrases['p1'].level") === lvBefore);
    [...w.document.querySelectorAll("#app button")].find(b => b.textContent === "Đã nhớ ✓").click();
    ck("S-04 u8: bam 'Đã nhớ ✓' -> tang level", w.eval("state.u8.savedPhrases['p1'].level") === lvBefore + 1);
  }
  // S-04/S-05 TC + ZH + TP
  for (const tr of ["tc", "zh", "tp"]) {
    const w2 = loadWindow(); enterAsGuest(w2);
    const t2 = w2.eval("todayStr()");
    const d2 = w2.eval("addDaysStr(todayStr(), 2)");
    if (tr === "tc") w2.eval("state.track='tc'; state.trackChosen=true; state.onboardingDone=true; state.xp=0;"
      + "state.tcHard=[{q:'Q1 TC?',ans:'A',why:'vi A',due:'" + t2 + "',fails:1,done:false,step:'tcGram1',cause:'vocab'},"
      + "{q:'Q2 TC chua den han?',ans:'B',why:'vi B',due:'" + d2 + "',fails:1,done:false,step:'tcGram2',cause:'vocab'}]; saveState();");
    if (tr === "zh") w2.eval("state.track='zh'; state.trackChosen=true; state.onboardingDone=true; state.xp=0;"
      + "state.zhHard={'k1':{q:'Q1 ZH?',options:['A','B'],a:0,why:'vi A',kind:'quiz',due:'" + t2 + "',fails:1,done:false},"
      + "'k2':{q:'Q2 ZH chua den han?',options:['C','D'],a:0,why:'vi C',kind:'quiz',due:'" + d2 + "',fails:1,done:false}}; saveState();");
    if (tr === "tp") w2.eval("state.track='tp'; state.trackChosen=true; state.onboardingDone=true; state.xp=0;"
      + "state.tpHard=[{q:'Q1 TP?',ans:'A',why:'vi A',due:'" + t2 + "',fails:1,done:false,step:'tpGram1',cause:'vocab'}]; saveState();");
    w2.eval("go('review');");
    const doneSel = tr === "tc" ? "[data-tcdone]" : tr === "zh" ? '[data-zhhard-done="k1"]' : "[data-tpdone]";
    const dueExpr = tr === "tc" ? "state.tcHard[0].due" : tr === "zh" ? "state.zhHard['k1'].due" : "state.tpHard[0].due";
    const btn = q(w2, doneSel);
    ck("S-04 " + tr.toUpperCase() + ": co nut Da on xong/Da nho roi", !!btn);
    if (btn) {
      const db = w2.eval(dueExpr);
      btn.click();
      ck("S-04 " + tr.toUpperCase() + ": bam lan 1 hien xac nhan, chua hoan", appTxt(w2).includes("Bạn đã nhớ chưa?") && w2.eval(dueExpr) === db);
      [...w2.document.querySelectorAll("#app button")].find(b => b.textContent === "Đã nhớ ✓").click();
      ck("S-04 " + tr.toUpperCase() + ": bam 'Đã nhớ ✓' -> hoan", w2.eval(dueExpr) !== db);
    }
    if (tr !== "tp") {
      const nShow = qa(w2, "[data-show-answer]").length;
      ck("S-05 " + tr.toUpperCase() + ": co nut Hien dap an o cum chua den han", nShow >= 1, String(nShow));
      const bx = q(w2, "[data-answer-box]");
      ck("S-05 " + tr.toUpperCase() + ": hop dap an an", !!bx && bx.hidden === true);
    }
  }
  // ============ 5. C-03 + C-04 + C-06 + S-12 (chat) ============
  w = loadWindow(); enterAsGuest(w);
  w.eval("authState.user={id:'u1', email:'t@test.vn'}; authState.vip=true; render();"); // PIN v270 F: muc 5 chat chay duoi quyen VIP
  w.eval("state.track='en'; state.trackChosen=true; state.onboardingDone=true; state.xp=120; state.goal=30; saveState();");
  w.eval("go('guide');");
  ck("C-03: bang band gop trong guideScore co wrapper .table-scroll", qa(w, "#guideScore .table-scroll table").length === 1, String(qa(w, "#guideScore .table-scroll table").length));
  ck("C-03: CSS .table-scroll ton tai", htmlSrc.includes(".table-scroll{overflow-x:auto}"));
  w.eval("openLesson({type:'chat', chatMode:'type'});");
  ck("C-04 type: nut Ket thuc khong con '(+10 XP)'", !!q(w, "#chatEnd") && q(w, "#chatEnd").textContent === "Kết thúc");
  ck("C-04 type: khong con nut Bao cao trong man chat", !q(w, "#chatReport"));
  const xpBefore = w.eval("state.xp");
  q(w, "#chatEnd").click();
  ck("S-12: ket thuc phien 0 luot KHONG +XP", w.eval("state.xp") === xpBefore, xpBefore + " -> " + w.eval("state.xp"));
  ck("S-12: tong ket 0 luot khong co '(+10 XP)'", !appTxt(w).includes("(+10 XP)"));
  ck("S-12: tong ket 0 luot AN muc Ghi chu loi", !appTxt(w).includes("Ghi chú lỗi"));
  ck("C-04: man tong ket co nut Bao cao", !!q(w, "#chatSummaryReport"));
  w.eval("window.__supabaseReady = Promise.resolve(null);"); // mo phong chua dang nhap (jsdom: ready treo mai)
  w.eval("openLesson({type:'chat', chatMode:'type'});");
  w.eval("curLesson.msgs.push({role:'user', text:'Hello, how are you?'}); curLesson.msgs.push({role:'assistant', text:'I am fine, thanks!'}); render();");
  const xpBefore2 = w.eval("state.xp");
  q(w, "#chatEnd").click();
  ck("S-12: ket thuc phien co luot tra loi +10 XP", w.eval("state.xp") === xpBefore2 + 10, xpBefore2 + " -> " + w.eval("state.xp"));
  ck("S-12: tong ket co '(+10 XP)'", appTxt(w).includes("Phiên trò chuyện đã kết thúc (+10 XP)"));
  await sleep(1500);
  ck("S-12: ghi chu loi that bai vi chua dang nhap -> cau dung", appTxt(w).includes("Chưa có ghi chú lỗi — cần đăng nhập để AI tạo."), "notes=" + JSON.stringify(w.eval("curLesson.notes")));
  w.eval("window.SpeechRecognition = function () { this.lang=''; this.continuous=false; this.interimResults=false; this.start=function(){}; this.stop=function(){}; };");
  w.eval("openLesson({type:'chat', chatMode:'voice'});");
  ck("C-04 voice: co thanh 1 hang #chatVoiceBar (Noi/Dung/Ket thuc)", !!q(w, "#chatVoiceBar") && !!q(w, "#chatMicStart") && !!q(w, "#chatMicStop") && !!q(w, "#chatEnd"));
  ck("C-04 voice: khong con #chatMicToggle", !q(w, "#chatMicToggle"));
  ck("C-04 voice: khong con nut Bao cao trong man chat", !q(w, "#chatReport"));
  ck("C-04 voice: Toc do + Am luong 1 hang 2 cot (grid)", !!q(w, "#chatVoiceRate") && !!q(w, "#chatVoiceVol") && q(w, "#chatVoiceRate").closest("div").style.display === "grid");
  ck("C-04 voice: mic mac dinh bat (nut Noi disabled)", q(w, "#chatMicStart").disabled === true && q(w, "#chatMicStop").disabled === false);
  q(w, "#chatMicStop").click();
  ck("C-04 voice: bam Dung -> nut Noi mo, nut Dung tat", q(w, "#chatMicStart").disabled === false && q(w, "#chatMicStop").disabled === true);
  q(w, "#chatMicStart").click();
  ck("C-04 voice: bam Noi -> nut Noi tat, nut Dung mo", q(w, "#chatMicStart").disabled === true && q(w, "#chatMicStop").disabled === false);
  w.eval("curLesson.msgs.push({role:'user', text:'Hi'}); curLesson.msgs.push({role:'assistant', text:'Hello there!'}); render();");
  ck("C-04 voice: co nut Nghe lai (data-speak) cho tin AI sau loi chao", qa(w, "[data-speak]").length === 1, String(qa(w, "[data-speak]").length));
  const box = q(w, "#chatBox");
  Object.defineProperty(box, "scrollHeight", { value: 1000, configurable: true });
  Object.defineProperty(box, "clientHeight", { value: 400, configurable: true });
  Object.defineProperty(box, "scrollTop", { value: 500, writable: true, configurable: true });
  w.__sivCalls = [];
  w.eval("chatSendUser(curLesson, document.getElementById('app'), 'Test scroll message');");
  ck("C-06: gui tin khi dang gan cuoi -> cuon xuong (scrollIntoView goi)", (w.__sivCalls || []).length >= 1, JSON.stringify(w.__sivCalls));
  Object.defineProperty(box, "scrollTop", { value: 0, writable: true, configurable: true });
  w.__sivCalls = [];
  w.eval("chatSendUser(curLesson, document.getElementById('app'), 'Test scroll message 2');");
  ck("C-06: gui tin khi dang xem tin cu -> KHONG cuon", (w.__sivCalls || []).length === 0, JSON.stringify(w.__sivCalls));

  // ============ 6. S-11 + D-12 + D-13 (Tro giup) ============
  w = loadWindow(); enterAsGuest(w);
  w.eval("state.track='en'; state.trackChosen=true; state.onboardingDone=true; state.xp=120; state.goal=30; saveState();");
  w.eval("go('guide');");
  const gTxt = appTxt(w);
  const gs = q(w, "#guideStart").textContent;
  ck("S-11: guideStart co 3 buoc (kiem tra dau vao / The gioi cap do / On tap)", gs.includes("kiểm tra đầu vào") && gs.includes("Thế giới cấp độ") && gs.includes("Ôn tập"));
  ck("S-11: guideStart EN khong co cau ZH/TP (SUA 13/12 v300 A: moi cau chi hien o dung track; cau ZH/TP con trong source theo track)", !gs.includes("Tiếng Trung") && !gs.includes("Tiếng Hàn") && htmlSrc.includes("kiểm tra xếp chặng nội bộ, không phải đề thi HSK thật") && htmlSrc.includes("bảng chữ Hangul học theo thứ tự"));
  const gScore = q(w, "#guideScore");
  const tables = qa(w, "#guideScore table");
  ck("S-11: guideScore chi con 1 bang band", tables.length === 1, String(tables.length));
  const ths = [...tables[0].querySelectorAll("th")].map(e => e.textContent);
  ck("S-11: bang gop co 4 cot (Band/Nghe/Doc/CEFR)", JSON.stringify(ths) === JSON.stringify(["Band", "Nghe ≥", "Đọc ≥", "CEFR (tham khảo)"]), ths.join("|"));
  const rows = [...tables[0].querySelectorAll("tr")].map(tr => [...tr.querySelectorAll("td")].map(td => td.textContent));
  const r75 = rows.find(r => r[0] === "7,5");
  const r50 = rows.find(r => r[0] === "5,0");
  ck("S-11: bang gop nguong dung (7,5: Nghe 32/Doc 33)", !!r75 && r75[1] === "32/40" && r75[2] === "33/40", JSON.stringify(r75));
  ck("S-11: bang gop nguong dung (5,0: Nghe 16/Doc 15)", !!r50 && r50[1] === "16/40" && r50[2] === "15/40", JSON.stringify(r50));
  ck("S-11: guideScore co 4 tieu chi Noi/Viet + 1 dong chuan 80", gScore.textContent.includes("4 tiêu chí chấm nói") && gScore.textContent.includes("4 tiêu chí chấm viết") && gScore.textContent.includes("Chuẩn 80 là chuẩn nội bộ"));
  ck("S-11: guideScore CO 'Cách chấm phát âm' tier 2+3, KHONG co tier 1, KHONG co 'Thanh điệu tiếng Trung' o EN (SUA 13/12 v300 A: 'Thanh điệu tiếng Trung' chi o ZH; SUA 29/11 v268 D-S11: khoi phuc tier 2+3 vao notesScoreHTML89; tier 1 chi o guideVocab)", gScore.textContent.includes("Cách chấm phát âm") && gScore.textContent.includes("Âm yếu gom lại") && !gScore.textContent.includes("Thanh điệu tiếng Trung") && !gScore.textContent.includes("Máy có nghe ra đúng từ/câu không"));
  ck("S-11: guideScore CO luat dat/khong dat GOP TRUC TIEP (SUA v304 S3: guidePass gop vao guideScore; khong con details long rieng)", gScore.textContent.includes("Luật đạt/không đạt") && ![...gScore.querySelectorAll("details")].some(d => (d.querySelector("summary") || { textContent: "" }).textContent.includes("Luật đạt")));
  ck("S-11: KHONG con muc rieng guidePass (SUA v304 S3: gop vao guideScore, noi dung mic van con)", !q(w, "#guidePass") && gScore.textContent.includes("Thẻ từ: quyền mic bị từ chối"));
  ck("S-11: guideReview mo ta 2 buoc xac nhan", q(w, "#guideReview").textContent.includes("bấm lần 1 hỏi") && q(w, "#guideReview").textContent.includes("Đã nhớ ✓"));
  ck("S-11: guideAccount du 3 dong, KHONG con nut Tai lai o day (SUA 13/12 v300: nut 'Tải lại từ tài khoản' doi ve Ho so -> Tai khoan; guideAccount chi dan 'bấm “Tải lại từ tài khoản” ở mục Hồ sơ của tôi → Tài khoản')", q(w, "#guideAccount").textContent.includes("Đăng nhập để làm gì") && q(w, "#guideAccount").textContent.includes("Khách mất gì") && q(w, "#guideAccount").textContent.includes("VIP là gì") && !q(w, "#guideAccountReload") && q(w, "#guideAccount").textContent.includes("Tải lại từ tài khoản"));
  ck("S-11: Tro giup KHONG con khung CEFR o #guideStandards (SUA v304 S3: CEFR doi sang trang Chuan tham chieu)", !q(w, "#guideStandards") && !gTxt.includes("Khung CEFR — bạn đang ở đâu") && !!q(w, "#guideStandardsLink"));
  ck("S-11: do dai Tro giup rut xuong (< 11000 ky tu) (SUA v304 S3: con 5 muc — do that EN 5094)", gTxt.length < 11000, String(gTxt.length));
  ck("D-12: khong con bkRoadmapCard", !q(w, "#bkRoadmapCard"));
  ck("D-12: khong con clCanDo", !q(w, "#clCanDo"));
  ck("D-12: co link ve Luyen tap (#guideBkGo), KHONG con link cap do (#guideClGo) (SUA 13/12 v300 D: wiring guideClGo bi bo — chi con comment o index.html:8645)", !!q(w, "#guideBkGo") && !q(w, "#guideClGo"));
  q(w, "#guideBkGo").click();
  ck("D-12: bam link sach -> sang tab Luyen tap", w.eval("curTab") === "practice", String(w.eval("curTab")));
  /* SUA v304 S3: khong con #guideClGo de bam, khong con #mineGrpSources o Ho so — CEFR nay o trang Chuan tham chieu (mo qua #guideStandardsLink). */
  w.eval("go('guide');");
  q(w, "#guideStandardsLink").click();
  ck("D-12: khung CEFR o trang Chuan tham chieu (khong phai Ho so/Tro giup)", !!q(w, "#stdExams") && appTxt(w).includes("Khung CEFR — bạn đang ở đâu"));
  /* SUA v304 S3: #guideGames DA GO khoi Tro giup; luat game nay o #gamesRules trong tab Tro choi (S4). */
  ck("D-13: khong con guideGames trong Tro giup", !q(w, "#guideGames") && !q(w, "#guideGamesGo"));
  w.eval("go('games');");
  ck("D-13: luat game o #gamesRules trong tab Tro choi", !!q(w, "#gamesRules") && q(w, "#gamesRules").textContent.includes("Rồng Lửa"), (q(w, "#gamesRules") || { textContent: "" }).textContent.slice(0, 120));
  w.eval("go('guide');");
  const mTxt2 = appTxt(w);
  q(w, "#guideStandardsLink").click();
  ck("S-11/D-12: trang Chuan tham chieu co khung CEFR + bang do phu CEFR (SUA v304 S3: CEFR doi tu Tro giup sang day; #mineGrpSources da mat)", !!q(w, "#stdExams") && appTxt(w).includes("Khung CEFR — bạn đang ở đâu") && appTxt(w).includes("Độ phủ nội dung theo CEFR") && !q(w, "#mineGrpSources"));
  // ============ 7. S-03 (SUA v270 F: khach chan o cong chat AI; VIP giu hanh vi cu) + S-10/S-13 (song A, kiem lai) ============
  w = loadWindow(); enterAsGuest(w);
  w.eval("state.track='en'; state.trackChosen=true; state.onboardingDone=true; state.xp=120; saveState();");
  w.eval("go('native');");
  const nTxt = appTxt(w);
  ck("S-03: khach mo Hoi thoai AI thay 2 chip 'Chỉ VIP' (SUA 05/12 v284: v284-04c doi 2 chip 'Đang mở' -> 'Chỉ VIP' cho dung cong VIP; loi vao giu nguyen, chan o man trong)", (nTxt.match(/Chỉ VIP/g) || []).length === 2 && (nTxt.match(/Đang mở/g) || []).length === 0, "chiVIP=" + (nTxt.match(/Chỉ VIP/g) || []).length + " dangMo=" + (nTxt.match(/Đang mở/g) || []).length);
  ck("S-03: khach mo Hoi thoai AI thay cua 'cần đăng nhập' + 2 chip 'Chỉ VIP' (SUA 13/12 v300 C N8: them cua phan biet khach/thuong/VIP ngay tren tab — khach thay cua dang nhap, khong vao thang man chat; SUA 05/12 v284: 'VIP' hien 2 lan la nhan 'Chỉ VIP' dung cong VIP)", (nTxt.match(/đăng nhập/gi) || []).length >= 1 && nTxt.includes("cần đăng nhập") && (nTxt.match(/VIP/g) || []).length === 2, "login=" + (nTxt.match(/đăng nhập/gi) || []).length + " vip=" + (nTxt.match(/VIP/g) || []).length);
  w.eval("openLesson({type:'chat', chatMode:'voice'});");
  ck("S-03 (v270 F): khach mo chat voice thay man cong dang nhap, khong mic/khong o go live/khong khung chat", appTxt(w).includes("Trò chuyện với AI — cần đăng nhập") && !q(w, "#chatMicStart") && !q(w, "#chatMicStop") && !q(w, "#chatVoiceTextInp") && !q(w, "#chatBox"));
  ck("S-03 (v270 F): khach mo chat voice co nut Sang the Tai khoan", !!q(w, "#chatGateToAccount"));
  // VIP: mo chat voice trong jsdom (khong co SR) thi mic KHONG tu bat — giu y do kiem goc
  const wVip = loadWindow(); enterAsGuest(wVip);
  wVip.eval("authState.user={id:'u1', email:'t@test.vn'}; authState.vip=true; render();");
  wVip.eval("state.track='en'; state.trackChosen=true; state.onboardingDone=true; state.xp=120; saveState();");
  wVip.eval("openLesson({type:'chat', chatMode:'voice'});");
  ck("S-03 VIP: mo chat voice trong jsdom (khong co SR) thi mic KHONG tu bat", wVip.eval("curLesson.voice.active") === false && wVip.eval("curLesson.voice.started") === false, "active=" + wVip.eval("curLesson.voice.active") + " started=" + wVip.eval("curLesson.voice.started"));
  ck("S-03 VIP: trang thai mic bao trinh duyet khong ho tro SR", appTxt(wVip).includes("không hỗ trợ nhận dạng giọng nói"));
  // S-10: dai vi tri chi hien o The gioi cap do + trang Hoc
  w.eval("go('home');");
  ck("S-10: #u7Position AN o trang chu", !q(w, "#u7Position") || q(w, "#u7Position").style.display === "none");
  w.eval("go('review');");
  ck("S-10: #u7Position AN o tab On tap", !q(w, "#u7Position") || q(w, "#u7Position").style.display === "none");
  w.eval("go('mine');");
  ck("S-10: #u7Position AN o Ho so", !q(w, "#u7Position") || q(w, "#u7Position").style.display === "none");
  w.eval("go('roadmap');");
  ck("S-10: #u7Position HIEN o The gioi cap do", !!q(w, "#u7Position") && q(w, "#u7Position").style.display !== "none" && q(w, "#u7Position").textContent.length > 0, q(w, "#u7Position") ? q(w, "#u7Position").textContent.slice(0, 60) : "no el");
  // S-13: thu tu sidebar theo quyet Bui 27/11
  const navOrder = [...w.document.querySelectorAll(".sb-txt, [data-homenav] .sb-txt")].map(e => e.textContent.trim());
  const expectNav = ["Bắt đầu", "Thế giới cấp độ", "Luyện tập", "Ôn tập", "Luyện nói với AI", "Trò chơi", "Hồ sơ của tôi", "Trợ giúp"]; /* SUA v304 S1: bo tab Lo trinh ca nhan */
  ck("S-13: thu tu sidebar dung quyet 27/11 (SUA v304 S1: bo Lo trinh ca nhan)", JSON.stringify(navOrder.slice(0, 8)) === JSON.stringify(expectNav), navOrder.join(" > "));
  console.log("\n========================================");
  console.log("test_v267_review: " + pass + " PASS, " + fail + " FAIL" + (fail ? " :: " + failed.join(" | ") : ""));
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error("FATAL", e); process.exit(2); });
