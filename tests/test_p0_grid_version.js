/* test_p0_grid_version.js — P0-5: lưới kiểm BANG_KIEM_DU_DUNG.md có version + changelog (máy).
   Bẫy (NG-1/NG-5, kiểm chứng §3a): lưới được cập nhật tới 06/12 rồi ngừng 13 ngày trong lúc
   định nghĩa thay đổi (các quyết Linh 12:51/13:03/13:10/13:23–13:33 19/12) mà không ai bắt
   buộc ghi changelog — cơ chế changelog đã tồn tại nhưng không được dùng. Từ v1.1, version
   + changelog là bắt buộc và được probe kiểm.
   Chạy: cd ~/workspace/ielts-rebuild && node test_p0_grid_version.js
   Dry-run: P0_GRID_DIR=/tmp/p0_grid_fixture node test_p0_grid_version.js — chạy trên bản
   sao lưới (dùng để chứng minh probe FAIL khi version/cell/changelog bị gỡ). */
const fs = require("fs");
const path = require("path");
const DIR = process.env.P0_GRID_DIR || "/home/hatch/workspace/ielts-rebuild";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : String(extra).slice(0, 400)); } else { console.log("PASS:", name); } }

const mdPath = path.join(DIR, "BANG_KIEM_DU_DUNG.md");
const jsonPath = path.join(DIR, "bang_kiem_version.json");
let md = "", ver = null;
try { md = fs.readFileSync(mdPath, "utf8"); } catch (e) { console.log("LOAD FAIL md:", e.message); process.exit(1); }
try { ver = JSON.parse(fs.readFileSync(jsonPath, "utf8")); } catch (e) { console.log("LOAD FAIL json:", e.message); process.exit(1); }

check("grid: bang_kiem_version.json có version", typeof ver.version === "string" && ver.version.length > 0, JSON.stringify(ver.version));
check("grid: bang_kiem_version.json có ngày cập nhật", typeof ver.updated === "string" && /^\d{4}-\d{2}-\d{2}$/.test(ver.updated), JSON.stringify(ver.updated));
const mdVer = (md.match(/\*\*Phiên bản lưới:\*\*\s*(v[\d.]+)/) || [])[1];
check("grid: md có dòng phiên bản lưới", !!mdVer, "không tìm thấy dòng '**Phiên bản lưới:** vX.Y'");
check("grid: version md khớp version JSON", !!mdVer && mdVer === ver.version, "md=" + mdVer + " json=" + ver.version);
check("grid: §N có mục thay đổi 19/12/2026", /\|\s*19\/12\/2026\s*\|/.test(md), "không tìm thấy hàng | 19/12/2026 | trong §N");
check("grid: §N mục 19/12 nhắc lên v1.1", /19\/12\/2026[\s\S]{0,600}v1\.1/.test(md), "");
const NEW_CELLS = ["DU-C-15", "DU-EN-18", "DU-TP-20", "DG-20", "DG-21"];
NEW_CELLS.forEach(c => {
  check("grid: ô mới " + c + " tồn tại trong lưới", new RegExp("\\| " + c + " \\|").test(md), "không tìm thấy hàng | " + c + " |");
});
check("grid: §O (verifier ghi rõ phiên bản lưới) tồn tại", /## §O\. VERIFIER GHI RÕ PHIÊN BẢN LƯỚI/.test(md), "");
check("grid: §M tổng mục kiểm khớp JSON (119)", /119 mục/.test(md) && ver.counts && ver.counts.total === 119, "json total=" + (ver.counts && ver.counts.total));
check("grid: §M 82 ô DU khớp JSON", /82 ô DU/.test(md) && ver.counts && ver.counts.DU === 82, "json DU=" + (ver.counts && ver.counts.DU));
check("grid: §M 29 tiêu chí DG khớp JSON", /29 tiêu chí DG/.test(md) && ver.counts && ver.counts.DG === 29, "json DG=" + (ver.counts && ver.counts.DG));
check("grid: danh sách ô mới trong JSON khớp lưới", Array.isArray(ver.new_cells_v1_1) && NEW_CELLS.every(c => ver.new_cells_v1_1.indexOf(c) >= 0), JSON.stringify(ver.new_cells_v1_1));

console.log("TONG " + total + " PASS " + (total - fails) + " FAIL " + fails);
process.exit(fails ? 1 : 0);
