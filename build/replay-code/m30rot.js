// m30rot.js — code goc trich NGUYEN VAN tu content-new.js (cay nhap).
// Nguon: L153731-153769 (chi rot def + cac dong goi rot). Muc dich: #30 chi phan XOAY: TC_MOCK_L/R (rot theo chi so), TP_MOCK2_L/R (rot theo chi so), ZH_LISTENING/READING/WRITE (rot theo qi chung). Merge/part/byPart cua TC_MOCK do build2.js lam bang du lieu; ZH_* chay tren prefix da cat (52/51/45).
// KHONG sua tay file nay: sua bang cach trich lai tu file goc (build2/extract-replay-code.js).
// Logic bien doi giu lai trong script build (co version Git); file sinh ra (build2/out/) khong chua code nay.
function rot(q, shift) {
    var o = q.o; if (!o || o.length < 2) return;
    var s = ((shift % o.length) + o.length) % o.length; if (!s) return;
    q.o = o.slice(s).concat(o.slice(0, s));
    q.a = (q.a - s + o.length) % o.length;
  }
var qi = 0;
  TC_MOCK_L.forEach(function (q, i) { rot(q, i); });
  TC_MOCK_R.forEach(function (q, i) { rot(q, i); });
  TP_MOCK2_L.forEach(function (q, i) { rot(q, i); });
  TP_MOCK2_R.forEach(function (q, i) { rot(q, i); });
  ZH_LISTENING.forEach(function (s) { (s.questions || []).forEach(function (q) { rot(q, qi++); }); });
  ZH_READING.forEach(function (s) { (s.questions || []).forEach(function (q) { rot(q, qi++); }); });
  ZH_WRITE.forEach(function (w) { (w.questions || []).forEach(function (q) { rot(q, qi++); }); });
