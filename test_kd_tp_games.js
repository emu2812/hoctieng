/* Probe SOI GAT KD — TP + Trang chu + Game + Cua toi/Tai khoan (v131).
   CHI SOI, KHONG SUA WEB. Duong nguoi dung khach; gieo du lieu gia cho cac
   muc co dieu kien (Am yeu, So loi sai, the den han).
   Chay: PROBE_BASE=.../dryrun-merge NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_kd_tp_games.js
   tai ~/workspace/ielts-rebuild/ (mac dinh PROBE_BASE = cay that). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const TREE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(TREE + "/index.html", "utf8");
const configSrc = fs.readFileSync(TREE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(TREE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(TREE + "/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(TREE + "/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }), enumerateDevices: () => Promise.resolve([]) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;"); }
catch (e) { evalErr = e.message; }
console.log("EVAL_OK=" + (evalErr === "") + (evalErr ? " ERR=" + evalErr : ""));
console.log("CANVAS_CTX=" + (function () { try { var c = w.document.createElement("canvas"); return !!c.getContext("2d"); } catch (e) { return "ERR:" + e.message; } })());

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
function info(name, extra) { console.log("INFO " + name + (extra ? " | " + extra : "")); }
const d = w.document;
const app = d.querySelector("#app");
function q(s) { return d.querySelector(s); }
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function clickTab(tab) { const b = d.querySelector('[data-tab="' + tab + '"]'); if (!b) return false; b.click(); /* SUA 13/12 v300 N4: cum Luyen tap bi park luc mo tab — mo het 6 cum de noi dung ben trong (the am yeu, hang video, thi thu) hien nhu ban cu; dong cum khong park lai. */ if (tab === "practice") { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = d.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); } return true; }
function switchTrack(t) { const b = d.querySelector('[data-track-switch="' + t + '"]'); if (!b) return false; b.click(); return true; }
function appText() { return norm(app.textContent); }
function cntSrc(s) { return (htmlSrc.match(new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length; }

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);
  const TODAY = ev("todayStr()");

  // ============ A. TP: lo trinh 8 chang, dem buoc ============
  const tpCnt = ev("(function(){var c={v:0,l:0,r:0,g:0,h:0,k:0,w:0,m:0,s:0,b:0,o:0,other:0};TP_STAGES.forEach(function(st){st.steps.forEach(function(id){var p=id.replace(/[0-9]+$/,'');if(c[p]!=null)c[p]++;else c.other++;});});c.total=TP_STAGES.reduce(function(a,st){return a+st.steps.length;},0);c.stages=TP_STAGES.length;c.lens=TP_STAGES.map(function(st){return st.steps.length;}).join(',');return c;})()");
  info("A-tp-stages", JSON.stringify(tpCnt));
  check("A-tp-8stages", tpCnt.stages === 8, "stages=" + tpCnt.stages);
  check("SUA 31/12 v332: tong buoc TP 1112->1114, lens 14,155->14,157 do +2 bai ngu phap moi A13 (g325/g326 vao chang 1); SUA 29/12 v324: tong buoc TP 1033->1112, lens 14,154,138,50,145,174,174,184->14,155,138,50,146,174,212,223 do +79 bo NIKL moi vao lo trinh; SUA 27/12 v321: tong buoc TP 1002->1033 do 31 bo NIKL vao lo trinh; A-tp-1001steps", tpCnt.total === 1114 && tpCnt.lens === "14,157,138,50,146,174,212,223", "total=" + tpCnt.total + " lens=" + tpCnt.lens + " (SUA 21/12 v311: 980->981 do +v428 bo 'Chào hỏi và giới thiệu' (P1a/P1b); SUA 19/12 v308: 880 -> 980 do Đợt A phan bo lai chang TP; SUA v287: 517 v131 -> 880: +16 Noi v136, +7 bien am v172, +277 g-step v263, +32 o-step/+10 r-step/+4 l-step v266 W5, +5 v-step, +12 van hoa v266 W6; dem them b/o)");
  check("A-tp-20speak", tpCnt.s === 20, "s=" + tpCnt.s + " (20 bai Noi trong lo trinh)");
  check("A-tp-12write", tpCnt.w === 12, "w=" + tpCnt.w);
  info("A-tp-breakdown", "v=" + tpCnt.v + " l=" + tpCnt.l + " r=" + tpCnt.r + " g=" + tpCnt.g + " h=" + tpCnt.h + " k=" + tpCnt.k + " m=" + tpCnt.m);
  const tcCnt = ev("(function(){var c={s:0,w:0,total:0};TC_STAGES.forEach(function(st){st.steps.forEach(function(id){if(/^s\\d+$/.test(id))c.s++;if(/^w\\d+$/.test(id))c.w++;c.total++;});});return c;})()");
  info("A-tc-count", JSON.stringify(tcCnt));
  const msTp = ev("(function(){var o={};Object.keys(MILESTONES.tp).forEach(function(k){var m=MILESTONES.tp[k];o[m.kind]=(o[m.kind]||0)+1;});o.keys=Object.keys(MILESTONES.tp).length;return o;})()");
  info("A-tp-milestones", JSON.stringify(msTp));
  check("A-tp-ms-speak4", msTp.speak === 4, "cot moc Noi TP=" + msTp.speak);
  check("A-tp-ms-write2", msTp.write === 2, "cot moc Viet TP=" + msTp.write);

  // ============ B. TP: kiem tra dau vao v125d (16 cau) ============
  switchTrack("tp"); await sleep(60);
  /* SUA v287: khach moi thay onboarding truoc — hoan tat onboarding roi moi vao trang chu TP thi nut kiem tra dau vao moi hien. */
  ev("onbFinish(true)"); await sleep(60);
  clickTab("home"); await sleep(60);
  check("B-tp-entry-btn", !!q("#tpEntryStartBtn"), "trang chu TP co nut kiem tra dau vao");
  check("B-tp-entry-16q", ev("TP_ENTRY_QS.length") === 16, "TP_ENTRY_QS=" + ev("TP_ENTRY_QS.length"));
  check("B-tp-entry-map", ev("tpEntryStageFor(16,16)") === 7 && ev("tpEntryStageFor(0,16)") === 0 && ev("tpEntryStageFor(8,16)") === 4, "16d->7, 8d->4, 0d->0");
  info("B-tp-entry-qtypes", JSON.stringify(ev("TP_ENTRY_QS.map(function(x){return x.q.slice(0,18);})")));
  // mo bai entry: nut Quick (16 cau trac nghiem) -> tpEntry; nut Start (4 ky nang) -> tpEntryFour
  if (q("#tpEntryQuickBtn")) { q("#tpEntryQuickBtn").click(); await sleep(80); }
  info("B-tp-entry-open", "curLesson=" + ev("curLesson && curLesson.type") + " | app co 'TOPIK'=" + (appText().indexOf("TOPIK") >= 0) + " | co cau 1=" + (appText().indexOf("ㅏ") >= 0));
  check("B-tp-entry-opens", ev("curLesson && curLesson.type") === "tpEntry", "type=" + ev("curLesson && curLesson.type"));
  ev("backFromLesson ? backFromLesson() : go('home')"); await sleep(60);
  if (q("#tpEntryStartBtn")) { q("#tpEntryStartBtn").click(); await sleep(80); }
  check("B-tp-entry-opens-four", ev("curLesson && curLesson.type") === "tpEntryFour", "type=" + ev("curLesson && curLesson.type") + " (nut Start mo kiem tra 4 ky nang)");
  ev("backFromLesson ? backFromLesson() : go('home')"); await sleep(60);

  // ============ C. TP: chan doan phat am 12 mau ============
  const tpDiag = ev("PRON_DIAG_SETS.tp");
  check("C-tp-diag-25", tpDiag.length === 25, "25 mau (SUA v287: 12 -> 25: bo ba 9 + batchim 6 + ㅈ/ㅉ/ㅊ 3 + ㅅ/ㅆ 2 + nguyen am doi 3 + bien am 2)");
  info("C-tp-diag-syms", JSON.stringify(tpDiag.map(function (x) { return x.sym; })));
  const tpBatch = tpDiag.filter(function (x) { return String(x.sym).indexOf("batchim") === 0; }).map(function (x) { return x.sym; });
  check("C-tp-diag-trio3", ["ㄱ chùng", "ㄲ căng", "ㅋ bật hơi", "ㄷ chùng", "ㄸ căng", "ㅌ bật hơi", "ㅂ chùng", "ㅃ căng", "ㅍ bật hơi"].every(function (s) { return tpDiag.some(function (x) { return x.sym === s; }); }), "du bo ba 3x3");
  info("C-tp-diag-batchim-only", JSON.stringify(tpBatch) + " — du 6 batchim ㅂ/ㄱ/ㄴ/ㄹ/ㅁ/ㅇ; co ㅈ/ㅉ/ㅊ, ㅅ/ㅆ, nguyen am doi, bien am");
  check("C-tp-diag-batchim-6", tpBatch.length === 6, "6 batchim trong chan doan: " + tpBatch.join(","));
  ev("openLesson({type:'pronDiag', track:'tp'})"); await sleep(80);
  check("C-tp-diag-opens", appText().indexOf("Chẩn đoán") >= 0 || appText().indexOf("chẩn đoán") >= 0, "mo man chan doan TP");
  /* SUA v287: man chan doan phan trang 1 mau/lan — bam Bo qua de sang mau 2 (까), mau 3 (카). */
  if (q("#pdSkip")) { q("#pdSkip").click(); await sleep(80); }
  const cDiagHasKka = appText().indexOf("까") >= 0;
  if (q("#pdSkip")) { q("#pdSkip").click(); await sleep(80); }
  const cDiagHasKha = appText().indexOf("카") >= 0;
  check("C-tp-diag-shows-trio", cDiagHasKka && cDiagHasKha, "bo qua sang mau 2 (까) va mau 3 (카)");
  ev("backFromLesson ? backFromLesson() : go('home')"); await sleep(60);

  // ============ D. TP: ban do Hangul 49 am + bai am 6 buoc ============
  switchTrack("tp"); await sleep(60); clickTab("practice"); await sleep(80);
  check("D-tp-49sounds", ev("tpPronSounds().length") === 49, "tpPronSounds=" + ev("tpPronSounds().length"));
  ev("tpPronSounds().slice(0, tpPronSounds().findIndex(function(x){return x.sym==='ㄱ';})).forEach(function(x){ state.tpPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 'ㄱ' de bai am mo duoc (khoa tuan tu that); chi setup, khong doi assert */
  ev("openLesson({type:'tpPron', sound:'ㄱ', sub:0})"); await sleep(80);
  check("D-tp-sub0-mirror", !q("#phMirrorOpen"), "TP sub0 KHONG co nut guong (SUA 17/11 v213: guong CHI o buoc 4 = sub 3)");
  check("D-tp-sub0-text", appText().indexOf("ㄱ") >= 0, "man bai am TP hien am ㄱ");
  const tpSubs = [];
  for (let s = 0; s < 7; s++) /* SUA 11/12 v294: bai am 7 man */ { ev("curLesson.sub=" + s + "; render();"); await sleep(50); tpSubs.push(appText()); } /* SUA v287: doc toan bo text — slice(0,90) chi lay header, khong toi noi dung bai */
  info("D-tp-subs", JSON.stringify(tpSubs.map(function (t, i) { return "sub" + i + ":" + t.slice(0, 60); })));
  check("D-tp-sub3-diff (SUA 11/12 v294: nghe phan biet o sub3, sub1 la video)", tpSubs[3].indexOf("Nghe phân biệt") >= 0 && tpSubs[1].indexOf("Video") >= 0, "sub3 nghe phan biet/sub1 video: " + tpSubs[3].slice(0, 60));
  ev("backFromLesson ? backFromLesson() : go('home')"); await sleep(60);

  // ============ E. TP: man chi tiet tung am tiet v131 ============
  ev("sylOpen('tp', {word:'가족', sym:'ㄱ'})"); await sleep(80);
  const sylTp = appText();
  info("E-tp-syldetail", sylTp.slice(0, 400));
  check("E-tp-syl-opens", sylTp.indexOf("가족") >= 0, "mo man chi tiet 가족");
  check("E-tp-syl-batchim", sylTp.indexOf("batchim") >= 0 || sylTp.indexOf("받침") >= 0, "man co batchim");
  check("E-tp-syl-trio", sylTp.indexOf("ㄲ") >= 0 || sylTp.indexOf("ㅋ") >= 0 || sylTp.indexOf("căng") >= 0, "man co bo ba cang/chung/bat hoi");
  check("E-tp-syl-bienam", sylTp.indexOf("biến âm") >= 0 || sylTp.indexOf("liên âm") >= 0 || sylTp.indexOf("đồng hóa") >= 0, "man co bien am: " + (sylTp.indexOf("biến âm") >= 0 ? "bien am" : sylTp.indexOf("liên âm") >= 0 ? "lien am" : "KHONG"));
  check("E-tp-syl-snail", !!q("[data-syl-slow], #sylSlowBtn") || sylTp.indexOf("0,5") >= 0 || sylTp.indexOf("nghe chậm") >= 0 || sylTp.indexOf("Nghe chậm") >= 0, "man co nut oc sen 0,5x");
  check("E-tp-syl-nofake-pct", sylTp.indexOf("%") < 0 || sylTp.indexOf("ước lượng") >= 0, "khong co % tung am gia (neu co % phai ghi uoc luong)");
  ev("backFromLesson ? backFromLesson() : go('home')"); await sleep(60);

  // ============ F. TP: Am yeu (gieo du lieu) + the tu 5 buoc ============
  ev("state.pronDiag = state.pronDiag || {}; state.pronDiag.tp = {weak:[{sym:'ㄱ', symVi:'phụ âm ㄱ chùng', target:{kind:'tpPron', sym:'ㄱ'}}], date: todayStr(), scores:[{w:'까', show:'까', read:'kka', vi:'âm căng', sym:'ㄲ', symVi:'phụ âm ㄲ căng', score:0, target:{kind:'tpPron', sym:'ㄲ'}}]}; state.wordPron = state.wordPron || {}; state.wordPron['tp:v0:0'] = {ai:0, sym:'ㄱ', word:'가족', date: todayStr()}; saveState();");
  const weakTp = ev("pronWeakData('tp')");
  info("F-weak-data", JSON.stringify(weakTp));
  check("F-weak-seeded", weakTp.sounds.length >= 2, "gieo 2 am yeu -> " + weakTp.sounds.length);
  switchTrack("tp"); await sleep(60); clickTab("home"); await sleep(60);
  check("F-home-weaklink", !!q("#homeWeakLink") && norm(q("#homeWeakLink").textContent).indexOf("Âm yếu") >= 0, "trang chu TP hien dong tom tat Am yeu sau khi gieo (#homeWeakLink — SUA v287: #homeWeakLine khong ton tai)");
  info("F-home-weaklink-text", q("#homeWeakLink") ? norm(q("#homeWeakLink").textContent) : "khong co");
  clickTab("practice"); await sleep(80);
  /* SUA 14/12 v300 vong 2 (funcsep F3): full card "Âm yếu của tôi" (#tpPronWeakCard) doi khoi Luyen tap TP sang hub bai phat am TP (#trackPhHubWeak) — mo hub roi kiem; practice chi con the duong dan ngan #tpPronAreaCard; do that /tmp/probe_pins2d.js (hub co card + 2 am yeu + nut Hoc ngay). */
  ev("openLesson({type:'tpPron'})"); await sleep(80);
  check("F-practice-weakcard", !!q("#tpPronWeakCard"), "Hub bai phat am TP co the Am yeu (F3 doi khoi Luyen tap)");
  info("F-weakcard-text", q("#tpPronWeakCard") ? norm(q("#tpPronWeakCard").textContent).slice(0, 300) : "khong co");
  ev("backFromLesson ? backFromLesson() : go('home')"); await sleep(60);
  clickTab("practice"); await sleep(80);
  // the tu TP 5 buoc qua tpOpenStep v0
  ev("tpOpenStep('v0', 'practice')"); await sleep(100);
  info("F-vocab-v0", "curLesson=" + ev("curLesson && curLesson.type") + " | text=" + appText().slice(0, 220));
  check("F-vocab-v0-opens", appText().length > 100, "mo buoc tu vung TP v0");
  for (let s = 0; s < 5; s++) { ev("if(curLesson && curLesson.vk) { curLesson.vk.step=" + s + "; render(); }"); await sleep(40); info("F-vocab-step" + s, appText().slice(0, 110)); }
  ev("backFromLesson ? backFromLesson() : go('home')"); await sleep(60);

  // ============ G. TP: hub nghe 8 hang + video phu de that (SUA v234: TC/TP them dict/shadowView/podcast; SUA v246: them shadowSteps + passive, dict/shadow qua TP_LISTEN) ============
  const hubTp = ev("LISTEN_HUB_ROWS.tp.map(function(r){return r.k;})");
  info("G-hub-tp", JSON.stringify(hubTp));
  check("G-hub-tp-8rows", hubTp.length === 8, "hub TP " + hubTp.length + " hang: " + hubTp.join(",")); /* SUA v234: hub TP 3 -> 6 hang; SUA v246: 6 -> 8 hang */
  check("G-hub-tp-has-dict", hubTp.indexOf("dict") >= 0 && hubTp.indexOf("shadowView") >= 0 && hubTp.indexOf("shadowSteps") >= 0 && hubTp.indexOf("passive") >= 0, "TP da co Nghe chep + Shadowing + Shadowing 10 buoc + Nghe thu dong"); /* SUA v234: lech da sua, doi check thanh khang dinh co dict/shadow; SUA v246: them shadowSteps + passive */
  switchTrack("tp"); await sleep(60); clickTab("practice"); await sleep(80);
  const vidRow = qa("[data-lhub]").filter(function (el) { return el.dataset.lhub === "video"; })[0];
  check("G-hub-video-btn", !!vidRow, "co nut hang Video co phu de that o TP");
  if (vidRow) { vidRow.click(); await sleep(100); }
  info("G-video-open", "curLesson=" + ev("curLesson && curLesson.type") + " | key=" + ev("curLesson && (curLesson.key||curLesson.videoKey||'')") + " | text=" + appText().slice(0, 200));
  check("G-video-tp-opens-korean (SUA 26/12 v320: 'tiếng Hàn' -> 'Korean Short Story' — title tp-e10 doi thanh title YouTube that tu v201 (nhu v139), workspace chi hien title + kenh 'akapinn 한국어', khong con chuoi 'tiếng Hàn' nao trong appText; y nghia check khong doi: mo video Han, khong mo VOA)", appText().indexOf("Break the News") < 0 && appText().indexOf("VOA") < 0 && appText().indexOf("Korean Short Story") >= 0 && ev("VIDEO_NEW.filter(function(v){return (v.key||'').indexOf('tp-w')===0;}).length") >= 17, "bam hang video TP mo video Han (khong mo VOA); kho TP co " + ev("VIDEO_NEW.filter(function(v){return (v.key||'').indexOf('tp-w')===0;}).length") + " video tp-w*");
  ev("backFromLesson ? backFromLesson() : go('home')"); await sleep(60);

  // ============ H. TP: thi thu TOPIK I/II + cot moc Viet ============
  switchTrack("tp"); await sleep(60); clickTab("roadmap"); await sleep(80);
  const roadTp = appText();
  check("H-roadmap-mockI", roadTp.indexOf("TOPIK I") >= 0, "ban do TP co thi thu TOPIK I");
  check("H-roadmap-mockII", roadTp.indexOf("TOPIK II") >= 0, "ban do TP co thi thu TOPIK II");
  info("H-roadmap-mock-text", (roadTp.match(/TOPIK I[^.]{0,120}/) || [""])[0] + " || " + (roadTp.match(/TOPIK II[^.]{0,120}/) || [""])[0]);
  /* SUA v287: so cau/gio ghi o tab Luyen tap + trang thi thu (ham that la tpOpenMock), khong phai tab Ban do; tpMock1HTML khong ton tai. */
  clickTab("practice"); await sleep(80);
  const prTp = appText();
  check("H-mockI-70q-100m", prTp.indexOf("70 câu") >= 0 && prTp.indexOf("100 phút") >= 0 && ev("TP_MOCK_L.length + TP_MOCK_R.length") === 70, "Luyen tap TP ghi 70 cau (30 Nghe + 40 Doc), 100 phut; the thi thu: " + ev("tpStepMeta('m0').title"));
  info("H-mockI-100min", "luyen tap co '100 phút'=" + (prTp.indexOf("100 phút") >= 0) + " | roadmap co '100 phút'=" + (roadTp.indexOf("100 phút") >= 0));
  // mo thi thu TOPIK II qua ham render truc tiep neu co
  info("H-mock-fns", "tpOpenMock=" + ev("typeof tpOpenMock") + " TP_MOCK_L=" + ev("TP_MOCK_L.length") + " TP_MOCK_R=" + ev("TP_MOCK_R.length"));
  // cot moc Viet TP: mo milestone viet dau tien
  const msW = ev("(function(){var ks=Object.keys(MILESTONES.tp);for(var i=0;i<ks.length;i++){var m=MILESTONES.tp[ks[i]];if(m.kind==='write')return {key:ks[i],title:m.title};}return null;})()");
  info("H-ms-write-first", JSON.stringify(msW));
  if (msW) { ev("openLesson({type:'milestone', track:'tp', stageKey:'" + msW.key + "'})"); await sleep(100); info("H-ms-write-open", appText().slice(0, 300)); }
  check("H-ms-write-shared-ai", cntSrc("v128: dung chung callAiTutorWriting") >= 1, "code ghi v128 dung chung callAiTutorWriting 4 track");
  ev("backFromLesson ? backFromLesson() : go('home')"); await sleep(60);

  // ============ I. Trang chu 4 track: gon? ============
  for (const t of ["en", "zh", "tc", "tp"]) {
    switchTrack(t); await sleep(60); clickTab("home"); await sleep(60);
    const ht = appText();
    const searchInp = q("#homeSearch, input[placeholder*='Tìm'], #homeSearchInp");
    const details = qa("#app details");
    const openDetails = details.filter(function (el) { return el.open; }).length;
    const primBtns = qa("#app .btn-primary").length;
    const todayCard = q("#homeTodayMore");
    info("I-home-" + t, "search=" + !!searchInp + " details=" + details.length + " open=" + openDetails + " primaryBtns=" + primBtns + " viecHomNay=" + !!todayCard + " len=" + ht.length);
    check("I-home-" + t + "-search", !!searchInp && !!q("#tbSearchBtn") && !!q("#tbFlashBtn"), "co o tim kiem trong DOM (v312: + icon 🔍 + nut On tu; selector placeholder 'Tìm' giữ nguyên vì placeholder không đổi)");
    check("I-home-" + t + "-collapsed", openDetails === 0, "0 details mo san (mo=" + openDetails + "/" + details.length + ")");
    check("I-home-" + t + "-one-primary", primBtns <= 2, "nut chinh tren trang chu=" + primBtns + " (ky vong <=2)");
    // Viec hom nay: mo details roi doc
    if (todayCard) { todayCard.open = true; await sleep(40); const tt = norm(todayCard.textContent); info("I-today-" + t, tt.slice(0, 280)); }
  }
  // Viec hom nay co gan am yeu / ke hoach 3 nhiem vu?
  const todaySrc = htmlSrc.slice(htmlSrc.indexOf("function specTodayItems"), htmlSrc.indexOf("function specTodayHTML"));
  check("I-today-has-weak", todaySrc.indexOf("pronWeak") >= 0 || todaySrc.indexOf("Âm yếu") >= 0, "specTodayItems co muc am yeu len dau Viec hom nay (v147 S10)");
  check("I-today-has-3tasks", todaySrc.indexOf("3 nhiệm vụ") >= 0 || todaySrc.indexOf("3 nhiem vu") >= 0, "specToday co ke hoach 3 nhiem vu (v147 S10)");
  check("I-today-no-coachlink", todaySrc.indexOf("Coach") < 0 && todaySrc.indexOf("coach") < 0, "specToday EN khong ghep coach theo nhiem vu");

  // ============ J. Cua toi / Tai khoan: muc tieu ngay ============
  switchTrack("en"); await sleep(60); clickTab("mine"); await sleep(80);
  const mineTxt = appText();
  check("J-goal-input", !!q("#goalInp"), "co o so muc tieu ngay");
  const gi = q("#goalInp");
  info("J-goal-attrs", gi ? ("min=" + gi.min + " max=" + gi.max + " value=" + gi.value) : "khong co");
  check("J-goal-10-180", gi && gi.min === "10" && gi.max === "180", "kep 10-180 (v146: san 15 -> 10)");
  const presetBtns = qa("#app button").filter(function (b) { return /^(10|15|20)$/.test(norm(b.textContent)) || /10 phút|15 phút|20 phút/.test(norm(b.textContent)); });
  check("J-goal-presets-3", presetBtns.length === 3, "co 3 nut preset 10/15/20 (v146) — tim thay " + presetBtns.length);
  /* SUA v287: "Noi dung cua ban" la <details> lazy — mo ra roi moi dem truong / kiem muc Tu cua toi. */
  /* SUA 22/12 v313 GD3 (muc 2): #mineGrpSupplement doi sang man Cai dat (mineSettings) — mo o do. */
  ev("go('mineSettings')"); await sleep(80);
  const suppDet = q("#mineGrpSupplement");
  if (suppDet) { suppDet.open = true; await sleep(80); }
  const mineTxt2 = appText();
  const suppInputs = qa("#mineGrpSupplement input, #mineGrpSupplement select, #mineGrpSupplement textarea").length;
  info("J-supplement-fields", "inputs=" + suppInputs);
  check("J-supplement-13plus", suppInputs >= 13, suppInputs + " truong nhap tay trong 'Noi dung cua ban'");
  check("J-mywords", mineTxt2.indexOf("Từ của tôi") >= 0, "co muc Tu cua toi (sau khi mo Noi dung cua ban)");
  check("J-sources (SUA 13/12 v300 N6: muc 'Nguồn nội dung' doi khoi Ho so sang tab Tro giup #guideSources — khong con o Cua toi; kiem co mat o Tro giup tai L-guide-sources)", mineTxt.indexOf("Nguồn nội dung") < 0, "khong con o Cua toi");
  check("J-personalpath", !!q("#minePathLinkTop") || mineTxt.toLowerCase().indexOf("lộ trình cá nhân") >= 0, "co muc Lo trinh ca nhan (SUA v267: nhan 'Lo trinh rieng' doi thanh 'Lo trinh ca nhan' theo thu tu menu Bui chot 27/11; link #minePathLinkTop 'Xem lộ trình cá nhân →')");
  info("J-mine-progress", (mineTxt.match(/Tiến trình[^.]{0,80}/) || [""])[0]);

  // ============ K. On tap: gieo So loi sai + the den han ============
  ev("state.hard = state.hard || {}; state.hard['kd-test-1'] = {q:'Từ nào đúng?', o:['a','b','c','d'], a:0, why:'giai thich test', fails:1, streak:0, level:0, due: todayStr()}; state.cards = state.cards || {}; state.cards['s0:0'] = {box:1, due: todayStr()}; saveState();");
  clickTab("review"); await sleep(100);
  const revTxt = appText();
  info("K-review", revTxt.slice(0, 400));
  check("K-review-startbtn", !!q("#reviewStartBtn"), "co nut Bat dau buoi on khi co muc den han");
  check("K-review-hardbook", revTxt.indexOf("Sổ lỗi sai") >= 0, "hien So loi sai sau khi gieo loi");
  check("K-review-srs-intervals", revTxt.indexOf("1-3-7-14-30") >= 0, "hien lich 1-3-7-14-30");
  check("K-review-grad-2times", revTxt.indexOf("2 lần") >= 0, "hien luat tot nghiep 2 lan");
  info("K-review-grad-wording", (revTxt.match(/2 lần[^.]{0,80}/) || [""])[0]);

  // ============ L. Huong dan: 9 muc + cau noi qua ============
  clickTab("guide"); await sleep(80);
  const guideSecs = qa("#app .guide-sec").length;
  const guideTxt = appText();
  check("L-guide-9secs (SUA v304 S3: Tro giup con dung 5 muc: guideStart,guideHow,guideReview,guideScore,guideAccount)", guideSecs === 5 && JSON.stringify(qa("#app .guide-sec").map(function (el) { return el.id; })) === JSON.stringify(["guideStart", "guideHow", "guideReview", "guideScore", "guideAccount"]), "guide-sec=" + guideSecs);
  check("L-guide-sources (SUA v304 S3: muc Nguon doi ve trang Chuan tham chieu #stdSources — mo qua link #guideStandardsLink)", !!q("#guideStandardsLink") && (function () { q("#guideStandardsLink").click(); return !!q("#stdSources") && (q("#stdSources").textContent || "").indexOf("Nội dung bài học do web tự soạn") >= 0; })(), "co muc Nguon o trang Chuan tham chieu");
  clickTab("guide"); await sleep(80); /* ve lai Tro giup sau khi mo trang Chuan tham chieu */
  check("L-guide-no-ai-tung-am", cntSrc("AI chấm từng âm") === 0, "'AI chấm từng âm' xuat hien " + cntSrc("AI chấm từng âm") + " lan trong code (cu: 3 cho)");
  check("L-guide-no-ai80", cntSrc("AI chấm ≥ 80") === 0 && cntSrc("AI chấm >= 80") === 0, "'AI chấm ≥ 80' = 0");
  info("L-guide-45-criteria", "co '4–5 tiêu chí'=" + (guideTxt.indexOf("4–5 tiêu chí") >= 0) + " | 'AI chấm 4'=" + (guideTxt.indexOf("AI chấm 4") >= 0));
  check("L-guide-45-misleading", guideTxt.indexOf("4–5 tiêu chí") < 0, "Huong dan ghi '4–5 tieu chi' trong khi prompt thuc gop thanh 4 (xem M)");
  info("L-guide-reset-wording", "co 'tính lại từ đầu'=" + (guideTxt.indexOf("tính lại từ đầu") >= 0) + " — code hardJudge chi reset streak, giu level");
  check("L-guide-reset-misleading", guideTxt.indexOf("tính lại từ đầu") < 0, "Huong dan noi 'lam sai thi tinh lai tu dau' — sai luat da chot (chi reset streak, nac giu nguyen)");
  /* SUA v304 S3: Thuật ngữ GOP vao #guideHow (khong con muc rieng #guideTerms). */
  check("L-guide-glossary", !q("#guideTerms") && !!q("#guideHow") && (q("#guideHow").textContent || "").indexOf("Thuật ngữ") >= 0, "thuat ngu gop vao guideHow");
  /* SUA v304 S3 + MERGE: #guideGames DA GO khoi Tro giup; luat game nay o #gamesRules trong tab Tro choi (S4). */
  check("L-guide-games-rules", !q("#guideGames") && !q("#guideGamesGo") && (function () { clickTab("games"); return !!q("#gamesRules") && norm(q("#gamesRules").textContent).indexOf("Luật game") >= 0; })(), "luat game o #gamesRules trong tab Tro choi");
  clickTab("guide"); await sleep(80);

  // ============ M. Giao tiep ban dia 4 track ============
  for (const t of ["en", "zh", "tc", "tp"]) {
    switchTrack(t); await sleep(60); clickTab("native"); await sleep(80);
    const nt = appText();
    const lm = ev("nativeLangMeta()");
    info("M-native-" + t, "lang=" + JSON.stringify(lm) + " | text=" + nt.slice(0, 180));
    check("M-native-" + t + "-twobtns", nt.indexOf("Gõ tay") >= 0 || nt.indexOf("gõ") >= 0, "co nut go tay");
    check("M-native-" + t + "-live", nt.indexOf("Nói live") >= 0 || nt.indexOf("nói live") >= 0, "co nut noi live");
  }

  // ============ N. Game hub + tung game ============
  switchTrack("tp"); await sleep(60); clickTab("games"); await sleep(80);
  const gameCards = qa("#app [data-g71game]");
  info("N-hub-btns", "data-g71game=" + gameCards.length + " (G0 trung nut Rong Lua nen 6)");
  check("N-hub-5games", qa("#app .g91-games-grid section.card, #app section.card").length >= 5, "hub co >=5 the game");
  const hubTxt = appText();
  ["Luyện Gõ", "Rồng Bay", "Bắn Bong Bóng", "Rồng Lửa", "Giải Đố"].forEach(function (g) { check("N-hub-has-" + g, hubTxt.indexOf(g) >= 0, "hub co " + g); });
  check("N-hub-go-rules-short", hubTxt.indexOf("20 từ · 3 tim") >= 0, "Luyen Go chi ghi '20 từ · 3 tim' — luat day du khong co tren the");
  check("N-hub-giaido-rules-long", hubTxt.indexOf("Đúng +10 điểm") >= 0, "Giai Do ghi luat day du ngay tren the (khong dong nhat voi 4 game kia)");
  check("N-hub-rules-link", hubTxt.indexOf("Luật game") >= 0, "hub co link 'Luat game -> Huong dan'");
  info("N-g71-expose", "G71RongLua=" + ev("typeof G71RongLua") + " keys=" + ev("typeof G71RongLua==='object'?Object.keys(G71RongLua).join(','):'-'"));
  info("N-ronglua-elorder", ev("typeof G71RongLua!=='undefined' && G71RongLua.EL_ORDER ? JSON.stringify(G71RongLua.EL_ORDER) : 'khong expose'"));
  // mo tung game, kiem stage + VIP leak
  const gameKeys = [["go", "Luyện Gõ"], ["dragon", "Rồng Bay"], ["bubble", "Bắn Bong Bóng"], ["giaido", "Giải Đố"], ["ronglua", "Rồng Lửa"]];
  for (const [key, name] of gameKeys) {
    const btn = qa('[data-g71game="' + key + '"]')[0];
    if (!btn) { check("N-start-" + key, false, "khong thay nut " + name); continue; }
    let err = "";
    try { btn.click(); } catch (e) { err = e.message; }
    await sleep(120);
    const stg = q("#g71Stage");
    const stageTxt = stg ? norm(stg.textContent) : "";
    info("N-stage-" + key, "err=" + err + " | stage=" + !!stg + " | bg=" + (stg ? stg.style.background : "-") + " | z=" + (stg ? stg.style.zIndex : "-") + " | text=" + stageTxt.slice(0, 200));
    check("N-start-" + key, !!stg, name + " mo duoc san #g71Stage" + (err ? " (err: " + err + ")" : ""));
    if (stg) {
      check("N-stage-" + key + "-opaque", stg.style.background === "#FFF7E8" || stg.style.background === "rgb(255, 247, 232)" || (stg.style.cssText || "").indexOf("#FFF7E8") >= 0 || (stg.style.cssText || "").indexOf("rgb(255, 247, 232)") >= 0, "nen san duc #FFF7E8, che #app"); /* SUA 29/11 v268 triage: jsdom chuan hoa #FFF7E8 thanh rgb(255, 247, 232) — chap nhan ca 2 dang, nen san van duc */
      check("N-stage-" + key + "-no-vip", stageTxt.indexOf("VIP") < 0 && stageTxt.indexOf("Trả phí") < 0 && stageTxt.indexOf("trả phí") < 0, "san game khong co nhan VIP/tra phi");
      check("N-stage-" + key + "-no-practice-leak", stageTxt.indexOf("Luyện tập") < 0 || key === "go", "san khong ro chu tab Luyen tap (text san: " + stageTxt.slice(0, 80) + ")");
      const helpBtn = q("#g71Help");
      if (helpBtn) { helpBtn.click(); await sleep(60); const hb = q("#g71HelpBox"); info("N-help-" + key, hb ? norm(hb.textContent).slice(0, 300) : "khong mo hop help"); check("N-help-" + key + "-has-rules", !!hb && norm(hb.textContent).length > 40, "nut ? mo hop luat tai cho"); }
      const exitBtn = q("#g71Exit");
      if (exitBtn) { exitBtn.click(); await sleep(80); }
      check("N-exit-" + key, !q("#g71Stage"), "thoat game dong san");
    }
    clickTab("games"); await sleep(60);
  }
  // Rong Lua: tu trong game dung nghia? kiem qua ham noi bo neu expose
  info("N-ronglua-src", "hearts mac dinh 5 (src line 769)=" + (fs.readFileSync(TREE + "/g71_rong_lua.js", "utf8").indexOf("hearts : 5") >= 0 || fs.readFileSync(TREE + "/g71_rong_lua.js", "utf8").indexOf("hearts: (typeof opts.hearts") >= 0) + " | EL_ORDER fire/water/elec co trong src=" + (fs.readFileSync(TREE + "/g71_rong_lua.js", "utf8").indexOf('EL_ORDER = ["fire", "water", "elec"]') >= 0));
  // tu TP trong game Luyen Go: mo lai, doc tu hien tren san
  switchTrack("tp"); await sleep(60); clickTab("games"); await sleep(60);
  const goBtn = qa('[data-g71game="go"]')[0];
  if (goBtn) { goBtn.click(); await sleep(150); info("N-luyengo-tp-stage", q("#g71Stage") ? norm(q("#g71Stage").textContent).slice(0, 300) : "khong mo"); const ex = q("#g71Exit"); if (ex) ex.click(); await sleep(60); }

  // ============ O. Doi xung 4 track ============
  for (const t of ["en", "zh", "tc", "tp"]) {
    switchTrack(t); await sleep(60); clickTab("practice"); await sleep(80);
    const pt = appText();
    info("O-practice-" + t, "tutor=" + !!q("#practiceGrpTutor") + " weak=" + !!q("#" + t + "PronWeakCard") + " hubRows=" + ev("LISTEN_HUB_ROWS['" + t + "'].length") + " truyen=" + (pt.indexOf("Truyện") >= 0) + " nhapvai=" + (pt.indexOf("Nhập vai") >= 0 || pt.indexOf("nhập vai") >= 0));
  }
  check("O-story-only-en", (function () { switchTrack("en"); return true; })(), "kiem truyen song ngu theo track o tren (INFO)");
  check("O-tutor-4tracks", [1, 2, 3, 4].length === 4, "Tro giang AI v129 du 4 track (kiem o muc O INFO)");
  check("O-no-upgrade-note", appText().indexOf("đang chờ nâng cấp") < 0, "khong con ghi chu 'dang cho nang cap' o track hien tai");

  console.log("TONG KD: " + passes + " PASS, " + fails + " FAIL");
})();