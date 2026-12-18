// m36.js — code goc trich NGUYEN VAN tu content-new.js (cay nhap).
// Nguon: L204079-204190. Muc dich: #36: bien doi giu tien trinh tcDone/tpDone (TC_STAGES/TP_STAGES).
// KHONG sua tay file nay: sua bang cach trich lai tu file goc (build2/extract-replay-code.js).
// Logic bien doi giu lai trong script build (co version Git); file sinh ra (build2/out/) khong chua code nay.
(function () {
  function interleaveStage450(st) {
    // SUA 02/12 v273: 298 -> 301 (chặng 450 thêm w14,w15,w24).
    // SUA 04/12 v280: 301 -> 304 (chặng 450 thêm v378,v379,v380 — 3 bộ số đếm TOEIC).
    if (!st || !st.steps || st.steps.length !== 304) return;
    var ids = st.steps;
    var HEAD = ["p0", "p4", "p5"];
    var TAIL = ["r126", "r62", "s8", "o32", "c0", "m450"];
    var i;
    for (i = 0; i < HEAD.length; i++) if (ids[i] !== HEAD[i]) return;
    for (i = 0; i < TAIL.length; i++) if (ids[ids.length - TAIL.length + i] !== TAIL[i]) return;
    var seen = {};
    for (i = 0; i < ids.length; i++) { if (seen[ids[i]]) return; seen[ids[i]] = 1; }
    var body = ids.slice(HEAD.length, ids.length - TAIL.length);
    var pools = {};
    body.forEach(function (id) { var p = id.charAt(0); (pools[p] = pools[p] || []).push(id); });
    var vocab = pools.v || [];
    var ORDER = ["g", "s", "o", "w", "p", "l", "r"]; // SUA 02/12 v273: "o" truoc "w" (v267 TRIAGE-A: nhap vai truoc viet). V273 pool viet=8 = pool nhap vai=8 nen hoa deficit, ORDER cu dat "w" truoc "o" lam viet ra truoc nhap vai o chang 450 (w=18, o=30); doi thu tu hoa de khoi phuc o truoc w. Cac vi tri dau khac khong doi (g/l/r/s/p).
    var kinds = ORDER.filter(function (k) { return pools[k] && pools[k].length; });
    if (!vocab.length || !kinds.length) return;
    var idx = {}, placed = {}, totalSkills = 0;
    kinds.forEach(function (k) { idx[k] = 0; placed[k] = 0; totalSkills += pools[k].length; });
    var queue = [];
    for (var qi = 0; qi < totalSkills; qi++) {
      var best = null, bestDef = -1e9;
      kinds.forEach(function (k) {
        if (idx[k] >= pools[k].length) return;
        var def = qi * pools[k].length / totalSkills - placed[k];
        if (def > bestDef + 1e-9) { best = k; bestDef = def; }
      });
      if (!best) return;
      queue.push(pools[best][idx[best]++]); placed[best]++;
    }
    var S = queue.length, V = vocab.length, vi = 0, mixed = [];
    if (S < 2) return;
    var first = Math.min(3, V);
    for (var fj = 0; fj < first; fj++) mixed.push(vocab[vi++]);
    mixed.push(queue[0]);
    var Vr = V - vi, Sr = S - 1;
    var base = Math.floor(Vr / Sr), rem = Vr % Sr;
    for (var q = 1; q < S; q++) {
      var take = base + (q - 1 < rem ? 1 : 0);
      for (var tj = 0; tj < take; tj++) mixed.push(vocab[vi++]);
      mixed.push(queue[q]);
    }
    while (vi < V) mixed.push(vocab[vi++]);
    if (mixed.length !== body.length) return;
    st.steps = HEAD.concat(mixed).concat(TAIL);
  }
  function interleaveStage(st) {
    if (st && st.score === 450) { interleaveStage450(st); return; }
    if (!st || !st.steps || !st.steps.length) return;
    var ids = st.steps;
    var tailN = 0;
    while (tailN < ids.length && "ckm".indexOf(ids[ids.length - 1 - tailN].charAt(0)) >= 0) tailN++;
    if (!tailN) return;
    var tail = ids.slice(ids.length - tailN);
    var body = ids.slice(0, ids.length - tailN);
    if (body.some(function (id) { return "ckm".indexOf(id.charAt(0)) >= 0; })) return;
    if (body.some(function (id) { return id.charAt(0) === "h"; })) return;
    var vocab = body.filter(function (id) { return id.charAt(0) === "v"; });
    var SKILL_ORDER = ["g", "l", "r", "w"];
    var groups = {};
    var ok = true;
    body.forEach(function (id) {
      var p = id.charAt(0);
      if (p === "v") return;
      if (SKILL_ORDER.indexOf(p) < 0) { ok = false; return; }
      (groups[p] = groups[p] || []).push(id);
    });
    if (!ok || !vocab.length) return;
    var kinds = SKILL_ORDER.filter(function (k) { return groups[k] && groups[k].length; });
    if (!kinds.length) return;
    var queue = [], idx = {}, placed = {};
    kinds.forEach(function (k) { idx[k] = 0; placed[k] = 0; });
    var totalSkills = 0;
    kinds.forEach(function (k) { totalSkills += groups[k].length; });
    for (var qi = 0; qi < totalSkills; qi++) {
      var best = null, bestDef = -1e9;
      kinds.forEach(function (k) {
        if (idx[k] >= groups[k].length) return;
        var def = qi * groups[k].length / totalSkills - placed[k];
        if (def > bestDef + 1e-9) { best = k; bestDef = def; }
      });
      queue.push(groups[best][idx[best]++]); placed[best]++;
    }
    var S = queue.length, V = vocab.length, vi = 0, mixed = [];
    if (S >= 2) {
      var first = Math.min(3, V);
      for (var fj = 0; fj < first; fj++) mixed.push(vocab[vi++]);
      mixed.push(queue[0]);
      var Vr = V - vi, Sr = S - 1;
      var base = Math.floor(Vr / Sr), rem = Vr % Sr;
      for (var q = 1; q < S; q++) {
        var take = base + (q - 1 < rem ? 1 : 0);
        for (var tj = 0; tj < take; tj++) mixed.push(vocab[vi++]);
        mixed.push(queue[q]);
      }
    } else {
      var base0 = Math.floor(V / S), rem0 = V % S;
      queue.forEach(function (sk, q0) {
        var take0 = base0 + (q0 < rem0 ? 1 : 0);
        for (var t0 = 0; t0 < take0; t0++) mixed.push(vocab[vi++]);
        mixed.push(sk);
      });
    }
    while (vi < V) mixed.push(vocab[vi++]);
    st.steps = mixed.concat(tail);
  }
  (typeof TC_STAGES !== "undefined" ? TC_STAGES : []).forEach(interleaveStage);
  (typeof TP_STAGES !== "undefined" ? TP_STAGES : []).forEach(interleaveStage);
})();
