/* test_p0_new_content_gate.js — P0-6: 2 cột viết/video + cổng "nội dung mới phải qua lưới".
   Quyết Linh 12:51 (đính chính 13:03) 19/12: chỉ tính ĐỦ khi có chữ viết — video có rồi
   không tính là đủ. Điểm bắt buộc (mandatory) mà written=false/partial là THIẾU.
   Điểm phụ/bổ sung (mandatory=false: giải trí/tư liệu) chỉ có trong video thì được.
   Dữ liệu: p0_coverage.json (điểm dạy → {written, video, mandatory}) + p0_video_baseline.json
   (92 khóa VIDEO_NEW tính tới live v307, đo runtime 19/12).
   TRẠNG THÁI DỰ KIẾN trên cây v307: FAIL — 12 điểm mandatory written=false + 3 điểm
   written=partial (chờ Đợt A bổ sung viết). Các FAIL này là EXPECTED cho tới khi Đợt A xong.
   Chạy: cd ~/workspace/ielts-rebuild && NODE_PATH=... node test_p0_new_content_gate.js
   Fixture: P0_COVERAGE_FIXTURE=all-written (mọi mandatory written=true trong bộ nhớ → PASS);
   P0_COVERAGE_FIXTURE=new-key (thêm khóa VIDEO_NEW giả không có bản ghi phủ → FAIL). */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const FIXTURE = process.env.P0_COVERAGE_FIXTURE || "";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : String(extra).slice(0, 600)); } else { console.log("PASS:", name); } }

let coverage, baseline;
try { coverage = JSON.parse(fs.readFileSync(path.join(DIR, "p0_coverage.json"), "utf8")); } catch (e) { console.log("LOAD FAIL p0_coverage.json:", e.message); process.exit(1); }
try { baseline = JSON.parse(fs.readFileSync(path.join(DIR, "p0_video_baseline.json"), "utf8")); } catch (e) { console.log("LOAD FAIL p0_video_baseline.json:", e.message); process.exit(1); }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }

let currentKeys = [];
try { currentKeys = Object.values(w.VIDEO_NEW).map(v => v.key).sort(); } catch (e) { console.log("VIDEO_NEW READ FAIL:", e.message); }
const points = coverage.points || {};

if (FIXTURE === "all-written") {
  Object.keys(points).forEach(k => { if (points[k].mandatory === true) points[k].written = true; });
  console.log("FIXTURE all-written: mọi mandatory written=true trong bộ nhớ (không đổi file đĩa)");
}
if (FIXTURE === "new-key") {
  currentKeys.push("zz-test-new-video");
  console.log("FIXTURE new-key: thêm khóa VIDEO_NEW giả 'zz-test-new-video' không có bản ghi phủ");
}

check("coverage: file có version + 95 điểm (SUA 19/12 v308: 92->94 do +tp-w12/tp-w18 video mới A5; version 1->2; SUA 26/12 v319: 94->95 do +tc-w17 video mới oEmzTPz4wfQ; version 2->3)", coverage.version === 3 && Object.keys(points).length === 95,
  "version=" + coverage.version + " points=" + Object.keys(points).length);
check("coverage: mọi khóa baseline đều có bản ghi phủ", baseline.keys.every(k => points[k]),
  "thiếu: " + baseline.keys.filter(k => !points[k]).join(","));
const missingWritten = Object.keys(points).filter(k => points[k].mandatory === true && points[k].written !== true);
check("coverage: mọi điểm bắt buộc đều có chữ viết đầy đủ (written=true)", missingWritten.length === 0,
  "thiếu viết=" + missingWritten.length + " | " + missingWritten.slice(0, 15).map(k => k + "(" + points[k].written + ")").join(", "));
const partials = Object.keys(points).filter(k => points[k].mandatory === true && points[k].written === "partial");
check("coverage: không điểm bắt buộc nào chỉ viết một phần", partials.length === 0,
  "partial=" + partials.length + " | " + partials.join(", "));
const uncovered = currentKeys.filter(k => !points[k] || points[k].status === "removed");
check("coverage: mọi khóa VIDEO_NEW hiện tại đều có bản ghi phủ", uncovered.length === 0,
  "không có bản ghi: " + uncovered.slice(0, 10).join(", "));
const removedUnrecorded = baseline.keys.filter(k => currentKeys.indexOf(k) < 0 && !(points[k] && points[k].status === "removed"));
check("coverage: khóa baseline biến mất phải có bản ghi gỡ (status=removed)", removedUnrecorded.length === 0,
  "biến mất không ghi: " + removedUnrecorded.slice(0, 10).join(", "));
const nonMandatoryVideoOnly = Object.keys(points).filter(k => points[k].mandatory === false && points[k].written === false);
check("coverage: điểm phụ chỉ có video được chấp nhận (không tính thiếu)", nonMandatoryVideoOnly.length === 27,
  "non-mandatory video-only=" + nonMandatoryVideoOnly.length + " (kỳ vọng 27: 26 giaitri + 1 tulieu)");

console.log("TONG " + total + " PASS " + (total - fails) + " FAIL " + fails);
process.exit(fails ? 1 : 0);
