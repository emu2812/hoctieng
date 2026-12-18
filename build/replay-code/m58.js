// m58.js — code goc trich NGUYEN VAN tu content-new.js (cay nhap).
// Nguon: L207469-207493. Muc dich: #58 FIX: sua 13 IPA trong toan bo vocab cards (guard w + IPA cu).
// KHONG sua tay file nay: sua bang cach trich lai tu file goc (build2/extract-replay-code.js).
// Logic bien doi giu lai trong script build (co version Git); file sinh ra (build2/out/) khong chua code nay.
(function () {
  if (typeof CONTENT === "undefined" || !CONTENT.vocab) return;
  var FIX = [
    { w: "full-time", old: "/ˌfʌl ˈtaɪm/", nw: "/ˌfʊl ˈtaɪm/" },
    { w: "artificial intelligence", old: "/ˌɑːtɪfɪʃl ɪnˈtelɪdʒəns/", nw: "/ˌɑːtɪˈfɪʃl ɪnˈtelɪdʒəns/" },
    { w: "rush hour", old: "/ɹʌʃ ˈaʊə/", nw: "/ˈɹʌʃ ˌaʊə(ɹ)/" },
    { w: "smoke alarm", old: "/sməʊk əˈlɑːm/", nw: "/ˈsməʊk əˌlɑːm/" },
    { w: "peer review", old: "/pɪə ɹɪˈvjuː/", nw: "/ˈpɪə ɹɪˌvjuː/" },
    { w: "fire extinguisher", old: "/ˈfaɪəɹ ɪkˌstɪŋɡwɪʃə/", nw: "/ˈfaɪə(ɹ) ɪkˈstɪŋɡwɪʃə/" },
    { w: "first aid", old: "/fɜːst eɪd/", nw: "/ˌfɜːst ˈeɪd/" },
    { w: "light bulb", old: "/laɪt bʌlb/", nw: "/ˈlaɪt bʌlb/" },
    { w: "group chat", old: "/ɡɹuːp tʃæt/", nw: "/ˈɡɹuːp tʃæt/" },
    { w: "on your own", old: "/ɒn jɔːɹ əʊn/", nw: "/ɒn jɔː(ɹ) əʊn/" },
    { w: "excuse me for a moment", old: "/ɪkˈskjuːz miː fəɹ ə ˈməʊmənt/", nw: "/ɪkˈskjuːz miː fə(ɹ) ə ˈməʊmənt/" },
    { w: "year-end party", old: "/jɪəɹ end ˈpɑːti/", nw: "/jɪə(ɹ) end ˈpɑːti/" },
    { w: "MRI scan", old: "/ˌem ɑːɹ ˈaɪ skæn/", nw: "/ˌem ɑː(ɹ) ˈaɪ skæn/" }
  ];
  CONTENT.vocab.forEach(function (s) {
    (s.cards || []).forEach(function (c) {
      for (var i = 0; i < FIX.length; i++) {
        if (c.w === FIX[i].w && c.ipa === FIX[i].old) { c.ipa = FIX[i].nw; break; }
      }
    });
  });
})();
