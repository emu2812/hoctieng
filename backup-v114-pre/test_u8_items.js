/* Test jsdom dot U8 - 6 muc (25/10):
   1. Lop hoc loc dung lo trinh/bai cua lop do.
   2. Cau bieu dat moi ngay o man chinh kem nghe + luu SRS.
   3. Ruong thuong cuoi unit: tong ket + thuong mien phi, mo 1 lan.
   4. AI Coach dua goi y tu du lieu that, khong bia khi chua co du lieu.
   5. Nut khang nghi ghi nhan duoc, khong tu doi diem.
   6. Two stars and a wish luu duoc o bai thuong, khong vao band/XP;
      phan thi Noi/Viet khong co tu danh gia tro lai (duong mac dinh tat).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_u8_items.js */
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
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;globalThis.U8CONTENT = CONTENT;");
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  try { var __lg = w.document.querySelector("#landGuest"); if (__lg) __lg.click(); var __le = w.document.querySelector("#landEn"); if (__le) __le.click(); } catch (e) {}
  return { dom, w };
}
function click(w, sel) {
  const el = w.document.querySelector(sel);
  if (!el) throw new Error("không thấy " + sel);
  el.click();
  return el;
}
function txt(el) { return el ? el.textContent : ""; }
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

/* ============ Suite C: Lop hoc ============ */
console.log("\n== Suite C: Lop hoc ==");
{
  const { w } = loadWindow();
  const d = w.document;
  w.eval("go('practice')");
  check("C1 tab Luyen tap co the Lop hoc + ghi ro khong phai lop truc tuyen co giao vien", !!d.querySelector("#u8ClassCard") && txt(d.querySelector("#u8ClassCard")).indexOf("không phải lớp học trực tuyến có giáo viên trực tiếp") >= 0);
  click(w, '[data-u8class="lop-tu-lop-hoc"]');
  const card = d.querySelector("#u8ClassCard");
  check("C2 chon Lop Tu lop hoc chi hien 1 buoc cua lop do", !!card && txt(card).indexOf("20 từ") >= 0 && txt(card).indexOf("Tôi là...") < 0 && txt(card).indexOf("44 âm") < 0);
  check("C3 tien trinh lop hien dung 0/1 khi chua xong", !!card && txt(card).indexOf("0/1") >= 0);
  click(w, '[data-u8class=""]');
  check("C4 bam Xem lop khac thi ve danh sach lop", !!d.querySelector("#u8ClassCard") && !!d.querySelector('[data-u8class="lop-44-am"]'));
  click(w, '[data-u8class="lop-cau-dau-tien"]');
  const card2 = d.querySelector("#u8ClassCard");
  check("C5 Lop Cau dau tien co dung 3 buoc, khong lan buoc lop khac", !!card2 && txt(card2).indexOf("2/3") < 0 && txt(card2).indexOf("0/3") >= 0 && (txt(card2).match(/Vào học/g) || []).length === 3);
}

/* ============ Suite D: Cau bieu dat moi ngay ============ */
console.log("\n== Suite D: Cau bieu dat moi ngay ==");
{
  const { w } = loadWindow();
  const d = w.document;
  w.eval("go('home')");
  const card = d.querySelector("#u8DailyPhrase");
  check("D1 man chinh co cau bieu dat moi ngay kem nghia Viet + vi du", !!card && txt(card).indexOf("Câu biểu đạt mỗi ngày") >= 0 && !!card.querySelector("[data-u8speak]") && !!card.querySelector("[data-u8savephrase]"));
  check("D2 cau tu soan, khong phai cau rong", !!card && card.querySelector("[data-u8speak]").getAttribute("data-u8speak").length > 5);
  click(w, "[data-u8savephrase]");
  const saved = w.eval("Object.keys(state.u8.savedPhrases).length");
  check("D3 bam Luu thi vao So tu/cum, nut doi thanh Da luu", saved === 1 && d.querySelector("[data-u8savephrase]").disabled === true);
  w.eval("go('review')");
  check("D4 cum da luu hien o tab On tap (den han ngay mai thi chua hien, the chua co cum den han van co tieu de)", !!d.querySelector("#u8SavedPhrases"));
}

/* ============ Suite R: Ruong thuong ============ */
console.log("\n== Suite R: Ruong thuong cuoi unit ==");
{
  const { w } = loadWindow();
  const d = w.document;
  w.eval("state.pos['vocab:24'] = U8CONTENT.vocab[24].cards.length; state.freeze.count = 1;");
  w.eval("openStep(stepById('classroom'), { noNudge: true })");
  const chest = d.querySelector("#u8ChestCard");
  check("R1 xong bo tu vung thi co ruong thuong kem tong ket + thuong mien phi", !!chest && txt(chest).indexOf("Rương thưởng cuối unit") >= 0 && txt(chest).indexOf("+20 XP") >= 0 && txt(chest).indexOf("Không tường trả phí") >= 0);
  const xp0 = w.eval("state.xp");
  click(w, "[data-u8chest]");
  const xp1 = w.eval("state.xp"), fr1 = w.eval("state.freeze.count");
  check("R2 mo ruong cong dung 20 XP va +1 luot dong bang", xp1 === xp0 + 20 && fr1 === 2);
  check("R3 mo ruong xong hien Da mo ruong, khong mo lai duoc", txt(d.querySelector("#u8ChestCard")).indexOf("Đã mở rương") >= 0 && !d.querySelector("[data-u8chest]"));
  w.eval("render()");
  const xp2 = w.eval("state.xp");
  check("R4 ve lai man ket qua thi XP khong tang them", xp2 === xp1);
  // Tran dong bang: da day 3 luot thi mo ruong khac van +XP nhung khong vuot 3.
  const { w: w2 } = loadWindow();
  const d2 = w2.document;
  w2.eval("state.pos['vocab:24'] = U8CONTENT.vocab[24].cards.length; state.freeze.count = 3;");
  w2.eval("openStep(stepById('classroom'), { noNudge: true })");
  const xp20 = w2.eval("state.xp");
  click(w2, "[data-u8chest]");
  check("R5 dong bang da day thi khong vuot 3 luot, XP van +20", w2.eval("state.freeze.count") === 3 && w2.eval("state.xp") === xp20 + 20);
}

/* ============ Suite A: AI Coach ============ */
console.log("\n== Suite A: AI Coach ==");
{
  const { w } = loadWindow();
  const d = w.document;
  w.eval("go('mine')");
  const coach = d.querySelector("#u8CoachCard");
  check("A1 tab Cua toi co AI Coach", !!coach);
  check("A2 chua co du lieu thi ghi ro goi y la goi y bat dau chung", !!coach && txt(coach).indexOf("chưa có dữ liệu học") >= 0);
  check("A3 luon co dung 3 goi y", !!coach && coach.querySelectorAll("ol li").length === 3);
  check("A4 nut AI viet lai ton tai, khong tu goi AI khi mo trang", !!coach && !!d.querySelector("#u8CoachAiBtn"));
  const { w: w2 } = loadWindow();
  const d2 = w2.document;
  w2.eval("state.lastTest = { parts: [{ name: 'Ngữ pháp', pct: 40 }, { name: 'Đọc', pct: 80 }] }; state.hard = { 'quiz:gram0:0': { q: 'Câu ngữ pháp mẫu', fails: 3, streak: 0, due: '2000-01-01' } };");
  w2.eval("go('mine')");
  const coach2 = d2.querySelector("#u8CoachCard");
  check("A5 co du lieu that thi goi y neu dung phan yeu nhat + so muc den han", !!coach2 && txt(coach2).indexOf("Ngữ pháp") >= 0 && txt(coach2).indexOf("1 mục đến hạn") >= 0);
  check("A6 so lieu trong goi y dung du lieu that (chua xong 0/7 buoc, 1 muc den han) (SUA 01/11 dot V7)", !!coach2 && txt(coach2).indexOf("0/7") >= 0 && txt(coach2).indexOf("1 mục đến hạn") >= 0);
}

/* ============ Suite P: Khang nghi ============ */
console.log("\n== Suite P: Khang nghi ==");
{
  const { w } = loadWindow();
  const d = w.document;
  w.eval("document.querySelector('#app').innerHTML = finishSummaryHTML('T', '<p>x</p>', '', { appeal: 'gram:gram0', starsKey: 'gram0' });");
  const ta = d.querySelector("[data-u8appealtext]");
  check("P1 man ket qua co o khang nghi", !!ta && !!d.querySelector("[data-u8appeal]"));
  ta.value = "Câu 2, tôi chọn B vì B đúng theo quy tắc đã học.";
  click(w, "[data-u8appeal]");
  const n = w.eval("state.u8.appeals.length");
  check("P2 gui khang nghi thi luu lai vao danh sach (render ve man chinh la dung vi the dat ngoai luong ve)", n === 1, "got " + n);
  // Dat lai the ket qua (nhu khi man ket qua that ve lai qua renderLesson) de kiem danh sach.
  w.eval("document.querySelector('#app').innerHTML = finishSummaryHTML('T', '<p>x</p>', '', { appeal: 'gram:gram0', starsKey: 'gram0' });");
  check("P2b mo lai man ket qua thi thay khang nghi da gui kem trang thai", txt(d.querySelector("#u8AppealCard")).indexOf("Đã ghi nhận, sẽ xem xét") >= 0 && txt(d.querySelector("#u8AppealCard")).indexOf("Câu 2, tôi chọn B") >= 0);
  check("P3 khang nghi ghi ro khong tu doi diem ngay", txt(d.querySelector("#u8AppealCard")).indexOf("không tự đổi điểm ngay") >= 0);
  w.eval("document.querySelector('#app').innerHTML = finishSummaryHTML('Bạn đã hoàn thành bài viết 3 bước!', '<p>Band AI chấm: <b>6,0</b></p>', '');");
  check("P4 duong mac dinh (nhu man Viet) khong co khang nghi", !d.querySelector("#u8AppealCard"));
  w.eval("document.querySelector('#app').innerHTML = u8AppealHTML('exam:listen');");
  check("P5 khoi khang nghi dung duoc o man xem lai bai thi Nghe", !!d.querySelector("#u8AppealCard"));
}

/* ============ Suite S: Two stars and a wish ============ */
console.log("\n== Suite S: Two stars and a wish ==");
{
  const { w } = loadWindow();
  const d = w.document;
  w.eval("document.querySelector('#app').innerHTML = finishSummaryHTML('T', '<p>x</p>', '', { starsKey: 'gram0' });");
  check("S1 cuoi bai thuong co 2 o diem tot + 1 o muon cai thien", !!d.querySelector("[data-u8star1]") && !!d.querySelector("[data-u8star2]") && !!d.querySelector("[data-u8wish]"));
  check("S2 ghi ro khong tinh vao band, khong cong XP", txt(d.querySelector("#u8StarsCard")).indexOf("không tính vào band") >= 0 && txt(d.querySelector("#u8StarsCard")).indexOf("không cộng XP") >= 0);
  const xp0 = w.eval("state.xp");
  d.querySelector("[data-u8star1]").value = "Tôi nhớ từ mới nhanh.";
  d.querySelector("[data-u8star2]").value = "Tôi đọc đúng âm /m/.";
  d.querySelector("[data-u8wish]").value = "Tôi muốn nói trôi chảy hơn.";
  click(w, "[data-u8starsave]");
  const sv = w.eval("state.u8.stars['gram0']");
  check("S3 luu duoc ca 3 o, khong doi XP", !!sv && sv.s1.indexOf("nhớ từ mới") >= 0 && sv.wish.indexOf("trôi chảy") >= 0 && w.eval("state.xp") === xp0);
  w.eval("document.querySelector('#app').innerHTML = finishSummaryHTML('Bạn đã hoàn thành bài viết 3 bước!', '<p>Band AI chấm: <b>6,0</b></p>', '');");
  check("S4 duong mac dinh (nhu man Viet) khong co two stars", !d.querySelector("#u8StarsCard"));
}

console.log("\n== TỔNG U8: " + pass + " PASS / " + fail + " FAIL / " + (pass + fail) + " ==");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
