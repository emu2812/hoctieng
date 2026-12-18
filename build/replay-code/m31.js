// m31.js — code goc trich NGUYEN VAN tu content-new.js (cay nhap).
// Nguon: L153774-153784. Muc dich: #31: xoay dap an TOPIK II theo hash.
// KHONG sua tay file nay: sua bang cach trich lai tu file goc (build2/extract-replay-code.js).
// Logic bien doi giu lai trong script build (co version Git); file sinh ra (build2/out/) khong chua code nay.
(function () {
  function rot(q, shift) {
    var o = q.o; if (!o || o.length < 2) return;
    var s = ((shift % o.length) + o.length) % o.length; if (!s) return;
    q.o = o.slice(s).concat(o.slice(0, s));
    q.a = (q.a - s + o.length) % o.length;
  }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h += s.charCodeAt(i); return h; }
  TP_MOCK2_L.forEach(function (q) { rot(q, hash(q.script || "") + hash(q.q || "")); });
  TP_MOCK2_R.forEach(function (q) { rot(q, hash(q.q || "")); });
})();
