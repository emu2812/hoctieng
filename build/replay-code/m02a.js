// m02a.js — code goc trich NGUYEN VAN tu content-new.js (cay nhap).
// Nguon: L1991-1995. Muc dich: M02a: viet lai why (reading 78 + listeningPlus 26 ban ghi dau) — chay tren prefix da cat.
// KHONG sua tay file nay: sua bang cach trich lai tu file goc (build2/extract-replay-code.js).
// Logic bien doi giu lai trong script build (co version Git); file sinh ra (build2/out/) khong chua code nay.
(function () {
  if (typeof CONTENT === "undefined") return;
  (CONTENT.reading || []).forEach(function (b) { (b.questions || []).forEach(function (q) { u7nApplyWhy(q, b.text || "", false); }); });
  (CONTENT.listeningPlus || []).forEach(function (b) { (b.questions || []).forEach(function (q) { u7nApplyWhy(q, b.text || b.script || "", true); }); });
})();
