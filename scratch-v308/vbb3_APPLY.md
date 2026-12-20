# V-BB-3 — Đợt A v308: ÁP DỤNG PATCH 89 THẺ ĐỘNG TỪ HÀN MỚI

> Chỉ soạn patch, KHÔNG gộp/không đẩy. Integrator áp dụng theo hướng dẫn dưới.

## File patch

- `vbb3_TP_VOCAB_EXPAND.js` (cùng thư mục này) — **89 thẻ mới, 1 topic**,
  đúng format `TP_VOCAB` hiện có (`{ topic, cards: [{ w, r, vi, ex, exv }] }`,
  thêm `use` ở 9 thẻ cần ghi chú).
- Tên mảng mới: `TP_VOCAB_EXPAND_VBB3` (không trùng mảng nào trong cây nháp).

## File đích + vị trí chèn

- File đích: `~/workspace/ielts-rebuild/content-new.js`
- Đoạn neo (kiểm lại 20/12/2026 ~00:20, dòng 173743):
  ```js
  TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND_A1E);
  ```
- Vị trí chèn: NGAY SAU dòng trên, TRƯỚC chú thích bắt đầu bằng:
  ```js
  // Dot (e1) 02/11/2026: bu tu vung HSK cap 1-3 len 100% tich luy he E (300/500/1000).
  ```
- Nội dung chèn: toàn bộ file `vbb3_TP_VOCAB_EXPAND.js` (khai báo
  `var TP_VOCAB_EXPAND_VBB3 = [...]` + dòng
  `TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND_VBB3);` ở cuối file).
- Không sửa gì khác trong file đích. Không cần bump cache ở bước soạn patch
  (bump khi gộp/đẩy theo quy trình bản).
- Lưu ý: số dòng trên là trạng thái cây nháp lúc 00:20 20/12/2026; nếu integrator
  đã gộp patch khác trước, tìm lại dòng neo bằng `grep -n "TP_VOCAB_EXPAND_A1E"`
  rồi chèn sau dòng push của nó.

## ĐÍNH CHÍNH TỔNG THẬT — con số 1.000 là SAI

- Series là HQ SARANG "1000 Động Từ Thường Gặp", 6 video (P1 `z5XX-BBxhIE`,
  P2 `--_HqyTrl5E`, P3 `92vA8vWIEFs`, P4 `149jLJ2CmNg`, P5 `8uIlDIwIGCE`,
  P6 `J0llZAeXvak`). "1.000" là thương hiệu bộ sách 6 tập, KHÔNG phải số
  động từ trong 6 video.
- Đếm thật bằng mắt trên frame 1 fps (montage dải động từ, đối chiếu ví dụ
  từng slide; Tesseract quá chậm/dở dưới tải hệ thống nên chỉ làm bản nháp):
  **288 slide / 233 từ riêng biệt** (P1 49, P2 50, P3 49, P4 50, P5 50, P6 40;
  50 từ trùng lặp giữa các phần — vd 이야기하다 ở P2/P3/P4/P5, 묻다 và 죽다 ở
  3 phần, 걷다 ở P1/P3/P5). Bằng chứng đếm đầy đủ:
  `scratch-v308/a1etp_work/vbb3_dedupe_report.txt` +
  `vbb3_dedupe.json` + các file `ocr/p*_visual.json`.
- Patch phủ theo TỔNG THẬT 233, không theo 1.000. Báo cáo soát v307 §5.2 ghi
  "1.000 động từ" cần đính chính theo con số này.

## Số đo bằng script (đối chiếu kho TP hiện có)

- Kho TP trích bằng script cân bằng ngoặc từ `content-new.js`
  (`a1etp_work/extract_tp_words2.py`): **8.742 thẻ, 8.279 `w` duy nhất**.
- Đối chiếu 233 từ riêng: **có 133, thiếu 100 mục** = 88 động từ đơn + 12 cụm.
- **Thẻ đã soạn: 89** = 88 động từ đơn + 막히다 (động từ đầu của cụm 길이 막히다).
- 11 cụm còn lại KHÔNG cần thẻ riêng vì động từ đầu của cụm đã có trong kho TP:

  | Cụm trong video | Động từ đầu | Trạng thái trong kho TP |
  |---|---|---|
  | 담배 피우다, 담배를 피우다 | 피우다 | Đã có |
  | 말을 전하다, 물건을 전하다 | 전하다 | Trong 88 thẻ mới (thẻ 전하다 ghi cả 2 cụm ở `use`) |
  | 보고 싶다 | 싶다 | Đã có |
  | 사랑에 빠지다 | 빠지다 | Đã có |
  | 신문을 읽다 | 읽다 | Đã có |
  | 옷을 갈아입다 | 갈아입다 | Đã có |
  | 집을 닦다 | 닦다 | Đã có |
  | 할 수 없다 | 없다 | Đã có |
  | 할 수 있다 | 있다 | Đã có |
  | (길이 막히다) | 막히다 | Thẻ mới trong patch này |

- Mỗi từ/nghĩa chỉ có đúng 1 thẻ. Không có từ đồng âm cần 2 thẻ trong 89 từ này
  (쓰다 đã có trong kho TP — 2 nghĩa viết/mặc của nó là việc của Đợt B, không
  thuộc phạm vi phủ thiếu Đợt A).

## Quyết định riêng trong patch (ghi rõ để verifier kiểm)

1. **겨눈다 → 겨누다**: video P3 ghi dạng thì hiện tại 겨눈다; thẻ lấy dạng từ điển
   겨누다 (RR gyeonuda), ghi chú ở `use`.
2. **추리하다 (video ghi sai 추록하다)**: slide P6 #39 ghi đầu từ là 추록하다,
   nhưng nghĩa "Suy luận" + ví dụ "자 추리해보세요!" đều chứng minh là 추리하다.
   Thẻ dùng 추리하다, ghi chú lỗi video ở `use`. Đây là lỗi của video, không
   phải lỗi đọc.
3. **가동되다 (thể bị động) và 거북하다 (tính từ miêu tả)** giữ nguyên dạng từ điển
   như video dạy.
4. **쓰다**: đã có trong kho TP nên không có thẻ mới (2 nghĩa viết/mặc — Đợt B).
5. **Từ video chưa kiểm được bằng Lens**: xem mục "Chưa xong" dưới — toàn bộ
   233 mục đều "chưa đối chiếu Lens" (cần browser agent), thẻ vẫn soạn theo
   bản đọc bằng mắt + ví dụ slide đã đối chiếu chéo.

## Kiểm bằng máy (đã chạy lúc soạn patch — xem vbb3_verify.log)

- `node --check vbb3_TP_VOCAB_EXPAND.js` OK.
- Số thẻ trong patch = 89 = số từ thiếu (88 động từ đơn + 막히다).
- 0 trùng headword trong patch; 0 trùng với 8.279 `w` trong kho TP hiện có.
- 0 RR đáng ngờ: toàn bộ 89 RR chạy lại qua `romanize.py` khớp 89/89
  (romanizer đã kiểm trên kho thật: 8.121/8.279 = 98,09%).
- 0 chuỗi cấm trong file patch và file APPLY này.
- Mọi ví dụ `ex` đều chứa headword (dạng chia của headword, như thông lệ
  của kho TP); mọi thẻ đều đủ 5 trường w/r/vi/ex/exv (+ `use` ở 9 thẻ).

## Cách đo lại sau khi gộp (cho integrator/verifier)

```bash
cd ~/workspace/ielts-rebuild
# 1. Đếm thẻ mới trong cây đã gộp:
grep -c '{ w: "' <(sed -n '/var TP_VOCAB_EXPAND_VBB3/,/TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND_VBB3)/p' content-new.js)
# kỳ vọng: 89
# 2. Tổng thẻ TP sau gộp (pin cũ 8.742 + 89):
node -e "require('fs').readFileSync('content-new.js','utf8').match(/TP_VOCAB/g).length"
# (đo đúng bằng script trích kho a1etp_work/extract_tp_words2.py rồi đếm lại)
# 3. Chạy lại script đối chiếu: 233 từ riêng của V-BB-3 phải khớp 233/233
#    (danh sách 233 từ: a1etp_work/vbb3_dedupe.json).
# 4. node --check content-new.js OK; suite pin đếm TP (nếu có) cập nhật +89.
```

## Trạng thái Lens / Dịch (QT-39) — ghi đúng, không giấu

- **Google Lens: 0/233 mục đã đối chiếu.** Toàn bộ 233 mục (kể cả 89 từ có thẻ
  mới) đều là **"chưa đối chiếu Lens"** — KHÔNG được coi là xong theo QT-39.
  Lý do: Lens cần tải frame lên lens.google.com qua trình duyệt thật, agent
  soạn patch (subagent thường) không có trình duyệt. **Cần browser agent
  đối chiếu Lens toàn bộ 6 phần** (danh sách frame: `a1etp_work/ocr/kept_p*.json`
  cho P1/P2/P4/P5/P6, danh sách KEPT trong `a1etp_work/extract_bands.py` cho P3;
  bản đọc nháp từng frame: `a1etp_work/ocr/p*_visual.json`). Lens đọc khác
  thì lấy Lens làm chuẩn, sửa thẻ tương ứng ở Đợt B.
- **Google Dịch: 89/89 nghĩa đã đối chiếu** (kết quả đầy đủ:
  `a1etp_work/vbb3_translate_check.md`): khớp 58, Dịch sai hẳn 15
  (vd 강요하다→"lực lượng", 건배하다→"nướng", 검진하다→"nghiên cứu",
  기어가다→"thu thập thông tin", 막히다→"hôi"), Dịch trả danh từ thay động từ 5
  (간호하다→"y tá", 강의하다→"bài giảng", 겨누다→"mục tiêu",
  쇼핑하다→"cửa hàng", 일하다→"công việc"), Dịch cho nghĩa khác 11
  (vd 갖다→"lấy" thay vì "có", 찌다→"làm ngạt thở" thay vì "đâm; hấp").
  Nghĩa thẻ giữ theo từ điển/NIKL + nghĩa video trong mọi trường hợp lệch.
- **Tesseract: chỉ làm bản nháp** (OCR toàn khung chậm, hay lỗi dưới tải;
  bản đọc cuối bằng mắt trên montage + ví dụ slide). Số từ chỉ có Tesseract
  mà chưa qua mắt người: 0 — mọi từ đều đã đọc bằng mắt và đối chiếu ví dụ.

## Chưa xong và vì sao

1. **Lens 0/233** — cần browser agent (xem trên). Không thể làm bằng subagent
   thường. Đây là phần chưa xong lớn nhất của V-BB-3 theo QT-39.
2. **Nghĩa 찌다**: thẻ ghi 2 nghĩa chính "đâm; hấp"; Dịch cho nghĩa thứ 3
   "ngột ngạt" (thời tiết). Verifier nên kiểm ví dụ trong video P6 để chốt
   nghĩa nào video dạy; nếu video dạy nghĩa "ngột ngạt" thì bổ sung ở Đợt B.
3. **2 nghĩa của 쓰다 (viết/mặc)**: đã có thẻ trong kho TP; việc tách nghĩa
   là của Đợt B (đúng), không thuộc Đợt A (đủ).
4. **Số pin đếm TP trong suite**: sau khi gộp, pin đếm TP (nếu có) cần cập nhật
   +89 thẻ / +89 `w` duy nhất; patch này không tự sửa pin.
