// m28.js — code goc trich NGUYEN VAN tu content-new.js (cay nhap).
// Nguon: L112504-112524. Muc dich: #28 dropVocab dot 1: xoa 14 the (chi so giam dan trong moi set).
// KHONG sua tay file nay: sua bang cach trich lai tu file goc (build2/extract-replay-code.js).
// Logic bien doi giu lai trong script build (co version Git); file sinh ra (build2/out/) khong chua code nay.
(function () {
  function dropVocab(setIdx, cardIdx, w) {
    var s = CONTENT.vocab && CONTENT.vocab[setIdx];
    if (!s || !s.cards || !s.cards[cardIdx] || s.cards[cardIdx].w !== w) return;
    s.cards.splice(cardIdx, 1);
  }
  dropVocab(114, 7, "tray");
  dropVocab(113, 17, "chat");
  dropVocab(106, 18, "warm");
  dropVocab(103, 19, "ride");
  dropVocab(96, 16, "bus");
  dropVocab(96, 2, "brush");
  dropVocab(96, 1, "wash");
  dropVocab(79, 10, "treatment");
  dropVocab(79, 9, "infection");
  dropVocab(79, 8, "allergy");
  dropVocab(79, 6, "prescription");
  dropVocab(79, 0, "symptom");
  dropVocab(74, 3, "migration");
  dropVocab(73, 13, "atmosphere");
})();
