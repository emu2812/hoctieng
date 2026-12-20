/* Test jsdom P0 (28/10/2026): sap xep lai noi dung IELTS — nhan/thu tu/cong.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_p0_sap_xep.js
   Chi doi nhan / thu tu / cong: tien trinh theo chi so mang phai giu nguyen. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

let fails = 0, total = 0;
function check(name, ok) { total++; if (!ok) { fails++; console.log("FAIL:", name); } else { console.log("PASS:", name); } }

async function main() {
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  const doc = w.document;
  const app = () => doc.querySelector("#app");
  try { const lg = doc.querySelector("#landGuest"); if (lg) lg.click(); const le = doc.querySelector("#landEn"); if (le) le.click(); } catch (e) {}

  /* ---- P0-1: nhan Academic / General Training cho bai Viet ---- */
  const C = w.__TEST_CONTENT;
  const trackCnt = (t) => C.writing.filter((x) => x.track === t).length;
  check("P0-1 track: A=43, AG=58, G=21, N=24 (tong 146) (SUA 31/10 dot expand16: N 8 + 10 bai Viet Band 0; SUA 31/10 dot expand18: +13 A +17 AG +6 G +6 N)", trackCnt("A") === 43 && trackCnt("AG") === 58 && trackCnt("G") === 21 && trackCnt("N") === 24);
  check("P0-1 3 thu gan nham Task 1 nay ve G (#67/#70/#74)", C.writing[67].track === "G" && C.writing[70].track === "G" && C.writing[74].track === "G");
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
  check("P0-4 cong 2,0: tong 91, tinh cong 88 (SUA 31/10 dot expand15: +3 bai Doc Band 2,0; SUA 31/10 dot expand18: +13 buoc Band 2,0: 5 Nghe dai + 5 Viet + 3 Noi)", w.eval("rbChSteps('Band 2,0').length") === 91 && w.eval("rbGateSteps('Band 2,0').length") === 88);
  /* SUA 28/10 (dot trung): buoc 1139 -> 1127 (-12 Noi Roleplay); cong 1122 -> 1108 (-12 Roleplay -2 familiar Part 2). */
  /* SUA 29/10 (spec 4): tong buoc 1127 -> 1139, tong tinh cong 1108 -> 1120 (+12 bo moi). */
  check("P0-4 tong buoc 1518, tong tinh cong 1499 (SUA 31/10 dot expand15: +18 bai Doc; SUA 31/10 dot expand18: +112 buoc; SUA 31/10 dot expand19: +5 buoc Noi 7,5+; SUA 02/11 dot 14: +24 buoc Band 5,0)", w.eval("[\"Band 2,0\",\"Band 2,5\",\"Band 3,0\",\"Band 3,5\",\"Band 4,0\",\"Band 4,5\",\"Band 5,0\",\"Band 5,5\",\"Band 6,0\",\"Band 6,5\",\"Band 7,0\",\"Band 7,5+\"].reduce((a,b) => a + rbChSteps(b).length, 0)") === 1518
    && w.eval("[\"Band 2,0\",\"Band 2,5\",\"Band 3,0\",\"Band 3,5\",\"Band 4,0\",\"Band 4,5\",\"Band 5,0\",\"Band 5,5\",\"Band 6,0\",\"Band 6,5\",\"Band 7,0\",\"Band 7,5+\"].reduce((a,b) => a + rbGateSteps(b).length, 0)") === 1499);

  /* ---- P0-5: Task 1 theo tang dang + Task 2 kho len 5,5 ---- */
  check("P0-5 #63/#66 ve Band 5,5", C.writing[63].band === "Band 5,5" && C.writing[66].band === "Band 5,5");
  const w70 = w.eval("rbChSteps('Band 7,0').filter((s) => s.type === 'Viết').map((s) => __TEST_CONTENT.writing[s.lesson.idx].wtype)");
  /* ROADMAP (28/10/2026): ban do #5 doi ve 5,5 nen 7,0 chi con 2 ban do trong khoi
     tang — thu tu tang (don -> quy trinh -> ban do -> hon hop) van giu. */
  check("P0-5 Task 1 7,0: don -> quy trinh -> ban do -> hon hop (ROADMAP: 2 ban do)", JSON.stringify(w70.slice(0, 10)) === JSON.stringify(["Biểu đồ đường", "Bảng số liệu", "Biểu đồ cột", "Quy trình", "Quy trình", "Quy trình", "Bản đồ", "Bản đồ", "Biểu đồ hỗn hợp", "Ý kiến"]));

  /* ---- P0-6: ten bo tu + san tai 5,0 ---- */
  const bandCnt = (b) => C.vocab.filter((s) => s.band === b).length;
  /* SUA 29/10 (spec 4): san tai 4,5=10->12, 5,0=16->21, 5,5=16->21 (+12 bo moi). */
  check("P0-6 san tai: 4,5=12, 5,0=46, 5,5=26 (SUA 30/10: moi band +5 bo; SUA 02/11 dot 14: 5,0 +20 bo)", bandCnt("Band 4,5") === 12 && bandCnt("Band 5,0") === 46 && bandCnt("Band 5,5") === 26);
  check("P0-6 khong con (band, topic) trung", w.eval("(function () { const seen = {}; let d = 0; __TEST_CONTENT.vocab.forEach((s) => { const k = s.band + '||' + s.topic; if (seen[k]) d++; seen[k] = 1; }); return d; })()") === 0);
  check("P0-6 mau ten chu de con", C.vocab[6].topic === "Xã hội và văn hóa — pháp luật và tội phạm" && C.vocab[25].topic === "Số và thời gian — số đếm và thời gian" && C.vocab[7].topic === "Khoa học — nghiên cứu và phát hiện");

  /* ---- P0-7: drills + go cau ---- */
  check("P0-7 drills (SUA 30/10: 5,0=10, 5,5=4, 3,0=11 — 5,5 nay da co drills)", C.writingDrills.filter((d) => d.band === "Band 5,0").length === 10 && C.writingDrills.filter((d) => d.band === "Band 3,0").length === 11 && C.writingDrills.filter((d) => d.band === "Band 5,5").length === 4);
  check("P0-7 typing chBand + level khong doi", C.typing[122].chBand === "Band 2,0" && C.typing[122].level === "Band 5,5" && C.typing[50].chBand === "Band 4,0");
  check("P0-7 chuong 2,0 co 3 bo go cau co ban, 5,5 chi con 6 bo Task", w.eval("rbChSteps('Band 2,0').filter((s) => s.type === 'Gõ câu').length") === 9 && w.eval("rbChSteps('Band 5,5').filter((s) => s.type === 'Gõ câu').length") === 6);

  /* ---- P0-8: mach phat am ---- */
  check("P0-8 12 buoc phat am, moi chuong 1 buoc", w.eval("[\"Band 2,0\",\"Band 2,5\",\"Band 3,0\",\"Band 3,5\",\"Band 4,0\",\"Band 4,5\",\"Band 5,0\",\"Band 5,5\",\"Band 6,0\",\"Band 6,5\",\"Band 7,0\",\"Band 7,5+\"].every((b) => rbChSteps(b).filter((s) => s.type === 'Phát âm').length === 1)"));
  check("P0-8 chu de theo thu tu trong am -> ngu dieu -> noi am", w.eval("RB_PRON_TOPICS.map((t) => t.title).join('|')").indexOf("Trọng âm từ") < w.eval("RB_PRON_TOPICS.map((t) => t.title).join('|')").indexOf("Nối âm"));

  /* ---- P0-9: render — practice, roadmap, pron lesson, mock hub ---- */
  w.eval("go('practice')");
  let h = app().innerHTML;
  check("P0-9 practice: nhom Viet theo track + loc (SUA 31/10 dot expand18: Academic 30->43, General Training 15->21)", /Academic: 43/.test(h) && /General Training: 21/.test(h) && (h.match(/data-writefilter=/g) || []).length === 5 && (h.match(/data-writegrp=/g) || []).length === 4);
  check("P0-9 practice: 3 tang danh gia + thi co huong dan", /3 tầng đánh giá/.test(h) && /lần đầu mỗi mốc là dạng có hướng dẫn/.test(h));
  w.eval("go('roadmap')");
  h = app().innerHTML;
  /* ROADMAP-N7 (28/10/2026): chu gate nay phan biet ca 2 loai khong tinh cong. */
  check("P0-9 roadmap: chip ghi 0/93 buoc tinh cong, doan van khong lap lai con so (SUA 31/10 dot UI-FIX diem 4: mot con so moi chuong; van phan loai lam quen + on xen ke)", /0\/93 bước tính cổng/.test(h) && !/Hiện xong 0\/93 bước tính cổng/.test(h) && /1 bước làm quen và 1 bước ôn xen kẽ không tính cổng/.test(h));
  w.eval("openLesson({type:'skillPronTopic', band:'Band 2,0', title:'Phát âm — Trọng âm từ'})");
  h = app().innerHTML;
  check("P0-8 pron lesson: ly thuyet + nut Nghe", /REcord/.test(h) && /data-pronsay/.test(h));
  const st = doc.querySelector("#pronTopicStart"); if (st) st.click();
  const clickOpt = (txt) => { const b = [...doc.querySelectorAll("#app button")].find((x) => (x.textContent || "").trim() === txt); if (b) { b.click(); return true; } return false; };
  clickOpt("Âm đầu: REcord");
  [...doc.querySelectorAll("#app button")].filter((x) => /Tiếp|Câu tiếp/.test(x.textContent || "")).forEach((b) => { try { b.click(); } catch (e) {} });
  clickOpt("Âm sau: preSENT");
  [...doc.querySelectorAll("#app button")].filter((x) => /Tiếp|Câu tiếp|Hoàn thành/.test(x.textContent || "")).forEach((b) => { try { b.click(); } catch (e) {} });
  check("P0-8 pron quiz xong ghi doneKey", w.eval("!!(state.skillDone && state.skillDone['pronTopic:Band 2,0'])") === true);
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
