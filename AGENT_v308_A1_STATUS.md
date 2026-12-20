# TRẠNG THÁI ĐỢT A(1) v308 — Chữ viết cho nhóm bắt buộc "chỉ có trong video" (§5.2)

**Phạm vi:** AUDIT_DU_DUNG_v307.md §5.2 nhóm BẮT BUỘC (không gồm chiến thuật P3/P4/P7 — thuộc A(3); không gồm từ vựng lõi EN/TOPIK — thuộc A(2)).
**Cây nháp:** `~/workspace/ielts-rebuild/` — KHÔNG sửa trực tiếp cây nháp. Kết quả ghi thành FILE PATCH trong `~/workspace/ielts-rebuild/scratch-v308/` (file dữ liệu .js/.json + ghi chú áp dụng: file đích, đoạn neo, nội dung cũ → mới). Một integrator sẽ áp dụng các patch theo thứ tự sau.
**Luật đứng:** `~/workspace/QUY_TAC_DUNG.md`. TUYỆT ĐỐI không viết chuỗi "Wav2Vec2" vào đâu.

## QUY TẮC CỦA LINH ÁP CHO ĐỢT NÀY (19/12)
- **13:30:** video nào không kiểm được nội dung bên trong thì làm đủ nội dung viết cho phần đó như bình thường — không để nội dung bắt buộc phụ thuộc vào video không kiểm được.
- **13:32:** phần nội dung CỐT LÕI xem được phải làm ĐỦ và ĐÚNG HẾT, không để sót.
- **13:33:** TẤT CẢ nội dung từ đầu đến cuối đều phải đủ và đúng hết — kể cả chỗ video xem được. Video: phần trong bị hạn chế thì chọn video tốt nhất có thể.
- Nội dung bắt buộc viết CỰC LOGIC, CỰC DỄ HIỂU (ví dụ trước — quy tắc sau, một màn một việc, một thông tin một lần, tiếng Việt đơn giản, câu ngắn, ví dụ đời thật), để ẩn gọn mặc định.
- Chỗ nào chưa đối chiếu được nguồn chuẩn thì ghi rõ "cần đối chiếu giáo trình" (QT-26), không đoán, không trình bày như đã chắc.

## CÁC NHÓM (§5.2) — 6 LUỒNG SONG SONG
- [ ] **A1a — TOEIC:** chiến thuật Part 1 (tc-w2), Part 2 (tc-w2/tc-w3), Part 6 (tc-w11), quy tắc -ING/-ED (tc-w5). Video notes: `content-new.js:204236-204239`, `:204292`.
- [ ] **A1b — TOPIK II:** 15 dạng Nghe + chiến thuật từng dạng (tp-w9), chiến thuật Nghe câu 21–22 (tp-w10b), câu 49–50 (tp-w10c), chiến thuật Đọc dạng 9–12 (tp-w8). Video notes: `content-new.js:204253-204257`.
- [ ] **A1c — Phát âm sâu:** ZH 62 âm (viết chỉ 1 dòng/âm; dữ liệu `index.html:16076-16147`, `zhPronSounds()`), TP 51 mục (`content-new.js:114779`, `TP_HANGUL`; 43/51 âm dùng chung video nhóm, 0 seg).
- [ ] **A1d — HSK bộ thủ + chiết tự:** "部首" 0 kết quả, "拆字" 0 kết quả trong viết. Video: `zhPractice:janus2` "Bộ thủ" (`content-new.js:87160`), zh-w8 chiết tự (`content-new.js:204227`).
- [ ] **A1e-TP — Từ vựng qua video V-BB-1–4:** TP 1.280 từ TOPIK 1; 300 từ TOPIK 2; 1.000 động từ thường gặp; 2 bài đầu "Tiếng Hàn Tổng Hợp Sơ Cấp 1" (bài 1 소개, bài 2 학교).
- [ ] **A1e-ZH-TC — Từ vựng qua video V-BB-5–6:** ZH 60 từ HSK1 + HSK2 Tập 5; TC 7 video "600 từ vựng TOEIC" (Barron's 600 — kho viết đã 600/600, cần đối chiếu từng từ).

## TIẾN ĐỘ
- [x] 13:35 19/12 — Đọc xong AUDIT_DU_DUNG_v307.md §5.2 + QUY_TAC_DUNG.md; xác định 6 luồng; ghi file trạng thái này; fan out 6 subagent.
- **Lệnh Linh 14:14 19/12 (ghi nhận): LÀM NGUYÊN NHÂN TRƯỚC, rồi mới tiếp tục — nhóm A1 làm nốt phần soạn patch, KHÔNG gộp/không đẩy cho tới khi 6 chốt P0 xong.** Đợt A(1) vốn chỉ soạn patch nên không vênh với lệnh này; integrator chờ P0 xong mới áp patch.
- [x] A1a TOEIC (P1/P2/P6 + -ING/-ED) — XONG 13:45 (4/4; patch `scratch-v308/a1a_tc_strategy.js` + `a1a_APPLY.md`; dry-run jsdom 35/35 PASS; cây nháp không đổi). Phát hiện: -ING/-ED ĐÃ có sẵn trong viết (TC_GRAMMAR g34 "Phân từ làm tính từ", từ v213) — báo cáo soát ghi sai do tìm chuỗi; chỉ thêm trường `mistakes` cho g34, không tạo mục mới. Lưu ý integrator: tổng bước TC 615→618 sau khi áp; test pin số bước/bản đồ TC cần đo lại.
- [x] A1b TOPIK II (15 dạng Nghe + Q21–22 + Q49–50 + Đọc 9–12) — XONG 13:52 (19 bài TP_STRAT y0–y18, 57 câu luyện tự soạn, 0 câu đề thật; kiểm 478 OK, 0 FAIL; cây nháp không đổi). Phát hiện ngoài phạm vi: mock TP_MOCK2_L câu 23 gốc ghi "주제" nhưng đề chính thức kỳ 91/102 ghi "người nói đang làm gì" — để đợt khác soát. Lưu ý integrator: Luyện tập TP tăng 19 nút; probe đếm nút cần đo lại.
- [x] A1c Phát âm sâu ZH 62 âm + TP 51 mục — XONG 13:44 (113/113 mục; patch `scratch-v308/a1c/a1c_patch.js` + `a1c_APPLY.md`; kiểm jsdom 19/19 PASS; cây nháp không đổi). Còn lại cho người gộp: render 1 khối <details> ở màn khẩu hình + 1 dòng passthrough bắt buộc trong tpPronAllSounds() (tpPronEntry dựng lại object nên chưa thấy trường mới TP); chưa đối chiếu từng mục với giáo trình cụ thể — verifier vòng sau đối chiếu lại.
- [x] A1d HSK bộ thủ 214 + chiết tự — XONG 13:54 (214 bộ Khang Hi + 62 chữ chiết mẫu + 2 bài phương pháp, loại bài mới zhRad, bước ZH 1292→1294; kiểm 32/32 PASS trên bản sao; cây nháp không đổi). Lưu ý: 18 bộ không có chữ ví dụ trên web → ghi "cần đối chiếu giáo trình", không bịa. Phát hiện ngoài phạm vi: ZH_STROKES không nhất quán nét đầu 女 / nét 交 trong 校 (S3) — báo verifier. Pin test cần cập nhật khi áp (liệt kê trong a1d_APPLY.md §3).
- [x] A1e-TP Từ vựng video V-BB-1–4 — XONG 14:18 trừ V-BB-3 (614 thẻ mới gộp trùng: V-BB-1 582 + V-BB-2 98 + V-BB-4 54, sau khi loại 73 mẫu câu không phải từ; patch `scratch-v308/a1etp_TP_VOCAB_EXPAND.js` + `a1etp_APPLY.md`; verify đạt, tổng TP 4.865→5.479 sau áp; cây nháp không đổi). **V-BB-3 CHƯA XONG: OCR 6 phần video 1.000 động từ đang chạy nền (PID 23218, P2 xong 48 từ số 51–100, P3–P6 còn chạy, ước ~30 phút); tổng thật của series chưa chốt — có thể chỉ ~300 từ (mỗi phần ~50), không phải 1.000. File làm việc: `scratch-v308/a1etp_work/`, log `ocr_v3.log`.**
- [x] A1e-ZH-TC Từ vựng video V-BB-5–6 — XONG 14:17 (154 từ đo bằng script: đã có 145, thiếu 9, đã soạn 9 thẻ; patch `scratch-v308/a1eztc_ZH_patch.js` + `a1eztc_TC_patch.js` + `a1eztc_APPLY.md`; verify trên bản sao DU 100%, exit=0; cây nháp không đổi). Đính chính quan trọng: phủ GF thật là 5.334/5.344 (thiếu 10 khóa), không phải 100% như báo cáo soát ghi; "Barron's 600/600" sai ở mức thẻ đầu mục (riêng 84 từ đã thiếu 8); "7 video" thật ra là 8 mục video. Chưa kiểm được transcript từng video TC (YouTube 429). Lưu ý: theo lệnh Linh 14:14, patch chờ 6 chốt P0 xong mới gộp.
- [x] Tổng hợp + kiểm patch (sau khi 6 luồng xong) — XONG 14:19 (xem mục TỔNG HỢP CUỐI dưới).

## TỔNG HỢP CUỐI (14:19 19/12 — 5/6 luồng xong, V-BB-3 còn OCR)
- A1a, A1b, A1c, A1d, A1e-ZH-TC: patch xong, kiểm chứng đạt, cây nháp không đổi.
- A1e-TP: xong V-BB-1/2/4 (614 thẻ); V-BB-3 chờ OCR xong mới đối chiếu + soạn patch.
- Kiểm độc lập của lead: toàn bộ file patch A1 có mặt trên đĩa; grep toàn bộ file A1: 0 chuỗi cấm.
- **Phát hiện ngoài phạm vi A1:** file `scratch-v308/verify_a2_final.js:137` (nhóm A2) chứa literal chuỗi cấm trong chính dòng kiểm tra chuỗi cấm — probe grep literal sẽ báo file này; cần chủ file A2 sửa (ghép chuỗi như A1b đã làm). Lead không sửa file nhóm khác.
- **Không gộp/không đẩy** theo lệnh Linh 14:14 — patch chờ 6 chốt P0 xong mới gộp.
