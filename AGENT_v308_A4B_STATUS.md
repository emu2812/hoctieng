# TRẠNG THÁI A4-b — BỔ SUNG 2 CHẶNG TOEIC A1 (200) + C1 (960) LÊN CHUẨN CHẶNG (v308)

**Nhiệm vụ (parent giao 13:54 19/12):** bổ sung phần thiếu theo bảng §5.1 của
`scratch-v308/A4_TC_A1_C1_patch.md` (phần lõi A4 đã soạn xong trong
`A4_TC_A1_C1_data.js` — KHÔNG soạn trùng, chỉ bổ sung phần còn thiếu).
**Mục tiêu:** mỗi chặng 62 → **145 bước** (≥ chặng nhỏ nhất hiện có: 143 bước).
**Căn cứ:** ETS Mapping TOEIC↔CEFR + ETS L&R Handbook; giọng Mỹ toàn bộ; IPA Mỹ.
**Luật đứng:** `~/workspace/QUY_TAC_DUNG.md` (QT-19/20/23/24/25/28/33); chuỗi cấm theo QT-09
không được xuất hiện trong bất kỳ file nào (kiểm bằng grep, = 0).
**Cách làm:** các nhóm con ghi FILE PATCH vào `scratch-v308/a4b/` — KHÔNG sửa trực tiếp cây nháp.
Integrator áp dụng sau, theo ghi chú trong `A4B_TC_A1_C1_patch.md` (lead viết khi đủ file).

## TRẠNG THÁI: XONG — ĐÃ GIAO (14:11 19/12)

- 14/14 nhóm nội dung xong; 2 nhóm sửa lỗi xong; kiểm máy toàn bộ **0 FAIL**;
  ghi chú áp dụng `scratch-v308/A4B_TC_A1_C1_patch.md` đã viết (16.198 byte);
  danh sách bước đầy đủ 145 + 145 đã lập bằng script từ đúng `steps` lõi A4.
- Cây nháp KHÔNG bị sửa; không đẩy live (parent lo phần đẩy).

## BẢNG CHỈ SỐ B MỚI (nối tiếp lõi A4; lõi kết thúc: v404, g51, l191, r157, s17, w33, p16, o43, c5)

| Ngân hàng | B A1 | B C1 | Tổng sau B |
|---|---|---|---|
| TC_VOCAB (bộ) | v405–v436 (+32) | v437–v468 (+32) | 469 bộ |
| TC_LISTEN (bài) | l192–l215 (+24: P1/P2/P3/P4 = 6/6/6/6) | l216–l239 (+24) | 240 bài |
| TC_READ (bài) | r158–r175 (+18: P5 5, P6 6, P7 7) | r176–r193 (+18) | 194 bài |
| TC_WRITE (bài) | w34–w37 (+4) | w38–w41 (+4) | 42 bài |
| TC_ROLE (vai) | o44–o48 (+5) | o49–o53 (+5) | 54 vai |
| TC_CHECK_EXTRA | +20 câu (chèn đầu mảng) | +20 câu (nối cuối mảng) | 6 mục |
| Mock A1 | TC_MOCK200_L_B +30, TC_MOCK200_R_B +30 → đủ 120 câu | — | m200 = 120 câu |
| Mock C1 | — | TC_MOCK960_L 100 + TC_MOCK960_R 100 (riêng) | m960 = 200 câu |

**Bước/chặng sau B:** 62 + 32 + 24 + 18 + 4 + 5 = **145 bước/chặng**.
**Ngữ pháp:** bảng §5.1 có nêu thiếu 3 điểm/chặng nhưng KHÔNG thuộc phạm vi brief A4-b
— ghi sổ đợt sau, không làm ở đây.

## NHÓM CON (16 nhóm — 14 nội dung + 2 sửa lỗi, tất cả đã xong)

- [x] V-A1-1: từ vựng A1 v405–v420 (16 bộ × 12 thẻ) → `a4b/vocab_a1_1.js`
- [x] V-A1-2: từ vựng A1 v421–v436 (16 bộ × 12 thẻ) → `a4b/vocab_a1_2.js`
- [x] V-C1-1: từ vựng C1 v437–v452 (16 bộ × 12 thẻ) → `a4b/vocab_c1_1.js`
- [x] V-C1-2: từ vựng C1 v453–v468 (16 bộ × 12 thẻ) → `a4b/vocab_c1_2.js`
- [x] L-A1: Nghe A1 l192–l215 (P1/P2/P3/P4 = 6/6/6/6) → `a4b/listen_a1.js`
- [x] L-C1: Nghe C1 l216–l239 (6/6/6/6) → `a4b/listen_c1.js`
- [x] R-A1: Đọc A1 r158–r175 (P5 5, P6 6, P7 7: đơn 3 + đa 4) → `a4b/read_a1.js`
- [x] R-C1: Đọc C1 r176–r193 (P5 5, P6 6, P7 7: đơn 3 + đa 2 + ba 2) → `a4b/read_c1.js`
- [x] W-O-A1: Viết A1 w34–w37 + Nhập vai A1 o44–o48 → `a4b/write_role_a1.js`
- [x] W-O-C1: Viết C1 w38–w41 + Nhập vai C1 o49–o53 → `a4b/write_role_c1.js`
- [x] C-EXTRA: kiểm tra cuối chặng EXTRA A1 + C1 (20 + 20 câu) → `a4b/check_extra_b.js`
- [x] M-A1: thi thử A1 thêm 60 câu (L +30, R +30) → `a4b/mock200_b.js`
- [x] M-C1-L: thi thử C1 Nghe 100 câu (P1 6, P2 25, P3 39, P4 30) → `a4b/mock960_l.js`
- [x] M-C1-R: thi thử C1 Đọc 100 câu (P5 30, P6 16, P7 54) → `a4b/mock960_r.js`
- [x] SỬA-A1: thay 21 thẻ trùng headword trong `vocab_a1_2.js` + (lead) chuẩn hóa IPA 71 trường
- [x] SỬA-C1: thay 12 thẻ trùng headword trong `vocab_c1_2.js`

## VIỆC CỦA LEAD — ĐÃ XONG HẾT

- [x] Gộp + kiểm máy: node --check 14/14 file; đếm đủ số mục; toàn vẹn quiz (a trong
      phạm vi, không o trùng, không q/why rỗng); không trùng headword trong B và với lõi;
      grep chuỗi cấm = 0. Script kiểm `/tmp/verify_a4b.js` — **0 FAIL**.
- [x] Lập danh sách bước đầy đủ 145 bước/chặng (xen kẽ theo nhịp lõi A4) vào ghi chú áp dụng
      — script `/tmp/build_steps_a4b.js`, kiểm: đúng 145, không trùng, trong giới hạn ngân hàng.
- [x] Viết `scratch-v308/A4B_TC_A1_C1_patch.md` (ghi chú áp dụng cho integrator: nối mảng,
      chèn TC_CHECK_EXTRA, đổi nhánh mock m200/m960, cập nhật chuỗi đếm, thay danh sách bước).
- [x] Báo cáo cuối cho parent (xem tin nhắn báo cáo).

## CỜ CHO INTEGRATOR/PARENT (ghi đầy đủ trong `A4B_TC_A1_C1_patch.md` §5)

- **F1:** thi thử A1 gộp lõi + B: Đọc P5 16 / P6 12 (chuẩn rút gọn P5 18 / P6 10), tổng 60 câu
  vẫn đúng — đề nghị chấp nhận.
- **F2:** lõi A4: Nghe P2 chặng C1 có 4 lựa chọn/câu (trái ETS/QT-05/lõi A1/file B = 3) —
  đề nghị integrator sửa 4 bài P2 lõi C1 về 3 lựa chọn.
- **F3:** ngữ pháp còn thiếu (A1: quá khứ sâu/so sánh/bị động đơn giản; C1: nhượng bộ/tường thuật/
  liên từ nâng cao) — ngoài phạm vi A4-b, để đợt sau.
- **F4:** tên biến Đọc không theo quy ước: `TC_READ_ADD_A1B` / `TC_READ_ADD_C1_B` — dùng đúng tên
  trong file khi nối.
