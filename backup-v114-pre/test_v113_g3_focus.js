/* Probe G3-fix — kiem chung sua do noi trong tam v113 (CHI DOC).
   Harness chep theo probe_g3_focus.js / probe_g3_ronglua.js.
   Assert theo THIET KE (luat trong tam), khong suy tu code vua viet.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_g3_fix.js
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
function fsOf(el) { try { return parseFloat(w.getComputedStyle(el).fontSize) || 0; } catch (e) { return 0; } }
let pass = 0, fail = 0;
function check(name, cond, detail) {
  if (cond) { pass++; console.log("PASS " + name + (detail ? " | " + detail : "")); }
  else { fail++; console.log("FAIL " + name + (detail ? " | " + detail : "")); }
}
function q(sel) { return w.document.querySelector(sel); }
function qa(sel) { return Array.from(w.document.querySelectorAll(sel)); }
function domIdx(el) { if (!el) return -1; return Array.from(w.document.querySelector("#app").querySelectorAll("*")).indexOf(el); }
function h2BeforePos(tabName) {
  const h2 = q("#app h2"), pos = q("#u7Position"), ts = q("#trackSwitch");
  check(tabName + ": h2 truoc #u7Position", !!h2 && !!pos && domIdx(h2) < domIdx(pos), "h2=" + domIdx(h2) + " pos=" + domIdx(pos));
  if (ts) check(tabName + ": h2 truoc nut doi track", domIdx(h2) < domIdx(ts), "h2=" + domIdx(h2) + " ts=" + domIdx(ts));
}
function countInFile(needle) { return htmlSrc.split(needle).length - 1; }

(async function () {
  try { const lg = q("#landGuest"); if (lg) lg.click(); const le = q("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);
  const go = async function (expr) { try { w.eval(expr); } catch (e) { console.log("GO_ERR " + expr + " " + e.message); } await sleep(40); };

  // 1. Man bai hoc: tieu de la h2 22px; Pha: la chip (khong phai doan .mut)
  await go("state.track='en'; openStep(stepById('gram0'),{noNudge:true})");
  let h2 = q("#app h2");
  check("lesson-gram0: co h2 22px", !!h2 && fsOf(h2) === 22, "fs=" + (h2 && fsOf(h2)) + " text=" + norm(h2 && h2.textContent));
  const gram0Title = w.eval("stepById('gram0').title");
  check("lesson-gram0: h2 la tieu de bai", !!h2 && norm(h2.textContent) === gram0Title, "h2=" + norm(h2 && h2.textContent) + " title=" + gram0Title);
  check("lesson-gram0: h2 truoc #u7Position", !!h2 && domIdx(h2) < domIdx(q("#u7Position")));
  const phaChip = qa("#app .chip").filter(function (c) { return norm(c.textContent).indexOf("Pha:") === 0; })[0];
  check("lesson-gram0: 'Pha:' la chip, khong phai doan .mut", !!phaChip && !qa("#app p.mut").some(function (p) { return norm(p.textContent).indexOf("Pha:") === 0; }), "chip=" + norm(phaChip && phaChip.textContent));
  await go("state.track='en'; openLesson({type:'skillListen',idx:0})");
  h2 = q("#app h2");
  check("lesson-listen-theory: h2 22px", !!h2 && fsOf(h2) === 22, "fs=" + (h2 && fsOf(h2)));

  // 2. Trang chu EN moi: sao <= 28px; chi 1 dong .mut duoi h2; h2 truoc vi tri + track
  await go("state.track='en'; go('home')");
  h2BeforePos("home-en");
  const stars = qa(".duo-star");
  check("home-en: sao ★ <= 28px", stars.length > 0 && stars.every(function (el) { return fsOf(el) <= 28; }), "max=" + Math.max.apply(null, stars.map(fsOf)));
  const homeMut = norm(q("#entryWelcome") ? q("#entryWelcome").textContent : "");
  check("home-en: 1 dong goi y kiem tra dau vao", homeMut.indexOf("Làm kiểm tra đầu vào để web xếp đúng chặng cho bạn.") >= 0, "has1line");
  check("home-en: khong con 2 dong .mut cu", homeMut.indexOf("2812 là bạn đồng hành") < 0 && homeMut.indexOf("Bỏ qua thì học từ đầu chương 1") < 0);
  const homeH3 = qa("#app h3")[0];
  check("home-en §12a: goi y la 'Từ vựng lớp học đầu tiên'", !!homeH3 && norm(homeH3.textContent).indexOf("Từ vựng lớp học đầu tiên") >= 0, "h3=" + norm(homeH3 && homeH3.textContent));

  // 3. Trang chu TC/TP: h2 28px; u7Position khong con hau to "Tiep theo:"
  await go("state.track='tc'; go('home')");
  h2 = q("#tcNextCard h2");
  check("home-tc: h2 28px", !!h2 && fsOf(h2) === 28, "fs=" + (h2 && fsOf(h2)));
  check("home-tc: vi tri khong con 'Tiếp theo:'", !!q("#u7Position") && norm(q("#u7Position").textContent).indexOf("Tiếp theo:") < 0, norm(q("#u7Position") && q("#u7Position").textContent));
  await go("state.track='tp'; go('home')");
  h2 = q("#tpNextCard h2");
  check("home-tp: h2 28px", !!h2 && fsOf(h2) === 28, "fs=" + (h2 && fsOf(h2)));
  check("home-tp: vi tri khong con 'Tiếp theo:'", !!q("#u7Position") && norm(q("#u7Position").textContent).indexOf("Tiếp theo:") < 0);

  // 4. Ban do EN: Hoc tiep la primary; Lo trinh rieng thanh dimlink; cur ngay duoi nut Hoc tiep; Muc tieu trong details dong
  await go("state.track='en'; go('roadmap')");
  h2BeforePos("roadmap-en");
  const mapGo = q("#mapNextGo");
  check("roadmap-en: nut Hoc tiep primary", !!mapGo && mapGo.className.indexOf("btn-primary") >= 0);
  const myPathGo = q("#myPathGo");
  check("roadmap-en: 'Lộ trình riêng' thanh dimlink", !!myPathGo && myPathGo.className.indexOf("dimlink") >= 0);
  const cur = q(".path-node.cur");
  const curSec = cur && cur.closest("section");
  check("roadmap-en: chuong dang hoc ngay duoi nut Hoc tiep", !!curSec && !!curSec.previousElementSibling && curSec.previousElementSibling.id === "myPathLink", "prev=" + (curSec && curSec.previousElementSibling && curSec.previousElementSibling.id));
  const goalDet = qa("#app details").filter(function (d) { return norm(d.querySelector("summary") ? d.querySelector("summary").textContent : "") === "Mục tiêu"; });
  check("roadmap-en: Muc tieu trong details dong", goalDet.length > 0 && goalDet.every(function (d) { return !d.open; }), "n=" + goalDet.length);

  // 5. Ban do ZH: nut .path-node.cur (doi len khoi stage-body) ngay duoi nut Hoc tiep; Muc tieu details dong
  await go("state.track='zh'; go('roadmap')");
  const curZh = q(".path-node.cur");
  check("roadmap-zh: chuong dang hoc ngay duoi nut Hoc tiep", !!curZh && !!curZh.previousElementSibling && !!curZh.previousElementSibling.querySelector("#zhRoadmapNextBtn"));
  const goalZh = qa("details").filter(function (d) { return norm(d.querySelector("summary") ? d.querySelector("summary").textContent : "") === "Mục tiêu"; });
  check("roadmap-zh: Muc tieu trong details dong", goalZh.length > 0 && goalZh.every(function (d) { return !d.open; }), "n=" + goalZh.length);
  // 6. Ban do TC/TP: nut .path-node.cur (doi len khoi stage-body) ngay duoi nut Hoc tiep
  await go("state.track='tc'; go('roadmap')");
  const curTc = q(".path-node.cur");
  check("roadmap-tc: chuong dang hoc ngay duoi nut Hoc tiep", !!curTc && !!curTc.previousElementSibling && !!curTc.previousElementSibling.querySelector("[data-tcnext]"));
  await go("state.track='tp'; go('roadmap')");
  const curTp = q(".path-node.cur");
  check("roadmap-tp: chuong dang hoc ngay duoi nut Hoc tiep", !!curTp && !!curTp.previousElementSibling && !!curTp.previousElementSibling.querySelector("[data-tpnext]"));

  // 7. The tu EN buoc 1: Kieu + Buoc nay nho: len tren tu; Phuong phap sau the
  await go("state.track='en'; openLesson({type:'vocab',setIdx:0})");
  const cardBig = q("#cardBig");
  const kindP = qa(".vocab-card p").filter(function (p) { return norm(p.textContent).indexOf("Kiểu 1/5") === 0; })[0];
  const stepP = qa(".vocab-card p").filter(function (p) { return norm(p.textContent).indexOf("Bước này nhớ:") === 0; })[0];
  check("vocab-en-b1: 'Kiểu 1/5' truoc tu", !!kindP && !!cardBig && domIdx(kindP) < domIdx(cardBig));
  check("vocab-en-b1: 'Bước này nhớ:' truoc tu", !!stepP && !!cardBig && domIdx(stepP) < domIdx(cardBig));
  check("vocab-en-b1: Phuong phap sau the", !!q("#vocabMethods97") && !!q(".vocab-card") && domIdx(q("#vocabMethods97")) > domIdx(q(".vocab-card")));
  check("vocab-en-b1: tu 76px", !!cardBig && fsOf(cardBig) === 76, "fs=" + (cardBig && fsOf(cardBig)));
  // 8. The tu EN buoc 2: tu 28px; cau hoi 20px truoc dap an; dap an 18px
  await go("curLesson.vk.step=1; render()");
  check("vocab-en-b2: tu thu 28px", !!q("#cardBig") && fsOf(q("#cardBig")) === 28, "fs=" + (q("#cardBig") && fsOf(q("#cardBig"))));
  const q20 = q(".vocab-card p[style*='font-size:20px']");
  const ansRow = q(".vocab-card .vk-choice-big");
  check("vocab-en-b2: cau hoi 20px", !!q20, norm(q20 && q20.textContent).slice(0, 60));
  check("vocab-en-b2: cau hoi truoc dap an", !!q20 && !!ansRow && domIdx(q20) < domIdx(ansRow));
  check("vocab-en-b2: dap an 18px (vk-choice-big)", !!ansRow && ansRow.querySelectorAll("button").length > 0 && Array.from(ansRow.querySelectorAll("button")).every(function (b) { return fsOf(b) === 18; }));

  // 9. The tu ZH buoc 1: chu Han 56px; Kieu truoc chu Han; buoc 2 thu 28px
  await go("state.track='zh'; openLesson({type:'zhVocab',setKey:'starter'})");
  const han = q("#zhCardHan");
  const kindZh = qa(".vocab-card p").filter(function (p) { return norm(p.textContent).indexOf("Kiểu 1/5") === 0; })[0];
  check("vocab-zh-b1: chu Han 56px", !!han && fsOf(han) === 56, "fs=" + (han && fsOf(han)));
  check("vocab-zh-b1: 'Kiểu 1/5' truoc chu Han", !!kindZh && !!han && domIdx(kindZh) < domIdx(han));
  await go("curLesson.vk.step=1; render()");
  check("vocab-zh-b2: chu Han thu 28px", !!q("#zhCardHan") && fsOf(q("#zhCardHan")) === 28, "fs=" + (q("#zhCardHan") && fsOf(q("#zhCardHan"))));
  check("vocab-zh-b2: cau hoi 20px", !!q(".vocab-card p[style*='font-size:20px']"));

  // 10. The tu TC: co h2 chu de; buoc 2 cau hoi 20px
  await go("state.track='tc'; tcOpenStep('v0')");
  check("vocab-tc-b1: co h2 chu de", !!q("#app h2"));
  await go("vkMultiState(tcTpVocab5Sess.l, tcTpVocab5Key('tc','v0', tcTpVocab5Sess.pos)).step=1; renderTcTpVocab5('tc','v0','practice')");
  check("vocab-tc-b2: cau hoi 20px", !!q("p[style*='font-size:20px']"));

  // 11. Nghe ngan thuc hanh: nut Nghe + Chon cau truoc khung 5 nhip; khung la details dong
  await go("state.track='en'; openLesson({type:'skillListen',idx:0})");
  await go("curLesson.theoryDone=true; curLesson.listened=true; render()");
  const frame = q("#listenFrame");
  check("listen-en: nut Nghe truoc khung", !!q("#lisPlay") && !!frame && domIdx(q("#lisPlay")) < domIdx(frame));
  check("listen-en: nut Chon cau truoc khung", !!q("#lisStart") && !!frame && domIdx(q("#lisStart")) < domIdx(frame));
  check("listen-en: khung 5 nhip la details dong", !!frame && frame.tagName === "DETAILS" && !frame.open, "tag=" + (frame && frame.tagName) + " open=" + (frame && frame.open));
  check("listen-en: summary khung ghi nhip hien tai", !!frame && norm(frame.querySelector("summary").textContent).indexOf("nhịp 1/5") >= 0, norm(frame && frame.querySelector("summary").textContent));
  // 12. Nghe dai thuc hanh: nut Nghe toan bai truoc khung
  await go("state.track='en'; openLesson({type:'skillListenLong',idx:0})");
  await go("curLesson.theoryDone=true; curLesson.listened=true; render()");
  const frameL = q("#listenFrame");
  check("listen-long-en: nut Nghe toan bai truoc khung", !!q("#lpPlay") && !!frameL && domIdx(q("#lpPlay")) < domIdx(frameL));
  // 13. Shadowing: Nghe cau mau truoc 2 nut che do
  await go("state.track='en'; openLesson({type:'skillListen',idx:0,shadow:true})");
  check("shadow-en: Nghe cau mau truoc nut che do", !!q("#shPlay") && !!q("#shModeView") && domIdx(q("#shPlay")) < domIdx(q("#shModeView")));
  // 14. Nghe chep ly thuyet: chi 1 dong .mut
  await go("state.track='en'; openLesson({type:'dictation',idx:0})");
  const dcQ = q("#app .qblock");
  const dcMut = dcQ ? Array.from(dcQ.querySelectorAll("p.mut")) : [];
  check("dictation-en: ly thuyet chi 1 dong .mut", dcMut.length === 1 && norm(dcMut[0].textContent).indexOf("3 mức che từ") === 0, "n=" + dcMut.length);

  // 15. On tap EN trong: nut Hoc tiep ngay duoi h2; Cum da luu la details dong; Muc da thi thu (R3) van con
  await go("state.track='en'; go('review')");
  h2BeforePos("review-en");
  const nxSec = q("#reviewNextStep") && q("#reviewNextStep").closest("section");
  check("review-en: nut Hoc tiep la section dau tien duoi h2", !!nxSec && qa("#app section")[0] === nxSec);
  const savedDet = q("#reviewGrpSaved");
  check("review-en: Cum da luu la details dong", !!savedDet && savedDet.tagName === "DETAILS" && !savedDet.open);
  check("review-en: Muc da thi thu (R3) van con", !!q("#reviewGrpMock"));
  // 16. On tap ZH trong: nut Hoc tiep la section dau tien duoi h2
  await go("state.track='zh'; go('review')");
  const nxZhSec = q("#zhReviewNextBtn") && q("#zhReviewNextBtn").closest("section");
  check("review-zh: nut Hoc tiep la section dau tien duoi h2", !!nxZhSec && qa("#app section")[0] === nxZhSec);

  // 17. Hub Tro choi: ten game 20px
  await go("state.track='en'; state.rongLua={gold:30,dict:{},unlocked:1,cleared:{},shield:0}; go('games')");
  h2BeforePos("games-en");
  const gh3 = q(".g91-games-grid h3");
  check("games-hub: ten game 20px", !!gh3 && fsOf(gh3) === 20, "fs=" + (gh3 && fsOf(gh3)) + " text=" + norm(gh3 && gh3.textContent));

  // 18. Rong Lua ban do: chi 1 h2; truyen 1 dong; nut Choi ai 1 ngay duoi h3 vung
  const rb = q('[data-g71game="ronglua"]');
  check("ronglua: co nut mo game", !!rb);
  if (rb) rb.click();
  await sleep(60);
  const stageH2 = qa("#g71Stage h2");
  check("ronglua-map: chi 1 h2", stageH2.length === 1, "n=" + stageH2.length);
  const storyMut = qa("#rlMap p.mut");
  check("ronglua-map: truyen con 1 dong", storyMut.length >= 1 && norm(storyMut[0].textContent).indexOf("Rồng nhỏ thu hồi từng từ bị đánh cắp") === 0, "n=" + storyMut.length + " | " + norm(storyMut[0] && storyMut[0].textContent));
  const topBtn = q("#rlNextLevelTop");
  const regH3 = q("#rlMap h3");
  check("ronglua-map: nut Choi ai 1 ngay duoi h3 ten vung", !!topBtn && norm(topBtn.textContent) === "Chơi ải 1" && !!regH3 && topBtn.previousElementSibling === regH3, "btn=" + norm(topBtn && topBtn.textContent) + " prev=" + norm(topBtn && topBtn.previousElementSibling && topBtn.previousElementSibling.textContent));
  // 19. Rong Lua tran: dong HUD DOM "Tu dang danh" 21px
  if (topBtn) topBtn.click(); else { const lv = q('[data-rl-level="1"]'); if (lv) lv.click(); }
  await sleep(300);
  const wl = q("#rlWordLine");
  check("ronglua-battle: co dong HUD 'Từ đang đánh'", !!wl && norm(wl.textContent).indexOf("Từ đang đánh:") === 0, norm(wl && wl.textContent));
  check("ronglua-battle: dong HUD 21px + tim ❤️×5", !!wl && fsOf(wl) === 21 && norm(wl.textContent).indexOf("❤️×5") >= 0, "fs=" + (wl && fsOf(wl)) + " | " + norm(wl && wl.textContent));
  try { const ex = q("#g71Exit"); if (ex) ex.click(); } catch (e) {}
  await sleep(60);
  check("ronglua-map-tro-ve: dong HUD tu bi go", !q("#rlWordLine"));

  // 20. Luyen tap EN §12a: tiep theo trung voi trang chu
  await go("state.track='en'; go('practice')");
  const pracVocab = norm(q("#practiceGrpVocab") ? q("#practiceGrpVocab").textContent : "");
  check("practice-en §12a: tiep theo la 'Từ vựng lớp học đầu tiên'", pracVocab.indexOf("tiếp theo: Từ vựng lớp học đầu tiên") >= 0, pracVocab.slice(0, 120));

  // 21. Cua toi (khach): Tai khoan mo san; Gioi thieu 1 dong link; Tien trinh co dong tom tat 21px; heatmap trong details con dong
  await go("state.track='en'; go('mine')");
  h2BeforePos("mine-en");
  const accDet = q("#mineGrpAccount");
  check("mine-guest: details Tai khoan mo san", !!accDet && accDet.open);
  const progDet = q("#mineGrpProgress");
  check("mine-guest: details Tien trinh mo san", !!progDet && progDet.open);
  const intro = q("#mineIntroCard");
  check("mine: Gioi thieu la details dong, summary 1 dong link", !!intro && !intro.open && norm(intro.querySelector("summary").textContent) === "Giới thiệu về web học →", norm(intro && intro.querySelector("summary").textContent));
  const progSum = q("#mineProgressSummary");
  check("mine: dong tom tat Tien trinh 21px", !!progSum && fsOf(progSum) === 21, "fs=" + (progSum && fsOf(progSum)) + " | " + norm(progSum && progSum.textContent));
  const heatDet = q("#heatCard") && q("#heatCard").closest("details");
  check("mine: heatmap + moc thuong trong details con dong", !!heatDet && !heatDet.open);
  // §12b: the Tiep theo o Cua toi — tieu de + loai cung 1 buoc
  const mnH3 = q("#mineNextCard h3"), mnMut = q("#mineNextCard p.mut");
  check("mine §12b: the Tiep theo — tieu de + loai cung 1 buoc", !!mnH3 && !!mnMut && norm(mnH3.textContent) === "Học xong: hiểu và nói 20 từ dùng trong lớp học" && norm(mnMut.textContent) === "Từ vựng · Từ lớp học", "h3=" + norm(mnH3 && mnH3.textContent) + " | mut=" + norm(mnMut && mnMut.textContent));
  try {
    const nxt = w.eval("nextLearnStep()");
    check("mine §12b: hien thi khop nextLearnStep()", !!nxt && norm(mnH3.textContent) === nxt.title && norm(mnMut.textContent) === nxt.type, "eval title=" + (nxt && nxt.title) + " type=" + (nxt && nxt.type));
  } catch (e) { check("mine §12b: hien thi khop nextLearnStep()", false, "eval err " + e.message); }

  // 22. Huong dan: h2 28px
  await go("state.track='en'; go('guide')");
  h2 = q("#app h2");
  check("guide: h2 28px", !!h2 && fsOf(h2) === 28, "fs=" + (h2 && fsOf(h2)));

  // 23. Dem kiem cac dong bat buoc giu nguyen
  check("count: dong cong nguyen van = 3", countInFile("Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó.") === 3, "n=" + countInFile("Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó."));
  check("count: dong band = 3", countInFile("Band ước lượng, chỉ để tham khảo") === 3, "n=" + countInFile("Band ước lượng, chỉ để tham khảo"));
  check("count: 'Sang bước gõ' = 7", countInFile("Sang bước gõ") === 7, "n=" + countInFile("Sang bước gõ"));

  console.log("G3FIX_SUMMARY pass=" + pass + " fail=" + fail);
  console.log("DONE");
  try { w.close(); } catch (e) {}
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("FATAL " + (e && e.stack || e)); process.exit(1); });
