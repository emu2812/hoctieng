# AGENT_v308_A1_VBB3_STATUS — Nhóm V-BB-3 (1.000 động từ Hàn, series HQ SARANG, 6 phần)
# Cập nhật: ~00:30 20/12/2026 — agent c8d8cb9f — PATCH ĐÃ SOẠN XONG, chờ Lens (cần trình duyệt)

## 1. Nhiệm vụ (brief gốc + bổ sung Linh 23:00–23:01 19/12)
- Xác định TỔNG THẬT của series trước tiên (đếm động từ riêng biệt qua 6 phần,
  loại trùng lặp); nếu tổng thật chỉ ~300 chứ không phải 1.000 thì đính chính
  và patch theo TỔNG THẬT, không theo con số 1.000 sai.
- Đối chiếu từng động từ với kho TP hiện có trên cây nháp; từ thiếu thì soạn
  thẻ mới đầy đủ (RR rà tay từng thẻ, ví dụ có headword, nghĩa tiếng Việt cực
  dễ hiểu).
- Viết patch file trong scratch-v308/ (kiểu như các nhóm A1 khác) + ghi chú áp
  dụng cho integrator — KHÔNG sửa trực tiếp cây nháp.
- Kiểm bằng máy: số thẻ = số từ thiếu, 0 trùng headword, 0 RR đáng ngờ,
  0 chuỗi cấm, node --check OK.
- TUYỆT ĐỐI không viết chuỗi cấm vào file nào; không đẩy live; làm nhẹ RAM.

## 2. CHUẨN MỚI — [QT-39] (Linh 23:00–23:01 19/12, ghi vào QUY_TAC_DUNG.md)
- Google Lens (OCR) + Google Dịch là TIÊU CHUẨN, tốt hơn hẳn phần mềm offline.
- TOÀN BỘ OCR của cả 6 phần phải được Google Lens kiểm (không chỉ chỗ không
  chắc, không chỉ lấy mẫu). Từ nào chưa qua Lens thì ghi rõ "chưa đối chiếu
  Lens" — không được coi là xong.
- Toàn bộ nghĩa phải đối chiếu Google Dịch; từ điển/NIKL vẫn là chuẩn cuối
  cho RR và nghĩa, không tin mù kết quả dịch máy.

## 3. TỔNG THẬT ĐÃ XÁC ĐỊNH — 233 TỪ RIÊNG BIỆT, KHÔNG PHẢI 1.000 (ĐÍNH CHÍNH)
- Series HQ SARANG "1000 Động Từ Thường Gặp", 6 video (P1 z5XX-BBxhIE,
  P2 --_HqyTrl5E, P3 92vA8vWIEFs, P4 149jLJ2CmNg, P5 8uIlDIwIGCE,
  P6 J0llZAeXvak). "1.000" là thương hiệu bộ sách 6 tập, KHÔNG phải số động
  từ trong 6 video.
- Đếm thật bằng mắt trên frame 1 fps (montage dải động từ, đối chiếu ví dụ
  từng slide; Tesseract quá chậm/dở dưới tải hệ thống nên chỉ làm bản nháp):
  **288 slide / 233 từ riêng biệt** — P1 49, P2 50, P3 49, P4 50, P5 50,
  P6 40 từ riêng; **50 từ trùng lặp giữa các phần** (vd 이야기하다 ở
  P2/P3/P4/P5, 묻다 và 죽다 ở 3 phần, 걷다 ở P1/P3/P5).
- Bằng chứng đếm: `scratch-v308/a1etp_work/vbb3_dedupe_report.txt` +
  `vbb3_dedupe.json` (script `dedupe_vbb3.py`) + các file `ocr/p*_visual.json`
  (bản đọc từng slide). Báo cáo soát v307 §5.2 ghi "1.000 động từ" cần đính
  chính theo con số này.
- Chi tiết từng phần: P1 #1–50 (50 slide, 49 riêng — 쓰다 xuất hiện 2 lần:
  #12 "편지를 써요" viết, #28 "모자를 씁니다" mặc, cùng 1 headword); P2
  #51–100 (50 riêng); P3 không số, 49 slide; P4 không số, 52 slide → 50
  riêng (비평하다 lặp 3 khung; gồm 5 cụm); P5 #1–50 (50 riêng); P6 #1–40
  (40 riêng; nửa sau video là phần ôn lại #1–40, giải thích 86 kept frame
  và các lần đọc trùng ở 600–1300s).
- Lỗi video phát hiện: P6 #39 slide ghi 추록하다, đúng là 추리하다 (nghĩa
  "Suy luận" + ví dụ "자 추리해보세요!" đều chứng minh) — thẻ dùng 추리하다,
  ghi chú trong patch + APPLY.

## 3b. Cách đọc (phương pháp đã thắng)
- Tesseract full-frame OCR (psm 6) timeout liên tục dưới tải hệ thống (load
  12,33 trên 1,5 CPU tối 19/12, đội tích hợp đang chạy suite) — đã kill 2 job
  OCR nền sau khi gần như không thu được gì. Band OCR (cắt hẹp dải động từ)
  nhanh (0,4–10s) nhưng chỉ ~50% khung đọc được.
- Phương pháp thắng: montage dải động từ (8 khung/ảnh, có nhãn số khung)
  đọc trực tiếp bằng mắt, chỗ nghi ngờ giải quyết bằng câu ví dụ trong slide
  (vd P3 f_00036 거기다(?)→견디다 nhờ "더 이상 견딜 수 없어요";
  f_00165 걷거하다(?)→검거하다 nhờ "경찰은 그를 검거하는데 실패했다").
  Band OCR xác nhận độc lập các từ khó (검거하다, 거동하다, 건배하다).
- Layout: P1/P2/P3/P5/P6 nền tối, động từ vàng dải trên y≈45–100, nghĩa Việt
  trắng, ví dụ vàng y≈175–235. KHÔNG dùng phiên âm của video (không chuẩn,
  vd 건너다 ghi "Kon no ta"). P4 nền kem sáng, động từ đỏ y≈80–130.
- Các chỗ đọc khó đã giải quyết bằng ví dụ (đầy đủ trong
  `a1etp_work/vbb3_dedupe_report.txt`): P2 #85 꿈꾸다 (OCR cũ đọc nhầm
  thành 꼴개다), #86 시작하다; P5 #16 찍다 (số bị cắt, suy ra theo thứ tự);
  P6 #9 예찬하다 (OCR cũ đọc nhầm thành 이잔하다), #11 길이 막히다,
  #33 잠그다, #39 추리하다; P3 các từ 검거하다/건지다/견디다/건배하다/
  개발하다/감소하다/감독하다/간호하다/간섭하다/가누다/기다/묻다/가불하다/
  가동되다 đều xác nhận bằng ví dụ.
- Không có phụ đề YouTube cho P3 (yt-dlp: 'no subtitles').

## 3c. Bộ phiên âm RR (romanize.py) — ĐÃ HOÀN THIỆN, kiểm trên kho thật
- Script `scratch-v308/a1etp_work/romanize.py`, kiểm trên 8.279 headword TP:
  **8.121/8.279 = 98,09% khớp; danh từ 6.909/6.961 = 99,25%;
  động/tính từ 1.212/1.318 = 91,96%** (thấp vì kho chứa nhiều lỗi ㅎ có hệ thống).
- 158 lệch còn lại chủ yếu là LỖI DỮ LIỆU trong kho (đã đối chiếu NIKL, không
  bẻ romanizer theo dữ liệu sai).
- Luật đã kiểm: ㅎ động từ bỏ 'h' (가득하다 gadeukada, 축하하다 chukahada)
  vs ㅎ danh từ giữ 'h' (축하 chukha); ㅀ+ㄹ → 'll' (뚫리다 ttullida);
  ㅢ → 'i' chỉ khi có phụ âm đầu VÀ âm sau bắt đầu bằng nguyên âm
  (씌우다 ssiuda, 띄우다 ttiuda; còn 띄다 ttuida, 의약품 uiyakpum,
  의외 uioe giữ 'ui'); batchim phức + phụ âm: phần tử sau ở lại
  (밟다 bapda, 읽다 ikda; riêng trước ㄱ: 읽기 ilgi); batchim phức + ㅎ:
  phần tử đầu ở lại + phần tử sau hợp với ㅎ (밟히다 balpida, 밝히다 balkida,
  앉히다 anchida); ㄹ+ㄴ → 'll' (설날 seollal; ngoại lệ 실내 silnae,
  잘나다 jalnada); ㄴ+ㄹ → 'll' (신라 silla).
- RR 89 thẻ mới đã rà tay từng thẻ + chạy lại qua romanize.py: khớp 89/89.

## 4. Đối chiếu Lens — 0/233 (CHƯA LÀM ĐƯỢC, cần trình duyệt — xem §8)
- Số từ đã đối chiếu Lens: **0**.
- Số từ "chưa đối chiếu Lens": **233/233** — toàn bộ series, kể cả 89 từ có
  thẻ mới. KHÔNG từ nào được coi là xong theo QT-39.
- Lý do: Lens cần tải frame lên lens.google.com qua trình duyệt thật; agent
  này là subagent generic, KHÔNG có trình duyệt. Cần parent cử agent có
  trình duyệt (danh sách frame: `a1etp_work/ocr/kept_p*.json` cho
  P1/P2/P4/P5/P6, danh sách KEPT trong `a1etp_work/extract_bands.py` cho P3;
  bản đọc nháp từng frame: `a1etp_work/ocr/p*_visual.json`).
- Số từ chỉ có Tesseract (chưa qua mắt người): **0** — mọi từ đều đã đọc
  bằng mắt và đối chiếu ví dụ slide; Tesseract chỉ làm bản nháp/đối chiếu chéo.

## 5. Đối chiếu Google Dịch — 89/89 nghĩa (XONG)
- Kênh: `browser.open` lên điểm cuối công khai của Google Dịch
  (translate.googleapis.com/translate_a/single?client=gtx&sl=ko&tl=vi&dt=t),
  1 từ/lần (gửi nhiều q= chỉ trả từ đầu tiên), 9 đợt x 10 từ, 20/12 ~00:05–00:10.
- Kết quả đầy đủ: `scratch-v308/a1etp_work/vbb3_translate_check.md`.
  **Khớp 58, Dịch sai hẳn 15, Dịch trả danh từ thay động từ 5, Dịch cho
  nghĩa khác 11.** Nghĩa thẻ giữ theo từ điển/NIKL + nghĩa video trong mọi
  trường hợp lệch.
- Dịch sai hẳn 15: 강요하다→"lực lượng", 건배하다→"nướng",
  검진하다→"nghiên cứu", 고백하다→"xưng", 기어가다→"thu thập thông tin",
  시키다→"bộ", 아부하다→"phẳng hơn", 어르다→"lớn lên", 욕하다→"thề",
  유보하다→"dự trữ", 접대하다→"giải trí", 제대하다→"được xuất viện",
  추리하다→"lý do", 튀기다→"giật gân", 막히다→"hôi".
- Dịch trả danh từ 5: 간호하다→"y tá", 강의하다→"bài giảng",
  겨누다→"mục tiêu", 쇼핑하다→"cửa hàng", 일하다→"công việc".
- Dịch cho nghĩa khác 11: 갖다→"lấy" (nghĩa chính "có"), 거북하다→chỉ "khó
  chịu" (thẻ ghi cả 2 nghĩa "chậm; ngại"), 검사하다→"thanh tra",
  말실수하다→"phạm sai lầm" (quá chung), 밀다→"chen lấn" (nghĩa hẹp),
  비평하다→"chỉ trích" (tiêu cực hơn 비평), 세탁하다→"rửa" (quá chung),
  인정하다→"nhận ra" (nghĩa phụ), 조작하다→"thao túng" (chỉ 1 trong 2 nghĩa),
  찌다→"làm ngạt thở" (nghĩa thời tiết), 화내다→"bực bội" (nghĩa nhẹ hơn).
- Bài học: Dịch máy hay trả danh từ thay động từ với từ -하다, hay nhầm
  nghĩa khi từ Hàn trùng âm hoặc nghĩa tiếng Anh có 2 mặt (swear = thề/chửi;
  flat = phẳng/nịnh). Không tin mù Dịch — đúng như QT-39.
- Nguồn chuẩn cuối: NIKL 2003 xls (`scratch-audit-du-dung/nikl2003.xls`) +
  từ điển; RR theo chuẩn NIKL.

## 6. Kho TP hiện có (đã trích xong từ cây nháp)
- Script `scratch-v308/a1etp_work/extract_tp_words2.py` (cân bằng ngoặc,
  chỉ lấy các mảng TP_VOCAB*/A2_TP_* + vùng TP_VOCAB.push dòng 115387).
- Kết quả: **8.742 thẻ, 8.279 headword riêng biệt** (file
  `scratch-v308/a1etp_work/tp_words_current.json`).
- Lưu ý đo: số pin của integrator ghi 8.807 thẻ — chênh 65 thẻ so với đếm
  text (8.742). Đã kiểm: 31 lệnh push.apply đều khớp mảng đã trích, không
  mảng nào bị sót, không push trùng. Chênh lệch chưa rõ nguyên nhân (có thể
  pin đo ở trạng thái cây khác); tập headword dùng để đối chiếu phủ là
  8.279 từ — con số này đã kiểm bằng 2 cách độc lập (regex toàn file +
  cân bằng ngoặc theo mảng).

## 7. PATCH ĐÃ SOẠN XONG (20/12/2026 ~00:25) — chờ integrator gộp
- File patch: `scratch-v308/vbb3_TP_VOCAB_EXPAND.js` — **89 thẻ mới, 1 topic**
  ("1000 Động Từ Thường Gặp (6 video) — 233 từ"), mảng mới
  `TP_VOCAB_EXPAND_VBB3`, format A1e (`{ topic, cards: [{ w, r, vi, ex, exv }] }`,
  thêm `use` ở 9 thẻ).
- Ghi chú áp dụng: `scratch-v308/vbb3_APPLY.md` (vị trí chèn, số thẻ, cách đo
  lại, quyết định riêng, trạng thái Lens/Dịch, việc chưa xong).
- Vị trí chèn (kiểm 20/12 ~00:20): `content-new.js` dòng 173743, ngay sau
  `TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND_A1E);`, trước chú thích
  `// Dot (e1) 02/11/2026`. (Nếu integrator đã gộp patch khác trước, tìm lại
  dòng neo bằng grep.)
- Đối chiếu phủ: 233 từ riêng → **có 133, thiếu 100 mục** = 88 động từ đơn +
  12 cụm. **89 thẻ mới** = 88 động từ đơn + 막히다 (động từ đầu của cụm
  길이 막히다). 11 cụm còn lại KHÔNG cần thẻ riêng vì động từ đầu đã có trong
  kho TP (담배 피우다: 피우다 đã có; 보고 싶다: 싶다 đã có; 사랑에 빠지다:
  빠지다 đã có; 신문을 읽다: 읽다 đã có; 옷을 갈아입다: 갈아입다 đã có;
  집을 닦다: 닦다 đã có; 할 수 있다/없다: 있다/없다 đã có; 말을/물건을 전하다:
  전하다 nằm trong 89 thẻ mới, ghi cả 2 cụm ở `use`).
- Quyết định riêng: 겨눈다→겨누다 (dạng từ điển, ghi chú `use`); 추리하다
  (video ghi sai 추록하다); 가동되다/거북하다 giữ dạng từ điển như video;
  쓰다 đã có trong kho — 2 nghĩa viết/mặc là việc Đợt B, không thuộc Đợt A.
- Kiểm bằng máy (script `a1etp_work/vbb3_verify.py`, log
  `a1etp_work/vbb3_verify.log`): **ALL CHECKS PASS** — node --check OK;
  89 thẻ = 89 từ thiếu; 0 trùng headword trong patch; 0 trùng với 8.279 `w`
  kho TP; RR khớp romanize.py 89/89; mọi ví dụ `ex` đều chứa headword
  (dạng chia, có kiểm co rút: 가리키다→가리켰어요, 찌다→쪘어요…); 0 chuỗi cấm
  trong patch + APPLY.
- Lưu ý: brief gốc nói thẻ "8 trường" nhưng format A1e đang dùng trong cây
  là w/r/vi/ex/exv/use — patch theo format A1e thật; integrator thấy thiếu
  trường nào thì báo lại, không tự bịa thêm trường.

## 8. VIỆC CẦN PARENT / AGENT TRÌNH DUYỆT LÀM (agent này không có trình duyệt)
- **Google Lens toàn bộ 6 phần (QT-39 bắt buộc):** tải từng khung slide động
  từ lên lens.google.com, ghi lại kết quả Lens từng từ, chỗ nào Lens khác
  bản đọc bằng mắt thì lấy Lens làm chuẩn và sửa thẻ tương ứng ở Đợt B.
  Danh sách frame: `a1etp_work/ocr/kept_p*.json` (P1/P2/P4/P5/P6),
  danh sách KEPT trong `a1etp_work/extract_bands.py` (P3); bản đọc nháp:
  `a1etp_work/ocr/p*_visual.json`. Ưu tiên kiểm các chỗ đã sửa bằng ví dụ
  (P2 #85/#86, danh sách P3 §3b, cụm P4, P5 #16 찍다, P6 #9 예찬하다,
  #11 길이 막히다, #33 잠그다, #39 추리하다 vs slide 추록하다).
  Cho tới khi xong, toàn bộ V-BB-3 ở trạng thái "chưa đối chiếu Lens".

## 9. Chưa xong
- [x] Xác định TỔNG THẬT series: **233 riêng biệt / 288 slide (KHÔNG phải 1.000)**.
- [x] Đọc đủ 6 phần bằng mắt + đối chiếu ví dụ từng slide.
- [x] Đối chiếu phủ với kho TP (8.279 headword) → 100 mục thiếu.
- [x] Rà RR tay 89 thẻ + đối chiếu Google Dịch 89/89 nghĩa.
- [x] Viết patch 89 thẻ + APPLY + kiểm bằng máy (ALL CHECKS PASS).
- [ ] Đối chiếu Lens toàn bộ 233 mục (cần trình duyệt — xem §8). Đây là phần
      chưa xong lớn nhất của V-BB-3 theo QT-39.
- [ ] Nghĩa 찌다: thẻ ghi 2 nghĩa chính "đâm; hấp"; Dịch cho nghĩa thứ 3
      "ngột ngạt" (thời tiết). Verifier kiểm ví dụ trong video P6 để chốt
      nghĩa nào video dạy; nếu video dạy nghĩa "ngột ngạt" thì bổ sung ở Đợt B.
- [ ] 2 nghĩa của 쓰다 (viết/mặc): việc Đợt B (đúng), không thuộc Đợt A.
- [ ] Pin đếm TP trong suite (nếu có): sau khi gộp, cập nhật +89 thẻ / +89 `w`.
- [ ] Integrator gộp patch vào cây nháp (chưa gộp — patch chỉ nằm trong
      scratch-v308/, cây nháp KHÔNG bị sửa).
