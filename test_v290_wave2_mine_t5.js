// test_v290_wave2_mine_t5.js — pin v290 W2 Ho so t5 (Linh bao loi 06:49 10/12: nut "Ho so cua toi" bam khong duoc o VIP + track t5).
// Can cu: scratch-v288/probe_mine_click2.js (12/12 PASS sau sua) + scratch-v290/probe_w2_all_tabs.js (khac dinh t5/mine)
// + AGENT_v288_STATUS.md muc "AGENT 2 — PHAN (1) HO SO T5 XONG" (18 cho ro ri TOPIK/EN sang Ho so t5, da sua tan goc).
// Phu: (1) guard MICRO_SKILLS/treeOne — t5 khong co cay micro-skill, khong throw, hien cau trung thuc;
// (2) go('mine') + bam nut thanh ben khong throw o khach/en, signed/en, VIP/t5;
// (3) moi nhanh viewMine cho t5 doc du lieu t5 that, khong dinh TOPIK/TOEIC/HSK:
//     trackLevel/trackPhase/trackMock/mastery/skill rows, U12_stageBars, U12_errorsFixed,
//     t5SessionTarget + #mineNextLink, trackPlanOptions/trackMeta, sources x3, cefrCoverage/cefrGuide,
//     buildPersonalPath89/openPersonalPathItem89.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v290_wave2_mine_t5.js
//   tai ~/workspace/ielts-rebuild/.
"use strict";
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const picSrc = fs.readFileSync(path.join(DIR, "track5-pic.js"), "utf8");
const inlines = []; const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : String(extra).slice(0, 300)); } else { console.log("PASS:", name); } }
const vc = new VirtualConsole();
const jsErrs = [];
vc.on("jsdomError", (e) => jsErrs.push(String(e && e.stack || e).slice(0, 300)));
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window;
const doc = w.document;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.Audio = function () { this.play = function () {}; this.pause = function () {}; };
let loadErr = null;
try { w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + g71Src + "\n" + picSrc + "\n" + inlines.join("\n")); } catch (e) { loadErr = e; }
check("A0 nap source khong loi", !loadErr, loadErr && loadErr.stack);
const ev = (s) => { try { return w.eval(s); } catch (e) { return "ERR:" + String(e && e.message).slice(0, 200); } };
const q = (sel) => doc.querySelector(sel);
const appText = () => { const a = q("#app"); return a ? a.textContent : ""; };
const clickBtn = () => {
  const btn = q('#appSidebarNav .home-navbtn[data-homenav="6"]'); /* PIN-B3 v304 S1: sidebar 9 -> 8 muc (bo mypath) — Ho so cua toi doi chi so 7 -> 6; 7 gio la Huong dan */
  if (!btn) return "NO_BTN";
  btn.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  return "clicked:" + ev("curTab");
};
const noTopik = (s) => typeof s === "string" && /TOPIK|TOEIC|HSK/.test(s) === false;

/* ---------- A. Guard MICRO_SKILLS / treeOne (goc loi "reading 'branches'") ---------- */
check("A1 MICRO_SKILLS khong co khoa t5 (khong bia cay micro-skill cho t5)",
  ev("typeof MICRO_SKILLS['t5']") === "undefined");
check("A2 microTreeHTML() o track t5 khong throw + hien cau trung thuc 'chưa có cây kỹ năng nhỏ'",
  (function () {
    ev("state.track='t5';");
    const h = ev("try{microTreeHTML()}catch(e){'ERR:'+e.message}");
    return typeof h === "string" && h.indexOf("chưa có cây kỹ năng nhỏ") >= 0 &&
      h.indexOf("lớp IELTS 0–3 chưa có bài Đọc để chấm") >= 0;
  })(), String(ev("state.track='t5'; microTreeHTML()")).slice(0, 200));
check("A3 microTreeHTML() o track t5: phan RIENG cua t5 khong dinh chu TOPIK/TOEIC/HSK",
  (function () {
    const h = ev("state.track='t5'; microTreeHTML()");
    const own = String(h).split("Xem cây kỹ năng các track khác")[0];
    return noTopik(own);
  })(), String(ev("state.track='t5'; microTreeHTML()")).split("Xem cây kỹ năng các track khác")[0].slice(0, 200));
check("A3b Ho so chi hien cay track dang mo, KHONG con details 'Xem cây kỹ năng các track khác' (SUA 13/12 v300 N6 QT-34: Ho so chi giu cay track dang mo; cung goc test_v213_ui.js F4/F5)",
  String(ev("state.track='t5'; microTreeHTML()")).indexOf("Xem cây kỹ năng các track khác") < 0);

/* ---------- B. go('mine') + bam nut thanh ben: khach/en, signed/en, VIP/t5 ---------- */
ev("authState.user=null; authState.status='guest'; authState.vip=false; authState.authLoading=false; landingBypass=true; state.track='en'; state.trackChosen=true; curTab='home'; curLesson=null; render(); 'ok'");
check("B1 khach/en render home ok", appText().length > 500, "len=" + appText().length);
check("B2 khach/en go('mine') khong throw, curTab=mine",
  String(ev("try{go('mine');'ok:'+curTab}catch(e){'ERR:'+e.message}")).indexOf("ok:mine") === 0);
check("B3 khach/en #app co Ho so", /Hồ sơ/.test(appText()));
check("B4 khach/en khong jsdomError", jsErrs.length === 0, jsErrs.join(" | "));

jsErrs.length = 0;
ev("authState.user={email:'linh@test.vn',id:'u1'}; authState.status='signed'; authState.vip=false; authState.authLoading=false; landingBypass=true; state.track='en'; state.trackChosen=true; curTab='home'; curLesson=null; render(); 'ok'");
check("B5 signed/en render home ok", appText().length > 500, "len=" + appText().length);
check("B6 signed/en go('mine') curTab=mine",
  String(ev("try{go('mine');'ok:'+curTab}catch(e){'ERR:'+e.message}")).indexOf("ok:mine") === 0);
check("B7 signed/en #app co Ho so + Da dang nhap (SUA 22/12 v313 GD3: tach man Ho so — man Hoc tap chi co 'Ho so', trang thai tai khoan o man Cai dat mineSettings, theo dung mau goMineSettings cua test_mine_unified_v89)", /Hồ sơ/.test(appText()) && String(ev("try{go('mineSettings');'ok'}catch(e){'ERR:'+e.message}")) === "ok" && /Đã đăng nhập|Tài khoản/.test(appText()), appText().slice(0, 250));
check("B8 signed/en khong jsdomError", jsErrs.length === 0, jsErrs.join(" | "));
ev("go('home'); 'ok'");
check("B9 signed/en bam nut thanh ben -> mine", clickBtn().indexOf("clicked:mine") === 0, clickBtn());
check("B10 signed/en sau bam nut #app co Ho so", /Hồ sơ/.test(appText()), appText().slice(0, 200));

jsErrs.length = 0;
ev("authState.vip=true; state.track='t5'; state.trackChosen=true; state.xp=120; go('home'); 'ok'");
check("C1 VIP/t5 render home ok", appText().length > 500, "len=" + appText().length);
check("C2 VIP/t5 go('mine') khong throw, curTab=mine (loi goc 06:49 10/12)",
  String(ev("try{go('mine');'ok:'+curTab}catch(e){'ERR:'+e.message}")).indexOf("ok:mine") === 0);
check("C3 VIP/t5 #app co Ho so + VIP (SUA 22/12 v313 GD3: tach man Ho so — huy hieu VIP o man Cai dat mineSettings, theo dung mau goMineSettings cua test_mine_unified_v89)", /Hồ sơ/.test(appText()) && String(ev("try{go('mineSettings');'ok'}catch(e){'ERR:'+e.message}")) === "ok" && /VIP/.test(appText()), appText().slice(0, 300));
check("C4 VIP/t5 khong jsdomError", jsErrs.length === 0, jsErrs.join(" | "));
ev("go('home'); 'ok'");
check("C5 VIP/t5 bam nut thanh ben -> mine", clickBtn().indexOf("clicked:mine") === 0, clickBtn());

/* ---------- D. Cac nhanh viewMine cho t5 (seed VIP co tien trinh that) ---------- */
/* SUA 17/12 v305: T5 them Tuan 3 — D1 1/2->1/3 tuan; D4 tong 8/7/1/10/2->9/8/1/16/3 (s11: +1 bo tu vung, +1 muc ngu phap, +6 bai tap, +1 kiem tra cuoi tuan); D7 them cot Tuan 3 0/8; D13 roadLabel 2->3 tuan; gia tri doi chieu truc tiep output app.
   SUA W2 v315: T5 them Tuan 4 + on tap — D1 1/3->1/4 tuan; D4 tong 9/8/1/16/3->10/11/1/44/4; D7 them cot Tuan 4 0/13 + Tuan 5 (on tap) 0/4; D13 roadLabel 3 tuan->4 tuan + on tap.
   SUA 25/12 v317 W2-L5: T5 them Tuan 5 (WEEK 5) — D1 1/4->1/5 tuan; D4 tong 10/11/1/44/4->11/12/1/51/5; D7 them cot Tuan 5 0/9, Tuan 6 (on tap) 0/4; D13 roadLabel 4 tuan->5 tuan + on tap.
   SUA 29/12 v326 W2-L6: T5 them on tap buoi 4-5 (Lesson 6) — D4 tong 11/12/1/51/5->11/12/1/57/5 (+6 bai tap s15e1-s15e6); D7 them cot Tuan 7 0/6 (on tap W6), Tuan 6 la on tap cu 0/4; D13 roadLabel 5 tuan + on tap -> 5 tuan + 2 on tap; gia tri doi chieu truc tiep output app (probe_v290_full.js). */
ev("state.t5Done={v0:true,g0:true,x0:true,p0:true}; state.t5FixedKeys={'v0::q1':true}; t5CheckStore()['c0']={score:8,total:10,at:Date.now()}; state.microSkill={'en:read:loc':{ok:3,total:5}}; 'ok'");
check("D1 trackLevelHTML89 t5: dem kiem tra cuoi tuan that (1/5 tuan, 8/10 gan nhat), khong TOPIK/TOEIC/HSK (SUA 25/12 v317 W2-L5: 1/4->1/5)",
  (function () { const h = ev("trackLevelHTML89()"); return typeof h === "string" && h.indexOf("1/5 tuần") >= 0 && h.indexOf("8/10") >= 0 && noTopik(h); })(),
  String(ev("trackLevelHTML89()")).slice(0, 300));
check("D2 trackPhaseHTML89 t5: cau trung thuc 'chưa có buổi thi kết thúc đợt', khong TOPIK",
  (function () { const h = ev("trackPhaseHTML89()"); return typeof h === "string" && h.indexOf("Lớp IELTS 0–3 chưa có buổi thi kết thúc đợt") >= 0 && h.indexOf("TOPIK") < 0; })());
check("D3 trackMockHTML89 t5: tra '' (t5 chua co thi thu, khong lay tpMockTests)",
  ev("trackMockHTML89()") === "");
check("D4 trackMasteryRows89('t5'): dung 5 hang that, tong 12/12/1/69/5 (SUA 25/12 v317 W2-L5: +s14/g11/7 bai/c4; SUA 29/12 v326 W2-L6: +6 bai tap s15e1-s15e6 -> 51->57; SUA 02/01 v342 W2-L7/L8: +s17/12 bai (3 bai W7 + 9 bai W8) -> 57->69, vocab 11->12)",
  (function () {
    const r = ev("trackMasteryRows89('t5')");
    return Array.isArray(r) && r.length === 5 &&
      r.map(function (x) { return x.name + ":" + x.total; }).join(",") === "Từ vựng:12,Ngữ pháp:12,Phát âm:1,Bài tập:69,Kiểm tra cuối tuần:5";
  })(), JSON.stringify(ev("trackMasteryRows89('t5')")));
check("D5 trackSkillRows89('t5'): 5 hang that, khong TOPIK/Hangul",
  (function () { const h = ev("trackSkillRows89('t5')"); return typeof h === "string" && h.indexOf("Từ vựng") >= 0 && h.indexOf("Kiểm tra cuối tuần") >= 0 && h.indexOf("TOPIK") < 0 && h.indexOf("Hangul") < 0; })());
check("D6 gd23MasteryHTML t5: 5 cham theo tung ky nang that, khong TOPIK",
  (function () { const h = ev("gd23MasteryHTML()"); return typeof h === "string" && h.indexOf("Phát âm") >= 0 && h.indexOf("1/1 bài") >= 0 && h.indexOf("TOPIK") < 0; })());
check("D7 U12_stageBars t5: 9 cot Tuan 1/2/3/4/5/6/7/8/9 dem that (4/13, 0/13, 0/23, 0/13, 0/9, 0/4, 0/6, 0/3, 0/10 — Tuan 5 la WEEK 5, Tuan 6 la chang on tap cu, Tuan 7 la chang on tap W6, Tuan 8 la chang on tap W7 (3 bai), Tuan 9 la chang W8 (9 bai + buoc v11)) (SUA 25/12 v317 W2-L5: them cot Tuan 5; SUA 29/12 v326 W2-L6: them cot Tuan 7; SUA 02/01 v342 W2-L7/L8: them cot Tuan 8 (W7) + Tuan 9 (W8))",
  (function () {
    const b = ev("U12_stageBars()");
    return Array.isArray(b) && b.length === 9 && b[0].label === "Tuần 1" && b[0].done === 4 && b[0].total === 13 && b[1].label === "Tuần 2" && b[1].done === 0 && b[1].total === 13 && b[2].label === "Tuần 3" && b[2].done === 0 && b[2].total === 23 && b[3].label === "Tuần 4" && b[3].done === 0 && b[3].total === 13 && b[4].label === "Tuần 5" && b[4].done === 0 && b[4].total === 9 && b[5].label === "Tuần 6" && b[5].done === 0 && b[5].total === 4 && b[6].label === "Tuần 7" && b[6].done === 0 && b[6].total === 6 && b[7].label === "Tuần 8" && b[7].done === 0 && b[7].total === 3 && b[8].label === "Tuần 9" && b[8].done === 0 && b[8].total === 10;
  })(), JSON.stringify(ev("U12_stageBars()")));
check("D8 U12_errorsFixed t5: dem that t5FixedKeys (known=true, count=1)",
  (function () { const r = ev("U12_errorsFixed()"); return r && r.known === true && r.count === 1; })(),
  JSON.stringify(ev("U12_errorsFixed()")));
check("D9 t5SessionTarget (4 buoc da xong) -> buoc tiep theo g1, kind t5step",
  (function () { const t = ev("t5SessionTarget()"); return t && t.kind === "t5step" && t.id === "g1" && t.type === "Lớp IELTS 0–3"; })(),
  JSON.stringify(ev("t5SessionTarget()")));
check("D10 t5SessionTarget (chua xong buoc nao) -> p0",
  (function () { ev("state.t5Done={};"); const t = ev("t5SessionTarget()"); ev("state.t5Done={v0:true,g0:true,x0:true,p0:true};"); return t && t.kind === "t5step" && t.id === "p0"; })());
check("D11 #mineNextLink t5: ton tai + bam mo dung buoc t5 tiep theo (g1), khong throw",
  (function () {
    ev("go('mine'); 'ok'");
    const b = q("#mineNextLink");
    if (!b) return false;
    b.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
    return appText().indexOf("Giờ — Cách đọc giờ") >= 0;
  })(), appText().slice(0, 200));
check("D12 trackPlanOptions89 t5: 2 option Tuan 1/2, khong Band IELTS",
  (function () { const h = ev("trackPlanOptions89()"); return typeof h === "string" && h.indexOf("Tuần 1 — WEEK 1") >= 0 && h.indexOf("Tuần 2 — WEEK 2") >= 0 && h.indexOf("Band") < 0; })());
check("D13 trackMeta89 t5: roadLabel '5 tuần + 4 ôn tập', targetWord 'tuần' (SUA 25/12 v317 W2-L5: 4->5 tuan; SUA 29/12 v326 W2-L6: 5 tuan + on tap -> 5 tuan + 2 on tap; SUA 02/01 v342 W2-L7/L8: +2 chang on tap W7/W8 -> 5 tuan + 4 on tap)",
  (function () { const m = ev("trackMeta89()"); return m && m.key === "t5" && m.roadLabel === "5 tuần + 4 ôn tập" && m.targetWord === "tuần"; })(),
  JSON.stringify(ev("trackMeta89()")));
check("D14 sourcesSelfHTML89 t5: noi dung lop Linh gui (co Viet Hoa), khong TOPIK",
  (function () { const h = ev("sourcesSelfHTML89()"); return typeof h === "string" && h.indexOf("IELTS 0–3") >= 0 && h.indexOf("cô Việt Hoa") >= 0 && h.indexOf("TOPIK") < 0; })());
check("D15 sourcesStdHTML89 t5: chuan lop IELTS 0–3 (A1, chua co thi thu), khong TOPIK",
  (function () { const h = ev("sourcesStdHTML89()"); return typeof h === "string" && h.indexOf("Chuẩn lớp IELTS 0–3 tham chiếu") >= 0 && h.indexOf("Chưa có thi thử") >= 0 && h.indexOf("TOPIK") < 0; })());
check("D16 sourcesInternalHTML89 t5: ghi 'không phải chuẩn IELTS 0–3', khong TOPIK",
  (function () { const h = ev("sourcesInternalHTML89()"); return typeof h === "string" && h.indexOf("IELTS 0–3") >= 0 && h.indexOf("TOPIK") < 0; })());
check("D17 cefrCoverageHTML t5: 2 hang Tuan 1/2, ghi 'Chưa có thi thử', khong TOPIK",
  (function () { const h = ev("cefrCoverageHTML()"); return typeof h === "string" && h.indexOf("Tuần 1") >= 0 && h.indexOf("Chưa có thi thử") >= 0 && h.indexOf("TOPIK") < 0; })());
check("D18 cefrGuideHTML t5: chi hien quy doi IELTS (co IELTS, khong TOPIK), lop o A1",
  (function () { const h = ev("cefrGuideHTML()"); return typeof h === "string" && h.indexOf("IELTS") >= 0 && h.indexOf("TOPIK") < 0; })());
check("D19 buildPersonalPath89('t5'): buoc dau mo t5 (open.t='t5', id=g1), ly do nhac kiem tra cuoi tuan",
  (function () {
    const p = ev("buildPersonalPath89('t5')");
    return p && p.items && p.items[0] && p.items[0].open && p.items[0].open.t === "t5" && p.items[0].open.id === "g1" &&
      (p.reasons || []).join(" ").indexOf("kiểm tra cuối tuần") >= 0;
  })(), JSON.stringify(ev("buildPersonalPath89('t5')")).slice(0, 400));
check("D20 openPersonalPathItem89(0) o t5: mo dung buoc t5 (truoc day nut chet lang), khong throw",
  (function () {
    ev("go('mine'); 'ok'");
    const r = ev("try{openPersonalPathItem89(0);'ok'}catch(e){'ERR:'+e.message}");
    return r === "ok" && appText().indexOf("Giờ — Cách đọc giờ") >= 0;
  })(), appText().slice(0, 200));

/* ---------- E. Hoi quy: Ho so cac track khac van mo duoc (VIP) ---------- */
[["en", "IELTS"], ["zh", "HSK"], ["tc", "TOEIC"], ["tp", "TOPIK"]].forEach(function (t) {
  check("E-mine-" + t[0] + " VIP go('mine') khong throw, #app co Ho so",
    (function () {
      ev("state.track='" + t[0] + "';");
      const r = ev("try{go('mine');'ok:'+curTab}catch(e){'ERR:'+e.message}");
      return String(r).indexOf("ok:mine") === 0 && /Hồ sơ/.test(appText());
    })());
});
check("E-khong-jsdomError-cuoi", jsErrs.length === 0, jsErrs.join(" | "));

console.log("TONG " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
