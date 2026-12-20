// ============================================================================
// PATCH RENDER CHUNG — Đợt A(3) v308: hiện 4 khối Format thi ở trang Chuẩn tham chiếu
// File đích: index.html — hàm viewStandards() (quanh dòng 9046-9050)
// Điều kiện tiên quyết: 3 mảng BK_FORMAT_TC / BK_FORMAT_ZH / BK_FORMAT_TP đã được
// dán vào content-new.js ngay sau BK_FORMAT (xem a3_tc_format.js, a3_zh_format.js,
// a3_tp_format.js trong cùng thư mục này).
// ----------------------------------------------------------------------------
// NỘI DUNG CŨ (index.html, trong viewStandards — giữ nguyên 3 dòng đầu, thay dòng
// ghi chú cuối):
//     + '<p class="mut">Format thi IELTS hiện tại, đối chiếu sách cũ.</p>'
//     + BK_FORMAT.map(function (f) { return '<div class="qblock"><p><b>Sách cũ hay ghi:</b> ' + esc(f.old) + '</p><p><b>Format hiện tại:</b> ' + esc(f.now) + '</p></div>'; }).join("")
//     + '<p class="mut">Chỉ có format IELTS trên web — các kỳ thi HSK/TOEIC/TOPIK chưa có khối format riêng.</p>'
//     + '</details>'
// ----------------------------------------------------------------------------
// NỘI DUNG MỚI (thay đúng 3 dòng trên bằng đoạn dưới — bỏ dòng ghi chú cũ vì đã
// lỗi thời, thêm 3 khối TOEIC/HSK/TOPIK với cùng mẫu render qblock):
//     + '<p class="mut">Format thi IELTS hiện tại, đối chiếu sách cũ.</p>'
//     + BK_FORMAT.map(function (f) { return '<div class="qblock"><p><b>Sách cũ hay ghi:</b> ' + esc(f.old) + '</p><p><b>Format hiện tại:</b> ' + esc(f.now) + '</p></div>'; }).join("")
//     + '<h4>TOEIC</h4>'
//     + '<p class="mut">Format thi TOEIC hiện tại, đối chiếu sách cũ.</p>'
//     + BK_FORMAT_TC.map(function (f) { return '<div class="qblock"><p><b>Sách cũ hay ghi:</b> ' + esc(f.old) + '</p><p><b>Format hiện tại:</b> ' + esc(f.now) + '</p></div>'; }).join("")
//     + '<h4>HSK</h4>'
//     + '<p class="mut">Format thi HSK hiện tại, đối chiếu sách cũ.</p>'
//     + BK_FORMAT_ZH.map(function (f) { return '<div class="qblock"><p><b>Sách cũ hay ghi:</b> ' + esc(f.old) + '</p><p><b>Format hiện tại:</b> ' + esc(f.now) + '</p></div>'; }).join("")
//     + '<h4>TOPIK</h4>'
//     + '<p class="mut">Format thi TOPIK hiện tại, đối chiếu sách cũ.</p>'
//     + BK_FORMAT_TP.map(function (f) { return '<div class="qblock"><p><b>Sách cũ hay ghi:</b> ' + esc(f.old) + '</p><p><b>Format hiện tại:</b> ' + esc(f.now) + '</p></div>'; }).join("")
//     + '</details>'
// ----------------------------------------------------------------------------
// LƯU Ý:
// - Chỉ sửa viewStandards(). Render thứ hai của BK_FORMAT ở index.html:17998
//   (tab Luyện tập, trong mục sách IELTS — BK_LIFE/BK_TONE/SACH86) GIỮ NGUYÊN
//   chỉ IELTS: đó là thẻ tra cứu của sách IELTS, không phải trang tra cứu chung.
//   Trang Chuẩn tham chiếu là "bảng tra cứu duy nhất" nên 4 khối Format chỉ hiện ở đây.
// - Không đổi thứ tự: IELTS trước (khối đã có), rồi TOEIC/HSK/TOPIK.
// ============================================================================
