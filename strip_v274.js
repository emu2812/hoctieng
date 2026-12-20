/* stripV274 — SUA 02/12 v274: strip thay doi v274 (don trung EN) truoc khi so v202 voi
   backup-v201-pre. v274 doi content-new.js o 2 cho (ngoai cac vung strip san):
   (1) khoi 25 dong moi o dong 104151-104175 (comment "v274 dedup" + IIFE dropVocab
       cat 14 the bang splice) — chi co o CUR, loai ca khoi; BAK khong co marker nen no-op.
       Khoi nay chen giua lam lech toan bo rest-lines sau no (44.313 dong lech).
   (2) 4 P-block use/err EN v197-v200 (bo 25,26,27,60,61,62,96,101,102,103,106): muc
       bi xoa cho the don + chi so lech + 11 muc gop use/err — du lieu P nhay cam voi
       remap chi so nen loai DU LIEU P o ca 2 phia (tu dong "(function(){var P=[" den
       dong "];"), giu lai dong marker + "P.forEach..." + "})();" giong nhau 2 phia —
       mau stripV216ZhPblocks o test_v196_sidebar_labels.js. Noi dung P van duoc kiem
       o noi khac: test v197-v200 (50/0 moi file), v202 0-diff, v201 muc (d) use/err 1540.
   Ap ngoai cung trong chuoi strip (sau stripV270..V273). */
function stripV274(lines, normLine202) {
  const out = lines.slice();
  const remove = new Set();
  /* (1) khoi v274 dedup — chi co o CUR. */
  for (let i = 0; i < out.length; i++) {
    if (out[i].indexOf("/* v274 dedup (02/12/2026)") !== 0) continue;
    let b = -1;
    for (let j = i + 1; j < out.length; j++) {
      if (out[j].trim() === "})();") { b = j; break; }
    }
    if (b < 0) throw new Error("stripV274: khong thay })(); ket thuc khoi v274 dedup sau dong " + (i + 1));
    for (let k = i; k <= b; k++) remove.add(k);
  }
  /* (2) du lieu 4 P-block EN v197-v200 — ca 2 phia. */
  ["v197", "v198", "v199", "v200"].forEach(v => {
    for (let i = 0; i < out.length; i++) {
      if (out[i].indexOf("/* " + v + " EN:") !== 0) continue;
      let a = -1;
      for (let j = i + 1; j < out.length && j <= i + 2; j++) {
        if (out[j].indexOf("(function(){var P=[") === 0) { a = j; break; }
      }
      if (a < 0) throw new Error("stripV274: khong thay P=[ sau dong " + (i + 1));
      let b = -1;
      for (let j = a + 1; j < out.length; j++) {
        const t = out[j].trim();
        if (t === "];" || t.endsWith(']];')) { b = j; break; } /* "]];" = dong cuoi P bi don
          (v199 EN: muc cuoi [103,19] ride bi xoa nen dong "];" rieng bien mat, dau "]"
          nhap vao cuoi dong [103,18] thanh ..."]]; — van la cuoi du lieu P.
          SUA 08/12 v287 (F-D): khoi v200 EN tang 100->103 dong (3 dong "Phan biet:" moi),
          dong cuoi don thanh ...undefined]]; (khong phai ..."]]; ) — strip cu chi nhan
          "];" / '"]];' nen throw "khong thay ];" o dong 204932; chap nhan moi dong ket
          bang ']];' (dong du lieu P thuong ket bang "],", chi dong cuoi don moi ket
          bang ']];'). Du lieu P van dung (JS hop le, chay duoc); P-data van loai khoi
          so sanh v202 nhu cu, kiem o test v197-v200. */
        if (out[j].indexOf("P.forEach") >= 0) break;
      }
      if (b < 0) throw new Error("stripV274: khong thay ]; sau dong " + (a + 1));
      for (let k = a; k <= b; k++) remove.add(k);
    }
  });
  return out.filter((L, i) => !remove.has(i));
}
module.exports = { stripV274: stripV274 };
