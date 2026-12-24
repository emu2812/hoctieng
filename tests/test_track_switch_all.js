/* Probe (CHI DOC): hotfix 7 — hang chon track hien o MOI man chinh, khong chi Bat dau.
   - Goc loi: syncAppFrame chi cho #topTrackBar hien khi curTab === "home"; trackSwitchHTML()
     tra "" nen khong con duong doi track nao khac; thanh ben khong co nut doi track.
   - Sua: bo dieu kien curTab === "home" khoi __ttbShow (van an khi: bai hoc, landing,
     intro, khoi phuc). trackSwitchHTML() giu "" (mot nguon duy nhat, khong trung 2 hang).
   Nap index.html + config/content/content-new/g71 cua cay dang kiem
   (tren GA: stage /tmp/hoctieng-stage qua symlink /home/hatch/workspace/ielts-rebuild).
   + config/content/content-new/g71 cua nhap (hotfix 6 khong doi cac file nay).
   Khong sua file nhap; chi doc + danh gia. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace/ielts-rebuild";

const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const g71Src = fs.readFileSync(BASE + "/g71_common.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm; while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

function makeDom(width, height) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.innerWidth = width; w.innerHeight = height;
  w.Element.prototype.scrollIntoView = function () {};
  w.fetch = () => Promise.reject(new Error("no network in probe"));
  w.Audio = function () { this.src = ""; this.play = () => Promise.resolve(); this.pause = function () {}; this.removeAttribute = function () {}; };
  if (!w.matchMedia) w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {} });
  return w;
}

const R = [];
function log(name, ok, detail) { R.push((ok ? "PASS" : "FAIL") + " | " + name + " | " + (detail || "")); }
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

const EXPECTED = [
  ["en", "Tiếng Anh · IELTS"],
  ["zh", "Tiếng Trung · HSK"],
  ["tc", "TOEIC"],
  ["tp", "Tiếng Hàn · TOPIK"],
  ["t5", "Lớp IELTS 0–3"]
];

function barInfo(w) {
  const bar = w.document.getElementById("topTrackBar");
  if (!bar) return { exists: false };
  const sw = w.document.getElementById("sbTrackSwitch");
  const btns = sw ? Array.from(sw.querySelectorAll("[data-track-switch]")) : [];
  const on = btns.filter(b => b.classList.contains("on")).map(b => b.dataset.trackSwitch);
  return {
    exists: true,
    display: bar.style.display,
    visible: bar.style.display !== "none",
    inTopBar: !!sw && sw.parentNode === bar,
    count: btns.length,
    labels: btns.map(b => (b.dataset.trackSwitch + "=" + (b.textContent || "").trim())),
    on: on
  };
}

async function main() {
  // ---- May tinh (1280px) ----
  const w = makeDom(1280, 900);
  let loadErr = null;
  try {
    w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + g71Src + "\n" + inlines.join("\n") + "\n;window.CONTENT = (typeof CONTENT !== 'undefined' ? CONTENT : undefined);");
  } catch (e) { loadErr = e; }
  log("T0 load sources", !loadErr, loadErr ? String(loadErr && loadErr.stack || loadErr).slice(0, 300) : "eval OK");
  if (loadErr) { console.log(R.join("\n")); process.exitCode = 1; return; }
  await sleep(20);

  // T1: vua nap (trang thai moi, chua chon track) -> man chao -> hang track AN
  try {
    const b = barInfo(w);
    log("T1 man chao (landing, chua chon track): hang track AN", b.exists && b.visible === false, "display=" + JSON.stringify(b.display) + " visible=" + b.visible);
    log("T1b man chao: body co class landing-on", w.document.body.classList.contains("landing-on"), "class=" + String(w.document.body.className));
  } catch (e) { log("T1", false, "ERR " + (e && e.message)); }

  // Thiet lap nguoi dung da chon track (nhu Linh: dang o TOPIK)
  try { w.state.onboardingDone = true; w.state.trackChosen = true; w.state.track = "tp"; } catch (e) {}
  try { w.render(); } catch (e) { log("setup render", false, "ERR " + (e && e.message)); }
  await sleep(20);

  function goTab(tab) {
    let err = null;
    try { w.go(tab); } catch (e) { err = e; }
    return err;
  }

  // T2: man Bat dau (home) — hang track hien, du 5 nut, dung nhan, tp dang bat
  try {
    const err = goTab("home"); await sleep(20);
    const b = barInfo(w);
    log("T2 home: render khong loi", !err, err ? String(err.message) : "");
    log("T2 home: hang track HIEN", b.visible === true, "display=" + JSON.stringify(b.display));
    log("T2 home: du 5 nut dung nhan", b.count === 5 && JSON.stringify(b.labels) === JSON.stringify(EXPECTED.map(e => e[0] + "=" + e[1])), "labels=" + JSON.stringify(b.labels));
    log("T2 home: nut tp dang bat (class on)", JSON.stringify(b.on) === '["tp"]', "on=" + JSON.stringify(b.on));
    log("T2 home: chi 1 hang doi track, nam trong #topTrackBar", b.inTopBar === true && w.document.querySelectorAll("#sbTrackSwitch").length === 1, "count=" + w.document.querySelectorAll("#sbTrackSwitch").length);
  } catch (e) { log("T2", false, "ERR " + (e && e.message)); }

  // T3-T9: cac man chinh khac — hang track PHAI HIEN (day la loi chinh)
  const tabs = [
    ["roadmap", "The gioi cap do"],
    ["practice", "Luyen tap"],
    ["review", "On tap"],
    ["native", "Luyen noi voi AI"],
    ["games", "Tro choi"],
    ["mine", "Ho so cua toi"],
    ["guide", "Tro giup"],
    ["standards", "Chuan tham chieu"]
  ];
  for (const [tab, name] of tabs) {
    try {
      const err = goTab(tab); await sleep(20);
      const b = barInfo(w);
      log("T-" + tab + " (" + name + "): render khong loi", !err, err ? String(err.message) : "");
      log("T-" + tab + " (" + name + "): hang track HIEN", b.visible === true, "display=" + JSON.stringify(b.display) + " count=" + b.count);
      log("T-" + tab + " (" + name + "): du 5 nut, tp dang bat", b.count === 5 && JSON.stringify(b.on) === '["tp"]', "on=" + JSON.stringify(b.on));
    } catch (e) { log("T-" + tab, false, "ERR " + (e && e.message)); }
  }

  // T10: man Cai dat (mineSettings) — cung la man chinh, hang track hien
  try {
    let err = null;
    try { w.curTab = "mineSettings"; w.curLesson = null; w.render(); } catch (e) { err = e; }
    await sleep(20);
    const b = barInfo(w);
    log("T10 mineSettings: render khong loi", !err, err ? String(err.message) : "");
    log("T10 mineSettings: hang track HIEN", b.visible === true, "display=" + JSON.stringify(b.display));
  } catch (e) { log("T10", false, "ERR " + (e && e.message)); }

  // T11: bam nut doi track ngay o man The gioi cap do -> doi that, hang van hien, nut moi bat
  try {
    goTab("roadmap"); await sleep(20);
    const btnEn = w.document.querySelector('#sbTrackSwitch [data-track-switch="en"]');
    let clickErr = null;
    try { btnEn.click(); } catch (e) { clickErr = e; }
    await sleep(20);
    const b = barInfo(w);
    log("T11 bam nut EN o man roadmap: khong loi", !clickErr, clickErr ? String(clickErr.message) : "");
    log("T11 bam nut EN: state.track doi sang en", w.state.track === "en", "track=" + w.state.track);
    log("T11 bam nut EN: hang track VAN HIEN sau khi doi", b.visible === true, "display=" + JSON.stringify(b.display));
    log("T11 bam nut EN: nut en bat, tp tat", JSON.stringify(b.on) === '["en"]', "on=" + JSON.stringify(b.on));
    // Doi lai tp de cac case sau dung trang thai goc
    try { w.state.track = "tp"; w.saveState(); w.render(); } catch (e) {}
    await sleep(20);
  } catch (e) { log("T11", false, "ERR " + (e && e.message)); }

  // T12: mo bai hoc -> hang track AN
  try {
    let err = null;
    try { w.curLesson = { type: "vocab", id: "probe-lesson" }; w.render(); } catch (e) { err = e; }
    await sleep(20);
    const b = barInfo(w);
    log("T12 bai hoc (curLesson): hang track AN", b.visible === false, "display=" + JSON.stringify(b.display) + " renderErr=" + (err ? String(err.message).slice(0, 80) : "khong"));
    try { w.curLesson = null; w.render(); } catch (e) {}
    await sleep(20);
    const b2 = barInfo(w);
    log("T12b thoat bai hoc: hang track HIEN lai", b2.visible === true, "display=" + JSON.stringify(b2.display));
  } catch (e) { log("T12", false, "ERR " + (e && e.message)); }

  // T13: man gioi thieu (?intro=1) -> hang track AN
  try {
    let err = null;
    try { w.introForced = true; w.render(); } catch (e) { err = e; }
    await sleep(20);
    const b = barInfo(w);
    log("T13 man gioi thieu (introForced): hang track AN", b.visible === false, "display=" + JSON.stringify(b.display) + " renderErr=" + (err ? String(err.message).slice(0, 80) : "khong"));
    try { w.introForced = false; w.render(); } catch (e) {}
    await sleep(20);
    const b2 = barInfo(w);
    log("T13b thoat gioi thieu: hang track HIEN lai", b2.visible === true, "display=" + JSON.stringify(b2.display));
  } catch (e) { log("T13", false, "ERR " + (e && e.message)); }

  // T14: khong co hang doi track thu 2 (trackSwitchHTML van tra "")
  try {
    let r = null;
    try { r = w.trackSwitchHTML(); } catch (e) { r = "ERR:" + e.message; }
    log("T14 trackSwitchHTML() van tra chuoi rong (1 nguon duy nhat)", r === "", "tra ve=" + JSON.stringify(r));
    const inSidebar = w.document.querySelectorAll("#appSidebar [data-track-switch]").length;
    log("T14b thanh ben khong co nut doi track", inSidebar === 0, "count=" + inSidebar);
  } catch (e) { log("T14", false, "ERR " + (e && e.message)); }

  // ---- Dien thoai 360px ----
  const wp = makeDom(360, 800);
  let loadErrP = null;
  try {
    wp.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + g71Src + "\n" + inlines.join("\n") + "\n;window.CONTENT = (typeof CONTENT !== 'undefined' ? CONTENT : undefined);");
  } catch (e) { loadErrP = e; }
  log("P0 phone load sources", !loadErrP, loadErrP ? String(loadErrP.message) : "eval OK");
  if (!loadErrP) {
    try { wp.state.onboardingDone = true; wp.state.trackChosen = true; wp.state.track = "tp"; } catch (e) {}
    try { wp.go("roadmap"); } catch (e) { log("P1 phone render roadmap", false, "ERR " + (e && e.message)); }
    await sleep(20);
    try {
      const b = barInfo(wp);
      log("P1 phone 360px man roadmap: hang track HIEN", b.visible === true, "display=" + JSON.stringify(b.display) + " count=" + b.count);
      log("P1b phone: du 5 nut", b.count === 5, "labels=" + JSON.stringify(b.labels));
    } catch (e) { log("P1", false, "ERR " + (e && e.message)); }
    // P2: CSS dien thoai — hang nut cuon ngang, khong tran (kiem tinh tren CSS)
    try {
      const styleText = Array.from(wp.document.querySelectorAll("style")).map(s => s.textContent).join("\n");
      const m699 = styleText.match(/@media\s*\(\s*max-width:\s*699px\s*\)\s*\{([\s\S]*?)\}\s*@media|@media\s*\(\s*max-width:\s*699px\s*\)\s*\{([\s\S]*)$/);
      const phoneCss = (m699 && (m699[1] || m699[2])) || "";
      const hasScroll = /\.tracksw\s*\{[^}]*overflow-x:\s*auto/.test(styleText);
      const hasNoWrap = /\.tracksw\s+\.btn\s*\{[^}]*white-space:\s*nowrap/.test(styleText);
      const hasFlexRow = /\.tracksw\s*\{[^}]*flex-direction:\s*row/.test(styleText);
      log("P2 phone CSS: .tracksw cuon ngang (overflow-x:auto)", hasScroll, "");
      log("P2b phone CSS: nut khong ngat dong (white-space:nowrap)", hasNoWrap, "");
      log("P2c phone CSS: hang nut flex-row trong @media 699px", hasFlexRow, "");
      const topBarPos = /#topTrackBar\s*\{[^}]*position\s*:\s*(fixed|absolute|sticky)/.test(styleText);
      log("P2d #topTrackBar khong fixed/absolute/sticky (nam trong luong trang, khong che tieu de)", !topBarPos, "");
    } catch (e) { log("P2", false, "ERR " + (e && e.message)); }
  }

  const fails = R.filter(x => x.indexOf("FAIL") === 0).length;
  console.log(R.join("\n"));
  console.log("TONG " + R.length + " PASS " + (R.length - fails) + " FAIL " + fails);
  process.exitCode = fails ? 1 : 0;
}

main().catch(e => { console.log(R.join("\n")); console.log("FATAL " + (e && e.stack || e)); process.exitCode = 1; });
