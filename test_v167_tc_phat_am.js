/* Probe v167 F3: buoc Phat am vao lo trinh TOEIC (1 buoc dau moi chang; SUA 29/11 v266 W4 TC#10:
   chang 450/600 them p4-p7 trong am/ngu dieu som, mo dau p0,p4,p5 / p1,p6,p7) —
   am truoc, tu sau. p0 = on/he thong hoa 44 am (ban do 44 am + bai am 6 buoc
   cua TC, mo het khong khoa); p1-p3 = 1 chu de sieu doan moi chang, dung lai
   RB_PRON_TOPICS da co (topic 0 Trong am tu, 3 Noi am, 7 Nhip dieu cau).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v167_tc_phat_am.js
   Duong nguoi dung that: khach -> chon track TOEIC -> Ban do -> bam nut buoc
   Phat am dau chang (data-tcstep="p0") -> man Phat am -> bam "Vao ban do
   44 am" mo dung bai 44 am / bam "Vong noi-cham" mo dung chu de sieu doan;
   nut "Xong bai nay" ghi nhan buoc lo trinh (+10 XP); cong 80% cuoi chang
   tinh theo tong buoc hoc moi (290/150/172/130; SUA v214: +6 bai Viet w8-w13; SUA 20/11 v226: +29 buoc v290-v318; SUA 22/11 v235: +14 buoc v319-v332; SUA 22/11 v236: +41 buoc v333-v373; SUA 23/11 v242: +4 buoc v374-v377; SUA 29/11 v266 W4: +8 nhap vai o0-o31 + 4 phat am p4-p7). Khong day live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
const d = w.document;
const app = d.querySelector("#app");
function q(s) { return d.querySelector(s); }
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function appText() { return norm(app ? app.textContent : ""); }
function switchTrack(t) { const b = d.querySelector('[data-track-switch="' + t + '"]'); if (!b) return false; b.click(); return true; }
function clickStep(id) { const b = d.querySelector('[data-tcstep="' + id + '"]'); if (!b) return false; b.click(); return true; }


function openAllLazy(w, tr) {
  /* v170 N3: ban do nap luoi — mo het than chuong/chang chua nap truoc khi dem.
     EN: bam nut [data-chapter] cua section chua [data-lazy-body];
     ZH: bam summary cua details[data-zhlazy]; TC/TP: bam nut [data-stage-node]
     cua section chua [data-lazy-stage]. Nap dong bo ngay khi bam. */
  var guard = 0;
  if (tr === "en") {
    while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
      var sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
      var btn = sec && sec.querySelector("[data-chapter]");
      if (!btn) break;
      btn.click();
    }
  } else if (tr === "zh") {
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 10) {
      var det = w.document.querySelector("#app [data-zhlazy]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else {
    while (w.document.querySelector("#app [data-lazy-stage]") && guard++ < 10) {
      var sec2 = w.document.querySelector("#app [data-lazy-stage]").closest("section");
      var btn2 = sec2 && sec2.querySelector("[data-stage-node]");
      if (!btn2) break;
      btn2.click();
    }
  }
}

(async function () {
  check("app + 4 file g71 nap duoc (eval sach)", evalOk, evalErr);
  if (!evalOk) { console.log("TONG V167 TC PHAT AM: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail)); process.exit(1); }
  check("cache sw.js la ielts-cache-v334; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);

  // ---------- A. Du lieu: TC_PRON + tong buoc 750 (SUA v214: +6 bai Viet w8-w13; SUA 20/11 v226: +29 buoc; SUA 22/11 v235: +14 buoc v319-v332; SUA 22/11 v236: +41 buoc v333-v373; SUA 23/11 v242: +4 buoc v374-v377; SUA 29/11 v266 W4: +8 nhap vai o0-o31 + 4 phat am p4-p7) ----------
  const pron = ev("TC_PRON");
  check("TC_PRON co 17 buoc (p0-p16; SUA 19/12 v308: +p13-p14 A1 (11/12 am dau cho cong so) +p15-p16 C1 (ngu dieu/n gat cum); SUA 08/12 v287 F-D B21: +p12 topic 6 Noi noi lien + ngu dieu bieu thai do; SUA 29/11 v266 W4 TC#10: +p4-p7 trong am/ngu dieu som; SUA 29/11 v266 W6 X3: +p8-p11 on 44 am theo chang, 8->12)", pron && pron.length === 17, JSON.stringify(pron));
  check("p0 la ban do 43 am (mode map) (SUA 13/12 v300 A: TC 44 am -> 43 am)", pron && pron[0].mode === "map" && pron[0].title.indexOf("43 âm") >= 0, JSON.stringify(pron && pron[0]));
  check("p1-p3 la chu de sieu doan dung lai RB_PRON_TOPICS (topic 0/4/7)", pron && pron[1].mode === "topic" && pron[1].topic === 0 && pron[2].topic === 4 && pron[3].topic === 7, JSON.stringify(pron));
  check("3 chu de duoc dung ton tai trong RB_PRON_TOPICS", ev("[0,3,7].every(function(i){return RB_PRON_TOPICS[i] && RB_PRON_TOPICS[i].band && RB_PRON_TOPICS[i].title;})") === true);
  check("Chu de dung la Trong am tu / Noi am + ngu dieu / Noi noi lien vung", ev("RB_PRON_TOPICS[0].title.indexOf('Trọng âm từ')>=0 && RB_PRON_TOPICS[4].title.indexOf('Nối âm')>=0 && RB_PRON_TOPICS[7].title.indexOf('Nói nối liền vững')>=0"));
  const lens = ev("TC_STAGES.map(function(s){return s.steps.length;}).join(',')");
  const tot = ev("TC_STAGES.reduce(function(a,s){return a+s.steps.length;},0)");
  check("Lo trinh TC 149/306/174/192/143/148 = 1110 buoc (SUA 20/12 v310 F3: chang 200 +3, chang 960 +3; SUA 19/12 v308: 6 chang, +296 buoc A4/A4-b; SUA 08/12 v287 F-D B21: chang 600 +p12, 807->808; (SUA 08/12 v287 F-D B21: chang 600 +p12, 807->808; SUA 02/12 v273: +14 bai Viet w14-w27, 790->804; SUA 29/11 v268 V2+V3: +18 tram g22-g39 +6 bai doc r120-r125 vao lo trinh; SUA v214: +6 bai Viet w8-w13; SUA 20/11 v226: +29 buoc v290-v318; SUA 29/11 v266 W4: +8 nhap vai o0-o31 + 4 phat am p4-p7, 714->750; SUA 29/11 v266 W6: +16 buoc van hoa/phat am (4/chang), 750->766); SUA 04/12 v280: buoc TC 301->304 (804->807)", lens === "149,306,174,192,143,148" && tot === 1112, "lens=" + lens + " tot=" + tot);
  check("Buoc dau moi chang la buoc Phat am (200:p13, 450:p0, 600:p1, 750:p2, 900:p3, 960:p15; SUA 19/12 v308: 6 chang)", ev("TC_STAGES.map(function(s){return s.steps[0];}).join(',')") === "p13,p0,p1,p2,p3,p15");
  check("Chang 200/450/600 co 2/4/5 buoc Phat am (p13+p14 / p0+p4+p5+p8 / p1+p6+p7+p9+p12), chang 750/900/960 co 2 (p2+p10 / p3+p11 / p15+p16) (SUA 19/12 v308: +p13-p16; (SUA 08/12 v287 F-D B21: chang 600 +p12; SUA 29/11 v266 W4 TC#10; SUA 29/11 v266 W6 X3: +p8-p11 on 44 am theo chang)", ev("JSON.stringify(TC_STAGES.map(function(s){return s.steps.filter(function(x){return x[0]==='p';}).length;}))") === "[2,4,5,2,2,2]");
  check("Chang van ket check,mock (c,m)", ev("TC_STAGES.every(function(s){return s.steps.slice(-2).map(function(x){return x[0];}).join(',')==='c,m';})") === true);
  check("Thu tu cac buoc cu khong doi (p chi chen dau chang; SUA 22/11 v235: v319/v320 chen ngay sau p0 nen loc 14 buoc v319-v332 ra truoc khi so; SUA 29/11 v266 W4: loc them p4-p7 + o0-o31; SUA 29/11 v266 W6: loc them p8-p11 (o32-o35 da loc theo x[0]!=='o'; r126-r129/s8-s11 nam truoc check, khong anh huong st[1]))", ev("TC_STAGES.every(function(s,i){var old=['v405','g16','v2','v4','v6','v437'][i]; /* SUA 21/12 v311 L-09/L-10: chang 450 st[1] v0->g16 do gom chum — seed chum 1 xep theo hang TC (gram truoc): g16 la seed gram, dung truoc v0/v1 (tu vung chen ke); 5 chang con lai khong doi; SUA 19/12 v308: 6 chang — chang 200 st[1]=v405, chang 960 st[1]=v437 (sau khi loc p13-p16) */ var st=s.steps.filter(function(x){return ['v319','v320','v321','v322','v323','v324','v325','v326','v327','v328','v329','v330','v331','v332','v333','v334','v335','v336','v337','v338','v339','v340','v341','v342','v343','v344','v345','v346','v347','v348','v349','v350','v351','v352','v353','v354','v355','v356','v357','v358','v359','v360','v361','v362','v363','v364','v365','v366','v367','v368','v369','v370','v371','v372','v373'].indexOf(x)<0 && x[0]!=='o' && ['p4','p5','p6','p7','p8','p9','p10','p11','p12','p13','p14','p15','p16','x0','x1','x2','t0','t1','t2'].indexOf(x)<0; /* SUA 19/12 v308: loc them buoc moi v308 (p13-p16, x0-x2, t0-t2); SUA 08/12 v287 F-D B21: loc them p12 */}); return st[1]===old;})") === true);
  const kc = ev("tcTpKindCounts89(true)");
  check("SUA 31/12 v332: g58->g60 do +2 tram g58/g59 A13; Dem theo loai: v469/l240/r194/g60/s18/w42/c6/m6/p17/o54/x3/t3 (SUA 20/12 v310 F3: g52->g58) (SUA 19/12 v308: +88 bo tu, +80 nghe, +64 doc, +12 tram, +6 noi, +14 viet, +2 check, +2 mock, +4 phat am, +18 nhap vai, +3 strategy, +3 strat; SUA 08/12 v287 F-D B21: p12->p13 do +p12; (SUA 08/12 v287 F-D B21: p12->p13 do +p12; SUA 02/12 v273: +14 bai Viet w14-w27; SUA 29/11 v268 V2+V3: +6 doc r120-r125, +18 tram g22-g39; SUA 20/11 v226: v290 -> v319; SUA 22/11 v235: v319 -> v333; SUA 23/11 v242: v374 -> v378) (SUA v214: +6 bai Viet w8-w13) (SUA 29/11 v266 W4: p4->p8, +o32 nhap vai) (SUA 29/11 v266 W6: r120->124, s8->12, p8->12, o32->36 do +4 Doc/Noi/Phat am/role van hoa); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); buoc TC 301->304 (804->807)", kc && kc.vocab[1] === 469 && kc.listen[1] === 240 && kc.read[1] === 194 && kc.gram[1] === 60 && kc.speak[1] === 18 && kc.write[1] === 42 && kc.check[1] === 6 && kc.mock[1] === 6 && kc.pron && kc.pron[1] === 17 && kc.role && kc.role[1] === 54 && kc.strategy && kc.strategy[1] === 3 && kc.strat && kc.strat[1] === 3, JSON.stringify(kc));
  check("tcStepMeta p0-p3 tra kind pron dung ref", ev("[0,1,2,3].every(function(i){var m=tcStepMeta('p'+i);return m&&m.kind==='pron'&&m.ref===i;})") === true);
  check("tcStepMeta p0 co tieu de 43 am (SUA 13/12 v300 A: TC 44 am -> 43 am)", ev("tcStepMeta('p0').title.indexOf('43 âm')>=0"), String(ev("tcStepMeta('p0').title")));
  const learnLens = ev("TC_STAGES.map(function(st){return st.steps.filter(function(id){var m=tcStepMeta(id);return m&&m.kind!=='check'&&m.kind!=='mock';}).length;}).join(',')");
  check("SUA 31/12 v332: 146/304/171/190/141/146->147/304/172/190/141/146 do +g59 chang 200 +g58 chang 600 A13, tong 1098->1100; Buoc hoc moi chang (tru check+mock): 147/304/172/190/141/146 (SUA 20/12 v310 F3: chang 200 +3 (g52-g54), chang 960 +3 (g55-g57), tong 1098; SUA 19/12 v308: 6 chang, tong 1092; SUA 08/12 v287 F-D B21: chang 600 +p12, 169->170; (SUA 08/12 v287 F-D B21: chang 600 +p12, 169->170; SUA 04/12 v280: 299/169/187/141 -> 302/169/187/141 do +3 bo so dem v378-v380 vao chang 450; SUA 02/12 v273: 296/165/183/138 -> 299/169/187/141 do +14 bai Viet w14-w27: 450 +3, 600 +4, 750 +4, 900 +3; SUA 29/11 v268 V2+V3: 450 +2, 600 +11, 750 +7, 900 +4; SUA v214: +6 bai Viet w8-w13: 450 +3, 600 +2, 900 +1; SUA 20/11 v226: 450 +29; SUA 22/11 v235: 450 +14; SUA 22/11 v236: 450 +41; SUA 23/11 v242: 450 +4; SUA 29/11 v266 W4: 450 +10, 600 +10, 750 +8, 900 +8; SUA 29/11 v266 W6: moi chang +4, 290/150/172/130 -> 294/154/176/134)", learnLens === "147,304,172,190,141,146", learnLens);

  // ---------- B. Ban do + mo buoc Phat am (duong nguoi dung) ----------
  try { const lg = q("#landGuest"); if (lg) lg.click(); const le = q("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) {}
  await sleep(50);
  check("switch sang track TOEIC", switchTrack("tc"));
  await sleep(50);
  w.eval("go('roadmap')");
  await sleep(50);
  openAllLazy(w, "tc"); /* v170 N3: p1-p3 o chang nap luoi */
  check("Ban do TOEIC co nut buoc Phat am p0-p3", ["p0", "p1", "p2", "p3"].every(function (id) { return !!q('[data-tcstep="' + id + '"]'); }));
  check("Nut p0 co nhan loai Phat am", (function () { const b = q('[data-tcstep="p0"]'); return b && norm(b.textContent).indexOf("Phát âm") >= 0; })(), norm(q('[data-tcstep="p0"]') && q('[data-tcstep="p0"]').textContent));
  check("tcNextStep khach moi la p13 (buoc Phat am dau chang 200; SUA 19/12 v308: khach moi bat dau tu chang 200 moi)", ev("tcNextStep() && tcNextStep().id") === "p13");

  // p0: man Phat am -> vao ban do 44 am
  check("Bam p0 mo man Phat am", clickStep("p0"));
  await sleep(50);
  check("Man p0 co eyebrow TOEIC PHAT AM + tieu de 43 am (SUA 13/12 v300 A: TC 44 am -> 43 am)", appText().indexOf("TOEIC · PHÁT ÂM") >= 0 && appText().indexOf("43 âm") >= 0, appText().slice(0, 200));
  check("Man p0 co nut Vao ban do 44 am", !!q("#tcPronMapGo"));
  check("Man p0 co nut Xong bai nay (+10 XP)", !!q("#tcPronFinish"));
  q("#tcPronMapGo").click();
  await sleep(50);
  check("Bam Vao ban do mo dung bai 44 am (pron1)", ev("curLesson && curLesson.type") === "pron" && ev("curLesson && curLesson.step && curLesson.step.id") === "pron1");
  check("Ban do 43 am hien du 43 nut am (SUA 07/12 v286: 44->43 do R6/QD-0612-23 N1, TC 43 nut, LOT-PALM gop /ɒ/+/ɑ:/->/ɑ/)", d.querySelectorAll(".ph-btn").length === 43, "got=" + d.querySelectorAll(".ph-btn").length);

  // Xong bai nay o man p0 -> ghi nhan buoc + 10 XP
  w.eval("go('roadmap')"); await sleep(50);
  openAllLazy(w, "tc");
  clickStep("p0"); await sleep(50);
  const xpBefore = ev("state.xp");
  q("#tcPronFinish").click(); await sleep(30);
  check("Bam Xong bai nay ghi nhan p0 + 10 XP", ev("state.tcDone && state.tcDone['p0']") === true && ev("state.xp") === xpBefore + 10, "xp=" + ev("state.xp") + " truoc=" + xpBefore);
  w.eval("state.tcEntryPlaced = {stage: 1}; saveState();"); /* SUA 19/12 v308: dat nguoi dung o chang 450 roi moi hoi Hoc tiep — khach moi bat dau tu chang 200 (p13) nen phai dat truoc */
  check("Xong p0 roi thi Hoc tiep la p4 (SUA 19/12 v308: +dat o chang 450 truoc khi hoi; SUA 29/11 v266 W4 TC#10: p4 chen ngay sau p0; buoc tu vung dau tien v319 dung sau p5)", ev("tcNextStep() && tcNextStep().id") === "p4");
  w.eval("go('roadmap')"); await sleep(50);
  openAllLazy(w, "tc"); /* p1 o chang 2 nap luoi khi ve lai ban do */
  check("Ban do chang 450 hien tien do 1/304 buoc (SUA 19/12 v308: 302->304 do +x0/x1; (SUA 04/12 v280: 1/299 -> 1/302 do +3 bo so dem v378-v380; SUA 02/12 v273: 1/296 -> 1/299 do +3 bai Viet w14,w15,w24; SUA v214: +3 bai Viet w8-w10; SUA 20/11 v226: +29 buoc; SUA 22/11 v235: +14 buoc v319-v332; SUA 23/11 v242: +4 buoc v374-v377; SUA 29/11 v266 W4: +8 nhap vai o0-o7 + 2 phat am p4-p5; SUA 29/11 v266 W6: +4 buoc, 292->296)", appText().indexOf("1/304") >= 0);

  // p1: chu de Trong am tu -> vong noi-cham
  check("Bam p1 mo man Phat am Trong am tu", clickStep("p1"));
  await sleep(50);
  check("Man p1 co tieu de Trong am tu cong so", appText().indexOf("Trọng âm từ công sở") >= 0, appText().slice(0, 200));
  check("Man p1 co nut Vong noi-cham, KHONG quiz chu (SUA 11/12 v294)", !!q("#tcPronTopicGo") && !q("#tcPronTopicQuiz"));
  q("#tcPronTopicGo").click(); await sleep(50);
  check("Bam Vong noi-cham mo dung chu de sieu doan (band Band 2,0)", ev("curLesson && curLesson.type") === "skillPronTopic" && ev("curLesson && curLesson.band") === "Band 2,0" && ev("curLesson && curLesson.speak") === true);
  check("Vong noi-cham hien gioi thieu 3 buoc (nghe phan biet -> doc to -> noi tu do)", appText().indexOf("Vòng nói-chấm của chủ đề này") >= 0);

  // p2, p3: mo man, dung chu de
  w.eval("go('roadmap')"); await sleep(50);
  openAllLazy(w, "tc");
  check("Bam p2 mo man Phat am Noi am", clickStep("p2"));
  await sleep(50);
  check("Man p2 co tieu de Noi am trong cau dai", appText().indexOf("Nối âm trong câu dài") >= 0);
  check("Man p2 mo vong noi-cham dung band Band 4,0", (function () { q("#tcPronTopicGo").click(); return ev("curLesson && curLesson.band") === "Band 4,0"; })());
  w.eval("go('roadmap')"); await sleep(50);
  openAllLazy(w, "tc");
  check("Bam p3 mo man Phat am Ngu dieu", clickStep("p3"));
  await sleep(50);
  check("Man p3 co tieu de Ngu dieu trong hop va thuyet trinh", appText().indexOf("Ngữ điệu trong họp và thuyết trình") >= 0);
  check("Man p3 mo vong noi-cham dung band Band 5,5", (function () { q("#tcPronTopicGo").click(); return ev("curLesson && curLesson.band") === "Band 5,5"; })());

  // ---------- C. Cong 80% cuoi chang tinh theo tong buoc hoc moi (294; SUA v214: +3 bai Viet w8-w10; SUA 20/11 v226: +29 buoc; SUA 22/11 v235: +14 buoc v319-v332; SUA 23/11 v242: +4 buoc v374-v377; SUA 29/11 v266 W4: +8 nhap vai o0-o7 + 2 phat am p4-p5; SUA 29/11 v266 W6: +4 buoc van hoa/phat am, 290->294) ----------
  w.eval("state.tcDone = {}; state.tcEntryPlaced = {stage: 1}; saveState();"); /* SUA 19/12 v308: dat o chang 450 (chi so 1) — khach moi bat dau tu chang 200 */
  const learn450 = ev("TC_STAGES[1].steps.filter(function(id){var m=tcStepMeta(id);return m&&m.kind!=='check'&&m.kind!=='mock';})");
  check("Chang 450 co 304 buoc hoc (SUA 19/12 v308: 302->304 do +x0/x1 chien thuat; SUA 04/12 v280: 299->302 do +3 bo so dem v378-v380; (SUA 04/12 v280: 299->302 do +3 bo so dem v378-v380; SUA 02/12 v273: 296->299 do +3 bai Viet w14,w15,w24; SUA 29/11 v268 V2: +2 tram g22/g38; SUA v214: +3 bai Viet w8-w10; SUA 20/11 v226: +29 buoc; SUA 22/11 v235: +14 buoc v319-v332; SUA 23/11 v242: +4 buoc v374-v377; SUA 29/11 v266 W4: +8 nhap vai o0-o7 + 2 phat am p4-p5; SUA 29/11 v266 W6: +4 buoc van hoa/phat am, 290->294)", learn450 && learn450.length === 304);
  w.eval("(function(){var o={}; TC_STAGES[1].steps.filter(function(id){var m=tcStepMeta(id);return m&&m.kind!=='check'&&m.kind!=='mock';}).slice(0,243).forEach(function(id){o[id]=true;}); state.tcDone=o; saveState(); })()");
  check("Xong 243/304 buoc hoc (79,9%) thi kiem tra cuoi chang CHUA phai buoc goi y (SUA 19/12 v308: tong hoc 302->304, nguong 80% la 244 buoc; SUA 04/12 v280: tong hoc 299->302, nguong 80% la 242 buoc; (SUA 04/12 v280: tong hoc 299->302, nguong 80% la 242 buoc; SUA 20/11 v226: tong hoc 192->221; SUA 22/11 v235: tong hoc 221->235; SUA 23/11 v242: tong hoc 276->280; SUA 29/11 v266 W4: tong hoc 280->290; SUA 29/11 v266 W6: tong hoc 290->294, nguong 80% la 236 buoc; SUA 29/11 v268 V2: tong hoc 294->296, nguong 80% la 237 buoc)", ev("tcNextStep() && tcNextStep().id") !== "c0" && ev("tcNextStep() && tcNextStep().id") === learn450[243], "got=" + ev("tcNextStep() && tcNextStep().id"));
  w.eval("(function(){var o=state.tcDone||{}; var l=TC_STAGES[1].steps.filter(function(id){var m=tcStepMeta(id);return m&&m.kind!=='check'&&m.kind!=='mock';}); o[l[243]]=true; state.tcDone=o; saveState(); })()");
  check("Xong 244/304 buoc hoc (80,3%) thi kiem tra cuoi chang la buoc goi y (SUA 19/12 v308: 242/302 -> 244/304 do +x0/x1, nguong 80% la 244 buoc (244/304=80,3%); SUA 04/12 v280: 240/299 -> 242/302 do +3 bo so dem v378-v380, nguong 80% la 242 buoc (242/302=80,1%); (SUA 04/12 v280: 240/299 -> 242/302 do +3 bo so dem v378-v380, nguong 80% la 242 buoc (242/302=80,1%); SUA 02/12 v273: 237/296 -> 240/299 do +3 bai Viet w14,w15,w24 vao chang 450, nguong 80% la 240 buoc (240/299=80,3%); SUA 29/11 v268 V2: 236/294 -> 237/296=80,1%; SUA 20/11 v226: 154/192=80,2% -> 177/221=80,1%; SUA 22/11 v235: 177/221 -> 188/235=80,0%; SUA 22/11 v236: 188/235 -> 221/276=80,1%; SUA 23/11 v242: 221/276 -> 224/280=80,0%; SUA 29/11 v266 W4: 224/280 -> 232/290=80,0%; SUA 29/11 v266 W6: 232/290 -> 236/294=80,3%)", ev("tcNextStep() && tcNextStep().id") === "c0");

  // ---------- D. Nguoi xep chang cao: Hoc tiep bat dau tu buoc Phat am cua chang do ----------
  w.eval("state.tcDone = {}; state.tcEntryPlaced = {stage: 3}; saveState();"); /* SUA 19/12 v308: chang 750 = chi so 3 (chen chang 200 dau) */
  check("Xep chang 750 thi Hoc tiep la p2", ev("tcNextStep() && tcNextStep().id") === "p2");
  w.eval("state.tcEntryPlaced = {stage: 4}; saveState();"); /* SUA 19/12 v308: chang 900 = chi so 4 */
  check("Xep chang 900 thi Hoc tiep la p3", ev("tcNextStep() && tcNextStep().id") === "p3");
  w.eval("state.tcEntryPlaced = null; saveState();");

  // ---------- E. Bo loc Luyen tap: skill Phat am ----------
  const opts = ev("pfSkillOptions('tc')");
  check("Bo loc TC co lua chon Phat am, dung sau Noi", opts.indexOf("Phát âm") > 0 && opts.indexOf("Phát âm") > opts.indexOf("Nói") && opts.indexOf("Phát âm") < opts.indexOf("Viết"), opts);
  const pfPron = ev("pfBuildItems('TOEIC').filter(function(it){return it.skill==='Phát âm';})");
  check("Bo loc TC tim duoc dung 17 bai Phat am (p0-p16; SUA 19/12 v308: +p13-p16; SUA 08/12 v287 F-D B21: +p12; SUA 08/12 v287 F-D B21: +p12; SUA 29/11 v266 W4 TC#10: +p4-p7; SUA 29/11 v266 W6 X3: +p8-p11)", pfPron && pfPron.length === 17, JSON.stringify(pfPron && pfPron.map(function (x) { return x.label; })));
  const pfPronTp = ev("pfBuildItems('TOPIK').filter(function(it){return it.skill==='Phát âm';})");
  check("Bo loc TP co 5 bai Phat am (buoc Hangul; SUA v291 S2-A11: skillOf hangul='Phát âm')", pfPronTp && pfPronTp.length === 5, JSON.stringify(pfPronTp && pfPronTp.map(function (x) { return x.label; })));

  console.log("TONG V167 TC PHAT AM: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail));
  process.exit(fail ? 1 : 0);
})();