// m66.js — code goc trich NGUYEN VAN tu content-new.js (cay nhap).
// Nguon: L216462-216892. Muc dich: #66 TC_OPT4: sinh dap an thu 4 cho 429 muc TC (SAU rotList) + ghi __TC_OPT4_LIST/__TC_OPT4_STATS.
// KHONG sua tay file nay: sua bang cach trich lai tu file goc (build2/extract-replay-code.js).
// Logic bien doi giu lai trong script build (co version Git); file sinh ra (build2/out/) khong chua code nay.
(function () {
  var PREPS = ["from", "to", "at", "in", "on", "by", "for", "with", "about", "after", "before", "during", "without", "against", "among", "between", "through", "over", "under", "of", "into", "out of", "off", "up", "out", "down", "away", "along", "across", "behind", "below", "beside", "near", "past", "round", "since", "until", "per", "via", "despite", "except", "onto", "upon"];
  var DAYS = ["thứ Hai", "thứ Ba", "thứ Tư", "thứ Năm", "thứ Sáu", "thứ Bảy", "Chủ nhật"];
  var ACTIONS = ["Đang đọc báo cáo.", "Đang uống cà phê.", "Đang viết email.", "Đang sắp xếp tài liệu.", "Đang trò chuyện với khách hàng.", "Đang chuẩn bị bài thuyết trình.", "Đang kiểm tra email.", "Đang photocopy tài liệu."];
  var DOINGS = ["Hủy cuộc họp.", "Gửi email nhắc nhở.", "Chuẩn bị tài liệu.", "Gọi điện cho khách hàng.", "Đặt vé máy bay.", "In báo cáo.", "Gửi biên bản họp.", "Đặt phòng họp."];
  var PLACES = ["Phòng 1.", "Phòng 4.", "Tầng 2.", "Tầng 3.", "Sảnh chính.", "Quán cà phê tầng trệt.", "Văn phòng chi nhánh.", "Phòng họp nhỏ."];
  var PEOPLE = ["Quản lý dự án.", "Trợ lý của giám đốc.", "Nhân viên lễ tân.", "Khách hàng mới.", "Đồng nghiệp phòng kế toán."];
  var REASONS = ["Vì hết hàng.", "Vì lịch đã kín.", "Vì trời mưa.", "Vì muốn tiết kiệm chi phí.", "Vì khách yêu cầu."];
  var THINGS = ["Máy in mới.", "Bàn làm việc mới.", "Hệ thống điều hòa mới.", "Máy chiếu mới.", "Tủ tài liệu mới."];
  var USES = ["Cầu thang bộ.", "Thang máy tòa nhà C.", "Thang cuốn.", "Lối đi bộ."];
  var DURATIONS = ["Một ngày.", "Hai ngày.", "Ba ngày.", "Bốn ngày.", "Một tuần.", "Hai tuần.", "Một tháng."];
  var CHANNELS = ["Qua điện thoại.", "Qua email.", "Qua thư giấy.", "Qua tin nhắn.", "Trực tiếp tại văn phòng."];
  var FOODS = ["Cơm.", "Phở.", "Salad.", "Canh.", "Bánh mì.", "Mì xào.", "Cơm gà.", "Bánh ngọt."];
  var EN_VERBS = ["review", "cancel", "delay", "confirm", "prepare", "send", "receive", "check", "update", "approve"];
  var EN_MODAL_PHRASES = ["should send", "should receive", "should cancel", "should delay", "should confirm", "should prepare", "should check", "should update", "should review", "should approve"];
  var CONJ2 = ["Because of", "Although", "However", "Therefore", "In addition", "Despite", "Unless", "While", "Moreover", "Nevertheless"];
  var EMAIL_DOMAINS = ["brightstar.com", "greenproject.com", "sunrise.com", "techhub.com", "globalmail.com", "brightstar.vn"];
  var GENERIC_VI = ["Không có thông tin này trong bài.", "Bài không đề cập điều này.", "Cần hỏi thêm người phụ trách."];
  var GENERIC_EN = ["Not mentioned in the text.", "The text does not give this information.", "Not stated in the passage."];
  var VI_FIRST = ["qua", "vì", "trong", "người", "của", "là", "đang", "tại", "vào", "khi", "nên", "cần", "đã", "sẽ", "một", "các", "những", "này", "đó", "hãy", "để", "với", "theo", "sau", "trước", "giờ", "ngày", "tháng", "năm", "phòng", "công", "việc", "khách", "hàng", "báo", "cáo", "cuộc", "họp", "canh", "cơm", "phở", "bánh", "món", "chiếc", "tấm", "đồ", "máy", "cửa", "nhà", "đường", "tháng", "tuần", "sáng", "chiều", "tối", "đêm", "bằng", "hiện", "chuẩn", "giao", "gửi", "đặt", "in", "thu"];
  var AUX_WORDS = ["can", "could", "may", "might", "must", "shall", "should", "will", "would", "is", "are", "was", "were", "be", "been", "being", "has", "have", "had", "do", "does", "did", "am"];
  var BE_WORDS = ["is", "are", "was", "were", "be", "been", "being", "am"];
  var BE_POOL = ["was", "were", "am", "been", "being"];
  var PRON_WORDS = ["who", "whom", "whose", "which", "what", "that"];
  var PRON_POOL = ["that", "whom", "whose", "who", "which", "what"];
  var CONJ_WORDS = ["if", "but", "unless", "although", "because", "while", "when", "though", "since", "as"];
  var EN_POOL_ADV = ["quickly", "carefully", "usually", "already", "recently", "finally", "together", "directly", "completely"];
  var EN_POOL_ADJ = ["different", "available", "important"];
  var AUX_POOL = ["should", "could", "may", "might", "must", "can", "would", "have to", "need to", "was", "were", "been", "being", "am", "has", "had"];
  var CONJ_POOL = ["although", "because", "while", "when", "if", "but", "unless"];
  var DOUBLES = ["submit", "admit", "commit", "permit", "transmit", "omit", "refer", "prefer", "occur", "begin", "forget", "regret", "control", "travel", "cancel", "label", "equip", "expel", "compel", "propel", "rebel", "enrol"];
  var SWAP = [["mới", "cũ"], ["lớn", "nhỏ"], ["sáng", "chiều"], ["chiều", "sáng"], ["nhanh", "chậm"], ["cao", "thấp"], ["đầu tuần", "cuối tuần"], ["trong tuần", "cuối tuần"], ["trước", "sau"], ["trên", "dưới"], ["trong", "ngoài"], ["mở", "đóng"], ["sớm", "muộn"], ["nhiều", "ít"], ["rẻ", "đắt"], ["gần", "xa"], ["dễ", "khó"], ["tăng", "giảm"], ["lên", "xuống"], ["vào", "ra"], ["bắt đầu", "kết thúc"], ["thêm", "bớt"], ["đúng", "sai"], ["đi", "đến"]];
  var STATS = { total: 0, byRule: {}, failures: [] };
  var GEN = [];
  function norm(s) { return String(s).toLowerCase().replace(/^\s*(a|an|the)\s+/i, "").replace(/[.,!?;:()"]/g, "").replace(/\s+/g, " ").trim(); }
  function present(opts, cand) { var n = norm(cand); return opts.some(function (o) { return norm(o) === n; }); }
  function ok(opts, correct, cand) {
    if (!cand || cand.length === 0) return false;
    // v285: loai ung vien co tu lap lien nhau ("ra ra") - thuong do swap/tweak sinh ra.
    var toks = String(cand).split(/\s+/).map(function (t) { return t.replace(/^[.,!?;:()\x22\x27]+|[.,!?;:()\x22\x27]+$/g, "").toLowerCase(); });
    for (var di = 1; di < toks.length; di++) { if (toks[di] && toks[di] === toks[di - 1]) return false; }
    return norm(cand) !== norm(correct) && !present(opts, cand);
  }
  function commonPrefix(a, b) { var n = 0; while (n < a.length && n < b.length && a[n] === b[n]) n++; return a.slice(0, n); }
  var MODALS = ["can", "could", "may", "might", "must", "shall", "should", "will", "would", "is", "are", "was", "were", "be", "been", "being", "has", "have", "had", "do", "does", "did", "who", "whom", "whose", "what", "which", "when", "where", "why", "how", "this", "that", "these", "those", "it", "he", "she", "they", "we", "you", "i",
    "any", "some", "every", "each", "all", "both", "either", "neither", "one", "anyone", "someone", "everyone", "anybody", "somebody", "everybody", "nothing", "something", "everything", "anything", "anywhere", "somewhere", "nowhere", "everywhere", "only", "once", "twice", "off", "out", "up", "down", "in", "on", "at", "by", "for", "with", "from", "to", "of", "as", "than", "then", "so", "very", "just", "even", "also", "too", "quite", "rather", "really", "almost", "already", "always", "never", "often", "sometimes", "usually", "today", "tomorrow", "yesterday", "now", "here", "there", "if", "but", "unless", "although", "because", "while", "despite", "except"];
  var IRREGULAR = ["grow", "write", "tell", "get", "take", "give", "see", "go", "come", "do", "make", "know", "speak", "choose", "break", "forget", "begin", "drink", "swim", "sing", "ring", "rise", "drive", "ride", "run", "win", "wear", "tear", "bear", "find", "bind", "grind", "think", "bring", "buy", "catch", "teach", "seek", "sell", "send", "spend", "lend", "build", "mean", "leave", "feel", "keep", "sleep", "sweep", "weep", "deal", "dream", "learn", "burn", "smell", "spell", "spill", "spoil", "lay", "pay", "say", "cut", "put", "hit", "set", "let", "bet", "cost", "shut", "read", "stand", "hold", "meet"];
  function isIrregular(stem) { return IRREGULAR.some(function (w) { return stem === w || stem.slice(-w.length) === w; }); }
  // "biến hình" chỉ tính TƯƠNG ĐỐI với họ từ: vd "bringing" là biến hình vì "bring" có trong họ,
  // còn "bring" không phải biến hình (bỏ "ing" chỉ còn "br"); "strengthen" không phải biến hình
  // (bỏ "en" còn "strength" nhưng "strengthen" là động từ gốc, không phải quá khứ/phân từ).
  function isInflected(w, singles) {
    function has(x) { return singles.indexOf(x) >= 0; }
    // bỏ 1 phụ âm gấp đôi ở cuối (vd "submitt" -> "submit", "writt" -> "writ")
    function undbl(x) { return /([^aeiou])\1$/.test(x) ? x.slice(0, -1) : x; }
    if (/ing$/.test(w) && w.length >= 6) { var s = w.slice(0, -3); if (has(s) || has(s + "e") || has(undbl(s)) || has(undbl(s) + "e")) return true; }
    if (/ed$/.test(w) && w.length >= 5) { var e = w.slice(0, -2); if (has(e) || has(e + "e") || has(undbl(e)) || has(undbl(e) + "e")) return true; if (w.slice(-3) === "ied" && has(w.slice(0, -3) + "y")) return true; }
    if (/en$/.test(w) && w.length >= 5) { var n2 = undbl(w.slice(0, -2)); if (has(w.slice(0, -1)) || has(n2) || has(n2 + "e")) return true; }
    if (/s$/.test(w) && !/ss$/.test(w) && w.length > 3) { if (has(w.slice(0, -1)) || has(w.slice(0, -2))) return true; }
    return false;
  }
  function wordForm(opts, correct) {
    var singles = opts.filter(function (o) { return String(o).trim().split(/\s+/).length === 1; }).map(function (o) { return String(o).trim().toLowerCase(); });
    if (singles.length < 2) return null;
    // thân = lựa chọn 1 từ NGẮN NHẤT trong các dạng CHƯA BIẾN HÌNH (tránh lấy "affected"/"knew" làm thân);
    // hòa thì ưu tiên từ là tiền tố của lựa chọn khác (vd "know" là tiền tố của "knowing", "take" của "taking").
    var base = singles.filter(function (w) { return !isInflected(w, singles); });
    var pool = base.length ? base : singles;
    var stem = pool.slice().sort(function (a, b) {
      var pa = singles.filter(function (w) { return w !== a && w.indexOf(a) === 0; }).length;
      var pb = singles.filter(function (w) { return w !== b && w.indexOf(b) === 0; }).length;
      return pb - pa || a.length - b.length || (a < b ? -1 : 1);
    })[0];
    if (stem.length < 3 || MODALS.indexOf(stem) >= 0) return null;
    // thân phải cùng họ với ít nhất 1 lựa chọn khác: tiền tố chung với thân hoặc thân-bỏ-e
    // (vd take/taking chia "tak", locate/location chia "locat") ≥ min(4, độ dài thân-bỏ-e)
    // và ≥ độ dài thân-bỏ-e - 3
    var shared = singles.filter(function (w) {
      var cp = Math.max(commonPrefix(w, stem).length, commonPrefix(w, dropE(stem)).length);
      return w !== stem && cp >= Math.min(4, dropE(stem).length) && cp >= dropE(stem).length - 3;
    }).length;
    if (shared < 1) return null;
    var hasSuf = function (re) { return opts.some(function (o) { var t = String(o).trim().toLowerCase(); return t !== stem && re.test(t); }); };
    var verbEv = hasSuf(/ing$/) || hasSuf(/ed$/);
    // họ động từ: có bằng chứng -ing/-ed/-en trong lựa chọn KHÁC, hoặc chính đáp án đúng
    // mang dạng động từ (không phải danh/tính từ: -tion/-ness/-able/-ent/-er/-ly...)
    // — vd [arrive, arrives, arrival] đáp án "arrive" cho phép sinh "arriving"/"arrived";
    // [product, products, produce] đáp án "products" (số nhiều) thì KHÔNG, tránh "producting".
    var verbLike = (function () {
      var c = String(correct).trim().toLowerCase();
      if (c.split(/\s+/).length !== 1 || MODALS.indexOf(c) >= 0) return false;
      if (/(tion|sion|ness|ment|ity|ence|ance|ant|ent|able|ible|ful|less|ous|ive|al|ic|er|est|ly|or|ise|ize|th|ty)$/.test(c)) return false;
      // họ có dạng -cy (accuracy) là họ tính từ, không phải họ động từ
      if (hasSuf(/cy$/)) return false;
      // đáp án đúng phải cùng thân (vd "accurate" không bắt đầu bằng "accuracy" -> không phải động từ)
      if (c.indexOf(stem) !== 0 && c.indexOf(dropE(stem)) !== 0) return false;
      if ((c === stem + "s" || c === stem + "es") && !hasSuf(/ing$/) && !hasSuf(/ed$/) && !hasSuf(/en$/)) return false;
      return true;
    })();
    var verbFam = verbEv || verbLike;
    // gốc động từ để sinh -ing/-ed: thân (khi họ có bằng chứng động từ), thành viên tận cùng -en
    // (strengthen -> strengthening), hoặc chính đáp án đúng khi nó là động từ chưa biến hình.
    // Họ so sánh (er/est) thì không sinh -ing (tránh "stronging").
    var verbBases = [];
    if (verbFam && !(hasSuf(/er$/) && hasSuf(/est$/))) {
      if (verbEv) verbBases.push(stem);
      singles.forEach(function (w) { if (/en$/.test(w) && w.length > 4 && w !== stem && !isInflected(w, singles) && verbBases.indexOf(w) < 0) verbBases.push(w); });
      var cc = String(correct).trim().toLowerCase();
      if (verbLike && cc.split(/\s+/).length === 1 && !isInflected(cc, singles) && verbBases.indexOf(cc) < 0) verbBases.push(cc);
    }
    var cands = [];
    function add(c) { if (c && c.length > 2) cands.push(c); }
    function doubled(s) {
      if (DOUBLES.indexOf(s) >= 0) return s + s.slice(-1);
      if (s.length <= 4 && /[^aeiou][aeiou][bcdfghjklmnpqrstvz]$/.test(s) && !/[wxy]$/.test(s)) return s + s.slice(-1);
      return s;
    }
    function dropE(s) { return s.slice(-1) === "e" ? s.slice(0, -1) : s; }
    // -ing / -ed: chỉ sinh từ gốc động từ; động từ bất quy tắc không sinh -ed
    verbBases.forEach(function (vb) {
      var d = doubled(vb);
      add(dropE(d) + "ing");
      if (!isIrregular(vb)) {
        var de = doubled(vb);
        if (/[^aeiou]y$/.test(de)) add(de.slice(0, -1) + "ied");
        else add(dropE(de) + "ed");
      }
    });
    // so sánh hơn/nhất: "more big" / "most big" (lỗi thường gặp, đáp án nhiễu tốt)
    if (hasSuf(/er$/) && hasSuf(/est$/)) { add("more " + stem); add("most " + stem); }
    // số nhiều / ngôi thứ 3: chỉ từ gốc động từ, hoặc từ thân khi họ có bằng chứng động từ
    // — tránh "strongs" (thân "strong" là tính từ) hay "efficients" cho tính từ
    verbBases.forEach(function (vb) {
      if (/(s|x|z|ch|sh)$/.test(vb)) add(vb + "es");
      else if (/[^aeiou]y$/.test(vb)) add(vb.slice(0, -1) + "ies");
      else add(vb + "s");
    });
    if (verbEv) {
      if (/(s|x|z|ch|sh)$/.test(stem)) add(stem + "es");
      else if (/[^aeiou]y$/.test(stem)) add(stem.slice(0, -1) + "ies");
      else add(stem + "s");
    }
    // -tion/-sion: bỏ e cuối; sau t thì +ion (act -> action), sau d/s thì +sion (decide -> decision),
    // sau e thì +tion (complete -> completion); các thân khác không sinh -tion (tránh "impresstion").
    // Riêng họ -mit thì bỏ t + ssion (admit -> admission); sau ss thì bỏ 1 s + ion (impress -> impression);
    // sau d thì bỏ d + sion (decide -> decision, expand -> expansion); sau s thì +ion (confuse -> confusion).
    if (hasSuf(/tion$/) || hasSuf(/sion$/)) {
      var t = dropE(stem);
      if (/mit$/.test(t)) add(t.slice(0, -1) + "ssion");
      else if (t.slice(-1) === "t") add(t + "ion");
      else if (/ss$/.test(t)) add(t + "ion");
      else if (t.slice(-1) === "d") add(t.slice(0, -1) + "sion");
      else if (t.slice(-1) === "s") add(t + "ion");
      else if (stem.slice(-1) === "e") add(t + "tion");
    }
    // các hậu tố còn lại: chỉ khi có bằng chứng trong lựa chọn cũ
    if (hasSuf(/ment$/)) add(stem + "ment");
    if (hasSuf(/ness$/)) { var ns = stem; if (/[^aeiou]y$/.test(ns)) ns = ns.slice(0, -1) + "i"; add(ns + "ness"); }
    if (hasSuf(/ful$/) || hasSuf(/less$/)) { add(stem + "ful"); if (!/ss$/.test(stem)) add(stem + "less"); }
    if (hasSuf(/ity$/)) {
      if (/able$/.test(stem)) add(stem.replace(/able$/, "ability"));
      else if (/ible$/.test(stem)) add(stem.replace(/ible$/, "ibility"));
      else { var iy = dropE(stem); if (/[^aeiou]y$/.test(iy)) iy = iy.slice(0, -1) + "i"; add(iy + "ity"); }
    }
    if (hasSuf(/al$/)) add(dropE(stem) + "al");
    if (hasSuf(/ive$/) || hasSuf(/tion$/) || hasSuf(/ion$/)) add(dropE(stem) + "ive");
    if (hasSuf(/er$/)) add(doubled(stem) + "er");
    if (hasSuf(/or$/)) add(stem + "or");
    if (hasSuf(/ly$/)) {
      if (/[^aeiou]y$/.test(stem)) { if (hasSuf(/ily$/)) add(stem.slice(0, -1) + "ily"); }
      else if (/cy$/.test(stem)) add(stem.slice(0, -2) + "tely");
      else if (/[^aeiou]le$/.test(stem)) add(stem.slice(0, -2) + "ly");
      else {
        var lyCand = /ue$/.test(stem) ? stem.slice(0, -1) + "ly" : stem + "ly";
        // nếu họ đã có dạng -ly khác (vd successfully của success) thì không sinh stem+ly (vd successly)
        var otherLy = opts.some(function (o) { var t2 = String(o).trim().toLowerCase(); return t2 !== stem && /ly$/.test(t2) && t2 !== lyCand; });
        if (!otherLy) add(lyCand);
      }
    }
    if (stem.slice(-1) === "e" && verbFam) add(stem + "d");
    for (var i = 0; i < cands.length; i++) { if (ok(opts, correct, cands[i])) return cands[i]; }
    return null;
  }
  function prepRule(opts, correct, seed) {
    for (var k = 0; k < PREPS.length; k++) { var p = PREPS[(seed + k) % PREPS.length]; if (ok(opts, correct, p)) return p; }
    return null;
  }
  function timeSane(cand) {
    var m;
    if ((m = cand.match(/Từ (\d+) đến (\d+) giờ/)) && parseInt(m[1], 10) >= parseInt(m[2], 10)) return false;
    // v287 F-D B19: gio + buoi theo quy uoc bank (12-gio: sang 1-11, chieu
    // 1-12, toi 6-11); kiem TOAN BO lan xuat hien (regex cu chi lay match
    // dau tien) va ca dang buoi dung TRUOC gio ("buoi sang truoc 15 gio"
    // tung lot qua, sinh "Moi buoi sang truoc 15 gio."). Ngoai le: gio
    // 13-23 kem phut ("16 gio 30") la dang 24-gio hop le — chi cho chieu/
    // toi (bank co "Chieu thu Nam luc 16 gio 30"); sang khong bao gio 13-23.
    var sessOk = function (sess, h, hasMin) {
      if (hasMin && (sess === "chiều" || sess === "tối") && h >= 13 && h <= 23) return true;
      if (sess === "sáng") return h >= 1 && h <= 11;
      if (sess === "chiều") return h >= 1 && h <= 12;
      return h >= 6 && h <= 11; // tối
    };
    var sm, sg = /(\d+) giờ (sáng|chiều|tối)/g;
    while ((sm = sg.exec(cand))) { if (!sessOk(sm[2], parseInt(sm[1], 10), false)) return false; }
    var sf, sfg = /(Sáng|Chiều|Tối|buổi sáng|buổi chiều|buổi tối)[^0-9]{0,20}(\d+)\s*giờ(\s*\d+)?/g;
    while ((sf = sfg.exec(cand))) {
      var sLow = sf[1].replace("buổi ", "").toLowerCase();
      var sess = (sLow === "sáng" || sLow === "chiều") ? sLow : "tối";
      if (!sessOk(sess, parseInt(sf[2], 10), !!sf[3])) return false;
    }
    // v285: thang chi 1-12 (numTweak tung sinh "thang 15"), ngay chi 1-31.
    var mm;
    if ((mm = cand.match(/tháng (\d+)/)) && (parseInt(mm[1], 10) < 1 || parseInt(mm[1], 10) > 12)) return false;
    if ((mm = cand.match(/ngày (\d+)/)) && (parseInt(mm[1], 10) < 1 || parseInt(mm[1], 10) > 31)) return false;
    // v285: so gio trong ngay khong vuot 24 (tung sinh "ho tro 31 gio");
    // ngoai le "N gio truoc/sau" (vd "48 gio truoc") van cho qua.
    var gm = cand.match(/(\d+) giờ/g);
    if (gm) {
      for (var gi = 0; gi < gm.length; gi++) {
        var gv = parseInt(gm[gi], 10);
        if (gv > 24) {
          var after = cand.slice(cand.indexOf(gm[gi]) + gm[gi].length);
          if (!/^\s*(trước|sau)/.test(after)) return false;
        }
      }
    }
    // v285: khoang "tu X toi X" bang nhau hoac dao ngay ("11/3 toi 10/3") la vo nghia.
    var rg;
    if ((rg = cand.match(/từ (\d+) giờ tới (\d+) giờ/)) && parseInt(rg[1], 10) >= parseInt(rg[2], 10)) {
      // chi loai khi hai dau cung buoi (cung "sang"/"chieu"/"toi" hoac cung khong ghi buoi);
      // khoang qua dem ("10 gio toi toi 1 gio sang") van hop le nen giu.
      var seg = cand.slice(cand.indexOf(rg[0]), cand.indexOf(rg[0]) + rg[0].length + 12);
      var marks = seg.match(/sáng|chiều|tối/g) || [];
      if (marks.length !== 2 || marks[0] === marks[1]) return false;
    }
    var dg;
    if ((dg = cand.match(/(\d+)\/(\d+) tới (\d+)\/(\d+)/)) && dg[2] === dg[4] && parseInt(dg[1], 10) >= parseInt(dg[3], 10)) return false;
    return true;
  }
  function numTweak(opts, correct, aIdx, seed) {
    var deltas = [1, 2, 5, 10, 3, 7];
    for (var i = 0; i < opts.length; i++) {
      if (i === aIdx) continue;
      var m = String(opts[i]).match(/\d+/);
      if (!m) continue;
      for (var d = 0; d < deltas.length; d++) {
        var cand = String(opts[i]).replace(/\d+/, String(parseInt(m[0], 10) + deltas[(seed + d) % deltas.length]));
        if (timeSane(cand) && ok(opts, correct, cand)) return cand;
      }
    }
    return null;
  }
  function dayTime(opts, correct, seed) {
    var i, k, cand;
    if (opts.some(function (o) { return /^(Sáng|Chiều|Tối) /.test(String(o)); })) {
      var tods = ["Sáng", "Chiều", "Tối"];
      for (k = 0; k < DAYS.length * 3; k++) {
        cand = tods[Math.floor((seed + k) / DAYS.length) % 3] + " " + DAYS[(seed + k) % DAYS.length] + ".";
        if (ok(opts, correct, cand)) return cand;
      }
      return null;
    }
    // ngày trơ: "Thứ Hai." / "Chủ nhật." / "Thứ Hai và thứ Ba."
    if (opts.some(function (o) { return /^(Thứ |Chủ nhật)/.test(String(o)); })) {
      for (k = 0; k < DAYS.length; k++) {
        // v287 F-D B19: ngay dung dau cau phai viet hoa ("Thứ Hai.", khong
        // "thứ Hai.") — bank co 0 lua chon bat dau bang "thứ " thuong.
        var _d = DAYS[(seed + k) % DAYS.length];
        cand = _d.charAt(0).toUpperCase() + _d.slice(1) + ".";
        if (ok(opts, correct, cand)) return cand;
      }
    }
    return null;
  }
  function shapeRule(opts, correct, seed) {
    var i, k, cand;
    // so sánh: "more careful" -> "less careful"; "most careful" -> "least careful"
    for (i = 0; i < opts.length; i++) {
      var mm = String(opts[i]).match(/^(more|most) (.+)$/);
      if (mm) {
        cand = (mm[1] === "more" ? "less " : "least ") + mm[2];
        if (ok(opts, correct, cand)) return cand;
      }
    }
    // khoảng thời gian: "Một ngày." / "Hai tuần."
    if (opts.some(function (o) { return /^(Một|Hai|Ba|Bốn|Năm|Sáu)\s+(ngày|tuần|tháng|giờ|phút)/.test(String(o)); })) {
      for (k = 0; k < DURATIONS.length; k++) { cand = DURATIONS[(seed + k) % DURATIONS.length]; if (ok(opts, correct, cand)) return cand; }
    }
    // tòa nhà theo chữ cái: "Tòa nhà B." -> "Tòa nhà C."
    for (i = 0; i < opts.length; i++) {
      var m = String(opts[i]).match(/Tòa nhà ([A-Z])\.?$/);
      if (m) {
        for (k = 1; k <= 5; k++) {
          var L = String.fromCharCode(m[1].charCodeAt(0) + k);
          if (L > "Z") break;
          cand = String(opts[i]).replace(/([A-Z])\.?$/, L + ".");
          if (ok(opts, correct, cand)) return cand;
        }
      }
    }
    return null;
  }
  function poolByQ(q, opts, correct, seed) {
    var t = String(q || "");
    var pool = null;
    if (/đang làm gì/.test(t)) pool = ACTIONS;
    else if (/nên dùng gì|dùng gì thay thế/.test(t)) pool = USES;
    else if (/ở đâu|chuyển đi đâu|đi đâu/.test(t)) pool = PLACES;
    else if (/vì sao|tại sao/.test(t)) pool = REASONS;
    else if (/(^|\s)ai(\s|[.?]|$)/i.test(t)) pool = PEOPLE;
    else if (/làm gì/.test(t)) pool = DOINGS;
    else if (/có gì|gì mới/.test(t)) pool = THINGS;
    if (!pool) return null;
    for (var k = 0; k < pool.length; k++) { var cand = pool[(seed + k) % pool.length]; if (ok(opts, correct, cand)) return cand; }
    return null;
  }
  function fallback(opts, correct, aIdx, seed, singleWord) {
    var i, s, m, k;
    if (singleWord) {
      var firsts = opts.map(function (o) { return String(o).trim().split(/\s+/)[0].toLowerCase(); });
      // chuẩn hóa từ đầu: "canning" -> "can", "having" -> "have" (bỏ hậu tố ing/s/ed/es/d/ning)
      function auxBase(f) {
        if (AUX_WORDS.indexOf(f) >= 0 || BE_WORDS.indexOf(f) >= 0) return f;
        var bases = AUX_WORDS.concat(BE_WORDS);
        for (var bi = 0; bi < bases.length; bi++) {
          var b = bases[bi];
          if (f.indexOf(b) === 0) { var rest = f.slice(b.length); if (["ing", "s", "ed", "es", "d", "ning"].indexOf(rest) >= 0) return b; }
        }
        return f;
      }
      var bases = firsts.map(auxBase);
      // câu đại từ quan hệ: đáp án nhiễu cùng họ đại từ
      var pronLike = firsts.every(function (f) { return PRON_WORDS.indexOf(f) >= 0; });
      if (pronLike) { for (k = 0; k < PRON_POOL.length; k++) { var pr = PRON_POOL[(seed + k) % PRON_POOL.length]; if (ok(opts, correct, pr)) return pr; } }
      // câu liên từ: đáp án nhiễu cùng họ liên từ (kiểm trước trợ động từ vì "if/but" cũng nằm trong MODALS cũ)
      var conjLike = firsts.every(function (f) { return CONJ_WORDS.indexOf(f) >= 0; });
      if (conjLike) { for (k = 0; k < CONJ_POOL.length; k++) { var cj = CONJ_POOL[(seed + k) % CONJ_POOL.length]; if (ok(opts, correct, cj)) return cj; } }
      // câu động từ "be": đáp án nhiễu cùng họ be
      var beLike = bases.every(function (f) { return BE_WORDS.indexOf(f) >= 0; });
      if (beLike) { for (k = 0; k < BE_POOL.length; k++) { var b = BE_POOL[(seed + k) % BE_POOL.length]; if (ok(opts, correct, b)) return b; } }
      // câu trợ động từ/khiếm khuyết: đáp án nhiễu cùng họ trợ động từ
      var auxLike = bases.every(function (f) { return AUX_WORDS.indexOf(f) >= 0 || f === "have" || f === "need" || (f.slice(-1) === "s" && AUX_WORDS.indexOf(f.slice(0, -1)) >= 0); });
      if (auxLike) { for (k = 0; k < AUX_POOL.length; k++) { var ax = AUX_POOL[(seed + k) % AUX_POOL.length]; if (ok(opts, correct, ax)) return ax; } }
      for (m = 0; m < EN_POOL_ADV.length; m++) { var e = EN_POOL_ADV[(seed + m) % EN_POOL_ADV.length]; if (ok(opts, correct, e)) return e; }
      for (m = 0; m < EN_POOL_ADJ.length; m++) { var ej = EN_POOL_ADJ[(seed + m) % EN_POOL_ADJ.length]; if (ok(opts, correct, ej)) return ej; }
    }
    for (i = 0; i < opts.length; i++) {
      if (i === aIdx) continue;
      for (s = 0; s < SWAP.length; s++) {
        var w = SWAP[(seed + s) % SWAP.length];
        // v285: chi thay tu/cum DUNG RIENG (khong thay chuoi con trong tu khac:
        // "di" trong "dien"/"dieu" tung sinh "denen"/"deneu").
        var esc = w[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        var re = new RegExp("(^|[\\s.,!?;:()\x22\x27])(" + esc + ")([\\s.,!?;:()\x22\x27]|$)");
        var m3 = String(opts[i]).match(re);
        if (m3) {
          var cand = String(opts[i]).replace(re, "$1" + w[1] + "$3");
          if (ok(opts, correct, cand)) return cand;
        }
      }
    }
    // v285 N-01: BỎ nhánh MODS (gắn hậu tố ngoặc đơn vào lựa chọn đã có -> cặp gần trùng,
    // 130 câu). Thay bằng nhiễu thật khác nghĩa, đúng ngôn ngữ của câu hỏi.
    // (1) đổi miền email nếu có lựa chọn dạng email; (2) pool câu cùng ngôn ngữ
    // (tiếng Việt: mọi pool có sẵn + kênh liên lạc / món ăn; tiếng Anh: cụm modal,
    // liên từ, động từ); (3) câu "không có thông tin" theo đúng ngôn ngữ.
    var em, ec2;
    for (i = 0; i < opts.length; i++) {
      em = String(opts[i]).match(/^([^@\s]+)@([A-Za-z0-9.-]+)(\.?)$/);
      if (em) {
        for (m = 0; m < EMAIL_DOMAINS.length; m++) {
          ec2 = em[1] + "@" + EMAIL_DOMAINS[(seed + m) % EMAIL_DOMAINS.length] + (em[3] || "");
          if (ok(opts, correct, ec2)) return ec2;
        }
      }
    }
    var isVi = opts.some(function (o) {
      var t = String(o);
      if (/[àáâãèéêìíòóôõùúýăđĩũơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(t)) return true;
      var fw = t.trim().split(/\s+/)[0].toLowerCase().replace(/[^a-zàáâãèéêìíòóôõùúýăđĩũơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/g, "");
      return VI_FIRST.indexOf(fw) >= 0;
    });
    var poolList, pc;
    if (isVi) {
      poolList = ACTIONS.concat(DOINGS, PLACES, PEOPLE, REASONS, THINGS, USES, DURATIONS, CHANNELS, FOODS);
    } else {
      poolList = EN_MODAL_PHRASES.concat(CONJ2, EN_VERBS);
    }
    for (m = 0; m < poolList.length; m++) {
      pc = poolList[(seed + m) % poolList.length];
      if (ok(opts, correct, pc)) return pc;
    }
    var genPool = isVi ? GENERIC_VI : GENERIC_EN;
    for (m = 0; m < genPool.length; m++) {
      var gc = genPool[(seed + m) % genPool.length];
      if (ok(opts, correct, gc)) return gc;
    }
    return null;
  }
  function process(arr, parts, label) {
    arr.forEach(function (it, ii) {
      if (!it || parts.indexOf(it.part) < 0) return;
      (it.qs || []).forEach(function (q, qi) {
        if (!q || !q.o || q.o.length !== 3 || typeof q.a !== "number") return;
        var seed = (ii * 31 + qi * 7 + it.part) % 997;
        var correct = q.o[q.a];
        var gen = null, rule = "";
        var prepCount = q.o.filter(function (o) { return PREPS.indexOf(String(o).trim().toLowerCase()) >= 0; }).length;
        var singleWord = q.o.every(function (o) { return /^[a-z][a-z' -]*$/.test(String(o).trim()) && String(o).trim().split(/\s+/).length <= 2; });
        if (prepCount >= 2) { gen = prepRule(q.o, correct, seed); rule = "prep"; }
        if (!gen && singleWord) { gen = wordForm(q.o, correct); rule = "wordform"; }
        if (!gen) { gen = numTweak(q.o, correct, q.a, seed); rule = "num"; }
        if (!gen) { gen = dayTime(q.o, correct, seed); rule = "daytime"; }
        if (!gen) { gen = shapeRule(q.o, correct, seed); rule = "shape"; }
        if (!gen) { gen = poolByQ(q.q, q.o, correct, seed); rule = "pool"; }
        if (!gen) { gen = fallback(q.o, correct, q.a, seed, singleWord); rule = "fallback"; }
        if (!gen) { STATS.failures.push({ label: label, item: ii, part: it.part, q: qi, o: q.o.slice(), a: q.a }); return; }
        var pos = seed % 4;
        q.o.splice(pos, 0, gen);
        if (pos <= q.a) q.a++;
        STATS.total++;
        STATS.byRule[rule] = (STATS.byRule[rule] || 0) + 1;
        GEN.push({ label: label, item: ii, part: it.part, q: qi, gen: gen, rule: rule, correct: correct });
      });
    });
  }
  process(TC_LISTEN, [1, 3, 4], "L");
  process(TC_READ, [5, 6, 7], "R");
  window.__TC_OPT4_STATS = STATS;
  window.__TC_OPT4_LIST = GEN;
})();
