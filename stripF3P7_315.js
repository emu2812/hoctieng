// stripF3P7_315.js — SUA 23/12 v315 F3: dich nguoc q/o luyen P7 (EN->VI) de so prefix TC_READ voi backup Oct-31.
// Ly do: F3 dich 314 cau hoi + 1.201 lua chon luyen P7 sang tieng Anh; stripOpt4_266 so lua chon
// voi backup (tieng Viet) nen khong nhan ra lua chon thu 4 cua v266 nua (xoa nham lua chon dau tien).
// Map theo (title, chi so cau hoi): moi cau hoi co bang dich rieng vi chuoi EN chung (vd "Monday.")
// dich khac nhau tuy cau. Cap lay tu extract_f3.json + translations_p7_final.json (doi vi tri theo
// tung cau hoi); chi gom cap en!=vi. Kiem chung: probe_expand18_f3fix.js — 10/10 muc chi khac do F3
// (cau hoi giu nguyen thu tu/so luong, tap lua chon = ban dich cua backup + dung 1 lua chon them,
// dap an dung giu nguyen theo van ban, why khong doi). Khong sua du lieu web; chi chuan hoa phia test.
const MAP = {
  "Thông báo: bảo trì tòa nhà": [
    { q: ["When will the elevators in Building A be out of service?", "Thang máy tòa nhà A ngừng hoạt động khi nào?"], o: [["Sunday, November 16, from 8 a.m. to 6 p.m.", "Chủ nhật 16/11, từ 8 giờ sáng tới 6 giờ chiều."], ["Saturday, November 15, all day.", "Thứ Bảy 15/11 cả ngày."], ["Monday, November 17, in the morning.", "Thứ Hai 17/11 buổi sáng."], ["Sunday, November 16, from 8 a.m. to 5 p.m.", "Chủ nhật 16/11, từ 8 giờ sáng tới 5 giờ chiều."]] },
    { q: ["Why are the elevators out of service?", "Vì sao thang máy ngừng hoạt động?"], o: [["For maintenance.", "Để bảo trì."], ["Because the elevators are too old.", "Vì thang máy quá cũ."], ["Because of a power cut.", "Vì mất điện."], ["Because the elevators are badly broken.", "Vì thang máy hỏng nặng."]] },
    { q: ["What should people use instead during that time?", "Trong thời gian đó nên dùng gì thay thế?"], o: [["The stairs or the elevators in Building B.", "Cầu thang bộ hoặc thang máy tòa nhà B."], ["The elevators in Building C.", "Thang máy tòa nhà C."], ["They should not move around in the building.", "Không đi lại trong tòa nhà."], ["The elevators in Building A.", "Thang máy tòa nhà A."]] },
    { q: ["Who issued this notice?", "Ai phát hành thông báo này?"], o: [["The Building Management Office.", "Văn phòng quản lý tòa nhà."], ["The elevator company.", "Công ty thang máy."], ["The company board of directors.", "Ban giám đốc công ty."], ["The elevator maintenance team.", "Đội bảo trì thang máy."]] },
  ],
  "Quảng cáo tuyển dụng": [
    { q: ["What position is the company hiring for?", "Công ty đang tuyển vị trí gì?"], o: [["A full-time sales assistant.", "Trợ lý bán hàng toàn thời gian."], ["A sales manager.", "Quản lý bán hàng."], ["A customer service officer.", "Nhân viên chăm sóc khách hàng."], ["A warehouse worker.", "Nhân viên kho."]] },
    { q: ["Which of the following is NOT part of the job?", "Công việc KHÔNG gồm việc nào sau đây?"], o: [["Preparing sales reports.", "Chuẩn bị báo cáo bán hàng."], ["Delivering goods to customers.", "Giao hàng cho khách."], ["Supporting the sales team at trade fairs.", "Hỗ trợ đội bán hàng tại hội chợ."], ["Answering customer emails.", "Trả lời email khách hàng."]] },
    { q: ["What is the minimum experience required?", "Yêu cầu tối thiểu về kinh nghiệm là gì?"], o: [["At least 1 year of experience.", "Ít nhất 1 năm kinh nghiệm."], ["At least 3 years of experience.", "Ít nhất 3 năm kinh nghiệm."], ["No experience needed.", "Không cần kinh nghiệm."], ["At least 2 years of experience.", "Ít nhất 2 năm kinh nghiệm."]] },
    { q: ["When is the application deadline, and where should applications be sent?", "Hạn nộp hồ sơ là khi nào và gửi tới đâu?"], o: [["By December 1, to hr@abctrading.vn.", "Trước 1/12, gửi tới hr@abctrading.vn."], ["By November 1, to the company office.", "Trước 1/11, gửi tới văn phòng công ty."], ["By December 1, to the sales department.", "Trước 1/12, gửi tới phòng bán hàng."], ["By December 1, to hr@abctrading.com.", "Trước 1/12, gửi tới hr@abctrading.com."]] },
  ],
  "Thông báo: tuyển nhân viên bán hàng": [
    { q: ["How many sales assistants is the company hiring?", "Công ty đang tuyển bao nhiêu nhân viên bán hàng?"], o: [["One person.", "Một người."], ["Three people.", "Ba người."], ["Five people.", "Năm người."], ["Two people.", "Hai người."]] },
    { q: ["On which days of the week is the work?", "Công việc làm việc vào những ngày nào?"], o: [["Monday.", "Thứ Hai."], ["Monday to Saturday.", "Thứ Hai đến thứ Bảy."], ["Monday to Friday.", "Thứ Hai đến thứ Sáu."], ["Every day of the week.", "Cả tuần."]] },
    { q: ["What do applicants need?", "Ứng viên cần có gì?"], o: [["Good English and at least 1 year of sales experience.", "Nói tiếng Anh tốt và ít nhất 1 năm kinh nghiệm bán hàng."], ["A university degree and 5 years of experience.", "Bằng đại học và 5 năm kinh nghiệm."], ["A driving licence.", "Biết lái xe."], ["Good English and at least 2 years of sales experience.", "Nói tiếng Anh tốt và ít nhất 2 năm kinh nghiệm bán hàng."]] },
    { q: ["When is the application deadline?", "Hạn nộp hồ sơ là khi nào?"], o: [["By December 1, to hr@abctrading.vn.", "Trước ngày 1/12, gửi tới hr@abctrading.vn."], ["By November 1.", "Trước ngày 1/11."], ["By the second week of December.", "Trước tuần thứ hai của tháng 12."], ["By December 1, to the HR department.", "Trước ngày 1/12, gửi tới phòng nhân sự."]] },
  ],
  "Quảng cáo: trung tâm thể dục": [
    { q: ["What are FitLife Gym's opening hours each day?", "FitLife Gym mở cửa từ mấy giờ đến mấy giờ mỗi ngày?"], o: [["From 5 a.m. to 10 p.m.", "Từ 5 giờ sáng đến 10 giờ tối."], ["From 6 a.m. to 9 p.m.", "Từ 6 giờ sáng đến 9 giờ tối."], ["24 hours a day.", "24 giờ mỗi ngày."], ["From 5 a.m. to 9 p.m.", "Từ 5 giờ sáng đến 9 giờ tối."]] },
    { q: ["How much discount do new members get in the first three months?", "Hội viên mới được giảm giá bao nhiêu trong 3 tháng đầu?"], o: [["They pay only 50% of the normal fee.", "Chỉ trả 50% phí bình thường."], ["It is completely free.", "Miễn phí hoàn toàn."], ["10% off.", "Giảm 10%."], ["20% off.", "Giảm 20%."]] },
    { q: ["What extra benefit do students with a valid student card get?", "Sinh viên có thẻ sinh viên hợp lệ được thêm ưu đãi gì?"], o: [["An extra 10% discount.", "Giảm thêm 10%."], ["One month free.", "Tập miễn phí 1 tháng."], ["A free gym T-shirt.", "Tặng áo tập."], ["One free session.", "Miễn phí 1 buổi tập."]] },
    { q: ["What should you do if you want more information?", "Muốn biết thêm thông tin thì làm gì?"], o: [["Write to the address.", "Gửi thư về địa chỉ."], ["Go to the FitLife office in the morning.", "Đến văn phòng FitLife vào buổi sáng."], ["Call 028 1234 5678 or visit www.fitlife.vn.", "Gọi 028 1234 5678 hoặc vào www.fitlife.vn."], ["Go there in person on Sunday.", "Đến trực tiếp vào chủ nhật."]] },
  ],
  "Email: thay đổi lịch giao hàng": [
    { q: ["On which new date will order No. 4587 arrive?", "Đơn hàng số 4587 sẽ đến vào ngày nào (mới)?"], o: [["Thursday, November 20.", "Thứ Năm, 20/11."], ["Tuesday, November 18.", "Thứ Ba, 18/11."], ["Friday, November 21.", "Thứ Sáu, 21/11."], ["Wednesday, November 19.", "Thứ Tư, 19/11."]] },
    { q: ["Why is the delivery late?", "Vì sao giao hàng bị trễ?"], o: [["Because of bad weather.", "Vì thời tiết xấu."], ["Because of a delay at the port.", "Vì chậm trễ ở cảng."], ["Because the goods are out of stock.", "Vì thiếu hàng."], ["Because the warehouse is overloaded.", "Vì kho hàng quá tải."]] },
    { q: ["What will the delivery team do before arriving?", "Đội giao hàng sẽ làm gì trước khi đến?"], o: [["Call the customer one hour before.", "Gọi cho khách trước 1 giờ."], ["Send an email one day before.", "Gửi email trước 1 ngày."], ["Come straight without notice.", "Đến thẳng không báo trước."], ["Call the customer two hours before.", "Gọi cho khách trước 2 giờ."]] },
    { q: ["Does the customer have to pay extra because of the delay?", "Khách hàng có phải trả thêm phí vì trễ không?"], o: [["No.", "Không."], ["Yes, an extra 10%.", "Có, trả thêm 10%."], ["Yes, an extra delivery fee.", "Có, trả thêm phí vận chuyển."], ["Yes, but with a 10% discount.", "Có, nhưng được giảm 10%."]] },
  ],
  "Bảng giờ tàu": [
    { q: ["Which morning trains run from Hanoi to Hai Phong?", "Buổi sáng có những chuyến tàu nào từ Hà Nội đi Hải Phòng?"], o: [] },
    { q: ["How long does the Hanoi – Hai Phong train take?", "Chuyến tàu Hà Nội – Hải Phòng mất bao lâu?"], o: [["About 2 hours.", "Khoảng 2 giờ."], ["About 2 hours 30 minutes.", "Khoảng 2 giờ 30 phút."], ["About 3 hours.", "Khoảng 3 giờ."], ["About 2 hours 15 minutes.", "Khoảng 2 giờ 15 phút."]] },
    { q: ["How much is a soft-seat ticket on the Hanoi – Hai Phong line?", "Vé ghế mềm tuyến Hà Nội – Hải Phòng giá bao nhiêu?"], o: [["120,000 dong.", "120.000 đồng."], ["180,000 dong.", "180.000 đồng."], ["200,000 dong.", "200.000 đồng."], ["150,000 dong.", "150.000 đồng."]] },
    { q: ["How do children under 6 travel by train?", "Trẻ em dưới 6 tuổi đi tàu thế nào?"], o: [["Free with an adult.", "Miễn phí khi đi cùng người lớn."], ["50% off the ticket price.", "Giảm 50% giá vé."], ["They must buy a soft-seat ticket.", "Phải mua vé ghế mềm."], ["Free when travelling alone.", "Miễn phí khi đi một mình."]] },
  ],
  "Email: chính sách đổi trả": [
    { q: ["Within how many days of purchase can customers return goods?", "Khách hàng có thể trả hàng trong bao nhiêu ngày kể từ ngày mua?"], o: [["Within 14 days.", "Trong 14 ngày."], ["Within 7 days.", "Trong 7 ngày."], ["Within 30 days.", "Trong 30 ngày."], ["Within 21 days.", "Trong 21 ngày."]] },
    { q: ["What condition must returned goods meet?", "Hàng trả lại phải đáp ứng điều kiện gì?"], o: [["The receipt and membership card must be intact.", "Còn nguyên hóa đơn và thẻ thành viên."], ["The tag must be intact, but the item has been washed.", "Còn nguyên tem nhưng đã giặt."], ["Unused and in their original packaging.", "Chưa dùng và còn bao bì gốc."], ["Tried on once.", "Đã dùng thử một lần."]] },
    { q: ["What do customers need to bring when returning goods?", "Khi trả hàng, khách hàng cần mang theo gì?"], o: [["The purchase receipt.", "Hóa đơn mua hàng."], ["Their ID card.", "Chứng minh thư."], ["Their membership card.", "Thẻ thành viên."], ["The product's original box.", "Hộp đựng gốc của sản phẩm."]] },
    { q: ["How are goods on sale handled?", "Hàng đang giảm giá thì xử lý thế nào?"], o: [["They cannot be returned, but they can be exchanged for another size within 7 days.", "Không được trả nhưng được đổi cỡ khác trong 7 ngày."], ["They can be returned for a full refund.", "Được trả và hoàn tiền đủ."], ["They can be returned but not refunded.", "Được trả nhưng không được hoàn tiền."], ["They can be neither returned nor exchanged.", "Không được trả cũng không được đổi."]] },
  ],
  "Email và thông báo: lịch nghỉ lễ": [
    { q: ["From which dates is the office closed for the National Day holiday, and when does work resume?", "Văn phòng nghỉ lễ Quốc khánh từ ngày nào tới ngày nào, làm việc lại khi nào?"], o: [["Closed September 1 to September 3, back on September 4.", "Nghỉ 1/9 tới 3/9, làm lại ngày 4/9."], ["Closed September 2 to September 4, back on September 5.", "Nghỉ 2/9 tới 4/9, làm lại ngày 5/9."], ["Closed September 1 to September 2, back on September 3.", "Nghỉ 1/9 tới 2/9, làm lại ngày 3/9."], ["Closed September 1 to September 3, back on September 5.", "Nghỉ 1/9 tới 3/9, làm lại ngày 5/9."]] },
    { q: ["For urgent work during the holiday, who should staff contact, and how?", "Việc gấp trong kỳ nghỉ thì liên hệ ai, bằng cách nào?"], o: [["Contact the HR department by email.", "Liên hệ phòng nhân sự qua email."], ["Contact the director directly.", "Liên hệ giám đốc trực tiếp."], ["Contact Mr. Tuan by email.", "Liên hệ anh Tuấn qua email."], ["Contact Mr. Tuan by phone.", "Liên hệ anh Tuấn qua điện thoại."]] },
    { q: ["During the holiday, when does the building's front gate close?", "Trong kỳ nghỉ, cổng chính tòa nhà đóng cửa lúc nào?"], o: [["At 11 p.m.", "Lúc 11 giờ tối."], ["At 9 p.m.", "Lúc 9 giờ tối."], ["At 10 p.m.", "Lúc 10 giờ tối."], ["At 7 p.m.", "Lúc 7 giờ tối."]] },
    { q: ["What must staff do if they need to enter the building during the holiday?", "Nhân viên cần vào tòa nhà trong kỳ nghỉ phải làm gì?"], o: [["Show their staff card to the guard.", "Xuất trình thẻ nhân viên cho bảo vệ."], ["Call the guard before coming.", "Gọi điện cho bảo vệ trước khi đến."], ["Register in advance with the building manager.", "Đăng ký trước với quản lý tòa nhà."], ["Come with another colleague.", "Đi cùng một đồng nghiệp khác."]] },
  ],
  "Quảng cáo: tour cuối tuần": [
    { q: ["When and where does the Ha Long tour depart?", "Tour Hạ Long khởi hành lúc nào, ở đâu?"], o: [["At 7 a.m. on Saturday, from 12 Tran Hung Dao Street.", "7 giờ sáng thứ Bảy, tại 12 Trần Hưng Đạo."], ["At 8 a.m. on Saturday, from the bus station.", "8 giờ sáng thứ Bảy, tại bến xe."], ["At 7 a.m. on Sunday, from 12 Tran Hung Dao Street.", "7 giờ sáng Chủ nhật, tại 12 Trần Hưng Đạo."], ["At 8 a.m. on Saturday, from 12 Tran Hung Dao Street.", "8 giờ sáng thứ Bảy, tại 12 Trần Hưng Đạo."]] },
    { q: ["What does the Ha Long tour price include?", "Giá tour Hạ Long bao gồm những gì?"], o: [["Only transport and hotel.", "Chỉ xe và khách sạn."], ["Transport, hotel and breakfast.", "Xe, khách sạn và bữa sáng."], ["Transport, hotel, meals and entrance tickets.", "Xe, khách sạn, ăn uống và vé tham quan."], ["Transport, hotel and air tickets.", "Xe, khách sạn và vé máy bay."]] },
    { q: ["Which activities will tourists on the Ha Long tour join?", "Du khách tour Hạ Long sẽ tham gia những hoạt động nào?"], o: [["Visiting the market, shopping, watching a puppet show.", "Tham quan chợ, mua sắm, xem múa rối."], ["Touring the bay by boat, watching the sunset.", "Tham quan vịnh bằng thuyền, ngắm hoàng hôn."], ["Visiting Sung Sot Cave, kayaking, and a seafood dinner on the boat.", "Tham quan hang Sửng Sốt, chèo kayak, ăn tối hải sản trên thuyền."], ["Swimming, climbing, fishing.", "Tắm biển, leo núi, câu cá."]] },
    { q: ["How much do children aged 5 to 10 pay for the Ha Long tour, and by when must it be booked?", "Trẻ em từ 5 tới 10 tuổi trả giá tour Hạ Long thế nào, cần đặt trước khi nào?"], o: [["Half price, book before Thursday.", "Trả nửa giá, đặt trước thứ Năm."], ["Free, book before Friday.", "Đi miễn phí, đặt trước thứ Sáu."], ["Full price, book before Wednesday.", "Trả đủ giá, đặt trước thứ Tư."], ["Half price, book before Friday.", "Trả nửa giá, đặt trước thứ Sáu."]] },
  ],
  "Email: khảo sát khách hàng": [
    { q: ["Where do customers take the survey, and how long does it take?", "Khách hàng làm khảo sát ở đâu, mất khoảng bao lâu?"], o: [["At www.fastdelivery.vn/survey, about 5 minutes.", "Tại www.fastdelivery.vn/survey, khoảng 5 phút."], ["At the company office, about 15 minutes.", "Tại văn phòng công ty, khoảng 15 phút."], ["By phone, about 10 minutes.", "Qua điện thoại, khoảng 10 phút."], ["At www.fastdelivery.vn, about 5 minutes.", "Tại www.fastdelivery.vn, khoảng 5 phút."]] },
    { q: ["Why does the company invite customers to take the satisfaction survey?", "Vì sao công ty mời khách làm khảo sát hài lòng?"], o: [["To improve its service.", "Để cải thiện dịch vụ."], ["To sell more new products.", "Để bán thêm sản phẩm mới."], ["To hire new staff.", "Để tuyển nhân viên mới."], ["To advertise a new service.", "Để quảng cáo dịch vụ mới."]] },
    { q: ["What is the survey gift, and for how many customers?", "Quà tặng khảo sát là gì, dành cho bao nhiêu khách?"], o: [["A 100,000 dong voucher for 50 customers.", "Voucher 100.000 đồng cho 50 khách."], ["Free delivery for all customers.", "Miễn phí giao hàng cho mọi khách."], ["A 50,000 dong voucher for 100 customers who complete the survey before November 30.", "Voucher 50.000 đồng cho 100 khách hoàn thành khảo sát trước 30/11."], ["A 50,000 dong voucher for 50 customers who complete the survey before November 30.", "Voucher 50.000 đồng cho 50 khách hoàn thành khảo sát trước 30/11."]] },
    { q: ["When and where are the survey gift results announced?", "Kết quả tặng quà khảo sát công bố khi nào, ở đâu?"], o: [["On December 5, on the company website.", "Ngày 5/12, trên website công ty."], ["On November 30, by email.", "Ngày 30/11, qua email."], ["On December 5, at the company office.", "Ngày 5/12, tại văn phòng công ty."], ["On December 5, by email.", "Ngày 5/12, qua email."]] },
  ],
};
function stripF3P7_315(arr) {
  return (arr || []).map(function (it) {
    const qs = MAP[it.title];
    if (!qs) return it;
    const c = Object.assign({}, it);
    const list = (c.qs || c.questions || []).map(function (q, qi) {
      const p = qs[qi];
      if (!p) return q;
      const nq = Object.assign({}, q);
      if (p.q && q.q === p.q[0]) nq.q = p.q[1];
      const omap = {};
      p.o.forEach(function (pr) { omap[pr[0]] = pr[1]; });
      function trOpts(opts) { return (opts || []).map(function (o) { return omap[o] !== undefined ? omap[o] : o; }); }
      if (q.o) nq.o = trOpts(q.o);
      if (q.options) nq.options = trOpts(q.options);
      return nq;
    });
    if (c.qs) c.qs = list;
    if (c.questions) c.questions = list;
    return c;
  });
}
module.exports = { stripF3P7_315 };
