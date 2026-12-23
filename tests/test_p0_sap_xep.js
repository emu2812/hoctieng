/* Test jsdom P0 (28/10/2026): sap xep lai noi dung IELTS — nhan/thu tu/cong.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_p0_sap_xep.js
   Chi doi nhan / thu tu / cong: tien trinh theo chi so mang phai giu nguyen. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
// SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

let fails = 0, total = 0;
function check(name, ok) { total++; if (!ok) { fails++; console.log("FAIL:", name); } else { console.log("PASS:", name); } }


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

async function main() {
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  const doc = w.document;
  const app = () => doc.querySelector("#app");
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}

  /* ---- P0-1: nhan Academic / General Training cho bai Viet ---- */
  const C = w.__TEST_CONTENT;
  const trackCnt = (t) => C.writing.filter((x) => x.track === t).length;
  check("P0-1 track: A=57, AG=63, G=25, N=24 (tong 169) (SUA 19/12 v308: A 52->57, AG 58->63, tong 159->169 do Dot A them 5 bai Viet Task 1 + 5 bai Viet Task 2; SUA 07/12 v286: A 51->52, tong 158->159 do 4b them 1 bai Viet Academic; SUA 04/12 v279: +4 thu Task 1 GT, G 21->25; SUA 28/11 v266 E15: +8 Task 1 Academic, A 43->51; SUA 31/10 dot expand16: N 8 + 10 bai Viet Band 0; SUA 31/10 dot expand18: +13 A +17 AG +6 G +6 N)", trackCnt("A") === 57 && trackCnt("AG") === 63 && trackCnt("G") === 25 && trackCnt("N") === 24);
  check("P0-1 3 thu gan nham Task 1 nay ve G (#68/#71/#75) (SUA 07/12 v286: #67/#70/#74 -> #68/#71/#75 do 4b chen 1 bai Viet truoc do)", C.writing[68].track === "G" && C.writing[71].track === "G" && C.writing[75].track === "G");
  check("P0-1 tieu de co hau to track", C.writing[0].title.indexOf("· Academic") >= 0 && C.writing[24].title.indexOf("· General Training") >= 0);
  check("P0-1 mock Task 1 khong lay thu (track G)", w.eval("buildMockRun('4.5').write.t1.track") !== "G");

  /* ---- P0-2: tram ngu phap lap -> on + nang cao ---- */
  check("P0-2 43 tram co hau to on + nang cao", C.grammar.filter((g) => g.name.indexOf("ôn + nâng cao:") >= 0).length === 43);
  check("P0-2 mau: so sanh nhat + qua khu don thut lui thanh on lai", C.grammar[72].name.indexOf("so sánh nhất") >= 0 && C.grammar[82].name.indexOf("ôn lại quá khứ đơn") >= 0);
  check("P0-2 tram dau moi chuoi giu nguyen ten", C.grammar[67].name === "So sánh hơn với -er và more" && C.grammar[70].name === "Quá khứ đơn với -ed — việc đã xong");

  /* ---- P0-3: thu tu dang Doc trong chuong ---- */
  const readRanks = (band) => w.eval("rbChSteps('" + band + "').filter((s) => s.type === 'Đọc').map((s) => { const r = __TEST_CONTENT.reading[s.lesson.idx]; const ts = (r.questions || []).map((q) => q.type); if (ts.indexOf('TFNG') >= 0 || ts.indexOf('TF') >= 0) return 0; if (ts.indexOf('MATCH') >= 0 || ts.indexOf('MINFO') >= 0) return 1; if (ts.indexOf('SC') >= 0) return 2; return 3; })");
  const r20 = readRanks("Band 2,0");
  check("P0-3 Doc 2,0: TFNG/TF truoc, MC sau (rank khong giam)", r20[0] === 0 && r20.every((v, i) => i === 0 || v >= r20[i - 1]));
  /* SUA 28/10 (dot trung T-V9): bai Doc 2,0 dau tien doi tu "Mai's Day at School" sang "My Family" — #24 nay co TFNG (2 cau MC chuyen sang) nen rank 0 va dung truoc theo thu tu noi dung goc; quy tac TFNG truoc (check tren) van giu. */
  check("P0-3 Doc 2,0: bai TFNG len dau", w.eval("__TEST_CONTENT.reading[rbChSteps('Band 2,0').filter((s) => s.type === 'Đọc')[0].lesson.idx].title") === "My Family");

  /* ---- P0-4: Part 3 lam quen + cong 80% ---- */
  /* SUA 28/10 (dot trung T-V6): them 2 bai Part 2 (81, 85) lam quen — Part 2 chinh thuc tu 3,0; 2,0 co 2 buoc familiar (81 + 82). */
  check("P0-4 5 bai Part 3 + 2 bai Part 2 band thap la familiar", [81, 82, 85, 86, 90, 94, 98].every((i) => !!w.eval("RB_SPEAK_FAMILIAR[" + i + "]")) && w.eval("rbChSteps('Band 2,0').filter((s) => s.familiar).length") === 2);
  /* ROADMAP-N7 (28/10/2026): buoc on xen ke vao tong nhung khong vao cong:
     2,0: 74 -> 75 tong, cong van 73; tong 1134 -> 1139, cong 1129 -> 1122. */
  /* SUA 28/10 (dot trung T-V6): cong 2,0: 73 -> 72 (them familiar Part 2 idx81, loai khoi cong). */
  check("P0-4 cong 2,0: tong 111, tinh cong 108 (SUA 19/12 v308: 95/92 -> 111/108 do Dot A mo rong Band 2,0; SUA 04/12 v281: 94/91->95/92 do +1 bo so dem v280; SUA 29/11 v267 (TRIAGE-A): S7 doi gram2 'Toi ten la...' tu ch1 xuong Band 2,0: 93->94, cong 90->91; SUA 29/11 v266: tong 92->93, cong 89->90; SUA 31/10 dot expand15: +3 bai Doc Band 2,0; SUA 31/10 dot expand18: +13 buoc Band 2,0: 5 Nghe dai + 5 Viet + 3 Noi; SUA 15/11 v193: +1 tram ngu phap 2,0)", w.eval("rbChSteps('Band 2,0').length") === 111 && w.eval("rbGateSteps('Band 2,0').length") === 108);
  /* SUA 28/10 (dot trung): buoc 1139 -> 1127 (-12 Noi Roleplay); cong 1122 -> 1108 (-12 Roleplay -2 familiar Part 2). */
  /* SUA 29/10 (spec 4): tong buoc 1127 -> 1139, tong tinh cong 1108 -> 1120 (+12 bo moi). */
  check("P0-4 tong buoc 1805, tong tinh cong 1785 (SUA 23/12 v315 F5b: 1803/1783 -> 1805/1785 do +2 buoc gram gramOld:153/154 chuyen tu Band 8,5 xuong Band 6,5 (nam trong 12 band cu); SUA 19/12 v308: 1652/1632 -> 1803/1783 do Dot A mo rong Band 2,0/3,0/4,0/5,5; SUA 15/12 v303 L-09/L-10: 1651->1652 do +1 buoc on xen ke (reviewMid) o Band 7,0 — vao tong nhung KHONG vao cong (rbGateSteps loai review), cong giu 1632; SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), 1648/1629->1651/1632; SUA 07/12 v286: 1647/1628 -> 1648/1629 do 4b them 1 buoc; SUA 05/12 v284: 1624/1605->1635/1616 do +11 buoc/+11 cong; SUA 05/12 v282: 1614/1595->1624/1605 do +10 bo Nghe dai §6.8; SUA 04/12 v281: 1613/1594->1614/1595 do +1 bo so dem v280; SUA 04/12 v279: +4 thu Task 1 GT, 1609/1590 -> 1613/1594; SUA 29/11 v268 V5: +1 buoc/+1 cong moi chuong 6,5 va 7,0; SUA 29/11 v267 (TRIAGE-A): S7 doi gram2 'Toi ten la...' tu ch1 xuong Band 2,0: 1606/1587 -> 1607/1588; SUA 29/11 v266: +41 buoc/+41 cong, 1565/1546 -> 1606/1587; SUA 28/11 v265: +6 buoc/+6 cong labelling; SUA 31/10 dot expand15: +18 bai Doc; SUA 31/10 dot expand18: +112 buoc; SUA 31/10 dot expand19: +5 buoc Noi 7,5+; SUA 02/11 dot 14: +24 buoc Band 5,0; SUA 15/11 v193: +23 tram ngu phap EN; SUA 16/11 v203: +14 muc EN trang trong/than mat; SUA v213 17/11: +1 muc ngu phap EN moi o Band 5,0, EN grammar 148->149; SUA v213: 1555/1536 -> 1556/1537); SUA 06/12 v285: +12 buoc/+12 cong van hoa v285-012", w.eval("[\"Band 2,0\",\"Band 2,5\",\"Band 3,0\",\"Band 3,5\",\"Band 4,0\",\"Band 4,5\",\"Band 5,0\",\"Band 5,5\",\"Band 6,0\",\"Band 6,5\",\"Band 7,0\",\"Band 7,5+\"].reduce((a,b) => a + rbChSteps(b).length, 0)") === 1805
    && w.eval("[\"Band 2,0\",\"Band 2,5\",\"Band 3,0\",\"Band 3,5\",\"Band 4,0\",\"Band 4,5\",\"Band 5,0\",\"Band 5,5\",\"Band 6,0\",\"Band 6,5\",\"Band 7,0\",\"Band 7,5+\"].reduce((a,b) => a + rbGateSteps(b).length, 0)") === 1785);

  /* ---- P0-5: Task 1 theo tang dang + Task 2 kho len 5,5 ---- */
  check("P0-5 #63/#66 ve Band 5,5", C.writing[63].band === "Band 5,5" && C.writing[66].band === "Band 5,5");
  const w70 = w.eval("rbChSteps('Band 7,0').filter((s) => s.type === 'Viết').map((s) => __TEST_CONTENT.writing[s.lesson.idx].wtype)");
  /* ROADMAP (28/10/2026): ban do #5 doi ve 5,5 nen 7,0 chi con 2 ban do trong khoi
     tang — thu tu tang (don -> quy trinh -> ban do -> hon hop) van giu. */
  check("P0-5 Task 1 7,0: 10 buoc Viet dau theo tang dan don -> quy trinh -> ban do (SUA 16/12 v303 P0-5 (A): parent chot khoi phuc dung thu tu v302 — sap on dinh buoc Viet theo chi so goc trong tung nua o rbClusterChSteps0910, gom cum ky nang khac giu nguyen, doneKey khong doi; SUA 15/12 v303 L-09/L-10: 3 ban do len dau do trung chu de chum 1 — DA SUA; SUA 28/11 v266 E15: pie 2->6, map 4->8)", JSON.stringify(w70.slice(0, 10)) === JSON.stringify(["Biểu đồ đường", "Bảng số liệu", "Biểu đồ cột", "Biểu đồ tròn", "Quy trình", "Quy trình", "Quy trình", "Bản đồ", "Bản đồ", "Bản đồ"]));

  /* ---- P0-5b: B7-LONG-1 (SUA 20/12 v310, quyet Linh 22:22 20/12): 1-2 bai Nghe dai ve nua dau Band 7,0.
     Pin 1: tong 280; dung 2 bai Nghe dai o nua dau (mid_index = RB_CH_MID_INDEX['Band 7,0'] = 140) la {144,145};
     14 bai con lai o nua hai. Pin 2: thu tu 14 bai nua hai theo RUNTIME THAT (vm, khong mo phong).
     LUY Y: runtime that: listenLong:145 o vi tri 10, listenLong:144 o vi tri 77 — 145 TRUOC 144
     (mo phong GĐ1 cluster_b70.py du doan nguoc 144->9, 145->66 va thu tu nua hai khac
     [155,6,58,59,123,124,5,57,121,122,70,137,160,163] — mo phong SAI so voi may gom chum that;
     pin 1b so theo TAP (sap xep truoc khi so), pin 2 theo thu tu runtime that; khong ghim vi tri tuyet doi.) */
  {
    const steps70 = w.eval("rbChSteps('Band 7,0')");
    const mid70 = w.eval("RB_CH_MID_INDEX['Band 7,0']");
    const longs70 = steps70.map((s, i) => ({ s, i })).filter((x) => x.s.type === "Nghe dài");
    const first70 = longs70.filter((x) => x.i < mid70).map((x) => x.s.doneKey).sort();
    const second70 = longs70.filter((x) => x.i >= mid70).map((x) => x.s.doneKey);
    check("P0-5b B7-LONG-1 pin 1a (SUA 20/12 v310): chuong Band 7,0 van 280 buoc, mid_index 140",
      steps70.length === 280 && mid70 === 140, "total=" + steps70.length + " mid=" + mid70);
    check("P0-5b B7-LONG-1 pin 1b (SUA 20/12 v310): dung 2 bai Nghe dai o nua dau, ca 2 la Section 1 (144, 145)",
      first70.length === 2 && JSON.stringify(first70) === JSON.stringify(["listenLong:144", "listenLong:145"]),
      "firstHalf=" + JSON.stringify(first70));
    check("P0-5b B7-LONG-1 pin 1c (SUA 20/12 v310): 14 bai Nghe dai con lai van o nua 2",
      longs70.filter((x) => x.i >= mid70).length === 14, "secondHalfN=" + longs70.filter((x) => x.i >= mid70).length);
    check("P0-5b B7-LONG-1 pin 2 (SUA 20/12 v310): 14 bai dai con lai giu dung thu tu cuoi theo runtime that (155 dich vi tri so baseline)",
      JSON.stringify(second70) === JSON.stringify(["listenLong:5", "listenLong:6", "listenLong:58", "listenLong:123", "listenLong:160", "listenLong:155", "listenLong:57", "listenLong:121", "listenLong:122", "listenLong:59", "listenLong:70", "listenLong:124", "listenLong:137", "listenLong:163"]),
      "secondHalf=" + JSON.stringify(second70));
  }

  /* ---- P0-6: ten bo tu + san tai 5,0 ---- */
  const bandCnt = (b) => C.vocab.filter((s) => s.band === b).length;
  /* SUA 29/10 (spec 4): san tai 4,5=10->12, 5,0=16->21, 5,5=16->21 (+12 bo moi). */
  check("P0-6 san tai: 4,5=12, 5,0=46, 5,5=88 (SUA 19/12 v308: 5,5: 26 -> 88 do Dot A them 62 bo tu vung CEFR-J o Band 5,5 (kho EN 423 -> 574 bo); SUA 30/10: moi band +5 bo; SUA 02/11 dot 14: 5,0 +20 bo)", bandCnt("Band 4,5") === 12 && bandCnt("Band 5,0") === 46 && bandCnt("Band 5,5") === 88);
  check("P0-6 khong con (band, topic) trung", w.eval("(function () { const seen = {}; let d = 0; __TEST_CONTENT.vocab.forEach((s) => { const k = s.band + '||' + s.topic; if (seen[k]) d++; seen[k] = 1; }); return d; })()") === 0);
  check("P0-6 mau ten chu de con", C.vocab[6].topic === "Xã hội và văn hóa — pháp luật và tội phạm" && C.vocab[25].topic === "Số và thời gian — số đếm và thời gian" && C.vocab[7].topic === "Khoa học — nghiên cứu và phát hiện");

  /* ---- P0-7: drills + go cau ---- */
  check("P0-7 drills (SUA 30/10: 5,0=10, 5,5=4, 3,0=11 — 5,5 nay da co drills)", C.writingDrills.filter((d) => d.band === "Band 5,0").length === 10 && C.writingDrills.filter((d) => d.band === "Band 3,0").length === 11 && C.writingDrills.filter((d) => d.band === "Band 5,5").length === 4);
  check("P0-7 typing chBand + level khong doi (SUA 07/12 v286: typing[122].level 'Band 5,5' -> 'Band 2,0' — check cu ghi sai, level that la chBand; 11 the doi level 5,5->chBand o buoc 4b)", C.typing[122].chBand === "Band 2,0" && C.typing[122].level === "Band 2,0" && C.typing[50].chBand === "Band 4,0");
  check("P0-7 chuong 2,0 co 3 bo go cau co ban, 5,5 chi con 6 bo Task", w.eval("rbChSteps('Band 2,0').filter((s) => s.type === 'Gõ câu').length") === 9 && w.eval("rbChSteps('Band 5,5').filter((s) => s.type === 'Gõ câu').length") === 6);

  /* ---- P0-8: mach phat am ---- */
  check("P0-8 12 buoc phat am, moi chuong 1 buoc", w.eval("[\"Band 2,0\",\"Band 2,5\",\"Band 3,0\",\"Band 3,5\",\"Band 4,0\",\"Band 4,5\",\"Band 5,0\",\"Band 5,5\",\"Band 6,0\",\"Band 6,5\",\"Band 7,0\",\"Band 7,5+\"].every((b) => rbChSteps(b).filter((s) => s.type === 'Phát âm').length === 1)"));
  check("P0-8 chu de theo thu tu trong am -> ngu dieu -> noi am", w.eval("RB_PRON_TOPICS.map((t) => t.title).join('|')").indexOf("Trọng âm từ") < w.eval("RB_PRON_TOPICS.map((t) => t.title).join('|')").indexOf("Nối âm"));

  /* ---- P0-9: render — practice, roadmap, pron lesson, mock hub ---- */
  w.eval("go('practice')");
  /* SUA 13/12 v300 N4: nhom Viet + muc kiem tra/thi o cum bi park luc mo tab — mo het cum truoc roi moi doc HTML (v304 S2: G6 da bo). */
  ["G1", "G2", "G3", "G4", "G5"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
  let h = app().innerHTML;
  check("P0-9 practice: nhom Viet theo track + loc (v304 S2: s2ShortenSkillSummary rut gon tieu de chinh — bo ngoac dem '(Academic: 52 · …)' khoi summary #practiceGrpWrite; so lieu van day du o tieu de 4 nhom con + skillCounts: Academic 57, Task 2 63, General Training 25, Nen tang 24, tong 169 + 94 luyen viet; SUA 19/12 v308: Academic 52->57, Task 2 58->63 do Dot A; SUA 07/12 v286: Academic 51->52 do 4b them 1 bai Viet Academic; SUA 04/12 v279: General Training 21->25; SUA 28/11 v266 E15: Academic 43->51; SUA 31/10 dot expand18: Academic 30->43, General Training 15->21)", /Viết — 169 bài \+ 94 bài luyện viết …/.test(h) && /Task 1 — Academic · 57 bài/.test(h) && /Thư và email — General Training · 25 bài/.test(h) && (h.match(/data-writefilter=/g) || []).length === 5 && (h.match(/data-writegrp=/g) || []).length === 4);
  check("P0-9 practice: 3 kieu kiem tra + thi co huong dan (SUA v213 17/11: '3 tầng đánh giá' -> '3 kiểu kiểm tra', bo thuat ngu 'tầng')", /3 kiểu kiểm tra/.test(h) && /lần đầu mỗi mốc là dạng có hướng dẫn/.test(h));
  w.eval("go('roadmap')");
  openAllLazy(w, "en"); /* v170 N3: than chuong Band 2,5 nap luoi */
  h = app().innerHTML;
  /* ROADMAP-N7 (28/10/2026): chu gate nay phan biet ca 2 loai khong tinh cong. */
  check("P0-9 roadmap: dong cong ghi da xong 0/96 buoc hoc, can 77 buoc (= 80%, chuan noi bo), phan loai lam quen + on xen ke, khong con cum 'buoc tinh cong' (v170: dong cong viet lai; SUA 31/10 dot UI-FIX diem 4: mot con so moi chuong; SUA 15/11 v193: cong 2,5: 93 -> 94; SUA 28/11 v265: cong 2,5: 94 -> 95, can 76 khong doi vi ceil(95*0,8)=76; SUA 29/11 v266: cong 2,5: 95 -> 96, can 77 vi ceil(96*0,8)=77)", /đã xong 0\/96 bước học, cần 77 bước \(= 80%, chuẩn nội bộ của web\)/.test(h) && !/bước tính cổng/.test(h) && /1 bước làm quen và 1 bước ôn xen kẽ không tính vào cổng/.test(h));
  w.eval("openLesson({type:'skillPronTopic', band:'Band 2,0', title:'Phát âm — Trọng âm từ'})");
  h = app().innerHTML;
  check("P0-8 pron lesson: ly thuyet + nut Nghe", /REcord/.test(h) && /data-pronsay/.test(h));
  /* SUA 11/12 v294: quiz chu pron-topic da bo: vong noi-cham nghe phan biet -> doc 3 cau -> noi tu do -> doneKey. */
  const st = doc.querySelector("#pronTopicSpeak"); if (st) st.click();
  const ptStart = doc.querySelector("#ptStart"); if (ptStart) ptStart.click();
  const clickOpt = (txt) => { const b = [...doc.querySelectorAll("#app button")].find((x) => (x.textContent || "").trim() === txt); if (b) { b.click(); return true; } return false; };
  clickOpt("Âm đầu: REcord");
  for (let i = 0; i < 10; i++) { const nx = [...doc.querySelectorAll("#app button")].find((x) => /Sang vòng|Câu tiếp|đã nói xong|Hoàn thành/.test(x.textContent || "")); if (!nx) break; nx.click(); }
  check("P0-8 pron vong noi-cham xong ghi doneKey", w.eval("!!(state.skillDone && state.skillDone['pronTopic:Band 2,0'])") === true);
  w.eval("state.mockGuidedDone = {}; mockRun = null; openLesson({type:'mockTest', milestone:'4.5'})");
  h = app().innerHTML;
  check("P0-9 mock hub lan dau: thi co huong dan, khong bam gio", /Bắt đầu thi có hướng dẫn/.test(h) && /không bấm giờ/.test(h));
  const mkStart = doc.querySelector("#mkStart"); if (mkStart) mkStart.click();
  h = app().innerHTML;
  check("P0-9 mock guided stage Nghe: khong dong ho, co hop huong dan, du cau", w.eval("mockRun.stage") === "listen" && !doc.querySelector("#examClock") && /Thi có hướng dẫn/.test(h) && doc.querySelectorAll(".exam-q").length === w.eval("mockRun.listen.groups[0].questions.length"));
  w.eval("state.mockGuidedDone = {'4.5': true}; mockRun = null; openLesson({type:'mockTest', milestone:'4.5'})");
  h = app().innerHTML;
  check("P0-9 mock hub lan sau: thi bam gio", /Bắt đầu thi thử/.test(h) && /đồng hồ 30 phút/.test(h) && !/Bắt đầu thi có hướng dẫn/.test(h));

  console.log("TOTAL " + total + " PASS " + (total - fails) + " FAIL " + fails);
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.error("ERROR", e); process.exit(2); });
