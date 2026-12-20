/* Test dot do hoa Parroto 4 (03/11/2026): SVG tu ve (canh theo tu khoa, bieu tuong
   9 ky nang), hinh trang thai rong bang mascot san co cua web, hinh tom tat cuoi bai,
   khong anh ngoai, khong lay anh/mau/linh vat cua Parroto.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_parroto4.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n")
    + "\n;window.__TEST_CONTENT = CONTENT;");
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); }
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); }
}

const w = loadWindow();
const C = w.__TEST_CONTENT;

/* 1. Biểu tượng 9 kỹ năng: đủ, khác nhau, đều là SVG nội tuyến */
const skills = ["listen", "speak", "read", "write", "vocab", "grammar", "review", "game", "test"];
const icons = skills.map(s => w.eval("skillIconSVG('" + s + "')"));
check("đủ 9 biểu tượng kỹ năng, đều là SVG", icons.every(x => x.indexOf("<svg") === 0), icons.length);
check("9 biểu tượng khác nhau từng đôi", new Set(icons).size === 9);
check("biểu tượng dùng tông hổ phách của web, không màu lạ", icons.every(x => x.indexOf("#b45309") >= 0));

/* 2. Truyện: mỗi câu có một hình minh họa nhỏ + hình chủ đề */
const stIdx = w.eval("storyEligible()")[0];
const stItem = C.reading[stIdx];
w.eval("openLesson({type:'story', idx:" + stIdx + "})");
const stSents = w.eval("storySentences(__TEST_CONTENT.reading[" + stIdx + "]).en.length");
const stSvgs = qa(w, "#app svg").length;
check("truyện mỗi câu có hình + hình chủ đề + biểu tượng kỹ năng", stSvgs >= stSents + 2, "svg=" + stSvgs + " câu=" + stSents);
check("truyện không dùng thẻ img ngoài", q(w, "#app").innerHTML.indexOf("<img") < 0);
check("truyện không nhắc tên Parroto", txt(w, "#app").indexOf("Parroto") < 0);

/* 3. Thẻ từ: từ khớp từ khóa thì có hình tình huống, từ không khớp thì không ép hình */
const found = w.eval(`(function(){ for (var i = 0; i < __TEST_CONTENT.vocab.length; i++) { var cs = __TEST_CONTENT.vocab[i].cards || []; for (var j = 0; j < cs.length; j++) { if (cs[j].w && sceneForText(cs[j].w, false)) return { set: i, pos: j, w: cs[j].w }; } } return null; })()`);
check("tìm được thẻ từ khớp từ khóa để minh họa", !!found, JSON.stringify(found));
if (found) {
  w.eval("state.pos['vocab:" + found.set + "'] = " + found.pos + "; saveState();");
  w.eval("openLesson({type:'vocab', setIdx:" + found.set + "})");
  check("thẻ từ khớp từ khóa có hình minh họa", qa(w, "#app svg").length >= 1 && txt(w, "#app").indexOf(found.w) >= 0, "w=" + found.w);
}
const rate = w.eval(`(function(){ var t = 0, m = 0; __TEST_CONTENT.vocab.forEach(function(s){ (s.cards || []).forEach(function(c){ if (c.w) { t++; if (sceneForText(c.w, false)) m++; } }); }); return { m: m, t: t }; })()`);
console.log("INFO tỉ lệ thẻ từ có hình minh họa: " + rate.m + "/" + rate.t + " = " + Math.round(rate.m / rate.t * 100) + "%");
check("tỉ lệ thẻ từ có hình > 0% (không ép hình sai nghĩa cho số còn lại)", rate.m > 0 && rate.m < rate.t, JSON.stringify(rate));

/* 4. Trạng thái rỗng: mascot sẵn có của web, không trang trống */
w.eval("go('review')");
check("tab Ôn tập rỗng có mascot rắn của web", !!q(w, "#app use[href='#msc-snake']"));
w.eval("go('mine')");
check("mục Đánh giá mức độ rỗng có mascot rồng + câu chưa có bài kiểm tra (v117: Ôn tập=rắn, Thi/Đánh giá=rồng)", !!q(w, "#mineLevel use[href='#msc-dragon']") && txt(w, "#mineLevel").indexOf("Chưa có bài kiểm tra") >= 0);
w.eval("openLesson({type:'game', gameId:'wordfall'})");
check("game săn từ rơi cũ không còn mở (đã gỡ 04/11)", w.eval("curLesson") === null && !q(w, "#wfStart"));

/* 5. Hình tóm tắt cuối bài: nghe chép xong + hết ván game */
w.eval("openLesson({type:'dictation', idx:0})");
click(w, "#dcTheoryGo");
w.eval("for (var k = 0; k < curLesson.sents.length; k++) curLesson.res[k] = 'good'; curLesson.si = curLesson.sents.length - 1; render();");
click(w, "#dcFinish");
  /* v186 U9: #dcFinish re vao pha kiem tra hieu (toi da 3 cau hoi) — tra loi het roi moi ket bai that */
  var u9g = 0;
  while (q(w, "[data-u9opt]") && u9g < 5) { q(w, "[data-u9opt]").click(); u9g++; if (q(w, "#u9Next")) click(w, "#u9Next"); else if (q(w, "#u9Finish")) click(w, "#u9Finish"); }
check("nghe chép xong có huy hiệu SVG tóm tắt", !!q(w, "#app svg") && txt(w, "#app").indexOf("Xong bài nghe chép!") >= 0);
w.eval("openLesson({type:'game', gameId:'wordfall'})");
check("mở game săn từ rơi cũ không còn vào game (curLesson null, không #wfStart)", w.eval("curLesson") === null && !q(w, "#wfStart"));

/* 6. Màn mới có biểu tượng kỹ năng ở khối mẹo */
w.eval("openLesson({type:'podcast', idx:0})");
check("podcast có biểu tượng kỹ năng ở khối mẹo", !!q(w, "#app svg"));
w.eval("openLesson({type:'game', gameId:'flipmatch'})");
check("mở game lật thẻ cũ không còn vào game (curLesson null, không #fmStart)", w.eval("curLesson") === null && !q(w, "#fmStart"));

console.log("TỔNG: PASS " + pass + " / FAIL " + fail);
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
