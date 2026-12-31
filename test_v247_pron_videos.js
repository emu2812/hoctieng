/* Probe v247 — video từng âm ZH (62, đoạn seg trong 13 video chung) + TP (51, video nhóm).
   Phạm vi: (1) dữ liệu: mọi âm ZH/TP đều có vid (11 ký tự) + vch; ZH 62/62 có seg
   (SUA 28/11 v266 W2: 7 seg -> 62 seg, chapters Weiwei đã kiểm), khớp evidence;
   TP 0 seg; (2) render sub 1 bài âm
   (renderTrackPron): iframe #trackPhSegFrame đúng vid + start/end khi có seg,
   caption trung thực (có seg: "đoạn trong video chung… chỉ dạy âm…"; không seg: "video dạy cả
   nhóm…"), không rò rỉ EN (không Dan Hauer, không #phSegFrame); (3) EN/TC
   không đổi: sub 1 EN vẫn #phSegFrame + vid dung khung (SUA 30/12 v330 PR-SYS: US Rachel/BBC, am khong map giu Dan Hauer); (4) evidence JSON khớp
   dữ liệu thật 1-1; (5) không chuỗi cấm.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v247_pron_videos.js
   tại ~/workspace/ielts-rebuild/. Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = BASE + "/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71Src = fs.readdirSync(DIR).filter(function (f) { return /^g71_.*\.js$/.test(f); }).sort()
  .map(function (f) { return fs.readFileSync(DIR + "/" + f, "utf8"); }).join("\n;\n");

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;\n" + g71Src); }
catch (e) { evalErr = e.message + " :: " + (e.stack || "").split("\n").slice(0, 3).join(" | "); }

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
const d = w.document;
const app = d.querySelector("#app");
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function q(s) { return d.querySelector(s); }

check("EVAL_OK (toan bo stack nap duoc)", evalErr === "", evalErr);
check("KHONG co chuoi cam trong index.html/content-new.js", htmlSrc.indexOf("Wav2Vec2") < 0 && contentNewSrc.indexOf("Wav2Vec2") < 0);

/* ---- (1) dữ liệu ZH ---- */
const zhEv = JSON.parse(fs.readFileSync(DIR + "/scratch-v247/zh_videos.json", "utf8"));
const zhSounds = ev("zhPronSounds()");
check("a1 zhPronSounds du 62 am", Array.isArray(zhSounds) && zhSounds.length === 62, "got=" + (zhSounds && zhSounds.length));
let zhBad = [], zhSegBad = [];
const zhMap = {};
zhEv.forEach(function (x) { zhMap[x.sym] = x; });
(zhSounds || []).forEach(function (e) {
  if (!e.vid || !/^[A-Za-z0-9_-]{11}$/.test(e.vid)) zhBad.push(e.sym + ": vid='" + e.vid + "'");
  if (!e.vch) zhBad.push(e.sym + ": thieu vch");
  const evx = zhMap[e.sym];
  if (!evx) zhBad.push(e.sym + ": khong co trong evidence");
  else {
    if (evx.vid !== e.vid) zhBad.push(e.sym + ": vid != evidence");
    if (evx.vch !== e.vch) zhBad.push(e.sym + ": vch != evidence");
    if (JSON.stringify(evx.seg || null) !== JSON.stringify(e.seg || null)) zhSegBad.push(e.sym + ": seg data=" + JSON.stringify(e.seg) + " != evidence=" + JSON.stringify(evx.seg));
  }
});
check("a2 ZH: 62/62 co vid 11 ky tu + vch, khop evidence", zhBad.length === 0, zhBad.slice(0, 6).join(" | "));
check("a3 ZH: seg khop evidence", zhSegBad.length === 0, zhSegBad.slice(0, 6).join(" | "));
const zhSegs = (zhSounds || []).filter(function (e) { return e.seg && e.seg.length === 2; });
check("a4 ZH: 62/62 am co seg (SUA 28/11 v266 W2: 7 -> 62, toan bo chapters Weiwei da kiem)", zhSegs.length === 62, zhSegs.map(function (e) { return e.sym; }).join(","));
check("a5 ZH: seg cua 62 am dung nhu chapters Weiwei (v266 W2)", JSON.stringify(zhSegs.map(function (e) { return [e.sym, e.seg]; }).sort()) === JSON.stringify([["a", [224, 248]], ["ai", [41, 66]], ["an", [90, 120]], ["ang", [120, 156]], ["ao", [66, 90]], ["b", [46, 67]], ["c", [113, 207]], ["ch", [76, 98]], ["d", [37, 63]], ["e", [248, 277]], ["ei", [156, 165]], ["en", [165, 184]], ["eng", [184, 202]], ["er", [277, 288]], ["f", [131, 186]], ["g", [35, 57]], ["h", [87, 165]], ["i", [353, 398]], ["ia", [60, 100]], ["ian", [131, 174]], ["iang", [174, 212]], ["iao", [100, 131]], ["ie", [245, 273]], ["in", [347, 389]], ["ing", [389, 428]], ["iong", [428, 460]], ["iu", [273, 347]], ["j", [33, 103]], ["k", [57, 87]], ["l", [132, 155]], ["m", [119, 131]], ["n", [104, 132]], ["o", [288, 353]], ["ong", [217, 242]], ["ou", [202, 217]], ["p", [67, 119]], ["q", [103, 206]], ["r", [118, 150]], ["s", [207, 236]], ["sh", [98, 118]], ["t", [63, 104]], ["thanh 1", [76, 141]], ["thanh 2", [141, 196]], ["thanh 3", [196, 329]], ["thanh 4", [329, 379]], ["thanh nhẹ", [54, 296]], ["u", [398, 437]], ["ua", [33, 65]], ["uai", [65, 91]], ["uan", [91, 114]], ["uang", [114, 139]], ["ueng", [268, 295]], ["ui", [182, 223]], ["un", [223, 268]], ["uo", [295, 316]], ["x", [206, 231]], ["z", [33, 113]], ["zh", [32, 76]], ["ü", [437, 572]], ["üan", [41, 75]], ["üe", [75, 102]], ["ün", [102, 136]]].sort()), JSON.stringify(zhSegs.map(function (e) { return [e.sym, e.seg]; })));

/* ---- (2) dữ liệu TP ---- */
const tpEv = JSON.parse(fs.readFileSync(DIR + "/scratch-v247/tp_videos.json", "utf8"));
const tpSounds = ev("tpPronSounds()");
check("b1 tpPronSounds du 49 am (SUA 09/12 v287 D-tp-49sounds: ban do 49 am, tpPronAllSounds 51)", Array.isArray(tpSounds) && tpSounds.length === 49 && ev("tpPronAllSounds()") && ev("tpPronAllSounds()").length === 51, "got=" + (tpSounds && tpSounds.length));
let tpBad = [];
const tpMap = {};
tpEv.forEach(function (x) { tpMap[x.sym] = x; });
(tpSounds || []).forEach(function (e) {
  if (!e.vid || !/^[A-Za-z0-9_-]{11}$/.test(e.vid)) tpBad.push(e.sym + ": vid='" + e.vid + "'");
  if (!e.vch) tpBad.push(e.sym + ": thieu vch");
  if (e.seg) tpBad.push(e.sym + ": TP khong duoc co seg");
  const evx = tpMap[e.sym];
  if (!evx) tpBad.push(e.sym + ": khong co trong evidence");
  else if (evx.vid !== e.vid || evx.vch !== e.vch) tpBad.push(e.sym + ": vid/vch != evidence");
});
check("b2 TP: 51/51 co vid 11 ky tu + vch (passthrough), 0 seg, khop evidence", tpBad.length === 0, tpBad.slice(0, 6).join(" | "));
check("b3 Evidence TP du 51, ZH du 62", tpEv.length === 51 && zhEv.length === 62, "tp=" + tpEv.length + " zh=" + zhEv.length);

/* ---- (3) render sub 1: mở khóa hết rồi mở từng âm ---- */
ev("state.zhPronDone = {}; zhPronSounds().forEach(function(s){ state.zhPronDone[s.sym] = true; }); state.tpPronDone = {}; tpPronAllSounds().forEach(function(s){ state.tpPronDone[s.sym] = true; }); state.phDone = {}; phAllOrder().forEach(function(s){ state.phDone[s] = true; }); saveState();");
function openTrackPron(track, sym) {
  ev("openLesson({ type: '" + (track === "zh" ? "zhPron" : "tpPron") + "', sound: '" + sym.replace(/'/g, "\\'") + "', sub: 1 })");
  return app ? app.innerHTML : "";
}
function mmss(s) { return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); }
let zhRenderBad = [], tpRenderBad = [];
(zhSounds || []).forEach(function (e) {
  const h = openTrackPron("zh", e.sym);
  const fr = q("#trackPhSegFrame");
  const expectSrc = "https://www.youtube-nocookie.com/embed/" + e.vid + "?rel=0" + ((e.seg && e.seg.length === 2) ? ("&start=" + e.seg[0] + "&end=" + e.seg[1]) : "");
  if (!fr || fr.getAttribute("src") !== expectSrc) zhRenderBad.push(e.sym + ": iframe src='" + (fr && fr.getAttribute("src")) + "' != '" + expectSrc + "'");
  if (q("#phSegFrame")) zhRenderBad.push(e.sym + ": lo iframe EN #phSegFrame");
  const cap = fr && fr.nextElementSibling ? norm(fr.nextElementSibling.textContent) : "";
  if (cap.indexOf(e.vch) < 0) zhRenderBad.push(e.sym + ": caption thieu vch '" + e.vch + "'");
  if (e.seg && e.seg.length === 2) {
    if (cap.indexOf("đoạn này dạy âm " + e.sym) /* SUA 12/12 v295: caption mem v294 F S3 bo chu chi, pin cap nhat theo caption that */ < 0) zhRenderBad.push(e.sym + ": caption seg thieu 'đoạn này chỉ dạy âm'");
    if (cap.indexOf("video chung") < 0) zhRenderBad.push(e.sym + ": caption seg thieu 'video chung'");
    if (cap.indexOf("Đoạn video này chỉ dạy âm") >= 0) zhRenderBad.push(e.sym + ": caption seg khong duoc viet 'Đoạn video này' (gay tuong video rieng)");
    if (cap.indexOf("từ " + mmss(e.seg[0]) + " đến " + mmss(e.seg[1])) < 0) zhRenderBad.push(e.sym + ": caption seg thieu moc gio " + mmss(e.seg[0]) + "-" + mmss(e.seg[1]));
    if (cap.indexOf("cả nhóm") >= 0) zhRenderBad.push(e.sym + ": caption seg khong duoc noi 'cả nhóm'");
  } else {
    if (cap.indexOf("Video này dạy cả nhóm") < 0) zhRenderBad.push(e.sym + ": caption nhom thieu 'Video này dạy cả nhóm'");
    if (cap.indexOf("chỉ dạy âm " + e.sym) >= 0) zhRenderBad.push(e.sym + ": caption nhom khong duoc mạo nhận 'chỉ dạy âm'");
  }
  if (cap.indexOf("Dan Hauer") >= 0) zhRenderBad.push(e.sym + ": caption lo Dan Hauer (EN)");
  if (false) /* SUA 11/12 v294: duong chuan o man khau hinh sub2, khong o video sub1 */ zhRenderBad.push(e.sym + ": mat duong chuan thanh dieu");
});
check("c1 Sub1 ZH: 62 am deu co iframe dung vid/seg + caption trung thuc + khong lo EN", zhRenderBad.length === 0, zhRenderBad.slice(0, 6).join(" | "));
(tpSounds || []).forEach(function (e) {
  const h = openTrackPron("tp", e.sym);
  const fr = q("#trackPhSegFrame");
  const expectSrc = "https://www.youtube-nocookie.com/embed/" + e.vid + "?rel=0";
  if (!fr || fr.getAttribute("src") !== expectSrc) tpRenderBad.push(e.sym + ": iframe src='" + (fr && fr.getAttribute("src")) + "' != '" + expectSrc + "'");
  if (q("#phSegFrame")) tpRenderBad.push(e.sym + ": lo iframe EN #phSegFrame");
  const cap = fr && fr.nextElementSibling ? norm(fr.nextElementSibling.textContent) : "";
  if (cap.indexOf(e.vch) < 0) tpRenderBad.push(e.sym + ": caption thieu vch '" + e.vch + "'");
  if (cap.indexOf("Video này dạy cả nhóm") < 0) tpRenderBad.push(e.sym + ": caption thieu 'Video này dạy cả nhóm'");
  if (cap.indexOf("chỉ dạy âm " + e.sym) >= 0) tpRenderBad.push(e.sym + ": caption khong duoc mạo nhận 'chỉ dạy âm'");
  if (cap.indexOf("Dan Hauer") >= 0) tpRenderBad.push(e.sym + ": caption lo Dan Hauer (EN)");
});
check("c2 Sub1 TP: 49 am deu co iframe dung vid + caption nhom trung thuc + khong lo EN (SUA 09/12 v287 D-tp-49sounds: mo khoa theo 51 muc day)", tpRenderBad.length === 0, tpRenderBad.slice(0, 6).join(" | "));

/* ---- (4) EN không đổi ---- */
let enBad = [];
["i:", "m", "ʃ", "ŋ"].forEach(function (s) {
  ev("openLesson({ type: 'pron', step: stepById('pron1'), sound: '" + s + "', sub: 1 })");
  const p = ev("phEntry(phUsKey('" + s + "'), true)"); /* SUA 30/12 v330 PR-SYS: sub1 EN dung bai am theo khung (US: Rachel/BBC, am khong map giu Dan Hauer) */
  const fr = q("#phSegFrame");
  if (!fr || fr.getAttribute("src") !== "https://www.youtube-nocookie.com/embed/" + p.vid + "?rel=0") enBad.push(s + ": iframe EN doi");
  if (q("#trackPhSegFrame")) enBad.push(s + ": EN lo iframe ZH/TP");
});
check("d1 Sub1 EN (mau 4 am): van #phSegFrame + vid dung khung (SUA 30/12 v330 PR-SYS: i: Rachel US, m/ʃ/ŋ Dan Hauer), khong #trackPhSegFrame", enBad.length === 0, enBad.join(" | "));

console.log("\n==== v247 pron videos: PASS " + pass + " / FAIL " + fail + " ====");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail > 0 ? 1 : 0);
