/* Probe v152 S15: 14 buoc Viet vao lo trinh TOEIC (w0-w13, 5/4/2/3 moi chang; SUA v214: +6 bai w8-w13) —
   khung Viet 6 buoc cua EN (viet -> tu cham 4 tieu chi + doi chieu mau 2 cot
   -> viet lai ban sua), TU CHAM + AI cham 4 tieu chi cho VIP (SUA 29/11 v266 W4 TC#7:
   aiMode skill, thang ETS Q1-5: 0-3 / Q6-7: 0-4 / Q8: 0-5; khach thay thong bao VIP, khong nut AI).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v152_tc_writing_steps.js
   Duong nguoi dung that: khach -> chon track TOEIC -> Ban do -> bam nut buoc
   Viet (data-tcstep="w0") -> viet nhap -> doi chieu -> viet lai -> luu.
   Ky vong: lo trinh TC 292+152+174+132=750 buoc (SUA v167 F3: +4 buoc Phat am p0-p3; SUA v214: +6 bai Viet w8-w13, 620->626; SUA 20/11 v226: +29 buoc v290-v318, 626->655; SUA 22/11 v235: +14 buoc v319-v332, 655->669; SUA 22/11 v236: +41 buoc v333-v373, 669->710; SUA 23/11 v242: +4 buoc v374-v377, 710->714; SUA 29/11 v266 W4: +8 nhap vai o0-o31 + 4 phat am p4-p7, 714->750;
   v381/l160/r120/g22/s8/w14/c4/m4/p8/o32); chip "Viết" hien lai o bo loc Luyen tap TC, bam ra dung 14 bai;
   cot moc Viet TC van 1 (tc:750), khong doi; cong 80% cuoi chang tinh dung
   voi tong moi. Khong day live. */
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
function clickTab(tab) { const b = d.querySelector('[data-tab="' + tab + '"]'); if (!b) return false; b.click(); return true; }

(async function () {
  check("app + 4 file g71 nap duoc (eval sach)", evalOk, evalErr);
  if (!evalOk) { console.log("TONG V152 TC WRITING STEPS: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail)); process.exit(1); }
  check("cache v155 trong sw.js, het v154 (SUA v155 S18); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0 && swSrc.indexOf("ielts-cache-v304") < 0);

  // ---------- A. Du lieu: 14 bai Viet, du truong (8 email + 5 cau theo tranh + 1 luan), 5/4/2/3 moi chang ----------
  const tw = ev("TC_WRITE");
  check("TC_WRITE co 42 bai (SUA 19/12 v308: 28->42, +14 bai Dot A v308: Q1-5 x6, Q6-7 x5, Q8 x3; cu: 28 bai (SUA 02/12 v273: +14 bai Viet w14-w27, 14->28: 10 cau theo tranh + 4 luan; SUA v214: +6 bai w8-w13: 5 cau theo tranh + 1 luan)", tw && tw.length === 42, "got=" + (tw && tw.length));
  check("Moi bai du truong (title/prompt/hints>=3/model/modelNote)",
    tw && tw.every(function (x) { return x.title && x.prompt && (x.hints || []).length >= 3 && x.model && x.modelNote; }),
    JSON.stringify(tw && tw.map(function (x) { return (x.hints || []).length; })));
  check("Khong trung tieu de bai Viet (SUA 19/12 v308: 28->42 bai, da do distinct=42; SUA 02/12 v273: 14->28 bai)", tw && new Set(tw.map(function (x) { return x.title; })).size === 42);
  check("8 bai email: de bai tieng Viet, bai mau tieng Anh (co 'Dear' hoac 'Subject')",
    tw && tw.slice(0, 8).every(function (x) { return /Viết (email|báo cáo)/.test(x.prompt) && /(Dear|Subject)/.test(x.model); }));
  check("6 bai moi (SUA v214): cau theo tranh + luan, de bai tieng Viet, bai mau tieng Anh (SUA 19/12 v308: slice(8)->slice(8,14) — chi kiem dung 6 bai w8-w13 cua v214; w14-w27 la tranh/luan v273, w28+ co email Q6-7, nam ngoai pham vi check goc)",
    tw && tw.slice(8, 14).every(function (x) { return /^(Tranh:|Viết bài luận)/.test(x.prompt) && /^[A-Z]/.test(x.model); }));
  check("Ca 14 bai co q + checklist (SUA v214 (f): 14/14)",
    tw && tw.every(function (x) { return x.q && (x.checklist || []).length >= 4; }),
    JSON.stringify(tw && tw.map(function (x) { return (x.checklist || []).length; })));
  check("Bai mau email + luan du dai de doi chieu (>= 40 tu) (SUA 02/12 v273: luan moi o 24-27, loc theo prompt thay vi slice(13))",
    tw && tw.slice(0, 8).concat(tw.filter(function (x) { return /^Viết bài luận/.test(x.prompt); })).every(function (x) { return x.model.split(/\s+/).length >= 40; }),
    JSON.stringify(tw && tw.map(function (x) { return x.model.split(/\s+/).length; })));
  check("Bai mau cau theo tranh la 1 cau hoan chinh (>= 10 tu)",
    tw && tw.slice(8, 13).every(function (x) { return x.model.split(/\s+/).length >= 10 && /\.$/.test(x.model); }),
    JSON.stringify(tw && tw.slice(8, 13).map(function (x) { return x.model.split(/\s+/).length; })));
  check("Chu de cong so, khong trung cot moc Viet tc:750 (doi lich hop)",
    tw && tw.every(function (x) { return x.title.indexOf("dời lịch họp") < 0; }),
    JSON.stringify(tw && tw.map(function (x) { return x.title; })));
  const lens = ev("TC_STAGES.map(function(s){return s.steps.length;}).join(',')");
  const tot = ev("TC_STAGES.reduce(function(a,s){return a+s.steps.length;},0)");
  check("Lo trinh TC 149+306+174+192+143+148=1112 buoc (SUA 20/12 v310 F3: chang 200 +3, chang 960 +3; SUA 19/12 v308: 808->1104, 6 chang [145,306,173,192,143,145]; cu: 304+172+189+143=808 buoc (SUA 02/12 v273: +14 bai Viet w14-w27, 790->804; SUA 29/11 v268 V2+V3: +18 tram g22-g39 +6 bai doc r120-r125 vao lo trinh; SUA 29/11 v266 W6: +4 phat am p8-p11, +12 van hoa, 750->766) (SUA v167 F3: +4 buoc phat am p0-p3; SUA v214: +6 bai Viet w8-w13, 620->626; SUA 20/11 v226: +29 buoc v290-v318, 626->655; SUA 22/11 v235: +14 buoc v319-v332, 655->669; SUA 22/11 v236: +41 buoc v333-v373, 669->710; SUA 23/11 v242: +4 buoc v374-v377, 710->714; SUA 29/11 v266 W4: +8 nhap vai o0-o31 + 4 phat am p4-p7, 714->750); SUA 04/12 v280: buoc TC 301->304 (804->807); SUA 09/12 v287 F-D B21: +p12 topic 6 (chang 600), 807->808", lens === "149,306,174,192,143,148" && tot === 1112, "lens=" + lens + " tot=" + tot);
  const kc = ev("tcTpKindCounts89(true)");
  check("SUA 31/12 v332: g58->g60 do +2 muc g58/g59 A13; Dem theo loai: v469/l240/r194/g60/s18/w42/c6/m6/p17/o54 (SUA 20/12 v310 F3: g52->g58) (SUA 19/12 v308: v381/l160/r130/g40/s12/w28/c4/m4/p13/o36 -> v469/l240/r194/g52/s18/w42/c6/m6/p17/o54 Dot A v308; cu: v381/l160/r130/g40/s12/w28/c4/m4/p13/o36 (SUA 02/12 v273: +14 bai Viet w14-w27; SUA 29/11 v268 V2+V3: +6 doc r120-r125, +18 tram g22-g39; SUA 29/11 v266 W6: +4 doc, +4 noi, +4 phat am, +4 nhap vai) (SUA 20/11 v226: v290 -> v319) (SUA v167 F3: +4 buoc Phat am p0-p3; SUA v214: +6 bai Viet w8-w13) (SUA 29/11 v266 W4: p4->p8, +o32 nhap vai); SUA 04/12 v280: buoc TC 301->304 (804->807); SUA 09/12 v287 F-D B21: +p12 topic 6 (chang 600), pron 12->13",
    kc && kc.vocab[1] === 469 && kc.listen[1] === 240 && kc.read[1] === 194 && kc.gram[1] === 60 && kc.speak[1] === 18 && kc.write[1] === 42 && kc.check[1] === 6 && kc.mock[1] === 6 && kc.pron && kc.pron[1] === 17 && kc.role && kc.role[1] === 54,
    JSON.stringify(kc));
  check("tcStepMeta('w0'..'w41') tra kind write dung bai (SUA 19/12 v308: w0..w27 -> w0..w41, +14 bai w28-w41 Dot A v308; SUA 02/12 v273: +14 bai Viet w14-w27; SUA v214: +w8-w13)",
    ev("[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41].every(function(i){var m=tcStepMeta('w'+i);return m&&m.kind==='write'&&m.ref===i;})"));
  check("Bai Viet dung truoc kiem tra cuoi chang (w1 truoc c0; w7 truoc c3; SUA v214: w13 truoc c3) (SUA 19/12 v308: chang 450/900 gio la stages[1]/[4], id kiem tra c0/c3 giu nguyen)",
    ev("TC_STAGES[1].steps.indexOf('w1') < TC_STAGES[1].steps.indexOf('c0') && TC_STAGES[4].steps.indexOf('w7') < TC_STAGES[4].steps.indexOf('c3') && TC_STAGES[4].steps.indexOf('w13') < TC_STAGES[4].steps.indexOf('c3')"));
  check("Chang van ket check,mock (c,m)",
    ev("TC_STAGES.every(function(s){return s.steps.slice(-2).map(function(x){return x[0];}).join(',')==='c,m';})"));
  check("Moi chang 7/8/8/6/6/7 bai Viet (SUA 19/12 v308: 8/8/6/6 -> 7/8/8/6/6/7, 6 chang; chang 450/600/750/900 gio la stages[1]/[2]/[3]/[4]; SUA 02/12 v273: +14 bai Viet w14-w27; SUA v214: w8-w10 chang 450, w11-w12 chang 600, w13 chang 900); bai Viet dung SAU bai Noi theo gom chum v311 (hang Noi truoc Viet trong chum) — chang 450: w1 dung SAU s0 (giu nguyen); chang 600/750/900: w3/s2, w5/s4, w7/s6 doi chieu (cu: Viet truoc Noi theo dan xen cu) (' + SUA_S1B + ') — SUA 20/12 v308 Dot B (integrator): sau dan xen lai (fix_01: guard 304->306 + ORDER += 'x'), w1 dung SAU s0 (idx 71>38) nen phan ngoai le nay PASS; truoc fix_01, w1 hien TRUOC s0 (idx 271<290) nen FAIL (loi that cum dan xen lai)",
    ev("JSON.stringify(TC_STAGES.map(function(s){return s.steps.filter(function(x){return x[0]==='w';}).length;}))==='[7,8,8,6,6,7]' && TC_STAGES[1].steps.indexOf('w1') > TC_STAGES[1].steps.indexOf('s0') && [2,3,4].every(function(i){return TC_STAGES[i].steps.indexOf('w'+((i-1)*2+1)) > TC_STAGES[i].steps.indexOf('s'+((i-1)*2));})")); /* SUA 21/12 v311 L-09/L-10: gom chum — trong chum, hang ky nang Noi (2) truoc Viet (5) nen Viet dung SAU Noi (w3>s2, w5>s4, w7>s6); cu: Viet truoc Noi theo dan xen cu. Do that bang probe vm: w3 chum 2 vs s2 chum 0 (chang 600), w5 chum 3 vs s4 chum 1 (chang 750), w7/s6 cung chum 2 (chang 900), w1/s0 cung chum 3 (chang 450, giu nguyen w1>s0). So bai Viet moi chang [7,8,8,6,6,7] khong doi. */
  const msW = ev("Object.keys(MILESTONES.tc).filter(function(k){return MILESTONES.tc[k].kind==='write';})");
  check("Cot moc Viet TC van 1 (tc:750), tong cot moc TC 4->6 (SUA 20/12 v308 Dot B G2-TC: +200 speak, +960 listen)",
    msW && msW.length === 1 && msW[0] === "750" && Object.keys(ev("MILESTONES.tc")).length === 6, JSON.stringify(msW));

  // ---------- B. Duong nguoi dung: Ban do -> bam nut buoc Viet w0 ----------
  try { const lg = q("#landGuest"); if (lg) lg.click(); const le = q("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);
  check("switch-tc", switchTrack("tc"));
  await sleep(60);
  check("tab-roadmap-tc", clickTab("roadmap"));
  await sleep(120);
  /* SUA 13/12 v300 N5: w0 nam trong phan xa cua chang 0 (cua so gan chi 12 nut dau)
     — mo details phan xa [data-lazy-rest] truoc khi tim nut. */
  (function () { var guard = 0, far = d.querySelector("#app [data-lazy-rest]"); while (far && guard++ < 10) { var sm = far.querySelector("summary"); if (!sm) break; sm.click(); if (far.open && far.hasAttribute("data-lazy-rest")) far.dispatchEvent(new w.Event("toggle")); far = d.querySelector("#app [data-lazy-rest]"); } })();
  check("Ban do TC ghi dung tong moi (SUA 20/12 v310 F3: chang 200 145->148 buoc (143->146 hoc) do +3 tram g52-g54; SUA 04/12 v280: 301->304 buoc (299->302 hoc) do +3 bo so dem v378-v380; SUA 02/12 v273: +14 bai Viet w14-w27: 304 buoc (302 hoc); chang 450: 296 buoc, 294 hoc (SUA 29/11 v266 W6: +p8, +r126/s8/o32) — SUA v167 F3: +1 buoc Phat am p0; SUA v214: +3 bai Viet w8-w10; SUA 20/11 v226: +29 buoc v290-v318; SUA 22/11 v235: +14 buoc v319-v332; SUA 23/11 v242: +4 buoc v374-v377; SUA 29/11 v266 W4: +8 nhap vai o0-o7 + 2 phat am p4-p5)",
    appText().indexOf("148 bước (146 học") >= 0, appText().slice(0, 200)); /* SUA 20/12 v310 F3: 145 buoc (143 hoc) -> 148 buoc (146 hoc — Ban do mo mac dinh o chang 200 (chang hien tai), khong con chang 450 */
  /* SUA 19/12 v308: Ban do mo mac dinh o chang 200 (chang hien tai); w0 o chang 450
     nen phai mo nut chang 450 (data-stage-node="1") truoc khi tim nut w0. */
  var st450Btn = q('[data-stage-node="1"]'); if (st450Btn) st450Btn.click();
  await sleep(60);
  const w0Btn = q('[data-tcstep="w0"]');
  check("Nut buoc Viet w0 co tren Ban do, nhan loai 'Viết'",
    !!w0Btn && w0Btn.textContent.indexOf("Viết") >= 0, w0Btn ? w0Btn.textContent.slice(0, 80) : "khong co nut");
  if (w0Btn) w0Btn.click();
  await sleep(60);
  check("Mo buoc Viet w0: tieu de + de bai + o tom tat de + nut goi y (Builder 6 buoc v185; SUA v214: tieu de doi thanh 'Câu 6–7 · Trả lời email: xin nghỉ phép')",
    appText().indexOf("Câu 6–7 · Trả lời email: xin nghỉ phép") >= 0 && appText().indexOf("Đề bài:") >= 0 && !!q("#wbRestate") && !!q("#wbHintBtn"),
    appText().slice(0, 160));
  // Buoc 1 trong -> khong sang buoc 2 (chan o buoc Len y)
  q("#wbNext").click(); // buoc 0 -> 1 (tom tat de tuy chon nen qua duoc)
  await sleep(40);
  check("Buoc 1 trong thi khong sang buoc 2", !!q("#wbIdeas") && !q("#wbOutline"));
  q("#wbNext").click();
  await sleep(40);
  check("Buoc 1 trong (bam tiep) van o buoc 1", !!q("#wbIdeas") && !q("#wbOutline"));
  // Viet y -> sang buoc 2
  q("#wbIdeas").value = "Ý 1: xin nghỉ 1 ngày thứ Sáu vì ốm.\nÝ 2: việc đã xong trước khi nghỉ.\nÝ 3: Lan làm thay hôm đó.";
  q("#wbNext").click();
  await sleep(60);
  q("#wbOutline").value = "Mở đầu: xin nghỉ thứ Sáu.\nThân bài: lý do + việc đã xong + người làm thay.\nKết bài: cảm ơn.";
  q("#wbNext").click();
  await sleep(60);
  q(".wbSent").value = "Dear Mr. Nam, I would like to ask for one day off on Friday because I am sick. I will finish my report on Thursday. Lan will answer my emails. Thank you.";
  q("#wbNext").click(); // buoc 3 -> 4
  await sleep(60);
  check("Buoc 4: bai ghep dung cau da viet", !!q("#wbEssay") && q("#wbEssay").value.indexOf("I would like to ask for one day off") >= 0);
  q("#wbNext").click(); // buoc 4 -> 5
  await sleep(60);
  const crits = ev("msWriteChecks()");
  check("Buoc 5: du 4 tieu chi tu cham (msWriteChecks)",
    crits && crits.length === 4 && crits.every(function (c) { return appText().indexOf(c) >= 0; }), JSON.stringify(crits));
  check("Buoc 5: doi chieu 2 cot (ban cua ban + bai mau + phan tich mau)",
    appText().indexOf("Bản của bạn") >= 0 && appText().indexOf("Bài mẫu") >= 0 && appText().indexOf("Phân tích bài mẫu:") >= 0 && appText().indexOf("I would like to ask for one day off") >= 0);
  check("Buoc 5 (khach): thong bao VIP + tu cham, khong nut AI (SUA 29/11 v266 W4 TC#7: aiMode skill — khach thay aiVipNoticeHTML, khong goi AI)",
    appText().indexOf("AI chấm Viết 4 tiêu chí — chỉ mở cho VIP") >= 0 && appText().indexOf("Tự đối chiếu theo bảng tiêu chí") >= 0 && !q("#wrAiBtn") && !q("#wbAiBtn"));
  const rw = q("#wbRewrite");
  check("Buoc 5: o viet lai co san ban nhap + nut Luu",
    !!rw && rw.value.indexOf("I would like to ask for one day off") >= 0 && !!q("#wbSave"));
  const xp0 = ev("state.xp") || 0;
  rw.value = "Dear Mr. Nam, I would like to ask for one day off on Friday, 20 November, because I am sick. I will finish my report before I leave on Thursday, and Lan will answer my emails on Friday. Thank you for your understanding. Best regards, Minh";
  q("#wbSave").click();
  await sleep(60);
  check("Luu ban sua: ghi dau xong w0 +10 XP + man xong 6 buoc",
    ev("!!(state.tcDone && state.tcDone['w0'])") && (ev("state.xp") || 0) === xp0 + 10 && appText().indexOf("Bạn đã hoàn thành bài viết 6 bước") >= 0,
    "xp truoc=" + xp0 + " sau=" + ev("state.xp"));
  // Mo buoc Viet cuoi (w7) bang tcOpenStep — chang 900 khong mo san tren Ban do
  w.eval("tcOpenStep('w7','roadmap')");
  await sleep(60);
  check("Mo buoc Viet w7 (chang 900): tieu de bao cao su co + o tom tat de (SUA v214: tieu de doi thanh 'Câu 6–7 · Trả lời email: báo cáo sự cố máy in')",
    appText().indexOf("Câu 6–7 · Trả lời email: báo cáo sự cố máy in") >= 0 && !!q("#wbRestate"));

  // ---------- C. Cong 80% cuoi chang tinh dung voi tong moi ----------
  const gate = ev("(function(){ tcNorm(); state.tcEntryPlaced = { stage: 1, score: 4, total: 16, at: Date.now(), v308: true }; /* SUA 19/12 v308: xep nguoi hoc o chang 450 (co che tcEntryPlaced v125d) de tcNextStep bat dau tu chang 450 — chang 200 chen truoc nen khong dat thi buoc goi y se la p13 */ var st=TC_STAGES[1]; var learn=st.steps.filter(function(id){var m=tcStepMeta(id);return m&&m.kind!=='check'&&m.kind!=='mock';}); learn.slice(0,244).forEach(function(id){state.tcDone[id]=true;}); saveState(); var nx=tcNextStep(); return {learn: learn.length, next: nx&&nx.id}; })()");
  check("Cong 80% chang 450: 304 buoc hoc, xong 244 thi buoc goi y la c0 (SUA 19/12 v308: 302->304 hoc, 242->244 = needRound 80% chang 450 [116,244,138,153,114,116]; dat tcEntryPlaced stage 1; cu: 302 buoc hoc, xong 242 (SUA 04/12 v280: 242/302=80,1% do +3 bo so dem v378-v380; SUA 02/12 v273: 240/299=80,3% do +14 bai Viet w14-w27; SUA 29/11 v268 V2: 237/296=80,1% do +2 tram g22/g38; SUA 29/11 v266 W6: 236/294=80,3% do +p8 +r126/s8/o32) (SUA v167 F3: 152/189=80,4%; SUA v214: 154/192=80,2% do +3 bai Viet w8-w10; SUA 22/11 v235: 188/235=80,0% do +14 buoc v319-v332 (truoc v226: 177/221=80,1% do +29 buoc v290-v318; SUA 23/11 v242: 224/280=80,0% do +4 buoc v374-v377; SUA 29/11 v266 W4: 232/290=80,0% do +8 nhap vai o0-o7 + 2 phat am p4-p5)",
    gate && gate.learn === 304 && gate.next === "c0", JSON.stringify(gate));

  // ---------- D. Chip "Viết" hien lai o bo loc Luyen tap TC ----------
  check("tab-practice-tc", clickTab("practice"));
  await sleep(120);
  const sel = q("#pfSkill");
  const opts = sel ? Array.prototype.map.call(sel.options, function (o) { return o.value; }) : null;
  check("Bo loc TC co chip Phát âm (sau Nói) roi Viết (SUA v167 F3)", !!opts && opts.indexOf("Phát âm") === opts.indexOf("Nói") + 1 && opts.indexOf("Viết") === opts.indexOf("Phát âm") + 1, JSON.stringify(opts));
  check("pfBuildItems TOEIC: Viet = 42 bai that (SUA 19/12 v308: 28->42 Dot A v308; SUA 02/12 v273: +14 bai Viet w14-w27; SUA v214: +6 bai w8-w13)",
    ev("pfBuildItems('TOEIC').filter(function(it){return it.skill==='Viết';}).length") === 42);
  sel.value = "Viết";
  q("#pfGo").click();
  await sleep(60);
  const res = q("#pfResults");
  const rtxt = norm(res ? res.textContent : "");
  const mm2 = rtxt.match(/Tìm thấy (\d+) bài/);
  check("Bam chip Viết -> tim thay dung 42 bai, khong trong (SUA 19/12 v308: 28->42 Dot A v308; SUA 02/12 v273: +14 bai Viet w14-w27; SUA v214: +6 bai w8-w13)",
    !!mm2 && +mm2[1] === 42 && res && res.querySelectorAll("button").length > 0 && rtxt.indexOf("Không tìm thấy bài nào khớp") < 0,
    rtxt.slice(0, 80));
  const firstBtn = res ? res.querySelector("button") : null;
  /* SUA 19/12 v308: ket qua Viet dau tien gio la bai Q1-5 chang 200 (w28), khong con
     la email w0 — van mo dung Builder buoc 0 (wbRestate). Kiem tra theo tieu de cua
     chinh ket qua dau tien (window._pfLast[0].label) thay vi cung "Viết email". */
  const firstLabel = ev("window._pfLast && window._pfLast[0] && window._pfLast[0].label") || "";
  const firstTitle = firstLabel.replace(/^Viết: /, "");
  if (firstBtn) firstBtn.click();
  await sleep(60);
  check("Bam ket qua Viet dau tien -> mo dung bai Viet (buoc 0 Builder) (SUA 19/12 v308: ket qua dau tien gio la Q1-5 chang 200, kiem theo tieu de that cua no thay vi 'Viết email')",
    !!firstTitle && appText().indexOf(firstTitle) >= 0 && !!q("#wbRestate"), appText().slice(0, 120));

  // ---------- E. Hang Viet o muc do ky nang + pham vi chang ----------
  const mr = ev("trackMasteryRows89('tc')");
  const wRow = mr && mr.filter(function (r) { return r.name === "Viết"; })[0];
  check("5 cham thanh thao TC: hang Viết co that, tong 42 (SUA 19/12 v308: 28->42 Dot A v308; SUA 02/12 v273: +14 bai Viet w14-w27; SUA v214: +6 bai w8-w13)",
    !!wRow && !wRow.none && wRow.total === 42, JSON.stringify(wRow));
  const sk = ev("trackSkillRows89('tc')");
  check("Muc do tung ky nang TC: co hang Viết 8/42 (19%) — 244 buoc hoc dau chang 450 chua 8 buoc Viet (w0,w1,w8,w9,w10,w14,w15,w24) sau gom chum v311 (SUA 21/12 v311: 6->8 do gom chum dua w15, w24 vao cua so 244 buoc dau; w1 o idx 240 van trong cua so; do that bang probe vm tu TC_STAGES[1]); cu 6/42 (14%) sau dan xen lai (SUA 20/12 v308 Dot B G2-TC: 1/42->6/42 do dan xen lai chang 450 dung; SUA 19/12 v308: 6/28 -> 1/42 do dan xen lai hong; SUA 02/12 v273: do that trackSkillRows89 sau 240 buoc hoc dau; ' + SUA_S1C + '; SUA v214: +6 bai w8-w13)",
    typeof sk === "string" && sk.indexOf("Viết: 8/42") >= 0, String(sk).slice(0, 400));
  const sc = ev("(function(){ var s=trackCurrentScope89(); return {tot: s.totalSteps, hasW0: (s.learnIds||[]).indexOf('w0')>=0}; })()");
  check("Pham vi chang hien tai TC: buoc Viet tinh vao buoc hoc",
    sc && sc.hasW0 === true && sc.tot > 0, JSON.stringify(sc));
  check("Chu thich 'khong co hang Viet' da het (gd23MasteryHTML TC)",
    ev("gd23MasteryHTML()").indexOf("không có hàng Viết") < 0);

  console.log("TONG V152 TC WRITING STEPS: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail));
  process.exit(fail ? 1 : 0);
})();