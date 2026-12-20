/* Probe S9 — hub "Cach luyen nghe" + khung hinh YouTube link tu gan (v113, CHI DOC).
   Harness chep theo probe_g1_groups.js: jsdom + eval config.js, content.js,
   content-new.js, inline index.html, 6 file g71_*.js. Chay TUAN TU 1 process.
   Assert theo THIET KE (hub 1 cho trong K3, thu tu §F; thumbnail hien hinh;
   bao loi rieng tu/tat nhung ro rang), khong assert theo code vua viet:
   - Luyen tap EN: hub #listenHubCard nam TRONG cum K3, du 7 cach dung thu tu
     §F (Nghe hieu -> Nghe chep -> Shadowing Xem/Luyen -> Shadowing 10 buoc
     -> Nghe thu dong/Podcast -> Video co phu de that 4 dang -> Link tu gan);
     muc "Xem cach luyen Nghe" rai rac khong con.
   - Luyen tap ZH/TC/TP: hub trong K3, chi cac cach co that o track do
     (ZH 4, TC 3, TP 3).
   - Man bai Nghe (ngan/dai/nghe chep, ca man ly thuyet lan thuc hanh):
     khong con khoi phuong phap ("Phuong phap hoc goi y") hay khoi vao
     Shadowing ("Shadowing — Xem"); muc nguon: 0 cho goi listenMethodsHTML108/
     shadowEntryHTML (chi con dinh nghia ham).
   - Link tu gan: moi link YouTube render <img> thumbnail co src
     i.ytimg.com/vi/<id>/mqdefault.jpg; thumbnail mang data-ytplay (bam la
     phat); khong con link YouTube chi co chu trong khu link tu gan.
   - Loi: ytPersonalShowErr(100) bao rieng tu/xoa; (101/150) bao tat nhung;
     ca hai vo hieu nut seek; ytPersonalFallback chen khung thuong, vo hieu
     nut seek, noi ro nut tua khong dung duoc o khung thuong.
   - Dem kiem muc nguon: dong cong 80% con 3, dong band con 3,
     "Sang buoc go" con 7; dong goi y nghe chep (ngoai le G2) con 1.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_s9_listen.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_dau_bai.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalErr = e.message; }
console.log("EVAL_OK=" + (evalErr === "") + (evalErr ? " ERR=" + evalErr : ""));
console.log("MD5_INDEX=" + require("crypto").createHash("md5").update(htmlSrc).digest("hex"));

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
function countOcc(hay, needle) { return hay.split(needle).length - 1; }

const d = w.document;
const app = d.querySelector("#app");
function hubRows(hub) {
  return Array.prototype.slice.call(hub.querySelectorAll("[data-lhub]")).map(function (b) {
    const row = b.closest(".row");
    return row ? norm(row.textContent).replace(/Vào luyện →\s*$/, "") : "";
  });
}
function orderOk(text, names) {
  let pos = -1;
  for (let i = 0; i < names.length; i++) {
    const at = text.indexOf(names[i]);
    if (at < 0 || at <= pos) return false;
    pos = at;
  }
  return true;
}

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);
  const go = async function (expr) { try { w.eval(expr); } catch (e) { console.log("GO_ERR " + expr + " " + e.message); } await sleep(60); };

  // ---- Dem kiem muc nguon ----
  check("src-gate-line-3", countOcc(htmlSrc, "Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó.") === 3);
  check("src-band-line-3", countOcc(htmlSrc, "Band ước lượng, chỉ để tham khảo") === 3);
  check("src-sang-buoc-go-7", countOcc(htmlSrc, "Sang bước gõ") === 7);
  check("src-listenMethods-calls-0", countOcc(htmlSrc, "listenMethodsHTML108(l,") === 1,
    "chi con dinh nghia ham, n=" + countOcc(htmlSrc, "listenMethodsHTML108(l,"));
  check("src-shadowEntry-calls-0", countOcc(htmlSrc, "shadowEntryHTML(l,") === 1,
    "chi con dinh nghia ham, n=" + countOcc(htmlSrc, "shadowEntryHTML(l,"));
  check("src-dictation-hint-kept", countOcc(htmlSrc, "Bấm “💡 Gợi ý” để mở 1 từ thì câu đó bị trừ điểm và vào Sổ lỗi sai") === 1,
    "ngoai le G2: dong goi y tinh loi tren man nghe chep");

  // ---- Hub EN: trong K3, du 7 cach dung thu tu §F ----
  await go("state.track='en'; go('practice')");
  const k3en = d.querySelector('#practiceK3');
  const hubEn = d.querySelector('#practiceK3 #listenHubCard');
  check("hub-en-in-K3", !!k3en && !!hubEn);
  const EN7 = ["Nghe hiểu", "Nghe chép chính tả", "Shadowing Xem/Luyện", "Shadowing 10 bước", "Nghe thụ động — Podcast", "Video có phụ đề thật — 4 dạng bài", "Link tự gắn"];
  check("hub-en-7-rows", !!hubEn && hubRows(hubEn).length === 7, hubEn ? hubRows(hubEn).join(" | ") : "no hub");
  check("hub-en-order-F", !!hubEn && orderOk(norm(hubEn.textContent), EN7));
  check("hub-en-no-scattered-guide", norm(app.textContent).indexOf("Xem cách luyện Nghe") < 0);
  check("hub-en-srs-footnote", !!hubEn && norm(hubEn.textContent).indexOf("Câu đã nhại được / chép đúng vào hàng đợi ôn") >= 0);
  check("hub-en-K3-still-has-dict-pod", !!d.querySelector("#practiceGrpDict") && !!d.querySelector("#practiceGrpPod"),
    "nghe chep + podcast van trong K3");

  // ---- Hub EN: nut vao mo dung man dich ----
  const clickHub = async function (key) {
    await go("state.track='en'; go('practice')");
    const b = d.querySelector('[data-lhub="' + key + '"]');
    if (!b) return null;
    b.click(); await sleep(80);
    return norm(app.textContent);
  };
  let t = await clickHub("dict");
  check("hub-en-dict-opens", !!t && t.indexOf("Nghe chép —") >= 0, t ? t.slice(0, 60) : "no btn");
  t = await clickHub("shadowSteps");
  check("hub-en-shadowSteps-opens", !!t && t.indexOf("Shadowing 10 bước") >= 0, t ? t.slice(0, 60) : "no btn");
  t = await clickHub("shadowView");
  check("hub-en-shadowView-opens", !!t && t.indexOf("Shadowing —") >= 0, t ? t.slice(0, 60) : "no btn");
  t = await clickHub("compre");
  check("hub-en-compre-opens", !!t && t.indexOf("Nghe dài —") >= 0, t ? t.slice(0, 60) : "no btn");
  t = await clickHub("podcast");
  check("hub-en-podcast-opens", !!t && t.indexOf("Podcast") >= 0, t ? t.slice(0, 60) : "no btn");

  // ---- Man bai Nghe: khong con khoi phuong phap / khoi vao Shadowing ----
  const lessonText = async function (expr) { await go(expr); return norm(app.textContent); };
  t = await lessonText("openLesson({type:'skillListenLong',idx:0})");
  check("lesson-long-theory-no-methods", t.indexOf("Phương pháp học gợi ý") < 0 && t.indexOf("Shadowing — Xem") < 0, t.slice(0, 80));
  t = await lessonText("openLesson({type:'skillListenLong',idx:0,theoryDone:true})");
  check("lesson-long-practice-no-shadow-entry", t.indexOf("Shadowing — Xem") < 0 && t.indexOf("Shadowing 10 bước") < 0, t.slice(0, 80));
  t = await lessonText("openLesson({type:'skillListen',idx:0})");
  check("lesson-short-theory-no-methods", t.indexOf("Phương pháp học gợi ý") < 0 && t.indexOf("Shadowing — Xem") < 0, t.slice(0, 80));
  t = await lessonText("openLesson({type:'skillListen',idx:0,theoryDone:true})");
  check("lesson-short-practice-no-shadow-entry", t.indexOf("Shadowing — Xem") < 0, t.slice(0, 80));
  t = await lessonText("openLesson({type:'dictation',idx:0})");
  check("lesson-dict-theory-no-methods", t.indexOf("Phương pháp học gợi ý") < 0, t.slice(0, 80));

  // ---- Hub ZH/TC/TP: trong K3, chi cach co that o track do ----
  await go("state.track='zh'; go('practice')");
  const hubZh = d.querySelector('#practiceK3 #listenHubCard, [data-g1="K3"] #listenHubCard');
  check("hub-zh-in-K3", !!hubZh);
  check("hub-zh-4-rows", !!hubZh && hubRows(hubZh).length === 4, hubZh ? hubRows(hubZh).join(" | ") : "no hub");
  check("hub-zh-order", !!hubZh && orderOk(norm(hubZh.textContent),
    ["Nghe hiểu", "Nghe thụ động — video", "Video có phụ đề thật — 4 dạng bài", "Link tự gắn"]));
  await go("state.track='tc'; go('practice')");
  const hubTc = d.querySelector('[data-g1="K3"] #listenHubCard');
  check("hub-tc-in-K3", !!hubTc);
  check("hub-tc-3-rows", !!hubTc && hubRows(hubTc).length === 3, hubTc ? hubRows(hubTc).join(" | ") : "no hub");
  await go("state.track='tp'; go('practice')");
  const hubTp = d.querySelector('[data-g1="K3"] #listenHubCard');
  check("hub-tp-in-K3", !!hubTp);
  check("hub-tp-3-rows", !!hubTp && hubRows(hubTp).length === 3, hubTp ? hubRows(hubTp).join(" | ") : "no hub");

  // ---- Link tu gan: thumbnail hien hinh, bam la phat ----
  await go("state.track='en'; state.myLinks=[{id:'mltest1',track:'en',url:'https://www.youtube.com/watch?v=dQw4w9WgXcQ',norm:'yt:dQw4w9WgXcQ',kind:'youtube',videoId:'dQw4w9WgXcQ',host:'www.youtube.com',title:'',vkey:null,createdAt:1}]; saveState(); go('practice')");
  const card = d.querySelector("#myLink-mltest1");
  check("mylink-card-renders", !!card);
  const thumb = card ? card.querySelector('img[src*="i.ytimg.com/vi/dQw4w9WgXcQ"]') : null;
  check("mylink-thumbnail-img", !!thumb, thumb ? thumb.getAttribute("src") : "no img");
  check("mylink-thumbnail-mqdefault", !!thumb && thumb.getAttribute("src").indexOf("/mqdefault.jpg") >= 0);
  const thumbBtn = thumb ? thumb.closest("[data-ytplay]") : null;
  check("mylink-thumbnail-clickable-play", !!thumbBtn && thumbBtn.getAttribute("data-ytplay") === "mltest1");
  check("mylink-no-bare-text-only", !!card && !!card.querySelector("img"),
    "link YouTube nao cung co anh hien hinh, khong chi co chu");
  check("mylink-title-has-videoid", !!card && norm(card.textContent).indexOf("dQw4w9WgXcQ") >= 0,
    "tieu de mac dinh kem ma video thay cho chu chung chung");

  // ---- Loi: rieng tu / tat nhung bao ro + vo hieu nut seek ----
  const segDisabled = function () {
    const btns = d.querySelectorAll('[data-ytseg][data-ytlink="mltest1"]');
    return btns.length > 0 && Array.prototype.every.call(btns, function (b) { return b.disabled; });
  };
  await go("ytPersonalShowErr('mltest1', 100)");
  let errEl = d.querySelector("#ytpErr-mltest1");
  check("yt-err-100-private", !!errEl && !errEl.hasAttribute("hidden") && norm(errEl.textContent).indexOf("riêng tư") >= 0,
    errEl ? norm(errEl.textContent) : "no err el");
  check("yt-err-100-seek-disabled", segDisabled());
  await go("ytPersonalShowErr('mltest1', 150)");
  errEl = d.querySelector("#ytpErr-mltest1");
  check("yt-err-150-embed-off", !!errEl && norm(errEl.textContent).indexOf("tắt tính năng nhúng") >= 0,
    errEl ? norm(errEl.textContent) : "no err el");
  check("yt-err-150-seek-disabled", segDisabled());
  await go("ytPersonalFallback('mltest1')");
  const host = d.querySelector("#ytpHost-mltest1");
  check("yt-fallback-iframe", !!host && !!host.querySelector("iframe"),
    host ? host.innerHTML.slice(0, 80) : "no host");
  errEl = d.querySelector("#ytpErr-mltest1");
  check("yt-fallback-note-no-seek", !!errEl && norm(errEl.textContent).indexOf("không dùng được ở khung thường") >= 0,
    errEl ? norm(errEl.textContent) : "no err el");
  check("yt-fallback-seek-disabled", segDisabled());

  console.log("S9_SUMMARY pass=" + passes + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });
