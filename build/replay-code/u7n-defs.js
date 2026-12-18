// u7n-defs.js — code goc trich NGUYEN VAN tu content-new.js (cay nhap).
// Nguon: L1479-1990. Muc dich: Dinh nghia u7n* (u7nNorm, u7nBuildWhy, u7nApplyWhy, 2 RegExp dung lam cong cu). Chi dinh nghia, khong thuc thi bien doi. Nap truoc M02a.
// KHONG sua tay file nay: sua bang cach trich lai tu file goc (build2/extract-replay-code.js).
// Logic bien doi giu lai trong script build (co version Git); file sinh ra (build2/out/) khong chua code nay.
function u7nNorm(s) {
  return String(s || "").toLowerCase()
    .replace(/[“”"''«»]/g, " ").replace(/[.,;:!?()\[\]{}<>\/\\|@#\$%\^&\*\+=~`_–—-]/g, " ")
    .replace(/\s+/g, " ").trim();
}
function u7nNormStrict(s) { return u7nNorm(s).replace(/\s+/g, ""); }
var u7nVI_DIACR = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/;
var u7nANSWER_LABELS = { "true": 1, "false": 1, "yes": 1, "no": 1, "not given": 1 };
function u7nIsVerbatim(span, text) {
  var n = u7nNorm(span), nt = u7nNorm(text || "");
  if (!n || n.length < 3) return false;
  if (nt.indexOf(n) >= 0) return true;
  return u7nNormStrict(text || "").indexOf(u7nNormStrict(span)) >= 0;
}
// Extract quoted spans: curly “...”, straight "...", single '...' (apostrophe-aware:
// allow ' followed by lowercase letter inside, e.g. o'clock, isn't).
function u7nExtractQuoted(s) {
  var out = [];
  var re = /“([^”]{3,})”|"([^"]{3,})"|'((?:[^']|'[a-zà-ỹ]){3,})'/g;
  var m;
  while ((m = re.exec(String(s || "")))) {
    var v = m[1] || m[2] || m[3];
    if (v !== undefined) out.push({ text: v, start: m.index, end: m.index + m[0].length, raw: m[0] });
  }
  return out;
}
var u7nSTOP = {};
("a an the is are was were do does did have has had be been being will would can could should may might must shall of in on at to for with by from as and or but not no it its this that these those there here what which who whom whose when where why how all any some more most other than then so very just about into over after before between through during under again further once you he she they him her us them your his our their am i me my we it is are was were been being have has had do does did will would shall should can could may might must ought need dare used to").split(" ").forEach(function (w) { u7nSTOP[w] = 1; });
function u7nContentWords(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9à-ỹ'’-]/g, " ").split(/\s+/)
    .filter(function (w) { return w.length >= 3 && !u7nSTOP[w]; });
}
function u7nSplitSentencesEN(text) {
  var t = String(text || "");
  var prot = [];
  t = t.replace(/\b(Mr|Mrs|Ms|Dr|St|vs|e\.g|i\.e|U\.S|a\.m|p\.m)\./g, function (m) { prot.push(m); return "\u0001" + (prot.length - 1) + "\u0001"; });
  var parts = t.split(/(?<=[.!?][”"']?)\s+|\n+/);
  return parts.map(function (p) { return p.replace(/\u0001(\d+)\u0001/g, function (m, i) { return prot[+i]; }).trim(); }).filter(function (p) { return p.length > 0; });
}
function u7nAnswerText(q) {
  var opts = q.opts || q.options || q.o || [];
  if (Array.isArray(opts) && typeof q.a === "number" && opts[q.a] !== undefined) return String(opts[q.a]);
  if (typeof q.answer === "string" && q.answer) return q.answer.split("|")[0];
  if (typeof q.a === "string") return q.a;
  return "";
}
function u7nIsLabelAns(q) {
  return u7nANSWER_LABELS[u7nNorm(u7nAnswerText(q))];
}
// SYS-1 fix v286-4b (Nhom 1): cau MATCH gan nhan ban do ("Map: A ... . Number N ...").
// Sinh lai truoc day chi tra chu cai ("A") + cach lam chung -> mat nhan
// "LETTER — Place" ma test v282 doi. Giu nguyen `ans` cho findEvidence /
// length-guard; chi gan nhan khi render dap an trong why.
function u7nMapAnswerLabel(q, ans) {
  if ((q.type || "") !== "MATCH") return ans;
  var qt = q.qtext || q.q || q.question || "";
  if (!/^Map: /.test(qt)) return ans;
  var a = String(ans || "").trim();
  if (!/^[A-H]$/.test(a)) return ans;
  var key = qt.slice(5).split(". Number ")[0];
  var parts = key.split(" · ");
  for (var i = 0; i < parts.length; i++) {
    var m = parts[i].match(/^([A-H]) (.+)$/);
    if (m && m[1] === a) return a + " — " + m[2].trim();
  }
  return ans;
}
function u7nRuleText(q, listen) {
  var t = q.type || "";
  if (t === "TFNG" || t === "TF" || t === "YNNG") {
    var opts = q.opts || q.options || q.o || [];
    var v = opts[q.a];
    if (v === "True" || v === "Yes") return listen ? "Cách làm: nghe kỹ rồi đối chiếu từng ý trong câu hỏi với những gì nghe được. Nghe đúng như vậy thì câu này đúng." : "Cách làm: đối chiếu từng ý trong câu hỏi với đoạn câu trong bài. Bài nói đúng như vậy thì câu này đúng.";
    if (v === "False" || v === "No") return listen ? "Cách làm: nghe kỹ rồi đối chiếu từng ý trong câu hỏi với những gì nghe được. Nghe ngược lại thì câu này sai." : "Cách làm: đối chiếu từng ý trong câu hỏi với đoạn câu trong bài. Bài nói ngược lại thì câu này sai.";
    return listen ? "Cách làm: nghe kỹ cả đoạn mà không thấy chỗ nào nói tới ý này thì đáp án là không có thông tin — đừng đoán đúng hay sai." : "Cách làm: đọc kỹ cả bài mà không thấy câu nào nói tới ý này thì đáp án là không có thông tin — đừng đoán đúng hay sai.";
  }
  if (t === "MC" || t === "SC") return listen ? "Cách làm: nghe kỹ câu hỏi rồi tìm chỗ trong đoạn nghe nói giống đáp án. Đáp án nghe quen nhưng đoạn nghe không nói thì không chọn." : "Cách làm: đọc kỹ câu hỏi rồi tìm đoạn câu trong bài nói giống đáp án. Đáp án nghe quen nhưng bài không nói thì không chọn.";
  if (t === "MATCH" && /^Map: /.test(q.qtext || q.q || q.question || "")) return listen ? "Cách làm: nghe kỹ mô tả vị trí rồi đối chiếu với khóa bản đồ trong đề để chọn đúng chữ cái." : "Cách làm: đọc kỹ mô tả vị trí rồi đối chiếu với khóa bản đồ trong đề để chọn đúng chữ cái.";
  return listen ? "Cách làm: tìm chỗ trong đoạn nghe nói tới ý này rồi điền đúng từ trong đoạn nghe, đừng điền từ mình đoán." : "Cách làm: tìm đoạn văn trong bài nói tới ý này rồi điền đúng từ trong bài, đừng điền từ mình đoán.";
}
function u7nStripTrailingPeriod(ev) {
  var e = String(ev || "").trim();
  if (e.charAt(e.length - 1) === ".") e = e.slice(0, -1).trim();
  return e;
}
// ---- whyOrig fixes (hand-specified, verified verbatim in caller) ----
var u7nHAND_WHYORIG_FIX = [
  // [pop, setIdx, qi, oldFrag, newFrag]
  ["enReading", 44, 2, "It has been a popular meeting place... since 2010", "It has been a popular meeting place for local people since 2010"],
  ["enReading", 175, 1, "a layer of charcoal removes bad smells and tastes", "a layer of charcoal, which removes bad smells and tastes"],
  ["enReading", 177, 2, "a generator turns the movement into electricity", "the generator turns the movement into electricity"],
  ["enReading", 178, 3, "members can keep each book for two weeks", "they can keep each book for two weeks"],
  ["enReading", 180, 3, "the North-South railway was finished in 1936", "The most important line was the North-South railway, which was finished in 1936"],
  ["enReading", 181, 1, "the prefrontal cortex is less active during dreams", "The prefrontal cortex, the part of the brain that controls logic, is less active during dreams"],
  ["enListeningPlus", 44, 4, "The card is free for students... I am a student, so my card is free.", "The card is free for students, and it costs 50000 dong a year for other people. I am a student, so my card is free."],
  ["enListeningPlus", 60, 4, "Different societies have responded differently... What is striking is that there is no global agreement...", "Different societies have responded differently. What is striking is that there is no global agreement, even though the consequences of a decision in one country could affect the whole human gene pool."],
];
var u7nSTALE_TAIL = / nên câu True\/False cũ là sai\.?/;
// Generic whyOrig cleanup: unquote Vietnamese / non-verbatim answer quotes.
// Returns {fixed, changed, notes[]}. `text` = passage/transcript for verbatim checks.
function u7nFixWhyOrig(q, text) {
  var s = q.whyOrig || q.why || "";
  var notes = [];
  if (!s) return { fixed: s, changed: false, notes: notes };
  // hand fixes
  for (var hi = 0; hi < u7nHAND_WHYORIG_FIX.length; hi++) {
    var hfx = u7nHAND_WHYORIG_FIX[hi];
    var oldF = hfx[3]; var newF = hfx[4];
    if (s.indexOf(oldF) >= 0) {
      s = s.split(oldF).join(newF);
      notes.push("hand-fix whyOrig quote: " + oldF.slice(0, 40) + "…");
    }
  }
  // stale tail
  if (u7nSTALE_TAIL.test(s)) { s = s.replace(u7nSTALE_TAIL, ""); notes.push("removed stale True/False tail"); }
  // unquote bad/vi spans (work from the end so indices stay valid)
  var spans = u7nExtractQuoted(s);
  var changed = notes.length > 0;
  for (var i = spans.length - 1; i >= 0; i--) {
    var sp = spans[i];
    var v = sp.text;
    if (u7nANSWER_LABELS[u7nNorm(v)]) continue; // answer label: fine as-is
    if (u7nVI_DIACR.test(v)) {
      s = s.slice(0, sp.start) + v + s.slice(sp.end);
      notes.push("unquoted Vietnamese span in whyOrig: " + v.slice(0, 40));
      changed = true;
    } else if (v.indexOf("...") >= 0 || v.indexOf("……") >= 0) {
      // elision quote that is not verbatim as a whole -> unquote (keep text)
      if (!u7nIsVerbatim(v, text)) {
        s = s.slice(0, sp.start) + v + s.slice(sp.end);
        notes.push("unquoted elision span in whyOrig: " + v.slice(0, 40));
        changed = true;
      }
    } else if (!u7nIsVerbatim(v, text) && text && text.length >= 50) {
      // English quote that is not verbatim in the passage: unquote it.
      // (Keeps the explanation wording; the new why will carry real evidence.)
      s = s.slice(0, sp.start) + v + s.slice(sp.end);
      notes.push("unquoted non-verbatim span in whyOrig: " + v.slice(0, 50));
      changed = true;
    }
  }
  return { fixed: s.replace(/\s+/g, " ").trim(), changed: changed, notes: notes };
}
// Clean a Vietnamese-only explanation out of whyOrig for the no-evidence fallback:
// strip "Đoạn N:", "Bài viết:", "Bài nghe:", "Trong bài:", "Ví dụ:", verdict arrows.
function u7nPlainExplanation(whyOrig) {
  var s = String(whyOrig || "");
  s = s.replace(/“|”|"/g, "").replace(/'/g, "");
  s = s.split("→")[0];
  s = s.replace(/^Đoạn\s*\d+\s*:\s*/i, "").replace(/^Bài viết\s*:\s*/i, "").replace(/^Bài nghe\s*:\s*/i, "")
    .replace(/^Trong bài\s*:\s*/i, "").replace(/^Ví dụ\s*:\s*/i, "").replace(/^Bài\s*:\s*/i, "");
  s = s.replace(/\s+/g, " ").trim().replace(/[.。]+$/, "");
  // drop a trailing "Vì vậy đáp án ... đúng" tail (u7nBuildWhy adds its own)
  s = s.replace(/Vì vậy đáp án.*$/i, "").replace(/đáp án .* đúng\.?$/i, "").trim().replace(/[.。]+$/, "");
  return s;
}
function u7nParaRef(q, whyOrigRaw) {
  var ans = u7nAnswerText(q);
  if (/^[A-D]$/.test(String(ans || "").trim())) return { kind: "letter", letter: String(ans).trim() };
  var m = String(ans || "").match(/paragraph\s+(\d+)/i);
  if (m) return { kind: "num", idx: parseInt(m[1], 10) - 1 };
  var s = (q.qtext || q.q || q.question || "") + " " + (whyOrigRaw || "");
  // (SYS-1 fix) Vietnamese "doan" + letter must require ":" or "." after
  // the letter: JS \b is ASCII-only, so "doan day" (a piece of wire)
  // falsely matched as paragraph "D" ("d" + "a" counts as a boundary).
  m = s.match(/paragraph\s+([A-D])\b/i) || s.match(/\u0111o\u1ea1n\s+([A-D])(?=\s*[:.])/i);
  if (m) return { kind: "letter", letter: m[1].toUpperCase() };
  m = s.match(/paragraph\s+(\d+)/i) || s.match(/\u0111o\u1ea1n\s+(\d+)/i);
  if (m) return { kind: "num", idx: parseInt(m[1], 10) - 1 };
  if (/last paragraph|final paragraph|\u0111o\u1ea1n cu\u1ed1i/i.test(s)) return { kind: "last" };
  return null;
}
var u7nNUM_WORDS = {1:"one",2:"two",3:"three",4:"four",5:"five",6:"six",7:"seven",8:"eight",9:"nine",10:"ten",11:"eleven",12:"twelve",13:"thirteen",14:"fourteen",15:"fifteen",16:"sixteen",17:"seventeen",18:"eighteen",19:"nineteen",20:"twenty",30:"thirty",40:"forty",50:"fifty",60:"sixty",70:"seventy",80:"eighty",90:"ninety",100:"one hundred"};
function u7nNumNorm(s) { return String(s || "").replace(/\b\d+\b/g, function (m) { return u7nNUM_WORDS[parseInt(m, 10)] || m; }); }
// Number groups in a normalised sentence: consecutive digit tokens joined,
// so "120 000" (from "120,000") matches the question's "120000".
function u7nNumGroups(sn) {
  var toks = String(sn || "").split(" ");
  var out = [];
  var cur = "";
  for (var ti = 0; ti < toks.length; ti++) {
    var t = toks[ti];
    if (/^\d+$/.test(t)) cur += t;
    else { if (cur) out.push(cur); cur = ""; }
  }
  if (cur) out.push(cur);
  return out;
}
// Morphological whole-word match: exact word, plural -s/-es, or the word
// plus a derivational suffix ("quiet"~"quietly", "kind"~"kindness",
// "prove"~"proved" via e-drop, "study"~"studied" via y->i). A plain
// substring test false-hits ("lan" inside "plan", "red" inside "already"),
// and exact-only matching loses real morphology, so both were wrong.
var u7nMORPH_SUFFIX = ["ly", "ness", "ing", "ed", "er", "est", "ment", "tion", "sion", "ful", "less", "able", "ible", "ous", "ive", "al"];
function u7nWordIn(sn, w) {
  if (!w) return false;
  var toks = sn.split(" ");
  for (var ti2 = 0; ti2 < toks.length; ti2++) {
    var t = toks[ti2];
    if (t === w) return true;
    if (t === w + "s" || t === w + "es") return true;
    if (w.length >= 4) {
      for (var si2 = 0; si2 < u7nMORPH_SUFFIX.length; si2++) {
        var suf = u7nMORPH_SUFFIX[si2];
        if (t === w + suf) return true;
        if (w.charAt(w.length - 1) === "e" && t === w.slice(0, -1) + suf) return true;
        if (w.charAt(w.length - 1) === "y" && t === w.slice(0, -1) + "i" + suf) return true;
      }
    }
  }
  return false;
}
// Runtime hand-evidence (frag-keyed; survives the port to content-new.js).
// Filled after the scorer fixes, for the residual relevance picks the
// scorer cannot reach from the question/whyOrig words alone.
var u7nHAND_EVIDENCE_RT = [
  // Relevance picks the scorer cannot reach from the question/whyOrig words
  // alone (verified verbatim in the passage/transcript; frag is unique
  // across all 1,772 EN questions). Each entry names the reason.
  // 57q1: letter-item pick tied on score; the intro sentence won by index.
  { frag: "experiments persuaded most researchers", ev: "James Gould, also from the United States, designed careful experiments in the 1970s which convinced most scientists that von Frisch was largely correct, although smell also plays a smaller part." },
  // 120q4: correct sentence ties with the topic sentence; "doors"~"door"
  // needs a plural->singular match the scorer does not do.
  { frag: "What does Mrs Lan leave", ev: "Mrs Lan shows it quietly, with soup at the door." },
  // 136q4: intro sentence ties with the final-step sentence.
  { frag: "At the end of the process, the clean water is", ev: "After that, it is safe to release the water into the river." },
  // 107q0: topic words ("diary", "keeping") outscore the answer word "tool".
  { frag: "What has changed about keeping a diary", ev: "The tool has changed, but the reason for writing has stayed the same." },
  // 107q4: "honesty"/"regularity" do not match "honest"/"regular" (noun~adj).
  { frag: "What do beginners need for diary writing", ev: "They only need to be honest and regular." },
  // 173q1: "museum"/"visitors" outscore the key word "free".
  { frag: "Which museum is free for all visitors", ev: "It is free of charge for all visitors, and it has objects from all over the world: Egyptian statues, Greek vases, and masks from Africa." },
  // 122q3: both river sentences tie; only the factory one states the contrast.
  { frag: "Why does the author mention the river", ev: "The factory that makes the bottle stands beside a river that local people say smells of chemicals." },
  // 78q1: False TFNG - the evidence contradicts ("red" vs "blue") so it
  // shares no content word with the statement.
  { frag: "new bicycle is blue", ev: "It is red, and it has a small bell." },
  // 80q1: False TFNG - the key is under the tree, not in the school bag;
  // the whyOrig paragraph reference points at the looking, not the finding.
  { frag: "Nam found the key in his school bag", ev: "The key is under the tree, near his football." },
  // 64q1: False TFNG - "open every day except Sunday" ties with the
  // opening-hours sentence; only the first states the Sunday exception.
  { frag: "The library is open on Sunday", ev: "It is open every day except Sunday." },
  // 79q0: the identity link spans two sentences ("elder brother" + name).
  { frag: "Who is Tuan?", ev: "Linh has an elder brother. His name is Tuan." },
  // 29q4: topic words ("birthday", "cake") outscore the answer word "daughter".
  { frag: "Who is the birthday cake for?", ev: "It is for my daughter." },
  // --- score 8-9 skim (v286 step 3): 10 more relevance picks ---
  // 68q2: answer is a compound (fish + herons + ducks); the pick covered
  // only the fish sentence. Two-sentence window.
  { frag: "the sign that the river was coming back to life", ev: "Water tests showed far less pollution, and small fish returned to the shallow parts of the river. Herons and ducks, absent for decades, began to nest along the banks again." },
  // 76q4: the pick was the paragraph topic sentence; the proof is the
  // online-orders + bicycle-delivery sentence inside paragraph E.
  { frag: "combine online selling with delivery by bicycle", ev: "Many now take orders online and deliver by bicycle to nearby homes, keeping the personal touch while matching the convenience of large retailers." },
  // 83q2: answer names two scorers (Minh and Tuan); the pick named one.
  { frag: "Who scored for class 6A?", ev: "In the second half, Minh scored a goal for class 6A. Then Tuan scored one more goal." },
  // 144q4: "Lan wants to make a cake for Mum" does not show Mum likes it;
  // Mum's own words do.
  { frag: "Mum likes the cake", ev: "This cake is very good!" },
  // 8q1: the pick was the name sentence; the reason is the work sentence.
  { frag: "not join the Monday class", ev: "I love Italian food, but I work on Mondays, so I cannot come then." },
  // 17q4: the pick was the opening-time question; the answer is the
  // closed-on-Sunday reply.
  { frag: "Is the post office open on Sunday?", ev: "No, I am afraid it is closed on Sunday." },
  // 22q2: the pick was the interviewer's question; the answer is the
  // candidate's reply.
  { frag: "deal with a difficult customer", ev: "I stay calm, listen carefully and try to solve the problem politely." },
  // 108q0: the pick was the generic help request; the need is "how to start".
  { frag: "What does the student need help with?", ev: "I do not know how to start." },
  // 138q0: the pick listed both shows; the choice is the 7:30 sentence.
  { frag: "Which show does the customer choose?", ev: "The 7:30 show, please." },
  // 141q1: the pick listed all three menus; the choice is the Menu B sentence.
  { frag: "Which menu does the customer choose?", ev: "I think Menu B is best for us." },
];
function u7nFindEvidence(q, whyOrigFixed, text) {
  if (!text || text.length < 50) return null;
  var sentences = u7nSplitSentencesEN(text);
  var sentNorm = sentences.map(function (s) { return u7nNumNorm(u7nNorm(s)); });
  var findSent = function (needleNorm) {
    for (var i = 0; i < sentences.length; i++) if (sentNorm[i].indexOf(needleNorm) >= 0) return { i: i, s: sentences[i] };
    return null;
  };
  // (1) verbatim quotes from whyOrig -> expand to containing sentence.
  // A quote spanning 2 sentences cannot match one sentence: fall back to
  // the first sentence inside the quote that hits verbatim.
  var u7spans = u7nExtractQuoted(whyOrigFixed);
  for (var spi = 0; spi < u7spans.length; spi++) {
    var sp = u7spans[spi];
    var v = sp.text.trim();
    if (v.length < 4 || u7nANSWER_LABELS[u7nNorm(v)]) continue;
    if (v.indexOf("...") >= 0 || v.indexOf("\u2026\u2026") >= 0) {
      var parts = v.split(/\.{3}|\u2026\u2026/).map(function (p) { return u7nNorm(p.trim()); }).filter(function (p) { return p.length >= 4; });
      if (!parts.length) continue;
      for (var i = 0; i < sentences.length; i++) {
        var pos = -1, ok = true;
        for (var pi = 0; pi < parts.length; pi++) { var p = parts[pi]; var j = sentNorm[i].indexOf(u7nNumNorm(p), pos + 1); if (j < 0) { ok = false; break; } pos = j; }
        if (ok) return { sentence: sentences[i], how: "elision-quote" };
      }
      continue;
    }
    if (u7nVI_DIACR.test(v)) continue;
    var hit = findSent(u7nNumNorm(u7nNorm(v)));
    if (hit) return { sentence: hit.s, how: "whyOrig-quote" };
    var vparts = u7nSplitSentencesEN(v);
    for (var vpi = 0; vpi < vparts.length; vpi++) {
      var part = vparts[vpi];
      if (part.trim().length < 4) continue;
      var h2 = findSent(u7nNumNorm(u7nNorm(part)));
      if (h2) return { sentence: h2.s, how: "whyOrig-quote/part" };
    }
  }
  // (0b) hand-specified evidence, runtime key (distinctive substring of the
  // question text; the runtime has no pop/setIdx/qi). A multi-sentence
  // window is accepted if it is a verbatim span of the whole text.
  for (var hei = 0; hei < u7nHAND_EVIDENCE_RT.length; hei++) {
    var he = u7nHAND_EVIDENCE_RT[hei];
    if (String(q.qtext || q.q || q.question || "").indexOf(he.frag) < 0) continue;
    var hh2 = findSent(u7nNumNorm(u7nNorm(he.ev)));
    if (hh2) return { sentence: hh2.s, how: "hand-evidence" };
    if (u7nNumNorm(u7nNorm(text)).indexOf(u7nNumNorm(u7nNorm(he.ev))) >= 0) return { sentence: he.ev, how: "hand-evidence" };
  }
  // (1b) unquoted English sentence embedded in whyOrig ("Hoa nói: They need
  // one more waiter.") -> use it verbatim if it occurs in the passage
  {
    var rest = String(whyOrigFixed || "");
    rest = rest.replace(/^\s*(\u0111o\u1ea1n|b\u00e0i vi\u1ebft|b\u00e0i nghe|trong b\u00e0i|h\u1ed9i tho\u1ea1i)\s*\d*\s*:\s*/i, "");
    rest = rest.replace(/^\s*[A-Z\u00c0-\u1ef8][a-z\u00e0-\u1ef9]*\s+n\u00f3i\s*:\s*/i, "");
    var rparts = u7nSplitSentencesEN(rest);
    for (var rpi = 0; rpi < rparts.length; rpi++) {
      var part = rparts[rpi];
      var p = part.trim();
      // cut a trailing Vietnamese gloss (", nen ...", ", vi ...") so the
      // English fragment before it can still match verbatim
      p = p.replace(/,\s*(n\u00ean|v\u00ec|do \u0111\u00f3|v\u1eady|cho n\u00ean)\s.*$/i, "").trim();
      if (p.length < 4 || u7nVI_DIACR.test(p)) continue;
      if (u7nContentWords(p).length < 2) continue;
      var hit = findSent(u7nNumNorm(u7nNorm(p)));
      if (hit) return { sentence: hit.s, how: "whyOrig-unquoted" };
    }
  }
  var ans = u7nAnswerText(q);
  var ansNorm = u7nNumNorm(u7nNorm(ans));
  // (2) answer verbatim in passage (digit<->word forms unified, e.g. 10~ten)
  if (ans && !u7nIsLabelAns(q)) {
    if (ansNorm.length >= 3) {
      var hit = findSent(ansNorm);
      if (hit) return { sentence: hit.s, how: "answer-verbatim" };
    }
    // short proper-noun answer ("An"): whole-word match only
    if (ansNorm.length >= 2 && /^[A-Z]/.test(String(ans).trim())) {
      var re = new RegExp("\\b" + ansNorm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b");
      for (var i = 0; i < sentences.length; i++) if (re.test(sentNorm[i])) return { sentence: sentences[i], how: "answer-verbatim/short" };
    }
  }
  // (3) keyword overlap: stem + whyOrig English words + answer words.
  // If the stem/answer names a paragraph (MH/SC: "paragraph A/2", "last
  // paragraph", or a single-letter answer), restrict to that paragraph and
  // score mainly on ANSWER words (headings/summaries carry the content).
  var stemWords = u7nContentWords(q.qtext || q.q || q.question || "");
  var origWords = u7nContentWords(whyOrigFixed);
  var ansWords = u7nContentWords(ans);
  var bag = {};
  for (var wi = 0; wi < stemWords.length; wi++) { var w = stemWords[wi]; bag[w] = (bag[w] || 0) + 3; }
  for (var wi2 = 0; wi2 < origWords.length; wi2++) { var w = origWords[wi2]; bag[w] = (bag[w] || 0) + 1; }
  for (var wi3 = 0; wi3 < ansWords.length; wi3++) { var w = ansWords[wi3]; bag[w] = (bag[w] || 0) + 2; }
  var words = Object.keys(bag);
  var nums = String(((q.qtext || q.q || q.question) || "") + " " + ans).match(/\b\d[\d,\.]*\b/g) || [];
  var numWords = nums.map(function (n) { return u7nNUM_WORDS[parseInt(n.replace(",", ""), 10)]; }).filter(Boolean);
  var pool = sentences.map(function (s, i) { return { i: i, s: s, sn: sentNorm[i] }; });
  var ref = u7nParaRef(q, q.whyOrig || whyOrigFixed);
  var paraFirst = null;
  if (ref) {
    var blocks = String(text || "").split(/\n\s*\n/).map(function (b) { return b.trim(); }).filter(function (b) { return b.length > 0; });
    var bi = -1;
    if (ref.kind === "letter") {
      bi = -1;
      for (var biL = 0; biL < blocks.length; biL++) { if (new RegExp("^" + ref.letter + "[.\\s]").test(blocks[biL])) { bi = biL; break; } }
      // item letters (A./B./C.) usually sit INLINE inside one paragraph,
      // not at a paragraph start: restrict to the block containing the
      // item marker; no such block -> the letter-th block (paragraphs
      // labelled A/B/C/D in order), which the para-first fallback needs.
      if (bi < 0) { bi = -1;
      for (var biM = 0; biM < blocks.length; biM++) { if (blocks[biM].indexOf(ref.letter + ". ") === 0 || blocks[biM].indexOf(" " + ref.letter + ". ") >= 0) { bi = biM; break; } } }
      if (bi < 0) bi = "ABCD".indexOf(ref.letter);
    } else if (ref.kind === "num") {
      bi = -1;
      for (var biN = 0; biN < blocks.length; biN++) { if (new RegExp("^" + (ref.idx + 1) + "[.\\s]").test(blocks[biN])) { bi = biN; break; } }
      if (bi < 0) bi = ref.idx;
    } else if (ref.kind === "last") bi = blocks.length - 1;
    if (bi >= 0 && bi < blocks.length) {
      var blockSents = u7nSplitSentencesEN(blocks[bi]);
      if (blockSents.length) {
        paraFirst = blockSents[0];
        pool = blockSents.map(function (s) { return { i: sentences.indexOf(s), s: s, sn: u7nNumNorm(u7nNorm(s)) }; });
      }
    }
  }
  // Try candidates in score order: the top scorer may be a speaker label
  // or otherwise fail acceptance while a lower scorer is the real evidence.
  var cands = [];
  for (var ci = 0; ci < pool.length; ci++) {
    var cand = pool[ci];
    var sn = cand.sn;
    var score = 0, matched = 0, strong = 0, ansMatched = 0, longHit = false;
    for (var wi4 = 0; wi4 < words.length; wi4++) {
      var w = words[wi4];
      if (u7nWordIn(sn, w)) {
        matched++;
        score += bag[w];
        if (w.length >= 7) strong++;
        if (w.length >= 5) longHit = true;
        if (ansWords.indexOf(w) >= 0) ansMatched++;
      }
    }
    var numHit = false;
    var sng = u7nNumGroups(sn);
    for (var n of nums) if (sng.indexOf(n.replace(/,/g, "")) >= 0) { score += 6; strong++; longHit = true; numHit = true; }
    for (var nw of numWords) if (u7nWordIn(sn, nw)) { score += 6; strong++; longHit = true; }
    var stemHit = stemWords.some(function (w) { return u7nWordIn(sn, w); });
    if (numHit) matched++;
    if ((stemHit || ansMatched >= 2 || numHit) && score > 0) {
      cands.push({ i: cand.i, s: cand.s, score, matched, strong, ansMatched, longHit, stemHit });
    }
  }
  cands.sort(function (a, b) { return b.score - a.score || a.i - b.i; });
  for (var bi2 = 0; bi2 < cands.length; bi2++) {
    var best = cands[bi2];
    var okGeneral = (best.matched >= 2 && best.score >= 6) || (best.matched >= 2 && best.strong >= 1 && best.score >= 4) ||
      (best.ansMatched >= 2 && best.score >= 4) || (best.matched >= 1 && best.stemHit && best.score >= 3 && best.longHit) || best.score >= 10;
    var okPara = ref && (best.ansMatched >= 2 || (best.matched >= 2 && best.score >= 4) || (best.score >= 3 && best.longHit));
    if (okGeneral || okPara) {
      return { sentence: best.s, how: "keyword:" + best.matched + "w/score" + best.score + (ref ? "/para" : "") };
    }
  }
  // para fallback: first sentence of the named paragraph is honest
  // verbatim evidence for a "which paragraph" question
  if (ref && paraFirst) return { sentence: paraFirst, how: "para-first" };
  return null;
}
function u7nBuildWhy(q, text, listen) {
  var src = q.whyOrig || q.why || "";
  if (!src) return null;
  var fx = u7nFixWhyOrig(q, text);
  var whyOrig = fx.fixed;
  var ans = u7nAnswerText(q);
  var rule = u7nRuleText(q, listen);
  var t = q.type || "";
  var opts = q.opts || q.options || q.o || [];
  var v = opts[q.a];
  // Not Given: generic template, no evidence quote (only the label quote -> lint labelOnly)
  if ((t === "TFNG" || t === "TF" || t === "YNNG") && v === "Not Given") {
    var why = listen
      ? "Ví dụ: nghe kỹ cả đoạn cũng không thấy chỗ nào nói tới ý này. Vì vậy đáp án “Not Given” đúng. " + rule
      : "Ví dụ: đọc kỹ cả bài cũng không thấy câu nào nói tới ý này. Vì vậy đáp án “Not Given” đúng. " + rule;
    return { whyOrig: whyOrig, why: why, evidence: null, how: "notgiven", notes: fx.notes };
  }
  var ev = u7nFindEvidence(q, whyOrig, text);
  var evText = ev ? u7nStripTrailingPeriod(ev.sentence) : "";
  // length guard: if the answer is a non-label paraphrase (not verbatim), the
  // evidence quote must be LONGER than the answer quote (lint checks longest).
  // Extend the window with adjacent sentences (forward first, then backward),
  // max 4 sentences: still one continuous substring, so still verbatim.
  if (ev && ans && !u7nIsLabelAns(q) && !u7nIsVerbatim(ans, text)) {
    var sentences = u7nSplitSentencesEN(text);
    var idx = -1;
    for (var ii = 0; ii < sentences.length; ii++) { if (u7nNorm(sentences[ii]) === u7nNorm(ev.sentence)) { idx = ii; break; } }
    if (idx >= 0) {
      var lo = idx, hi = idx;
      while (u7nNorm(evText).length <= u7nNorm(ans).length && (hi - lo + 1) < 4) {
        if (hi + 1 < sentences.length) hi++;
        else if (lo - 1 >= 0) lo--;
        else break;
        evText = u7nStripTrailingPeriod(sentences.slice(lo, hi + 1).join(" "));
      }
    }
  }
  // sanitize: an evidence sentence may itself contain double quotes
  // ("How are you?"); inner doubles would cut the outer quote short in the
  // lint extractor, so render inner quotes as single quotes (words unchanged).
  var qsan = function (s) { return String(s).replace(/["\u201c\u201d]/g, "'"); };
  var ansQ = qsan(u7nMapAnswerLabel(q, ans));
  var why;
  if (evText) {
    var lead = listen ? "trong đoạn nghe có câu “" + qsan(evText) + "”." : "trong bài có câu “" + qsan(evText) + "”.";
    why = "Ví dụ: " + lead + " Vì vậy đáp án “" + ansQ + "” đúng. " + rule;
    return { whyOrig: whyOrig, why: why, evidence: evText, how: ev.how, notes: fx.notes };
  }
  // (c) no verbatim found: plain explanation WITHOUT quotes.
  var plain = u7nPlainExplanation(whyOrig);
  if (!plain) return null;
  why = "Ví dụ: " + plain + ". Vì vậy đáp án “" + ansQ + "” đúng. " + rule;
  return { whyOrig: whyOrig, why: why, evidence: null, how: "plain-noquote", notes: fx.notes.concat(["no verbatim evidence found"]) };
}
// L2 flag (same logic as lint/run_lint13.js)

// Ap dung logic moi cho 1 cau: tra ve false neu khong co why goc (bo qua).
function u7nApplyWhy(q, text, listen) {
  if (!q || q.whyU7) return false;
  var r = u7nBuildWhy(q, text, listen);
  if (!r) return false;
  q.whyOrig = r.whyOrig;
  q.why = r.why;
  q.whyU7 = true;
  return true;
}

// Kho cũ nằm trong content.js (không sửa file đó). content-new.js nạp sau
// content.js nen viet lai why tai day, truoc khi bat ky man nao ve ra.
// Cach viet lai (khong bia du kien moi): moi why moi lay dung bang chung
// của chính câu đó (đoạn trích trong why cũ) + đáp án đúng của chính câu
// đó + quy tắc theo dạng câu, theo chuẩn: ví dụ trước, quy tắc sau,
// tiếng Việt đơn giản, không mũi tên, không thuật ngữ khó.
