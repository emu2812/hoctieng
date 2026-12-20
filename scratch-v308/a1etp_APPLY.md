# A1e-TP — Đợt A(1) v308: ÁP DỤNG PATCH THẺ TỪ V-BB-1 / V-BB-2 / V-BB-4

> Chỉ soạn patch, KHÔNG gộp/không đẩy (lệnh Linh 14:14 19/12: làm nguyên nhân
> gốc + 6 chốt P0 xong hẳn trước, rồi mới gộp patch Đợt A → B → C → đẩy live).

## File patch

- `a1etp_TP_VOCAB_EXPAND.js` (cùng thư mục này) — 614 thẻ mới, 3 topic,
  đúng format `TP_VOCAB` hiện có (`{ topic, cards: [{ w, r, vi, ex, exv }] }`,
  thêm `use` ở 17 thẻ đồng âm để phân biệt nghĩa).

## File đích + vị trí chèn

- File đích: `~/workspace/ielts-rebuild/content-new.js`
- Đoạn neo (dòng 169821, lệnh push cuối cùng của TP_VOCAB):
  ```js
  TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_V266);
  ```
- Vị trí chèn: NGAY SAU dòng trên, TRƯỚC đoạn chú thích bắt đầu bằng:
  ```js
  // Dot (e1) 02/11/2026: bu tu vung HSK cap 1-3 len 100% tich luy he E (300/500/1000).
  ```
- Nội dung chèn: toàn bộ file `a1etp_TP_VOCAB_EXPAND.js` (khai báo
  `var TP_VOCAB_EXPAND_A1E = [...]` + dòng
  `TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND_A1E);` ở cuối file).
- Không sửa gì khác trong file đích. Không cần bump cache ở bước soạn patch
  (bump khi gộp/đẩy theo quy trình bản).

## Số thẻ mới theo topic

| Topic trong patch | Thẻ | Nguồn nhóm |
|---|---|---|
| TOPIK 1 — 1.280 từ (video) | 582 | V-BB-1 |
| TOPIK 2 — 300 từ (video) | 8 | V-BB-2 (chỉ tính thẻ chưa có ở topic trên) |
| Tiếng Hàn Tổng Hợp Sơ Cấp 1 — Bài 1–2 | 24 | V-BB-4 (chỉ tính thẻ chưa có ở 2 topic trên) |
| **Tổng** | **614** | |

Mỗi từ/nghĩa chỉ có đúng 1 thẻ. Từ thuộc nhiều nhóm thì thẻ nằm ở topic của
nhóm đầu tiên theo thứ tự ưu tiên V-BB-1 → V-BB-2 → V-BB-4 (ghi rõ trong
bảng nguồn dưới).

## Số đo bằng script (đối chiếu kho TP hiện có — 4.865 thẻ, 4.857 `w` duy nhất)

Kho thẻ trích bằng script cân bằng ngoặc từ `content-new.js` (khớp đúng
`scratch-audit-du-dung/tp_vocab_words.json`). Họ từ: 감사/감사하다 tính là
đã có (bỏ đuôi 하다/되다/다 khi so khớp).

### V-BB-1 — 1.280 từ TOPIK 1 (video tp-w2, YouTube `dE3EN9K78Q8`, Haru Korean)

- Phụ đề video đo được **1.280 mục**, mỗi mục đủ 2 ví dụ.
- **73 mục cuối KHÔNG phải từ vựng mà là mẫu câu** (4 phần cuối video, từ
  05:00:16 "조사로 문장 읽기", 05:06:14 "시제와 부탁", 05:12:06 "연결과 활용",
  05:18:46 "인사와 생활 핵심문장"; vd `저는 학생이에요.`, `학교에 가요.`) —
  đã LOẠI khỏi danh sách thẻ từ, không soạn thẻ cho 73 mẫu câu này.
- Còn **1.207 lượt mục từ / 1.191 từ duy nhất**.
- Đối chiếu kho TP: khớp chính xác 588, khớp họ từ 33, **thiếu 570 từ**.
- 14 từ đồng âm video dạy 2 nghĩa: 저, 말, 일, 열, 이, 팔, 개, 병, 배, 안,
  다리, 눈, 쓰다, 반. Trong đó 팔, 개 đã đủ cả 2 nghĩa trong kho; 8 từ đã có
  trong kho với 1 nghĩa (말, 일, 열, 이, 병, 배, 다리, 눈) cần thêm 9 thẻ
  nghĩa riêng (배 2 thẻ); 4 từ hoàn toàn thiếu (저, 안, 쓰다, 반) mỗi từ dạy
  2 nghĩa nên cần 8 thẻ (2 thẻ/từ). Tổng cộng 17 thẻ nghĩa đồng âm, trong đó
  13 thẻ là "thêm" ngoài số từ thiếu (4 từ 저/안/쓰다/반 đã tính trong 570,
  mỗi từ thêm 1 thẻ cho nghĩa thứ hai; 9 thẻ của 8 từ đã có trong kho là
  hoàn toàn mới).
- **Thẻ đã soạn cho V-BB-1: 582** = 569 từ thiếu sau chuẩn hóa (570 dạng thô
  trừ 1 do `여보세요` xuất hiện 2 dạng `여보세요.`/`여보세요` trong video,
  gộp về 1 thẻ) + 13 thẻ nghĩa đồng âm thêm.
- Ví dụ `ex` lấy đúng ví dụ của video; `exv` do agent dịch sang tiếng Việt.
- 1 từ video ở dạng chia: `돌아다녀요` → chuẩn hóa về dạng từ điển `돌아다니다`.

### V-BB-2 — 300 từ TOPIK 2 (video tp-w11, YouTube `zaX-UNYyEXg`, Vanavita)

- Phụ đề video đo được **300 mục / 300 từ duy nhất**, mỗi mục 2 ví dụ.
- Đối chiếu kho TP: khớp chính xác 190, khớp họ từ 12, **thiếu 98 từ**.
- **Thẻ đã soạn: 98**, trong đó 89 từ trùng với V-BB-1 nên thẻ nằm ở topic
  TOPIK 1; chỉ 8 thẻ nằm riêng ở topic TOPIK 2 (người, 야채, 간식, 아까,
  나중에, 달리다, 경험, 이미 — cộng các thẻ V-BB-2 khác đã nằm trong topic
  TOPIK 1 do trùng từ; con số 8 là số thẻ riêng của topic, xem bảng trên).
- `버스 정류장` giữ làm thẻ cụm danh từ. 쓰다 (nghĩa viết) trùng thẻ nghĩa
  V-BB-1 nên không soạn thêm.

### V-BB-4 — Từ vựng bài 1–2, Tiếng Hàn Tổng Hợp Sơ Cấp 1

- Danh sách: **109 mục duy nhất** bài 1–2, lấy từ bảng đầy đủ của Edu2Review
  (ghi là trọn bộ từ vựng quyển 1, nguồn gốc theo Memrise):
  `https://edu2review.com/reviews/700-tu-vung-hoc-tieng-han-so-cap-tu-giao-trinh-tieng-han-tong-hop-phan-1-13051.html`
- Đối chiếu chéo Tuvung123 (chỉ gồm từ trọng tâm: bài 1 = 14, bài 2 = 16):
  `https://www.tuvung123.com/hoc-tieng-han/tu-vung-tieng-han-so-cap-1`
  — khớp ở phần chồng lấp. Phiên âm trên trang này là cách đọc thực tế,
  KHÔNG dùng làm RR (web theo NIKL/QT-07).
- Đối chiếu kho TP: đã có 55, **thiếu 54 mục**.
- **Thẻ đã soạn: 54**, trong đó 28 từ trùng V-BB-1 (23 chỉ với BB-1, 5 với
  cả BB-1+BB-2) nên thẻ nằm ở topic TOPIK 1/2; 24 thẻ nằm riêng ở topic
  Sơ Cấp 1 — Bài 1–2.
- **Caveat nguồn:** Edu2Review là bản đăng lại đầy đủ từ giáo trình/Memrise,
  không phải trang sách gốc; có thể gồm từ trong hội thoại/bài tập và một số
  mục đặc biệt như `~씨`, `보기`, `명동`. Nghĩa tiếng Việt lấy từ Edu2Review
  làm nguồn chính. Các mục này KHÔNG đánh dấu "cần đối chiếu giáo trình"
  riêng lẻ vì đã đối chiếu 2 nguồn web khớp nhau, nhưng khi có bản scan
  sách gốc vẫn nên rà lại 1 lượt.
- Nghĩa BB-4: `~씨` = anh/chị (gắn sau tên, lịch sự); `보기` = ví dụ, mẫu.
  `안녕히 가세요` / `안녕히 계세요` ghi rõ ai đi ai ở trong nghĩa để phân biệt.

### Tổng hợp

- Tổng từ duy nhất cần bổ sung sau khi gộp 3 nhóm + gộp trùng đồng âm:
  **614 thẻ** (V-BB-1: 582, V-BB-2: 98, V-BB-4: 54; trùng lặp giữa các nhóm
  đã gộp về 1 thẻ).
- V-BB-3 (1.000 động từ) KHÔNG có trong patch này — đang OCR 6 phần video,
  xem mục "Chưa xong" dưới.

## Nguồn đã dùng

1. Phụ đề tiếng Hàn video tp-w2 (`dE3EN9K78Q8`) — tải bằng yt-dlp, parse theo
   vị trí dòng phụ đề (từ / ví dụ 1 / ví dụ 2).
2. Phụ đề tiếng Hàn video tp-w11 (`zaX-UNYyEXg`) — cùng cách làm.
3. Edu2Review — danh sách đầy đủ bài 1–2 Sơ Cấp 1 (xem link trên).
4. Tuvung123 — đối chiếu chéo từ trọng tâm bài 1–2.
5. English Wiktionary (wikitext, dòng định nghĩa đầu tiên trong mục Korean)
   — đối chiếu nghĩa tiếng Anh cho 567/612 từ; 45 từ không có gloss (tên
   riêng, từ ghép) thì nghĩa lấy từ video/giáo trình. **Lưu ý:** gloss đầu
   tiên của Wiktionary đôi khi sai nghĩa video dạy (vd 우리 "cage",
   성 "anger", 죽 "arranged in a row", 짜다 "to make", 귀걸이 "earmuffs",
   년 "bitch", 부산 "ruckus") — nghĩa cuối cùng lấy theo VÍ DỤ CỦA VIDEO,
   không lấy theo gloss sai đó.
6. NIKL 2003 (`scratch-audit-du-dung/nikl2003.xls`, 5.965 mục) — đối chiếu
   dạng từ điển/động từ khi cần.
7. Bộ chuyển RR tự viết (`/tmp/a1etp/romanize2.py`, Revised Romanization
   NIKL theo hình vị, đồng hóa liên âm tiết như web đang dùng) — kiểm chứng
   khớp 4.863/4.865 = 99,96% thẻ TP hiện có (2 lệch là ngoại lệ từ vựng
   `표현력`, `공급망복원력` với 력 sau ㄴ, đã mã hóa ngoại lệ).

## Quy tắc thẻ

- `w`: dạng từ điển (động từ kết thúc bằng 다; cụm chào hỏi giữ nguyên dạng
  đầy đủ vd `안녕하세요`, `감사합니다`).
- `r`: RR chuẩn NIKL/QT-07, sinh bằng script + rà tay toàn bộ 614 mục
  (đặc biệt tháng 일월–십이월, `~씨` → `~ssi`, cụm nhiều từ).
- `vi`: tiếng Việt ngắn, đơn giản, theo đúng phong cách thẻ hiện có
  (vd "đi", "ăn", "trường học"); từ đồng âm ghi rõ nghĩa phân biệt trong
  trường `use`.
- `ex`: ví dụ của video (V-BB-1/2) hoặc câu tự soạn đơn giản theo mẫu giáo
  trình (V-BB-4, 24 thẻ riêng + các thẻ BB-4 trùng nhóm đã dùng ví dụ video).
- `exv`: bản dịch tiếng Việt của `ex`.
- Không có thẻ nào cần đánh dấu "cần đối chiếu giáo trình" (QT-26): nghĩa
  nào chưa chắc đã loại bằng cách lấy theo ví dụ video/giáo trình; các mục
  BB-4 xem caveat nguồn ở trên.
- Không có chuỗi bị cấm (đã kiểm bằng script: không xuất hiện trong patch).

## Cách kiểm chứng bằng node

```bash
node /tmp/a1etp/verify_patch.js
```

Script này (đã chạy, ĐẠT):

- parse file patch bằng `vm`, mô phỏng `TP_VOCAB.push.apply`;
- đếm thẻ theo topic: 582 / 8 / 24 = 614;
- kiểm đủ trường `w/r/vi/ex/exv` ở mọi thẻ (thiếu: 0);
- kiểm không trùng cặp `(w, vi)` trong patch (trùng: 0) và không trùng cặp
  `(w, vi)` với kho hiện có (trùng: 0 — 17 thẻ đồng âm chỉ trùng `w`,
  khác `vi`, đúng chủ ý);
- kiểm `ex` chứa từ gốc hoặc dạng chia của từ: 9 thẻ báo "không chứa"
  đều là động từ bất quy tắc ㄹ (모르다→몰라요, 빠르다→빨라요,
  다르다→달라요, 배부르다→배불러요, 목마르다→목말라요, 오르다→올라요,
  부르다→불러요, 고르다→골라요, 자르다→잘라요) — ví dụ đúng, không phải lỗi;
- kiểm chuỗi cấm: không có;
- kiểm cú pháp: `node --check a1etp_TP_VOCAB_EXPAND.js` OK.

Kiểm chứng sau khi chèn vào cây thật (người gộp làm):

```bash
node -e "đọc content-new.js, đếm TP_VOCAB trước/sau: số thẻ tăng đúng 614;
  số topic tăng đúng 3; không trùng (w, vi) mới"
```

rồi chạy suite + verifier theo quy trình bản như thường lệ.

## Chưa xong

- **V-BB-3 — 1.000 động từ thường gặp: CHƯA có trong patch này.**
  Video trên web chỉ là Phần 1 (`tp-w7`, `z5XX-BBxhIE`, Hàn Quốc Sarang,
  ~50 động từ). Series thật có 6 phần (P1 `z5XX-BBxhIE`, P2 `--_HqyTrl5E`,
  P3 `92vA8vWIEFs`, P4 `149jLJ2CmNg`, P5 `8uIlDIwIGCE`, P6 `J0llZAeXvak`).
  Đang OCR 6 phần bằng Tesseract (`-l kor`, frame đổi slide): P1 đã xong
  từ trước (40 động từ đánh số, thiếu 8 số: 5, 6, 7, 11, 18, 27, 40, 44);
  P2–P6 đang chạy (`ocr_verbs3.py`, log `a1etp_work/ocr_v3.log`).
  Tổng số động từ thật của series + số còn thiếu so với kho TP chỉ chốt
  được sau khi OCR xong + đối chiếu NIKL. Nếu OCR không xác minh được
  series thì mới cân nhắc danh sách thay thế NIKL top-1000 động từ
  (ghi rõ là nguồn thay thế theo QT-26, không trình bày như danh sách video).
- **73 mẫu câu V-BB-1** bị loại khỏi thẻ từ (xem trên) — nếu Linh muốn dạy
  mẫu câu thì thuộc nhóm nội dung khác (không phải thẻ từ), chưa làm.
- **BB-4 chưa rà với scan sách gốc** (xem caveat nguồn ở trên).

## File làm việc (không giao, chỉ để truy vết)

- `/tmp/a1etp/` — `extract_tp.js`, `tp_cards.json`, `tp_words.json`,
  `parse_vtt2.py`, `coverage2.py`, `build_master.py`, `master_missing.json`,
  `fetch_gloss.py`, `en_gloss.json`, `romanize2.py`, `meanings.jsonl`,
  `gen_patch.py`, `verify_patch.js`, `subs/*.vtt`, `subs/*_items.json`,
  `V-BB-1_coverage2.json`, `V-BB-1_miss2.json`, `V-BB-1_sentences.json`,
  `V-BB-2_coverage2.json`, `V-BB-2_miss2.json`.
- `~/workspace/ielts-rebuild/scratch-v308/a1etp_work/` — video 6 phần
  (`vid/p1.webm` … `p6.webm`), script OCR (`ocr_verbs.py`, `ocr_verbs2.py`,
  `ocr_verbs3.py`), kết quả OCR (`ocr/p1_verbs.json`, `ocr_v3.log`).
