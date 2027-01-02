/* v138 (M2): HUONG DAN NOI QUA "AI CHAM 4–5 TIEU CHI" -> "AI CHAM 4 TIEU CHI".
   - Truoc: 3 cho trong index.html ghi "AI chấm 4–5 tiêu chí" (5229: PRON_TIER_GUIDE_HTML,
     tab Huong dan -> Cach tinh diem, kem liet ke 5 ten; 11137: man Noi trong bai hoc;
     20393: ket thuc luyen HSKK) — noi qua, vi parseAiDetailReply chi co dung 4 tieu chi
     moi loai (Noi = flu/lex/gram/pron; Viet = task/coh/lex/gram; overall = trung binh 4,
     moi cai 25%); "troi chay" va "mach lac" gop lam mot (flu), liet ke 5 ten nhu 5 tieu
     chi rieng la sai su that (xem M2 trong KIEM_DUYET_GAT_20261110.md).
   - Sau: 5229 -> "<b>AI chấm 4 tiêu chí chỉ cho bài nói/viết dài và chỉ cho VIP:</b>
     (Nói: trôi chảy và mạch lạc, từ vựng, ngữ pháp, phát âm; Viết: đáp ứng đúng
     đề, mạch lạc và liên kết, từ vựng, ngữ pháp) chỉ áp cho bài nói/viết dài;
     ... (Trong đó, Phát âm chỉ là phản hồi theo từ/câu từ bản ghi + điểm nghe
     theo từ máy, không phải chấm từng âm.)" — theo dung M2 + dung nhan cua
     chinh code (RB_SPEAK_CRITERIA_TXT / RB_WRITE_CRITERIA_TXT); SUA 06/12
     v285: cau truc lai (them "chi cho bai noi/viet dai va chi cho VIP" + cau
     lam ro phat am), "tu tang 1" -> "tu may" (fix #1);
     11137 + 20393 -> "AI chấm sâu 4 tiêu chí" / "chưa có AI chấm sâu 4 tiêu chí".
     Khong doi logic cham, khong doi EN/ZH/TC/TP, khong doi SRS/chan doan.
   - 5 probe cu khang dinh van ban cu (loai (a), SUA v138): v132 C1, v133 A5, v134 D3,
     v135 A4, v137 A4 — doi sang assert 0 lan "4–5 tiêu chí".
   - Check kd dong bang L-guide-45-misleading (test_kd_tp_games.js:225) lat FAIL -> PASS
     nho ban sua nay (khong sua probe kd).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v138_ai_criteria.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function cnt(s, sub) { return s.split(sub).length - 1; }

const idx = fs.readFileSync(DIR + "/index.html", "utf8");
const cn = fs.readFileSync(DIR + "/content-new.js", "utf8");
const sw = fs.readFileSync(DIR + "/sw.js", "utf8");

// ---------- A. Tinh: chu da sua + cache ----------
check("A1-cache sw.js 'ielts-cache-v333'; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", sw.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);
check("A2-khong con 'ielts-cache-v137' o 3 file", cnt(idx, "ielts-cache-v137") === 0 && cnt(cn, "ielts-cache-v137") === 0 && cnt(sw, "ielts-cache-v137") === 0);
check("A3-khong chuoi cam o index.html", cnt(idx, "Wav" + "2Vec2") === 0); /* PIN-B3: literal cam go bang noi chuoi (QT-09) */
check("A4-'4–5 tiêu chí' (gach en) = 0 lan ca 2 file", cnt(idx, "4–5 tiêu chí") === 0 && cnt(cn, "4–5 tiêu chí") === 0);
check("A5-'4-5 tiêu chí' (gach noi) = 0 lan ca 2 file", cnt(idx, "4-5 tiêu chí") === 0 && cnt(cn, "4-5 tiêu chí") === 0);
check("A6-'5 tiêu chí' dung rieng = 0 lan ca 2 file", cnt(idx, "5 tiêu chí") === 0 && cnt(cn, "5 tiêu chí") === 0);
check("SUA 31/12 v332: cau VIP cu -> cau moi (bo VIP 29/12, moi tai khoan deu dung duoc); A7-cho 5229: cau moi dung, liet ke dung theo loai bai (SUA 06/12 v285: cau truc lai — 'AI chấm 4 tiêu chí chỉ cho bài nói/viết dài và chỉ cho VIP:' + cau lam ro phat am 'điểm nghe theo từ máy')", idx.indexOf("AI chấm 4 tiêu chí cho bài nói/viết dài:</b> (Nói: trôi chảy và mạch lạc, từ vựng, ngữ pháp, phát âm; Viết: đáp ứng đúng đề, mạch lạc và liên kết, từ vựng, ngữ pháp) chỉ áp cho bài nói/viết dài; mọi tài khoản đều dùng được, không giới hạn. (Trong đó, Phát âm chỉ là phản hồi theo từ/câu từ bản ghi + điểm nghe theo từ máy, không phải chấm từng âm.)") >= 0 /* SUA 31/12 v332: cau VIP cu -> cau moi theo A-content (bo VIP 29/12) */);
check("A8-cho 11137: 'AI chấm sâu 4 tiêu chí chỉ cho bài nói dài và chỉ cho VIP'", idx.indexOf("AI chấm sâu 4 tiêu chí chỉ cho bài nói dài và chỉ cho VIP.") >= 0);
check("A9-man tong ket noi that (speakSummaryHTML): 'Chi tinh phan doc to mau — may chi kiem tra co nghe ra khong, chua phai diem tung am, chua co AI cham sau o bang nay — AI cham sau o khoi ben duoi (chi VIP).' (v251: bang tom tat tu no khong cham AI sau, AI o khoi ben duoi)", idx.indexOf("Chỉ tính phần đọc to mẫu — máy chỉ kiểm tra có nghe ra không, chưa phải điểm từng âm, chưa có AI chấm sâu ở bảng này — AI chấm sâu ở khối bên dưới (chỉ VIP).") >= 0);
check("A10-liet ke 5 ten cu da het: '(phát âm, trôi chảy, từ vựng, ngữ pháp, mạch lạc)' = 0", cnt(idx, "(phát âm, trôi chảy, từ vựng, ngữ pháp, mạch lạc)") === 0);
check("A11-cau SRS v132 van dung 1 lan (khong dong)", cnt(idx, "làm sai thì nấc giữ nguyên, chuỗi đúng liên tiếp về 0, hẹn ôn lại ngày mai") === 1);

// ---------- B. Nap web vao jsdom ----------
const htmlSrc = idx;
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = cn;
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(DIR + "/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }), enumerateDevices: () => Promise.resolve([]) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalErr = e.message; }
check("B0-web nap khong loi eval", evalErr === "", evalErr);

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
const d = w.document;
const app = d.querySelector("#app");
function q(s) { return d.querySelector(s); }
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function appText() { return norm(app.textContent); }

(async function () {
  // ---------- B. Su that trong code: dung 4 tieu chi, khong co tieu chi thu 5 ----------
  check("B1-RB_SPEAK_CRITERIA dung 4 khoa flu/lex/gram/pron", ev("RB_SPEAK_CRITERIA.map(function(c){return c.key;}).join(',')") === "flu,lex,gram,pron", ev("RB_SPEAK_CRITERIA.map(function(c){return c.key;}).join(',')"));
  check("B2-RB_WRITE_CRITERIA dung 4 khoa task/coh/lex/gram", ev("RB_WRITE_CRITERIA.map(function(c){return c.key;}).join(',')") === "task,coh,lex,gram", ev("RB_WRITE_CRITERIA.map(function(c){return c.key;}).join(',')"));
  check("B3-RB_SPEAK_CRITERIA_TXT gop 'trôi chảy và mạch lạc' lam 1", String(ev("RB_SPEAK_CRITERIA_TXT")).indexOf("trôi chảy và mạch lạc") >= 0, ev("RB_SPEAK_CRITERIA_TXT"));
  check("SUA 31/12 v332: cau VIP cu -> cau moi (bo VIP 29/12); B4-PRON_TIER_GUIDE_HTML co cau moi, khong co cau cu (SUA 06/12 v285: cau moi 'AI chấm 4 tiêu chí chỉ cho bài nói/viết dài và chỉ cho VIP:' + 'điểm nghe theo từ máy')", String(ev("PRON_TIER_GUIDE_HTML")).indexOf("AI chấm 4 tiêu chí cho bài nói/viết dài:") >= 0 /* SUA 31/12 v332: cau VIP cu -> cau moi */ && String(ev("PRON_TIER_GUIDE_HTML")).indexOf("điểm nghe theo từ máy, không phải chấm từng âm") >= 0 && String(ev("PRON_TIER_GUIDE_HTML")).indexOf("4–5 tiêu chí") < 0);
  check("B5-notesScoreHTML89() van ghi dung '4 tiêu chí chấm nói/viết' + 'trung bình 4 tiêu chí'", (function () { const h = String(ev("notesScoreHTML89()")); return h.indexOf("4 tiêu chí chấm nói") >= 0 && h.indexOf("4 tiêu chí chấm viết") >= 0 && h.indexOf("trung bình 4 tiêu chí") >= 0; })());

  // ---------- C. Duong nguoi dung: onboarding 1 man -> chon EN -> bam tab Huong dan ----------
  // (SUA v304 S1: man auth + chon track cu (#landGuest/#landEn) da bo, thay bang
  // onboarding 1 man #onbOneCard; dat state truc tiep de toi app nhu cac test S1 da cap nhat.)
  check("C0-man mo dau moi la onboarding 1 man (#onbOneCard, co lua chon EN)", !!q("#onbOneCard") && !!q('[data-onb1-track="en"]'));
  check("C0b-man mo dau cu (#landGuest/#landEn) da bo (SUA v304 S1)", !q("#landGuest") && !q("#landEn"));
  ev("state.track='en'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); await sleep(120);
  const tab = q('[data-tab="guide"]');
  check("C1-nut tab 'Hướng dẫn' co tren man hinh", !!tab);
  if (tab) { tab.click(); await sleep(120); }
  const guide = q("#guideScore");
  check("C2-tab Huong dan mo duoc, muc 'Cách tính điểm' (#guideScore) co mat", !!guide, appText().slice(0, 150));
  if (guide) {
    const gt = norm(guide.textContent);
    /* SUA 29/11 v267 D-S11: cau gop "AI chấm 4 tiêu chí (Nói: ...; Viết: ...)" nam
       trong PRON_TIER_GUIDE_HTML da bo khoi #guideScore — 4 tieu chi van hien
       du dang 2 dong rieng (Noi/Viet) o day; cau VIP o #guideAccount. */
    check("C3-#guideScore hien du 4 tieu chi Noi + 4 tieu chi Viet dang 2 dong rieng (SUA 29/11 v267 D-S11)", gt.indexOf("4 tiêu chí chấm nói: trôi chảy và mạch lạc; từ vựng; ngữ pháp đúng và đa dạng; phát âm.") >= 0 && gt.indexOf("4 tiêu chí chấm viết: đáp ứng đúng đề; mạch lạc và liên kết; từ vựng; ngữ pháp đúng và đa dạng.") >= 0);
    check("C4-#guideScore khong con '4–5 tiêu chí'", gt.indexOf("4–5 tiêu chí") < 0);
    check("C5-#guideScore van hien '4 tiêu chí chấm nói' + '4 tiêu chí chấm viết'", gt.indexOf("4 tiêu chí chấm nói") >= 0 && gt.indexOf("4 tiêu chí chấm viết") >= 0);
  }

  console.log("\nTONG V138 AI CRITERIA: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("CRASH:", e.message); process.exit(1); });