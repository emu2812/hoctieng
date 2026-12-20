# TRẠNG THÁI Đợt A(5) v308 — thay video chết + video bị gỡ + sửa regionPoolNote

**Lead:** Đợt A(5) (theo §10.5 báo cáo soát v307). Chỉ ghi PATCH vào `scratch-v308/`, KHÔNG sửa trực tiếp cây nháp.
**Quy tắc:** QUY_TAC_DUNG.md đã đọc; TUYỆT ĐỐI không viết chuỗi "Wav2Vec2". Tiêu chuẩn chọn video (Linh 13:31 + 13:33 19/12): video phải minh họa RÕ, ĐỦ và ĐÚNG; phần trong video không kiểm được thì chọn video tốt nhất có thể (kênh uy tín, tiêu đề + mô tả khớp sát nội dung, còn sống — kiểm oEmbed trước khi chốt); không khôi phục ID cũ mà không kiểm vì sao nó bị thay (bài học v307 tc-w11). Ưu tiên video dạy bằng tiếng Việt, đúng chuẩn.

## PHẠM VI (theo AUDIT_VIDEO_GAME.md §4.1 + §5.2 G4)

1. **Video chết `1xcTXCHQTgs`** — "Running Man (DANET · 11:30)", `index.html:41016`, khối "Video — xem cho vui" track TP. oEmbed 404 (kiểm 2 lần 19/12). Video fan làm, giải trí (tier 4, S2).
2. **tp-w12 (cũ `C5BqcnGyIKo`)** — Nghe TOPIK II dạng 10, câu 29–30 ("12 đề chính thức"). Đã gỡ, không thay thế. Cần video dạy chiến thuật dạng 10 mới (không chữa đề thật).
3. **tp-w18 (cũ `vFHlKUeZP5o`)** — Nghe TOPIK II Yonsei dạng 5, câu 17–20. Đã gỡ, không thay thế. Cần video dạy chiến thuật dạng 5 mới.
4. **6 video BBC Tim's Pronunciation Workshop** — khóa GRAMMAR_VIDEOS `pronAdv:wouldYou`, `pronAdv:been`, `pronAdv:assimNP`, `pronAdv:assimDG`, `pronAdv:assimTK`, `pronAdv:assimDB`. Đã xóa theo QĐ-0612-23(6) N2; clip Việt thay thế CHƯA LÀM. 6 khung `videoSlotIf` ở `index.html:22188` hiện trống. Cần 6 clip Việt dạy cùng chủ điểm đồng hóa/phát âm.
5. **regionPoolNote không bao giờ render** — hàm `g71_rong_lua.js:525` (định nghĩa + export `:737`, không nơi nào gọi). Ghi chú cảnh báo kho mỏng (TC vùng 1 chỉ 16 từ gõ được, mỗi ải cần 42 từ). Chữ ghi chú cũng chưa dễ hiểu ("từ gõ được", "kho chung của track" là thuật ngữ nội bộ — AUDIT_WRITING_VIDEO_GAME.md).

## TIẾN ĐỘ

- [x] 13:35 19/12 — Đọc xong QUY_TAC_DUNG.md + AUDIT_DU_DUNG_v307.md (§10.5) + AUDIT_VIDEO_GAME.md (toàn bộ). Xác định đủ 4 điểm video + lỗi regionPoolNote. Xác định neo patch:
  - `1xcTXCHQTgs` → `index.html:41016` (dòng duy nhất).
  - tp-w12 → chèn sau `tp-w11` (`content-new.js:204258`); tp-w18 → chèn sau `tp-w17b` (`content-new.js:204308`).
  - 6 khóa pronAdv → chèn sau `"pronAdv:twinningT"` (`content-new.js:87222`), trước `"zhPractice:xiaoyun01"`.
  - regionPoolNote → gọi trong `showMap()` (`g71_rong_lua.js:2051`), sau dòng tiêu đề + mô tả vùng; viết lại chữ ghi chú bằng tiếng Việt thường.
- [x] Tìm + kiểm oEmbed video thay thế — XONG 14:xx 19/12 (chi tiết trong file patch):
  - Running Man: 6 ứng viên clip Hàn đều chết (oEmbed 404); chốt `pMp6dAlTXT0` (RMVN mùa 3 tập 1, FOREST STUDIO, oEmbed 200) — CỜ: đổi sang tiếng Việt, tập full.
  - tp-w12: chốt `UmTDH5XXTXE` (huongiu, 10 đề MASTER tự soạn, oEmbed 200). ID cũ `C5BqcnGyIKo` còn sống (200) nhưng là 12 đề thật → KHÔNG khôi phục.
  - tp-w18: chốt `CBpO0JSrq34` (blog topik, sách TOPIK MASTER II Actual Test — 10 đề mô phỏng, đã đối chiếu 3 nguồn; oEmbed 200). ID cũ `vFHlKUeZP5o` còn sống (200) nhưng sách Yonsei dùng 8 đề thật → KHÔNG khôi phục.
  - pronAdv: wouldYou → `5ggehofeWcI` (Tùng Học Tiếng Anh, đoạn 683–810, oEmbed 200); been → `li5BZ9wRFjU` (Moon ESL, đoạn 347–464, oEmbed 200). 4 cặp đồng hóa vị trí (assimNP/DG/TK/DB) KHÔNG tìm được clip Việt trên YouTube (chỉ có Facebook + 1 video Anh-Anh giọng Anh) → để trống, ghi rõ lý do + đề xuất trong patch §4.3.
  - regionPoolNote: `esc()` có sẵn (`g71_rong_lua.js:1817`); neo gọi trong `showMap()` là `:2089-2090` (sau tiêu đề + mô tả vùng, trước banner); chữ mới viết xong.
- [x] Viết file patch `scratch-v308/PATCH_A5_video_regionPoolNote.md` — XONG.
- [x] Báo cáo cuối cho parent — XONG (xem báo cáo cuối phiên).

## GHI CHÚ

- tp-w12/tp-w18: khóa đã gỡ sạch khỏi cây (grep 0 kết quả) → patch PHẢI thêm mới cả mục VIDEO_NEW, không chỉ đổi ID.
- 6 khóa pronAdv: `videoSlotIf` có guard (trả "" khi khóa không có) nên khung trống không vỡ giao diện — patch thêm khóa vào GRAMMAR_VIDEOS là đủ, không cần sửa `index.html:22188`.
- Giới hạn kiểm chứng: chỉ kiểm được tiêu đề/kênh/mô tả qua oEmbed + kết quả tìm kiếm; nội dung giảng BÊN TRONG video chưa xem hết được — ghi rõ trong patch từng video (theo quy tắc Linh 13:30: phần viết phải tự đứng vững, video chỉ bổ sung).
