import io
p = "test_v202_rr_fix.js"
s = io.open(p, encoding="utf-8").read()
def rep(old, new):
    global s
    n = s.count(old)
    assert n == 1, "anchor count %d != 1: %r" % (n, old[:90])
    s = s.replace(old, new)

# TP doi r: 2053 -> 5995 (= 2053 + 3942 the TP moi)
rep('"TP đúng 415 thẻ đổi r (SUA 05/12 v284:',
    '"TP đúng 5995 thẻ đổi r (SUA 19/12 v308 Dot A: 2053->5995 do +3942 the TP moi; SUA 05/12 v284:')
rep('countFieldChanged(w.__TP, path.join(DIR, "v202_pre_tp.json"), "r", TP_DROPS_V287) === 2053',
    'countFieldChanged(w.__TP, path.join(DIR, "v202_pre_tp.json"), "r", TP_DROPS_V287) === 5995')
# TC doi ipa: 4799 -> 5823 (= 4799 + 1024 the TC moi)
rep('"TC đúng 4799 thẻ đổi ipa (SUA 13/12 v299:',
    '"TC đúng 5823 thẻ đổi ipa (SUA 19/12 v308 Dot A: 4799->5823 do +1024 the TC moi; SUA 13/12 v299:')
rep('countFieldChanged(w.__TC, path.join(DIR, "v202_pre_tc.json"), "ipa") === 4799',
    'countFieldChanged(w.__TC, path.join(DIR, "v202_pre_tc.json"), "ipa") === 5823')
# EN doi ipa: KHONG SUA (bi chan boi trung khoa topic|band EN idx 519/569)
# use+err toan kho
rep('"EN use+err toàn kho = 2476 (SUA 05/12 v284:',
    '"EN use+err toàn kho = 8715 (SUA 19/12 v308 Dot A: 3484->8715 do +5231 the EN CEFR-J moi; SUA 05/12 v284:')
rep('countUseErrAll(allCards(C.vocab)) === 3484',
    'countUseErrAll(allCards(C.vocab)) === 8715')
rep('"ZH use+err toàn kho = 5011 (SUA 23/11 v243:',
    '"ZH use+err toàn kho = 6014 (SUA 19/12 v308 Dot A: 6013->6014 do +1 the ZH moi co use+err; SUA 23/11 v243:')
rep('countUseErrAll(allCards(C.zhVocab)) === 6013',
    'countUseErrAll(allCards(C.zhVocab)) === 6014')
rep('"TC use+err toàn kho = 1658 (SUA 05/12 v284:',
    '"TC use+err toàn kho = 3681 (SUA 19/12 v308 Dot A: 2657->3681 do +1024 the TC moi co use+err; SUA 05/12 v284:')
rep('countUseErrAll(allCards(w.__TC)) === 2657',
    'countUseErrAll(allCards(w.__TC)) === 3681')
rep('"TP use+err toàn kho = 311 (SUA 05/12 v284:',
    '"TP use+err toàn kho = 4639 (SUA 19/12 v308 Dot A: 1311->4639 do +3328 the TP moi co use+err; SUA 05/12 v284:')
rep('countUseErrAll(allCards(w.__TP)) === 1311',
    'countUseErrAll(allCards(w.__TP)) === 4639')
rep('"TP col toàn kho = 311 (SUA 05/12 v284:',
    '"TP col toàn kho = 3639 (SUA 19/12 v308 Dot A: 311->3639 do +3328 the TP moi co col; SUA 05/12 v284:')
rep('tpColAll === 311', 'tpColAll === 3639')
# tong the toan kho
rep('"EN 8.552 thẻ (SUA 15/12 v303 L-08:',
    '"EN 13.783 thẻ (SUA 19/12 v308 Dot A: 8552->13783 do +5231 the EN CEFR-J moi; SUA 15/12 v303 L-08:')
rep('countCards(C.vocab) === 8552', 'countCards(C.vocab) === 13783')
rep('"ZH 9.649 thẻ (SUA 23/11 v243:',
    '"ZH 9.650 thẻ (SUA 19/12 v308 Dot A: 9649->9650 do +1 the ZH moi; SUA 23/11 v243:')
rep('countCards(C.zhVocab) === 9649', 'countCards(C.zhVocab) === 9650')
rep('"TC 5.706 thẻ (SUA 05/12 v284:',
    '"TC 6.497 thẻ (SUA 19/12 v308 Dot A: 5473->6497 do +1024 the TC moi; SUA 05/12 v284:')
rep('countCards(w.__TC) === 5473', 'countCards(w.__TC) === 6497')
rep('"TP 4.865 thẻ (SUA 08/12 v287 F-D B16:',
    '"TP 8.807 thẻ (SUA 19/12 v308 Dot A: 4865->8807 do +3942 the TP moi; SUA 08/12 v287 F-D B16:')
rep('countCards(w.__TP) === 4865', 'countCards(w.__TP) === 8807')
io.open(p, "w", encoding="utf-8").write(s)
print("OK v202: 22 thay the (11 ten + 11 so sanh). EN doi ipa KHONG sua (bi chan).")
