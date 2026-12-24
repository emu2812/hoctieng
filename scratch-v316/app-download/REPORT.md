# BÁO CÁO — Mục tải app Android trong tab "Của tôi" (nháp, chưa đẩy live)

Ngày: 24/12/2026 (Linh yêu cầu 10:19). Trạng thái: XONG trong nháp, chờ parent quyết phương án đẩy (sau khi hotfix PR #17 lên live).

## Cập nhật hotfix 4 — lên v1.2 (18:24 24/12)
- APK v1.2 chép đè `app/HocTieng.apk`: 123.857 byte, md5 `79802094b2096509ead882479bb1f532`, đầu file PK.
- index.html dòng 13635: v1.1 → v1.2 cả 3 chỗ ("· v1.2", nút "Tải app Android (v1.2)", download="HocTieng-v1.2.apk"); index.html md5 mới `1f8956e7c0ef1cdc4f4578976816c0be`.
- Probe cập nhật cho v1.2: 18/18 PASS, 0 FAIL. probe_tts_fallback.js 36/0, probe_fc_audio.js 79/0. p0 --measure lại + audit 7 PASS 0 FAIL.
- Không pin test nào giữ md5 index.html cũ (06e49baa), md5 APK cũ (6c3ef83d) hay cache v325 — không cần bump pin. sw.js không động (v325).

## Việc đã làm
1. **File APK:** `app/HocTieng.apk` trong cây nháp = bản v1.1 đã giao Linh 21/12. 123.857 byte, md5 `6c3ef83d9cbb637f05806064c2f24fc8` ✓, đầu file `504b0304` (PK).
2. **Mục tải app trong index.html:** trong `viewMine`, nhánh "learn" (màn "Hồ sơ của tôi"), sau nút `#mineIntroLink`, trước nút `#mineToSettings`. Một card gọn theo QT-49:
   - Tiêu đề "📱 Tải app Android", tên app "Học tiếng Anh từ đầu", phiên bản v1.1.
   - Nút tải: `<a class="btn" href="app/HocTieng.apk" download="HocTieng-v1.1.apk">Tải app Android (v1.1)</a>` — link tương đối, không host ngoài.
   - Một câu ngắn: "Bài học trong app tự cập nhật theo web — chỉ cần cài lại app khi có bản app mới."
   - Không màn hình mới, không nút ở chỗ khác, không động content-new.js / content.js / sw.js / g71 / pronunciada.
   - index.html nháp md5 mới: `215692d91bdbdc5253bf2af42d3ed4fe` (was eb4d5294 — bản hotfix TTS).

## Kiểm cửa trước khi làm (đã kiểm, không có cửa nào cấm file .apk)
- Suite: mọi `readdirSync` trong test_*.js chỉ lọc `^test_.*\.js$`, `^g71_.*\.js$`, `^AGENT_v308_.*_STATUS\.md$`; walk duy nhất chỉ đi `scratch-v308/`. Không test nào liệt kê toàn bộ cây hay kiểm file nhị phân; không test nào nhắc `app/` hay `.apk`.
- 4 cửa (kiem-tra.yml, đọc từ main): Cửa 1 — index.html + .apk → SKIP (không phải JSON nội dung). Cửa 2 build từ data/ — không động data/. Cửa 3 — chỉ xét file đổi đuôi .json → .apk/index.html bị loại. Cửa 4 — chỉ kiểm output build.
- sw.js precache là danh sách liệt kê tên file; các test precache chỉ kiểm file CÓ trong danh sách. APK không cần vào precache. Fetch handler cache-first + runtime cache vẫn tải được link .apk cùng origin (cần kiểm thật trên live ở GĐ5).
- run-shard.sh không copy thư mục app/ vào stage — test cũng không đọc app/ nên không ảnh hưởng.

## Kiểm chứng
- Probe mới `scratch-v316/app-download/probe_app_download.js`: **18/18 PASS, 0 FAIL** (mục hiện trong tab "Của tôi", href đúng, v1.1 đúng, 1 link duy nhất, có thuộc tính download, câu giải thích đúng, không trùng, pin v196 "Hồ sơ học của tôi" vẫn 2 chỗ, #adaptiveProfile vẫn vắng, không lặp ở màn Cài đặt, file APK đúng size/md5/PK).
- probe_fc_audio.js chạy lại: 79 mục, FAIL=0. probe_tts_fallback.js: 26 mục, FAIL=0.
- 5 test suite liên quan tab Của tôi/Hồ sơ (chạy cục bộ 24/12):
  - test_v196_sidebar_labels.js: PASS 35 / FAIL 1 — FAIL duy nhất là check snapshot content-new.js vs v196_expected_cur_v274.txt, do content-new.js đang gộp dở v316 (18.428 thẻ), KHÔNG phải do sửa index.html; mọi pin nhãn, gồm "Hồ sơ học của tôi" đúng 2 chỗ, đều PASS. Snapshot này v316 sẽ tái sinh/kiểm ở GĐ3 theo đúng cơ chế của test.
  - test_v179_adaptive.js: TOTAL 37 FAIL 0.
  - test_v182_gon.js: TOTAL 89 FAIL 0.
  - test_v267_home.js: TOTAL 101 FAIL 0 (lần chạy đầu OOM crash với heap mặc định — giới hạn RAM máy này, không phải do sửa; chạy lại với heap 4096 thì PASS hết; trên GA run29 file này cũng PASS).
  - test_v311_pwa.js: TONG 28 PASS / 0 FAIL.

## Lưu ý cho lúc đẩy
- **Phối hợp:** hotfix PR #17 đã gói index.html eb4d5294 — coordinator hotfix KHÔNG được copy lại index.html nháp vào PR #17 (nay đã có thêm mục tải app). Coordinator v316 phải gói index.html 215692d9 ở GĐ3.
- **p0:** phải chạy --measure lại p0_measured_counts.json khi gói đẩy (pin md5 index.html đổi; các counts nội dung không đổi).
- **GĐ5 kiểm thật trên live:** bấm link tải trên điện thoại thật, kiểm APK tải về đúng file (md5 khớp) và cài được.
- **Phương án đẩy:** chưa quyết — parent quyết sau khi hotfix lên live (gộp chung vào v316 hay PR riêng).
