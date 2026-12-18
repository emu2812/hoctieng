// m57.js — code goc trich NGUYEN VAN tu content-new.js (cay nhap).
// Nguon: L207350-207463. Muc dich: #57 rotList (FNV-1a): xoay dap an grammar/reading/trial/zeroTest/ZH_GRAMMAR/TC_READ/TP_READ/... Chay tren prefix da cat (grammar 149, reading 182, TC_READ 120, TP_READ 80).
// KHONG sua tay file nay: sua bang cach trich lai tu file goc (build2/extract-replay-code.js).
// Logic bien doi giu lai trong script build (co version Git); file sinh ra (build2/out/) khong chua code nay.
(function () {
  function rot(q, shift) {
    /* SUA v204b (16/11, phat hien nho suite: u7 W2 45 cau): cau co CA 2 truong
       o va options (155 cau Doc EN, 2 truong giong het nhau) phai xoay CA 2
       cung mot shift — ban dau chi xoay o, options giu nguyen nhung a da doi
       nen options[a] tro thanh dap an SAI (why noi "Chín tuổi" nhung a chi
       "Mười tuổi"). Neu 2 truong lech do dai thi BO QUA (khong xoay) de
       khong lam lech dap an. */
    var keys = [];
    if (Array.isArray(q.o)) keys.push("o");
    if (Array.isArray(q.options)) keys.push("options");
    if (!keys.length) return;
    var o = q[keys[0]]; if (!o || o.length < 2) return;
    if (keys.length > 1 && q[keys[1]].length !== o.length) return;
    var s = ((shift % o.length) + o.length) % o.length; if (!s) return;
    keys.forEach(function (k) { q[k] = q[k].slice(s).concat(q[k].slice(0, s)); });
    q.a = (q.a - s + o.length) % o.length;
  }
  function fnv(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }
  function norm(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().toLowerCase(); }
  var META = ["tất cả các đáp án trên", "all of the above", "không có đáp án nào đúng",
    "none of the above", "cả a và b", "both a and", "cả a và c", "cả b và c",
    "tất cả đều đúng", "tất cả đều sai"];
  function skipQ(q) {
    var opts = (q && (q.o || q.options)) || null;
    if (!q || !opts || opts.length < 2) return true;
    if (typeof q.a !== "number" || q.a < 0 || q.a >= opts.length) return true;
    if (q.type && q.type !== "MC") return true; // doc/nghe EN: chi xoay MC
    if ((q.q || "").indexOf("“r” trong pinyin") >= 0) return true; // ghim test_v145 B5
    var seen = {}, nums = true, i, j, n;
    for (i = 0; i < opts.length; i++) {
      n = norm(opts[i]);
      if (seen[n]) return true; seen[n] = 1;
      for (j = 0; j < META.length; j++) if (n.indexOf(META[j]) >= 0) return true;
      if (!/^\d+([.,]\d+)?$/.test(n)) nums = false;
    }
    if (nums) {
      var vals = opts.map(function (x) { return parseFloat(String(x).replace(",", ".")); });
      var asc = true, desc = true;
      for (i = 1; i < vals.length; i++) { if (vals[i] < vals[i - 1]) asc = false; if (vals[i] > vals[i - 1]) desc = false; }
      if (asc || desc) return true;
    }
    return false;
  }
  function rotList(list) {
    if (!list) return;
    for (var i = 0; i < list.length; i++) {
      var q = list[i];
      if (skipQ(q)) continue;
      var opts = q.o || q.options;
      rot(q, fnv((q.q || "") + "\u0000" + String(opts[q.a])));
    }
  }
  function rotSets(arr) {
    if (!arr) return;
    for (var i = 0; i < arr.length; i++) rotList(arr[i].quiz || arr[i].questions || arr[i].qs || []);
  }
  if (typeof CONTENT !== "undefined" && CONTENT) {
    rotSets(CONTENT.grammar); rotSets(CONTENT.reading); rotSets(CONTENT.listeningPlus);
    rotList(CONTENT.trial); rotList(CONTENT.zeroTest);
  }
  rotSets(typeof ZH_GRAMMAR !== "undefined" ? ZH_GRAMMAR : null);
  rotSets(typeof TC_GRAMMAR !== "undefined" ? TC_GRAMMAR : null);
  rotSets(typeof TP_GRAMMAR !== "undefined" ? TP_GRAMMAR : null);
  rotSets(typeof ZH_PH_STEPS !== "undefined" ? ZH_PH_STEPS : null);
  rotList(typeof ZH_ENTRY_QS !== "undefined" ? ZH_ENTRY_QS : null);
  rotSets(typeof TC_READ !== "undefined" ? TC_READ : null);
  rotSets(typeof TP_READ !== "undefined" ? TP_READ : null);
  rotSets(typeof TC_LISTEN !== "undefined" ? TC_LISTEN : null);
  rotSets(typeof TP_LISTEN !== "undefined" ? TP_LISTEN : null);
  rotSets(typeof SACH86_B1 !== "undefined" ? SACH86_B1 : null); /* v260: xoay dap an quiz sach 1 */
  rotSets(typeof SACH86_B2 !== "undefined" ? SACH86_B2 : null); /* v261: xoay dap an quiz sach 2 */
  /* DOT v206 16/11/2026 — V204-15: xoay readingMock (thi thu IELTS Doc).
     Ly do: 280 cau co 58,2% dap an dung o A; 215 cau 4 lua chon co 63,3% o A,
     0% o D (SC 24/24 o A; MC 94/140 o A) — nguoi hoc doan A la trung.
     Chi xoay cau 4 lua chon dang MC (MC/MSEND/SC/MATCH); KHONG xoay TFNG/YNNG
     (lua chon True/False/Not Given, Yes/No/Not Given co thu tu chuan cua IELTS).
     Cung luat skipQ nhu tren (trung lua chon, meta, so xep thu tu) + xoay CA 2
     truong o va options cung mot shift (bai hoc V204-6b); bam FNV-1a cua
     (cau hoi + dap an dung) nen on dinh moi lan nap. */
  function skipMockQ(q) {
    var opts = (q && (q.o || q.options)) || null;
    if (!q || !opts || opts.length !== 4) return true;
    if (typeof q.a !== "number" || q.a < 0 || q.a >= opts.length) return true;
    if (q.type && ["MC", "MSEND", "SC", "MATCH"].indexOf(q.type) < 0) return true;
    var seen = {}, nums = true, i, j, n;
    for (i = 0; i < opts.length; i++) {
      n = norm(opts[i]);
      if (seen[n]) return true; seen[n] = 1;
      for (j = 0; j < META.length; j++) if (n.indexOf(META[j]) >= 0) return true;
      if (!/^\d+([.,]\d+)?$/.test(n)) nums = false;
    }
    if (nums) {
      var vals = opts.map(function (x) { return parseFloat(String(x).replace(",", ".")); });
      var asc = true, desc = true;
      for (i = 1; i < vals.length; i++) { if (vals[i] < vals[i - 1]) asc = false; if (vals[i] > vals[i - 1]) desc = false; }
      if (asc || desc) return true;
    }
    return false;
  }
  if (typeof CONTENT !== "undefined" && CONTENT) {
    (CONTENT.readingMock || []).forEach(function (r) {
      (r.questions || []).forEach(function (q) {
        if (skipMockQ(q)) return;
        var opts = q.o || q.options;
        rot(q, fnv((q.q || "") + "\u0000" + String(opts[q.a])));
      });
    });
  }
})();
