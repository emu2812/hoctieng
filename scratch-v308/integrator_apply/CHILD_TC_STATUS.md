# CHILD_TC_STATUS — subagent sửa pin Đợt A v308, NHÓM TC (TOEIC + expand TOEIC)

Nháp: ~/workspace/ielts-rebuild/. Live v307, nháp v308 cache v312.
Số đo runtime chuẩn: TC vocab 469 bộ / 6.497 thẻ (distinct 6.153, trùng 344); TC stages 6 chặng [145,306,173,192,143,145] = 1.104 bước; TC_LISTEN 240, TC_READ 194, TC_GRAMMAR 52, TC_SPEAK 18, TC_WRITE 42, TC_PRON 17, TC_ROLE 54, TC_CHECK 6.

## ĐÃ XONG — nhóm expand (14 file, chạy lại 0 FAIL)
- test_expand2_toeic.js: 12 PASS, 0 FAIL (cũ 9/3). Pin 381/5473→469/6497; lộ trình 304+172+189+143=808→145+306+173+192+143+145=1104; in450 TC_STAGES[0]→[1].
- test_expand3_toeic.js: 22 PASS, 0 FAIL (cũ 17/5). Như trên; s600/s750/s900 [1..3]→[2..4].
- test_expand4_toeic.js: 13 PASS, 0 FAIL (cũ 7/6). s450/s600/s750/s900 [0..3]→[1..4].
- test_expand5_toeic.js: 13 PASS, 0 FAIL. Như expand4.
- test_expand6_toeic.js: 13 PASS, 0 FAIL. Như expand4.
- test_expand7_toeic.js: 13 PASS, 0 FAIL. Như expand4.
- test_expand8_toeic.js: 13 PASS, 0 FAIL. Như expand4.
- test_expand9_toeic.js: 13 PASS, 0 FAIL. Như expand4.
- test_expand10_toeic.js: 11 PASS, 0 FAIL (cũ 7/4).
- test_expand11_toeic.js: 11 PASS, 0 FAIL (cũ 7/4).
- test_expand14_toeic.js: 14 PASS, 0 FAIL (cũ 8/6).
- test_expand_toeic.js: 25 PASS, 0 FAIL (cũ 19/6).
- test_expand15_toeic.js: 12 PASS, 0 FAIL (cũ 10/2).
- test_expand17_toeic_grammar.js: 23 PASS, 0 FAIL (cũ 19/4).
- test_expand12_toeic.js, test_expand13_toeic.js: KHÔNG TỒN TẠI (không có file, không có log) — bỏ qua.

## ĐANG LÀM — v235 / v236 / v242
- D1/D2/D3/D5/D6: chỉ số chặng 450 S[0]→S[1]; D1 [304,172,189,143]=808→[145,306,173,192,143,145]=1104.
- D5/D6 đo thật trên S[1]: v235 287→289; v236 256→258; v242 D6 297→299 (đều +2 = x0+x1 chiến thuật A1a chen vào chặng 450; tập bước không đổi gì khác — diff live-v307 vs nháp: chỉ thêm x0,x1).
- A1/A2: 381/5473→469/6497; uniq 5472→6153.
- v242 B3/B4/B5/B9: 4 bộ Barron's 374-377 được Đợt A thêm 8 thẻ (đo thật: [18,16,18,12], tổng 64; 8 từ specify/warn, disk/storage, primary/strong/complicated/registered — ở live v307 KHÔNG có ở đâu trong kho, nay CHỈ có trong 4 bộ này, thêm ở cuối mỗi bộ, thứ tự cũ giữ nguyên, B6/B7/B8/B10 đều đạt) → cập nhật EXPECT_COUNTS [16,14,14,12]→[18,16,18,12], EXPECT_W thêm 8 từ cuối mỗi bộ, 56→64.
- **DỪNG — LỖI THẬT, không sửa test để che:**
  - D4 (v235/v236/v242): chặng 450 max v-run = 3 → 6. Đã đối chiếu live v307 (tải content-new.js từ GitHub main, đo trực tiếp): live maxRun=3, đầu chặng [p0,p4,p5,v319,v320,v0,g0,v1,v8,v333,l0,...]; nháp v308 maxRun=6, đầu chặng [p0,p4,p5,v319,v320,v0,v1,v8,v333,x0,l0,...] và nhiều cụm 6 từ liên tiếp khác (v335-v340, v347-v352, v353-v358). Tập bước chặng 450 không đổi (chỉ +x0,x1) — tức Đợt A đã SẮP XẾP LẠI chặng 450, phá luật đan xen v267 WB S1 (tối đa 3 bước từ vựng liên tiếp). Cần đan xen lại chặng 450 về maxRun 3, hoặc quyết đổi luật (quyết cấp Linh/coordinator, không tự bump pin 3→6).
  - C3/C4 (v242): Barron's 600 headword phải có ĐÚNG 1 thẻ — nay ~60+ từ có 2-3 thẻ (vd receive/scan/invest/suit/wage/customer/audience/pick up vừa ở bộ 374-377 vừa ở bộ mới 385/395/402/412/413/419/420/425 của Đợt A); C4 sai 8 từ trên. Nguyên nhân: bộ mới Đợt A dùng lại từ đã có trong kho (trùng toàn kho 344). Cần quyết: chấp nhận trùng (thì phải thiết kế lại check C3/C4) hay sửa nội dung bộ mới.

## CHƯA LÀM
test_v254_tc.js, test_v284_tc_fix.js, test_v127_tc_speak.js, test_v152_tc_writing_steps.js, test_map_unified_v86.js, test_map_unified_v88.js, test_v266_cross.js, test_v191_tc_grammar.js, test_v257_tc_grammar.js, test_v262_tc_grammar_full.js, test_v264_tc_mock_ets.js, test_v265_mock_length.js, test_v273_tc_write.js, test_v226_toeic_vocab.js, test_toeic.js, test_v284_cross_fix.js.

## CẬP NHẬT 21:54 — v235/v236/v242/v254/v284_tc_fix
- test_v235_toeic_200.js: 25 PASS, 1 FAIL (chỉ D4 — lỗi thật). Pin: A1/A2 381/5473/5472→469/6497/6153; D1 [304,172,189,143]=808→[145,306,173,192,143,145]=1104; D2/D3/D5 S[0]→S[1]; D5 287→289 (+x0/x1).
- test_v236_toeic_615.js: 26 PASS, 1 FAIL (chỉ D4 — lỗi thật). Pin như trên; D5 256→258.
- test_v242_barrons56.js: 29 PASS, 3 FAIL (C3, C4, D4 — lỗi thật). Pin: B3 [16,14,14,12]→[18,16,18,12], B4/B5/B9 56→64 (EXPECT_W64 = EXPECT_W gốc 56 từ + EXPECT_EXTRA 8 từ cuối bộ; EXPECT_W gốc giữ nguyên cho C4 — đã sửa lỗi suýt che C4 khi sửa EXPECT_W trực tiếp).
- test_v254_tc.js: 33 PASS, 1 FAIL (chỉ "Thứ tự chặng 450" — lỗi thật). Pin: vocab 469/6497/6153, use/err 4048/3681 (56,7%); Barron's 56→64 thẻ, Số đếm slice(378)→slice(378,381); stages 1104; grammar 52/312; LISTEN 240/480 (câu 60/60/180/180); READ 194/602 (P5/P6/P7 60/60/74, câu 60/240/302); WRITE 42 (Q1-5 ×21, Q6-7 ×13, Q8 ×8); IPA /r/ 78→99; "Chặng 1 mở đầu p0,p4,p5" stages[0]→[1] (PASS).
- test_v284_tc_fix.js: 102 PASS, 1 FAIL (chỉ "all 52 explains >=600" — lỗi thật). Pin: gram n 40→52; culture Read 4→6, Role 4→6, total 12→16, stageCulture stages[si]→[si+1]; role n 36→54 + ROLE_AREA bổ sung 18 vai mới (phân loại theo tiêu đề + lượt thoại, đối chiếu ánh xạ cũ: a1-01 smalltalk, a1-02 reporting, a1-03 smalltalk, a1-04 smalltalk, c1-01 negotiations, c1-02 negotiations, c1-03 difficult, c1-04 difficult, a1b-01..05 reporting, c1b-01 negotiations, c1b-02 interviews, c1b-03 presentations, c1b-04 negotiations, c1b-05 difficult); vocab 381/5473→469/6497; guard quiz 240→312, READ 130→194, stages 808→1104.
- **LỖI THẬT còn mở (không sửa test để che):**
  1. Đan xen chặng 450 (D4 v235/v236/v242 + "Thứ tự chặng 450" v254): maxRun 3→6; g0 idx 20 sau l0 idx 10; o0 idx 292 sau w0 idx 269. Đã đối chiếu live v307 (GitHub main): maxRun=3, đầu chặng [p0,p4,p5,v319,v320,v0,g0,v1,v8,v333,l0,...]. Cần đan xen lại chặng 450, hoặc quyết đổi luật.
  2. Trùng thẻ Barron's 600 (C3/C4 v242): ~60+ headword có 2-3 thẻ do bộ mới Đợt A dùng lại từ cũ (trùng toàn kho 344). Cần quyết chấp nhận hay sửa nội dung.
  3. Explain ngữ pháp mới ngắn (v284-03): g40/g42/g43 explain 526/568/586 ký tự < 600 (quy tắc v284-03: mọi explain ≥600). Cần viết dài explain 3 mục này.

## CẬP NHẬT 22:05 — v127/v152
- test_v127_tc_speak.js: 24 PASS, 0 FAIL. Pin: SPEAK 12→18 (distinct title đo thật 18); lộ trình 808→1104 [145,306,173,192,143,145], Nói/chặng 3,3,3,3,3,3, Viết/chặng 7,8,8,6,6,7; s1/c0 + s7/c3 stages[0]/[3]→[1]/[4]; tcNextStep buoc dau p0→p13 (chang 200 chen dau); TP 880→980 (lens [13,152,138,50,139,168,165,155]); vocab/listen/read/grammar 381/160/130/40→469/240/194/52.
- test_v152_tc_writing_steps.js: 41 PASS, 1 FAIL (chỉ "Moi chang 7/8/8/6/6/7" — phần ngoại lệ w1>s0, xem lỗi thật 1b). Pin: WRITE 28→42 (distinct 42); "6 bai moi v214" slice(8)→slice(8,14) khôi phục đúng phạm vi gốc w8-w13 (w28+ có email Q6-7 ngoài phạm vi); lộ trình 808→1104; đếm theo loại v469/l240/r194/g52/s18/w42/c6/m6/p17/o54; tcStepMeta w0..w27→w0..w41; w1/c0 + w7,w13/c3 stages[0]/[3]→[1]/[4]; đếm Viết/chặng [7,8,8,6,6,7], cặp w<s stages[2,3,4] đo thật đúng (w3<s2, w5<s4, w7<s6); Bản đồ "304 bước (302 học"→"145 bước (143 học" (map mở mặc định chặng 200); mở nút chặng 450 (data-stage-node="1") trước khi tìm w0; cổng 80% chặng 450: stages[1], 304 học, 244 (=needRound 80%), đặt tcEntryPlaced stage 1 (cơ chế v125d) để tcNextStep bắt đầu từ chặng 450; pfBuildItems Viết 28→42, chip Viết 28→42; mastery Viết total 28→42; "Viết: 6/28"→"Viết: 1/42" (244 bước học đầu chặng 450 hiện không chứa bước Viết nào — hệ quả đan xen lại, xem lỗi thật 1a); check "Bấm kết quả Viết đầu tiên" đổi từ cứng "Viết email" sang tiêu đề thật của kết quả đầu tiên (window._pfLast[0].label → Q1-5 chặng 200 w28), vẫn khẳng định mở đúng Builder bước 0 (wbRestate) — kết quả đầu tiên đổi vì chặng 200 chen đầu, không phải lỗi web.
- **LỖI THẬT bổ sung:**
  1a. (đã biết) Đan xen chặng 450: 244 bước học đầu chặng 450 hiện 0 bước Viết (trước đây 6: w0,w1,w8,w9,w10,w14) — bước Viết bị đẩy về sau học-index ~269+.
  1b. (mới) Ngoại lệ w1>s0 trong chặng 450 đã đảo: w1 idx 271 < s0 idx 290 (trước đây w1 sau s0). Cùng cụm đan xen lại chặng 450 — cần quyết đan xen lại hay chấp nhận thứ tự mới (khi đó ngoại lệ này trong test mới được cập nhật).

## CẬP NHẬT 22:35 — v191/v257/v262/v265/test_toeic/v226/v264/v273
- test_v191_tc_grammar.js: 33 PASS, 0 FAIL. Pin: B1 40→52, B2 240→312, B3 120→144.
- test_v257_tc_grammar.js: 25 PASS, 0 FAIL. Pin: 40→52, quiz 240→312.
- test_v262_tc_grammar_full.js: 16 checks, 1 FAIL (chỉ faithfulness — lỗi thật 4). Pin: 40→52, quiz 240→312, ví dụ 120→144, tên faithfulness 40/40→52/52 (điều kiện giữ nguyên).
- test_v265_mock_length.js: 55 checks, 0 FAIL. Pin: listeningPlus EN 164→174 bộ, 810→860 câu.
- test_toeic.js: 40 PASS, 1 FAIL (chỉ trùng từ vựng — lỗi thật 2). Pin: vocab 381/5473→469/6497, grammar 40/240→52/312, nghe 160/320→240/480, đọc 130/406→194/602, lộ trình 808→1104.
- test_v226_toeic_vocab.js: 40 PASS, 0 FAIL. Pin: B1 381→469, B2 5473→6497, B14 use+err 2657→3681, D1 6 chặng [145,306,173,192,143,145]=1104, D2/D3 st0=S[1], D6 +x0,x1 (chiến thuật A1a — bước mới duy nhất ở chặng 450; t0 ở chặng 600, t1/t2 ở chặng 750).
- test_v264_tc_mock_ets.js: 28/31 PASS, 3 FAIL (lỗi thật 5, 6). Pin: TC_READ 130→194; P6 40→60 (giữ điều kiện 1 câu chèn); P7 50→74, 6→18 bộ đa (13 kép + 5 ba).
- test_v273_tc_write.js: 22 PASS, 6 FAIL / 28 (lỗi thật 7, 8, 9, 10). Pin: W1 28→42 (Q6-7 x13, Q1-5 x21, Q8 x8), W1b 28→42, W2 Q8 5→8, W2f whitelist thêm nhân tạo|chuẩn mới|điện thoại (3 đề mới, đều chủ đề công sở), W4 [145,306,173,192,143,145]=1104, W4b [7,8,8,6,6,7], W4c w0..w41, W4d/W4e stages[1]/[2]/[3]/[4], W4f 28→42, W5 cổng 80% stages[1] 304 học/244 + tcEntryPlaced stage 1. W3c: chống crash (match null → FAIL thay vì TypeError làm chết file trước W4-W9) — điều kiện thêm "phải có cặp từ", chặt hơn trước, không làm xanh.
- **LỖI THẬT bổ sung:**
  4. Ngữ pháp mới thiếu rule (v262 faithfulness): g40–g51 (idx 40–51) thiếu `rule` trong explain — 12/12 mục.
  5. P6 mới sai định dạng (v264): 20 bài P6 mới (idx 40–59) có 4 câu điền "Chỗ trống [n]:" nhưng KHÔNG CÓ câu chèn ("Câu nào sau đây phù hợp nhất...") — vi phạm định dạng P6 (mỗi văn bản 1 câu chèn).
  6. P7 đa mới thiếu câu (v264): 12 bộ đa mới có 4 câu thay vì 5 câu (bộ cũ đủ 5 câu).
  7. Hints bài Viết mới sai kiểu (v273 W1c): 12 bài Viết mới (TC_WRITE idx 30–41) có `hints` là STRING thay vì ARRAY (bài cũ là mảng 4 chuỗi) — Builder wbHintText() gọi task.phrases.join(" · ") ở bước 3/bậc 4 nên sẽ TypeError khi người học mở gợi ý bậc 4 ở bước 3.
  8. Bài mẫu Q8 mới ngắn (v273 W2b/W2d): 3 bài mới chỉ 168/238/226 từ (chuẩn 300–330) và 1 đoạn (chuẩn 5–6); modelNote tự ghi "ngắn hơn chuẩn 300 từ... cần viết thêm 1 đoạn" — đây cũng là 3 lần xuất hiện "ngắn hơn chuẩn" trong content-new.js (xem v284_cross_fix 04d).
  9. modelNote ghi sai số từ (v273 W2c): bài 168 từ ghi "Bài mẫu dài khoảng 200 từ" (sai 168); 2 bài kia ghi đúng 238/226.
  10. Q1-5 mới sai định dạng (v273 W3b/W3c): 6 bài Q1-5 mới (chặng 200: văn phòng buổi sáng, giới thiệu đồng nghiệp mới, báo cáo sự cố, quầy lễ tân, giới thiệu bản thân, họp hội đồng quản trị) yêu cầu "Viết 5 câu", KHÔNG có cặp từ "cho sẵn: X / Y" — không đúng định dạng Q1-5 TOEIC (1 câu, 2 từ cho sẵn). Hệ quả: file test_v273 crash TypeError ở W3c trong suite cũ (chỉ chạy được 2 PASS rồi chết); đã chống crash thành FAIL để W4–W9 chạy được.
- Lưu ý OOM: batch chạy 5 file liền bị OOM-kill 1 tiến trình (v191/v265/test_toeic không in được tổng do grep sai định dạng / chết giữa chừng) — đã chạy lại từng file riêng và xác nhận.

## CẬP NHẬT 22:45 — v266
- test_v266_cross.js: 54 PASS, 3 FAIL / 57 (lỗi thật 11, 12, 13). Pin: X3 TC_PRON 13→17; X3 TC_STAGES [145,306,173,192,143,145]=1104; X3 p8/p9/p10/p11 stages[1..4] idx 13/3/1/1 (p8 84→13 do đan xen lại đẩy lên gần đầu chặng 450 — xem lỗi thật 1); X7 zhStageSeq [138,174,203,227,261,284] (chặng 1 136→138); X5 TC 130/12/36→194/18/54; X5 EN reading 194→204, câu hỏi 974→1024, speaking 168→178, speakTotal 156→166, roleplay 91; X5 TC văn hóa stages[1..4] (đã đo r<s<o<c đúng cả 4 chặng: [300,302,303,304], [167,169,170,171], [179,188,189,190], [131,139,140,141]); X5 TP_STAGES 880→980; X5 TC_READ mới thêm filter part!==5 (20 bài P5 mới có 1 câu, không passage theo thiết kế P5 — nằm ngoài phạm vi check passage+4 câu; 48 bài P6/P7 trong slice đều đủ chuẩn); X5 TC_ROLE mới thay assert id 'tc-role-(33+i)' bằng danh sách id thật 22 vai (33–36 + a1/c1/a1b/c1b, đã đo turns[6]/chunks[4]/tip đủ cả 22); X5 EN speaking mới slice(163)→slice(173), partNum [1,1,2,3,3]→[2,3,3,3,3] (giữ yêu cầu lines[6]).
- **LỖI THẬT bổ sung:**
  11. Trùng tiêu đề vai TC (v266): tc-role-c1-01 "Đàm phán hợp đồng với đối tác" trùng y hệt tc-role-19.
  12. Bài Đọc EN mới đổi định dạng (v266): 10 bài mới idx 194–203 ("The Long Life of Roman Concrete", "Do Animals Have Culture?"...) mỗi bài 5 câu (chuẩn cũ 4 câu), dùng loại câu IELTS mới TFNG/MH/SC/YNNG/COMP/MSEND/MINFO ngoài switch MC/MF/DLC/SAQ của check; đã đo từng câu: đều có why + lựa chọn/đáp án đầy đủ — nội dung đủ, chỉ là định dạng mới chưa được check công nhận, cần quyết có mở rộng check theo định dạng mới hay không.
  13. Bài Nói EN Part 2 mới thiếu 1 dòng mẫu (v266): idx 173 "Describe a public place you often visit" (Part 2) chỉ có 5 lines thay vì 6 (bài Part 2 cũ idx 165 có 6 lines); 2 bài Part 2 mới khác (idx 171, 172) cũng 5 lines. Cần quyết: 5 lines có chấp nhận cho Part 2 hay bổ sung dòng thứ 6.

## CẬP NHẬT 22:52 — map v86/v88 (pin đã sửa, đang chạy lại)
- test_map_unified_v86.js + test_map_unified_v88.js — pin EXPECT: EN pathNode 1807→2048 (+241); ZH 1293→1295 (+2); TC pathV 10→14, pathNode 813→1111, canDo 4→6, chapters 4→6, stageNodes 4→6 (6 chặng, 1104 bước); TP pathNode 889→989 (+100, TP_STAGES 880→980). ZH "khong doi" 1293→1295 cả 2 file.
- EN Band 0 (đo thật bằng probe jsdom): details [data-ch-steps="Band 0"] nay 51 step-row (cũ 11) — 11 bước gốc (10 Viết + 1 Từ vựng) + 40 bước nền tảng mới Đợt A (10 Nghe ngắn + 10 Nghe dài Section 1 + 10 Đọc + 10 Nói); banner chương 1 "0/58 bước (7 mở đầu · 50 Viết + 1 Từ vựng Band 0)"; cổng "đã xong 0/51 bước học, cần 41 bước (= 80%)" (ceil(0.8*51)=41). Đã cập nhật: v86 cổng 9/11→41/51, v86 det86 11→51, v88 summary "Viết Band 0 (11)"→"(51)", v88 sRows 11→51. LƯU Ý: mục vẫn ghi nhãn "Viết Band 0" nhưng nay chứa cả bước Nghe/Đọc/Nói — cần quyết có đổi nhãn hay không (không phải lỗi đếm).
- TC chặng hiện tại (v88): nay là chặng 200 (145 bước), phan xa 292→133, summary "Các bước còn lại (133)"; 11 bước gần giữ nguyên (p14, v381, v405–v409, v382, g40, c4, m200).
- Chạy lại v86 lần 1 bị OOM-kill (144s, 0 output); đang chạy lại với max-old-space 1024, ghi log /tmp/v86_rerun.log.
## CẬP NHẬT 22:52 — v284_cross_fix (phát hiện file đã có người sửa trước)
- test_v284_cross_fix.js trên đĩa (mtime 22:16 19/12, sau giờ suite chạy 20:59) ĐÃ CÓ sẵn các điều kiện v308: "01 so bo/the" EN 574/13783, ZH 441/9650, TC 469/6497, TP 427/8807; "01 nhom trung tho giam" rawGroups 442/193/269/376; "01 dong nghia that van giu" TP rawGroups 376 — do agent khác (nhóm khác) sửa trước, KHÔNG phải tôi. Tôi chỉ sửa tên check "01 nhom trung tho giam" còn ghi số cũ (161/229/160) cho khớp điều kiện mới + ghi chú SUA 19/12 v308. rawGroups = số nhóm nghĩa Việt trùng (≥2 từ khác nhau cùng nghĩa) — EN 161→442, TC 229→269, TP 160→376 do Đợt A thêm thẻ mới tạo nhóm đồng nghĩa mới; ZH giữ 193. Sẽ chạy lại file để xác nhận, dự kiến chỉ còn FAIL 04d (lỗi thật 8).

## CẬP NHẬT 23:06 — map v86/v88 + v284_cross_fix XONG
- test_map_unified_v86.js: **62 checks, 0 FAIL** (chạy lại lần 3 với max-old-space 1536; lần 1 bị system OOM-kill, lần 2 V8 heap OOM ở 1024 sau 60 ok/0 fail — do máy đang chạy song song nhiều test nặng của agent khác; lần 3 xong).
- test_map_unified_v88.js: **72 checks, 0 FAIL** (max-old-space 1536).
- test_v284_cross_fix.js: **77 PASS / 1 FAIL** (tổng 78). Chỉ còn FAIL 04d "ngắn hơn chuẩn" = 0 (cn=3, content=0) — lỗi thật 8 (3 modelNote Q8), KHÔNG sửa test. Các check 01 (bộ/thẻ + rawGroups 442/193/269/376 + đồng nghĩa thật ZH/TP) đều PASS với điều kiện đã có sẵn trên đĩa do agent khác sửa lúc 22:16; tôi chỉ sửa tên check "01 nhom trung tho giam" cho khớp số mới.
## NHÓM TC HOÀN THÀNH 23:06 19/12
- Toàn bộ 35 file được giao đã xử lý xong (expand12/13 không tồn tại). 0 FAIL ở 29 file; còn FAIL thật ở 6 file: v235 (D4), v236 (D4), v242 (C3/C4/D4), v254 (thứ tự chặng 450), v284_tc_fix (explain g40/g42/g43), v152 (w1>s0 đảo), v262 (faithfulness g40–g51), v264 (P6/P7), v273 (W1c/W2b/W2c/W2d/W3b/W3c), test_toeic (trùng thẻ), v266 (EN reading mới / EN speaking Part 2 5 lines / trùng title vai), v284_cross_fix (04d). Chi tiết đầy đủ trong báo cáo cuối gửi parent.
