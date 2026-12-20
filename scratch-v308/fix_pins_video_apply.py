#!/usr/bin/env python3
# SUA pin Dot A v308 nhom video_apply (chi sua pin, khong doi logic check).
# +5 khoa GRAMMAR_VIDEOS: 3 tcStrategy:0/1/2 moi A1a + 2 pronAdv:wouldYou/been khoi phuc A5.
import io, sys

TOTAL_OLD = "van 185 khoa ("
TOTAL_NEW = ("van 190 khoa (SUA 19/12 v308: 185->190, Dot A +5 khoa: "
             "3 tcStrategy:0/1/2 moi A1a + 2 pronAdv:wouldYou/been khoi phuc A5; ")
FIVE = (' && ["tcStrategy:0", "tcStrategy:1", "tcStrategy:2", '
        '"pronAdv:wouldYou", "pronAdv:been"].every(k => changed.includes(k))')
FIVE_SUA = " (SUA 19/12 v308: Dot A +5 khoa: 3 tcStrategy moi A1a + 2 pronAdv khoi phuc A5)"

# file -> [(old, new, expected_count)]
JOBS = {
    "test_video_apply_B.js": [
        (TOTAL_OLD, TOTAL_NEW, 2),  # header + check
        ("o.keyCount === 185", "o.keyCount === 190", 1),
    ],
    "test_video_apply_D.js": [
        (TOTAL_OLD, TOTAL_NEW, 2),
        ("o.keyCount === 185", "o.keyCount === 190", 1),
    ],
    "test_video_apply_E.js": [
        (TOTAL_OLD, TOTAL_NEW, 2),
        ("o.keyCount === 185", "o.keyCount === 190", 1),
    ],
    "test_video_apply_C2.js": [
        (TOTAL_OLD, TOTAL_NEW, 1),
        ("curKeys.length === 185", "curKeys.length === 190", 1),
        ("// 6 khoa C pronAdv DA XOA khoi GRAMMAR_VIDEOS (SUA 07/12 v286: xoa co chu y, khoi phuc clip Viet dot QT-30; doi chieu snapshot pre-C2: truoc day co, gio vang) — khong phai giu nguyen nua",
         "// 4 khoa C pronAdv VAN XOA khoi GRAMMAR_VIDEOS (SUA 07/12 v286: xoa co chu y, khoi phuc clip Viet dot QT-30; doi chieu snapshot pre-C2: truoc day co, gio vang) — khong phai giu nguyen nua; SUA 19/12 v308 Dot A A5: wouldYou/been da khoi phuc, chi con 4 khoa assim van xoa", 1),
        ('const kept = ["pronAdv:assimNP", "pronAdv:assimDG", "pronAdv:assimDB",\n  "pronAdv:wouldYou", "pronAdv:been", "pronAdv:assimTK"];',
         'const kept = ["pronAdv:assimNP", "pronAdv:assimDG", "pronAdv:assimDB", "pronAdv:assimTK"]; // SUA 19/12 v308: wouldYou/been da khoi phuc Dot A A5 — chi con 4 khoa assim van xoa', 1),
        ('check("C2 6 khoa pronAdv da xoa khoi GRAMMAR_VIDEOS (co trong pre-C2, vang o hien tai) (SUA 07/12 v286: T2 P11)"',
         'check("C2 4 khoa pronAdv van xoa khoi GRAMMAR_VIDEOS (co trong pre-C2, vang o hien tai) (SUA 07/12 v286: T2 P11; SUA 19/12 v308: wouldYou/been da khoi phuc Dot A A5)"', 1),
        ("// SUA 19/12 v307: +1 khoa listenExtra6 doi ID (video chet 403 ATFJO7WDYuI -> O40jUwWcCiQ) — tong 76 khoa thay.",
         "// SUA 19/12 v307: +1 khoa listenExtra6 doi ID (video chet 403 ATFJO7WDYuI -> O40jUwWcCiQ) — tong 76 khoa thay.\n// SUA 19/12 v308: +5 khoa Dot A (3 tcStrategy:0/1/2 moi A1a + 2 pronAdv:wouldYou/been khoi phuc A5) — tong 81 khoa thay.", 1),
        ('check("C2 chi dung 76 khoa thay trong GRAMMAR_VIDEOS (9 C2 + 24 D2 + 7 D3 + 22 E3 + 12 D3bC3 + 1 E08 v266 gramOld:18 + 1 v307 listenExtra6)',
         'check("C2 chi dung 81 khoa thay trong GRAMMAR_VIDEOS (9 C2 + 24 D2 + 7 D3 + 22 E3 + 12 D3bC3 + 1 E08 v266 gramOld:18 + 1 v307 listenExtra6 + 3 A1a tcStrategy:0/1/2 + 2 A5 pronAdv:wouldYou/been)', 1),
        ("(SUA 19/12 v307: 75->76 do listenExtra6 doi ID) vs pre-C2",
         "(SUA 19/12 v307: 75->76 do listenExtra6 doi ID)" + FIVE_SUA + ": 76->81 do Dot A +5 khoa) vs pre-C2", 1),
        ("changed.length === 76", "changed.length === 81", 1),
        (", JSON.stringify(changed))", FIVE + ", JSON.stringify(changed))", 1),
    ],
    "test_video_apply_D2.js": [
        (TOTAL_OLD, TOTAL_NEW, 1),
        ("curKeys.length === 185", "curKeys.length === 190", 1),
        ('check("D2 chi dung 67 khoa thay trong GRAMMAR_VIDEOS (24 D2 + 7 D3 + 22 E3 + 12 D3bC3 + 1 E08 v266 gramOld:18 + 1 v307 listenExtra6)',
         'check("D2 chi dung 72 khoa thay trong GRAMMAR_VIDEOS (24 D2 + 7 D3 + 22 E3 + 12 D3bC3 + 1 E08 v266 gramOld:18 + 1 v307 listenExtra6 + 3 A1a tcStrategy:0/1/2 + 2 A5 pronAdv:wouldYou/been)', 1),
        ("(SUA 19/12 v307: 66->67 do listenExtra6 doi ID) (SUA 29/10 dot D3bC3) vs pre-D2",
         "(SUA 19/12 v307: 66->67 do listenExtra6 doi ID) (SUA 29/10 dot D3bC3)" + FIVE_SUA + ": 67->72 do Dot A +5 khoa) vs pre-D2", 1),
        ("changed.length === 67", "changed.length === 72", 1),
        (", JSON.stringify(changed))", FIVE + ", JSON.stringify(changed))", 1),
    ],
    "test_video_apply_D3.js": [
        (TOTAL_OLD, TOTAL_NEW, 1),
        ("curKeys.length === 185", "curKeys.length === 190", 1),
        ('check("D3 chi dung 43 khoa thay trong GRAMMAR_VIDEOS (7 D3 + 22 E3 + 12 D3bC3 + 1 E08 v266 gramOld:18 + 1 v307 listenExtra6)',
         'check("D3 chi dung 48 khoa thay trong GRAMMAR_VIDEOS (7 D3 + 22 E3 + 12 D3bC3 + 1 E08 v266 gramOld:18 + 1 v307 listenExtra6 + 3 A1a tcStrategy:0/1/2 + 2 A5 pronAdv:wouldYou/been)', 1),
        ("(SUA 19/12 v307: 42->43 do listenExtra6 doi ID) (SUA 29/10 dot D3bC3)\"",
         "(SUA 19/12 v307: 42->43 do listenExtra6 doi ID) (SUA 29/10 dot D3bC3)" + FIVE_SUA + ": 43->48 do Dot A +5 khoa)\"", 1),
        ("changed.length === 43", "changed.length === 48", 1),
        (", JSON.stringify(changed))", FIVE + ", JSON.stringify(changed))", 1),
    ],
    "test_video_apply_D3bC3.js": [
        ("// (7) 6 khoa C pronAdv DA XOA\n// khoi GRAMMAR_VIDEOS (SUA 07/12 v286: xoa co chu y, T2 P11); (8) nhom D du 40/40 khoa da thay;",
         "// (7) 4 khoa C pronAdv VAN XOA\n// khoi GRAMMAR_VIDEOS (SUA 07/12 v286: xoa co chu y, T2 P11; SUA 19/12 v308: wouldYou/been da khoi phuc Dot A A5); (8) nhom D du 40/40 khoa da thay;", 1),
        ("// them 31 khoa D2/D3 chi doi title, tong 43); (10) 185 khoa. (SUA 10/12 v290 W2 DU-C-09: 186->185 do xoa listenLongEp:7 video chet 403; SUA 07/12 v286: 192->186 do 6 key pronAdv da xoa co chu y, T2 P11)",
         "// them 31 khoa D2/D3 chi doi title, tong 43); (10) 190 khoa. (SUA 19/12 v308: 185->190, Dot A +5 khoa: 3 tcStrategy:0/1/2 moi A1a + 2 pronAdv:wouldYou/been khoi phuc A5; SUA 10/12 v290 W2 DU-C-09: 186->185 do xoa listenLongEp:7 video chet 403; SUA 07/12 v286: 192->186 do 6 key pronAdv da xoa co chu y, T2 P11)", 1),
        (TOTAL_OLD, TOTAL_NEW, 1),
        ("curKeys.length === 185", "curKeys.length === 190", 1),
        ("// 6 khoa C pronAdv DA XOA khoi GRAMMAR_VIDEOS (SUA 07/12 v286: xoa co chu y, khoi phuc clip Viet dot QT-30; doi chieu snapshot pre-D3bC3: truoc day co, gio vang) — khong phai giu nguyen nua",
         "// 4 khoa C pronAdv VAN XOA khoi GRAMMAR_VIDEOS (SUA 07/12 v286: xoa co chu y, khoi phuc clip Viet dot QT-30; doi chieu snapshot pre-D3bC3: truoc day co, gio vang) — khong phai giu nguyen nua; SUA 19/12 v308 Dot A A5: wouldYou/been da khoi phuc, chi con 4 khoa assim van xoa", 1),
        ('const kept = ["pronAdv:assimNP", "pronAdv:assimDG", "pronAdv:assimDB", "pronAdv:wouldYou", "pronAdv:been", "pronAdv:assimTK"];',
         'const kept = ["pronAdv:assimNP", "pronAdv:assimDG", "pronAdv:assimDB", "pronAdv:assimTK"]; // SUA 19/12 v308: wouldYou/been da khoi phuc Dot A A5 — chi con 4 khoa assim van xoa', 1),
        ('check("D3bC3 6 khoa C pronAdv da xoa khoi GRAMMAR_VIDEOS (co trong pre-D3bC3, vang o hien tai) (SUA 07/12 v286: T2 P11)"',
         'check("D3bC3 4 khoa C pronAdv van xoa khoi GRAMMAR_VIDEOS (co trong pre-D3bC3, vang o hien tai) (SUA 07/12 v286: T2 P11; SUA 19/12 v308: wouldYou/been da khoi phuc Dot A A5)"', 1),
        ('check("D3bC3 chi dung 47 khoa thay (12 D3bC3 + 31 title-sync D + 1 E08 v266 gramOld:18 + 2 v300: mockSheet:lizMock title \'mocktest\'->\'thi thử\' theo A + pronAdv:intrusiveR title /r/->/ɹ/ theo luat phien am + 1 v307 listenExtra6 doi ID)',
         'check("D3bC3 chi dung 52 khoa thay (12 D3bC3 + 31 title-sync D + 1 E08 v266 gramOld:18 + 2 v300: mockSheet:lizMock title \'mocktest\'->\'thi thử\' theo A + pronAdv:intrusiveR title /r/->/ɹ/ theo luat phien am + 1 v307 listenExtra6 doi ID + 3 A1a tcStrategy:0/1/2 + 2 A5 pronAdv:wouldYou/been)', 1),
        ("(SUA 13/12 v300: 44->46) vs pre-D3bC3",
         "(SUA 13/12 v300: 44->46)" + FIVE_SUA + ": 47->52 do Dot A +5 khoa) vs pre-D3bC3", 1),
        ("changed.length === 47", "changed.length === 52", 1),
        (", JSON.stringify(changed))", FIVE + ", JSON.stringify(changed))", 1),
    ],
    "test_video_apply_E2.js": [
        (TOTAL_OLD, TOTAL_NEW, 1),
        ("curKeys.length === 185", "curKeys.length === 190", 1),
        ("// SUA 19/12 v307: +1 khoa listenExtra6 doi ID (video chet 403 ATFJO7WDYuI -> O40jUwWcCiQ) — tong 78 khoa thay.",
         "// SUA 19/12 v307: +1 khoa listenExtra6 doi ID (video chet 403 ATFJO7WDYuI -> O40jUwWcCiQ) — tong 78 khoa thay.\n// SUA 19/12 v308: +5 khoa Dot A (3 tcStrategy:0/1/2 moi A1a + 2 pronAdv:wouldYou/been khoi phuc A5) — tong 83 khoa thay.", 1),
        ('check("E2 chi dung 78 khoa thay trong GRAMMAR_VIDEOS (2 E2 + 9 C2 + 24 D2 + 7 D3 + 22 E3 + 12 D3bC3 + 1 E08 v266 gramOld:18 + 1 v307 listenExtra6)',
         'check("E2 chi dung 83 khoa thay trong GRAMMAR_VIDEOS (2 E2 + 9 C2 + 24 D2 + 7 D3 + 22 E3 + 12 D3bC3 + 1 E08 v266 gramOld:18 + 1 v307 listenExtra6 + 3 A1a tcStrategy:0/1/2 + 2 A5 pronAdv:wouldYou/been)', 1),
        ("SUA 19/12 v307: 77->78 do thay listenExtra6 video chet 403 ATFJO7WDYuI bang O40jUwWcCiQ) vs pre-E2",
         "SUA 19/12 v307: 77->78 do thay listenExtra6 video chet 403 ATFJO7WDYuI bang O40jUwWcCiQ)" + FIVE_SUA + ": 78->83 do Dot A +5 khoa) vs pre-E2", 1),
        ("changed.length === 78", "changed.length === 83", 1),
        (", JSON.stringify(changed))", FIVE + ", JSON.stringify(changed))", 1),
    ],
    "test_video_apply_E3.js": [
        (TOTAL_OLD, TOTAL_NEW, 1),
        ("curKeys.length === 185", "curKeys.length === 190", 1),
        ('check("E3 chi dung 37 khoa thay trong GRAMMAR_VIDEOS (SUA 10/12 v290 W2 DU-C-09: 37->36 do xoa listenLongEp:7 video chet 403; SUA 29/10 dot D3bC3: +12; SUA 01/11 dot R2-D: +1 readEp:69 doi ID/doan; SUA 29/11 v266 E08: +1 gramOld:18 them id/title/channel cap tren; SUA 19/12 v307: 36->37 do thay listenExtra6 video chet 403 ATFJO7WDYuI bang O40jUwWcCiQ)"',
         'check("E3 chi dung 42 khoa thay trong GRAMMAR_VIDEOS (SUA 10/12 v290 W2 DU-C-09: 37->36 do xoa listenLongEp:7 video chet 403; SUA 29/10 dot D3bC3: +12; SUA 01/11 dot R2-D: +1 readEp:69 doi ID/doan; SUA 29/11 v266 E08: +1 gramOld:18 them id/title/channel cap tren; SUA 19/12 v307: 36->37 do thay listenExtra6 video chet 403 ATFJO7WDYuI bang O40jUwWcCiQ; SUA 19/12 v308: 37->42 do Dot A +5 khoa: 3 tcStrategy moi A1a + 2 pronAdv khoi phuc A5)"', 1),
        ("changed.length === 37", "changed.length === 42", 1),
        (", JSON.stringify(changed))", FIVE + ", JSON.stringify(changed))", 1),
        ('check("E3 readEp:69 thay ID/doan theo R2-D (tinh vao 37 khoa thay)"',
         'check("E3 readEp:69 thay ID/doan theo R2-D (tinh vao 42 khoa thay)"', 1),
    ],
}

ok = True
for f, reps in JOBS.items():
    s = io.open(f, encoding="utf-8").read()
    for old, new, exp in reps:
        n = s.count(old)
        if n != exp:
            print(f, "SAI SO LUONG (can %d, co %d):" % (exp, n), old[:90]); ok = False; continue
        s = s.replace(old, new)
        print(f, "ok:", old[:70].replace("\n", "\\n"))
    io.open(f, "w", encoding="utf-8").write(s)
print("KET QUA:", "OK" if ok else "CO LOI — kiem tra lai")
sys.exit(0 if ok else 1)
