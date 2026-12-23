// stripW3D_315.js — SUA 23/12 v315 W3-D: dich nguoc why + q P6 luyen Doc (EN->VI) de so prefix TC_READ voi backup Oct-31.
// Ly do: W3-D dich 84 why + 40 q Part 6 trong 34 muc prefix (TC_READ 12 + TC_READ_EXPAND 12 +
// TC_READ_EXPAND15 10) sang tieng Anh; check (6) test_expand18_toeic.js so q/why nguyen van voi backup
// (tieng Viet) nen can dich nguoc truoc khi so — dung mau stripF3P7_315.js (F3, 23/12 v315 INT).
// Map theo (title, chi so cau hoi); chi gom cap en!=vi. Strip chi dao khi gia tri hien tai dung bang
// phia EN (guard). Khong sua du lieu web; chi chuan hoa phia test.
const MAP = {
  "Hoàn thành câu: email": [
    { why: ["After 'please', use the base form of the verb: complete.", "Sau please cần động từ nguyên mẫu: complete."] },
  ],
  "Hoàn thành câu: thông báo": [
    { why: ["Passive: is located on the 5th floor.", "Bị động: is located on the 5th floor."] },
  ],
  "Hoàn thành câu: hợp đồng": [
    { why: ["After 'must', use the base form of the verb: sign.", "Sau must cần động từ nguyên mẫu: sign."] },
  ],
  "Hoàn thành câu: tuyển dụng": [
    { why: ["Before the noun 'assistant', use an adjective: 'careful'.", "Trước danh từ assistant cần tính từ careful."] },
  ],
  "Hoàn thành câu: thanh toán": [
    { why: ["'Within 30 days' means 'in the next 30 days'.", "Within 30 days = trong vòng 30 ngày."] },
  ],
  "Hoàn thành câu: giao hàng": [
    { why: ["After 'will', use the base form of the verb: arrive.", "Sau will cần động từ nguyên mẫu: arrive."] },
  ],
  "Hoàn thành câu: cuộc họp bị dời lại": [
    { why: ["Passive (past): was postponed.", "Bị động quá khứ: was postponed."] },
  ],
  "Hoàn thành câu: khách hàng": [
    { why: ["After the possessive adjective 'your', use a noun: 'patience'.", "Sau tính từ sở hữu your cần danh từ patience."] },
  ],
  "Email: hội thảo đào tạo": [
    { q: ["Choose the correct word for blank (1).", "Chỗ trống [1] điền gì?"], why: ["Before the noun 'skills', use a compound noun: presentation skills.", "Trước danh từ skills cần danh từ ghép: presentation skills (kỹ năng thuyết trình)."] },
    { q: ["Choose the correct word for blank (2).", "Chỗ trống [2] điền gì?"], why: ["'From 9 a.m. to 4 p.m.' means 'from 9 in the morning to 4 in the afternoon'.", "From 9 a.m. to 4 p.m. = từ 9 giờ sáng tới 4 giờ chiều."] },
    { q: ["Choose the correct word for blank (3).", "Chỗ trống [3] điền gì?"], why: ["After 'please', use the base form of the verb: register.", "Sau please cần động từ nguyên mẫu: register."] },
    { q: ["Which of the following sentences best fits blank (4)?", "Câu nào sau đây phù hợp nhất để điền vào chỗ trống [4]?"], why: ["The correct sentence links registering before June 10 (the previous sentence) with the free lunch (the next sentence): when you register, say if you are allergic to any food. The sentence about yoga classes is off-topic. The sentence about the workshop's time and place repeats the second sentence. The sentence 'You can register after June 10...' is wrong — the registration deadline is before June 10, with no exceptions.", "Câu đúng nối việc đăng ký trước 10/6 (câu trước) với bữa trưa miễn phí (câu sau): lúc đăng ký hãy báo nếu bạn dị ứng món ăn nào. Câu về lớp yoga lạc chủ đề. Câu về thời gian/địa điểm hội thảo lặp lại câu thứ hai. Câu 'You can register after June 10...' sai — hạn đăng ký là trước 10/6, không có ngoại lệ."] },
  ],
  "Memo: chính sách mới": [
    { q: ["Choose the correct word for blank (1).", "Chỗ trống [1] điền gì?"], why: ["Passive: must be submitted.", "Bị động: must be submitted (phải được nộp)."] },
    { q: ["Choose the correct word for blank (2).", "Chỗ trống [2] điền gì?"], why: ["Passive (advice): should be sent by email.", "Bị động khuyên nên: should be sent by email."] },
    { q: ["Choose the correct word for blank (3).", "Chỗ trống [3] điền gì?"], why: ["After 'please', use the base form of the verb: contact.", "Sau please cần động từ nguyên mẫu: contact."] },
    { q: ["Which of the following sentences best fits blank (4)?", "Câu nào sau đây phù hợp nhất để điền vào chỗ trống [4]?"], why: ["The correct sentence links the leave rules (the previous sentences) with thanks for your cooperation (the next sentence): the rules help us plan work when staff are on leave. The sentence about the HR office's location is off-topic. The sentence 'All leave requests must be submitted...' repeats the first sentence. The sentence 'In urgent cases, you do not need to tell anyone...' is wrong — in urgent cases you must still contact the HR department directly.", "Câu đúng nối quy định xin nghỉ (các câu trước) với lời cảm ơn sự hợp tác (câu sau): quy định giúp sắp xếp công việc khi nhân viên nghỉ. Câu về vị trí phòng HR lạc chủ đề. Câu 'All leave requests must be submitted...' lặp lại câu đầu tiên. Câu 'In urgent cases, you do not need to tell anyone...' sai — trường hợp khẩn cấp vẫn phải liên hệ trực tiếp phòng HR."] },
  ],
  "Thông báo: bảo trì tòa nhà": [
    { why: ["The notice states: Sunday, November 16, from 8 a.m. to 6 p.m.", "Thông báo ghi rõ: Sunday, November 16, from 8 a.m. to 6 p.m."] },
    { why: ["The notice: for maintenance.", "Thông báo: for maintenance."] },
    { why: ["The notice: use the stairs or the elevators in Building B.", "Thông báo: use the stairs or the elevators in Building B."] },
    { why: ["At the end of The notice: Building Management Office.", "Cuối thông báo: Building Management Office."] },
  ],
  "Quảng cáo tuyển dụng": [
    { why: ["The heading: SALES ASSISTANT WANTED, full-time.", "Tiêu đề: SALES ASSISTANT WANTED, full-time."] },
    { why: ["The duties states: answer emails, prepare reports, support at trade fairs — no deliveries.", "Nhiệm vụ ghi: answer emails, prepare reports, support at trade fairs — không có giao hàng."] },
    { why: ["The advertisement: at least one year of experience.", "Quảng cáo: at least one year of experience."] },
    { why: ["At the end of The advertisement: Send your resume to hr@abctrading.vn by December 1.", "Cuối quảng cáo: Send your resume to hr@abctrading.vn by December 1."] },
  ],
  "Hoàn thành câu: lịch trình": [
    { why: ["The singular subject 'course' takes 'starts'.", "Chủ ngữ số ít 'course' đi với starts."] },
  ],
  "Hoàn thành câu: đơn hàng": [
    { why: ["Check before you pay: before you pay.", "Kiểm tra trước khi trả tiền: before you pay."] },
  ],
  "Hoàn thành câu: hợp đồng mới": [
    { why: ["Passive (future): will be signed.", "Bị động tương lai: will be signed."] },
  ],
  "Hoàn thành câu: nhân viên mới": [
    { why: ["After 'very', use an adjective: careful (and 'hardworking' is also an adjective).", "Sau very cần tính từ: careful (và hardworking cũng là tính từ)."] },
  ],
  "Hoàn thành câu: cuộc họp": [
    { why: ["Moved to another day: moved to next Monday.", "Dời sang ngày khác: moved to next Monday."] },
  ],
  "Hoàn thành câu: giảm giá": [
    { why: ["The customer is a person, so use 'who': who.", "Khách hàng là người: who."] },
  ],
  "Email: đăng ký khóa học": [
    { q: ["Choose the correct word for blank (1).", "Chỗ trống [1] điền gì?"], why: ["The singular subject 'course': starts.", "Chủ ngữ 'course' số ít: starts."] },
    { q: ["Which of the following sentences best fits blank (2)?", "Câu nào sau đây phù hợp nhất để điền vào chỗ trống [2]?"], why: ["The correct sentence follows from the two adjacent sentences: the course lasts 10 weeks, with classes on Tuesday and Thursday evenings (2 classes a week), so there are 20 classes in total. The sentence about French/German courses is off-topic. The sentence 'The course starts on March 2...' repeats the previous sentence word for word. The sentence 'Classes are held every day...' is wrong — classes are only on Tuesday and Thursday evenings.", "Câu đúng suy ra từ hai câu kề: khóa học kéo dài 10 tuần, mỗi tuần học tối thứ Ba và thứ Năm (2 buổi/tuần) nên tổng cộng có 20 buổi. Câu về khóa học tiếng Pháp/Đức lạc chủ đề. Câu 'The course starts on March 2...' lặp nguyên câu trước. Câu 'Classes are held every day...' sai — lớp chỉ học tối thứ Ba và thứ Năm."] },
    { q: ["Choose the correct word for blank (3).", "Chỗ trống [3] điền gì?"], why: ["'Must + base verb': must be made.", "Must + động từ nguyên mẫu: must be made."] },
    { q: ["Choose the correct word for blank (4).", "Chỗ trống [4] điền gì?"], why: ["Fixed phrase: fill in the form (complete a form).", "Cụm cố định: fill in the form (điền đơn)."] },
  ],
  "Memo: làm việc tại nhà": [
    { q: ["Choose the correct word for blank (1).", "Chỗ trống [1] điền gì?"], why: ["'May + base verb': may work.", "May + động từ nguyên mẫu: may work."] },
    { q: ["Choose the correct word for blank (2).", "Chỗ trống [2] điền gì?"], why: ["After 'must', use a verb: inform your manager.", "Sau must cần động từ: inform your manager."] },
    { q: ["Which of the following sentences best fits blank (3)?", "Câu nào sau đây phù hợp nhất để điền vào chỗ trống [3]?"], why: ["The correct sentence links working from home (the previous sentences) with the IT team providing a laptop and headset (the next sentence): you need these two devices for online meetings at home. The sentence about the office kitchen is off-topic. The sentence 'Staff may work from home...' repeats the first sentence. The sentence 'You must buy your own laptop...' is wrong — the laptop and headset are provided by the IT team; staff do not have to buy them.", "Câu đúng nối việc làm việc tại nhà (các câu trước) với việc đội IT cấp laptop và tai nghe (câu sau): cần hai thiết bị này để họp trực tuyến ở nhà. Câu về bếp văn phòng lạc chủ đề. Câu 'Staff may work from home...' lặp lại câu đầu tiên. Câu 'You must buy your own laptop...' sai — laptop và tai nghe do đội IT cấp, nhân viên không phải tự mua."] },
    { q: ["Choose the correct word for blank (4).", "Chỗ trống [4] điền gì?"], why: ["After 'please', use the base form of the verb: contact.", "Sau please cần động từ nguyên mẫu: contact."] },
  ],
  "Thông báo: đóng cửa bảo trì": [
    { q: ["Choose the correct word for blank (1).", "Chỗ trống [1] điền gì?"], why: ["Future passive: will be closed.", "Tương lai bị động: will be closed."] },
    { q: ["Which of the following sentences best fits blank (2)?", "Câu nào sau đây phù hợp nhất để điền vào chỗ trống [2]?"], why: ["The correct sentence links the shop reopening on Monday morning (the previous sentence) with still being able to buy on the website while it is closed (the next sentence): on Sunday you can still buy goods without visiting the shop. The sentence about what the shop sells is off-topic. The sentence 'Our shop will be closed on Sunday...' repeats the first sentence. The sentence 'The shop will stay closed until the following Sunday.' is wrong — the shop reopens at 8 a.m. on Monday, November 16.", "Câu đúng nối ý cửa hàng mở lại sáng thứ Hai (câu trước) với ý vẫn mua được trên website trong lúc đóng cửa (câu sau): Chủ nhật không cần đến cửa hàng vẫn mua được hàng. Câu về mặt hàng cửa hàng bán lạc chủ đề. Câu 'Our shop will be closed on Sunday...' lặp lại câu đầu tiên. Câu 'The shop will stay closed until the following Sunday.' sai — cửa hàng mở lại lúc 8 giờ sáng thứ Hai, 16/11."] },
    { q: ["Choose the correct word for blank (3).", "Chỗ trống [3] điền gì?"], why: ["Shopping on the website: on our website.", "Mua sắm trên website: on our website."] },
    { q: ["Choose the correct word for blank (4).", "Chỗ trống [4] điền gì?"], why: ["Fixed phrase: apologize for (say sorry for something).", "Cụm cố định: apologize for (xin lỗi về)."] },
  ],
  "Thông báo: tuyển nhân viên bán hàng": [
    { why: ["The advertisement: looking for two sales assistants.", "Quảng cáo: looking for two sales assistants."] },
    { why: ["The advertisement: Monday to Saturday.", "Quảng cáo: Monday to Saturday."] },
    { why: ["The advertisement: speak English well and have at least one year of sales experience.", "Quảng cáo: speak English well and have at least one year of sales experience."] },
    { why: ["The advertisement: send your resume to hr@abctrading.vn by December 1.", "Quảng cáo: send your resume to hr@abctrading.vn by December 1."] },
  ],
  "Quảng cáo: trung tâm thể dục": [
    { why: ["The advertisement: from 5 a.m. to 10 p.m.", "Quảng cáo: from 5 a.m. to 10 p.m."] },
    { why: ["The advertisement: pay only 50 percent of the normal fee in the first three months.", "Quảng cáo: pay only 50 percent of the normal fee in the first three months."] },
    { why: ["The advertisement: an extra 10 percent discount.", "Quảng cáo: an extra 10 percent discount."] },
    { why: ["The advertisement: call 028 1234 5678 or visit our website.", "Quảng cáo: call 028 1234 5678 or visit our website."] },
  ],
  "Email: thay đổi lịch giao hàng": [
    {  },
    {  },
    {  },
    {  },
  ],
  "Email: xác nhận đơn hàng": [
    { q: ["Choose the correct word for blank (1) — Order confirmation email.", "Email xác nhận đơn hàng — chỗ trống [1] điền gì?"], why: ["The sentence needs the future passive: will be shipped (will be sent).", "Câu cần bị động tương lai: will be shipped (sẽ được gửi đi)."] },
    { q: ["Choose the correct word for blank (2) — Order confirmation email.", "Email xác nhận đơn hàng — chỗ trống [2] điền gì?"], why: ["'Within three working days' means 'in the next three working days'.", "Within three working days = trong vòng 3 ngày làm việc."] },
    { q: ["Choose the correct word for blank (3) — Order confirmation email.", "Email xác nhận đơn hàng — chỗ trống [3] điền gì?"], why: ["After the subject 'you', use the base form of the verb: when you receive them (when you receive the goods).", "Sau chủ ngữ you cần động từ nguyên mẫu: when you receive them (khi bạn nhận hàng)."] },
    { q: ["Which of the following sentences best fits blank (4)?", "Câu nào sau đây phù hợp nhất để điền vào chỗ trống [4]?"], why: ["The correct sentence links checking the goods on delivery (the previous sentence) with contacting us by email if there is a problem (the next sentence): keep the receipt because you may need the order number when you contact us. The sentence about opening hours is off-topic. The sentence 'Your order will be shipped today...' repeats the second sentence. The sentence '...return the goods to our shop without contacting us.' is wrong — the letter tells you to contact us by email if anything is wrong; it does not tell you to bring the goods to the shop.", "Câu đúng nối ý kiểm tra hàng khi nhận (câu trước) với ý liên hệ qua email nếu có vấn đề (câu sau): giữ hóa đơn vì có thể cần số đơn hàng khi liên hệ. Câu về giờ mở cửa lạc chủ đề. Câu 'Your order will be shipped today...' lặp lại câu thứ hai. Câu '...return the goods to our shop without contacting us.' sai — thư dặn liên hệ qua email khi có gì sai sót, không bảo mang hàng ra cửa hàng."] },
  ],
  "Memo: quy định đỗ xe": [
    { q: ["Choose the correct word for blank (1) — Parking rules memo.", "Memo quy định đỗ xe — chỗ trống [1] điền gì?"], why: ["The sentence needs the passive: must be parked.", "Câu cần bị động: must be parked (phải được đỗ)."] },
    { q: ["Choose the correct word for blank (2) — Parking rules memo.", "Memo quy định đỗ xe — chỗ trống [2] điền gì?"], why: ["After 'should', use the base form of the verb: should register (you should register).", "Sau should cần động từ nguyên mẫu: should register (nên đăng ký)."] },
    { q: ["Which of the following sentences best fits blank (3)?", "Câu nào sau đây phù hợp nhất để điền vào chỗ trống [3]?"], why: ["The correct sentence links visitors having to register at the security desk (the previous sentence) with the security team reminding people who break the rules (the next sentence): if you do not know where to park, ask the security team. The sentence about cleaning the car park is off-topic. The sentence 'Motorbikes must be parked in the side area...' repeats the second sentence. The sentence 'Visitors can park in front of the building without registering.' is wrong on both points: motorbikes may not park in front of the building, and visitors must register before parking.", "Câu đúng nối ý khách phải đăng ký ở bàn bảo vệ (câu trước) với ý đội bảo vệ nhắc nhở người vi phạm (câu sau): không biết đỗ ở đâu thì hỏi đội bảo vệ. Câu về việc dọn bãi xe lạc chủ đề. Câu 'Motorbikes must be parked in the side area...' lặp lại câu thứ hai. Câu 'Visitors can park in front of the building without registering.' sai cả hai ý: xe máy không được đỗ trước tòa nhà, và khách phải đăng ký trước khi đỗ xe."] },
    { q: ["Choose the correct word for blank (4) — Parking rules memo.", "Memo quy định đỗ xe — chỗ trống [4] điền gì?"], why: ["After the possessive adjective 'your', use a noun: your understanding.", "Sau tính từ sở hữu your cần danh từ: your understanding (sự thông cảm của bạn)."] },
  ],
  "Email: mời họp tổng kết": [
    { q: ["Choose the correct word for blank (1) — Year-end meeting invitation email.", "Email mời họp tổng kết — chỗ trống [1] điền gì?"], why: ["Use 'on' for days of the week: on Friday, December 18.", "Ngày trong tuần dùng on: on Friday, December 18 (vào thứ Sáu, ngày 18/12)."] },
    { q: ["Choose the correct word for blank (2) — Year-end meeting invitation email.", "Email mời họp tổng kết — chỗ trống [2] điền gì?"], why: ["After 'will', use the base form of the verb: will review (will review it).", "Sau will cần động từ nguyên mẫu: will review (sẽ xem lại)."] },
    { q: ["Which of the following sentences best fits blank (3)?", "Câu nào sau đây phù hợp nhất để điền vào chỗ trống [3]?"], why: ["The correct sentence links reviewing this year's results and discussing next year's plan (the previous sentence) with sending your ideas before the meeting (the next sentence): we want to hear your ideas for improving our work next year. The sentence about the hall's capacity is off-topic. The sentence inviting you to the meeting on December 18 repeats the first sentence. The sentence 'Please send your ideas after the meeting...' is wrong — the letter asks you to send your ideas BEFORE the meeting so we can prepare.", "Câu đúng nối ý xem lại kết quả năm nay và bàn kế hoạch năm tới (câu trước) với ý gửi ý kiến trước cuộc họp (câu sau): muốn nghe ý kiến cải thiện công việc năm tới. Câu về sức chứa hội trường lạc chủ đề. Câu mời họp ngày 18/12 lặp lại câu đầu tiên. Câu 'Please send your ideas after the meeting...' sai — thư dặn gửi ý kiến TRƯỚC cuộc họp để chuẩn bị."] },
    { q: ["Choose the correct word for blank (4) — Year-end meeting invitation email.", "Email mời họp tổng kết — chỗ trống [4] điền gì?"], why: ["The sentence needs the passive: Lunch will be served.", "Câu cần bị động: Lunch will be served (bữa trưa sẽ được phục vụ)."] },
  ],
  "Email: thẻ khách hàng thân thiết": [
    { q: ["Choose the correct word for blank (1) — Loyalty card email.", "Email thẻ khách hàng thân thiết — chỗ trống [1] điền gì?"], why: ["The subject 'you' takes 'are': You are now a Silver Member.", "Chủ ngữ you đi với are: You are now a Silver Member (bạn nay là hội viên Bạc)."] },
    { q: ["Which of the following sentences best fits blank (2)?", "Câu nào sau đây phù hợp nhất để điền vào chỗ trống [2]?"], why: ["The correct sentence gives a specific example of the 10% discount in the previous sentence (buy goods for 1,000,000 dong and save 100,000 dong), then leads into the points idea in the next sentence. The sentence about gift cards is off-topic. The sentence 'You are now a Silver Member...' repeats the second sentence. The sentence 'You must pay the full price...' is wrong — members get 10% off every purchase; they do not pay full price.", "Câu đúng lấy ví dụ cụ thể cho mức giảm 10% ở câu trước (mua 1.000.000 đồng thì tiết kiệm 100.000 đồng) rồi dẫn sang ý tích điểm ở câu sau. Câu về thẻ quà tặng lạc chủ đề. Câu 'You are now a Silver Member...' lặp lại câu thứ hai. Câu 'You must pay the full price...' sai — hội viên được giảm 10% mỗi lần mua, không phải trả đủ giá."] },
    { q: ["Choose the correct word for blank (3) — Loyalty card email.", "Email thẻ khách hàng thân thiết — chỗ trống [3] điền gì?"], why: ["'Can + be + past participle': Points can be collected.", "Can + be + phân từ 2: Points can be collected (điểm có thể được tích)."] },
    { q: ["Choose the correct word for blank (4) — Loyalty card email.", "Email thẻ khách hàng thân thiết — chỗ trống [4] điền gì?"], why: ["After 'please', use the base form of the verb: please show (please show it).", "Sau please cần động từ nguyên mẫu: please show (hãy xuất trình)."] },
  ],
  "Memo: tiết kiệm điện văn phòng": [
    { q: ["Choose the correct word for blank (1) — Office electricity-saving memo.", "Memo tiết kiệm điện văn phòng — chỗ trống [1] điền gì?"], why: ["Fixed phrase: turn off the lights (switch the lights off).", "Cụm cố định: turn off the lights (tắt đèn)."] },
    { q: ["Which of the following sentences best fits blank (2)?", "Câu nào sau đây phù hợp nhất để điền vào chỗ trống [2]?"], why: ["The correct sentence links the rule to keep the air conditioner at 26 degrees, no lower (the previous sentence), with switching off computers at the end of the day to save electricity (the next sentence): if you feel cold, wear an extra layer instead of turning the temperature down. The sentence about solar panels is off-topic. The sentence 'Please turn off the lights...' repeats the first sentence. The sentence 'Please set the air conditioner to 18 degrees...' is wrong — the air conditioner must stay at 26 degrees, not lower.", "Câu đúng nối quy định để điều hòa ở 26 độ, không thấp hơn (câu trước) với ý tắt máy tính cuối ngày để tiết kiệm điện (câu sau): thấy lạnh thì mặc thêm áo thay vì hạ nhiệt độ. Câu về tấm pin mặt trời lạc chủ đề. Câu 'Please turn off the lights...' lặp lại câu đầu tiên. Câu 'Please set the air conditioner to 18 degrees...' sai — điều hòa phải để 26 độ, không được thấp hơn."] },
    { q: ["Choose the correct word for blank (3) — Office electricity-saving memo.", "Memo tiết kiệm điện văn phòng — chỗ trống [3] điền gì?"], why: ["Fixed phrase: on standby (in standby mode).", "Cụm cố định: on standby (ở chế độ chờ)."] },
    { q: ["Choose the correct word for blank (4) — Office electricity-saving memo.", "Memo tiết kiệm điện văn phòng — chỗ trống [4] điền gì?"], why: ["After 'help us', use the base form of the verb: help us save electricity.", "Sau help us cần động từ nguyên mẫu: help us save electricity (giúp chúng ta tiết kiệm điện)."] },
  ],
  "Bảng giờ tàu": [
    { why: ["The timetable states: Morning trains: 6:00, 7:30, 9:00.", "Bảng giờ ghi: Morning trains: 6:00, 7:30, 9:00."] },
    { why: ["The timetable states: The journey takes about 2 hours and 30 minutes.", "Bảng giờ ghi: The journey takes about 2 hours and 30 minutes."] },
    { why: ["The timetable states: 180,000 dong for a soft seat.", "Bảng giờ ghi: 180,000 dong for a soft seat."] },
    { why: ["The timetable states: Children under 6 travel free with an adult.", "Bảng giờ ghi: Children under 6 travel free with an adult."] },
  ],
  "Email: chính sách đổi trả": [
    { why: ["The policy states: return goods within 14 days of purchase.", "Chính sách ghi: return goods within 14 days of purchase."] },
    { why: ["The policy states: Goods must be unused and in their original packaging.", "Chính sách ghi: Goods must be unused and in their original packaging."] },
    { why: ["The policy states: Please bring the receipt when you return goods.", "Chính sách ghi: Please bring the receipt when you return goods."] },
    { why: ["The policy states: Goods on sale cannot be returned, but they can be exchanged for another size within 7 days.", "Chính sách ghi: Goods on sale cannot be returned, but they can be exchanged for another size within 7 days."] },
  ],
  "Email và thông báo: lịch nghỉ lễ": [
    {  },
    {  },
    { why: ["The notice states: the front gate will close at 10 p.m.", "Thông báo ghi: the front gate will close at 10 p.m."] },
    { why: ["The notice states: must show their staff card to the guard.", "Thông báo ghi: must show their staff card to the guard."] },
  ],
  "Quảng cáo: tour cuối tuần": [
    { why: ["The advertisement states: Departure: 7 a.m. on Saturday from 12 Tran Hung Dao Street.", "Quảng cáo ghi: Departure: 7 a.m. on Saturday from 12 Tran Hung Dao Street."] },
    { why: ["The advertisement states: including transport, hotel, meals, and entrance tickets.", "Quảng cáo ghi: including transport, hotel, meals, and entrance tickets."] },
    { why: ["The advertisement states: visit Sung Sot Cave, go kayaking, and enjoy seafood dinner on the boat.", "Quảng cáo ghi: visit Sung Sot Cave, go kayaking, and enjoy seafood dinner on the boat."] },
    { why: ["The advertisement states: children from 5 to 10 pay half price; booking before Thursday.", "Quảng cáo ghi: children from 5 to 10 pay half price; booking before Thursday."] },
  ],
  "Email: khảo sát khách hàng": [
    {  },
    {  },
    {  },
    {  },
  ],
};
function stripW3D_315(arr) {
  return (arr || []).map(function (it) {
    const qs = MAP[it.title];
    if (!qs) return it;
    const c = Object.assign({}, it);
    const list = (c.qs || c.questions || []).map(function (q, qi) {
      const p = qs[qi];
      if (!p) return q;
      const nq = Object.assign({}, q);
      if (p.q && q.q === p.q[0]) nq.q = p.q[1];
      if (p.why && q.why === p.why[0]) nq.why = p.why[1];
      return nq;
    });
    if (c.qs) c.qs = list;
    if (c.questions) c.questions = list;
    return c;
  });
}
module.exports = { stripW3D_315 };
