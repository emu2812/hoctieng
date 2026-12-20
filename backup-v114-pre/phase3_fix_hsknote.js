/* PHA 3 — VA (27/10/2026): thong nhat loi hskNote cho cac bo HSK2/HSK3 moi cua pha 3.
   Ly do: 4 bo pha 3 (HSK2 x2, HSK3 x2) ghi "khong mao nhan tung tu nam trong khung
   tu vung chinh thuc" — trung thuc nhung thieu dung cum "khong phai xac nhan" ma
   test_zh_sets_hsk23 A8 (va cac bo cu) dung de khang dinh nhan HSK chi la muc dat
   theo chu de. Va nay chi THEM cum do vao cuoi ghi chu san co, khong doi nghia,
   khong doi so luong bo/the, khong cham vao bo HSK1 (ghi chu HSK1 giu nguyen).
   Dieu kien hep: chi cac bo co hskNote chua cum "khong mao nhan" VA hsk la HSK2/HSK3
   VA chua co cum "khong phai xac nhan" — dung 4 bo pha 3, khong anh huong bo cu. */
(function () {
  var list = (typeof CONTENT !== "undefined" && CONTENT.zhVocab) || [];
  list.forEach(function (s) {
    if (!s || !s.hskNote) return;
    if ((s.hsk === "HSK2" || s.hsk === "HSK3")
      && s.hskNote.indexOf("không mạo nhận") >= 0
      && s.hskNote.indexOf("không phải xác nhận") < 0) {
      s.hskNote += " Nhãn này là mức đặt theo chủ đề/trình độ, không phải xác nhận từng từ nằm trong khung từ vựng HSK 2.0 chính thức.";
    }
  });
})();
