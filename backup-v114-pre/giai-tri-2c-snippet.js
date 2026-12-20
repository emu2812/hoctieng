// Nháp đợt 2c - mục Giải trí. Chỉ để điều phối viên chèn vào 2 thẻ game trong index.html.
// EN_VIDEO_HTML: thẻ u7PlayCardPractice. ZH_VIDEO_HTML: thẻ zhGameCardPractice.
// Không dùng file này trực tiếp trong build; chưa kiểm chứng trạng thái cho phép nhúng trên live.

const EN_VIDEO_HTML =
  '<p class="mut">Xem cho vui, không tính điểm thi, không khóa, không có quiz bắt buộc sau video. Các video là video công khai miễn phí trên YouTube từ kênh gốc, xem trong trang, không dẫn tới mua bán.</p>' +
  '<details><summary><b>Ten Fat Sausages (Little Fox)</b></summary>' +
  '<iframe src="https://www.youtube-nocookie.com/embed/Tlkv0iqNl4A?rel=0" loading="lazy" allowfullscreen></iframe>' +
  '<p><b>Học từ video này:</b> Ví dụ đếm đồ ăn rồi nói: sausage — xúc xích; ten — số mười; fry — chiên, rán; pan — cái chảo; "Ten fat sausages!" — mười cây xúc xích béo! (cụm đếm tự soạn).</p></details>' +
  '<details><summary><b>Hello Hello! How are You (Super Simple Songs)</b></summary>' +
  '<iframe src="https://www.youtube-nocookie.com/embed/tVlcKp3bWH8?rel=0" loading="lazy" allowfullscreen></iframe>' +
  '<p><b>Học từ video này:</b> Ví dụ gặp bạn thì chào rồi hỏi thăm: hello — xin chào; how are you — bạn có khỏe không; I\'m good — mình khỏe; thank you — cảm ơn.</p></details>' +
  '<details><summary><b>Pedro Pony\'s Cough (Peppa Pig Official)</b></summary>' +
  '<iframe src="https://www.youtube-nocookie.com/embed/tAY7JgM2qqw?rel=0" loading="lazy" allowfullscreen></iframe>' +
  '<p><b>Học từ video này:</b> Ví dụ bạn bị ho thì nói: cough — ho; doctor — bác sĩ; medicine — thuốc; "Get well soon!" — chúc mau khỏe!</p></details>';

const ZH_VIDEO_HTML =
  '<p class="mut">Xem cho vui, không tính điểm thi, không khóa, không có quiz bắt buộc sau video. Các video là video công khai miễn phí trên YouTube từ kênh gốc, xem trong trang, không dẫn tới mua bán.</p>' +
  '<details><summary><b>I See (我看到) (littlefoxchinese)</b></summary>' +
  '<iframe src="https://www.youtube-nocookie.com/embed/wUB_Gab3HM0?rel=0" loading="lazy" allowfullscreen></iframe>' +
  '<p><b>Học từ video này:</b> Ví dụ nhìn quanh rồi kể lại: 看到 (kàndào) — nhìn thấy; 眼睛 (yǎnjing) — mắt; 花 (huā) — hoa; 鸟 (niǎo) — con chim.</p></details>' +
  '<details><summary><b>Delicious Soup (好喝的汤) (littlefoxchinese)</b></summary>' +
  '<iframe src="https://www.youtube-nocookie.com/embed/UEQsZXCZglI?rel=0" loading="lazy" allowfullscreen></iframe>' +
  '<p><b>Học từ video này:</b> Ví dụ ăn canh nóng rồi khen: 汤 (tāng) — canh, súp; 好喝 (hǎohē) — ngon, uống ngon; 热 (rè) — nóng; 喝 (hē) — uống.</p></details>' +
  '<details><summary><b>Mrs. Kelly\'s Class 20: What\'s That? (littlefoxchinese)</b></summary>' +
  '<iframe src="https://www.youtube-nocookie.com/embed/2KcO78CAFwg?rel=0" loading="lazy" allowfullscreen></iframe>' +
  '<p><b>Học từ video này:</b> Ví dụ chỉ vào đồ vật rồi hỏi: 这是什么 (zhè shì shénme) — đây là cái gì; 那是什么 (nà shì shénme) — kia là cái gì; 苹果 (píngguǒ) — quả táo; 猫 (māo) — con mèo.</p></details>' +
  '<details><summary><b>西游记 1-4 (littlefoxchinese)</b></summary>' +
  '<iframe src="https://www.youtube-nocookie.com/embed/vhsG3GQSPCs?rel=0" loading="lazy" allowfullscreen></iframe>' +
  '<p><b>Học từ video này:</b> Ví dụ kể về chuyến đi xa: 孙悟空 (Sūn Wùkōng) — nhân vật khỉ tài giỏi trong truyện; 师父 (shīfu) — thầy; 去西天取经 (qù Xītiān qǔjīng) — đi về phía Tây để thỉnh kinh.</p></details>';
