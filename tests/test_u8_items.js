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
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8"); /* (v304 A3) nap tu cay that — truoc do nap ban cu 16/11 o english-web-standalone, do nham cay v303 */
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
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
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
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
  /* (v304 S1 + B2x cho parent, MERGE §2.5/§6) the "Cau bieu dat moi ngay" da roi
     khoi man chinh, chua co noi hien thi moi — u8DailyHTML() van con (ham chet,
     chua co noi goi). Pin moi: man chinh khong con the; du lieu cau van nguyen
     (u8DayPhrase co en/vi/vi du); luong Luu van chay dung qua ham render that. */
  check("D1 man chinh KHONG con the cau bieu dat moi ngay (S1 go, B2x cho parent) — du lieu cau van con du en/vi/vi du", !d.querySelector("#u8DailyPhrase") && !!w.eval("u8DayPhrase()") && !!w.eval("u8DayPhrase().en") && !!w.eval("u8DayPhrase().vi") && !!w.eval("u8DayPhrase().ex"));
  check("D2 cau tu soan, khong phai cau rong", (w.eval("u8DayPhrase().en") || "").length > 5);
  const tmp = d.createElement("div"); tmp.id = "u8TmpCard"; tmp.innerHTML = w.eval("u8DailyHTML()"); d.body.appendChild(tmp);
  check("D1b ham render the cau (u8DailyHTML) van dung: co tieu de + nut Nghe + nut Luu", tmp.innerHTML.indexOf("Câu biểu đạt mỗi ngày") >= 0 && !!tmp.querySelector("[data-u8speak]") && !!tmp.querySelector("[data-u8savephrase]"));
  click(w, "#u8TmpCard [data-u8savephrase]");
  const saved = w.eval("Object.keys(state.u8.savedPhrases).length");
  tmp.innerHTML = w.eval("u8DailyHTML()");
  check("D3 bam Luu thi vao So tu/cum, nut doi thanh Da luu", saved === 1 && tmp.querySelector("[data-u8savephrase]").disabled === true);
  tmp.remove();
  w.eval("go('review')");
  /* v267 D-D11: cụm "Cụm đã lưu đến hạn ôn" ẨN HẲN khi chưa có cụm nào đến hạn (cụm vừa lưu đến hạn ngày mai nên chưa hiện là đúng);
     đặt cụm về hạn hôm nay thì cụm hiện lại dạng gộp #reviewGrpSaved. */
  check("D4 cụm mới lưu (đến hạn ngày mai) chưa hiện ở tab Ôn tập, cụm ẩn hẳn theo D-D11", !d.querySelector("#u8SavedPhrases") && !d.querySelector("#reviewGrpSaved"));
  w.eval("Object.keys(state.u8.savedPhrases).forEach(function(k){ state.u8.savedPhrases[k].due = todayStr(); });");
  w.eval("go('review')");
  check("D4b cụm đến hạn hôm nay hiện ở tab Ôn tập trong cụm gộp #reviewGrpSaved, có nút Đã ôn xong", !!d.querySelector("#reviewGrpSaved") && !!d.querySelector("#u8SavedPhrases") && !!d.querySelector("[data-u8phraseok]"));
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
/* PIN F2 v270 (01/12): cổng chặn khách/thường dùng AI Coach — nút #u8CoachAiBtn
   chỉ còn với VIP. Suite A chạy dưới quyền VIP (set CẢ user + vip — chỉ set
   vip mà không set user thì chatGateState vẫn tính là khách) để giữ nguyên ý
   đồ A4 (nút AI tồn tại, không tự gọi AI khi mở trang). */
console.log("\n== Suite A: AI Coach ==");
{
  const { w } = loadWindow();
  const d = w.document;
  w.eval("authState.user = {id:'u1', email:'vip@test.vn'}; authState.vip = true; render();");
  w.eval("go('mineSettings')"); /* SUA 22/12 v313 GD3 (muc 2): the AI Coach (#u8CoachCard) doi sang man Cai dat (trong #mineGrpAccount). */
  const coach = d.querySelector("#u8CoachCard");
  check("A1 tab Cua toi co AI Coach", !!coach);
  check("A2 chua co du lieu thi ghi ro goi y la goi y bat dau chung", !!coach && txt(coach).indexOf("chưa có dữ liệu học") >= 0);
  check("A3 luon co dung 3 goi y", !!coach && coach.querySelectorAll("ol li").length === 3);
  check("A4 nut AI viet lai ton tai, khong tu goi AI khi mo trang", !!coach && !!d.querySelector("#u8CoachAiBtn"));
  const { w: w2 } = loadWindow();
  const d2 = w2.document;
  w2.eval("authState.user = {id:'u1', email:'vip@test.vn'}; authState.vip = true; render();");
  w2.eval("state.chapterTestParts = {'Band 0': {score: 12, total: 20, parts: [{name: 'Ngữ pháp', c: 4, n: 10, pct: 40}, {name: 'Đọc', c: 8, n: 10, pct: 80}], ts: 1}}; state.hard = { 'quiz:gram0:0': { q: 'Câu ngữ pháp mẫu', fails: 3, streak: 0, due: '2000-01-01' } };"); /* SUA 15/12 v303: lastTest DA BO — AI Coach lay phan yeu nhat tu personalWeakInfo() doc chapterTestParts */
  w2.eval("go('mineSettings')"); /* SUA 22/12 v313 GD3 (muc 2): nhu tren. */
  const coach2 = d2.querySelector("#u8CoachCard");
  check("A5 co du lieu that thi goi y neu dung phan yeu nhat + muc den han (SUA v213 17/11: bo so dem '1 mục đến hạn' — chi con 'Ôn mục đến hạn trong Sổ lỗi sai', so chi con o hero 'Ôn trước'/VIỆC HÔM NAY/Hồ sơ)", !!coach2 && txt(coach2).indexOf("Ngữ pháp") >= 0 && txt(coach2).indexOf("Ôn mục đến hạn trong Sổ lỗi sai") >= 0);
  check("A6 so lieu trong goi y dung du lieu that (chua xong 0/7 buoc, co muc den han) (SUA 01/11 dot V7; SUA v213 17/11: bo so dem '1 mục đến hạn', giu 'Ôn mục đến hạn trong Sổ lỗi sai')", !!coach2 && txt(coach2).indexOf("0/7") >= 0 && txt(coach2).indexOf("Ôn mục đến hạn trong Sổ lỗi sai") >= 0);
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
