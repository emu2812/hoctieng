/* Probe v213 A2 — DOI A2: thi thu HSK, mau so tien do, trang chu, thi thu Doc IELTS,
   Speaking TC/TP, Ho so targetBand, Hangul, the goi y, cay micro-skill.
   Chay tren BAN COPY: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v213_ui.js
   (PROBE_BASE mac dinh ~/workspace/ielts-rebuild — dat PROBE_BASE=/tmp/v213_verify_A2 khi kiem ban copy).
   Khong day live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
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
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
/* PIN-B3 v304 S1: dashboard #yourJourney da go khoi home — kiem noi dung bang
   cach render yourJourneyHTML() vao div tam, theo dung mau test_v161. */
function scratchYJ(w) { const old = w.document.querySelector("#v213Scratch"); if (old) old.remove(); const d = w.document.createElement("div"); d.id = "v213Scratch"; d.innerHTML = w.eval("yourJourneyHTML('en')"); w.document.body.appendChild(d); return d; }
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
function setTrack(w, t) { w.eval("state.track = '" + t + "'; state.trackChosen = true; saveState();"); }
function countSub(s, sub) { return s.split(sub).length - 1; }

/* ---- 0. Source: khong co chuoi cam ---- */
check("0.1 khong co chuoi cam trong index.html", htmlSrc.indexOf("Wav2Vec"+"2") < 0);

/* ---- A. Viec 1: bang HSK moi + lat cat (source + chay that) ---- */
check("A1 bang HSK moi: dang 6 cap {40,60,80,100,100,101} con 2 cho (hub cu HSK1-6: zhFull + zt) + dang 7 cap {40,60,80,100,100,101,7:91} 1 cho (hub HSK7) (SUA 29/12 v327: hub HSK7 tach rieng, return truoc hub cu nen 2 bang cu khong can them 7:91)",
  countSub(htmlSrc, "{ 1: 40, 2: 60, 3: 80, 4: 100, 5: 100, 6: 101 }") === 2 && countSub(htmlSrc, "{ 1: 40, 2: 60, 3: 80, 4: 100, 5: 100, 6: 101, 7: 91 }") === 1,
  "old=" + countSub(htmlSrc, "{ 1: 40, 2: 60, 3: 80, 4: 100, 5: 100, 6: 101 }") + " new=" + countSub(htmlSrc, "{ 1: 40, 2: 60, 3: 80, 4: 100, 5: 100, 6: 101, 7: 91 }"));
check("A2 khong con bang cu {40,60,70,70,72,82}", htmlSrc.indexOf("{ 1: 40, 2: 60, 3: 70, 4: 70, 5: 72, 6: 82 }") < 0);
check("A3 the thi thu HSK2/HSK3 dung text moi (source + render that) (SUA v214: HSK1-6 du cau, bo 'HSK4-6 la ban rut gon')",
  htmlSrc.indexOf("HSK1–6 đủ câu theo hệ 6 cấp cũ (HSK 2.0) (40, 60, 80, 100, 100 và 101 câu; không có phần Nói, HSKK riêng)") >= 0 /* SUA v268 V10: bo "theo đề mẫu HSK 3.0"; SUA 29/12 v327: cau them ghi chu HSKK + noi HSK 7-9 du 91 cau ban B */
  && htmlSrc.indexOf("HSK 7–9 đủ 91 câu theo đề mẫu chính thức HSK 3.0 (bản B") >= 0
  && htmlSrc.indexOf("HSK4–6 là bản rút gọn") < 0
  && htmlSrc.indexOf("(đủ câu: Nghe ' + mm2.listen.n + ' + Đọc ' + mm2.read.n + ')") >= 0
  && htmlSrc.indexOf("(đủ câu: Nghe ' + mm3.listen.n + ' + Đọc ' + mm3.read.n + ' + Viết ' + mm3.write.n + ' câu)") >= 0);
{
  const w = loadWindow();
  setTrack(w, "zh");
  const slices = [[1, 20, 20, 0, 40], [2, 35, 25, 0, 60], [3, 40, 30, 10, 80], [4, 45, 40, 15, 100], [5, 45, 45, 10, 100], [6, 50, 50, 1, 101], [7, 40, 40, 2, 91]]; /* SUA 29/12 v327: +HSK7 Nghe 40/Doc 40/Viet 2 = 91 ban B; SUA v214: HSK4 92->100, HSK5 94->100, HSK6 90->101 */
  slices.forEach(function (s) {
    const r = w.eval("zhMockBuild(" + s[0] + ")");
    check("A4 zhMockBuild HSK" + s[0] + " = Nghe " + s[1] + " + Doc " + s[2] + " + Viet " + s[3] + " = " + s[4],
      r && r.listen.n === s[1] && r.read.n === s[2] && r.write.n === s[3] && r.total === s[4],
      "got " + (r ? r.listen.n + "/" + r.read.n + "/" + r.write.n + "=" + r.total : "null"));
  });
  check("A5 ZH_PH_STEPS co 7 buoc (chang 0 Pinyin)", w.eval("ZH_PH_STEPS.length") === 7, "got " + w.eval("ZH_PH_STEPS.length"));
  /* Hub HSK1: dong luyen them + footer ti le tung phan. */
  w.eval("openLesson({ type: 'zhMock', hsk: 1 })");
  check("A6 hub HSK1 co dong luyen them Viet + nut mo bai Viet",
    appTxt(w).indexOf("luyện thêm ngoài đề thi") >= 0 && !!q(w, "#zhMockWriteGo"));
  check("A7 hub HSK1 footer ti le Nghe 20/20 · Doc 20/20 · Viet 0/0 — tong 40/40",
    appTxt(w).indexOf("Nghe 20/20") >= 0 && appTxt(w).indexOf("Đọc 20/20") >= 0 && appTxt(w).indexOf("tổng 40/40 câu") >= 0);
  check("A8 hub HSK1 khong hien 'Viet 0/0'", appTxt(w).indexOf("Viết 0/0") < 0);
  { const wg = q(w, "#zhMockWriteGo"); if (wg) wg.click();
    check("A9 nut Mo bai Viet chang 1 mo dung bai zhWrite",
      w.eval("curLesson && curLesson.type") === "zhWrite", "got " + w.eval("curLesson && curLesson.type")); }
  w.eval("go('roadmap')");
  check("A3b the thi thu tren Ban do ZH hien nut HSK2/HSK3 dung so that",
    appTxt(w).indexOf("Thi thử HSK2 (đủ câu: Nghe 35 + Đọc 25)") >= 0
    && appTxt(w).indexOf("Thi thử HSK3 (đủ câu: Nghe 40 + Đọc 30 + Viết 10 câu)") >= 0);
  w.eval("openLesson({ type: 'zhMock', hsk: 3 })");
  check("A10 hub HSK3 du 80 cau (tag du cau + footer Viet 10/10)",
    appTxt(w).indexOf("(đủ câu)") >= 0 && appTxt(w).indexOf("Viết 10/10") >= 0 && appTxt(w).indexOf("tổng 80/80 câu") >= 0);
  w.eval("openLesson({ type: 'zhMock', hsk: 4 })");
  check("A11 hub HSK4 du 100 cau (SUA v214: rut gon 92/100 -> du cau 100/100); SUA 06/12 v285: tieu de hub them “(hệ 6 cấp cũ — HSK 2.0)” o v285 (nhan phan biet HSK 3.0)",
    appTxt(w).indexOf("Thi thử HSK4 (hệ 6 cấp cũ — HSK 2.0) (đủ câu)") >= 0 && appTxt(w).indexOf("✓ Đủ câu theo hệ 6 cấp cũ (HSK 2.0)") >= 0 /* SUA v268 V10 */ && appTxt(w).indexOf("Nghe 45/45") >= 0 && appTxt(w).indexOf("Viết 15/15") >= 0 && appTxt(w).indexOf("tổng 100/100 câu") >= 0);
  w.eval("openLesson({ type: 'zhMock', hsk: 5 })");
  check("A12 hub HSK5 du 100 cau, Viet khac dang de that (SUA v214: rut gon 94/100 -> du 100/100; SUA 03/12 v277: 'điền từ + 2 bài luận' -> '2 bài cuối là viết đoạn văn ngắn thật (~80 chữ)' + '8 câu đầu là sắp xếp từ thành câu' do Viết HSK5 nay 8 order + 2 fill dạng chuyển thể); SUA 06/12 v285: hub HSK5 viet lai mo ta Viet o v285",
    appTxt(w).indexOf("✓ Đủ 100 câu theo hệ 6 cấp cũ (HSK 2.0)") >= 0 /* SUA v268 V10 */ && appTxt(w).indexOf("Nghe 45/45, Đọc 45/45, Viết 10/10") >= 0 && appTxt(w).indexOf("2 bài cuối là viết đoạn văn ngắn thật (~80 chữ)") >= 0 && appTxt(w).indexOf("8 câu đầu là sắp xếp từ thành câu") >= 0);
  w.eval("openLesson({ type: 'zhMock', hsk: 6 })");
  check("A13 hub HSK6 du 101 cau, Viet de that la 1 bai tom tat (suo xie) (SUA v214: rut gon 90/101 -> du 101/101); SUA 06/12 v285: HSK6 Viet doi sang dang 缩写 tom tat o v285-006",
    appTxt(w).indexOf("✓ Đủ 101 câu theo hệ 6 cấp cũ (HSK 2.0)") >= 0 /* SUA v268 V10 */ && appTxt(w).indexOf("Viết 1/1 bài tóm tắt (缩写)") >= 0 && appTxt(w).indexOf("đồng hồ 45 phút") >= 0);
  /* Luong advance tu bo qua Viet 0 cau (HSK1): listen -> read -> sheet. */
  w.eval("openLesson({ type: 'zhMock', hsk: 1 })");
  { const st = q(w, "#zhMockStart"); if (st) st.click(); }
  check("A14 bat dau thi HSK1 vao phan Nghe", w.eval("curLesson.stage") === "listen");
  w.eval("curLesson.qi = curLesson.mock.listen.qs.length; render();");
  check("A15 het Nghe chuyen sang Doc", w.eval("curLesson.stage") === "read", "got " + w.eval("curLesson.stage"));
  w.eval("curLesson.qi = curLesson.mock.read.qs.length; render();");
  check("A16 het Doc tu bo qua Viet 0 cau -> bang diem (sheet), khong ket o Viet",
    w.eval("curLesson.stage") === "sheet", "got " + w.eval("curLesson.stage"));
  check("A17 bang diem HSK1 co dong luyen them Viet, khong co 'Viet 0/0'",
    appTxt(w).indexOf("luyện thêm ngoài đề thi") >= 0 && appTxt(w).indexOf("Viết 0/0") < 0);
}

/* ---- B. Viec 2: mot mau so tien do ---- */
{
  const w = loadWindow();
  setTrack(w, "zh");
  w.eval("state.zhPhDone = {}; state.zhPhSkipped = []; saveState();");
  const sc = w.eval("trackCurrentScope89()");
  check("B1 scope89 ZH moi = chang 0 Pinyin, 7 buoc",
    sc && sc.stage === 0 && sc.totalSteps === 7 && sc.scopeLabel === "chặng 0",
    "got " + JSON.stringify(sc));
  check("B2 homeProgressText ZH moi = 0/7", w.eval("homeProgressText().prog") === "0/7",
    "got " + w.eval("homeProgressText().prog"));
  check("B3 todayJourneyText ZH = 'Chặng 0 · Pinyin' (khong duoi Chuoi/XP)",
    w.eval("todayJourneyText('zh')") === "Chặng 0 · Pinyin", "got " + w.eval("todayJourneyText('zh')"));
  check("B4 todayJourneyText EN khong con duoi Chuoi/XP",
    w.eval("todayJourneyText('en')").indexOf("Chuỗi") < 0 && w.eval("todayJourneyText('en')").indexOf("XP") < 0,
    "got " + w.eval("todayJourneyText('en')"));
  check("B5 zhPositionText tab ZH hien 'Chặng 0 · Pinyin'",
    w.eval("zhPositionText()").indexOf("Chặng 0 · Pinyin") >= 0, "got " + w.eval("zhPositionText()"));
  const yj = w.eval("yourJourneyInfo('zh')");
  check("B6 yourJourneyInfo ZH chang 0 ghi Pinyin, tong 7",
    yj && yj.cur === "Pinyin" && yj.total === 7, "got " + JSON.stringify(yj));
  setTrack(w, "tc");
  const scTc = w.eval("trackCurrentScope89()");
  const yjTc = w.eval("yourJourneyInfo('tc')");
  check("B7 yourJourneyInfo TC dung scope89 (chi buoc hoc)",
    yjTc && scTc && yjTc.done === scTc.doneCount && yjTc.total === scTc.totalSteps,
    "got " + JSON.stringify(yjTc) + " vs scope " + JSON.stringify(scTc));
  check("B8 homeProgressText TC dung scope89",
    w.eval("homeProgressText().prog") === (scTc.doneCount + "/" + scTc.totalSteps));
  setTrack(w, "tp");
  const scTp = w.eval("trackCurrentScope89()");
  const yjTp = w.eval("yourJourneyInfo('tp')");
  check("B9 yourJourneyInfo TP dung scope89 (chi buoc hoc)",
    yjTp && scTp && yjTp.done === scTp.doneCount && yjTp.total === scTp.totalSteps);
  setTrack(w, "en");
  const hp = w.eval("homePathInfo()");
  check("B10 homePathInfo EN moi tong 58 buoc (7 mo dau + 51 buoc hoc) (SUA v288 Đ1 S1-C2 (09/12/2026): mau so Chuong 1 = 18; SUA 19/12 v308: 18 -> 58 do mo rong Band 0 11 -> 51)", hp && hp.total === 58, "got " + JSON.stringify(hp));
  check("B11 homeProgressText EN = 0/58 (SUA v288 Đ1 S1-C2 (09/12/2026); SUA 19/12 v308: 0/18 -> 0/58)", w.eval("homeProgressText().prog") === "0/58");
  w.eval("go('roadmap')");
  check("SUA 20/12 v308 G5: nhan sua 06:22 20/12: 10 Viet + 40 ky nang + 1 Tu vung (khong con 50 Viet); B12 banner chuong 1 EN '(7 mở đầu · 10 Viết + 40 kỹ năng + 1 Từ vựng Band 0)' (v267 WB T5 bo buoc Phat am; SUA 19/12 v308: 10 Viết -> 50 Viết do mo rong Band 0 11 -> 51)",
    appTxt(w).indexOf("(7 mở đầu · 10 Viết + 40 kỹ năng + 1 Từ vựng Band 0)") >= 0);
}

/* ---- C. Viec 3+4: trang chu + so den han ---- */
{
  const w = loadWindow();
  check("C1 source khong con span 'Đến hạn ôn:' o dai dau", htmlSrc.indexOf("Đến hạn ôn: ' + hp.due") < 0);
  w.eval("go('home')");
  check("C2 dai dau trang chu EN khong con 'Đến hạn ôn:'",
    txt(w, "#homeStatusStrip").indexOf("Đến hạn ôn:") < 0, "strip=" + txt(w, "#homeStatusStrip"));
  check("C3 yourJourney HIEN dong 'Đã xong 0/58 bước chặng này' (SUA v291 S2-C2: tra lai dong dem buoc, thay v213 A2; SUA 19/12 v308: 0/18 -> 0/58 do mo rong Band 0) — (S1) khoi da go khoi home, kiem o scratch yourJourneyHTML; hero chi con dong tien do 1 dong",
    !q(w, "#yourJourney") && scratchYJ(w).textContent.indexOf("Đã xong 0/58 bước chặng này") >= 0, "yj=" + scratchYJ(w).textContent.slice(0, 120));
  check("C4 the goi y thich ung KHONG con tren trang chu EN (v267 WA A1: doi sang link nho o sidebar)", !q(w, "#adaptiveNext-en"));
  setTrack(w, "zh"); w.eval("go('home')");
  check("C5 dai dau ZH khong con 'Đến hạn ôn:' + KHONG con the goi y (v267 WA A1)",
    txt(w, "#homeStatusStrip").indexOf("Đến hạn ôn:") < 0 && !q(w, "#adaptiveNext-zh"));
  setTrack(w, "tc"); w.eval("go('home')");
  check("C6 dai dau TC khong con 'Đến hạn ôn:' + KHONG con the goi y (v267 WA A1)",
    txt(w, "#homeStatusStrip").indexOf("Đến hạn ôn:") < 0 && !q(w, "#adaptiveNext-tc"));
  setTrack(w, "tp"); w.eval("go('home')");
  check("C7 dai dau TP khong con 'Đến hạn ôn:' + KHONG con the goi y (v267 WA A1)",
    txt(w, "#homeStatusStrip").indexOf("Đến hạn ôn:") < 0 && !q(w, "#adaptiveNext-tp"));
  check("C8 source: 4 home view KHONG con goi adaptiveNextHTML sau home-hero (v267 WA A1)",
    ["en", "zh", "tc", "tp"].every(function (t) { return htmlSrc.indexOf('html += adaptiveNextHTML("' + t + '");') < 0; }));
  check("C9 todayPronSrsTask title moi (khong so)", htmlSrc.indexOf('title: "Ôn phát âm đến hạn"') >= 0);
  check("C10 adaptiveNextData title moi 'Ôn mục đến hạn'", htmlSrc.indexOf('title: "Ôn mục đến hạn"') >= 0);
  check("C11 u8CoachData goi y khong so", htmlSrc.indexOf('t: "Ôn mục đến hạn trong Sổ lỗi sai"') >= 0);
  check("C12 u8Chest khong con 'mục đang đến hạn ôn'", htmlSrc.indexOf("mục đang đến hạn ôn") < 0);
  check("C13 u8CoachHTML tom tat khong con 'mục đến hạn ôn'",
    htmlSrc.indexOf("mục đến hạn ôn'") < 0 || htmlSrc.indexOf("d.due + ' mục đến hạn ôn'") < 0);
  setTrack(w, "en"); w.eval("go('mine')");
  const coachP = q(w, "#u8CoachCard p");
  check("C14 live: tom tat AI Coach khong hien so den han",
    !coachP || coachP.textContent.indexOf("đến hạn") < 0, coachP ? coachP.textContent : "no card");
}

/* ---- D. Viec 5: thi thu Doc IELTS ---- */
{
  const w = loadWindow();
  check("D1 source co mapping moc -> bo IELTS_MOCKREAD",
    htmlSrc.indexOf('milestone === "4.5" ? IELTS_MOCKREAD_50') >= 0
    && htmlSrc.indexOf('milestone === "5.5" ? IELTS_MOCKREAD_60') >= 0
    && htmlSrc.indexOf('milestone === "6.5" ? IELTS_MOCKREAD_65') >= 0
    && htmlSrc.indexOf('IELTS_MOCKREAD_75') >= 0); /* SUA 28/11 v265: moc 6.5->65, 7.5+->75, bo IELTS_MOCKREAD_70 */
  check("D2 source khong con pool readingMock cu trong buildMockRun",
    htmlSrc.indexOf("var mockNear = (CONTENT.readingMock") < 0);
  check("D3 hub text moi Doc 40 cau (13+13+14, khong quy doi)",
    htmlSrc.indexOf("Phần Đọc 40 câu: 3 bài đọc (13 + 13 + 14 câu) như thi thật — điểm tra band trực tiếp, không quy đổi.") >= 0);
  check("D4 khong con text cu 'mỗi bài 15–16 câu'", htmlSrc.indexOf("15–16 câu") < 0);
  ["4.5", "5.5", "6.5", "7.5"].forEach(function (m) {
    const r = w.eval("buildMockRun('" + m + "')");
    const counts = r ? r.read.passages.map(function (p) { return p.questions.length; }) : [];
    check("D5 buildMockRun " + m + " Doc = 40 cau (13+13+14)",
      r && r.read.n === 40 && r.read.passages.length === 3 && counts.join(",") === "13,13,14",
      "got n=" + (r && r.read.n) + " counts=" + counts.join(","));
    check("D6 buildMockRun " + m + " giu shape mockPickByBand {items,bands,substituted}",
      r && Array.isArray(r.readBands) && r.readBands.length === 3);
  });
  w.eval("openLesson({ type: 'mockTest', milestone: '4.5' })");
  check("D7 hub thi thu live hien text Doc 40 cau moi",
    appTxt(w).indexOf("Phần Đọc 40 câu: 3 bài đọc (13 + 13 + 14 câu)") >= 0);
}

/* ---- E. Viec 6: Speaking TC/TP ---- */
check("E1 renderTcSpeak/renderTpSpeak cu van ton tai (v127/v136)",
  htmlSrc.indexOf("function renderTcSpeak(app, m, id, back, skipBanner)") >= 0
  && htmlSrc.indexOf("function renderTpSpeak(app, m, id, back, skipBanner)") >= 0);
check("E2 dispatch lesson type tcSpeak/tpSpeak co trong source",
  htmlSrc.indexOf('l.type === "tcSpeak"') >= 0 && htmlSrc.indexOf('l.type === "tpSpeak"') >= 0);
check("E3 the tcSpeakHTML/tpSpeakHTML mo ta dung cau truc de thi",
  htmlSrc.indexOf("11 nhiệm vụ: đọc to 2, mô tả tranh 2, trả lời câu hỏi 3, trả lời theo thông tin cho sẵn 3, nêu ý kiến 1") >= 0
  && htmlSrc.indexOf("6 nhiệm vụ: trả lời câu hỏi (chuẩn bị 20 giây, nói 30 giây)") >= 0
  && htmlSrc.indexOf("dạng chuyển thể") >= 0);
{
  const w = loadWindow();
  setTrack(w, "tc");
  check("E4 ham renderTcSpeakExam ton tai", w.eval("typeof renderTcSpeakExam") === "function");
  w.eval("go('roadmap')");
  check("E5 the Noi TOEIC co o map TC", !!q(w, "#tcSpeakCard"));
  w.eval("go('practice')");
  /* SUA 13/12 v300 N4: link ve The gioi cap do o cum bi park luc mo tab — mo het cum truoc roi moi kiem. */
  (function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
  check("E6 the Noi TOEIC KHONG con o practice TC — chi con link ve The gioi cap do (v267 WB S5)", !q(w, "#tcSpeakCard") && !!q(w, '[data-roadmap-card="tcSpeakCard"]'));
  w.eval("go('home')");
  /* SUA 14/12 v300 vong 2 (funcsep F4 + U3): mo-dun Noi day du doi khoi Trang chu sang The gioi cap do — Trang chu chi con the link ngan #tcHomeSpeakLink (nut #tcHomeSpeakBtn dan ve roadmap); do that /tmp/probe_pins2b.js. */
  /* PIN-B3 v304 S1: the link ngan Luyen Noi tren Trang chu (#tcHomeSpeakLink/
     #tcHomeSpeakBtn) da bo cung dashboard home — mo-dun Noi day du chi con o
     The gioi cap do (E5); Trang chu chi con hero + dong tien do 1 dong. */
  check("E7 (S1) Trang chu TC KHONG con the link ngan Luyen Noi (da bo khoi home) + khong con mo-dun day du", !q(w, "#tcHomeSpeakLink") && !q(w, "#tcHomeSpeakBtn") && !q(w, "#tcSpeakCard"));
  w.eval("go('roadmap')");
  check("E7b mo-dun Luyen Noi TC o The gioi cap do (di thang roadmap thay nut link home da bo)", appTxt(w).indexOf("Thế giới cấp độ") >= 0 && !!q(w, "#tcSpeakCard"));
  { const b = q(w, "#tcSpeakExamBtn"); if (b) b.click(); }
  check("E8 bam nut mo dung bai Luyen Noi TOEIC",
    w.eval("curLesson && curLesson.type") === "tcSpeak" && appTxt(w).indexOf("Luyện Nói TOEIC") >= 0);
  const nTc = w.eval("TC_SPEAK_MOCK.length");
  /* v217 (18/11): Next chi mo khi het gio pha Noi — lai theo pha moi: bam
     #speakPhaseNext de chuyen pha (chuan bi -> noi -> xong), roi bam Next. */
  let guard = 0;
  while (w.eval("curLesson && curLesson.type") === "tcSpeak" && guard++ < 60) {
    const nx = q(w, "#speakExamNext");
    if (!nx) break;
    if (!nx.disabled) { nx.click(); continue; }
    const ph = q(w, "#speakPhaseNext");
    if (ph) { ph.click(); continue; }
    const li = q(w, "#speakExamListen"); if (li) li.click();
    const nx2 = q(w, "#speakExamNext");
    if (nx2 && !nx2.disabled) nx2.click(); else break;
  }
  check("E9 di het " + nTc + " nhiem vu TC -> xong bai + tcMarkDone('speak')",
    appTxt(w).indexOf("Xong bài luyện Nói TOEIC") >= 0 && w.eval("!!(state.tcDone && state.tcDone.speak)"),
    "guard=" + guard + " speak=" + w.eval("state.tcDone && state.tcDone.speak"));
}
{
  const w = loadWindow();
  setTrack(w, "tp");
  check("E10 ham renderTpSpeakExam ton tai", w.eval("typeof renderTpSpeakExam") === "function");
  w.eval("go('roadmap')");
  check("E11 the Noi TOPIK co o map TP", !!q(w, "#tpSpeakCard"));
  w.eval("go('practice')");
  /* SUA 13/12 v300 N4: link ve The gioi cap do o cum bi park luc mo tab — mo het cum truoc roi moi kiem. */
  (function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
  check("E12 the Noi TOPIK KHONG con o practice TP — chi con link ve The gioi cap do (v267 WB S5)", !q(w, "#tpSpeakCard") && !!q(w, '[data-roadmap-card="tpSpeakCard"]'));
  w.eval("go('home')");
  /* SUA 14/12 v300 vong 2 (funcsep F4 + U3): nhu TC — Trang chu TP chi con the link ngan #tpHomeSpeakLink (nut #tpHomeSpeakBtn dan ve roadmap); do that /tmp/probe_pins2b.js. */
  /* PIN-B3 v304 S1: nhu TC — link ngan Luyen Noi tren Trang chu TP da bo. */
  check("E13 (S1) Trang chu TP KHONG con the link ngan Luyen Noi (da bo khoi home) + khong con mo-dun day du", !q(w, "#tpHomeSpeakLink") && !q(w, "#tpHomeSpeakBtn") && !q(w, "#tpSpeakCard"));
  w.eval("go('roadmap')");
  check("E13b mo-dun Luyen Noi TP o The gioi cap do (di thang roadmap thay nut link home da bo)", appTxt(w).indexOf("Thế giới cấp độ") >= 0 && !!q(w, "#tpSpeakCard"));
  { const b = q(w, "#tpSpeakExamBtn"); if (b) b.click(); }
  check("E14 bam nut mo dung bai Luyen Noi TOPIK",
    w.eval("curLesson && curLesson.type") === "tpSpeak" && appTxt(w).indexOf("Luyện Nói TOPIK") >= 0);
  const nTp = w.eval("TP_SPEAK_MOCK.length");
  /* v217 (18/11): nhu E9 — lai theo pha moi (#speakPhaseNext roi Next). */
  let guard = 0;
  while (w.eval("curLesson && curLesson.type") === "tpSpeak" && guard++ < 40) {
    const nx = q(w, "#speakExamNext");
    if (!nx) break;
    if (!nx.disabled) { nx.click(); continue; }
    const ph = q(w, "#speakPhaseNext");
    if (ph) { ph.click(); continue; }
    const li = q(w, "#speakExamListen"); if (li) li.click();
    const nx2 = q(w, "#speakExamNext");
    if (nx2 && !nx2.disabled) nx2.click(); else break;
  }
  check("E15 di het " + nTp + " nhiem vu TP -> xong bai + tpMarkDone('speak')",
    appTxt(w).indexOf("Xong bài luyện Nói TOPIK") >= 0 && w.eval("!!(state.tpDone && state.tpDone.speak)"),
    "guard=" + guard + " speak=" + w.eval("state.tpDone && state.tpDone.speak"));
}

/* ---- F. Viec 7+8+10: Ho so, Hangul, micro-skill ---- */
{
  const w = loadWindow();
  setTrack(w, "en");
  w.eval("go('mine')");
  check("F1 Ho so co dong targetBand (nhan 'Band mục tiêu')",
    !!q(w, "#mineTargetBandLine") && txt(w, "#mineTargetBandLine").indexOf("Band mục tiêu") >= 0);
  check("F2 Ho so co input + nut Luu targetBand", !!q(w, "#targetBandInp") && !!q(w, "#targetBandSave"));
  { const inp = q(w, "#targetBandInp"); if (inp) inp.value = "6,5"; const sv = q(w, "#targetBandSave"); if (sv) sv.click(); }
  check("F3 luu targetBand 6,5 -> state + hien lai",
    w.eval("state.targetBand") === "6,5" && txt(w, "#mineTargetBandLine").indexOf("6,5") >= 0,
    "got " + w.eval("state.targetBand"));
  const micro = q(w, "#mineGrpMicro");
  check("F4 microTreeHTML KHONG con <details> 'Xem cây kỹ năng các track khác' (SUA 13/12 v300 N6 QT-34: Ho so chi giu cay cua track dang mo; cac track khac xem o tab Luyen tap cua track do)",
    !!micro && micro.innerHTML.indexOf("Xem cây kỹ năng các track khác") < 0);
  const microTxt = micro ? micro.textContent.replace(/\s+/g, " ") : "";
  check("F5 Ho so chi hien cay track dang mo, khong con cay 3 track khac (SUA 13/12 v300 N6)",
    microTxt.indexOf("Tiếng Trung · HSK") < 0 && microTxt.indexOf("TOEIC") < 0 && microTxt.indexOf("TOPIK") < 0);
  const directH4 = micro ? [...micro.children].filter(function (el) { return el.tagName === "H4"; }) : [];
  check("F6 track hien tai (Tieng Anh) hien truc tiep, ngoai details long",
    directH4.length === 1 && directH4[0].textContent.indexOf("Tiếng Anh") >= 0,
    "h4=" + directH4.map(function (e) { return e.textContent; }).join("|"));
  setTrack(w, "tp");
  w.eval("go('practice')");
  /* SUA 13/12 v300 N4: the Hangul o cum G1 bi park luc mo tab — mo het cum truoc roi moi kiem dong giai thich khoa. */
  (function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
  check("F7 practice TP co dong giai thich khoa Hangul",
    appTxt(w).indexOf("Học xong nhóm trước mới mở nhóm sau — bấm vào nhóm khóa để xem cần học nhóm nào trước.") >= 0);
}

console.log("\n==== v213 A2: " + pass + " PASS, " + fail + " FAIL ====");
if (fail) { console.log("FAILED: " + failures.join(" | ")); process.exit(1); }
