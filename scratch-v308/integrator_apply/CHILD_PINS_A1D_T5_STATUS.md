# CHILD_PINS_A1D_T5_STATUS.md — cập nhật pin v308 Đợt A (T5 pool + A1d zhRad)

Cây nháp: index.html 069a1b0eb77bdb9d49c73d58ac3a5b6d, content-new.js 1054e9eeeaf42104421b65fc1ef0e85c, sw.js 74741b55798a648ee13397d998a73379 (cache v312).
Chạy test từ ~/workspace/ielts-rebuild với NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules.

## 1. test_v289_track5_vocab.js — XONG (19/12)
- Dòng 4 (comment): c2 21 → 45.
- E1: c2 21 → 45 (title + check).
- E5: tổng key 119 → 143.
- E6: 6 MC + 15 SA → 20 MC + 25 SA.
- E2/E3/E4 không đổi. Grep `c2 = 21` / `119 key` trên test top-level: 0 kết quả.
- Chạy: TONG 38 FAIL 5. E1/E5/E6 PASS. 5 FAIL còn lại NGOÀI phạm vi pin được giao (do các đợt A khác bổ sung từ vựng, không phải do pin T5):
  - A7 (31 thẻ có ex nguyên văn) — FAIL, chi tiết không in ra.
  - C1 EN 423 bộ / 8.552 thẻ — đo thật bo=574 the=13783.
  - C2 ZH 441 bộ / 9.649 thẻ — FAIL.
  - C3 TC 381 bộ / 5.473 thẻ — FAIL.
  - C4 TP 324 bộ / 4.865 thẻ — đo thật the=8807.
  - Không tự sửa các pin này (ngoài phạm vi giao; cần pin agent của các đợt A tương ứng cập nhật số đo mới).

## 2. test_v266_zh_game.js — XONG, TOTAL 79 FAIL 0
- Dòng ~209 (X1 zhFullSeq): 1292 → 1294 (7 Pinyin + 1287).
- BỔ SUNG ngoài danh sách brief (cùng file, cùng nguyên nhân A1d, phát hiện khi chạy): dòng 207 X1 zhStageSeq [136,174,203,227,261,284] → [138,174,203,227,261,284]; dòng 215-218 X1 cổng 80% total [135,173,202,226,260,283] → [137,173,202,226,260,283], need [108,139,162,181,208,227] → [110,139,162,181,208,227]; dòng 221-222 node kiểm tra "hiện 0/135" → "hiện 0/137".
- Chạy: TOTAL 79 FAIL 0.
- Lưu ý: chuỗi "Wav2Vec2" chỉ xuất hiện ở dòng 41 có sẵn từ trước (check C0b cấm chuỗi này trong web) — không do lần sửa này thêm vào (git diff thêm 0 lần).

## 3. test_v269_gateway.js — XONG, TONG 12 PASS, 0 FAIL
- G1: [136,174,203,227,261,284] → [138,174,203,227,261,284].
- G2b: starter seq1[1] → seq1[3]; thêm kiểm seq1[1]/seq1[2] là zhRad.
- G3: total/need 135/108 → 137/110.
- G6: zhFullSeq 1292 → 1294.
- BỔ SUNG ngoài danh sách brief (cùng file, cùng nguyên nhân A1d, phát hiện khi chạy): G8b "nut gateway dung ngay truoc starter" — nay gateway đứng trước 2 nút zhRad rồi mới tới starter; check sửa thành: gateway → data-zhrad="0" → data-zhrad="1" → starter (vẫn kiểm chặt thứ tự DOM, không nới lỏng).
- Chạy: TONG 12 PASS, 0 FAIL.

## 4. test_zh_stage1.js — XONG, TỔNG PASS 8 / FAIL 0
- S4: length 136 → 138; thêm cntS4.zhRad === 2, seq[1]==="zhRad", seq[2]==="zhRad", seq[3]==="zhVocab".
- S5: total/need 135/108 → 137/110.
- Chạy: TỔNG PASS 8 / FAIL 0.

## 5. test_u7_position_zh.js — XONG phần ZH, 21 PASS / 2 FAIL (2 FAIL đều là track Anh, ngoài phạm vi)
- B0: seq1 === 136 → 138.
- BỔ SUNG ngoài danh sách brief (cùng file, cùng nguyên nhân A1d): B3 setup đánh dấu xong thêm 2 bài zhRad (`ZH_RADICAL_STEPS.forEach(... state.zhDone['zhRad:'+s.id]=true)`) — nếu không, zhPositionText() vẫn ở Chặng 1 vì còn 2 bước zhRad chưa xong; tên check "(7 Pinyin + 136 buoc)" → "(7 Pinyin + 138 buoc)". Mục C "zhVocab starter": "Chặng 1 · 0/136 bước học đã xong" → "0/138".
- Chạy: 21 PASS, 2 FAIL. B0/B3/B4/C (ZH) đều PASS. 2 FAIL còn lại là mục A track Anh (A1, A2): pin "Chương 1 · 0/18 bước" nhưng đo thật "0/58 bước" — do đợt A khác mở rộng nội dung EN (chương 1 EN 18 → 58 bước), KHÔNG liên quan A1d, ngoài phạm vi giao nên không sửa.

## 6. test_home_unified_v92.js — XONG phần ZH, 79 PASS / 1 FAIL (FAIL là track Anh, ngoài phạm vi)
- D2 dòng ~237: "0/136" → "0/138" — PASS.
- Chạy: TONG 79 PASS, 1 FAIL. FAIL duy nhất là B2b (track Anh, banner "0/18 bước" — cùng nguyên nhân EN 18 → 58 bước như mục 5), ngoài phạm vi giao nên không sửa.

## 7. test_v205_zh_phase.js — XONG, PASS 99 / FAIL 0 (total 99)
- EXPECT_TOTAL[1]: 136 → 138.
- EXPECT_COUNTS[1]: thêm zhRad: 2.
- EXPECT_ADDED[1]: thêm "zhRad:0", "zhRad:1" (sau "zhPh:0", đúng thứ tự sort).
- Check "buoc dau" chang 1: zhPh + zhVocab → zhPh + zhRad + zhRad + zhVocab.
- Mở đầu chang 1: s1[0]==="zhPh" && s1[1]==="zhRad" && s1[2]==="zhRad" && s1.slice(3,6) là zhVocab && s1[6]==="zhGram"; starter ở seq1[3].
- G3: setup đánh dấu thêm state.zhDone['zhRad:radicals']=true + state.zhDone['zhRad:zhezi']=true thì mới tới bộ HSK1.
- Chạy: PASS 99 / FAIL 0.

## 8. test_v253_zh_phase.js — XONG, PASS 99 / FAIL 0 (total 99)
- Cùng 6 thay đổi như mục 7 (EXPECT_TOTAL[1] 136→138; EXPECT_COUNTS[1] +zhRad:2; EXPECT_ADDED[1] +"zhRad:0","zhRad:1"; check buoc dau; mở đầu chang 1; G3 đánh dấu xong 2 bài zhRad).
- Chạy: PASS 99 / FAIL 0.

## 9. test_ui_fix_20261031.js §11 — XONG, §11 PASS 3/3; file TOTAL 35 PASS, 3 FAIL (3 FAIL đều TC/TP, ngoài phạm vi)
- Selector thêm button[data-zhrad]; keys thêm "zhrad"; MODKIND thêm "zhrad": "zhRad".
- Check "104 nut module, khong trung" (102 → 104) — PASS.
- Check "thu tu nut khop thu tu di hoc xen ke" — PASS (domKeys khớp expKeys gồm zhRad:0, zhRad:1).
- Comment "102 nut module / 135 nut xen ke" → "104 / 137".
- Chạy: TOTAL 35 PASS, 3 FAIL. 3 FAIL còn lại NGOÀI §11 / ngoài phạm vi A1d (do các đợt A khác bổ sung từ vựng TC/TP):
  - "Tu vung TOEIC gap 4 nhom chang, 381 nut bo tu" — đo thật groups=6 setBtns=469 buttons=475.
  - "Tu vung TOPIK gap 7 nhom chang, 324 nut bo tu" — đo thật groups=7 setBtns=424 buttons=431.
  - "Thu tu chang TOPIK dan xen" (§12) — FAIL, không in chi tiết.
  - Lưu ý chạy: file này OOM với heap mặc định (~2GB) trước khi tới §11; phải chạy với NODE_OPTIONS=--max-old-space-size=4096 mới chạy hết.

## TỔNG KẾT
- Pin T5 + A1d đã sửa xong ở cả 9 file; các check thuộc phạm vi giao đều PASS.
- Còn FAIL do các đợt A khác (EN/TC/TP mở rộng nội dung), cần pin agent của các đợt đó cập nhật: test_v289 (5), test_u7_position_zh (A1, A2 — EN 0/18→0/58), test_home_unified_v92 (B2b — EN 0/18), test_ui_fix_20261031 (3 — TC 381→469 bộ, TP 324→424 bộ, thứ tự chặng TOPIK).
- Không động vào content-new.js / index.html / sw.js; không đẩy live; không tạo PR.
