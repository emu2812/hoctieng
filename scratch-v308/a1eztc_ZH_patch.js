// a1eztc_ZH_patch.js — Đợt A(1) v308, nhóm A1e-ZH-TC (V-BB-5b).
// 1 thẻ ZH còn thiếu trong video HSK2 Tập 5 (zh-w10, qX9DeuudKnU, "Tiếng Trung 518").
// KHÔNG sửa trực tiếp cây nháp: file này là patch để integrator áp theo a1eztc_APPLY.md.
// Format: đúng format thẻ ZH trong CONTENT.zhVocab (compact JSON một dòng).
// Nguồn: mô tả video chính thức (liệt kê đủ 10 mục dạy, trong đó có 凳子 dèngzi — "cái ghế,
// ghế đẩu (ghế ko có phần tay vịn và tựa lưng)") + phụ đề tự động vi của video (đã tải về,
// đối chiếu câu ví dụ) + thẻ 椅子 cùng bộ đã nhắc 凳子 trong trường err.
// Lưu ý: 凳子 KHÔNG có trong GF0025-2021 (đã kiểm file scratch-v225/gf2021_l16.json:
// không có khóa nào chứa 凳; cũng không có trong danh sách HSK 3.0 Cấp 1) nên thẻ mới
// KHÔNG có trường "gfl" — giống thẻ 弟弟 (cùng là từ HSK 2.0, không có trong GF, không có gfl).
// Nghĩa + ví dụ: ví dụ lấy từ chính video (câu "儿子帮妈妈拿个凳子来" — xem APPLY.md §V-BB-5b);
// lượng từ 个 (không phải 把 như 椅子) — video nói "拿个凳子" / "买了个小凳子".
// Chữ viết: tiếng Việt đơn giản, câu ngắn (tiêu chuẩn Linh 13:10 19/12).

// --- Thẻ mới 1/1: chèn ngay sau thẻ 椅子 (content-new.js dòng 105314), trong bộ
// "HSK2 — Nhà ở và đồ dùng trong nhà" (xem a1eztc_APPLY.md để biết dòng neo chính xác).
// Dòng thẻ mới (giữ nguyên một dòng, kết thúc bằng "},"):
  {"han":"凳子","pinyin":"dèngzi","vi":"cái ghế đẩu (ghế không có lưng tựa)","col":"一个凳子","ex":"儿子帮妈妈拿个凳子来。","exv":"Con trai giúp mẹ lấy một cái ghế đẩu lại đây.","use":"凳子 là danh từ chỉ ghế đẩu — ghế nhỏ, không có tay vịn và không có lưng tựa, thường ngồi tạm. Đếm bằng 个: 一个凳子。","err":"Đừng nhầm 凳子 (ghế đẩu, không có lưng) với 椅子 (ghế có lưng tựa): 椅子 có lưng để ngồi lâu, còn 凳子 nhỏ, không có lưng, thường ngồi tạm."},
