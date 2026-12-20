// Test dot 16 PHAN 1 (31/10/2026) — nhan Section Nghe dai.
// Assert: (1) Band 5,0: moi bai deu Section 3 (8 bai: 6 bai goc da doi tu DOT T-V6
// 28/10 + 2 bai moi doi dot 16); (2) Band 5,5: moi bai deu Section 3 (8 bai);
// (3) Band 6,5: khong con S1/S2 (chi S3/S4); (4) pool thi thu Nghe moi Section co
// >= 10 cau non-TF (mock can 10 cau/Section); (5) tong LP giu 74, khong doi noi
// dung/band; (6) ID video cam = 0 ca 2 file.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand16_section.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "ielts", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__LP=CONTENT.listeningPlus;");
const LP = w.eval("__LP");
const byBand = b => LP.filter(r => r.band === b);
const b50 = byBand("Band 5,0"), b55 = byBand("Band 5,5"), b65 = byBand("Band 6,5");
check("P1a Band 5,0: 11 bai, 10 Section 3 + 1 Section 4 (bo flow-chart E02) (SUA 28/11 v266 E02: +1 bo flow-chart Section 4; SUA 31/10 dot expand18: +2)", b50.length === 11 && b50.filter(r => r.section === "Section 3").length === 10 && b50.filter(r => r.section === "Section 4").length === 1,
  b50.length + " bai: " + b50.map(r => r.section).join(","));
check("P1b 2 bai moi dot 16 da ve Section 3 (khach san, thu vien)",
  ["Đặt phòng khách sạn qua điện thoại", "Thông báo ở thư viện"].every(t => {
    const r = LP.find(x => x.topic === t); return r && r.band === "Band 5,0" && r.section === "Section 3";
  }));
check("P1c 6 bai goc T-V6 van Section 3",
  ["Đặt lịch khám với Bác sĩ Lan", "Đăng ký lớp học nấu ăn tại trung tâm cộng đồng", "Bệnh nhân đặt lịch khám qua điện thoại", "Đăng ký thẻ thư viện khu phố", "Hỏi về lớp học bơi cho trẻ em", "Hướng dẫn tham quan nhà văn hóa khu phố"].every(t => {
    const r = LP.find(x => x.topic === t); return r && r.section === "Section 3";
  }));
check("P1d Band 5,5: 14 bai, 10 Section 3 + 1 Section 2 (bo labelling) + 2 Section 1 (bo S1 moi v282) + 1 Section 4 (bo flow-chart E02) (SUA 28/11 v266 E02: +1 bo flow-chart Section 4; SUA 28/11 v265: +1 bo labelling Section 2 — IELTS Listening Section 2 la labelling ban do; SUA 31/10 dot expand18: +2; SUA 05/12 v282: 12->14 do L1 +2 bo S1 Band 5,5 idx 140-141)", b55.length === 14 && b55.filter(r => r.section === "Section 3").length === 10 && b55.filter(r => r.section === "Section 2").length === 1 && b55.filter(r => r.section === "Section 1").length === 2 && b55.filter(r => r.section === "Section 4").length === 1,
  b55.length + " bai: " + b55.map(r => r.section).join(","));
check("P1e Band 6,5: 16 bai, 7 S3 + 6 S4 + 2 S1 moi v282 + 1 S2 moi V5 (SUA 29/11 v268 V5: +1 bo Nghe Section 2; SUA 31/10 dot expand18: +3; SUA 05/12 v282: 11->14 do L4 +1 bo diagram S4 idx 136 + L1 +2 bo S1 idx 142-143; SUA 05/12 v284: 14->16 do +2 bo S4 moi v284 (S4 4->6)", b65.length === 16 && b65.filter(r => r.section === "Section 3").length === 7 && b65.filter(r => r.section === "Section 4").length === 6 && b65.filter(r => r.section === "Section 1").length === 2 && b65.filter(r => r.section === "Section 2").length === 1,
  b65.length + " bai: " + b65.map(r => r.section).join(","));
check("P1f Bai 6,5 S2 cu da ve Section 3",
  (function () { const r = LP.find(x => x.topic === "Giới thiệu khóa đào tạo kỹ năng thuyết trình cho nhân viên"); return r && r.band === "Band 6,5" && r.section === "Section 3"; })());
[1, 2, 3, 4].forEach(sec => {
  const items = LP.filter(r => parseInt(String(r.section || "").replace(/[^0-9]/g, ""), 10) === sec);
  const nonTF = items.reduce((n, r) => n + (r.questions || []).filter(q => q.type !== "TF").length, 0);
  check("P1g Pool Section " + sec + " du >= 10 cau non-TF cho mock", nonTF >= 10, "items=" + items.length + " nonTF=" + nonTF);
});
check("P1h Tong LP 174 bai (SUA 29/11 v268 V5: 144 + 2 bo moi idx 144/145; SUA 28/11 v266 E02: 136 + 8 bo completion; SUA 28/11 v265: 130 + 6 bo labelling; SUA 31/10 dot expand18: 74 + 56 bai moi; SUA 05/12 v282: 146->156 do V5+L4 +2 bo diagram idx 136-137 + L1 +8 bo S1 idx 138-145; SUA 05/12 v284: tong LP 156->164 do +8 bo S4 moi v284; SUA 19/12 v308: tong LP 164->174 (+10 bộ Nghe dài C2))", LP.length === 174, LP.length);
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const both = fs.readFileSync(DIR + "/index.html", "utf8") + fs.readFileSync(DIR + "/content-new.js", "utf8");
check("P1i ID video cam = 0 ca 2 file", BANNED.every(id => both.indexOf(id) < 0));
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
