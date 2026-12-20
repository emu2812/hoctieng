# CHILD EN — sửa pin Đợt A v308 (NHÓM EN)
Bắt đầu: 19/12/2026 ~21:30. Cây nháp ~/workspace/ielts-rebuild, live v307, nháp v308 cache v312.
Quy tắc: chỉ cập nhật pin sang số đo thật (log extra / probe jsdom), kèm comment 'SUA 19/12 v308'.
Không nới lỏng/xóa check. FAIL không phải pin => DỪNG, báo rõ.

## Số đo runtime đã kiểm (dùng thẳng)
- EN vocab 574 bộ / 13.783 thẻ (cũ 423/8.552); EN listening 266, listeningPlus 174, reading 204, writing 169, speaking 178 (mỗi kho +10 bài C2); Band 0: 51 bước (cũ 11), cổng 80% = 41 (cũ 9); Band 8,5: 160 bước (cũ 110)
- ZH vocab 441 bộ / 9.650 thẻ; TC vocab 469 bộ / 6.497 thẻ (distinct w 6.153, trùng 344); TP vocab 427 bộ / 8.807 thẻ
- TC stages [145,306,173,192,143,145] = 1.104; TP stages [13,152,138,50,139,168,165,155] = 980; ZH stages [138,174,203,227,261,284] tổng 1.287 (ghi chú: brief ghi 1.294 — kiểm lại khi tới file ZH)

## Tiến độ từng file
(chưa xong file nào)

## ĐÃ XONG (0 FAIL khi chạy lại)
- test_expand2..14_ielts.js (13 file): pin tổng EN 423/8552 -> 574/13783. TONG: expand2 11/0, expand3 8/0, expand4 9/0, expand5 9/0, expand6 9/0, expand7 10/0, expand8 10/0, expand9 10/0, expand10 10/0, expand11 10/0, expand12 10/0, expand13 10/0, expand14 4/0.
- test_expand_ielts.js: vocab 423/8552->574/13783; doc 194/974->204/1024; LP 164->174 (drills 94 giữ). TONG 26/0.
- test_expand15_ielts_b0.js: tong LP 164->174. TONG 17/0.
- test_expand16_section.js: Tong LP 164->174. TONG 12/0.

- test_expand16_writing_b0.js: W1 WRITE 159->169; W8 T1/T2 59/58->64/63; W11/W12 Band 0 11->51 buoc (10 Viet+1 TV+10 Nghe ngan+10 Nghe dai+10 Doc+10 Noi); W13 baseline: 2,0 [95,92]->[111,108], 3,0 [118,116]->[143,141], 4,0 [102,100]->[150,148], 5,5 [159,158]->[221,220]; W14-W16b cong 0/6/7/8 tren 51; W16c mo cong 41/51 (ceil 80%=41). TONG 33/0.
- test_expand19_ielts.js: Doc Band 0: 11->51 buoc (11 buoc dau giu nguyen + 40 buoc Dot A); kho Doc 194/974->204/1024; kho Noi 168->178, tab 156->166 (P1 75->78, P2 45->48, P3 36->40). TONG 25/0.
- test_expand19_ui_gate.js: rbChSteps Band 0 11->51; hang Band 0 11->51 dong; cong 9->41; xong Viet 1: 11->51 dong. (dang cho xac nhan TONG)
- test_parroto.js: vocab 423->574, the 8552->13783, nghe ngan 256->266, nghe dai 164->174. (dang chay lai)
- test_parroto2.js: vocab 423->574, nghe dai 164->174, doc 194->204, noi 168->178. (dang chay lai)
- test_parroto3.js: vocab 423->574; truyen 167->175 (con lai 157->165); podcast 168->178 (con lai 158->168); tim/loc <175; xoa tim ve 175. (dang chay lai)
- test_spec_vocab.js: tong kho 423/8552->574/13783; them khoan Dot A: 151 bo Band 2,0/3,0/4,0/5,5 dung 30-40 the (do that min 30 max 40). (dang chay lai)
- LOI THAT (khong sua test de che) — test_spec_vocab check "Moi the moi du w/ipa/vi/col/ex/exv, col chua dung cum goc": 6 the moi Dot A vi pham (probe /tmp/probe_spec.js): history/art col "my favorite subject" (khong chua tu), olympics col "the Olympic Games" (khong chua "olympics"), gook col "an offensive word", juror col "a member of the jury", mortify col "be mortified" (chi dang -ed). Noi dung can sua o content (col phai chua dang cua tu goc) hoac coordinator quyet. Check nay DE NGUYEN, se van FAIL khi chay lai.

- test_v149_filter_chips.js: EXPECT counts EN (TV 423->574, Doc 195->205, Nghe 420->440, Noi 259->269, Viet 253->263, Nghe chep 164->174, Shadowing 420->440, Truyen 167->175, Podcast 168->178); TC (TV 381->469, NP 40->52, Doc 131->195, Nghe 160->240, Noi 12->18, Phat am 13->17, Viet 28->42); TP TV 324->424 (chip; tong kho 427). TONG 119/0.
- test_don_lon_xon.js: P3a nut TV 423->574; R3a Band 2,0 95->111; R3b Band 5,5 159->221; R3d tong chuong 2-13 1652->1803; R4a chip 0/96->0/112, cong 0/92->0/108; D3 TV 423->574. (chay lai lan 1 bi OOM-kill o muc he thong, can chay lai voi heap lon)
- test_interface_roadmap.js: expCh 2,0/3,0/4,0/5,5/8,5 moi; R2 1773->2014; R3 TC 4 chang->6 chang [145,306,173,192,143,145]; R5 TC TV 381/5473->469/6497; R6 ZH seq chang 1 136->138; R7 ZH TV 9649->9650; R8 TP stages moi; R9 TP TV 324/4865->427/8807; R10 EN TV 423/8552->574/13783. TONG 27/0.
- test_phase3_counts.js: expCh 2,0/3,0/4,0/5,5 moi; tong ban do 1652->1803; vocab 423/8552->574/13783; reading 194/974->204/1024; LP 164/810->174/860; noi 168->178; viet 159->169; ZH TV 9649->9650; ZH chang 1 136->138. TONG PHA 3: 38/0.
- test_milestone_v56.js: vocab 423/8552->574/13783; nghe ngan/dai/truyen 256/164/194->266/174/204. (check "khoa chang khop chang that" DE NGUYEN — loi that: MILESTONES.tc chi co 4 muc 450/600/750/900, thieu 2 chang moi 200/960; xem bao cao)
- test_milestone_v57.js: vocab 423/8552->574/13783; truyen 194->204 (14 chuong, c1=7, gate giu nguyen).
- test_v212_cefr_frame.js: D4e TC_STAGES[0]->[1] (450), D4f [3]->[4] (900) — goi ham voi i=0 de hien nhan CEFR nhu cu; D7d tcEntryPlaced stage:1->2 (600); D12f TC 4->6 chang [200,450,600,750,900,960]; D12g TC_STAGES[0].score 450->200; D13b Band 8,5 test 10->30 cau (NP+Doc+Nghe dai); D13c rbChMissing 7 loai->[Nhap vai, Go cau]; D13d Band 0 11->51, "8 buoc Chuong 1"->"7 buoc mo dau Chuong 1" (text that khoi do phu); D13e 1773->2014; D13i ZH 1285->1287 (tong seq do that; brief ghi 1.294 — LECH, xem bao cao); D13k TC 808->1104, viet [8,8,6,6]->[7,8,8,6,6,7]; D13n TP 880->980; D13o cap EN 11/194/211/373/492/382/110->51/210/236/421/554/382/160. (chua chay lai)
- test_v225_en_c2_coverage.js: B1 vocab 423->574; B2 the 8552->13783; E6 Band 8,5 110->160 (them Nghe ngan/dai/Doc/Noi/Viet 10 moi loai); E7 cong 109->159; E8 test Band 8,5 1 phan->3 phan (NP/Doc/Nghe dai 10 cau); E9 rbChMissing 7->[Nhap vai, Go cau]; E13 1773->2014. (chua chay lai)
- test_spec_vocab.js: chay lai: CHI CON 1 FAIL — check fields (6 the moi Dot A vi pham col, xem muc LOI THAT). Tong kho + co bo moi da xanh.
- test_expand19_ui_gate.js / test_parroto.js / test_parroto2.js / test_parroto3.js: chay lai lan 1 timeout 115 (chua co TONG) — can chay lai rieng tung file.
- test_v267_practice.js: T1 stdFormat 6->24 qblock (BK_FORMAT_* moi track 6 muc); T5 banner 0/18->0/58, rbChSteps 11->51, 51 dong; S7 cong 9/11->41/51; S1 chuyen sang TC_STAGES[1] (chang 450, 306 buoc, +2 buoc chien luoc x0,x1; p8 84->13; ngu phap g0=20,g1=55,g6=98,g3=149,g12=191,g16=234 spread 214; cac chang khac [145,173,192,143,145]; snapshot moi scratch-v308/s1_expected_order_v308.json; roadmap g0 mo node 1 truoc). (chua chay lai)
- LOI THAT (khong sua test de che):
  1. test_spec_vocab check fields: 6 the moi Dot A co col khong chua dang cua tu goc: history/art "my favorite subject", olympics "the Olympic Games", gook "an offensive word", juror "a member of the jury", mortify "be mortified".
  2. test_milestone_v56 "khoa chang khop chang that": MILESTONES.tc (content-new.js) chi co 4 muc 450/600/750/900, thieu muc cho 2 chang TC moi 200 va 960.
  3. test_v267_practice S1 chang 450 moi (306 buoc) VI PHAM dan xen: maxRun vocab 6 (gioi han <=3), listen 3, gram 3, write 4, speak 2, role 8 (gioi han <=1); cuoi chang: s0=290, s1=291, o0=292, o7=299 deu vuot bien 288 (=306-18) — 8 buoc Nhap vai o0-o7 nam lien nhau cuoi chang (292-299). Check maxRun + tail-bound DE NGUYEN, se van FAIL.

- test_v254_en.js: A1 vocab 423->574; A2 the 8552->13783; A3 tu rieng 8542->13773; A6 use/err 3862/3484->9093/8715 (err 63,2%), col 100% (13783); D1 LP 164/810->174/860; D7 viet 159->169; D8 T1/T2 59/58->64/63; D10 noi 168->178 (P1 85->88, P2 46->49, P3 37->41); D11 doc 194/974->204/1024; E4 1773->2014; E6 Band 0 11 buoc dau giu nguyen + 40 buoc Dot A. (chua chay lai)
- test_v266_en.js: E02 LP 164/810->174/860, COMP 158->168 (MC 542->577, SA 22->27), section S3 47->52, S4 32->37; E03 doc 194/974->204/1024, TFNG 185->195, MC 455->465, SC 44->51; E11 vocab 423/8552->574/13783, Band 2,0 247->827, tu rieng 8542->13773, use/err 3862/3484->9093/8715; E12 Band 0 11->51, cong 9->41; E15 viet 159->169, pie 6->7, map 8->9; E16 YNNG bo 9->12, SAQ bo 9->16, SAQ cau 31->38, YNNG cau 26->29; tong buoc 1773->2014. E08 wouldYou: khoa da co lai voi clip Viet (id 5ggehofeWcI, "Day bang tieng Viet") — doi check tu "DA XOA" sang kiem tra clip Viet da khoi phuc; CAN XAC NHAN: khong xac minh duoc thoi diem/ai khoi phuc (khong co lich su git/scratch), chi thay note trong content-new.js mo ta kiem chung ky (giong AI, doan 683-810s, doi chieu Oxford/Cambridge). (chua chay lai)
- LOI THAT bo sung: ZH stages: brief ghi tong 1.294 nhung tong do that cua seq [138,174,203,227,261,284] = 1.287 (lech 7) — da dung 1287 cho D13i; can parent doi chieu lai con so 1.294 trong brief.

- test_v284_en_fix.js: A01 S4 32->37; A02 them Band 8,5: 5; A05 LP 164/810->174/860; A07 vocab 423->574; A08 the 8552->13783; A26 cau Doc 974->1024; A27 bo Doc 194->204; A35 Band 0 11->51 (ghi chu drills da vao chuong); A36 tong buoc 1773->2014; A44 ti le Band 7,0 33,8%->21,0% (2894/13783). (chua chay lai)
- test_v281_e1_ibt_hsk6.js: TC 381/5473->469/6497; bo 380 doi tu TC[TC.length-1] sang TC[380] co dinh (TC nay 469 bo; TC[380] van 22 the, du 6 tu 14-19, da kiem bang probe). Check trung headword GIU NGUYEN — se con FAIL (xem loi that #4).
- LOI THAT #4 (test_v281, check "TC: 1 headword trung (stack)"): TC nay trung 344 headword (probe /tmp/probe_tc281.js, cung thuat toan nhu check): 1 cu (stack danh/dong, co chu y) + 343 cheo giua bo moi Dot A (381+, bo A1 chu de co ban: "Chao hoi", "Van phong", "So, ngay, gio"...) va bo cu (0-380) — vd welcome, chair, one, five, ten, twenty, call, subject, receive...; 0 trung trong noi bo bo moi. Khong doi pin 1->344 vi day la cua chat luong chong trung (tien le v274 don 91 tu trung EN; TC dung chi 1 trung co chu y). Can coordinator/Linh quyet: bo A1 co y lap lai tu co ban da co o bo cu (hoc lai o cap do moi) hay phai don trung.
- XAC NHAN E08 wouldYou (test_v266): khoi phuc la cua Dot A co chu y — scratch-v308/PATCH_A5_video_regionPoolNote.md:16: "pronAdv:wouldYou (GRAMMAR_VIDEOS, them moi) | BBC da go | 5ggehofeWcI (doan 683-810) | ✅ thay (clip Viet)". Check da doi sang kiem tra clip Viet khoi phuc.

- test_v213_data.js: HARNESS 423->574 bo; B2 TC bare-/r/ cuoi 226->267 (My rhotic, dung chuan TC); G1 Band 0 11->51; G5 chuoi 50 buoc sau write:95 day du (1 tu vung + 9 Viet + 10 Nghe ngan + 10 Nghe dai + 10 Doc + 10 Noi). (chua chay lai)
- LOI THAT #5 (test_v213, B1 "EN: 0 lan /r/ cuoi dang tran", bare=130): 130 the EN moi Dot A (bo 423+, 0 the cu) co IPA My rhotic — vd dear /dɪɹ/, door /dɔɹ/, chair /tʃɛɹ/, bar /bɑɹ/, fair /fɛɹ/, here /hɪɹ/, care /kɛɹ/, for /fɔɹ/, poor /pʊɹ/, more /mɔɹ/ (probe /tmp/probe_v213.js). Track EN chuan la en-GB phi-rhotic (v236 da chuyen AmE->en-GB, bare-/r/ 75->0; check B1 pin 0) — the moi viet sai chuan (dung ra /dɪə/, /dɔː/, /tʃeə/, /bɑː/, /hɪə/, /keə/, /fɔː/, /pʊə/, /mɔː/). KHONG doi pin 0->130. B5 EN (2->28) cung la trieu chung cua loi nay (ɹ My truoc trong am phu trong tu ghep, vd /ˈdɔɹˌbɛl/); B5 TC (18->22) thi la pin dung chuan My nhung check gop EN+TC nen de nguyen ca check. B7 TC mono (raise/shelf/mop/broom moi tu tim thay 2 the, IPA dung /ɹeɪz/...) la trieu chung cua trung headword #4 — de nguyen.
- LOI THAT #6 (test_v213, D1 TP hyphen): tpHy nay 8 muc (log chi in 3 muc dau): ngoai le da duyet 제2외국어=jei-oegugeo + 7 muc moi Dot A: -간=-gan, -자=-ja, -질=-jil, -째=-jjae, 당분간=dangbun-gan, 대-=dae-, 신-=sin- (probe /tmp/probe_v213.js). Day la the tiep vi/ngu/tien to TP (vd -간 "hau to chi khoang thoi gian", col "한 달간") — dau "-" trong truong r la theo quy uoc viet tiep vi, khong phai loi danh may; nhung check chi duyet 1 ngoai le. Can quyet: mo rong danh sach ngoai le cho the tiep vi TP hay doi cach ghi r. De nguyen check.

- test_numbers_v96.js: 2a/2b Chuong 1 0/18->0/58 buoc; 2c 18->58 buoc; 2e cong Band 0 9/11->41/51; 4a Band 2,0 96->112 buoc (95->111 hoc); 4b cong 0/92->0/108; 8a TC 4->6 the chang; 9b/9c chang 900 secs[3]->secs[4] (them chang 200 o dau); 9f mo ta gop "Chặng 900/960: đủ 200 câu, 120 phút tham khảo"; 10a dao nguoc: "6 kiểm tra" nay co that o roadmap (TC 6 kiem tra); 10b kiem tra/thi thu 4+4->6+6; 15d/15g cup TC 0/4->0/6, 2/4->2/6. (chua chay lai)
- LOI THAT #7 (test_numbers_v96, 13a/13b/13c — tieu de trung): TC: 20 tieu de buoc trung tren Ban do (probe /tmp/probe_v96.js) — buoc chang 200 moi dung tieu de y het buoc chang 450/600, vd "Đọc Part 5: Hoàn thành câu: email" (r130 chang 200 vs r0 chang 450), "Nghe Part 1: Mô tả tranh: phòng họp" (l161 vs l1); TC_READ co 2 bo cung tieu de "Hoàn thành câu: cuộc họp" + them "cuộc họp đã bắt đầu"; TP: 7 tieu de trung (vd "Từ vựng: Gia đình và con người" o ca v368/v403/v421, "Cảm xúc và tính cách" v377/v395) — bo TP moi dung ten chu de y het bo cu. De nguyen 3 check, can doi ten/phan biet noi dung.

- test_v193_en_grammar.js: B3 TC_GRAMMAR 40->52; B4 quiz 240->312; B12 muc moi 5->17 (idx 35..51); C7/C8 nhan 5/5->17/17; C10 quiz 30/30->102/102. (chua chay lai)
- LOI THAT #8 (test_v193, C9 rule nguyen van trong explain): ca 12 muc ngu phap TC moi Dot A (idx 40..51: hien tai don be/dong tu thuong, mao tu, gioi tu in/on/at, cau hoi Yes/No/Wh-, Can/Could, dao ngu, menh de danh tu, dieu kien hon hop, bi dong nang cao, menh de quan he rut gon, cau gia dinh) deu co truong rule KHONG nguyen van trong explain (probe /tmp/probe_v193.js) — vd rule "I + am; he / she / it + is; you / we / they + are..." con explain viet lai dang van xuoi '"I" đi với "am"...'. Vi du thi deu nguyen van (khong co loi :ex). 5 muc v262 (idx 35..39) van dat. Day la lech kieu viet nhat quan (rule tom tat vs explain van xuoi "Vi du truoc — Quy tac"), can quyet noi dung: trich rule nguyen van vao explain hay sua check. De nguyen C9.

- test_v203_en_register.js: B5 TC_GRAMMAR 40->52. (chua chay lai)
- test_v279_gt.js: 4 thu GT tim theo loc Task 1/track G/mau>=150 thay vi slice(-4) (10 bai Viet C2 chen sau). (chua chay lai)
- test_v282_l1.js: LP 164->174. (chua chay lai)
- test_v283_g_stage.js: TC_GRAMMAR 40->52; TC_STAGES 4->6 (200,450,600,750,900,960); level set them 200+960 (phan bo 200:6, 450:8, 600:19, 750:10, 900:3, 960:6); vong kiem bat bien gN mo rong 40->52 (12 muc moi deu thoa — do bang probe); phan bo level them 200:6/960:6. (chua chay lai)

- test_v290_wave2_a4a5.js: TC Noi 12->18 nut, Viet 28->42, Nhap vai 36->54, tieu de Noi 12->18 bai; EN muc Noi 156->166 kich ban (178-12), Viet 159->169 bai. (chua chay lai)
- test_v290_wave2_a7.js: tcSpeakSec 12->18 nut. (chua chay lai)
- test_v290_wave2_s1fixes.js: VIDEO_NEW 92->94 (Dot A A5 them/khoi phuc 2 video, co wouldYou). (chua chay lai)
- test_v291_wave3_quyet.js: B6 T5_VOCAB md5 pin 373bae1c->11102973 (line 121465, 17390 ky tu) do Dot A A4 them 126 vi du ex+exv; ghi o scratch-v291/t5_pre.md5 + comment SUA trong test. B5 schedule DE NGUYEN — xem loi that #9.
- test_v291_wave3_s2.js: C8 TC Phat am 13->17; D14 TP Nhan mat chu 324->424 (ghi chu chenh 3 bo vs tong kho 427); F2 0/18->0/58 buoc. (chua chay lai)
- LOI THAT #9 (test_v291, B5-tc-vocab-schedule-giu-nguyen): check lay the schedule CUOI CUNG trong TC_VOCAB (hit bi ghi de moi lan gap) — nay la the moi Dot A (bo A1) co IPA /ˈskɛdʒuːl/ (/ɛ/), khac the goc TC[16][13] /ˈskedʒuːl/ (/e/, chuan My theo QĐ-0612-24 N4, van dung — v213 A-code pin no). Day la he qua truc tiep cua trung headword #4 (schedule trung 2 lan, IPA khong nhat quan). De nguyen check; khi xu ly #4 thi B5 se het.

- test_v293_vocab.js: KHONG SUA — 4 check phu target la loi that, xem #10.
- test_v294_integration_c.js: KHONG SUA — 3 check la loi that, xem #11.
- LOI THAT #10 (test_v293, phu target PronScore): the moi Dot A chua duoc sinh target phat am — EN: hit 8579/13783 the (target chi 8581; chi ~35/5231 the moi co target); ZH: 9669/9670 (thieu 1 the); TC: 5816/6497 (thieu 681 the); TP: 4873/8807 (thieu 3934 the, khong chi 1 the OST nhu cu). Check A1/A3/A4/A5 deu doi phu 100% (A1 pin so cu 8544/8552 + nEn>=cards). Khong ha nguong, khong doi pin — can sinh target cho the moi (cong viec du lieu lon, ngoai pham vi sua pin).
- LOI THAT #11 (test_v294, spk + anchor): spkBad=81 deu la DONG MOI chua co target (khong co dong cu nao doi text) — EN thieu 57 (lesson ref 168+, 10 bai Noi C2 moi), TC thieu 24 (ref "12"+, bai Noi TC A1 moi), TP 0; anchor: EN ʃ target cu "She won a scholarship..." vs cum hien tai "She is a teacher."; TP 4 target cu loi thoi (ㅗ/ㅇ "오이를 썰어요." vs "오이를 소금물에 담갔어요.", ㄴ "나무가 커요." vs "새가 나무에 새집을 지었어요.", ㅠ "휴일에 쉬어요." vs "내일은 공휴일이에요."). Can cap nhat/sinh target cho dong moi + sua 5 target loi thoi. De nguyen 3 check.

- test_don_lon_xon.js: CHAY LAI DAT — TOTAL 62 PASS 62 FAIL 0 (chay rieng heap 4096; chuoi chay lo truoc do bi OOM-kill 2 lan o muc he thong, khong phai do test).
- test_milestone_v56.js: TONG PASS 40 / FAIL 1 — chi con loi that milestone TC (xem #2).
- test_milestone_v57.js: TONG 8 PASS, 0 FAIL (da co tu truoc).
- test_spec_vocab.js: chi con 1 FAIL (fields — loi that #1, the mortify); can lay TONG.
- test_v212/v225/v254/v266/expand19_ui_gate/parroto/parroto2/parroto3: chay lai 0 FAIL (khong thay dong FAIL); can lay so PASS/TONG.

- test_numbers_v96.js: 2a/2b/2c/2e/4a/4b/8a/9b/9c/9f/10a/10b/15d/15g da sua pin; 13a/13b/13c de nguyen (loi that #7). CHAY LAI DANG DO: timeout 300s (exit=124), log duoc 51 PASS + 4 FAIL (2d, 13a, 13b, 13c) — can chay lai timeout 600s de lay TONG day du.
- LOI THAT #12 (test_numbers_v96, 2d): banner Chuong 1 ghi "(7 mở đầu · 50 Viết + 1 Từ vựng Band 0)" — SAI: Band 0 chi co 10 buoc Viet (write:95 + write:96-104); 50 = 51 buoc Band 0 tru 1 buoc Tu vung, gom ca 10 Nghe ngan + 10 Nghe dai + 10 Doc + 10 Noi bi goi nham la "Viet". Bang chung: index.html:9877 literal "50 Viết" (do integrator 24_special_fixes.py:26 doi tu "10 Viết" sau khi suite chay — a1c/patched/index.html van "10 Viết", nen 2d dat o suite goc); index.html:9908 (nut chuong) van ghi "10 Viết" — 2 cho mau thuan nhau. Nhom TC cung da ghi luu y ("can quyet co doi nhan hay khong"). De nguyen check 2d, KHONG doi pin thanh "50 Viết". Can quyet nhan dung (vd liet ke du: 10 Viet + 10 Nghe ngan + 10 Nghe dai + 10 Doc + 10 Noi + 1 Tu vung) roi sua index.html.
- test_v213_data.js: CHAY LAI — 255 PASS / 7 FAIL (B1, B5, B7x4, D1 — dung 7 loi that da bao, khong them loi moi).
- test_v281_e1_ibt_hsk6.js: CHAY LAI — TOTAL 113, FAIL 1 (dup check — loi that #4).
- test_v284_en_fix.js: CHAY LAI DAT — PASS 51 / FAIL 0.
- test_spec_vocab.js: CHAY LAI — TOTAL 7 PASS, 1 FAIL (fields — loi that #1).
- test_expand19_ui_gate.js: CHAY LAI DAT — TONG 36 PASS, 0 FAIL.
- test_parroto.js: CHAY LAI DAT — TONG PASS 42 / FAIL 0.
- test_parroto2.js: CHAY LAI DAT — TONG PASS 70 / FAIL 0.
- test_parroto3.js: CHAY LAI DAT — TONG PASS 28 / FAIL 0.
- test_v212_cefr_frame.js: CHAY LAI DAT — TOTAL 94 FAIL 0 (heap 2048).
- test_v225_en_c2_coverage.js: CHAY LAI DAT — PASS 54 / FAIL 0.
- test_v254_en.js: CHAY LAI DAT — TOTAL 48 checks, 0 FAIL.
- test_v266_en.js: CHAY LAI DAT — exit=0, 0 FAIL (54 checks).

- test_numbers_v96.js: CHAY LAI XONG — TONG NUMBERS v96: 56 PASS, 4 FAIL (tong 60). 4 FAIL deu la loi that da bao: 2d (banner "50 Viết" sai — #12), 13a/13b/13c (tieu de trung — #7). (heap 4096, timeout 900; heap 2048 bi JS-heap OOM giua chung, timeout 300 khong du)
- test_v193_en_grammar.js: CHAY LAI — PASS 47 / FAIL 1 (C9 — loi that #8).
- test_v203_en_register.js: CHAY LAI DAT — TOTAL 42 FAIL 0.
- test_v279_gt.js: CHAY LAI DAT — TOTAL 53 FAIL 0.
- test_v282_l1.js: CHAY LAI DAT — TOTAL 210 FAIL 0.
- test_v283_g_stage.js: CHAY LAI DAT — TOTAL 69 checks, FAIL 0.
- test_v290_wave2_a4a5.js: CHAY LAI DAT — TONG 38 FAIL 0.
- test_v290_wave2_a7.js: CHAY LAI DAT — TONG 20 FAIL 0.
- test_v290_wave2_s1fixes.js: CHAY LAI DAT — TONG 44 FAIL 0.
- test_v291_wave3_quyet.js: CHAY LAI — TONG 38 PASS / 1 FAIL (B5 schedule — loi that #9).
- test_v291_wave3_s2.js: CHAY LAI DANG DO (timeout 600s, 113/115 check, 0 FAIL; C8/D14/F2 deu PASS; chi con H7/H8 chua chay — 2 check hoi quy ZH/TP khong lien quan pin sua).
- test_v293_vocab.js: CHAY LAI — TONG 43 FAIL 4 (A1/A3/A4/A5 — loi that #10).
- test_v294_integration_c.js: CHAY LAI — 3 FAIL (spk + en anchor + tp anchor — loi that #11).
- test_v267_practice.js: DANG CHAY LAI (heap 4096, timeout 1500). 2 lan chay truoc deu chet giua chung do OOM (heap 2048: JS-heap OOM; heap 4096: cgroup OOM khi worker khac chay cung luc): lan gan nhat 115 PASS, 0 FAIL, toi S8 — DOT 6 S1 (gom 2 FAIL loi that du kien) va S7/T5 chua chay toi. T1 (24 qblock) da PASS.

- test_v267_practice.js: CHAY LAI XONG — 211 PASS / 3 FAIL (tong 214; heap 5632, timeout 1500 — heap 2048/4096 deu OOM giua chung do VM dong). 3 FAIL: T5 banner (nhan "50 Viết" sai — #12, cung goc voi v96 2d), S1 maxRun + S1 tail-bound (dan xen chang 450 — #3). Tat ca check sua khac deu PASS: T1 24 qblock, T5 51 buoc/51 dong, S7 cong 41/51, S1 306 buoc + tung loai + neo + p8=13 + spread + snapshot + cac chang TC + roadmap g0.
- test_v266_en.js: CHAY LAI DAT — 54 checks, 0 FAIL (xac nhan lai sau restart).
- test_v291_wave3_s2.js: DANG CHAY LAI lan 2 (timeout 900) de lay H7/H8; lan 1: 113/115 check, 0 FAIL (C8/D14/F2 deu PASS).

- test_v291_wave3_s2.js: CHAY LAI XONG — TONG 115 FAIL 0 (heap 4096, timeout 900; 2 lan truoc chet gan cuoi: 113/115 roi 114/115 do heap 2048 OOM, chi thieu H8).
- test_v267_practice.js: CHAY LAI XONG — 211 PASS / 3 FAIL (tong 214; heap 5632, timeout 1500).
- TONG KET NHOM EN (50 file): 40 file 0 FAIL; 10 file con FAIL (tong 26 FAIL, tat ca la loi that da phan loai #1-#12, khong phai pin): spec_vocab 1, milestone_v56 1, v267 3, v281 1, v213 7, numbers_v96 4, v193 1, v291_quyet 1, v293 4, v294 3. Log chay lai day du o scratch-v308/integrator_apply/rerun_en_v308/ (luu ben vung, khong de /tmp — /tmp bi xoa khi VM restart 19/12 toi).
