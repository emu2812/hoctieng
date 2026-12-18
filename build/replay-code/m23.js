// m23.js — code goc trich NGUYEN VAN tu content-new.js (cay nhap).
// Nguon: L112294-112299. Muc dich: #23: doi Section 6 bai Nghe dai Band 5,0.
// KHONG sua tay file nay: sua bang cach trich lai tu file goc (build2/extract-replay-code.js).
// Logic bien doi giu lai trong script build (co version Git); file sinh ra (build2/out/) khong chua code nay.
(function () {
  var TOPICS = ["Đặt lịch khám với Bác sĩ Lan","Đăng ký lớp học nấu ăn tại trung tâm cộng đồng","Bệnh nhân đặt lịch khám qua điện thoại","Đăng ký thẻ thư viện khu phố","Hỏi về lớp học bơi cho trẻ em","Hướng dẫn tham quan nhà văn hóa khu phố"];
  (CONTENT.listeningPlus || []).forEach(function (x) {
    if (x.band === "Band 5,0" && TOPICS.indexOf(x.topic) >= 0 && /^Section [12]$/.test(x.section || "")) x.section = "Section 3";
  });
})();
