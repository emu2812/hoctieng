/* test_p0_standards_registry.js — SP-8 (NG-13): registry nguồn chuẩn có hạn kiểm lại.
   Danh sách chuẩn thay thế đã cũ / không chính thức (NIKL 2003 đã 23 năm; CEFR-J là thước
   thay thế; EGP chưa phủ; Barron's 600 là nguồn phụ) — ngay cả kiểm hoàn hảo theo các danh
   sách này, độ đúng vẫn bị chặn bởi chất lượng của danh sách. Registry ghi vintage + version
   + ngày kiểm lại; probe FAIL khi một danh sách quá hạn kiểm lại mà chưa được xem xét.
   Chạy: cd ~/workspace/ielts-rebuild && node test_p0_standards_registry.js
   Dry-run: P0_REGISTRY=/tmp/p0_registry_fixture.json node test_p0_standards_registry.js —
   chạy trên bản sao registry (đổi 1 mục quá hạn / xóa 1 trường để chứng minh probe FAIL). */
const fs = require("fs");
const path = require("path");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const REG_PATH = process.env.P0_REGISTRY || path.join(DIR, "standards_registry.json");
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : String(extra).slice(0, 400)); } else { console.log("PASS:", name); } }
let reg;
try { reg = JSON.parse(fs.readFileSync(REG_PATH, "utf8")); } catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const today = new Date().toISOString().slice(0, 10);
check("registry: có version + ngày cập nhật", reg.version === 1 && typeof reg.updated === "string", JSON.stringify({ v: reg.version, u: reg.updated }));
check("registry: có danh sách (ít nhất 10 mục)", Array.isArray(reg.lists) && reg.lists.length >= 10, "lists=" + (reg.lists && reg.lists.length));
const EXPECTED_IDS = ["NIKL-2003", "CEFR-J-1.6", "EGP", "Octanove-C1C2-1.0", "ETS-IIBC-1154", "Barrons-600", "GF-0025-2021", "GF-0023-2020", "ETS-TOEIC-Handbook", "NIIED-TOPIK", "ielts-org-IDP"];
check("registry: đủ 11 danh sách đã biết", EXPECTED_IDS.every(id => reg.lists.some(l => l.id === id)),
  "thiếu: " + EXPECTED_IDS.filter(id => !reg.lists.some(l => l.id === id)).join(","));
const missingFields = [];
reg.lists.forEach(l => {
  ["id", "name", "kind", "vintage", "version", "last_reviewed", "review_due"].forEach(f => {
    if (!l[f]) missingFields.push(l.id + ":" + f);
  });
  if (l.kind !== "official" && l.kind !== "substitute") missingFields.push(l.id + ":kind?");
});
check("registry: mọi mục đủ trường (id/name/kind/vintage/version/last_reviewed/review_due)", missingFields.length === 0, "thiếu: " + missingFields.slice(0, 8).join(", "));
const overdue = reg.lists.filter(l => l.review_due < today);
check("registry: không danh sách nào quá hạn kiểm lại (hôm nay " + today + ")", overdue.length === 0,
  "quá hạn: " + overdue.map(l => l.id + " (due " + l.review_due + ")").join(", "));
const substitutes = reg.lists.filter(l => l.kind === "substitute");
check("registry: danh sách thay thế được ghi rõ kind=substitute", substitutes.length >= 3,
  "substitutes=" + substitutes.map(l => l.id).join(","));
const gf = reg.lists.find(l => l.id === "GF-0023-2020");
check("registry: GF 0023-2020 đã có bản gốc + đối chiếu xong (v318) + hạn kiểm lại 2027-06-25",
  !!gf && /ĐÃ CÓ BẢN GỐC/.test(gf.note || "") && !/CHƯA CÓ BẢN GỐC/.test(gf.note || "") && /2\.115\/2\.115/.test(gf.note || "") && gf.review_due === "2027-06-25",
  gf ? "due=" + gf.review_due + " note=" + String(gf.note).slice(0, 80) : "thiếu mục GF-0023-2020");
console.log("TONG " + total + " PASS " + (total - fails) + " FAIL " + fails);
process.exit(fails ? 1 : 0);
