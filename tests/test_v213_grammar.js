/* Probe v213 dot C — ngu phap moi + rut gon explain + viet lai explain phat am.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v213_grammar.js
   (PROBE_BASE mac dinh: thu muc hien tai neu co content-new.js, neu khong thi
   /home/hatch/workspace/ielts-rebuild). Khong day live. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
let BASE = process.env.PROBE_BASE || "";
if (!BASE || !fs.existsSync(path.join(BASE, "content-new.js"))) {
  const cwd = process.cwd();
  BASE = fs.existsSync(path.join(cwd, "content-new.js")) ? cwd : "/home/hatch/workspace/ielts-rebuild";
}
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const g71 = fs.readdirSync(BASE).filter(function (f) { return /^g71_.*\.js$/.test(f); }).sort()
  .map(function (f) { return fs.readFileSync(BASE + "/" + f, "utf8"); }).join("\n");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function wc(s) { return (s || "").split(/\s+/).filter(Boolean).length; }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71 + "\nwindow.__CONTENT = CONTENT;");
const G = function (expr) { return w.eval(expr); };

/* ---- A. ZH: 181 -> 423 muc, quiz 1087 -> 2539 (242x6) ---- */
/* SUA 23/11 v244: 423 -> 428 muc (+5 muc moi v244-l2-52/53/54, v244-l3-47/48), quiz 2539 -> 2677 (+30 muc moi + 108 cau them vao muc cu) */
/* SUA 25/11 v255: quiz 2677 -> 2696 (+19 cau appendQuiz L4 doi chieu GF0025-2021) */
check("A1 ZH_GRAMMAR.length = 543 (181 + 242 v218 GF0025-2021 + 5 v244 + 115 v327 HSK 3.0) (SUA 29/12 v327: 428->543)", G("ZH_GRAMMAR.length") === 543, "n=" + G("ZH_GRAMMAR.length"));
check("A2 ZH quiz tong = 3450 (1087 + 242x6 + 5x6 + 108 cau them v244 + 19 cau them v255 + 287 cau HSK7 v327 + 64 cau them vao muc cu qua partial v327 + 403 cau A2 v329) (SUA 30/12 v329: 3047->3450 do +403 quiz A2 (115 mục hsk25- lên 6 quiz/mục); SUA 29/12 v327: 2696->3047; SUA 23/11 v244; SUA 25/11 v255)",
  G("ZH_GRAMMAR.reduce((s,x)=>s+x.quiz.length,0)") === 3450,
  "n=" + G("ZH_GRAMMAR.reduce((s,x)=>s+x.quiz.length,0)"));
const ZH_NEW_IDS = ["zh19g-shi-de", "zh19g-diedong-ci", "zh19g-yi-jiu", "zh19g-nandao-ma", "zh19g-bi-v-de", "zh19g-keneng-buyu", "zh19g-jiushi-ye", "zh19g-gen-xiangbi", "zh19g-cong-kan-dao-wei", "zh19g-fei-bu-ke", "zh19g-ben-ci", "zh19g-huo-wu", "zh19g-fuci-shijian", "zh19g-yiqian-yihou-dang", "zh19g-gengjia-ji", "zh19g-youyu", "zh19g-zou-jieguo", "zh19g-benlai-cengjing-conglai", "zh19g-yaoshi-jiu", "zh19g-buru", "zh19g-zaiye-bu-zenme-dou", "zh19g-lianci-wen", "zh19g-zhuci-wen", "zh19g-liangci-die"];
check("A3 du 24 id ZH moi, khong trung", ZH_NEW_IDS.every(function (id) { return G("ZH_GRAMMAR.filter(x=>x.id==='" + id + "').length") === 1; }),
  "thieu/trung: " + ZH_NEW_IDS.filter(function (id) { return G("ZH_GRAMMAR.filter(x=>x.id==='" + id + "').length") !== 1; }).join(","));
check("A4 24 muc ZH moi: moi muc >=4 vi du + >=6 quiz 4 lua chon co why + speak + note chuan (SUA 23/11 v244: 4 muc duoc bo sung vi du/quiz — fuci-shijian 7/9, yiqian-yihou-dang 6/8, gengjia-ji 7/9, zaiye-bu-zenme-dou 5/7; kiem >= thay vi ==; SUA 15/12 v302 ZH-20: zh19g-yi-jiu [171] dung dang note bien dieu 一 viet thanh goc; SUA 01/01 v336: fix-zh v2 — 7 muc doi duoi note C1 'the tu vung viet theo bien dieu (bu/yi/yi)', zh19g-yi-jiu doi dang note L moi 'viet theo bien dieu (yi/yi)')",
  ZH_NEW_IDS.every(function (id) {
    const it = G("ZH_GRAMMAR.find(x=>x.id==='" + id + "')");
    return it && it.examples.length >= 4 && it.quiz.length >= 6 && it.quiz.every(function (q) { return q.o.length === 4 && q.a >= 0 && q.a < 4 && q.why; })
      && it.speak && (it.note === "Nhãn HSK là mức đặt theo trình độ." || it.note === "Nhãn HSK là mức đặt theo trình độ. Chú thích biến điệu: 一/不 trong bài viết theo cách đọc (yí/yì/bú) để bạn đọc đúng ngay — cách viết này được phép trong dạy học (GB/T 16159-2012 §6.5.2); mặc định vẫn viết thanh gốc (yī/bù)." || it.note === "Nhãn HSK là mức đặt theo trình độ. Chú thích biến điệu: 一 trong bài viết theo thanh gốc (yī); khi đọc, 一 biến điệu theo âm tiết sau — trước thanh 4 đọc yí, trước thanh 1/2/3 đọc yì (vd 我一回家 đọc yì, 他一看到我 đọc yí); cách viết thanh gốc này được phép trong dạy học (GB/T 16159-2012 §6.5.2)." || it.note === "Nhãn HSK là mức đặt theo trình độ. Chú thích biến điệu: 一/不 trong bài viết theo cách đọc (yí/yì/bú) để bạn đọc đúng ngay — cách viết này được phép trong dạy học (GB/T 16159-2012 §6.5.2); thẻ từ vựng viết theo biến điệu (bú/yí/yì)." || it.note === "Nhãn HSK là mức đặt theo trình độ. Chú thích biến điệu: 一 trong bài viết theo biến điệu (yí/yì) — theo ngoại lệ tài liệu dạy học (GB/T 16159-2012 §6.5.2); thẻ từ vựng cũng viết theo biến điệu. (vd 我一回家 viết yì, 他一看到我 viết yí)"); /* SUA v268 V12: 7/24 muc moi them annotation bien dieu vao note */ /* SUA 15/12 v302 ZH-20: muc zh19g-yi-jiu [171] dung dang note bien dieu 一 viet theo thanh goc (AUDIT_NGU_PHAP_V302.md ZH-20; probe jsdom: ex=4 quiz=6 speak=true, chi note doi) */ /* SUA 01/01 v336: them 2 dang note moi cua fix-zh v2 (do bang ham that tu content-new.js da sua: 7 muc dang C1 moi + zh19g-yi-jiu dang L moi) */
  }));
check("A5 muc #112 (idx 112, zh18g-jieguo-buyu-gaoji): title/rule co 坏, 5 vi du, 7 quiz",
  (function () {
    const it = G("ZH_GRAMMAR[112]");
    return it.id === "zh18g-jieguo-buyu-gaoji" && it.title.indexOf("坏") >= 0 && it.rule.indexOf("坏") >= 0
      && it.examples.length === 5 && it.examples.some(function (e) { return e.indexOf("弄坏") >= 0; })
      && it.quiz.length === 7 && it.quiz.some(function (q) { return q.q.indexOf("弄坏") >= 0; });
  })(), "title=" + G("ZH_GRAMMAR[112].title") + " ex=" + G("ZH_GRAMMAR[112].examples.length") + " quiz=" + G("ZH_GRAMMAR[112].quiz.length"));
/* 5 diem P2-9 bao cao ghi thieu nhung THUC RA DA CO — khong them muc moi */
check("A6 5 diem da co con nguyen: #121 duo-zhuangyu, #132 quxiang-kuozhan (co 下去), #154/#155 binyu-yuyi-5/6",
  G("ZH_GRAMMAR[121].id") === "zh18g-duo-zhuangyu"
  && G("ZH_GRAMMAR[132].id") === "zh18g-quxiang-kuozhan" && G("ZH_GRAMMAR[132].rule").indexOf("下去") >= 0
  && G("ZH_GRAMMAR[154].id") === "zh19g-binyu-yuyi-5" && G("ZH_GRAMMAR[155].id") === "zh19g-binyu-yuyi-6",
  "121=" + G("ZH_GRAMMAR[121].id") + " 132=" + G("ZH_GRAMMAR[132].id") + " 154=" + G("ZH_GRAMMAR[154].id") + " 155=" + G("ZH_GRAMMAR[155].id"));

/* ---- B. EN: 148 -> 149, quiz 1260 -> 1266 ---- */
/* SUA 20/11 v225: 149 -> 161, quiz 1266 -> 1386 (+12 muc ngu phap EN C2 moi) */
check("B1 EN grammar = 161 (SUA 20/11 v225: +12 muc ngu phap EN C2 moi)", G("__CONTENT.grammar.length") === 161, "n=" + G("__CONTENT.grammar.length"));
check("B2 EN quiz tong = 1386 (SUA 20/11 v225: +120 cau 12 muc EN C2 moi)", G("__CONTENT.grammar.reduce((s,x)=>s+x.quiz.length,0)") === 1386,
  "n=" + G("__CONTENT.grammar.reduce((s,x)=>s+x.quiz.length,0)"));
check("B3 EN co muc narrative tenses (ke chuyen bang thi qua khu), explain <=150 chu, 6 quiz",
  (function () {
    const it = G("__CONTENT.grammar.find(x=>x.name.indexOf('Kể chuyện bằng thì quá khứ')>=0)");
    return !!it && it.level === "Band 5,0" && wc(it.explain) <= 150 && it.examples.length >= 2 && it.quiz.length === 6;
  })());

/* ---- C. TC: 34 -> 35, quiz 204 -> 210 ---- */
check("SUA 31/12 v332: TC_GRAMMAR 58->60 do +2 muc g58/g59 A13; C1 TC_GRAMMAR = 60 (SUA 21/12 v310 GĐ3: 52 -> 58 do F3 them 6 tram TC A1/C1; SUA 19/12 v308: 40 -> 52 do Đợt A them 12 muc ngu phap TC; SUA 27/11 v262: 35 -> 40)", G("TC_GRAMMAR.length") === 60, "n=" + G("TC_GRAMMAR.length"));
check("SUA 31/12 v332: quiz TC 348->360 do +2 muc x 6 cau A13; C2 TC quiz tong = 360 (SUA 21/12 v310 GĐ3: 312 -> 348 do F3 them 6 tram x 6 quiz; SUA 19/12 v308: 240 -> 312 do Đợt A; SUA 27/11 v262: 210 -> 240)", G("TC_GRAMMAR.reduce((s,x)=>s+x.quiz.length,0)") === 360,
  "n=" + G("TC_GRAMMAR.reduce((s,x)=>s+x.quiz.length,0)"));
check("C3 TC co muc phan tu interested/interesting, 6 quiz",
  (function () {
    const it = G("TC_GRAMMAR.find(x=>x.name.indexOf('interested/interesting')>=0)");
    return !!it && it.quiz.length === 6 && it.examples.length >= 2 && !!it.rule;
  })());

/* ---- D. TP: 128 -> 130, quiz 768 -> 780 ---- */
check("SUA 31/12 v332: TP_GRAMMAR 325->327 do +2 muc g325/g326 A13; D1 TP_GRAMMAR = 327 (SUA 27/11 v263: +102; SUA v259: +73)", G("TP_GRAMMAR.length") === 327, "n=" + G("TP_GRAMMAR.length"));
check("SUA 31/12 v332: quiz TP 1950->1962 do +2 muc x 6 cau A13; D2 TP quiz tong = 1962 (SUA 27/11 v263: +612; SUA v259: +438)", G("TP_GRAMMAR.reduce((s,x)=>s+x.quiz.length,0)") === 1962,
  "n=" + G("TP_GRAMMAR.reduce((s,x)=>s+x.quiz.length,0)"));
check("D3 TP co muc 아/어서 va (으)니까, moi muc 6 quiz",
  (function () {
    const a = G("TP_GRAMMAR.find(x=>x.name.indexOf('아/어서')>=0)");
    const b = G("TP_GRAMMAR.find(x=>x.name.indexOf('(으)니까')>=0)");
    return !!a && !!b && a.quiz.length === 6 && b.quiz.length === 6;
  })());

/* ---- E. Viec 4: 11 explain EN tai cac chi so <=150 chu ---- */
const LONG_IDX = [44, 48, 49, 131, 134, 137, 142, 143, 145, 146, 147];
check("E1 11 explain EN (idx 44,48,49,131,134,137,142,143,145,146,147) deu <=150 chu",
  LONG_IDX.every(function (i) { return wc(G("__CONTENT.grammar[" + i + "].explain")) <= 150; }),
  LONG_IDX.map(function (i) { return i + ":" + wc(G("__CONTENT.grammar[" + i + "].explain")); }).join(" "));
check("E2 11 explain moi deu bat dau bang 'Ví dụ trước:'",
  LONG_IDX.every(function (i) { return (G("__CONTENT.grammar[" + i + "].explain") || "").indexOf("Ví dụ trước:") === 0; }));

/* ---- F. Viec 5: 12 explain RB_PRON_TOPICS dang 'Ví dụ trước: ... Quy tắc: ...' ---- */
check("F1 RB_PRON_TOPICS = 13 muc, explain deu bat dau 'Ví dụ trước:' (SUA 20/11 v225: +1 chu de C2 Band 8,5 moi)",
  G("RB_PRON_TOPICS.length") === 13 && G("RB_PRON_TOPICS.every(t=>t.explain.indexOf('Ví dụ trước:')===0)"));
check("F2 RB_PRON_TOPICS_BY_BAND (sau khi ap FIX) cung vay — FIX khong khoi phuc explain cu",
  G("Object.keys(RB_PRON_TOPICS_BY_BAND).length") === 13 &&
  G("Object.keys(RB_PRON_TOPICS_BY_BAND).every(b=>RB_PRON_TOPICS_BY_BAND[b].explain.indexOf('Ví dụ trước:')===0)"));
check("F3 title/examples/quiz cua 13 muc RB con nguyen (chi doi explain) (SUA 20/11 v225: +1 muc)",
  G("RB_PRON_TOPICS[0].title") === "Phát âm — Trọng âm từ" && G("RB_PRON_TOPICS[0].examples.length") === 3 && G("RB_PRON_TOPICS[0].quiz.length") === 2
  && G("RB_PRON_TOPICS_BY_BAND['Band 2,5'].title") === "Phát âm — Trọng âm từ (tiếp) + trọng âm câu (mở đầu)");

/* ---- G. Khong co chuoi cam trong 2 file da patch ---- */
const BAD = ["W", "a", "v", "2", "V", "e", "c", "2"].join("");
check("G1 khong co chuoi cam trong content-new.js/content.js", contentNewSrc.indexOf(BAD) < 0 && contentSrc.indexOf(BAD) < 0);

console.log("\nTONG GRAMMAR v213 dot C (" + BASE + "): " + pass + " PASS, " + fail + " FAIL");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
