/* Probe v215 (c) — chuoi chet HSK4.
   Chay tren CAY THAT: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v215_c_dead_string.js
   (PROBE_BASE mac dinh ~/workspace/ielts-rebuild — cay that; dat PROBE_BASE de chay tren cay khac).
   Khong day live. Khong sua nhap goc. */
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
function setTrack(w, t) { w.eval("state.track = '" + t + "'; state.trackChosen = true; saveState();"); }
function openMockHub(w, hsk) { setTrack(w, "zh"); w.eval("openLesson({ type: 'zhMock', hsk: " + hsk + " })"); return appTxt(w); }

/* ---- C0. Source: chuoi cu het, chuoi chung con, khong co chuoi cam ---- */
check("C0.1 khong con '92/100' trong index.html (ban sao)", htmlSrc.indexOf("92/100") < 0, "count=" + (htmlSrc.split("92/100").length - 1));
check("C0.2 khong con 'thieu Nghe 5' trong index.html (ban sao)", htmlSrc.indexOf("thiếu Nghe 5") < 0);
check("C0.3 khong con 'Viet 12/15' trong index.html (ban sao)", htmlSrc.indexOf("Viết 12/15") < 0);
check("C0.4 khong con manh ternary cu \"hsk === 4 ? 'HSK4 co\"", htmlSrc.indexOf("hsk === 4 ? 'HSK4 có") < 0);
check("C0.5 cau chung rut gon con nguyen", htmlSrc.indexOf("đề HSK thật nhiều câu hơn. Số câu dưới đây đếm thật từ ngân hàng của web.") >= 0);
/* C0.6 (bo): kiem chuoi cam QT-09 do suite san co (test_v213_ui.js check 0.1) dam nhan — probe nay khong viet chuoi cam. */
check("C0.7 comment v215 (c) co mat, khong chua chuoi cu", htmlSrc.indexOf("v215 (c): bo clause rut gon cu cua HSK4") >= 0);

/* ---- C1. Dem that bang zhMockBuild that ---- */
{
  const w = loadWindow();
  const exp = [[1, 20, 20, 0, 40], [2, 35, 25, 0, 60], [3, 40, 30, 10, 80], [4, 45, 40, 15, 100], [5, 45, 45, 10, 100], [6, 50, 50, 1, 101]];
  exp.forEach(function (s) {
    const m = w.eval("zhMockBuild(" + s[0] + ")");
    check("C1." + s[0] + " zhMockBuild HSK" + s[0] + " = Nghe " + s[1] + " + Doc " + s[2] + " + Viet " + s[3] + " = " + s[4],
      m.listen.n === s[1] && m.read.n === s[2] && m.write.n === s[3] && m.total === s[4],
      "thuc te: " + m.listen.n + "/" + m.read.n + "/" + m.write.n + "=" + m.total);
  });
  check("C1.7 zhFull HSK4 = true (total 100 >= 100)", w.eval("zhMockBuild(4).total >= 100") === true);
}

/* ---- C2. Render hub that HSK4: du cau, khong con chuoi cu ---- */
{
  const w = loadWindow();
  const hub = openMockHub(w, 4);
  check("C2.1 hub HSK4 tieu de '(du cau)' (SUA 18/12 v306: them nhan 'he 6 cap cu — HSK 2.0' — hub da doi nhan tu HSK 3.0 sang HSK 2.0, do bang probe_v215c_hub.js)", hub.indexOf("Thi thử HSK4 (hệ 6 cấp cũ — HSK 2.0) (đủ câu)") >= 0, hub.slice(0, 160));
  check("C2.2 hub HSK4 cau du cau theo he 6 cap cu (HSK 2.0) (SUA 18/12 v306: 'de mau HSK 3.0'->'he 6 cap cu (HSK 2.0)')", hub.indexOf("✓ Đủ câu theo hệ 6 cấp cũ (HSK 2.0)") >= 0);
  check("C2.3 hub HSK4 Nghe 45/45 + Viet 15/15", hub.indexOf("Nghe 45/45") >= 0 && hub.indexOf("Viết 15/15") >= 0);
  check("C2.4 hub HSK4 footer 'tong 100/100 cau'", hub.indexOf("tổng 100/100 câu") >= 0);
  check("C2.5 hub HSK4 khong co '92/100'", hub.indexOf("92/100") < 0);
  check("C2.6 hub HSK4 khong co 'BAN RUT GON'", hub.indexOf("BẢN RÚT GỌN") < 0);
  check("C2.7 hub HSK4 co nut 'Bat dau thi thu'", hub.indexOf("Bắt đầu thi thử") >= 0);
}

/* ---- C3. Render hub that HSK5/HSK6: chuoi tinh dung so con nguyen ---- */
{
  const w = loadWindow();
  const hub5 = openMockHub(w, 5);
  check("C3.1 hub HSK5 'Du 100 cau theo he 6 cap cu (HSK 2.0)' (SUA 18/12 v306: 'de mau HSK 3.0'->'he 6 cap cu (HSK 2.0)')", hub5.indexOf("✓ Đủ 100 câu theo hệ 6 cấp cũ (HSK 2.0)") >= 0);
  check("C3.2 hub HSK5 'Nghe 45/45, Doc 45/45, Viet 10/10'", hub5.indexOf("Nghe 45/45, Đọc 45/45, Viết 10/10") >= 0);
  const hub6 = openMockHub(w, 6);
  check("C3.3 hub HSK6 'Du 101 cau theo he 6 cap cu (HSK 2.0)' (SUA 18/12 v306: 'de mau HSK 3.0'->'he 6 cap cu (HSK 2.0)')", hub6.indexOf("✓ Đủ 101 câu theo hệ 6 cấp cũ (HSK 2.0)") >= 0);
  check("C3.4 hub HSK6 'Viet 1/1 bai tom tat' (SUA 18/12 v306: 'bai luan'->'bai tom tat' — Viet HSK6 la tom tat 缩写, khong phai bai luan)", hub6.indexOf("Viết 1/1 bài tóm tắt") >= 0);
}

/* ---- C4. Render hub that HSK1/2/3: khong vo ---- */
{
  const w = loadWindow();
  const hub1 = openMockHub(w, 1);
  check("C4.1 hub HSK1 du 40 cau (Nghe 20 + Doc 20)", hub1.indexOf("Nghe + Đọc đủ 40 câu theo đề thật (Nghe 20 + Đọc 20)") >= 0);
  const hub2 = openMockHub(w, 2);
  check("C4.2 hub HSK2 '(du cau)' + 'tong 60/60 cau'", hub2.indexOf("(đủ câu)") >= 0 && hub2.indexOf("tổng 60/60 câu") >= 0);
  const hub3 = openMockHub(w, 3);
  check("C4.3 hub HSK3 '(du cau)' + 'tong 80/80 cau'", hub3.indexOf("(đủ câu)") >= 0 && hub3.indexOf("tổng 80/80 câu") >= 0);
}

/* ---- C5. Nhanh rut gon van hoat dong khi ep mock thieu cau ---- */
{
  const w = loadWindow();
  setTrack(w, "zh");
  w.eval("zhMockBuild = function (hsk) { return { hsk: hsk, listen: { qs: [], n: 10, segments: [{ title: 'Nghe A' }] }, read: { qs: [], n: 10, passages: [{ title: 'Đọc A' }] }, write: { qs: [], n: 0 }, total: 20 }; };");
  w.eval("openLesson({ type: 'zhMock', hsk: 2 })");
  const hub = appTxt(w);
  check("C5.1 mock thieu cau -> hub hien 'BAN RUT GON'", hub.indexOf("BẢN RÚT GỌN") >= 0, hub.slice(0, 220));
  check("C5.2 mock thieu cau -> cau chung 'de HSK that nhieu cau hon.'", hub.indexOf("đề HSK thật nhiều câu hơn.") >= 0);
  check("C5.3 mock thieu cau -> khong co manh HSK4 cu", hub.indexOf("HSK4 có") < 0 && hub.indexOf("92/100") < 0);
  check("C5.4 mock thieu cau -> footer dong hien so that 20/60", hub.indexOf("tổng 20/60 câu") >= 0);
}

/* ---- C6. Hai check cu (A11 / B3f) van PASS tren ban sao da sua ---- */
{
  const w = loadWindow();
  const hub = openMockHub(w, 4);
  check("C6.1 A11-style: hub HSK4 du 100 cau (SUA 18/12 v306: nhan HSK 3.0->he 6 cap cu HSK 2.0, nhu C2.1/C2.2)", hub.indexOf("Thi thử HSK4 (hệ 6 cấp cũ — HSK 2.0) (đủ câu)") >= 0 && hub.indexOf("✓ Đủ câu theo hệ 6 cấp cũ (HSK 2.0)") >= 0 && hub.indexOf("Nghe 45/45") >= 0 && hub.indexOf("Viết 15/15") >= 0 && hub.indexOf("tổng 100/100 câu") >= 0);
  check("C6.2 B3f-style: hub HSK4 co 100/100 + Nghe 45/45 + nut bat dau", hub.includes("100/100") && hub.includes("Nghe 45/45") && hub.includes("Bắt đầu thi thử"));
}

console.log("\n== KET QUA: PASS " + pass + " / FAIL " + fail + " ==");
if (fail > 0) { console.log("FAILURES: " + failures.join(" | ")); process.exitCode = 1; }
