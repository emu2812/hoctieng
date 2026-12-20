/* stripV273 — SUA 02/12 v273: strip thay doi v273 truoc khi so v202 voi
   backup-v201-pre. v273 doi content-new.js o 3 cho (ngoai cac vung strip san):
   (1) RB_BAND_TABLE Nghe 5.5: 19 -> 18 (scoring Wellington; test_v273_scoring 55/0)
       — map 1:1 ve dang cu o day; (2) TC_WRITE +14 bai w14-w27 + TC_STAGES
       (da strip boi stripV214Cur, token w8-w27); (3) interleaveStage450: guard
       298->301 + ORDER "o" truoc "w" + 1 dong ghi chu C1 — nam trong ham
       interleaveStage450, da strip boi stripV267 (12) sau khi sua dieu kien span
       46 -> 40-60 dong (v273 them 1 dong ghi chu nen ham dai 47 dong).
   Ap ca 2 phia: BAK khong co [18, 5.5] nen no-op.
   Strip 1:1 nen thu tu chuoi khong quan trong (khong dong nao khac cham toi dong nay). */
function stripV273(lines, normLine202) {
  let out = lines.slice();
  function mustOne(sub) { var r = []; for (var i = 0; i < out.length; i++) if (out[i].indexOf(sub) >= 0) r.push(i); return r.length === 1 ? r[0] : -1; }
  var i;
  /* (1) RB_BAND_TABLE Nghe 5.5: [18, 5.5] -> [19, 5.5] (dang cu v200). */
  i = mustOne("listening: [[39, 9.0]");
  if (i >= 0) out[i] = out[i].split("[18, 5.5]").join("[19, 5.5]");
  return out;
}
module.exports = { stripV273: stripV273 };
