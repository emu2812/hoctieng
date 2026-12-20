# CHILD FIELDS/VIDEO — SUA PIN Dot A v308 (subagent nhom FIELDS/VIDEO)

Cay nhap: ~/workspace/ielts-rebuild/ — Live v307, nhap v308 cache v312.
So do runtime dung chung (do doc lap bang scratch-v308/probe_fields_counts.js):
EN 574 bo / 13.783 the, use+err 8715; ZH 441 bo / 9.650 the, use+err 6014;
TC 469 bo / 6.497 the, use+err 3681; TP 427 bo / 8.807 the, use+err 4639, col 3639.
ZH dot2 (set 23-27, portionOf) use+err 118.

## test_v197_vocab_fields.js — XONG 0 FAIL (PASS 50/FAIL 0)
- EN use+err toan kho 3484->8715; ZH 6013->6014; TC 2657->3681; TP 1311->4639; TP col 311->3639
- Delta so bo vs backup-v197-pre: EN 100->251 (574-323), TC 91->179 (469-290), TP 5->108 (427-319)
- Check 0-diff 4 track deu PASS sau khi sua delta (bo moi Dot A chen cuoi kho, tien to khop).

## test_v198_vocab_fields.js — XONG 0 FAIL (PASS 50/FAIL 0)
- Nhu v197 + ZH use+err dot 2: 117->118.

## test_v199_vocab_fields.js — XONG 0 FAIL (PASS 50/FAIL 0)
- Nhu v197.

## test_v200_vocab_fields.js — XONG 0 FAIL (PASS 50/FAIL 0)
- Nhu v197.

## test_video_apply_B.js — XONG 0 FAIL (77/0)
- GRAMMAR_VIDEOS tong 185->190.

## test_video_apply_C.js — XONG 0 FAIL (50/0)
- GRAMMAR_VIDEOS tong 185->190.
- 6 khoa pronAdv da xoa -> chi con 4 khoa assim (assimNP/assimDG/assimTK/assimDB) van xoa;
  wouldYou/been KHOI PHUC Dot A A5, them check duong: wouldYou = 5ggehofeWcI 683-810,
  been = li5BZ9wRFjU 347-464 (ca data + slot iframe nocookie).

## test_video_apply_C2.js — XONG 0 FAIL (57/0)
- Tong 185->190; kept 6->4 khoa; changed 76->81 (+3 tcStrategy:0/1/2 moi A1a
  + 2 pronAdv:wouldYou/been khoi phuc A5; them every-clause pin ca 5 khoa moi).

## test_video_apply_D.js — XONG 0 FAIL (48/0)
- Tong 185->190.

## test_video_apply_D2.js — XONG 0 FAIL (127/0)
- Tong 185->190; changed 67->72 (+5 khoa Dot A, them every-clause).

## test_video_apply_D3.js — XONG 0 FAIL (58/0)
- Tong 185->190; changed 43->48 (+5 khoa Dot A, them every-clause).

## test_video_apply_D3bC3.js — XONG 0 FAIL (88/0)
- Tong 185->190; kept 6->4 khoa; changed 47->52 (+5 khoa Dot A, them every-clause).

## test_video_apply_E.js — XONG 0 FAIL (32/0)
- Tong 185->190. (ZH_WRITE_VIDEOS 2109 khong doi, van PASS.)

## test_video_apply_E2.js — XONG 0 FAIL (20/0)
- Tong 185->190; changed 78->83 (+5 khoa Dot A, them every-clause).

## test_video_apply_E3.js — XONG 0 FAIL (169/0)
- Tong 185->190; changed 37->42 (+5 khoa Dot A, them every-clause);
  ghi chu readEp:69 "tinh vao 37 khoa" -> 42.

## test_v202_rr_fix.js — XONG PHAN PIN, CON 8 FAIL BI CHAN (44 tong, 36 PASS / 8 FAIL)
- Sua pin: TP doi r 2053->5995 (=2053+3942 the TP moi); TC doi ipa 4799->5823 (=4799+1024);
  use+err toan kho EN 3484->8715, ZH 6013->6014, TC 2657->3681, TP 1311->4639;
  TP col 311->3639; tong the EN 8552->13783, ZH 9649->9650, TC 5473->6497, TP 4865->8807
  (ca ten check + so sanh, kem SUA 19/12 v308).
- CON 8 FAIL (KHONG sua, bi chan boi LOI DU LIEU THAT): 2 bo EN trung khoa
  topic|band "Ngôn ngữ, học tập & giao tiếp|Band 5,5" (idx 519: 33 the, idx 569: 36 the)
  -> aligner roi ve index-mode: 6 FAIL do dai bo (So dem/Mau sac/Gia dinh/Co the/
  Do an/Dong vat-ngay), 1 FAIL EN 0-diff ngoai ipa, 1 FAIL EN doi ipa (dem 10603,
  so dung key-mode la 10395 = 5164+5231; KHONG pin 10603). Can doi du lieu sua
  trung khoa truoc, sau do 8 FAIL nay tu het; EN doi ipa pin dung la 10395.

## test_v266_tc_dedup.js — XONG 0 FAIL (34/0)
- D1b TC_VOCAB 381/5473->469/6497 (=8+373+88 bo, 120+5.299+62+1.016 the; 6 mang ADD:
  A1 12/128, B_A1_1 16/192, B_A1_2 16/192, B_C1_1 16/192, B_C1_2 16/192, C1 12/120).
- D1c TC_GRAMMAR 40->52 (+6 ADD_A1 +6 ADD_C1); D1d TC_LISTEN 160->240 (+80 ADD);
  D1e TC_READ 130->194 (+64 ADD).
- D2b EXPAND 5291->5299 (+8 the V236 Dot A); D2d V236 671->679, tong 1338->1346.
- D4a dup FULL JSON van 0, distinct w 5472->6153 (trung w 344); D4f ten V236 670->679.
- D5d document /ˈdɑkjʊmənt/->/ˈdɑkjəmənt/: the moi Dot A o bo 425 ghi IPA chuan My
  (MW/Cambridge), ghi de the cu trong map last-wins; PH_WORDS_TC cung ghi vay.

## test_title_sync_d.js — XONG 0 FAIL (65/0)
- Tong GRAMMAR_VIDEOS 185->190; them V308_KEYS loai tru 3 khoa tcStrategy:0/1/2 moi
  (khong co trong snapshot pre-title 29/10) khoi check "khoa ngoai 31 khoa giu nguyen".

## test_video_topup_v95.js — XONG 0 FAIL (19/0)
- T2 registry 92->94; T3 video moi 44->45 (chi +tp-w18; tp-w12 da co trong baseline v94);
  T7 TP 14->15; T8-tp day moi 9->10; T10 them loai tru qVp_YiFzxTA (tc-w11 tai dung
  lam tcStrategy:2) + check duong T10b ghim dung ID nay.

## test_v125e_video_lib_empty.js — XONG 0 FAIL (exit=0)
- D1 VIDEO_NEW 92->94.

## test_video6.js — DANG CHAY LAI (lan 1 bi OOM-kill giua chung, exit 137)
- Da sua pin: V1 92->94; V5 TP 29->31 (21 day + 10 giai tri); V6 day 65->67;
  V11 them loai tru 3 ID tai dung lam tcStrategy:0/1/2 (tc-w2/tc-w3/tc-w11) + check
  duong V11b ghim dung 3 ID; V14-tp khung cho 19->21. Lan 1 chay toi W7 (59 PASS,
  0 FAIL) thi bi kernel OOM-kill do nhieu agent chay song song; dang chay lai 1 file.

## test_video6.js — XONG 0 FAIL (77/0; them 1 check duong V11b)
- V1 registry 92->94; V5 TP 29->31 (21 day + 10 giai tri); V6 day 65->67;
  V14-tp khung cho 19->21.
- V11 them loai tru 3 ID tai dung lam tcStrategy:0/1/2 (tc-w2 X87J_MStzYM,
  tc-w3 F4hCBTSM99U, tc-w11 qVp_YiFzxTA — video thu vien co san, A1a tai dung
  lam video chien thuat, cung title/channel/note) + check duong V11b ghim dung
  3 ID nay. Check van chat voi moi trung ID khac.
- Luu y chay lai: file nang (14 cua so jsdom) bi OOM-kill 2 lan khi nhieu agent
  chay song song (exit 137), lan 3 V8 abort vi --max-old-space-size=1536 qua
  nho; lan 4 voi 2048 chay tron 77/0.

## test_v139_subtitle_row.js — XONG 0 FAIL (49/0)
- B5b VIDEO_NEW 92->94.

## test_v234_listen_hub.js — XONG 0 FAIL (23/0)
- E2 zhVocab 441 bo / 9.649->9.650 the.

## test_v246_listen246.js — XONG 0 FAIL (56/0)
- F1 TC_LISTEN 160->240 (+80 muc 4 mang ADD), listeningPlus 164->174;
  ZH_LISTENING 127 giu nguyen.
- F2 VIDEO_NEW tp 29->31 (en 19 / zh 23 / tc 21 giu nguyen).

## test_vocab_logistics_medical.js — XONG 0 FAIL (65/0)
- EN bo 423->574 (+151 bo CEFR-J), tong the 8552->13783 (+5231 the);
  chuoi moi 7001->12232 tu rieng (5231 tu moi, 0 trung them voi chuoi cu;
  dupOld van name,pen); ZH tong the 9649->9650; chuoi ZH 9649/7536->9650/7537.

## test_vocab_unified_v103.js — XONG 0 FAIL (82/0)
- D1 TC "Thẻ 1/15" -> "Thẻ 1/12": bo TC dau tien gio la v381 bo A1 moi
  "Chào hỏi và giới thiệu" 12 the (Dot A dua bo A1 len dau lo trinh TC),
  thay bo cu 15 the. (Lan 1 bi OOM-kill; chay lai voi 1536 tron 82/0.)

## test_vocab_v108d.js — XONG 0 FAIL (22/0)
- D2c TC "Thẻ 1/15" -> "Thẻ 1/12" (cung ly do v103). D2d TP giu 15.

## test_v118_vocab_cards.js — XONG 0 FAIL (96/0)
- Bo dem chan the: TC 15->12, TP giu 15, EN/ZH giu 20 (tach rieng TC/TP
  trong check, truoc day gop chung 15).

## test_v307_video_replace.js — KHONG SUA, CON 1 FAIL THAT (23 tong, 22 PASS / 1 FAIL)
- FAIL duy nhat: oEmbed 200 qVp_YiFzxTA -> http 403. DA KIEM CHUNG DOC LAP:
  oEmbed lap lai 403 (2 client), thumbnail ytimg 404 (hqdefault + default,
  trong khi O40jUwWcCiQ 200), trang watch <title> rong + 0 lan xuat hien
  "MAX ĐIỂM TOEIC"/"Ms Thắm", embed + watch chua "Private video" /
  playabilityStatus LOGIN_REQUIRED/ERROR. KET LUAN: video qVp_YiFzxTA HIEN
  LA VIDEO RIENG TU (private), chet sau khi v307 day live 19/12 (luc do
  oEmbed 200). Anh huong tc-w11 (VIDEO_NEW) + tcStrategy:2 (GRAMMAR_VIDEOS,
  cung ID). Can quyet thay video — KHONG tu sua test cho xanh.

## test_listen_v108.js — KHONG SUA, CRASH THAT (khong phai pin)
- Chay lai: 5 PASS roi crash `Error: không thấy [data-lhub='shadowSteps']`
  (openShadowLong, dong 80). Log suite v308 giong het (24 dong, 5 PASS + crash,
  0 dong FAIL) — "0 FAIL" truoc day la doc sot, file nay KHONG sach.
- Nguyen nhan: v300 N4 lazy-park (index.html:11440 + 7777-7790): khi mo tab
  Luyen tap, noi dung cac cum G1-G6 bi tach khoi DOM, chi tra lai khi mo cum.
  Test khong mo cum G3 truoc khi bam [data-lhub='shadowSteps'] -> khong thay.
  LOI CO TU v300 (13/12), KHONG phai do Dot A (Dot A khong dong tab Luyen tap/
  parking/hub). Web dung nhu thiet ke (nguoi that mo G3 la thay hub).
- Da kiem chung huong sua: mo G3 truoc -> [data-lhub] 0->8, bam shadowSteps
  mo dung bai Shadowing 10 buoc (Buoc 1/10, #shadowStepsBar). Huong sua dung
  la them buoc mo cum G3 vao openShadowLong/openShadowViewLong (mau co san o
  test_video6 practiceBlock, SUA v300 N4) — NHUNG day la sua luong test, vuot
  pham vi sua-pin cua brief, nen DUNG lai va bao parent quyet.
