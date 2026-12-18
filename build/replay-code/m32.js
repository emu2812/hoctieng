// m32.js — code goc trich NGUYEN VAN tu content-new.js (cay nhap).
// Nguon: L153792-153811. Muc dich: #32: bien doi listeningPlus.
// KHONG sua tay file nay: sua bang cach trich lai tu file goc (build2/extract-replay-code.js).
// Logic bien doi giu lai trong script build (co version Git); file sinh ra (build2/out/) khong chua code nay.
(function () {
  var FIX = [
    { band: "Band 5,0", topic: "Đặt phòng khách sạn qua điện thoại" },
    { band: "Band 5,0", topic: "Thông báo ở thư viện" },
    { band: "Band 5,5", topic: "Thông báo chuyến tham quan bảo tàng khoa học" },
    { band: "Band 5,5", topic: "Đặt bàn ở nhà hàng cho gia đình" },
    { band: "Band 5,5", topic: "Thông báo lịch mở cửa bể bơi khu phố" },
    { band: "Band 5,5", topic: "Giới thiệu lớp học vẽ cuối tuần cho người lớn" },
    { band: "Band 5,5", topic: "Đăng ký khóa học" },
    { band: "Band 5,5", topic: "Hướng dẫn tham quan bảo tàng" },
    { band: "Band 6,5", topic: "Giới thiệu khóa đào tạo kỹ năng thuyết trình cho nhân viên" }
  ];
  (CONTENT.listeningPlus || []).forEach(function (x) {
    for (var i = 0; i < FIX.length; i++) {
      if (x.band === FIX[i].band && x.topic === FIX[i].topic && /^Section [12]$/.test(x.section || "")) {
        x.section = "Section 3";
      }
    }
  });
})();
