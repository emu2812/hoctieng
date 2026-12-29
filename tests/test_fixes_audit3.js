/* Đợt sửa audit 28/10: 10 lỗi (vòng 1: Của tôi theo track, tường Lộ trình
   riêng theo track, nhãn bộ từ trùng, dòng Vị trí, nút thẻ Nhận mặt chữ,
   xác nhận xóa video; vòng 2: kiểm tra chặng 1, thứ tự màn chính Anh,
   "Chương" cho track Anh, Pinyin trong bộ đếm vị trí). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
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
/* (v304 S1) #landGuest/#landEn + #onbSkip + [data-track-switch] tren man chao cu da bo;
   onboarding moi 1 man. Dat entry moi truc tiep: track + da chon track + xong onboarding. */
function guestZh(w) { w.eval("state.track='zh'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); }
function guestEn(w) { w.eval("state.track='en'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); }

/* F1: tab Của tôi theo track */
{
  const { w } = loadWindow();
  guestZh(w);
  w.eval("go('mine')");
  check("F1a (v267 D-D03) Của tôi track Trung: khong con the Tiep theo, chi con link Hoc tiep", !w.document.querySelector("#mineNextCard") && !!w.document.querySelector("#mineNextLink"));
  w.document.querySelector("#mineNextLink").click();
  const t = w.eval("curLesson") && w.eval("curLesson.type");
  check("F1b bấm Học tiếp ở track Trung: mở bài Trung (Phát âm Pinyin, zhPh)", t === "zhPh", t);
}
{
  const { w } = loadWindow();
  guestEn(w);
  w.eval("go('mine')");
  check("F1c (v267 D-D03) Của tôi track Anh: khong con the Tiep theo; link Hoc tiep mo bai Anh, KHÔNG phải bài Trung", !w.document.querySelector("#mineNextCard") && !!w.document.querySelector("#mineNextLink") && (() => { w.document.querySelector("#mineNextLink").click(); const t2 = w.eval("curLesson") && w.eval("curLesson.type"); return typeof t2 === "string" && t2.indexOf("zh") !== 0; })());
}

/* F2: tường Lộ trình riêng theo track */
{
  const { w } = loadWindow();
  guestZh(w);
  w.eval("go('mypath')");
  const g = (w.document.querySelector("#app") || { textContent: "" }).textContent || ""; /* (v304 S1) tab Lo trinh rieng da gop vao Ban do — #myPathGuest khong con; so chang doc tren Ban do ZH */
  check("F2a (v304 S1; SUA 29/12 v327: 6->7 chang do them chang 7 HSK 7-9) Ban do track Trung: '7 chặng', không '13 chặng'", g.includes("7 chặng") && !g.includes("13 chặng"), g.slice(0, 100));
  w.eval("go('mine')");
  check("F2b v113/v267 A-A5: Của tôi track Trung chỉ còn link sang Lộ trình riêng (#minePathLinkTop, khong con #minePathLinkBtn); (v304 S1; SUA 29/12 v327: 6->7 chang) bam link sang Ban do ghi '7 chặng'",
    !!w.document.querySelector("#minePathLinkTop") && !w.document.querySelector("#minePathLinkBtn") && !w.document.querySelector("#ppGuest")
    && (() => { w.document.querySelector("#minePathLinkTop").click(); const g2 = (w.document.querySelector("#app") || { textContent: "" }).textContent || ""; return g2.includes("7 chặng") && !g2.includes("13 chặng"); })());
}
{
  const { w } = loadWindow();
  guestEn(w);
  w.eval("go('mypath')");
  const g = (w.document.querySelector("#app") || { textContent: "" }).textContent || ""; /* (v304 S1) nhu F2a: doc tren Ban do EN */
  check("F2c (v304 S1) Ban do track Anh: '18 chương', không '18 chặng' (SUA 23/12 v315 F5b P2-S2-13: 14->18 chuong) (SUA 20/11 v225-fix: parent sua index.html roadLabel 13->14)", g.includes("18 chương") && !g.includes("18 chặng"), g.slice(0, 100));
}

/* F3: nhãn bộ từ trùng nhau phải phân biệt được */
{
  const { w } = loadWindow();
  guestEn(w);
  w.eval("go('practice')");
  /* SUA 13/12 v300 N4: nut bo tu o cum Tu vung (G1) bi park luc mo tab — mo cum truoc roi moi dem. */
  { const g1 = w.document.querySelector('#app details.g1-cluster[data-g6="G1"]'); if (g1) { g1.open = true; g1.dispatchEvent(new w.Event("toggle")); } }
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
  /* SUA 13/12 v300 N4: nut #zhFaceStartBtn o cum Tu vung (G1) bi park luc mo tab — mo cum truoc. */
  { const g1 = w.document.querySelector('#app details.g1-cluster[data-g6="G1"]'); if (g1) { g1.open = true; g1.dispatchEvent(new w.Event("toggle")); } }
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
  /* SUA 13/12 v300 N12: kiem tra cuoi chang ZH co man mo dau — bam #zhCtStart moi vao bai. */
  { const s = w.document.querySelector("#zhCtStart"); if (s) s.click(); }
  const appTxt = txt(w, "#app") || "";
  check("F7b bấm kiểm tra chặng 1: ra câu hỏi, KHÔNG còn 'chưa có'", appTxt.includes("Câu 1/") && !appTxt.includes("chưa có"), appTxt.replace(/\s+/g, " ").slice(0, 120));
}

/* F8: màn chính Anh — thẻ vào học trước mục giải thích */
{
  const { w } = loadWindow();
  guestEn(w);
  const html = w.document.querySelector("#app").innerHTML;
  const ie = html.indexOf('id="entryWelcome"');
  check("F8 (v267 A-A11) màn chính khách Anh: the 'Bạn muốn bắt đầu từ đâu?' van con; khoi Why/FAQ (giai thich #u7Welcome) da doi ve tab Tro giup, khong con o trang chu", ie > -1 && !w.document.querySelector("#u7Welcome") && !w.document.querySelector("#u7WhyCard") && !w.document.querySelector("#u7Faq") && (() => { w.eval("go('guide')"); const g = (w.document.querySelector("#app") || {}).textContent || ""; return g.indexOf('"Band ước lượng" nghĩa là gì?') >= 0; })(), "entry=" + ie);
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
  check("F10a học xong 1 bước pinyin: dòng Vị trí la 'Chặng 0 · Pinyin · 1/7 bước học đã xong' (SUA v213 17/11: nguoi moi Trung o Chang 0 Pinyin 7 buoc — dong Vi tri chinh la dong Pinyin, khong con '0/87' chang 1; SUA 01/11 dot noi-dung-giai-tri: chang 1 67->73; SUA 02/11 dot (e1): chang 1 73->76; SUA v172 F5: mach Pinyin 4->5 buoc; SUA v180: mach Pinyin 5->7 buoc, tach sandhi thanh 3 bai rieng; SUA 15/11 v192: chang 1 76->82 do +6 muc ngu phap; SUA 15/11 v194: chang 1 82->87 do +5 muc ngu phap)", s1 === "Chặng 0 · Pinyin · 1/7 bước học đã xong", s1);
  const { w: w2 } = loadWindow();
  guestZh(w2);
  const s2 = w2.eval("curLesson=null; curTab='home'; zhPositionText()");
  check("F10b khách mới chưa học pinyin: dòng Vị trí la 'Chặng 0 · Pinyin · 0/7 bước học đã xong' (SUA v213 17/11: nguoi moi Trung bat dau o Chang 0 Pinyin nen dong Vi tri LUON co Pinyin; truoc day moi them doan Pinyin khi da hoc)", s2 === "Chặng 0 · Pinyin · 0/7 bước học đã xong", s2);
}

console.log("TỔNG: PASS " + (total - fails) + " / FAIL " + fails);
process.exit(fails ? 1 : 0);
