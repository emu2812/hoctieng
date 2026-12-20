# TRẠNG THÁI SỬA F1 + F2 — patch Đợt A4-b (v308)

**Nhiệm vụ:** sửa 2 lỗi nhỏ F1 + F2 trong patch Đợt A4-b (ghi trong `A4B_TC_A1_C1_patch.md` §5).
**Cây nháp:** `~/workspace/ielts-rebuild/` — KHÔNG sửa trực tiếp cây nháp; F2 sửa trong file lõi A4
(`scratch-v308/A4_TC_A1_C1_data.js`, bản thân nó là file patch chưa áp); F1 giao bằng file dữ liệu
mới + ghi chú áp dụng cho integrator.
**Luật đứng:** `~/workspace/QUY_TAC_DUNG.md` đã đọc (QT-05: TOEIC Part 2 có 3 lựa chọn — ngoại lệ
ghi sổ; QT-09: tuyệt đối không viết chuỗi cấm).

## PHÂN TÍCH TRƯỚC KHI SỬA (đã đọc file thật)

- **F2 — lõi A4 `TC_LISTEN_ADD_C1`, 4 bài P2 ở dòng 462–465** của `A4_TC_A1_C1_data.js`,
  mỗi bài 4 lựa chọn (sai ETS, trái QT-05, trái lõi A1 P2 = 3 và file B `listen_c1.js` P2 = 3).
  Cả 4 bài đều bỏ lựa chọn ở vị trí cuối (index 3) nên chỉ số đáp án `a` giữ nguyên.
- **F1 — thi thử A1 (lõi + B):** lõi `TC_MOCK200_R` (dòng 805–843): P5 6 / P6 8 (2 đoạn × 4) / P7 16;
  B `TC_MOCK200_R_B`: P5 10 / P6 4 (1 đoạn × 4) / P7 16. Gộp: P5 16 / P6 12 / P7 32 = 60 câu.
  Mục tiêu: P5 18 / P6 10 / P7 32 = 60 câu; tổng bài thi thử vẫn 120 câu.
- **2 câu P6 yếu nhất (đã đọc hết 12 câu P6):**
  1. Lõi, đoạn 2 (thông báo đóng cửa bảo trì), câu [4]: lựa chọn "Thank you" và "Thanks" đều đúng
     ("Thank you for your understanding." / "Thanks for your understanding.") — câu có 2 đáp án đúng,
     không có đáp án duy nhất. Yếu nhất.
  2. Lõi, đoạn 1 (email họp nhóm), câu [3] "tell": trùng quy tắc với câu [2] "read" trong cùng đoạn
     (cả hai đều kiểm "mệnh lệnh sau please + động từ nguyên mẫu") — thừa, không đo thêm gì.
  Các câu P6 còn lại đều đo điểm khác nhau, đáp án duy nhất đúng.

## TIẾN ĐỘ

- [x] Đọc QUY_TAC_DUNG.md + A4B patch §5 + file lõi A4 + file B (mock200_b.js, listen_c1.js).
- [x] Xác định 4 vị trí F2 (dòng 462–465) + 2 câu P6 yếu nhất + 2 câu P5 mới (không trùng 16 câu P5 hiện có).
- [x] Sửa F2 trong file lõi A4 (4 bài P2 → 3 lựa chọn) + kiểm lại bằng máy (0 FAIL).
  MD5 file lõi: cũ `a67cef49c0bd3037d4f97e56608c3d6a` → mới `4872124b00133a24063dcad5572bb81b`.
  Dòng sửa: 462 (bỏ "Vì máy chiếu hỏng."), 463 (bỏ "Không ai cả."), 464 (bỏ "Tuần sau."),
  465 (bỏ "Chưa quyết định."). Chỉ số đáp án `a` giữ nguyên cả 4 bài.
- [x] Soạn 2 câu P5 mới (file `A4B_FIX_F1_mock_p5.js`, biến `TC_MOCK200_R_FIX_F1`) + ghi chú áp dụng
  F1/F2 (`A4B_FIX_F1F2_patch.md`, 10.352 byte). 2 câu P6 bị bỏ: lõi đoạn 2 câu [4] ("Thank you"/"Thanks"
  đều đúng — 2 đáp án đúng) + lõi đoạn 1 câu [3] "tell" (trùng quy tắc với câu [2] "read").
- [x] Kiểm chứng cuối bằng máy: 0 FAIL — mô phỏng gộp thi thử A1 sau F1: Đọc P5 18 / P6 10 / P7 32
  = 60 câu, Nghe 60 câu, tổng 120 câu; P2 C1 lõi = 3 lựa chọn × 4 bài; 2 câu P5 mới 4 lựa chọn,
  đáp án duy nhất đúng, 0 trùng với 16 câu P5 hiện có; `node --check` OK cả 2 file; grep chuỗi cấm = 0
  trong file lõi đã sửa + 2 file mới + ghi chú này.
- [x] Không sửa cây nháp, không đẩy live. Chờ integrator áp theo `A4B_FIX_F1F2_patch.md` §3
  (sau patch lõi A4 + patch A4-b; ghi đè A4-b §4.3: m200 dùng P5 18 / P6 10).
- [ ] Chưa kiểm trên trình duyệt/máy thật (QT-29); verifier độc lập (QT-31) thuộc về integrator/parent.
