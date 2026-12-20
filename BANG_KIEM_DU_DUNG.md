# BẢNG KIỂM ĐỦ VÀ ĐÚNG — web ngôn ngữ (bản chuẩn cố định, duy nhất)

**Lập ngày:** 05/12/2026, theo lệnh Bùi 18:55 05/12 ("lập một danh sách chi tiết đủ gồm
những gì, đúng gồm những gì, từ những tài liệu quốc tế chính thống, với tư cách chuyên gia").
**Cơ sở:** `~/workspace/QUY_TAC_DUNG.md` (QT-03, QT-19, QT-20, QT-24, QT-25, QT-28),
`scratch-fix20261202/v284/NGUYEN_NHAN_GOC_DU_DUNG.md`,
`scratch-fix20261202/v284/DANH_SACH_THIEU_v284.md`,
`~/workspace/english-web-research/KIEM_DU_DUNG_20261204.md` (đợt đo 04/12 trên live v279).
**Trạng thái đo gần nhất:** live v283 (16:22 05/12); v284 (rà soát tổng + sửa 30 mục) đang kiểm suite.
**Phiên bản lưới:** v1.1 — 19/12/2026 (xem §N; file máy `bang_kiem_version.json` — version
trong md và trong JSON phải khớp nhau, probe `test_p0_grid_version.js` kiểm; verifier phải
ghi rõ dùng lưới phiên bản nào, xem §O).
**Tổng số ô lưới: 82 ô DU** (chung 15 + EN 18 + ZH 14 + TC 15 + TP 20), trong đó ô DU-ZH-05
mở rộng thành **11 ô con V13** theo (cấp, phần); cộng **29 tiêu chí DG** (§G) và **8 mục
chỉ Bùi kiểm** (§H). Tổng mục kiểm: **119 mục** (xem §M).

## Cách dùng file này (bắt buộc, từ báo cáo nguyên nhân gốc)

1. **Đây là lưới duy nhất, cố định.** Mọi đợt đo sau chỉ đo lại đúng lưới này. Phát hiện ngoài
   lưới ghi vào mục "ngoài lưới — đề xuất bổ sung", không tính vào kết luận "xong/chưa" cho
   tới khi lưới được cập nhật có lý do ghi ngày + người cập nhật.
2. **Mỗi mục kiểm có mã cố định** (`DU-…` = đủ, `DG-…` = đúng). Khi đo, ghi kết quả vào đúng
   mã mục, kèm md5 nháp đo được + ngày đo + người đo.
3. **Nguồn của mỗi mục ghi 1 trong 3 nhãn:**
   - `[CHÍNH THỨC]` — tài liệu chuẩn chính thức (CEFR, IELTS, HSK, ETS, NIKL, NIIED…).
   - `[THAY THẾ]` — nguồn thay thế đã chốt theo QT-26 (Octanove, EGP, Barron's, Lenguia,
     Hanzi Writer/KanjiVG…).
   - `[TỰ THIẾT KẾ]` — tự thiết kế theo khung chuẩn quốc tế (Bùi đồng ý 06:53 15/11, với điều
     kiện cực kỳ đầy đủ); chỗ nào chưa chắc ghi "cần đối chiếu giáo trình", không đoán.
4. **Số "hiện có" trong file này là số đo ngày 04–05/12/2026 (live v279 → v283).** Nó chỉ là
   ảnh chụp để đối chiếu, KHÔNG phải ngưỡng. Ngưỡng là cột "Ngưỡng / yêu cầu".
5. **Quy tắc đóng duy nhất (từ báo cáo nguyên nhân gốc):** một mục chỉ được ghi "ĐÃ ĐÓNG"
   khi đủ 3 bằng chứng trên cùng một md5 nháp: (1) ô kiểm kê đã cập nhật số mới;
   (2) pin-nội-dung của mục đó PASS **và** FAIL khi đột biến đáp án (đảo đáp án đúng,
   đổi 1 con số trong thoại, thêm 1 âm tiết pinyin); (3) verifier độc lập (QT-31) đọc text
   thật toàn bộ nội dung của mục đó và PASS. Thiếu 1 trong 3 chỉ ghi "ĐÃ SỬA — CHỜ VERIFY".
6. **Định nghĩa đếm ghi rõ trước khi đo:** `hskPart` tường minh vs suy luận; chuẩn hóa trùng
   nghĩa Việt; đếm chữ Hàn tính cả khoảng trắng; đếm chữ Hán theo ký tự Hán; ngưỡng band theo
   bảng công bố nào. Hai worker lệch nhau thì giải quyết bằng định nghĩa đếm, không bằng số tổng.
7. **Đối chiếu chéo TÍNH NĂNG × TRACK (QT-05) mỗi đợt:** cùng tính năng ở cả 4 track; track
   nào thiếu khả năng track khác có là chỗ thiếu (viết chữ là năng lực hạng nhất của cả hai
   hệ chữ tượng hình — ZH + TP).
8. **Verifier không soi hẹp:** vòng 2 kiểm lại toàn bộ nội dung mới của bản, không chỉ chỗ sửa. Verifier chạy SONG SONG với bước tiếp theo ở mức nháp; bước tiếp theo chỉ được ĐẨY LIVE sau khi verifier PASS bước trước.
9. **Mở lại phải có lý do ghi vào kiểm kê:** mục đã đóng chỉ mở lại khi (a) phát hiện lỗi nội
   dung thật mới, hoặc (b) định nghĩa đếm/lưới thay đổi — ghi rõ lý do + ngày vào đúng ô.
   Tiền đề đo sai thì ghi "ĐÍNH CHÍNH — KHÔNG PHẢI LỖI" và khóa lại (xem §M).

---

## §0. NGUỒN CHUẨN CHÍNH THỨC (dùng cho toàn bộ bảng kiểm)

| Mã nguồn | Tài liệu chuẩn | Dùng cho |
|---|---|---|
| CEFR | Council of Europe, *Common European Framework of Reference for Languages: Companion Volume* (2020) — 6 cấp A1–C2, mô tả năng lực từng kỹ năng | Khung cấp độ chung cả 4 track; đối chiếu CEFR cho HSK/TOEIC/TOPIK |
| IELTS | IELTS official: *IELTS Handbook*, band descriptors công khai (9 band), format đề thi chính thức, bảng quy đổi điểm IDP/British Council | EN: format Nghe/Đọc/Viết/Nói, số câu, thời gian, bảng band |
| HSK-2.0 | Đề cương HSK 2.0 (6 cấp): từ vựng 150/150/300/600/1.300/2.500 = 5.000 từ; format thi từng cấp; ngưỡng đỗ 120/200 (HSK1–2), 180/300 (HSK3–4); HSK5/6 không có ngưỡng đỗ chính thức từ 02/2013 (mốc tham khảo 60% = 180/300) | ZH: format thi, lưới (cấp, phần) — từ vựng chuyển sang chuẩn HSK 3.0/GF0025-2021 từ v291 (10/12/2026) |
| HSK-3.0 | Đề cương HSK 3.0 (9 cấp, ra mắt 13/12/2026); từ vựng cấp 1–6 theo GF0025-2021 | GHI CHÚ: web GIỮ hệ 6 cấp cũ theo quyết Bùi 28/10, ghi rõ ở màn thi thử. Đổi khung thi HSK 3.0 làm sau. NHƯNG từ v291 (10/12/2026) chuẩn TỪ VỰNG ZH là GF0025-2021: file chuẩn nội bộ `gf2021_l16.json` (bản chép Wiktionary của GF0025-2021) có 5.344 khóa, phân cấp (theo cấp thấp nhất của khóa): L1 497 / L2 748 / L3 949 / L4 973 / L5 1.058 / L6 1.119. Số từ cấp 1–6 tích lũy theo đề cương thi 2025 (CLEC) là 5.400 — chênh với 5.344 khóa do cách gộp khóa biến thể trong file chép. Số 5.362 không có nguồn nào xác nhận — KHÔNG dùng |
| GF-2021 | *GF0025-2021 — Cấp độ ngữ pháp tiếng Hán quốc tế* (424 điểm ngữ pháp cấp 1–6) | ZH: ngữ pháp — 424 điểm phải đối chiếu từng điểm bằng tay |
| ETS-TOEIC | ETS *TOEIC Listening & Reading Test Handbook* (200 câu: Nghe 100 + Đọc 100; Nghe 45' + Đọc 75'); *TOEIC Speaking & Writing Handbook* (Nói 11 nhiệm vụ, Viết 8 nhiệm vụ); bảng quy đổi TOEIC↔CEFR của ETS (L&R tới C1) | TC: format thi, số câu, thời gian, CEFR |
| WELL | Bảng quy đổi điểm TOEIC phi tuyến Wellington (ETS) | TC: công thức `tcEst` — khớp tuyệt đối 12 mốc, Nghe/Đọc tách riêng (nguồn bảng: Wellington Institute of English qua PassTOEIC, dẫn wie.ac.nz; ETS không công bố bảng quy đổi chính thức — ghi chú v285-053, 06/12) |
| ETS-IIBC | *TOEIC L&R Official Vocabulary Book* (ETS/IIBC) — 1.155 từ (theo đối chiếu nội bộ ngày 05/12; ETS không công bố con số này) | TC: từ vựng chính thức (khớp bỏ dấu 1.155/1.155; khớp chính xác 1.154/1.155, thiếu `résumé` có dấu) |
| NIKL | National Institute of Korean Language — *Revised Romanization* (2000), quy tắc chính tả Hangul, khung cấp TOPIK | TP: phiên âm, chính tả, khung ngữ pháp/đánh giá |
| NIIED | National Institute for International Education — bảng TOPIK↔CEFR 12/2023; ngưỡng IBT (I: cấp 1 = 121, cấp 2 = 236 /400; II: 191/291/361/431 /600); ngưỡng PBT (I: 80/140 /200; II: 120/150/190/230 /300) | TP: CEFR, ngưỡng thi thử, format IBT |
| OCT | Octanove C1/C2 v1.0 (CC BY-SA 4.0) — 2.136 dòng / 1.955 headword | EN: từ vựng C1/C2 `[THAY THẾ]` (ETS/IELTS không công bố danh sách từ chính thức) |
| CORE-INV | BC/Eaquals Core Inventory A1–C1 + 7 điểm IELTS — 84 điểm | EN: ngữ pháp `[THAY THẾ]` (EGP thật có 1.222 mục; web phủ 84 điểm Core Inventory, không phải phủ EGP) |
| BARRON | Barron's *Essential Words for the TOEIC* — 600 từ | TC: từ vựng `[THAY THẾ]` (ETS không công bố danh sách chính thức) |
| LENGUIA | Danh sách ngữ pháp TOPIK Lenguia 300 điểm (file gốc còn trên đĩa `scratch-audit20261127/lenguia300.json`) | TP: ngữ pháp `[THAY THẾ]` (283/300 trong phạm vi web; 17 mục ngoài phạm vi) |
| HANZI | Hanzi Writer + dữ liệu hanzi-writer-data / KanjiVG | ZH/TP: sơ đồ nét chữ `[THAY THẾ]` (tự render, không bịa ID YouTube) |
| GBT | GB/T 16159-2012 (quy tắc phiên âm pinyin tiếng Hán) | ZH: pinyin, thanh điệu, biến điệu 不/一 |

---

## §A. ĐỦ — PHẦN CHUNG: CẤU TRÚC 4 TRACK GIỐNG NHAU (QT-05)

Mỗi mục dưới đây áp cho **cả 4 track** (EN/ZH/TC/TP). Track nào thiếu khả năng track khác có
là CHỖ THIẾU — xem ma trận §F.

| Mã | Hạng mục | Chuẩn nguồn | Ngưỡng / yêu cầu | Cách đo (hàm/dữ liệu thật) | Thiếu đã biết |
|---|---|---|---|---|---|
| DU-C-01 | Cùng cấu trúc/luồng/kết quả 4 track | QT-05 `[TỰ THIẾT KẾ]` | 4 track cùng: lộ trình theo chặng/band, 6 nhóm Luyện tập, thi thử, SRS, Sổ lỗi, Role-play, văn hóa, chat AI | Đếm mục từng tính năng ở §F; lệch = thiếu | — |
| DU-C-02 | Thứ tự học: phát âm/chữ cái TRƯỚC, rồi mới học cái khác (âm → từ → câu); trong từng bài: lý thuyết → thực hành → kiểm tra | QT-21, quyết Bùi 23:24 12/11 `[TỰ THIẾT KẾ]` | Phát âm/chữ cái ở bước 1 chặng 1 mọi track; EN khóa 44 âm lên BƯỚC 1; ZH chặng 1 Pinyin trước; TP chặng 1 Hangul trước; TC từ vựng công sở trước | Đọc thứ tự bước chặng 1 từng track; kiểm thứ tự mục trong từng bài | — |
| DU-C-03 | Kiểm tra đầu vào (entry test) 4 kỹ năng | Khung CEFR `[CHÍNH THỨC]` | Đủ 4 kỹ năng, cả 4 track; kết quả xếp đúng cấp bắt đầu | Chạy hàm entry test từng track; đếm câu/kỹ năng | Đã đủ (04/12) — đính chính v291 (10/12): entry 4 kỹ năng thật (`renderEntryFourTrack`) đã có từ v217 cho cả 4 track, probe 28/28 PASS; bài mini kiểm tra nhanh là bài khác, đã ghi nhãn đúng "chỉ trắc nghiệm" |
| DU-C-04 | Ôn SRS + Sổ lỗi sai | QT-16 `[TỰ THIẾT KẾ]` | SRS 1-3-7-14-30 ngày; đúng 2 lần liên tiếp cách quãng mới tốt nghiệp; lỗi vào Sổ lỗi sai, ôn tới khi sửa xong | Chạy hàm SRS (`RB_INTERVALS [1,3,7,14,30]`) từng track; kiểm `due` | Đã đủ (04/12) |
| DU-C-05 | Role-play (nhập vai hội thoại) | Khung giao tiếp CEFR `[CHÍNH THỨC]` | EN 86, ZH 38, TC 36, TP 36 kịch bản; đủ trường id/stage/title/setting/you/partner/goal/turns/chunks/tip; 0 lỗi shape | Đếm `ROLE` từng track + kiểm shape | Đã đủ (04/12) |
| DU-C-06 | Văn hóa: 3 mục/chặng (1 Đọc + 1 Nói + 1 Role cùng chủ đề) | QT-20, quyết Bùi 02/12 (TP gom 3/chặng) `[TỰ THIẾT KẾ]` | EN 12 (3/band × 4 band), ZH 18 (3/chặng × 6 chặng), TC 12 (3/chặng × 4 chặng), TP 12 (3/chặng × chặng 4–7) | Đếm theo `stage`/`topic` trong lộ trình từng track (định nghĩa đếm: 1 chặng đủ khi có đủ 3 dạng cùng chủ đề) | v284-13, v284-20 (đính chính), v284-21 |
| DU-C-07 | Hội thoại AI + AI chấm sâu Nói/Viết 4 tiêu chí | QT-17 `[TỰ THIẾT KẾ]` | Cả 4 track: chat AI, Coach, role-play AI, chấm Viết 4 tiêu chí (`aiMode:"skill"`), chấm Nói thi thử; cổng VIP chặn thật máy chủ (xem DG-14). Chat AI hiện chỉ EN; ZH/TC/TP là backlog (ghi theo quyết parent 06/12 — CHƯA khóa bằng kiểm live: code có cụm G6 "Trò chuyện AI" ở cả 4 track + liveLang theo track, xem v285-075; verifier kiểm live rồi sửa lại cho khớp) | Đếm điểm gọi `callAiTutorChat` + `aiMode` từng track | Đã đủ tầng code; kiểm live xem §H |
| DU-C-08 | Chẩn đoán phát âm + "Âm yếu của tôi" | QT-03 `[TỰ THIẾT KẾ]` | EN 12 mẫu, ZH 12 mẫu, TC 20 mẫu, TP 25 mẫu chẩn đoán; danh sách âm yếu đủ 4 track | Đếm mẫu chẩn đoán từng track; chạy hàm chẩn đoán | Đã đủ (04/12) |
| DU-C-09 | Video học + video giải trí có câu phụ đề thật để học qua video | Quyết Bùi 28/10 (video dạy = tiếng Việt + đúng chuẩn; giải trí = song ngữ, vui, nổi tiếng) `[TỰ THIẾT KẾ]` | `VIDEO_NEW` 93 (65 dạy + 28 giải trí; 1 video CHẾT đã xác nhận cần thay theo QT-30: en-e1 — xem v285-077); mọi video giải trí đều có câu phụ đề thật trong `VIDEO_LINES` (hiện 3/28) | Đếm `VIDEO_NEW` theo loại + đếm key `VIDEO_LINES` | v284-02, v284-34, v284-35, v284-36 |
| DU-C-10 | Game (G71): thắng/thua/mất mạng, 0 lựa chọn mơ hồ | Quyết Bùi 04–05/11 `[TỰ THIẾT KẾ]` | Cả 4 track: `buildRounds(3000,3)` = 0 lựa chọn mơ hồ / 3.000 vòng / track | Chạy `G71.buildRounds(3000,3)` từng track | Đã đủ (04/12) |
| DU-C-11 | Writing Builder (xây dựng bài viết theo bước) | Khung CEFR (Viết) `[CHÍNH THỨC]` | EN đủ, ZH 6 bước, TC 3 bước (khung EN), TP 6 bước (luận TOPIK II) | Đếm bước builder từng track | Đã đủ (04/12) |
| DU-C-12 | Kiểm tra cuối chặng/chương + cổng 80% (nhắc nhẹ, không khóa cứng) | QT-16, quyết Bùi 02/12 `[TỰ THIẾT KẾ]` | EN 13 band, ZH 6 chặng, TC 4 chặng, TP 8 chặng đều có kiểm tra cuối; cổng 80% = xong bài (không phải đạt điểm), chỉ nhắc nhẹ; 80% là ngưỡng MỞ KHÓA cho user, không phải ngưỡng chất lượng nội dung; chất lượng nội dung theo QT-28 | Chạy hàm tính 80% từng track; kiểm nút kiểm tra cuối luôn mở | Đã đủ (04/12) |
| DU-C-13 | Từ vựng số đếm (số + số thứ tự) | QT-20/QT-24 `[TỰ THIẾT KẾ]` | Cả 4 track đều có bộ số đếm: EN đủ số 1–100/thousand/million + số thứ tự 1–30; ZH đủ (HSK1 Số và thời gian); TC đủ bộ số đếm; TP đủ 2 hệ (thuần Hàn + Hán-Hàn) + số thứ tự | Quét headword số từng kho | v284-08, v284-24, v284-25 |
| DU-C-14 | Quy đổi CEFR hiển thị trên màn kết quả | CEFR + bảng quy đổi từng kỳ thi `[CHÍNH THỨC]` | EN: band IELTS; ZH: HSK→CEFR; TC: L&R tới C1 + S/W (S: 50/90/120/160/180, W: 30/70/120/150/180); TP: `cefrOfTopik` 3→B1, 6→C2 | Chạy hàm quy đổi từng track tại mọi biên; đếm điểm gọi trên màn kết quả | v284-32 (IBT) |
| DU-C-15 | **Hai cột viết/video cho mọi điểm dạy bắt buộc** — mỗi điểm dạy bắt buộc có 2 cột riêng: (a) chữ viết, (b) video; chỉ tính ĐỦ khi cột (a) = CÓ (quyết Linh 12:51, đính chính 13:03 19/12: video có rồi không tính là đủ). Điểm phụ/bổ sung chỉ có trong video thì không tính là thiếu. Video không kiểm được nội dung bên trong → làm đủ chữ viết như bình thường (quyết Linh 13:30 19/12) | Quyết Linh 12:51/13:03/13:30 19/12 `[CHÍNH THỨC]` | Mọi điểm dạy bắt buộc đều có chữ viết đầy đủ, để ẩn gọn mặc định; cột viết/video ghi trong `p0_coverage.json`; cổng `test_p0_new_content_gate.js` chặn điểm mandatory chưa có viết | Đọc `p0_coverage.json` + chạy cổng P0-6; điểm mandatory nào written=false là thiếu | Đợt soát 19/12: 12 nhóm bắt buộc chỉ có trong video (§5.2 báo cáo soát); Đợt A bổ sung viết, Đợt B/C kiểm lại |

---

## §B. ĐỦ — EN / IELTS

Số hiện có (v283, 05/12/2026): 422 bộ / 8.579 thẻ từ vựng; 1.741 bước lộ trình; ngữ pháp
161 mục; Nghe 256 bộ + 146 listeningPlus; Nói 163; Đọc 186; Viết 158 + 86 drills.

| Mã | Hạng mục | Chuẩn nguồn | Ngưỡng / yêu cầu | Cách đo (hàm/dữ liệu thật) | Thiếu đã biết |
|---|---|---|---|---|---|
| DU-EN-01 | Phát âm: 44 âm tiếng Anh | Hệ âm tiếng Anh chuẩn (44 phonemes) `[CHÍNH THỨC]` | 44/44 âm, mỗi âm 1 video riêng (44/44), khóa tuần tự (xong âm trước mới mở âm sau), chẩn đoán đầu vào | Đếm âm + `vid` từng âm; chạy hàm khóa 3 trạng thái | Đã đủ (04/12) |
| DU-EN-02 | Từ vựng: phủ Octanove C1/C2 | OCT `[THAY THẾ]` | Phủ **1.955/1.955 headword** (2.136 dòng; 6 dòng (5 headword: tastebud, chauffer ×2, minster, porten, flatout) là lỗi chính tả/cách viết của nguồn, đã có dạng chuẩn; shamble/shambles là từ đúng, không phải lỗi); **0 từ trùng** (số thẻ = số từ riêng); C2 92 bộ / 1.863 thẻ | Khớp máy headword Octanove; đếm distinct `w` | Đã đủ (v276); v284-09 đã đóng (shambles là từ đúng) |
| DU-EN-03 | Từ vựng: số đếm + số thứ tự | QT-24 `[TỰ THIẾT KẾ]` | Đủ: số 1–100, thousand, million, số thứ tự 1–30 (gồm twenty-first…twenty-ninth) | Quét headword số trong kho | v284-08 (million, twenty-first) |
| DU-EN-04 | Ngữ pháp: 84/84 điểm BC/Eaquals Core Inventory A1–C1 + 7 điểm IELTS | BC/Eaquals Core Inventory A1–C1 + 7 điểm IELTS `[THAY THẾ]` | **84/84 điểm BC/Eaquals Core Inventory A1–C1 + 7 điểm IELTS**; 161 mục, 1.386 quiz, 0 lỗi chỉ số | Khớp mục với EGP; chạy toàn bộ quiz kiểm chỉ số đáp án | Đã đủ (04/12) |
| DU-EN-05 | Nghe: 4 section cân bằng | Format IELTS Listening (4 sections × 10 câu) `[CHÍNH THỨC]` | `listeningPlus` 4 section cân bằng, **mỗi section ≥ 30 bộ** (ngưỡng nội bộ — IELTS không quy định số bộ luyện; mục tiêu: S4 không còn mỏng nhất); hiện S1 40 / S2 45 / S3 47 / S4 24 | Đếm `listeningPlus` theo section | v284-07 (S4 mỏng) |
| DU-EN-06 | Nghe: labelling đúng dạng đề thật | Format IELTS Listening (map labelling MATCH A–H, diagram labelling) `[CHÍNH THỨC]` | Kho Nghe có map MATCH + diagram labelling; mock 6.5: ≥1 nhóm diagram, mock 7.5+: ≥2 nhóm diagram; map MC = 0 nhóm ở mọi mốc; Map MATCH A–H là khoảng chữ thường gặp (số chữ tùy bản đồ đề thật); dạng map labelling là matching, không phải MC — đã đúng (24/24 câu map dạng MATCH, 0 câu MC) | Đếm nhóm labelling theo dạng × mốc trong mock | v284-12 (diagram 7.5+ chỉ 1 nhóm) |
| DU-EN-07 | Nói: đủ 3 phần thi | Format IELTS Speaking (Part 1–2–3, 11–14 phút) `[CHÍNH THỨC]` | 163 bài; đủ dạng Part 1/2/3; thi thử Nói đủ 3 phần, bấm giờ 14 phút | Đếm bài Nói theo part; kiểm đồng hồ thi thử | Đã đủ (04/12) |
| DU-EN-08 | Đọc: 13 loại câu × ≥2 câu/mốc | Format IELTS Reading (13 loại câu hỏi) `[CHÍNH THỨC]` | **Mock:** 13/13 loại × ≥2 câu ở cả 4 mốc Academic + 4 mốc GT; **kho luyện:** mỗi loại ≥2 câu/mốc ở band 5,0–7,5+ (4 ô hiện đúng 1 câu: MINFO, YNNG, MSEND, TCOMP); Quy ước đếm 13 loại theo British Council (ielts.org liệt kê 11 mục; tách mục gộp thành 14); mock + kho luyện đủ 13/13 | Đếm loại câu theo (loại, mốc) trong mock + kho luyện `C.reading` | v284-33 (§6.7 kho luyện) |
| DU-EN-09 | Đọc: độ dài đoạn văn | Format IELTS Reading (Academic ~700–900 từ/đoạn) `[CHÍNH THỨC]` | Academic 752–891 từ/đoạn (12 đoạn); GT 2.150–2.375 từ/bộ, 0 trùng Academic; Độ dài từng đoạn (~752–891 từ) là suy ra từ tổng 2.150–2.750 từ/3 đoạn do IELTS công bố; tổng/bộ web 2.269–2.638 từ nằm trong khoảng chính thức | Đếm từ từng đoạn/bộ | Đã đủ (04/12) |
| DU-EN-10 | Viết: Task 1 + Task 2 + drills | Format IELTS Writing (T1 ≥150 từ, T2 ≥250 từ) `[CHÍNH THỨC]` | Bài mẫu **thi thử** T1 150–200 từ, T2 250–290 từ; thư GT đủ 3 kiểu (165–217 từ); **86 drills phủ 14/14 band** (gồm Band 0 + Band 8,5) — **làm rõ 05/12 theo kiểm EN: ngưỡng độ dài bài mẫu áp cho bài mẫu thi thử; bài mẫu LUYỆN ngắn hơn chuẩn thi thật là CÓ CHỦ Ý + đã ghi nhãn đầy đủ trong `analysis` (chuẩn T1 150/T2 250 từ), không phải thiếu** | Đếm từ bài mẫu; đếm drills theo band | v284-10 (drills thiếu Band 0 + 8,5) |
| DU-EN-11 | Thi thử: 4 mốc Academic + 4 mốc GT | Format IELTS (Nghe 40 câu, Đọc 3 bài = 40 câu, Viết T1+T2, Nói P1–2–3) `[CHÍNH THỨC]` | Mỗi mốc: Nghe 40, Đọc 40 (3 bài), Viết 2 task, Nói 3 phần; bấm giờ 30/60/60/14 phút; ra bảng điểm + xem lại + lưu mốc | Đếm câu từng mock; chạy đồng hồ thi thử | Đã đủ (v279) |
| DU-EN-12 | Thi thử: Section 1 Nghe phân hóa theo mốc | Format IELTS Listening `[CHÍNH THỨC]` | Section 1 viết riêng từng mốc (4.5→138/139, 5.5→140/141, 6.5→142/143, 7.5→144/145), mỗi mốc 10 câu, không giống hệt | So sánh S1 giữa các mốc | Đã đủ (v282, §6.14) |
| DU-EN-13 | Bảng quy đổi band | Bảng công bố IDP/British Council `[CHÍNH THỨC]` | Khớp các mốc neo band chẵn IELTS/IDP công bố; mốc nửa band theo bảng lưu hành rộng rãi (ước lượng, biên có thể lệch ±1 câu theo từng đề thi thật); **Ngưỡng nội bộ của web: GT raw 0–1 → 1,0; raw 2–3 → 1,5; raw 4–5 → 2,0** (quyết v291 ngày 10/12/2026, thay quyết D1 ngày 06/12/2026; IELTS không có sàn chính thức — mốc 1,5 là ngưỡng nội bộ của web); ngưỡng Nghe/Đọc AC raw 0–1 → 1.0 là quyết định nội bộ (không có nguồn chính thức) | Chạy toàn bộ 0–40 qua bảng | Đã chốt theo quyết v291 (10/12/2026), thay quyết D1 |
| DU-EN-14 | Văn hóa: 12 mục, rải đều các band | QT-25 `[TỰ THIẾT KẾ]` | 24 mục (12 cũ band 5,0–6,5 + 12 mới band 3,0/4,0/4,5/7,0; mỗi band 1 Đọc + 1 Nói + 1 Role cùng chủ đề); 8 band có văn hóa (3,0/4,0/4,5/5,0/5,5/6,0/6,5/7,0) | Đếm mục văn hóa theo band trong lộ trình | v284-13 đã đóng (v285-012, 06/12/2026) |
| DU-EN-15 | Role-play: 86 kịch bản, 13 band | Khung giao tiếp CEFR `[CHÍNH THỨC]` | 86 kịch bản, đủ 13 band, 0 lỗi shape | Đếm + kiểm shape | Đã đủ (04/12) |
| DU-EN-16 | Câu hỏi Đọc/Nghe bằng tiếng Anh (không hỏi tiếng Việt) | QT-04 (dạy bằng tiếng Việt là phương tiện dạy, câu hỏi thi bằng tiếng Anh) `[TỰ THIẾT KẾ]` | **0/916 câu hỏi Đọc + 0/520 MC Nghe + 0/160 mock Academic + 0/160 GT** bằng tiếng Việt | Quét toàn bộ câu hỏi Đọc/Nghe/mock | Đã đủ (04/12) |
| DU-EN-17 | Phân bố kho theo band không lệch nặng | QT-24 `[TỰ THIẾT KẾ]` | Không band nào gánh >35% kho (hiện Band 7,0: 146 bộ / 2.918 thẻ = 34,0%); quan sát, cân bằng khi bổ sung | Đếm thẻ theo band | v284-06 (34,0%, đã giảm từ 38%) |
| DU-EN-18 | **Từ vựng lõi A1–B2 đủ theo CEFR-J v1.5** (thước thay thế — CEFR không công bố danh sách chính thức; xem NG-13) | CEFR-J v1.5 `[THAY THẾ]` | Đủ 7.015 từ lõi A1–B2 (A1 1.000 + A2 1.500 + B1 2.000 + B2 2.515, theo CEFR-J v1.5); đo 19/12 trên live v307: thiếu 5.231 từ — Đợt A(2) bổ sung HẾT (quyết Linh 13:28 19/12), không phải một phần | Đối chiếu kho EN với `scratch-audit-du-dung/cefrj_missing_v307.json` + đếm lại runtime theo band | Thiếu 5.231/7.015 từ (đo 19/12); bổ sung Đợt A(2) |

---

## §C. ĐỦ — ZH / HSK

Số hiện có (v283, 05/12/2026): 441 bộ / 9.646 thẻ từ vựng; ngữ pháp 428 mục / 2.696 quiz;
Nghe 125 đoạn / 355 câu; Đọc 97 bài / 470 câu; lộ trình `zhFullSeq` 1.290 bước.

| Mã | Hạng mục | Chuẩn nguồn | Ngưỡng / yêu cầu | Cách đo (hàm/dữ liệu thật) | Thiếu đã biết |
|---|---|---|---|---|---|
| DU-ZH-01 | Pinyin trước (chặng 1) + hệ âm 62 đơn vị | GBT (thanh mẫu + vận mẫu + thanh điệu) `[CHÍNH THỨC]` | Chặng 1 có bước Pinyin riêng đầu chặng; **62/62 đơn vị** (âm + video riêng + seg); 13 video; chẩn đoán 12 mẫu | Đếm âm + `vid` + `seg`; kiểm thứ tự bước chặng 1 | Đã đủ (04/12) |
| DU-ZH-02 | Từ vựng: phủ HSK 3.0 (GF0025-2021) | HSK-3.0 / GF0025-2021 `[CHÍNH THỨC]` | Phủ đủ **5.344/5.344 khóa** trong file chuẩn nội bộ `gf2021_l16.json` (L1 497 / L2 748 / L3 949 / L4 973 / L5 1.058 / L6 1.119 theo cấp thấp nhất của khóa) — đo bằng khớp CHUẨN HÓA khóa GF (bỏ số mũ nghĩa ¹/², tách biến thể sau `/`, bỏ `…`, mở rộng `(…)` thành cả hai dạng) vì 20/5.344 khóa GF là dạng ghi gộp, không phải từ thiếu: 10 khóa `/` (爸爸/爸…), 4 khóa số mũ (称¹/称², 面¹/面²), 2 khóa `…` (…极了, …分之…), 4 khóa `(…)` (有（一）些…). Khớp LITERAL (không chuẩn hóa) chỉ 5.324/5.344 = 99,6% — 20 khóa trên đều đã có thẻ tương ứng trên web nên KHÔNG thêm thẻ trùng (thẻ `爸爸/爸` hay `…极了` không phải từ thật). Bài học 美国 vẫn đứng: phép phủ đo trực tiếp kho, không tin file chuẩn; nhãn cấp đúng (迟到 = HSK3) | Khớp máy kho với danh sách GF từng cấp (chuẩn hóa khóa); kiểm nhãn cấp từng thẻ | Đã đủ 100% (v291, đo lại bằng probe test_v291_wave3_quyet.js); ngưỡng cũ HSK 2.0 (3.287/4.991 = 65,9%) không còn là ngưỡng từ v291. CÒN MỞ: 6 thẻ họ hàng dạng láy (爸爸/弟弟/哥哥/姐姐/妈妈/妹妹) web ghi HSK2, GF ghi L1 — chênh nhãn 1 cấp, chưa đổi, chờ quyết riêng. |
| DU-ZH-03 | Ngữ pháp: 424 điểm GF0025-2021 | GF-2021 `[CHÍNH THỨC]` | **424/424 điểm** đối chiếu từng điểm bằng tay (lần gần nhất v255: 382 đúng / 42 sai, đã sửa); 428 mục, 2.696 quiz, 0 lỗi chỉ số, 0 trường rule/hook/examples trống | Đối chiếu máy qua trường `gf` (428/428 mục có `gf`, 06/12/2026 v285-015): 424/424 điểm có ≥1 mục, mỗi điểm có ≥1 mục đúng cấp; đối chiếu tay v255: 382 đúng / 42 sai, đã sửa trên đĩa (spot-check v285: 3/3 SAI đã sửa đúng) | v285-015 đã xong: chênh lệch số mục theo cấp là phân bố dạy (mục cấp 2 +3, cấp 3 +2, cấp 6 −1 so với điểm chuẩn) — do SPLIT/MERGE, không phải thiếu điểm; 15 mục `gf: []` đã kiểm chứng không thuộc điểm cấp 1–6 nào (chủ yếu là điểm cấp 7–9 của chuẩn, dạy sớm: 宁可, 与其, 固然, 难怪, 幸亏, 不妨, 之所以, 以免, 归根到底, 与此同时) |
| DU-ZH-04 | Viết chữ: sơ đồ nét + video từng chữ | HANZI `[THAY THẾ]` | **2.115 chữ** trong `ZH_STROKES` đều có sơ đồ nét; video 2.109/2.109 hợp lệ (đúng 11 ký tự ID); chữ nào thiếu phải GHI NHÃN rõ trên web (đã ghi nhãn 6 chữ: 之 俚 忐 忑 素 霾) | Đếm `ZH_STROKES` + `ZH_WRITE_VIDEOS`; kiểm nhãn chữ thiếu | v284-18 (〇), v284-37 (姻), v284-38 (6 chữ) |
| DU-ZH-05 | Lưới (cấp, phần) ngân hàng luyện: `hskPart` tường minh + đủ số câu đề thật | HSK-2.0 (format thi từng cấp) `[CHÍNH THỨC]` | **222/222 mục** ngân hàng luyện v283 (Đọc 97 + Nghe 125) có `hskPart` tường minh (hiện tường minh Đọc 29/97, Nghe 58/125 — tổng 87/222); **11/11 ô mục tiêu đủ số câu đề thật**: Đọc HSK1-P3 5, HSK2-P3 5, HSK3-P2 10, HSK4-P1 10, HSK6-P2 10, HSK6-P3 10; Nghe HSK5-P1 20, HSK6-P1 15, HSK6-P2 15, HSK4-P2 15, HSK3-P2 10 | Đếm `hskPart` tường minh + số câu từng ô bằng `zhHskPartFor` (ghi rõ tường minh vs suy luận) | Đã đủ 11/11 ô (v283); v284-15 (HSK3-P3 + HSK4-P1 Nghe 8/10) |
| DU-ZH-06 | Lưới (cấp, phần): các ô dùng tranh | HSK-2.0 (Nghe HSK1-P1/P2, HSK2-P1, HSK3-P1 dùng tranh) `[CHÍNH THỨC]` | Nghe HSK1-P1 5, HSK1-P2 5, HSK2-P1 10, HSK3-P1 10 — **cần tranh thật** (không thay bằng chữ); nếu chưa có tranh thì ghi nhãn rõ, không tính là đủ | Đếm câu từng ô tranh + kiểm có tranh | Phương án A (quyết v291 10/12/2026, giữ dạng chuyển thể + ghi rõ): nhãn trung thực đã có đủ 6 ô tranh Nghe — 4 ô 0 câu (HSK1-P1/P2, HSK2-P1, HSK3-P1) + 2 ô có câu dạng chuyển thể 0 tranh thật (HSK1-P3 16 câu, HSK2-P2 20 câu), ghi ở mock note từng cấp + nhãn từng bài luyện (zhHskPartLabel); số 16/20 câu là đếm thật từ ZH_LISTENING (127 mục) — verifier v290 ghi 32 câu/ô là đếm trùng (cộng cả ZH_LISTEN_EXPAND* vốn đã push.apply vào ZH_LISTENING). Phương án B (vẽ tranh thật mới) vào hàng đợi, không làm đợt này. |
| DU-ZH-07 | Thi thử: đúng số câu + giờ thật từng cấp | HSK-2.0 `[CHÍNH THỨC]` | Tổng câu **40/60/80/100/100/101** (HSK1–6); đồng hồ đúng giờ thật từng cấp; điểm thang + ngưỡng đỗ 120/180 (HSK1–4; HSK5/6 không có ngưỡng đỗ chính thức từ 02/2013, chỉ mốc tham khảo 180/300) (`zhMockScaled` chạy đúng mọi biên) | Đếm câu + chạy đồng hồ + chạy hàm chấm từng cấp | Đã đủ (04/12) |
| DU-ZH-08 | Thi thử: ngân hàng mock-only (không lấy từ ngân hàng luyện) | QT-28 (không lấy lại bài luyện làm đề thi) `[TỰ THIẾT KẾ]` | `ZH_MOCK_READ` 42 mục + `ZH_MOCK_WRITE` 36 mục; mock Đọc **0/42 id luyện**, mock Viết **0/36 prompt luyện**, text 0 trùng; `reused=false` mọi cấp | Đếm id trùng luyện↔mock; kiểm `reused` | Đã đủ (v277, V14) |
| DU-ZH-09 | Thi thử: mock Nghe có `hskPart` tường minh | HSK-2.0 `[CHÍNH THỨC]` | **58/58 đoạn mock Nghe** có `hskPart` tường minh (hiện 0/58 — phân phần chỉ suy luận qua `zhHskPartFor`); tổng câu từng cấp đúng đề thật (20/35/40/45/45/50) | Đếm `hskPart` trong mock Nghe + tổng câu từng cấp | v284-17 (0/58) |
| DU-ZH-10 | HSKK: đủ số lượng + hàm chấm đúng | Đề cương HSKK (Sơ cấp 27 / Trung cấp 14 / Cao cấp 6 câu) `[CHÍNH THỨC]` | Sơ 27, Trung 14, Cao 6 + 10 bài luyện thêm; AI chấm VIP; điểm thang 0–100, đậu từ 60 | Đếm câu HSKK từng cấp; chạy hàm chấm | Đã đủ số lượng (04/12); kiểm live xem §H |
| DU-ZH-11 | Văn hóa: 3 mục/chặng × 6 chặng = 18 mục | QT-20 `[TỰ THIẾT KẾ]` | Mỗi chặng đủ 1 Đọc + 1 Nói + 1 Role cùng chủ đề; định nghĩa đếm cố định: đếm theo `topic` trong `zhStageSeq` (không đếm theo tiêu đề) | Đếm theo topic từng chặng | v284-20 (đính chính: chặng 1 bộ Trà + chặng 6 bộ Trường Thành ĐÃ CÓ — xác nhận lại bằng định nghĩa đếm này) |
| DU-ZH-12 | Role-play: 39 kịch bản + trường `topic` | Khung giao tiếp CEFR `[CHÍNH THỨC]` | 39 kịch bản; **39/39 `ZH_ROLE` có trường `topic`** (để đếm văn hóa bằng máy) | Đếm role + kiểm trường `topic` | v284-19 (0/39 có topic) |
| DU-ZH-13 | Viết: mẫu luận mock HSK6 + cổng minChars | HSK-2.0 (Viết HSK6: 1 bài luận) `[CHÍNH THỨC]` | Mẫu luận mock `zh-mock-w6-01` **≥400 chữ Hán** (hiện 419); cổng minChars chỉ ở thi thử (bước luyện thường không có cổng — ghi nhận) | Đếm chữ Hán mẫu; kiểm cổng `zhMockAdvance` | Đã đủ (v280, §6.6) |
| DU-ZH-14 | Viết: 8 bài luận mẫu đủ dài | HSK-2.0 `[CHÍNH THỨC]` | 8 essay mẫu, 319–329 chữ (7 bài) + 415 (1 bài); cổng chặn thi thử còn | Đếm chữ từng bài mẫu | Đã đủ (04/12) |

---

## §D. ĐỦ — TC / TOEIC

Số hiện có (v283, 05/12/2026): 381 bộ / 5.702 thẻ từ vựng; ngữ pháp 40 mục / 240 quiz;
Nghe 160; Đọc 130; Nói 12 bài; Viết 28 bài; lộ trình `TC_STAGES` 4 chặng, 807 bước.

| Mã | Hạng mục | Chuẩn nguồn | Ngưỡng / yêu cầu | Cách đo (hàm/dữ liệu thật) | Thiếu đã biết |
|---|---|---|---|---|---|
| DU-TC-01 | Từ vựng: phủ sách ETS/IIBC + Barron's 600 | ETS-IIBC (1.155 từ — theo đối chiếu nội bộ ngày 05/12; ETS không công bố con số này) `[CHÍNH THỨC]` + BARRON (600 từ) `[THAY THẾ]` (ETS không công bố danh sách từ vựng chính thức) | **1.155/1.155** (bỏ dấu; khớp chính xác 1.154/1.155, thiếu duy nhất `résumé` có dấu — runtime có `resume` không dấu) + **600/600** Barron's TOEIC Vocabulary (sách luyện thi, không phải danh sách chính thức của ETS); 0 từ trùng | Khớp máy kho với 2 danh sách; đếm distinct `w` | Đã đủ (04/12) |
| DU-TC-02 | Từ vựng: số đếm + số thứ tự | QT-20/QT-24 `[TỰ THIẾT KẾ]` | Đủ số thường 1–20, 30–90, hundred/thousand/million/billion; số thứ tự first–nineteenth, twentieth, thirtieth | Quét headword số trong kho | Đã đủ phần chuẩn (§6.3); v284-24 (thiếu headword riêng `zero`, `twice`, `pair`, `single` — cả 5 từ đều KHÔNG có trong ETS/IIBC lẫn Barron's 600 nên không phải thiếu so với chuẩn) |
| DU-TC-03 | Ngữ pháp: 37/37 điểm chuẩn | Danh sách chuẩn 37 điểm v262 `[THAY THẾ]` (QT-26: Lougheed + Phạm Ngọc Sơn + NXBGD + Handbook; ETS không công bố danh sách ngữ pháp chính thức) | **37/37 điểm** đều khớp ≥1 mục ngữ pháp; 40 mục / 240 quiz (6/mục) / 120 ví dụ (3/mục) | Đối chiếu từ khóa tên mục + explain + ví dụ; chạy toàn bộ quiz | Đã đủ (04/12) |
| DU-TC-04 | Ngữ pháp: explain đủ sâu | Chuẩn nội bộ (thước 600 ký tự — chỉ có nghĩa so sánh trong TC) `[TỰ THIẾT KẾ]` | Mỗi mục explain ≥600 ký tự | Đếm ký tự `explain` từng mục | v284-03 (20/40 mục <600, ngắn nhất 406 ký tự idx 24 "Câu hỏi gián tiếp trong email và cuộc gọi") |
| DU-TC-05 | Ngữ pháp: đặt đúng chặng theo level | Lộ trình nội bộ `[TỰ THIẾT KẾ]` | **40/40 mục: level == điểm chặng chứa nó** (g35→750, g36→600, g37→750, g38→450, g39→600; g11/g17/g31→900) | Đếm level vs chặng chứa mục | Đã đủ (v283, §6.11 — không phải lỗi, không dời) |
| DU-TC-06 | Nghe/Đọc: ngân hàng luyện đúng format ETS | ETS-TOEIC (L 100 câu, R 100 câu) `[CHÍNH THỨC]` | Nghe 160 (Part 1–4: 40 mỗi part); Đọc 130 (Part 5: 40, Part 6: 40, Part 7: 50); 90/130 bài Đọc có `passagev` | Đếm từng part | Đã đủ (04/12) |
| DU-TC-07 | Nghe/Đọc: Part 6 chèn câu + Part 7 đa văn bản | ETS-TOEIC (P6: 1 câu chèn/văn bản; P7: ~46,3% câu là đa văn bản) `[CHÍNH THỨC]` | Bài đủ: 4 câu chèn / 4 văn bản; P7 đa văn bản 25/54 = 46,3% | Đếm câu chèn theo câu hỏi + đếm single/double/triple P7 | Đã đủ bài đủ; v284-23 (bài rút gọn 14/32 = 43,75% — lệch ~1 câu so với ETS). ĐÍNH CHÍNH (v285-053, 06/12): P7 double 10/triple 15 là phân bố của đề thật, không phải số cố định trong Handbook (Handbook chỉ cố định 5 set × 5 câu). |
| DU-TC-08 | Nói: đủ 11 nhiệm vụ thi thật | ETS *TOEIC Speaking Handbook* (11 nhiệm vụ: 2 đọc to, 2 mô tả tranh, 3 trả lời, 3 theo thông tin, 1 nêu ý kiến) `[CHÍNH THỨC]` | `TC_SPEAK` 12 bài luyện; `TC_SPEAK_MOCK` 11 nhiệm vụ đúng dạng (readaloud 2, describe 2, answer 3, info 3, question 1); tranh mô tả bằng chữ phải ghi rõ "Dạng chuyển thể" (web đã ghi ×23) | Đếm nhiệm vụ mock theo kind; đọc mẫu sitEn/sitVi/model | Đã đủ (04/12). ĐÍNH CHÍNH (v285-053, 06/12): Speaking Q11 chuẩn bị 45 giây theo Examinee Handbook mới nhất (17/03/2026) và ETS India, không phải 30s (Sample Tests ©2021) hay 15s (Handbook 2012). |
| DU-TC-09 | Viết: đủ dạng Q1–Q8 | ETS *TOEIC Writing Handbook* (Q1–5 viết câu theo tranh, Q6–7 email, Q8 luận) `[CHÍNH THỨC]` | `TC_WRITE` 28 bài: Q1–5: 15, Q6–7: 8, Q8: 5; model Q8 dài 1.680–1.856 ký tự | Đếm bài theo kind; đo độ dài model | Đã đủ (04/12) |
| DU-TC-10 | Thi thử: bài đủ 200 câu + 3 bài rút gọn 120 câu | ETS-TOEIC (L&R 200 câu) `[CHÍNH THỨC]` | Bài đủ: Nghe 100 (P1/2/3/4 = 6/25/39/30) + Đọc 100 (P5/6/7 = 30/16/54); rút gọn 450/600/750: mỗi bài L 60 + R 60 = 120 | Đếm câu từng part từng bài mock | Đã đủ (04/12) |
| DU-TC-11 | Quy đổi điểm thi thử `tcEst` + CEFR L&R/S/W | WELL (bảng Wellington phi tuyến — ETS không công bố bảng chính thức) `[THAY THẾ]` + ETS Mapping (tới C1, không có C2) `[CHÍNH THỨC]` | `tcEst` khớp tuyệt đối bảng Wellington cả 12 mốc, Nghe/Đọc tách riêng (50 câu→L225/R175; L50R30=280 ≠ L30R50=255); rút gọn 30/60→400 = 50/100→400; mốc CEFR ~61 câu/phần→555 (B1), ~81→795 (B2), ~93→~950 (vượt mốc C1 945). CEFR L&R: 120→A1, 225→A2, 550→B1, 785→B2, 945→C1, 990→C1. CEFR S/W: hàm đúng mọi biên (S: 50/90/120/160/180; W: 30/70/120/150/180) | Chạy hàm thật tại mọi biên; đếm điểm gọi trên màn kết quả | Đã đủ (§6.9: Nói đã nối thật 1 điểm gọi `tcSpeakCefrHTML`; Viết hiện CEFR qua `ieltsBandCefr` từ band AI — `cefrOfToeicWriting` 0 điểm gọi trực tiếp là THEO THIẾT KẾ đã ghi chú trong code, không tính là thiếu) |
| DU-TC-12 | Văn hóa công sở | QT-05 (4 track giống nhau: EN 12 / ZH 18 / TP 12) `[TỰ THIẾT KẾ]` | 12 mục (3/chặng × 4 chặng), mỗi chặng đủ Đọc+Nói+Role | Đếm bài văn hóa theo chặng + dạng trong lộ trình | **v284-21 (vừa): chỉ 4 bài Đọc tường minh "Văn hóa công sở" (r126–r129, 1/chặng); Nói 0, Role-play 0, Viết 0 mục văn hóa. ĐÍNH CHÍNH số "12 (3/chặng)" ở báo cáo 04/12: không tái hiện được — bước `c0–c3` là kiểm tra cuối chặng, không phải văn hóa. ĐÍNH CHÍNH (v285-003, 06/12): N-04 là dương tính giả — phân bố thực tế 3/3/3/3 (chặng 0: r126+s8+tc-role-33; chặng 1: r127+s9+tc-role-34; chặng 2: r128+s10+tc-role-35; chặng 3: r129+s11+tc-role-36); probe cũ tìm bước "o36" là nhầm số thứ tự bước với id role (TC_ROLE dài 36, chỉ số 32–35 = tc-role-33…36); trường `stage` 1-based chỉ là metadata, không dùng để xếp vị trí. DU-TC-12 đóng về phân bố** |
| DU-TC-13 | Role-play công sở: 36 tình huống | Khung chuẩn tình huống công sở ngoài `[CHÍNH THỨC]` — **chưa đối chiếu được** | 36 tình huống, đủ trường id/stage/title/setting/you/partner/goal/turns/chunks/tip | Đếm + kiểm shape + đọc mẫu | **CẦN ĐỐI CHIẾU GIÁO TRÌNH** cho phủ chuẩn ngoài (v284-22, nhẹ) |
| DU-TC-14 | Entry test + kiểm tra cuối chặng | Chuẩn nội bộ `[TỰ THIẾT KẾ]` | `TC_ENTRY_QS` 12 câu (4 kỹ năng); `TC_CHECK` 4 bài × 10 câu (450/600/750/900); cổng 80% chỉ nhắc nhẹ | Đếm câu entry/check; kiểm cổng | Đã đủ (04/12) |
| DU-TC-15 | Phát âm: 44 âm + chẩn đoán | Hệ 44 âm tiếng Anh `[CHÍNH THỨC]` | `TC_PRON` 12 bài học; 44 âm riêng biệt gồm /tʃ/; `PRON_DIAG_SETS.tc` 20 mẫu | Đếm âm + mẫu chẩn đoán | Đã đủ (04/12; đính chính: `message` là /dʒ/, không phải /tʃ/) |

---

## §E. ĐỦ — TP / TOPIK

Số hiện có (v283, 05/12/2026): 324 bộ / 4.843 thẻ từ vựng; ngữ pháp 305 mục / 1.830 quiz /
606 ví dụ; Nghe luyện 74; Đọc luyện 84; Nói 20; Role-play 36; lộ trình `TP_STAGES`
8 chặng, 880 bước.

| Mã | Hạng mục | Chuẩn nguồn | Ngưỡng / yêu cầu | Cách đo (hàm/dữ liệu thật) | Thiếu đã biết |
|---|---|---|---|---|---|
| DU-TP-01 | Hangul trước (chặng 1) + 51 âm | 51 mục dạy nội bộ theo khung jamo NIKL (19 phụ âm đầu + 21 nguyên âm + 27 받침) [TỰ THIẾT KẾ theo khung NIKL] + QT-07 (RR tiếng Hàn) | **51/51 âm**, đủ trường (k/r/vi/ex/exr/exv/vid/vch); RR đúng (학교=hakgyo, 생각해요=saenggakaeyo); khóa tuần tự (h0 mở, h1/h2 khóa ở trạng thái mới); 11 mục ghép âm tiết + 받침 là nhóm dạy nội bộ (không phải con số khung NIKL) | Đếm âm + trường; chạy hàm khóa; spot-check RR | Đã đủ (04/12) |
| DU-TP-02 | Video riêng từng âm Hangul + seg | Chuẩn nội bộ (mỗi âm 1 video riêng + seg) `[TỰ THIẾT KẾ]` | **51/51 video riêng + seg/chapters** | Đếm video riêng + seg từng âm | **v284-39 (P0, phase sau): 8/51 video riêng** (ㅏ, ㅕ, ㄹ, ㄲ, ㄸ, ㅃ, ㅉ, 받침 ㄹ); 43 âm dùng chung video nhóm; seg/chapters = 0/51 |
| DU-TP-03 | Video nét chữ Hàn + seg | Chuẩn nội bộ (65 âm tiết có video nét chữ + seg) `[TỰ THIẾT KẾ]` | **65/65 có video + seg**; sơ đồ nét tự vẽ đủ 65 mục | Đếm video + seg từng âm tiết | **v284-40 (P0, phase sau): 45/65 có video**; 20 thiếu: 어 학 국 말 집 박 밖 눈 꽃 물 달 밤 봄 잎 방 강 값 읽 삶 읊; seg: 30/45 có {id,start,end}, 15/45 không seg |
| DU-TP-04 | Biến âm Sandhi 7 bài | NIKL (연음/비음화/경음화/유음화/격음화/구개음화/ㅎ 탈락) `[CHÍNH THỨC]` | 7/7 bài, mỗi bài 3 ví dụ + quiz; RR đúng QT-07 | Đếm bài + ví dụ; kiểm RR từng bài | Đã đủ (04/12) |
| DU-TP-05 | Từ vựng: 324 bộ + số đếm 2 hệ | Danh sách TOPIK nội bộ + NIKL `[CHÍNH THỨC]` | 324 bộ / 4.843 thẻ; thuần Hàn 하나–아흔 đủ 18/18; Hán-Hàn 일–만 + 영/공 đủ 15/15; 53/53 từ lõi | Đếm bộ/thẻ; quét số đếm 2 hệ | Đã đủ (04/12) |
| DU-TP-06 | Từ vựng: số thứ tự | NIKL `[CHÍNH THỨC]` | Thẻ riêng: 첫째–열째 (10 thẻ 째) + 첫 번째–세 번째 (3 thẻ 번째) | Quét headword số thứ tự | v284-25 (nhẹ): chỉ có 첫째/둘째; **thiếu 8 thẻ 째 (셋째–열째) + 3 thẻ 번째** (mẫu câu đã dạy ở g223 nên đây là thiếu THẺ, không thiếu MỤC DẠY) |
| DU-TP-07 | Ngữ pháp: phủ Lenguia 300 | LENGUIA `[THAY THẾ]` (283/300 trong phạm vi web; 17 mục ngoài phạm vi) | **283/283 điểm trong phạm vi** có mục tương ứng (Lenguia là nguồn thay thế theo QT-26, không phải danh sách chính thức của NIIED); mục nào chưa đủ sâu ghi "cần đối chiếu giáo trình" | Khớp máy 305 mục với 300 điểm + soi tay mục chưa khớp | **v284-26 ĐÍNH CHÍNH — KHÔNG PHẢI THIẾU:** pos44 "Position of Question Words (in-situ)" ĐÃ CÓ mục riêng "Vị trí từ hỏi trong câu (đứng tại chỗ)" tại content-new.js:152161 (đủ explain + 6 quiz) — census bỏ sót vì tìm keyword "từ để hỏi" thay vì "từ hỏi". **v284-27 (nhẹ): 9 mục "partial" (pos60, 100, 152, 168, 188, 206, 236, 274, 275) đã có mục chuyên biệt nhưng độ sâu chưa đối chiếu được — CẦN ĐỐI CHIẾU GIÁO TRÌNH** |
| DU-TP-08 | Ngữ pháp: 19 mục từng sai (v256) còn đúng | NIKL `[CHÍNH THỨC]` | 19/19 nội dung sửa còn nguyên (kiểm theo NỘI DUNG đáp án, không theo chỉ số `a` — runtime `a` xoay lúc nạp) | Chạy `verify_fixes.js` | Đã đủ (32 PASS / 1 FAIL — 1 FAIL là check cũ đòi 4 ví dụ sandhi5 trong khi thực tế 3; check lỗi, không phải thiếu nội dung) |
| DU-TP-09 | Nghe luyện + Đọc luyện | Đề thật TOPIK I/II `[CHÍNH THỨC]` | Nghe 74 mục (byPart 6/19/27/22), part 4 min 406 chữ, 0 mục <400; Đọc 84 mục (byPart 19/18/47), part 3 min 200 chữ, 0 mục <200 | Đếm mục theo part + độ dài tối thiểu | Đã đủ (04/12) |
| DU-TP-10 | Đọc biểu đồ (kho luyện) | Đề thật TOPIK II (câu hỏi theo bảng/biểu đồ) `[CHÍNH THỨC]` | 4 bài "Đọc biểu đồ" trình bày số liệu bằng **bảng thật** (như mock II Q12) | Đọc toàn văn 4 đoạn; kiểm ký tự 표 / bảng | v284-28 (nhẹ): cả 4 trình bày số liệu BẰNG VĂN XUÔI, chỉ 1/4 chứa ký tự 표; không có bảng thật |
| DU-TP-11 | Viết luyện + quy ước đếm chữ | NIIED — quy ước đếm chữ 원고지: tính CẢ khoảng trắng `[CHÍNH THỨC]` | "không tính khoảng trắng" = 0 lần toàn cây; 7/7 luận TP_WRITE trong khung 600–700 + văn viết -다; mẫu 53: 3/3 bài đúng 273 chữ (khung 200–300) | Đếm chuỗi quy ước; đếm chữ từng mẫu (tính cả khoảng trắng) | Đã đủ phần quy ước + khối luyện (§6.5). **Còn mẫu luận mock PBT 54 → v284-31 (§6.5 ĐÓNG MỘT PHẦN): model 935 ký tự thô / ~907–908 chữ Hàn, vượt khung 600–700 ~200 chữ** |
| DU-TP-12 | Thi thử PBT I/II đúng dạng + số câu đề thật | NIKL/NIED (đề thật TOPIK I/II PBT) `[CHÍNH THỨC]` | TOPIK I 30+40=70; TOPIK II 50+50+4=104; Đọc I Q1–15 đúng khối đề thật Q31–45; Nghe II đủ khối (tranh/nối tiếp/hành động/nội dung đúng/ý chính nam + 15 script × 2 câu); Đọc II đủ khối + Q12 là bảng số liệu thật (tổng 100% cả 2 năm); nhãn "104" thống nhất, "106" = 0 | Đếm câu/khối từng mock; đọc script/passage mẫu | Đã đủ (v272); v284-29 (nhẹ): TP_MOCK_L Q25–26 Jeju vẫn là hội thoại (đề thật là thông báo/độc thoại); v284-05b (nhẹ): Nghe II Q3 vẫn là tranh thời tiết, 0 câu biểu đồ |
| DU-TP-13 | Thi thử IBT I/II | NIIED (kỳ IBT lần 5, 22/02/2025) `[CHÍNH THỨC]` — **ghi rõ: chưa đối chiếu trực tiếp topik.go.kr; format dựa trên nguồn thứ cấp hội tụ dẫn NIIED** | IBT I 26+26/70'/400; IBT II 30+30+3/125'/600; thứ tự Nghe→Đọc→Viết; Viết II = 51+53+54 (bỏ 52); 0 script/passage trùng PBT; mẫu 53 = 273 chữ, 54 = 490 chữ (đếm cả khoảng trắng) | Đếm câu/nhiệm vụ IBT; kiểm trùng IBT↔PBT; đếm chữ mẫu | Đã đủ (v278); caveat xem DU-TP-16 |
| DU-TP-14 | Ngưỡng cấp PBT + IBT + nhãn mốc đạt được | NIIED `[CHÍNH THỨC]` | PBT I: cấp 1 80–139 / cấp 2 140–200; II: cấp 3 ≥120, 4 ≥150, 5 ≥190, 6 ≥230 (/300); IBT I: 121/236, IBT II: 191/291/361/431; nhãn hiển thị đúng mốc đạt được | Chạy hàm thật `tpEst`, `tpEst2`, `tpLevelMin`, `tpEstIBT1/2` tại mọi biên; đọc intro IBT | **ĐÃ QUYẾT D3 (06/12/2026, v285-066) — ĐÓNG: giữ nguyên hàm tpEstIBT1/2 + nhãn mốc đạt được; không sửa hàm để ngưỡng đạt được.** NIIED không công bố điểm từng câu IBT (chấm theo IRT, không có công thức công khai); ngưỡng biên không xuất hiện là hệ quả của công thức ước lượng trọng số đều nội bộ, không phải lỗi thang NIIED (IBT1 đạt được 123/231/238, không ra 121/235/236; IBT2 đạt được 193/293/366, không ra 191/291/361/431). Intro IBT đã ghi rõ mốc đạt được + ngưỡng chính thức + câu "NIIED không công bố điểm từng câu IBT; điểm hiển thị là ước lượng trọng số đều nội bộ." Nhãn HSK6 đã sửa xong (không thuộc TP) |
| DU-TP-15 | TP_CHECK (kiểm tra cuối chặng) | Chuẩn nội bộ (4 lựa chọn/câu; KHÔNG ước lượng cấp — quyết có chủ ý v283 theo QT-28 vì quy % ra /300 hay /600 là bịa) `[TỰ THIẾT KẾ]` | **248/248 câu × 4 lựa chọn**, a hợp lệ, lựa chọn không trùng, why không rỗng; 8 chặng 30/30/30/30/30/36/30/32 câu | Đếm câu/lựa chọn/why từng chặng | Đã đủ hình thức (§6.10). **v284-30 ĐÍNH CHÍNH — KHÔNG PHẢI THIẾU:** phân bố `a` 197/248 ở A (79%) trong dữ liệu thô KHÔNG tới người học — `tpQuizBlockHTML` tại index.html:33467 ĐÃ xáo vị trí đáp án bằng `gameShuffle` khi render (đo 200 lượt × 248 câu ≈ 25% mỗi vị trí) |
| DU-TP-16 | E4/E6 + caveat thứ tự phần IBT II | Đề thật TOPIK II + NIIED `[CHÍNH THỨC]` | IBT1_R #24: dấu (㉠)–(㉣) chỉ ở câu hỏi điền; Nghe II Q3 là câu biểu đồ (bản tin kèm số liệu); màn IBT II ghi rõ tranh cãi nguồn thứ tự phần (topiklab L→W→R vs NIIED L→R→W) + nhắc IIG | Đọc passage + câu hỏi từng mục; grep "IIG" | **v284-05 (nhẹ):** (a) IBT1_R #24 vẫn có dấu (㉠)–(㉣) trong passage nhưng hỏi mục đích bài — dấu thừa gây nhiễu nhẹ, không sai đáp án; (b) Nghe II Q3 vẫn tranh, 0 câu biểu đồ cả PBT lẫn IBT; (c) intro IBT II ghi thứ tự Nghe→Đọc→Viết như sự thật, không nhắc tranh cãi nguồn, 0 lần nhắc "IIG" |
| DU-TP-17 | Nói / Nhập vai | Đề thật TOPIK (Nói thi thử 6 nhiệm vụ) `[CHÍNH THỨC]` | `TP_SPEAK` 20 bài, `TP_SPEAK_MOCK` 6 nhiệm vụ, `TP_ROLE` 36 kịch bản / 216 lượt; nút "Bỏ qua đọc to" tầng code đã có (kiểm live chưa làm) | Đếm bài/nhiệm vụ/lượt; kiểm nút bỏ qua | Đã đủ tầng code (04/12) |
| DU-TP-18 | Văn hóa: 12 mục, 3/chặng ở chặng 4–7 | QT-20, quyết Bùi 02/12 `[TỰ THIẾT KẾ]` | 12/12 đúng vị trí: chặng 4 r80@100, s16@101, o32@102; chặng 5 r81@111, s17@112, o33@113; chặng 6 r82@160, s18@161, o34@162; chặng 7 r83@150, s19@151, o35@152; chặng 0–3: 0 mục | Đếm vị trí bộ ba Đọc→Nói→Role trước kN từng chặng | Đã đủ (v275) |
| DU-TP-19 | CEFR mapping TOPIK | NIIED — bảng TOPIK↔CEFR 12/2023 `[CHÍNH THỨC]` | `cefrOfTopik` chạy đúng: 1→A1, 2→A2, 3→B1, 4→B2, 5→C1, 6→C2 | Chạy hàm thật tại mọi cấp | Đã đủ (04/12) |
| DU-TP-20 | **Từ vựng đủ theo khung NIKL 10.635 từ (nikl2003.xls, vintage 2003 — xem NG-13)** | NIKL 2003 `[CHÍNH THỨC]` (danh sách 2003, đã 23 năm — ghi rõ vintage; cần xem xét lại khi có bản mới) | Đủ 10.635 từ theo cấp (A 1.000 + B 2.500 + C 7.135, theo nikl2003.xls); đo 19/12 trên live v307: hạng A chỉ 56,3% (thiếu 391 từ, trong đó 생각/생활/시작/음식/하다/되다/것…), B thiếu ~1.389, C thiếu ~2.192; từ mới cấp 3/4 chỉ 18% khung | Đối chiếu kho TP với nikl2003.xls theo cấp + đếm lại runtime | Thiếu A 391, B ~1.389, C ~2.192 (đo 19/12); bổ sung Đợt A(2) |

---

## §F. MA TRẬN TÍNH NĂNG × TRACK (QT-05) — CẮT NGANG

Số đo từ runtime v283, 05/12/2026. Track nào thiếu khả năng track khác có là CHỖ THIẾU.

| Tính năng | EN | ZH | TC | TP | Chỗ lệch còn lại? |
|---|---|---|---|---|---|
| Từ vựng (bộ/thẻ) | 422 / 8.579 | 441 / 9.646 | 381 / 5.702 | 324 / 4.843 | Không (quy mô khác theo hệ thi là hợp lý) |
| Thẻ từ đủ use+err | 2.463 (28,7%) | 5.010 (51,9%) | 1.652 (29,0%) | 300 (6,2%) | **LỆCH — làm SAU 86 sách** (tổng 9.425/28.770 = 32,8%; 04/12: 32,6%). ZH còn 1 thẻ use-only 背水一战 (v284-41, §K.2) |
| Ngữ pháp (mục) | 161 | 428 | 40 | 305 | Không |
| Nghe (bộ) | 256 + 156 listeningPlus | 125 | 160 | 74 | Không |
| Nói (bài) | 163 | 68 | 12 | 20 | Ghi nhận: TC chỉ 12 bài — nhưng TOEIC Speaking thi thật chỉ có 11 nhiệm vụ, nên 12 bài phủ đủ dạng; không kết luận là thiếu |
| Đọc (bài) | 186 | 97 | 130 | 84 | Không |
| Viết (bài) | 158 + 86 drills | 77 | 28 | 14 đề | Không |
| Thi thử (mock) | Đọc AC 4 mốc × 3 bài + GT 4 mốc × 3 bài; Nghe 40 câu/mốc | Nghe mock-only 58 đoạn; Đọc 42 bài; Viết 36 mục | Nghe 100 + Đọc 100 (bài 200 câu); 3 bài rút gọn 120 câu | TOPIK I 70; II 104 (50+50+4); IBT I 52, IBT II 63 | Không |
| SRS 1-3-7-14-30 + tốt nghiệp 2 lần cách quãng | ✓ | ✓ | ✓ | ✓ | Không |
| Sổ lỗi sai | ✓ (khách mới 0, known:true; seed 2) | ✓ (seed 1) | ✓ (seed 3) | ✓ (seed 2) | Không |
| Role-play | 86 | 39 | 36 | 36 | Không |
| Văn hóa (Đọc+Nói+Role) | 12 (3/band × 4 band) | 15 bước Đọc+Nói (S1:0, S2:3, S3:3, S4:6, S5:3, S6:0 — xem DU-ZH-11: phán quyết 05/12 chặng 1 + chặng 6 ĐÃ CÓ) | 4 mục tường minh (1/chặng) | 12 (3/chặng × chặng 4–7) | **LỆCH: văn hóa TC chỉ 4 mục (DU-TC-12, v284-21)** |
| Chat AI (trò chuyện) | ✓ VIP | ✓ VIP | ✓ VIP | ✓ VIP | Không (tầng code; kiểm live xem §H) |
| AI chấm Viết 4 tiêu chí | ✓ skill | ✓ skill | ✓ skill | ✓ skill | Không (`aiMode:"skill"` 4, `"none"` 0) |
| AI chấm Nói (thi thử) | ✓ VIP (mock) | ✓ VIP (HSKK) | ✓ VIP (mock) | ✓ VIP (mock) | Không (tầng code; kiểm live xem §H) |
| Chẩn đoán phát âm | 12 mẫu | 12 mẫu | 20 mẫu | 25 mẫu | Không |
| "Âm yếu của tôi" | ✓ | ✓ | ✓ | ✓ | Không |
| Phát âm: âm + video riêng + seg | 44 âm, 44 video riêng | 62 âm, 13 video, 62 seg | 44 âm, 44 video riêng, 0 seg | 51 âm, 51 có vid, 19 video, **0 seg; chỉ 8/51 video riêng thật** | **LỆCH: TP Hangul 8/51 video riêng, 0 seg (DU-TP-02, P0 phase sau)** |
| Viết chữ | N/A (chữ Latin) | ✓ 2.115 chữ (thiếu 〇 + 姻) | N/A (chữ Latin) | **45/65 video** (thiếu đúng 20 cũ) | **LỆCH: TP 45/65 (DU-TP-03, P0 phase sau)** |
| Game (G71 buildRounds) | ✓ 0 mơ hồ/3.000 | ✓ 0 mơ hồ | ✓ 0 mơ hồ | ✓ 0 mơ hồ | Không |
| Video học (VIDEO_NEW) | 93 tổng (65 dạy + 28 giải trí; 1 chết cần thay: en-e1) | — | — | — | Xem DU-C-09 |
| Entry test 4 kỹ năng | ✓ | ✓ | ✓ | ✓ | Không |
| Writing Builder | ✓ | ✓ 6 bước | ✓ 3 bước (khung EN) | ✓ 6 bước (luận TOPIK II) | Không |
| Cổng 80% | Nhắc nhẹ, không khóa | Nhắc nhẹ, không khóa | Gợi ý | Gợi ý | Không (thống nhất theo quyết v274) |
| Kiểm tra cuối chặng | ✓ 13 band | ✓ 6 chặng | ✓ 4 chặng (TC_CHECK 10 câu/chặng) | ✓ 8 chặng (TP_CHECK 30/30/30/30/30/36/30/32) | Không |
| Nhãn "giọng máy" (Nghe TTS) | ✓ | ✓ | ✓ | ✓ | Không |
| CEFR mapping chạy thật | IELTS band | HSK→CEFR | `cefrOfToeic` L&R; Speaking đã nối; Writing qua `ieltsBandCefr` | `cefrOfTopik` | Không còn lệch |
| Từ vựng số đếm | Có đủ (bộ "Số đếm bổ sung" 20 thẻ) | Có (theo chữ Hán) | Có đủ (3 bộ × 57 thẻ) | Có đủ 2 hệ (thuần Hàn + Hán-Hàn) | Không còn lệch; sót nhỏ: EN thiếu `million`/`twenty-first`, TP thiếu số thứ tự 3+ |
| Menu bên | ✓ đúng thứ tự Bùi chốt 27/11 (9 mục) | | | | Không |

**Các ô CHỖ THIẾU theo QT-05 còn lại:** (1) viết chữ TP 45/65; (2) Hangul 8/51 video
riêng + 0 seg; (3) văn hóa TC chỉ 4 mục; (4) thẻ use/err TP 6,2% / EN 28,7% (sau sách).

---

## §G. ĐÚNG — TIÊU CHÍ ĐÚNG TỪNG LOẠI NỘI DUNG + QUY TẮC ĐÓNG

### G.1. Tiêu chí đúng từng loại nội dung (mã DG-…)

Mỗi tiêu chí là một check đối chiếu với nguồn/text — không phải đếm số lượng.
**Pin nào không FAIL khi đột biến thì ghi rõ là pin-đếm, không tính vào bằng chứng "đúng"**
(xem G.2).

| Mã | Tiêu chí đúng | Áp cho | Cách kiểm (mẫu tốt đã có) |
|---|---|---|---|
| DG-01 | **Đáp án duy nhất** — thông tin dẫn tới đáp án đúng chỉ có ở đúng 1 đoạn / 1 vị trí trong bài; không có 2 đáp án đều đúng | Mọi quiz trắc nghiệm (Đọc/Nghe/Ngữ pháp/TP_CHECK) | Đọc text thật từng câu; kiểm đáp án đúng duy nhất bằng nội dung, không bằng chỉ số `a`. Lỗi thật đã bắt: MINFO đáp án không duy nhất (thông tin có ở cả đoạn E và H, v282); TP q13 có 2 đáp án đúng (`읽게 해요` và `읽혀요` đều là sai khiến, v283) |
| DG-02 | **Why trích dẫn nguyên văn có trong bài** — trích dẫn dài nhất trong `why` phải có nguyên văn trong text bài | Mọi quiz có `why` | Check WHY36 trong `test_v213_data.js`: trích dẫn dài nhất phải có nguyên văn trong bài. Pin chỉ kiểm "why không rỗng" là KHÔNG ĐỦ |
| DG-03 | **Số học trong thoại khớp nhau** — mọi phép tính/số tiền/số lượng trong đoạn hội thoại/bài đọc phải khớp nhau | Nghe/Đọc có số liệu (đặc biệt ZH luyện Nghe) | Đọc text thật; tính lại từng phép tính. Lỗi thật đã bắt: 3,5×2=7 nhưng thoại ghi 10 đồng (v283) |
| DG-04 | **Pinyin đủ âm tiết so với chữ Hán** — số âm tiết pinyin = số chữ Hán; 一/不 trong pinyin viết **THANH GỐC** theo GB/T 16159-2012 §6.5.2 (quy tắc chung); khi dạy phát âm mới nói biến điệu trong lời nói (yí/yì, bú/bù); trong tài liệu dạy học được phép viết theo biến điệu (vd đề mẫu HSK1 viết yìxiē) | Mọi nội dung ZH có pinyin | Đếm âm tiết pinyin vs chữ Hán từng câu. Lỗi thật đã bắt: 14 mục pinyin 一 viết biến điệu, `shuìjiào` viết liền ×3, 3 dòng pinyin thừa âm tiết (v283) |
| DG-05 | **Distractor sai rõ theo why** — mỗi phương án sai phải sai rõ ràng theo đúng lý do `why` nêu (không có phương án "cũng đúng một nửa") | Mọi quiz trắc nghiệm | Đọc từng distractor + why; kiểm distractor sai rõ. Lỗi thật đã bắt: idx 120 v256 nhiễu "cá chép hóa rồng" gây nhập nhằng (đã sửa) |
| DG-06 | **IPA / phiên âm đúng chuẩn** — IPA tiếng Anh đúng RP; RR tiếng Hàn đúng NIKL (QT-07: âm căng KHÔNG ghi khi ghép hình vị; 학교 = "hakgyo", [학꾜] chỉ là cách đọc); pinyin đúng GB/T 16159-2012 | Mọi thẻ từ / bài phát âm / game | Đối chiếu từng IPA/RR/pinyin với chuẩn; spot-check RR 21/21 đúng (TP); kiểm `message` là /dʒ/ không phải /tʃ/ |
| DG-07 | **Số liệu trên màn hình khớp dữ liệu thật** — mọi con số/nhãn/khẳng định hiển thị (số thẻ, số câu, nhãn cấp, nhãn độ dài, nhãn "khoảng 600 chữ") khớp đúng dữ liệu runtime | Mọi màn hình + nhãn | Chạy hàm thật + đếm runtime, không tin tóm tắt. Lỗi thật đã bắt: nhãn "2.115 chữ" lệch 2 (nay 2.117); nhãn "Bài mẫu (khoảng 600 chữ)" cho mẫu 907–935 chữ (DU-TP-11); nhãn "Đỗ (≥180/300)" trong khi tổng hiển thị chỉ /200 (đã sửa); file chuẩn HSK thủng lỗ 美国 (xem DU-ZH-02) |
| DG-08 | **Không trùng nội dung** — không trùng id/title/câu hỏi giữa luyện và mock, giữa các bộ | Mọi kho + mock | Check trùng title trong `test_expand17_hsk.js` (ma trận đếm + **0 trùng id/title/q**) — chính check này bắt 1 lỗi thật v283 (2 tiêu đề Nghe mới trùng mục cũ). Mock Đọc ZH 0/42 id luyện; mock Viết 0/36 prompt luyện; IBT 0 trùng PBT |
| DG-09 | **Dạng bài đúng đề thật** — từng khối câu hỏi đúng dạng đề thật (không sai dạng, không thiếu khối) | Thi thử 4 track | Đối chiếu dạng từng khối với đề thật (TOPIK II 104 nhiệm vụ; HSK từng phần; IELTS 13 dạng; TOEIC từng part). Lỗi thật đã bắt: TP_MOCK2_L sai dạng toàn bộ 0/50 script dùng chung (v272, đã sửa); TP_MOCK2_R thiếu nhiều khối (v272, đã sửa) |
| DG-10 | **Công thức quy đổi điểm/band chạy đúng** — mọi hàm quy đổi (rawToBand, tcEst, zhMockScaled, tpEst/tpEstIBT1/2, cefrOf*) chạy đúng mọi biên, đơn điệu, khớp bảng công bố | Mọi màn kết quả thi thử | Chạy hàm thật tại mọi biên (0, biên cấp, max). Lỗi thật đã bắt: `tcEst` lệch tới +175 điểm (v273, đã sửa); Nghe raw 18 → 5.0 thay vì 5.5 (đã sửa); sàn raw 0–1 → 2.0 thay vì 1.0 (v284-11, đã sửa ở v284 — nay raw 0–1 → 1,0 ở cả 3 bảng Nghe/Đọc AC/Đọc GT; sàn GT raw 2–3 → 1,5 theo quyết v291 10/12/2026) |
| DG-11 | **Cổng đúng luật** — cổng 80% chỉ nhắc nhẹ, không khóa; cổng VIP chặn thật phía máy chủ (không VIP → 403 `vip_required`, ẩn danh → 401); cổng minChars chỉ ở thi thử | Cổng 80%, cổng VIP AI, cổng minChars, nút "Bỏ qua đọc to" | Chạy hàm thật với state seed đúng cơ chế (126→false, 127→false, 128→true, 160→true trên 160 bước); đọc code server function; kiểm live xem §H |
| DG-12 | **Không còn text/comment stale mâu thuẫn trạng thái hiện tại** — không còn comment/label cũ (HSK 3.0, "KHÔNG có AI chấm tiếng Trung", chip "Đang mở", "ngắn hơn chuẩn") | Toàn cây index.html + content-new.js + content.js | Grep toàn cây + đọc ngữ cảnh từng hit | v284-04: 2 comment V10 (index.html:30489, :30493) + 1 comment V16 (:30231) + 2 chip "Đang mở" (:8088–8089) + "ngắn hơn chuẩn" 71 lần (content-new.js 60 + content.js 11, toàn bộ trong trường `analysis` của bài mẫu Viết luyện) |
| DG-13 | **Nghĩa Việt không trùng gây nhầm trong kho thô** — kho sạch, không nghĩa trùng (guard game chỉ là chặn ở runtime, không thay cho dọn kho) | Kho từ 4 track | Đếm nhóm nghĩa trùng (thô + chuẩn hóa); chạy `G71.buildRounds(3000,3)` kiểm 0 mơ hồ | v284-01 (L14): EN 243 nhóm / 506 thẻ; ZH 266/554; TC 431/945; TP 212/439. Guard game đã chặn: 0 lựa chọn mơ hồ / 3.000 vòng / track |
| DG-14 | **AI chấm sâu chỉ VIP, chặn thật phía máy chủ** — 7 mode (chat, explain, fix, writing, speaking, grammar, roadmap) đều 403 `vip_required` khi không VIP, 401 khi ẩn danh; không gọi Gemini khi bị chặn | Server function `ai-tutor` + 8 đường vào UI | Đọc code server function từ đĩa (không JWT → 401, không VIP → 403 đủ 7 mode); kiểm live 3 tài khoản xem §H | Tầng code đã đóng (`chatGateState` đúng 4/4 tổ hợp); kiểm live chưa làm |
| DG-15 | **Dạy bằng tiếng Việt, viết cho người Việt học cực tốt** — tiếng Việt đơn giản, một màn một việc, một thông tin một lần, ví dụ trước – quy tắc sau, ví dụ đời thật sinh động, không rườm rà | QT-04, QT-23 | Đọc text thật từng mục mới; câu hỏi thi bằng tiếng Anh | — |
| DG-16 | **Thứ tự trong từng bài: lý thuyết → thực hành → kiểm tra** | QT-21 | Đọc thứ tự mục trong từng bài | — |
| DG-17 | **Nội dung TỰ SOẠN 100%** — không sao chép đề thi thật, không đưa nguyên văn bài tập/đề thi thật/transcript/bài mẫu lên web công khai; ví dụ + bài tập soạn mới theo đúng dạng sách | QT-15, luật bản quyền | Đọc text thật; kiểm trùng nguyên văn với nguồn (cửa sổ 10 từ cho Đọc GT) | — |
| DG-18 | **Một thông tin chỉ ở một chỗ; điều hướng duy nhất là thanh bên; nghĩa/câu hỏi trong game nằm ở chỗ nhân vật/vật chính** | Quyết Bùi 03/11 + 27/11 | Trải nghiệm thật (QT-29): đi bằng đường người học, khách + VIP, 360px + máy tính | — |
| DG-19 | **Game có thắng/thua/mất mạng (khu game); phần học KHÔNG có cơ chế gây áp lực** (không tim, không đếm ngược, không bảng xếp hạng trong bài học). "Áp lực" = mất tiến trình học thật (XP, SRS, streak); game thua chỉ mất trạng thái trong một phiên chơi lại được ("thua ải giữ cấp/vàng/từ" là không mất tiến trình). | Quyết Bùi 03–04/11 | Trải nghiệm thật khu game + khu học | — |
| DG-20 | **Cách viết nội dung bắt buộc: CỰC LOGIC, CỰC DỄ HIỂU** — thứ tự đúng (ví dụ trước — quy tắc sau), một màn một việc, một thông tin một lần, không trùng lặp/lan man; tiếng Việt đơn giản, câu ngắn, không thuật ngữ khó hiểu (có thì giải thích ngay bằng lời thường), ví dụ đời thật sinh động | Quyết Linh 13:10 19/12 | Đọc text thật từng mục bắt buộc; đối chiếu từng câu chữ với tiêu chí (không đếm số lượng) | Đợt soát 19/12: 401 mục chưa logic/chưa dễ hiểu (§8 báo cáo soát); sửa Đợt C |
| DG-21 | **Hành vi runtime đúng chuẩn thi** — giọng mẫu TTS đúng chuẩn mục tiêu của track (Mỹ cho EN/TC — quyết Linh 13:28 19/12); script Nghe Part 2 TOEIC không đọc đáp án đúng; Part 1 TOEIC đọc đủ 4 mô tả bằng tiếng Anh; câu hỏi thi thử viết bằng tiếng Anh (không hỏi bằng tiếng Việt) | ETS TOEIC Handbook; quyết Linh 13:28 19/12 | Chạy hàm thật + đọc script từng mục (sweep P0-3: L1/L2); kiểm `u.lang` từng track | Đợt soát 19/12: script P2 đọc đáp án (33/40 mục TC_LISTEN rò rỉ), P1 chỉ 1/4 mô tả + hỏi tiếng Việt (46 mục), mock P3/P4/P7 hỏi tiếng Việt (123 câu), giọng mẫu en-GB cho track chuẩn Mỹ |

### G.2. Quy tắc test đột biến tối thiểu (bắt buộc cho pin-nội-dung)

1. **Pin-nội-dung** của một mục chỉ được tính là pin-nội-dung nếu nó **FAIL khi**:
   (a) đảo đáp án đúng thành đáp án sai; (b) đổi 1 con số trong thoại/bài đọc;
   (c) thêm 1 âm tiết pinyin (ZH) / đổi 1 chữ cái phiên âm (EN/TP).
2. Pin nào không FAIL khi đột biến thì ghi rõ là **pin-đếm** (số lượng, md5, cache),
   không tính vào bằng chứng "đúng".
3. **Tách pin làm hai loại, không gộp:** pin-đếm và pin-nội-dung. Mỗi mục nội dung mới
   phải có ít nhất một check pin-nội-dung đối chiếu với nguồn/text (DG-01…DG-13).
4. Mẫu tốt nhân rộng: check WHY36 (`test_v213_data.js`) và check trùng title
   (`test_expand17_hsk.js`). Không nhân rộng mẫu "why không rỗng / a trong khoảng /
   đáp án file = đáp án runtime" (tautology — v283: check cuối `test_v283_v13_read.js`
   so đáp án với chính nó trong file).
5. **Chi phí pin-lag:** mỗi bản chỉ cập nhật pin-đếm khi số đếm thật đổi (md5/cache);
   không sửa pin-nội-dung chỉ để cho PASS. Baseline FAIL "có sẵn" phải so theo từng
   file, tổng số FAIL không nói lên gì.

### G.3. Quy tắc đóng duy nhất (áp cho mọi mục DU-… và DG-…)

Một mục chỉ được ghi **"ĐÃ ĐÓNG"** khi đủ **3 bằng chứng trên cùng một md5 nháp**:
(1) ô tương ứng trong bảng kiểm này đã cập nhật số mới; (2) pin-nội-dung của mục đó
PASS **và** FAIL khi đột biến (G.2); (3) verifier độc lập (QT-31) đọc text thật toàn bộ
nội dung của mục đó và PASS. Thiếu 1 trong 3 thì chỉ ghi **"ĐÃ SỬA — CHỜ VERIFY"**,
không ghi "ĐÃ ĐÓNG".

### G.4. Quy tắc mở lại + đính chính

- Mục đã đóng chỉ được mở lại khi (a) phát hiện lỗi nội dung thật mới, hoặc (b) định
  nghĩa đếm/lưới thay đổi — ghi rõ lý do + ngày vào đúng ô kiểm kê, không mở lặng lẽ
  bằng một câu trong báo cáo đợt sau.
- Trường hợp tiền đề đo sai thì ghi **"ĐÍNH CHÍNH — KHÔNG PHẢI LỖI"** và khóa lại,
  không để thành mục thiếu ở đợt sau (xem §K.5).
- Verifier không soi hẹp: vòng 2 kiểm lại **toàn bộ nội dung mới của bản**, không chỉ
  chỗ sửa; phạm vi verifier ghi rõ trong báo cáo (số mục đã đọc, số câu đã đọc).
  Verifier vòng 2 hẹp chỉ được dùng để xác nhận sửa lỗi, không làm bằng chứng
  "sẵn sàng đẩy" nếu vòng 1 chưa đọc hết.

### G.5. Tiêu chí chung cả 4 track — chấm điểm, SRS, VIP, khóa, nhảy cóc

| Mã | Tiêu chí | Chuẩn nguồn | Ngưỡng / yêu cầu | Cách đo |
|---|---|---|---|---|
| DG-C-01 | Chấm điểm: mọi bài kiểm tra ra điểm số; Nghe/Đọc /40 → band ước lượng; Nói/Viết chấm 4 tiêu chí chính thức, mô tả Band 5/6/7 bằng tiếng Việt | Format IELTS + quyết Bùi 23/10 | Đủ 4 tiêu chí ở mọi đường chấm Nói/Viết; band ước lượng có nhãn "chỉ để tham khảo" | Chạy hàm chấm từng đường; đọc nhãn |
| DG-C-02 | Mốc 80% là chuẩn NỘI BỘ (không phải chuẩn IELTS); "xong 80% chương" = XONG BÀI, không phải đạt điểm; cổng 80% KHÔNG khóa cứng ở track nào — chỉ nhắc nhẹ | QT-16, quyết Bùi 02/12 | Hàm tính 80% đúng mọi biên; nút kiểm tra cuối chương luôn mở | Chạy hàm tính; kiểm live §H BK-03 |
| DG-C-03 | SRS 1-3-7-14-30 ngày; sai ở ôn đúng ngày → nấc giữ nguyên, hẹn mai; sai ở Sổ lỗi sai → KHÔNG reset về 0; đúng 2 lần liên tiếp cách quãng mới tốt nghiệp | QT-16 + quyết Bùi 28/10 | `RB_INTERVALS [1,3,7,14,30]` đúng cả 4 track; hàm `due` đúng | Chạy hàm SRS từng track |
| DG-C-04 | Viết 3 bước: viết → tự chấm 4 tiêu chí + đối chiếu bài mẫu 2 cột → viết lại bản sửa (lưu cả hai) | Quyết Bùi 23/10 | Đủ 3 bước ở mọi đường Viết; bản sửa lưu cùng bản gốc | Trải nghiệm thật đường Viết |
| DG-C-05 | Khóa tuần tự CHỈ ở phát âm (xong âm trước mới mở âm sau); các phần khác nhảy cóc tự do, bước bỏ qua gom vào "Đã bỏ qua"; kiểm tra cuối chương mở ở mốc 80% số bước + bước tiếp theo làm nổi bật — KHÔNG khóa bấm bước chưa tới | Quyết Bùi 23–24/10 | Khóa phát âm chạy thật đủ 3 trạng thái; không khóa cứng ở đâu khác | Chạy hàm khóa; trải nghiệm thật |
| DG-C-06 | Chấm phát âm: cơ chế chấm thật duy nhất là tầng 1 SR (nghe ra đúng từ hay không); chuẩn đạt 80 (nội bộ, không khóa thẻ); TUYỆT ĐỐI không chấm % từng âm vị như ELSA; TUYỆT ĐỐI không viết chuỗi "Wav2Vec2" vào code/comment | QT-09 | SR đúng/sai theo từ; gương chỉ để nhìn, không % khớp miệng; 0 lần chuỗi cấm trong code | Quét code; kiểm live §H BK-05 |
| DG-C-07 | Thi thử khi AI lỗi: KHÔNG lưu mốc, giữ bài làm để chấm lại khi AI khỏe | Quyết Bùi 28/10 | AI lỗi → báo lỗi rõ + không lưu mốc | Kiểm live §H BK-04 |
| DG-C-08 | Gộp tài khoản khách: CỘNG DỒN XP/tiến trình, không ghi đè làm mất | Quyết Bùi 28/10 | Đăng nhập sau khi học khách → XP/tiến trình cộng dồn | Kiểm bằng tài khoản kiểm thử |

---

## §H. CHỈ BÙI KIỂM — KHÔNG TỰ KẾT LUẬN (8 mục, kế thừa DANH_SACH_THIEU_v284.md §D)

Chỉ kiểm được trên máy thật / tài khoản thật. Không tính vào số thiếu, không tự kết luận
từ jsdom.

| ID | Mục | Cách kiểm | Ai kiểm |
|---|---|---|---|
| v284-BK-01 | Cổng AI F/F2 — khách/thường/VIP thật không gọi được `ai-tutor` | Đăng nhập 3 tài khoản (khách, thường, VIP) trên máy thật; bấm cả 8 đường vào (`callAiTutorChat` ×8: Coach, ppExplain ×2, tutorFloat, chatSendUser, tóm tắt phiên, `msAiSpkBtn`, `specTutorGo`) + 4 đường render (renderChat, role-play, Coach, ppExplain); xác nhận khách → màn đăng nhập, thường → 403 `vip_required`, VIP → gọi được. Tầng code đã đóng (`chatGateState` đúng 4/4 tổ hợp gồm bẫy vip-không-user → guest; server function đọc từ đĩa: không JWT → 401, không VIP → 403 đủ 7 mode — nhưng deploy thật trên Supabase không đối chiếu được từ đĩa) | Bùi trên máy thật (hoặc parent + browser task) |
| v284-BK-02 | M5 — nút "Bỏ qua đọc to" trên máy có mic, từ chối quyền | Máy có mic thật → mở bài Nói TC/TP → từ chối quyền mic → bấm "Bỏ qua đọc to" → xem nút "Xong bài này" có mở thật không; bấm Xong → xem có ghi nhận xong mà không trừ XP không. Tầng code đã có nút (`tcSpeakSkip` :32350, `tpSpeakSkip` :33634; `skippedRead` ×12; cổng Xong thêm `\|\| skippedRead`) | Bùi trên máy thật |
| v284-BK-03 | Cổng 80% trên máy thật | Tài khoản học thật (đã học 79% một chương) → xem nút kiểm tra cuối chương có mở được thật không (chỉ nhắc nhẹ, không khóa). Tầng code: hàm tính đúng (126→false, 127→false, 128→true, 160→true trên 160 bước, cần 128); handler nút mở vô điều kiện | Bùi trên máy thật |
| v284-BK-04 | AI chấm sâu Nói/Viết 4 tiêu chí bằng VIP thật | Tài khoản VIP thật → chấm 1 bài Nói + 1 bài Viết mỗi track → xem band/nhận xét có về không; thử khi AI lỗi → xem có báo lỗi rõ và thi thử không lưu mốc không | Bùi trên máy thật (tài khoản VIP thật) |
| v284-BK-05 | Phát âm: mic thật + gương | Đọc to 1 âm/từ/câu trên máy thật → xem SR có nghe ra đúng từ không; mở gương → xem khẩu hình có hiện không (gương chỉ nhìn, không % khớp miệng) | Bùi trên máy thật |
| v284-BK-06 | Video: khẩu hình + nét vẽ từng video | Xem trực tiếp từng video phát âm (thấy rõ miệng?) và video nét chữ (từng nét theo thứ tự?) — jsdom không xem/nghe được video. Ghi rõ giới hạn: 44 video phát âm EN chỉ kiểm oEmbed 200 ngày 02/12, đợt này chỉ đếm `vid`, chưa kiểm lại; 13 video pinyin ZH + video nét chữ chưa kiểm lại oEmbed đợt này | Bùi trên máy thật |
| v284-BK-07 | Nhãn `tc-e5` "khớp phụ đề thật" | Xem trực tiếp video + đối chiếu transcript từng phút (oEmbed sống + tiêu đề khớp chưa đủ). Nhãn cũ "khớp phụ đề thật" đã 0 lần toàn cây; note mới "Đã kiểm 28/11/2026 (oEmbed + yt-dlp + mô tả kênh)" | Bùi hoặc người kiểm độc lập |
| v284-BK-08 | Live khớp byte sau mỗi lần đẩy | Sau khi đẩy v284, đối chiếu md5 5 file live vs nháp (kể cả file game g71) | Parent/verifier (không phải máy Bùi) |

---

## §I. CHECKLIST AUDIT CỐ ĐỊNH (kế thừa nguyên §I của DANH_SACH_THIEU_v284.md — áp giống nhau mọi lần đo)

Phát hiện ngoài lưới ghi vào mục "ngoài lưới — đề xuất bổ sung", không tính vào kết luận
"xong/chưa" của đợt đó cho tới khi lưới được cập nhật có lý do.

1. **Lưới cố định track × cấp × kỹ năng × loại câu/dạng bài.** Một file kiểm kê duy nhất
   (file này); mỗi ô ghi: chuẩn nguồn (CEFR/HSK/TOEIC-ETS/TOPIK-NIKL/IELTS +
   tên tài liệu + ngày đối chiếu), số lượng mục tiêu, số hiện có, ngày đo, người đo. Chỉ thêm
   ô khi có chuẩn mới, không sửa lặng lẽ trong một đợt đo.
2. **Định nghĩa đếm ghi rõ trước khi đo** (vd `hskPart` tường minh vs suy luận; chuẩn hóa
   trùng nghĩa Việt; đếm chữ Hàn tính cả khoảng trắng; ngưỡng band theo bảng công bố nào).
   Hai worker lệch nhau thì giải quyết bằng định nghĩa đếm, không bằng số tổng.
3. **Đối chiếu chéo TÍNH NĂNG × TRACK (QT-05) mỗi đợt:** cùng tính năng ở cả 4 track;
   track nào thiếu khả năng track khác có là chỗ thiếu (vd viết chữ là năng lực hạng nhất
   của cả hai hệ chữ tượng hình — ZH + TP).
4. **Pin-nội-dung (tách khỏi pin-đếm):** mỗi mục nội dung mới phải có ít nhất một check đối
   chiếu với nguồn/text: đáp án duy nhất (thông tin chỉ có ở đúng 1 đoạn); why trích dẫn
   nguyên văn có trong text; số học trong thoại khớp nhau; pinyin đủ âm tiết so với chữ Hán;
   distractor sai rõ theo why. Mẫu tốt: check WHY36 (`test_v213_data.js` — trích dẫn dài
   nhất phải có nguyên văn trong bài) và check trùng title (`test_expand17_hsk.js`).
5. **Test đột biến tối thiểu cho pin-nội-dung:** pin của một mục chỉ được tính là pin-nội-dung
   nếu nó FAIL khi đảo đáp án đúng thành đáp án sai / đổi 1 con số trong thoại / thêm 1 âm
   tiết pinyin. Pin nào không FAIL khi đột biến thì ghi rõ là pin-đếm, không tính vào bằng
   chứng "đúng".
6. **Quy tắc đóng duy nhất:** một mục chỉ được ghi "ĐÃ ĐÓNG" khi đủ 3 bằng chứng trên cùng
   một md5 nháp: (1) ô tương ứng trong file kiểm kê duy nhất đã cập nhật số mới; (2)
   pin-nội-dung của mục đó PASS **và** FAIL khi đột biến; (3) verifier độc lập (QT-31) đọc
   text thật toàn bộ nội dung của mục đó và PASS. Thiếu 1 trong 3 thì chỉ ghi
   "ĐÃ SỬA — CHỜ VERIFY", không ghi "ĐÃ ĐÓNG".
7. **Verifier không soi hẹp:** vòng 2 kiểm lại **toàn bộ nội dung mới của bản**, không chỉ
   chỗ sửa; phạm vi verifier ghi rõ trong báo cáo (số mục đã đọc, số câu đã đọc). Verifier
   vòng 2 hẹp chỉ được dùng để xác nhận sửa lỗi, không làm bằng chứng "sẵn sàng đẩy" nếu
   vòng 1 chưa đọc hết.
8. **Mở lại phải có lý do ghi vào kiểm kê:** mục đã đóng chỉ được mở lại khi (a) phát hiện
   lỗi nội dung thật mới, hoặc (b) định nghĩa đếm/lưới thay đổi — ghi rõ lý do + ngày vào
   đúng ô kiểm kê. Trường hợp tiền đề đo sai thì ghi "ĐÍNH CHÍNH — KHÔNG PHẢI LỖI" và khóa
   lại, không để thành mục thiếu ở đợt sau.
9. **Kiểm live/máy thật riêng (xem §H) sau mỗi bản** — không tự kết luận từ jsdom.
10. **Suite so theo từng file, không theo tổng.** Sau bulk bump cache/md5 phải chạy lại
    probe mới và kiểm riêng các assert phủ định (bài học v228: bump hàng loạt làm hỏng
    assert phủ định trong probe mới).

**Quy định sửa bảng này (bổ sung, theo lệnh lập bảng):** bảng này chỉ được thêm ô khi có
chuẩn mới + ghi lý do + ngày + người cập nhật vào đúng ô; không sửa lặng lẽ trong một đợt
đo. Mọi thay đổi ngưỡng/số mục tiêu phải ghi vào §N (nhật ký thay đổi). Không xóa ô;
ô nào hết hiệu lực thì ghi "ĐÃ HỦY — lý do + ngày" vào cuối dòng đó.

---

## §J. CÁCH ĐO (phương pháp đo bằng hàm/dữ liệu thật cho từng nhóm mục)

Môi trường đo: `NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules`, chạy tuần tự,
`NODE_OPTIONS="--max-old-space-size=4096"`. Nạp file nháp bằng jsdom như các file
`test_v28*.js` (loader đọc `content-new.js` + `index.html` + `content.js` vào cùng một
`window`, rồi chạy hàm thật của web — không tin tóm tắt, không đếm gộp).

| Nhóm mục | Cách đo chuẩn |
|---|---|
| Từ vựng (phủ danh sách chuẩn) | Khớp máy từng headword trong kho với danh sách chuẩn (Octanove / HSK / Barron's / ETS-IIBC / từ lõi TP 53); đếm distinct `w`; đếm trùng `w` và trùng FULL JSON; đếm thẻ thiếu `use`/`err` |
| Ngữ pháp (phủ điểm chuẩn) | Khớp máy từng mục với danh sách chuẩn (EGP / GF0025-2021 / Lenguia); điểm nào khớp máy không được thì đối chiếu BẰNG TAY từng điểm, không đoán đủ bằng máy; chạy toàn bộ quiz kiểm chỉ số đáp án (0 lỗi chỉ số) |
| Phát âm / chữ cái | Đếm âm + `vid` + `seg` từng âm; chạy hàm khóa tuần tự 3 trạng thái; kiểm video riêng vs video nhóm |
| Viết chữ | Đếm `ZH_STROKES` + `ZH_WRITE_VIDEOS` (ID đúng 11 ký tự); đếm video nét + seg từng âm tiết TP (65 mục) |
| Nghe/Đọc/Viết (số lượng) | Đếm bộ/bài/câu theo (track, cấp, phần, dạng); đếm từ từng đoạn/bài mẫu; đếm chữ Hán/chữ Hàn (cả khoảng trắng cho TOPIK, ký tự Hán cho HSK) |
| Lưới (cấp, phần) HSK | Đếm `hskPart` TƯỜNG MINH (không tính suy luận); số câu từng ô đo bằng `zhHskPartFor` và ghi rõ tường minh vs suy luận |
| Thi thử (format) | Đếm câu từng mock theo part/dạng; chạy đồng hồ thi thử; chạy hàm quy đổi điểm toàn bộ tổ hợp (IELTS 0–40, TOEIC 0–100/phần, TOPIK IBT toàn bộ tổ hợp) |
| Đúng/sai nội dung | Đọc text thật từng mục; hàm tìm chuỗi: trích dẫn trong `why` phải có nguyên văn trong bài; đáp án duy nhất (thông tin chỉ ở 1 đoạn); số học trong thoại tính lại; đếm âm tiết pinyin vs chữ Hán; kiểm `ü` sau j/q/x/y; kiểm biến điệu |
| Video | oEmbed qua curl (200 = sống, 404/403 = chết với người học); kiểm nhãn `verify`; kiểm note nguồn đề; xem trực tiếp từng phút chỉ làm được trên máy thật (§H BK-06) |
| Chấm điểm / SRS / VIP / cổng | Chạy hàm thật (`tcEst`, `cefrOfToeic*`, `tpEstIBT*`, `zhMockScaled`, `RB_INTERVALS`, `chatGateState`); kiểm server function (401/403) bằng đọc code deploy; kiểm live chỉ trên máy thật (§H BK-01…08) |
| Văn hóa | Đếm theo `topic`/`stage` trong lộ trình (định nghĩa đếm cố định ở DU-ZH-11); kiểm đủ 3 dạng cùng chủ đề mỗi chặng |

---


## §K. NGOÀI PHẠM VI ĐỦ/ĐÚNG (ghi rõ, không giấu)

### J.1. 86 sách — giai đoạn CUỐI CÙNG, sau giao diện + QT-30 (QT-15, QT-21, QT-22)

- Bộ 86 sách Bùi gửi 25/10 (A Mất gốc 1–9, B IELTS 0–4.0 10–19, C 4.5–6.0 20–54,
  D 6.0–7.5 55–71, E 7.5+ 72–82, F Khác 83–86; link 21 + 30 hỏng 404, Bùi chốt 26/10
  chấp nhận tài liệu tương tự). **Đã xong cuốn 1–2, DỪNG ở cuốn 2.** Chỉ sang sách sau
  khi đủ/đúng xong hẳn + giao diện xong + QT-30 xong. Không tính vào kết luận đủ/đúng.

### J.2. Thẻ từ đủ sâu use+err — làm SAU 86 sách

- Chuẩn QT-20: mỗi thẻ đủ `use` + `err`. Hiện có (v284, đo lại 05/12/2026 trong
  kiểm từng dòng): EN 2.474/8.590 = 28,8% (thiếu 6.116); ZH 5.010/9.646 = 51,94%
  (thiếu 4.635; chỉ có use: 1 thẻ 背水一战 — `use` là chú thích biến điệu V12, thiếu
  `err`; chỉ có err: 0); TC 1.656/5.706 = 29,0% (thiếu 4.050 — **4.050 thẻ bộ 20–289
  KHÔNG có cả `use` lẫn `err`, không phải "toàn bộ chỉ có `use`" như ghi trước đây** —
  SỬA 05/12 theo kiểm TC, N-10); TP 311/4.854 = 6,4% (thiếu 4.543).
  **Tổng 9.451/28.796 = 32,8%.** (v284-41 — nhẹ, đã biết, SAU SÁCH.)

### J.3. Video + nét chữ — 2 P0, phase riêng SAU giao diện (QT-30)

| Mã | Mục | Số đo (v283, 05/12/2026) | Phase / lý do |
|---|---|---|---|
| v284-34 | 3 video chết vẫn liệt kê, chưa gỡ/gắn cờ | oEmbed 05/12: `MyhDkWM4rR4` (en-e1, Friends S1 P11) → 404; `JAV4EtrvpjI` ("Kinh tế tuần hoàn") → 403; `Es0eoMEYiro` ("Running Man") → 403. **BỔ SUNG 05/12: zh-e1/e8/e9 MỚI CHẾT thêm + en-e1 đã chết; tp-e4, zh-e6 bị YouTube 429 (tạm thời, thử lại sau) — tổng video chết đã biết lên 6**, đều chờ Đợt 1 QT-30 | PHASE SAU (QT-30, sau giao diện) — nặng |
| v284-35 | 17 video verify C chưa kiểm chứng | Cả 17 vẫn nhãn `verify:"C"` (VIDEO_NEW 93: A 7 / B 69 / C 17). Riêng tc-w1 `NgonMfeKsuA` 200, tc-w2 `X87J_MStzYM` 200 (sống) — vẫn nhãn C, chưa kiểm chứng lại nội dung. EN không còn video verify C | PHASE SAU (QT-30) — nhẹ |
| v284-36 | tc-w16 nguồn đề chưa xác minh — không host tới khi xác minh | Video sống (oEmbed 200, id `32kV9YQWvMQ`, "GIẢI ĐỀ TOEIC - CHỮA BÀI TẬP TỪ LOẠI TỔNG HỢP (Part 2)", kênh Yến Ngọc, verify B). Nguồn đề CHƯA xác minh (note chỉ mô tả nội dung, 0 lần nhắc ETS). (tc-w11 đã xác minh: note "(nguồn đề ETS 2022 Test 1 đã xác minh)", verify B — không nằm trong mục này) | PHASE SAU (QT-30) — nhẹ |
| v284-37 | Chữ 姻 thiếu sơ đồ nét + video, CHƯA ghi nhãn | 姻 KHÔNG có trong `ZH_STROKES` (2.115), KHÔNG có video; không có thẻ đứng riêng 姻 trong `zhVocab` (姻 chỉ xuất hiện trong 婚姻/亲戚/婚礼); không nằm trong danh sách 6 chữ đã ghi nhãn | PHASE SAU — nặng (P0) |
| v284-38 | 6 chữ ZH thiếu video nét (之俚忐忑素霾) — đã ghi nhãn | `ZH_WRITE_VIDEOS` 2.109 id, 0 id sai định dạng; thiếu video đúng 6 chữ ĐÃ GHI NHÃN trên web | PHASE SAU — nặng (P0) |
| v284-39 | V20 — video riêng từng âm Hangul: 8/51, 0 seg | 8/51 video riêng (ㅏ, ㅕ, ㄹ, ㄲ, ㄸ, ㅃ, ㅉ, 받침 ㄹ); 51/51 có vid nhưng 43 âm dùng chung video nhóm; seg/chapters = 0/51 | PHASE SAU — nặng (P0) |
| v284-40 | V21 — video nét chữ Hàn: 45/65 | 45/65 có video; 20 thiếu: 어 학 국 말 집 박 밖 눈 꽃 물 달 밤 봄 잎 방 강 값 읽 삶 읊; seg: 30/45 có {id,start,end}, 15/45 không seg | PHASE SAU — nặng (P0) |

### J.4. Trạng thái 13 P1 (§6.3–§6.15, đợt đo 04/12) sau kiểm kê 05/12

| P1 | Nội dung | Trạng thái sau kiểm kê 05/12 |
|---|---|---|
| §6.3 | Số đếm (EN + TC) | **ĐÃ ĐÓNG.** EN bộ "Số đếm bổ sung" 20 thẻ; TC 3 bộ × 57 thẻ. Sót nhỏ ngoài brief → v284-08 (million, twenty-first) |
| §6.4 | Kho ZH: 美国/美国人 + 迟到 nhãn sai | **ĐÃ ĐÓNG.** 美国/美国人 có 2 thẻ (HSK1); 迟到 về HSK3 (2 thẻ) |
| §6.5 | E1 — quy ước đếm chữ TOPIK | **ĐÓNG MỘT PHẦN.** Quy ước + khối luyện đóng ("không tính khoảng trắng" 0/0/0; 53: 3×273; 54: 647/637/624/646). Còn mẫu luận mock PBT 54 → v284-31 (935 ký tự thô / ~907–908 chữ Hàn, vượt khung 600–700 ~200 chữ) |
| §6.6 | Mẫu luận mock HSK6 `zh-mock-w6-01` | **ĐÃ ĐÓNG.** 419 chữ Hán ≥ minChars 400 (04/12: 389) |
| §6.7 | V7 — mỗi dạng Đọc IELTS ≥2 câu/mốc | **ĐÓNG MỘT PHẦN.** Mock đóng (8/8 bộ 13/13 dạng, 40 câu/bộ). Còn kho luyện 4 ô đúng 1 câu → v284-33 |
| §6.8 | V5 + L4 — map MC→MATCH + diagram labelling mock 6,5/7,5+ | **ĐÃ ĐÓNG.** 24 câu map đều MATCH, 0 MC; mock 6.5: 2 nhóm diagram, 7.5+: 1 nhóm (sót nhẹ → v284-12) |
| §6.9 | CEFR Nói/Viết TC | **ĐÃ ĐÓNG.** Nói đã nối thật 1 điểm gọi (`tcSpeakCefrHTML`); Viết hiện CEFR qua `ieltsBandCefr` từ band AI (có ghi rõ cơ sở) |
| §6.10 | TP_CHECK 40/248 câu 3 lựa chọn | **ĐÃ ĐÓNG.** 248/248 câu 4 lựa chọn, why/a/dup sạch. Lệch đáp án A 79% là thiếu MỚI → v284-30, nay ĐÍNH CHÍNH (render đã xáo — xem DU-TP-15) |
| §6.11 | g36/g38/g39 đặt lệch chặng | **ĐÃ ĐÓNG theo kết luận v283** (không phải lỗi, không dời). Không mở lại |
| §6.12 | Văn hóa ZH chặng 4 = 0 | **ĐÃ ĐÓNG** (tiền đề 04/12 sai; chặng 4 nay 6 mục). Trống chặng 1+6 là thiếu còn lại → v284-20, nay ĐÍNH CHÍNH (đã có — xem DU-ZH-11) |
| §6.13 | Ngưỡng biên IBT + nhãn HSK6 | **ĐÓNG (D3, 06/12/2026 — v285-066).** Nhãn HSK6 đã sửa; ngưỡng IBT: giữ nguyên hàm tpEstIBT1/2 + nhãn mốc đạt được, không sửa hàm để ngưỡng đạt được (NIIED không công bố điểm từng câu IBT; chấm theo IRT) |
| §6.14 | L1 — Section 1 giống hệt cả 8 mốc | **ĐÃ ĐÓNG.** S1 phân hóa theo mốc (4.5→138/139, 5.5→140/141, 6.5→142/143, 7.5→144/145), mỗi mốc 10 câu |
| §6.15 | V13 HSK — 11 ô mục tiêu | **ĐÃ ĐÓNG** (ngân hàng luyện: 11/11 đủ số đề thật + tường minh). Ngoài phạm vi §6.15: HSK3-P3/HSK4-P1 thiếu 2 câu → v284-15; mock Nghe 0/58 hskPart → v284-17 |

**Tổng P1: 9 ĐÃ ĐÓNG + 3 ĐÓNG MỘT PHẦN (§6.5, §6.7, §6.13) + 1 ĐÃ ĐÓNG theo kết luận
v283 (§6.11) = 13.**

### J.5. Các đính chính — tiền đề đo sai, khóa lại, không mở lại thành mục thiếu

| # | Nội dung | Phán quyết + bằng chứng |
|---|---|---|
| 1 | §6.11 g36/g38/g39 lệch chặng | Đã đóng theo kết luận v283 — 40/40 `level` == chặng. Tiền đề 02/12 ("g35–g38 cùng đợt v262 ở Chặng 750") là sai |
| 2 | Văn hóa ZH chặng 1+6 = 0 | **ĐÍNH CHÍNH 05/12:** chặng 1 ĐÃ CÓ bộ 3 Trà, chặng 6 ĐÃ CÓ bộ 3 Trường Thành (kiểm chứng grep: s1-cha ×2, s1-qingcha ×1, s6-changcheng ×2). Phán quyết CROSS S1:0/S6:0 là do cách đếm theo mẫu id văn hóa trong `zhStageSeq` bỏ sót. Verifier đợt sau đọc lại `zhStageSeq` để khóa định nghĩa đếm (DU-ZH-11) |
| 3 | Lenguia pos44 thiếu mục riêng | **ĐÍNH CHÍNH 05/12:** mục "Vị trí từ hỏi trong câu (đứng tại chỗ)" ĐÃ CÓ tại content-new.js:152161 (đủ explain + 6 quiz) — census bỏ sót vì tìm keyword "từ để hỏi" thay vì "từ hỏi" (DU-TP-07) |
| 4 | TP_CHECK lệch đáp án 79% về A | **ĐÍNH CHÍNH 05/12:** `tpQuizBlockHTML` (index.html:33467) ĐÃ xáo vị trí đáp án bằng `gameShuffle` khi render (đo 200 lượt × 248 câu ≈ 25% mỗi vị trí) — phân bố `a` trong dữ liệu thô không tới người học (DU-TP-15) |
| 5 | Văn hóa TC "12 (3/chặng)" ở báo cáo 04/12 | **Đính chính: không tái hiện được.** Thực tế chỉ 4 mục tường minh (r126–r129, 1/chặng); bước `c0–c3` là kiểm tra cuối chặng, không phải văn hóa (DU-TC-12) |
| 6 | File gốc Lenguia 300 "đã mất" (04/12) | **Đính chính: file gốc CÒN trên đĩa** (`scratch-audit20261127/lenguia300.json`, 300 mục) — đo đủ 300 điểm được: 282/283 trong phạm vi |
| 7 | "ngắn hơn chuẩn": EN đếm 60, CROSS đếm 71 | Lấy **71 làm số đúng**. 60 = chỉ content-new.js; 11 còn lại trong content.js — phần 04/12 không đếm (DG-12) |
| 8 | Mẫu luận mock 54: 935 chữ (CROSS) vs 907 chữ (04/12) | Cùng một mẫu, chênh do cách đếm (935 = ký tự thô gồm tiền tố Việt; ~907–908 = chữ Hàn; NIIED tính 2 chữ số Ả Rập vào 1 ô nên đếm ô chuẩn thấp hơn vài ký tự nữa). Dù cách nào mẫu vẫn vượt khung 600–700 ~200 chữ — kết luận không đổi |
| 9 | Văn hóa ZH 04/12: "S1:2…S6:5", "S4:0" | Mâu thuẫn với chính file thô `m3.json` của đợt 04/12 ([0,3,3,3,3,0]); phân bố thật đo lại: S1:0, S2:3, S3:3, S4:6, S5:3, S6:0 (tổng 15) — xem DU-ZH-11 |

### J.6. Đã xác nhận KHÔNG PHẢI THIẾU (không sửa, không hỏi lại)

- TC `cefrOfToeicWriting` 0 điểm gọi trực tiếp — theo thiết kế đã ghi chú trong code (AI
  chấm Viết theo thang band 0–9 như IELTS, ETS không công bố bảng band→/200); Viết hiện
  CEFR qua `ieltsBandCefr` từ band AI.
- EN-B1-04 (2nd conditional): mục idx 7 dạy đúng loại 2 (đo tay vì regex máy cũ không bắt
  được chuỗi "loại 1 và 2").
- "Café" trong 16 câu map MATCH: chữ é của từ mượn tiếng Pháp trong nhãn bản đồ, không phải
  câu hỏi tiếng Việt — H1 vẫn 0/1.686.
- 3 thư GT cũ 86/94/77 từ: chỉ dùng luyện, mock lọc mẫu ≥150 từ nên không chọn nhầm.
- Lỗi chính tả của nguồn Octanove (shambles/chauffer/tastebud/minster/porten/flatout): dạng
  chuẩn đã có trên web — phủ thực 1.955/1.955.
- Ngưỡng nội bộ của web: GT raw 0–1 → 1,0; raw 2–3 → 1,5; raw 4–5 → 2,0 (quyết v291 ngày 10/12/2026, thay quyết D1 ngày 06/12/2026; IELTS không có sàn chính thức — mốc 1,5 là ngưỡng nội bộ của web).
- Nghe/Nói/T2 GT dùng chung Academic: đúng kế hoạch v279.
- TC CEFR chỉ tới C1 (ETS chỉ quy đổi TOEIC tới C1); GF 7–9 không phải thiếu.
- TP_CHECK không ước lượng cấp: quyết có chủ ý v283 (QT-28 — quy % ra /300 hay /600 là bịa).
- TP_MOCK3 không phải mock thứ ba — khối bổ sung đã `push.apply` vào TP_MOCK2.
- IBT II bỏ dạng 52 là đúng (theo xác minh v278); mẫu 53/54 IBT đúng 273/490 chữ.
- v256: 19 mục sai đã sửa còn nguyên (verify_fixes.js 32 PASS/1 FAIL — 1 FAIL là check cũ
  đòi 4 ví dụ sandhi5 trong khi thực tế 3; check lỗi, không phải thiếu nội dung).
- idx 120 CHƯA CHẮC v256 đã đóng (nhiễu "cá chép hóa rồng" 0 lần trong toàn bộ TP_GRAMMAR).
- RR QT-07: "hakkyo"/"gukppap" chỉ là cách đọc, viết chuẩn vẫn hakgyo/gukbap — không phải lỗi.
- Comment V17 "AI chấm tiếng Trung đang chờ nâng cấp": 0 lần (đã đóng trong v280–v283).
- N6 phủ loại câu Đọc GT vs Academic: GT đủ 13/13 loại ở cả 4 mốc (đã đóng).
- ZH 12 bài Đọc chặng 1 không gắn phần: đúng thiết kế (Đọc chặng 1 là luyện nền, không có
  phần thi tương ứng).
- TC 12 bài Nói: TOEIC Speaking thi thật chỉ có 11 nhiệm vụ nên 12 bài phủ đủ dạng, không
  kết luận là thiếu.
- ZH HSKK đủ số lượng + hàm chấm đúng (Sơ cấp 27, Trung cấp 14, Cao cấp 6 + 10 bài luyện
  thêm); AI thật trên phiên VIP thật chưa kiểm → v284-BK-04.
- EN 44 video phát âm oEmbed 200 (02/12) — đợt này chỉ đếm `vid`, chưa kiểm lại oEmbed
  từng video → v284-BK-06.
- Số liệu ELSA/TID 2.442/93,3% — không có trên web; nguồn gốc chưa xác minh (nguồn thứ
  cấp edupetal) — không trích làm số liệu chuẩn.
- `IELTS_MOCKREAD_70` (Band 7,0, 3 bài, chỉ 3 loại MC/MSEND/TFNG) không được mock nào
  dùng — ngân hàng chết; quyết xóa hoặc nối vào mock khi chạm file.
- Cổng `minChars` Viết ZH chỉ có ở thi thử, không có ở bước luyện Viết thường — ghi nhận,
  cân nhắc khi chạm file.

### J.7. Chỗ chưa chắc — liệt kê rõ, không đoán (để verifier / parent chốt)

1. **GF 424 điểm (DU-ZH-03):** đã có trường `gf` đối chiếu máy từ v285-015 (06/12/2026): 428/428 mục có `gf`, 424/424 điểm có ≥1 mục, mỗi điểm có ≥1 mục đúng cấp; đối chiếu tay lần gần nhất v255: 382 đúng / 42 sai, đã sửa trên đĩa (spot-check v285: 3/3 SAI đã sửa đúng). 15 mục `gf: []` đã kiểm chứng không thuộc điểm cấp 1–6 nào.
2. **TC role-play 36 tình huống (DU-TC-13):** chưa đối chiếu với khung chuẩn tình huống
   công sở ngoài.
3. **9 mục Lenguia partial (DU-TP-07):** độ sâu paradigm chưa đối chiếu được với giáo trình
   bằng đếm máy (trích dẫn lồng nhau nhiều tầng, định ngữ 3 thì tổng hợp, phương ngữ/tiếng
   lóng nâng cao).
4. **Ngưỡng biên IBT (DU-TP-14):** ĐÃ QUYẾT D3 (06/12/2026, v285-066) — giữ nguyên hàm tpEstIBT1/2 + nhãn mốc đạt được; không sửa hàm để ngưỡng đạt được (NIIED không công bố điểm từng câu IBT).
5. **Văn hóa ZH — định nghĩa đếm (DU-ZH-11):** phán quyết 05/12 dựa trên kiểm chứng grep;
   verifier đợt sau phải đọc lại `zhStageSeq` để khóa định nghĩa đếm trước khi đo.
6. **TP_CHECK xáo đáp án (DU-TP-15):** phán quyết 05/12 dựa trên đọc `tpQuizBlockHTML` +
   đo 200 lượt; verifier đợt sau chạy lại đo phân bố render.
7. **Video:** 44 video phát âm EN + 13 video pinyin ZH + video nét chữ chưa kiểm lại oEmbed
   đợt này; 17 video verify C + tc-w16 chưa kiểm chứng nội dung (xem §K.3, §H BK-06/07).
8. **Mock Nghe ZH 0/58 `hskPart` tường minh (DU-ZH-09):** phân phần thi thử Nghe chỉ suy
   luận được; cần gắn nhãn hoặc đọc-kiểm nội dung từng đoạn.
9. **Nội dung toàn kho chưa đọc hết:** 28.770 thẻ / quiz Đọc-Nghe chưa đọc từng câu bằng mắt
   — quét máy chỉ bắt trùng chuỗi / key sai chỉ số; lỗi nội dung lẻ trong phần chưa đọc vẫn
   có thể còn (xem §G.1 DG-01…DG-05).
10. **"cần đối chiếu giáo trình":** còn 15 lần trong index.html + 50 lần trong content-new.js
    (04/12: 16 + 51) — mỗi lần là một điểm chưa chắc đã ghi rõ, không đoán.
11. **IBT format:** chưa đối chiếu trực tiếp topik.go.kr (dựa trên nguồn thứ cấp hội tụ dẫn
    NIIED); V12 biến điệu: chưa lấy được bản toàn văn GB/T 16159-2012 §6.5.2 từ openstd.
12. **Census thiếu số liệu:** không có file census nào thiếu — cả 5 file (EN/ZH/TC/TP/CROSS)
    đều có trên đĩa và đã đọc toàn bộ. Giới hạn đo của từng census ghi trong §K.7 mục 1–11
    và trong từng file census (§9/tự soát QT-31 của mỗi file).

---

## §L. ĐỐI CHIẾU DANH SÁCH THIẾU v284 (41 mục + 8 mục chỉ Bùi kiểm → mục kiểm)

| Mục v284 | Nội dung ngắn | Mục kiểm trong file này |
|---|---|---|
| v284-01 | L14 nghĩa trùng kho thô | DG-13 |
| v284-02 | L17 video giải trí "chỉ xem" | DU-C-09 |
| v284-03 | L15 explain TC <600 ký tự | DU-TC-04 |
| v284-04 | Stale text (comment V10/V16, chip "Đang mở", "ngắn hơn chuẩn") | DG-12 |
| v284-05 | E4/E6 + caveat thứ tự IBT II | DU-TP-16, DU-TP-10, DU-TP-12 |
| v284-06 | Band 7,0 gánh 34,0% kho EN | DU-EN-17 |
| v284-07 | Nghe S4 mỏng (24 bộ) | DU-EN-05 |
| v284-08 | EN thiếu million, twenty-first | DU-EN-03 |
| v284-09 | "shambles" không có thẻ riêng | DU-EN-02 |
| v284-10 | Drills thiếu Band 0 + Band 8,5 | DU-EN-10 |
| v284-11 | Sàn band raw 0–1 → 2.0 thay vì 1.0 | DU-EN-13 |
| v284-12 | Diagram labelling mock 7.5+ chỉ 1 nhóm | DU-EN-06 |
| v284-13 | Văn hóa EN chỉ ở band 5,0–6,5 | DU-EN-14 |
| v284-14 | Phủ 424 điểm GF chưa đối chiếu lại bằng tay | DU-ZH-03 |
| v284-15 | Nghe HSK3-P3 + HSK4-P1 8/10 | DU-ZH-05 |
| v284-16 | Nghe các phần dùng tranh: 0 câu | DU-ZH-06 |
| v284-17 | Mock Nghe ZH 0/58 `hskPart` | DU-ZH-09 |
| v284-18 | Chữ 〇 chưa có nhãn; nhãn "2.115 chữ" lệch 2 | DU-ZH-04 |
| v284-19 | `ZH_ROLE` 0/39 có trường `topic` | DU-ZH-12 |
| v284-20 | Văn hóa ZH chặng 1+6 = 0 | DU-ZH-11 — **ĐÍNH CHÍNH, KHÔNG PHẢI THIẾU** (xem §K.5) |
| v284-21 | Văn hóa TC chỉ 4 mục tường minh | DU-TC-12 |
| v284-22 | Role-play TC chưa đối chiếu chuẩn ngoài | DU-TC-13 |
| v284-23 | P7 rút gọn 14/32 = 43,75% đa văn bản | DU-TC-07 |
| v284-24 | Số đếm TC thiếu zero/twice/pair/single | DU-TC-02 |
| v284-25 | Số thứ tự TP 3+ thiếu 11 thẻ | DU-TP-06 |
| v284-26 | Lenguia pos44 in-situ | DU-TP-07 — **ĐÍNH CHÍNH, mục đã có sẵn** (xem §K.5) |
| v284-27 | 9 mục Lenguia "partial" | DU-TP-07 |
| v284-28 | Kho luyện "Đọc biểu đồ" chỉ văn xuôi | DU-TP-10 |
| v284-29 | TP_MOCK_L Q25–26 Jeju vẫn hội thoại | DU-TP-12 |
| v284-30 | TP_CHECK lệch đáp án 79% ở A | DU-TP-15 — **ĐÍNH CHÍNH, KHÔNG PHẢI THIẾU** (xem §K.5) |
| v284-31 | Mẫu luận mock 54 ~907 chữ, vượt khung | DU-TP-11 |
| v284-32 | Ngưỡng biên IBT không đạt được | DU-TP-14 — **ĐÃ QUYẾT D3 (06/12/2026, v285-066): ĐÓNG — giữ nguyên hàm + nhãn mốc đạt được** |
| v284-33 | Kho luyện Đọc IELTS còn 4 ô đúng 1 câu | DU-EN-08 |
| v284-34 | Video chết (tổng 6: en-e1, JAV4EtrvpjI, Es0eoMEYiro, zh-e1/e8/e9) | DU-C-09 — PHASE SAU (QT-30) |
| v284-35 | 17 video verify C chưa kiểm chứng | DU-C-09 — PHASE SAU (QT-30) |
| v284-36 | tc-w16 nguồn đề chưa xác minh | §K.3 — PHASE SAU (QT-30) |
| v284-37 | Chữ 姻 thiếu sơ đồ nét + video, chưa ghi nhãn | DU-ZH-04 — PHASE SAU |
| v284-38 | 6 chữ ZH thiếu video nét (đã ghi nhãn) | DU-ZH-04 — PHASE SAU |
| v284-39 | V20 video riêng Hangul 8/51, 0 seg | DU-TP-02 — PHASE SAU |
| v284-40 | V21 nét chữ Hàn 45/65, 15/45 không seg | DU-TP-03 — PHASE SAU |
| v284-41 | Thẻ từ đủ sâu use+err (32,8%) | §K.2 — SAU 86 SÁCH |
| BK-01…08 | Chỉ kiểm trên máy thật/tài khoản thật | §H BK-01…08 |

**Kết quả đối chiếu: 41/41 mục thiếu + 8/8 mục chỉ Bùi kiểm đều có mục kiểm tương ứng
trong file này. Không còn mục thiếu nào trong DANH_SACH_THIEU_v284.md chưa được bao phủ.**

---

## §M. TÓM TẮT BẢNG KIỂM (đếm mục kiểm)

| Phần | Số mục kiểm |
|---|---|
| §A. ĐỦ — phần chung 4 track | 15 (DU-C-01…15) |
| §B. ĐỦ — EN / IELTS | 18 (DU-EN-01…18) |
| §C. ĐỦ — ZH / HSK | 14 (DU-ZH-01…14) |
| §D. ĐỦ — TC / TOEIC | 15 (DU-TC-01…15) |
| §E. ĐỦ — TP / TOPIK | 20 (DU-TP-01…20) |
| §F. ĐỦ — ma trận tính năng × track | 29 hàng đối chiếu (nguồn theo từng mục §B–§E, không tính riêng) |
| §G. ĐÚNG — tiêu chí đúng + tiêu chí chung | 29 (DG-01…21 + DG-C-01…08) |
| §H. CHỈ BÙI KIỂM | 8 (v284-BK-01…08) |
| **Tổng mục kiểm** | **119 mục** (82 DU + 29 DG + 8 BK; §F là ma trận đối chiếu, không tính riêng) |

**Đối chiếu danh sách thiếu v284:** 41/41 mục thiếu + 8/8 mục chỉ Bùi kiểm đều có mục kiểm
tương ứng trong file này (xem §L). 3 mục đã đính chính (v284-20, v284-26, v284-30) được
khóa lại ở §K.5 — không mở lại nếu không có bằng chứng mới.

**Chỗ chưa có chuẩn chính thức (ghi rõ, không đoán):**
- EN C2: không có danh sách từ chính thức → dùng Octanove C1/C2 v1.0 `[THAY THẾ]`.
- EN ngữ pháp: không có danh sách điểm chính thức theo cấp → dùng BC/Eaquals 84 điểm +
  7 điểm IELTS `[THAY THẾ]`.
- TOEIC từ vựng: ETS không công bố danh sách chính thức → dùng sách ETS/IIBC 1.155 từ (con số 1.155 theo đối chiếu nội bộ ngày 05/12; ETS không công bố con số này)
  `[CHÍNH THỨC]` + Barron's 600 `[THAY THẾ]`.
- TOEIC ngữ pháp: ETS không công bố danh sách chính thức → dùng danh sách chuẩn 37 điểm
  v262 `[THAY THẾ]`.
- TOPIK ngữ pháp: không có danh sách chính thức công bố → dùng Lenguia 300 `[THAY THẾ]`.
- Nét chữ: không có video chuẩn chính thức từng chữ → tự render Hanzi Writer/KanjiVG
  `[THAY THẾ]`; video nét chữ Hàn phải tự quay/tìm (phase sau).
- HSK 3.0 (9 cấp): web giữ hệ 6 cấp cũ theo quyết Bùi — đổi khung làm sau, không phải
  ngưỡng của bảng kiểm này.
- Ngưỡng nội bộ (không phải chuẩn quốc tế): mốc 80%, SRS 1-3-7-14-30, "mỗi section Nghe
  ≥30 bộ" (DU-EN-05), "không band nào gánh >35% kho" (DU-EN-17) — ghi rõ là ngưỡng nội bộ.
- Các mục "cần đối chiếu giáo trình": DU-ZH-03 (424 điểm GF — đối chiếu tay từng điểm),
  DU-TC-13 (36 tình huống role-play TC), DU-TP-07 (9 mục Lenguia partial — đối chiếu độ sâu).

---
*Bản v1.1 — 19/12/2026 (xem §N). Cập nhật bảng kiểm chỉ khi có chuẩn mới hoặc quyết định mới của Bùi,
ghi rõ ngày + lý do. Không sửa lặng lẽ trong một đợt đo. Mọi thay đổi định nghĩa (đủ/đúng là gì)
phải ghi §N kèm ngày + "áp dụng từ phiên bản lưới N" — không hồi tố làm mất hiệu lực đo cũ.*

## §N. NHẬT KÝ THAY ĐỔI BẢNG KIỂM (ghi mọi lần thêm/sửa ô — không sửa lặng lẽ)

| Ngày | Người cập nhật | Thay đổi | Lý do |
|---|---|---|---|
| 05/12/2026 | Agent lập bảng (theo lệnh Bùi 18:55 05/12) | Lập bảng lần đầu: §0 + §A–§N; baseline v283 (md5 5bcbfbb6/0a653d16); 79 ô DU + 27 tiêu chí DG + 8 mục chỉ Bùi kiểm = 114 mục kiểm (ô DU-ZH-05 mở rộng thành 11 ô con V13) | Lệnh Bùi 18:55 05/12; sửa tận gốc nguyên nhân 1 + 3 trong NGUYEN_NHAN_GOC_DU_DUNG.md |
| 05/12/2026 | Agent lập bảng | Sửa 2 số trong §C do đối chiếu lại census: DU-ZH-05 (158 mục → 222 mục v283: Đọc 97 + Nghe 125; tường minh 87/222); DU-ZH-12 (38 → 39 kịch bản ZH_ROLE) | Số cũ là số 04/12 (Đọc 89 + Nghe 69); số mới đo probe trên nháp v283 |
| 06/12/2026 | Agent sửa v285 (ZH) | v285-049 (ZH-BK-01, hệ quả S1): §0 hàng HSK-2.0 + §C DU-ZH-07 — ngưỡng đỗ "180/300 (HSK3–6)" → "180/300 (HSK3–4); HSK5/6 không có ngưỡng đỗ chính thức từ 02/2013 (mốc tham khảo 60% = 180/300)" | CTI bãi bỏ ngưỡng đỗ HSK5/6 từ 02/2013 (thông báo chính thức CTI, D8; NUAA D9); 180/300 chỉ là mốc tham khảo |
| 06/12/2026 | Agent sửa v285 (TC) | v285-008 (F1): ETS-IIBC 1.154 → 1.155 từ (§0, DU-TC-01: khớp bỏ dấu 1.155/1.155, khớp chính xác 1.154/1.155; thêm thẻ động từ "stack" vào V236). v285-052 (F2): DU-TC-11 — mốc C1 ~93 câu/phần → ~950 (vượt mốc 945). v285-053 (F7): DU-TC-07 — P7 double 10/triple 15 là phân bố đề thật, không phải số Handbook cố định; DU-TC-08 — Speaking Q11 chuẩn bị 45 giây (Handbook mới nhất 17/03/2026 + ETS India); WELL — nguồn bảng Wellington Institute of English qua PassTOEIC (wie.ac.nz), ETS không công bố bảng chính thức. v285-003 (N-04): DU-TC-12 — đính chính N-04 là dương tính giả, phân bố thực tế 3/3/3/3. | DANH_SACH_SUA_v285.md; đối chiếu Oxford Learner's (v285-020), ETS India + Examinee Handbook 17/03/2026 (v285-053) |
| 06/12/2026 | Agent sửa v285 (EN) | v285-009/035 (D1): DU-EN-13 + §J.6 — sàn GT raw 0–3 → 2.0 (quyết D1); cách ghi “khớp tuyệt đối IDP” → khớp mốc neo band chẵn IELTS/IDP, mốc nửa band là ước lượng. v285-036: DU-EN-04 + §0 — nhãn “EGP” → “BC/Eaquals Core Inventory A1–C1 + 7 điểm IELTS”. v285-037: DU-EN-02 — “7 dòng lỗi” → “6 dòng (5 headword)”. v285-038: DU-EN-08 — thêm quy ước đếm 13 loại. v285-039: DU-EN-09 — thêm chú thích độ dài đoạn là suy ra. v285-040: DU-EN-06 — thêm ghi chú map MATCH A–H. v285-041: DG-04 — viết lại theo GB/T 16159-2012 §6.5.2 (đóng chung v285-048). v285-012: DU-EN-14 — 12 → 24 mục văn hóa (thêm band 3,0/4,0/4,5/7,0). v285-014: đính chính — Mixed charts đã có 2 bài cột+đường trong content.js, thêm 1 bài tròn+bảng (tổng 3 bài). | Quyết D1 06/12/2026; đối chiếu ielts.org/IDP 06/12/2026; GB/T 16159-2012 §6.5.2; DANH_SACH_SUA_v285.md |
| 06/12/2026 | Agent sửa v285 (ZH) | v285-048 (ZH-S4, đóng chung v285-041): DG-04 — bổ sung ví dụ “(vd đề mẫu HSK1 viết yìxiē)” cho đúng câu chữ đã chốt trong FIXLIST_ZH.md (nội dung DG-04 đã được worker EN viết lại đúng chuẩn GB/T 16159-2012 §6.5.2). v285-016 (S7/D6): §0 hàng HSK-3.0 — bổ sung số từ đã đối chiếu: Cấp 1–6: 5.400 từ tích lũy (đề cương thi 2025); Cấp 7–9: ≈11.000 từ (chuẩn GF0025-2021: 11.092 từ); số 5.362 không có nguồn — không dùng. | FIXLIST_ZH.md ZH-S4; GB/T 16159-2012 §6.5.2; đề mẫu HSK1 viết pinyin theo biến điệu; đối chiếu HSK 3.0: đề cương thi 2025 (CLEC) + GF0025-2021 + 6 nguồn độc lập (Skritter, Laoshi, recatools, SayMei, hanzibloc, studycli) |
| 06/12/2026 | Agent sửa v285 (ZH) | v285-015 (S9, DU-ZH-03): thêm trường `gf` (mảng mã điểm GF0025-2021) cho 428/428 mục `ZH_GRAMMAR` — 360 mục theo verdicts v255, 68 mục còn lại đối chiếu tay với `appendix_424.json` + OCR chuẩn GF0025 (ghi trong /tmp/zh_gf_decisions.json). Kết quả đối chiếu máy: 424/424 điểm có ≥1 mục, mỗi điểm có ≥1 mục đúng cấp; tổng 580 lượt gán; 15 mục `gf: []` đã kiểm chứng không thuộc điểm cấp 1–6 nào (10 mục là điểm cấp 7–9 của chuẩn dạy sớm — 宁可, 与其, 固然, 难怪, 幸亏, 不妨, 之所以, 以免, 归根到底, 与此同时 — + 不得不/难免/一丝/一线/一口气/一阵/一下子/随便/偏偏/语体/一点儿 cơ bản không có điểm chuyên biệt). Chênh lệch số mục theo cấp (cấp 2 +3, cấp 3 +2, cấp 6 −1) là phân bố dạy do SPLIT/MERGE (vd 四20 = 1 điểm tách 4 mục; 三01 = 1 điểm gộp nhiều phụ tố), không phải thiếu điểm: cấp 6 vẫn đủ 67/67 điểm, mỗi điểm có ≥1 mục cấp 6. Spot-check 3/3 điểm SAI v255 (一15/一32/三05) đã sửa đúng trên đĩa — cờ `v244applied: False` trong verdicts là cũ, lấy đĩa làm chuẩn. | verdicts_v255.json (424 điểm: 382 DUNG/42 SAI) + appendix_424.json + gf0025_grammar_ocr.txt (đối chiếu ngữ cảnh từng từ khóa mơ hồ: 一边→一39, 左右→三74, 固然/宁可/与其→cấp 7–9, không gán nhầm vào mã cấp 1–6) |
| 19/12/2026 | Agent P0-5 (chốt P0, theo báo cáo soát + kiểm chứng độc lập) | **Lưới lên v1.1 (từ v1.0):** thêm số version ở đầu file + file máy `bang_kiem_version.json` + probe `test_p0_grid_version.js`. Thêm 5 ô/tuêu chí mới: DU-C-15 (2 cột viết/video cho mọi điểm dạy bắt buộc — quyết Linh 12:51/13:03/13:30 19/12), DU-EN-18 (từ lõi A1–B2 theo CEFR-J v1.5 — đo 19/12 thiếu 5.231/7.015 từ), DU-TP-20 (NIKL 10.635 theo cấp — đo 19/12: A 56,3%, thiếu A 391/B ~1.389/C ~2.192), DG-20 (cách viết CỰC LOGIC, CỰC DỄ HIỂU — quyết Linh 13:10 19/12; đợt soát 19/12: 401 mục chưa đạt), DG-21 (hành vi runtime đúng chuẩn thi — giọng TTS Mỹ, script P2 không rò đáp án, P1 đủ 4 mô tả, câu hỏi mock bằng tiếng Anh). Thêm §O (verifier ghi rõ phiên bản lưới đã dùng). **Đính chính theo kiểm chứng độc lập (§3a): lưới KHÔNG đóng băng từ 05/12 — nó được cập nhật tới 06/12 rồi mới ngừng 13 ngày trong lúc định nghĩa thay đổi (các quyết Linh 12:51/13:03/13:10/13:23–13:33 19/12); cơ chế changelog đã tồn tại nhưng không ai bắt buộc dùng — từ v1.1, mọi thay đổi định nghĩa bắt buộc ghi §N (probe kiểm).** Lưu ý chưa sửa: DU-C-09 ghi VIDEO_NEW 93 (65 dạy + 28 giải trí) nhưng runtime đo 19/12 chỉ 92 (65 day + 26 giaitri + 1 tulieu) — lệch 1 khóa, verifier xác minh khi đo lại lưới (baseline P0-6 ghi 92 khóa đo runtime). | Báo cáo soát `scratch-audit-du-dung/AUDIT_DU_DUNG_v307.md` (13:22 19/12) + kiểm chứng độc lập `scratch-audit-du-dung/NGUYEN_NHAN_KIEM_CHUNG.md` (§3a, §5 SP-1..SP-10) + các quyết Linh 12:51/13:03/13:10/13:23–13:33 19/12 (ghi trong QUY_TAC_DUNG.md QT-35/QT-36/QT-37) |

---

*Nguồn lập bảng (đã đọc toàn bộ): `~/workspace/QUY_TAC_DUNG.md`;
`scratch-fix20261202/v284/NGUYEN_NHAN_GOC_DU_DUNG.md`;
`scratch-fix20261202/v284/DANH_SACH_THIEU_v284.md`;
`scratch-fix20261202/v284/CENSUS_EN.md`, `CENSUS_ZH.md`, `CENSUS_TC.md`,
`CENSUS_TP.md`, `CENSUS_CROSS.md`;
`~/workspace/english-web-research/KIEM_DU_DUNG_20261204.md`.
Baseline số liệu: nháp v283, md5 content-new.js `5bcbfbb6`, index.html `0a653d16`,
ngày đo 05/12/2026. Đĩa nháp khi lập bảng đã sang v284 (đang chạy suite) nên không đo lại
trên đĩa hiện tại — đợt đo sau đo lại toàn bộ lưới này trên md5 mới.*

---

## §O. VERIFIER GHI RÕ PHIÊN BẢN LƯỚI ĐÃ DÙNG (từ v1.1, 19/12/2026)

Mọi lần verifier độc lập (và mọi lần đo lại lưới) phải ghi rõ trong báo cáo của mình:
**"Đo theo lưới BANG_KIEM_DU_DUNG.md phiên bản X"** (X = version ở đầu file, khớp
`bang_kiem_version.json`). Verifier soi **lưới cố định + phần mới**, không soi theo
brief riêng từng bản (NG-2: verifier soi hẹp theo brief là một nguyên nhân gốc).
Nếu lưới đổi version giữa chừng (thêm ô/đổi định nghĩa), verifier ghi rõ đo theo
version nào cho phần nào; phần đo theo version cũ không được tính là đo theo version mới.
Probe `test_p0_grid_version.js` kiểm: version trong md khớp JSON, §N có mục 19/12,
các ô mới (DU-C-15, DU-EN-18, DU-TP-20, DG-20, DG-21) tồn tại.
