# CHILD_MISC_STATUS — sửa pin Đợt A v308 (nhóm MISC)

Bắt đầu: 19/12/2026 ~21:30. Cây nháp ~/workspace/ielts-rebuild, cache v312.
Số đo runtime đã kiểm (probe /tmp/probe_misc2.js + log suite):
- EN band [buoc/cong/can80%]: 0:[51,51,41], 2,0:[111,108,87], 2,5:[99,96,77], 3,0:[143,141,113], 3,5:[93,91,73], 4,0:[150,148,119], 4,5:[107,106,85], 5,0:[164,163,131], 5,5:[221,220,176], 6,0:[163,162,130], 6,5:[170,169,136], 7,0:[280,278,223], 7,5+:[102,101,81]; chặng 2-13: 1803/1783; tong 13 band: 1854/1834; Band 8,5: 160 buoc (cong can do them).
- EN skill: doc 204/1024, nghe don 266, nghe dai 174/860, noi P1 78/P2 48/P3 40/tong 166, roleplay 91, viet T1 57/T2 63/thu 25/nen 24/tong 169, drills 94.
- EN vocab 574/13783; ZH vocab 441/9650; TC vocab 469/6497; TP vocab 427/8807.
- TC stages [145,306,173,192,143,145]=1104; TP stages [13,152,138,50,139,168,165,155]=980; ZH stages [138,174,203,227,261,284]=1294.
- TC_LISTEN 240, TC_READ 194 (passage 134, passagev 134, cloze 60), TC_GRAMMAR 52 (quiz 312), TC_SPEAK 18, TC_WRITE 42, TC_PRON 17, TC_ROLE 54. TP_GRAMMAR 305 (quiz 1830), ZH_GRAMMAR 428, TP_READ 84 (passagev 72), TP_LISTEN 74, TP_SPEAK 20. EN grammar 161 muc.
- Chuong 1 EN: 58 buoc (7 mo dau + 51 Band 0), cong 41.

## Tiến độ từng file
- test_gd2_gd3_rest: log 0 FAIL — KHÔNG CẦN SỬA (kiểm lại sau).
- (đang làm tiếp...)
- test_gd_v2: H5 11->51 nac Band 0; H6 banner 18->58 buoc. (chua chay lai)
- test_home_clean_v84: B7 11->51 nac, banner 0/18->0/58. (chua chay lai)
- test_interface_v76: B3 '0/18 buoc da xong' -> '0/58'. (chua chay lai)
- test_ph3: H2 cong 9/11 -> 41/51. (chua chay lai)
- test_v166_thu_tu_hoc_dot1: A2 cong 9/11 -> 41/51. (chua chay lai)
- test_v113_g1_groups: Band 0 step-rows 11->51, banner 0/18->0/58. (chua chay lai)
- test_v270_sweep: V2 TC_STAGES 808->1104; E12 Band 0 11->51, cong 9->41. (chua chay lai)
- test_v170_ui_fix: N2/N2b/232/236/V14 0/18->0/58; 233 'Viet Band 0 (11)/0/11' -> '(51)/0/51'; N3 lazy 118->143 (Band 3,0); V18 0/11 can 9 -> 0/51 can 41; TC map N3 lazy 3->5; V6 nhom tu vung TC 4->6. (chua chay lai)
- test_v161_your_journey: A1/A4 0/18->0/58; B1 5/18->5/58; B2 thanh 28%->9%; B3 '7 ngay' -> '3,8 tuan'; B4 '1,9 tuan' -> '1,8 thang'; E1 TC yourJourneyInfo 0/289->0/132 (chang 200: 304->145 buoc, buoc hoc 289->132); E2 15/289 5% -> 17/132 13%. (chua chay lai)
- GHI CHU LOI THAT (bao parent): banner Chuong 1 + nut chuong Band 0 trong index.html van ghi chu thich cu '(7 mo dau · 10 Viet + 1 Tu vung Band 0)' trong khi tong da 58 buoc — chu thich lech voi tong that (51 nac Band 0). Khong sua duoc (index.html ngoai pham vi).
- test_v161_your_journey: CHAY LAI 34/34 PASS (0 FAIL).
- test_gd_v2: CHAY LAI 46/46 PASS. test_interface_v76: 30/30 PASS. test_ph3: 45/45 PASS. test_v270_sweep: 32/32 PASS.
- test_home_clean_v84: B7 van FAIL sau sua lan 1 — NGUYEN NHAN: banner that ghi '50 Viet' (khong phai '10 Viet'); da sua pin B7 sang '0/58 buoc (7 mo dau · 50 Viet + 1 Tu vung Band 0)'. (chua chay lai)
- test_v113_g1_groups: sua banner pin '10 Viet' -> '50 Viet'. (chua chay lai)
- test_v170_ui_fix: sua 2 cho banner '10 Viet' -> '50 Viet' (231, 236). (chua chay lai)
- test_v213_ui: B10 18->58, B11 0/18->0/58, B12 banner '10 Viet'->'50 Viet', C3 '0/18'->'0/58'. (chua chay lai)
- test_noi_dung_chuan: A1 Doc 194/974->204/1024, Nghe don 256->266, Nghe dai 164/810->174/860, Noi 156->166, Viet 159->169; A2 P1 75->78, vocab 423->574; A4 1652->1803; B3 '0/92 Can 74'->'0/108 Can 87'; D3 pool 8552->13783. (chua chay lai)
- PHAT HIEN: index.html:9877 banner Chuong 1 da duoc ai do doi '10 Viet' -> '50 Viet' SAU gio suite chay (luc suite chay van la '10 Viet'); nut chuong 9908 van '10 Viet'. Banner goi 50 nac Band 0 la 'Viet' trong khi chi 10 nac la Viet that — nhan lech, can xem lai o Dot B (khong thuoc pham vi pin).
- test_v254_cross: H6 'can doi chieu giao trinh' trong index.html 18->19 (dem grep -o); J1 'Vi du truoc' cn 427->459, index 16->17, tong 488->521; J5 'tang 1' cn 17->21 (can kiem tra 4 cho moi deu la noi dung bai hoc); H2 chang 200 moi mo dau p13,p14 (p0/p4/p5 chuyen ve dau chang 450); K1/K2: LOI THAT — the moi Dot A trung tu voi IPA/romanization khac (K2: 174 tu TC, vd deadline/agenda/chair/forward/inbox — bien the Anh-My; K1: TP vd chitsol/chissol, dalgogi/dakgogi, bak/bakk). Suite v307 0 FAIL nen day la loi moi do Dot A. KHONG sua test de che — bao parent.
- test_v254_cross: H2 p13/p14 (chang 200 moi), H6 18->19, J1 cn 427->459/index 16->17/tong 488->521, J5 'tang 1' 17->21 (da kiem tay: 21 cho deu la noi dung bai hoc). K1/K2 GIU NGUYEN — LOI THAT (khong sua test): the moi Dot A trung tu khac phien am. K2: 174 tu TC (deadline/agenda/chair/forward/inbox — bien the Anh-My). K1: TP (chitsol/chissol, dalgogi/dakgogi, bak/bakk).
- test_v172_thu_tu_f2f4f5: f2 2,0 [95,92]->[111,108], 3,0 [118,116]->[143,141], 4,0 [102,100]->[150,148], 5,5 [159,158]->[221,220]; f4 TP 880->980 (13,152,138,50,139,168,165,155). (chua chay lai)
- test_roadmap_groups_20261101: TC 808->1104 (145,306,173,192,143,145), TP 880->980 (13,152,138,50,139,168,165,155). (chua chay lai)
- test_practice_exam: C1 Doc 194/974->204/1024; C2 Nghe don 256->266, dai 164/810->174/860; C3 Noi 156=75+45+36->166=78+48+40; C4 Viet 159 (52/58/25/24)->169 (57/63/25/24); P1 194/164/156/159->204/174/166/169. (chua chay lai)
- test_phase2_counts: P2a Doc 194/974->204/1024. (chua chay lai)
- test_work1_m5_m8: M8a/b/d Noi 156->166 (78/48/40); M8e 1652/1632->1803/1783; M8f speaking.length 168->178. (chua chay lai)
- test_p0_sap_xep: P0-1 A 52->57, AG 58->63, tong 159->169; P0-4 cong 2,0 95/92->111/108, tong 1652/1632->1803/1783; P0-6 san tai 5,5: 26->88 (4,5=12, 5,0=46 giu); P0-9 practice Viet 159->169, Academic 52->57. P0-6 'khong con (band, topic) trung' GIU NGUYEN — LOI THAT: 2 bo cung (Band 5,5, 'Ngôn ngữ, học tập & giao tiếp') trong content-new.js — 1 bo ket bang the 'armful' (33 the), 1 bo bat dau 'aboriginal'/'syllable'. (chua chay lai)
- test_roadmap_chuan: N5 nghe don 256->266 (slice 245-252 giu); N8 Doc 194->204 (120-122 giu, INF 0); R-tong 1762/1741->1963/1942; R-tong can 80%: 2,0 74->87, 3,0 93->113, 4,0 80->119, 5,5 127->176. (chua chay lai)
- test_home_clean_v84: B7 PASS trong lan chay bi OOM kill giua chung (21 PASS, 0 FAIL truoc khi chet; phan sau chua chay xong — can chay lai tron ven khi RAM rong).
- test_u7_proposals: W1 1784->1884 (Doc 1024 + Nghe dai 860). W2 GIU NGUYEN — LOI THAT: 2 cau LP moi Dot A sai dinh dang why U7 (ok 1882/1884): (1) LP SA bai giang vay muon tu — dap an "a language's history / its contacts with others" dung dau phan cach " / " (quy uoc la "|"), why chi trich "a language's history" nen khong chua tron dap an; (2) LP MC bai thao luan lang phi thuc an — phuong an dung la "The portion size was too large" nhung why ghi dap an la "The main reason was portion size" (sai ten dap an). (chua chay lai)
- test_mine_unified_v89: ROAD TC 4->6 chang; SCOPE_MARKER tc 450->200; EN tong 1146->1196 (listen 440 + read 204 + speak 269 + write 263 + vocab 20). (chua chay lai)
- test_labels18_vocab_gate: TC 381/40->469/52 (ca dem that + render); TP 324->427 (tram 305/263 giu); chapterTestOpen Band 2,0 cong 92->108, can 74->87. (chua chay lai)
- test_kd_tp_games: A-tp 880->980 (13,152,138,50,139,168,165,155). (chua chay lai)
- test_kht_soi: E-tc-12speak->18speak (TC_SPEAK 18), E-tc-28write->42write (TC_WRITE 42), K-mine-tc-speak-row 0/12->0/18. (chua chay lai)
- test_v114_forest_trail: TC 4 chang 2-1-1 -> 6 chang 2-1-3. (chua chay lai)
- test_v128_ms_write: D2 TC buoc Viet 28->42. (chua chay lai)
- test_v145_zh_r_description: A8 'rung luoi' index 4->6 (cn 3 giu; dem grep: index 6, cn 3). (chua chay lai)
- test_v153_reading_fix6_newpct: bai Doc 0: tu moi 25->24, 24%->23% (196/104/4 phut giu); luu 'rooftops': 24->23, 23%->22. (chua chay lai)
- test_v175_s16_s17: en1-newwords 25->24 tu moi, 24%->23%. (chua chay lai)
- test_v158_free_sentence_writing: buoc g dau chang 200 moi la g40 (khong con g0) — sua check lay ten/cau mau theo buoc mo that (nhu mau TP): ten tram TC_GRAMMAR[40] 'Thì hiện tại đơn với be...', cau mau 'I am Anna.'. (chua chay lai)
- test_v169_soi_lan4_vua: N23a entry TC 12/12->16/16 (TC_ENTRY_QS 12->16). (chua chay lai)
- test_v171_soi_lan4_nhe: n46-q5-num 'Câu 6/12'->'Câu 6/16'. (chua chay lai)
- test_v182_gon: F11/F12 Hoc tiep TC gio mo p13 'Phát âm A1: 11 âm đầu cho công sở (âm 1–11)' (chang 200), khong con p0 43 am. (chua chay lai)
- test_v189_dich_viet: B1 TC_READ 130->194; B3/B4 passage/passagev 90->134; C3 cloze 40->60; E3 passagev moi 146->190 (TC 134 + TP 56). C1 GIU NGUYEN — LOI THAT: TC_READ[164] part 6 'Email: xin nghỉ ốm' — passage co [1][2][3][4] nhung passagev chi co [4] (ban dich thieu 3 dau cho trong). (chua chay lai)
- test_v204_soi_noi_dung: O1 EN 423/8552->574/13783, ZH 441/9649->441/9650, TC 381/5473->469/6497, TP 324/4865->427/8807; O2 TC 40/240->52/312. C2/C3/M3/N1 GIU NGUYEN — LOI THAT (cung 1 goc: IPA My trong kho EN + thien lech dap an): C2 5 tu anybody/anyone/everybody/everyone/february (IPA My /ɑ/ /ɹ/ lam tach am tiet sai); C3 boyfriend/girlfriend/anybody/anyone/everybody (ky tu My /ɹ/ /ɚ/ tokenizer khong nhan); M3 EN oʊ=381 (TC 856 la dung); N1 TC grammar vi tri 1 chiem 125/312=40,1% (>40%), TC reading vi tri 0 chiem 279/602=46,3% (>40%) — cau moi Dot A thien ve dap an A. (chua chay lai)
- test_v211_pron_lock: D1e TC_PRON 13->17. (chua chay lai)
- test_v213_content: A7 EN 8.552->13.783; B7 ZH 9.649->9.650; D0 TC_SPEAK 12->18. (chua chay lai)
- test_v213_grammar: C1 TC_GRAMMAR 40->52; C2 quiz 240->312. (chua chay lai)
- test_v214_f_writing: F1-01 28->42; F1-02 15/8/5->21/13/8; F1-04 15/8/5->21/13/8. F1-03/F1-05 GIU NGUYEN — LOI THAT: (a) F1-03: 13/14 bai moi w28-w41 (idx 29-41) co hints la CHUOI (84-337 ky tu) thay vi mang >=3 — vi pham schema; (b) F1-05: 6 bai q='1-5' moi co model 5 cau theo dung yeu cau de bai ('Viet 5 cau don gian...'), khong phai dang TOEIC Q1-5 (1 cau, 2 tu cho san, 'Tranh:') — sai dinh dang loai bai. HE QUA: file crash o F1-06 (sentWords chi co 15 cap tu cho 21 bai) nen F1-06 tro di khong chay duoc — khong the mo rong sentWords vi cac bai moi khong co 2 tu cho san. (chua chay lai)
- test_v215_d_dangdai: D5 ZH 9649->9650 (batch 16/271 giu). (chua chay lai)
- test_v215_e_u12: F6 cot chang 450->200 (seed 3 buoc dau TC_STAGES[0] nay roi vao chang 200); F7 4->6 cot chang. (chua chay lai)
- test_v268_fix: H1 Doc 974->1024 cau (vi=0); Nghe LP 810->860 (mc=577, vi=0). (chua chay lai)
- test_v284_cross_fix: 01 bo/the EN 423/8552->574/13783, ZH 9649->9650, TC 381/5473->469/6497, TP 324/4865->427/8807; rawGroups EN 162->442, TC 229->269, TP 376 (ZH 193 giu); 'dong nghia that' TP 160->376. 04d GIU NGUYEN — LOI THAT: 3 bai luan Q8 moi co modelNote thua nhan 'ngan hon chuan 300 tu' (200/238/226 tu): 'co nen dung AI sang loc ho so', 'lam viec tu xa co nen thanh chuan moi', 'co nen cam dien thoai ca nhan trong gio lam' — model duoi chuan thi that. (chua chay lai)
- test_phase1: D5 seed mo rong de du cong Band 0 (51 buoc, can 41): skillDone them write:104 + 10 listen + 10 listenLong + 10 read + 10 speak (da kiem bang probe: ch1GateDone 51/51, chapterTestOpen true). Web dung theo L-05 v303 (qua chuong can DU 80% + qua kiem tra) — seed cu chi du 10/51 buoc nen khong ghi chapterTestDone. (chua chay lai)
- test_v173_thu_tu_f6f8: f6-tc-count 40->52; f6-tc-ex-total 120->144. f6-tc-faithful + f6-mistakes-only-tp6 GIU NGUYEN — LOI THAT: (a) faithful: 31 cho vi pham o 12 muc ngu phap TC moi (idx 40-51) — 29 cau rule + 2 vi du khong co nguyen van trong explain (vd idx 48 ex#1 'If I were the manager now...', idx 50 ex#1 'The man sitting in Room 3...', rule idx 46/47/49/51...); (b) mistakes: TC[34] 'Phân từ làm tính từ — interested/interesting' co them truong mistakes ('Ba lỗi hay gặp: (1) Thấy người thì chọn -ed...') — check chi cho phep TP g6 co mistakes. (chua chay lai)
- test_v196_sidebar_labels: pin TC_GRAMMAR 40->52 xong; snapshot can tai sinh — dang chay de xem diff.
- test_v196_sidebar_labels: pin TC_GRAMMAR 40->52; snapshot TAI SINH (CHAY LAI 36/36 PASS, 0 FAIL). Diff vs snapshot v307 da kiem bang Myers diff that: 57 hunk / 2.951 dong, 0 hunk la — toan bo la noi dung Dot A (comment+code A4 Band 0 51 buoc, BK_FORMAT_TC/ZH/TP, video moi, 1 the ZH 凳子, TC_STRATEGY_P347, danh so lai stage TC +1 do chen chang 200, them mouth/tipText/mistake cho chu Hangul, ex/exv the T5, khoi 2 chang TC moi 200/960, mo ta Band 0 51 buoc); khong co dong xoa noi dung cu. Snapshot moi sha256 2e0b69f229e2bd394effc1fdfabfb1c3691fa1ca22ab6b129701c152f61956df (76541 dong).
- test_v213_ui: CHAY LAI 87/87 PASS. test_v166: 49/49 PASS. test_v113_g1_groups: 75/75 PASS. test_noi_dung_chuan: 38/38 PASS. test_v172: 55/55 PASS. test_roadmap_groups: 84/84 PASS. test_work1_m5_m8: 24/24 PASS. test_roadmap_chuan: 32/32 PASS. test_mine_unified_v89: 191 checks, 0 FAIL. test_v196: 36/36 PASS (sau tai sinh snapshot).
- test_v254_cross: CHAY LAI 77 PASS / 2 FAIL — chi K1/K2 (loi that, da bao).
- test_p0_sap_xep: CHAY LAI 29 PASS / 1 FAIL — chi P0-6 trung (band,topic) (loi that, da bao).
- test_u7_proposals: CHAY LAI 31 PASS / 1 FAIL — chi W2 (loi that, da bao).
- test_gd2_gd3_rest: KHONG SUA — crash giong het suite (14 PASS roi ERROR 'không thấy [data-skillread]' o R3, khong co TONG). Crash co san truoc Dot A (suite log cung co ERROR y het, cung 14 PASS). Can parent quyet (co the test thieu openAllLazy truoc khi bam — sua harness, khong phai pin).
- test_phase2_counts: pin P2a 'kho Doc' 204/1024 PASS trong lan chay lai; file crash sau do o P2a-flow (mockRun null, 'Cannot set properties of null (setting stage)') — crash giong het suite log (suite cung co TypeError y het, 6 PASS). Crash co san, khong lien quan pin.
- test_labels18_vocab_gate: CHAY LAI 30 PASS / 1 FAIL — Render TP '427 bo' FAIL: render chi hien 424 bo. NGUYEN NHAN (da kiem bang probe): vocabGroupsHTML dem so buoc 'v' trong TP_STAGES (=424), TP_VOCAB co 427 bo — 3 bo MO COI khong co buoc nao tro toi: v324 'TOPIK 1 — 1.280 từ (video)' (582 the!), v325 'TOPIK 2 — 300 từ (video)' (8 the), v326 'Tiếng Hàn Tổng Hợp Sơ Cấp 1 — Bài 1–2' (24 the). LOI THAT Dot A (them bo tu vao kho nhung khong noi vao chang) — GIU NGUYEN, khong doi pin xuong 424.
- test_v170_ui_fix: chay lai bi OOM kill giua chung (141 PASS, 0 FAIL truoc khi chet; cac check da sua N2/N2b/231/236/V14/V18 deu PASS) — can chay lai tron ven.
- test_practice_exam: chay lai bi V8 heap OOM (61 PASS, 0 FAIL truoc khi chet; C1/C2/C3/P1 PASS) — can chay lai tron ven.
- test_home_clean_v84: B7 PASS trong lan chay bi OOM (21 PASS, 0 FAIL) — can chay lai tron ven.
- test_v153_reading_fix6_newpct: CHAY LAI 38/38 PASS (sau khi sua sot storyMetaText 25->24 tu moi, 24%->23%).
- test_v158: 31/31 PASS. test_v169: 61/61 PASS. test_v171: 79/79 PASS. test_v175: 71/71 PASS. test_v182: 89/89 PASS. test_v211: 63/63 PASS. test_v213_content: 31/31 PASS. test_v213_grammar: 21/21 PASS. test_v114: 27/27 PASS (sau khi sua loi nested comment do SUA cua minh — da node --check het 47 file, 0 loi cu phap).
- test_v189_dich_viet: CHAY LAI 51 PASS / 1 FAIL — chi C1 idx 164 (loi that, da bao).
- test_v204_soi_noi_dung: CHAY LAI 36 PASS / 4 FAIL — chi C2/C3/M3/N1 (loi that, da bao). O1/O2 pin PASS.
- test_v214_f_writing: CHAY LAI 4 PASS / 3 FAIL + crash o F1-06. F1-01 (42 bai) + F1-02 (21/13/8) PASS. F1-03/F1-05 FAIL (loi that, da bao) + F1-04 FAIL MOI: 6 bai q='1-5' moi dat tieu de 'Câu 1–5 ·' (dang khoang) khong khop mau cu /^Câu [1-5] ·/" (15/13/8 thay vi 21/13/8) — cung ho loi that: bai moi khong theo dinh dang tieu de Q1-5 cu. Crash F1-06 TypeError sentWords[15] undefined (da du bao) — F1-07 tro di khong chay duoc.

## KET QUA CUOI — XAC NHAN CHAY LAI (20/12, dem du tu log tron ven)
### 36 file XANH HOAN TOAN (0 FAIL):
- test_gd_v2 46/46; test_interface_v76 30/30; test_ph3 45/45; test_v270_sweep 32/32; test_v161_your_journey 34/34; test_v196_sidebar_labels 36/36 (sau tai sinh snapshot); test_v213_ui 87/87; test_v166 49/49; test_v113_g1_groups 75/75; test_noi_dung_chuan 38/38; test_v172 55/55; test_roadmap_groups_20261101 84/84; test_practice_exam 63/63 (can heap 4096 — heap 2048 abort 2 lan o 61 PASS); test_work1_m5_m8 24/24; test_roadmap_chuan 32/32; test_mine_unified_v89 191 checks 0 FAIL; test_kd_tp_games 122/122; test_kht_soi 133/133; test_v114_forest_trail 27/27; test_v128_ms_write 30/30; test_v145_zh_r_description 26/26; test_v153_reading_fix6_newpct 38/38; test_v158_free_sentence_writing 31/31; test_v169_soi_lan4_vua 61/61; test_v171_soi_lan4_nhe 79/79; test_v175_s16_s17 71/71; test_v182_gon 89/89; test_v211_pron_lock 63/63; test_v213_content 31/31; test_v213_grammar 21/21; test_v215_d_dangdai 11/11; test_v215_e_u12 55/55; test_v268_fix 60/60; test_phase1 52/52 (D5 PASS); test_home_clean_v84 33/33; test_v170_ui_fix 187/187.
### 10 file CON FAIL = LOI THAT DOT A (GIU NGUYEN, tong 18 dong FAIL):
- test_v254_cross 77/2: K1 (TP trung romanization), K2 (TC 174 tu trung IPA).
- test_p0_sap_xep 29/1: P0-6 2 bo (Band 5,5, 'Ngôn ngữ, học tập & giao tiếp').
- test_u7_proposals 31/1: W2 2 cau LP why sai dinh dang (SA 'a language's history / ...', MC dap an 'The portion size was too large' nhung why ghi 'The main reason was portion size').
- test_labels18_vocab_gate 30/1: render TP 424 bo (thay vi 427) — 3 bo mo coi v324/v325/v326 khong co buoc nao tro toi (v324 582 the!).
- test_v189_dich_viet 51/1: C1 TC_READ[164] 'Email: xin nghỉ ốm' passagev chi co [4] (thieu [1][2][3]).
- test_v204_soi_noi_dung 36/4: C2 (5 tu), C3 (boyfriend/girlfriend/...), M3 (EN oʊ=381), N1 (TC grammar 40,1% vi tri 1; TC reading 46,3% vi tri 0).
- test_v214_f_writing 4/3 + crash F1-06: F1-03 (13 bai hints la chuoi), F1-04 (6 bai 'Câu 1–5 ·' khong khop mau cu), F1-05 (6 model 5 cau).
- test_v285_lint_ipa_us 1/2: bad=108 truong ipa EN chua oʊ/ɚ/ɝ.
- test_v284_cross_fix 77/1: 04d 3 modelNote 'ngắn hơn chuẩn 300 từ' (200/238/226 tu).
- test_v173_thu_tu_f6f8 51/2: f6-tc-faithful (31 cho vi pham o 12 muc TC moi idx 40-51), f6-mistakes-only-tp6 (TC[34] co them truong mistakes).
### 2 file CRASH CO SAN (giong het suite, khong phai pin):
- test_gd2_gd3_rest: 14 PASS roi ERROR 'không thấy [data-skillread]' o R3 (suite log cung vay).
- test_phase2_counts: pin P2a 204/1024 PASS; crash sau do o P2a-flow (mockRun null) — suite log cung co TypeError y het.
### Luu y van hanh:
- RAM VM chat: nhieu lan chay bi OOM kill / heap abort (v84, v166, v170, practice_exam x2). practice_exam chi chay tron ven voi heap 4096. Can chay lai vao luc RAM rong.
- test_v114: SUA cua minh tung lam vo cu phap (nested /* */ trong block comment) — da sua + node --check het 48 file, 0 loi.
- test_v153: sot 1 pin storyMetaText (25->24 tu moi) — da sua sau khi chay lai bao FAIL, chay lai lan 2 dat 38/38.
- Banner Chuong 1 '50 Viết' (index.html:9877) + nut chuong van '10 Viết' (9908): nhan lech, nam ngoai pham vi pin — can Dot B xem lai.
