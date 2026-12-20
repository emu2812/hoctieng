# SP-2 — Kiểm chứng độc lập dẫn chiếu `clause` trong test_p0_rule_sweep.js

Ngày kiểm: 19/12/2026. Người kiểm: agent độc lập (không phải tác giả sweep).
Nguồn tra: văn bản chuẩn thật — NIKL 표준 발음법 (toàn văn, đối chiếu 2 nguồn độc lập:
bản toàn văn cboard.net + giải thích NIKL korean.go.kr); 국어의 로마자 표기법
(문체부 고시 제2000-8호, sửa đổi 제2014-42호 — qua 지침 로마자 표기 của
국립중앙도서관, trích đúng 고시 số); GF 0023-2020 / GF 0025-2021 (moe.gov.cn,
Scribd toàn văn GF 0025-2021); ETS TOEIC Examinee Handbook (hướng dẫn từng Part,
trích nguyên văn); NIIED TOPIK official guide (topik.go.kr, qua 4 nguồn độc lập);
QUY_TAC_DUNG.md + MEMORY.md + memory/2026-12-13.md (quyết Linh);
dữ liệu thật trên đĩa (content-new.js) + chạy thật test_p0_rule_sweep.js 19/12.

## Kết quả tổng: 14 dẫn chiếu — ĐÚNG 6 / SAI 7 / KHÔNG KIỂM ĐƯỢC 1

| # | Dẫn chiếu | Kết quả | Lỗi chính |
|---|---|---|---|
| H1 | NIKL 제19항 + 제20항 (ㅎ) | **SAI** | Sai số điều: luật ㅎ là **제12항**. Câu "ngoại lệ danh từ" lẫn RR với phát âm |
| H2 | NIKL 제19항/제20항 (như H1) | **SAI** | Kế thừa sai số điều của H1 |
| H3 | NIKL 외래어 표기법/표준 발음법 (RR) | **SAI** | Sai nguồn: RR do **국어의 로마자 표기법** quy định, không phải 2 văn bản kia |
| H4 | NIKL 제19항 단서 (ngoại lệ danh từ) | **SAI** | Sai tài liệu + sai điều + **không tồn tại** ngoại lệ danh từ trong phát âm; lẫn RR với phát âm |
| H5 | NIKL 제19항/제20항 + ㅎ+ㅅ→ㅆ; ㅅ+ㅎ→ㅌ | **SAI** | Sai số điều (phải là **제12항** 2 + [붙임 1]/[붙임 2]); thiếu [붙임 1] |
| I1 | Chuẩn IPA + quyết Linh 13/12/2026 | **ĐÚNG** | — |
| I2 | Quyết Linh 13:28 19/12 (giọng Mỹ) + 43 âm | **ĐÚNG** | — (đếm thật trên đĩa: 19 nguyên âm + 24 phụ âm = 43) |
| S1 | GF 0025-2021 / GF 0023-2020 (tên nét) | **SAI** | **GF 0025-2021 là tiêu chuẩn trình độ HSK 3.0, không phải chuẩn nét chữ** |
| S2 | GF 0023-2020: 长 = 撇、横、竖提、捺 | **ĐÚNG** | — |
| S3 | "国家规定的汉字笔顺规则": 车 = 横、竖折、横、竖 | **ĐÚNG** | — |
| Q1 | Đề TOPIK chuẩn 4 lựa chọn (NIKL/ETS Handbook) | **SAI** | **Không tồn tại "ETS Handbook" cho TOPIK**; đúng phải là NIIED guide |
| L1 | ETS TOEIC Part 2: 1 câu hỏi + 3 trả lời | **ĐÚNG** | — (nửa sau là hệ quả dạy học suy ra, không phải câu ETS) |
| L2 | ETS TOEIC Part 1: 1 ảnh + 4 câu nói | **ĐÚNG** | — (nửa sau là hệ quả dạy học suy ra, không phải câu ETS) |
| RAW | NG-3/NG-7 (dữ liệu chết) | **KHÔNG KIỂM ĐƯỢC** | Không phải dẫn chiếu chuẩn ngoài; là quy ước nội bộ từ báo cáo |

## Phát hiện lớn 1 — Cả 5 dẫn chiếu ㅎ đều sai số điều (lỗi hệ thống, không phải lỗi lẻ)

Văn bản thật (표준 발음법, đã đọc toàn văn):

- **제12항 — 받침 'ㅎ'의 발음 (toàn bộ luật ㅎ nằm ở đây):**
  - 1. 받침 ㅎ(ㄶ, ㅀ) + ㄱ/ㄷ/ㅈ → ㅋ/ㅌ/ㅊ. Vd: 놓고[노코], 좋던[조ː턴], 쌓지[싸치], 많고[만ː코], 않던[안턴], 닳지[달치].
  - [붙임 1] 받침 ㄱ(ㄺ), ㄷ, ㅂ(ㄼ), ㅈ(ㄵ) + ㅎ → ㅋ/ㅌ/ㅍ/ㅊ. Vd: 각하[가카], 먹히다[머키다], 밝히다[발키다], 맏형[마텽], 좁히다[조피다], 넓히다[널피다], 꽂히다[꼬치다], 앉히다[안치다].
  - [붙임 2] ㅅ/ㅈ/ㅊ/ㅌ đọc thành ㄷ rồi + ㅎ → ㅌ. Vd: 옷 한 벌[오탄벌], 낮 한때[나탄때], 꽃 한 송이[꼬탄송이], 숱하다[수타다].
  - 2. ㅎ(ㄶ, ㅀ) + ㅅ → ㅅ thành [ㅆ]. Vd: 닿소[다ː쏘], 많소[만ː쏘], 싫소[실쏘].
  - 3. ㅎ + ㄴ → [ㄴ]. Vd: 놓는[논는], 쌓네[싼네].
  - 4. ㅎ(ㄶ, ㅀ) + nguyên âm (어미/접미사) → ㅎ rụng. Vd: 낳은[나은], 놓아[노아], 쌓이다[싸이다], 많아[마ː나], 않은[아는], 싫어도[시러도].
  - **Không có bất kỳ 단서/예외 danh từ nào trong 제12항.**
- **제19항 — 받침 ㅁ/ㅇ + ㄹ → [ㄴ]** (비음화: 담력[담ː녁], 침략[침ː냑], 강릉[강능]). Không liên quan gì tới ㅎ.
- **제20항 — ㄴ ↔ ㄹ** (난로[날ː로], 신라[실라], 칼날[칼랄]). Không liên quan gì tới ㅎ.

Hệ quả: H1, H2, H4, H5 dẫn 제19항/제20항 cho luật ㅎ là sai toàn bộ. Ai tra theo
dẫn chiếu này sẽ mở ra luật ㄴ/ㄹ và kết luận sweep "dẫn bừa" — đúng loại lỗi mà
SP-2 sinh ra để chặn. Đây là lỗi hệ thống: cùng một số điều sai được chép từ một
bản tóm tắt (giống hệt cơ chế NG-4: luật kiểm suy ra từ tóm tắt của tác giả dữ
liệu thay vì từ văn bản chuẩn).

Ánh xạ đúng cho từng sweep ㅎ:
- H1 (RR thẻ -하다): 제12항 1 (ㅎ cuối thân + ㄱ/ㄷ/ㅈ → ㅋ/ㅌ/ㅊ: 좋다 [조타])
  + [붙임 1] (phụ âm cuối thân + ㅎ → ㅋ/ㅌ/ㅍ/ㅊ: 따뜻하다 [따뜨타다],
  생각하다 [생가카다]) + 제12항 4 (ㅎ rụng trước nguyên âm: 좋아요 [조아요]).
- H2 (prose "X đọc Y"): 제12항 (như H1).
- H5: [붙임 1] (đa số 9 dạng câu) + 제12항 2 (ㅎ+ㅅ → ㅆ: 좋습니다 [조씀니다])
  + [붙임 2] (ㅅ→ㄷ + ㅎ → ㅌ: 첫해 [처태] — mẫu 낮 한때 [나탄때] trong văn bản).

## Phát hiện lớn 2 — H4: không có "ngoại lệ danh từ" trong phát âm; sweep đang flag đúng thành sai (đã chứng minh bằng chạy thật)

Dẫn chiếu H4 sai 3 lớp:
1. **Sai tài liệu:** quy tắc "danh từ giữ h" không nằm trong 표준 발음법 mà nằm
   trong **국어의 로마자 표기법** (RR) — cụ thể là quy định về 체언 (danh từ/đại
   từ/số từ): 받침 ㄱ/ㄷ/ㅂ + ㅎ thì không rút gọn mà viết 'h' (지침 로마자 표기
   §2.6.3, theo 국어의 로마자 표기법 문체부 고시 제2014-42호). Vd: 역할 yeokhal,
   맏형 mathyeong, 입학 iphak.
2. **Sai điều:** không có "제19항 단서" nào cả — 제19항 là luật ㅁ/ㅇ+ㄹ.
3. **Sai bản chất — lẫn CHÍNH TẢ RR với PHÁT ÂM:** trong phát âm, danh từ vẫn
   biến âm như thường theo 제12항 [붙임 1]: 축하 **[추카]**, 입학 **[이팍]**,
   백화점 [배콰점], 묵호 [무코]. "chukha/iphak" chỉ là **cách viết RR** của danh
   từ, không phải cách đọc.

Hệ quả thực tế — đã kiểm trên đĩa + chạy thật sweep 19/12:
- Thẻ từ (content-new.js:122567): `{ w: "축하", r: "chukha" }` — RR "chukha" là
  **ĐÚNG** (danh từ giữ h trong RR). Thẻ 입학 (124322): `r: "iphak"` — **ĐÚNG**.
- Bài dạy (content-new.js:115541, TP_SANDHI): `{ w: "축하", read: "추카",
  rr: "chuka", why: "ㅎ + ㄱ hợp thành ㅋ: 축하 đọc 추카." }` + quiz đáp án đúng
  "추카 (chuka)" — dạy phát âm [추카] là **ĐÚNG** theo 제12항 [붙임 1].
- **Báo cáo soát và báo cáo kiểm chứng đều ghi bài dạy này là "sai" — kết luận đó
  SAI.** Thẻ và bài dạy đều đúng, mỗi cái đúng trong trường của nó (RR vs phát âm).
- Chạy thật `test_p0_rule_sweep.js` 19/12: **H4 FAIL với đúng 1 vi phạm duy nhất
  là `TP_SANDHI[4].examples[1].rr=chuka`** — tức sweep đang flag chính bài dạy
  đúng này thành lỗi. Check RAW "chuka chỉ còn 0" cũng FAIL trên đúng 1 lần xuất
  hiện này. Cả hai FAIL đều là **dương tính giả do dẫn chiếu H4 lẫn RR với phát âm**.
- Check hồi quy "H4: chuka sai, chukha đúng" trong chính file sweep cũng mã hóa
  cùng sự lẫn lộn (khẳng định chuỗi "chuka" sai tuyệt đối, không phân biệt trường).

## Phát hiện lớn 3 — S1: GF 0025-2021 không phải chuẩn nét chữ

- **GF 0025-2021 = 《国际中文教育中文水平等级标准》** (tiêu chuẩn trình độ tiếng
  Trung cho giáo dục tiếng Trung quốc tế — 3 cấp 9 bậc, 11.092 từ; Bộ Giáo dục +
  Ủy ban Ngôn ngữ ban hành, hiệu lực 01/07/2021). Không quy định tên nét hay
  thứ tự nét. Đã đối chiếu toàn văn (Scribd) + thông báo moe.gov.cn.
- Chuẩn nét chữ đúng là **GF 0023-2020 《现代汉语通用字笔顺规范》** (8.105 chữ,
  hiệu lực 01/03/2021), bổ sung GF 3002-1999 / 《现代汉语通用字表》 1988
  (7.000 chữ).
- Lưu ý: lỗi này còn nằm trong MEMORY.md dòng 28 mục (5) ("tìm bản gốc
  GF 0025-2021/GF 0023-2020") — cần sửa cả dòng đó, nếu không đợt tìm bản gốc
  140 nét sẽ đi tìm nhầm tài liệu.

## Chi tiết từng dẫn chiếu

### H1 — SAI
- Nội dung kiểm (RR thẻ -하다 không giữ h) là đúng: 따뜻하다 → ttatteutada
  ([붙임 1]), 좋다 → jota (제12항 1), 생각하다 → saenggakada ([붙임 1]).
- Dẫn chiếu sai: 제19항/제20항 → phải là **제12항 1 + [붙임 1] + 제12항 4**.
- Câu "Ngoại lệ danh từ: ㅎ sau ㄱ/ㄷ/ㅂ giữ nguyên (묵호 Mukho, 축하 chukha)"
  viết như một ngoại lệ phát âm là **sai**: phát âm là [무코], [추카]. Đúng ra đó
  là quy ước chính tả RR (xem H4), không thuộc 제12항.

### H2 — SAI
- Kế thừa sai số điều của H1. Nội dung kiểm đúng (prose dạy cách đọc phải theo
  cùng luật; sweep chạy thật bắt 1 lỗi thật: err của thẻ 따뜻하다 = ttatteuthada).
- Sửa thành: 제12항 (như H1).

### H3 — SAI (dẫn nguồn), nội dung ĐÚNG
- Nội dung đúng: RR không có 'th' (ㅌ=t, ㅊ=ch) và không có 'ts' (ㅆ=ss, ㅈ=j,
  ㅊ=ch). Đã đối chiếu bảng RR (국어의 로마자 표기법).
- Dẫn chiếu sai: **외래어 표기법** là quy tắc chuyển từ nước ngoài SANG tiếng Hàn
  (viết từ ngoại lai bằng Hangul); **표준 발음법** là luật phát âm. Không văn bản
  nào trong hai cái quy định RR. Đúng phải là **국어의 로마자 표기법**
  (문체부 고시 제2000-8호, sửa đổi 제2014-42호).

### H4 — SAI (xem Phát hiện lớn 2)
- Nội dung kiểm (trường RR của thẻ danh từ = chukha) là đúng với tư cách RR;
  dẫn chiếu và cách diễn đạt ("KHÔNG biến âm, giữ h" như một luật phát âm +
  "제19항 단서") là sai toàn bộ.
- Hệ quả đã chứng minh: sweep flag bài dạy đúng; báo cáo soát ghi sai bài dạy đúng.

### H5 — SAI (số điều), nội dung ĐÚNG
- Nội dung đúng: 좋습니다 → [조씀니다] "joseumnida" (ㅎ+ㅅ → ㅆ); 첫해에 →
  [처태에] "cheotae" (ㅅ→ㄷ + ㅎ → ㅌ). 9 dạng câu trong sweep đều là các trường
  hợp của 제12항.
- Dẫn chiếu sai: 제19항/제20항 → phải là **제12항 [붙임 1] + 제12항 2 +
  제12항 [붙임 2]**; clause hiện tại không nhắc [붙임 1] dù đó là luật bao đa số
  9 dạng.

### I1 — ĐÚNG
- /r/ tiếng Anh là ɹ theo bảng IPA quốc tế — đúng.
- "Quyết Linh 13/12/2026 (phiên âm nào chuẩn quốc tế thì lấy như thế)": đúng.
  Đã đối chiếu memory/2026-12-13.md:30 (Linh 06:44 13/12: "Phiên âm nào chuẩn
  quốc tế thì lấy như thế") và :81 (quyết khôi phục ɹ 06:45 13/12, đảo lại lệnh
  'r' thường ngày 12/12). Lưu ý phân biệt: 12/12 là lệnh 'r' thường ban đầu;
  13/12 mới là quyết khôi phục ɹ.

### I2 — ĐÚNG
- "Quyết Linh 13:28 19/12: giọng chuẩn mục tiêu là Mỹ": đúng — MEMORY.md dòng 28
  mục (7): "Mục tiêu giọng: MỸ (track IELTS; giọng mẫu TOEIC en-GB → en-US)".
- /ɒ/ (AmE /ɑ/) và /əʊ/ (AmE /oʊ/) là ký hiệu Anh — đúng; /ɪə|eə|ʊə/ hợp lệ
  qua ranh giới âm tiết trong AmE (client /ˈklaɪənt/, dial, loyal, violation)
  — đúng.
- "PH_WORDS_TC = 19 nguyên âm + 24 phụ âm = 43": đúng — đếm trực tiếp định
  nghĩa tại content-new.js:629 (19 khóa nguyên âm + 24 khóa phụ âm = 43 khóa);
  chạy thật sweep 19/12: I2b PASS.
- Lưu ý phụ (không thuộc clause): comment trong file sweep ghi "PH_WORDS_TC 39
  khóa" mâu thuẫn với con số 43 đã đo — comment sai, nên sửa để khỏi gây nhầm.

### S1 — SAI (phần GF 0025-2021)
- GF 0023-2020 《现代汉语通用字笔顺规范》 là đúng tài liệu cho tên nét/thứ tự nét.
- GF 0025-2021 là tiêu chuẩn trình độ HSK 3.0 (xem Phát hiện lớn 3) — phải gỡ
  khỏi dẫn chiếu.
- Giới hạn kiểm: tập 28 tên nét STROKE_ALLOW trong sweep chưa đối chiếu được
  từng tên với bản gốc GF 0023-2020 (toàn văn chuẩn không có bản tra cứu trực
  tuyến công khai) — phần này vẫn chờ bản gốc GF theo lệnh Linh, giống như 140
  nét 竖折.

### S2 — ĐÚNG
- 长 = 撇、横、竖提、捺 (4 nét): đúng — đã đối chiếu 3 nguồn độc lập
  (jindyey; doyouknow.wiki — nhiều đáp án đồng thuận; bảng nét tiểu học quốc gia:
  竖提 例字 长/衣; "长是竖提，小是竖钩"). Nét thứ 3 là 竖提, không phải 斜钩
  (斜钩 là nét của 戈/我/成). Chạy thật sweep 19/12: S2 FAIL đúng 4 mục họ 长
  đang ghi 斜钩 — dữ liệu sai thật, clause đúng.
- 怅/胀/账 cùng họ 长 nên cùng có 竖提 ở vị trí tương ứng (thứ 6/7/7) — đúng
  theo cấu tạo chữ.
- Giới hạn: chưa đọc trực tiếp mục 长 trong toàn văn GF 0023-2020 (không có bản
  tra cứu công khai); các nguồn phụ độc lập đều đồng thuận và phù hợp chuẩn.

### S3 — ĐÚNG
- 车 (độc thể) = 横、竖折、横、竖: đúng — 4+ nguồn độc lập đều trích đúng câu
  này từ phụ lục "笔画笔顺易错字集锦" của 《国家规定的汉字笔顺规则》
  (Zhihu, shufazidian 2014, Sina, jindyey ×2). Quy ước đặt tên theo hướng bắt
  đầu của nét (khởi bút dọc → 竖折, khởi bút ngang → 横折) là đúng và giải thích
  được vì sao nét thứ 2 của 车 là 竖折 chứ không phải 撇折.
- Chạy thật sweep 19/12: S3 PASS — dữ liệu đang đúng, clause đúng, chốt chống
  sửa ngược có cơ sở.

### Q1 — SAI (phần dẫn "ETS Handbook"), nội dung ĐÚNG
- Nội dung đúng: mọi câu trắc nghiệm Nghe/Đọc TOPIK I/II đều 4 lựa chọn ①–④
  (NIIED official guide, topik.go.kr — qua 4 nguồn độc lập). Chạy thật sweep
  19/12: Q1 FAIL 1.844/1.844 quiz TP chỉ có 3 lựa chọn — dữ liệu sai thật,
  clause về số lựa chọn đúng.
- Dẫn chiếu sai: **không tồn tại "ETS Handbook" cho TOPIK** — ETS không tổ chức
  TOPIK; TOPIK do NIIED (국립국제교육원) tổ chức. "NIKL/ETS Handbook tương đương"
  là cách viết lẫn hai tổ chức/kỳ thi.
- Lưu ý: clause này chỉ làm căn cứ cho *mô hình* 4 lựa chọn của quiz ngữ pháp
  trên web; bản thân quiz ngữ pháp không phải đề TOPIK thật.

### L1 — ĐÚNG
- "ETS TOEIC Listening Part 2: nghe 1 câu hỏi + 3 câu trả lời nói, chọn 1":
  đúng — nguyên văn ETS Examinee Handbook: "You will hear a question or
  statement and three responses spoken in English... Select the best response...
  mark the letter (A), (B), or (C)"; "Part 2 has only three answer choices;
  every other multiple-choice question has four" (ETS handbook 2025).
- Nửa sau clause ("script dạy không được chứa sẵn đáp án đúng") không phải câu
  ETS mà là hệ quả dạy học suy ra từ format — suy ra đúng, nhưng nên ghi rõ là
  hệ quả, không phải trích ETS.

### L2 — ĐÚNG
- "ETS TOEIC Listening Part 1: 1 ảnh + 4 câu nói tiếng Anh, chọn 1 câu đúng":
  đúng — nguyên văn ETS: "For each question in this part, you will hear four
  statements about a picture in your test book... select the one statement that
  best describes what you see in the picture... The statements will not be
  printed in your test book and will be spoken only one time." (Part 1: 6 câu).
- Nửa sau ("không hỏi/lựa chọn bằng tiếng Việt") là hệ quả dạy học suy ra —
  suy ra đúng, nên ghi rõ là hệ quả.

### RAW — KHÔNG KIỂM ĐƯỢC
- Clause dẫn NG-3/NG-7 (mục trong báo cáo nguyên nhân gốc nội bộ), không phải
  văn bản chuẩn ngoài — không có văn bản chuẩn nào để đối chiếu. Đây là quy ước
  nội bộ về vệ sinh dữ liệu, không phải điều khoản chuẩn.
- Lưu ý: check SW-SP2 trong file sweep chấp nhận clause này nhờ mẫu /NG-/,
  nhưng theo đúng tinh thần SP-2 (mọi sweep dẫn điều khoản chuẩn) thì RAW không
  đạt tiêu chí đó — nên tách RAW khỏi diện "dẫn chiếu chuẩn" hoặc ghi rõ là
  quy ước nội bộ, không phải điều khoản chuẩn.

## Dẫn chiếu sửa đúng (dùng thay cho 7 clause SAI — P0 agent / parent áp vào file sweep)

- **H1:** "NIKL 표준 발음법 제12항 1 + [붙임 1] + 제12항 4: 받침 ㅎ + ㄱ/ㄷ/ㅈ → ㅋ/ㅌ/ㅊ (좋다 [조타]); 받침 ㄱ/ㄷ/ㅂ/ㅈ + ㅎ → ㅋ/ㅌ/ㅍ/ㅊ (따뜻하다 [따뜨타다], 먹히다 [머키다]); ㅎ trước nguyên âm thì rụng (좋아요 [조아요]). RR động từ/tính từ ghi theo phát âm, không giữ h. (Quy tắc danh từ giữ h là chính tả RR — xem H4, không phải luật phát âm.)"
- **H2:** "NIKL 표준 발음법 제12항 (như H1) — áp cho mọi chỗ dạy cách đọc, kể cả trường use/err."
- **H3:** "국어의 로마자 표기법 (문체부 고시 제2000-8호, sửa đổi 제2014-42호): ㅌ=t, ㅊ=ch, ㅆ=ss, ㅈ=j; RR không có tổ hợp 'th'/'ts'."
- **H4:** "HAI LUẬT RIÊNG BIỆT, không lẫn: (a) CHÍNH TẢ RR — 국어의 로마자 표기법: 체언 (danh từ/đại từ/số từ) giữ 'h' sau ㄱ/ㄷ/ㅂ (축하 chukha, 입학 iphak, 역할 yeokhal, 맏형 mathyeong); (b) PHÁT ÂM — NIKL 표준 발음법 제12항 [붙임 1]: danh từ vẫn biến âm như thường (축하 [추카], 입학 [이팍]) — KHÔNG có ngoại lệ danh từ trong phát âm. Sweep H4 chỉ kiểm trường RR của thẻ danh từ; trường dạy cách đọc (read/rom trong bài dạy) ghi theo phát âm thì 'chuka' là ĐÚNG, không được flag."
- **H5:** "NIKL 표준 발음법 제12항 [붙임 1] (ㄱ/ㄷ/ㅂ/ㅈ + ㅎ → ㅋ/ㅌ/ㅍ/ㅊ), 제12항 2 (ㅎ+ㅅ → ㅆ: 좋습니다 [조씀니다]), 제12항 [붙임 2] (ㅅ/ㅈ/ㅊ/ㅌ đọc thành ㄷ rồi + ㅎ → ㅌ: 첫해 [처태], mẫu 낮 한때 [나탄때])."
- **S1:** "GF 0023-2020 《现代汉语通用字笔顺规范》 (8.105 chữ, hiệu lực 2021-03-01; bổ sung GF 3002-1999/《现代汉语通用字表》1988): tên nét theo văn bản chuẩn quốc gia. (GF 0025-2021 là tiêu chuẩn trình độ HSK 3.0 — KHÔNG phải chuẩn nét chữ, đã gỡ.)"
- **Q1:** "NIIED TOPIK official guide (topik.go.kr): trắc nghiệm Nghe/Đọc TOPIK I/II đều 4 lựa chọn (①–④); chỉ phần Viết TOPIK II là tự luận. (Không có 'ETS Handbook' cho TOPIK — ETS không tổ chức TOPIK.)"

## Việc P0 agent phải làm thêm (hậu quả của dẫn chiếu sai, ngoài việc sửa chữ trong clause)

1. **H4 — sửa cả vị từ + check hồi quy, không chỉ sửa clause:** vị từ H4 hiện tại
   flag mọi trường rr = "chuka" của 축하, kể cả trường dạy phát âm trong bài dạy
   (TP_SANDHI[4].examples[1]) — đã chứng minh FAIL oan bằng chạy thật. Phải giới
   hạn H4 ở trường RR của thẻ từ danh từ; trường read/rom trong bài dạy dạy phát
   âm thì "chuka" là đúng. Check hồi quy "H4: chuka sai, chukha đúng" cũng phải
   sửa theo (ghi rõ ngữ cảnh trường RR).
2. **RAW "chuka = 0"** FAIL oan trên cùng 1 lần xuất hiện đúng này — sau khi sửa
   H4 thì check này mới có ý nghĩa.
3. **Báo cáo soát (§4.1.3 / AUDIT_TP) ghi bài dạy 축하 "sai" là SAI** — cần đính
   chính trong báo cáo soát: bài dạy đúng phát âm [추카]; chỉ thẻ RR mới dùng
   "chukha". Nếu Đợt B sửa bài dạy này theo báo cáo soát thì sẽ sửa đúng thành sai.
4. **MEMORY.md dòng 28 mục (5)** ghi "tìm bản gốc GF 0025-2021/GF 0023-2020" —
   gỡ GF 0025-2021 khỏi dòng đó (GF 0025-2021 là tiêu chuẩn HSK, không phải chuẩn
   nét chữ).
5. **Comment trong file sweep** ghi "PH_WORDS_TC 39 khóa" — sai, thực tế 43 khóa
   (đã đếm + I2b PASS). Sửa comment để khỏi gây nhầm cho người đọc sau.

## Giới hạn của lần kiểm này (ghi rõ, không giấu)

- Toàn văn GF 0023-2020 không có bản tra cứu trực tuyến công khai — S2/S3 đối
  chiếu qua nhiều nguồn phụ độc lập đồng thuận + các nguồn này trích đúng văn bản
  gốc; tập 28 tên nét STROKE_ALLOW chưa đối chiếu từng tên với bản gốc (chờ bản
  gốc GF theo lệnh Linh, như 140 nét 竖折).
- 4 nguồn S2 ghi trong clause (hyddcp/zitie/yys.ac.cn/jindyey): tôi mở trực tiếp
  jindyey + 2 nguồn độc lập khác (doyouknow.wiki, bảng nét tiểu học quốc gia);
  hyddcp/zitie/yys.ac.cn chưa mở riêng — nội dung đã đủ đồng thuận nên không cần
  thêm.
- "ETS Handbook" cho TOPIK: kết luận "không tồn tại" dựa trên việc TOPIK do NIIED
  tổ chức và không có ấn phẩm ETS nào về TOPIK trong mọi nguồn tra được.

## Bằng chứng chạy thật (19/12, trên cây v307 chưa sửa Đợt B)

`NODE_PATH=... node test_p0_rule_sweep.js` → TONG 24 PASS 11 FAIL 13 (exit 1).
Các FAIL là lỗi thật đã biết (H1 43, H2 1, H3a 9, H3b 3, H5 15 lần, I1a 8, I1b 654,
S2 4, Q1 1.844/1.844, L1 33 rò, L2 46) — TRỪ 2 FAIL oan do H4: H4 (1 vi phạm duy
nhất là bài dạy đúng TP_SANDHI[4].examples[1].rr=chuka) và RAW-chuka (1 lần).
Các PASS: SP-2, hồi quy H1/H5, H5b, I2a, I2b (43 âm), S1, S3, RAW (raw==runtime).
