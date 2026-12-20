# A1c — Đợt A(1) v308: hướng dẫn áp dụng patch (APPLY)

Nhóm A1c: soạn đủ phần CHỮ VIẾT dạy sâu phát âm cho ZH (62 âm) + TP (51 mục).
Báo cáo soát: `scratch-audit-du-dung/AUDIT_DU_DUNG_v307.md` §5.2 / §3.2 (V1, V2),
`AUDIT_PRON.md` T2 (ZH mỏng) + T7 (TP mỏng) + T4 (겹받침, S3, làm kèm).
**Cây nháp KHÔNG bị sửa** (md5 sau khi làm xong vẫn là live v307:
`index.html 61e24476…`, `content-new.js ff0c95d7…`).

## 1. File giao

| File | Nội dung |
|---|---|
| `scratch-v308/a1c/a1c_patch.js` | **File dữ liệu patch** — `A1C_ZH` (62 khóa) + `A1C_TP` (51 khóa), mỗi khóa là object các trường mới (xem §2). |
| `scratch-v308/a1c/a1c_apply.js` | Script áp patch vào **bản sao** (không chạm cây nháp). |
| `scratch-v308/a1c/a1c_verify.js` | Script kiểm chứng bằng jsdom thật (harness v294). |
| `scratch-v308/a1c/patched/index.html` | Bản sao `index.html` đã vá ZH (kiểm chứng xong). |
| `scratch-v308/a1c/patched/content-new.js` | Bản sao `content-new.js` đã vá TP (kiểm chứng xong). |
| `scratch-v308/a1c/zh_src.json`, `tp_src.json` | Dữ liệu gốc đã trích (đối chiếu trường cũ). |
| `scratch-v308/a1c/extract_a1c.js` | Script trích dữ liệu gốc (đã chạy). |

## 2. Nội dung patch — trường mới (theo đúng tên trường EN: RB_PH1/RB_PH2)

EN làm mẫu: `ex` (khẩu hình) + `tipText` (mẹo) + `sen`/`senVi` (câu mẫu).
ZH/TP đã có `desc`/`vi` ngắn nên chỉ **thêm trường, không sửa trường cũ**:

| Trường | Ý nghĩa | ZH | TP |
|---|---|---|---|
| `mouth` | Khẩu hình chi tiết: lưỡi/môi/hơi, dây thanh, bật hơi/không bật hơi, IPA chuẩn | có | có |
| `tipText` | Mẹo (cùng tên trường EN) | có | có |
| `mistake` | Lỗi thường gặp của người Việt | có | có |
| `sen` | Câu mẫu chứa chữ/từ ví dụ của mục | chữ Hán | tiếng Hàn |
| `senPy` | Pinyin câu mẫu (thanh gốc, GB/T 16159-2012 §6.5.2) | có | — |
| `senr` | RR câu mẫu (chuẩn NIKL, QT-07) | — | có |
| `senVi` | Nghĩa câu mẫu | có | có |
| `exMore` | Chỉ 1 mục: `겹받침 quen: ㄺ/ㄻ/ㄼ` — ví dụ đọc cho 6 tổ hợp còn thiếu (T4): 앉다 [안따] (ㄵ), 외곬 [외골] (ㄽ), 핥다 [할따] (ㄾ), 읊다 [읍따] (ㄿ), 옳다 [올타] (ㅀ), 값 [갑] (ㅄ) | — | 1 mục |

Khóa: ZH = `entry.sym` (vd `b`, `üan`, `thanh 1`, `thanh nhẹ`); TP = `item.k`
(vd `ㅏ`, `ㄲ`, `ㅘ`, `받침 ㄷ/ㅅ/ㅆ/ㅈ/ㅊ/ㅌ/ㅎ`, `ㄱ + ㅏ = 가`).

### Vị trí chèn (áp bằng `a1c_apply.js`, đã kiểm chứng)

- **ZH — đích `index.html`, vùng `var ZH_PRON_TONES = [` … `function zhPronSounds()`**
  (dòng ~16076–16147): với mỗi entry, chèn `, mouth: "…", tipText: "…",
  mistake: "…", sen: "…", senPy: "…", senVi: "…"` ngay trước dấu `}`
  đóng object của entry đó (sau trường `seg: […]`).
  Ví dụ cũ → mới (entry `b`, dòng ~16084):
  - Cũ: `{ sym: "b", group: "init", han: "爸", py: "bà", vi: "bố", pair: "p", pairHan: "怕", pairPy: "pà", pairVi: "sợ", desc: "Thanh mẫu b — môi mím rồi bật nhẹ, không bật hơi.", vid: "HniPp5Al3Ys", vch: "Weiwei Chinese 炜炜中文", seg: [46, 67] }`
  - Mới: như cũ + `, mouth: "Hai môi mím chặt rồi bật mở nhẹ. Dây thanh KHÔNG rung, hơi KHÔNG bật mạnh ra ngoài. Âm [p] không bật hơi.", tipText: "Đặt tay trước miệng: đọc b đúng thì gần như không thấy hơi phả ra — thấy hơi mạnh là thành p.", mistake: "Tiếng Việt “b” rung dây thanh, còn b tiếng Trung không rung. Đọc “b” Việt vào sẽ nghe nặng và sai.", sen: "爸爸在看书。", senPy: "Bàba zài kàn shū.", senVi: "Bố đang đọc sách." }`
- **TP — đích `content-new.js`, vùng `var TP_HANGUL = [` (dòng ~114779)**:
  với mỗi item, chèn `, mouth: "…", tipText: "…", mistake: "…", sen: "…",
  senr: "…", senVi: "…"` ngay trước dấu `}` đóng object của item đó
  (sau trường `vch: "…"`, riêng mục 겹받침 quen thêm `, exMore: "…"`);
  vd item `ㄴ`: cũ kết `… "exv": "cây", vid: "1bPPfw3scIE", vch: "WONDER HU" }` →
  mới thêm `, mouth: "Đầu lưỡi chạm lợi trên, hơi qua mũi. Âm [n]. Giống “n” tiếng Việt.", tipText: "Giống hệt “n” tiếng Việt.", mistake: "Ít sai. Chỉ chú ý ㄴ cuối âm tiết vẫn đọc “n” rõ, đừng nuốt.", sen: "나무가 커요.", senr: "Namuga keoyo.", senVi: "Cái cây to." }`

**Cách áp (khuyến nghị):** chạy `node scratch-v308/a1c/a1c_apply.js` từ
`~/workspace/ielts-rebuild/` — script chèn theo đúng vị trí trên vào bản sao
`scratch-v308/a1c/patched/`, rồi người gộp (coordinator) đối chiếu diff
`patched/` vs cây nháp và chép 62 + 51 đoạn chèn sang cây thật (hoặc chạy
apply với đích đổi sang cây nháp sau khi đã soát diff). Không re-serialize
toàn mảng — thứ tự dòng và mọi trường cũ giữ nguyên.

## 3. Cơ chế hiển thị — ẩn gọn mặc định (QT-34)

Cơ chế "ẩn gọn" hiện có của web là thẻ **`<details>` đóng sẵn** (đã dùng nhiều
nơi, vd `index.html:1813` `<details class="pron-detail"><summary>Chi tiết
điểm</summary>`, `index.html:7259` `<details class="guide-more">`,
`index.html:16631` `<details class="card" id="trackPhHubDiag">`). Dùng đúng
cơ chế này — **không cần tạo cơ chế mới**.

Ghi chú áp dụng cho người gộp (render — chưa làm trong patch này, vì nhiệm vụ
A1c là soạn nội dung + patch dữ liệu):

1. **Màn khẩu hình (sub 2, `renderTrackPron`, `index.html` ~16661–16669)** —
   sau các dòng `data.mouthLines`, thêm khối đóng sẵn:
   `<details class="pron-detail"><summary><b>Chi tiết khẩu hình · Mẹo · Lỗi hay gặp</b></summary>`
   + `e.mouth` + `"Mẹo: " + e.tipText` + `"Lỗi hay gặp: " + e.mistake` +
   câu mẫu (`e.sen` + pinyin/RR + nghĩa) + `</details>`.
   (`e` ở đó là `entryFn(l.sound)` — ZH là entry thô, đã có đủ trường mới;
   TP xem mục 2.)
2. **TP passthrough bắt buộc (1 chỗ, `index.html` ~16190, `tpPronAllSounds()`):**
   `tpPronEntry()` trả về object do `tpPronAllSounds()` dựng lại, hiện chỉ
   passthrough `{sym, group, r, vi, ex, exr, exv, vid, vch, seg}` — **phải thêm**
   `mouth: it.mouth, tipText: it.tipText, mistake: it.mistake, sen: it.sen,
   senr: it.senr, senVi: it.senVi, exMore: it.exMore` thì màn hình mới thấy
   được trường mới của TP. (ZH không cần vì `zhPronEntry` trả entry thô.)
   Không bắt buộc đổi `pronFlowMouthLines` (hàm cũ vẫn chạy — xem §4);
   nếu muốn mẹo hiện ngay ở màn khẩu hình thì thêm 1 dòng theo mẫu EN
   (`index.html:2156-2158`: `if (p && p.tipText) lines.push("Mẹo: " + p.tipText)`).
3. **Không thêm seg cho video TP** (quy tắc 13:30 — không kiểm được bên trong
   video nên không ghi mốc đoạn; viết đủ chữ thay thế). 9 âm nguyên âm chung
   video `Va_d3mra0z4`, 10 âm đôi chung `0zIBZAQa55Q`, 6 mục batchim chung
   `W7a0ePTHFS0` đều đã có đủ chữ viết từng âm trong patch này.

## 4. Kiểm chứng (đã chạy, 19/19 PASS)

```sh
cd ~/workspace/ielts-rebuild
node scratch-v308/a1c/a1c_apply.js
NODE_PATH=~/workspace/tools/jsdomtest/node_modules NODE_OPTIONS="--max-old-space-size=2048 --expose-gc" node scratch-v308/a1c/a1c_verify.js
# A1C VERIFY RESULT pass=19 fail=0
```

Kiểm bằng jsdom thật (harness `v294_harness.js` nạp bản vá + toàn bộ cây nháp):
- jsdom load không lỗi, không `jsdomError`.
- ZH 62/62 có đủ 6 trường mới, không rỗng; 62/62 câu mẫu chứa chữ Hán ví dụ.
- TP 51/51 có đủ 6 trường mới, không rỗng; 51/51 câu mẫu chứa từ ví dụ;
  `exMore` đủ 6 tổ hợp ㄵ/ㄽ/ㄾ/ㄿ/ㅀ/ㅄ (T4).
- Mọi trường cũ (ZH: group/tone/han/py/vi/pair*/desc/vid/vch/seg;
  TP: r/vi/ex/exr/exv/vid/vch) đối chiếu JSON gốc — **không đổi**.
- Không có chuỗi cấm trong bản vá.
- `pronFlowMouthLines` / `pronFlowAnchorData` ZH + TP vẫn chạy như cũ
  (không hồi quy đường render hiện tại).

## 5. Chỗ chưa xong / chưa đối chiếu được (ghi rõ theo QT-26, QT-28)

- **Render hiển thị (mục §3.1–3.2) chưa làm** — ngoài phạm vi A1c (chỉ soạn
  nội dung + patch dữ liệu); cần người gộp áp 1 khối `<details>` + 1 dòng
  passthrough TP rồi chạy lại suite/probe phát âm.
- **Chưa đối chiếu từng mục với giáo trình chuẩn HSK / TOPIK** (giống ghi chú
  §6 AUDIT_PRON.md): IPA, khẩu hình, câu mẫu, RR được soạn theo chuẩn ngữ âm
  học phổ thông (pinyin GB/T 16159; RR NIKL) và kiến thức chuyên môn, nhưng
  **chưa đối chiếu từng câu ví dụ với giáo trình cụ thể** — chỗ nào verifier
  độc lập thấy vênh giáo trình thì sửa theo giáo trình. Không có mục nào ghi
  "cần đối chiếu giáo trình" riêng lẻ vì toàn bộ nội dung mới đều ở mức này;
  verifier vòng sau đối chiếu lại trước khi lên live.
- **Video:** không kiểm nội dung bên trong 13 video ZH + 19 video TP (chỉ
  kiểm ID còn sống ở vòng soát); không thêm seg TP theo đúng quy tắc 13:30.
- **Không đụng tới:** TC (S1-1/S2-1/S2-2/S2-3 — nhóm khác), T1 (chẩn đoán EN
  thiếu /ɹ/), T5 (IPA trong desc ZH), T6 (neo B1) — ngoài phạm vi A1c.
