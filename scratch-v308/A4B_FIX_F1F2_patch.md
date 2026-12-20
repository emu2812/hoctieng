# A4-b FIX — SỬA F1 + F2 (v308, Đợt A) — GHI CHÚ ÁP DỤNG CHO INTEGRATOR

**Trạng thái:** FILE PATCH — chưa áp vào cây nháp. Integrator áp SAU patch lõi A4
(`A4_TC_A1_C1_patch.md` + `A4_TC_A1_C1_data.js`) và SAU patch A4-b (`A4B_TC_A1_C1_patch.md`
+ 14 file trong `a4b/`), đúng thứ tự.
**Căn cứ:** ETS — TOEIC Part 2 chỉ có 3 lựa chọn (QT-05, ngoại lệ ghi sổ); chuẩn rút gọn thi thử
của web (m450): Đọc P5 18 / P6 10 / P7 32. Giọng Mỹ toàn bộ; chuỗi cấm QT-09: 0 trong các file
của fix này (đã grep).
**Kết quả:** F2 xong trong file lõi A4 (đã sửa trực tiếp, md5 mới bên dưới); F1 giao bằng file dữ
liệu mới + 2 lệnh xóa có neo chính xác trong ghi chú này (integrator thực hiện khi áp).

---

## §1. F2 — NGHE PART 2 CHẶNG C1 LÕI A4: 4 LỰA CHỌN → 3 LỰA CHỌN (ĐÃ SỬA TRONG FILE LÕI)

**File đã sửa trực tiếp:** `scratch-v308/A4_TC_A1_C1_data.js`
(`TC_LISTEN_ADD_C1`, 4 bài P2, dòng 462–465 — trước khi sửa).
MD5 file lõi: cũ `a67cef49c0bd3037d4f97e56608c3d6a` → mới `4872124b00133a24063dcad5572bb81b`.
Không đổi gì khác trong file (số bài Nghe C1 vẫn 16, chỉ số đáp án `a` giữ nguyên cả 4 bài vì
lựa chọn bị bỏ đều ở vị trí cuối, index 3).

| Bài (dòng cũ) | Bỏ lựa chọn (index 3) | Giữ lại (đáp án đúng + 2 nhiễu tốt nhất) | Vì sao bỏ lựa chọn này |
|---|---|---|---|
| 462 "Vì sao cuộc họp bị hoãn?" (a: 0) | "Vì máy chiếu hỏng." | "Vì quản lý bị kẹt xe." (đúng) + "Vì phòng họp bận." + "Vì khách tới muộn." | Trong 3 nhiễu, đây là nguyên nhân do thiết bị, ít song song nhất với đáp án đúng (nguyên nhân do người/lịch trình — kẹt xe); 2 nhiễu giữ lại đều là lý do hoãn họp thường gặp, buộc phải nghe kỹ script mới loại được. |
| 463 "Ai phụ trách dự án mới?" (a: 0) | "Không ai cả." | "Cô Hoa, nhưng tuần này cô ấy nghỉ phép." (đúng) + "Anh Nam." + "Quản lý." | Lựa chọn "không ai" loại được ngay mà không cần nghe (script nói rõ có người phụ trách); 2 nhiễu giữ lại (một tên người khác, một chức danh) đều buộc phải nghe script mới loại được. |
| 464 "Khi nào lô hàng tới?" (a: 0) | "Tuần sau." | "Thứ Sáu, nếu thời tiết tốt." (đúng) + "Thứ Hai." + "Ngày mai chắc chắn." | "Tuần sau" mơ hồ nhất, không đo gì thêm; 2 nhiễu giữ lại đều sắc: "Thứ Hai" là ngày sai cụ thể, "Ngày mai chắc chắn" là bẫy bỏ mất điều kiện thời tiết trong script ("if the weather is fine"). |
| 465 "Có nên tăng giá bây giờ không?" (a: 1) | "Chưa quyết định." | "Không nên, vì đối thủ đang giảm giá." (đúng) + "Nên tăng ngay." + "Nên giảm giá." | Script nêu quyết định rõ ràng ("Not now") nên "chưa quyết định" loại được ngay; 2 nhiễu giữ lại đều kiểm đúng nội dung: "tăng ngay" (trái ngược) và "giảm giá" (nhầm ai giảm giá — đối thủ giảm, không phải mình). |

**Kiểm lại đáp án duy nhất đúng (đã đọc từng script):**
- Bài 462: script chỉ nêu "stuck in traffic" — "phòng họp bận" và "khách tới muộn" đều sai.
- Bài 463: script chỉ nêu "Ms. Hoa is" — "Anh Nam" và "Quản lý" đều sai.
- Bài 464: script chỉ nêu "by Friday, if the weather is fine" — "Thứ Hai" sai ngày,
  "Ngày mai chắc chắn" sai cả ngày lẫn tính chắc chắn.
- Bài 465: script chỉ nêu "Not now. Our competitors are cutting theirs." — "Nên tăng ngay"
  trái hẳn; "Nên giảm giá" nhầm chủ thể (đối thủ giảm giá của họ, không phải mình giảm).
**Kiểm bằng máy (đã chạy, 0 FAIL):** 4 bài P2 C1 lõi đều 3 lựa chọn, `a` trong [0,2], đáp án
đúng giữ nguyên; 4 chuỗi đã bỏ không còn trong `TC_LISTEN_ADD_C1`; đối chiếu: P2 lõi A1
(4 bài) và P2 file B `listen_c1.js` (6 bài) đều đã là 3 lựa chọn — nay đồng nhất cả 3 nơi.

---

## §2. F1 — THI THỬ A1: CÂN BẰNG Đọc P5 16 / P6 12 → P5 18 / P6 10 (TỔNG VẪN 60 CÂU)

### 2.1. Hiện trạng (đã đếm thật từ file)

- Lõi `TC_MOCK200_R` (dòng 805–843 file lõi A4): P5 6 / P6 8 (2 đoạn × 4 câu) / P7 16.
- B `TC_MOCK200_R_B` (`a4b/mock200_b.js`): P5 10 / P6 4 (1 đoạn × 4 câu) / P7 16.
- Gộp lõi + B: **P5 16 / P6 12 / P7 32 = 60 câu Đọc**; tổng bài thi thử 120 câu (Nghe 60 + Đọc 60).
- Mục tiêu: **P5 18 / P6 10 / P7 32 = 60 câu Đọc**; tổng bài vẫn 120 câu.

### 2.2. Thêm 2 câu P5 mới — file `scratch-v308/A4B_FIX_F1_mock_p5.js`

Biến `TC_MOCK200_R_FIX_F1` (2 câu, đúng dạng 16 câu P5 hiện có: câu tiếng Anh điền chỗ trống,
4 lựa chọn, đáp án duy nhất đúng, giải thích tiếng Việt ngắn). 2 điểm ngữ pháp chưa có trong
16 câu P5 hiện có:

1. `They ___ lunch at 12 o'clock every day.` — o: ["has", "have", "having", "had"], a: 1.
   Điểm: have/has theo chủ ngữ số nhiều. Đáp án duy nhất đúng: "has" sai hòa hợp; "having"
   thiếu trợ động từ; "had" là quá khứ, trái "every day" (thói quen); chỉ "have" đúng.
2. `What time ___ the movie start?` — o: ["does", "do", "is", "are"], a: 0.
   Điểm: trợ động từ "does" trong câu hỏi hiện tại đơn. Đáp án duy nhất đúng: "do" sai hòa hợp
   với chủ ngữ số ít "the movie"; "is/are" không dùng được với động từ thường "start".

**Áp dụng (integrator):** nối thêm mảng này vào R của thi thử chặng 200, SAU `TC_MOCK200_R_B`:
`R: TC_MOCK200_R.concat(TC_MOCK200_R_B, TC_MOCK200_R_FIX_F1)` (xem §3 — ghi đè A4-b §4.3).

### 2.3. Bỏ 2 câu P6 yếu nhất — XÓA TRONG LÕI `TC_MOCK200_R` (integrator xóa khi áp)

Cả 2 câu đều ở file lõi A4 (`A4_TC_A1_C1_data.js`, mảng `TC_MOCK200_R`). Đã đọc hết 12 câu P6;
10 câu còn lại đều đo điểm khác nhau, đáp án duy nhất đúng.

**Câu bỏ 1 — lõi, đoạn 2 (thông báo đóng cửa bảo trì), câu [4]:**
- Neo tìm: đoạn mở đầu `All staff: The office will be closed [1] Saturday for maintenance.`
  + `q: "Chỗ trống [4]:"` + `o: ["Thank you", "Thanks", "Thank", "Thanking"]`, `a: 0`.
- Xóa đúng 1 object câu này (cả dòng).
- Vì sao bỏ: **câu có 2 đáp án đúng** — "Thank you for your understanding." và
  "Thanks for your understanding." đều đúng tiếng Anh. Đây là câu yếu nhất trong 12 câu P6
  (không có đáp án duy nhất). Sau khi bỏ, đoạn 2 còn 3 câu ([1] on Saturday, [2] before leaving,
  [3] open again), mỗi câu đo một điểm khác nhau.

**Câu bỏ 2 — lõi, đoạn 1 (email họp nhóm), câu [3]:**
- Neo tìm: đoạn mở đầu `Dear team, We will have a team meeting [1] Friday, June 14,`
  + `q: "Chỗ trống [3]:"` + `o: ["tells", "tell", "telling", "told"]`, `a: 1`.
- Xóa đúng 1 object câu này (cả dòng).
- Vì sao bỏ: **trùng quy tắc với câu [2] ngay trước nó trong cùng đoạn** — cả [2] ("read") và
  [3] ("tell") đều kiểm đúng một điểm "mệnh lệnh sau please + động từ nguyên mẫu". Bỏ [3] thì
  đoạn 1 còn 3 câu ([1] on Friday, [2] read, [4] Thank), mỗi câu đo một điểm khác nhau.

### 2.4. Kết quả sau F1 (integrator kiểm lại bằng máy khi áp)

- Đọc thi thử A1: **P5 18 / P6 10 / P7 32 = 60 câu**; Nghe không đổi 60 câu (P1 3 / P2 15 / P3 24 / P4 18);
  tổng bài thi thử **120 câu, 72 phút** (không đổi).
- Đoạn P6 lõi đoạn 1 còn 3 câu, đoạn 2 còn 3 câu; đoạn P6 của B (email cô Kim) giữ nguyên 4 câu.
  Không đoạn P6 nào bị xóa hẳn — chỉ bỏ 2 câu lẻ có lý do ở §2.3.

---

## §3. HƯỚNG DẪN ÁP DỤNG (integrator — GHI ĐÈ A4-b §4.3 ở đúng 2 chỗ)

1. Áp patch lõi A4 + patch A4-b theo đúng thứ tự cũ. File lõi A4 đã sửa sẵn F2 (md5 mới ở §1)
   — integrator kiểm md5 file lõi khớp `4872124b00133a24063dcad5572bb81b` trước khi áp; nếu khác
   thì DỪNG và báo parent (file lõi đã bị chạm sau fix này).
2. Nối `TC_MOCK200_R_FIX_F1` (`A4B_FIX_F1_mock_p5.js`) vào cuối `TC_MOCK200_R_B` khi nối mảng
   thi thử (xem §2.2).
3. Xóa 2 câu P6 trong lõi `TC_MOCK200_R` theo đúng neo §2.3 (xóa đúng 2 object, không xóa thêm).
4. **GHI ĐÈ A4-b §4.3:** nhánh `m200` trong `tcMockSpec` dùng tỉ lệ Đọc **P5: 18, P6: 10, P7: 32**
   (thay cho P5: 16, P6: 12 mà A4-b ghi) và `R: TC_MOCK200_R.concat(TC_MOCK200_R_B, TC_MOCK200_R_FIX_F1)`.
   Nghe giữ nguyên (P1: 3, P2: 15, P3: 24, P4: 18). Tổng 120 câu, 72 phút, title "120 câu" không đổi.
   (Nhánh `m200` chưa có trong cây nháp lúc viết ghi chú này — integrator tạo/sửa nhánh theo
   A4 §4.3 + A4-b §4.3 với số liệu đã sửa ở đây.)
5. Pin đếm liên quan: tổng thi thử chặng 200 vẫn 120 câu (pin tổng không đổi); pin tỉ lệ Đọc
   (nếu có) đổi thành P5 18 / P6 10 / P7 32. Số bước, số thẻ từ, số bài Nghe/Đọc/Viết không đổi
   (F1/F2 không thêm/bớt bài học nào — chỉ sửa 4 câu Nghe P2 trong ngân hàng bài học C1 và
   cân bằng 2 câu trong ngân hàng thi thử A1).

## §4. KIỂM CHỨNG ĐÃ CHẠY (trước khi giao)

- `node --check` file lõi A4 sau sửa F2: OK. `node --check` file `A4B_FIX_F1_mock_p5.js`: OK.
- Đếm bằng máy trên file thật: lõi C1 P2 = 4 bài × 3 lựa chọn, đáp án đúng giữ nguyên;
  lõi A1 P2 = 4 bài × 3; B C1 P2 = 6 bài × 3 — đồng nhất.
- Mô phỏng gộp thi thử A1 sau F1 (lõi + B + FIX − 2 câu P6 đã xóa): Đọc P5 18 / P6 10 / P7 32
  = 60 câu; Nghe 60 câu; tổng 120 câu. (Xem script kiểm `/tmp/verify_a4b_fix.js` — chạy lại khi áp.)
- Grep chuỗi cấm QT-09 trong file lõi đã sửa + file FIX mới: 0.
- Chưa kiểm trên trình duyệt/máy thật (QT-29); verifier độc lập (QT-31) thuộc về integrator/parent.
