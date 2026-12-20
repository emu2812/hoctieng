// Test đợt 2c — mục Giải trí (27/10/2026): thẻ game đổi thành "Giải trí"
// (2 game v58 + kỷ lục) + khu video hoạt hình song ngữ nhúng
// youtube-nocookie đã kiểm chứng từng video. Không điểm thi, không khóa,
// không quiz bắt buộc sau video, không link ra YouTube.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
const qa = (w, s) => [...w.document.querySelectorAll(s)];
const txt = (w, s) => { const el = w.document.querySelector(s); return el ? el.textContent : ""; };
const click = (w, s) => { const el = w.document.querySelector(s); if (el) el.click(); };

function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  try { var __lg = w.document.querySelector("#landGuest"); if (__lg) __lg.click(); var __le = w.document.querySelector("#landEn"); if (__le) __le.click(); } catch (e) {}
  return { w, html };
}
function toZh(w) { click(w, '[data-track-switch="zh"]'); }

// ---- EN: thẻ Giải trí ở tab Luyện tập track Anh ----
console.log("\n== EN: thẻ Giải trí track Anh ==");
{
  const { w } = loadWindow();
  w.eval("go('practice')");
  w.eval("if (typeof practiceEntFlush === 'function') practiceEntFlush();"); // SUA 04/11 dot v59: tai luoi -> flush dong bo truoc khi assert
  const card = w.document.querySelector("#u7PlayCardPractice");
  check("G1 thẻ EN còn đúng id u7PlayCardPractice", !!card);
  check("G2 tiêu đề EN đã đổi thành Giải trí, không còn chữ Trò chơi (SUA 01/11 dot noi-dung-giai-tri: thẻ thành section luôn mở, tiêu đề ở h3)", !!card && card.querySelector("h3") && card.querySelector("h3").textContent.includes("Giải trí") && !card.querySelector("h3").textContent.includes("Trò chơi"));
  check("G3 2 game + nút Chơi thử ngay (SUA 04/11 dot v58: chi flipmatch + wordfall, go het game cu + link ngoai)", !!card && qa(w, "#u7PlayCardPractice [data-gamebtn]").length === 2 && !!q(w, '#u7PlayCardPractice [data-gamebtn="flipmatch"]') && !!q(w, '#u7PlayCardPractice [data-gamebtn="wordfall"]') && !!w.document.querySelector("#u7PlayNowPractice"));
  const frames = qa(w, "#u7PlayCardPractice iframe");
  const srcs = frames.map(f => f.getAttribute("src") || "");
  check("G4 đủ 13 video EN nhúng youtube-nocookie + rel=0 (SUA 04/11 dot v54: 6 cũ + 7 mới Renna/NKSN)", frames.length === 13 && srcs.every(s => s.startsWith("https://www.youtube-nocookie.com/embed/") && s.includes("rel=0")), srcs.join(" | "));
  // Đợt video 28/10: 3 video EN cũ (chỉ tiếng Anh) thay bằng 3 video song ngữ đã kiểm chứng.
  check("G5 đúng 6 ID EN đã duyệt (3 cũ + We Bare Bears / 101 Dalmatians Nhat Ky Song Ngu / VOA Break the News)", ["OAyact0jkUU", "hUuC9GoaELI", "qbh8QKSCsxg", "36nVxmF08FQ", "hsrkrBJwSoQ", "BKNJxpdNAtY"].every(id => srcs.some(s => s.includes(id))));
  check("G6 mỗi video EN có từ/cụm tự soạn + ghi rõ không điểm/khóa/quiz (SUA 04/11 dot v54: 13 video)", !!card && (card.textContent.match(/Học từ video này/g) || []).length === 13 && card.textContent.includes("không tính điểm thi") && card.textContent.includes("không khóa") && card.textContent.includes("không có quiz bắt buộc"));
  check("G7 khu video EN không có link ra YouTube", !!card && ![...card.querySelectorAll("a")].some(a => (a.getAttribute("href") || "").includes("youtube.com")));
  check("G8 không dùng ID cấm trong thẻ EN", !!card && !["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"].some(id => card.innerHTML.includes(id)));
}

// ---- ZH: thẻ Giải trí ở tab Luyện tập track Trung ----
console.log("\n== ZH: thẻ Giải trí track Trung ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("go('practice')");
  w.eval("if (typeof practiceEntFlush === 'function') practiceEntFlush();"); // SUA 04/11 dot v59: tai luoi -> flush dong bo truoc khi assert
  const card = w.document.querySelector("#zhGameCardPractice");
  check("H1 thẻ ZH còn đúng id zhGameCardPractice", !!card);
  check("H2 tiêu đề ZH đã đổi thành Giải trí, không còn chữ Trò chơi (SUA 01/11 dot noi-dung-giai-tri: thẻ thành section luôn mở, tiêu đề ở h3)", !!card && card.querySelector("h3") && card.querySelector("h3").textContent.includes("Giải trí") && !card.querySelector("h3").textContent.includes("Trò chơi"));
  check("H3 2 game track Trung (SUA 04/11 dot v58: chi flipmatch + wordfall)", !!card && qa(w, "#zhGameCardPractice [data-gamebtn]").length === 2 && !!q(w, '#zhGameCardPractice [data-gamebtn="flipmatch"]') && !!q(w, '#zhGameCardPractice [data-gamebtn="wordfall"]'));
  const frames = qa(w, "#zhGameCardPractice iframe");
  const srcs = frames.map(f => f.getAttribute("src") || "");
  check("H4 đủ 5 video ZH nhúng youtube-nocookie + rel=0 (SUA 01/11 dot noi-dung-giai-tri: 4 cũ + Tây Du Ký 1986 tập 1)", frames.length === 5 && srcs.every(s => s.startsWith("https://www.youtube-nocookie.com/embed/") && s.includes("rel=0")), srcs.join(" | "));
  // Đợt video 28/10: 4 video ZH cũ (chỉ tiếng Trung) thay bằng 4 video song ngữ đã kiểm chứng.
  check("H5 đúng 5 ID ZH đã duyệt (4 cũ + Tây Du Ký 1986 tập 1)", ["uKj-EGFpiWE", "jt4C4cQ7BeI", "DEJV45iuYx8", "NBrKtkq4Z2g", "ATNVFYOLVPg"].every(id => srcs.some(s => s.includes(id))));
  check("H6 mỗi video ZH có từ/cụm tự soạn + ghi rõ không điểm/khóa/quiz", !!card && (card.textContent.match(/Học từ video này/g) || []).length === 5 && card.textContent.includes("không tính điểm thi") && card.textContent.includes("không khóa") && card.textContent.includes("không có quiz bắt buộc"));
  check("H7 khu video ZH không có link ra YouTube", !!card && ![...card.querySelectorAll("a")].some(a => (a.getAttribute("href") || "").includes("youtube.com")));
  // Đợt video 28/10: ghi chú mới theo 4 video song ngữ (chữ Hán + pinyin + nghĩa Việt).
  check("H8 video ZH kèm pinyin/nghĩa cho từ Hán", !!card && card.textContent.includes("妖怪") && card.textContent.includes("房子") && card.textContent.includes("yāoguài"));
}

console.log("\nTỔNG GIẢI TRÍ: " + (total - fails) + " PASS / " + fails + " FAIL");
process.exit(fails ? 1 : 0);
