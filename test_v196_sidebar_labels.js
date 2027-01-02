/* Probe v196: đổi tên 9 mục menu bên (Bùi chốt 15/11) — Học→Bắt đầu,
   Bản đồ→Thế giới cấp độ, Giao tiếp bản địa→Hội thoại AI, Lộ trình riêng→
   Lộ trình cá nhân, Của tôi→Hồ sơ của tôi, Hướng dẫn→Trợ giúp; Luyện tập/
   Ôn tập/Trò chơi giữ nguyên. Chỉ đổi text hiển thị, không đổi id/class/
   hàm/đường điều hướng/icon/thứ tự. Bản đồ âm + Hồ sơ học của tôi giữ nguyên.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v196_sidebar_labels.js */
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const crypto = require("crypto");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const path = require("path");
const DIR = BASE + "/ielts-rebuild";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const contentNewBak = fs.readFileSync(resolveBackupPath(BASE + "/luu-tru-web-cu/backup-v197-pre/content-new.js"), "utf8"); /* v197: baseline doi sang live v196 (backup-v197-pre); v197 chi append 4 khoi patch vao cuoi content-new.js */
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function ev(w, expr) { return w.eval(expr); }
function txt(w, sel) { const el = q(w, sel); return el ? (el.textContent || "") : ""; }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n") + "\nwindow.__CONTENT=(typeof CONTENT!=='undefined'?CONTENT:null);window.__ZH=(typeof ZH_GRAMMAR!=='undefined'?ZH_GRAMMAR:null);window.__TC=(typeof TC_GRAMMAR!=='undefined'?TC_GRAMMAR:null);window.__TP=(typeof TP_GRAMMAR!=='undefined'?TP_GRAMMAR:null);"); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 4 file g71 nạp được (eval sạch)", evalOk, evalErr);
if (!evalOk) { console.log("==== v196 sidebar labels: PASS " + pass + " / FAIL " + fail + " ===="); process.exit(1); }

try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
try { var __sk183 = w.document.querySelector("#onbSkip"); if (__sk183) __sk183.click(); } catch (e) {}
w.eval("state.track = 'en'; state.trackChosen = true; saveState();");

check("sw.js CACHE_VERSION đã lên ielts-cache-v333 (SUA 20/11 v226: bump cache v225 -> v226); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);
check("không còn chuỗi cấm (QT-09)", (htmlSrc + contentNewSrc + swSrc).indexOf("Wav" + "2Vec2") < 0);

/* ---- 1. HOME_NAV_MAP: 9 nhãn mới đúng thứ tự, target/kind không đổi ---- */
/* SUA v267 TRIAGE-B: thu tu menu theo lenh Bui chot 20:24 27/11 (Hoi thoai AI truoc
   Tro choi; Lo trinh ca nhan thu 2) — pin cu theo thu tu v113 (Tro choi truoc
   Hoi thoai AI) da lech; HOME_NAV_MAP + thanh ben hien tai dung thu tu moi. */
const WANT_LABELS = ["Bắt đầu", "Thế giới cấp độ", "Luyện tập", "Ôn tập", "Luyện nói với AI", "Trò chơi", "Hồ sơ của tôi", "Trợ giúp"]; // SUA v304 S1: bo tab Lo trinh ca nhan, gop vao roadmap
const WANT_TARGETS = ["home", "roadmap", "practice", "review", "native", "games", "mine", "guide"]; // SUA v304 S1: bo mypath
const navMap = ev(w, "HOME_NAV_MAP");
check("HOME_NAV_MAP đủ 8 mục (SUA v304 S1: bo mypath)", navMap && navMap.length === 8, "n=" + (navMap && navMap.length));
check("HOME_NAV_MAP nhãn mới đúng thứ tự",
  navMap && navMap.map(function (e) { return (e.label || "").replace(/^[^\u00C0-\u1EF9A-Za-z]+/, "").trim(); }).join("|") === WANT_LABELS.join("|"),
  navMap && navMap.map(function (e) { return e.label; }).join(" | "));
check("HOME_NAV_MAP target không đổi",
  navMap && navMap.map(function (e) { return e.target; }).join(",") === WANT_TARGETS.join(","),
  navMap && navMap.map(function (e) { return e.target; }).join(","));
check("HOME_NAV_MAP kind đều là tab", navMap && navMap.every(function (e) { return e.kind === "tab"; }));

/* ---- 2. Thanh bên render ra 9 nút đúng nhãn, đúng thứ tự ---- */
const btns = qa(w, "#appSidebarNav .home-navbtn");
check("thanh bên có đủ 8 nút (SUA v304 S1: bo mypath)", btns.length === 8, "n=" + btns.length);
check("thanh bên hiển thị đúng 8 nhãn mới đúng thứ tự (SUA v304 S1)",
  btns.length === 8 && btns.every(function (b, i) { return (b.textContent || "").indexOf(WANT_LABELS[i]) >= 0; }),
  btns.map(function (b) { return (b.textContent || "").trim(); }).join(" | "));
const OLD = ["Bản đồ", "Giao tiếp bản địa", "Lộ trình riêng", "Của tôi", "Hướng dẫn"];
OLD.forEach(function (old) {
  check("thanh bên không còn nhãn cũ '" + old + "'",
    btns.every(function (b) { return (b.textContent || "").indexOf(old) < 0; }));
});
check("thanh bên không còn nút nhãn 'Học' đứng một mình",
  btns.every(function (b) { return (b.textContent || "").trim().replace(/^[^\u00C0-\u1EF9A-Za-z]+/, "").trim() !== "Học"; }));

/* ---- 3. tabMap (vị trí bài học) cũng đổi nhãn ---- */
check("tabMap đổi nhãn (2 bản)", (htmlSrc.match(/roadmap: "Thế giới cấp độ"/g) || []).length === 2
  && (htmlSrc.match(/home: "Bắt đầu"/g) || []).length === 2
  && (htmlSrc.match(/native: "Luyện nói với AI"/g) || []).length === 2
  && (htmlSrc.match(/mypath: "Lộ trình cá nhân"/g) || []).length === 2
  && (htmlSrc.match(/mine: "Hồ sơ của tôi"/g) || []).length === 2);

/* ---- 4. Tiêu đề các trang đổi theo ---- */
function goTitle(tab, track) {
  ev(w, "state.track='" + track + "'; go('" + tab + "')");
  const h2 = q(w, "#app h2");
  return h2 ? (h2.textContent || "").trim() : "";
}
check("trang Thế giới cấp độ EN có h2 đúng", goTitle("roadmap", "en") === "Thế giới cấp độ", goTitle("roadmap", "en"));
check("trang Thế giới cấp độ ZH có h2 đúng", goTitle("roadmap", "zh") === "Thế giới cấp độ · Tiếng Trung");
check("trang Thế giới cấp độ TC có h2 đúng", goTitle("roadmap", "tc") === "Thế giới cấp độ · TOEIC");
check("trang Thế giới cấp độ TP có h2 đúng", goTitle("roadmap", "tp") === "Thế giới cấp độ · TOPIK");
check("trang Luyện nói với AI có h2 đúng", goTitle("native", "en") === "Luyện nói với AI");
check("go(mypath) redirect sang roadmap (SUA v304 S1: tab Lo trinh ca nhan gop vao The gioi cap do)", (function () { ev(w, "state.track='en'; go('mypath')"); return ev(w, "curTab") === "roadmap" && goTitle("roadmap", "en") === "Thế giới cấp độ"; })());
check("trang Hồ sơ của tôi có h2 đúng", goTitle("mine", "en") === "Hồ sơ của tôi");
ev(w, "state.track='en'; go('guide')");
check("trang Trợ giúp có h2 đúng", (txt(w, "#app h2") || "").indexOf("Trợ giúp") >= 0, txt(w, "#app h2"));
ev(w, "state.track='en'; go('roadmap')");
check("trang EN còn dòng 'Thế giới cấp độ: 17 chương còn lại', hết 'Bản đồ 12 chương còn lại' (SUA 23/12 v315 F5b P2-S2-13: 13->17 chuong con lai)",
  (txt(w, "#app") || "").indexOf("Thế giới cấp độ: 17 chương còn lại") >= 0
  && (txt(w, "#app") || "").indexOf("Bản đồ 12 chương còn lại") < 0);

/* ---- 5. Bẫy trùng tên: bản đồ âm + Hồ sơ học của tôi GIỮ NGUYÊN ---- */
check("bản đồ âm ZH/TP giữ tên", htmlSrc.indexOf("Bản đồ âm · Pinyin") >= 0 && htmlSrc.indexOf("Bản đồ âm · Hangul") >= 0);
check("bản đồ 44 âm EN giữ tên (SUA 30/12 v330 PR-SYS INF-07: tên bản đồ theo khung — Mỹ 'Bản đồ 43 âm', Anh 'Bản đồ 44 âm'; cả 2 nhánh đều có trong source, sub 'âm tiếng Anh' theo khung)", htmlSrc.indexOf("Bản đồ 44 âm") >= 0 && htmlSrc.indexOf("Bản đồ 43 âm") >= 0 && htmlSrc.indexOf("âm tiếng Anh") >= 0);
check("'Hồ sơ học của tôi' trong trang giữ nguyên (2 chỗ)", (htmlSrc.match(/Hồ sơ học của tôi/g) || []).length === 2);
check("'Cách làm bài này:' (hướng dẫn từng bài, SUA 17/11 v213 P5-L3: 'Hướng dẫn của bài này' -> 'Cách làm bài này:')", htmlSrc.indexOf("Cách làm bài này") >= 0 && htmlSrc.indexOf("Hướng dẫn của bài này") < 0);
check("game help vẫn nói 'tab Trợ giúp'", g71Src.join("\n").indexOf("tab Trợ giúp") >= 0);
check("nút '?' game vẫn là Hướng dẫn chơi game (không phải tab)", g71Src.join("\n").indexOf('title="Hướng dẫn"') >= 0);

/* ---- 6. Kho nội dung 0 diff vs backup v197-pre (live v196) ---- */
check("EN grammar 161 mục (SUA v203: 134 + 14 muc register; SUA 17/11 v213: 148 -> 149, +1 muc P2-10 ke chuyen bang thi qua khu; SUA 20/11 v225: 149 -> 161, +12 muc ngu phap EN C2 moi)", ev(w, "window.__CONTENT.grammar.length") === 161, String(ev(w, "window.__CONTENT.grammar.length")));
check("ZH_GRAMMAR 543 mục (SUA 29/12 v327: 428->543 do +115 muc HSK 3.0; SUA v218: 181 -> 423, +242 muc GF0025-2021 cap 1-6; SUA 23/11 v244: 423->428 do +5 muc moi)", ev(w, "window.__ZH.length") === 543, String(ev(w, "window.__ZH.length")));
check("SUA 31/12 v332: TC 58->60 do +g58/g59 A13; TC_GRAMMAR 60 mục (SUA 21/12 v310: 52 -> 58 do F3 them 6 tram TC_GRAMMAR_F3_A1/C1; SUA 19/12 v308: 40 -> 52 do Đợt A them 12 muc ngu phap TC; SUA 17/11 v213: 34 -> 35, +1 muc P2-11 phan tu lam tinh tu; SUA 27/11 v262: 35 -> 40, +5 muc TC-33..TC-37)", ev(w, "window.__TC.length") === 60, String(ev(w, "window.__TC.length")));
check("SUA 31/12 v332: TP 325->327 do +g325/g326 A13; TP_GRAMMAR 327 mục (SUA 27/11 v263: 203 -> 305, +102 muc TOPIK con thieu; SUA 26/11 v259: 130 -> 203)", ev(w, "window.__TP.length") === 327, String(ev(w, "window.__TP.length")));
/* SUA v202: v202 sua r/ipa TAI CHO (khong append-only) — thay check tien to bang
   check: moi dong khac backup chi duoc khac o gia tri r/ipa (probe v202 kiem
   chi tiet 304 r TP + 5 ipa TC + 2 ipa EN theo truong). */
/* SUA v214: nap backup v196 vao window rieng de lay Cb (phuc vu stripV214Bak). */
const domBak196 = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const wb196 = domBak196.window;
wb196.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
wb196.eval(configSrc + "\n" + contentSrc + "\n" + contentNewBak + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n") + "\nwindow.__CONTENT=(typeof CONTENT!=='undefined'?CONTENT:null);");
const Cb = wb196.__CONTENT;
const C = w.__CONTENT;
/* ===== SUA v214: strip v214 (port tu test_v201_hsk1_chars.js) =====
   (a) 10 cau TFNG moi, (b) 340 the noi duoi bo cu + 8 bo moi, (c) khoi DOT 318 chu
   + 7 bai TP_WRITE viet lai, (e) 530 the dedup + chuan hoa the giu, (f) TC_WRITE
   + w8-w13. Noi dung cac khoi da kiem o 6 probe v214; strip chi de so sanh
   content-new.js voi backup v196 khong lech vi tri. */
const mergeLog = JSON.parse(fs.readFileSync(path.join(DIR, "hsk6_merge_log.json"), "utf8"));
const droppedSet = new Set();
const keptByPos = new Map();
const droppedBySet = {};
mergeLog.forEach(e => {
  keptByPos.set(e.keptFrom.set + ":" + e.keptFrom.card, e);
  e.droppedFrom.forEach(d => { droppedSet.add(d.set + ":" + d.card); (droppedBySet[d.set] = droppedBySet[d.set] || []).push(d.card); });
});
const mergeLog15 = JSON.parse(fs.readFileSync(path.join(DIR, "hsk15_merge_log.json"), "utf8"));
const droppedBySet15 = {};
mergeLog15.forEach(e => e.droppedFrom.forEach(d => { (droppedBySet15[d.set] = droppedBySet15[d.set] || []).push(d.card); }));
function v214HanVal(line) { const m = line.match(/"?han"?\s*:\s*"((?:\\.|[^"\\])*)"/); return m ? m[1] : null; }
function v214KeyRe(k) { return new RegExp('^"?'+k+'"?\\s*:'); }
function v214ParseZhCards(lines, topics) {
  const cards = [];
  for (let s = 0; s < topics.length; s++) {
    const topicJson = JSON.stringify(topics[s]);
    let ti = -1;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].indexOf(topicJson) >= 0 && /"?topic"?\s*:/.test(lines[i])) { ti = i; break; }
    }
    if (ti < 0) throw new Error("v214 topic not found: " + topics[s]);
    let ci = -1;
    for (let i = ti; i < lines.length; i++) {
      if (/^\s*"?cards"?\s*:\s*\[$/.test(lines[i])) { ci = i; break; }
      if (lines[i].trim() === "}," || lines[i].trim() === "}") break;
    }
    if (ci < 0) throw new Error("v214 no cards block for set " + s);
    let cardIdx = -1;
    for (let i = ci + 1; i < lines.length; i++) {
      const t = lines[i].trim();
      if (t.startsWith("]")) break;
      const hv = v214HanVal(lines[i]);
      if (hv === null) continue;
      cardIdx++;
      if (/^\s*\{/.test(lines[i])) {
        cards.push({ set: s, card: cardIdx, han: hv, start: i, end: i, vi: i, col: i, ex: i, exv: i, single: true });
      } else {
        let start = i;
        if (i > 0 && lines[i - 1].trim() === "{") start = i - 1;
        let vi = -1, col = -1, ex = -1, exv = -1, end = -1;
        for (let j = i; j < lines.length; j++) {
          const tj = lines[j].trim();
          if (v214KeyRe("vi").test(tj)) vi = j;
          else if (v214KeyRe("col").test(tj)) col = j;
          else if (v214KeyRe("exv").test(tj)) exv = j;
          else if (v214KeyRe("ex").test(tj)) ex = j;
          if (tj === "}," || tj === "}" || tj.endsWith("},") || tj.endsWith("}")) { end = j; break; }
        }
        if (end < 0) throw new Error("v214 no close for card " + hv + " set " + s);
        cards.push({ set: s, card: cardIdx, han: hv, start, end, vi, col, ex, exv, single: false });
        i = end;
      }
    }
  }
  return cards;
}
function v214SetCards(cards, si) { return cards.filter(c => c.set === si); }
function v214CardByPos(cards, set, card0) { return cards.find(c => c.set === set && c.card === card0) || null; }
function v214SetSpan(lines, topics, si, cards) {
  const topicJson = JSON.stringify(topics[si]);
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].indexOf(topicJson) >= 0 && /"?topic"?\s*:/.test(lines[i])) { start = i; break; }
  }
  if (start < 0) throw new Error("v214 setSpan topic not found: " + topics[si]);
  const sc = v214SetCards(cards, si);
  const lastCard = sc[sc.length - 1];
  let close = -1;
  for (let i = lastCard.end + 1; i < lines.length; i++) { if (lines[i].trim().startsWith("]")) { close = i; break; } }
  if (close < 0) throw new Error("v214 no cards close for set " + si);
  let end = close;
  if (lines[close].trim() === "]" || lines[close].trim() === "],") {
    if (lines[close + 1] && lines[close + 1].trim() === "},") end = close + 1;
  }
  return { start, end };
}
function v214ArraySpan(lines, decl) {
  const a = lines.findIndex(L => L.indexOf(decl) >= 0);
  if (a < 0) throw new Error("v214 decl not found: " + decl);
  let b = -1;
  for (let i = a + 1; i < lines.length; i++) { if (lines[i].trim() === "];") { b = i; break; } }
  if (b < 0) throw new Error("v214 no close for: " + decl);
  return [a, b];
}
function v214TpWriteSpan(lines, n) {
  const a = lines.findIndex(L => L.indexOf("TP_WRITE[" + n + "] = {") === 0);
  if (a < 0) throw new Error("v214 TP_WRITE[" + n + "] not found");
  if (/}\s*;\s*$/.test(lines[a].trim()) && lines[a].indexOf("prompts") >= 0) return [a, a];
  let b = -1;
  for (let i = a + 1; i < lines.length; i++) {
    const t = lines[i].trim();
    if (t === "];" || t === "};" || t === "] };" || t.endsWith("]};")) { b = i; break; }
  }
  if (b < 0) throw new Error("v214 no close for TP_WRITE[" + n + "]");
  return [a, b];
}
function v214StripComma(line) { return line.replace(/},\s*$/, "}"); }
function v214ApplyEdits(lines, remove, edit) {
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (remove.has(i)) continue;
    out.push(edit.has(i) ? edit.get(i) : lines[i]);
  }
  return out;
}
const V214_NEW_TOPICS = new Set(["HSK6 — Động từ thường dùng 1", "HSK6 — Động từ thường dùng 2",
  "HSK6 — Động từ thường dùng 3", "HSK6 — Tính từ và phó từ thường dùng",
  "HSK6 — Đời sống và giao tiếp", "HSK6 — Từ và cụm từ thường dùng 1",
  "HSK6 — Từ và cụm từ thường dùng 2", "HSK6 — Từ và cụm từ thường dùng 3"]);
const V214_NEW10 = ["Bà Lan bắt đầu bán rau ở chợ này vào năm 2015.", "Minh đã khóc một chút sau lần ngã đầu tiên.",
  "Bố Minh đã mua chiếc xe đạp đỏ ở một cửa hàng trong thành phố.", "Thư viện tổ chức cuộc thi đọc hai lần một năm, người thắng cuộc nhận được một cuốn sách mới.",
  "Thành phố trả tiền công cho người dân địa phương giúp tưới cây non.", "Một cửa hàng nhỏ ở Hà Nội có thể bán hàng cho khách ở Cần Thơ qua mạng.",
  "Năm ngoái, số người mua sắm trực tuyến ở Việt Nam đã tăng gấp đôi.", "Một số văn phòng trống đã được chuyển thành căn hộ, trung tâm đào tạo và studio nhỏ.",
  "Một ngôn ngữ đã biến mất vào năm ngoái khi người nói cuối cùng của nó qua đời.", "Một thành phố ở châu Âu đã chi hơn 50 triệu đô la để xây bể chứa nước mưa ngầm."];
const V214_OLD10 = ["Bà Lan dùng loa để rao bán hàng.", "Minh bị thương nặng trong lần ngã đầu tiên.",
  "Bây giờ Minh đạp xe đến trường mà không đội mũ bảo hiểm.", "Thư viện không còn vấn đề gì nữa.",
  "Người dân địa phương không bao giờ giúp tưới cây non.", "Một cửa hàng nhỏ ở Hà Nội không thể bán cho khách ở Cần Thơ qua mạng.",
  "Các chuyên gia tin rằng mua sắm trực tuyến sẽ thay thế hoàn toàn cửa hàng truyền thống.",
  "Một công ty tiết kiệm tiền thuê văn phòng thì chắc chắn cũng giữ được tinh thần đội nhóm.",
  "Khi một ngôn ngữ biến mất, chỉ có từ ngữ bị mất.",
  "Những người ủng hộ cho rằng các biện pháp này đắt hơn việc xây lại cùng một khu dân cư sau mỗi trận lũ lớn."];
const v214Fix500 = JSON.parse(fs.readFileSync(path.join(DIR, "hsk6_500_cards.json"), "utf8"));
function stripV214Cur(lines) {
  const remove = new Set(); const edit = new Map();
  const rm = (a, b) => { for (let i = a; i <= b; i++) remove.add(i); };
  const topics = C.zhVocab.map(s => s.topic);
  const cards = v214ParseZhCards(lines, topics);
  let cStart = lines.findIndex(L => L.startsWith("// v214 (c)"));
  if (cStart > 0 && lines[cStart - 1].startsWith("// ====")) cStart--;
  let cEnd = -1;
  for (let i = cStart + 1; i < lines.length; i++) {
    if (lines[i].startsWith("// Video mau cach viet chuan")) { cEnd = i - 1; break; }
  }
  rm(cStart, cEnd);
  const fSpan = v214ArraySpan(lines, "var TC_WRITE = [");
  rm(fSpan[0], fSpan[1]);
  ["450", "600", "750", "900"].forEach(sc => {
    const idx = lines.findIndex(L => L.indexOf("{ score: " + sc + ",") >= 0);
    let L = lines[idx];
    ["w8", "w9", "w10", "w11", "w12", "w13", "w14", "w15", "w16", "w17", "w18", "w19", "w20", "w21", "w22", "w23", "w24", "w25", "w26", "w27"].forEach(w => { L = L.split('"' + w + '", ').join(""); });
    edit.set(idx, L);
  });
  [51, 52, 53, 54, 64, 66, 68].forEach(n => { const sp = v214TpWriteSpan(lines, n); rm(sp[0], sp[1]); });
  const tailCount = {};
  v214Fix500.forEach(c => { tailCount[c.topic] = (tailCount[c.topic] || 0) + 1; });
  C.zhVocab.forEach((s, si) => {
    if (V214_NEW_TOPICS.has(s.topic)) return;
    const n = tailCount[s.topic] || 0;
    if (!n) return;
    const sc = v214SetCards(cards, si);
    sc.slice(-n).forEach(c => rm(c.start, c.end));
    const lastKeep = sc[sc.length - n - 1];
    if (lastKeep) {
      const el = lines[lastKeep.end];
      if (el.trim().endsWith("},")) edit.set(lastKeep.end, v214StripComma(el));
    }
  });
  const newSpans = [];
  C.zhVocab.forEach((s, si) => { if (V214_NEW_TOPICS.has(s.topic)) newSpans.push(v214SetSpan(lines, topics, si, cards)); });
  newSpans.sort((a, b) => a.start - b.start);
  newSpans.forEach(sp => rm(sp.start, sp.end));
  edit.set(newSpans[0].start - 1, v214StripComma(lines[newSpans[0].start - 1]));
  /* SUA v274: tim the giu v214 theo dinh danh (han + bo anh xa), nhu stripV216Cur —
     vi tri (set, card) thoi v214 da lech (chi 21/332 the con dung vi tri cu, 311 the
     tro toi the khac han; vd 导演 BAK 98:16 nay o CUR 86:9, cung topic
     "HSK6 — Văn học và nghệ thuật (2)"). Da kiem het 332 the: pos 21 + map 311,
     0 mo ho/khong thay. Luu y: cards o day parse tu dong da qua stripV216Cur nen
     the 1 dong da tag MERGED216 khong con trong parse — vi vay vi so sanh lay tu
     dong lines chu khong theo chi so runtime. */
  const curByHan214 = {};
  cards.forEach(c => { (curByHan214[c.han] = curByHan214[c.han] || []).push(c); });
  const setMapCache214 = {};
  function mapBakSet214(bs) {
    if (setMapCache214[bs] !== undefined) return setMapCache214[bs];
    let si = topics.indexOf(Cb.zhVocab[bs].topic);
    if (si < 0) {
      const bHans = new Set((Cb.zhVocab[bs].cards || []).map(c => c.han));
      let best = -1, bestN = -1;
      C.zhVocab.forEach((s, i) => {
        const shared = (s.cards || []).filter(c => bHans.has(c.han)).length;
        if (shared > bestN) { bestN = shared; best = i; }
      });
      si = bestN > 0 ? best : -1;
    }
    setMapCache214[bs] = si;
    return si;
  }
  function viOfLine(c) { const m = (lines[c.vi] || "").match(/"?vi"?\s*:\s*"((?:\\.|[^"\\])*)"/); return m ? m[1] : null; }
  mergeLog.forEach(e => {
    const ks = e.keptFrom.set, kc = e.keptFrom.card;
    const bk = Cb.zhVocab[ks].cards[kc];
    const nb = (droppedBySet[ks] || []).filter(c => c < kc).length;
    let card = v214CardByPos(cards, ks, kc - nb);
    if (!card || card.han !== e.han) {
      const msi = mapBakSet214(ks);
      const cands = msi >= 0 ? (curByHan214[e.han] || []).filter(c => c.set === msi) : [];
      if (cands.length === 1) card = cands[0];
      else {
        let all = (curByHan214[e.han] || []).slice();
        if (all.length > 1 && bk) {
          const vm = all.filter(c => { const v = viOfLine(c); return v !== null && (v === bk.vi || (e.viValues || []).includes(v)); });
          if (vm.length === 1) all = vm;
        }
        if (all.length === 0) throw new Error("v214 kept card not found in CUR " + e.han + " BAK " + ks + ":" + kc);
        if (all.length === 1) card = all[0];
        else {
          const sibHans = new Set(mergeLog.filter(x => x.keptFrom.set === ks).map(x => x.han));
          const scoreBySet = {};
          all.forEach(c => { scoreBySet[c.set] = 0; });
          Object.keys(scoreBySet).forEach(si => { scoreBySet[si] = (C.zhVocab[+si].cards || []).filter(c => sibHans.has(c.han)).length; });
          let bestSet = -1, bestScore = -1, second = -1;
          Object.keys(scoreBySet).forEach(si => {
            const sc = scoreBySet[si];
            if (sc > bestScore) { second = bestScore; bestScore = sc; bestSet = +si; }
            else if (sc > second) second = sc;
          });
          const inBest = all.filter(c => c.set === bestSet);
          if (inBest.length === 1 && bestScore > second) card = inBest[0];
          else throw new Error("v214 kept card ambiguous in CUR " + e.han + " BAK " + ks + ":" + kc + " cands=" + all.map(c => c.set + ":" + c.card).join(","));
        }
      }
    }
    const tag = "MERGED214:" + e.han;
    if (card.single) {
      const srcLine = edit.has(card.start) ? edit.get(card.start) : lines[card.start];
      edit.set(card.start, tag + (srcLine.trim().endsWith("},") ? "}," : "}"));
    } else {
      [card.vi, card.col, card.ex, card.exv].forEach(li => {
        if (li == null || li < 0) return;
        edit.set(li, lines[li].replace(/:\s*"((?:\\.|[^"\\])*)"/, ': ""'));
      });
    }
  });
  /* SUA v274: BO vong chuan hoa V214_NEW10 — ca 10 cau NEW10 deu khong con trong CUR
     (readingMock da viet lai toan bo sau v214: cau hoi dich sang tieng Anh + doi
     noi dung, vd "Bà Lan dùng loa..." -> "Mrs Lan started selling vegetables at
     this market in 2015."). Vong cu throw "v214 NEW10 not found" o cau dau tien.
     Bo vong de phep so sanh bao dung do lech readingMock thay vi crash; 10 cau
     OLD10 phia BAK cung khong chuan hoa nua (xem stripV214Bak). Mang V214_NEW10
     giu lai o tren de doi chieu lich su v214. */
  return v214ApplyEdits(lines, remove, edit);
}
function stripV214Bak(lines) {
  const remove = new Set(); const edit = new Map();
  const rm = (a, b) => { for (let i = a; i <= b; i++) remove.add(i); };
  const topics = Cb.zhVocab.map(s => s.topic);
  const cards = v214ParseZhCards(lines, topics);
  const fSpan = v214ArraySpan(lines, "var TC_WRITE = [");
  rm(fSpan[0], fSpan[1]);
  [51, 52, 53, 54, 64, 66, 68].forEach(n => { const sp = v214TpWriteSpan(lines, n); rm(sp[0], sp[1]); });
  mergeLog.forEach(e => e.droppedFrom.forEach(d => {
    const card = v214CardByPos(cards, d.set, d.card);
    if (!card) throw new Error("v214 dropped card not found in BAK " + d.set + ":" + d.card);
    rm(card.start, card.end);
  }));
  Cb.zhVocab.forEach((s, si) => {
    const sc = v214SetCards(cards, si);
    const dropped = new Set((droppedBySet[si] || []).map(c => si + ":" + c));
    const surv = sc.filter(c => !dropped.has(c.set + ":" + c.card));
    if (!surv.length) return;
    const last = surv[surv.length - 1];
    const lastCard = sc[sc.length - 1];
    if (last.card >= lastCard.card) return; // khong co the nao bi xoa sau no: dau phay da dung
    const el = lines[last.end];
    if (el.trim().endsWith("},")) edit.set(last.end, v214StripComma(el));
  });
  mergeLog.forEach(e => {
    const card = v214CardByPos(cards, e.keptFrom.set, e.keptFrom.card);
    if (!card) throw new Error("v214 kept card not found in BAK " + e.keptFrom.set + ":" + e.keptFrom.card);
    const tag = "MERGED214:" + e.han;
    if (card.single) {
      const srcLine = edit.has(card.start) ? edit.get(card.start) : lines[card.start];
      edit.set(card.start, tag + (srcLine.trim().endsWith("},") ? "}," : "}"));
    } else {
      [card.vi, card.col, card.ex, card.exv].forEach(li => {
        if (li == null || li < 0) return;
        edit.set(li, lines[li].replace(/:\s*"((?:\\.|[^"\\])*)"/, ': ""'));
      });
    }
  });
  /* SUA v274: BO vong chuan hoa V214_OLD10 — doi xung voi viec bo NEW10 o
     stripV214Cur (readingMock viet lai toan bo sau v214, khong con chuan hoa
     theo cap cau cu/moi duoc nua). Mang V214_OLD10 giu lai o tren de doi chieu. */
  return v214ApplyEdits(lines, remove, edit);
}
/* ---- SUA 17/11 v216: strip dedup HSK1-5 (796 the, hsk15_merge_log.json) ----
   copy stripV216 tu probe v201 (da kiem 27/27 o do); backup o day la
   backup-v196-pre, toa do HSK1-5 giong v215 (v196-v215 khong doi vi tri the
   HSK1-5). (a) loai the da xoa o phia backup; (b) chuan hoa the giu ve
   MERGED216:<han> (the 1 dong) hoac blank vi/col/ex/exv (the nhieu dong) o ca
   2 phia; (c) loai DU LIEU 4 P-block use/err ZH v197-200 (remap 395->360; noi
   dung da kiem o probe v216 E12 + probe v197-200); (d) canonWS216: bo khoang
   trang ngoai chuoi khi so sanh (script ap dedup viet lai the 1 dong). */
function stripV216ZhPblocks(lines) {
  const remove = new Set();
  ["v197", "v198", "v199", "v200"].forEach(v => {
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].indexOf("/* " + v + " ZH:") !== 0) continue;
      let a = -1;
      for (let j = i + 1; j < lines.length && j <= i + 2; j++) {
        if (lines[j].indexOf("(function(){var P=[") === 0) { a = j; break; }
      }
      if (a < 0) throw new Error("v216 ZH P-block khong thay P=[ sau dong " + (i + 1));
      let b = -1;
      for (let j = a + 1; j < lines.length; j++) {
        if (lines[j].trim() === "];") { b = j; break; }
        if (lines[j].indexOf("P.forEach") >= 0) break;
      }
      if (b < 0) throw new Error("v216 ZH P-block khong thay ]; sau dong " + (a + 1));
      for (let k = a; k <= b; k++) remove.add(k);
    }
  });
  return lines.filter((L, i) => !remove.has(i));
}
function stripV216Bak(lines) {
  const remove = new Set(); const edit = new Map();
  const rm = (a, b) => { for (let i = a; i <= b; i++) remove.add(i); };
  const topics = Cb.zhVocab.map(s => s.topic);
  const cards = v214ParseZhCards(lines, topics);
  mergeLog15.forEach(e => e.droppedFrom.forEach(d => {
    const card = v214CardByPos(cards, d.set, d.card);
    if (!card) throw new Error("v216 dropped card not found in BAK " + d.set + ":" + d.card);
    rm(card.start, card.end);
  }));
  Cb.zhVocab.forEach((s, si) => {
    const sc = v214SetCards(cards, si);
    const dropped = new Set((droppedBySet15[si] || []).map(c => si + ":" + c));
    const surv = sc.filter(c => !dropped.has(c.set + ":" + c.card));
    if (!surv.length) return;
    const last = surv[surv.length - 1];
    const lastCard = sc[sc.length - 1];
    if (last.card >= lastCard.card) return;
    const el = lines[last.end];
    if (el.trim().endsWith("},")) edit.set(last.end, v214StripComma(el));
  });
  mergeLog15.forEach(e => {
    const card = v214CardByPos(cards, e.keptFrom.set, e.keptFrom.card);
    if (!card) throw new Error("v216 kept card not found in BAK " + e.keptFrom.set + ":" + e.keptFrom.card);
    const tag = "MERGED216:" + e.han;
    if (card.single) {
      const srcLine = edit.has(card.start) ? edit.get(card.start) : lines[card.start];
      edit.set(card.start, tag + (srcLine.trim().endsWith("},") ? "}," : "}"));
    } else {
      [card.vi, card.col, card.ex, card.exv].forEach(li => {
        if (li == null || li < 0) return;
        edit.set(li, lines[li].replace(/:\s*"((?:\\.|[^"\\])*)"/, ': ""'));
      });
    }
  });
  return stripV216ZhPblocks(v214ApplyEdits(lines, remove, edit));
}
function stripV216Cur(lines) {
  const remove = new Set(); const edit = new Map();
  const topics = C.zhVocab.map(s => s.topic);
  const cards = v214ParseZhCards(lines, topics);
  /* SUA v274: tim the giu theo dinh danh (han + bo), KHONG theo vi tri (set, card)
     thoi v216 — zhVocab da doi tu 271 bo sang 441 bo + doi ten/dao bo sau v226
     (chi 153/574 the con dung vi tri cu; 417 the vi tri cu tro toi the khac han,
     4 the het pham vi). Thu tu uu tien: (a) vi tri cu + kiem han khop;
     (b) bo anh xa (cung topic, neu khong thi bo CUR trung han voi bo BAK nhieu
     nhat) + han duy nhat trong bo do; (c) han + vi khop duy nhat;
     (d) nhom: bo CUR chua nhieu the giu cung bo BAK nhat (cach biet ro rang,
     vd bo 75 -> CUR 122 chua 5/5 the, bo 91 -> CUR 95 chua 7/7 the).
     Da kiem het 574 the: pos 153 + map 406 + han 4 + group 11, 0 mo ho/khong thay. */
  const curByHan = {};
  cards.forEach(c => { (curByHan[c.han] = curByHan[c.han] || []).push(c); });
  const setMapCache = {};
  function mapBakSet(bs) {
    if (setMapCache[bs] !== undefined) return setMapCache[bs];
    let si = topics.indexOf(Cb.zhVocab[bs].topic);
    if (si < 0) {
      const bHans = new Set((Cb.zhVocab[bs].cards || []).map(c => c.han));
      let best = -1, bestN = -1;
      C.zhVocab.forEach((s, i) => {
        const shared = (s.cards || []).filter(c => bHans.has(c.han)).length;
        if (shared > bestN) { bestN = shared; best = i; }
      });
      si = bestN > 0 ? best : -1;
    }
    setMapCache[bs] = si;
    return si;
  }
  function normKept(card, e) {
    const tag = "MERGED216:" + e.han;
    if (card.single) {
      const srcLine = edit.has(card.start) ? edit.get(card.start) : lines[card.start];
      edit.set(card.start, tag + (srcLine.trim().endsWith("},") ? "}," : "}"));
    } else {
      [card.vi, card.col, card.ex, card.exv].forEach(li => {
        if (li == null || li < 0) return;
        edit.set(li, lines[li].replace(/:\s*"((?:\\.|[^"\\])*)"/, ': ""'));
      });
    }
  }
  function resolveKept(e) {
    const ks = e.keptFrom.set, kc = e.keptFrom.card;
    const bk = Cb.zhVocab[ks].cards[kc];
    const nb = (droppedBySet15[ks] || []).filter(c => c < kc).length;
    let card = v214CardByPos(cards, ks, kc - nb);
    if (card && card.han === e.han) return card;
    const msi = mapBakSet(ks);
    let cands = msi >= 0 ? (curByHan[e.han] || []).filter(c => c.set === msi) : [];
    if (cands.length === 1) return cands[0];
    let all = (curByHan[e.han] || []).slice();
    if (all.length > 1 && bk) {
      const vm = all.filter(c => { const cc = C.zhVocab[c.set].cards[c.card]; return cc && (cc.vi === bk.vi || (e.viValues || []).includes(cc.vi)); });
      if (vm.length === 1) return vm[0];
    }
    if (all.length === 0) throw new Error("v216 kept card not found in CUR " + e.han + " BAK " + ks + ":" + kc);
    if (all.length === 1) return all[0];
    const sibHans = new Set(mergeLog15.filter(x => x.keptFrom.set === ks).map(x => x.han));
    const scoreBySet = {};
    all.forEach(c => { scoreBySet[c.set] = 0; });
    Object.keys(scoreBySet).forEach(si => {
      scoreBySet[si] = (C.zhVocab[+si].cards || []).filter(c => sibHans.has(c.han)).length;
    });
    let bestSet = -1, bestScore = -1, second = -1;
    Object.keys(scoreBySet).forEach(si => {
      const sc = scoreBySet[si];
      if (sc > bestScore) { second = bestScore; bestScore = sc; bestSet = +si; }
      else if (sc > second) second = sc;
    });
    const inBest = all.filter(c => c.set === bestSet);
    if (inBest.length === 1 && bestScore > second) return inBest[0];
    throw new Error("v216 kept card ambiguous in CUR " + e.han + " BAK " + ks + ":" + kc + " cands=" + all.map(c => c.set + ":" + c.card).join(","));
  }
  mergeLog15.forEach(e => normKept(resolveKept(e), e));
    // SUA v216 (B1): loai 6 the moi lap vao cuoi 3 bo (161 +2, 167 +1, 187 +3) o phia CUR
  // + chuan hoa dau phay cuoi dong the dung truoc (饮食/多云/经营 da them dau phay khi append).
  // Port tu stripV216Cur cua probe v201 (da kiem 27/27).
  var NEW_FILL = ["中药", "保养", "降温", "业务", "产业", "收购"];
  lines.forEach(function (L, i) {
    if (NEW_FILL.some(function (h) { return L.indexOf('{ "han": "' + h + '"') >= 0; })) {
      remove.add(i);
      var prev = lines[i - 1];
      if (prev && prev.trim().endsWith("},")) edit.set(i - 1, v214StripComma(prev));
    }
  });
return stripV216ZhPblocks(v214ApplyEdits(lines, remove, edit));
}
function canonWS216(L) {
  let out = "", inStr = false, esc = false;
  for (let i = 0; i < L.length; i++) {
    const ch = L[i];
    if (inStr) { out += ch; if (esc) esc = false; else if (ch === "\\") esc = true; else if (ch === '"') inStr = false; }
    else if (ch === '"') { inStr = true; out += ch; }
    else if (/\s/.test(ch)) { /* bo khoang trang ngoai chuoi */ }
    else out += ch;
  }
  return out;
}
const normLastCardComma = (arr) => arr.map((L, i) => {
  const t = L.trim();
  const isCard = t.startsWith("MERGED214:") || t.startsWith("MERGED216:") || (t.startsWith("{") && t.indexOf("han") >= 0);
  const next = arr[i + 1] ? arr[i + 1].trim() : "";
  if (isCard && next.startsWith("]") && t.endsWith("},")) return L.replace(/},\s*$/, "}");
  return L;
});
const stripVal202v196 = (line) => line.replace(/("?r"?\s*:\s*")[^"]*(")/g, "$1$2").replace(/("?ipa"?\s*:\s*")[^"]*(")/g, "$1$2").replace(/("?pinyin"?\s*:\s*")[^"]*(")/g, "$1$2").replace(/("?py"?\s*:\s*")[^"]*(")/g, "$1$2")
  /* SUA v204: chuan hoa cac chuoi v204 doi trong van ban (khong nam trong truong
     pinyin/py): 大都数人 -> 大多数人, Dàdōu shù rén -> Dàduōshù rén,
     guòmǎlù -> guò mǎlù, tàidu -> tàidù, 문이 열어요? -> 문이 열려요?,
     + 12 dang pinyin cu V204-10 (shuìjiào, gōnggòngqìchē, ...) vi co the nam
     trong vi du/speak (khong phai truong py/pinyin). */
  .replace(/大都数人/g, "大多数人").replace(/Dàdōu shù rén/g, "Dàduōshù rén").replace(/guòmǎlù/g, "guò mǎlù").replace(/tàidu/g, "tàidù").replace(/문이 열어요\?/g, "문이 열려요?")
  .replace(/shuìjiào/g, "shuì jiào").replace(/gōnggòngqìchē/g, "gōnggòng qìchē").replace(/zhǎoqián/g, "zhǎo qián").replace(/dùziténg/g, "dùzi téng").replace(/xiàyǔ/g, "xià yǔ").replace(/xiàxuě/g, "xià xuě").replace(/guāfēng/g, "guā fēng").replace(/shízìlùkǒu/g, "shízì lùkǒu").replace(/shuāyá/g, "shuā yá").replace(/xǐliǎn/g, "xǐ liǎn").replace(/bànjuésài/g, "bàn juésài")
  /* SUA 17/11 v213: chuan hoa cac chuoi v213 doi trong van ban — why viet lai
     (36 why), hetong -> hétóng, dau phay dong quiz truoc dong chen #112. */
  .replace(/(\"?why\"?\s*:\s*\")[^\"]*(\")/g, "$1$2").replace(/Hétong/g, "Hétóng").replace(/hétong/g, "hétóng")
  .replace(/\}]},$/, "},").replace(/} ] \},$/, "},");
/* SUA v204: v204 chen 2 muc 겹받침 vao giua TP_HANGUL (V204-7) — loai 2 dong chen
   + dau phay o dong truoc do (dong "받침 ㅇ" them dau phay vi co muc sau) de khoi
   lech chi so dong. */
const stripV204_196 = (lines) => lines
  .filter(L => L.indexOf("받침 đôi (겹받침)") < 0 && L.indexOf("겹받침 quen:") < 0)
  .map(L => (L.indexOf('k: "받침 ㅇ"') >= 0 ? L.replace(/\},$/, "}") : L));
/* SUA v204: 4 dong viet lai rule/TIP/stem (V204-5 rule ly hop ZH[90]/[107], V204-11
   stem Q3 ZH[118], V204-12 TIP ZH[132]) — bo qua theo marker o vong so sanh
   (noi dung da kiem ky o probe v204 test_v204_soi_noi_dung.js). */
const V204_TEXT_196 = ["Từ ly hợp (离合词)", "见面, 洗澡, 毕业 là từ ly hợp", "不得了 đứng ở đâu?", "起来 còn nghĩa 'bắt đầu'", "Vì sao Minh muốn học đi xe đạp?", "Sau một tháng, Minh có thể làm gì?", "Nhóm nào dễ bị tổn thương nhất trong đợt nắng nóng theo bài?", "Trường immersion ở Hawaii làm gì?", "phần Đọc mới có 15 câu"]; /* SUA v204 V204-14 (parent): 4 dong readingMock doi o/options (cham sai dap an dung) — bo qua theo marker; SUA v207: 1 dong BK_FORMAT viet lai (cau stale "Đọc mới có 15 câu" -> "Đọc 45 câu") — bo qua theo marker */
/* SUA v203: v203 append 1 push block giua file (14 muc EN register, bat dau bang
   dong chu thich "v203: 14 MUC NGU PHAP EN", ket thuc bang dong "]);") — loai block
   nay ra truoc khi so sanh (noi dung block da kiem o probe v203). */
const stripV203_196 = (lines) => {
  const out = []; let skip = false;
  for (const L of lines) {
    if (!skip && L.indexOf("v203: 14 MUC NGU PHAP EN") >= 0) { skip = true; continue; }
    if (skip) { if (L.trim() === "]);") skip = false; continue; }
    out.push(L);
  }
  return out;
};
/* SUA v207: v207 chen 20 cau Not Given vao cuoi moi bai readingMock [0..11]
   (moi cau 1 dong, danh dau " // v207-NG") — loai 20 dong chen + bo dau phay
   cuoi dong cau cuoi cu cua moi bai (o backup no la cau cuoi, khong co dau
   phay) truoc khi so sanh; noi dung 20 cau da kiem o probe v207. */
const stripV207_196 = (lines) => {
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].indexOf("// v207-NG") >= 0) continue;
    let L = lines[i];
    if (i + 1 < lines.length && lines[i + 1].indexOf("// v207-NG") >= 0) L = L.replace(/},$/, "}");
    out.push(L);
  }
  return out;
};
/* SUA v208: v208 chen 4 cau YNNG Yes vao cuoi bai readingMock [2],[3],[8],[11]
   (moi cau 1 dong, danh dau " // v208-YES", chen ngay sau 1 dong v207-NG) —
   loai 4 dong chen; khong can bo dau phay vi dong truoc moi dong v208-YES la
   dong v207-NG (da bi stripV207 loai); noi dung 4 cau da kiem o probe v208. */
const stripV208_196 = (lines) => lines.filter(L => L.indexOf("// v208-YES") < 0);
/* SUA v210: v210 chen TP_STROKES (47 muc viet chu Hangul) + TP_WRITE_VIDEOS
   (rong) vao giua file, ngay sau TP_HANGUL — loai block nay ra truoc khi so
   sanh (noi dung block da kiem o probe v210 test_v210_tp_hangul_write.js). */
/* SUA 24/11 v248: TP_WRITE_VIDEOS gio la khoi nhieu dong {id,start,end}
   (khong con la 1 dong `var TP_WRITE_VIDEOS = {};`) — ket thuc skip o dong
   `};` dong khoi map; backup cu van la 1 dong nen giu ca 2 dang ket thuc. */
const stripV210_196 = (lines) => {
  const out = []; let skip = false; let inMap = false;
  for (const L of lines) {
    if (!skip && L.indexOf("// v210: Thu tu net chu Hangul") >= 0) { skip = true; continue; }
    if (skip) {
      if (L.indexOf("var TP_WRITE_VIDEOS") >= 0) { if (L.indexOf("};") >= 0) skip = false; else inMap = true; continue; }
      if (inMap && L.trim() === "};") { skip = false; inMap = false; continue; }
      continue;
    }
    out.push(L);
  }
  return out;
};
/* SUA v212: v212 chen CEFR_LEVELS (6 cap A1-C2 + comment) vao giua file, ngay
   sau RB_CHAPTER_MAP — loai block nay ra truoc khi so sanh (noi dung block
   da kiem o probe v212 test_v212_cefr_frame.js). */
const stripV212_196 = (lines) => {
  const out = []; let skip = false;
  for (const L of lines) {
    if (!skip && L.indexOf("/* v212: KHUNG CEFR") >= 0) { skip = true; continue; }
    if (skip === true) { if (L === "];") skip = "blank"; continue; }
    if (skip === "blank") { skip = false; if (L === "") continue; /* dong trong sau ]; cung la dong chen v212 */ }
    out.push(L);
  }
  return out;
};
/* SUA 17/11 v213: loai cac khoi v213 chen vao content-new.js truoc khi so sanh
   (noi dung cac khoi da kiem o probe v213):
   (a) Band 0 unshift 2 dong (marker P3-1 + dong sau); (b) khoi pron44 trong
   rbStepDone; (c) ZH_STROKES +20 (push block); (d) TC_SPEAK_MOCK +
   TP_SPEAK_MOCK (tu comment 'Du lieu Speaking TOEIC' den dong '];' thu 2);
   (e) EN +1 ngu phap (den '});'); (f) TP +2 (den ']);'); (g) TC +1 (den
   '});'); (h) ZH +12 ngu phap x2 (den ']);' + dong trong ke sau); (i) EN
   Band 0 +120 (den dong push.apply IELTS_VOCAB_BAND0_D); (j) HSK6 +200 (den
   dong push.apply ZH_VOCAB_HSK6_D); (k) #112 mo rong: xoa 2 dong CHEN (dong
   vi du bat dau bang '"' chua '我把手机弄坏了' + dong quiz bat dau '{ q:'
   chua '弄坏') — KHONG xoa dong speak (chi doi noi dung, bo qua o vong so sanh).
   (e)/(f)/(g)/(h) chen kem dong trong truoc comment nen pop dong trong do. */
const stripV213_196 = (lines) => {
  const out = []; let i = 0;
  function popBlank() { while (out.length && out[out.length - 1].trim() === "") out.pop(); }
  while (i < lines.length) {
    const L = lines[i];
    if (L.indexOf("v213 P3-1: buoc Phat am 44 am len DAU") >= 0) { i += 2; continue; }
    if (L.indexOf('if (st.doneKey === "pron44")') >= 0) { i++; while (i < lines.length && !/^\s{4}\}$/.test(lines[i])) i++; i++; continue; }
    if (L.indexOf("ZH_STROKES +20") >= 0) { i++; while (i < lines.length && lines[i].trim() !== "]);") i++; i++; continue; }
    if (L.indexOf("Du lieu Speaking TOEIC") >= 0) { let seen = 0; i++; while (i < lines.length && seen < 2) { if (lines[i].trim() === "];") seen++; i++; } continue; }
    if (L.indexOf("v213 dot C") >= 0 && L.indexOf("EN +1 muc ngu phap") >= 0) { popBlank(); i++; while (i < lines.length && lines[i].trim() !== "});") i++; i++; continue; }
    if (L.indexOf("v213 dot C") >= 0 && L.indexOf("TP +2 muc ngu phap") >= 0) { popBlank(); i++; while (i < lines.length && lines[i].trim() !== "]);") i++; i++; continue; }
    if (L.indexOf("v213 dot C") >= 0 && L.indexOf("TC +1 muc ngu phap") >= 0) { popBlank(); i++; while (i < lines.length && lines[i].trim() !== "});") i++; i++; continue; }
    if (L.indexOf("v213 dot C") >= 0 && L.indexOf("12 muc ngu phap ZH moi") >= 0) { popBlank(); i++; while (i < lines.length && lines[i].trim() !== "]);") i++; i++; while (i < lines.length && lines[i].trim() === "") i++; continue; }
    if (/^\s*"/.test(L) && L.indexOf("我把手机弄坏了") >= 0) { i++; continue; }
    if (/^\s*\{\s*q:/.test(L) && L.indexOf("弄坏") >= 0) { i++; continue; }
    if (L.indexOf("EN Band 0 +120 the") >= 0) { i++; while (i < lines.length && lines[i].indexOf("push.apply(CONTENT.vocab, IELTS_VOCAB_BAND0_D)") < 0) i++; i++; continue; }
    if (L.indexOf("HSK6 +200 the") >= 0) { i++; while (i < lines.length && lines[i].indexOf("push.apply(CONTENT.zhVocab, ZH_VOCAB_HSK6_D)") < 0) i++; i++; continue; }
    out.push(L); i++;
  }
  return out;
};
/* SUA v214: loc dong trong 2 phia (noBlank, nhu probe v201) + chuan hoa dau phay
   the cuoi bo (normLastCardComma, da port o tren) truoc khi so sanh — dong trong
   thua do doi khoi (d) ve cuoi file + dau phay the MERGED214 cuoi bo la dinh dang,
   khong phai noi dung. */
const noBlank196 = (arr) => arr.filter(L => L.trim() !== "");
/* SUA v218: loai khoi ngu phap ZH moi (242 muc GF0025-2021 cap 1-6, push block
   cuoi ZH_GRAMMAR, bat dau bang v218-l1-01) truoc khi so sanh — noi dung da
   kiem o probe v218 test_v218_zh_grammar.js. */
const stripV218_196 = (lines) => {
  const out = []; let i = 0;
  while (i < lines.length) {
    const L = lines[i];
    if (L.indexOf("ZH_GRAMMAR.push.apply(ZH_GRAMMAR, [") >= 0 && (lines[i + 2] || "").indexOf("v218-l1-01") >= 0) { i++; while (i < lines.length && lines[i].trim() !== "]);") i++; i++; continue; }
    out.push(L); i++;
  }
  return out;
};
/* SUA 20/11 v225: loai cac dong v225 chen/sua trong content-new.js truoc khi so sanh
   (noi dung da kiem o probe v225 test_v225_en_c2_coverage.js):
   - chen 5 dong: RB_CHAPTER_MAP Band 8,5; RB_PRON_TOPICS Band 8,5; CL_GUIDEBOOKS Band 8,5;
     RB_STAGE_INFO Band 8,5; MILESTONES.en Band 8,5 (cot moc moi).
   - hoan 4 dong sua ve dang cu: 2 danh sach bands (bo ', "Band 8,5"'), comment ROADMAP-1
     (14 chuong -> 13 chuong), next cua Band 7,5+ (ve cau 'Het lo trinh...' cu).
   - 2 khoi append cuoi file (IELTS_VOCAB_EXPAND_C2 950 the + IELTS_GRAMMAR_EXPAND_C2 12 muc,
     tu dong 121349) nam NGOAI pham vi so sanh (backup chi 79325 dong) nen khong can loai. */
const stripV225_196 = (lines) => {
  const out = [];
  function isInsert225(L) {
    return L.indexOf('{ band: "Band 8,5", title: "Thành thạo như người bản địa"') >= 0
      || L.indexOf('{"band": "Band 8,5", "title": "Phát âm — Giọng điệu tinh tế cấp C2"') >= 0
      || L.indexOf('"Band 8,5": { grammar: ["Mệnh đề nhượng bộ nâng cao"') >= 0
      || L.indexOf('"Band 8,5": { stage: "Chặng 13 — Thành thạo như người bản địa"') >= 0
      || L.indexOf('"Band 8,5": { kind: "speak", title: "Nói: Thuyết trình quan điểm phức tạp có sắc thái"') >= 0;
  }
  for (const L of lines) {
    if (isInsert225(L)) {
      /* merge chen muc moi ngay sau muc cuoi cu + them dau phay vao dong muc cuoi cu
         (dong 515/575/870: '},' vs '}' o backup) — bo dau phay do de dong truoc khoi phuc dang cu */
      if (out.length) out[out.length - 1] = out[out.length - 1].replace(/},$/, "}");
      continue;
    }
    let M = L;
    if (M.indexOf('"Band 7,0", "Band 7,5+", "Band 8,5"];') >= 0) M = M.replace('"Band 7,0", "Band 7,5+", "Band 8,5"];', '"Band 7,0", "Band 7,5+"];');
    if (M.indexOf("(14 chuong, N10)") >= 0) M = M.replace("(14 chuong, N10)", "(13 chuong, N10)");
    if (M.indexOf('  "Band 7,5+": { stage:') >= 0) M = M.replace('next: "Sang Chặng 13 để chạm mức C2 — dùng tiếng Anh chính xác, tinh tế như người bản địa."', 'next: "Hết lộ trình IELTS của web — tiếp tục bằng thi thử đầy đủ, đọc/nghe thêm ở mức C1, hoặc học chuyên sâu theo nhu cầu (học thuật, nghề nghiệp)."');
    out.push(M);
  }
  return out;
};
/* SUA 20/11 v226: loai cac dong v226 chen/sua trong content-new.js truoc khi so sanh
   (noi dung da kiem o probe v226 — TC_VOCAB 290 bo/4350 the -> 319 bo/4775 the):
   - chen 3 dong cuoi file: comment // v226, khoi var TC_VOCAB_EXPAND_V226 (1 dong dai),
     dong TC_VOCAB.push.apply — nam NGOAI pham vi so sanh (backup chi 79325 dong)
     nhung van loai cho sach; khong co dau phay can bo o dong truoc (dong push.apply cu
     ket thuc bang ';', dong comment bat dau bang '//').
   - sua 1 dong giua file (dong 27884): chen xen ke 29 buoc tu vung v290-v318 vao steps
     cua chang 450 — bo 29 id khoi steps (regex, da kiem: bo xong dong khop y dong
     backup-v226-pre). Marker dong chang 450 duy nhat (grep=1).
   - dong 65789 (danh sach tong hop) da co v290-v318 tu trong backup nen KHONG dong vao. */
const stripV226_196 = (lines) => {
  const out = [];
  for (const L of lines) {
    if (L.indexOf("// v226 (20/11/2026)") === 0) continue;
    if (L.indexOf("var TC_VOCAB_EXPAND_V226 = [") >= 0) continue;
    if (L.indexOf("TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND_V226);") >= 0) continue;
    let M = L;
    if (M.indexOf('{ score: 450, title: "Chặng 450 — Nền công sở", steps: [') === 0) M = M.replace(/, "v(29[0-9]|3[01][0-9])"/g, "");
    out.push(M);
  }
  return out;
};
/* SUA 23/12 v315 F5b (P2-S2-13/P2-S3-05/P2-S3-06): loai cac dong chen/sua cua F5b khoi pham vi
   so sanh tien to v196 (backup-v197-pre): 1 dong glossary CEFR +/-, 4 dong
   RB_CHAPTER_MAP moi + tra dau phay dong map Band 8,5, 4 dong RB_STAGE_INFO moi
   + tra dau phay dong stage Band 8,5 + khoi phuc 5 chuoi stage (next x3, learn x2),
   4 dong MILESTONES.en moi + tra dau phay dong milestone Band 8,5, khoi pointer IIFE
   (comment marker v315 F5b P2-S2-13 + khoi (function(){...})();, 17 dong),
   khoi comment T5 3 dong (marker v315 F5b P2-S3-05).
   SUA 23/12 (vong 2): ban dau chi go map/glossary/pointer — thieu 4 dong stage nam
   TRONG tien to (RB_STAGE_INFO o dong strip ~50741) lam lech 24.680 dong sau do;
   bo sung stage/milestone/next/learn/comment T5 moi khop snapshot 0 diff.
   BAK khong co marker -> no-op. Noi dung moi da pin rieng o
   test_interface_roadmap.js (R1/R2) + test_v212_cefr_frame.js (D12e/D13e). */
const stripV315F5b_196 = (lines) => {
  if (!lines.some(function (L) { return L.indexOf("/* v315 F5b P2-S2-13") >= 0; })) return lines;
  const out = [];
  for (const L of lines) {
    if (L.indexOf('{ t: "CEFR +/−"') >= 0) continue;
    if (L.indexOf('{ band: "Band 1,0"') >= 0 || L.indexOf('{ band: "Band 1,5"') >= 0 || L.indexOf('{ band: "Band 8,0"') >= 0 || L.indexOf('{ band: "Band 9,0"') >= 0) {
      if (out.length && out[out.length - 1].indexOf('"Band 8,5"') >= 0) out[out.length - 1] = out[out.length - 1].replace(/},$/, "}");
      continue;
    }
    if (L.indexOf('"Band 1,0": { stage:') >= 0 || L.indexOf('"Band 1,5": { stage:') >= 0 || L.indexOf('"Band 8,0": { stage:') >= 0 || L.indexOf('"Band 9,0": { stage:') >= 0) {
      if (out.length && out[out.length - 1].indexOf('"Band 8,5"') >= 0) out[out.length - 1] = out[out.length - 1].replace(/},$/, "}");
      continue;
    }
    if (L.indexOf('"Band 1,0": { kind:') >= 0 || L.indexOf('"Band 1,5": { kind:') >= 0 || L.indexOf('"Band 8,0": { kind:') >= 0 || L.indexOf('"Band 9,0": { kind:') >= 0) {
      if (out.length && out[out.length - 1].indexOf('"Band 8,5"') >= 0) out[out.length - 1] = out[out.length - 1].replace(/},$/, "}");
      continue;
    }
    out.push(L);
  }
  /* khoi pointer: cat chinh xac 17 dong tu marker toi '  })();' */
  var s0 = -1;
  for (var i = 0; i < out.length; i++) if (out[i].indexOf("/* v315 F5b P2-S2-13") >= 0) { s0 = i; break; }
  if (s0 < 0) throw new Error("stripV315F5b_196: mat marker pointer (da thay o buoc truoc?)");
  var e = -1;
  for (var j = s0; j < out.length; j++) if (out[j].indexOf("})();") >= 0) { e = j; break; }
  if (e < 0) throw new Error("stripV315F5b_196: khong tim thay dong dong khoi pointer");
  if (e - s0 + 1 !== 17) throw new Error("stripV315F5b_196: khoi pointer dai " + (e - s0 + 1) + " dong, ky vong 17");
  out.splice(s0, e - s0 + 1);
  /* khoi phuc 5 chuoi stage (next x3, learn x2) + go comment T5 3 dong */
  var txt = out.join("\n");
  var STAGE_RESTORE_196 = [
    ["next: \"Sang Chặng đệm 1 (Band 1,0) để củng cố nền tảng, rồi tới Chặng 1 để học câu đơn hoàn chỉnh ở thì hiện tại.\"", "next: \"Sang Chặng 1 để học câu đơn hoàn chỉnh ở thì hiện tại.\""],
    ["learn: \"Ngữ pháp: tương lai trong quá khứ, bị động với get và hai tân ngữ, khuyết thiếu", "learn: \"Ngữ pháp: khuyết thiếu"],
    ["next: \"Sang Chặng nâng cao 1 (Band 8,0) rồi tới Chặng 13 để chạm mức C2 — dùng tiếng Anh chính xác, tinh tế như người bản địa.\"", "next: \"Sang Chặng 13 để chạm mức C2 — dùng tiếng Anh chính xác, tinh tế như người bản địa.\""],
    ["learn: \"Ngữ pháp: nhượng bộ nâng cao, giả định nâng cao, đảo ngữ đồng tình, trạng từ giữa/đầu câu,", "learn: \"Ngữ pháp: nhượng bộ nâng cao, giả định nâng cao, đảo ngữ đồng tình, tương lai trong quá khứ, bị động với get và hai tân ngữ, trạng từ giữa/đầu câu,"],
    ["next: \"Sang Chặng nâng cao 2 (Band 9,0) để ôn lại toàn bộ mức C2. Sau đó hết lộ trình IELTS của web — tiếp tục bằng thi thử đầy đủ, đọc/nghe thêm ở mức C2, hoặc học chuyên sâu theo nhu cầu (học thuật, nghề nghiệp).\"", "next: \"Hết lộ trình IELTS của web — tiếp tục bằng thi thử đầy đủ, đọc/nghe thêm ở mức C2, hoặc học chuyên sâu theo nhu cầu (học thuật, nghề nghiệp).\""]
  ];
  STAGE_RESTORE_196.forEach(function (p) {
    var c = txt.split(p[0]).length - 1;
    if (c !== 1) throw new Error("stripV315F5b_196: chuoi stage tim thay " + c + ", ky vong 1: " + p[0].slice(0, 40));
    txt = txt.split(p[0]).join(p[1]);
  });
  var t5m = txt.indexOf("/* v315 F5b P2-S3-05:");
  if (t5m < 0) throw new Error("stripV315F5b_196: mat marker comment T5");
  var t5e = txt.indexOf("*/", t5m);
  if (t5e < 0) throw new Error("stripV315F5b_196: mat dong dong comment T5");
  var t5after = (txt[t5e + 2] === "\n") ? t5e + 3 : t5e + 2;
  txt = txt.slice(0, t5m) + txt.slice(t5after);
  /* khoi phuc in-place trong tien to: type TC_WRITE x21, status T5 x3+1 + fallback, quiz TP 30 cau ve 4 lua chon
     (SUA 23/12 vong 3: snapshot lech 22 dong — 12 quiz + 4 T5 + 6 TC_WRITE — do ban dau chi go dong chen) */
  function mustRep196(a, b, n, what) {
    var c = txt.split(a).length - 1;
    if (c !== n) throw new Error("stripV315F5b_196: " + what + " tim thay " + c + ", ky vong " + n);
    txt = txt.split(a).join(b);
  }
  mustRep196('type: "Dạng chuyển thể", ', "", 21, "type Dang chuyen the");
  mustRep196('"status": "pool"', '"status": "soon"', 3, "T5 status co khoang trang");
  mustRep196('"status":"pool"', '"status":"soon"', 2, "T5 status compact (W4+W5)"); // SUA 25/12 v317 W2-L5: W5 them c4 pool (T5_CHECK_W5 content-new.js:122298), 1->2
  mustRep196('|| "pool"', '|| "soon"', 1, "T5 fallback t5StepMeta");
  var QUIZ_PAIRS_196 = [
    ["{ q: \"Điền đúng: '저___ 학생입니다.'\", o: [\"는\", \"가\", \"은\", \"이\"], a: 0, why: \"저 kết thúc bằng nguyên âm ㅓ nên dùng 는 để đánh dấu chủ đề.\" }", "{ q: \"Điền đúng: '저___ 학생입니다.'\", o: [\"는\", \"가\", \"을\", \"은\"], a: 0, why: \"저 kết thúc bằng nguyên âm ㅓ nên dùng 는 để đánh dấu chủ đề.\" }"],
    ["{ q: \"Điền đúng: '책___ 있어요.' (Có sách — thông tin mới)\", o: [\"은\", \"이\", \"는\", \"가\"], a: 1, why: \"책 kết thúc bằng phụ âm ㄱ nên chủ ngữ mới dùng 이.\" }", "{ q: \"Điền đúng: '책___ 있어요.' (Có sách — thông tin mới)\", o: [\"은\", \"이\", \"는\", \"가\"], a: 1, why: \"책 kết thúc bằng phụ âm ㄱ nên chủ ngữ mới dùng 이.\" }"],
    ["{ q: \"Câu nào nhấn mạnh 'ai' làm việc đó: 'Ai đi học?'\", o: [\"저는 학교에 가요.\", \"제가 학교에 가요.\", \"저가 학교에 가요.\", \"저도 학교에 가요.\"], a: 1, why: \"제가 (저 + 가) nhấn mạnh chính 'tôi' là người đi học.\" }", "{ q: \"Câu nào nhấn mạnh 'ai' làm việc đó: 'Ai đi học?'\", o: [\"저는 학교에 가요.\", \"제가 학교에 가요.\", \"저를 학교에 가요.\", \"저가 학교에 가요.\"], a: 1, why: \"제가 (저 + 가) nhấn mạnh chính 'tôi' là người đi học.\" }"],
    ["{ q: \"Điền đúng: '날씨___ 좋아요.' (nói về thời tiết chung)\", o: [\"가\", \"는\", \"은\", \"이\"], a: 1, why: \"날씨 kết thúc bằng nguyên âm ㅣ nên dùng 는 cho chủ đề đã biết.\" }", "{ q: \"Điền đúng: '날씨___ 좋아요.' (nói về thời tiết chung)\", o: [\"가\", \"는\", \"를\", \"은\"], a: 1, why: \"씨 kết thúc bằng nguyên âm ㅣ nên dùng 는 cho chủ đề đã biết.\" }"],
    ["{ q: \"Điền đúng: '누구___ 왔어요?' (Ai đã đến?)\", o: [\"는\", \"가\", \"이\", \"은\"], a: 1, why: \"구 kết thúc bằng nguyên âm ㅜ nên chủ ngữ nghi vấn dùng 가.\" }", "{ q: \"Điền đúng: '누구___ 왔어요?' (Ai đã đến?)\", o: [\"는\", \"가\", \"에\", \"이\"], a: 1, why: \"구 kết thúc bằng nguyên âm ㅜ nên chủ ngữ nghi vấn dùng 가.\" }"],
    ["{ q: \"Điền đúng: '이 옷___ 비싸요.' (nói về chiếc áo này)\", o: [\"이\", \"은\", \"는\", \"가\"], a: 1, why: \"옷 kết thúc bằng phụ âm ㅅ nên chủ đề dùng 은.\" }", "{ q: \"Điền đúng: '이 옷___ 비싸요.' (nói về chiếc áo này)\", o: [\"이\", \"은\", \"를\", \"는\"], a: 1, why: \"옷 kết thúc bằng phụ âm ㅅ nên chủ đề dùng 은.\" }"],
    ["{ q: \"Điền đúng: '사과___ 바나나를 샀어요.'\", o: [\"와\", \"을\", \"과\", \"도\"], a: 0, why: \"사과 kết thúc bằng nguyên âm ㅘ nên dùng -와 để nối.\" }", "{ q: \"Điền đúng: '사과___ 바나나를 샀어요.'\", o: [\"와\", \"을\", \"에서\", \"과\"], a: 0, why: \"사과 kết thúc bằng nguyên âm ㅘ nên dùng -와 để nối.\" }"],
    ["{ q: \"Điền đúng: '책___ 공책이 있어요.'\", o: [\"과\", \"와\", \"을\", \"이나\"], a: 0, why: \"책 kết thúc bằng phụ âm ㄱ nên dùng -과 để nối. 책이나 공책이 있어요 đúng ngữ pháp với nghĩa 'Có sách hoặc vở', không phải 'Có sách và vở'.\" }", "{ q: \"Điền đúng: '책___ 공책이 있어요.'\", o: [\"과\", \"와\", \"을\", \"에서\"], a: 0, why: \"책 kết thúc bằng phụ âm ㄱ nên dùng -과 để nối.\" }"],
    ["{ q: \"Chọn câu đúng: 'Tôi và bạn tôi đi học.'\", o: [\"저와 제 친구는 학교에 가요.\", \"저을 제 친구는 학교에 가요.\", \"저과 제 친구는 학교에 가요.\", \"저와 제 친구를 학교에 가요.\"], a: 0, why: \"저 kết thúc bằng nguyên âm ㅓ nên dùng -와.\" }", "{ q: \"Chọn câu đúng: 'Tôi và bạn tôi đi học.'\", o: [\"저와 제 친구는 학교에 가요.\", \"저을 제 친구는 학교에 가요.\", \"저에서 제 친구는 학교에 가요.\", \"저과 제 친구는 학교에 가요.\"], a: 0, why: \"저 kết thúc bằng nguyên âm ㅓ nên dùng -와.\" }"],
    ["{ q: \"-와/과 khác -하고 ở điểm nào?\", o: [\"-와/과 trang trọng hơn, thiên về văn viết\", \"-와/과 chỉ dùng sau phụ âm\", \"-와/과 nối động từ\", \"-와/과 chỉ dùng trong văn nói thân mật\"], a: 0, why: \"-와/과 và -하고 cùng nghĩa 'và'; -와/과 trang trọng hơn, còn -하고 thân mật hơn.\" }", "{ q: \"-와/과 khác -하고 ở điểm nào?\", o: [\"-와/과 trang trọng hơn, thiên về văn viết\", \"-와/과 chỉ dùng sau phụ âm\", \"-와/과 nối động từ\", \"-와/과 nối hai câu với nhau\"], a: 0, why: \"-와/과 và -하고 cùng nghĩa 'và'; -와/과 trang trọng hơn, còn -하고 thân mật hơn.\" }"],
    ["{ q: \"Điền đúng: '한국___ 일본에 가요.' (Hàn Quốc và Nhật Bản)\", o: [\"과\", \"와\", \"을\", \"이나\"], a: 0, why: \"한국 kết thúc bằng phụ âm ㄱ nên dùng -과; 와 dùng sau nguyên âm, 을 là tiểu từ tân ngữ.\" }", "{ q: \"Điền đúng: '한국___ 일본에 가요.' (Hàn Quốc và Nhật Bản)\", o: [\"과\", \"와\", \"을\", \"에서\"], a: 0, why: \"한국 kết thúc bằng phụ âm ㄱ nên dùng -과; 와 dùng sau nguyên âm, 을 là tiểu từ tân ngữ.\" }"],
    ["{ q: \"Chọn câu SAI:\", o: [\"사과와 바나나를 샀어요.\", \"책과 공책이 있어요.\", \"밥과 먹어요.\", \"밥과 김치를 먹어요.\"], a: 2, why: \"-와/과 chỉ nối danh từ; 'ăn cơm' là 밥을 먹어요, không dùng -와/과 trước động từ.\" }", "{ q: \"Chọn câu SAI:\", o: [\"사과와 바나나를 샀어요.\", \"책과 공책이 있어요.\", \"밥과 먹어요.\", \"한국과 일본에 가요.\"], a: 2, why: \"-와/과 chỉ nối danh từ; 'ăn cơm' là 밥을 먹어요, không dùng -와/과 trước động từ.\" }"],
    ["{ q: \"Chọn đúng: 'Hôm qua tôi đã đi học.'\", o: [\"어제 학교에 가요.\", \"어제 학교에 갔어요.\", \"어제 학교에 가았어요.\", \"어제 학교에 가었어요.\"], a: 1, why: \"가다 bỏ 다 thành 가, nguyên âm ㅏ nên dùng 았어요 → 갔어요.\" }", "{ q: \"Chọn đúng: 'Hôm qua tôi đã đi học.'\", o: [\"어제 학교에 가요.\", \"어제 학교에 갔어요.\", \"어제 학교에 갈 거예요.\", \"어제 학교에 가았어요.\"], a: 1, why: \"가다 bỏ 다 thành 가, nguyên âm ㅏ nên dùng 았어요 → 갔어요.\" }"],
    ["{ q: \"Chọn đúng: 'Tôi đã ăn cơm.'\", o: [\"밥을 먹어요.\", \"밥을 먹었어요.\", \"밥을 먹았어요.\", \"밥을 먹겠어요.\"], a: 1, why: \"먹다 có nguyên âm ㅓ (không phải ㅏ/ㅗ) nên dùng 었어요 → 먹었어요.\" }", "{ q: \"Chọn đúng: 'Tôi đã ăn cơm.'\", o: [\"밥을 먹어요.\", \"밥을 먹었어요.\", \"밥을 먹을 거예요.\", \"밥을 먹았어요.\"], a: 1, why: \"먹다 có nguyên âm ㅓ (không phải ㅏ/ㅗ) nên dùng 었어요 → 먹었어요.\" }"],
    ["{ q: \"Chọn đúng: 'Tôi đã học bài.' (공부하다)\", o: [\"공부해요.\", \"공부했어요.\", \"공부해었어요.\", \"공부하겠어요.\"], a: 1, why: \"하다 thành 했어요 trong quá khứ.\" }", "{ q: \"Chọn đúng: 'Tôi đã học bài.' (공부하다)\", o: [\"공부해요.\", \"공부했어요.\", \"공부할 거예요.\", \"공부해었어요.\"], a: 1, why: \"하다 thành 했어요 trong quá khứ.\" }"],
    ["{ q: \"Chọn đúng: 'Tôi đã xem phim.' (보다 → 봐요)\", o: [\"영화를 봐요.\", \"영화를 봤어요.\", \"영화를 봐았어요.\", \"영화를 볼 거예요.\"], a: 1, why: \"보다 thành 봐, nguyên âm ㅏ nên dùng 았어요 → 봤어요.\" }", "{ q: \"Chọn đúng: 'Tôi đã xem phim.' (보다 → 봐요)\", o: [\"영화를 봐요.\", \"영화를 봤어요.\", \"영화를 볼 거예요.\", \"영화를 봐았어요.\"], a: 1, why: \"보다 thành 봐, nguyên âm ㅏ nên dùng 았어요 → 봤어요.\" }"],
    ["{ q: \"Câu nào ở quá khứ?\", o: [\"저는 커피를 마셔요.\", \"저는 커피를 마셨어요.\", \"저는 커피를 마았어요.\", \"저는 커피를 마실 거예요.\"], a: 1, why: \"마셨어요 là dạng quá khứ của 마시다.\" }", "{ q: \"Câu nào ở quá khứ?\", o: [\"저는 커피를 마셔요.\", \"저는 커피를 마셨어요.\", \"저는 커피를 마실 거예요.\", \"저는 커피를 마았어요.\"], a: 1, why: \"마셨어요 là dạng quá khứ của 마시다.\" }"],
    ["{ q: \"Điền đúng: '어제 친구를 ___.' (gặp)\", o: [\"만나요\", \"만났어요\", \"만나었어요\", \"만나했어요\"], a: 1, why: \"만나다 có nguyên âm ㅏ nên quá khứ là 만났어요.\" }", "{ q: \"Điền đúng: '어제 친구를 ___.' (gặp)\", o: [\"만나요\", \"만났어요\", \"만날 거예요\", \"만나었어요\"], a: 1, why: \"만나다 có nguyên âm ㅏ nên quá khứ là 만났어요.\" }"],
    ["{ q: \"Điền đúng: '여기서 담배를 피우지 ___.'\", o: [\"마세요\", \"주세요\", \"세요\", \"않아요\"], a: 0, why: \"Cấm làm gì dùng -지 마세요; 주세요 là nhờ làm, 세요 là kính ngữ chung.\" }", "{ q: \"Điền đúng: '여기서 담배를 피우지 ___.'\", o: [\"마세요\", \"주세요\", \"세요\", \"마요\"], a: 0, why: \"Cấm làm gì dùng -지 마세요; 주세요 là nhờ làm, 세요 là kính ngữ chung.\" }"],
    ["{ q: \"Chọn câu đúng: 'Xin đừng chụp ảnh.'\", o: [\"사진을 찍지 마세요.\", \"사진을 찍어 주세요.\", \"사진을 찍지 마.\", \"사진을 찍어 마세요.\"], a: 0, why: \"Cấm dùng 찍지 마세요.\" }", "{ q: \"Chọn câu đúng: 'Xin đừng chụp ảnh.'\", o: [\"사진을 찍지 마세요.\", \"사진을 찍어 주세요.\", \"사진을 찍을까요?\", \"사진을 찍지 마.\"], a: 0, why: \"Cấm dùng 찍지 마세요.\" }"],
    ["{ q: \"Điền đúng: '도서관에서 떠들지 ___.' (Xin đừng ồn ào trong thư viện.)\", o: [\"마세요\", \"주세요\", \"세요\", \"마\"], a: 0, why: \"떠들다 + -지 마세요 = 떠들지 마세요.\" }", "{ q: \"Điền đúng: '도서관에서 떠들지 ___.' (Xin đừng ồn ào trong thư viện.)\", o: [\"마세요\", \"주세요\", \"아요\", \"세요\"], a: 0, why: \"떠들다 + -지 마세요 = 떠들지 마세요.\" }"],
    ["{ q: \"'들어가지 마세요' có nghĩa là gì?\", o: [\"Xin đừng vào.\", \"Xin hãy vào.\", \"Xin đừng ra.\", \"Xin đừng đi.\"], a: 0, why: \"들어가다 + -지 마세요 = đừng vào.\" }", "{ q: \"'들어가지 마세요' có nghĩa là gì?\", o: [\"Xin đừng vào.\", \"Xin hãy vào.\", \"Bạn có vào không?\", \"Xin đừng ra.\"], a: 0, why: \"들어가다 + -지 마세요 = đừng vào.\" }"],
    ["{ q: \"Điền đúng: '이것을 만지지 ___.' (Xin đừng chạm vào cái này.)\", o: [\"마세요\", \"주세요\", \"까요\", \"않아요\"], a: 0, why: \"만지다 + -지 마세요 = 만지지 마세요. 만지지 않아요 đúng ngữ pháp với nghĩa 'không chạm vào' (câu kể), không phải lời cấm 'đừng chạm vào' mà câu hỏi yêu cầu.\" }", "{ q: \"Điền đúng: '이것을 만지지 ___.' (Xin đừng chạm vào cái này.)\", o: [\"마세요\", \"주세요\", \"까요\", \"아요\"], a: 0, why: \"만지다 + -지 마세요 = 만지지 마세요.\" }"],
    ["{ q: \"Chọn câu SAI:\", o: [\"사진을 찍지 마세요.\", \"여기서 피우지 마세요.\", \"밥을 먹지 주세요.\", \"밥을 먹지 마세요.\"], a: 2, why: \"-지 마세요 là mẫu cấm; '먹지 주세요' không phải dạng đúng (nhờ ăn giúp là 먹어 주세요).\" }", "{ q: \"Chọn câu SAI:\", o: [\"사진을 찍지 마세요.\", \"여기서 피우지 마세요.\", \"밥을 먹지 주세요.\", \"도서관에서 떠들지 마세요.\"], a: 2, why: \"-지 마세요 là mẫu cấm; '먹지 주세요' không phải dạng đúng (nhờ ăn giúp là 먹어 주세요).\" }"],
    ["{ q: \"Điền đúng: '지금 밥을 먹고 ___.' (Bây giờ tôi đang ăn cơm.)\", o: [\"있어요\", \"봤어요\", \"왔어요\", \"있었어요\"], a: 0, why: \"Đang ăn dùng 먹고 있어요.\" }", "{ q: \"Điền đúng: '지금 밥을 먹고 ___.' (Bây giờ tôi đang ăn cơm.)\", o: [\"있어요\", \"가요\", \"봤어요\", \"왔어요\"], a: 0, why: \"Đang ăn dùng 먹고 있어요.\" }"],
    ["{ q: \"Chọn câu đúng: 'Tôi đang học tiếng Hàn.'\", o: [\"저는 한국어를 공부하고 있어요.\", \"저는 한국어를 공부해요.\", \"저는 한국어를 공부했어요.\", \"저는 한국어를 공부해 있어요.\"], a: 0, why: \"Đang học dùng 공부하고 있어요; 공부해요 là hiện tại chung, 공부했어요 là quá khứ.\" }", "{ q: \"Chọn câu đúng: 'Tôi đang học tiếng Hàn.'\", o: [\"저는 한국어를 공부하고 있어요.\", \"저는 한국어를 공부해요.\", \"저는 한국어를 공부했어요.\", \"저는 한국어를 공부하고 왔어요.\"], a: 0, why: \"Đang học dùng 공부하고 있어요; 공부해요 là hiện tại chung, 공부했어요 là quá khứ.\" }"],
    ["{ q: \"Điền đúng: '지금 뭐 하고 ___.' (Bây giờ bạn đang làm gì?)\", o: [\"있어요\", \"세요\", \"했어요\", \"있었어요\"], a: 0, why: \"뭐 하고 있어요? = đang làm gì?\" }", "{ q: \"Điền đúng: '지금 뭐 하고 ___.' (Bây giờ bạn đang làm gì?)\", o: [\"있어요\", \"세요\", \"까요\", \"했어요\"], a: 0, why: \"뭐 하고 있어요? = đang làm gì?\" }"],
    ["{ q: \"'지금 자고 있어요' có nghĩa là gì?\", o: [\"Bây giờ tôi đang ngủ.\", \"Bây giờ tôi đã ngủ.\", \"Bây giờ tôi đang thức.\", \"Bây giờ tôi sẽ ngủ.\"], a: 0, why: \"자다 + -고 있다 = 자고 있다, đang ngủ.\" }", "{ q: \"'지금 자고 있어요' có nghĩa là gì?\", o: [\"Bây giờ tôi đang ngủ.\", \"Bây giờ tôi đã ngủ.\", \"Bây giờ tôi sẽ ngủ.\", \"Bây giờ tôi đang thức.\"], a: 0, why: \"자다 + -고 있다 = 자고 있다, đang ngủ.\" }"],
    ["{ q: \"Điền đúng: '친구가 지금 책을 읽고 ___.' (Bạn tôi đang đọc sách.)\", o: [\"있어요\", \"봤어요\", \"보세요\", \"왔어요\"], a: 0, why: \"Đang đọc dùng 읽고 있어요.\" }", "{ q: \"Điền đúng: '친구가 지금 책을 읽고 ___.' (Bạn tôi đang đọc sách.)\", o: [\"있어요\", \"봤어요\", \"가요\", \"보세요\"], a: 0, why: \"Đang đọc dùng 읽고 있어요.\" }"],
    ["{ q: \"Chọn câu SAI:\", o: [\"지금 밥을 먹고 있어요.\", \"저는 한국어를 공부하고 있어요.\", \"지금 밥을 먹고 있다요.\", \"지금 한국어를 공부하고 있어요.\"], a: 2, why: \"Đuôi đúng là 있어요; '있다요' không phải dạng đúng.\" }", "{ q: \"Chọn câu SAI:\", o: [\"지금 밥을 먹고 있어요.\", \"저는 한국어를 공부하고 있어요.\", \"지금 밥을 먹고 있다요.\", \"지금 자고 있어요.\"], a: 2, why: \"Đuôi đúng là 있어요; '있다요' không phải dạng đúng.\" }"]
  ];
  QUIZ_PAIRS_196.forEach(function (p) { mustRep196(p[0], p[1], 1, "quiz: " + p[1].slice(0, 50)); });
  return txt.split("\n");
};

const bakLines196 = normLastCardComma(noBlank196(stripV214Bak(stripV216Bak(contentNewBak.split("\n"))))), curLines196 = normLastCardComma(noBlank196(stripV226_196(stripV218_196(stripV212_196(stripV210_196(stripV208_196(stripV207_196(stripV204_196(stripV203_196(stripV213_196(stripV214Cur(stripV216Cur(stripV225_196(stripV315F5b_196(contentNewSrc.split("\n"))))))))))))))));
let badLine196 = 0; const badEx196 = [];
/* chi so phan dau (bang so dong backup, tru dong rong cuoi do file ket thuc bang
   xuong dong) — phan them vao cuoi la cua v197-v201, da kiem o probe rieng */
const n196 = bakLines196.length - (bakLines196[bakLines196.length - 1] === "" ? 1 : 0);
/* SUA 02/12 v274 — TAI SINH expected (snapshot) thay cho so sanh 0-diff voi backup v196:
   content-new.js hien tai da doi that 1.423 hunk / 33.348 dong (43,6% tien to
   76.540 dong) so voi backup v196 (backup-v197-pre): chuoi strip hien tai chi
   phu toi v226, trong khi cac ban v227-v273 sua that noi dung (vd v266 bo
   truong seg 44 am, v267 doi level, mo rong steps chang 450 + TP_STAGE_EXPAND16,
   viet lai why tieng Anh, sua ipa/r) + dedup v274 (xoa 96 the trung EN). Keo dai
   strip qua 47 ban nua la khong kha thi va de sai; snapshot dong bang noi dung
   hien tai DA KIEM CHUNG (content-new.js md5 89786680, content.js 2ce2c0e8;
   dem lai runtime: 7.656 the EN / 377 bo / 0 trung) lam expected moi.
   - File snapshot: v196_expected_cur_v274.txt = curLines196[0..n196) (tien to
     da strip, cung pipeline nhu check cu; sha256 e98eafdab03cc09e... (tai sinh lai 03/12 v276; truoc do 7c95cf646677fe32f6a4...)). Check moi: so
     sanh chinh xac tung dong voi snapshot (0 diff). Noi dung them vao CUOI file
     (sau n196) van khong thuoc pham vi check nay (nhu cu).
   - So sanh voi backup v196 giu lai o duoi dang DIAG (chi in so dong lech,
     khong tinh PASS/FAIL) de van doi chieu lich su duoc.
   - TAI SINH LAI snapshot (chi khi ban moi doi that noi dung trong tien to va
     da kiem chung dung): V196_REGEN_EXPECTED=1 node test_v196_sidebar_labels.js
     — lenh nay GHI DE file snapshot; khong bao gio chay de lam test PASS mu.
     (tai sinh lai 05/12 v284; sha256 f5a8643a2e6bdaf40584da90c369532ded0f939b1d886a6f8b004ea46c68051f; truoc do e98eafdab03cc09e...)
   SUA 03/12 v275: tai sinh lai sau khi kiem chung 4 dong diff chi la gom van hoa TP (chang 0-3 bo 2 muc moi chang). SUA 03/12 v276: tai sinh lai sau khi kiem chung 14 dong diff chi la sua dan xen Band 8,5 (comment+var pronFirst 6, else-if Phat am 1, comment+if idx 2 4, comment F2 3) + 14 dong cuoi truot khoi tien to do chen them; 44 bo C2 moi + taste bud + chauffer + shambles + mo ta chang nam ngoai tien to.
   SUA 03/12 v277: tai sinh lai sau khi kiem chung diff chi la khoi mock moi chen o dong 33260 (880 dong: comment + ZH_MOCK_READ 42 doan + comment + ZH_MOCK_WRITE 36 cau, 78 id zh-mock-*) + truot vi tri — bo khoi 880 dong di thi phan con lai khop expected 0 diff (restBadAfterRealign=0, ca dong cuoi tien to); noi dung mock da kiem o pin test_v277_v14.js 75 checks 0 FAIL.
   SUA 04/12 v278: tai sinh do khoi mock IBT moi (685 dong strip: IBT1_L 33 + IBT1_R 38 + IBT2_L 212 + IBT2_R 365 + IBT2_W 37; 26/26/30/30 cau + 3 nhiem vu Viet, dem that theo khoi; noi dung IBT da kiem o pin test_v278_ibt.js 50/50 0 FAIL). Bo 5 khoi di thi phan con lai chi lech 1 dong 34119 (w5-09 — sua that v277, da kiem render that + pin test_v277_v14.js 75/75; snapshot v277 tai sinh truoc khi sua w5-09 nen giu text cu "5 tu tren").
   SUA 04/12 v278-fixE1/E3: tai sinh lai do sua E1 (rut gon 2 bai mau Viet 53: 319->273 chu, 54: 545->490 chu, tinh ca khoang trang; comment 2->3 dong) + E3 (viet lai 1 phuong an nhieu IBT1_L #13); diff sau can chinh 1 dong comment thua chi con 5 dong E1/E3, noi dung da kiem o pin test_v278_ibt.js 50/50 0 FAIL.
   SUA 05/12 v282: tai sinh lai do §6.7 V7 chuyen dang 61 cau Doc mock trong tien to (25 hunk, dong 50139-50595: MC->MF/MATCH/DLC/TCOMP/COMP/SAQ/MINFO/MH/YNNG, moi cau moi co why trich dung van ban + dap an dung); da kiem diff that tung hunk, 0 hunk la.
   SUA 05/12 v284: tai sinh lai do v284-11 san band raw 0-1 -> 1,0 (2 dong bang reading/listening 323-324: [0, 2.0] -> [2, 2.0], [0, 1.0]) + v284-04d ghi chu do dai "CO CHU Y" (1 dong 1157); da kiem diff that 3 dong, 0 dong la.
   SUA 06/12 v285: tai sinh lai do toan bo tien to doi theo noi dung v285 da kiem (Myers diff vs snapshot v284: 846 hunk / 10.178 dong, 0 hunk la — gom: mock Nghe ZH v285-002 dung lai 58 doan/236 cau -> 187 doan/235 cau theo format HSK 2.0 (da pin test_v277_v14.js 75/75); quet dau cau v285-017; gf v285-015; roleplay id/stage/you/tip v285-004; N-06 v285-021; d5/d7 v285-025/026; comment + now Doc/Nghe v285-028/029; dong v285-033; vi du TP v285-057/058; nhan model TP; ghi chu podcast HSK 3.0; vi 好 v232-F1; sha256 moi 5fd814bb...; snapshot cu a3bffdc4...). KHONG them stripV285 vao chuoi v196: snapshot von la noi dung sau strip, tai sinh la co che dung cua file nay (v275-v284); strip 1 chieu se lam snapshot mat nhay cam voi thay doi sau.
   SUA 06/12 v285 (vong 3): tai sinh lai do 4 fix noi dung sau dot 4 — diff that 8 dong, 0 dong la: fix #3 N-06 three/see/she /i:/ -> /iː/ (2 dong 613/617); fix #2 7 vi du TP vao explain g7/g8/g9/g10/g11/g19/g21 (5 dong trong tien to 53088/53100/53112/53124/53136, g19/g21 ngoai tien to); fix #4 ".。" -> "……" 7 chuoi (1 dong trong tien to 57039 why quiz q3 ma, 6 dong col ngoai tien to); fix #1 chi sua index.html nen khong anh huong snapshot; sha256 moi 6b765d0e9efe749f078082c1d3b1bf6fa2eb56715810912c5fd9eecc7f76e268; snapshot cu 5fd814bb7a0e5d34a77aa46050cf97eb779dbe94118e6a17652b23c0ddbca765. SUA 09/12 v287: tai sinh lai do thay doi noi dung v287 da kiem (Myers diff vs snapshot v286: 663 hunk / 885 dong xoa + 885 dong them, 0 hunk la — F-C L14 580 hunk (661 ghi chu "Phân biệt: " khop 661/661 op l14_edits_v287.json + 2 drop TP trong tien to), F-D ENDUP 55 hunk (66 ghi chu "Ôn lại: ", 66/66), SYS-1 1 hunk, B14 2 hunk, B21 2 hunk, B25 30 hunk (33 cap chunk), + 140 dong cuoi truot khoi tien to do net +140; so test dem 53.715 la lech chi so, khong phai noi dung doi; sha256 moi e6a4b42cb3d95513cdb25b3245ef88b268c1c92047e9dcf8eb526cecb8b5095a; snapshot cu 11c93756378f786b5ab5ea1a3ed82aac9f9c14284668ca8800824f69cf8df77d).
   SUA 18/12 v306: tai sinh lai do (a)/(b)/(c) — 9 dong comment nguon goc bang + RB_SCHEDULE_TEXT + RB_BAND_TABLE [1,1.5]/[11,4.0] + RB_BAND_NOTE + glossary "Ôn giãn cách"; diff 6 hunk da kiem truc tiep bang scratch-v306/probe_v196_diff.js, 0 dong la; snapshot moi sha256 e5df3cd6e996335095c5be74caba147c4388c1ce4e99331bf1a8abf140992df7 (76541 dong); SUA 19/12 v307: tai sinh lai do thay 2 video chet (diff that 1 dong 25643 trong tien to: listenExtra6 ATFJO7WDYuI -> O40jUwWcCiQ, title '2-Hour All-in-One Everyday Chinese: 52 Essential Conversations (HSK 1-2)' + note '52 hoi thoai (an uong, mua sam, di lai, sinh hoat)'; tc-w11 nam ngoai tien to; da kiem diff that 1 dong, 0 dong la; snapshot moi sha256 0dd8269ce4abeda001f6b41f098993dab1f242654f82fdefe90b2da432e47f9e (76541 dong); SUA 19/12 v308: tai sinh lai do Dot A (Myers diff vs snapshot v307: 57 hunk / 2.951 dong, 0 hunk la — gom: comment + code A4 Band 0 11->51 buoc, khoi BK_FORMAT_TC/ZH/TP, video tcStrategy/pronAdv moi, 1 the ZH 凳子, TC_STRATEGY_P347, danh so lai stage TC +1 do chen chang 200 (stage 1->2, 2->3, 3->4, 4->5 + kiem tra cuoi chang), them truong mouth/tipText/mistake cho chu Hangul TP, ex/exv cho the T5, khoi du lieu 2 chang TC moi 200/960 (2.435 dong) + khoi 244 dong, mo ta Band 0 51 buoc; 0 dong xoa noi dung cu (chi sua comment/mo ta/danh so lai); snapshot moi sha256 2e0b69f229e2bd394effc1fdfabfb1c3691fa1ca22ab6b129701c152f61956df (76541 dong)); SUA 20/12 v308 (Dot B verifier): tai sinh lai do thay doi noi dung Dot B da kiem (Myers diff vs snapshot Dot A: 291 hunk / 681 dong, 0 hunk la — I1b r->ɹ, KO-RR H1/H3A/K1/H5 + ㅎ-drop NIKL 제12항, L1 cat script P2, L2 viet lai P1, G2 fix_02 grammar 12 muc + fix_04 cloze 20 muc + fix_07 rename 16 muc, dedup TC 343 the (6497->6154, tu rieng 6153 khong doi), rotation 36 Doc + 1 Ngu phap, video tc-w11 qVp_YiFzxTA -> 0KlC00h5x98, nhan CEFR lo trinh, net ZH 4 chu ho 长 斜钩->竖提 GF 0023-2020, khoi phuc gach noi TP 7 the, sym report r->ɹ; da kiem tung hunk bang classify_v196f/g.py + doi chieu nguon patch; sha256 cu 2e0b69f229e2bd394effc1fdfabfb1c3691fa1ca22ab6b129701c152f61956df, moi b64a9893d20658a284b07c0189fcb27c31a1457cf8ffcb03e436b5446bb8cf24 (76541 dong)); SUA 21/12 v311: tai sinh lai do thay doi noi dung v311 da kiem (Myers diff vs snapshot v308 sandhi: 50 hunk / 567 dong, net 0 — gom: code gom chum TC/TP/ZH 454 dong + khai bao TC/TP/ZH 12+3 dong + adapter ZH zhStepHanKeys/rankMap 25+1+2 dong + khung Noi TP/TC/ZH 3+10+7 dong; van ban: r12 TP + 37 dong TC L-08 (qs/o/a giu nguyen, script/passage chi chen them cau det, r43 list->checklist la chen "check"); 526 dong cuoi truot khoi tien to (da kiem slide-out khop); 0 hunk la; sha256 cu 8817b22b75df0851ab9c3db2ddf618967880701d69b9defb69f7f450ab9e667a, moi 9fd682fbefa680293556590b798bc9fd674afd318c4e49b7265ecc9a94087936 (76541 dong)). */
const V196_EXPECTED_PATH = path.join(DIR, "v196_expected_cur_v274.txt");
let v196Expected = null;
try {
  v196Expected = fs.readFileSync(V196_EXPECTED_PATH, "utf8").split("\n");
  if (v196Expected.length && v196Expected[v196Expected.length - 1] === "") v196Expected.pop();
} catch (e) { v196Expected = null; }
if (process.env.V196_REGEN_EXPECTED === "1") {
  fs.writeFileSync(V196_EXPECTED_PATH, curLines196.slice(0, n196).join("\n") + "\n");
  console.log("V196 REGEN: da ghi lai snapshot " + V196_EXPECTED_PATH + " (" + n196 + " dong) — CHI dung sau khi kiem chung noi dung moi la dung.");
  v196Expected = curLines196.slice(0, n196);
}
if (curLines196.length < n196) { badLine196 = -1; }
else {
  for (let i = 0; i < n196; i++) {
    if (V204_TEXT_196.some(m => bakLines196[i].indexOf(m) >= 0)) continue; // SUA v204: dong viet lai rule/TIP/stem
    /* SUA 17/11 v213: bo qua dong song RB_PH_WAVES, dong explain viet lai
       'Ví dụ trước:' (RB_PRON_TOPICS/FIX + explain EN), dong #112 (title/speak/rule
       mo rong them 坏) — noi dung da kiem o probe v213. */
    if (/^\s*[123]: \[/.test(bakLines196[i]) || /^\s*[123]: \[/.test(curLines196[i])) continue;
    if (bakLines196[i].indexOf('explain: "Ví dụ trước:') >= 0 || curLines196[i].indexOf('explain: "Ví dụ trước:') >= 0) continue;
    if (bakLines196[i].indexOf("弄坏") >= 0 || curLines196[i].indexOf("弄坏") >= 0 || bakLines196[i].indexOf("做坏了") >= 0 || curLines196[i].indexOf("做坏了") >= 0 || bakLines196[i].indexOf("Bổ ngữ kết quả nâng cao — 住/成/开/清楚/坏") >= 0 || curLines196[i].indexOf("Bổ ngữ kết quả nâng cao — 住/成/开/清楚/坏") >= 0) continue;
    if (bakLines196[i] !== curLines196[i] && canonWS216(stripVal202v196(bakLines196[i])) !== canonWS216(stripVal202v196(curLines196[i]))) { badLine196++; if (badEx196.length < 3) badEx196.push("dong " + (i + 1)); }
  }
}
console.log("DIAG v196: content-new.js hien tai khac backup v196 (backup-v197-pre) o " + (badLine196 === -1 ? "SO DONG DOI" : badLine196 + " dong") + " trong tien to " + n196 + " dong — da biet truoc (noi dung doi that tu v227-v273 + dedup v274), khong tinh PASS/FAIL; doi chieu lich su giu o day.");
let v196SnapBad = 0; const v196SnapEx = [];
if (!v196Expected) { v196SnapBad = -2; }
else if (v196Expected.length !== n196) { v196SnapBad = -3; }
else {
  for (let i = 0; i < n196; i++) {
    if (curLines196[i] !== v196Expected[i]) { v196SnapBad++; if (v196SnapEx.length < 3) v196SnapEx.push("dong " + (i + 1)); }
  }
}
check("content-new.js (sau strip v203-v226 + v214/v216) khop snapshot v274 (v196_expected_cur_v274.txt, 0 diff) — SUA 02/12 v274: tai sinh expected tu cay hien tai da kiem chung vi backup v196 da loi thoi (1.423 hunk / 33.348 dong doi that tu v227-v273 + dedup v274); ban moi doi noi dung trong tien to thi tai sinh bang V196_REGEN_EXPECTED=1 sau khi kiem chung; SUA 03/12 v275: tai sinh lai do gom van hoa TP 3/chang (4 dong tien to: chang 0-3 bo s16/o32, r80/s17, r81/o33, r82/s18; cac muc ve chang 4-7 nam ngoai tien to); SUA 03/12 v276: tai sinh lai do sua dan xen Band 8,5 (14 dong tien to + 14 dong cuoi truot khoi pham vi; 44 bo C2 + taste bud + chauffer + shambles + mo ta chang nam ngoai tien to); SUA 03/12 v277: tai sinh lai do khoi mock moi ZH_MOCK_READ/WRITE (880 dong chen o dong 33260, 78 id zh-mock-*, bo khoi di thi khop 0 diff); SUA 04/12 v278: tai sinh do khoi mock IBT moi (685 dong: TP_MOCK_IBT1_L/R 26/26 + TP_MOCK_IBT2_L/R/W 30/30/3; bo 5 khoi di chi con 1 diff w5-09 — sua that v277 da kiem render + pin 75/75; SUA 04/12 v278-fixE1/E3: tai sinh lai do sua E1 (rut gon 2 bai mau Viet 53: 319->273 chu, 54: 545->490 chu, tinh ca khoang trang; comment 2->3 dong) + E3 (viet lai 1 phuong an nhieu IBT1_L #13; SUA 04/12 v281: tai sinh lai do readingGT v279 (1 dong) + GT_50 198 dong + HSK6 389->419 chu + TC stage 450 +v378/v379/v380 + TP E1 2 note + 迟到 chuyen HSK4->HSK3 (2 the doi cho) + 199 dong cuoi truot khoi tien to; da kiem bang diff that 11 hunk, 0 hunk la; SUA 05/12 v282: tai sinh lai do §6.7 V7 chuyen dang 61 cau Doc mock (25 hunk, dong 50139-50595: MC->MF/MATCH/DLC/TCOMP/COMP/SAQ/MINFO/MH/YNNG, dap an khop van ban; da kiem bang diff that tung hunk, 0 hunk la); SUA 05/12 v282-fixQ5: tai sinh lai do sua 1 cau SAQ trung P16 Q5 (dong 50197: cau cu hoi y het Q4, dap an concentrate) -> cau moi ve walk (answer walk|walk more, why dai kieu v213, trich dung van ban doan B); diff snapshot chi 1 dong; SUA 05/12 v284: tai sinh lai do v284-11 san band raw 0-1 -> 1,0 (2 dong 323-324) + v284-04d ghi chu do dai 'CO CHU Y' (1 dong 1157); da kiem diff that 3 dong, 0 dong la; SUA 06/12 v284 sau verifier vong 2: tai sinh lai do hop nhat vi 创新 (1 dong 52786: bo muc trung 'sáng tạo, đổi mới') + 退票 tuìpiào/tuì piào (2 dong 74074, 76089: 'trả vé' -> 'trả vé; trả vé (để được hoàn tiền); hoàn vé'); da kiem diff that 3 dong, 0 dong la; SUA 06/12 v285: SUA 06/12 v285: tai sinh lai snapshot (846 hunk / 10.178 dong, 0 hunk la — mock Nghe ZH v285-002 58->187 doan, quet dau cau v285-017, gf v285-015, roleplay v285-004, N-06, d5/d7, dong v285-033, vi du TP, model TP, podcast HSK 3.0; sha256 5fd814bb...); SUA 06/12 v285 (vong 3): tai sinh lai do 4 fix noi dung sau dot 4 (diff that 8 dong, 0 dong la — #3 N-06 2 dong 613/617, #2 5 dong explain g7-g11 trong tien to + g19/g21 ngoai tien to, #4 1 dong why ma 57039 + 6 col ngoai tien to; sha256 moi 6b765d0e9efe749f078082c1d3b1bf6fa2eb56715810912c5fd9eecc7f76e268); SUA 07/12 v286: tai sinh lai do buoc 3/4b v286 (Myers diff vs snapshot v285: 1.623 hunk / 3.298 dong, 0 hunk la — SYS-2 My hoa IPA/ban do am TC, SYS-1 sinh lai why + code u7nApplyWhy, dedup EN/ZH (80 hunk xoa, gom 6 video BBC pronAdv fix_G4_ENNV S2-V2), SYS-7 them lua chon, S3-C noi pinyin, S3-01 rut gon vi, S2-13 bo dem, use xoan oc v231, dong tu bat quy tac EN, chuan hoa EN-GB/TC-My, sua script 555-0162 + doan Han fix_g4b; da kiem bang diff that tung nhom hunk); SUA 07/12 v286 (4e): tai sinh lai do 2 sua noi dung 4d (diff that 2 dong, 0 dong la — v237 dong strip 230 'copy a document'->'a carbon copy' (QĐ-0612-25(2)); v284 dong strip 57260 the 姓 vi 'họ'->'họ; họ (tên họ)' (QĐ-0612-25(5)); da kiem bang mat tung dong diff truoc khi tai sinh); SUA 10/12 v289: tai sinh lai do khoi track 5 moi — diff snapshot vs truoc: 1 hunk chen 187 dong = toan bo khoi T5 trong content-new.js (header + T5_VOCAB/T5_GRAMMAR/T5_EX/T5_CHECK/T5_STAGES + cum ham t5*, tru 6 dong trang) + 187 dong cuoi truot khoi tien to; 0 hunk la, da kiem bang diff that + tai tao byte-for-byte; SUA 10/12 v289: tai sinh lai do micro-fix 2 IPA My ve en-GB (January /ˈdʒænjʊəri/ -> /ˈdʒænjuəri/, July /dʒʊˈlaɪ/ -> /dʒuˈlaɪ/ theo verifier doc lap VERIFY_TRACK5.md); diff that chi 1 dong 57912 (dong T5_VOCAB), 0 dong la; SUA 10/12 v290: tai sinh lai do 2 sua noi dung da kiem (diff that: xoa 1 dong listenLongEp:7 JAV4EtrvpjI chet DU-C-09 + viet lai 6 dong TP53 DU-TP-12 mo ta so lieu -다체; 1 dong cuoi tien to truot vao; sha256 cu fb6bc5ec62c9691b1951966f3de0bffa9edfa70b22de4fce4dacf46ba30dcf0d, moi b50f9e26f2ef29a0cc259c3fcb64c1dae2fff5017e1593de7522c790e8ab94e7; noi dung da pin test_v290_wave2_s1fixes.js 44/0); SUA 10/12 v291: tai sinh lai do 2 sua noi dung da kiem (diff that 3 hunk / 16 dong, 0 hunk la — B1 GT readingGT chen [2, 1.5] (1 dong 323; quyet v291 10/12 thay D1: raw 2-3 -> 1,5; REPORT_QUYET.md B1); B5 tc-sh-zh schedule -> special (1 dong 617) + comment ngoai le v291 (5 dong 598-603: special khong co trong PRON_DIAG_SETS/RB_PH_PAIRS, /ʃ/ giong nhau Anh-My; schedule van giu dang My /ˈskedʒuːl/; REPORT_QUYET.md B5); 5 dong cuoi tien to truot khoi pham vi do chen them 5 dong; sha256 cu b50f9e26f2ef29a0cc259c3fcb64c1dae2fff5017e1593de7522c790e8ab94e7, moi 792149b8abf61b65ef841f77e4e7fbd6443ce2554c6292a9c9f0bc8ecf28da78); SUA 11/12 v293: tai sinh lai do khoi PH_WORDS chen giua content-new.js (diff snapshot dung 2 hunk: chen 9 dong PH_WORDS o dong 593-601 — dong PH_WORDS_TP da bi stripV204 loc — + 9 dong cuoi truot khoi tien to; 0 hunk la; sha256 cu 6afee754e85309d45ab7b6285b8a34f81e6476480a8880b2c8d28624d7050e55, moi 776a5c318e9f17f40961c02eb24dc35a22897d8663728b147c35e4350fc3a002); SUA 12/12 v295: tai sinh lai do note ZH shadowing doi o v294 (diff snapshot dung 27 dong note 'tu luyen noi nhai, chua cham diem' -> 'luyen noi nhai: nghe mau, doc to tung cau de may cham tung am (may uoc luong)', 0 dong la; sha256 cu 776a5c31..., moi ab43189ef910be824846ca0e34b77957ef7d67858ae39c32b6e139db80a2e4f9); SUA 13/12 v299: tai sinh lai do broad ɹ Agent B (diff that 2.349 dong, 0 dong la — tat ca chi doi r->ɹ trong ipa, da kiem bang dump /tmp/v196_diff.txt: 2.349/2.349 dong chuan hoa ɹ->r thi khop snapshot cu; sha256 cu ab43189ef910be824846ca0e34b77957ef7d67858ae39c32b6e139db80a2e4f9, moi 7c476c2362f613fbdf4ababc4804a431d4e84013c75a4a40d4ea7c5658d7b5f8); SUA 13/12 v300: tai sinh lai do thay doi noi dung v300 da kiem (diff that: chen 2 dong RB_GLOSSARY moi sau 'Band' — 'Âm vị' + 'Điểm tự làm' (A); viet lai 9 dong RB_NEW_GRAMMAR[0..2] explain/model/modelVi (D); 'theo cấp CEFR' -> 'theo cấp độ' 1 dong BK_FORMAT (D C6); viet lai 2 dong RB_READ_FORM_GUIDE.TFNG + RB_LISTEN_SHORT_GUIDE (D); 'Bài mocktest Speaking' -> 'Bài thi thử Speaking' 1 dong (A); /r/ -> /ɹ/ 4 dong (357, 535, 24875, 24878 — chuan IPA ɹ, snapshot v299 con sot); 'Phát âm: 44 âm' -> '43 âm' 1 dong (A, TC); 0 dong la; sha256 cu 7c476c2362f613fbdf4ababc4804a431d4e84013c75a4a40d4ea7c5658d7b5f8, moi 0283b0ad7f2b193b06fa83ba9467419c2438a43408da9e957a6606c73fee9a32; SUA 14/12 v300 vong 2: tai sinh lai do 32 dong explain/hook ngu phap viet lai theo kieu v300 D (\"Nghe lai N cau tren, roi doc quy tac: ...\", QT-23; 2 hook rut gon QT-34) — diff that 32 dong, 0 dong la, da kiem bang dump /tmp/v196_diff2.txt: 32/32 dong khop cap cu/moi da kiem o v201 (/tmp/v201_restdiff.txt); sha256 cu 0283b0ad7f2b193b06fa83ba9467419c2438a43408da9e957a6606c73fee9a32, moi 525f075805d8ba7bdb6a158bb17f3bd32a10feb8b3d49b253108960d16403e67; SUA 14/12 v300 N9-S1: tai sinh lai do 2 dong t5StepMeta p0 + comment T5 (F5/F6 — T5 44 am rieng, khong lay TC_PRON[0]; 0 dong la, da kiem bang diff that 2 dong strip 57919/57957); sha256 cu 525f075805d8ba7bdb6a158bb17f3bd32a10feb8b3d49b253108960d16403e67, moi c68aecb7eb1fb3b7e3653af201b31dc6a5a4d647be5f3d5d20bce9ccf132f57f; SUA 14/12 v301: tai sinh lai do thay doi noi dung v301 da kiem (Myers diff vs snapshot v300 N9-S1: 1.174 hunk / 3.077 dong xoa + 3.077 dong them, 0 hunk la — 1.151 hunk chi lech use/err/note/hskPart/fill-shift (WR 4 track: EN 1.000 + ZH 1.000 + TC 999 + TP 1.000 the, gia tri khop writer jsonl theo pin v193/v202/v211/v214/v216/v225/v231/v232), DU-ZH-08 viet lai 13 cau mock Nghe, DG-08 6 sua stem/topic, DU-C-13 chen the mot nghin bo 19 vi tri 13 + fill-shift [19,13..19], DU-ZH-05 hskPart tuong minh 229->313 (chi them 2/3/4, khong doi gia tri), U1/U1b bo note boilerplate (note-quoted 492->412, note-bare 52->15, ZH_S6_NOTE_FREE bo tien to), TP_READ[8] Mina them cau tieng Han ve nuoc Han Quoc; DU-EN-08 (3 bai Doc) + DU-TP-10 (4 tables) + the mot van bo 281 nam ngoai tien to; F36 khoi phuc note noi nhai (27 dong trong tien to y het v300, khong tao diff); 976 dong cuoi truot khoi tien to (da kiem masked-equal); sha256 cu c68aecb7eb1fb3b7e3653af201b31dc6a5a4d647be5f3d5d20bce9ccf132f57f, moi 7b4a9adf76d64690b631c9584fb4d4a7ee0776bad373b26e9135b2786fd1b84e; SUA 15/12 v302: tai sinh lai do thay doi noi dung v302 da kiem (diff that 9 dong strip: 24477 EN-6, 44697/44699/44707/44708/44709 EN-1, 48699 EN-5, 50531 TC-2, 52440 TC-3; 0 dong la; sha256 cu 7b4a9adf76d64690b631c9584fb4d4a7ee0776bad373b26e9135b2786fd1b84e, moi 086921d390ff93578b19c06951d2eca2caca4e21509bdf1d2f8f9321257a9a71); SUA 15/12 v303: tai sinh lai do thay doi noi dung v303 da kiem (Myers diff vs snapshot v302: 19 hunk / 301 dong, 0 hunk la — L-08 bo 24 chao hoi + RB_QUICKCHECK_QS 4 cau (bo kho kiem tra cu 30 cau) + bo buoc test khoi RB_CH1_STEPS + mo rong script Nghe/doan Doc chuong 1 + L-09/L-10 gom chum rbClusterChSteps0910 + L-11 khung Noi Part 1; 242 dong cuoi truot khoi tien to do chen them; sha256 cu 086921d390ff93578b19c06951d2eca2caca4e21509bdf1d2f8f9321257a9a71, moi 0cb73c8386bbea53dd66601bd49f9f88ae4fbed05ed5d59063c5191faf376081; diff day du: scratch-v303/measure_r2/v196_diff_v303.txt; SUA 16/12 v303 P0-5 (A): tai sinh lai do sap on dinh buoc Viet Band 7,0 theo chi so goc trong tung nua (9 dong moi o rbClusterChSteps0910 + 9 dong cuoi truot khoi tien to); da kiem diff that (v196_diff_p05.txt), 0 hunk la; sha256 moi 283c38c5…); SUA 16/12 v304: tai sinh lai do 1 dong intro RB_CH1_READ (S5, dong 385 tien to: 'Ban dich tieng Viet o ngay duoi doan.' -> 'Ban dich tieng Viet an sau nut — doc xong doan goc roi hay bam xem.'), dung thay doi co chu y theo MERGE_V304 §1; sha256 moi 418811b2…; SUA 17/12 v305: tai sinh lai do khoi T5 Tuan 3 (diff that 8 hunk, 0 hunk la — 6 dong comment T5 sua tai cho: WEEK 1+2->1–3, 8 bo/137 the->9 bo/157 the (s11 20 the), GRAMMAR 7->8 muc, EX 10 bai/101 dap an->16 bai/146 dap an, 2 chang/28 buoc->3 chang/37 buoc, 'Tuan sau'->'WEEK 3 (v305) DA LAM'; chen 14 dong khoi W3 (header 4 + 5 var T5_*_W3 + 5 push.apply) + 13 dong cuoi truot khoi tien to, da kiem tail slide-out khop snap 76529-76541 == cur 76542-76554; so lieu comment doi chieu dung du lieu that W3; sha256 cu 418811b2…, moi f7860dafbd93c3836cee467fb90619341ccfec4eb417e2d2af23c30ec971194a; noi dung W3 da pin test_v305_t5w3.js; SUA 18/12 v306: tai sinh lai do (a)/(b)/(c) — 9 dong comment nguon goc bang + RB_SCHEDULE_TEXT + RB_BAND_TABLE [1,1.5]/[11,4.0] + RB_BAND_NOTE + glossary; diff 6 hunk da kiem truc tiep bang probe_v196_diff.js, 0 dong la); SUA 19/12 v307: tai sinh lai do thay 2 video chet (1 dong 25643: listenExtra6 ATFJO7WDYuI -> O40jUwWcCiQ + title/note moi; da kiem diff that 1 dong, 0 dong la); SUA 20/12 v308 (Dot C): tai sinh lai do thay doi noi dung Dot C da kiem (diff that 11 hunk, 0 hunk la — 72 the TC moi C2 (9 bo -> 10 the/bo) + 1 tu L2 C3 'pulling a small handbag' -> 'carrying a small handbag' + 72 dong cuoi truot khoi tien to; sha256 cu b64a9893d20658a284b07c0189fcb27c31a1457cf8ffcb03e436b5446bb8cf24, moi b838e0c032e68e39bc554b5a05f7fecde0a4eb5861250a23084ee52498c5ada2); SUA 20/12 v308 (sandhi Q1): tai sinh lai do 13 muc quiz bien am TP_SANDHI 2->4 lua chon (diff that 13 dong, 0 dong la — moi dong chi them 2 lua chon vao mang o, a: 1/why/speak giu nguyen; da kiem bang diff that stripped cur vs snapshot + doi chieu diff that backup sandhi; sha256 cu b838e0c032e68e39bc554b5a05f7fecde0a4eb5861250a23084ee52498c5ada2, moi 81b1e116fbe252bf5ec37a1ec47bc1bbd8381a7517c9ec64d2717295813200a5); SUA 21/12 v311: tai sinh lai do thay doi noi dung v311 da kiem (Myers diff vs snapshot v308 sandhi: 50 hunk / 567 dong, net 0 — gom: code gom chum TC/TP/ZH 454 dong + khai bao TC/TP/ZH 12+3 dong + adapter ZH zhStepHanKeys/rankMap 25+1+2 dong + khung Noi TP/TC/ZH 3+10+7 dong; van ban: r12 TP + 37 dong TC L-08 (qs/o/a giu nguyen, script/passage chi chen them cau det, r43 list->checklist la chen \"check\"); 526 dong cuoi truot khoi tien to (da kiem slide-out khop); 0 hunk la; sha256 cu 8817b22b75df0851ab9c3db2ddf618967880701d69b9defb69f7f450ab9e667a, moi 9fd682fbefa680293556590b798bc9fd674afd318c4e49b7265ecc9a94087936 (76541 dong)); SUA 23/12 v315 (F1-F5b): tai sinh lai do noi dung F1-F5b da kiem trong tien to (Myers diff vs snapshot cu: 73 hunk / 502 dong xoa + 502 dong them, net 0, 0 hunk la — F3 dich why/q/o luyen P7 + mock P2 sang tieng Anh (khong doi a), F1 them img mock P1 450/200/960 + dich q/o P2, F2 sua Track 5 (Nghe 7 dao vai, Nghe 13, s12e1/s13e1, Nghe 9 mo rong script, Task 5/6), F5a g7 rule 4 Chu ngu -> Tro dong tu do/does + chen the railway (1 dong) + 1 dong cuoi tien to (the 老师, raw 139757) truot khoi pham vi; F4 NIKL nam ngoai tien to (TP_VOCAB_EXPAND_F4_NIKL raw 233593), F5b bi stripV315F5b_196 loc; sha256 cu d7be0925f9612e77c6b689d5c4228c08e89c1723acd3246c126f3b18adadc504, moi 787082539b9e5fd22084018baee653c1dd125bb61bf00154eb11a9dba40cc24d (76541 dong);  SUA 23/12 v315 (F5c+F6): tai sinh lai do noi dung F5c+F6 da kiem trong tien to (diff that vs snapshot F5b: 38 dong, 0 dong la — F5c item13 Speaking Part 2: 14 dong them truong time + 13 dong them ghi chu thoi gian thi that trong cue card + 3 dong doan van MOCKREAD_70 P0/P1/P2 them doan F/G/H; F6: 8 dong doi IPA thuan (upload, download, proceeds, take vitamins, download a file, reach a plateau, to download an app, 1 dong vocab-push); sha256 cu 787082539b9e5fd22084018baee653c1dd125bb61bf00154eb11a9dba40cc24d, moi 4af80b9c0111a953ae27fbf5bd13bfc07ecd07762cf73b703fd58dc329cb15ac (76541 dong); diff day du: int/v196_cur_prefix_f5b.txt vs int/v196_cur_prefix_now.txt + INT_REPORT.md §v196); SUA 23/12 v315 (W3-INT): tai sinh lai do noi dung vong 3 da kiem trong tien to (Myers diff vs snapshot F5c+F6: 110 hunk / 606 dong xoa + 606 dong them, net 0, 0 hunk la — W3-C dich mock q/o/why + W3-D dich luyen why/q P6 + W3-C2 dich 18 why P1 + dau phay thap phan #80 (chi doi truong q/o/why, a/passage/script giu nguyen), W3-B bot 3 cau mock P7 (1 hunk xoa 2 dong trong tien to + 2 dong cuoi truot vao), W3-E tach 3 the eat/have thanh 6 the (dong T5_VOCAB_W3, the duoi giong he); sha256 cu 4af80b9c0111a953ae27fbf5bd13bfc07ecd07762cf73b703fd58dc329cb15ac, moi cb5f959fb8fd53f5eda5d79e72b9da85030a219fd3c1ae758aa7620657377f1e (76541 dong); diff day du: fix3/int/v196_diff_ops.json + fix3/int/W3INT_REPORT.md §v196). SUA 23/12 v315 (G3-INT): tai sinh lai do G3-A IPA-1 bathroom /ˈbæθrum/ -> /ˈbæθɹum/ (dung 1 ky tu r->ɹ trong dong T5_VOCAB, tien to dong 59378; diff that 1 dong, 0 dong la — da kiem bang probe dump tien to + doi chieu tung ky tu, do dai dong 17360 khong doi; sha256 cu cb5f959fb8fd53f5eda5d79e72b9da85030a219fd3c1ae758aa7620657377f1e, moi 37efec03e71967070ea15cd0eb0a8b534d1864fc23d693a88952da6955de7e48 (76541 dong); diff day du: gd3-fix/int/v196_cur_prefix_now.txt vs v196_expected_cur_v274.txt + G3INT_REPORT.md §v196). SUA 24/12 v316: tai sinh lai do the tu sau 18.428 the da kiem (Myers diff full cur vs snapshot v315: 2.621 hunk, 0 hunk la — 2.617 hunk -/+ chi lech use/err/col (+vi/exv 40 the TP-FIX, mask-khop), 4 hunk chen khoi patch IIFE cua tich hop: T5 174 the, TP-A 3.367 the, TP-B 3.327 the + TP-B-FIX 40 the, EN-A oldW 9 the; full cur 143.394 -> 152.550 dong (+9.156); tien to giu 76.541 dong, duoi truot theo chen them; dem lai runtime 40.215/40.215 sau, 0 thieu; sha256 cu 37efec03e71967070ea15cd0eb0a8b534d1864fc23d693a88952da6955de7e48, moi 04298b653966af9bc9dfe169b528becb5349184d8f51c4922ee798d4788fc808; diff day du: scratch-v316/gd3/v196_diff_full.txt + v196_diff_classify.json +  SUA 24/12 v316 (Fix C): tai sinh lai do 1 sua IPA ɹ (the squirrel err /ˈskwɜːrəl/ -> /ˈskwɜːɹəl/, Fix C GĐ3-fix1) — diff that dung 1 hunk / 1 dong, 0 dong la, da kiem bang probe_v196_diff.js; sha256 cu 04298b653966af9bc9dfe169b528becb5349184d8f51c4922ee798d4788fc808, moi bbee02b193b156dc9234cf437e39686cf75ddf64f20c455c9bc642578b4d6b9b; tien to van 76.541 dong); SUA 25/12 v317 (doi chieu): tai sinh lai do thay doi noi dung dot doi chieu v317 da kiem (Myers diff vs snapshot cu: 22 hunk / 63 dong xoa + 63 dong them, net 0, 0 hunk la — ZH thanh nhe + sua net (zh-fix §2/§3/§5: PH_WORDS_ZH 别人/旁边 bo dau ×5, sandhiBu 对不起->不懂 2 dong, 对不起/学生/太阳/位置/实际上/关系 + \"(thanh nhẹ)\" 8 dong, net 子/小/车/今/好 5 dong) + CEFR-J chen 1 the storey cuoi bo 130 (byte-khop patch_data.json) + Lesson 5 WEEK 5 (comment 9 dong + 10 dong khoi T5_*_W5 + 27 dong Nghe 14, 23 cau) + 38 dong cuoi truot khoi tien to (da kiem slide-out khop cur 76504-76541 == snap 76466-76503); 151 net stroke patch + tp-w3/T18/T27 + 14 the CEFR-J con lai nam ngoai tien to; sha256 cu 401c4a2be5585d03aa26683851ed60c1e9159776453295feaa1dfdedb14bcdcd, moi 20769455acfc323d8b32410bbe102ca0174b193750fd63eac0c18cbd032e1554 (76541 dong); diff day du: scratch-v317/doichieu/v196-fix/v196_diff_full.txt + v196_diff_classify.json + REPORT.md); SUA 26/12 v319: tai sinh lai do thay video tc-w11 trong tien to (diff that dung 1 hunk / 1 dong 26223, 0 dong la — tcStrategy:2: 0KlC00h5x98 'Mẹo thi Part 6' (Tiếng Anh Mỗi Ngày) -> tJfFUEiBT8w IIG 'TOEIC Reading Part 6: Text Completion' + video con oEmzTPz4wfQ (tc-w17); dong moi byte-khop content-new.js:88127; V-US9 (index.html) + tp-w3/tc-w17 (dong 212026/212077) nam ngoai tien to nen khong tao diff; sha256 cu 20769455acfc323d8b32410bbe102ca0174b193750fd63eac0c18cbd032e1554, moi f66b43ccaaf90af50df9941aed6e1eca189949fa6d35f6519a892b0a946915a1 (76541 dong); diff day du: scratch-v319/ga-fix/probe_v196_diff.js + REPORT.md); SUA 26/12 v320 GA-fix: tai sinh lai do 77 fix pinyin + S2/S3 + lan 2 (75261671) da kiem (Myers diff vs snapshot v319: 18 hunk / 37 dong xoa + 37 dong them, net 0, 0 hunk la — 8 hunk 77-fix pinyin PY-033/PY-019-020/PY-018/PY-010/PY-023/PY-021/PY-022; 9 hunk S2/S3-nhap: V-US9 assure->tour, note TOPIK IBT NIIED, 10 video viet chu + tcStrategy:0 X87J_MStzYM->1qj1_pcChpI + tpGram:281/298, RR chukha, 迟到 gfl:4, yidianr gf 三75, mom->mum, TOPIK II Nghe Q3 de that ky 60 dap an ④; 1 hunk slide-out 12 dong cuoi (12 the TC vocab) do +12 dong chen rong; sha256 cu f66b43ccaaf90af50df9941aed6e1eca189949fa6d35f6519a892b0a946915a1, moi 79d4c433e50c81a7950183d6a6f0239c600287c833f889b42249dc1f10b71a74 (76541 dong); diff day du: scratch-v320/ga-fix/v196_diff.txt); SUA 28/12 v322 GA-fix: tai sinh lai do fix5 sua comment s4-ba (diff that dung 1 hunk / 1 dong 43222, 0 dong la — '// s4-ba: đã có 2, thêm 4.' -> '// s4-ba: đã có 3, thêm 4.'; dong moi byte-khop content-new.js:105544; 2 doi pinyin 背包/量 nam ngoai tien to + bi stripVal202 chuan hoa gia tri pinyin ve rong nen khong tao diff; sha256 cu 0a10a67a4bc4b598378dcf8350acc31a076187ebc101d1a264a7b59490eb2898, moi e17f50648d2df925b1c96a49a0cff139db82bffa180c3f57db08d108030bb317 (76541 dong); diff day du: scratch-v322/ga-fix/v196_diff.txt); SUA 29/12 v324 GA-fix: tai sinh lai do tich hop 79 bo NIKL moi vao lo trinh (diff that dung 1 dong 54001, 0 dong la — dong steps chang 1 TOPIK I — Cấp 1: chen 'v460' sau 'v459' (bo NIKL A v460); cac bo v461-v538 nam ngoai tien to nen khong tao diff; sha256 cu e17f50648d2df925b1c96a49a0cff139db82bffa180c3f57db08d108030bb317, moi bb660a4ed7b000fd4b1cec170b24c7741bde430c03f162128e6ebc9a67ea129f (76541 dong); diff day du: scratch-v324/ga-fix/v196_diff.txt). SUA 29/12 v326 GA-fix: tai sinh lai do Bai 6 Track 5 — Lesson 6 lop Mat Goc 02 (diff that 6 hunk, 0 hunk la — 4 dong comment T5 doi tai cho: header +v326 W2-L6 on tap buoi 4-5, T5_EX 51->57 bai / 660->742 dap an, T5_LISTEN 14->17 bai / 120->147 cau + W6 3 bai, T5_STAGES 6->7 chang / 80->86 buoc; chen 4 dong T5_EX_W6 (s15e1) + T5_STAGES_REVIEW_W6 (ON TAP — Hobbies Buoi 4-5) + 2 push.apply; chen 39 dong Nghe 15/16/17 (W6); 43 dong cuoi truot khoi tien to (da kiem slide-out khop cur 76499-76541 == snap 76456-76498); sha256 cu bb660a4ed7b000fd4b1cec170b24c7741bde430c03f162128e6ebc9a67ea129f, moi cf18641b52184beef99008d6887efbdf7bc6d45d891ae92c822a993b889ba61e (76541 dong); diff day du: scratch-v326/ga-fix/v196_diff_myers.txt); SUA 29/12 v327 GA-fix: tai sinh lai do noi chang 7 + gop the 和 (diff that dung 5 hunk, 0 hunk la — chen 1 dong ZH_STAGES chang 7 (C1+, oldCum 5000, eCum 11000) + 1 dong ZH_STAGE_GOALS[6] + 1 dong if (score >= 16) return 7 + sua 1 dong the 和 vi 'và' -> 'và; hòa thuận, hài hòa' (gop HSK7); 3 dong cuoi EN truot khoi tien to; sha256 cu cf18641b52184beef99008d6887efbdf7bc6d45d891ae92c822a993b889ba61e, moi aa071354eddaf9d3d1b932e18ae97efb37e0c5f4fbbfa0e44fb247dc21f003ac (76541 dong); diff day du: scratch-v327/v196_diff.txt) SUA 30/12 v328 P3: tai sinh lai do 6 hunk noi dung v328 moi da kiem (diff Myers vs snapshot v327: 6 hunk / 52 dong xoa + 52 dong them, net 0, 0 hunk la — H1 RB_SKILL_RANK_ZH0910 them \"Dich\": 6 (B1) + H2 chen 1 dong gom chum zhTrans (B1) + H3 chen 3 the HSK5 送货单/找货/防潮 + H4 chen 1 the HSK4 诊疗 + H5 chen 1 the HSK6 暴发 (5 the vao kho HSK theo A2/P2, da pin test_v216/test_v232/test_vocab_logistics_medical) + H6 truot 51 dong EN cuoi tien to (da kiem 51/51 khop sau khi bo dong trong); sha256 cu aa071354eddaf9d3d1b932e18ae97efb37e0c5f4fbbfa0e44fb247dc21f003ac, moi 5e228c4fdf1e2fbbcc7f96edc31356b00c71baf1e50fe01674f5a7ba05e56030 (76541 dong); diff day du: scratch-v328/p3/v196_diff.txt); SUA 30/12 v328 GA-fix: tai sinh lai do FIX2-CONTENT (diff that 119 dong, 0 dong la — tat ca chi doi thanh goc 不/一: bú->bù, yí/yì->yī + 一 láy -> yi thanh nhẹ; da kiem 119/119 dong bang dump scratch-v328/ga-fix/v196_diff.txt, chi lech thanh 不/一; sha256 cu 5e228c4f..., moi 39f6137a...); SUA 30/12 v330: tai sinh lai do noi dung v330 trong tien to (Myers diff that 35 hunk / 136 dong, 0 hunk la — PR-SYS khung My 43 am (RB_PH_WAVES_US, EN_PH_US 9 am, RB_PH_JAW/GLIDE/EXAMPLES/DIFF_NOTES_US, 10 video BBC cho khung Anh, 2 why quiz theo do cang), A3c /æ/->/ɛ/ (marathon, guarantee, tariff, married/marriage/parrot), A3d video :52/:53/:54, S0-LR-01..11 (VOA + bao tang + by Monday + interprets images), S0-WS model Green City rut gon, Full P2 3 muc TC_MOCK_L; 26 dong cuoi lech do dich dong (them khoi PR-SYS), khong mat noi dung; da kiem 35/35 hunk bang diff scratch-v330/p1/v196_diff.txt + doi chieu snapshot-v329; sha256 cu 39f6137a..., moi d2e66fa4...). SUA 30/12 v330 A3f: tai sinh lai do 3 gap P1 trong tien to (Myers diff that 2 hunk, 0 hunk la — H1 EN_PH_US: them entry \"g\" (sao y UK /ɡ/, video Dan Hauer) + rut ngan tipText ɝ (124->109 ky tu) + ɪr (225->115 ky tu) + dau phay dong ʊr; H2 truot 1 dong cuoi tien to (\"a loss\" truot khoi pham vi do chen 1 dong); 9 the cum /æ/->/ɛ/ nam NGOAI tien to nen khong tao diff; da kiem 2/2 hunk bang diff scratch-v330/a3f/v196_diff.txt; sha256 cu d2e66fa4..., moi 11ead853...). SUA 30/12 v330 GA-fix: tai sinh lai do 2 doi video trong tien to da kiem (diff that 2 dong, 0 dong la — strip 26340: pronAdv:stress iAUm827SuVw->NKLV3J051Sg (A3g3, video cu bi YouTube go); strip 26496: listenLongEp :52/:53/:54 doi ID + channel ve @NHL_LUCKY + viet lai note (A3g/A3g2); da kiem bang diff scratch-v330/gafix-r2/v196_diff_r2.txt, dong moi byte-khop content-new.js; sha256 cu 11ead853..., moi c9bcae95...). SUA 31/12 v331: tai sinh lai do 3 doi diem 1/2 trong tien to da kiem (diff that 3 dong, 0 dong la — dong 25588 rule d.25693 viet lai nua dau; dong 43790 s6-jinguan + 43818 s6-bufang: shì yī shì -> shì yi shì (V yi V); the pǎo yi pǎo + err 情不自禁 nam ngoai tien to; da kiem bang diff /tmp/cur196.txt vs snapshot cu (diffs/v196_diff.txt); sha256 cu c9bcae95..., moi 697f6bd2...). SUA 01/01 v334: tai sinh lai do noi dung fix-ko audit de-thi-that da kiem (diff that 27 hunk / 112 dong, 0 hunk la — FIX-1 BK_FORMAT_TP 1 dong; FIX-6 Q1-3 (q/o/why); FIX-3 quiz 축하 1 dong; FIX-7 IBT2-L-Q2 (q + o 1 dong -> 6 dong + img, +6 dong); FIX-5 Q5-8 (q/o/why); FIX-2 W51 (prompt/model/why/criteria); 6 dong cuoi truot khoi tien to do +6 dong FIX-7, da kiem slide-out khop 6/6; FIX-2 W52 + FIX-4 nam ngoai tien to nen khong tao diff; sha256 cu da1fd80c2017..., moi 4f3ab0703ac7...; diff day du: scratch-v334/v196_diff_v334.txt). SUA 01/01 v335: tai sinh lai do noi dung fix-en da kiem (diff that 10 hunk / 1.055 dong, 0 hunk la — H1-H9: 9 array TC serialize lai 1 dong (TC_LISTEN, TC_READ, TC_LISTEN_EXPAND, TC_LISTEN_EXPAND15, TC_LISTEN_ADD_A1, TC_MOCK200_L, TC_LISTEN_ADD_B_A1, TC_MOCK200_L_B, TC_MOCK960_R — noi dung trong item chi doi theo fix-en da kiem o probe_fix 31/31 + probe_octanove 45/45; dem item/qs giong het 2 phia, 0 item them/bot trong tien to); H10: 1.035 dong cuoi truot vao tien to do gom 1.035 dong (slide-out, 0 dong SUA v335, chi tu vung tiep noi TP_VOCAB_EXPAND6 / ZH_VOCAB_EXPAND6 / IELTS_VOCAB_EXPAND5); sha256 cu 4f3ab0703ac7..., moi 3335c0b65c3d...; diff day du: scratch-v335/v196_diff_v335.txt). SUA 01/01 v336: tai sinh lai do noi dung fix-zh v2 da kiem (diff that 12 hunk, 0 hunk la — 3 the doi pinyin (最后一公里 zuìhòuyīgōnglǐ->zuìhòuyìgōnglǐ, 一千 yīqiān->yìqiān, 一百 yībǎi->yìbǎi), rule sandhi rules/sandhiBu/sandhiYi + comment PHA 3 theo quy uoc moi (the tu vung viet theo bien dieu), quiz B4 sandhiYi dang thu ba, 5 note A4 dang moi \"the tu vung viet theo bien dieu (bú/yí/yì)\"; sha256 cu 3335c0b65c3d..., moi f3d13cd27421...; diff day du: scratch-v336/v196_diff_v336.txt). SUA 02/01 v341: tai sinh lai do noi dung fix-nho da kiem (diff that 5 dong, 0 dong la — C4 gramOld:44 end 1297->999.6; C2 speakEp:26/76 end 1936->1638; C3 listenLongEp:29 kenh @KVN0320->Katie's English, end 27->19, note 0-27 giay->0-19 giay; C1 the 格子 gézi \"ô vuông\"->伞 sǎn \"ô, dù\"; C6 tp-e3 title nam NGOAI tien to nen khong tao diff; C5 assert-only; sha256 cu f3d13cd27421..., moi 92a1a6959e7f...; diff day du: scratch-v341/logs/v196_diff_v341.txt). SUA 02/01 v342: tai sinh lai do Bai 7+8 Track 5 — Lesson 7+8 lop Mat Goc 02 (diff that 7 hunk / 35 dong xoa + 35 dong them, net 0, 0 hunk la — 4 dong comment T5 doi tai cho: header +v342 W2-L7/L8, T5_VOCAB 11->12 bo / 195->211 the (+s17 16 the), T5_EX 57->69 bai / 742->957 dap an, T5_LISTEN 17->19 bai / 147->158 cau + W7 2 bai, T5_STAGES 7->9 chang / 86->99 buoc; chen 10 dong khoi W7/W8 (5 var + 5 push.apply); chen 19 dong Nghe 18/19 (W7); 29 dong cuoi truot khoi tien to (da kiem slide-out khop); sha256 cu 92a1a6959e7f..., moi f9df58f6261a...; diff day du: scratch-v342/v196_diff_v342.txt).",
  v196SnapBad === 0, v196SnapBad === -2 ? "thieu file snapshot v196_expected_cur_v274.txt" : v196SnapBad === -3 ? ("snapshot dai " + (v196Expected ? v196Expected.length : "?") + " dong, can " + n196) : (v196SnapEx.join("; ") + " (" + v196SnapBad + " dong)"));
console.log("==== v196 sidebar labels: PASS " + pass + " / FAIL " + fail + " ====");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }