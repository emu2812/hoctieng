/* Probe dot bo sung video v95 (06/11/2026, Chặng 5 — phần video):
   - So sánh registry VIDEO_NEW nháp với baseline v94 (~/workspace/backup-v95-pre/content-new.js):
     mỗi track >= 10 video MỚI (đúng kế hoạch: 6 dạy + 4 giải trí/track, tổng 40 video mới);
   - Video mới không có ID cấm / ID đã loại, không trùng kho cũ (GRAMMAR_VIDEOS, ZH_WRITE_VIDEOS, embed cũ);
   - Video dạy mới đều có nhãn tiếng Việt (lang chứa "tiếng Việt" — "Dạy bằng tiếng Việt" hoặc "Song ngữ Việt–Trung");
   - Video giải trí mới đều ghi rõ "chỉ xem, chưa có bài tập" (chưa có phụ đề thật — không bịa phụ đề);
   - Video giải trí chưa có phụ đề tiếng Việt (tp-e9) ghi rõ "chỉ xem cho vui" trong note;
   - sw.js đã bump cache ielts-cache-v113.
   Kiểm chứng oEmbed (HTTP 200) + xem thumbnail bằng mắt đã làm ngoài probe, bằng chứng tại
   ~/workspace/v95-evidence/ (oembed/*.json, sheet1–4.jpg). Probe này KHÔNG xem được video từ đầu tới cuối.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_video_topup_v95.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const backupNewSrc = fs.readFileSync(BASE + "/backup-v95-pre/content-new.js", "utf8");
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return w;
}
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); }
}

/* ---- Baseline v94: chỉ trích mảng VIDEO_NEW từ file backup, không eval toàn file ---- */
function extractVideoNew(src) {
  const m = src.match(/var VIDEO_NEW = \[([\s\S]*?)\n\];/);
  if (!m) throw new Error("không tìm thấy VIDEO_NEW trong file");
  return eval("[" + m[1] + "]");
}
const oldVN = extractVideoNew(backupNewSrc);
const w0 = loadWindow();
const VN = w0.eval("VIDEO_NEW");

check("T1 baseline v94 co dung 50 video", Array.isArray(oldVN) && oldVN.length === 50, oldVN && oldVN.length);
check("T2 registry nhap co 90 video", Array.isArray(VN) && VN.length === 90, VN && VN.length);
const oldIds = new Set(oldVN.map(function (v) { return v.id; }));
const added = VN.filter(function (v) { return !oldIds.has(v.id); });
const addedByTrack = {};
added.forEach(function (v) { addedByTrack[v.track] = (addedByTrack[v.track] || 0) + 1; });
check("T3 tong video moi = 40", added.length === 40, "co " + added.length);
check("T4 EN them dung 10 video moi", addedByTrack.en === 10, JSON.stringify(addedByTrack));
check("T5 ZH them dung 10 video moi", addedByTrack.zh === 10, JSON.stringify(addedByTrack));
check("T6 TC them dung 10 video moi", addedByTrack.tc === 10, JSON.stringify(addedByTrack));
check("T7 TP them dung 10 video moi", addedByTrack.tp === 10, JSON.stringify(addedByTrack));
["en", "zh", "tc", "tp"].forEach(function (t) {
  const day = added.filter(function (v) { return v.track === t && v.kind === "day"; }).length;
  const ent = added.filter(function (v) { return v.track === t && v.kind === "giaitri"; }).length;
  check("T8-" + t + " moi: 6 day + 4 giai tri", day === 6 && ent === 4, day + " day / " + ent + " giai tri");
});
const banned = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
check("T9 video moi khong co ID cam / ID da loai", !added.some(function (v) { return banned.indexOf(v.id) >= 0; }));
const oldStoreIds = new Set();
(function () {
  const gv = w0.eval("GRAMMAR_VIDEOS");
  Object.keys(gv).forEach(function (k) { oldStoreIds.add(gv[k].id); });
  const zw = w0.eval("ZH_WRITE_VIDEOS");
  Object.keys(zw).forEach(function (k) { if (zw[k].id) oldStoreIds.add(zw[k].id); });
  const m2 = htmlSrc.match(/youtube-nocookie\.com\/embed\/([A-Za-z0-9_-]{11})/g) || [];
  m2.forEach(function (x) { oldStoreIds.add(x.split("/embed/")[1]); });
})();
check("T10 video moi khong trung ID kho cu", !added.some(function (v) { return oldStoreIds.has(v.id); }),
  "trung: " + added.filter(function (v) { return oldStoreIds.has(v.id); }).map(function (v) { return v.id; }).join(","));
const dayNew = added.filter(function (v) { return v.kind === "day"; });
/* Nhãn tiếng Việt có 3 dạng trong registry: "Dạy bằng tiếng Việt", "Song ngữ Việt–Trung", "Dịch Hàn–Việt" — đều chứa "Việt". */
const langOk = dayNew.every(function (v) { return (v.lang || "").indexOf("Việt") >= 0; });
check("T11 video day moi deu co nhan tieng Viet (lang: Day bang tieng Viet / Song ngu Viet–Trung / Dich Han–Viet)", langOk,
  "thieu: " + dayNew.filter(function (v) { return (v.lang || "").indexOf("Việt") < 0; }).map(function (v) { return v.key; }).join(","));
const noteOk = dayNew.every(function (v) { return v.note && v.note.length > 10; });
check("T12 video day moi deu co ghi chu mo ta noi dung day", noteOk);
const entNew = added.filter(function (v) { return v.kind === "giaitri"; });
/* v113 B-P3: dong "chi xem, chua co bai tap" khong lap lai duoi tung video
   nua — chi giu 1 nhan chung o dau khoi Video moi (videoNewBlockHTML). */
const entStatusOk = entNew.length > 0 && htmlSrc.indexOf("Video giải trí chưa có phụ đề thật thì chỉ xem — bài tập chỉ mở khi có phụ đề thật.") >= 0;
check("T13 video giai tri moi deu ghi ro chi xem chua co bai tap (nhan chung dau khoi Video moi, v113 B-P3)", entStatusOk);
const noSub = entNew.filter(function (v) { return (v.lang || "").indexOf("chưa có phụ đề tiếng Việt") >= 0; });
check("T14 video giai tri chua co phu de Viet ghi ro chi xem cho vui trong note",
  noSub.length === 1 && noSub[0].key === "tp-e9" && (noSub[0].note || "").indexOf("chỉ xem cho vui") >= 0,
  "tim thay: " + noSub.map(function (v) { return v.key; }).join(","));
check("T15 sw.js da bump cache ielts-cache-v113", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v113"') >= 0);

console.log("==== KET QUA: PASS " + pass + " / FAIL " + fail + " ====");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
