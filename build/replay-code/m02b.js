// m02b.js — code goc trich NGUYEN VAN tu content-new.js (cay nhap).
// Nguon: L111770-111784. Muc dich: M02b (#19): viet lai why (reading 120 + listeningPlus 63 ban ghi dau) — chay tren prefix da cat; cau da co whyU7 duoc bo qua.
// KHONG sua tay file nay: sua bang cach trich lai tu file goc (build2/extract-replay-code.js).
// Logic bien doi giu lai trong script build (co version Git); file sinh ra (build2/out/) khong chua code nay.
(function () {
  function u7Upgrade(list, listen) {
    (list || []).forEach(function (b) {
      (b.questions || []).forEach(function (q) {
        u7nApplyWhy(q, b.text || b.script || "", listen);
      });
    });
  }
  try {
    if (typeof CONTENT !== "undefined" && CONTENT) {
      u7Upgrade(CONTENT.reading);
      u7Upgrade(CONTENT.listeningPlus, true);
    }
  } catch (e) {}
})();
