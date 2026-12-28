// backup_path.js — tra duong dan kep cho file backup cu (GA-fix v321, 28/12/2026).
// Goc: ngay 27/12 parent doi 284 thu muc cu vao luu-tru-web-cu/ tren VM;
// test doi sang ".../luu-tru-web-cu/backup-vNNN-pre/..." -> chay duoc tren VM
// nhung GAY tren GA (run 52202082618: 54 file exit!=0, tat ca ENOENT duong dan
// nay). Repo khong co luu-tru-web-cu; run-shard.sh chi symlink cac thu muc
// backup-*/ trong repo ra /home/hatch/workspace/, $STAGE, /tmp/.
// resolveBackupPath(p): tra ve p neu ton tai (VM — giu nguyen hanh vi cu);
// neu khong, thu p bo "/luu-tru-web-cu" (GA — duong dan trong repo/symlink);
// neu ca hai khong ton tai, tra ve p goc de loi ENOENT hien dung duong dan goc.
// Helper chung duy nhat — moi test dung duong dan backup deu require file nay,
// khong tu tra duong dan rieng tung cho.
"use strict";
const fs = require("fs");
function resolveBackupPath(p) {
  if (typeof p !== "string" || !p) return p;
  try { if (fs.existsSync(p)) return p; } catch (e) { /* thu phuong an 2 */ }
  if (p.indexOf("/luu-tru-web-cu/") !== -1) {
    const alt = p.replace("/luu-tru-web-cu/", "/");
    try { if (fs.existsSync(alt)) return alt; } catch (e) { /* tra ve p goc */ }
  }
  return p;
}
module.exports = { resolveBackupPath };
