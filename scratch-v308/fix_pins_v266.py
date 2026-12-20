import io
p = "test_v266_tc_dedup.js"
s = io.open(p, encoding="utf-8").read()
def rep(old, new):
    global s
    n = s.count(old)
    assert n == 1, "anchor count %d != 1: %r" % (n, old[:90])
    s = s.replace(old, new)

# D1b: 381/5473 -> 469/6497 (8+373+88 bo; 120+5299+62+1016 the)
rep('check("D1b TC_VOCAB runtime 381 bộ / 5.473 thẻ (= 8+373 bộ, 120+5.291+62 thẻ)',
    'check("D1b TC_VOCAB runtime 469 bộ / 6.497 thẻ (= 8+373+88 bộ, 120+5.299+62+1.016 thẻ) (SUA 19/12 v308 Dot A: 381->469 bo, 5473->6497 the do +88 bo/+1016 the 6 mang ADD)')
rep('get("TC_VOCAB.length") === 381', 'get("TC_VOCAB.length") === 469')
rep('get("TC_VOCAB.reduce(function(a,t){return a+(t.cards||[]).length;},0)") === 5473',
    'get("TC_VOCAB.reduce(function(a,t){return a+(t.cards||[]).length;},0)") === 6497')
# D1c: 40 -> 52 (+6 ADD_A1 +6 ADD_C1)
rep('check("D1c TC_GRAMMAR runtime 40 (= 6 gốc + 33 EXPAND + 1 push đơn dòng 150123)"',
    'check("D1c TC_GRAMMAR runtime 52 (= 6 gốc + 33 EXPAND + 1 push đơn dòng 150123 + 6 ADD_A1 + 6 ADD_C1 Dot A) (SUA 19/12 v308 Dot A: 40->52)"')
rep('get("TC_GRAMMAR.length") === 40', 'get("TC_GRAMMAR.length") === 52')
# D1d: 160 -> 240 (+80 ADD: 16+24+24+16)
rep('check("D1d TC_LISTEN runtime 160 (= 10 gốc + 150 EXPAND)"',
    'check("D1d TC_LISTEN runtime 240 (= 10 gốc + 150 EXPAND + 80 ADD Dot A: 16 A1 + 24 B_A1 + 24 B_C1 + 16 C1) (SUA 19/12 v308 Dot A: 160->240)"')
rep('get("TC_LISTEN.length") === 160', 'get("TC_LISTEN.length") === 240')
# D1e: 130 -> 194 (+64 ADD: 14+18+14+18; 4 push don van hoa da co trong 130)
rep('check("D1e TC_READ runtime 130 (= 12 gốc + 114 EXPAND, gồm V264 6 mục + W6 4 văn hóa)"',
    'check("D1e TC_READ runtime 194 (= 12 gốc + 114 EXPAND + 4 push đơn văn hóa + 64 ADD Dot A: 14 A1 + 18 A1B + 14 C1 + 18 C1_B) (SUA 19/12 v308 Dot A: 130->194)"')
rep('get("TC_READ.length") === 130', 'get("TC_READ.length") === 194')
# D2b: 5291 -> 5299 (+8 the V236 Dot A)
rep('check("D2b 18 mảng EXPAND = 370 bộ / 5.291 thẻ; SUA 06/12 v285:',
    'check("D2b 18 mảng EXPAND = 370 bộ / 5.299 thẻ; SUA 19/12 v308 Dot A: 5291->5299 do +8 the V236; SUA 06/12 v285:')
rep('expandCards.length === 5291', 'expandCards.length === 5299')
# D2d: V236 671 -> 679; tong 1338 -> 1346
rep('check("D2d D14 42 + V226 425 + V235 200 + V236 671 = 1.338 thẻ (phần audit bỏ sót); SUA 06/12 v285:',
    'check("D2d D14 42 + V226 425 + V235 200 + V236 679 = 1.346 thẻ (phần audit bỏ sót); SUA 19/12 v308 Dot A: V236 671->679 do +8 the; SUA 06/12 v285:')
rep('(literalOf("TC_VOCAB_EXPAND_V236") || []).reduce((a, t) => a + (t.cards || []).length, 0) === 671',
    '(literalOf("TC_VOCAB_EXPAND_V236") || []).reduce((a, t) => a + (t.cards || []).length, 0) === 679')
# D4a: distinct w 5472 -> 6153 (dup FULL JSON van 0)
rep('check("D4a runtime TC_VOCAB: 0 thẻ trùng FULL JSON, 5.472 từ riêng (SUA 05/12 v284:',
    'check("D4a runtime TC_VOCAB: 0 thẻ trùng FULL JSON, 6.153 từ riêng (SUA 19/12 v308 Dot A: 5472->6153 do +1024 the TC moi, trung w 344; SUA 05/12 v284:')
rep('})).size") === 5472', '})).size") === 6153')
# D4f: ten ghi 670 the V236 -> 679 (check chi assert use/err, khong dem; sua ten cho dung)
rep('check("D4f V226/V235/V236 giữ đủ use/err (425+200+670 thẻ, nguồn duy nhất)"',
    'check("D4f V226/V235/V236 giữ đủ use/err (425+200+679 thẻ, nguồn duy nhất) (SUA 19/12 v308 Dot A: V236 670->679)"')
# D5d: document /ˈdɑkjʊmənt/ -> /ˈdɑkjəmənt/ (the moi Dot A o bo 425 ghi IPA chuan My, ghi de map last-wins)
rep('check("D5d map IPA đủ: agreement/document/staple remover (SUA 07/12 v286: document /ˈdɒkjʊmənt/->/ˈdɑkjʊmənt/ do My hoa IPA TC)"',
    'check("D5d map IPA đủ: agreement/document/staple remover (SUA 19/12 v308 Dot A: document /ˈdɑkjʊmənt/->/ˈdɑkjəmənt/ do the moi bo 425 ghi IPA chuan My MW/Cambridge, ghi de the cu trong map last-wins; SUA 07/12 v286: document /ˈdɒkjʊmənt/->/ˈdɑkjʊmənt/ do My hoa IPA TC)"')
rep('m.map["document"] === "/ˈdɑkjʊmənt/"', 'm.map["document"] === "/ˈdɑkjəmənt/"')
io.open(p, "w", encoding="utf-8").write(s)
print("OK v266: 17 thay the.")
