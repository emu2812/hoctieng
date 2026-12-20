/* Probe GỠ GAME — nối game mới vào tab Giải trí (hub wiring) (VIẾT LẠI 04/11 sau lệnh Bùi 21:51 'bỏ hết các game giải trí đi').
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_hub_wiring.js
   Kiểm tra dạng VẮNG MẶT: game không còn mở được từ web (không tab,
   không thẻ, không lọc, không script, không dispatch, không chế độ thế
   giới); file .js game vẫn nằm trên đĩa nhưng index.html không nạp nó;
   nội dung học còn nguyên. Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(DIR + "/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  let evalOk = true, evalErr = "";
  try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n")); }
  catch (e) { evalOk = false; evalErr = e.message; }
  check("app nạp được mà không cần file game (eval inline sạch)", evalOk, evalErr);
  check("render vẫn là hàm sau khi nạp", typeof w.render === "function");
  return w;
}
const w = loadWindow();
const d = w.document;
const tabs = [...d.querySelectorAll("#appSidebarNav .home-navbtn")].map(t => t.dataset.tab);
check("không còn tab Giải trí trong nav", !tabs.includes("entertainment") && !htmlSrc.includes('data-tab="entertainment"'));
check("nav còn đủ 8 tab học (không Giải trí, không Lộ trình cá nhân — SUA v304 S1: mypath gộp vào roadmap) (v113 G1: Tro choi kind tab + them tab Huong dan; SUA v267: thu tu Bui chot 20:24 27/11)", tabs.join(",") === "home,roadmap,practice,review,native,games,mine,guide", tabs.join(","));
check("không còn hàm viewEntertainment", !htmlSrc.includes("viewEntertainment"));
check("không còn lưới game #entGameGrid", !htmlSrc.includes("entGameGrid") && !d.querySelector("#entGameGrid"));
check("không còn hàng lọc #entFilterRow / [data-entfilter]", !htmlSrc.includes("entFilterRow") && !htmlSrc.includes("data-entfilter"));
check("không còn CSS thẻ game .ent-card/.ent-img/.ent-grid", !htmlSrc.includes(".ent-card") && !htmlSrc.includes(".ent-img") && !htmlSrc.includes(".ent-grid"));
check("không còn nút Thoát game #gameWorldExit / chế độ game-world", !htmlSrc.includes("gameWorldExit") && !htmlSrc.includes("game-world") && !htmlSrc.includes("GAME_WORLD_TYPES") && !htmlSrc.includes("isGameWorldLesson"));
check("không còn dây nối game data-gamebtn", !htmlSrc.includes("data-gamebtn"));
check("v71: đúng 1 mục Trò chơi ở sidebar (HOME_NAV_MAP trỏ games), game cũ vẫn vắng (v113 G1: them nut #homeGamesGo o Xem them trang chu, khong tinh vao sidebar)", (htmlSrc.match(/label: "🎮 Trò chơi", target: "games"/g) || []).length === 1 && htmlSrc.includes('target: "games"') && !htmlSrc.includes('target: "entertainment"') && !htmlSrc.includes("data-gamebtn"));
check("không còn nút ôn-game zhReviewGameBtn / nút tab entGoTabBtn / entVideoGo", !htmlSrc.includes("zhReviewGameBtn") && !htmlSrc.includes("entGoTabBtn") && !htmlSrc.includes("entVideoGo"));
check("không còn engine arcade renderArcadeLesson / hàm thưởng gameSummaryHTML", !htmlSrc.includes("renderArcadeLesson") && !htmlSrc.includes("gameSummaryHTML"));
check("không còn thẻ script game nào (5 file game + town3d)", !/src="(word_adventure|language_quest|coop_room|runner3d|type_shooter|town3d)\.js"/.test(htmlSrc));
check("nội dung học còn nguyên: khối video Luyện tập", htmlSrc.includes("entVideoBlock"));
check("nội dung học còn nguyên: chơi thử u7trial", htmlSrc.includes("u7trialHome"));
check("nội dung học còn nguyên: nút gia sư trong header", htmlSrc.includes("tutorFloatBtn"));
check("nội dung học còn nguyên: workspace", htmlSrc.includes("workspace-open"));
check("không còn thẻ hub game nào (data-gametype)", !htmlSrc.includes("data-gametype"));
check("không còn tên 5 game + Phố 3D trong index.html", !htmlSrc.includes("Biệt đội") && !htmlSrc.includes("Thành phố Ngôn Ngữ") && !htmlSrc.includes("Phòng CO-OP") && !htmlSrc.includes("Chạy 3D") && !htmlSrc.includes("Bắn từ rơi") && !htmlSrc.includes("Phố 3D"));
check("không còn dây nối hub: nút CHƠI NGAY / ent-play", !htmlSrc.includes("ent-play"));

console.log("\nTỔNG GỠ GAME — HUB WIRING: " + pass + " PASS / " + fail + " FAIL");
if (fail) { console.log("Failures: " + failures.join(", ")); process.exit(1); }
