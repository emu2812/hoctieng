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
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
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
  /* v183: nguoi moi thay onboarding truoc trang chu — bam Bo qua de toi dung man nhu truoc (giu nguyen y do). */
  try { const __sk183 = q("#onbSkip"); if (__sk183) __sk183.click(); } catch (e) {} await sleep(60);
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); } /* SUA v304 S1: onboarding 1 man chan home khi chua xong */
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
  check("home-en (v182): khong con sao ★ duong di tren trang chu — trang chu chi con the chao mung/hero",
    stars.length === 0 && (!!q("#nextCard") || !!q("#entryWelcome")), "duo-star=" + stars.length);
  const homeMut = norm(q("#entryWelcome") ? q("#entryWelcome").textContent : "");
  check("home-en (v267 B-S6, SUA v304 S1: kiem tra dau vao doi sang The gioi cap do — Lo trinh ca nhan da gop vao roadmap)", homeMut.indexOf("Làm kiểm tra trình độ đầu vào (trắc nghiệm) để web xếp đúng chặng cho bạn.") < 0 && homeMut.indexOf("hãy làm kiểm tra trình độ đầu vào ở Thế giới cấp độ") >= 0 && !!q("#entryToMyPath"), "has1line");
  check("home-en: khong con 2 dong .mut cu", homeMut.indexOf("2812 là bạn đồng hành") < 0 && homeMut.indexOf("Bỏ qua thì học từ đầu chương 1") < 0);
  const entryToMyPath = q("#entryToMyPath");
  if (entryToMyPath) { entryToMyPath.click(); await sleep(60); }
  check("home-en (v267 B-S6, SUA v304 S1: link kiem tra dau vao sang The gioi cap do — go(mypath) redirect sang roadmap)", !!q("#app h2") && norm(q("#app h2").textContent) === "Thế giới cấp độ", "h2=" + norm(q("#app h2") && q("#app h2").textContent));
  await go("state.track='en'; go('home')");
  check("home-en §12a (SUA v304 S1: #homeSuggestMore da bo khoi home)", !q("#homeSuggestMore"));
  await go("state.track='en'; go('roadmap')");
  check("home-en §12a: bai 'Chào hỏi và giới thiệu' van co tren Ban do (SUA 15/12 v303 L-08: tu chao hoi/gioi thieu; the Goi y da bo, noi dung con o Ban do)", norm(q("#app").textContent).indexOf("Chào hỏi và giới thiệu") >= 0, "roadmap co chu nay");
  await go("state.track='en'; go('home')");

  // v182: dau hieu buoc hien tai (sao ★ duong di) chuyen sang Ban do
  await go("state.track='en'; go('roadmap')");
  const curRow = q(".step-row.cur");
  check("roadmap (v182): khach chua xep lop khong co buoc hien tai (.cur) — khong co 'Bạn đang ở đây', khong sao ★ qua kho (SUA 15/12 v302 E1-E10: nextLearnStep khach moi = entryPlace; probe jsdom P1: .step-row.cur=0)",
    !curRow && qa(".duo-star").length === 0, "cur=" + (curRow && norm(curRow.textContent).slice(0, 40)));

  // 3. Trang chu TC/TP: h2 28px; u7Position khong con hau to "Tiep theo:"
  await go("state.track='tc'; go('home')");
  h2 = q("#tcNextCard h2") || q("#tcEntryWelcome h2");
  check("home-tc: h2 28px", !!h2 && fsOf(h2) === 28, "fs=" + (h2 && fsOf(h2)));
  check("home-tc: vi tri khong con 'Tiếp theo:'", !!q("#u7Position") && norm(q("#u7Position").textContent).indexOf("Tiếp theo:") < 0, norm(q("#u7Position") && q("#u7Position").textContent));
  await go("state.track='tp'; go('home')");
  h2 = q("#tpNextCard h2") || q("#tpEntryWelcome h2");
  check("home-tp: h2 28px", !!h2 && fsOf(h2) === 28, "fs=" + (h2 && fsOf(h2)));
  check("home-tp: vi tri khong con 'Tiếp theo:'", !!q("#u7Position") && norm(q("#u7Position").textContent).indexOf("Tiếp theo:") < 0);

  // 4. Ban do EN: Hoc tiep la primary; Lo trinh rieng thanh dimlink; cur ngay duoi nut Hoc tiep; Muc tieu trong details dong
  await go("state.track='en'; go('roadmap')");
  h2BeforePos("roadmap-en");
  const mapGo = q("#mapNextGo");
  check("roadmap-en: nut Hoc tiep primary", !!mapGo && mapGo.className.indexOf("btn-primary") >= 0);
  const myPathGo = q("#myPathGo");
  check("roadmap-en (SUA v304 S1: #myPathGo da bo; cua kiem tra la #mapEntryBtn)", !myPathGo && !!q("#mapEntryBtn"));
  const pronSec = q('[data-step="pron1"]') && q('[data-step="pron1"]').closest("section");
  check("roadmap-en: the Chuong 1 (chua pron1) ngay duoi nut Hoc tiep — khach chua xep lop khong co chuong dang hoc (.cur) (SUA 15/12 v302 E1-E10; SUA v304 S1: previous sibling nay la #myPathMerge — Lo trinh ca nhan gop vao roadmap)", !!pronSec && !!pronSec.previousElementSibling && pronSec.previousElementSibling.id === "myPathMerge", "prev=" + (pronSec && pronSec.previousElementSibling && pronSec.previousElementSibling.id));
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

  // 7. The tu EN buoc 1 (v118b): KHONG con dong nhan "Kieu X/5" / "Buoc nay nho"; tu 76px; Phuong phap sau the
  await go("state.track='en'; openLesson({type:'vocab',setIdx:0})");
  const cardBig = q("#cardBig");
  check("vocab-en-b1 (v118b): KHONG con dong nhan 'Kiểu X/5'", !qa(".vocab-card p").some(function (p) { return norm(p.textContent).indexOf("Kiểu ") === 0; }));
  check("vocab-en-b1 (v118b): KHONG con dong 'Bước này nhớ:'", !qa(".vocab-card p").some(function (p) { return norm(p.textContent).indexOf("Bước này nhớ:") === 0; }));
  check("vocab-en-b1 (v120): khoi 'Them' DA BO — the tu khong con nut che do hoc", !q('[data-meth="flash"]') && !!q(".vocab-card"));
  check("vocab-en-b1: tu 76px", !!cardBig && fsOf(cardBig) === 76, "fs=" + (cardBig && fsOf(cardBig)));
  // 8. The tu EN buoc 2 (v118b): tu thu nho 28px lam de bai; KHONG con dong hoi 20px; dap an nghia 22px dam
  await go("curLesson.vk.step=1; render()");
  check("vocab-en-b2 (v118b): tu thu nho 28px (step2word)", !!q("#cardBig") && q("#cardBig").className.indexOf("step2word") >= 0 && fsOf(q("#cardBig")) === 28, "font-size=" + fsOf(q("#cardBig")));
  const ansRow = q(".vocab-card .vk-choice-big");
  check("vocab-en-b2 (v118b): KHONG con dong hoi 20px", !q(".vocab-card p[style*='font-size:20px']"));
  check("vocab-en-b2 (v118b): dap an 22px dam (vk-step2)", !!ansRow && ansRow.className.indexOf("vk-step2") >= 0 && ansRow.querySelectorAll("button").length > 0 && Array.from(ansRow.querySelectorAll("button")).every(function (b) { return fsOf(b) === 22; }));

  // 9. The tu ZH buoc 1 (v118b): chu Han 56px, KHONG con dong nhan; buoc 2 thu 28px, KHONG dong hoi
  await go("state.track='zh'; openLesson({type:'zhVocab',setKey:'starter'})");
  const han = q("#zhCardHan");
  check("vocab-zh-b1: chu Han 56px", !!han && fsOf(han) === 56, "fs=" + (han && fsOf(han)));
  check("vocab-zh-b1 (v118b): KHONG con dong nhan 'Kiểu X/5' / 'Bước này nhớ:'", !qa(".vocab-card p").some(function (p) { return norm(p.textContent).indexOf("Kiểu ") === 0 || norm(p.textContent).indexOf("Bước này nhớ:") === 0; }));
  await go("curLesson.vk.step=1; render()");
  check("vocab-zh-b2 (v118b): chu Han thu nho 28px (step2word)", !!q("#zhCardHan") && q("#zhCardHan").className.indexOf("step2word") >= 0 && fsOf(q("#zhCardHan")) === 28, "font-size=" + fsOf(q("#zhCardHan")));
  check("vocab-zh-b2 (v118b): KHONG con dong hoi 20px", !q(".vocab-card p[style*='font-size:20px']"));

  // 10. The tu TC (v118b): co h2 chu de, KHONG dong nhan; buoc 2 tu thu nho 28px, KHONG dong hoi
  await go("state.track='tc'; tcOpenStep('v0')");
  check("vocab-tc-b1 (v120): KHONG con h2 chu de (tieu de bai da bo), the van hien du", !q("#app h2") && !!q(".vocab-card") && !!q("#cardBig"));
  check("vocab-tc-b1 (v118b): KHONG con dong nhan 'Kiểu X/5' / 'Bước này nhớ:'", !qa(".vocab-card p").some(function (p) { return norm(p.textContent).indexOf("Kiểu ") === 0 || norm(p.textContent).indexOf("Bước này nhớ:") === 0; }));
  await go("vkMultiState(tcTpVocab5Sess.l, tcTpVocab5Key('tc','v0', tcTpVocab5Sess.pos)).step=1; renderTcTpVocab5('tc','v0','practice')");
  check("vocab-tc-b2 (v118b): tu thu nho 28px (step2word)", !!q("#cardBig") && q("#cardBig").className.indexOf("step2word") >= 0 && fsOf(q("#cardBig")) === 28, "font-size=" + fsOf(q("#cardBig")));
  check("vocab-tc-b2 (v118b): KHONG con dong hoi 20px", !q(".vocab-card p[style*='font-size:20px']"));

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
  // 14. Nghe chep ly thuyet: 1 dong .mut huong dan + 1 dong ghi chu nghiem ngat U9 (v186)
  await go("state.track='en'; openLesson({type:'dictation',idx:0})");
  const dcQ = q("#app .qblock");
  const dcMut = dcQ ? Array.from(dcQ.querySelectorAll("p.mut")) : [];
  check("dictation-en: ly thuyet 1 dong .mut + 1 dong ghi chu nghiem ngat U9", dcMut.length === 2 && norm(dcMut[0].textContent).indexOf("3 mức che từ") === 0 && norm(dcMut[1].textContent).indexOf("Chế độ nghiêm ngặt") >= 0, "n=" + dcMut.length);

  // 15. On tap EN trong: nut Hoc tiep ngay duoi h2; Cum da luu la details dong KHI CO cum den han, an han khi trong (v267 D-11); Muc da thi thu chi con lich su THAT trong Danh gia qua trinh (v267 D-04)
  await go("state.track='en'; state.u8 = state.u8 || {}; state.u8.savedPhrases = {'sp1':{en:'Break a leg',vi:'Chúc may mắn',due:'2026-11-01',done:false}}; saveState(); go('review')");
  h2BeforePos("review-en");
  const nxSec = q("#reviewNextStep") && q("#reviewNextStep").closest("section");
  check("review-en: nut Hoc tiep la section dau tien duoi h2", !!nxSec && qa("#app section")[0] === nxSec);
  const savedDet = q("#reviewGrpSaved");
  check("review-en: Cum da luu la details dong (co cum den han)", !!savedDet && savedDet.tagName === "DETAILS" && !savedDet.open
    && !!savedDet.querySelector("summary") && norm(savedDet.querySelector("summary").textContent) === "Cụm đã lưu đến hạn ôn (1)"
    && !savedDet.querySelector("h3") && norm(savedDet.textContent).indexOf("Break a leg") >= 0,
    "summary=" + norm(savedDet && savedDet.querySelector("summary") && savedDet.querySelector("summary").textContent));
  check("review-en: khong con muc Mốc thi thu stub (v267 D-04)", !q("#reviewGrpMock") && !!q("#reviewGrpEval") && norm(q("#reviewGrpEval").textContent).indexOf("Nhiệm vụ thực chiến") >= 0);
  try { w.eval("state.u8.savedPhrases={}; saveState();"); } catch (e) {}
  await go("state.track='en'; go('review')");
  check("review-en: Cum da luu AN han khi trong (v267 D-11)", !q("#reviewGrpSaved"));
  // 16. On tap ZH trong: nut Hoc tiep la section dau tien duoi h2
  await go("state.track='zh'; go('review')");
  const nxZhSec = q("#zhReviewNextBtn") && q("#zhReviewNextBtn").closest("section");
  check("review-zh: nut Hoc tiep la section dau tien duoi h2", !!nxZhSec && qa("#app section")[0] === nxZhSec);

  // 17. Hub Tro choi: ten game 20px
  await go("state.track='en'; state.rongLua={gold:30,dict:{},unlocked:1,cleared:{},shield:0}; go('games')");
  h2BeforePos("games-en");
  const gh3 = q(".g91-games-grid h3");
  check("games-hub: ten game 20px", !!gh3 && fsOf(gh3) === 20, "fs=" + (gh3 && fsOf(gh3)) + " text=" + norm(gh3 && gh3.textContent));

  // 18. Rong Lua ban do: chi 1 h2; truyen 1 dong; KHONG con nut Choi ai tren ten vung (v267 C-T4) — chi nut Choi ai N trong the ai
  const rb = q('[data-g71game="ronglua"]');
  check("ronglua: co nut mo game", !!rb);
  if (rb) rb.click();
  await sleep(60);
  const stageH2 = qa("#g71Stage h2");
  check("ronglua-map: chi 1 h2", stageH2.length === 1, "n=" + stageH2.length);
  const storyMut = qa("#rlMap p.mut");
  check("ronglua-map: truyen con 1 dong", storyMut.length >= 1 && norm(storyMut[0].textContent).indexOf("Rồng nhỏ thu hồi từng từ bị đánh cắp") === 0, "n=" + storyMut.length + " | " + norm(storyMut[0] && storyMut[0].textContent));
  const lv1Btn = q('[data-rl-level="1"]');
  const regH3 = q("#rlMap h3");
  check("ronglua-map (v267 C-T4): khong con #rlNextLevelTop; nut Choi ai 1 trong the ai duoi h3 ten vung", !q("#rlNextLevelTop") && !!lv1Btn && norm(lv1Btn.textContent) === "Chơi ải 1" && !!regH3 && !!lv1Btn.closest("#rlMap"), "btn=" + norm(lv1Btn && lv1Btn.textContent) + " h3=" + norm(regH3 && regH3.textContent));
  // 19. Rong Lua tran: KHONG con dong HUD DOM #rlWordLine (v267 C-T1: nghia chi tren the quai); HUD chi tim SVG (T-2); hang he + o nhap gop 1 hang (S-5)
  if (lv1Btn) lv1Btn.click();
  await sleep(500);
  const rlHud = q("#g71Hud");
  let rlActiveWord = null;
  try { const dbg = w.eval("window.G71RongLua && G71RongLua.debug()"); if (dbg && dbg.battle && dbg.battle.words) rlActiveWord = dbg.battle.words[dbg.battle.active]; } catch (e) {}
  check("ronglua-battle (v267 C-T1): khong con dong HUD 'Nghĩa đang đánh'; nghia (vi) chi tren tu quai dang danh", !q("#rlWordLine") && !!rlHud && rlHud.innerHTML.indexOf("Nghĩa đang đánh") < 0 && !!rlActiveWord && typeof rlActiveWord.vi === "string" && rlActiveWord.vi.length > 0,
    "quai=" + (rlActiveWord ? rlActiveWord.w + " = " + rlActiveWord.vi : "khong co tran"));
  check("ronglua-battle (v267 C-T2/S-5): HUD 5 tim SVG + hang he/nhap gop", !!rlHud && rlHud.querySelectorAll("svg").length === 5 && !!q("#rlBattleRow") && !!q("#rlElBar") && q("#rlElBar").querySelectorAll("button").length === 3 && !!q("#rlTypeInput"),
    "svg=" + (rlHud && rlHud.querySelectorAll("svg").length) + " | hud=" + norm(rlHud && rlHud.textContent));
  try { const ex = q("#g71Exit"); if (ex) ex.click(); } catch (e) {}
  await sleep(60);
  check("ronglua-map-tro-ve: dong HUD tu bi go", !q("#rlWordLine") && !q("#g71Hud"));

  // 20. Luyen tap EN §12a: tiep theo trung voi trang chu
  await go("state.track='en'; go('practice')");
  /* SUA 13/12 v300 N4: nhom Tu vung o cum G1 bi park luc mo tab — mo cum truoc roi moi doc. */
  (function () { var c = q('#app details.g1-cluster[data-g6="G1"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
  const pracVocab = norm(q("#practiceGrpVocab") ? q("#practiceGrpVocab").textContent : "");
  check("practice-en §12a: tiep theo la 'Chào hỏi và giới thiệu' (SUA 15/12 v303 L-08: bo 24 doi thanh tu chao hoi/gioi thieu)", pracVocab.indexOf("tiếp theo: Chào hỏi và giới thiệu") >= 0, pracVocab.slice(0, 120));

  // 21. Cua toi (khach, v267 D): Tai khoan DONG mac dinh (S-08) + link Dang nhap; Gioi thieu thanh link (D-08); Tien trinh tom tat thanh 4 chip (C-05); heatmap trong details con dong
  await go("state.track='en'; go('mine')");
  h2BeforePos("mine-en");
  // v313: Ho so tach 2 man — man Hoc tap khong con details Tai khoan; khach chi co 1 dong link Dang nhap dan sang man Cai dat & tai khoan.
  check("mine-guest (v313): man Hoc tap khong con details Tai khoan; chi 1 dong link Dang nhap", !q("#mineGrpAccount") && !!q("#mineLoginLink") && norm(q("#mineLoginLink").textContent) === "Đăng nhập để lưu tiến trình →");
  const loginLink = q("#mineLoginLink");
  if (loginLink) { loginLink.click(); await sleep(60); }
  check("mine-guest: bam link Dang nhap thi sang man Cai dat & tai khoan (co the Tai khoan)", !!q("#app h2") && norm(q("#app h2").textContent) === "Cài đặt & tài khoản" && !!q("#accEmail"));
  await go("state.track='en'; go('mine')");
  const progDet = q("#mineGrpNext"); /* SUA 13/12 v300 N6: #mineGrpProgress -> #mineGrpNext */
  check("mine-guest: details Tien trinh mo san", !!progDet && progDet.open);
  check("mine (v267 D-D08): khong con mineIntroCard; link Xem lai man chao mung + Xem huong dan (SUA 23/12 v315 W1-D MINE-02)", !q("#mineIntroCard") && !!q("#mineIntroLink") && norm(q("#mineIntroLink").textContent) === "Xem lại màn chào mừng →" /* SUA 23/12 v315 W1-D MINE-02: index.html:13541 */ && !!q("#mineGuideLink") && norm(q("#mineGuideLink").textContent) === "Xem hướng dẫn →");
  const mgLink = q("#mineGuideLink");
  if (mgLink) { mgLink.click(); await sleep(60); }
  check("mine: link Xem huong dan sang Tro giup", !!q("#guideStart"), "h2=" + norm(q("#app h2") && q("#app h2").textContent));
  await go("state.track='en'; go('mine')");
  const miLink = q("#mineIntroLink");
  if (miLink) { miLink.click(); await sleep(60); }
  check("mine: link Xem lai trang gioi thieu mo trang gioi thieu", !!q("#app h2") && norm(q("#app h2").textContent) === "Học ngoại ngữ từ đầu, đi từng bước một", "h2=" + norm(q("#app h2") && q("#app h2").textContent));
  const introEnter = q("#introEnter");
  if (introEnter) { introEnter.click(); await sleep(60); }
  await go("state.track='en'; go('mine')");
  const progSum = q("#mineProgressSummary");
  const progChips = progSum ? Array.from(progSum.querySelectorAll(".chip")) : [];
  check("mine (v267 D-C05): tom tat Tien trinh thanh 4 chip (khong con dong 21px)", !!progSum && progChips.length === 4
    && /Chuỗi \d+ ngày/.test(norm(progChips[0].textContent)) && /\d+ XP/.test(norm(progChips[1].textContent))
    && /Cấp \d+/.test(norm(progChips[2].textContent)) && /Hôm nay \d+\/\d+ phút/.test(norm(progChips[3].textContent))
    && progChips.every(function (c) { return fsOf(c) === 14; }) && fsOf(progSum) === 17,
    "fs p=" + (progSum && fsOf(progSum)) + " chips=" + progChips.map(function (c) { return norm(c.textContent); }).join(" | "));
  const heatDet = q("#heatCard") && q("#heatCard").closest("details");
  check("mine: heatmap + moc thuong trong details con dong", !!heatDet && !heatDet.open);
  // §12b: the Tiep theo o Cua toi da doi thanh link (v267 D-03) — link mo dung buoc nextLearnStep()
  const mnLink = q("#mineNextLink");
  let nxtStep = null;
  try { nxtStep = w.eval("nextLearnStep()"); } catch (e) {}
  check("mine §12b (v267 D-D03): khong con the Tiep theo; chi link Hoc tiep cuoi nhom Tien do", !q("#mineNextCard") && !!mnLink && norm(mnLink.textContent) === "Học tiếp việc hôm nay →" && !!mnLink.closest("#mineGrpNext"), /* SUA 13/12 v300 N6: #mineGrpProgress -> #mineGrpNext */
    "link=" + norm(mnLink && mnLink.textContent) + " | next=" + (nxtStep && nxtStep.title));
  if (mnLink) { mnLink.click(); await sleep(80); }
  check("mine §12b: link mo dung buoc nextLearnStep() (khach chua xep lop: entryPlace, h2 'Kiểm tra trình độ đầu vào (trắc nghiệm)') (SUA 15/12 v302 E1-E10)", !!nxtStep && nxtStep.id === "entryPlace" && !!q("#app h2") && norm(q("#app h2").textContent) === "Kiểm tra trình độ đầu vào (trắc nghiệm)",
    "h2=" + norm(q("#app h2") && q("#app h2").textContent) + " | next title=" + (nxtStep && nxtStep.title));

  // 22. Huong dan: h2 28px
  await go("state.track='en'; go('guide')");
  h2 = q("#app h2");
  check("guide: h2 28px", !!h2 && fsOf(h2) === 28, "fs=" + (h2 && fsOf(h2)));

  // 23. Dem kiem cac dong bat buoc giu nguyen
/* SUA 07/12 v286: câu cổng cũ (3 lần) -> câu mới (2 lần) do đổi cổng 80% theo fix_G5_E.md */
  
  check("count: dong cong (cau moi) = 2 (SUA v306 (b))", countInFile("Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ.") === 2, "n=" + countInFile("Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ."));
  check("count: dong band = 3", countInFile("Band ước lượng, chỉ để tham khảo") === 3, "n=" + countInFile("Band ước lượng, chỉ để tham khảo"));
  check("count: 'Sang bước gõ' = 0 (v120)", countInFile("Sang bước gõ") === 0, "n=" + countInFile("Sang bước gõ"));

  console.log("G3FIX_SUMMARY pass=" + pass + " fail=" + fail);
  console.log("DONE");
  try { w.close(); } catch (e) {}
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("FATAL " + (e && e.stack || e)); process.exit(1); });
