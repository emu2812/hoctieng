// m68.js — code goc trich NGUYEN VAN tu content-new.js (cay nhap).
// Nguon: L217075-217089. Muc dich: #68 dropVocab dot 2: xoa 8 the.
// KHONG sua tay file nay: sua bang cach trich lai tu file goc (build2/extract-replay-code.js).
// Logic bien doi giu lai trong script build (co version Git); file sinh ra (build2/out/) khong chua code nay.
(function () {
  function dropVocab(setIdx, cardIdx, w) {
    var s = CONTENT.vocab && CONTENT.vocab[setIdx];
    if (!s || !s.cards || !s.cards[cardIdx] || s.cards[cardIdx].w !== w) return;
    s.cards.splice(cardIdx, 1);
  }
  dropVocab(97, 23, "pen friend");
  dropVocab(97, 16, "break");
  dropVocab(103, 14, "zebra crossing");
  dropVocab(111, 18, "recipe");
  dropVocab(111, 13, "steamed");
  dropVocab(119, 10, "flatmate");
  dropVocab(125, 13, "tap");
  dropVocab(127, 14, "trainers");
})();
