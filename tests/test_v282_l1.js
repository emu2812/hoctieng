// v282 L1 (05/12/2026): pin 8 bo Section 1 moi (2 bo x Band 4,5/5,5/6,5/7,0) — chi do, khong sua noi dung.
// Truoc day kho S1 cao nhat chi Band 2,5 nen ca 8 moc thi thu deu dung 2 bo Band 2,5
// idx 16 "Mua vé tàu đi thăm bạn" + idx 17 "Hỏi giờ làm việc của bưu điện trung tâm".
// Sau v282: moi moc lay dung 2 bo theo band cua moc (4.5->4,5; 5.5->5,5; 6.5->6,5; 7.5->7,0).
// SUA 05/12 v282: tich hop that dat khoi V5 o idx 136-137, khoi L1 o idx 138-145
// (push cuoi o dong 160297 chi toi idx 135 goc; gia dinh cu 146-147/148-155 la sai).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v282_l1.js
//   (DIR mac dinh ~/workspace/ielts-rebuild; chi sang ban copy: V282_DIR=<thu muc> node test_v282_l1.js)
// tai ~/workspace/ielts-rebuild/
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.env.V282_DIR || "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  console.log("LOAD OK (" + DIR + ")");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const C = w.__C;
const LP = C.listeningPlus;
const norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

// ---------- 1. Kho: 146 bo cu + 2 bo diagram V5 + 8 bo S1 moi ----------
check("L1: listeningPlus 174 bo (SUA 19/12 v308: 164->174 do +10 bộ Nghe dài C2; SUA 05/12 v284: 156->164 do +8 bo S4; 146 + 2 V5 + 8 moi)", LP.length === 174, "got " + LP.length);

// ---------- 2. idx 138-145: dung band/section/topic, 5 cau, 1 MATCH, text 150-250 tu ----------
const want = [
  [138, "Band 4,5", "Đặt vé xem phim cho cả gia đình"],
  [139, "Band 4,5", "Hỏi về lớp học yoga buổi sáng"],
  [140, "Band 5,5", "Hỏi về tour du lịch biển ba ngày"],
  [141, "Band 5,5", "Đặt bàn nhà hàng cho tiệc sinh nhật"],
  [142, "Band 6,5", "Báo mất thẻ ngân hàng và làm lại thẻ"],
  [143, "Band 6,5", "Hỏi về việc thuê căn hộ"],
  [144, "Band 7,0", "Hỏi về chương trình học bổng du học"],
  [145, "Band 7,0", "Phàn nàn về dịch vụ internet và yêu cầu bồi thường"],
];
want.forEach(([idx, band, topic]) => {
  const b = LP[idx];
  check("idx " + idx + ": Section 1 / " + band + " / " + topic,
    !!b && b.section === "Section 1" && b.band === band && b.topic === topic,
    b ? JSON.stringify([b.section, b.band, b.topic]) : "missing");
  if (!b) return;
  const wc = (b.text || "").split(/\s+/).filter(Boolean).length;
  check("idx " + idx + ": text 150-250 tu", wc >= 150 && wc <= 250, "got " + wc);
  check("idx " + idx + ": co translation tieng Viet day du", (b.translation || "").length > 100);
  check("idx " + idx + ": dung 5 cau hoi", (b.questions || []).length === 5, "got " + (b.questions || []).length);
  check("idx " + idx + ": dung 1 cau MATCH", (b.questions || []).filter(q => q.type === "MATCH").length === 1);
  (b.questions || []).forEach((q, qi) => {
    const tag = "idx " + idx + " q" + (qi + 1) + " [" + q.type + "]";
    check(tag + ": why/whyOrig khong rong + whyU7", !!(q.why || "").trim() && !!(q.whyOrig || "").trim() && q.whyU7 === true);
    if (q.type === "MC" || q.type === "MATCH") {
      check(tag + ": a hop le + o phan biet", Number.isInteger(q.a) && q.a >= 0 && q.a < (q.o || []).length
        && new Set(q.o).size === q.o.length, JSON.stringify(q));
      check(tag + ": why chua dap an dung", norm(q.why).includes(norm(q.o[q.a])));
    } else if (q.type === "COMP" || q.type === "SA") {
      const alts = String(q.answer || "").split("|").map(x => x.trim()).filter(Boolean);
      check(tag + ": answer la chuoi con cua text", alts.length > 0 && alts.some(a => norm(b.text).includes(norm(a))),
        "answer=" + q.answer);
      check(tag + ": why chua dap an dung", norm(q.why).includes(norm(alts[0])));
      if (q.type === "COMP") check(tag + ": q co ___", (q.q || "").includes("___"));
    } else {
      check(tag + ": type MC/MATCH/COMP/SA", false, q.type);
    }
  });
});

// ---------- 3. Topic khong trung voi bat ky bo S1 nao khac ----------
// SUA 05/12 v282 (verifier doc lap): idx 142 Q1 why/whyOrig khong duoc bia
// chi tiet "sang nay kiem tra tui thi khong thay the" (text chi noi anh Hung
// kiem tra TAI KHOAN sang nay, khong kiem tra tui).
const q142 = LP[142].questions[0];
check("idx 142 q1: why/whyOrig khong bia 'kiem tra tui' + bam dung text (toi hom qua) (SUA 07/12 v286: why SYS-1 regen trich nguyen van audio tieng Anh 'yesterday evening' thay vi viet 'tối hôm qua'; whyOrig van 'tối hôm qua')",
  !q142.why.includes("kiểm tra túi") && !q142.whyOrig.includes("kiểm tra túi")
  && (q142.why.includes("tối hôm qua") || q142.why.includes("yesterday evening")) && q142.whyOrig.includes("tối hôm qua"),
  JSON.stringify(q142.why).slice(0, 160));
const s1topics = {};
LP.forEach((x, i) => { if (x.section === "Section 1") { if (s1topics[x.topic] !== undefined) s1topics[x.topic] = -1; else s1topics[x.topic] = i; } });
want.forEach(([idx, , topic]) => check("topic idx " + idx + " duy nhat trong kho S1", s1topics[topic] === idx));

// ---------- 4. buildMockRun 8 moc: Section 1 chi gom bo dung band moc, khong con Band 2,5 ----------
const miles = ["4.5", "5.5", "6.5", "7.5", "GT-4.5", "GT-5.5", "GT-6.5", "GT-7.5"];
const wantBand = { "4.5": "Band 4,5", "5.5": "Band 5,5", "6.5": "Band 6,5", "7.5": "Band 7,0" };
const wantTopics = {
  "4.5": ["Đặt vé xem phim cho cả gia đình", "Hỏi về lớp học yoga buổi sáng"],
  "5.5": ["Hỏi về tour du lịch biển ba ngày", "Đặt bàn nhà hàng cho tiệc sinh nhật"],
  "6.5": ["Báo mất thẻ ngân hàng và làm lại thẻ", "Hỏi về việc thuê căn hộ"],
  "7.5": ["Hỏi về chương trình học bổng du học", "Phàn nàn về dịch vụ internet và yêu cầu bồi thường"],
};
miles.forEach(m => {
  const key = m.replace("GT-", "");
  const run = get("buildMockRun('" + m + "')");
  const s1 = run.listen.groups.filter(g => (g.item.section || "") === "Section 1");
  const bands = s1.map(g => g.item.band);
  const topics = s1.map(g => g.item.topic);
  const nq = s1.reduce((n, g) => n + g.questions.length, 0);
  check("mock " + m + ": S1 dung 2 bo " + wantBand[key],
    s1.length === 2 && bands.every(b => b === wantBand[key]), JSON.stringify(bands));
  check("mock " + m + ": S1 dung 2 topic moi (" + wantTopics[key].join(" | ") + ")",
    topics.length === 2 && wantTopics[key].every(t => topics.includes(t)), JSON.stringify(topics));
  check("mock " + m + ": S1 dung 10 cau", nq === 10, "got " + nq);
  check("mock " + m + ": S1 khong con bo Band 2,5 nao", !bands.some(b => b === "Band 2,5"), JSON.stringify(bands));
});

console.log("TOTAL:", total, "FAIL:", fails);
process.exit(fails ? 1 : 0);
