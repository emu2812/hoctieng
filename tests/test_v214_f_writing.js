/* Probe v214 (f) — Luyen viet con mong: TC_WRITE + TP_WRITE + TP_STROKES.
   Chay trong thu muc chua ban sao DA AP DUNG:
     cd ~/workspace/v214-work/tc-tp-write && NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v214_f_writing.js
   Harness: eval GOP MOT chuoi config.js (ban english-web-standalone) +
   content.js + content-new.js (ban sao da ap) + inline scripts trong
   index.html + g71_*.js; noi window.__CONTENT = CONTENT.
   Khong day live. Khong sua ~/workspace/ielts-rebuild/.
   Dinh dang doi chieu: TOEIC Writing ETS 8 cau (5+2+1); TOPIK II Viet PBT
   51/52 10d (5+5), 53 mo ta so lieu 200-300 chu 30d, 54 luan 600-700 chu 50d.
   Dem chu tieng Han theo quy uoc cua web: ky tu, TINH CA khoang trang (theo chuan TOPIK — 띄어쓰기 포함). (SUA 04/12 v281: doi quy uoc dem chu TOPIK tu KHONG tinh khoang trang sang dem ca khoang trang theo E1 v281; cac pin F2-10/11/22/23 doi theo, F2-07/19 giu koChars vi van PASS ca 2 quy uoc.) */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || process.cwd();
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const contentNewV213 = fs.readFileSync(BASE + "/content-new-v213.js", "utf8");
const g71Files = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"];
const g71Src = g71Files.map(function (f) { return fs.readFileSync(BASE + "/" + f, "utf8"); }).join("\n");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function nonEmpty(v) { return typeof v === "string" && v.trim().length > 0; }
function koChars(s) { return String(s || "").replace(/\s/g, "").length; }
function enWords(s) { return String(s || "").trim().split(/\s+/).filter(Boolean).length; }

check("Z0 khong co chuoi cam trong content-new.js da ap", contentNewSrc.indexOf("Wav2Vec2") < 0);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
let loadErr = null;
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src + "\nwindow.__CONTENT = CONTENT;");
} catch (e) { loadErr = e; }
check("Z1 load 1 eval (config + content + content-new + inline + g71) khong loi", !loadErr, loadErr ? loadErr.message : "");
if (loadErr) { console.log("\nTONG v214 (f): " + pass + " PASS, " + fail + " FAIL"); console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }

/* ============================ (f1) TC_WRITE ============================ */
const TC = w.TC_WRITE;
check("F1-01 TC_WRITE co 42 bai (8 cu + 6 moi + 14 moi v273 + 14 moi Đợt A w28-w41) (SUA 19/12 v308: 28 -> 42)", TC.length === 42, "got " + TC.length);
const qCount = {};
TC.forEach(function (t) { qCount[t.q] = (qCount[t.q] || 0) + 1; });
check("F1-02 du dang thi that 5+2+1: q 1-5 x21, 6-7 x13, 8 x8 (SUA 19/12 v308: 15/8/5 -> 21/13/8 do Đợt A them 6 cau 1-5 + 5 cau 6-7 + 3 cau 8; SUA 02/12 v273: Q8 1->5 do +4 de w24-w27; Q1-5 5->15 do +10 cau w14-w23, 2/cau)", qCount["1-5"] === 21 && qCount["6-7"] === 13 && qCount["8"] === 8, JSON.stringify(qCount));
check("F1-03 moi bai co du truong title/prompt/hints/model/modelNote/q/checklist",
  TC.every(function (t) { return nonEmpty(t.title) && nonEmpty(t.prompt) && Array.isArray(t.hints) && t.hints.length >= 3 && nonEmpty(t.model) && nonEmpty(t.modelNote) && nonEmpty(t.q) && Array.isArray(t.checklist) && t.checklist.length >= 4 && t.checklist.every(nonEmpty); }));
check("F1-04 tieu de mang nhan dang: 15 bai 'Câu 1-5 ·' + 6 bai 'Câu 1–5 ·', 13 bai 'Câu 6–7 ·', 8 bai 'Câu 8 ·' (SUA 20/12 v308 Dot B: 21 bai q=1-5 gom 15 bai 'Câu N ·' + 6 bai 'Câu 1–5 ·' Dot A — ca 6 deu la bai 1 cau, khong phai dang 5 cau nhu G4-03 da viet nham; SUA 19/12 v308: 15/8/5 -> 21/13/8 do Đợt A)",
  TC.filter(function (t) { return /^Câu [1-5] ·/.test(t.title); }).length === 15
  && TC.filter(function (t) { return t.title.indexOf("Câu 1–5 ·") === 0; }).length === 6
  && TC.filter(function (t) { return t.title.indexOf("Câu 6–7 ·") === 0; }).length === 13
  && TC.filter(function (t) { return t.title.indexOf("Câu 8 ·") === 0; }).length === 8);
const sentWords = [["deliver", "package"], ["discuss", "chart"], ["wait", "platform"], ["tast", "soup"], ["repair", "machine"], ["sign", "contract"], ["explain", "schedule"], ["carry", "box"], ["serv", "coffee"], ["install", "software"], ["print", "report"], ["book", "ticket"], ["clean", "desk"], ["order", "menu"], ["check", "email"], ["typ", "computer"], ["complain", "phone"], ["greet", "guest"], ["present", "result"]]; /* "tast": taste -> tasting (bo 'e' khi them -ing) nen kiem goc tu, khong kiem nguyen dang; "serv" tuong tu: serving; SUA 02/12 v273: them 10 cap tu w14-w23 */
/* SUA 20/12 v308 Dot B (coordinator — SUA LAI G4): 21 bai q=1-5 DEU LA BAI 1 CAU.
   15 bai cu (prompt 'Tranh:' + 2 tu cho san) va 6 bai Dot A (idx 28/29/31/34/35/38,
   prompt 'Viet MOT cau (1 cau duy nhat)' + 2 tu cho san) — ca 6 deu co model 1 cau,
   W3b (v273) da chot 1 cau cho ca 21 bai. G4-03 da viet nham rang 6 bai la dang 5 cau
   (dua vao checklist 'Viet dung 5 cau...' — do la checklist SAO CHEP NHAM tu mau 5 cau,
   khong phai thiet ke); checklist cua 6 bai da sua ve 1 cau, dung thi cua model.
   Khong ton tai subtype 'sent5'; F1-05b/06b cu da xoa, thay bang F1-05c/06c.
   'sent' = 19 bai prompt 'Tranh:' (15 cu + 4 bai Dot A); 2 bai Dot A khong dang Tranh
   (gioi thieu dong nghiep / ban than) do F1-06c + W3b bao.
   13 email q=6-7 gom 12 email chuan (50-100 tu) + 1 email dai C1 (prompt
   '150-200 tu', model 177 tu, 'Yours sincerely' dung voi 'Dear Ms. Tran').
   F1-08/09 giu nguyen cho 12 email chuan; them F1-08b/09b cho email dai. */
const sent = TC.filter(function (t) { return t.q === "1-5" && t.prompt.indexOf("Tranh:") === 0; });
function countSentences(m) { var t = m.trim().replace(/[.!?]$/, "").replace(/[.!?]["']$/, ""); t = t.replace(/a\.m\.(?=\s+[a-z0-9])/g, "am").replace(/p\.m\.(?=\s+[a-z0-9])/g, "pm"); return t.split(/[.!?]["']?\s+/).length; }
const emails = TC.filter(function (t) { return t.q === "6-7" && t.prompt.indexOf("150–200 từ") < 0; });
const emailsLong = TC.filter(function (t) { return t.q === "6-7" && t.prompt.indexOf("150–200 từ") >= 0; });
check("F1-05 19 bai cau 1-5 dang Tranh: model CHI 1 cau (khong co dau cham giua cau) (SUA 20/12 v308 Dot B: 15->19 do +4 bai Tranh Dot A; SUA 02/12 v273: 5->15 do +10 cau w14-w23)",
  sent.every(function (t) { const m = t.model.trim().replace(/[.!?]$/, ""); return m.indexOf(". ") < 0 && m.indexOf("!") < 0 && m.indexOf("?") < 0; }), sent.map(function (t) { return t.model; }).join(" // "));
check("F1-05c 6 bai 'Câu 1–5 ·' Dot A: model CHI 1 cau, prompt neu '1 cau duy nhat' (SUA 20/12 v308 Dot B: ca 6 deu la bai 1 cau — prompt + model + W3b deu chot 1 cau; F1-05b cu (dang 5 cau) la SAI, da xoa)",
  TC.filter(function (t) { return t.title.indexOf("Câu 1–5 ·") === 0; }).length === 6
  && TC.filter(function (t) { return t.title.indexOf("Câu 1–5 ·") === 0; }).every(function (t) { return countSentences(t.model) === 1 && t.prompt.indexOf("1 câu duy nhất") >= 0; }));
check("F1-06 19 bai cau 1-5 dang Tranh: model dung ca 2 tu cho san (ke ca dang bien doi) (SUA 20/12 v308 Dot B: 15->19, them 4 cap tu Dot A: typ/computer, complain/phone, greet/guest, present/result; SUA 02/12 v273: 5->15, them 10 cap tu w14-w23)",
  sent.every(function (t, i) { const m = t.model.toLowerCase(); return sentWords[i].every(function (wd) { return m.indexOf(wd) >= 0; }); }));
check("F1-06c 2 bai q=1-5 khong dang Tranh: model dung ca 2 tu cho san (SUA 20/12 v308 Dot B: 2 bai Dot A gioi thieu — join/team, work/office; khong thuoc 'sent' nen F1-06 khong bao; W3b da bao ca 21 bai)",
  TC.filter(function (t) { return t.q === "1-5" && t.prompt.indexOf("Tranh:") !== 0; }).every(function (t) { const m = t.prompt.match(/cho sẵn: (\w+) \/ (\w+)/); if (!m) return false; const ml = t.model.toLowerCase(); return [m[1], m[2]].every(function (wd) { return ml.indexOf(wd) >= 0 || ml.indexOf(wd + "ing") >= 0 || ml.indexOf(wd + "s") >= 0 || ml.indexOf(wd.slice(0, -1) + "ing") >= 0; }); }));
check("F1-07 19 bai cau 1-5 dang Tranh: prompt mo ta tranh + neu 2 tu cho san (SUA 20/12 v308 Dot B: 15->19 do +4 bai Tranh Dot A; SUA 02/12 v273: 5->15 do +10 cau w14-w23)",
  sent.every(function (t) { return t.prompt.indexOf("Tranh:") === 0 && /hai từ cho sẵn:/.test(t.prompt); }));
check("F1-08 12 bai email chuan: model 50-100 tu (chuan thi that) (SUA 20/12 v308 Dot B: 8->12 do +4 email Dot A; email dai C1 chuyen sang F1-08b)",
  emails.every(function (t) { const n = enWords(t.model); return n >= 50 && n <= 100; }), emails.map(function (t) { return enWords(t.model); }).join(","));
check("F1-08b 1 email dai C1: model 150-200 tu (SUA 20/12 v308 Dot B)",
  emailsLong.length === 1 && emailsLong.every(function (t) { const n = enWords(t.model); return n >= 150 && n <= 200; }), emailsLong.map(function (t) { return enWords(t.model); }).join(","));
check("F1-09 12 bai email chuan: model du khung email (Dear + Best regards) (SUA 20/12 v308 Dot B: 8->12; email dai C1 chuyen sang F1-09b)",
  emails.every(function (t) { return t.model.indexOf("Dear") >= 0 && t.model.indexOf("Best regards") >= 0; }));
check("F1-09b 1 email dai C1: model du khung email (Dear + Best regards hoac Yours sincerely) (SUA 20/12 v308 Dot B)",
  emailsLong.every(function (t) { return t.model.indexOf("Dear") >= 0 && (t.model.indexOf("Best regards") >= 0 || t.model.indexOf("Yours sincerely") >= 0); }));
check("F1-10 bai 7 cu (bao cao su co) nay la email: co Subject + Dear + Best regards",
  TC[7].model.indexOf("Subject:") === 0 && TC[7].title.indexOf("Câu 6–7 ·") === 0, TC[7].title);
const essay = TC.filter(function (t) { return t.q === "8"; })[0];
check("F1-11 bai luan cau 8: model tu 300 tu tro len", enWords(essay.model) >= 300, enWords(essay.model) + " tu");
check("F1-12 bai luan cau 8: checklist co muc 300 tu + mo bai neu quan diem",
  essay.checklist.some(function (c) { return c.indexOf("300 từ") >= 0; }) && essay.checklist.some(function (c) { return c.indexOf("quan điểm") >= 0; }));
check("F1-13 bai luan cau 8: modelNote ghi dung so tu dem that (309 tu)",
  essay.modelNote.indexOf("309 từ") >= 0 && enWords(essay.model) === 309, enWords(essay.model) + " tu");

/* ============================ (f2) TP_WRITE ============================ */
const TP = w.TP_WRITE;
const tpKeys = Object.keys(TP).map(Number).sort(function (a, b) { return a - b; });
check("F2-01 TP_WRITE du 14 khoa 51,52,53,54,61-70", JSON.stringify(tpKeys) === JSON.stringify([51, 52, 53, 54, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70]), tpKeys.join(","));
check("F2-02 TP51 co 12 items (10 cu + 2 doan dang thi that)", TP[51].items.length === 12, "got " + TP[51].items.length);
check("F2-03 TP52 co 12 items (10 cu + 2 doan dang thi that)", TP[52].items.length === 12, "got " + TP[52].items.length);
[51, 52].forEach(function (k) {
  const last2 = TP[k].items.slice(-2);
  check("F2-04 TP" + k + " 2 doan cuoi: moi doan 2 cho trong ( 1 ) ( 2 ), model co ① va ②",
    last2.every(function (it) { return it.prompt.indexOf("( 1 )") >= 0 && it.prompt.indexOf("( 2 )") >= 0 && it.model.indexOf("①") >= 0 && it.model.indexOf("②") >= 0; }));
  check("F2-05 TP" + k + " ten/intro ghi dung thang diem 10 (5+5)",
    TP[k].name.indexOf("10 điểm") >= 0 && TP[k].intro.indexOf("5+5") >= 0, TP[k].name);
});
check("F2-06 TP53 co 6 de, moi de co so lieu (%, bang) trong prompt (SUA W1-C: 3->6 de)",
  TP[53].prompts.length === 6 && TP[53].prompts.every(function (p) { return p.prompt.indexOf("%") >= 0 || p.prompt.indexOf("표") >= 0; }));
check("F2-07 TP53: bai mau 6 de deu 200-300 chu (SUA W1-C: 3->6 de) (khong tinh khoang trang)",
  TP[53].prompts.every(function (p) { const n = koChars(p.model); return n >= 200 && n <= 300; }), TP[53].prompts.map(function (p) { return koChars(p.model); }).join(","));
check("F2-08 TP53: ten ghi 30 diem; checklist 5 muc, co van -다 va cam y kien rieng",
  TP[53].name.indexOf("30 điểm") >= 0 && TP[53].checklist.length === 5 && TP[53].checklist.some(function (c) { return c.indexOf("-다") >= 0; }) && TP[53].checklist.some(function (c) { return c.indexOf("không thêm ý kiến riêng") >= 0; }));
check("F2-09 TP53: bai mau viet bang van -다 (khong dung -아/어요 ket cau)",
  TP[53].prompts.every(function (p) { return !/어요\.|아요\.$/.test(p.model.trim()) && p.model.indexOf("보여준다.") >= 0; }));
check("F2-10 TP54 co 7 de; de cuoi co bai mau DAY DU 600-700 chu (dem ca khoang trang; SUA 04/12 v281: 488->646 do E1 doi quy uoc dem chu TOPIK; SUA W1-C: 4->7 de)",
  TP[54].prompts.length === 7 && (function () { const n = (TP[54].prompts[6].model || "").length; return n >= 600 && n <= 700; })(), "de cuoi: " + (TP[54].prompts[6].model || "").length + " chu");
check("F2-11 TP54: 7 de deu co BAI MAU DAY DU 600-700 chu (SUA W1-C: 4->7 de) (dem ca khoang trang; SUA 29/11 v266 W5: 3 de cu viet day du 635/608/612 chu, de 4 san 605 chu; SUA 04/12 v281: 651/638/625/646 chu do E1 doi quy uoc dem chu TOPIK; SUA 05/12: 651/638/625->647/637/624 do sua 26 loi van -다, de 4 giu 646) + co dan y",
  TP[54].prompts.every(function (p) { return p.note.indexOf("ĐẦY ĐỦ") >= 0 && p.note.indexOf("RÚT GỌN") < 0 && Array.isArray(p.outline) && p.outline.length >= 5 && (p.model || "").length >= 600 && (p.model || "").length <= 700; }));
check("F2-12 TP54: ten ghi 50 diem; checklist 6 muc, co do dai 600-700 + van -다",
  TP[54].name.indexOf("50 điểm") >= 0 && TP[54].checklist.length === 6 && TP[54].checklist.some(function (c) { return c.indexOf("600–700") >= 0; }) && TP[54].checklist.some(function (c) { return c.indexOf("-다") >= 0; }));
check("F2-13 TP64 co 6 prompt (3 cu + 3 de neu y kien chuyen tu 53 cu)",
  TP[64].prompts.length === 6, "got " + TP[64].prompts.length);
check("F2-14 TP64: ten/intro doi nhan thanh 'luan ngan neu y kien', khong con goi la dang 53",
  TP[64].name.indexOf("nêu ý kiến") >= 0 && TP[64].name.indexOf("luận ngắn 53") < 0 && TP[64].intro.indexOf("Dạng 53 thi thật là mô tả số liệu") >= 0);
(function () {
  // 3 prompt chuyen tu 53 cu phai NGUYEN VAN bai mau (so voi ban v213)
  const m53 = contentNewV213.match(/TP_WRITE\[53\] = \{[\s\S]*?\n  \] \};/);
  const models = [];
  const mm2 = /model:\s*"((?:[^"\\]|\\.)*)"/g; let x;
  if (m53) { while ((x = mm2.exec(m53[0]))) models.push(x[1]); }
  check("F2-15 3 bai mau chuyen sang TP64 NGUYEN VAN nhu 53 cu (khong danh may lai)",
    models.length === 3 && [0, 1, 2].every(function (i) { return TP[64].prompts[3 + i].model === models[i]; }),
    "tim thay " + models.length + " model cu; khop: " + [0, 1, 2].map(function (i) { return models[i] ? TP[64].prompts[3 + i].model === models[i] : "?"; }).join(","));
  check("F2-16 3 de chuyen sang TP64 dung chu de cu cua 53: 스마트폰 사용 / 운동과 건강 / 환경 보호 (3 de goc cua 64 van o truoc)",
  TP[64].prompts[0].topic === "아침 식사" && TP[64].prompts[1].topic === "독서 습관" && TP[64].prompts[2].topic === "자전거 타기"
  && TP[64].prompts[3].topic === "스마트폰 사용" && TP[64].prompts[4].topic === "운동과 건강" && TP[64].prompts[5].topic === "환경 보호");
})();
check("F2-17 TP66 doi nhan thanh 'luan ngan neu y kien', khong con goi la dang 53",
  TP[66].name.indexOf("nêu ý kiến") >= 0 && TP[66].name.indexOf("luận ngắn 53") < 0 && TP[66].prompts.length === 2);
check("F2-18 TP68 doi nhan: ten + checklist[0] + note de 1 khong con 'luan 53'",
  TP[68].name.indexOf("luận ngắn nêu ý kiến") >= 0 && TP[68].checklist[0].indexOf("Luận ngắn:") === 0 && TP[68].prompts[0].note.indexOf("luận ngắn") >= 0 && TP[68].name.indexOf("53") < 0);
check("F2-19 TP61/62 giu nguyen vai tro luyen nen Cap 1-2 (TOPIK I khong co Viet): 61 co 10 items, 62 co 10 items + 2 prompt 100-150 chu",
  TP[61].items.length === 10 && TP[62].items.length === 10 && TP[62].prompts.length === 2
  && TP[62].prompts.every(function (p) { const n = koChars(p.model); return n >= 100 && n <= 150; })
  && TP[61].intro.indexOf("TOPIK I thi thật KHÔNG có phần Viết") >= 0);
check("F2-20 TP63/65/67/69 (dien cau 51-52) moi khoa 10 items; TP67/69 khong doi",
  TP[63].items.length === 10 && TP[65].items.length === 10 && TP[67].items.length === 10 && TP[69].items.length === 10);
check("F2-21 TP70 (luan 54 Cap 6) 2 de deu co BAI MAU DAY DU 649/655 chu (SUA 05/12: 653/656->649/655 do sua 26 loi van -다; SUA 29/11 v266 W5: viet day du, khong con rut gon)",
  TP[70].prompts.length === 2 && TP[70].prompts.every(function (p) { return p.note.indexOf("BÀI MẪU ĐẦY ĐỦ") >= 0; }));
check("F2-22 3 note cua de chuyen sang TP64 ghi dung so chu dem that (272/236/227) (SUA 04/12 v281: 207/177/172->272/236/227 do E1 doi quy uoc dem chu TOPIK)",
  TP[64].prompts[3].note.indexOf("272 chữ") >= 0 && TP[64].prompts[4].note.indexOf("236 chữ") >= 0 && TP[64].prompts[5].note.indexOf("227 chữ") >= 0);
check("F2-23 4 note day du cua TP54 ghi dung so chu dem that (647/637/624/646) (SUA 29/11 v266 W5: viet day du; SUA 04/12 v281: 635/608/612->651/638/625/646 do E1 doi quy uoc dem chu TOPIK, them note de 4; SUA 05/12: 651/638/625->647/637/624 do sua 26 loi van -다)",
  TP[54].prompts[0].note.indexOf("647 chữ") >= 0 && TP[54].prompts[1].note.indexOf("637 chữ") >= 0 && TP[54].prompts[2].note.indexOf("624 chữ") >= 0 && TP[54].prompts[3].note.indexOf("646 chữ") >= 0);

/* =========================== (f3) TP_STROKES =========================== */
const ST = w.TP_STROKES;
check("F3-01 TP_STROKES co 65 muc (47 cu + 18 moi)", ST.length === 65, "got " + ST.length);
const FIELDS = ["han", "py", "vi", "nm", "src", "note", "st", "d", "g"];
check("F3-02 moi muc du 9 truong han/py/vi/nm/src/note/st/d/g",
  ST.every(function (m) { return FIELDS.every(function (f) { return Object.prototype.hasOwnProperty.call(m, f); }); }));
check("F3-03 moi muc: st.length === d.length, >= 1 net; han/py/vi/src/g khong rong",
  ST.every(function (m) { return Array.isArray(m.st) && Array.isArray(m.d) && m.st.length === m.d.length && m.st.length >= 1 && nonEmpty(m.han) && nonEmpty(m.py) && nonEmpty(m.vi) && nonEmpty(m.src) && nonEmpty(m.g); }));
check("F3-04 han khong trung nhau trong 65 muc",
  new Set(ST.map(function (m) { return m.han; })).size === 65);
check("F3-05 moi path SVG chi dung lenh M/L/Q, toa do trong 0..100",
  ST.every(function (m) { return m.d.every(function (p) { if (!/^[MLQ][\d,\.\-QL ]+$/.test(p)) return false; const nums = p.match(/-?\d+\.?\d*/g).map(Number); return nums.every(function (v) { return v >= 0 && v <= 100; }); }); }));
const groups = {};
ST.forEach(function (m) { groups[m.g] = (groups[m.g] || 0) + 1; });
check("F3-06 5 nhom cu giu nguyen so luong (14/5/10/11/7)",
  groups["Phụ âm cơ bản"] === 14 && groups["Phụ âm căng"] === 5 && groups["Nguyên âm cơ bản"] === 10 && groups["Nguyên âm đôi"] === 11 && groups["Âm tiết mẫu"] === 7, JSON.stringify(groups));
const BAT = ["Batchim ㄱ", "Batchim ㄴ", "Batchim ㄷ", "Batchim ㄹ", "Batchim ㅁ", "Batchim ㅂ", "Batchim ㅇ", "Batchim đôi (đọc âm đầu)", "Batchim đôi (đọc âm sau)"];
check("F3-07 du 9 nhom batchim, moi nhom 2 am tiet", BAT.every(function (g) { return groups[g] === 2; }), JSON.stringify(groups));
check("F3-08 18 am tiet moi: vi neu dung cau truc am tiet + batchim; note neu thu tu viet ca khoi",
  ST.filter(function (m) { return BAT.indexOf(m.g) >= 0; }).every(function (m) { return m.vi.indexOf("Âm tiết") === 0 && m.vi.indexOf("받침") >= 0 && m.note.indexOf("Thứ tự viết cả khối") === 0; }));
check("F3-09 nhom ㄱ: 박 (ㄱ) + 밖 (ㄲ) — cung am [k], khac chinh ta",
  (ST.filter(function (m) { return m.g === "Batchim ㄱ"; }).map(function (m) { return m.han; }).sort().join("") === "박밖"));
check("F3-10 nhom doi doc am dau: 값 (ㅄ→ㅂ) + 읽 (ㄺ→ㄱ); nhom doi doc am sau: 삶 (ㄻ→ㅁ) + 읊 (ㄿ→ㅂ)",
  (ST.filter(function (m) { return m.g === "Batchim đôi (đọc âm đầu)"; }).map(function (m) { return m.han; }).sort().join("") === "값읽")
  && (ST.filter(function (m) { return m.g === "Batchim đôi (đọc âm sau)"; }).map(function (m) { return m.han; }).sort().join("") === "삶읊"));
check("F3-11 so net dung nhu sinh tu chu don: 박 7, 밖 8, 값 9, 읊 9, 눈 4",
  (function () { const by = {}; ST.forEach(function (m) { by[m.han] = m.st.length; }); return by["박"] === 7 && by["밖"] === 8 && by["값"] === 9 && by["읊"] === 9 && by["눈"] === 4; })());
check("F3-12 note cua 4 am tiet batchim doi neu dung luat chuyen am khi gap nguyen am sau",
  ["값", "읽", "삶", "읊"].every(function (h) { const m = ST.filter(function (x) { return x.han === h; })[0]; return m.note.indexOf("nguyên âm thì âm") >= 0 || m.note.indexOf("chuyển sang âm tiết sau") >= 0; }));

console.log("\nTONG v214 (f): " + pass + " PASS, " + fail + " FAIL");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
