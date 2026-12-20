# TRẠNG THÁI Đợt A(2) v308 — BỔ SUNG TỪ VỰNG LÕI (lead A2)

**Phạm vi (Linh quyết 13:28 19/12: bổ sung HẾT, không phải một phần):**
- EN: HẾT 5.231 từ lõi A1–B2 còn thiếu (CEFR-J v1.5, thước thay thế QT-26).
- TP: hạng A 391 từ (nikl_missA_union.json) + từ mới Cấp 3/4 theo khung NIKL + 64 từ hạng A chỉ có trong kho luyện phát âm PH (chưa có thẻ từ SRS — mục S2 §3.5 AUDIT_TOPIK, bổ sung theo tinh thần "đủ hết").

**Tổng: 8.563 thẻ mới** (EN 5.231 + TP 3.332). GHI THÀNH FILE DỮ LIỆU trong `scratch-v308/a2_en/` + `a2_tp/` — KHÔNG sửa trực tiếp cây nháp (5 nhóm Đợt A chạy song song; integrator áp dụng sau).

## Nguồn + quyết đã chốt (ghi để khỏi quyết lại)

- Luật đứng: `~/workspace/QUY_TAC_DUNG.md` (QT-19, QT-20, QT-24, QT-25, QT-26, QT-28). TUYỆT ĐỐI không viết chuỗi "Wav2Vec2". Tất cả nội dung từ đầu đến cuối phải đủ và đúng hết (Linh 13:33 19/12).
- EN: danh sách `scratch-audit-du-dung/cefrj_missing_v307.json` — 5.231 từ riêng; mỗi từ gán cấp THẤP NHẤT nó xuất hiện (A1 580 / A2 885 / B1 1.681 / B2 2.085). Band theo bảng IELTS_BAND_CEFR của chính web (index.html:11952): A1 → Band 2,0; A2 → Band 3,0; B1 → Band 4,0; B2 → Band 5,5 (B2 đầu dải).
- **IPA tiếng Anh: GIỌNG MỸ (General American)** — theo quyết Linh 13:28 "mục tiêu giọng mỹ" cho track IELTS. /r/ là ɹ ở mọi chỗ; /ɑ/ không phải /ɒ/; /oʊ/ không phải /əʊ/; nguyên âm r-color /ɚ/ (không nhấn) / /ɝ/ (nhấn); theo đúng kiểu IPA Mỹ đã có trên web ở thẻ TC (vd /əˈɡɹiːmənt/, /ˈkɑntɹækt/, /ˈpɹefɹɚns/, /ˌɑpəˈɹeɪʃən/). **LƯU Ý CHO INTEGRATOR:** 8.552 thẻ EN cũ đang dùng IPA Anh (vd /həˈləʊ/, /ˈstjuːdənt/) — thẻ mới giọng Mỹ sẽ lệch giọng với thẻ cũ cho tới khi coordinator Đợt B quyết chuyển toàn bộ track EN sang Mỹ hay giữ Anh. File dữ liệu ghi rõ IPA Mỹ để chuyển đổi sau nếu cần.
- TP Cấp 3/4: danh sách khung NIKL 10.635 từ KHÔNG có trên đĩa (audit không tải được link data.go.kr). **Nguồn thay thế QT-26:** Lexcel Korean word list (`scratch-v308/lexcel_korean.json`, tải 19/12 từ https://lexcel.delucid.com/korean.json — dữ liệu gốc NIKL 2017 국제 통용 한국어 표준 교육과정, KOGL loại 1; đã đối chiếu: số từ riêng theo cấp topik L1 713 / L2 1.071 / L3 1.562 / L4 2.099 / L5 2.171 / L6 2.477, thấp hơn khung gốc ~5% do gộp list + 970 mục chưa gắn cấp). L3 thiếu 1.163 → sau khử trùng với L4 (10 từ) và hạng A (20 từ): **1.143**. L4 thiếu 1.752 → sau khử trùng: **1.734**. Khớp điều chỉnh họ từ (W ~ W+하다/W+되다) như audit. 13 tiếp đầu/vĩ ngữ (-기, -사, …) giữ lại làm thẻ riêng trong bộ "Tiếp đầu ngữ / tiếp vĩ ngữ thường gặp".
- TP RR: NIKL Revised Romanization 2000 (QT-07); **biến âm ㅎ: động từ/tính từ -하다 HỢP BẬT HƠI** (따뜻하다 → ttatteutada, KHÔNG phải ttatteuthada); danh từ giữ h (축하 → chukha). 학교 = hakgyo, 생각해요 = saenggakaeyo.
- TP hạng A: 391 từ (union, đã trừ kho PH). 64 từ fam−union (audit ghi 61 — lệch 3 từ, đã tính lại từ file: 64) làm chunk riêng TP-A-PH-01.
- EN có 117 cụm từ (vd credit card, living room, have to) → thẻ cụm như web đã có (vd "when it comes to"). 7 mục lẻ (café, cybercafé, mp3 player, dr., mr., mrs., ms.) → vẫn làm thẻ (danh xưng Dr./Mr./Mrs./Ms. là thẻ cách xưng hô).

## Định dạng thẻ (Y HỆT thẻ mẫu trên web)

- **EN set:** `{ topic, theme, band, cards: [...] }` (vd topic "Học tập và giáo dục", theme "Education - Giáo dục", band "Band 6,5"). **EN card:** `{ w, ipa, vi, col, ex, exv, use, err }` — ex PHẢI chứa headword; use/err tiếng Việt đơn giản, ví dụ trước — quy tắc sau; err = lỗi hay gặp của người Việt + cách đúng.
- **TP set:** `{ topic, cards: [...] }`. **TP card:** `{ w, r, vi, col, ex, exv, use, err }` — ex tiếng Hàn PHẢI chứa headword (dạng -요 tự nhiên); use/err tiếng Việt đơn giản.
- File xuất: `a2_en/A2_EN-XX.js` / `a2_tp/A2_TP-XX.js`, đầu file ghi chú chunk + nguồn + cấp/band/stage, cuối file ghi số đếm; kiểm bằng node (parse được + số thẻ = đúng số từ chunk, mỗi từ đúng 1 lần, không thêm/không bớt). Chỗ chưa chắc: vẫn viết bản tốt nhất + ghi vào danh sách "CẦN ĐỐI CHIẾU" cuối file, không trình bày như đã đúng.

## Chunk (31 chunk — file danh sách trong `scratch-v308/a2_chunks/`, manifest `MANIFEST.json`)

| Nhóm | Chunk | Từ |
|---|---|---|
| EN A1 (Band 2,0) | EN-A1-01..02 | 300 + 280 = 580 |
| EN A2 (Band 3,0) | EN-A2-01..03 | 300 + 300 + 285 = 885 |
| EN B1 (Band 4,0) | EN-B1-01..06 | 300×5 + 181 = 1.681 |
| EN B2 (Band 5,5) | EN-B2-01..07 | 300×6 + 285 = 2.085 |
| TP A (chặng 1-2) | TP-A-01..02 | 200 + 191 = 391 |
| TP A-PH (chặng 1-2) | TP-A-PH-01 | 64 |
| TP L3 (chặng 4) | TP-L3-01..04 | 300×3 + 243 = 1.143 |
| TP L4 (chặng 5) | TP-L4-01..06 | 300×5 + 234 = 1.734 |

## TIẾN ĐỘ

- [x] 13:35 19/12 — Đọc QUY_TAC_DUNG.md + AUDIT_VOCAB.md + AUDIT_TOPIK.md (§2.2, §3) + AUDIT_DU_DUNG_v307.md §10(2); soi mẫu thẻ EN/TP/TC trên content-new.js + content.js; tải Lexcel Korean word list; tính danh sách L3/L4 thiếu; chia 31 chunk; ghi file trạng thái này.
- [x] 13:38 19/12 — Giao đủ 31 chunk cho subagent: 18 EN (A1-01..B2-07) + 13 TP (A-01, A-02, A-PH-01, L3-01..04, L4-01..06). Đang chờ kết quả; không polling, kết quả về tự động.
- [x] 13:45 19/12 — **TP-A-PH-01 XONG (1/31):** 64 thẻ / 2 bộ, file `scratch-v308/a2_tp/A2_TP-A-PH-01.js` (25.903 B). Đã kiểm trên đĩa bằng node: parse được, 64/64 từ chunk có mặt đúng 1 lần, đủ 8 trường, không có chuỗi cấm. 5 "EX MISSING HEADWORD" trong log kiểm của agent là báo giả (dạng -요 bất quy tắc: 매워요, 빨라요, 써요, 예뻐요, 커요). Không có từ cần đối chiếu.
- [x] 13:47 19/12 — **EN-A2-02 XONG (2/31):** 300 thẻ / 8 bộ, Band 3,0, file `scratch-v308/a2_en/A2_EN-A2-02.js` (107.649 B). Đã kiểm trên đĩa bằng node: 300/300 từ chunk có mặt, 0 trùng, 300 trường ipa, 0 GB trong IPA (/ɒ/, /əʊ/ = 0), 0 /r/ thường trong IPA, đủ 8 trường, không có chuỗi cấm. 2 dấu /ɒ/, /əʊ/ trong file chỉ nằm ở dòng ghi chú đầu file (giải thích quy tắc), không nằm trong IPA thẻ. Không có từ cần đối chiếu. Lưu ý agent đã xử lý: thẻ "hiking" sửa ví dụ sai ngữ pháp; các cặp biến thể Anh/Mỹ (favor/favour…) làm thẻ riêng có ghi chú trong use/err.
- [x] 13:49 19/12 — **EN-A2-01 XONG (3/31):** 300 thẻ / 9 bộ, Band 3,0, file `scratch-v308/a2_en/A2_EN-A2-01.js` (103.781 B). Đã kiểm trên đĩa: 300/300 từ, 0 trùng, 300 ipa, 0 GB trong IPA, đủ 8 trường, không chuỗi cấm. **PHÁT HIỆN + SỬA 2 lỗi /r/ thường trong IPA (lead tự sửa trên file dữ liệu):** angrily /ˈæŋɡrəli/ → /ˈæŋɡɹəli/; contrast /ˈkɑːntræst/ → /ˈkɑːntɹæst/ (2 chỗ: ipa + use). Kiểm lại sau sửa: 0 /r/ thường trong IPA. **CẦN ĐỐI CHIẾU (5 từ, ghi cuối file):** aged, detail, been, envelope, contrast.
- [x] 13:49 19/12 — **EN-B1-06 XONG (4/31):** 181 thẻ / 5 bộ, Band 4,0, file `scratch-v308/a2_en/A2_EN-B1-06.js` (91.944 B). Đã kiểm trên đĩa: 181/181 từ, 0 trùng, 181 ipa, 0 GB, 0 /r/ thường trong IPA, đủ 8 trường, không chuỗi cấm. Không có từ cần đối chiếu (washbowl đã đối chiếu Cambridge Mỹ /ˈwɑːʃ.boʊl/).
- [x] 13:51 19/12 — **EN-B2-02 XONG (5/31):** 300 thẻ / 10 bộ, Band 5,5, file `scratch-v308/a2_en/A2_EN-B2-02.js` (118.780 B). Đã kiểm trên đĩa: 300/300 từ, 0 trùng, 300 ipa, đủ 8 trường, không chuỗi cấm. **PHÁT HIỆN + SỬA 4 lỗi /r/ thường trong IPA (lead tự sửa):** comprehension /ˌkɑmprəˈhenʃən/ → /ˌkɑmpɹəˈhenʃən/; comprehensive → /ˌkɑmpɹəˈhensɪv/; compress /kəmˈpres/ → /kəmˈpɹes/; compression /kəmˈpreʃən/ → /kəmˈpɹeʃən/. Kiểm lại sau sửa: 0 /r/ thường trong IPA. Không có từ cần đối chiếu.
- [x] 13:53 19/12 — **5 chunk xong thêm (10/31):**
  - **EN-B1-03: 300 thẻ / 8 bộ, Band 4,0** — `a2_en/A2_EN-B1-03.js` (129.192 B). Kiểm đĩa: 300/300 từ, 0 trùng, 300 ipa, 0 GB, không chuỗi cấm. **SỬA 123 /r/ thường trong IPA** (hệ thống: /ɔːr/ → /ɔːɹ/, vd formal, floor; kiểm lại 0). **CẦN ĐỐI CHIẾU (13 từ):** gaol, gall, hearted, hiv, instal, judgement/judgment, humour/humor, full stop, jumper, first-floor, inquiry, involuntarily, innermost. Lưu ý: theme từng bộ là chủ đề riêng (vd "Daily Life & Feelings - Đời sống & cảm xúc"), không đồng nhất "English - Tiếng Việt" như các chunk khác — integrator lưu ý, không phải lỗi.
  - **EN-A2-03: 285 thẻ / 8 bộ, Band 3,0** — `a2_en/A2_EN-A2-03.js` (113.253 B). Kiểm đĩa: 285/285 từ, 0 trùng, 285 ipa, 0 GB, không chuỗi cấm. **SỬA 1 /r/ thường** (traveler /ˈtɹævələr/ → /ˈtɹævələɹ/); kiểm lại 0. **CẦN ĐỐI CHIẾU (2 từ):** yeah (/jeə/ vs /jæ/), toward/towards (/tɔːɹd/ 1 âm tiết vs /təˈwɔːɹd/).
  - **EN-B2-04: 300 thẻ / 8 bộ, Band 5,5** — `a2_en/A2_EN-B2-04.js` (124.398 B). Kiểm đĩa: 300/300 từ, 0 trùng, 300 ipa, 0 GB, không chuỗi cấm. **SỬA 77 /r/ thường trong IPA** (hệ thống: /pr/ → /pɹ/, vd impractical, impressed, impressionism; kiểm lại 0). **CẦN ĐỐI CHIẾU (8 từ):** madame, mamma/mama, mediaeval, ling, mausoleum, mogul, moonscape, missile.
  - **TP-A-02: 191 thẻ / 6 bộ** — `a2_tp/A2_TP-A-02.js` (46.089 B). Kiểm đĩa: 191/191 từ, 0 trùng, 0 dạng "thada" đáng ngờ trong RR, không chuỗi cấm. Không từ cần đối chiếu. Ghi chú cuối file: 이분 (nghĩa kính ngữ "vị này", ref_gloss Hán-tự khác), 호주 (ref_gloss trống), 층 (ref_gloss lỗi), 피우다/찍다/치다/해 đa nghĩa.
  - **TP-A-01: 200 thẻ / 6 bộ** — `a2_tp/A2_TP-A-01.js` (49.396 B). Kiểm đĩa: 200/200 từ, 0 trùng, 0 dạng "thada" đáng ngờ, không chuỗi cấm. Không từ cần đối chiếu (2 từ ref_gloss null là địa danh 남대문시장, 설악산).
- [!] 13:51 19/12 — **2 chunk LỖI (tràn output, không có file): EN-B1-01 (300 từ) + TP-L4-06 (234 từ). Đã giao lại, chia đôi mỗi chunk để tránh tràn:** B1-01a (từ 1–150) + B1-01b (từ 151–300); L4-06a (từ 1–117) + L4-06b (từ 118–234). Lead sẽ gộp 2 nửa ở bước kiểm tổng. Hướng dẫn chống tràn đã ghi trong brief (ghi file nhiều lần nhỏ).
- [!] **ĐÍNH CHÍNH 13:55 19/12 — hai chunk "lỗi" trên GHI SAI TÊN (suy từ số thứ tự, sai):** kiểm `subagent.list` thấy agent lỗi thật là **EN-A1-02** (a9c122d5) và **TP-L3-03** (e4204919); còn agent gốc **EN-B1-01** (6b66d5f7) và **TP-L4-06** (a897448b) **VẪN ĐANG CHẠY** và đang ghi file (B1-01.js đã 114/300 lúc 13:54). Hai cặp agent làm lại B1-01a/b + L4-06a/b trở thành **bảo hiểm trùng** — vẫn để chạy (file khác nhau, không đụng), lead sẽ chọn 1 bản hoàn chỉnh ở bước kiểm tổng, bản thừa bỏ. **Chunk lỗi thật cần làm lại: EN-A1-02 (280 từ), EN-B2-06 (300 từ, lỗi 13:48), TP-L3-03 (300 từ) — đã giao lại chia đôi lúc 13:55:** A1-02a/b (140+140), B2-06a/b (150+150), L3-03a/b (150+150).
- [x] 13:55 19/12 — **7 chunk xong thêm (17/31), đã kiểm trên đĩa bằng node (regex đếm đã sửa để bắt cả key có ngoặc kép `"w":` — các file dùng key JSON):**
  - **EN-A1-01: 300 thẻ / 8 bộ, Band 2,0** — `a2_en/A2_EN-A1-01.js`. Kiểm đĩa: 300/300 từ, 0 trùng, syntax OK. **SỬA 81 /r/ thường trong IPA** (hệ thống; kiểm lại 0), 0 GB. **CẦN ĐỐI CHIẾU (6):** february, august, because, aeroplane, either, dr/dr.
  - **EN-B1-05: 300 thẻ, Band 4,0** — `a2_en/A2_EN-B1-05.js`. Kiểm đĩa: 300/300 từ, syntax OK. **SỬA 1 /r/ thường**; kiểm lại 0. Không thấy mục CẦN ĐỐI CHIẾU trong file (sẽ đối chiếu với báo cáo agent khi về).
  - **EN-B2-01: 300 thẻ, Band 5,5** — `a2_en/A2_EN-B2-01.js`. Kiểm đĩa: 300/300 từ, syntax OK. **SỬA 1 /r/ thường**; kiểm lại 0. Không có từ cần đối chiếu.
  - **EN-B2-03: 300 thẻ, Band 5,5** — `a2_en/A2_EN-B2-03.js`. Kiểm đĩa: 300/300 từ, syntax OK, 0 /r/ thường ngay từ đầu. **CẦN ĐỐI CHIẾU (1):** glocal.
  - **EN-B2-05: 300 thẻ / 9 bộ, Band 5,5** — `a2_en/A2_EN-B2-05.js`. Kiểm đĩa: 300/300 từ, syntax OK, 0 /r/ thường. **CẦN ĐỐI CHIẾU (6):** olympia, pa, ph, net surfer/netsurfer, predicate, prehuman.
  - **EN-B2-07: 285 thẻ / 8 bộ, Band 5,5** — `a2_en/A2_EN-B2-07.js`. Kiểm đĩa: 285/285 từ, syntax OK, 0 /r/ thường. Không thấy mục CẦN ĐỐI CHIẾU trong file.
  - **TP-L3-04: 243 thẻ / 7 bộ** — `a2_tp/A2_TP-L3-04.js`. Kiểm đĩa: 243/243 từ, 0 trùng, syntax OK, 0 dạng "thada" đáng ngờ. **CẦN ĐỐI CHIẾU (gloss chunk ghi sai, agent đã sửa theo nghĩa đúng):** 포함 (chunk ghi "gunboat"), 피하다 (chunk ghi "to help"), 정신없다/정신없이 (chunk hoán đổi nghĩa), 통통하다 (chunk ghi "fatly")…
- [x] 13:57 19/12 — **QUÉT TOÀN BỘ ĐĨA (node --check + đếm + missing + plain-r + chuỗi cấm): 26/31 chunk ĐẠT, tổng 7.149 thẻ.** Mới xong thêm so với lượt trước:
  - **EN-B1-02: 300 thẻ / 8 bộ, Band 4,0** — 300/300 từ, syntax OK, 0 /r/ thường. Không từ cần đối chiếu (connexion, courgette, encyclopaedia, debris, dioxide đã đối chiếu Cambridge Mỹ).
  - **EN-B1-04: 300 thẻ / 9 bộ, Band 4,0** — 300/300 từ, syntax OK, 0 /r/ thường. **CẦN ĐỐI CHIẾU (1):** ness.
  - **TP-L3-01: 300 thẻ** — 300/300 từ, syntax OK, 0 thada đáng ngờ.
  - **TP-L3-02: 300 thẻ** — 300/300 từ, syntax OK, 0 thada đáng ngờ.
  - **TP-L4-01: 300 thẻ** — 300/300 từ, syntax OK, 0 thada đáng ngờ.
  - **TP-L4-02: 300 thẻ** — 300/300 từ, syntax OK, 0 thada đáng ngờ.
  - **TP-L4-03: 300 thẻ** — 300/300 từ, syntax OK, 0 thada đáng ngờ.
  - **TP-L4-04: 300 thẻ** — 300/300 từ, syntax OK, 0 thada đáng ngờ.
  - **EN-B1-01: file gốc ĐẠT 300/300** (agent gốc xong sau) — dùng file này; 2 file nửa B1-01a (90/150, đang viết dở) + B1-01b (150/150, xong) thành thừa, bỏ ở bước gộp.
  - **Bổ sung CẦN ĐỐI CHIẾU từ báo cáo agent về muộn:** B1-05 (4: sundial, reunify, soap opera, social networking); L3-04 bổ sung (조언/줄넘기/파마/하숙 sai từ loại; 토, 주간, 철 đa nghĩa; 취하다/태우다/표시 ref_topik 5/4/5 cao hơn Cấp 3; **22 thẻ dùng dạng chia bất quy tắc nên ex không chứa nguyên dạng headword** — verifier KHÔNG được cờ theo nghĩa đen, tiêu chí là dạng -요 tự nhiên).
- [x] 14:00 19/12 — **5 báo cáo hoàn thành về thêm (đã nằm trong 26 chunk ĐẠT ở quét đĩa — chỉ bổ sung chi tiết, không tăng số đếm):**
  - **EN-B1-01 (báo cáo chính thức):** 300 thẻ / 8 bộ, Band 4,0. Không từ cần đối chiếu (advert, aborigine, auxiliary đã đối chiếu Cambridge Mỹ).
  - **TP-L3-01:** 300 thẻ / 9 bộ (gồm bộ tiếp tố 9 thẻ). **CẦN ĐỐI CHIẾU (6):** 대상, 도서, -사, -소, 데리다, 감다. **LƯU Ý:** agent đổi 53 ví dụ sang dạng -고 / -고 있어요 để giữ nguyên gốc từ (thay vì -요) + 2 thẻ dùng dạng giải thích "X다는 말은…" — vẫn là tiếng Hàn tự nhiên, nhưng lệch brief (-요); verifier/integrator lưu ý, không phải lỗi sai nghĩa.
  - **TP-L3-02:** 300 thẻ / 9 bộ. **CẦN ĐỐI CHIẾU (10):** 묵다, 반하다, 수리, 서, 벽지, 사적, 물리다, 박, 부, 바. Agent tự phát hiện + gỡ dòng ghi chú chứa chuỗi cấm ở header, kiểm lại đạt.
  - **TP-L4-03:** 300 thẻ / 9 bộ. **CẦN ĐỐI CHIẾU (9):** 미련, 복수, 사태, 사상, 불구하다, 못지않다, 발꿈치, 반값, 빗방울.
  - **TP-L4-01:** 300 thẻ / 10 bộ (bộ tiếp tố 30 thẻ gồm 4 tiếp vĩ ngữ -간/-자/-질/-째 + phó từ). **CẦN ĐỐI CHIẾU:** -자, 까먹다, 고요, 그럭저럭, 간접적/과학적/기본적/객관적/근본적.
- [x] 14:02 19/12 — **3 báo cáo hoàn thành về thêm; L4-05 xong, L4-06 xong qua 2 nửa → 28/31 chunk:**
  - **TP-L4-04: 300 thẻ / 9 bộ** (đã trong 26 chunk quét đĩa). **CẦN ĐỐI CHIẾU (15):** 식물, 수없이, 수동적, 어쩌다, 얻어먹다, 숨지다, 시중, 실장, 수상, 요, 십상, 여간, 요새, 쓰다듬다, 욕망. Bộ 9 có tiếp đầu ngữ 신-.
  - **TP-L4-02: 300 thẻ / 9 bộ** (đã trong 26 chunk quét đĩa). **CẦN ĐỐI CHIẾU (7):** 멍멍, 띠다, 되풀이, 마련, 다짐, 논리적, 더럽히다. Bộ 9 có tiếp đầu ngữ 대- + danh từ phụ thuộc.
  - **TP-L4-05: 300 thẻ / 9 bộ — MỚI XONG.** Kiểm đĩa lúc 14:02: 300/300 từ, syntax OK, 0 thada đáng ngờ, **chuỗi cấm ĐÃ SẠCH** (agent tự xóa dòng ghi chú đầu file). **CẦN ĐỐI CHIẾU (13 — ref_gloss sai đã sửa):** 유지, 유치하다, 이상적, 이어, 이해관계, 인력, 조화, 진정하다, 이왕, 이제야, 원만하다, 일대, 잠자리.
  - **TP-L4-06: XONG QUA 2 NỬA a/b (117+117=234, syntax OK, sạch).** File gốc A2_TP-L4-06.js (77/234, đang viết dở, còn chuỗi cấm ở dòng 13) THỪA — sẽ xóa ở bước dọn cuối, dùng 2 nửa a/b.
- [!] 14:02 19/12 — Chuỗi cấm trên đĩa hiện CHỈ CÒN 1 file: `a2_tp/A2_TP-L4-06.js` (file gốc thừa, sẽ xóa). Toàn bộ file dùng được đều sạch (grep = 1 file).
- [x] 14:04 19/12 — **4 báo cáo hoàn thành về thêm — đều là FILE NỬA THỪA (bảo hiểm), đã kiểm trên đĩa: B1-01a (150/150, syntax OK, sạch), B1-01b (150/150, syntax OK, sạch), L4-06a (117/117, syntax OK, sạch), L4-06b (117/117, syntax OK, sạch).** Dùng file gốc B1-01 (300/300) + 2 nửa L4-06a/b; 4 file nửa này + file gốc L4-06 (77/234, còn chuỗi cấm) sẽ xóa ở bước dọn cuối. Chi tiết CẦN ĐỐI CHIẾU bổ sung: B1-01a (aborigine — từ nhạy cảm, khuyên dùng Aboriginal people; acknowledgement/acknowledgment); B1-01b (categorise/categorize, civilisation/civilization, characterise/characterize; bust/buddy thân mật; bound, commit); L4-06a (총리 = thủ tướng, ref_gloss sai; 측 = âm tiết Hán, không đứng một mình; 18 thẻ ex dạng -요 không chứa nguyên dạng headword — verifier không cờ literal); L4-06b (화장지 = giấy vệ sinh, ref_gloss "giấy trang điểm" hiếm; 한결 = hơn hẳn).
- [x] 14:05 19/12 — **TP-L4-06 FILE GỐC XONG (agent gốc về sau): 234 thẻ / 6 bộ.** Kiểm đĩa: 234/234 từ, 0 thiếu, syntax OK, 0 thada đáng ngờ, **chuỗi cấm ĐÃ SẠCH** (agent tự gỡ dòng ghi chú đầu file). → **Dùng file gốc làm chính; 2 nửa a/b thành thừa** (đổi so với ghi chú 14:02). **CẦN ĐỐI CHIẾU:** 편의 (pyeoni vs pyeonui), 측 (ref_gloss lỗi), 하 (danh từ Hán-Việt "phía dưới", ít dùng độc lập). **Grep toàn cây a2_en + a2_tp = SẠCH (exit 1), không còn chuỗi cấm ở đâu.**
- [x] 14:06 19/12 — **EN-A1-02 PHẦN B XONG: 140 thẻ / 4 bộ, Band 2,0.** Kiểm đĩa: 140/140 từ sau của chunk, 0 thiếu, syntax OK, 0 /r/ thường trong IPA, không chuỗi cấm, không từ cần đối chiếu. Phần A vẫn đang chạy.
- [x] 14:07 19/12 — **EN-A1-02 PHẦN A XONG: 140 thẻ / 4 bộ, Band 2,0.** Kiểm đĩa: 140/140 từ đầu của chunk, 0 thiếu, syntax OK, 0 /r/ thường trong IPA, không chuỗi cấm. → **EN-A1-02 XONG QUA 2 NỬA (280 thẻ).** **CẦN ĐỐI CHIẾU:** mommie (cách viết hiếm của mommy); mr/mr. và mrs/mrs. (trùng chỉ khác dấu chấm — giữ cả 4 thẻ?); practise/programme/maths (chính tả Anh — giữ nguyên?); merry (chủ yếu trong "Merry Christmas!").
- [x] 14:08 19/12 — **TP-L3-03 PHẦN B XONG: 150 thẻ / 5 bộ.** Kiểm đĩa: 150/150 từ sau của chunk, 0 thiếu, syntax OK, 0 thada đáng ngờ, không chuỗi cấm. **CẦN ĐỐI CHIẾU (ref_gloss sai đã sửa):** 왼발 (chunk ghi "the right foot" — sai, là chân trái), 인상 (danh từ "ấn tượng", không phải "pulling"), 전원 (đồng âm 3 nghĩa), 으악 (thán từ, không phải trạng từ). Phần A vẫn đang chạy.
- [x] 14:09 19/12 — **EN-B2-06 PHẦN A XONG: 150 thẻ / 5 bộ, Band 5,5.** Kiểm đĩa: 150/150 từ đầu của chunk, 0 thiếu, syntax OK, 0 /r/ thường trong IPA, không chuỗi cấm. **CẦN ĐỐI CHIẾU:** scholasticism, scrooge, shakespearean (viết hoa trong bài trang trọng), reorganise/reorganize, revolutionise/revolutionize, retard (cảnh báo không dùng chỉ người).
- [x] 14:10 19/12 — **TP-L3-03 PHẦN A XONG: 150 thẻ / 4 bộ.** Kiểm đĩa: 150/150 từ đầu của chunk, 0 thiếu, syntax OK, 0 thada đáng ngờ, không chuỗi cấm. → **TP-L3-03 XONG QUA 2 NỬA (300 thẻ).** **CẦN ĐỐI CHIẾU:** 수선 (danh từ "sửa chữa" vs tính từ "ồn ào"), 수정 ("sửa chữa" phổ biến hơn "pha lê"), 영리하다 ("thông minh" vs "profit-seeking"), 양식 (2 nghĩa), 얼마간, 여 (giọng văn cổ), 시기 ("thời cơ"/"thời kỳ").
- [x] 14:12 19/12 — **EN-B2-06 PHẦN B XONG: 150 thẻ / 5 bộ, Band 5,5.** Kiểm đĩa: 150/150 từ sau của chunk, 0 thiếu, syntax OK, 0 /r/ thường trong IPA, không chuỗi cấm. → **EN-B2-06 XONG QUA 2 NỬA (300 thẻ) → 31/31 CHUNK XONG.** **CẦN ĐỐI CHIẾU:** 5 cặp Anh/Mỹ (skilful/skillful, skilfully/skillfully, socialise/socialize, sulfur/sulphur, specialty/speciality); shooting, squash, spur, stake, stroke, substance, subdivision (thứ tự ưu tiên nghĩa); soviet (viết hoa Soviet era trong văn chuẩn).
- [x] 14:12 19/12 — **KIỂM TỔNG CUỐI (`verify_a2_final.js`): PROBLEMS (0).** Tổng **8.559 thẻ** (8.563 đã soạn − 4 trùng gộp). Mọi chunk: số thẻ = số từ chunk, 0 thiếu/thừa/trùng. Trùng toàn cục EN 0, TP 0. IPA: 0 /r/ thường, 0 GB. RR: 0 thada đáng ngờ. Đủ 8 trường mọi thẻ. Chuỗi cấm: grep toàn cây = 0. EX literal-miss EN = 0; TP = 898, toàn bộ là dạng chia hợp lệ (927 -다 + 18 tiếp tố/màu — đã phân tích tay, xem INTEGRATOR_A2.md).
- [x] 14:12 19/12 — **GỘP 4 TỪ TRÙNG (lead):** 쇠고기, 씨, 한국어, 짜다 có ở cả hạng A và khung L3 → xóa khỏi file L3, giữ 1 thẻ mỗi từ ở cấp A; sửa RR 쇠고기 "swoegogi"→"soegogi" + gộp ghi chú hay; footer 3 file L3 đã sửa số đếm. File thừa B1-01a/b, L4-06a/b đã chuyển vào `superseded/` (không xóa hẳn).
- [x] 14:12 19/12 — **BÀN GIAO INTEGRATOR:** `scratch-v308/INTEGRATOR_A2.md` (danh sách file, cách áp dụng, các cờ cần coordinator quyết, danh sách đã kiểm). **Đợt A(2) HOÀN THÀNH — không đẩy live (parent lo).**
- [ ] EN — 18 chunk (18/18 XONG).
- [ ] TP — 13 chunk (13/13 XONG).
- [!] 13:57 19/12 — **2 file đang viết dở CHỨA CHUỖI CẤM trong ghi chú đầu file** (agent ghi `// TUYỆT ĐỐI không chứa chuỗi "Wav2Vec2".`): `a2_tp/A2_TP-L4-05.js:9` và `a2_tp/A2_TP-L4-06.js:13`. CHƯA sửa ngay vì agent còn đang ghi file (sợ đụng); **lead sẽ xóa 2 dòng này ở bước kiểm tổng sau khi agent xong** + quét lại toàn bộ grep = 0.
- [ ] EN — 18 chunk (16/18 xong; A1-02 + B2-06 chỉ còn 2 nửa làm lại đang chạy).
- [ ] TP — 13 chunk (10/13 xong; L3-03 chỉ còn 2 nửa làm lại đang chạy; L4-05 đang viết dở 234/300; L4-06 xong qua 2 nửa a/b 117+117, file gốc 77/234 thừa + chứa chuỗi cấm sẽ bỏ).
- [ ] Kiểm tổng: cộng số thẻ 8.563 + kiểm trùng + kiểm IPA/RR bằng máy (lead làm sau khi đủ file).
- [ ] Bàn giao integrator (ghi chú áp dụng + file manifest).

## GHI CHÚ VẬN HÀNH

- Subagent chỉ ghi file dữ liệu của chunk mình; không sửa cây nháp, không sửa file chunk của chunk khác.
- Mỗi chunk xong phải có: file .js parse được bằng node + số thẻ = số từ chunk + danh sách CẦN ĐỐI CHIẾU (nếu có).
- Không đẩy live; parent lo phần đẩy.
