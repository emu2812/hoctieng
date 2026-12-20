/* ---------- PHỐ 3D — TOWN 3D, LÁT CẮT PC ĐẦU TIÊN (DRAFT) ----------
   Phố 3D thời gian thực của game PC "Thành phố Ngôn Ngữ" dựng hình trực
   tiếp lúc chơi bằng Three.js miễn phí (không ảnh dựng sẵn, không model
   ngoài, không texture ngoài). Chỉ là DRAFT: chưa đẩy live.
   Lát cắt này chơi trọn vẹn đúng Chương 1 của bản 2D đã chứng minh
   (language_quest.js): thủ thư → giúp người bán hàng dịch bảng hiệu →
   chìa khóa → hỏi về trang → mở rương → bảng điều tra → kết luận, tối đa
   120 điểm, thang 3 sao. Luật/điểm/nhịp giữ nguyên bản 2D; chỉ đổi lớp
   vỏ từ canvas 2D sang phố 3D đi bộ thật.
   Nội dung chỉ đọc từ bank gốc CONTENT.vocab qua adapter dưới đây, KHÔNG
   copy bank sang bản riêng; thiếu dữ liệu dạng nào thì bỏ dạng đó, không
   bịa từ/phiên âm. Hội thoại do web tự soạn, câu tiếng Anh ngắn và đúng
   ngữ pháp, như bản 2D.
   Khách chơi được nhưng tiến trình chỉ giữ trong bộ nhớ của ván này,
   không ghi lại hồ sơ hay cộng điểm ngoài game — đúng luật khách hiện tại.
   THẾ GIỚI RIÊNG (Bùi chốt 19:28 04/11): khi chơi, game chiếm toàn màn
   hình, KHÔNG thấy header/thanh tab/nội dung web xung quanh; chỉ có từ
   vựng là lấy từ bank chung của web. Có nút Thoát rõ ràng để trở về tab
   Giải trí, bấm là khôi phục lại giao diện web như cũ. */

/* ---------- Ngân sách hiệu năng (CỨNG, theo mẫu runner3d) ----------
   - Không shadow map (dùng bóng giả hình tròn dưới chân nhân vật).
   - Không post-processing, không hiệu ứng mờ trong vòng lặp vẽ.
   - Pixel ratio tối đa 1.75, antialias TẮT, vật liệu Lambert rẻ tiền.
   - Hình khối ít đỉnh: hộp, trụ, cầu 8–12 mặt; tái dùng geometry và
     material chung, không tạo mới trong vòng lặp; hạt dùng lại (pool). */
var T3D_PIXEL_RATIO_CAP = 1.75;
var T3D_SPEED = 9;             /* đơn vị 3D / giây (bản 2D 150px/giây / 16) */
var T3D_NEAR = 4;              /* bán kính đứng gần (bản 2D 62px / 16) */
var T3D_SCALE = 16;            /* tỉ lệ đổi tọa độ bản đồ 2D sang 3D */
var T3D_FOV = 60;
var T3D_PARTICLE_MAX = 20;
var T3D_IMG_GUIDE = "assets/media-generation-npc-guide-portrait-0-91c329a7-065e-4e04-801e-63b953c59598.webp";

/* Vị trí tòa nhà giữ đúng tương đối bản đồ 2D: Thư viện trái, Chợ phải,
   Cổng Học viện dưới-phải; tọa độ 3D đổi từ tọa độ 2D (640x400). */
var T3D_SPOTS_2D = {
  librarian: { x: 125, y: 158 },
  merchant: { x: 515, y: 158 },
  chest: { x: 515, y: 262 }
};
function t3dFrom2D(x, y) { return { x: (x - 320) / T3D_SCALE, z: (y - 200) / T3D_SCALE }; }
function t3dBuildings() {
  return [
    { id: "librarian", name: "Thư viện", npc: "Thủ thư", color: 0x8b5cf6, p: t3dFrom2D(T3D_SPOTS_2D.librarian.x, T3D_SPOTS_2D.librarian.y) },
    { id: "merchant", name: "Chợ", npc: "Người bán hàng", color: 0x10b981, p: t3dFrom2D(T3D_SPOTS_2D.merchant.x, T3D_SPOTS_2D.merchant.y) },
    { id: "chest", name: "Cổng Học viện", npc: "Rương", color: 0xd97706, p: t3dFrom2D(T3D_SPOTS_2D.chest.x, T3D_SPOTS_2D.chest.y) }
  ];
}
function t3dSpot(id) { var bs = t3dBuildings(); for (var i = 0; i < bs.length; i++) if (bs[i].id === id) return bs[i]; return bs[0]; }
var T3D_CLUE_SPOTS = [
  { place: "Thư viện", witness: "Thủ thư", prefix: "Thủ thư cho biết", giver: "librarian" },
  { place: "Chợ", witness: "Người bán hàng", prefix: "Người bán hàng cho biết", giver: "merchant" },
  { place: "Cổng Học viện", witness: "Tấm bảng ở cổng", prefix: "Tấm bảng ở cổng ghi", giver: "chest" }
];

function t3dEsc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/* Content Adapter (chỉ đọc bank gốc, không copy): cùng mẫu language_quest. */
function t3dAdapterItems(setIdx) {
  var s = (typeof CONTENT !== "undefined" && CONTENT.vocab) ? CONTENT.vocab[setIdx] : null;
  if (!s) return [];
  var out = [];
  (s.cards || []).forEach(function (c, i) {
    if (!c.w || !c.vi) return;
    out.push({
      content_id: "en-vocab-" + setIdx + "-" + i,
      language: "en",
      topic: s.topic || "",
      level: s.band || "",
      content_type: "vocab",
      source_text: c.w,
      translation_vi: c.vi,
      pronunciation: c.ipa || "",
      pinyin: "",
      romanization: "",
      audio_url: "",
      image_url: "",
      example: c.ex || "",
      explanation_vi: c.vi,
      source_url: "tab Luyện tập · bộ từ: " + (s.topic || ""),
      source_id: "vocab:" + setIdx
    });
  });
  return out;
}
function t3dPickSet() {
  if (typeof CONTENT === "undefined" || !CONTENT.vocab) return -1;
  var best = -1, bestN = 0;
  for (var i = 0; i < CONTENT.vocab.length; i++) {
    var n = vocabSetCards(i).length;
    if (n > bestN) { bestN = n; best = i; }
  }
  var cur = -1;
  try { cur = gameCurrentVocabSet(); } catch (e) { cur = -1; }
  try { if (cur >= 0 && vocabSetCards(cur).length >= 6) return cur; } catch (e) {}
  return bestN >= 6 ? best : -1;
}
function t3dNewGame(l, setIdx) {
  var si = (typeof setIdx === "number" && setIdx >= 0) ? setIdx : t3dPickSet();
  if (si < 0) { l.t3d = { noSet: true }; return; }
  var cards = gameShuffle(vocabSetCards(si));
  var clues = cards.slice(0, 3).map(function (c, i) {
    return { word: c.w, vi: c.vi, ex: c.ex || "", place: T3D_CLUE_SPOTS[i].place, witness: T3D_CLUE_SPOTS[i].witness, prefix: T3D_CLUE_SPOTS[i].prefix, giver: T3D_CLUE_SPOTS[i].giver };
  });
  var taskWords = cards.slice(3, 6).map(function (c) { return { word: c.w, vi: c.vi }; });
  l.t3d = {
    phase: "intro",
    setIdx: si,
    setTopic: (CONTENT.vocab[si] || {}).topic || "",
    px: 0, pz: 0.94, tx: null, tz: null, keys: {},
    flags: { askedTransfer: false, helpedMerchant: false, hasKey: false, gateHint: false, merchantHint: false },
    clueWords: clues,
    taskWords: taskWords,
    found: [false, false, false],
    talkNpc: null, talkView: "hub", talkLines: [],
    taskQi: 0, taskCur: null, taskAnswered: false, taskFirstTry: 0, taskTried: [false, false, false],
    statements: [], links: {}, boardSel: -1, boardDone: false, boardMsg: "", showNotes: false,
    concChoice: -1, concEv: [], concMsg: "",
    score: 0, wrongCount: 0, rightList: [], wrongList: [],
    banner: "Chào mừng tới phố 3D! Đi tới Thư viện (bên trái) gặp Thủ thư nhé.",
    loopOn: false, raf: 0, keyHandler: null, keyUpHandler: null, keyBound: false,
    animT: 0, dustClock: 0, particles: null, moving: false, faceAngle: 0,
    fadeOpacity: 0, fadeFrom: 0, fadeTo: 0, fadeT: 0, fadeDur: 400,
    world: null, renderer: null, three: null, worldOn: false,
    finalScore: 0, finalStars: 0
  };
}
function t3dClueCount(l) { var s = l.t3d; if (!s) return 0; var n = 0; for (var i = 0; i < 3; i++) if (s.found[i]) n++; return n; }
function t3dDist(x1, z1, x2, z2) { var dx = x1 - x2, dz = z1 - z2; return Math.sqrt(dx * dx + dz * dz); }
function t3dNear(l, x, z) { return !!l.t3d && t3dDist(l.t3d.px, l.t3d.pz, x, z) <= T3D_NEAR; }
function t3dObjective(l) {
  var s = l.t3d; if (!s) return "";
  if (s.phase === "end") return "Đã phá xong vụ án Chương 1!";
  var n = t3dClueCount(l);
  if (n === 0) return "Mục tiêu: tới Thư viện (bên trái) nói chuyện với Thủ thư.";
  if (n === 1 && !s.flags.helpedMerchant) return "Mục tiêu: tới Chợ (bên phải) nói chuyện với Người bán hàng.";
  if (n === 1) return "Mục tiêu: hỏi Người bán hàng về trang từ điển để lấy trang thứ hai.";
  if (n === 2 && !s.flags.hasKey) return "Mục tiêu: giúp Người bán hàng dịch bảng hiệu để lấy chìa khóa cổng Học viện.";
  if (n === 2) return "Mục tiêu: tới Cổng Học viện (dưới-phải) mở rương lấy trang cuối.";
  if (n === 3 && !s.boardDone) return "Mục tiêu: mở bảng điều tra, nối mỗi trang với đúng lời khai.";
  if (s.boardDone) return "Mục tiêu: trình bày kết luận cuối chương.";
  return "";
}

/* ---------- Di chuyển thật: phím giữ + bấm vào tòa nhà để tự đi tới ---------- */
function t3dKeyDir(key) {
  var k = String(key || "");
  if (k === "ArrowLeft" || k === "a" || k === "A") return "left";
  if (k === "ArrowRight" || k === "d" || k === "D") return "right";
  if (k === "ArrowUp" || k === "w" || k === "W") return "up";
  if (k === "ArrowDown" || k === "s" || k === "S") return "down";
  return null;
}
function t3dKeyDown(l, key) {
  var s = l.t3d; if (!s) return;
  var dir = t3dKeyDir(key);
  if (dir) s.keys[dir] = true;
}
function t3dKeyUp(l, key) {
  var s = l.t3d; if (!s) return;
  var dir = t3dKeyDir(key);
  if (dir) s.keys[dir] = false;
}
/* Vùng bấm: bấm vào khu vực tòa nhà thì đi thẳng tới người/rương ở đó
   (giữ đúng luật bản 2D: bấm trúng tòa nhà vẫn tới được, không cần bấm
   trúng chấm nhỏ). Ngoài 3 vùng thì đi tới đúng điểm đất đã bấm. */
function t3dSnapTarget(x, z) {
  var lib = t3dSpot("librarian").p, mer = t3dSpot("merchant").p, ch = t3dSpot("chest").p;
  if (x >= -20 && x <= -4 && z >= -12 && z <= 0) return { x: lib.x, z: lib.z, id: "librarian" };
  if (x >= 4 && x <= 20 && z >= -12 && z <= 0) return { x: mer.x, z: mer.z, id: "merchant" };
  if (x >= 4 && x <= 20 && z >= 2 && z <= 13) return { x: ch.x, z: ch.z, id: "chest" };
  return null;
}
function t3dClickGround(l, x, z) {
  var s = l.t3d; if (!s) return null;
  var snap = t3dSnapTarget(x, z);
  if (snap) { s.tx = snap.x; s.tz = snap.z; return snap; }
  s.tx = Math.max(-20, Math.min(20, x));
  s.tz = Math.max(-14, Math.min(14, z));
  return { x: s.tx, z: s.tz, id: "" };
}
/* Đổi tọa độ bấm trên canvas (ndcX, ndcY theo quy ước y hướng lên) thành
   điểm trên mặt đất y=0 bằng toán tia thẳng — không cần đối tượng tia
   của thư viện nên probe kiểm được bằng camera giả. Trả null khi tia
   hướng lên trời (không cắt mặt đất). */
function t3dGroundPointFromNDC(cam, nx, ny, aspect) {
  if (!cam || !cam.pos || !cam.look) return null;
  var fx = cam.look.x - cam.pos.x, fy = cam.look.y - cam.pos.y, fz = cam.look.z - cam.pos.z;
  var fl = Math.sqrt(fx * fx + fy * fy + fz * fz);
  if (fl <= 0) return null;
  fx /= fl; fy /= fl; fz /= fl;
  var rx = -fz, ry = 0, rz = fx;
  var rl = Math.sqrt(rx * rx + rz * rz);
  if (rl <= 0) { rx = 1; rz = 0; } else { rx /= rl; rz /= rl; }
  var ux = fy * rz - fz * ry, uy = fz * rx - fx * rz, uz = fx * ry - fy * rx;
  var tanH = Math.tan(T3D_FOV * Math.PI / 360);
  var dx = fx + rx * nx * tanH * aspect + ux * ny * tanH;
  var dy = fy + ry * nx * tanH * aspect + uy * ny * tanH;
  var dz = fz + rz * nx * tanH * aspect + uz * ny * tanH;
  if (dy >= 0) return null;
  var t = -cam.pos.y / dy;
  if (t < 0) return null;
  return { x: cam.pos.x + dx * t, z: cam.pos.z + dz * t };
}
function t3dStep(l, dtMs) {
  var s = l.t3d; if (!s || s.phase !== "play") return;
  var dx = 0, dz = 0;
  if (s.keys.left) dx -= 1;
  if (s.keys.right) dx += 1;
  if (s.keys.up) dz -= 1;
  if (s.keys.down) dz += 1;
  var movingNow = false;
  if (dx || dz) {
    s.tx = null; s.tz = null;
    var len = Math.sqrt(dx * dx + dz * dz);
    s.px += dx / len * T3D_SPEED * dtMs / 1000;
    s.pz += dz / len * T3D_SPEED * dtMs / 1000;
    movingNow = true;
  } else if (s.tx !== null && s.tz !== null) {
    var vx = s.tx - s.px, vz = s.tz - s.pz, d = Math.sqrt(vx * vx + vz * vz);
    var step = T3D_SPEED * dtMs / 1000;
    if (d <= step) { s.px = s.tx; s.pz = s.tz; s.tx = null; s.tz = null; }
    else { s.px += vx / d * step; s.pz += vz / d * step; }
    movingNow = true;
  }
  s.px = Math.max(-20, Math.min(20, s.px));
  s.pz = Math.max(-14, Math.min(14, s.pz));
  s.moving = movingNow;
  s.animT = (s.animT || 0) + dtMs;
  t3dParticlesStep(s, dtMs);
  if (movingNow) {
    s.dustClock = (s.dustClock || 0) + dtMs;
    if (s.dustClock >= 160) { s.dustClock = 0; t3dParticleSpawn(s, s.px, s.pz); }
  }
}
function t3dParticlesInit(s) {
  if (s.particles && s.particles.length === T3D_PARTICLE_MAX) return;
  s.particles = [];
  for (var i = 0; i < T3D_PARTICLE_MAX; i++) s.particles.push({ x: 0, z: 0, y: 0, life: 0, max: 1 });
}
function t3dParticleSpawn(s, x, z) {
  t3dParticlesInit(s);
  for (var i = 0; i < s.particles.length; i++) {
    var p = s.particles[i];
    if (p.life <= 0) { p.x = x; p.z = z; p.y = 0.15; p.life = p.max = 700; return; }
  }
}
function t3dParticlesStep(s, dtMs) {
  t3dParticlesInit(s);
  for (var i = 0; i < s.particles.length; i++) {
    var p = s.particles[i];
    if (p.life <= 0) continue;
    p.life -= dtMs;
    p.y += 0.4 * dtMs / 1000;
  }
}

/* ---------- Hội thoại, nhiệm vụ, bảng điều tra, kết luận (giữ nguyên bản 2D) ---------- */
function t3dTalkOptions(l, npc) {
  var s = l.t3d, opts = [];
  if (npc === "librarian") {
    opts.push({ id: "pages", label: "Hỏi về các trang từ điển bị mất" });
    opts.push({ id: "transfer", label: "Hỏi về việc chuyển sách sáng nay" });
    opts.push({ id: "gate", label: "Hỏi về cánh cửa Học viện bị khóa" });
  } else {
    opts.push({ id: "task", label: "Giúp dịch bảng hiệu của quán" });
    opts.push({ id: "ask", label: "Hỏi thẳng về trang từ điển" });
    if (s.flags.askedTransfer) opts.push({ id: "transfer", label: "Hỏi về người chuyển sách đi qua Chợ" });
  }
  opts.push({ id: "bye", label: "Tạm biệt, hẹn gặp lại" });
  return opts;
}
function t3dChooseOpt(l, npc, id) {
  var s = l.t3d; if (!s) return;
  if (id === "bye") { s.phase = "play"; s.talkNpc = null; s.talkView = "hub"; s.talkLines = []; return; }
  if (npc === "librarian") {
    if (id === "pages") {
      if (s.found[0]) s.talkLines = ["Trang ở Thư viện bạn đã cầm rồi — còn " + (3 - t3dClueCount(l)) + " trang nữa. Cố lên nhé!"];
      else {
        s.found[0] = true; s.score += 10;
        var c = s.clueWords[0];
        s.talkLines = ["May quá! Trang đầu tiên tôi để quên ngay ở Thư viện — đây này.", "📄 Trang 1: “" + c.word + "” — " + c.vi + " (tìm thấy ở Thư viện)."];
      }
    } else if (id === "transfer") {
      s.flags.askedTransfer = true;
      s.talkLines = ["Sáng nay tôi chuyển một chồng trang từ điển từ Thư viện sang Học viện, đi qua Chợ rồi tới Cổng Học viện. Trên đường đi gió rất to, giấy bay tứ tung.", "“I carried the pages from the library to the academy.” — Tôi chuyển các trang từ thư viện sang học viện."];
    } else if (id === "gate") {
      if (s.flags.hasKey) {
        s.flags.gateHint = true;
        s.talkLines = ["Cổng Học viện khóa bằng ổ khóa cũ — chìa khóa của người bán hàng mở được đấy. Rương ở cổng có trang cuối cùng, bạn ra đó mở đi."];
      } else {
        s.talkLines = ["Cổng Học viện vẫn khóa bằng ổ khóa cũ. Người bán hàng giữ chìa khóa — bạn hỏi ông ấy xem sao."];
      }
    }
  } else {
    if (id === "task") {
      if (s.flags.helpedMerchant) { s.talkLines = ["Cảm ơn bạn, bảng hiệu dịch xong rồi! Khách đọc hiểu hết rồi đấy."]; }
      else { s.phase = "task"; s.taskQi = 0; s.taskAnswered = false; t3dBuildTaskQ(l); return; }
    } else if (id === "ask") {
      if (!s.flags.helpedMerchant) {
        s.talkLines = ["Tôi đang bận với bảng hiệu lắm — bạn dịch giúp tôi trước đã, rồi tôi kể cho nghe chuyện sáng nay."];
      } else if (s.found[1]) {
        s.talkLines = ["Trang ở Chợ bạn đã cầm rồi. Còn trang cuối ở Cổng Học viện — nhớ mang chìa khóa nhé!"];
      } else {
        s.found[1] = true; s.score += 10;
        var c2 = s.clueWords[1];
        s.talkLines = ["Sáng nay tôi nhặt được một trang ở Chợ — của bạn đây.", "📄 Trang 2: “" + c2.word + "” — " + c2.vi + " (tìm thấy ở Chợ)."];
      }
    } else if (id === "transfer") {
      s.flags.merchantHint = true;
      s.talkLines = ["À, sáng nay tôi thấy thủ thư đi qua Chợ, gió thổi tung cả chồng giấy. Có trang bay về phía Cổng Học viện đấy!", "“The wind blew the pages away.” — Gió đã thổi bay các trang đi."];
    }
  }
  s.talkView = "lines";
}
function t3dBuildTaskQ(l) {
  var s = l.t3d;
  var tw = s.taskWords[s.taskQi];
  if (!tw) { s.taskCur = null; return; }
  var opts = gameShuffle([tw.vi].concat(gameWordDistractors(tw.word, tw.vi, "en", 3)));
  s.taskCur = { word: tw.word, vi: tw.vi, opts: opts, a: opts.indexOf(tw.vi) };
  s.taskAnswered = false;
}
function t3dAnswerTask(l, idx) {
  var s = l.t3d; if (!s || !s.taskCur || s.taskAnswered) return;
  var q = s.taskCur;
  s.taskAnswered = true;
  if (idx === q.a) {
    if (!s.taskTried[s.taskQi]) { s.rightList.push({ w: q.word, vi: q.vi }); s.taskFirstTry++; s.score += 10; }
    s.taskMsg = "Đúng rồi! “" + q.word + "” nghĩa là “" + q.vi + "”.";
  } else {
    s.wrongCount++;
    s.wrongList.push({ w: q.word, vi: q.vi });
    s.taskMsg = "Chưa đúng — từ đúng là “" + q.word + "” nghĩa là “" + q.vi + "”. Từ này để ôn lại sau nhé.";
  }
  s.taskTried[s.taskQi] = true;
}
function t3dTaskNext(l) {
  var s = l.t3d; if (!s) return;
  s.taskQi++;
  if (s.taskQi >= 3) {
    s.flags.helpedMerchant = true; s.flags.hasKey = true;
    s.phase = "talk"; s.talkNpc = "merchant"; s.talkView = "lines";
    s.talkLines = ["Cảm ơn bạn nhiều! Bảng hiệu dịch xong rồi, khách đọc hiểu hết.", "Đây là chìa khóa cũ mở cổng Học viện — bạn cầm lấy. Sáng nay tôi nhặt được một trang ở Chợ, bạn hỏi tôi về trang đó nhé."];
    return;
  }
  t3dBuildTaskQ(l);
}
function t3dCanTalk(l, id) {
  var s = l.t3d; if (!s) return false;
  var sp = t3dSpot(id).p;
  return t3dNear(l, sp.x, sp.z);
}
function t3dCanChest(l) {
  var s = l.t3d; if (!s) return false;
  var sp = t3dSpot("chest").p;
  return t3dNear(l, sp.x, sp.z) && s.flags.hasKey && !s.found[2];
}
function t3dOpenChest(l) {
  var s = l.t3d; if (!s) return "";
  if (!t3dCanChest(l)) return "";
  s.found[2] = true; s.score += 10;
  var c = s.clueWords[2];
  s.banner = "📦 Mở rương! Trang cuối cùng: “" + c.word + "” — " + c.vi + " (tìm thấy ở Cổng Học viện). Đủ 3 trang rồi — mở bảng điều tra thôi!";
  return s.banner;
}
function t3dOpenBoard(l) {
  var s = l.t3d; if (!s) return;
  if (!s.statements.length) {
    s.statements = gameShuffle([0, 1, 2].map(function (i) {
      var c = s.clueWords[i];
      return { clue: i, text: c.prefix + ": “Một trang về “" + c.vi + "” ở " + c.place + ".”" };
    }));
  }
  s.phase = "board";
}
function t3dLink(l, ci, si) {
  var s = l.t3d; if (!s || s.phase !== "board" || s.boardDone) return;
  s.links[ci] = si;
}
function t3dCheckBoard(l) {
  var s = l.t3d; if (!s || s.phase !== "board") return;
  var msgs = [], wrong = 0, correct = 0;
  for (var i = 0; i < 3; i++) {
    var si = s.links[i];
    if (si === undefined || si === null) { msgs.push("Trang “" + s.clueWords[i].word + "” chưa nối với lời khai nào."); continue; }
    var st = s.statements[si];
    if (st && st.clue === i) { correct++; }
    else {
      wrong++;
      var viWord = s.clueWords[i].vi;
      var viStmt = st ? s.clueWords[st.clue].vi : "?";
      msgs.push("Nối “" + s.clueWords[i].word + "” với lời khai nói về “" + viStmt + "” là chưa khớp — “" + s.clueWords[i].word + "” nghĩa là “" + viWord + "”, khác nhau đấy. Thử lại nhé.");
      delete s.links[i];
    }
  }
  if (wrong > 0) s.wrongCount += wrong;
  if (correct === 3) {
    if (!s.boardDone) { s.boardDone = true; s.score += 30; }
    s.boardMsg = "Bảng đã khớp cả 3! Giờ trình bày kết luận cuối chương thôi.";
  } else if (msgs.length) {
    s.boardMsg = msgs.join(" ");
  } else {
    s.boardMsg = "";
  }
}
var T3D_CONC_OPTIONS = [
  { text: "Người bán hàng đã lấy các trang.", why: "Người bán hàng đã giúp bạn dịch bảng hiệu và tự tay đưa lại trang ông nhặt được ở Chợ — không có bằng chứng nào cho thấy ông lấy trộm." },
  { text: "Gió thổi bay các trang lúc thủ thư chuyển chúng từ Thư viện sang Học viện.", why: "" },
  { text: "Học viên giấu các trang để trêu thủ thư.", why: "Không có lời khai hay dấu vết nào nhắc tới học viên giấu trang — đừng kết tội khi không có bằng chứng nhé." }
];
function t3dStarsFor(frac) {
  if (typeof gameStarsFor === "function") { try { return gameStarsFor(frac); } catch (e) {} }
  return frac >= 0.9 ? 3 : (frac >= 0.6 ? 2 : (frac > 0 ? 1 : 0));
}
function t3dSubmitConc(l) {
  var s = l.t3d; if (!s || s.phase !== "conclusion") return;
  if (s.concChoice < 0) { s.concMsg = "Bạn chưa chọn kết luận nào — chọn một kết luận rồi trình bày nhé."; return; }
  if (s.concChoice !== 1) {
    s.wrongCount++;
    s.concMsg = "Kết luận này mâu thuẫn với bằng chứng: " + T3D_CONC_OPTIONS[s.concChoice].why + " Thử lại nhé.";
    return;
  }
  var hasDistractor = s.concEv.indexOf(4) >= 0;
  if (hasDistractor) {
    s.wrongCount++;
    s.concMsg = "“Dấu chân lạ ở Chợ” không có lời khai nào nhắc tới và không nằm trên đường đi của các trang — bỏ nó ra khỏi bằng chứng nhé.";
    return;
  }
  var supporting = s.concEv.filter(function (e) { return e >= 0 && e <= 3; }).length;
  if (supporting < 2) {
    s.wrongCount++;
    s.concMsg = "Cần ít nhất 2 bằng chứng ủng hộ kết luận — chọn thêm trang từ điển hoặc ghi chép của thủ thư nhé.";
    return;
  }
  s.score = s.score + 30;
  s.finalScore = Math.max(0, s.score - s.wrongCount * 5);
  s.finalStars = t3dStarsFor(s.finalScore / 120);
  s.phase = "end";
}
function t3dRewardStarsHTML(stars) {
  var n = stars || 0;
  var out = '<p class="rw-stars" data-t3d-stars="' + n + '"><span class="mut">Thang 3 sao: </span>';
  for (var i = 0; i < 3; i++) out += '<span class="rw-star-slot" data-t3d-slot="' + (i + 1) + '" style="font-size:34px">☆</span>';
  out += ' <span class="rw-star-count">' + n + '/3 sao</span></p>';
  return out;
}
function t3dAnimateRewardStars() {
  var box = null;
  try { box = document.querySelector("[data-t3d-stars]"); } catch (e) { box = null; }
  if (!box) return;
  var earned = parseInt(box.getAttribute("data-t3d-stars"), 10) || 0;
  var slots = box.querySelectorAll("[data-t3d-slot]");
  function fill(k) { for (var i = 0; i < slots.length; i++) if (i < k) slots[i].textContent = "⭐"; }
  for (var j = 0; j < earned; j++) (function (k) { setTimeout(function () { fill(k); }, 450 * k); })(j + 1);
  setTimeout(function () { fill(earned); }, 450 * earned + 200);
}

/* ---------- Phố 3D: dựng hình bằng code, không model/texture/ảnh ngoài ---------- */
function t3dSetVec(v, x, y, z) {
  if (!v) return;
  if (typeof v.set === "function") { try { v.set(x, y, z); return; } catch (e) {} }
  v.x = x; v.y = y; v.z = z;
}
function t3dBuildWorld(THREE) {
  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);
  var camera = new THREE.PerspectiveCamera(T3D_FOV, 16 / 9, 0.1, 200);
  t3dSetVec(camera.position, 0, 11, 14);
  if (typeof camera.lookAt === "function") camera.lookAt(0, 1, 0);
  var amb = new THREE.AmbientLight(0xffffff, 0.9);
  scene.add(amb);
  var sun = new THREE.DirectionalLight(0xfff2cc, 1);
  t3dSetVec(sun.position, 20, 30, 10);
  scene.add(sun);
  var mat = function (c) { return new THREE.MeshLambertMaterial({ color: c }); };
  var geoBox = new THREE.BoxGeometry(1, 1, 1);
  var geoHead = new THREE.SphereGeometry(0.42, 8, 6);
  var geoLeaf = new THREE.SphereGeometry(1, 8, 6);
  var geoTrunk = new THREE.CylinderGeometry(0.18, 0.22, 1.2, 6);
  var geoCloud = new THREE.SphereGeometry(1, 8, 6);
  var geoDot = new THREE.SphereGeometry(0.12, 6, 5);
  var geoDisc = new THREE.CircleGeometry(1, 20);
  var box = function (w, h, d, color, x, y, z) {
    var m = new THREE.Mesh(geoBox, mat(color));
    m.scale.x = w; m.scale.y = h; m.scale.z = d;
    t3dSetVec(m.position, x, y, z);
    return m;
  };
  var ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 70), mat(0x86c06c));
  ground.rotation.x = -Math.PI / 2;
  t3dSetVec(ground.position, 0, 0, 0);
  scene.add(ground);
  var plaza = new THREE.Mesh(geoDisc, mat(0xe8dcc0));
  plaza.rotation.x = -Math.PI / 2;
  plaza.scale.x = 9; plaza.scale.y = 9; plaza.scale.z = 1;
  t3dSetVec(plaza.position, 0, 0.02, 0);
  scene.add(plaza);
  var buildings = [];
  t3dBuildings().forEach(function (b) {
    var g = new THREE.Group();
    var main = box(6, 4, 5, b.color, 0, 2, 0);
    g.add(main);
    var roof = new THREE.Mesh(new THREE.CylinderGeometry(0, 4.6, 2, 4), mat(0x92400e));
    roof.rotation.y = Math.PI / 4;
    t3dSetVec(roof.position, 0, 5, 0);
    g.add(roof);
    var door = box(1.4, 2.2, 0.3, 0x3f2d20, 0, 1.1, 2.6);
    g.add(door);
    var pole = new THREE.Mesh(geoTrunk, mat(0x444444));
    pole.scale.x = 0.5; pole.scale.y = 2.5; pole.scale.z = 0.5;
    t3dSetVec(pole.position, 4.2, 1.5, 2.5);
    g.add(pole);
    var ball = new THREE.Mesh(geoHead, mat(b.color));
    t3dSetVec(ball.position, 4.2, 3.2, 2.5);
    g.add(ball);
    t3dSetVec(g.position, b.p.x, 0, b.p.z);
    scene.add(g);
    var ring = new THREE.Mesh(geoDisc, mat(0xf59e0b));
    ring.rotation.x = -Math.PI / 2;
    t3dSetVec(ring.position, b.p.x, 0.06, b.p.z);
    ring.visible = false;
    scene.add(ring);
    buildings.push({ id: b.id, name: b.name, npc: b.npc, x: b.p.x, z: b.p.z, color: b.color, group: g, ring: ring });
  });
  var trees = [];
  [[-18, -10], [-16, 8], [16, -10], [18, 8], [-8, 12], [8, -12]].forEach(function (pos, i) {
    var g = new THREE.Group();
    var trunk = new THREE.Mesh(geoTrunk, mat(0x8b5a2b));
    t3dSetVec(trunk.position, 0, 0.6, 0);
    g.add(trunk);
    var leaf = new THREE.Mesh(geoLeaf, mat(0x16a34a));
    t3dSetVec(leaf.position, 0, 1.8, 0);
    g.add(leaf);
    t3dSetVec(g.position, pos[0], 0, pos[1]);
    scene.add(g);
    trees.push({ group: g, foliage: leaf, phase: i * 1.1 });
  });
  var lamps = [];
  [[-6, -6], [6, -6], [-6, 6], [6, 6]].forEach(function (pos) {
    var g = new THREE.Group();
    var pole = new THREE.Mesh(geoTrunk, mat(0x444444));
    pole.scale.x = 0.4; pole.scale.y = 2.2; pole.scale.z = 0.4;
    t3dSetVec(pole.position, 0, 1.1, 0);
    g.add(pole);
    var head = new THREE.Mesh(geoHead, mat(0xfde68a));
    head.scale.x = 0.7; head.scale.y = 0.7; head.scale.z = 0.7;
    t3dSetVec(head.position, 0, 2.4, 0);
    g.add(head);
    t3dSetVec(g.position, pos[0], 0, pos[1]);
    scene.add(g);
    lamps.push(g);
  });
  var clouds = [];
  for (var ci = 0; ci < 4; ci++) {
    var cg = new THREE.Group();
    for (var pi = 0; pi < 3; pi++) {
      var puff = new THREE.Mesh(geoCloud, mat(0xffffff));
      puff.scale.x = 1.6; puff.scale.y = 0.8; puff.scale.z = 1;
      t3dSetVec(puff.position, pi * 1.6 - 1.6, pi * 0.3, 0);
      cg.add(puff);
    }
    t3dSetVec(cg.position, -30 + ci * 16, 12 + ci, -14 + ci * 3);
    scene.add(cg);
    clouds.push({ group: cg, speed: 0.5 + ci * 0.15 });
  }
  var avatar = new THREE.Group();
  var body = box(0.9, 1.1, 0.5, 0xf59e0b, 0, 1.05, 0);
  avatar.add(body);
  var head = new THREE.Mesh(geoHead, mat(0xfde68a));
  t3dSetVec(head.position, 0, 1.95, 0);
  avatar.add(head);
  var hat = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.3, 8), mat(0xb45309));
  t3dSetVec(hat.position, 0, 2.3, 0);
  avatar.add(hat);
  var legL = box(0.28, 0.7, 0.28, 0x92400e, -0.22, 0.35, 0);
  var legR = box(0.28, 0.7, 0.28, 0x92400e, 0.22, 0.35, 0);
  avatar.add(legL); avatar.add(legR);
  var armL = box(0.22, 0.7, 0.22, 0xf59e0b, -0.58, 1.05, 0);
  var armR = box(0.22, 0.7, 0.22, 0xf59e0b, 0.58, 1.05, 0);
  avatar.add(armL); avatar.add(armR);
  t3dSetVec(avatar.position, 0, 0, 0.94);
  scene.add(avatar);
  var blob = new THREE.Mesh(geoDisc, mat(0x1f2937));
  blob.rotation.x = -Math.PI / 2;
  blob.scale.x = 0.8; blob.scale.y = 0.8; blob.scale.z = 1;
  t3dSetVec(blob.position, 0, 0.05, 0.94);
  scene.add(blob);
  var particles = [];
  for (var di = 0; di < T3D_PARTICLE_MAX; di++) {
    var dm = new THREE.Mesh(geoDot, mat(0xd6b68c));
    dm.visible = false;
    scene.add(dm);
    particles.push({ mesh: dm, baseX: 0, phase: di * 0.7 });
  }
  return { scene: scene, camera: camera, avatar: avatar, legs: [legL, legR], arms: [armL, armR], blob: blob, buildings: buildings, trees: trees, lamps: lamps, clouds: clouds, particles: particles, sun: sun };
}
function t3dCreateRenderer(THREE, canvas) {
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, T3D_PIXEL_RATIO_CAP));
  renderer.shadowMap.enabled = false;
  return renderer;
}
function t3dSyncWorld(l, dtMs, nowMs) {
  var s = l.t3d; if (!s || !s.world) return;
  var w = s.world;
  var dt = Math.min(100, Math.max(0, dtMs || 16)) / 1000;
  var now = (typeof nowMs === "number") ? nowMs : Date.now();
  var t = now / 1000;
  t3dSetVec(w.avatar.position, s.px, s.moving ? Math.abs(Math.sin((s.animT || 0) * 0.02)) * 0.08 : Math.sin(t * 2.2) * 0.06, s.pz);
  if (s.moving) {
    var sw = Math.sin((s.animT || 0) * 0.02) * 0.5;
    w.legs[0].rotation.x = sw;
    w.legs[1].rotation.x = -sw;
    var dx = 0, dz = 0;
    if (s.keys.left) dx -= 1;
    if (s.keys.right) dx += 1;
    if (s.keys.up) dz -= 1;
    if (s.keys.down) dz += 1;
    if (!dx && !dz && s.tx !== null && s.tz !== null) { dx = s.tx - s.px; dz = s.tz - s.pz; }
    if (dx || dz) {
      var target = Math.atan2(dx, dz);
      var cur = s.faceAngle || 0, diff = target - cur;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      s.faceAngle = cur + diff * Math.min(1, dt * 10);
      w.avatar.rotation.y = s.faceAngle;
    }
  } else {
    w.legs[0].rotation.x = 0;
    w.legs[1].rotation.x = 0;
    w.arms[0].rotation.z = Math.sin(t * 2.2) * 0.05;
    w.arms[1].rotation.z = -Math.sin(t * 2.2) * 0.05;
  }
  t3dSetVec(w.blob.position, s.px, 0.05, s.pz);
  try {
    var cam = w.camera;
    var curX = (typeof cam.position.x === "number") ? cam.position.x : 0;
    var curY = (typeof cam.position.y === "number") ? cam.position.y : 11;
    var curZ = (typeof cam.position.z === "number") ? cam.position.z : 14;
    var k = Math.min(1, dt * 4);
    t3dSetVec(cam.position, curX + (s.px - curX) * k, curY + (11 - curY) * k, curZ + ((s.pz + 13) - curZ) * k);
    if (typeof cam.lookAt === "function") cam.lookAt(s.px, 1.2, s.pz);
  } catch (e) {}
  (w.clouds || []).forEach(function (c) {
    c.group.position.x += c.speed * dt;
    if (c.group.position.x > 40) c.group.position.x = -40;
  });
  (w.trees || []).forEach(function (tr) {
    tr.foliage.rotation.z = Math.sin(t * 1.5 + tr.phase) * 0.06;
  });
  (w.buildings || []).forEach(function (b) {
    var near = false;
    if (b.id === "chest") near = !s.found[2] && t3dNear(l, b.x, b.z);
    else near = t3dNear(l, b.x, b.z);
    b.ring.visible = near;
    if (near) { var sc = 1 + Math.sin(t * 4) * 0.15; b.ring.scale.x = sc; b.ring.scale.y = sc; }
  });
  t3dParticlesInit(s);
  (w.particles || []).forEach(function (p, i) {
    var st = s.particles[i];
    if (st && st.life > 0) {
      p.mesh.visible = true;
      t3dSetVec(p.mesh.position, st.x + Math.sin(t * 0.7 + p.phase) * 0.3, st.y, st.z);
    } else {
      p.mesh.visible = false;
    }
  });
  try { if (w.sun) w.sun.intensity = 1 + Math.sin(t * 0.8) * 0.08; } catch (e) {}
}
function t3dLoadThree() {
  return import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
}

/* ---------- Thế giới riêng: toàn màn hình, ẩn chrome của web ---------- */
var T3D_CHROME_SELECTORS = ["header", "#tabBar", "#app"];
function t3dWorldOverlay() {
  var el = null;
  try { el = document.getElementById("t3dWorld"); } catch (e) {}
  return el;
}
function t3dHideSiteExit(ov) {
  try {
    var gx = document.getElementById("gameWorldExit");
    if (!gx) return;
    if (ov && ov._t3dGameExit === undefined) ov._t3dGameExit = gx.style.display || "";
    gx.style.display = "none";
  } catch (e) {}
}
function t3dRestoreSiteExit(ov) {
  try {
    var gx = document.getElementById("gameWorldExit");
    if (gx && ov && ov._t3dGameExit !== undefined) gx.style.display = ov._t3dGameExit;
  } catch (e) {}
}
function t3dEnterWorld(l) {
  var s = l.t3d; if (!s) return null;
  var existing = t3dWorldOverlay();
  if (existing) { s.worldOn = true; t3dHideSiteExit(existing); return existing; }
  var ov = null;
  try {
    ov = document.createElement("div");
    ov.id = "t3dWorld";
    ov.setAttribute("data-t3d-world", "1");
    ov.style.cssText = "position:fixed;inset:0;top:0;left:0;right:0;bottom:0;width:100vw;height:100vh;z-index:9999;background:#87ceeb;overflow:auto;";
    ov.innerHTML = '<div id="t3dWorldInner"></div><div id="t3dVeil" style="position:fixed;inset:0;background:#000;opacity:1;pointer-events:none;z-index:10000;"></div>';
    document.body.appendChild(ov);
  } catch (e) { return null; }
  ov._t3dChrome = [];
  T3D_CHROME_SELECTORS.forEach(function (sel) {
    var els = [];
    try { els = document.querySelectorAll(sel); } catch (e) {}
    for (var i = 0; i < els.length; i++) {
      ov._t3dChrome.push({ el: els[i], display: els[i].style.display || "" });
      els[i].style.display = "none";
    }
  });
  try { document.body.style.overflow = "hidden"; } catch (e) {}
  t3dHideSiteExit(ov);
  s.worldOn = true;
  return ov;
}
function t3dExitWorld(l) {
  var s = l ? l.t3d : null;
  t3dStopLoop(l);
  var ov = t3dWorldOverlay();
  if (ov) {
    var recs = ov._t3dChrome || [];
    recs.forEach(function (rec) { try { rec.el.style.display = rec.display; } catch (e) {} });
    t3dRestoreSiteExit(ov);
    try { if (ov.parentNode) ov.parentNode.removeChild(ov); } catch (e) {}
  }
  try { document.body.style.overflow = ""; } catch (e) {}
  if (s) s.worldOn = false;
  if (typeof backFromLesson === "function") { try { backFromLesson(); } catch (e) {} }
  if (typeof go === "function") { try { go("entertainment"); } catch (e) {} }
}
function t3dWorldInner() {
  var el = null;
  try { el = document.getElementById("t3dWorldInner"); } catch (e) {}
  return el;
}
function t3dExitButtonHTML() {
  return '<button class="btn" id="t3dExit" data-t3d-exit="1">🚪 Thoát về trang web</button>';
}
function t3dWireExit(l) {
  var b = null;
  try { b = document.getElementById("t3dExit"); } catch (e) {}
  if (b) b.onclick = function () { t3dExitWorld(l); };
}
function t3dWorldOn(l) { return !!(l && l.t3d && l.t3d.worldOn && t3dWorldOverlay()); }

/* ---------- Chuyển cảnh kiểu phim: fade nội suy, không cắt cứng ---------- */
function t3dVeilEl() {
  var el = null;
  try { el = document.getElementById("t3dVeil"); } catch (e) {}
  return el;
}
function t3dStartFade(l, to, durMs) {
  var s = l.t3d; if (!s) return;
  s.fadeFrom = (typeof s.fadeOpacity === "number") ? s.fadeOpacity : 0;
  s.fadeTo = to;
  s.fadeT = 0;
  s.fadeDur = Math.max(1, durMs || 400);
}
function t3dStepFade(l, dtMs) {
  var s = l.t3d; if (!s) return s ? s.fadeOpacity : 0;
  if (s.fadeT < s.fadeDur) {
    s.fadeT = Math.min(s.fadeDur, s.fadeT + (dtMs || 16));
    var p = s.fadeT / s.fadeDur;
    var smooth = p * p * (3 - 2 * p);
    s.fadeOpacity = s.fadeFrom + (s.fadeTo - s.fadeFrom) * smooth;
  } else {
    s.fadeOpacity = s.fadeTo;
  }
  var veil = t3dVeilEl();
  if (veil) { try { veil.style.opacity = String(s.fadeOpacity); } catch (e) {} }
  return s.fadeOpacity;
}
function t3dFadeIn(l, durMs) {
  var s = l.t3d; if (!s) return;
  s.fadeOpacity = 1;
  var veil = t3dVeilEl();
  if (veil) { try { veil.style.opacity = "1"; } catch (e) {} }
  t3dStartFade(l, 0, durMs || 400);
}
function t3dStopLoop(l) {
  if (!l || !l.t3d) return;
  l.t3d.loopOn = false;
  try { if (l.t3d.raf) { if (window.cancelAnimationFrame) window.cancelAnimationFrame(l.t3d.raf); else clearTimeout(l.t3d.raf); } } catch (e) {}
  l.t3d.raf = 0;
  if (l.t3d.keyHandler) { try { document.removeEventListener("keydown", l.t3d.keyHandler); } catch (e) {} l.t3d.keyHandler = null; }
  if (l.t3d.keyUpHandler) { try { document.removeEventListener("keyup", l.t3d.keyUpHandler); } catch (e) {} l.t3d.keyUpHandler = null; }
  l.t3d.keyBound = false;
}
function t3dStartLoop(l) {
  if (!l || !l.t3d || l.t3d.loopOn) return;
  l.t3d.loopOn = true;
  var raf = window.requestAnimationFrame || function (cb) { return setTimeout(function () { cb(Date.now()); }, 32); };
  var last = Date.now();
  var tick = function (now) {
    if (!l.t3d || !l.t3d.loopOn) return;
    var dt = Math.min(100, Math.max(0, (now || Date.now()) - last)); last = now || Date.now();
    var nowMs = now || Date.now();
    if (l.t3d.phase === "play") { t3dStep(l, dt); t3dUpdateUI(l); }
    t3dStepFade(l, dt);
    t3dSyncWorld(l, dt, nowMs);
    try { if (l.t3d.renderer && l.t3d.world) l.t3d.renderer.render(l.t3d.world.scene, l.t3d.world.camera); } catch (e) {}
    l.t3d.raf = raf(tick);
  };
  l.t3d.raf = raf(tick);
}
function t3dEnsure3D(l) {
  if (!l.t3d) return;
  t3dStartLoop(l);
  t3dLoadThree().then(function (THREE) {
    if (!l.t3d) return;
    l.t3d.three = THREE;
    l.t3d.world = t3dBuildWorld(THREE);
    var cv = null;
    try { cv = document.getElementById("t3dCanvas"); } catch (e) {}
    if (cv) {
      try {
        l.t3d.renderer = t3dCreateRenderer(THREE, cv);
        l.t3d.renderer.setSize(cv.clientWidth || 640, cv.clientHeight || 360);
      } catch (e) {}
    }
  }).catch(function () {
    var w = null;
    try { w = document.getElementById("t3dBanner"); } catch (e) {}
    if (w) w.textContent = "Chưa tải được thư viện 3D — kiểm tra mạng rồi bấm Chơi lại.";
  });
}

/* ---------- Màn hình: sân khấu 3D sống sau mọi bảng hội thoại ---------- */
function t3dUpdateUI(l) {
  var s = l.t3d; if (!s) return;
  var hud = null, obj = null, bn = null;
  try { hud = document.getElementById("t3dHud"); } catch (e) {}
  try { obj = document.getElementById("t3dObj"); } catch (e) {}
  try { bn = document.getElementById("t3dBanner"); } catch (e) {}
  if (hud) hud.textContent = "📄 Trang đã tìm: " + t3dClueCount(l) + "/3 · Điểm: " + s.score;
  if (obj) obj.textContent = t3dObjective(l);
  if (bn && s.banner) bn.textContent = s.banner;
  var b1 = null, b2 = null, b3 = null, b4 = null;
  try { b1 = document.getElementById("t3dTalkLib"); } catch (e) {}
  try { b2 = document.getElementById("t3dTalkMer"); } catch (e) {}
  try { b3 = document.getElementById("t3dChest"); } catch (e) {}
  try { b4 = document.getElementById("t3dBoard"); } catch (e) {}
  if (b1) b1.disabled = !t3dCanTalk(l, "librarian");
  if (b2) b2.disabled = !t3dCanTalk(l, "merchant");
  if (b3) b3.disabled = !t3dCanChest(l);
  if (b4) b4.disabled = s.boardDone ? false : t3dClueCount(l) < 3;
}
function t3dBindKeys(l) {
  var s = l.t3d; if (!s || s.keyBound) return;
  s.keyHandler = function (ev) {
    if (!l.t3d || l.t3d.phase !== "play") return;
    var k = ev.key;
    if (k === "ArrowLeft" || k === "ArrowRight" || k === "ArrowUp" || k === "ArrowDown") {
      try { ev.preventDefault(); } catch (e) {}
    }
    t3dKeyDown(l, k);
  };
  s.keyUpHandler = function (ev) { t3dKeyUp(l, ev.key); };
  try { document.addEventListener("keydown", s.keyHandler); } catch (e) {}
  try { document.addEventListener("keyup", s.keyUpHandler); } catch (e) {}
  s.keyBound = true;
}
function t3dRenderIntro(l) {
  t3dEnterWorld(l);
  var app = t3dWorldInner();
  if (!app) return;
  var s = l.t3d;
  var setInfo = "";
  if (!s || s.noSet) setInfo = "<p>Chưa có bộ từ nào đủ 6 thẻ để chơi chương này — bạn học thêm vài thẻ rồi quay lại nhé.</p>";
  else setInfo = "<p class=\"mut\">Chơi bằng bộ từ: " + t3dEsc(s.setTopic) + ".</p>";
  app.innerHTML = '<div id="t3dTouch" style="position:relative;min-height:100vh">'
    + '<canvas id="t3dCanvas" width="640" height="360" style="position:absolute;inset:0;width:100%;height:100%;background:#87ceeb"></canvas>'
    + '<div class="qblock" style="position:relative;background:rgba(255,255,255,0.88)"><h2>🏙️ Phố 3D — Thành phố Ngôn Ngữ</h2>'
    + '<p>Đi bộ thật trong phố 3 chiều: tới Thư viện, Chợ, Cổng Học viện, nói chuyện với người dân, tìm 3 trang từ điển rồi phá án. Chơi một mình trên máy tính.</p>'
    + '<p>Điều khiển: bàn phím WASD hoặc phím mũi tên để đi; bấm vào tòa nhà để tự đi tới đó; đứng gần người dân hoặc rương thì nút hành động mới sáng. Khách chơi được, tiến trình chỉ giữ trong ván này.</p>'
    + setInfo
    + '<div class="row">' + (s && !s.noSet ? '<button class="btn btn-primary" id="t3dBegin">🏙️ Bắt đầu Chương 1</button>' : '') + t3dExitButtonHTML() + '</div>'
    + '<div id="t3dPanel"></div></div></div>';
  t3dWireExit(l);
  var bb = null;
  try { bb = document.getElementById("t3dBegin"); } catch (e) {}
  if (bb) bb.onclick = function () { s.phase = "play"; t3dRender(l); };
  t3dFadeIn(l, 500);
  t3dEnsure3D(l);
}
function t3dRenderPlay(l) {
  t3dEnterWorld(l);
  var app = t3dWorldInner();
  if (!app) return;
  var s = l.t3d;
  var boardLabel = s.boardDone ? "📋 Trình bày kết luận" : "🔍 Mở bảng điều tra";
  app.innerHTML = '<div class="qblock" style="margin:0;border-radius:0;min-height:100vh"><div class="row" style="justify-content:space-between">'
    + '<span id="t3dHud">📄 Trang đã tìm: 0/3 · Điểm: 0</span>' + t3dExitButtonHTML() + '</div>'
    + '<p id="t3dObj" class="mut"></p><p id="t3dBanner" class="mut"></p>'
    + '<div id="t3dTouch" style="position:relative;margin-top:10px">'
    + '<canvas id="t3dCanvas" width="640" height="360" style="width:100%;height:calc(100vh - 160px);border-radius:12px;background:#87ceeb"></canvas>'
    + '<div id="t3dPanel" style="display:none"></div></div>'
    + '<div class="row" style="margin-top:10px"><button class="btn" id="t3dTalkLib">💬 Nói chuyện với Thủ thư</button><button class="btn" id="t3dTalkMer">💬 Nói chuyện với Người bán hàng</button><button class="btn" id="t3dChest">📦 Mở rương ở Cổng Học viện</button><button class="btn btn-primary" id="t3dBoard">' + boardLabel + '</button></div>'
    + '<p class="mut">WASD / phím mũi tên để đi, bấm vào tòa nhà để tự đi tới đó — đứng gần người dân hoặc rương thì nút hành động mới sáng.</p></div>';
  t3dWireExit(l);
  var wire = function (id, fn) { var b = null; try { b = document.getElementById(id); } catch (e) {} if (b) b.onclick = fn; };
  wire("t3dTalkLib", function () { if (!t3dCanTalk(l, "librarian")) return; s.phase = "talk"; s.talkNpc = "librarian"; s.talkView = "hub"; t3dRender(l); });
  wire("t3dTalkMer", function () { if (!t3dCanTalk(l, "merchant")) return; s.phase = "talk"; s.talkNpc = "merchant"; s.talkView = "hub"; t3dRender(l); });
  wire("t3dChest", function () { var msg = t3dOpenChest(l); if (msg) { t3dUpdateUI(l); } });
  wire("t3dBoard", function () {
    if (s.boardDone) { s.phase = "conclusion"; t3dRender(l); }
    else if (t3dClueCount(l) >= 3) { t3dOpenBoard(l); t3dRender(l); }
  });
  var cv = null;
  try { cv = document.getElementById("t3dCanvas"); } catch (e) {}
  if (cv) cv.onclick = function (e) {
    var r = null;
    try { r = cv.getBoundingClientRect(); } catch (e) {}
    if (!r || !r.width || !r.height) return;
    var nx = (e.clientX - r.left) / r.width * 2 - 1;
    var ny = 1 - (e.clientY - r.top) / r.height * 2;
    var w = s.world;
    if (!w) return;
    var cam = w.camera;
    var cp = cam.position;
    var look = { x: s.px, y: 1.2, z: s.pz };
    var pt = t3dGroundPointFromNDC({ pos: { x: cp.x, y: cp.y, z: cp.z }, look: look }, nx, ny, r.width / r.height);
    if (pt) { t3dClickGround(l, pt.x, pt.z); t3dUpdateUI(l); }
  };
  t3dBindKeys(l);
  t3dUpdateUI(l);
  t3dFadeIn(l, 400);
  t3dEnsure3D(l);
}
function t3dRenderPanel(l) {
  var s = l.t3d; if (!s) return;
  var panel = null;
  try { panel = document.getElementById("t3dPanel"); } catch (e) {}
  if (!panel) return;
  if (s.phase === "play" || s.phase === "intro") { panel.innerHTML = ""; panel.style.display = "none"; return; }
  panel.style.display = "block";
  panel.style.cssText = "position:absolute;inset:0;display:flex;align-items:flex-start;justify-content:center;background:rgba(0,0,0,0.35);z-index:5;overflow:auto;padding:16px;";
  var html = "";
  if (s.phase === "talk") {
    var npc = t3dSpot(s.talkNpc === "merchant" ? "merchant" : "librarian");
    if (s.talkView === "lines") {
      html = '<div class="qblock" style="max-width:640px;width:100%"><h3>' + t3dEsc(npc.npc) + '</h3>'
        + s.talkLines.map(function (t) { return "<p>" + t3dEsc(t) + "</p>"; }).join("")
        + '<div class="row"><button class="btn btn-primary" id="t3dTalkBack">← Quay lại nói chuyện</button></div></div>';
    } else {
      var intro = "";
      if (s.talkNpc === "librarian" && !s.flags.askedTransfer && t3dClueCount(l) === 0) intro = '<p><i>“Oh no! The dictionary pages are gone!”</i><br>Ôi không! Các trang từ điển biến mất rồi! Sáng nay tôi chuyển sách thì gió thổi bay mất mấy trang. Bạn giúp tôi tìm lại nhé?</p>';
      else if (s.talkNpc === "merchant" && !s.flags.helpedMerchant) intro = '<p><i>“Hello! Can you help me?”</i><br>Chào bạn! Bảng hiệu của quán tôi viết bằng tiếng Anh mà khách không hiểu. Bạn dịch giúp tôi 3 từ nhé, rồi tôi kể cho nghe chuyện sáng nay.</p>';
      else intro = '<p class="mut">Bạn muốn hỏi gì ' + t3dEsc(npc.npc) + '?</p>';
      html = '<div class="qblock" style="max-width:640px;width:100%"><h3>' + t3dEsc(npc.npc) + '</h3><div class="row" style="align-items:flex-start">'
        + '<img src="' + T3D_IMG_GUIDE + '" alt="Nhân vật dẫn đường" style="width:96px;height:96px;object-fit:cover;border-radius:50%;border:3px solid #D97706;flex:none" onerror="this.style.display=\'none\'">'
        + '<div style="flex:1">' + intro + '<div class="row">' + t3dTalkOptions(l, s.talkNpc).map(function (o) {
          return '<button class="btn" data-t3dopt="' + o.id + '">' + t3dEsc(o.label) + '</button>';
        }).join("") + '</div></div></div>'
        + '<div class="row" style="margin-top:10px"><button class="btn" id="t3dTalkClose">← Quay lại phố</button></div></div>';
    }
  } else if (s.phase === "task") {
    var q = s.taskCur;
    html = '<div class="qblock" style="max-width:640px;width:100%"><h3>🛍️ Dịch bảng hiệu — từ ' + (s.taskQi + 1) + '/3</h3>';
    if (!q) html += '<p>Không còn từ nào — quay lại nói chuyện nhé.</p>';
    else {
      html += '<p>“' + t3dEsc(q.word) + '” nghĩa là gì?</p><div class="row">' + q.opts.map(function (o, i) {
        return '<button class="btn" data-t3dans="' + i + '"' + (s.taskAnswered ? ' disabled' : '') + '>' + t3dEsc(o) + '</button>';
      }).join("") + '</div>';
      if (s.taskAnswered) html += '<p>' + t3dEsc(s.taskMsg || "") + '</p><div class="row"><button class="btn btn-primary" id="t3dTaskNext">' + (s.taskQi >= 2 ? 'Nhận chìa khóa' : 'Từ tiếp theo') + '</button></div>';
      else html += '<p class="mut">Trả lời sai không sao — quán vẫn dịch xong.</p>';
    }
    html += '<div class="row" style="margin-top:10px"><button class="btn" id="t3dTalkClose">← Quay lại phố</button></div></div>';
  } else if (s.phase === "board") {
    html = '<div class="qblock" style="max-width:720px;width:100%"><h3>🔍 Bảng điều tra</h3><p class="mut">Bấm vào một trang, rồi bấm vào lời khai nói về đúng trang đó.</p>';
    html += '<p><button class="btn" id="t3dBoardNotes">' + (s.showNotes ? 'Ẩn nghĩa các từ' : 'Xem lại nghĩa các từ (sổ tay)') + '</button></p>';
    html += '<div class="row"><div style="flex:1"><h4>Trang từ điển</h4>' + [0, 1, 2].map(function (i) {
      var c = s.clueWords[i];
      var linked = s.links[i] !== undefined && s.links[i] !== null;
      var st = linked ? 'background:#EAF7F0' : (s.boardSel === i ? 'outline:3px solid #D97706;background:#FFF8E1' : 'background:#fff');
      return '<p><button class="btn" data-t3dclue="' + i + '" style="' + st + ';width:100%;text-align:left">📄 ' + t3dEsc(c.word) + (s.showNotes ? ' — ' + t3dEsc(c.vi) : '') + (linked ? ' → lời khai ' + (s.links[i] + 1) : '') + '</button></p>';
    }).join("") + '</div><div style="flex:1"><h4>Lời khai</h4>' + s.statements.map(function (st, j) {
      var usedBy = -1;
      for (var i = 0; i < 3; i++) if (s.links[i] === j) usedBy = i;
      var stl = usedBy >= 0 ? 'background:#EAF7F0' : 'background:#fff';
      return '<p><button class="btn" data-t3dstmt="' + j + '" style="' + stl + ';width:100%;text-align:left">' + (j + 1) + '. ' + t3dEsc(st.text) + (usedBy >= 0 ? ' ← trang “' + t3dEsc(s.clueWords[usedBy].word) + '”' : '') + '</button></p>';
    }).join("") + '</div></div>';
    if (s.boardMsg) html += '<p>' + t3dEsc(s.boardMsg) + '</p>';
    if (s.boardDone) html += '<div class="row"><button class="btn btn-primary" id="t3dToConc">📋 Trình bày kết luận</button></div>';
    else html += '<div class="row"><button class="btn btn-primary" id="t3dBoardCheck">✓ Kiểm tra bảng</button></div>';
    html += '<div class="row" style="margin-top:10px"><button class="btn" id="t3dTalkClose">← Quay lại phố</button></div></div>';
  } else if (s.phase === "conclusion") {
    var evLabels = [0, 1, 2].map(function (i) {
      var c = s.clueWords[i];
      return "Trang từ điển: “" + c.word + "” — " + c.vi + " (tìm thấy ở " + c.place + ")";
    });
    evLabels.push("Ghi chép của thủ thư: chuyển sách từ Thư viện sang Học viện, gió rất to");
    evLabels.push("Dấu chân lạ ở Chợ");
    html = '<div class="qblock" style="max-width:640px;width:100%"><h3>📋 Kết luận cuối chương</h3>'
      + '<p class="mut">Tóm tắt vụ án: thủ thư chuyển sách từ Thư viện sang Học viện, đi qua Chợ rồi tới Cổng Học viện, gió rất to. 3 trang được tìm thấy ở Thư viện, Chợ và Cổng Học viện.</p>'
      + '<p><b>Chuyện gì đã xảy ra với các trang từ điển?</b></p>';
    html += T3D_CONC_OPTIONS.map(function (o, i) {
      return '<p><label><input type="radio" name="t3dConc" value="' + i + '"' + (s.concChoice === i ? ' checked' : '') + '> ' + t3dEsc(o.text) + '</label></p>';
    }).join("");
    html += '<p><b>Chọn 2–4 bằng chứng ủng hộ kết luận:</b></p>';
    html += evLabels.map(function (t, i) {
      return '<p><label><input type="checkbox" data-t3dev="' + i + '"' + (s.concEv.indexOf(i) >= 0 ? ' checked' : '') + '> ' + t3dEsc(t) + '</label></p>';
    }).join("");
    if (s.concMsg) html += '<p>' + t3dEsc(s.concMsg) + '</p>';
    html += '<div class="row"><button class="btn btn-primary" id="t3dSubmitConc">✓ Trình bày kết luận</button><button class="btn" id="t3dTalkClose">← Quay lại phố</button></div></div>';
  } else if (s.phase === "end") {
    html = '<div class="qblock" style="max-width:640px;width:100%"><h2>🎉 Phá án thành công!</h2>'
      + '<p>Đúng rồi! Các trang bị gió thổi bay trên đường chuyển sách và rơi rải rác ở Thư viện, Chợ và Cổng Học viện — bạn đã nối đủ bằng chứng.</p>'
      + '<p>Điểm: <b>' + s.finalScore + '</b></p>' + t3dRewardStarsHTML(s.finalStars)
      + '<p class="mut">Trang đã tìm: ' + s.clueWords.map(function (c) { return c.word + " — " + c.vi; }).join("; ") + '</p>'
      + '<div class="row"><button class="btn btn-primary" id="t3dAgain">🔁 Chơi lại Chương 1</button>' + t3dExitButtonHTML() + '</div></div>';
  }
  panel.innerHTML = html;
  var closeBtn = null;
  try { closeBtn = document.getElementById("t3dTalkClose"); } catch (e) {}
  if (closeBtn) closeBtn.onclick = function () { s.phase = "play"; t3dRender(l); };
  var backBtn = null;
  try { backBtn = document.getElementById("t3dTalkBack"); } catch (e) {}
  if (backBtn) backBtn.onclick = function () { s.talkView = "hub"; t3dRender(l); };
  panel.querySelectorAll("[data-t3dopt]").forEach(function (b) { b.onclick = function () { t3dChooseOpt(l, s.talkNpc, b.getAttribute("data-t3dopt")); t3dRender(l); }; });
  panel.querySelectorAll("[data-t3dans]").forEach(function (b) { b.onclick = function () { t3dAnswerTask(l, parseInt(b.getAttribute("data-t3dans"), 10)); t3dRender(l); }; });
  var nx = null;
  try { nx = document.getElementById("t3dTaskNext"); } catch (e) {}
  if (nx) nx.onclick = function () { t3dTaskNext(l); t3dRender(l); };
  var nb = null;
  try { nb = document.getElementById("t3dBoardNotes"); } catch (e) {}
  if (nb) nb.onclick = function () { s.showNotes = !s.showNotes; t3dRender(l); };
  panel.querySelectorAll("[data-t3dclue]").forEach(function (b) { b.onclick = function () { if (s.boardDone) return; s.boardSel = parseInt(b.getAttribute("data-t3dclue"), 10); t3dRender(l); }; });
  panel.querySelectorAll("[data-t3dstmt]").forEach(function (b) { b.onclick = function () { if (s.boardDone || s.boardSel < 0) return; t3dLink(l, s.boardSel, parseInt(b.getAttribute("data-t3dstmt"), 10)); t3dRender(l); }; });
  var ck = null;
  try { ck = document.getElementById("t3dBoardCheck"); } catch (e) {}
  if (ck) ck.onclick = function () { t3dCheckBoard(l); t3dRender(l); };
  var tc = null;
  try { tc = document.getElementById("t3dToConc"); } catch (e) {}
  if (tc) tc.onclick = function () { s.phase = "conclusion"; t3dRender(l); };
  panel.querySelectorAll('input[name="t3dConc"]').forEach(function (r) { r.onchange = function () { s.concChoice = parseInt(r.value, 10); }; });
  panel.querySelectorAll("[data-t3dev]").forEach(function (c) { c.onchange = function () { var v = parseInt(c.getAttribute("data-t3dev"), 10); if (c.checked) { if (s.concEv.indexOf(v) < 0) s.concEv.push(v); } else { s.concEv = s.concEv.filter(function (e) { return e !== v; }); } }; });
  var sc = null;
  try { sc = document.getElementById("t3dSubmitConc"); } catch (e) {}
  if (sc) sc.onclick = function () { t3dSubmitConc(l); t3dRender(l); };
  var ag = null;
  try { ag = document.getElementById("t3dAgain"); } catch (e) {}
  if (ag) ag.onclick = function () { t3dNewGame(l); t3dRender(l); };
  t3dWireExit(l);
  if (s.phase === "end") t3dAnimateRewardStars();
}
function t3dRender(l) {
  if (!l.t3d) t3dNewGame(l);
  if (!l.t3d || l.t3d.noSet || l.t3d.phase === "intro") { t3dRenderIntro(l); return; }
  var hasCanvas = false;
  try { hasCanvas = !!document.getElementById("t3dCanvas"); } catch (e) {}
  if (!hasCanvas) { t3dRenderPlay(l); }
  else { t3dUpdateUI(l); }
  if (!l.t3d.loopOn) t3dStartLoop(l);
  t3dRenderPanel(l);
}

/* API dùng chung cho UI và probe kiểm chứng. */
window.Town3D = {
  adapter: t3dAdapterItems,
  pickSet: t3dPickSet,
  newGame: t3dNewGame,
  clueCount: t3dClueCount,
  objective: t3dObjective,
  near: t3dNear,
  dist: t3dDist,
  from2D: t3dFrom2D,
  buildings: t3dBuildings,
  spot: t3dSpot,
  snapTarget: t3dSnapTarget,
  clickGround: t3dClickGround,
  groundPointFromNDC: t3dGroundPointFromNDC,
  step: t3dStep,
  keyDir: t3dKeyDir,
  keyDown: t3dKeyDown,
  keyUp: t3dKeyUp,
  talkOptions: t3dTalkOptions,
  chooseOpt: t3dChooseOpt,
  buildTaskQ: t3dBuildTaskQ,
  answerTask: t3dAnswerTask,
  taskNext: t3dTaskNext,
  canTalk: t3dCanTalk,
  canChest: t3dCanChest,
  openChest: t3dOpenChest,
  openBoard: t3dOpenBoard,
  link: t3dLink,
  checkBoard: t3dCheckBoard,
  submitConc: t3dSubmitConc,
  starsFor: t3dStarsFor,
  rewardStarsHTML: t3dRewardStarsHTML,
  animateStars: t3dAnimateRewardStars,
  buildWorld: t3dBuildWorld,
  createRenderer: t3dCreateRenderer,
  syncWorld: t3dSyncWorld,
  enterWorld: t3dEnterWorld,
  exitWorld: t3dExitWorld,
  worldOn: t3dWorldOn,
  chromeSelectors: T3D_CHROME_SELECTORS,
  startFade: t3dStartFade,
  stepFade: t3dStepFade,
  fadeIn: t3dFadeIn,
  stopLoop: t3dStopLoop,
  startLoop: t3dStartLoop,
  updateUI: t3dUpdateUI,
  render: t3dRender,
  renderIntro: t3dRenderIntro,
  renderPlay: t3dRenderPlay,
  renderPanel: t3dRenderPanel,
  pixelRatioCap: T3D_PIXEL_RATIO_CAP,
  speed: T3D_SPEED,
  nearRadius: T3D_NEAR,
  concOptions: T3D_CONC_OPTIONS
};
