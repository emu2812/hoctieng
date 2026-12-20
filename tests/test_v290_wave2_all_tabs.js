// test_v290_wave2_all_tabs.js — pin v290 W2 soat rong (mau dai dien; chuyen tu scratch-v290/probe_w2_all_tabs.js, 10/12/2026).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v290_wave2_all_tabs.js [guest|vip]
/* probe_w2_all_tabs.js — v290 W2 phan (2) SOAT RONG (Linh 06:57 10/12: du 100% + dung 100%).
 * Bao phu HET to hop, khong lay mau: 5 track (en/zh/tc/tp/t5) x 9 tab
 * (home/roadmap/mypath/practice/review/native/games/mine/guide) x 3 trang thai
 * (khach / da dang nhap / VIP) = 135 to hop, mo bang go(tab) (dung duong nguoi dung bam).
 * Moi to hop: go() khong throw; #app co noi dung that (>100 ky tu); khong co chu
 * "undefined"/"NaN"/"[object Object]" (dau hieu esc() tren gia tri thieu); khong jsdomError moi.
 * Sau do bam MOI nut co id trong #app (nut chinh cua view): bam dong bo khong throw,
 * khong jsdomError moi. Lay lai danh sach nut sau moi lan bam (nut co the doi sau render).
 * Nut nao throw = nut chet (S0/S1). Nut co o lan render dau ma khong bam duoc (do nut khac
 * doi view) thi ghi INFO de so tay, khong tinh FAIL (vd nut "Xem lai trang gioi thieu"
 * mo trang intro — dung hanh vi, probe reset introForced=false roi ve lai tab).
 * Them khang dinh rieng cho Ho so t5 (phan 1): #mineLevel khong co TOPIK/TOEIC/HSK;
 * #skillMastery khong co TOPIK; cay micro-skill hien cau trung thuc "chua co cay ky nang nho";
 * #mineGrpSources khong co TOPIK; #mineLevel hien kiem tra cuoi tuan da seed (8/10).
 * Trang thai VIP duoc seed them tien trinh that (de luyen nhanh khong rong) — cac nhanh
 * co du lieu cua Ho so (moc thi thu, kiem tra cuoi tuan t5, the da thuoc...) cung duoc chay.
 * Chay theo tung trang thai (moi tien trinh rieng, tranh OOM jsdom):
 *   NODE_PATH=... node --max-old-space-size=4096 scratch-v290/probe_w2_all_tabs.js guest
 *   ... signed | vip   (khong doi so = chay ca 3)
 */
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

let pass = 0, fail = 0;
const failures = [];
const infos = [];
function check(name, ok, extra) {
  if (ok) { pass++; }
  else { fail++; failures.push(name + (extra !== undefined ? " — " + String(extra).slice(0, 400) : "")); console.log("FAIL " + name + (extra !== undefined ? " — " + String(extra).slice(0, 400) : "")); }
}
const vc = new VirtualConsole();
const jsErrs = [];
vc.on("jsdomError", (e) => jsErrs.push(String(e && e.stack || e).slice(0, 400)));
/* Loi jsdom, khong phai loi web: trinh duyet that co scrollTo; jsdom thi khong implement. */
function realErrs(arr) { return arr.filter(function (e) { return e.indexOf("Not implemented: Window's scrollTo") < 0; }); }
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window;
const doc = w.document;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.Audio = function () { this.play = function () {}; this.pause = function () {}; };
let loadErr = null;
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + g71Src + "\n" + picSrc + "\n" + inlines.join("\n"));
} catch (e) { loadErr = e; }
check("A0 nap source khong loi", !loadErr, loadErr && loadErr.stack);
const ev = (s) => { try { return w.eval(s); } catch (e) { return "ERR:" + String(e && e.message).slice(0, 200); } };
const q = (sel) => doc.querySelector(sel);
const appText = () => { const a = q("#app"); return a ? a.textContent : ""; };

const TRACKS = ["en", "zh", "tc", "tp", "t5"];
const TABS = ["home", "roadmap", "mypath", "practice", "review", "native", "games", "mine", "guide"];
const TABS_BY_TRACK = { en: TABS, t5: TABS, zh: ["home", "roadmap", "practice", "mine"], tc: ["home", "roadmap", "practice", "mine"], tp: ["home", "roadmap", "practice", "mine"] };
const ALL_STATES = [
  { name: "guest", user: null, vip: false, status: "guest" },
  { name: "signed", user: { email: "linh@test.vn", id: "u1" }, vip: false, status: "signed" },
  { name: "vip", user: { email: "linh@test.vn", id: "u1" }, vip: true, status: "signed" },
];
const onlyArg = process.argv[2] || "";
/* v290 W2 test suite — LAY MAU dai dien (khong chay het 135 to hop trong suite):
   trang thai khach + VIP (signed-in da pin o test_v290_wave2_mine_t5.js);
   tab day du 9 tab chi o en/t5, zh/tc/tp chi home/roadmap/practice/mine;
   bam moi nut co id chi o tab mine. Probe goc chay het 135 to hop o scratch-v290/probe_w2_all_tabs.js. */
const STATES = onlyArg ? ALL_STATES.filter(s => s.name === onlyArg) : ALL_STATES.filter(s => s.name !== "signed");
if (!STATES.length) { console.log("trang thai khong biet: " + onlyArg); process.exit(2); }

function setState(st, track) {
  ev("authState.user=" + (st.user ? JSON.stringify(st.user) : "null") + "; authState.status='" + st.status + "'; authState.vip=" + st.vip + "; authState.authLoading=false; landingBypass=true; introForced=false; state.track='" + track + "'; state.trackChosen=true; state.authSkipped=true; curLesson=null; 'ok'");
}
function resetTo(tab) {
  return ev("try{introForced=false; landingBypass=true; curLesson=null; go('" + tab + "');'ok:'+curTab}catch(e){'ERR:'+e.message}");
}

/* Seed tien trinh that cho trang thai VIP (luyen nhanh co du lieu, de chay ca nhanh co du lieu). */
function seedVip() {
  ev("state.xp=120; state.cards={'s24:0':{box:5},'s24:1':{box:5}}; state.hard={'q1':{done:false}}; state.microSkill={'en:read:loc':{ok:3,total:5}}; state.lastTest={band:5.5,date:'2026-12-01',parts:[{name:'Nghe',c:20,n:40,pct:50},{name:'Doc',c:22,n:40,pct:55}]}; state.phaseExams=[{phase:1,date:'2026-12-01',listening:{band:5},reading:{band:5.5},speaking:{band:5,aiScore:null},writing:{band:5,ai:false}}]; state.mockTests=[{milestone:'4.5',date:'2026-12-01',listen:5,read:5,write:5,speak:5,overall:5}]; state.zhChapterTestDone={1:true}; state.zhMockTests=[{hsk:3,date:'2026-12-01',listen:{c:5,n:10},read:{c:6,n:10},write:{n:0},total:{c:11,n:20}}]; state.tcMockTests=[{milestone:'tc-mock-450',at:Date.now(),l:50,nl:100,r:55,nr:100,est:650}]; state.tpMockTests=[{milestone:'tp-mock-II',at:Date.now(),l:40,r:42,est:164,level:'4급'}]; state.t5Done={v0:true,g0:true,x0:true,p0:true}; state.t5FixedKeys={'v0::q1':true}; t5CheckStore()['c0']={score:8,total:10,at:Date.now()}; 'ok'");
  ev("try{var a=tcFlatOrder()[0]; if(a){state.tcDone={}; state.tcDone[a]=true;}}catch(e){} try{var b=tpFlatOrder()[0]; if(b){state.tpDone={}; state.tpDone[b]=true;}}catch(e){} 'ok'");
}

let combos = 0, btnClicks = 0;
for (const st of STATES) {
  for (const track of TRACKS) {
    setState(st, track);
    if (st.name === "vip") seedVip();
    for (const tab of (TABS_BY_TRACK[track] || TABS)) {
      combos++;
      const tag = st.name + "/" + track + "/" + tab;
      jsErrs.length = 0;
      const r = resetTo(tab);
      /* PIN-B3 v304 S1: go('mypath') redirect sang 'roadmap' (sidebar chi con 8 muc, khong con mypath) — chap nhan ok:roadmap cho tab mypath. */
      const expTab = tab === "mypath" ? "roadmap" : tab;
      check(tag + " go() khong throw", String(r).indexOf("ok:" + expTab) === 0, r);
      const txt = appText();
      check(tag + " #app co noi dung", txt.length > 100, "len=" + txt.length);
      check(tag + " khong co 'undefined'/'NaN'/[object Object]", txt.indexOf("undefined") < 0 && txt.indexOf("NaN") < 0 && txt.indexOf("[object Object]") < 0, txt.slice(0, 200));
      check(tag + " khong jsdomError", realErrs(jsErrs).length === 0, realErrs(jsErrs).join(" | "));
      // Khang dinh rieng Ho so t5 (phan 1)
      if (track === "t5" && tab === "mine") {
        const lv = q("#mineLevel"); const lvT = lv ? lv.textContent : "NO_MINELEVEL";
        check("t5/mine #mineLevel khong TOPIK/TOEIC/HSK", /TOPIK|TOEIC|HSK/.test(lvT) === false, lvT.slice(0, 300));
        const sm = q("#skillMastery"); const smT = sm ? sm.textContent : "NO_MASTERY";
        check("t5/mine #skillMastery khong TOPIK", /TOPIK/.test(smT) === false, smT.slice(0, 300));
        const mg = q("#mineGrpMicro"); const mgT = mg ? mg.textContent : "NO_MICRO";
        check("t5/mine cay micro hien cau trung thuc", mgT.indexOf("chưa có cây kỹ năng nhỏ") >= 0, mgT.slice(0, 300));
        const src = q("#mineGrpSources"); const srcT = src ? src.textContent : "NO_SOURCES";
        check("t5/mine #mineGrpSources khong TOPIK", /TOPIK/.test(srcT) === false, srcT.slice(0, 300));
        const ph = q("#minePhase"); const phT = ph ? ph.textContent : "NO_PHASE";
        check("t5/mine #minePhase noi dung lop (khong TOPIK)", /TOPIK/.test(phT) === false, phT.slice(0, 300));
        if (st.name === "vip") check("t5/mine VIP #mineLevel hien kiem tra cuoi tuan da seed", /kiểm tra cuối tuần/i.test(lvT) && /8\/10/.test(lvT), lvT.slice(0, 300));
      }
      // Bam moi nut co id trong #app — lay lai danh sach sau moi lan bam.
      const firstIds = tab === "mine" ? Array.prototype.slice.call(doc.querySelectorAll("#app button[id]")).map(b => b.id) : [];
      const clicked = {};
      let guard = 0;
      while (tab === "mine" && guard++ < 80) {
        const btns = Array.prototype.slice.call(doc.querySelectorAll("#app button[id]")).filter(b => !clicked[b.id]);
        if (!btns.length) break;
        const b = btns[0]; const id = b.id; clicked[id] = true; btnClicks++;
        const btag = tag + " click#" + id;
        const before = jsErrs.length;
        let clickErr = null;
        try { b.dispatchEvent(new w.MouseEvent("click", { bubbles: true })); } catch (e) { clickErr = e; }
        check(btag + " khong throw", !clickErr, clickErr && clickErr.message);
        check(btag + " khong jsdomError moi", realErrs(jsErrs.slice(before)).length === 0, realErrs(jsErrs.slice(before)).join(" | "));
        // Nut co the mo bai hoc / chuyen tab / mo trang intro -> ve lai tab goc.
        const moved = ev("(curTab!=='" + tab + "'||curLesson||(typeof introForced!=='undefined'&&introForced))?'1':'0'");
        if (moved === "1") {
          const rr = resetTo(tab);
          check(btag + " reset ve tab duoc", String(rr).indexOf("ok:" + tab) === 0, rr);
        }
      }
      firstIds.forEach(id => { if (!clicked[id]) infos.push(tag + " nut chua bam duoc (bien mat sau khi bam nut khac): #" + id); });
    }
  }
}

console.log("\nCOMBOS: " + combos + " (track x tab x trang thai " + STATES.map(s => s.name).join(",") + "), BUTTON CLICKS: " + btnClicks);
console.log("TONG " + (pass + fail) + " FAIL " + fail);
if (failures.length) { console.log("\n--- FAILURES (" + failures.length + ") ---"); failures.forEach(f => console.log(" * " + f)); }
if (infos.length) { console.log("\n--- INFO nut chua bam (" + infos.length + ") ---"); infos.forEach(f => console.log(" * " + f)); }
process.exit(fail ? 1 : 0);
