// test_v266_zh_video.js — SOI Sóng 2 (ZH-video) bản v266 — chỉ đo, không sửa nội dung.
// Z1: 62 âm ZH đều có đoạn video riêng đã kiểm chứng (chapters Weiwei, yt-dlp
//   client android 28/11/2026): 13 video Weiwei dạy bằng tiếng Việt, 62/62 có seg,
//   caption seg trung thực, KHÔNG ghi "thấy rõ miệng" (video Weiwei là slide +
//   sơ đồ khẩu hình, không có giáo viên hiện hình — đã kiểm bằng mắt qua frame).
// Z6: PRON_DIAG_SETS.zh đủ 12 mẫu (audit nhìn nhầm hàm zhPronPoolFor); 2 mẫu biến
//   điệu nay đích thẳng bước Pinyin (zhPh idx 4/5) thay vì mở bản đồ chung.
// Z9: nhãn video ZH khớp metadata thật (oEmbed + yt-dlp dump-json 28/11/2026):
//   3 tên kênh sửa đúng (zh-w2 EZHAN TIẾNG TRUNG, zh-w6 Mini88, zh-w7 Tiếng Trung
//   Vương Hải); zh-e4 Vietsub+pinyin; zh-e3/zh-e9 ghi "cần đối chiếu" (zh-e8
//   ĐÃ XÁC MINH lồng tiếng Việt qua phụ đề tự động — SUA 01/12 v269, bo "cần
//   đối chiếu", xem VERIFY_B_REPORT.md §5);
//   2 video chết đã gỡ/thay (uKj-EGFpiWE Tây Du 90 bị uploader gỡ → PVVF3G3ugNQ;
//   Tk1guiftytM zh-e7 private → gỡ khỏi VIDEO_NEW, 93→92 video).
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v266_zh_video.js
// tại ~/workspace/ielts-rebuild/
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = BASE + "/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8"); // NHAP
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(DIR + "/" + f, "utf8")).join("\n");
const swSrc = fs.readFileSync(DIR + "/sw.js", "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : String(extra).slice(0, 400)); } else { console.log("PASS:", name); } }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
let loadErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;"); console.log("LOAD OK"); }
catch (e) { loadErr = e.message; console.log("LOAD FAIL:", e.message); }
check("LOAD OK", loadErr === "", loadErr);
const ev = (x) => { try { return w.eval(x); } catch (e) { return undefined; } };
const C = ev("window.__C");
const norm = s => String(s || "").replace(/\s+/g, " ").trim();
const mmss = s => Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);

// ---------- 0. Cache v267 + không chuỗi cấm ----------
check("C0 sw.js CACHE_VERSION = ielts-cache-v333, 0 lần v268; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('CACHE_VERSION = "ielts-cache-v359"') && (swSrc.match(/ielts-cache-v304/g) || []).length === 0 && (swSrc.match(/ielts-cache-v359/g) || []).length === 1);
check("C0b không chuỗi cấm Wav2Vec2", htmlSrc.indexOf("Wav2Vec2") < 0 && contentNewSrc.indexOf("Wav2Vec2") < 0);

// ---------- Z1: dữ liệu 62 âm ----------
const evJson = JSON.parse(fs.readFileSync(DIR + "/scratch-v266/zh_videos_v266.json", "utf8"));
const evMap = {}; evJson.forEach(x => { evMap[x.sym] = x; });
const sounds = ev("zhPronSounds()") || [];
check("Z1 62 âm, đúng thứ tự nhóm (5 tone + 21 init + 36 fin)", sounds.length === 62
  && sounds.filter(s => s.group === "tone").length === 5
  && sounds.filter(s => s.group === "init").length === 21
  && sounds.filter(s => s.group === "fin").length === 36,
  "n=" + sounds.length);
const expSyms = ["b", "p", "m", "f", "d", "t", "n", "l", "g", "k", "h", "j", "q", "x", "zh", "ch", "sh", "r", "z", "c", "s", "a", "o", "e", "i", "u", "ü", "ai", "ei", "ao", "ou", "an", "en", "ang", "eng", "ia", "ie", "üe", "iao", "iu", "ian", "in", "iang", "ing", "iong", "ua", "uo", "uai", "ui", "uan", "üan", "un", "ün", "uang", "ueng", "er", "ong", "thanh 1", "thanh 2", "thanh 3", "thanh 4", "thanh nhẹ"];
check("Z1 đủ 62 sym chuẩn, không thêm/bớt, không đổi thứ tự dạy", JSON.stringify(sounds.map(s => s.sym)) === JSON.stringify(expSyms),
  "diff=" + sounds.map(s => s.sym).filter((s, i) => s !== expSyms[i]).join(","));
let z1bad = [];
sounds.forEach(e => {
  const x = evMap[e.sym];
  if (!x) { z1bad.push(e.sym + ": thiếu evidence"); return; }
  if (!/^[A-Za-z0-9_-]{11}$/.test(e.vid || "")) z1bad.push(e.sym + ": vid sai");
  if (e.vid !== x.vid) z1bad.push(e.sym + ": vid != evidence");
  if (e.vch !== x.vch || e.vch !== "Weiwei Chinese 炜炜中文") z1bad.push(e.sym + ": vch != Weiwei");
  if (!e.seg || e.seg.length !== 2 || !(e.seg[0] < e.seg[1])) z1bad.push(e.sym + ": thiếu seg hợp lệ");
  else if (JSON.stringify(e.seg) !== JSON.stringify(x.seg)) z1bad.push(e.sym + ": seg != evidence");
  else if (e.seg[1] > x.dur) z1bad.push(e.sym + ": seg vượt thời lượng video");
});
check("Z1 62/62 vid + vch Weiwei + seg khớp evidence (chapters đã kiểm)", z1bad.length === 0, z1bad.slice(0, 6).join(" | "));
check("Z1 13 video Weiwei khác nhau (không đạt 62 video riêng — không tồn tại sau khi tìm hết Anfa + ytsearch; dùng chung video + seg đã kiểm chứng theo brief)", new Set(sounds.map(s => s.vid)).size === 13, "n=" + new Set(sounds.map(s => s.vid)).size);
check("Z1 62/62 có seg (cũ chỉ 7)", sounds.filter(s => s.seg && s.seg.length === 2).length === 62, "n=" + sounds.filter(s => s.seg && s.seg.length === 2).length);
check("Z1 không còn video Anfa cũ trong dữ liệu phát âm ZH", !sounds.some(s => (s.vch || "").indexOf("Anfa") >= 0) && ["nHIFhBC3jDc", "ij0STnxAffo", "SxFKhmDYKpA"].every(id => !sounds.some(s => s.vid === id)));
check("Z1 evidence đủ 62 mục", evJson.length === 62);

// ---------- Z1: render sub 1 ----------
ev("state.zhPronDone = {}; zhPronSounds().forEach(function(s){ state.zhPronDone[s.sym] = true; }); saveState();");
const app = w.document.querySelector("#app");
const q = s => w.document.querySelector(s);
let renderBad = [];
sounds.forEach(e => {
  ev("openLesson({ type: 'zhPron', sound: '" + e.sym.replace(/'/g, "\\'") + "', sub: 1 })");
  const fr = q("#trackPhSegFrame");
  const expectSrc = "https://www.youtube-nocookie.com/embed/" + e.vid + "?rel=0&start=" + e.seg[0] + "&end=" + e.seg[1];
  if (!fr || fr.getAttribute("src") !== expectSrc) renderBad.push(e.sym + ": iframe src sai");
  const cap = fr && fr.nextElementSibling ? norm(fr.nextElementSibling.textContent) : "";
  if (cap.indexOf("đoạn này dạy âm " + e.sym) /* SUA 12/12 v295: caption mem v294 F S3 bo chu chi, pin cap nhat theo caption that */ < 0) renderBad.push(e.sym + ": caption thiếu 'chỉ dạy âm'");
  if (cap.indexOf("video chung") < 0) renderBad.push(e.sym + ": caption thiếu 'video chung'");
  if (cap.indexOf("Đoạn video này chỉ dạy âm") >= 0) renderBad.push(e.sym + ": caption không được viết 'Đoạn video này' (gây tưởng video riêng)");
  if (cap.indexOf("từ " + mmss(e.seg[0]) + " đến " + mmss(e.seg[1])) < 0) renderBad.push(e.sym + ": caption thiếu mốc giờ");
  if (cap.indexOf(e.vch) < 0) renderBad.push(e.sym + ": caption thiếu vch");
  if (cap.indexOf("cả nhóm") >= 0) renderBad.push(e.sym + ": caption seg không được nói 'cả nhóm'");
  if (cap.indexOf("thấy rõ miệng") >= 0) renderBad.push(e.sym + ": caption ZH không được ghi 'thấy rõ miệng' (Weiwei không có giáo viên hiện hình)");
  if (cap.indexOf("Dan Hauer") >= 0) renderBad.push(e.sym + ": caption lộ Dan Hauer (EN)");
  if (q("#phSegFrame")) renderBad.push(e.sym + ": lộ iframe EN #phSegFrame");
});
check("Z1 render sub 1: 62 âm đều iframe đúng vid/seg + caption trung thực", renderBad.length === 0, renderBad.slice(0, 6).join(" | "));

// ---------- Z6: chẩn đoán 12 mẫu ----------
const diag = ev("PRON_DIAG_SETS.zh") || [];
check("Z6 PRON_DIAG_SETS.zh đủ 12 mẫu (audit nhìn nhầm zhPronPoolFor)", diag.length === 12, "n=" + diag.length);
let diagBad = [];
diag.forEach(d => {
  const t = d.target || {};
  if (t.kind === "zhPron") { if (!ev("zhPronEntry('" + String(t.sym).replace(/'/g, "\\'") + "')")) diagBad.push(d.sym + ": target zhPron không có trong bản đồ âm"); }
  else if (t.kind === "zhPh") { const steps = ev("ZH_PH_STEPS") || []; if (!(t.idx >= 0 && t.idx < steps.length)) diagBad.push(d.sym + ": target zhPh idx ngoài khoảng"); }
  else diagBad.push(d.sym + ": target kind lạ " + t.kind);
});
check("Z6 12/12 target chẩn đoán đều trỏ được (âm trong bản đồ hoặc bước Pinyin)", diagBad.length === 0, diagBad.join(" | "));
check("Z6 2 mẫu biến điệu đích thẳng bước Pinyin (3+3→idx 4, 不→idx 5)", JSON.stringify(diag.filter(d => String(d.sym).indexOf("biến điệu") === 0).map(d => d.target)) === JSON.stringify([{ kind: "zhPh", idx: 4 }, { kind: "zhPh", idx: 5 }]),
  JSON.stringify(diag.filter(d => String(d.sym).indexOf("biến điệu") === 0).map(d => d.target)));
check("Z6 zhPhStepForSym ánh xạ đúng (3+3→4, 不→5)", ev("zhPhStepForSym('biến điệu 3+3')") === 4 && ev("zhPhStepForSym('biến điệu 不')") === 5);
ev("openLesson({ type: 'zhPron' })");
check("Z6 thẻ chẩn đoán hiển thị đúng '12 mẫu đọc to'", (app.innerHTML || "").indexOf("12 mẫu đọc to") >= 0);

// ---------- Z9: nhãn video ZH ----------
const VN = ev("VIDEO_NEW") || [];
check("Z9 VIDEO_NEW 95 video; SUA 19/12 v308 A5: 92->94 (+tp-w12, tp-w18 moi) (SUA 10/12 v290 W2 DU-C-09: 93->92 do xoa en-e1 video chet oEmbed 404; 93 − zh-e7 private đã gỡ; SUA 01/12 v271: 92->93, tp-w10/tp-w12/tp-w17/tp-w18 thay bang tp-w10a/b/c + tp-w17a/b; SUA 26/12 v319: 94->95 do thêm tc-w17 (oEmzTPz4wfQ, IIG, cấu trúc đề thi TOEIC); tp-w3 vẫn 1 mục, nay có 2 video con (3H4xg_0nPQ4 + VL5KW1WO0uM))", VN.length === 95, "n=" + VN.length);
check("Z9 ZH còn 23 video (14 day + 8 giaitri + 1 tulieu) (SUA 09/12 v287 F-D B18: zh-e1 kind giaitri -> tulieu)", VN.filter(v => v.track === "zh").length === 23
  && VN.filter(v => v.track === "zh" && v.kind === "day").length === 14
  && VN.filter(v => v.track === "zh" && v.kind === "giaitri").length === 8
  && VN.filter(v => v.track === "zh" && v.kind === "tulieu").length === 1,
  "zh=" + VN.filter(v => v.track === "zh").length);
const byKey = k => VN.filter(v => v.key === k)[0] || {};
check("Z9 zh-e7 đã gỡ (video private)", !VN.some(v => v.key === "zh-e7") && !VN.some(v => v.id === "Tk1guiftytM"));
check("Z9 không còn ID video chết (uKj Tây Du 90 bị gỡ, Tk1 private)", !htmlSrc.includes("uKj-EGFpiWE") && !contentNewSrc.includes("Tk1guiftytM") && !htmlSrc.includes("Tk1guiftytM"));
check("Z9 video thay Tây Du Ký là PVVF3G3ugNQ (đã kiểm bằng mắt: chữ cứng + pinyin + Vietsub)", htmlSrc.includes("PVVF3G3ugNQ") && (byKey("zh-e10").id === "5IgodoE6WUk"));
check("Z9 zh-w2 kênh đúng EZHAN TIẾNG TRUNG", byKey("zh-w2").channel === "EZHAN TIẾNG TRUNG", byKey("zh-w2").channel);
check("Z9 zh-w6 kênh đúng Mini88 - 迷你爸爸", byKey("zh-w6").channel === "Mini88 - 迷你爸爸", byKey("zh-w6").channel);
check("Z9 zh-w7 kênh đúng Tiếng Trung Vương Hải", byKey("zh-w7").channel === "Tiếng Trung Vương Hải", byKey("zh-w7").channel);
check("Z9 zh-e4 nhãn đúng Vietsub + pinyin (tiêu đề thật)", byKey("zh-e4").lang === "Tiếng Trung + Vietsub + pinyin", byKey("zh-e4").lang);
check("Z9 zh-e3 ghi rõ cần đối chiếu ngôn ngữ phụ đề", (byKey("zh-e3").lang || "").indexOf("cần đối chiếu") >= 0, byKey("zh-e3").lang);
check("Z9 zh-e8 lồng tiếng Việt ĐÃ XÁC MINH qua phụ đề tự động (SUA 01/12 v269 verify B: bo 'cần đối chiếu'; zh-e9 van 'cần đối chiếu')", (byKey("zh-e8").lang || "").indexOf("lồng tiếng Việt") >= 0 && (byKey("zh-e8").lang || "").indexOf("cần đối chiếu") < 0, byKey("zh-e8").lang);
check("Z9 zh-e9 van ghi rõ lồng tiếng Việt cần đối chiếu (NGHI NGO, bot-check, chua xac minh)", (byKey("zh-e9").lang || "").indexOf("cần đối chiếu") >= 0, byKey("zh-e9").lang);
check("Z9 zh-e2 giữ nhãn pinyin + bản dịch (mô tả xác nhận)", byKey("zh-e2").lang === "Tiếng Trung + pinyin + bản dịch", byKey("zh-e2").lang);
check("Z9 zh-e10 giữ nguyên (Better in Chinese, phụ đề Hán + pinyin đã xác minh qua mô tả)", byKey("zh-e10").id === "5IgodoE6WUk" && (byKey("zh-e10").lang || "").indexOf("pinyin") >= 0);
check("Z9 Peppa [Vietsub + Pinyin] còn nguyên trong khối cứng", htmlSrc.includes("DEJV45iuYx8") && htmlSrc.includes("Peppa Pig: Bữa trưa [Vietsub + Pinyin]"));
check("Z9 video day ZH đều giữ nhãn tiếng Việt", VN.filter(v => v.track === "zh" && v.kind === "day").every(v => (v.lang || "").indexOf("Việt") >= 0));

console.log("\n=== test_v266_zh_video: " + total + " checks, " + fails + " FAIL ===");
process.exit(fails ? 1 : 0);
