# AGENT_v308_INTEGRATOR_STATUS.md — Integrator Đợt A v308

Người làm: integrator Đợt A v308 (subagent). Bắt đầu: 19/12/2026 ~16:30.
Live: v307, cache v311. Nháp: cache v310 → bump v312 trước suite. Live dự kiến sau merge PR: v313 (dang.yml +1).

## 0. Baseline cây nháp (đo 19/12/2026, trước khi áp)

| File | md5 | Dòng |
|---|---|---|
| index.html | 61e244761ca1056b598ac9204942bb08 | 41.327 |
| content.js | d9bfd86720dbcd645633fdb0a05fb12b | 45.369 |
| content-new.js | ff0c95d7cc02738b00ab80b3d561f677 | 217.163 |
| sw.js | c52eb10d174cc198e16cb01de493ec4f | cache ielts-cache-v310 |
| config.js | 043c857ebfff78620ec8103239846b98 | — |
| g71_ban_bong_bong.js | bf6fb68294b45c7f91979fe374a03671 | — |
| g71_common.js | 70975ba66a52c2082540bf5becc48922 | — |
| g71_giai_do.js | d7b1e60670a16a160b1333b47befe5e5 | — |
| g71_luyen_go.js | 4cad798f5d92c9853a5ee0012eca73ae | — |
| g71_rong_bay.js | d8863a498701120dd21bf55719bee520 | — |
| g71_rong_lua.js | c912c770fabdaa238d199f6c1c6240ec | — |

File lõi A4: `scratch-v308/A4_TC_A1_C1_data.js` md5 `4872124b00133a24063dcad5572bb81b` — KHỚP md5 F2 yêu cầu. F2 đã nằm trong file lõi, integrator không sửa thêm.

## 1. Thứ tự áp

A1a → A1b → A1c → A1d → A1e-TP → A1e-ZH-TC → A2 → A3 → A5 → A4 Track 5 → A4 EN C2/Band 0 → A4 TC core → A4-b → F1/F2.
(A5 áp sau A3, trước A4 — brief gốc không liệt kê A5 trong dãy chính nhưng A5 thuộc Đợt A.)

Script áp: `scratch-v308/integrator_apply/01_a1a.py` ... `16_pins.py`. Mỗi script dùng helper kiểm neo đúng 1 lần mới thay; sai neo thì DỪNG.

## 2. Các mục BỎ QUA (theo brief + quyết Linh)

1. Thay video Running Man chết `1xcTXCHQTgs` bằng bản Việt `pMp6dAlTXT0` — Linh quyết 13:44 KHÔNG áp; để slot trống, guard tự ẩn. A5 §1 bỏ hẳn.
2. 4 slot assimilation `pronAdv:assimNP/assimDG/assimTK/assimDB` để trống — nội dung viết đã phủ.
3. V-BB-3 (1.000 động từ Hàn) — patch CHƯA CÓ (OCR đang chạy); chờ patch riêng, không đợi.

## 3. Quyết định của integrator (cần parent rà)

### D1. Xung đột `var TC_STRATEGY` (A1a vs A3)
Cả A1a (Part 1/2/6, bước x0/x1/x2, kind "strategy") và A3 (Part 3/4/7, bước t0/t1/t2, kind "strat") đều khai báo `var TC_STRATEGY`. Áp nguyên văn thì khai báo sau ghi đè khai báo trước.
**Quyết:** đổi tên mảng A3 thành `TC_STRATEGY_P347`, giữ nguyên 3 bài Part 3/4/7, chỉ số 0–2, tiền tố bước `t`, kind `"strat"`, lessonId `tcStrat:`. Sửa 2 chỗ dùng biến trong patch A3 (tcStepMeta nhánh k==="t", nhánh render kind==="strat").
Thêm nhánh `tcTpStepQuiz` cho kind `"strat"` (A3 không nhắc; nhất quán với A1a E9):
`if (m.kind === "strat") { var st2 = TC_STRATEGY_P347[m.ref]; return st2 ? (st2.quiz || []) : null; }`

### D2. Migration `tcEntryPlaced` (A4 TC core)
Chặng 200 chèn ở đầu `TC_STAGES` làm stage lưu cũ (0–3) lệch 1 chặng.
**Quyết:** migration một lần, cờ lưu trong chính object `tcEntryPlaced` (đi theo object qua mọi đường đồng bộ):
- Thêm hàm `migrateTcEntryStage308(st)` gần các hàm migrate hiện có; gọi trong `loadState` cùng chuỗi migrate hiện có.
- Nếu `st.tcEntryPlaced` tồn tại, `stage` là số, chưa có `st.tcEntryPlaced.v308` thì `stage += 1`, đặt `v308: true`.
- Nơi tạo placement mới thêm `v308: true` vào object để placement mới không bị bump ở lần load sau.

### D3. A2 TP wiring + bộ tiếp tố
Kiểm trước khi áp: TP roadmap có tự nhận set mới không, hay cần thêm bước vào `TP_STAGES`. Bộ tiếp tố "Tiếp đầu ngữ / tiếp vĩ ngữ" mặc định append như vocab, ghi rõ quyết định. (Kết quả kiểm ghi ở §4 mục A2.)

### D4. A3 — nhánh render "strat" sao chép từ nhánh "gram"
- Đổi đúng 3 chỗ theo patch A3: `TC_GRAMMAR[m.ref]` → `TC_STRATEGY_P347[m.ref]`; eyebrow 2 chỗ → `"TOEIC · CHIẾN THUẬT · PART " + g.part`; key trạng thái + lessonId: `lessonId: "tcGram:"` → `"tcStrat:"`, `data-gram-rule="tc:"` → `"tcStrat:"`, `gramRuleOpenAttr("tc:"` → `"tcStrat:"`, `gramRuleWire(app, "tc:"` → `"tcStrat:"`, `videoSlotIf("tcGram:"` → `"tcStrat:"` (A3 không có video cho chiến thuật P3/P4/P7 nên slot trống, đúng).
- **Lệch khỏi patch A3 (ghi rõ, 1 chỗ duy nhất):** BỎ nút "Viết câu tự do" + dòng onclick `tcFreeWriteBtn` + dòng "Bước cuối của bài ngữ pháp..." khỏi nhánh strat sao chép. Lý do: nút này mở `openLesson({type:"freeWrite", track:"tc", gramIdx:m.ref})` — với bước strat, m.ref là chỉ số 0–2 vào TC_STRATEGY_P347, sẽ mở nhầm bài ngữ pháp g0/g1/g2; câu chữ "Bước cuối của bài ngữ pháp" cũng sai ngữ cảnh chiến thuật. Nhất quán với A1a E8 (nhánh strategy không có nút này). Patch A3 liệt kê "giữ nguyên" là ví dụ nghe/quy tắc/quiz/nút Xong — không nêu nút viết tự do.

### D5. Số thẻ TOEIC trong `BK_FORMAT_TC`
Patch A3 ghi 5.473 thẻ (số kho lúc viết patch). Sau toàn bộ Đợt A kho TC = 5.473 + 8 (A1e-ZH-TC) + 248 (A4) + 768 (A4-b) = 6.497 thẻ. Integrator cập nhật con số này theo số đo runtime cuối cùng (script 15), không giữ 5.473.

### D6. A1c — khối details render
Details "Chi tiết khẩu hình · Mẹo · Lỗi hay gặp" chỉ hiện khi entry có trường `mouth` (mới của ZH/TP) — EN không đổi (EN đã có mẹo trong mouthLines qua pronFlowMouthLines). Passthrough TP bắt buộc trong `tpPronAllSounds()` đã áp.

### D7. A2 TP — nối bước học vào TP_STAGES (không chỉ append thẻ)
`vocabGroupsHTML` chỉ liệt kê bộ từ có trong `TP_STAGES[].steps` (lọc id "v"), và lộ trình cũng đi theo `TP_STAGES`. Chỉ append 100 bộ TP mới thì 3.328 thẻ không hiện ở Luyện tập lẫn lộ trình — "đủ" chỉ nằm trên dữ liệu, người học không chạm tới. EN thì `rbBuildChSteps` tự nhận set mới theo `band` nên không cần wiring thêm.
**Quyết:** sau khi append 100 bộ TP (chỉ số mới 327–426), nối bước "v" vào đúng chặng theo mapping của lead A2 (chặng N = TP_STAGES[N], Hangul là chặng 0):
- Chặng 1 (Cấp 1): A-01 (v327–v332) + A-PH-01 (v339–v340) = 8 bước, chèn trước "k1".
- Chặng 2 (Cấp 2): A-02 (v333–v338) = 6 bước, chèn trước "k2".
- Chặng 4 (Cấp 3, TP_STAGE_EXPAND16_L3): L3 (v341–v374) = 34 bước, chèn trước "k4".
- Chặng 5 (Cấp 4, TP_STAGE_EXPAND16_L4): L4 (v375–v426) = 52 bước, chèn trước "k5".
- Bộ tiếp tố ("Tiếp đầu ngữ / tiếp vĩ ngữ thường gặp" trong L3-01/L4-01) GIỮ Ở vocab như append — không có cấu trúc bài ngữ pháp cho tiếp tố, chuyển sang ngữ pháp phải bịa wiring mới.

### D8. A2 EN — append ở CUỐI content-new.js, KHÔNG phải cuối content.js (lệch chỉ dẫn lead, có lý do S0)
Lead A2 ghi "EN vào CONTENT.vocab (content.js)". Nhưng content.js chỉ định nghĩa 89 bộ đầu; content-new.js push thêm 333 bộ (tổng base 422, +1 bộ phụ = 423). Trong content-new.js có 2 lệnh push thẻ bằng CHỈ SỐ CỨNG: `CONTENT.vocab[421].cards.push(...)` (dòng 217415, thẻ million/twenty-*) và `CONTENT.vocab[371].cards.push(...)` (dòng 217417, thẻ shambles), chạy lúc nạp. Append 151 bộ A2 vào cuối content.js sẽ đẩy mọi bộ của content-new.js lệch +151 → 2 lệnh trên đẩy thẻ vào NHẦM bộ (lỗi S0), và các pin `vocabPos:169/170/...` cũng lệch. **Quyết:** append 151 bộ EN vào CUỐI content-new.js, sau IIFE bộ phụ (suppIdx giữ nguyên 422, mọi chỉ số cũ 0–422 giữ nguyên). Ý đồ của lead ("nối vào cuối, không đánh lại số") vẫn được giữ; chỉ đổi vị trí cuối để không lệch chỉ số. `rbBuildChSteps` chạy lúc runtime sau khi nạp hết script nên vẫn nhận đủ 151 bộ mới theo `band`.

Details "Chi tiết khẩu hình · Mẹo · Lỗi hay gặp" chỉ hiện khi entry có trường `mouth` (mới của ZH/TP) — EN không đổi (EN đã có mẹo trong mouthLines qua pronFlowMouthLines). Passthrough TP bắt buộc trong `tpPronAllSounds()` đã áp.

## 4. Tiến độ (ghi sau từng bước lớn)

- [x] 19/12 ~16:30 — Đọc xong toàn bộ tài liệu áp patch; kiểm neo trên cây thật; ghi baseline + quyết định D1–D6.
- [x] A1a — E1–E9. Verify 16/16 PASS. md5 sau áp: index.html `18dbfc432a9cde9c2fe04f221649041e`, content-new.js `06d1bdf5dc71e99e05ba19461cca539c`.
  - Lưu ý đo runtime: số bước TC_STAGES sau A1a = [306,172,190,143] = 811 (= 808 + 3 bước x). Số 258/122/140/95 trong a1a_APPLY.md §6 KHÔNG phải runtime `.steps.length` (đếm theo cách khác) — pin TC phải dùng số runtime.
- [x] A1b — 5 bước. Verify 10/10 PASS. md5 sau áp: index.html `6a1477d1d26370775471b7fb4e5b4d57`, content-new.js `74d947a413cc56e8b6d326574d0ea7ff`.
  - Lưu ý: lần chạy đầu chết ở SỬA 3b do neo thụt 8 khoảng trắng (thực tế 6) — đã sửa neo thành 3 dòng có dòng tpSpeakSec phân biệt TP/TC; bước 1 (chen dữ liệu) đã ghi trước khi chết nên script có guard bỏ qua khi chạy lại. File dữ liệu A1b có chuỗi neo nằm trong comment header nên sau khi chèn, chuỗi neo xuất hiện 2 lần trong content-new.js (1 dòng thật + 1 comment) — không ảnh hưởng.
  - Lưu ý probe: các mục Luyện tập TP được park vào `practiceLazyParked["tp:G4"]` (lazy cluster), không nằm trực tiếp trong innerHTML của #app.
- [x] A1c — chạy lại apply trên cây hiện tại (62 ZH + 51 TP), diff sạch (chỉ 62+51 dòng entry), verify lead 19/19 PASS, chép patched lên nháp, thêm render details + passthrough TP (verify render 8/8 PASS: details đóng mặc định, có "Lỗi hay gặp", TP có exMore). md5 sau áp: index.html `a7cbe65d5e04159182340e1571e688b5`, content-new.js `65fe1157a234d1c6dc2b2c78142d9919`.
- [x] A1d — data + S1–S8. Verify lead 32/32 PASS (zhFullSeq 1292→1294, chặng 1 [pinyin, bộ thủ, chiết tự], cổng 80% tính cả 2 bước mới, render + nút xong). md5 sau áp: index.html `a84a819605ab7a05eb564385a816152d`, content-new.js `ae8d9b8731d6597a7aebb78560b36057`.
- [x] A1e-TP — +614 thẻ (TP 4.865 → 5.479), +3 topic (582/8/24), 0 trùng (w,vi). Verify runtime OK.
- [x] A1e-ZH-TC — ZH 9.650, TC 5.481, verify lead DU 100% (60/60 + 10/10 + 84/84). md5 content-new.js sau A1e: `a876aa16e3594c3a7b785dbc10892121`.
- [x] A2 — EN 151 bộ/5.231 thẻ (CONTENT.vocab 423→574 bộ, 8.552→13.783 thẻ), TP 100 bộ/3.328 thẻ (TP_VOCAB 327→427 bộ, 5.479→8.807 thẻ). Verify 19/19 PASS: rbBuildChSteps nhận đủ 151 bộ mới theo band (16/25/48/62); TP wiring vào chặng 1 (+8), 2 (+6), 4 (+34), 5 (+52), bước mới đứng trước bước kiểm tra k; chỉ số cũ nguyên vẹn (bộ phụ vẫn 422, bộ 421 vẫn có million, bộ 371 vẫn có shambles). md5 content-new.js sau A2: `29675ceec428e02810cbf55d2bccd2d5`.
- [ ] A3 — strategy P347 + Format 3 track + render viewStandards.
- [ ] A2 — EN 5.231 + TP 3.328 thẻ; kiểm wiring lộ trình.
- [x] A3 — strategy P347 (3 bài, quiz 3 câu/bài) + Format 3 track (mỗi 6 mục) + viewStandards 4 khối. Verify 13/13 PASS: TC_STAGES [306,173,192,143] = 814; t0/t1/t2 đúng vị trí; TC_STRATEGY A1a nguyên vẹn 3 bài; render t0 có eyebrow PART 3 + ví dụ + details, không nút Viết câu tự do. md5 sau áp: index.html `cc6865f89ca304573d4c5e01c4b29479`, content-new.js `7e6c5e9b3fd8aeb7f29a17f4d01d602a`.
  - Lưu ý: 2 lần chạy script (lần 1 chết ở assert eyebrow do pattern có dấu nháy thừa; lần 2 có guard bỏ qua bước 1–3 đã ghi đĩa). Số thẻ TOEIC trong BK_FORMAT_TC (5.473) chưa sửa — chờ số runtime cuối ở bước pin (D5).
- [x] A5 — tp-w12/tp-w18 (mới, UmTDH5XXTXE/CBpO0JSrq34) + pronAdv:wouldYou (5ggehofeWcI 683–810) / been (li5BZ9wRFjU 347–464) + regionPoolNote (sửa chữ + gắn gọi trong showMap). Đếm sau áp khớp patch: tp-w12=1, tp-w18=1, ID mới=2, wouldYou/been=2, assimilation=0, poolNote call=1, "từ gõ được" trong return=0. md5 sau áp: content-new.js `6745455a4aceb1b99e25eb64a5d04830`, g71_rong_lua.js `b0a4b30f7a5b089159ffa2d6f0be6fbe`.
  - Deviation bắt buộc: §1 Running Man KHÔNG áp (Linh quyết 13:44) — `1xcTXCHQTgs` vẫn 1 lần, `pMp6dAlTXT0` = 0; 4 slot assimilation vẫn trống (chỉ có videoSlotIf gọi).
- [x] A4 Track 5 — 126 ví dụ + 6 bài Nghe hiểu + Đọc W3 vào pool (c2 21→45, tổng 143) + cổng 80% thật + mục Nghe ở Luyện tập. Verify 21/21 PASS: T5_VOCAB 9 bộ/157 thẻ, 157/157 có ex, 126 có exv; T5_LISTEN 6 bài/18 câu (why trích đúng câu script — 1 câu why bài 4 câu 2 trích mệnh đề "My bedroom is small" trong câu có dấu phẩy, không phải lỗi); pool 57/41/45, key duy nhất 143, c2 20 MC + 25 SA, 24 câu có passage; cổng W1/W2 11/13, W3 7/8; màn khóa khi chưa đủ, mở lại khi đã qua; G3 có mục "Nghe — 6 bài" 6 nút; đáp án khóa tới khi bấm Nghe; trả lời hết hiện lời thoại, không đổi t5Done. md5 sau áp: index.html `4a24c54f68a9e0806210e66d1ab7cc9f`, content-new.js `f5a22bcdf68907a60ca21fb77ef1ffe0`.
  - Lưu ý: lần verify đầu 2 FAIL đều do probe (thiếu track5-pic.js; check why quá chặt theo chuỗi literal) — đã sửa probe, không sửa dữ liệu.
- [x] A4 EN C2 + Band 0 — append data C2 (5 kho +10 mỗi kho: 266/174/204/169/178) + 40 bài Band 0 vào lộ trình (11→51 bước, ngưỡng 41) + sửa RB_STAGE_INFO Band 0/Band 8,5. Verify 18/18 PASS: rbChSteps Band 8,5 = 160 (đủ 4 kỹ năng ×10), Band 0 = 51 (Viết 10, Nghe ngắn/dài 10, Đọc 10, Nói 10, Từ vựng 1 ở vị trí 1), doneKey theo chỉ số bài trong kho, Đọc C2 703–803 từ/bài, Speaking Part 2 có trường `time`, chapterTestQuestions Band 8,5 có nguồn Đọc/Nghe dài.
  - Lưu ý: lần verify đầu 10 FAIL đều do probe (dùng `CONTENT` thay vì `__C` vì content.js khai báo `const`; check doneKey "write:0" sai vì doneKey gắn theo chỉ số thật trong kho; check learn Band 0 đòi câu mới ở đầu trường) — đã sửa probe, không sửa code.
  - CỜ: mẫu số cổng Band 0 11→51 (ngưỡng 9→41) là thay đổi hành vi — cần Linh/coordinator xác nhận khi duyệt v308.
- [x] A4 TC core + A4-b + F1 — 2 chặng mới 200/A1 + 960/C1, mỗi chặng 145 bước (tổng TC 1.104 bước, chặng [145,306,173,192,143,145]); ngân hàng TC_VOCAB 469 bộ/6.497 thẻ, GRAMMAR 52, LISTEN 240, READ 194, SPEAK 18, WRITE 42, PRON 17, ROLE 54, CHECK/EXTRA 6/6; entry test 16 câu (ngưỡng 15/13/10/7/4), mock m200 120 câu/72 phút (tc-mock-a1) + m960 200 câu riêng/120 phút (tc-mock-960); TC_STAGE_GOALS 6; migration tcEntryPlaced stage+1 + v308. Verify 32/32 PASS (verify_a4_tc.js): load OK, mọi bước resolve qua tcStepMeta, F1 (2 câu P6 yếu đã xóa + FIX_F1 2 câu P5 trong R m200), F2 (mọi câu P2 3 lựa chọn, 4 bài P2 C1 giữ đáp án). md5 sau áp: index.html `3af9a51397f282ecc45695479fd4e7b9`, content-new.js `b52b3b6d4e8908e35a98892c652a831c` (sau fix wiring).
  - SỰ CỐ + CÁCH SỬA (13_fix_a4_tc_wiring.py — BẮT BUỘC parent rà): wiring đầu tiên đặt trước TC_CHECK_ALL làm (1) LOAD FAIL toàn cây — IIFE v200 vá TC_VOCAB theo chỉ số, bộ 19 thành bộ A1 mới 12 thẻ (wiring append 88 bộ giữa EXPAND3 và EXPAND4 đẩy lệch +88); (2) TC_STAGES runtime [191,310,172,191,95,145] — unshift chạy trước 2 IIFE insertKind chèn bước theo chỉ số chặng [0..3]. ĐÃ SỬA: dời toàn bộ wiring ngân hàng + TC_STAGES.unshift/push xuống sau push TC cũ cuối cùng (TC_ROLE.push tc-role-36, ~dòng 220889), sau mọi EXPAND + insertKind + IIFE v200/v266; chỉ giữ 3 dòng CHECK trước TC_CHECK_ALL. Sau sửa: lens đúng [145,306,173,192,143,145], v381/g40/l160/r130/s12/w28/p13/o36 đúng bộ mới, bộ 19 lại 15 thẻ.
  - SỬA LỖI PATCH A4B §4.2 (kiểm chứng bằng nội dung thật): §4.2 bảo unshift B_A1 vào đầu TC_CHECK_EXTRA — SAI, vì TC_CHECK_ALL ghép theo chỉ số bước kiểm tra (c4 = chỉ số 4 = chặng 200; TC_CHECK append nên [450,600,750,900,200,960]). Đã đo trước sửa: c0 (chặng 450) nhận câu extra A1 ("They ___ my friends."), c4 (chặng 200) nhận câu extra chặng 900 (thì tương lai hoàn thành). ĐÃ SỬA: B_A1 PUSH (chỉ số 4, cặp đúng c4), B_C1 PUSH (chỉ số 5, cặp đúng c5); verify có check cặp (ALL[4].qs[10] = câu đầu B_A1, ALL[0].qs[10] ≠ B_A1, ALL[5].qs[10] = câu đầu B_C1) — PASS.
  - Deviation: m200 đi thẳng giá trị cuối F1 (P5 18/P6 10 + FIX_F1), bỏ qua trạng thái trung gian A4-b §4.3 (P5 16/P6 12); comment rừng v114 sửa thêm "4 sương mờ" → "4–6 sương mờ" (chỉ comment). 2 FAIL đầu của verify đều do probe (GRAMMAR[39] thực ra là bài V262, push đơn "Phân từ làm tính từ" ở chỉ số 34; localStorage migration phải đặt tcEntryPlaced ở cấp cao nhất, không lồng trong "state") — đã sửa probe, không sửa code.
- [ ] A4 TC core — 2 chặng A1 (200) + C1 (960): 62 bước/chặng, dịch chỉ số stage cũ, entry test 12→16 câu, mock m200/m960, TC_STAGE_GOALS.
- [ ] A4 Track 5 — 5 việc.
- [ ] A4 EN C2/Band 0 — C2 50 bài, Band 0 51 bước, Band 8,5 160 bước.
- [x] A4 TC core + A4-b + F1 — xem mục [x] A4 TC core ở trên (verify 32/32 PASS sau fix wiring).
- [x] A4-b — đã gộp trong mục A4 TC core ở trên (145 bước/chặng, 1.104 bước).
- [x] F1 — đã gộp trong mục A4 TC core ở trên (2 câu P6 yếu đã xóa + FIX_F1; F2 đã trong file lõi).
- [ ] Bump cache v310 → v312 (sw.js).
- [ ] Cập nhật pin test (T5, TC, TP G4, A1d, cache/md5, BK_FORMAT_TC).
- [ ] P0: test_p0_banned_ids.js (39/39) + test_p0_rule_sweep.js (đúng 11 FAIL đã biết).
- [ ] Full suite run_suite_v308.sh + test_p0_provenance_gate.js + p0_suite_log_health.js.
- [ ] Báo cáo parent.

## 5. Kết quả kiểm runtime (ghi khi đo)

(Chưa đo — ghi sau từng bước.)

## 6. Sau verify A4-TC — sửa crash + khảo sát bump (19/12 tối)

### 6a. SỰ CỐ: test_expand18_ielts.js CRASH — đã sửa bằng cách dời literal
- Nguyên nhân gốc: `loadWindow()` của nhóm test expand18 nạp index.html HIỆN TẠI với content-new.js BACKUP cũ (31/10/2026) để so sánh lát cắt cũ. A4 bước 7e/7f thêm tham chiếu inline index.html → 2 symbol MỚI của content-new.js (`TC_ENTRY_QS_ADD`, `TC_STAGE_GOALS_ADD`) không có trong backup → `ReferenceError: TC_ENTRY_QS_ADD is not defined`, test chết lúc nạp. Trong trình duyệt thật 2 file luôn cùng phiên bản nên không phải lỗi web — chỉ là tương thích harness.
- Cách sửa (script `scratch-v308/integrator_apply/14_move_entry_goals_literals.py`): dời NGUYÊN VĂN 2 literal từ content-new.js sang index.html inline, ngay trước chỗ dùng (ENTRY trước push.apply dòng ~35385; GOALS trước unshift/push dòng ~38612). Dữ liệu giống hệt (trích bằng scanner đếm ngoặc, không gõ tay). Kiểm hình dạng bằng node: ENTRY đúng 4 mục, mỗi mục đủ 4 lựa chọn + why; GOALS đúng 2 mục. Comment khối A4 ở content-new.js đã ghi chú "(literal da chuyen sang index.html 19/12)". Các _ADD khác chỉ dùng trong content-new.js nên ở yên.
- md5 sau dời: index.html `069a1b0eb77bdb9d49c73d58ac3a5b6d`, content-new.js `56a0d5654d8dbd6c5c3dbf890fb7f865`. `node --check` content-new.js OK; inline index.html OK (trích <script> rồi check — `node --check` không nhận .html, script lần đầu chết ở bước này nhưng file đã ghi đĩa nên chỉ sửa bước check rồi kiểm lại, không chạy lại move).
- Sau dời: test_expand18_ielts.js chạy được (không crash nữa): TONG 40 PASS, 4 FAIL — cả 4 đều là pin cũ do A4-EN C2 (+10 bộ Nghe/Nghe dài/Viết/Nói): đếm LP 90→100, W 54→64, S 39→49, LS 3→13, tổng 186→226; LP_SEC chưa có Band 8,5; check 5 câu chưa có nhánh cho bộ C2; LS check vẫn đòi đúng 3 bộ. Xem §6c.
- test_expand18_toeic.js: TONG 23 PASS, 17 FAIL — xem §6c. Cả 2 file đều cần cập nhật pin, không phải lỗi nội dung (chưa thấy lỗi thật nào trong 21 FAIL này; vẫn phải đọc từng check trước khi sửa pin).

### 6b. Khảo sát bump cache (đã xong, chưa bump)
- sw.js dòng 14: `var CACHE_VERSION = "ielts-cache-v310";` — CHỈ 1 chỗ. Chuỗi version-history trong sw.js DỪNG ở v299 (grep `v30x/v31x` chỉ còn 1 hit là chính `v310`): các bump v300–v310 chỉ đổi chuỗi, KHÔNG thêm comment — nên bump v308 cũng CHỈ đổi chuỗi, không thêm comment v308 (test_expand18_ielts.js strip comment tới v299 + đổi v310→v208 rồi so byte với backup-v209-pre; thêm comment mới sẽ làm vỡ so byte đó).
- 197 file test_*.js (top-level) chứa `ielts-cache-v310`; 7 file pin md5 sw.js cũ `c52eb10d...` (test_expand18_toeic.js:665, test_ui_fix_20261031.js:203, test_v266_cross.js:40, test_v266_en.js:45, test_v266_tc.js:44, test_v266_tc_dedup.js:48, test_v266_tp.js:41 — đều `swMd5 === "..."` dương, kèm comment SUA v307).
- Quét assert PHỦ ĐỊNH: mọi slot phủ định đều là phiên bản CŨ (v304/v299/v280/v267/v268/v128), KHÔNG có slot phủ định nào là v310; mọi slot v310 đều dương (`includes`/`indexOf >= 0`/`match === 1`). test_v124 từng bị bulk bump thay nhầm slot phủ định (đã sửa tay trước đây: slot phủ định là v299, dương là v310). test_v129 `oldCache = "ielts-cache-v128"`. → bulk replace v310→v312 trên test top-level AN TOÀN, nhưng sau bump phải chạy lại probe mới + kiểm riêng assert phủ định (bẫy v228).
- Chỉ thay file test top-level (`./test_*.js`); KHÔNG động vào scratch-*/backup-* (374 file chứa v310 kể cả scratch — đó là bản sao cũ, để yên).
- BK_FORMAT_TC: chuỗi duy nhất `5.473` trong content-new.js là "...tổng kho từ TOEIC của web là 5.473 thẻ." → sửa thành 6.497 ở bước bump (D5, số đo runtime đã verify 6.497).

### 6c. Pin phải cập nhật (đo runtime thật, chưa làm)
- **test_expand18_toeic.js (17 FAIL)**: (1) `SCORES = ["450","600","750","900"]` đã lỗi thời — chặng giờ là [200,450,600,750,900,960], `stageOf` trả chỉ số; g0–g21 lệch hết vì chỉ số dịch +1; `G.slice(22)` giờ 30 trạm (g22–g51) thay vì 18 — trạm mới g40–g51 (A1/C1) cần kiểm level == SCORES[stage]. (2) lens [145,306,173,192,143,145] = 1.104; needRound (d nhỏ nhất mà round(d/total*100)>=80) = [116,244,138,153,114,116]; ceil = [116,245,139,154,115,116]. (3) perPart tích lũy + tổng Nghe/Doc trong lộ trình (160/160, 130/130 → đo lại: Nghe 240, Đọc 194); check thứ tự trong loại + MOVED (g3:0,g4:1,g5:1,g7:2,g8:2,g9:1,g10:2 → chỉ số mới +1). (5) chip Tiếp theo lúc đầu = p13 (bước đầu chặng 200) thay vì p0; check "xong hết chang 450 → 600 mở, Tiep theo = p1" phải đánh dấu xong cả chặng 0+1 rồi kiểm tcStageOpen(2) + next p1. (6) prefix TC_LISTEN/READ/VOCAB (+80/+64/+88 bộ, cập nhật liệt kê phiên bản); TC_CHECK_ALL deep-equal backup VỠ theo thiết kế (stage dịch 0→1,1→2,2→3,3→4 + 2 mục mới c4/c5 + EXTRA B_A1/B_C1) — viết lại check so sánh 4 mục cũ (qs giữ nguyên, stage+1) + 2 mục mới; "tram cu ten + quiz" (g34 thêm trường `mistakes` ở A1a — kiểm xem so sánh có bao gồm trường mới không).
- **test_expand18_ielts.js (4 FAIL)**: đếm LP/W/S/LS như §6a; LP_SEC thêm `"Band 8,5": ["Section 3", "Section 4"]` (10 bộ C2 mới: 5 bài giảng Section 4 + 5 thảo luận Section 3 — kiểm lại từ dữ liệu); check 5 câu cần nhánh cho bộ C2 (đọc cấu trúc 10 bộ Nghe C2 mới: số câu/loại câu); LS check: 13 bộ, 2 Band 0 S1 + 1 Band 3,5 S2 cũ + 10 Band 8,5 mới.
- **Entry pins 12→16 câu** (5 file): test_kd_zh_tc.js:319; test_v125d_entry_tc_tp.js:167 + dòng 171 fn-tc-stage (ngưỡng mới /16: 0–3→0, 4–6→1, 7–9→2, 10–12→3, 13–14→4, 15–16→5); test_v134_zh_entry.js:199–200 (D1 12→16; D2 tcEntryStageFor(12,12)→(12,16)=3, (0,12)→(0,16)=0); test_v217_entry_tc.js:166–167 ((10,16)=3, (3,16)=0); test_v291_wave3_entry.js:376–379 ((11,16)=3). 4 câu mới đã kiểm đủ 4 lựa chọn + why (script 14).
- **Còn lại (§6 cũ)**: v289 T5 (c2 21→45, 119→143, 6 MC+15 SA → 20 MC+25 SA); A1d (danh sách trong a1d_APPLY.md §3); EN (vocab 423→574 bộ, 8.552→13.783 thẻ; Band 0 11→51 bước, ngưỡng 9→41; Band 8,5 110→160 bước; 5 kho +10 mỗi kho); TP G4 +19 nút (A1b); Format (3 mảng mới, mỗi 6 mục; viewStandards 4 khối); video (tp-w12/tp-w18/pronAdv mới); pin cache/md5 (theo §6b).

## 7. Pin Đợt A + sửa E4 (D9/D10) — 19/12 tối

### 7a. Kết quả test entry sau script 16 (đã chạy)
- test_kd_zh_tc.js: 4 FAIL pin đếm TC (roadmap 4 chang, tong 808, s* 12, w* 28) — đã sửa ở §7c.
- test_v125d_entry_tc_tp.js: TONG 58 PASS, 7 FAIL — TẤT CẢ đều là E4 (4 kỹ năng), không phải mini entry: tc-result-text, tc-nextstep-900, tc-home-next, tc-home-goes-p3, tc-result-450, tc-nextstep-450, tc-nextstep-750. Mini entry (data-tc-16qs, fn-tc-stage) PASS.
- test_v134_zh_entry.js: 28 PASS, 0 FAIL. test_v217_entry_tc.js: TOTAL 16 FAIL 3 (N2, N5b, N7 — đều E4). test_v291_wave3_entry.js: TOTAL 28 FAIL 0.

### 7b. D9 — E4 (4 kỹ năng) bị hạ 1 chặng do tcEntryStageFor dùng ngưỡng 16 câu — ĐÃ SỬA (cần parent rà)
- Nguyên nhân gốc: A4 bước 7e đổi `tcEntryStageFor` sang ngưỡng tuyệt đối của bài mini 16 câu (0–3→0, 4–6→1, 7–9→2, 10–12→3, 13–14→4, 15–16→5), nhưng E4 (`E4_TRACK_CFG.tc`, `eqTotal: 12`) DÙNG CHUNG hàm này với tổng 12 → E4 tối đa chỉ tới stage 3, và stage 3 giờ là 750 (trước là 900); làm đúng hết → 200 (trước 450); chang 4–5 không tới được. Đây là tác dụng phụ không có trong patch A4 (lead không động E4, `eqTotal` vẫn 12).
- Bằng chứng thiết kế: chính `maxNote` của E4 ghi "Bài kiểm tra này xếp tối đa tới Chặng 900. Nếu bạn cao hơn, hãy làm thi thử để đo chính xác hơn." → trần E4 là 900 theo thiết kế.
- Cách sửa (index.html, E4_TRACK_CFG.tc `stageFor`): `Math.min(tcEntryStageFor(eq, total) + 1, 4)` — khôi phục ĐÚNG nhãn cũ: 0–3→1 (450), 4–6→2 (600), 7–9→3 (750), 10–12→4 (900); cả nhãn từng kỹ năng (Nghe/Đọc/Nói/Viết) lẫn nhãn chung đều về đúng giá trị trước A4; chỉ chỉ số stage +1. Kèm comment SUA D9 trong code.
- Hệ quả pin (chỉ đổi chỉ số stage, nhãn giữ nguyên): v125d tc-placed-450 stage 0→1, tc-placed-750 2→3, tc-placed-900 3→4; v217 N5b stage 2→3, N6 3→4, N7 0→1; kd KD-tc-entry-place 3→4. N2 (e4SkillLevel) PASS không cần sửa.
- Kết quả sau D9: test_v217 TOTAL 16 FAIL 0; test_v125d TONG 64 PASS, 1 FAIL (chỉ còn tc-placed-900, đã sửa 3→4 ở 17c, chưa chạy lại); test_kd còn 1 FAIL KD-tc-entry-place (đã sửa 3→4 ở 17c, chưa chạy lại). Nếu parent muốn hành vi khác (giữ E4 hạ 1 chặng: đúng→200, tròn→750), chỉ cần revert 1 dòng `stageFor` + revert 6 assert stage trên — KHÔNG sửa nhãn nào khác.
- Script: `scratch-v308/integrator_apply/17_e4_and_kd_pins.py` (D9 + v125d + v217), `17b_kd_pins.py` (kd: roadmap 4→6 chang + ["200","450","600","750","900","960"], tong buoc 808→1104, s* 12→18, w* 28→42), `17c` (2 assert stage 3→4 còn lại, chạy inline).

### 7c. D10 — 10 bộ Nghe ngắn C2 thiếu trường `translation` — ĐÃ BỔ SUNG (cần verifier kiểm)
- Phát hiện: 90 bộ LPn cũ (idx 74–163) đều có `translation`; 10 bộ C2 mới (idx 164–173) KHÔNG có — file dữ liệu A4 của lead bỏ sót trường này. Check 5 câu của test_expand18_ielts.js đòi `x.translation` cho mọi bộ LPn nên FAIL. Bộ Nghe dài C2 (listening, LSn) chỉ có {section, topic, text, band} là ĐÚNG thiết kế (LS check chỉ đòi 4 trường đó).
- Cách làm: dịch 10 đoạn văn EN→VI (bản dịch ở `scratch-v308/integrator_apply/c2_listeningplus_translations.json`), chèn bằng script node `18_c2_translations.js` (đếm ngoặc theo chuỗi, chèn sau `]` đóng của mảng questions, đúng định dạng `,\n     "translation": "..."` như các bộ cũ). Kiểm: 10/10 translation trong khối C2, `node --check content-new.js` OK.
- md5 content-new.js sau chèn: `1a8cab5b2206479e8c9e0f3c76ba9936`. Đây là NỘI DUNG MỚI do integrator soạn (không có trong patch lead) — verifier Đợt A phải đối chiếu từng bản dịch với đoạn gốc trước khi coi xong.

### 7d. Pin expand18 + v266_tc (script 19/20/21, đang chạy lại)
- **test_expand18_ielts.js (script 19)**: đếm LP/W/S/LS 90/54/39/3→100/64/49/13 (tong 186→226); LP_SEC += `"Band 8,5": ["Section 3", "Section 4"]` (5 bài giảng S4 + 5 thảo luận S3, đo runtime); thêm `isC2Set` + nhánh C2 trong check 5 câu (5 câu, MC 3–4 + COMP/SA 1–2, MC 4 lựa chọn phân biệt + why, COMP/SA có answer + why, đủ text + translation — nhánh CHẶT, không nới lỏng); LS check 3→13 (2 Band 0 S1 + 1 Band 3,5 S2 + 10 Band 8,5 S4). Lưu ý: check đếm so `LPn.length === 90 && WRn.length === 54 && SPn.slice(0,21).length === 21 && SPn.length === 39 && LSn.length === 3` (không phải chuỗi "90/54/39/3").
- **test_expand18_toeic.js (script 20/20b)**: SCORES 4→6 chặng ["200","450","600","750","900","960"]; G.length 40→52, slice(22,40) so với NEW12 (18 trạm cũ), rowsNew kiểm cả 30 trạm; lens [145,306,173,192,143,145]=1104, needRound [116,244,138,153,114,116], ceil [116,245,139,154,115,116]; cumL 40→60 mỗi Part, cumR 40/40/50→60/60/74, l/r 160/130→240/194; vòng lặp thứ tự `S[si]`→`S[si+1]` + 2 check cấu trúc mới cho S[0]/S[5] (bắt đầu p, kết c/m, maxRun ≤10, sau Phat am là v; đo runtime: S0 [p13,p14,v381...] kết [o39,c4,m200], S5 [p15,p16,v393...] kết [o43,c5,m960], maxRun 7); MOVED +1 (g3:1,g4:2,g5:2,g7:3,g8:3,g9:2,g10:3); (5) next0 p0→p13 + check mới "xong chang 200 → 450 mở, next p0" rồi mới "xong 450 → 600 mở, next p1"; (6) prefix L +120→+200, R +96→+160, V +94→+182; CHECK_ALL viết lại: 4 mục cũ so sau khi trừ stage 1 + 2 mục mới c4 stage 0 / c5 stage 5, mỗi mục 30 câu; gContentSame G.length 40→52.
- **test_v266_tc.js (script 21b)**: T7 WRITE 28→42 (Q1-5 21, Q6-7 13, Q8 8 — đo từ title/q: mới Q1-5 +6, Q6-7 +5, Q8 +3); T9 ROLE 36→54, 9/chặng x [1..6], turns 212→320; o0-o35→o0-o53, "[9,9,9,9]"→"[9,9,9,9,9,9]"; T10 PRON 13→17, openings + chang 200 (p13,p14) + 960 (p15,p16), chỉ số chang +1; T14 VOCAB 381/5.473→469/6.497; distinct 5.472/trùng 1→6.153/trùng 344 (đo runtime — 344 trùng là do 88 bộ A4/A4-b dùng lại từ chung; verifier lưu ý); (j) L3/L4 40/280→60/420, R4 406→602, P2bad 0, other 0.
- Probe dùng cho các số trên: `scratch-v308/integrator_apply/probe_pins.js` (jsdom, đo runtime thật: lens, cumL/cumR, g40–g51, S0/S5, CHECK_ALL, WRITE/ROLE/PRON, distinct w, choiceCounts, LP translation theo khối 10).

### 7e. Báo cáo child A1d + Track 5 (đã xong, 19/12)
- Child đã cập nhật xong 9 file, ghi ở `scratch-v308/integrator_apply/CHILD_PINS_A1D_T5_STATUS.md`: test_v289 (còn 5 FAIL ngoài phạm vi: A7; C1 EN; C2 ZH; C3 TC; C4 TP), test_v266_zh_game (79/79), test_v269_gateway (12/12), test_zh_stage1 (8/8), test_u7_position_zh (21 PASS/2 FAIL — 2 FAIL là pin EN Chương 1 "0/18 bước" đo thật 0/58), test_home_unified_v92 (79 PASS/1 FAIL — B2b EN, cùng nguyên nhân), test_v205/v253_zh_phase (99/99), test_ui_fix_20261031 §11 PASS 3/3 (file TOTAL 35 PASS/3 FAIL — TOEIC 381→469, TOPIK 324→424, §12 thứ tự chặng TOPIK).
- Việc còn lại từ báo cáo child (pin EN/TC/TP ở các file khác): test_v289 C1 EN (423→574 bộ, 8.552→13.783 thẻ) + C3 TC + C4 TP (8.807 thẻ) + C2 ZH; test_u7_position_zh A1/A2 + test_home_unified_v92 B2b (EN Chương 1 18→58 bước); test_ui_fix_20261031 (TOEIC 381→469, TOPIK 324→424, §12). Lưu ý child: test_ui_fix_20261031 cần heap 4096 (OOM ở heap mặc định).

### 7f. md5 hiện tại (sau D9 + D10, 19/12 tối)
- index.html `613d1534c170bbb9133939c305a4a416` (đổi do D9) · content-new.js `1a8cab5b2206479e8c9e0f3c76ba9936` (đổi do D10) · content.js `d9bfd86720dbcd645633fdb0a05fb12b` (không đổi) · sw.js `74741b55798a648ee13397d998a73379` (cache v312, không đổi) · config.js `043c857ebfff78620ec8103239846b98` (không đổi).

### 7g. D11 — D7 nối bước TP tạo khối từ vựng dài, vỡ quy tắc đan xen §12 — ĐÃ SỬA (cần parent rà)
- Phát hiện: test_ui_fix_20261031.js §12 FAIL "Thứ tự chặng TOPIK đan xen". Đo runtime (probe_tp_runs.js): TP stage 1 maxRun 13 (8 bước mới A-01/A-PH + 5 bước cũ v319–v323 dính liền trước k1), stage 4 maxRun 34 (v341–v374 một khối), stage 5 maxRun 52 (v375–v426 một khối). Giới hạn §12: đoạn cùng loại ≤ 10, kiểm tra cuối, thi thử cuối cùng.
- Nguyên nhân gốc: D7 chèn toàn bộ bước mới thành MỘT khối ngay trước bước kiểm tra k. Hàm `interleaveStage()` có sẵn trong content-new.js KHÔNG xử lý được chặng TP (nó return sớm khi body chứa bước loại s/o/p/h — chặng TP có đủ s/o), nên các chặng TP vốn được xếp tay đan xen, D7 đã phá vỡ thứ tự tay đó. Chặng 2 (khối 6) vẫn đạt ≤ 10 nên để yên.
- Cách sửa (script `scratch-v308/integrator_apply/23_tp_redistribute.py`, sửa TRỰC TIẾP literal bước trong content-new.js): gỡ bước mới khỏi khối, chèn lại dàn đều qua phần thân chặng (trước đuôi k/m), giữ nguyên thứ tự bước cũ VÀ thứ tự bước mới. Khoảng cách giữa các bước mới ≥ 2 bước cũ nên không bao giờ dính nhau; đoạn v dài nhất cũ ≤ 5, +1 tối đa → ≤ 6.
- Kết quả đo lại: stage 1 maxRun 13→5, stage 4 34→3, stage 5 52→4; lens/tổng bước/đuôi k/m không đổi (stage 1 [v322,v323,k1], stage 4 [o32,k4,m1], stage 5 [o33,k5,m2]); `node --check content-new.js` OK. test_ui_fix_20261031.js TOTAL 38 PASS, 0 FAIL (cả §12).
- Lưu ý: 3 bộ video A1e của TP ("TOPIK 1 — 1.280 từ (video)", "TOPIK 2 — 300 từ (video)", "Tiếng Hàn Tổng Hợp Sơ Cấp 1 — Bài 1–2") KHÔNG vào bước lộ trình nên không hiện ở cụm Từ vựng (424/427 nút) — đó là thiết kế từ A1e (bộ video sống ở chỗ khác), không phải lỗi D7; ghi để verifier/coordinator biết.

### 7h. Pin còn lại đã xong (script 22/22b)
- test_v289_track5_vocab.js: TONG 38 FAIL 0. A7 ex 31→157, exv 0→126 (A4-T5 gộp 126 ví dụ; 31 thẻ cũ vẫn chưa có exv); C1 EN 423/8.552→574/13.783; C2 ZH 9.649→9.650; C3 TC 381/5.473→469/6.497; C4 TP 324/4.865→427/8.807.
- test_u7_position_zh.js: 0 FAIL (A1/A2 EN Chương 1 "0/18 bước" → "0/58 bước": 7 mở đầu + 51 Band 0).
- test_home_unified_v92.js: TONG 80 PASS, 0 FAIL (B2b: 11→51 nấc Band 0, banner 0/18→0/58).
- test_ui_fix_20261031.js: TOTAL 38 PASS, 0 FAIL (TC: 4 nhóm/381 nút/385 → 6 nhóm/469 nút/475; TP: 324/331 → 424 nút/431, 7 nhóm giữ nguyên; §12 xem §7g). Lưu ý: file này cần heap 4096 (OOM ở heap mặc định).
- md5 sau D11: content-new.js thay đổi (xem P0/suite); index.html không đổi từ §7f.

## 8. P0 (19/12 tối) + chuẩn bị suite
- test_p0_banned_ids.js: TONG 39 PASS 39 FAIL 0 ✓.
- test_p0_rule_sweep.js: TONG 24 PASS 13 FAIL 11 — ĐÚNG 11 check đã biết (H1, H2, H3a, H3b, H5, I1a, I1b, S2, Q1, L1, L2), KHÔNG có check mới nào FAIL. NHƯNG 6/11 số đếm TĂNG so với baseline (do nội dung Đợt A mang cùng các lỗi đã biết, chưa phải Đợt B): H1 43→63 (+20, thẻ TP -하다 RR sai trong bộ A2 mới), H3a 9→15 (+6), I1a 8→77 (+69, IPA /r/ thường trong kho TC A4 mới TC_VOCAB[381]+), I1b 654→750 (+96), L1 leaks(why-span) 33→45 (P2 items 85, thêm bài Nghe P2 A4), L2 46→66 (+20, thêm 20 bài Nghe P1 A4, tất cả vẫn chỉ 1 mô tả). Không đổi: H2 1, H3b 3, H5 15, S2 4, Q1 1844. Đây là phạm vi Đợt B (sửa đúng), KHÔNG sửa trong đợt tích hợp này; ghi để parent/coordinator biết Đợt B phải xử lý cả phần mới (đặc biệt I1a giờ 77 chứ không phải 8, H1 giờ 63 chứ không phải 43).
- md5 lúc chạy P0: index.html `613d1534c170bbb9133939c305a4a416`, content-new.js `205bf9aa252669c443f437d01020b6ec` (sau D11).
- Suite: 10 log cũ trong scratch-v308/suite_v308/ đều KHÔNG có dòng TONG (chạy dở trước đây) nên runner sẽ chạy lại hết, không bị bỏ qua oan. PROVENANCE-BASE cũ bundle 9c9d32... (cây baseline v307); runner sẽ ghi bundle mới cho cây hiện tại.

## 9. File đặc biệt integrator tự làm (19/12 tối) — script 24/24b/25/26/26b
5 child sửa pin đang chạy nền (EN/TC/TP-ZH/FIELDS-VIDEO/MISC). 10 file FAIL không giao cho child nào, integrator tự làm:

**Script 24/24b (đã chạy, syntax OK):**
- index.html: banner Ch1 "(7 mở đầu · 10 Viết + 1 Từ vựng Band 0)" → "(7 mở đầu · 50 Viết + 1 Từ vựng Band 0)"; câu cefrCoverageHTML "nằm ở 8 bước Chương 1 (mục Bắt đầu), không nằm trong 10 bước này" → "nằm ở 7 bước mở đầu Chương 1, không nằm trong 51 bước này"; comment v288 "18 bước (7 mở đầu + 11 bước học Band 0)" → "58 bước (7 mở đầu + 51 bước học Band 0)".
- p0_canonical.json: band0_steps 11→51 + notes (Chuong 1 tong 58 = 7 + 51).
- test_account_top.js F1: cổng 9/11 → 41/51 (rbGateSteps 11→51; learningSteps vẫn 7).
- test_content_books.js B8: 6 → 24 dòng format (4 track × 6; A3 thêm Format HSK/TOEIC/TOPIK).
- test_v280_numbers_zh.js: tcNew slice(-3) → tìm theo topic (3 bộ số đếm); dup 1→340 (xem D12); TC_STAGES[0]→[1] (bộ số đếm giờ ở chặng 450 = chỉ số 1, 306 bước); lens [304,172,189,143]=808 → [145,306,173,192,143,145]=1104; đếm kho TC 381/5.473→469/6.497, EN 423/8.552→574/13.783, ZH 441/9.649→441/9.650.
- **D12 (quyết định mới, cần parent/coordinator rà):** TC có 340 từ trùng (lowercase) sau A4 — chỉ 1 từ trùng trong kho cũ (stack, có chủ ý v285-008); 339 từ còn lại do 88 bộ A4/A4-b (theo cấp độ A1/C1) dạy lại từ cơ bản đã có trong kho cũ (one/five/chair/call/reply...). Đây là câu hỏi THIẾT KẾ (có cho phép 1 từ ở nhiều bộ theo cấp độ không), không phải lỗi dữ liệu. Script 24 ghi pin 340; khi chạy lại, v280 vẫn FAIL ở check này vì phương pháp đếm của test có lỗi falsy-0 (tcSeen[k]=0 không được đếm) — xem script 26.
- md5 index.html sau script 24/24b: ĐO LẠI ở bước cuối (chưa đo — banner/câu/comment đều đổi nên md5 khác §0).

**Script 26 (v280 còn lại — đã chạy, syntax OK):**
- Sửa lỗi probe đếm trùng: `if (tcSeen[k])` → `if (tcSeen[k] !== undefined)` (từ đầu bộ 0 bị sót: 6 từ, 7 lượt). Pin đúng: **344 lượt trùng** (= 340 từ riêng + 4 từ ở 3 bộ: deadline, overtime, warehouse, delivery).
- HSK2 935→936 (thẻ mới 凳子, gfl 2, A1e-ZH); hsk15_unique_words.txt 5367→5368 (+dòng 凳子, file trên đĩa đã có sẵn 5368 dòng).
- Chạy lại v280 sau script 24 (trước script 26): TOTAL 105 FAIL 3 — đúng 3 mục script 26 sửa (dup, HSK2, hsk15). Chưa chạy lại sau script 26 (chờ lượt chạy tuần tự, tránh OOM — xem dưới).
- test_content_books.js chạy lại: B8 PASS (24 dòng) ✓.
- test_p0_canonical.js chạy lại: TONG 71 PASS 65 FAIL 6 — 5 FAIL là nhãn CEFR Đợt B (không sửa) + **1 FAIL chưa rõ** (cần chạy lại riêng để liệt kê; có thể 1 trong 4 check Band 0 chưa xanh).
- test_account_top.js chạy lại: tail chỉ thấy C1/C2/D1 PASS, chưa thấy TONG — cần chạy lại riêng để xác nhận F1.

**Script 25 (dan_xen — đã chạy, syntax OK, CHƯA chạy lại file):**
- TC +2 chặng mới (200/960) → đối chiếu theo chỉ số backup (cur[i] ↔ bak[i-1], i=1..4); chặng mới chỉ kiểm đan xen + 145 bước; check số chặng TC 6 vs backup 4.
- DOTV308_ADD (key theo chỉ số backup): TC0 [x0,x1], TC1 [t0], TC2 [x2,t1,t2], TC3 []; TP1 [v327-v332,v339,v340], TP2 [v333-v338], TP4 [v341-v374], TP5 [v375-v426] (100 bước A2, đo bằng diff backup+dot → hiện tại).
- DOTV308_HSK_ADD {1: [zhRad:0, zhRad:1]} (A1d); maxRun chặng 1 vẫn 3, badWin 0.
- EN d308 (steps + gate bằng nhau): Band 0 +40, 2,0 +16, 3,0 +25, 4,0 +48, 5,5 +62, 8,5 +50. Lưu ý: 2,0 là +16 không phải +17 vì typing:nentang:54 chỉ là đổi tên từ typing:coban:15 (net 0); 4,5 cũng có 1 đổi tên tương tự (typing:nentang:53).
- TC kết check,mock: cả 6 chặng (200 ket c4/m200, 960 ket c5/m960).
- Probe đo trước khi sửa: TC residual đúng như tính tay (450:+2, 600:+1, 750:+3, 900:+0); TP residual đúng D7 (+8/+6/+34/+52); ZH residual sau khi sửa lỗi remap kép chỉ còn zhRad:0/1 ở chặng 1.

**Script 26/26b (v167 — đã chạy, syntax OK, CHƯA chạy lại file):**
- TC_PRON 13→17; lens 304/172/189/143=808 → 145/306/173/192/143/145=1104; bước đầu mỗi chặng p0/p1/p2/p3 → p13/p0/p1/p2/p3/p15; phát âm mỗi chặng [4,5,2,2] → [2,4,5,2,2,2]; đếm theo loại v469/l240/r194/g52/s18/w42/c6/m6/p17/o54/x3/t3 (+strategy 3, strat 3); bước học mỗi chặng 302/170/187/141 → 143/304/171/190/141/143.
- "Thu tu cac buoc cu": lọc thêm p13-p16/x0-x2/t0-t2; old array 4 → 6 mục [v405,v0,v2,v4,v6,v437] (chặng 200 st[1]=v405, chặng 960 st[1]=v437 sau khi lọc p13-p16).
- tcNextStep khách mới p0 → p13 (khách bắt đầu từ chặng 200). Check "Xong p0 → p4" GIỮ p4 nhưng phải đặt tcEntryPlaced={stage:1} trước khi hỏi (đã đo bằng probe: đặt ở 450 + p0 xong → p4 đúng).
- Section C: TC_STAGES[0] → [1] (chặng 450 giờ là chỉ số 1), đặt placement {stage:1} thay vì null; cổng 80% 242/302 → 244/304 (243 chưa gợi ý → learn[243]=l26; 244 → c0; đã đo bằng probe).
- Section D: xếp chặng 750 stage 2→3, 900 stage 3→4. Bo loc TC 13→17 bài Phát âm. Map 1/302 → 1/304.

**Chưa làm (còn trong 10 file):** test_ai_grading_v104.js (crash qi — chưa đọc code), test_p0_new_content_gate.js (3 FAIL coverage — KHÔNG sửa probe cho xanh, cần đọc cổng), test_v267_home.js (chưa đọc log FAIL), test_p0_rule_sweep.js (chạy lại để xác nhận vẫn đúng 11 FAIL đã biết sau các sửa index.html). test_p0_canonical.js còn 1 FAIL chưa rõ (xem trên).

**Lưu ý OOM (19/12 tối):** chạy 3 file node liên tiếp trong 1 lệnh nền bị OOM-kill 2 tiến trình (VM ~6 GB). Từ nay chạy node MỘT file một lần, không chạy song song với probe khác.

## 10. File đặc biệt — tiếp (19/12 tối): p0_canonical, v267_home, p0_new_content_gate, ai_grading
- **test_p0_canonical.js: TONG 71 PASS 66 FAIL 5** ✓ (sau khi sửa thêm pin trong test: `canon: band0_steps = 11` → 51). 5 FAIL còn lại đều là nhãn CEFR Đợt B (RB_STAGE_INFO Band 4,0 'A2+ → B1-' / 5,5 'B1+' / 7,0 'B2+'; TC_STAGES 750 lưu 'B2' đúng 'B1', 900 lưu 'C1' đúng 'B2') — KHÔNG sửa pin, chờ Đợt B sửa nội dung.
- **test_v267_home.js:** chỉ 1 FAIL (TOTAL 101 FAIL 1): A3 kiểm roadmap có "0/18 bước đã xong" — Ch1 giờ 58 bước nên đã sửa pin → "0/58 bước đã xong". Chưa chạy lại (chờ lượt chạy tuần tự).
- **test_p0_new_content_gate.js (script 27 — đã chạy):** cập nhật p0_coverage.json (KHÔNG sửa probe, chỉ cập nhật data + pin đếm version/điểm):
  - Flip 8 điểm → written=true (đo bằng nội dung thật trong cây, ghi v308_evidence từng điểm): tc-w2/tc-w3 (TC_STRATEGY[0]/[1] A1a, explain 882/1023 + quiz 6), tc-w5 (TC_GRAMMAR g34 'Phân từ làm tính từ' có từ v213 — file phủ ghi false là sai), tp-w8 (TP_STRAT[18]), tp-w9 (TP_STRAT[0] + 15 bài dạng), tp-w10b (TP_STRAT[16]), tp-w10c (TP_STRAT[17]), tp-w17b (TP_STRAT[4] dạng 4 câu 9–12 — video gọi 'dạng 3' theo cách đánh số Yonsei, cùng khoảng câu + kỹ năng).
  - Thêm 2 bản ghi mới tp-w12 (video mới A5 UmTDH5XXTXE; chữ viết TP_STRAT[10] dạng 10 câu 29 + TP_STRAT[8] gồm câu 30) và tp-w18 (video mới A5 CBpO0JSrq34; chữ viết TP_STRAT[6] dạng 6 câu 17–20). Hai key này KHÔNG có trong baseline v307 (92 key) → file lên 94 điểm, version 1→2; pin check-1 của cổng đổi theo (92→94, version 1→2; điều kiện cổng không đổi).
  - Còn thiếu thật (Đợt B): 6 điểm false (en-w3 chấm bài Writing mẫu, en-w5 lộ trình Writing cấp tốc 6.5, en-w9 Task 2 'Ideal Society', en-w15 kể chuyện Speaking 7.5, tp-w1 phương pháp nghe trước, tp-w14 dự đoán sseugi K109) + 1 partial (zh-w7 khung Giáo trình Hán ngữ 1). Đã kiểm từng điểm bằng grep/nội dung thật: en-w9/en-w15/tp-w1 chỉ có bản ghi video (hoặc bài Viết kể chuyện, không phải Nói); en-w3/en-w5 không có nội dung viết tương ứng. Cổng sau cập nhật còn 2 FAIL (thiếu viết=7, partial=1) — ĐÚNG, vì nội dung chưa có, không được sửa probe cho xanh.
- **test_ai_grading_v104.js — crash 'qi' là LỖI CÓ SẴN TỪ v304, KHÔNG phải do Đợt A (đã chứng minh bằng file live v307):** tải 4 file live v307 về /tmp/v307check (md5 khớp baseline: index 61e24476…, content-new ff0c95d7…, content.js d9bfd867…, config 043c857e…), chạy test gốc trên cây v307 → crash Y HỆT (S0–S4 PASS rồi ERROR TypeError 'qi' ở answerSpeakQuiz). Nguyên nhân gốc: v304 đổi màn chào (không còn #landGuest/#landEn ở luồng chính) + Luyện tập nạp lười (details đóng mặc định) — test v104 vẫn dùng luồng cũ nên curLesson=null.
  - Đã sửa test (không sửa web): loadWindow đặt state trackChosen+onboardingDone (như dan_xen) + goPractice mở 2 details 'Luyện nghe-nói-đọc-viết' và 'Thi' (kéo toggle đồng bộ). Probe đo trước khi sửa: mở details → 166 nút [data-skillspeak] + 8 nút [data-mocktest], bấm btn0 → curLesson skillSpeak + #spTheoryGo có. Đang chạy lại file trên cây hiện tại (nền).
- **Chú ý RAM:** 5 child đang chạy song song (mỗi tiến trình node ~0,8–1,2 GB) nên chạy node đơn lẻ cũng OOM (account_top bị kill 2 lần). Chỉ chạy node khi con đã xong hoặc dùng heap 2048 cho file 1 cửa sổ; KHÔNG chạy song song.

## 11. QT-38 — CHẬM MÀ CHẮC: lý do gốc pin vỡ + sửa tận gốc trong đợt (22:43 19/12)

Linh lệnh 22:43 19/12/2026 ([QT-38], đã ghi vào `~/workspace/QUY_TAC_DUNG.md` dòng 97
và `~/MEMORY.md`): biết các lý do ở mỗi đợt, tự khắc phục luôn ở mỗi lần làm — khắc phục
TẬN GỐC ngay trong đợt, không để dồn sang đợt sau. Áp cho tích hợp v308:

### 11a. Đếm đủ suite v308 (bài học đếm — AGENTS.md 19/12 tối)
- Đếm ĐẦY ĐỦ bằng python trên toàn bộ log (không head, không grep -v): 600 file riêng
  biệt (log có 776 dòng exit do 167 file chạy lại sau restart — chỉ tính lần chạy CUỐI
  mỗi file): **exit=0 & fails=0: 362 file; fails>0: 235 file; tổng FAIL = 1.013**
  (cộng số N trong header `### <file> (N FAIL)` của FAILS.txt, khớp với tổng `fails=`
  lần chạy cuối). exit!=0: 236 file, trong đó 3 file crash mà fails=0 (gồm
  test_ai_grading_v104.js — crash `qi` có sẵn từ v304, xem §10).
- `suite_v308_FAILS.txt` chỉ có **735 dòng `FAIL:`** nhưng tổng FAIL thật là **1.013** —
  vì nhiều FAIL dài nhiều dòng (278 dòng nối). Đếm dòng FAIL là SAI; phải cộng header N.
  Đây chính là lỗi parent báo Linh "0 lỗi" 2 lần tối 19/12 (19:15, 19:24) trong khi log
  có FAIL — lỗi do `head -5` cắt mất dòng FAIL và mẫu grep -v sai. Từ nay: mọi số liệu
  FAIL đều đếm đủ toàn bộ log bằng awk/python, đối chiếu log chính, không kết luận từ
  5 dòng đầu.
- FAIL theo nhóm (phân loại theo tên file, XẤP XỈ — 1 file chỉ tính 1 nhóm): EN 24 file /
  84 FAIL; TC 29 file / 189 FAIL; TP/ZH 68 file / 241 FAIL; FIELDS/VIDEO 21 file /
  71 FAIL; MISC 93 file / 428 FAIL. 10 file đặc biệt integrator tự làm: 116 FAIL
  (v280 65, v167 16, p0_canonical 9, dan_xen 9, rule_sweep 11, new_content_gate 3,
  account_top 1, content_books 1, v267_home 1; ai_grading crash fails=0).

### 11b. Lý do gốc pin vỡ (R1–R6) — mỗi nhóm đều có 1 lý do gốc chung
- **R1 — Một con số pin lặp lại ở hàng chục file, không có nguồn chuẩn duy nhất (GỐC
  LỚN NHẤT, gây phần lớn 1.013 FAIL).** Vd TC vocab 469 bộ / 6.497 thẻ được pin literal
  độc lập ở test_toeic, v226, v204, v284, v213, v167, v280...; A4 thêm 88 bộ TC là vỡ
  đồng loạt. Tương tự: TC stages 1.104, TP stages 980, ZH 9.650, TC_GRAMMAR 52/312,
  Band 0 51, VIDEO_NEW 94. Bằng chứng: top FAIL là v280 (65 — toàn pin đếm kho/chặng),
  v149_filter_chips (34), v266_en (20), v202_rr_fix (19).
- **R2 — Chèn chặng/bước mới làm lệch mọi pin chỉ số, slice và thứ tự.** Chặng TC 200
  chèn đầu TC_STAGES (D2: stage cũ lệch +1); Band 0 11→51 bước (A4); bước TP mới nối
  đuôi chặng (D7/D11); slice(-3)/(-4) lấy nhầm bộ sau khi append (v280 tcNew, v279 4
  bài Viết C2). Vd: v167 (16 FAIL) gần như toàn bộ do đổi chỉ số chặng + p13/p0 mới.
- **R3 — Append khối lớn cuối file làm lệch chỉ số cứng.** EN append cuối content-new.js
  (D8 — đúng, vì content.js có push chỉ số cứng 421/371); nhưng mọi test slice(-N) hoặc
  đếm theo vị trí cuối đều vỡ. Vd v279, v280, v265 (listeningPlus 164→174).
- **R4 — Nội dung mới mang lỗi cũ chưa sửa (không phải pin vỡ — LỖI THẬT, sang Đợt B).**
  Sweep đếm lại (xem 11d): I1a 8→77 (IPA /r/ thường trong kho TC A4 mới), H1 43→63
  (thẻ TP -하다 RR sai trong bộ A2 mới), I1b 654→750, L1 33→45, L2 46→66, H3a 9→15.
  Child còn tìm thêm lỗi thật mới: EN #8 rule ngữ pháp TC mới thiếu trong explain
  (12/12 mục g40–g51), #10 PronScore thiếu target cho thẻ mới (EN chỉ ~35/5.231 thẻ
  mới có target; TP thiếu 3.934), #11 spk/anchor lỗi thời; TC #4–#13 (P6 mới thiếu
  câu chèn, P7 đa mới thiếu câu, hints Viết mới là STRING thay vì ARRAY — sẽ TypeError
  ở bậc 4 bước 3, Q8 mới ngắn 168/238/226 từ + modelNote ghi sai số từ, Q1-5 mới sai
  định dạng, trùng tiêu đề vai tc-role-c1-01/tc-role-19, EN Nói Part 2 mới thiếu 1 dòng
  mẫu); MISC (passagev TC_READ[164] thiếu 3 đầu cho, hints w28–w41 là chuỗi, thiên lệch
  đáp án A ở quiz TC mới, tokenizer tách sai IPA Mỹ). Chi tiết đầy đủ trong 5 file
  CHILD_*_STATUS.md — các lỗi này child đã ĐỂ NGUYÊN check, không sửa test cho xanh.
- **R5 — Đổi định dạng/ký hiệu làm check cũ FAIL vì giả định định dạng cũ.** IPA Mỹ
  (/ɑ/, /ɹ/, /ɚ/) trong kho EN mới vs tokenizer/check cũ theo IPA Anh (MISC C2/C3);
  TC[16][13] schedule IPA Mỹ /ɛ/ ghi đè thẻ cũ /e/ do trùng headword (EN #9 — hệ quả
  D12); hints STRING vs ARRAY (TC #7). Cần quyết định dạng chuẩn trước khi sửa check.
- **R6 — OOM do chạy node chồng nhau, KHÔNG do runner chạy song song.** Runner vốn chạy
  TUẦN TỰ, heap 4096 (v267_practice 5632). OOM tối 19/12 do 5 child + chạy tay cùng lúc
  trên VM ~8 GB (mỗi node 0,8–1,2 GB; free còn ~1 GB lúc 22:44). Xem §12.

### 11c. Sửa tận gốc — pin nào đã chuyển sang suy từ dữ liệu, pin nào vẫn sửa tay
**ĐÃ CHUYỂN trong đợt này (file integrator tự giữ, không đụng file child đang sửa):**
- `test_p0_canonical.js` §0: bỏ pin literal `CANON.band0_steps === 51` → kiểm định
  dạng (số nguyên dương); giá trị 51 được đối chiếu với runtime ở (4b)
  `rbChSteps('Band 0') === CANON.band0_steps` (đã có sẵn). Cập nhật luôn comment đầu
  file đã lỗi thời (Band 0 11→51; (4)/(5)/(6) đã sửa ở v308 — đo thật TONG 71 PASS 66
  FAIL 5, chỉ còn (1)x3+(3)x2; lưu ý khối P0_MUTATE=fix còn dùng chuỗi cũ "8 bước"/
  "11 bước" nên simulation này LỖI THỜI, cần cập nhật khi Đợt B dùng lại). `node --check` OK.
- `test_v267_home.js` A3: bỏ literal `"0/58 bước đã xong"` → `"0/" + (7 + CANON.band0_steps)
  + " bước đã xong"`, với `CANON` đọc từ `p0_canonical.json` (nguồn chuẩn duy nhất P0-4;
  7 = bước mở đầu Chương 1). `node --check` OK.
- **Chưa chạy lại 2 file trên** (chờ RAM rảnh — 5 child vẫn chạy; xem §12). Việc chạy lại
  + xác nhận 0 FAIL (trừ FAIL lỗi thật đã biết) là bước bắt buộc trước khi kết luận.
**CHUẨN BỊ XONG, chưa áp (áp sau khi 5 child xong — tránh đụng file):**
- `scratch-v308/integrator_apply/expected_counts_v308.json` (v1): một nguồn chuẩn duy nhất
  cho mọi số đếm lặp lại (vocab EN/ZH/TC/TP, stages, TC_GRAMMAR/LISTEN/READ/SPEAK/WRITE/
  PRON/ROLE/CHECK, EN listening/reading/writing/speaking, Band 0 51/cổng 41/Chương 1 58,
  Band 8,5 160, VIDEO_NEW 94, GRAMMAR_VIDEOS 190, T5, TP_STRAT 19, ZH radicals/zhezi,
  HSK2 936, hsk15 5.368 dòng). Mọi số đều đo bằng runtime trên cây v308 19/12.
- `scratch-v308/integrator_apply/31_counts_migrate_PLAN.md`: bảng ánh xạ literal→khóa JSON
  theo nhóm, thứ tự áp, cách kiểm chứng sau di trú. Nguyên tắc: test đọc JSON thay cho
  literal nhưng VẪN FAIL khi runtime lệch JSON (tripwire giữ nguyên); không suy kỳ vọng
  từ chính dữ liệu đang kiểm trong cùng test.
**VẪN PHẢI SỬA TAY (và vì sao):**
- Pin cache sw.js (`ielts-cache-v312`): tripwire phiên bản, bulk-bump cập nhật — suy từ
  chính sw.js thì vô nghĩa.
- `test_p0_new_content_gate.js` check-1 (version 2 + 94 điểm): cổng kiểm baseline — suy
  từ chính `p0_coverage.json` thì cổng không bao giờ đỏ.
- `test_p0_banned_ids.js` (9 ID cấm): danh sách cấm là luật, không phải số đếm.
- `test_p0_rule_sweep.js` (11 check + số đếm lỗi): số đếm lỗi là ĐỐI TƯỢNG kiểm, phải đếm
  lại mỗi đợt (xem 11d) — không pin cố định vào JSON.
- Check định dạng / chỉ số slice(-N) / thứ tự bước: giá trị phụ thuộc vị trí, không phải
  tổng số — sửa theo nội dung thật từng lần.
- `test_v280` dup 344 lượt: số trùng là ĐỐI TƯỢNG kiểm (D12 — câu hỏi thiết kế có cho
  1 từ ở nhiều bộ không); suy từ dữ liệu thì check vô nghĩa. Chỉ sửa khi parent quyết D12.

### 11d. Bàn giao Đợt B — DÙNG SỐ LỖI MỚI ĐÃ ĐẾM LẠI (không dùng số cũ báo cáo soát)
Đo bằng `test_p0_rule_sweep.js` trên cây v308 tối 19/12 (TONG 24 PASS 13 FAIL 11 — đúng
11 check đã biết, không check mới FAIL). Nội dung Đợt A mang cùng lỗi đã biết nên 6/11
số đếm TĂNG — Đợt B phải tính cả phần mới:
| Check | Số cũ (báo cáo soát v307) | SỐ MỚI (v308, đếm lại) | Ghi chú |
|---|---|---|---|
| H1 (ㅎ RR sai) | 43 | **63** (+20, thẻ TP -하다 trong bộ A2 mới) | Quy tắc ㅎ ở 제12항; KHÔNG sửa bài 축하 (đúng [추카]) |
| H2 | 1 | **1** (không đổi) | |
| H3a | 9 | **15** (+6) | |
| H3b | 3 | **3** (không đổi) | |
| H5 | 15 | **15** (không đổi) | |
| I1a (IPA /r/ thường thay ɹ) | 8 | **77** (+69, kho TC A4 mới TC_VOCAB[381]+) | |
| I1b | 654 | **750** (+96) | |
| S2 | 4 | **4** (không đổi) | |
| Q1 | 1844 | **1844** (không đổi) | |
| L1 (leaks why-span) | 33 | **45** (+12, thêm bài Nghe P2 A4) | |
| L2 | 46 | **66** (+20, thêm 20 bài Nghe P1 A4, vẫn chỉ 1 mô tả) | |
| **Tổng check FAIL** | 11 | **11** | Không check mới FAIL |
Ngoài sweep, Đợt B còn: 5 lỗi S1 TOEIC; nét 长; khẩu hình TC /ɪr/ /ɛr/ /ʊr/; nhãn CEFR
TC 750 (B2→B1) + 900 (C1→B2) + RB_STAGE_INFO 4,0/5,5/7,0; nhãn EN[153]/EN[154];
thống nhất IPA GB/Mỹ; 7 điểm coverage còn thiếu (en-w3/en-w5/en-w9/en-w15/tp-w1/tp-w14
+ zh-w7 partial); lỗi thật mới do child tìm ra ở 11b-R4/R5 (đặc biệt hints STRING gây
TypeError, P6/P7/Q1-5 sai định dạng, thiếu target PronScore cho thẻ mới, trùng headword
D12). Chưa chạy lại rule sweep sau script 24 (chỉ đổi text banner index.html, không đổi
nội dung đếm) — chạy lại cùng đợt chạy lại cuối để xác nhận số trên không đổi.

## 12. RAM + runner — CHỈ sửa sau khi đợt chạy lại hiện tại xong hẳn (QT-38 §2)

**Trạng thái 22:44 19/12:** 5 child sửa pin vẫn đang chạy (đã ~80 phút, còn hoạt động);
RAM VM ~8 GB, free ~1 GB, load ~8,5. **TUYỆT ĐỐI KHÔNG sửa `run_suite_v308.sh` trong
lúc các test đang chạy lại** — lệnh này được ghi để parent/coordinator kiểm tra được.
**Chẩn đoán gốc (R6):** runner vốn chạy TUẦN TỰ 1 file/lần, heap 4096 (riêng
test_v267_practice.js 5632, timeout 300s) — OOM tối 19/12 do 5 child + chạy tay cùng lúc,
mỗi tiến trình node 0,8–1,2 GB. Chạy node đơn lẻ cũng OOM khi child đang chạy
(account_top kill 2 lần, ai_grading kill sau S17, batch 3 file kill 2 tiến trình).
**Kế hoạch sửa runner (áp SAU khi 5 child báo xong + chạy lại xong, trước full suite cuối):**
1. Lockfile (`flock`): chặn 2 lần chạy suite / chạy tay chồng nhau — OOM chỉ xảy ra khi
   chồng tiến trình, nên khóa là biện pháp gốc.
2. RAM guard trước mỗi file: nếu available < 2 GB thì chờ (sleep + thử lại có giới hạn)
   rồi mới chạy; nếu vẫn không đủ thì dừng có thông báo rõ, không để kernel OOM-kill
   giữa file rồi log dở.
3. Resume nhận cả `^TONG` và `^TỔNG` (có dấu): suite v308 có 167 file chạy lại thừa
   (176 lượt chạy thêm) chỉ vì test in "TỔNG" có dấu mà resume chỉ nhận `TONG` không dấu
   (cùng gốc với `p0_suite_log_health.js` FAIL oan ở test_zh_stroke_nav.js).
4. Giữ nguyên: heap 4096 mặc định / 5632 cho v267_practice, timeout 180/300s, provenance
   bundle + heartbeat SP-6, `PROBE_BASE` trỏ cây nháp.
5. Kiểm sau sửa (không chạy node nặng): `bash -n run_suite_v308.sh`; dry-run resume trên
   log cũ (đếm số file sẽ bỏ qua trước/sau — phải tăng nhờ nhận `TỔNG`); chạy thử 1 file
   nhẹ rồi mới chạy full suite.
**Quy tắc chạy kiểm từ nay (QT-38):** một file node một lúc, heap theo file (2048 file
1 cửa sổ, 4096 file nặng), resume-safe, không chạy song song với bất kỳ tiến trình node
nào khác; số liệu FAIL chỉ đếm đủ toàn bộ log (xem 11a).

## 13. Child FIELDS/VIDEO xong 22:57 19/12 — 26/29 file sạch, 3 file chặn (đã kiểm chứng độc lập)

Child b0cb6506 báo xong 22:57 19/12 (TONG: 26/29 file 0 FAIL). Chi tiết đầy đủ:
`scratch-v308/integrator_apply/CHILD_FIELDS_STATUS.md`. Integrator đã kiểm chứng độc lập
2/3 điểm chặn bằng dữ liệu thật (không tin báo cáo suông):
- **26 file 0 FAIL:** vocab fields v197/v198/v199/v200 (50/0 mỗi file); video_apply
  B/C/C2/D/D2/D3/D3bC3/E/E2/E3 (tổng GRAMMAR_VIDEOS 185→190, mọi list "changed" +5 đúng
  5 key Đợt A); v266_tc_dedup 34/0; title_sync_d 65/0; video6 77/0 (chạy lại 4 lần vì
  OOM, lần cuối heap 2048 mới trọn); video_topup_v95 19/0; v125e_video_lib_empty 13/0;
  v139_subtitle_row 49/0; v234_listen_hub 23/0; v246_listen246 56/0;
  vocab_logistics_medical 65/0 (chuỗi mới +5.231 từ, 0 trùng thêm); vocab_unified_v103
  82/0; vocab_v108d 22/0; v118_vocab_cards 96/0 (bộ đếm TC "Thẻ 1/15"→"Thẻ 1/12" do bộ
  TC đầu tiên giờ là bộ A1 mới 12 thẻ).
- **Chặn 1 — test_v202_rr_fix.js: còn 8 FAIL (44 tổng, 36 PASS / 8 FAIL), LỖI DỮ LIỆU
  THẬT Đợt A.** 2 bộ EN trùng khóa topic|band "Ngôn ngữ, học tập & giao tiếp|Band 5,5"
  (idx 519: 33 thẻ, idx 569: 36 thẻ) → aligner rơi về index-mode → 6 FAIL độ dài bộ +
  1 FAIL "EN 0 diff ngoài ipa" + 1 FAIL "EN đổi ipa" (đếm 10603, số đúng key-mode là
  **10395** = 5164+5231; child KHÔNG pin 10603). **KIỂM CHỨNG INTEGRATOR:** grep
  content-new.js thấy topic xuất hiện 3 lần = 1 comment "Bộ 8: ... (33 thẻ)" + 2 định
  nghĩa bộ thật y hệt `{ topic: "Ngôn ngữ, học tập & giao tiếp", theme: "English -
  Tiếng Việt", band: "Band 5,5", cards: [...] }` (bộ đầu mở bằng "aboriginal", bộ sau
  mở bằng "syllable"). ĐÚNG là trùng khóa thật. Cần đội dữ liệu đổi tên topic 1 trong
  2 bộ trước; sau đó 8 FAIL tự hết, pin EN đổi ipa đúng là 10395. Đây là lỗi dữ liệu
  Đợt A (A2 append tạo bộ trùng topic+band với bộ cũ) — thuộc Đợt B sửa, không sửa test.
- **Chặn 2 — test_v307_video_replace.js: còn 1 FAIL (23 tổng, 22 PASS / 1 FAIL),
  VIDEO CHẾT THẬT.** `qVp_YiFzxTA` (tc-w11 — video Linh ghi đè giữ lại 13:28 19/12,
  cũng là tcStrategy:2) hiện là video riêng tư. **KIỂM CHỨNG INTEGRATOR (curl trực
  tiếp 19/12 tối):** oEmbed qVp → HTTP 403 ("Forbidden"), thumbnail hqdefault → 404;
  đối chứng O40jUwWcCiQ cùng lúc oEmbed 200 + thumbnail 200. Video chết SAU khi v307
  lên live 19/12 (lúc đó oEmbed 200). Cần parent/Linh quyết thay video — test không
  động vào. Lưu ý: đây là video thứ 2 chết sau live trong đợt này (cùng mẫu QT-30).
- **Chặn 3 — test_listen_v108.js: CRASH, không phải pin (5 PASS rồi
  `Error: không thấy [data-lhub='shadowSteps']`).** Log suite v308 giống hệt (24 dòng,
  5 PASS + crash, 0 dòng FAIL) — "0 FAIL" trước đây là đọc sót. Nguyên nhân: v300 N4
  lazy-park tách cụm G1–G6 khỏi DOM khi mở tab Luyện tập; test không mở cụm G3 trước
  nên không thấy. **Lỗi có từ v300 (13/12), KHÔNG phải do Đợt A.** Hướng sửa: thêm bước
  mở cụm G3 vào `openShadowLong`/`openShadowViewLong` (mẫu test_video6, SUA v300 N4) —
  nhưng đó là sửa luồng test, vượt phạm vi chỉ-sửa-pin nên child DỪNG và báo parent quyết.
- Còn chạy: EN, TC, TP/ZH, MISC (4 child). Chưa chạy lại full suite cuối; chưa sửa runner
  (§12 — chỉ sau khi đợt chạy lại xong hẳn).

## 14. Child TC xong 23:06 19/12 — 29/35 file sạch, 6 file chặn lỗi thật (QT-39 ghi nhận)

Child 575392d2 báo xong 23:06 19/12 (35 file được giao, expand12/13 không tồn tại).
Chi tiết đầy đủ: `scratch-v308/integrator_apply/CHILD_TC_STATUS.md`.
- **29 file 0 FAIL:** expand2/3/4–9/10/11/14/15/17_grammar + expand_toeic (pin vocab
  381/5.473→469/6.497, lộ trình 808→1.104, chặng cũ chỉ số +1, kiểm tra cuối chặng ×4→×6);
  v191 33/0, v257 25/0, v265 55/0, v127 24/0, v226 40/0, map v86 62/0, map v88 72/0
  (EN pathNode 1807→2048; ZH 1293→1295; TC pathV 10→14, pathNode 813→1111, canDo 4→6,
  chapters 4→6; TP pathNode 889→989; EN Band 0 details 11→51 step-row, cổng 9/11→41/51).
  Chạy lại map v86 OOM 2 lần do chạy song song nhiều test nặng, xong lần 3 với heap 1536.
- **6 file còn FAIL do lỗi thật (không sửa test để che):** v235/v236 (D4 maxRun chặng 450
  = 6 > 3); v242 (C3 ~60+ headword Barron's 600 có 2–3 thẻ, C4 8/56 từ >1 thẻ, D4 maxRun
  6); v254 (thứ tự chặng 450: cần g<l<r<o<w<s<c<m, đo g=20>l=10, o=292>w=269); v284_tc_fix
  (explain g40/g42/g43 dài 526/568/586 ký tự < 600); v152 (w1>s0 đảo thành w1 271 < s0
  290); v262 (faithfulness: 12 mục mới g40–g51 thiếu `rule` trong explain); v264 (P6: 20
  bài mới không câu chèn; P7: 12 bộ đa mới 4 câu thay vì 5); v273 (W1c: 12 bài Viết mới
  hints STRING — Builder sẽ TypeError ở gợi ý bậc 4 bước 3; W2b/W2d: mẫu Q8 mới
  168/238/226 từ, 1 đoạn; W2c: modelNote bài 168 từ ghi "khoảng 200 từ"; W3b/W3c: 6 bài
  Q1-5 mới "Viết 5 câu", không cặp từ cho sẵn); test_toeic (trùng thẻ toàn kho 344);
  v266_cross 54/57 (11: tc-role-c1-01 trùng y hệt tc-role-19; 12: 10 bài Đọc EN mới
  idx 194–203 mỗi bài 5 câu + loại câu IELTS mới TFNG/MH/SC/YNNG/COMP/MSEND/MINFO — đã
  đo từng câu đủ why + lựa chọn/đáp án, chỉ là định dạng mới chưa được check công nhận;
  13: 3 bài Nói EN Part 2 mới idx 171–173 chỉ 5 lines thay vì 6); v284_cross_fix 77/78
  (04d: 3 modelNote Q8 "ngắn hơn chuẩn").
- **GỐC CHUNG LỚN NHẤT (lỗi 1) — ĐAN XEN CHẶNG TC 450 VỠ SAU A4:** maxRun 3→6, g0 6→20,
  o0 18→292, p8 84→13, 244 bước học đầu chặng 450 hiện 0 bước Viết. Child đã đối chiếu
  live v307: 4 chặng, maxRun=3, đầu chặng `["p0","p4","p5","v319","v320","v0","g0",...]`;
  nháp v308 chỉ thêm x0,x1, không mất bước. Cần đan xen lại chặng 450 (maxRun ≤3, thứ tự
  g<l<r<o<w<s<c<m) hoặc chính thức đổi luật — Đợt B, cần parent/Linh quyết (xem §11b-R4).
- **Lưu ý khác:** (a) `test_v284_cross_fix.js` đã có người sửa trước trên đĩa lúc 22:16
  19/12 (điều kiện check 01 v308 đã có sẵn; child TC chỉ sửa tên check cho khớp số mới +
  chạy lại xác nhận) — ghi nhận, không rõ agent nào; (b) mục "Viết Band 0" nay chứa cả
  bước Nghe/Đọc/Nói (51 step-row = 11 gốc + 40 nền tảng mới: 10 Nghe ngắn + 10 Nghe dài
  Section 1 + 10 Đọc + 10 Nói) — cần quyết có đổi nhãn không (không phải FAIL);
  (c) banner Chương 1 hiện "0/58 bước (7 mở đầu · 50 Viết + 1 Từ vựng Band 0)" — nhãn
  "50 Viết" cũng cần rà cùng câu (b) khi quyết nhãn Band 0.
- **QT-39 mới (Linh 23:00–23:01 19/12, đã ghi QUY_TAC_DUNG.md dòng 99 + MEMORY.md +
  AGENTS.md): OCR + dịch lấy Google Lens + Google Dịch làm tiêu chuẩn; mọi OCR phải qua
  Lens kiểm; từ điển/NIKL vẫn là chuẩn cuối cho RR và nghĩa, không tin mù dịch máy.
  Áp cho V-BB-3 (OCR đang chạy) và mọi OCR/dịch sau này — agent V-BB-3 cần được báo để
  đối chiếu lại theo chuẩn mới thay vì chỉ dùng OCR offline.
- Còn chạy: EN, TP/ZH, MISC (3 child). Chưa chạy lại full suite cuối; chưa sửa runner (§12).

## 15. Child TP/ZH xong 23:08 19/12 — 67/69 file sạch, 2 FAIL giữ lại có chủ ý

Child 25530c48 báo xong 23:08 19/12 (69/69 file đã chạy xong, tổng **1.703 PASS / 2 FAIL**,
đếm đủ toàn bộ log lần chạy mới nhất mỗi file). Chi tiết đầy đủ:
`scratch-v308/integrator_apply/CHILD_TPZH_STATUS.md`.
- **67 file 0 FAIL:** toàn bộ 15 file expand TOPIK + 17 file expand HSK, e1/e2, expand16
  L3 19/19, L4 20/20, L6 32/32, expand18 48/48, v266_tp 58/58, v266_zh_video 32/32,
  coverage v219–v224, v230 39, v231 30, v271 42/42, v136 29/29, v195 53/53, v210 28/28,
  v263 26, v254_tp 55/55, v284 116/116, hsk_track 56/56, v214_b 13/13, v215_a 18/18,
  v216_dedup 15/15, v216_face_fill 43/43, v216_restore 14/14, v227 43/43, v232 37,
  v243 23/23, v244 23/23, v254_zh 38/38, zh_modules_1 37/37, zh_modules_2 50/50,
  zh_sets 32/32, gate_zh56 10/10, expand19 20/20.
- **Số đo thật đã áp:** TP vocab 324/4.865 → **427 bộ / 8.807 thẻ**, từ riêng 4.857 →
  **8.343**, TP_STAGES 880 → **980** ([13,152,138,50,139,168,165,155]), use/err/col
  1.612/1.311/311 → **4.957/4.639/3.639**; ZH 441/9.649 → **9.650 thẻ** (+1 thẻ 凳子,
  HSK2 935 → **936**), từ riêng 7.536 → **7.537**, use/err 6.573/6.013 → **6.574/6.014**,
  zhStageSeq chặng 1 136 → **138**, cổng 137/110, zhFullSeq 1.294 (= 1.287 + 7 mở đầu,
  khớp §11c); VIDEO_NEW 92 → **94**, TP 29 → **31** (dạy 19 → **21**); TC trong v136:
  808 → **1.104**, Nói 12 → **18**, Viết 28 → **42**; RR gạch nối 1 → **8 ngoại lệ**
  (제2외국어 + 7 thẻ -간/-자/-질/-째, 당분간, 대-, 신-).
- **2 FAIL còn lại — giữ lại có chủ ý, cần coordinator/Linh quyết:**
  1. `test_topik.js` (38 PASS / 1 FAIL, check từ đồng hình/trùng từ): **458 từ trùng
     (464 lần theo cách đếm của check), trong đó 150 từ trùng cả nghĩa** (vd 사람 =
     "người" ở bộ 324 và 339) — nội dung thật do các bộ A2 mới chưa khử trùng với kho cũ.
     Child không cập nhật danh sách 464 từ vào test. Cần quyết: khử trùng A2 hay đổi
     luật cho phép xoắn ốc/đồng hình. Cùng họ với D12 (TC trùng 344) — nên quyết chung
     một luật trùng từ cho mọi track.
  2. `test_v201_hsk1_chars.js` (26 PASS / 1 FAIL, check cấu trúc v202): lệch 53.773 dòng
     so với backup-v201-pre (17.505 dòng mới ngoài cửa sổ so sánh + comment A4v308 thay
     comment DOT16 cũ). Muốn xanh phải viết stripV308 đảo ngược toàn bộ thay đổi v308 —
     child không tự viết để che. Cần stripV308 từ inventory thay đổi v308 của coordinator.
- **Lưu ý:** (a) `test_v266_tp.js` — `slice(-5)` đổi nghĩa: 5 bộ cuối nay là 5 bộ A2 nên
  2 check "thẻ mới" đổi 9 → **195** và 0 → **195**; child giữ check đếm chính xác, không
  nới lỏng, đã ghi rõ trong tên check + status. (b) File fixture `hsk15_unique_words.txt`
  (5.367 → **5.368 dòng**, append 凳子) không nằm trong 69 file được giao nhưng check E13
  chỉ xanh được bằng cách đó, theo đúng lịch sử bảo trì của check — đã làm và ghi rõ.
  (c) Log chạy lại ở `/tmp/tpzh_rerun*` đã bị dọn khi /tmp (tmpfs 512MB) được làm sạch
  sau khi đếm xong — bằng chứng còn lại là số đếm + file test/status trong `~/workspace`;
  parent chạy lại suite sẽ sinh log mới. (d) 10+ tiến trình bị OOM-kill trong lúc chạy
  do chạy song song nhiều suite nhóm khác; cuối cùng dùng heap 2048 + đợi RAM ≥1.300MB.
  (e) 2 lỗi do chính child gây ra, đã sửa tận gốc trong đợt (QT-38): lỗi cú pháp
  `test_v254_tp.js` (2 dấu `"` thừa khi đổi tên check → SyntaxError, đã gỡ + `node --check`
  đủ 69 file); đếm nhầm RR 7 → **8** thẻ (đếm lại bằng loader của chính file).
- Còn chạy: EN, MISC (2 child). Chưa chạy lại full suite cuối; chưa sửa runner (§12).

## 16. Bổ sung cổng QT-40 — patch a3_render_format_standards.js đã có trạng thái (23:35 19/12)

- Cổng `test_p0_change_workflow.js` chạy lần 6: **TONG 7 PASS 6 FAIL 1** — FAIL duy nhất
  (phần b PATCH/STATUS): patch `a3_render_format_standards.js` chưa có bản ghi trạng thái.
- Kiểm tra: file trạng thái nhóm A3 (`AGENT_v308_A3_STATUS.md`) đã ghi công việc "viết patch
  render chung cho viewStandards() — xong 13:40 19/12" nhưng KHÔNG ghi tên file → cổng
  (đối chiếu theo tên file) không nhận ra. FAIL là thật lúc chạy lần 6.
- Đã bổ sung bản ghi trạng thái vào cuối `AGENT_v308_A3_STATUS.md` (23:35 19/12, chỉ ghi
  sự thật từ báo cáo nhóm A3 + đối chiếu áp dụng, không bịa nội dung): file 36 dòng /
  3.253 byte, toàn chú thích (không code thực thi); nội dung thêm 3 khối Format
  TOEIC/HSK/TOPIK vào `viewStandards()`, bỏ dòng ghi chú cũ, giữ render thứ hai ở
  index.html:17998 chỉ IELTS, thứ tự IELTS → TOEIC/HSK/TOPIK; đã áp bởi integrator
  `08_a3.py` bước 7 (script viết lại nội dung thay thế trong code, không đọc file patch
  theo tên — ghi trung thực); verify_a3.js 13/13 PASS (check "viewStandards co 4 khoi"
  PASS); md5 index.html lúc áp xong A3: cc6865f8…; kiểm lại trên cây hiện tại:
  index.html:9058 có BK_FORMAT_TC.map, `<h4>TOEIC</h4>` đúng 1 lần, không còn dòng
  "Chỉ có format IELTS", 3 mảng BK_FORMAT_TC/ZH/TP có trong content-new.js.
- Lưu ý trung thực: `AGENT_v308_WORKFLOW_STATUS.md` (ghi sau lần chạy 6, 16:34) đã nhắc
  tên file này 4 lần khi ghi lại FAIL — cổng đối chiếu chuỗi nên lần chạy lại có thể đã
  xanh phần patch-status nhờ các dòng đó; bản ghi A3 trên mới là sửa chữa thực chất,
  không phải đánh lừa cổng.
- **Chưa chạy lại cổng** (RAM lúc 23:35 chỉ còn available ~238 MB, 2 child EN/MISC vẫn
  đang chạy — tuyệt đối không chạy node lúc này, xem §12). Bảng đo `p0_measured_counts.json`
  còn tươi (md5 4 file nội dung đều khớp lúc đo 16:23 19/12) nên lần chạy lại sau không
  vướng lỗi stale. Chạy lại cổng (heap 1024, một file một lúc) sau khi 2 child xong,
  kỳ vọng TONG 7 PASS 7 FAIL 0 — ghi kết quả vào đây khi chạy xong.

## 17. Child MISC xong 00:09 20/12 — 36/48 file sạch, 10 file còn 18 FAIL lỗi thật + 2 crash có sẵn

Child 4d0e7e9e báo xong 00:09 20/12 (48/48 file được giao). Chi tiết đầy đủ:
`scratch-v308/integrator_apply/CHILD_MISC_STATUS.md`. Chỉ sửa file test; không động
content-new.js / index.html / sw.js / config.js / g71_*.js.
- **36 file CHẠY LẠI 0 FAIL:** gd_v2 46, interface_v76 30, ph3 45, v270 32, v161 34,
  v196 36 (sau tái sinh snapshot — kiểm Myers diff 57 hunk / 2.951 dòng, 0 hunk lạ, toàn
  nội dung Đợt A; snapshot mới sha256 `2e0b69f2…56df`, 76.541 dòng), v213_ui 87, v166 49,
  v113 75, noi_dung_chuan 38, v172 55, roadmap_groups 84, practice_exam 63 (chỉ chạy trọn
  với heap 4096), work1 24, roadmap_chuan 32, mine_unified 191 checks, kd_tp_games 122,
  kht_soi 133, v114 27, v128 30, v145 26, v153 38, v158 31, v169 61, v171 79, v175 71,
  v182 89, v211 63, v213_content 31, v213_grammar 21, v215_d 11, v215_e 55, v268 60,
  phase1 52 (D5 PASS — seed mở rộng đủ cổng Band 0), home_clean_v84 33, v170 187.
- **Pin chính:** EN vocab 423/8.552 → 574/13.783, Đọc 194/974 → 204/1.024, Nghe 256 → 266,
  dài 164/810 → 174/860, Nói 156 → 166, Viết 159 → 169, Band 0 11/9 → 51/41, Band 2,0
  95/92 → 111/108, 3,0 118/116 → 143/141, 4,0 102/100 → 150/148, 5,5 159/158 → 221/220;
  TC stages 4 chặng 808 → 6 chặng [145,306,173,192,143,145] = 1.104, vocab 381/5.473 →
  469/6.497, TC_GRAMMAR 40/240 → 52/312, TC_READ 130 → 194, TC_SPEAK 12 → 18, TC_WRITE
  28 → 42, TC_PRON 13 → 17; TP stages 880 → 980, vocab 324/4.865 → 427/8.807; ZH
  9.649 → 9.650; entry TC 12 → 16 câu; chặng đầu TC nay là 200 (p13/p14 mở đầu).
- **10 file còn FAIL — toàn lỗi thật Đợt A (18 dòng, không sửa test để che):**
  1. v254 K1/K2 (77/2): từ trùng khác phiên âm — TP (chitsol/chissol, dalgogi/dakgogi,
     bak/bakk); TC **174 từ** (deadline, agenda, chair, forward, inbox — biến thể Anh–Mỹ).
  2. v204 C2/C3/M3/N1 (36/4) + v285 (1/2, bad=108): IPA Mỹ trong kho EN (track chuẩn
     Anh): 381 thẻ chứa /oʊ/; C2 5 từ anybody/anyone/everybody/everyone/february; N1
     thiên lệch đáp án: TC grammar vị trí 1 chiếm 125/312 = 40,1%, TC reading vị trí 0
     chiếm 279/602 = 46,3% (>40%).
  3. v214 F1-03/F1-04/F1-05 (4 PASS/3 FAIL + crash F1-06): 13/14 bài TC_WRITE mới
     (idx 29–41) `hints` là chuỗi (84–337 ký tự) thay vì mảng ≥3; 6 bài q='1-5' mới có
     model 5 câu + tiêu đề 'Câu 1–5 ·' — không phải dạng TOEIC Q1-5; crash F1-06
     `TypeError sentWords[15] undefined` là hệ quả — F1-07 trở đi chưa chạy được.
  4. v173 f6-tc-faithful + f6-mistakes-only-tp6 (51/2): 31 chỗ vi phạm ở 12 mục ngữ pháp
     TC mới (idx 40–51) — 29 câu rule + 2 ví dụ không có nguyên văn trong explain;
     TC[34] 'Phân từ làm tính từ' có thêm trường `mistakes` (check chỉ cho phép TP g6).
  5. v189 C1 (51/1): TC_READ[164] part 6 'Email: xin nghỉ ốm' — passage có [1][2][3][4]
     nhưng passagev chỉ có [4].
  6. v284 04d (77/1): 3 bài luận Q8 mới có modelNote 'ngắn hơn chuẩn 300 từ' (200/238/226 từ).
  7. u7 W2 (31/1): 2 câu LP mới sai định dạng why — SA bài vay mượn từ (đáp án dùng ' / '
     thay vì '|', why chỉ trích một nửa); MC bài lãng phí thức ăn (why ghi đáp án 'The main
     reason was portion size' trong khi phương án đúng là 'The portion size was too large').
  8. p0 P0-6 (29/1): 2 bộ trùng (Band 5,5, 'Ngôn ngữ, học tập & giao tiếp') — cùng gốc
     với v202 (§13 chặn 1): 1 bộ kết bằng thẻ 'armful' (33 thẻ), 1 bộ bắt đầu
     'aboriginal'/'syllable'.
  9. labels18 render TP (30/1): render chỉ hiện 424 bộ thay vì 427 — **3 bộ mồ côi không
     có bước nào trỏ tới**: v324 'TOPIK 1 — 1.280 từ (video)' (582 thẻ!), v325 'TOPIK 2 —
     300 từ (video)', v326 'Tiếng Hàn Tổng Hợp Sơ Cấp 1 — Bài 1–2'. Integrator kiểm
     chứng: cả 3 tiêu đề đều có đúng 1 lần trong content-new.js (bộ tồn tại thật trong
     kho); việc "không bước nào trỏ tới" là đo runtime của child (render 424/427).
- **2 file crash có sẵn (giống hệt log suite, không phải pin — không sửa):**
  gd2_gd3_rest (14 PASS rồi `ERROR: không thấy [data-skillread]` ở R3 — có thể test thiếu
  bước mở nhóm lười trước khi bấm; cần parent quyết sửa harness); phase2_counts (pin P2a
  'kho Doc' 204/1.024 đã PASS; crash sau đó ở P2a-flow `mockRun` null — suite log cũng có
  TypeError y hệt).
- **Sơ sót của chính child, đã sửa (QT-38):** v114 vỡ cú pháp do chèn `/* */` lồng trong
  block comment — đã sửa, `node --check` hết 48 file 0 lỗi; v153 sót 1 pin storyMetaText —
  đã sửa sau chạy lại, lần 2 đạt 38/38.
- **LỖI NHÃN DO CHÍNH INTEGRATOR GÂY RA Ở SCRIPT 24 — nhận lỗi, chưa sửa (chờ EN xong):**
  banner Chương 1 do script 24 viết thành "(7 mở đầu · **50 Viết** + 1 Từ vựng Band 0)"
  là SAI — trong 51 bước Band 0 chỉ có **10 bước Viết thật**, 40 bước còn lại là kỹ năng
  (10 Nghe ngắn + 10 Nghe dài + 10 Đọc + 10 Nói). Integrator kiểm chứng trên đĩa:
  index.html:9877 ghi "50 Viết", :9908 ghi "10 Viết" — hai nhãn lệch nhau ngay trong cùng
  trang. Văn bản đúng phải là "(7 mở đầu · 10 Viết + 40 kỹ năng + 1 Từ vựng Band 0)"
  (10+40+1 = 51) hoặc dạng tương đương do parent chốt. CHƯA SỬA NGAY vì child EN vẫn đang
  chạy và có thể có test pin dòng banner này; sửa sau khi EN báo xong + chạy lại các file
  liên quan (account_top, v267_home, v291_wave3_s2). Cùng họ với câu hỏi đổi nhãn
  "Viết Band 0" (§14b) — quyết chung một lần.
- Còn chạy: **chỉ còn EN (1 child)**. Chưa chạy lại full suite cuối; chưa sửa runner (§12);
  chưa chạy lại cổng QT-40 (§16 — RAM lúc 23:35 chỉ còn ~238 MB).

## §18. Gộp V-BB-3 (1000 Động Từ Thường Gặp) — XONG 00:35 20/12/2026

Patch: `scratch-v308/vbb3_TP_VOCAB_EXPAND.js` (89 thẻ, 1 topic) + `vbb3_APPLY.md`
(agent c8d8cb9f xong 00:09 20/12). Gộp bằng `scratch-v308/integrator_apply/28_vbb3_merge.py`
(chạy 00:12 20/12, kiểm neo tự dừng nếu sai); `node --check content-new.js` OK.

### 18a. Đính chính tổng thật: 233 từ, KHÔNG phải 1.000
- Series HQ SARANG "1000 Động Từ Thường Gặp", 6 video: P1 `z5XX-BBxhIE`, P2 `--_HqyTrl5E`,
  P3 `92vA8vWIEFs`, P4 `149jLJ2CmNg`, P5 `8uIlDIwIGCE`, P6 `J0llZAeXvak`.
- **"1.000" là thương hiệu bộ sách, không phải số động từ.** Đếm thật bằng mắt trên frame
  1 fps: **288 slide / 233 từ riêng biệt** (P1 49, P2 50, P3 49, P4 50, P5 50, P6 40;
  50 từ trùng giữa các phần). Bằng chứng: `scratch-v308/a1etp_work/vbb3_dedupe_report.txt`,
  `vbb3_dedupe.json`, `ocr/p*_visual.json`.
- Trong 233 từ: kho đã có 133, thiếu 100 mục = 88 động từ đơn + 12 cụm. Patch 89 thẻ =
  88 động từ đơn + 막히다 (đầu cụm 길이 막히다); 11 cụm còn lại không cần thẻ riêng vì động
  từ đầu đã có trong kho (피우다, 전하다 có trong 88 thẻ mới; 싶다, 빠지다, 읽다, 갈아입다,
  닦다, 없다, 있다).
- **Báo cáo soát v307 §5.2 ghi "1.000 động từ" là SAI — đính chính tại đây.** Patch phủ
  theo tổng thật 233.
- Kiểm độc lập trước gộp (`a1etp_work/vbb3_verify.log`): 89 thẻ, 89 `w` riêng biệt, 0 trùng
  trong patch, 0 trùng với kho TP (probe vm), `node --check` patch OK, 0 chuỗi cấm, mọi thẻ
  đủ w/r/vi/ex/exv, RR khớp 89/89 qua `romanize.py`, ALL CHECKS PASS. Nghĩa đối chiếu
  Google Dịch 89/89 (khớp 58, Dịch sai hẳn 15, trả danh từ 5, nghĩa khác 11; nghĩa thẻ giữ
  theo từ điển/NIKL + video; `a1etp_work/vbb3_translate_check.md`).
- Lệch nhỏ chưa giải: APPLY.md nói `use` ở 9 thẻ, đếm thật chỉ **8 dòng `use:`** (갖다,
  거북하다, 겨누다, 막히다, 전하다, 조작하다, 찌다, 추리하다) — ghi là lệch đếm 1, verifier rà.
  Probe sau gộp xác nhận use 4.957→4.965 (+8), không phải +9.
- Lệch số extractor: agent V-BB-3 trích kho bằng script cân bằng ngoặc được 8.742 thẻ /
  8.279 `w` duy nhất — **thiếu 65 thẻ so với runtime thật 8.807** (extractor tĩnh đếm thiếu;
  runtime là chuẩn). Dòng APPLY.md "(pin cũ 8.742 + 89)" là baseline sai; pin đúng
  **8.807 + 89 = 8.896**.

### 18b. Quyết lệch D13 (integrator, có bằng chứng) — KHÔNG chèn theo APPLY.md
- APPLY.md bảo chèn ngay sau dòng 173743 (`TP_VOCAB.push.apply(TP_VOCAB,
  TP_VOCAB_EXPAND_A1E);`) — neo đã kiểm đúng trên đĩa. **Không làm theo.**
- Lý do: bước lộ trình mở bộ từ theo CHỈ SỐ (`index.html:40170`: `if (k === "v") { var s =
  TP_VOCAB[n]...}`); các bộ A2 chiếm chỉ số 327–426 (push ở cuối file, dòng 227625–230730),
  `TP_STAGES` trỏ tới v327–v426. Chèn 1 bộ mới sau dòng 173743 (trước các push A2) đẩy bộ
  A2 lên 328–427: mọi bước v327–v426 mở nhầm bộ kề trước (v327 mở nhầm bộ VBB3) — lỗi người
  học gặp thật, probe đếm tổng không bắt được (bài học D8).
- **Vị trí đúng: sau push TP_VOCAB CUỐI CÙNG, dòng 230730
  `TP_VOCAB.push.apply(TP_VOCAB, A2_TP_L4_06);`** (đã kiểm: 0 tham chiếu TP_VOCAB sau dòng
  230730; file 231.110 dòng; sau đó là khối A4 EN C2). Bộ mới thành **chỉ số 427 (v427)**,
  không đổi chỉ số cũ nào, `TP_STAGES` giữ 980 bước.
- Sau gộp: `var TP_VOCAB_EXPAND_VBB3` ở dòng 230766, push ở dòng 230859. Bộ mới chỉ nằm
  trong kho, không có bước lộ trình trỏ tới — giống 3 bộ video A1e v324–v326; đưa vào lộ
  trình là quyết của coordinator/Đợt B (mục chờ quyết §11(9) nay thêm v427).

### 18c. Số đo runtime TRƯỚC → SAU gộp (probe vm, heap 1024)
| Chỉ số | Trước | Sau | Ghi chú |
|---|---|---|---|
| TP_VOCAB bộ | 427 | **428** | +1 (v427) |
| TP thẻ | 8.807 | **8.896** | +89 |
| TP `w` riêng biệt | 8.343 | **8.432** | +89 (overlap 0) |
| TP lượt trùng | 464 | 464 | không đổi |
| TP use / err / col | 4.957 / 4.639 / 3.639 | **4.965** / 4.639 / 3.639 | use +8 |
| TP_STAGES | [13,152,138,50,139,168,165,155] = 980 | không đổi | không lệch chỉ số |
| 5 bộ cuối (thẻ) | [38,39,39,39,40] = 195 | [39,39,39,40,89] = **246** | bộ cuối = VBB3 |
| Nhóm đồng nghĩa TP (rawGroups) | 376 | **377** | nhóm mới vi "đi làm" {출근하다, 일하다} — 2 thẻ VBB3 cùng nghĩa, hợp lệ (tiền lệ v303: EN 161→162 do nhóm mới {friend, you} vi "bạn") |
| TP đổi `r` vs snapshot pre-v202 | 5.995 | **6.084** | +89 (cả 89 thẻ mới đều ngoài snapshot nên aligner tính là đổi) |
- `content-new.js` md5: `205bf9aa…` → **`66501561218f2b7ab6a2f6fede15e535`**; index.html /
  content.js / sw.js không đổi (`9c0f2ff5…` / `d9bfd867…` / `74741b55…`, cache v312).
- Probe sau gộp xác nhận: bộ mới index 427, topic "1000 Động Từ Thường Gặp (6 video) —
  233 từ", 5 bộ cuối đúng tên + số thẻ, badUse slice(-5) = 165 (= 157 thẻ 4 bộ A2 cũ có
  use/err/col + 8 thẻ VBB3 có use), badErr slice(-5) = 157 (VBB3 không có err/col).

### 18d. Pin đã cập nhật (27 file test + 3 file trung tâm)
- Trung tâm: `p0_pin_registry.json` (vocab_sets.tp 427→428, old [324,427];
  vocab_cards.tp 8807→8896, old [4865,8807]); `scratch-v308/integrator_apply/
  expected_counts_v308.json` v1→v2 (tp sets 428, cards 8896, distinct 8432, use 4965,
  err 4639, col 3639); `p0_measured_counts.json` đo lại bằng `--measure` (md5 mới + counts mới).
- Script pin: `scratch-v308/integrator_apply/29_vbb3_pins.py` (23 file) + sửa tay 4 file
  sót (expand12, expand16_L6 pin thứ 2, v202, v204) + v254_tp:35 + v284_cross_fix
  rawGroups + v202 đổi-r + labels18 render + test_interface_roadmap.js (sau khi EN xong).
  Mỗi pin kèm `SUA 20/12 V-BB-3: ...`. `node --check` OK hết 27 file.
- **Bài học QT-38 (quét sót):** cổng QT-40 chỉ bắt được 2/27 vị trí lệch (anchor hẹp:
  comparison side `d.v`/`tv.length` không chứa anchor) — quét bổ sung bằng script bóc
  string literal rồi tìm số cũ trong expression mới bắt đủ (bắt thêm expand12, v254:35,
  v202, v204, v284 rawGroups, v202 đổi-r). `grep -v SUA` cũng che pin thật vì tên check
  chứa SUA ngay trên cùng dòng. Từ nay quét pin phải bóc string, không dùng `grep -v`.
- test_interface_roadmap.js: KHÔNG sửa khi EN còn chạy (đúng quy tắc); EN báo xong 00:29
  20/12 mới sửa pin R9 (427/8807→428/8896), chạy lại **TONG 27 PASS, 0 FAIL**.

### 18e. Cổng QT-40 sau gộp — TONG 7 PASS 7 FAIL 0
Chạy lại sau mọi sửa pin: measured-counts tươi, pin-audit 0 drifted (103 current-pin-hits),
patch-status PASS (28 patch, 0 missing — gồm cả bản ghi A3 §16), grid PASS ×4.

### 18f. Chạy lại các file đã sửa pin (một file một lúc, heap 2048)
| File | Kết quả | Ghi chú |
|---|---|---|
| test_v266_tp.js | TOTAL 58 PASS 58 FAIL 0 | T3 428/8896/8432 + slice(-5) 246 + badUse 165 + badErr 157 đều đạt |
| test_v289_track5_vocab.js | TONG 38 FAIL 0 | C4 428/8896 |
| test_v254_tp.js | PASS 55 / FAIL 0 | 428 bộ / 8896 thẻ / 8432 từ riêng / use 4965 |
| test_topik.js | TOTAL 38 PASS, 1 FAIL | FAIL cũ y nguyên (nhóm trùng 458 từ/464 lượt do A2 — Đợt B); VBB3 thêm 0 trùng |
| test_v284_tp_fix.js | TOTAL 116 FAIL 0 | |
| test_v284_cross_fix.js | 77 PASS / 1 FAIL | Chỉ còn FAIL cũ 04d (3 modelNote Q8 "ngắn hơn chuẩn"); 2 FAIL mới do rawGroups 376→377 đã cập nhật pin (nhóm "đi làm" hợp lệ, §18c) |
| test_expand2_topik.js | 23 PASS, 0 FAIL | |
| test_expand12_topik.js | TONG 4 PASS, 0 FAIL | |
| test_expand16_topik_L3.js | TONG 19 PASS, 0 FAIL | |
| test_expand16_topik_L6.js | TONG 32 PASS, 0 FAIL | gồm pin tổng tích lũy 8896 |
| test_expand10_topik.js | TONG 4 PASS, 0 FAIL | |
| test_v136_tp_speak.js | TONG 29 PASS, 0 FAIL | |
| test_v202_rr_fix.js | TOTAL 44 FAIL 8 | Đúng 8 FAIL cũ của FIELDS (6 bộ EN "30 vs 20" + 0-diff + EN ipa 10603); pin TP đổi-r đã sửa 5995→6084 |
| test_v204_soi_noi_dung.js | TOTAL 40 FAIL 4 | Đúng 4 FAIL cũ của MISC (C2/C3/M3/N1) |
| test_labels18_vocab_gate.js | TONG 30 PASS, 1 FAIL | FAIL cũ: render TOPIK chưa đủ bộ — nay kỳ vọng 428, thực render 425 (4 bộ mồ côi: v324/v325/v326 + v427 VBB3) |
| test_interface_roadmap.js | TONG 27 PASS, 0 FAIL | sửa sau khi EN xong |
- Không có FAIL mới nào do VBB3 gây ra sau khi cập nhật pin (2 FAIL mới phát hiện trong
  lúc chạy lại — rawGroups 377 và đổi-r 6084 — đều là pin đếm hợp lệ theo nội dung mới,
  đã cập nhật và chạy lại đạt).

### 18g. Lens + việc còn mở của V-BB-3
- **Google Lens đối chiếu: 0/233** (QT-39 chưa xong). Browser task thử Lens trên ảnh gộp
  P3/P4 (4bb652e6) vẫn đang chạy lúc ghi §18. Nếu Lens đọc khác bản đọc mắt thì sửa thẻ
  ở Đợt B, không chặn gộp.
- Video P6 #39 ghi sai 추록하다, thẻ đã dùng 추리하다 đúng, ghi chú ở `use`. 겨눈다→겨누다
  (dạng từ điển). 2 nghĩa 쓰다 (viết/mặc) để Đợt B. Nghĩa 찌다: thẻ ghi "đâm; hấp", Dịch
  thêm nghĩa "ngột ngạt" — verifier kiểm ví dụ video P6, nếu video dạy nghĩa đó thì bổ
  sung Đợt B.
- Bộ v427 bank-only, chưa vào lộ trình (quyết coordinator/Đợt B — cùng mục §11(9)).
- Không bump cache ở bước gộp này (bump khi đẩy theo quy trình bản). Không đẩy live,
  không tạo PR.

### 18h. Child EN đã xong — cả 5 child xong (00:29 20/12)
- EN (80d3b156) báo xong 00:29 20/12: **40/50 file 0 FAIL; 10 file còn 26 FAIL lỗi thật
  #1–#12** (chi tiết `CHILD_EN_STATUS.md` + log `rerun_en_v308/`). Nổi bật: #12 nhãn
  "50 Viết" sai (EN xác nhận độc lập cùng kết luận §17: index.html:9877 "50 Viết" vs
  :9908 "10 Viết"); #4 trùng headword TC 344; #5 IPA Mỹ trong 130 thẻ EN mới; #10 thiếu
  target PronScore (EN ~5.196, TP 3.934); #3 đan xen chặng TC 450.
- **Cả 5 child sửa pin đã xong.** Việc còn lại của integrator: (1) sửa nhãn banner "50
  Viết" — giờ không còn bị chặn bởi EN, nhưng vẫn chờ parent chốt chung họ nhãn "Viết
  Band 0" (§17, §14b); (2) full suite cuối sau khi 5 child xong (chưa chạy); (3) sửa
  runner theo §12 (lockfile + RAM guard + resume nhận "TỔNG"); (4) verifier độc lập.
