/* Probe v153 S16: bai Doc EN co chua loi 6 buoc (TID U2) + hien % tu moi (TID U6).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v153_reading_fix6_newpct.js
   Duong nguoi dung that: khach -> track IELTS -> tab Luyen tap -> nut Vao nhanh
   "Đọc" -> bai Doc dau tien (idx 0, "The Rise of Urban Farming", Band 6,0):
   ly thuyet (hien % tu moi) -> doc bai -> lam bai (co y sai 1 cau) -> man ket qua
   -> nut "Chữa lỗi 6 bước" -> di het 6 buoc -> luyen ngay 1 cau cung dang -> ve ket qua.
   Ky vong (dem tay tu kho bai doc tu soan, dinh nghia U6: tu noi dung chi xuat hien
   trong toi da 2 bai doc cua web = tu moi): bai 0 co 196 tu, 104 tu noi dung,
   26 tu moi (25%), doc khoang 4 phut. Khong day live. */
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
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n") + "\n;window.__CONTENT = CONTENT;"); }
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
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function appText() { return norm(app ? app.textContent : ""); }
function switchTrack(t) { const b = d.querySelector('[data-track-switch="' + t + '"]'); if (!b) return false; b.click(); return true; }
function clickTab(tab) { const b = d.querySelector('[data-tab="' + tab + '"]'); if (!b) return false; b.click(); return true; }
/* Dem doc lap % tu moi theo dung dinh nghia U6 (chi dung chung tokenizer
   storyContentWords — dinh nghia goi ten no; vong dem tan suat viet lai). */
function probeNewPct(idx) {
  const all = ev("__CONTENT.reading");
  const freq = {};
  all.forEach(function (rr) {
    const seen = {};
    w.eval("storyContentWords")(rr.text || "").forEach(function (x) { seen[x] = 1; });
    Object.keys(seen).forEach(function (x) { freq[x] = (freq[x] || 0) + 1; });
  });
  const r = all[idx];
  const cw = w.eval("storyContentWords")(r.text);
  const nw = cw.filter(function (x) { return (freq[x] || 0) <= 2; });
  return { total: r.text.split(/\s+/).filter(Boolean).length, content: cw.length, nw: nw.length, pct: Math.round(nw.length / cw.length * 100) };
}
function clickQuizOpt(i) {
  const b = qa("#quizBox .q-opt").filter(function (x) { return +x.dataset.i === i; })[0];
  if (!b) return false;
  b.click();
  return true;
}
function clickNext() { const n = q("#quizNext"); if (!n) return false; n.click(); return true; }

(async function () {
  check("app + 4 file g71 nap duoc (eval sach)", evalOk, evalErr);
  if (!evalOk) { console.log("TONG V153 READING FIX6 NEWPCT: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail)); process.exit(1); }
  check("cache v155 trong sw.js, het v154 (SUA v155 S18); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0 && swSrc.indexOf("ielts-cache-v304") < 0);
  check("code co dinh danh fixStep (S16 goc: fixSteps/fixStep = 0)", htmlSrc.indexOf("fixStep") >= 0 && htmlSrc.indexOf("fixSteps") >= 0);
  check("code co chuoi '% từ mới' (S16 goc: % tu moi = 0)", htmlSrc.indexOf("% từ mới") >= 0);

  // ---------- A. % tu moi: so lieu + dinh nghia ----------
  const exp = probeNewPct(0);
  check("Dem tay bai 0: 196 tu, 104 tu noi dung, 24 tu moi, 23% (dem doc lap) (SUA 19/12 v308: 25->24 do Đợt A them 10 bai Doc lam 1 tu vuot nguong freq<=2; SUA 29/11 v266 W1: 26->25 do +13 bai Doc lam 1 tu vuot nguong freq<=2)",
    exp.total === 196 && exp.content === 104 && exp.nw === 24 && exp.pct === 23, JSON.stringify(exp));
  const st0 = ev("readNewWordStats(__CONTENT.reading[0])");
  check("readNewWordStats(0) khop dem tay (196/104/24/23%, 4 phut) (SUA 19/12 v308: 25/24% -> 24/23% do Đợt A; SUA 29/11 v266 W1: 26->25)",
    st0 && st0.total === 196 && st0.content === 104 && st0.nw.length === 24 && st0.pct === 23 && st0.mins === 4, JSON.stringify(st0 && { total: st0.total, content: st0.content, nw: st0.nw.length, pct: st0.pct, mins: st0.mins }));
  const meta0 = ev("storyMetaText(0)");
  check("storyMetaText(0) hien tong tu + % tu moi + phut (SUA 19/12 v308: 25 từ mới (24%) -> 24 từ mới (23%) do Đợt A)",
    meta0 && meta0.indexOf("196 từ") >= 0 && meta0.indexOf("24 từ mới (23%)") >= 0 && meta0.indexOf("Khoảng 4 phút") >= 0, meta0);
  const allMetaOk = ev("__CONTENT.reading.every(function(r){var s=readNewWordStats(r);return s.pct>=0&&s.pct<=100&&s.nw.length<=s.content;})");
  check("% tu moi hop le (0-100%) cho ca 186 bai Doc (SUA 29/11 v266: 169->186, +13 W1 +4 W6)", allMetaOk === true);

  // ---------- B. Duong nguoi dung: vao bai Doc dau tien ----------
  try { const lg = q("#landGuest"); if (lg) lg.click(); const le = q("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);
  check("switch-en", switchTrack("en"));
  await sleep(60);
  check("tab-practice", clickTab("practice"));
  await sleep(120);
  const readBtn = q('[data-typeentry="en:read"]');
  check("Nut Vao nhanh 'Đọc' co tren tab Luyen tap", !!readBtn, readBtn ? readBtn.textContent.slice(0, 80) : "khong co nut");
  if (!readBtn) { console.log("TONG V153 READING FIX6 NEWPCT: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail)); process.exit(1); }
  readBtn.click();
  await sleep(80);
  check("Mo bai Doc 0: tieu de + pha ly thuyet", appText().indexOf("The Rise of Urban Farming") >= 0 && !!q("#readTheoryGo"), appText().slice(0, 160));
  check("Pha ly thuyet hien % tu moi + dinh nghia",
    appText().indexOf("196 từ · 24/104 từ mới (23%)") >= 0 && appText().indexOf("% từ mới tính thế nào?") >= 0 && appText().indexOf("tối đa 2 bài đọc") >= 0,
    appText().slice(0, 300));
  q("#readTheoryGo").click();
  await sleep(60);
  check("Pha doc bai: nut Lam bai co, khoi % tu moi KHONG lap lai (SUA 13/12 v300 D N3.7: khoi '% tu moi tinh the nao?' chi 1 lan o pha ly thuyet, sau nut Vao luyen tap; pha doc bai khong lap lai)", !!q("#readStart") && appText().indexOf("196 từ · 25/104 từ mới (24%)") < 0, appText().slice(0, 200));
  q("#readStart").click();
  await sleep(60);

  // ---------- C. Lam bai: co y sai cau 1, dung 4 cau sau ----------
  const qs0 = ev("__CONTENT.reading[0].questions");
  check("Bai 0 co 5 cau hoi", qs0 && qs0.length === 5, "got=" + (qs0 && qs0.length));
  const q0a = qs0[0].a, q0n = (qs0[0].o || qs0[0].options).length;
  const q0wrong = (q0a + 1) % q0n;
  check("Cau 1 tra loi sai lan 1 (bam dap an sai)", clickQuizOpt(q0wrong));
  await sleep(40);
  check("Sau sai lan 1: goi y 1 hien, van o cau 1", appText().indexOf("Gợi ý 1") >= 0 && appText().indexOf("Câu 1/5") >= 0, appText().slice(0, 200));
  check("Cau 1 tra loi sai lan 2 (bam dap an sai khac)", clickQuizOpt((q0a + 2) % q0n));
  await sleep(40);
  check("Sau sai lan 2: goi y 2 kem giai thich hien", appText().indexOf("Gợi ý 2") >= 0 && appText().indexOf("bấm vào đáp án đúng") >= 0, appText().slice(0, 200));
  check("Cau 1 bam dap an dung de di tiep", clickQuizOpt(q0a));
  await sleep(40);
  check("Cau 1 dung: nut Tiep tuc hien", !!q("#quizNext"));
  clickNext();
  await sleep(40);
  for (let k = 1; k < 5; k++) {
    const a = qs0[k].a;
    const okC = clickQuizOpt(a);
    await sleep(30);
    const okN = clickNext();
    await sleep(30);
    if (!okC || !okN) { check("Cau " + (k + 1) + " tra loi dung + sang cau sau", false, "clickOpt=" + okC + " next=" + okN); break; }
    if (k === 4) check("Cau 2-5 tra loi dung + sang cau sau", true);
  }
  await sleep(60);
  check("Man ket qua: 4/5 dung ngay lan dau + 1 cau chua vung",
    appText().indexOf("4/5 câu đúng ngay lần đầu") >= 0 && appText().indexOf("Câu chưa vững (1)") >= 0, appText().slice(0, 300));
  check("Man ket qua: dung 1 nut 'Chữa lỗi 6 bước' (cho cau sai duy nhat)",
    qa("[data-fixstep]").length === 1, "got=" + qa("[data-fixstep]").length);
  check("Man ket qua: gioi thieu luong 6 buoc", appText().indexOf("Chữa từng câu sai tới gốc theo 6 bước") >= 0);
  const xpBefore = ev("state.xp");

  // ---------- D. Luong chua loi 6 buoc ----------
  qa("[data-fixstep]")[0].click();
  await sleep(60);
  check("Buoc 1: tieu de + dang bai + tu khoa", appText().indexOf("Bước 1/6 · Xác định mục tiêu") >= 0 && appText().indexOf("Dạng bài:") >= 0 && appText().indexOf("Từ khóa cần tìm:") >= 0, appText().slice(0, 300));
  q("#fixNext").click(); await sleep(40);
  check("Buoc 2: tieu de + hien doan van (bai 0 khong ghi ro doan -> hien ca bai)",
    appText().indexOf("Bước 2/6 · Định vị thông tin") >= 0 && appText().indexOf("Rooftops") >= 0 && appText().indexOf("không ghi rõ đoạn") >= 0, appText().slice(0, 300));
  q("#fixNext").click(); await sleep(40);
  check("Buoc 3: tieu de + ban dich ca bai", appText().indexOf("Bước 3/6 · Đọc hiểu ngữ cảnh") >= 0 && appText().indexOf("Xem bản dịch cả bài") >= 0, appText().slice(0, 300));
  q("#fixNext").click(); await sleep(40);
  const q0ans = (qs0[0].o || qs0[0].options)[qs0[0].a];
  check("Buoc 4: tieu de + dap an dung + paraphrase", appText().indexOf("Bước 4/6 · Đối chiếu paraphrase") >= 0 && appText().indexOf("Đáp án đúng:") >= 0 && appText().indexOf(q0ans) >= 0, appText().slice(0, 300));
  q("#fixNext").click(); await sleep(40);
  check("Buoc 5: tieu de + loai tru tung dap an + bay thuong gap",
    appText().indexOf("Bước 5/6 · Loại trừ đáp án") >= 0 && appText().indexOf("✗") >= 0 && appText().indexOf("Bẫy thường gặp") >= 0, appText().slice(0, 300));
  q("#fixNext").click(); await sleep(40);
  check("Buoc 6: tieu de + ghi nho + So loi sai + nut luyen ngay", appText().indexOf("Bước 6/6 · Ghi nhớ") >= 0 && appText().indexOf("Sổ lỗi sai") >= 0 && !!q("#fixPractice"), appText().slice(0, 300));
  q("#fixPractice").click(); await sleep(60);
  const pq = ev("curLesson.fixStep.pq");
  check("Luyen ngay: cau cung dang MC, tu bai khac (khong phai bai 0)",
    pq && pq.q && pq.q.type === "MC" && pq.lessonId !== "read:0", JSON.stringify(pq && { lessonId: pq.lessonId, type: pq.q.type }));
  check("Luyen ngay: tieu de + cau hoi + dap an hien", appText().indexOf("Luyện ngay — 1 câu cùng dạng") >= 0 && !!q("#readFixBox .rf-opt"), appText().slice(0, 200));
  const pqA = pq.q.a;
  check("Luyen ngay: tra loi dung", clickQuizOpt(pqA) || (function () { const b = qa("#readFixBox .rf-opt").filter(function (x) { return +x.dataset.i === pqA; })[0]; if (!b) return false; b.click(); return true; })());
  await sleep(50);
  check("Luyen ngay: bao dung roi", appText().indexOf("✓ Đúng rồi") >= 0, appText().slice(0, 300));
  q("#fixExit").click(); await sleep(60);
  check("Ve ket qua: van man ket qua 4/5 + 1 cau chua vung", appText().indexOf("Câu chưa vững (1)") >= 0 && appText().indexOf("4/5 câu đúng ngay lần đầu") >= 0, appText().slice(0, 300));
  check("Ve ket qua: khong cong them XP (truoc " + xpBefore + ", sau " + ev("state.xp") + ")", ev("state.xp") === xpBefore, "xp=" + ev("state.xp"));

  // ---------- E. Tu da luu vao on tap khong tinh la tu moi ----------
  const saved = ev("saveWordToSRS('rooftops','mái nhà','story:0')");
  const st0b = ev("readNewWordStats(__CONTENT.reading[0])");
  check("Luu 'rooftops' vao on tap -> tu moi 24 -> 23, % 23 -> 22 (SUA 19/12 v308: goc 25->24, % 24->23 do Đợt A; SUA 29/11 v266 W1: goc 26->25)",
    saved === true && st0b && st0b.nw.length === 23 && st0b.pct === 22, JSON.stringify(st0b && { nw: st0b.nw.length, pct: st0b.pct }));

  console.log("TONG V153 READING FIX6 NEWPCT: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail));
  process.exit(fail ? 1 : 0);
})();