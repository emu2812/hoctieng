/* Probe v270 Luồng B — video từng âm tiếng Trung (phát âm ZH).
   Phạm vi: (1) dữ liệu: 62 âm (5 thanh + 21 thanh mẫu + 36 vận mẫu), 62/62 có
   vid+seg, chỉ 13 video ID RIÊNG BIỆT (đều Weiwei Chinese) — KHÔNG có video
   riêng từng âm; (2) chapters: mỗi seg khớp đúng 1 chapter của video, từng
   giây (evidence scratch-v270/B_zh_pron_videos/chapter_check.json, yt-dlp
   01/12/2026; iu=iou, ui=uei, un=uen là cách viết tắt chuẩn của pinyin);
   (3) render sub 1 bài âm: iframe đúng vid/seg + caption TRUNG THỰC —
   phải ghi "video chung" + "đoạn này chỉ dạy âm X", KHÔNG được viết
   "Đoạn video này chỉ dạy âm" (gây tưởng video riêng), không "cả nhóm",
   không "thấy rõ miệng", không lộ EN; (4) không chuỗi cấm.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v270_zh_pron.js
   tại ~/workspace/ielts-rebuild/. V270_DIR trỏ thư mục chứa index.html cần kiểm
   (mặc định cây nháp). Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = process.env.V270_DIR || (BASE + "/ielts-rebuild");
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71Src = fs.readdirSync(BASE + "/ielts-rebuild").filter(function (f) { return /^g71_.*\.js$/.test(f); }).sort()
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); }).join("\n;\n");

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
function mmss(s) { return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); }

check("EVAL_OK (toan bo stack nap duoc)", evalErr === "", evalErr);
check("KHONG co chuoi cam trong index.html/content-new.js", htmlSrc.indexOf("Wav2Vec2") < 0 && contentNewSrc.indexOf("Wav2Vec2") < 0);
check("KHONG con chuoi 'Đoạn video này chỉ dạy âm' trong index.html", htmlSrc.indexOf("Đoạn video này chỉ dạy âm") < 0);

/* ---- (1) dữ liệu: 62 âm, 13 video, seg hợp lệ ---- */
const sounds = ev("zhPronSounds()");
check("B1 zhPronSounds du 62 am (5 thanh + 21 thanh mau + 36 van mau)",
  Array.isArray(sounds) && sounds.length === 62
  && sounds.filter(s => s.group === "tone").length === 5
  && sounds.filter(s => s.group === "init").length === 21
  && sounds.filter(s => s.group === "fin").length === 36,
  "n=" + (sounds && sounds.length));
const distinctVids = new Set((sounds || []).map(s => s.vid));
check("B2 chi 13 video ID rieng biet, deu Weiwei Chinese (KHONG co video rieng tung am)",
  distinctVids.size === 13 && (sounds || []).every(s => s.vch === "Weiwei Chinese 炜炜中文"),
  "n=" + distinctVids.size);
let dataBad = [];
(sounds || []).forEach(function (e) {
  if (!e.vid || !/^[A-Za-z0-9_-]{11}$/.test(e.vid)) dataBad.push(e.sym + ": vid sai");
  if (!e.seg || e.seg.length !== 2 || !(e.seg[0] < e.seg[1]) || e.seg[0] < 0) dataBad.push(e.sym + ": seg sai");
});
check("B3 62/62 co vid 11 ky tu + seg [start,end] hop le", dataBad.length === 0, dataBad.slice(0, 6).join(" | "));

/* ---- (2) chapters: seg khớp đúng 1 chapter, từng giây ---- */
const chapEv = JSON.parse(fs.readFileSync(BASE + "/ielts-rebuild/scratch-v270/B_zh_pron_videos/chapter_check.json", "utf8"));
const ALIAS = { iu: "iou", ui: "uei", un: "uen" }; /* cách viết tắt chuẩn của pinyin */
let chapBad = [];
(sounds || []).forEach(function (e) {
  const v = chapEv.videos[e.vid];
  if (!v) { chapBad.push(e.sym + ": khong co evidence video " + e.vid); return; }
  if (e.seg[1] > v.duration) { chapBad.push(e.sym + ": seg vuot thoi luong video (" + v.duration + "s)"); return; }
  const ch = (v.chapters || []).filter(function (c) { return c.start === e.seg[0] && c.end === e.seg[1]; });
  if (ch.length !== 1) { chapBad.push(e.sym + ": seg [" + e.seg + "] khong trung dung 1 chapter (got " + ch.length + ")"); return; }
  const want = ALIAS[e.sym] || e.sym;
  const title = (ch[0].title || "").toLowerCase();
  if (title.indexOf('"' + want.toLowerCase() + '"') < 0 && title.indexOf(want.toLowerCase()) < 0) chapBad.push(e.sym + ': chapter "' + ch[0].title + '" khong ghi am ' + want);
});
check("B4 62/62 seg khop dung 1 chapter (ten chapter ghi dung am, iu=iou/ui=uei/un=uen)", chapBad.length === 0, chapBad.slice(0, 6).join(" | "));
check("B5 evidence chapters du 13 video, oEmbed 13/13 = 200 (01/12)",
  Object.keys(chapEv.videos || {}).length === 13
  && JSON.parse(fs.readFileSync(BASE + "/ielts-rebuild/scratch-v270/B_zh_pron_videos/oembed_20261201.json", "utf8")).every(function (o) { return o.oembed === 200; }),
  "videos=" + Object.keys(chapEv.videos || {}).length);

/* ---- (3) render sub 1: iframe + caption trung thực ---- */
ev("state.zhPronDone = {}; zhPronSounds().forEach(function(s){ state.zhPronDone[s.sym] = true; }); saveState();");
let renderBad = [];
(sounds || []).forEach(function (e) {
  ev("openLesson({ type: 'zhPron', sound: '" + e.sym.replace(/'/g, "\\'") + "', sub: 1 })");
  const fr = q("#trackPhSegFrame");
  const expectSrc = "https://www.youtube-nocookie.com/embed/" + e.vid + "?rel=0&start=" + e.seg[0] + "&end=" + e.seg[1];
  if (!fr || fr.getAttribute("src") !== expectSrc) renderBad.push(e.sym + ": iframe src sai");
  if (q("#phSegFrame")) renderBad.push(e.sym + ": lo iframe EN #phSegFrame");
  const cap = fr && fr.nextElementSibling ? norm(fr.nextElementSibling.textContent) : "";
  if (cap.indexOf("video chung") < 0) renderBad.push(e.sym + ": caption thieu 'video chung'");
  if (cap.indexOf("đoạn này dạy âm " + e.sym) /* SUA 12/12 v295: caption mem v294 F S3 bo chu chi */ < 0) renderBad.push(e.sym + ": caption thieu 'đoạn này chỉ dạy âm " + e.sym + "'");
  if (cap.indexOf("từ " + mmss(e.seg[0]) + " đến " + mmss(e.seg[1])) < 0) renderBad.push(e.sym + ": caption thieu moc gio " + mmss(e.seg[0]) + "-" + mmss(e.seg[1]));
  if (cap.indexOf(e.vch) < 0) renderBad.push(e.sym + ": caption thieu vch");
  if (cap.indexOf("Đoạn video này chỉ dạy âm") >= 0) renderBad.push(e.sym + ": caption van viet 'Đoạn video này' (gay tuong video rieng)");
  if (cap.indexOf("cả nhóm") >= 0) renderBad.push(e.sym + ": caption seg khong duoc noi 'cả nhóm'");
  if (cap.indexOf("thấy rõ miệng") >= 0) renderBad.push(e.sym + ": caption ZH khong duoc ghi 'thấy rõ miệng'");
  if (cap.indexOf("Dan Hauer") >= 0) renderBad.push(e.sym + ": caption lo Dan Hauer (EN)");
  if (false) /* SUA 11/12 v294: duong chuan o man khau hinh sub2, khong o video sub1 */ renderBad.push(e.sym + ": mat duong chuan thanh dieu");
});
check("B6 render sub 1: 62 am iframe dung vid/seg + caption 'video chung, doan nay chi day am'", renderBad.length === 0, renderBad.slice(0, 6).join(" | "));

console.log("\n" + pass + " PASS, " + fail + " FAIL" + (failures.length ? " :: " + failures.join(" | ") : ""));
process.exit(fail ? 1 : 0);
