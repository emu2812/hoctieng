/* Probe dot bo sung video v95 (06/11/2026, Chặng 5 — phần video):
   - So sánh registry VIDEO_NEW nháp với baseline v94 (~/workspace/backup-v95-pre/content-new.js):
     mỗi track >= 10 video MỚI (đúng kế hoạch: 6 dạy + 4 giải trí/track, tổng 40 video mới);
   - Video mới không có ID cấm / ID đã loại, không trùng kho cũ (GRAMMAR_VIDEOS, ZH_WRITE_VIDEOS, embed cũ);
   - Video dạy mới đều có nhãn tiếng Việt (lang chứa "tiếng Việt" — "Dạy bằng tiếng Việt" hoặc "Song ngữ Việt–Trung");
   - Video giải trí mới đều ghi rõ "chỉ xem, chưa có bài tập" (chưa có phụ đề thật — không bịa phụ đề);
   - Video giải trí chưa có phụ đề tiếng Việt (tp-e9) ghi rõ "chỉ xem cho vui" trong note;
   - sw.js đã bump cache ielts-cache-v168.
   Kiểm chứng oEmbed (HTTP 200) + xem thumbnail bằng mắt đã làm ngoài probe, bằng chứng tại
   ~/workspace/v95-evidence/ (oembed/*.json, sheet1–4.jpg). Probe này KHÔNG xem được video từ đầu tới cuối.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_video_topup_v95.js */
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const backupNewSrc = fs.readFileSync(resolveBackupPath(BASE + "/luu-tru-web-cu/backup-v95-pre/content-new.js"), "utf8");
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
check("T2 registry nhap co 95 video (SUA 19/12 v308 Dot A: 92->94 do khoi phuc tp-w12/tp-w18; SUA 10/12 v290 W2 DU-C-09: 93->92 do xoa en-e1 video chet oEmbed 404; SUA 28/11 v266 W2: 93 - zh-e7 private da go; SUA 01/12 v271: 92->93, tp-w10/tp-w12/tp-w17/tp-w18 thay bang tp-w10a/b/c + tp-w17a/b; SUA 25/12: 94->95 do +tc-w17)", Array.isArray(VN) && VN.length === 95, VN && VN.length);
/* SUA 29/11 v266 W6: diff theo KEY — W4 thay ID 8 video tc-w3..w10 (cung key, video moi) thi khong phai video moi; diff theo ID dem thua 8. */
const oldIds = new Set(oldVN.map(function (v) { return v.key; }));
const added = VN.filter(function (v) { return !oldIds.has(v.key); });
const addedByTrack = {};
added.forEach(function (v) { addedByTrack[v.track] = (addedByTrack[v.track] || 0) + 1; });
check("T3 tong video moi = 46 (SUA 19/12 v308 Dot A: 44->45 do +tp-w18 moi so baseline (tp-w12 da co trong baseline v94); SUA 10/12 v290 W2 DU-C-09: 45->44 do xoa en-e1 video chet oEmbed 404; SUA 28/11 v266 W2: 43 - zh-e7 private da go; SUA 01/12 v271: 42->45 = -tp-w17/-tp-w18 (khong con trong registry, da tung la video moi so baseline) +tp-w10a/b/c +tp-w17a/b; SUA 25/12: 45->46 do +tc-w17)", added.length === 46, "co " + added.length);
check("T4 EN them dung 9 video moi (SUA 10/12 v290 W2 DU-C-09: 10->9 do xoa en-e1 video chet oEmbed 404)", addedByTrack.en === 9, JSON.stringify(addedByTrack));
check("T5 ZH them dung 10 video moi (SUA 28/11 v266 W2: 11 - zh-e7 private da go)", addedByTrack.zh === 10, JSON.stringify(addedByTrack));
check("T6 TC them dung 12 video moi (v139: +tc-e5; SUA 25/12: 11->12 do +tc-w17)", addedByTrack.tc === 12, JSON.stringify(addedByTrack));
check("T7 TP them dung 15 video moi (v139: +tp-e10; SUA 19/12 v308 Dot A: 14->15 do +tp-w18; SUA 01/12 v271: 11->14 = -tp-w17/-tp-w18 +tp-w10a/b/c +tp-w17a/b)", addedByTrack.tp === 15, JSON.stringify(addedByTrack));
["en", "zh", "tc", "tp"].forEach(function (t) {
  const day = added.filter(function (v) { return v.track === t && v.kind === "day"; }).length;
  const ent = added.filter(function (v) { return v.track === t && v.kind === "giaitri"; }).length;
  var expEnt = (t === "tc" || t === "tp") ? 5 : (t === "en" ? 3 : 4); /* SUA 10/12 v290 W2 DU-C-09: EN giai tri moi 4->3 do xoa en-e1 video chet oEmbed 404; v126: ZH +zh-e10 giai tri; v139: TC +tc-e5, TP +tp-e10 giai tri; SUA 28/11 v266 W2: ZH 5 -> 4 (zh-e7 private da go) */
  var expDay = (t === "tp") ? 10 : (t === "tc") ? 7 : 6; /* SUA 01/12 v271: TP day moi 6->9 = -tp-w17/-tp-w18 +tp-w10a/b/c +tp-w17a/b; SUA 19/12 v308 Dot A: TP day moi 9->10 do +tp-w18; SUA 25/12: TC day moi 6->7 do +tc-w17 */
  check("T8-" + t + " moi: " + expDay + " day + " + expEnt + " giai tri", day === expDay && ent === expEnt, day + " day / " + ent + " giai tri");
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
/* SUA 19/12 v308 Dot A A1a: tc-w11 (qVp_YiFzxTA) trong `added` duoc tai dung lam GRAMMAR_VIDEOS tcStrategy:2 — trung ID co chu y, khong tinh la trung kho cu; T10b ghim dung ID nay. SUA 20/12: tc-w11 doi sang 0KlC00h5x98 (video cu chet/private, Linh chon video meo Tieng Anh Moi Ngay thay). SUA 25/12: tc-w11 doi sang tJfFUEiBT8w (0KlC00h5x98 noi dung khong kiem duoc; Linh lay ca 2 video IIG, tc-w17 moi = oEmzTPz4wfQ). */
const T10_REUSED = new Set(["tJfFUEiBT8w"]);
check("T10 video moi khong trung ID kho cu (SUA 19/12 v308 Dot A A1a: tru ID tJfFUEiBT8w tai dung lam tcStrategy:2)", !added.some(function (v) { return oldStoreIds.has(v.id) && !T10_REUSED.has(v.id); }),
  "trung: " + added.filter(function (v) { return oldStoreIds.has(v.id) && !T10_REUSED.has(v.id); }).map(function (v) { return v.id; }).join(","));
check("T10b ID tai dung tJfFUEiBT8w dung la tc-w11 = tcStrategy:2 (SUA 19/12 v308 Dot A A1a)", (function () { var e = VN.filter(function (v) { return v.key === "tc-w11"; })[0]; var g = w0.eval("GRAMMAR_VIDEOS")["tcStrategy:2"]; return e && g && e.id === "tJfFUEiBT8w" && g.id === "tJfFUEiBT8w"; })());
const dayNew = added.filter(function (v) { return v.kind === "day"; });
/* Nhãn tiếng Việt có 3 dạng trong registry: "Dạy bằng tiếng Việt", "Song ngữ Việt–Trung", "Dịch Hàn–Việt" — đều chứa "Việt". */
const langOk = dayNew.every(function (v) { return (v.lang || "").indexOf("Việt") >= 0; });
check("T11 video day moi deu co nhan tieng Viet (lang: Day bang tieng Viet / Song ngu Viet–Trung / Dich Han–Viet)", langOk,
  "thieu: " + dayNew.filter(function (v) { return (v.lang || "").indexOf("Việt") < 0; }).map(function (v) { return v.key; }).join(","));
const noteOk = dayNew.every(function (v) { return v.note && v.note.length > 10; });
check("T12 video day moi deu co ghi chu mo ta noi dung day", noteOk);
const entNew = added.filter(function (v) { return v.kind === "giaitri"; });
/* v113 B-P3: dong "chi xem, chua co bai tap" khong lap lai duoi tung video
   nua — chi giu 1 nhan chung o dau khoi giai tri (SUA 29/11 v267 WB T3: nhan
   doi sang dau khoi G5 #videoNewEnt, cau moi "Video giải trí — xem cho vui;
   bài tập chỉ mở khi video có phụ đề thật hoặc đủ tư liệu gốc để ra bài."
   (SUA 01/12 v270 theo quyet parent: tc-e5 co bai tap tu 5 cau mo ta kenh,
   khong phai phu de that; zh-e10/tp-e10 co phu de that). */
const entStatusOk = entNew.length > 0 && htmlSrc.indexOf("Video giải trí — xem cho vui; bài tập chỉ mở khi video có phụ đề thật hoặc đủ tư liệu gốc để ra bài.") >= 0;
check("T13 video giai tri moi deu ghi ro chi xem chua co bai tap (nhan chung dau khoi giai tri G5, v113 B-P3; SUA 29/11 v267 WB T3)", entStatusOk);
const noSub = entNew.filter(function (v) { return (v.lang || "").indexOf("chưa có phụ đề tiếng Việt") >= 0; });
check("T14 khong con video giai tri nao ghi chua co phu de Viet (tp-e9 da co Vietsub that, lang da sua) — neu co thi phai ghi ro chi xem cho vui trong note",
  noSub.length === 0,
  "tim thay: " + noSub.map(function (v) { return v.key; }).join(",") + " (can 0)");
check("T15 sw.js da bump cache ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);

console.log("==== KET QUA: PASS " + pass + " / FAIL " + fail + " ====");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);