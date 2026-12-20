# A1d — Áp patch: bộ thủ + chiết tự tiếng Trung (v308 Đợt A1)

Nhóm A1d. Vá thiếu S2 T-B1 của báo cáo soát
`scratch-audit-du-dung/AUDIT_DU_DUNG_v307.md` §5.2
("部首" 0 lần, "拆字" 0 lần trong nội dung viết; "chiết tự" 1 lần = tiêu đề video zh-w8).

**Trạng thái: ĐÃ KIỂM CHỨNG trên bản sao — 32/32 PASS** (chạy 19/12/2026, xem §4).
Chưa áp vào cây nháp thật. File patch ở `~/workspace/ielts-rebuild/scratch-v308/`:

| File | Nội dung | Cỡ |
|---|---|---|
| `a1d_data.js` | `ZH_RADICALS` (214) + `ZH_ZHEZI` (62) + `ZH_RADICAL_STEPS` (2 bài) | 27.547 byte |
| `a1d_index_snippets.js` | 8 miếng patch index.html S1–S8 (neo + mới, chép nguyên văn) | 10.190 byte |
| `a1d_verify.js` | Kiểm chứng sau áp (dữ liệu + jsdom render thật) | — |
| `a1d_apply_test.py` | Áp thử lên bản sao `/tmp/a1d_test` (để chạy verify trước khi áp thật) | — |
| `a1d_gen_radicals_src.js`, `a1d_zhezi_ids.js` | Script sinh dữ liệu (tái lập / verifier độc lập) | — |

## 1. Nội dung đã soạn

**214 bộ thủ Khang Hi** (`ZH_RADICALS`, `{n, r, py, vi, full?, v?, star?, noEx?, ex, lv}`):
- Số 1–214 đúng thứ tự; chữ bộ, pinyin (đọc khi làm bộ thủ), nghĩa Việt, dạng giản thể/phồn thể/biến thể trong chữ.
- **140 bộ** ví dụ HSK1/HSK1–2; **56 bộ** chỉ có ví dụ HSK3–6 (ghi rõ cấp); **18 bộ** không có chữ ví dụ nào trên web → ghi "Chưa có chữ ví dụ trên web — cần đối chiếu giáo trình" (QT-26, không bịa): 45, 90, 131, 161, 171, 179, 190, 191, 192, 193, 197, 198, 202, 204, 205, 206, 213, 214.
- **30 bộ ★** gặp nhiều nhất ở HSK1–2 (đếm bằng kRSUnicode): 30, 9, 75, 149, 85, 130, 162, 64, 61, 72, 38, 1, 109, 118, 120, 140, 32, 18, 40, 12, 37, 24, 167, 31, 50, 184, 96, 86, 145, 39.
- Mọi chữ ví dụ đã kiểm kRSUnicode (Unihan) đúng số bộ + có trong `ZH_STROKES` của web.
- Nguồn: bảng Kangxi radical (Wikipedia, đọc trực tiếp 19/12/2026); nghĩa Việt dịch từ nghĩa Anh + Hán-Việt. Ghi chú đọc khác bộ/đứng một mình (厂 hǎn/chǎng, 广 yǎn/guǎng, 糸 mì/sī, 匸 xì/xǐ).

**62 chữ chiết mẫu** (`ZH_ZHEZI`, `{han, py, vi, parts, kind, lv, st?}`):
50 HSK1 + 12 HSK2; 11 hội ý + 51 hình thanh; **24 mẫu khớp nối nét 100%** với `ZH_STROKES` của web; **62/62 khớp IDS** (CHISE/cjkvi-ids). Đã loại 5 ứng viên HSK3/không cấp (森众品把晶).
Ví dụ: 好 = 女 + 子 (hội ý), 明 = 日 + 月 (hội ý), 妈 = 女 + 马 (hình thanh), 河 = 氵 + 可 (hình thanh).

**2 bài phương pháp** (`ZH_RADICAL_STEPS`, dạng như `ZH_PH_STEPS`, không quiz):
1. `radicals` — "Bộ thủ: đoán nghĩa chữ qua một mảnh nhỏ" (hook 氵; 6 ví dụ; quy tắc: 214 bộ, tra từ điển, đoán nghĩa + cảnh báo; bảng đổi dạng trong chữ; tip học 30 ★ trước). Nhúng video `zhPractice:janus2` (I-HI6D1ZFQo, Khoai Tây yêu tiếng Trung) qua `videoSlotIf` có sẵn.
2. `zhezi` — "Chiết tự: tách chữ ra từng mảnh" (hook 好/明/林; 6 ví dụ; 4 kiểu lục thư mức người mới: tượng hình, chỉ sự, hội ý, hình thanh; 4 bước chiết chữ mới; nhắc video zh-w8 bằng chữ — tên + kênh T4V — vì `videoSlotIf` chỉ đọc `GRAMMAR_VIDEOS`, zh-w8 nằm trong `VIDEO_NEW` nên không nhúng trực tiếp được).

**Gắn lộ trình:** loại bài mới `zhRad`, 2 bài chèn vào `zhStageSeq(1)` ngay sau gateway Pinyin → bước 2–3 chặng 1. Tổng bước 1292 → **1294**; chặng 1: 136 → **138**; cổng 80% chặng 1 tự tính: total 135 → **137**, need 108 → **110**. Không chặn "future" (như zhGram); done qua `state.zhDone["zhRad:<id>"]`, không cần khóa state mới.

**Ẩn gọn mặc định (QT-34):** dùng đúng cơ chế có sẵn của web — quy tắc + mẹo trong `<details class="rule-more">`, bảng 214 bộ thủ và bảng 62 mẫu trong `<details class="card">`, đều gấp mặc định (verify R8b/R9b khẳng định không có `open`).

## 2. Cách áp

### 2a. `content-new.js` — chèn `a1d_data.js`
- **Neo** (duy nhất, dòng ~86578, ngay trước `var ZH_WRITE_VIDEOS`):
  `// Video mau cach viet chuan cho tung chu ZH_STROKES (27/10/2026, theo lenh Bui:`
- **Vị trí:** chèn toàn bộ nội dung `a1d_data.js` ngay TRƯỚC dòng neo trên (tức sau comment tổng `ZH_STROKES = 2.115 mục`).
- Kiểm: `node --check content-new.js` (sau khi đã chèn cả `a1d_data.js` — file này tự nó đã `node --check` OK).

### 2b. `index.html` — 8 miếng S1–S8 (toàn văn trong `a1d_index_snippets.js`)
Mỗi miếng: neo là văn bản gốc duy nhất trong file; thay bằng văn bản MỚI (neo + thêm).

**S1 — dispatch trong `renderLesson`** (dòng ~18747):
- Cũ: `  else if (l.type === "zhPh") renderZhPh(app, l);`
- Mới: cũ + dòng `  else if (l.type === "zhRad") renderZhRad(app, l);`

**S2 — `zhPositionStage`** (dòng ~8396): cũ `    if (l.type === "zhPh") return 1;` → mới thêm dòng `    if (l.type === "zhRad") return 1;`

**S3 — `zhModNodeHTML`** (dòng ~32657), 4 dòng, mỗi dòng thay cả dòng:
- label: chèn `kind === "zhRad" ? "Chữ Hán" : ` vào đầu chuỗi ternary.
- attr: chèn `kind === "zhRad" ? "zhrad" : ` vào đầu chuỗi ternary.
- icon: chèn `kind === "zhRad" ? "🧩" : ` vào đầu chuỗi ternary.
- sub: chèn `kind === "zhRad" ? (item.radicals ? "214 bộ thủ · bảng tra" : "62 chữ mẫu · 4 kiểu cấu tạo") : ` vào đầu chuỗi ternary.

**S4 — `zhSeqNodeHTML`, map ARR** (dòng ~32920): cũ `var ARR = { zhGram: ZH_GRAMMAR, zhRead: ZH_READING, zhListen: ZH_LISTENING, zhSpeak: ZH_SPEAK, zhRole: ZH_ROLE, zhWrite: ZH_WRITE };` → mới thêm `, zhRad: ZH_RADICAL_STEPS` trước `};`.

**S5 — `zhStageSeq`, chèn 2 bài sau gateway** (cuối hàm, sau dòng `if (stage === 1) out.unshift({...gateway...});` và trước `  return out;`):
```js
  /* v308 A1d: 2 bai chu Han (bo thu + chiet tu) dung sau buoc pinyin dau
     chang 1 — chen sau IIFE de giu dung vi tri dau chang; done qua
     state.zhDone "zhRad:<id>" (nhu zhGram), khong can khoa state moi. */
  if (stage === 1) {
    (ZH_RADICAL_STEPS || []).forEach(function (s, i) {
      out.splice(1 + i, 0, { done: zhModDone("zhRad", s.id), target: { kind: "zhLesson", title: "Chữ Hán: " + s.title, type: "Tiếng Trung · Chữ Hán chặng 1", lesson: { type: "zhRad", idx: i } } });
    });
  }
```

**S6 — `wireZhMap`, gắn nút bản đồ** (dòng ~33115): sau dòng
`(scope || document).querySelectorAll("[data-zhgram]").forEach(function (b) { b.onclick = function () { openLesson({ type: "zhGram", idx: +b.dataset.zhgram }); }; });`
thêm dòng:
`  (scope || document).querySelectorAll("[data-zhrad]").forEach(function (b) { b.onclick = function () { openLesson({ type: "zhRad", idx: +b.dataset.zhrad }); }; });`

**S7 — hàm render** (chèn TRƯỚC dòng neo duy nhất):
`/* ---------- v180: 3 BAI BIEN DIEU RIENG (ZH) — 4 PHA ---------- */`
Toàn văn khối S7 (3 hàm `zhRadTableHTML`, `zhZheziTableHTML`, `renderZhRad`) nằm trong `a1d_index_snippets.js` mục S7 — chép nguyên văn, KHÔNG trích bằng regex dừng ở dấu `}` đầu tiên (khối có 3 hàm; regex non-greedy sẽ cắt cụt sau hàm đầu — lỗi đã gặp khi áp thử lần 1, xem `a1d_apply_test.py`: trích từ comment đầu khối S7 tới dòng `// ---------- S8`).
Tóm tắt hành vi `renderZhRad(app, l)`: `lessonHead` "Chữ Hán: …"; khối "Ví dụ trước:"; rule + tip trong `<details class="rule-more">`; bài radicals → `videoSlotIf("zhPractice:janus2")` + bảng 214 trong `<details class="card">` (★ cạnh bộ, bộ noEx ghi "cần đối chiếu giáo trình"); bài zhezi → bảng 62 trong `<details class="card">` + dòng nhắc video zh-w8 bằng chữ; nút `#zhRadDone` → `state.zhDone["zhRad:"+id] = true; zhAwardOnce("zhRad:"+id); saveState();` rồi `zhSessionTarget()` → mở bài tiếp theo.

**S8 — `DaySum_zhTitleForKey`** (dòng ~6594): trong object map, sau dòng
`      zhWrite: ["Viết: ", (typeof ZH_WRITE !== "undefined" ? ZH_WRITE : [])] };`
thêm dòng trước `};`:
`      zhRad: ["Chữ Hán: ", (typeof ZH_RADICAL_STEPS !== "undefined" ? ZH_RADICAL_STEPS : [])] };`
(chính xác: dòng cũ kết thúc bằng `] };` → sửa thành `] ,` rồi thêm dòng mới kết thúc `] };` — xem toàn văn trong snippets S8.)

## 3. Pin test cần cập nhật (coordinator / pin agent)

Áp xong, các pin sau ĐỎ nếu không sửa (đã đo trên bản sao 19/12):

| Test | Cũ | Mới |
|---|---|---|
| `test_v266_zh_game.js:209` | zhFullSeq 1292 | **1294** |
| `test_v269_gateway.js` G1 | stage lens `[136,174,203,227,261,284]` | `[138,174,203,227,261,284]` |
| `test_v269_gateway.js` G2b | `seq1[1]` là starter (`zhVocab`, setKey `starter`) | starter dời sang **`seq1[3]`**; `seq1[1]`/`seq1[2]` là zhRad |
| `test_v269_gateway.js` G3 | total 135, need 108 | total **137**, need **110** |
| `test_v269_gateway.js` G6 | zhFullSeq 1292 | **1294** |
| `test_zh_stage1.js` S4 | `seq.length === 136`, `seq[1] === "zhVocab"`, không có zhRad | length **138**, thêm `cntS4.zhRad === 2`, `seq[1] === "zhRad"`, `seq[2] === "zhRad"`, `seq[3] === "zhVocab"` (đan xen vẫn đạt: chạy dài nhất 2, cửa 10 loại 0) |
| `test_zh_stage1.js` S5 | total 135, need 108 | total **137**, need **110** |
| `test_u7_position_zh.js` B0 | `seq1 === 136` | `seq1 === 138` |
| `test_home_unified_v92.js:237` | `"0/136"` | `"0/138"` |
| `test_v205_zh_phase.js` + `test_v253_zh_phase.js` (mở đầu chặng 1) | `s1[0]==="zhPh" && s1.slice(1,4) là zhVocab && s1[4]==="zhGram"`; `seq1[1]` là starter | mở đầu mới: zhPh, **zhRad, zhRad**, zhVocab ×3, rồi zhGram — tức `s1[0]==="zhPh" && s1[1]==="zhRad" && s1[2]==="zhRad" && s1.slice(3,6) là zhVocab && s1[6]==="zhGram"`; starter ở `seq1[3]` |
| `test_v205_zh_phase.js` + `test_v253_zh_phase.js` G3 | pinyin + starter xong → target là bộ HSK1 đầu tiên | sau khi xong pinyin + starter, target đầu tiên là **bài bộ thủ** (zhRad:0) — test phải đánh dấu thêm `state.zhDone['zhRad:radicals']=true; state.zhDone['zhRad:zhezi']=true;` thì mới tới bộ HSK1 |
| `test_ui_fix_20261031.js` §11 | 102 nút module (selector chỉ 6 loại, không có zhrad); so khớp thứ tự nút DOM vs `zhStageSeq(1)` | thêm `button[data-zhrad]` vào selector + `"zhrad": "zhRad"` vào map MODKIND → **104 nút module**; thứ tự DOM lúc đó khớp `zhStageSeq(1)` (gồm zhRad:0, zhRad:1) |

Không đổi: `test_v267_practice.js` S14 (maxRun ngữ pháp — tiêu đề zhRad bắt đầu bằng "Chữ Hán:"), `test_sync_g_stage_order.js` (phần ZH chỉ log), `test_v269_gateway.js` G4/G5/G7 (gateway, done pinyin, Học tiếp — vẫn qua pinyin trước).

## 4. Cách kiểm chứng

```bash
# 1. Áp thử lên bản sao (không động cây nháp) + chạy verify:
python3 ~/workspace/ielts-rebuild/scratch-v308/a1d_apply_test.py
cd /tmp/a1d_test
A1D_DIR=/tmp/a1d_test A1D_DATA=/tmp/a1d_test/a1d_data.js \
  NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules \
  node ~/workspace/ielts-rebuild/scratch-v308/a1d_verify.js
# Kết quả 19/12/2026: 32 kiểm tra, 0 FAIL.
```

`a1d_verify.js` kiểm: D1–D11 (dữ liệu: 214 bộ, số thứ tự, 30 ★, 18 noEx, ví dụ 1–3 chữ, 62 mẫu 50 HSK1 + 12 HSK2, 24 mẫu khớp nét, 2 bài đủ trường) và R1–R12 (jsdom nạp cây thật: lộ trình chặng 1 `[zhPh, zhRad, zhRad, …]`, zhFullSeq 1294, cổng 80% total 137/need 110, nút bản đồ `data-zhrad`, render thật 2 bài — bảng 214 dòng + ★ + "cần đối chiếu giáo trình", video janus2 `I-HI6D1ZFQo`, bảng 62 mẫu, 好 = 女 + 子, nhắc zh-w8 bằng chữ, bấm "Đã học xong" ghi done + sang bài chiết tự, mọi chữ ví dụ/mẫu đều có trong `ZH_STROKES`).

Sau khi áp thật: chạy lại `a1d_verify.js` với `A1D_DIR=~/workspace/ielts-rebuild` (mặc định), rồi chạy suite vòng kiểm như quy trình v308 + cập nhật pin §3 trước khi chạy suite (pin cũ sẽ đỏ).

## 5. Ghi chú / chỗ chưa xong

1. **18 bộ không có ví dụ** (§1) — vì web chưa có chữ nào thuộc các bộ đó trong `ZH_STROKES` (2.115 chữ); chỉ 臣 (131) xuất hiện đâu đó trên web. Không bịa ví dụ (QT-26). Khi web bổ sung chữ mới thuộc các bộ này, điền `ex` + bỏ `noEx`.
2. **Video zh-w8 chỉ nhắc bằng chữ** (§1) — `videoSlotIf` không đọc `VIDEO_NEW`. Nếu sau này mở rộng `videoSlotIf` sang `VIDEO_NEW` thì thay dòng nhắc chữ bằng `videoSlotIf("zh-w8")`.
3. **Chưa gắn vào hub Luyện tập** (dòng ~26366 index.html) và chưa thêm vào tìm kiếm — 2 bài đã ở lộ trình chặng 1 (đủ yêu cầu nhiệm vụ); hub/tìm kiếm là tùy chọn sau.
4. **Phát hiện phụ, NGOÀI phạm vi (báo verifier, không sửa):** dữ liệu nét `ZH_STROKES` không nhất quán — nét đầu của 女 viết 撇点 trong 好/妈 nhưng 竖折弯钩 trong 姓/奶/她; nét của 交 trong 校 khác chuẩn (web: 点横撇点撇捺 vs chuẩn 点横撇捺横竖). Mức S3. Vì vậy chỉ 24/62 mẫu chiết khớp nối nét 100% với web; 38 mẫu còn lại khớp IDS nhưng nét web lệch chuẩn/biến dạng khi ghép — không phải lỗi của bảng chiết.
5. **Không viết chuỗi cấm** — đã grep: 0 lần trong 3 file patch.
6. Nguồn dữ liệu trung gian (Unihan kRS, IDS, tập chữ HSK) nằm trong `/tmp` (`zh_strokes_map.json`, `hsk_chars.json`, `krs.json`, `radical_map.json`, `a1d_radicals_final.json`, `a1d_zhezi_final.json`, `ids.txt`, `unihan/Unihan_IRGSources.txt`); script sinh đã copy vào scratch-v308 để tái lập.
