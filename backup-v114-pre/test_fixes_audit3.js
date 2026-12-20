/* Đợt sửa audit 28/10: 10 lỗi (vòng 1: Của tôi theo track, tường Lộ trình
   riêng theo track, nhãn bộ từ trùng, dòng Vị trí, nút thẻ Nhận mặt chữ,
   xác nhận xóa video; vòng 2: kiểm tra chặng 1, thứ tự màn chính Anh,
   "Chương" cho track Anh, Pinyin trong bộ đếm vị trí). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
let total = 0, fails = 0;
function check(name, ok, info) { total++; if (ok) console.log("PASS " + name); else { fails++; console.log("FAIL " + name + (info ? " | " + info : "")); } }
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  return { dom, w };
}
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function guestZh(w) {
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  w.document.querySelector('[data-track-switch="zh"]').click();
}
function guestEn(w) { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e = w.document.querySelector("#landEn"); if (e) e.click(); }

/* F1: tab Của tôi theo track */
{
  const { w } = loadWindow();
  guestZh(w);
  w.eval("go('mine')");
  const card = txt(w, "#mineNextCard") || "";
  check("F1a Của tôi track Trung: thẻ Tiếp theo là bài Trung (Phát âm)", card.includes("Phát âm"), card.slice(0, 80));
  w.document.querySelector("#mineNextBtn").click();
  const t = w.eval("curLesson") && w.eval("curLesson.type");
  check("F1b bấm Học tiếp ở track Trung: mở bài Trung", typeof t === "string" && t.indexOf("zh") === 0, t);
}
{
  const { w } = loadWindow();
  guestEn(w);
  w.eval("go('mine')");
  const card = txt(w, "#mineNextCard") || "";
  check("F1c Của tôi track Anh: thẻ Tiếp theo KHÔNG phải bài Trung", !card.includes("Phát âm Pinyin") && !card.includes("Tiếng Trung"), card.slice(0, 80));
}

/* F2: tường Lộ trình riêng theo track */
{
  const { w } = loadWindow();
  guestZh(w);
  w.eval("go('mypath')");
  const g = txt(w, "#myPathGuest") || "";
  check("F2a tường Lộ trình riêng track Trung: '6 chặng', không '13 chặng'", g.includes("6 chặng") && !g.includes("13 chặng"), g.slice(0, 100));
  w.eval("go('mine')");
  check("F2b v113: Của tôi track Trung chỉ còn link sang Lộ trình riêng (thẻ lộ trình đã dời sang tab riêng); tab Lộ trình riêng ghi '6 chặng'",
    !!w.document.querySelector("#minePathLinkBtn") && !w.document.querySelector("#ppGuest")
    && (() => { w.eval("go('mypath')"); const g2 = txt(w, "#myPathGuest") || ""; return g2.includes("6 chặng") && !g2.includes("13 chặng"); })());
}
{
  const { w } = loadWindow();
  guestEn(w);
  w.eval("go('mypath')");
  const g = txt(w, "#myPathGuest") || "";
  check("F2c tường Lộ trình riêng track Anh: '13 chương', không '13 chặng'", g.includes("13 chương") && !g.includes("13 chặng"), g.slice(0, 100));
}

/* F3: nhãn bộ từ trùng nhau phải phân biệt được */
{
  const { w } = loadWindow();
  guestEn(w);
  w.eval("go('practice')");
  const btns = qa(w, "#practiceGrpVocab [data-vocabset]").map((b) => b.textContent.trim());
  const b0 = qa(w, '#practiceGrpVocab [data-vocabset="0"]')[0];
  const b71 = qa(w, '#practiceGrpVocab [data-vocabset="71"]')[0];
  check("F3a 2 bộ cùng tên Band 6,5 'Học tập và giáo dục' (set 0 và 71): nhãn khác nhau", !!b0 && !!b71 && b0.textContent.trim() !== b71.textContent.trim(), (b0 ? b0.textContent.trim() : "?") + " VS " + (b71 ? b71.textContent.trim() : "?"));
  /* P0-6: bo 71 nay co ten chu de con rieng (dai hoc va sau dai hoc) nen khong can hau to "phan N" nua — dung muc dich cua F3 (nhan phan biet duoc). */
  check("F3b bộ 71 (P0-6) có tên chủ đề con riêng, không cần hậu tố 'phần N'", !!b71 && b71.textContent.includes("đại học và sau đại học") && !/phần \d+/.test(b71.textContent), b71 ? b71.textContent.trim() : "?");
  w.eval("go('roadmap')");
  let dup = 0;
  qa(w, ".chapter-row").forEach((card) => {
    const seen = {};
    qa(w, ".chapter-row"); // no-op keep scope simple
    card.querySelectorAll(".step-row").forEach((r) => {
      const t = r.textContent.replace(/\s+/g, " ").trim();
      if (seen[t]) dup++;
      seen[t] = 1;
    });
  });
  check("F3c trong mỗi chương ở Bản đồ: không còn 2 bước trùng nhãn", dup === 0, "trùng: " + dup);
}

/* F4: dòng Vị trí cho bài không phải bước chặng + game Trung */
{
  const { w } = loadWindow();
  guestZh(w);
  w.eval("openLesson({type:'zhFace', setKey:'starter'})");
  const pos = txt(w, "#u7Position") || "";
  check("F4a bài Nhận mặt chữ: dòng Vị trí ghi 'Nhận mặt chữ', không 'Màn chính' (SUA 05/11 v76: bo tien to 'Vi tri: ')", pos.indexOf("Nhận mặt chữ") === 0, pos);
  const g = w.eval("curLesson={type:'game',gameTrack:'zh'}; state.track='zh'; u7PositionText()");
  check("F4b game track Trung: dòng Vị trí theo nhánh Trung ('Chặng'), không rơi sang Anh", g.includes("Chặng") && !g.includes("Chương"), g);
  const e = w.eval("curLesson={type:'game'}; state.track='en'; u7PositionText()");
  check("F4c game track Anh: dòng Vị trí theo nhánh Anh ('Chương')", e.includes("Chương"), e);
}

/* F5: tab Luyện tập track Trung chỉ còn 1 nút chính */
{
  const { w } = loadWindow();
  guestZh(w);
  w.eval("go('practice')");
  const prim = qa(w, "#app .btn-primary");
  const fb = w.document.querySelector("#zhFaceStartBtn");
  check("F5a tab Luyện tập track Trung: đúng 1 nút chính", prim.length === 1, "số nút chính: " + prim.length);
  check("F5b nút thẻ Nhận mặt chữ đã xuống nút phụ", !!fb && !fb.classList.contains("btn-primary"), fb ? fb.className : "không thấy nút");
}

/* F6: xóa hết video cần bấm xác nhận lần 2 */
{
  const { w } = loadWindow();
  w.eval("window.__calls = 0; mrVidClear = function(){ window.__calls++; return Promise.resolve(); }; mrRenderLib = function(){};");
  w.eval("var sec = document.createElement('div'); sec.innerHTML = mrLibSectionHTML(); document.querySelector('#app').appendChild(sec); wireMrLibSection(sec);");
  const cl = w.document.querySelector(".mr-clear");
  cl.click();
  check("F6a bấm Xóa lần 1: đổi thành câu xác nhận, CHƯA xóa", (cl.textContent || "").includes("Bấm lại") && w.eval("window.__calls") === 0, cl.textContent);
  cl.click();
  check("F6b bấm lần 2: mới xóa + nút về lại 'Xóa hết video'", w.eval("window.__calls") === 1 && cl.textContent === "Xóa hết video", "calls=" + w.eval("window.__calls") + " text=" + cl.textContent);
}

/* F7: kiểm tra cuối chặng 1 mở được (ngõ cụt đã sửa) */
{
  const { w } = loadWindow();
  guestZh(w);
  w.eval(`
    var all = [zhSetByKey("starter")].concat(zhStageSets(1));
    if (!state.zhPos) state.zhPos = {};
    all.forEach(function(d){ state.zhPos[d.key] = d.set.cards.length; });
    if (!state.zhDone) state.zhDone = {};
    ZH_GRAMMAR.filter(function(g){return g.stage===1}).forEach(function(g){ state.zhDone["zhGram:"+g.id]=true; });
    ZH_READING.filter(function(g){return g.stage===1}).forEach(function(g){ state.zhDone["zhRead:"+g.id]=true; });
    ZH_LISTENING.filter(function(g){return g.stage===1}).forEach(function(g){ state.zhDone["zhListen:"+g.id]=true; });
    ZH_SPEAK.filter(function(g){return g.stage===1}).forEach(function(g){ state.zhDone["zhSpeak:"+g.id]=true; });
    // SUA 31/10 dot expand15: chang 1 nay 50 buoc, can 40 moi mo cong — them 1 mo-dun nhap vai (39 -> 40); cong 80% khong doi, chi mo phong tien trinh du nguong.
    ZH_ROLE.filter(function(g){return g.stage===1}).forEach(function(g){ state.zhDone["zhRole:"+g.id]=true; });
    saveState();
  `);
  check("F7a đủ 80% bước chặng 1 (SUA 31/10 dot expand15: vocab + G/R/L/S + role = 40/50): cổng kiểm tra mở", w.eval("zhChapterTestOpen(1)") === true, JSON.stringify(w.eval("zhChapterTestCount(1)")));
  w.eval("openLesson({type:'zhChapterTest', stage:1})");
  const appTxt = txt(w, "#app") || "";
  check("F7b bấm kiểm tra chặng 1: ra câu hỏi, KHÔNG còn 'chưa có'", appTxt.includes("Câu 1/") && !appTxt.includes("chưa có"), appTxt.replace(/\s+/g, " ").slice(0, 120));
}

/* F8: màn chính Anh — thẻ vào học trước mục giải thích */
{
  const { w } = loadWindow();
  guestEn(w);
  const html = w.document.querySelector("#app").innerHTML;
  const ie = html.indexOf('id="entryWelcome"');
  const iu = html.indexOf('id="u7Welcome"');
  check("F8 màn chính khách Anh: thẻ 'Bạn muốn bắt đầu từ đâu?' đứng TRƯỚC mục giải thích", ie > -1 && iu > -1 && ie < iu, "entry=" + ie + " u7=" + iu);
}

/* F9: dòng Vị trí track Anh ghi 'Chương' */
{
  const { w } = loadWindow();
  const s1 = w.eval("curLesson={type:'skillRead',title:'Bai doc mau'}; u7PositionText()");
  check("F9a bài Anh: dòng Vị trí ghi 'Chương 1'", s1.includes("Chương 1") && !s1.includes("Chặng 1"), s1);
  const s2 = w.eval("curLesson=null; curTab='review'; u7PositionText()");
  check("F9b tab track Anh: dòng Vị trí ghi 'Chương 1'", s2.includes("Chương 1") && !s2.includes("Chặng 1"), s2);
}

/* F10: bộ đếm vị trí hiện cả tiến trình pinyin */
{
  const { w } = loadWindow();
  guestZh(w);
  w.eval("state.zhPhDone = {tones:true}; curLesson=null; curTab='home';");
  const s1 = w.eval("zhPositionText()");
  check("F10a học xong 1 bước pinyin: dòng Vị trí có 'Pinyin 1/4' kèm '0/76' (SUA 01/11 dot noi-dung-giai-tri: chang 1 67->73; SUA 02/11 dot (e1): chang 1 73->76)", s1.includes("Pinyin 1/4") && s1.includes("0/76"), s1);
  const { w: w2 } = loadWindow();
  guestZh(w2);
  const s2 = w2.eval("curLesson=null; curTab='home'; zhPositionText()");
  check("F10b khách mới chưa học pinyin: dòng Vị trí KHÔNG thêm đoạn Pinyin", !s2.includes("Pinyin"), s2);
}

console.log("TỔNG: PASS " + (total - fails) + " / FAIL " + fails);
process.exit(fails ? 1 : 0);
