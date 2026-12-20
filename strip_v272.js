/* stripV272 — SUA 02/12 v272: strip thay doi v272 truoc khi so v202 voi
   backup-v201-pre. v272 viet lai mock TOPIK II (Nghe/Doc 25->50 cau) + Doc
   TOPIK I Q1-15: du lieu mock da duoc strip san (TP_MOCK2_L/R, TP_MOCK3_L/R
   nam trong vung stripV265; khoi push 2 cau cu nam trong vung stripV268 H520;
   typo "여자: 여자:" nam trong du lieu mock); chi con 1 dong con lai lech:
   comment tong so cau mock (52 -> 104) — map 1:1 ve dang cu.
   Ap ca 2 phia: BAK khong co dong moi nen no-op.
   Noi dung da kiem o test_v272_tp_mock2_L.js (27/0) + test_v272_tp_mock2_R.js (57/0).
   Strip 1:1 nen thu tu chuoi khong quan trong (khong dong nao khac cham toi dong nay). */
function stripV272(lines, normLine202) {
  let out = lines.slice();
  function mustOne(sub) { var r = []; for (var i = 0; i < out.length; i++) if (out[i].indexOf(sub) >= 0) r.push(i); return r.length === 1 ? r[0] : -1; }
  var i;
  /* (1) comment tong so cau mock TOPIK II: 52 -> 104 ve dang cu. */
  i = mustOne("TOPIK II mock (TP_MOCK2_L/R/W): 50 Nghe + 50 Doc + 4 Viet = 104.");
  if (i >= 0) out[i] = "//  TOPIK II mock (TP_MOCK2_L/R/W): 25 Nghe + 25 Doc + 2 Viet = 52.";
  return out;
}
module.exports = { stripV272: stripV272 };
