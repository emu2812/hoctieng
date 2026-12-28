/* ---------- THỊ TRẤN 3D — g71_town.js (v325) ----------
   Thị trấn là LỚP PHỦ trên web (không phải app riêng): mở bằng
   G71.openStage, thoát bằng nút #g71Exit / Esc / closeStage là web hiện
   lại nguyên vẹn. Lazy-load: file này CHỈ nạp khi bấm "Vào thị trấn"
   (xem openTown() trong index.html); web vẫn nhẹ khi chưa vào.
   Engine 3D: Three.js r147 VENDOR nội bộ (assets/three.min.js, UMD,
   cùng origin nên chạy offline qua sw.js) — KHÔNG dùng CDN. Nạp lười
   assets/three.min.js khi mở 3D; nếu tải/vendor lỗi hoặc không có WebGL
   thì rơi xuống bản 2D cùng dữ liệu (không bịa, không chặn người học).
   Ngân sách hiệu năng (máy yếu TECNO, theo mẫu runner): pixel ratio
   tối đa 1.75, antialias TẮT, vật liệu Lambert, không shadow map,
   geometry/material tái dùng, không tạo mới trong vòng lặp.
   DỮ LIỆU THẬT, không mẫu: từ/câu lấy từ G71.pool() (kho thật của track
   đang học); thẻ đến hạn qua dueCountAll(track); việc tiếp theo qua
   sessionTarget()/openSessionTarget(); thưởng = XP thật qua awardXp();
   giọng NPC qua speakAuto() (EN có mp3; ZH/KO chưa có mp3 nào nên rơi
   xuống Google TTS — xem báo cáo v325). Mọi người học giả lập đều là
   bot và được ghi rõ là bot. Không multiplayer (GitHub Pages tĩnh
   không làm được). */
(function () {
  "use strict";

  var TOWN_SPEED = 6;            /* đơn vị/giây, đi bộ trong phố */
  var TOWN_NEAR = 4;             /* bán kính đứng gần tòa nhà/NPC */
  var TOWN_PIXEL_CAP = 1.75;
  var TOWN_FOV = 60;
  var TOWN_THREE_SRC = "assets/three.min.js";
  var XP_WORD = 2, XP_GREET = 5, XP_CHEST = 10, XP_ALL_TASKS = 5;

  /* 7 tòa nhà trong phố (đi dọc trục đường từ đầu phố tới Trường học).
     Tòa nhà chỉ là cửa vào: bấm vào là mở màn học 2D đã có của web. */
  var BUILDINGS = [
    { id: "library", name: "Thư viện", npc: "Thủ thư", color: 0x8b5cf6, x: -7.5, z: 8, act: "review", actLabel: "Vào ôn từ" },
    { id: "cafe", name: "Quán cà phê", npc: "Chủ quán", color: 0xf59e0b, x: 7.5, z: 8, act: "roleplay", actLabel: "Vào trò chuyện" },
    { id: "cinema", name: "Rạp chiếu", npc: "Người soát vé", color: 0xef4444, x: 7.5, z: -2, act: "listen", actLabel: "Vào xem nghe" },
    { id: "park", name: "Công viên", npc: "Bạn cùng phố", color: 0x22c55e, x: -7.5, z: -2, act: "speak", actLabel: "Vào luyện nói" },
    { id: "market", name: "Chợ", npc: "Người bán hàng", color: 0x10b981, x: 7.5, z: -12, act: "native", actLabel: "Vào chợ nói chuyện" },
    { id: "playground", name: "Khu vui chơi", npc: "Trọng tài", color: 0xec4899, x: -7.5, z: -12, act: "games", actLabel: "Vào chơi game" },
    { id: "school", name: "Trường học", npc: "Cô giáo", color: 0x3b82f6, x: 0, z: -20, act: "lesson", actLabel: "Vào học tiếp" }
  ];
  /* Rương quà NHÌN THẤY ĐƯỢC ngay khung đầu: bên phải quảng trường,
     gần chợ, trước mặt khi vừa vào phố (x=5.2, z=5). */
  var CHEST_POS = { x: 5.2, z: 5 };
  var BILLBOARD_POS = { x: -5.2, z: 10 };
  /* 5 NPC người bản xứ (bot — ghi rõ trong bong bóng thoại). */
  var NPCS = [
    { id: "teacher", name: "Cô giáo", building: "school", x: 2.2, z: -16.5, color: 0x3b82f6 },
    { id: "librarian", name: "Thủ thư", building: "library", x: -5.2, z: 8, color: 0x8b5cf6 },
    { id: "merchant", name: "Người bán hàng", building: "market", x: 5.2, z: -12, color: 0x10b981 },
    { id: "barista", name: "Chủ quán", building: "cafe", x: 5.2, z: 8, color: 0xf59e0b },
    { id: "friend", name: "Bạn cùng phố", building: "park", x: -5.2, z: -2, color: 0x22c55e }
  ];
  var COUNTRIES = [
    { track: "en", name: "Anh", flag: "🇬🇧", label: "Tiếng Anh · IELTS" },
    { track: "zh", name: "Trung Quốc", flag: "🇨🇳", label: "Tiếng Trung · HSK" },
    { track: "tp", name: "Hàn Quốc", flag: "🇰🇷", label: "Tiếng Hàn · TOPIK" }
  ];
  var DAY_EVENTS = [
    "Hôm nay: sạp chợ chỉ mở hôm nay — ghé Chợ chào người bán hàng nhé!",
    "Hôm nay: đêm phim ở Rạp chiếu — vào nghe một đoạn rồi kể lại nhé!",
    "Hôm nay: công viên có trò nhặt từ bay — nhặt đủ 3 từ được +XP nhé!"
  ];

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function trackKey() {
    try { if (typeof G71 !== "undefined" && G71.trackKey) return G71.trackKey() || "en"; } catch (e) {}
    try { return (typeof state !== "undefined" && state && state.track) || "en"; } catch (e) { return "en"; }
  }
  function todayStr() {
    try { if (typeof window !== "undefined" && typeof window.todayStr === "function") return window.todayStr(); } catch (e) {}
    var d = new Date();
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }
  function dayNum(ds) {
    var p = String(ds || todayStr()).split("-");
    var d = new Date(+p[0], (+p[1] || 1) - 1, +p[2] || 1);
    return Math.floor(d.getTime() / 86400000);
  }
  function shuffle(a) {
    var arr = a.slice();
    for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    return arr;
  }

  /* ---------- state.town: hộ chiếu / dấu / trí nhớ NPC / thị trấn lớn dần ----------
     Khởi tạo mặc định kiểu normFreeze (index.html): thiếu thì tạo, sai dạng
     thì sửa, không bao giờ làm mất dữ liệu cũ. saveState() lưu toàn bộ state
     nên field này tự bền trên localStorage; đồng bộ Supabase qua 1 dòng
     row("rb", "town", ...) trong syncPush() (xem index.html). */
  function freshTown() {
    return { visited: {}, stamps: {}, done: {}, collected: {}, lastWord: null,
      npc: { id: "", lastDate: "", lastWord: "", greeted: {} },
      chestOpened: {}, allBonus: {} };
  }
  function normTown(st) {
    if (!st) return freshTown();
    if (!st.town || typeof st.town !== "object") st.town = freshTown();
    var t = st.town;
    ["visited", "stamps", "done", "collected", "chestOpened", "allBonus"].forEach(function (k) {
      if (!t[k] || typeof t[k] !== "object") t[k] = {};
    });
    if (!t.npc || typeof t.npc !== "object") t.npc = { id: "", lastDate: "", lastWord: "", greeted: {} };
    if (!t.npc.greeted || typeof t.npc.greeted !== "object") t.npc.greeted = {};
    return t;
  }
  function townState() {
    try { if (typeof state !== "undefined" && state) return normTown(state); } catch (e) {}
    return freshTown();
  }
  function saveTown() { try { if (typeof saveState === "function") saveState(); } catch (e) {} }
  function awardTownXp(n) {
    try { if (typeof awardXp === "function") { awardXp(n); return true; } } catch (e) {}
    return false;
  }
  function speakLine(text) {
    try { if (typeof speakAuto === "function") { speakAuto(String(text || "")); return true; } } catch (e) {}
    return false;
  }

  /* ---------- Dữ liệu thật ---------- */
  function realPool() {
    try { if (typeof G71 !== "undefined" && G71.pool) return G71.pool() || []; } catch (e) {}
    return [];
  }
  /* Từ của ngày: chọn xác định theo ngày + track (ngày đổi thì từ đổi),
     lấy từ kho thật của track/chặng hiện tại. Không có kho thì trả null
     (không bịa từ). */
  function wordOfDay(pool, ds) {
    if (!pool || !pool.length) return null;
    var i = ((dayNum(ds) % pool.length) + pool.length) % pool.length;
    return pool[i];
  }
  function dueTotal() {
    try { if (typeof dueCountAll === "function") return dueCountAll(trackKey()).total || 0; } catch (e) {}
    return 0;
  }
  function nextTarget() {
    try { if (typeof sessionTarget === "function") return sessionTarget(); } catch (e) {}
    return { kind: "lesson", title: "Bài học tiếp theo", type: "" };
  }
  /* Câu thật để NPC chào: ví dụ (ex) thật của một thẻ trong kho; không có
     ex thì dùng "từ — nghĩa" thật. Không tự soạn câu tiếng nước ngoài. */
  function greetSentence(pool) {
    var withEx = (pool || []).filter(function (c) { return c && c.ex; });
    if (withEx.length) return withEx[Math.floor(Math.random() * withEx.length)];
    var p = (pool || [])[0];
    return p || null;
  }
  /* Từ hôm qua để NPC hỏi lại: từ của ngày hôm qua đã lưu trong
     state.town.lastWord; chưa có thì lấy 1 thẻ SRS đã học (EN: state.cards
     box>=1); không có gì thì trả null (NPC không hỏi). */
  function yesterdayWord() {
    var t = townState();
    if (t.lastWord && t.lastWord.w && t.lastWord.date !== todayStr()) return t.lastWord;
    try {
      if (trackKey() === "en" && typeof state !== "undefined" && state.cards && typeof CONTENT !== "undefined" && CONTENT.vocab) {
        var keys = Object.keys(state.cards);
        for (var i = 0; i < keys.length; i++) {
          var m = /^s(\d+):(\d+)$/.exec(keys[i] || "");
          if (!m) continue;
          var st = state.cards[keys[i]];
          if (!st || !(st.box >= 1)) continue;
          var set = CONTENT.vocab[+m[1]], card = set && set.cards && set.cards[+m[2]];
          if (card && card.w && card.vi) return { w: String(card.w), vi: String(card.vi), date: "" };
        }
      }
    } catch (e) {}
    return null;
  }
  /* 3 việc nhỏ mỗi ngày (5–10 phút), sinh từ dữ liệu thật; ngày đổi thì
     việc đổi; nghỉ ngày nào cũng không phạt (không trừ XP, không mất chuỗi
     trong thị trấn — chuỗi ngày của web vẫn theo luật chung). */
  function buildDailyTasks() {
    var t = townState(), ds = todayStr(), done = t.done[ds] || {};
    var due = dueTotal(), tgt = nextTarget(), pool = realPool();
    var greet = greetSentence(pool);
    var tasks = [
      { id: "review", title: "Ôn " + due + " thẻ đến hạn", detail: due > 0 ? "Vào Thư viện ôn hết thẻ đến hạn hôm nay." : "Hôm nay không còn thẻ đến hạn — giỏi lắm!", done: due === 0 || !!done.review, auto: due === 0, action: "review" },
      { id: "learn", title: "Học tiếp: " + (tgt.title || "bài học tiếp theo"), detail: "Vào Trường học học bài tiếp theo của bạn.", done: !!done.learn, action: "lesson" },
      { id: "greet", title: "Chào " + (greet ? (greet.w || "") : "người bản xứ") + " bằng câu thật", detail: greet && greet.ex ? "Câu thật: “" + greet.ex + "”" : "Tìm một NPC trong phố và chào lại câu của họ.", done: !!done.greet, action: "greet" }
    ];
    return tasks;
  }
  function markTaskDone(id) {
    var t = townState(), ds = todayStr();
    if (!t.done[ds]) t.done[ds] = {};
    if (t.done[ds][id]) return false;
    t.done[ds][id] = true;
    var tasks = buildDailyTasks();
    if (tasks.every(function (x) { return x.done; }) && !t.allBonus[ds]) {
      t.allBonus[ds] = true;
      awardTownXp(XP_ALL_TASKS);
    }
    saveTown();
    return true;
  }
  function dayEvent(ds) { return DAY_EVENTS[((dayNum(ds) % 3) + 3) % 3]; }
  /* Thị trấn lớn dần theo tiến bộ thật: hoa theo XP, đèn theo chuỗi ngày,
     sạp theo số dấu hộ chiếu. */
  function growthLevel() {
    var xp = 0, streak = 0, stamps = 0;
    try { xp = (typeof state !== "undefined" && state.xp) || 0; } catch (e) {}
    try { if (typeof streakDays === "function") streak = streakDays() || 0; } catch (e) {}
    try { stamps = Object.keys(townState().stamps || {}).length; } catch (e) {}
    return { flowers: Math.min(12, Math.floor(xp / 400)), lampsOn: streak >= 3, stalls: Math.min(4, stamps), xp: xp, streak: streak, stamps: stamps };
  }

  /* ---------- Tòa nhà → màn học 2D thật ----------
     Gọi trực tiếp hàm mở màn của web; KHÔNG dùng openLesson({type:"game"})
     vì type "game" không có nhánh dispatch trong render() (rơi về else).
     Game mở bằng G71*.start() trực tiếp. Mọi lệnh bọc try/catch, lỗi thì
     về Luyện tập chứ không kẹt trong phố. */
  function openBuildingTarget(b, closeStageFn) {
    function go2(fn) {
      try { if (typeof closeStageFn === "function") closeStageFn(); } catch (e) {}
      try { fn(); } catch (e2) { try { go("practice"); } catch (e3) {} }
    }
    if (b.act === "review") go2(function () { try { go("review"); } catch (e) {} });
    else if (b.act === "lesson") go2(function () { try { openSessionTarget(sessionTarget()); } catch (e) { go("roadmap"); } });
    else if (b.act === "listen") go2(function () { openLesson({ type: "skillListen", idx: 0 }); });
    else if (b.act === "speak") go2(function () { openLesson({ type: "skillSpeak", idx: 0 }); });
    else if (b.act === "roleplay") go2(function () { openLesson({ type: "roleplayAI" }); });
    else if (b.act === "native") go2(function () { go("native"); });
    else if (b.act === "games") go2(function () { go("games"); });
    else go2(function () { go("roadmap"); });
    try {
      var t = townState();
      t.visited[b.id] = todayStr();
      t.stamps["place:" + b.id] = todayStr();
      saveTown();
    } catch (e) {}
  }
  /* Bản đồ thế giới 3 nước: chuyển track theo đúng cơ chế chuyển track của
     web (state.track + saveState + render — như wireTrackSwitch). */
  function switchCountry(track, closeStageFn) {
    try { if (typeof closeStageFn === "function") closeStageFn(); } catch (e) {}
    try {
      state.track = track; state.trackChosen = true;
      var t = townState();
      t.visited["country:" + track] = todayStr();
      t.stamps["country:" + track] = todayStr();
      saveTown();
      render();
    } catch (e) {}
  }

  /* ---------- Nạp Three.js vendor (lười, có fallback) ---------- */
  var threePromise = null;
  function loadThreeVendor() {
    if (typeof window !== "undefined" && window.THREE) return Promise.resolve(window.THREE);
    if (threePromise) return threePromise;
    threePromise = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      var done = false;
      var to = setTimeout(function () { if (!done) { done = true; reject(new Error("hết giờ tải " + TOWN_THREE_SRC)); } }, 20000);
      s.onload = function () {
        if (done) return; done = true; clearTimeout(to);
        if (window.THREE) resolve(window.THREE); else reject(new Error("không có window.THREE sau khi nạp " + TOWN_THREE_SRC));
      };
      s.onerror = function () { if (!done) { done = true; clearTimeout(to); reject(new Error("không tải được " + TOWN_THREE_SRC)); } };
      s.src = TOWN_THREE_SRC;
      document.head.appendChild(s);
    });
    threePromise.catch(function () { threePromise = null; });
    return threePromise;
  }

  /* ---------- Dựng phố 3D (góc nhìn thứ nhất, đầu phố nhìn dọc trục đường) ----------
     Bố cục khung đầu đã xác nhận: đường xám giữa khung, dãy ô cam sáng chạy
     dọc giữa đường tới Trường học; nhà/cây/đèn/sạp cân hai bên; trời nhạt
     ~40% khung trên (camera hơi ngẩng), hai dây cờ ngang phố. */
  function buildWorld(THREE) {
    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0xcfe8f5); /* trời nhạt */
    var camera = new THREE.PerspectiveCamera(TOWN_FOV, 16 / 9, 0.1, 200);
    var mat = function (c) { return new THREE.MeshLambertMaterial({ color: c }); };
    var geoBox = new THREE.BoxGeometry(1, 1, 1);
    var geoHead = new THREE.SphereGeometry(0.42, 8, 6);
    var geoLeaf = new THREE.SphereGeometry(1, 8, 6);
    var geoTrunk = new THREE.CylinderGeometry(0.18, 0.22, 1.2, 6);
    var geoCloud = new THREE.SphereGeometry(1, 8, 6);
    var geoDisc = new THREE.CircleGeometry(1, 20);
    function setVec(v, x, y, z) { if (v && typeof v.set === "function") v.set(x, y, z); else if (v) { v.x = x; v.y = y; v.z = z; } }
    function box(w, h, d, color, x, y, z) {
      var m = new THREE.Mesh(geoBox, mat(color));
      m.scale.x = w; m.scale.y = h; m.scale.z = d;
      setVec(m.position, x, y, z);
      return m;
    }
    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    var sun = new THREE.DirectionalLight(0xfff2cc, 1);
    setVec(sun.position, 20, 30, 10);
    scene.add(sun);
    /* Cỏ + đường xám giữa phố. */
    var ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), mat(0x86c06c));
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    var road = new THREE.Mesh(new THREE.PlaneGeometry(6, 44), mat(0x9aa0a6));
    road.rotation.x = -Math.PI / 2;
    setVec(road.position, 0, 0.02, -4);
    scene.add(road);
    /* Dãy ô cam sáng chạy dọc giữa đường tới Trường học (đường dẫn tới việc tiếp theo). */
    var dashes = [];
    for (var di = 0; di < 18; di++) {
      var d = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.1), mat(0xf59e0b));
      d.rotation.x = -Math.PI / 2;
      setVec(d.position, 0, 0.05, 12 - di * 2.2);
      scene.add(d);
      dashes.push(d);
    }
    /* Quảng trường đầu phố. */
    var plaza = new THREE.Mesh(geoDisc, mat(0xe8dcc0));
    plaza.rotation.x = -Math.PI / 2;
    plaza.scale.x = 8; plaza.scale.y = 8;
    setVec(plaza.position, 0, 0.03, 10);
    scene.add(plaza);
    /* Tòa nhà: biển gỗ (bảng tên) trên mặt tiền — chữ sống TRONG cảnh. */
    var buildings = [];
    BUILDINGS.forEach(function (b) {
      var g = new THREE.Group();
      var main = box(6, 4.5, 5, b.color, 0, 2.25, 0);
      g.add(main);
      var roof = new THREE.Mesh(new THREE.CylinderGeometry(0, 4.6, 2, 4), mat(0x92400e));
      roof.rotation.y = Math.PI / 4;
      setVec(roof.position, 0, 5.2, 0);
      g.add(roof);
      var door = box(1.4, 2.2, 0.3, 0x3f2d20, 0, 1.1, 2.6);
      g.add(door);
      var sign = box(4.4, 1, 0.25, 0x8b5a2b, 0, 3.6, 2.6); /* biển gỗ trên nhà */
      g.add(sign);
      setVec(g.position, b.x, 0, b.z);
      if (b.id === "school") g.rotation.y = 0;
      scene.add(g);
      var ring = new THREE.Mesh(geoDisc, mat(0xf59e0b));
      ring.rotation.x = -Math.PI / 2;
      setVec(ring.position, b.x, 0.06, b.z);
      ring.visible = false;
      scene.add(ring);
      buildings.push({ id: b.id, name: b.name, npc: b.npc, act: b.act, actLabel: b.actLabel, x: b.x, z: b.z, color: b.color, group: g, ring: ring });
    });
    /* Rương quà — túi xu da nâu + nắp vàng, đứng riêng bên phải quảng trường. */
    var chest = new THREE.Group();
    chest.add(box(1.6, 1, 1.1, 0x8b5a2b, 0, 0.5, 0));
    var lid = box(1.6, 0.5, 1.1, 0xd97706, 0, 1.2, 0);
    chest.add(lid);
    var lock = new THREE.Mesh(geoHead, mat(0xfde68a));
    setVec(lock.position, 0, 1, 0.6);
    chest.add(lock);
    setVec(chest.position, CHEST_POS.x, 0, CHEST_POS.z);
    scene.add(chest);
    var chestRing = new THREE.Mesh(geoDisc, mat(0xf59e0b));
    chestRing.rotation.x = -Math.PI / 2;
    setVec(chestRing.position, CHEST_POS.x, 0.06, CHEST_POS.z);
    chestRing.visible = false;
    scene.add(chestRing);
    /* Bảng quảng cáo từ của ngày (biển gỗ lớn bên trái đầu phố). */
    var board = new THREE.Group();
    board.add(box(4.6, 2.6, 0.3, 0x8b5a2b, 0, 1.6, 0));
    board.add(box(4.2, 2.2, 0.1, 0xfff7e8, 0, 1.6, 0.2));
    setVec(board.position, BILLBOARD_POS.x, 0, BILLBOARD_POS.z);
    board.rotation.y = Math.PI / 5;
    scene.add(board);
    /* Cây, đèn, sạp hai bên cho cân khung. */
    var trees = [];
    [[-11, 2], [-11, -8], [11, 2], [11, -8], [-11, -18], [11, -18]].forEach(function (pos, i) {
      var g = new THREE.Group();
      var trunk = new THREE.Mesh(geoTrunk, mat(0x8b5a2b));
      setVec(trunk.position, 0, 0.6, 0);
      g.add(trunk);
      var leaf = new THREE.Mesh(geoLeaf, mat(0x16a34a));
      setVec(leaf.position, 0, 1.9, 0);
      g.add(leaf);
      setVec(g.position, pos[0], 0, pos[1]);
      scene.add(g);
      trees.push({ group: g, foliage: leaf, phase: i * 1.1 });
    });
    var lamps = [];
    [[-4.2, 4], [4.2, 4], [-4.2, -8], [4.2, -8], [-4.2, -16], [4.2, -16]].forEach(function (pos) {
      var g = new THREE.Group();
      var pole = new THREE.Mesh(geoTrunk, mat(0x444444));
      pole.scale.x = 0.4; pole.scale.y = 2.2; pole.scale.z = 0.4;
      setVec(pole.position, 0, 1.1, 0);
      g.add(pole);
      var head = new THREE.Mesh(geoHead, mat(0xfde68a));
      head.scale.x = 0.7; head.scale.y = 0.7; head.scale.z = 0.7;
      setVec(head.position, 0, 2.4, 0);
      g.add(head);
      setVec(g.position, pos[0], 0, pos[1]);
      scene.add(g);
      lamps.push({ group: g, head: head });
    });
    /* Hai dây cờ ngang phố. */
    var flags = [];
    [4, -6].forEach(function (z, fi) {
      for (var f = 0; f < 9; f++) {
        var tri = new THREE.Mesh(new THREE.CylinderGeometry(0, 0.35, 0.7, 3), mat([0xef4444, 0xf59e0b, 0x3b82f6, 0x22c55e][(f + fi) % 4]));
        setVec(tri.position, -8 + f * 2, 5.2, z);
        tri.rotation.x = Math.PI;
        scene.add(tri);
        flags.push(tri);
      }
    });
    /* Mây. */
    var clouds = [];
    for (var ci = 0; ci < 4; ci++) {
      var cg = new THREE.Group();
      for (var pi = 0; pi < 3; pi++) {
        var puff = new THREE.Mesh(geoCloud, mat(0xffffff));
        puff.scale.x = 1.6; puff.scale.y = 0.8; puff.scale.z = 1;
        setVec(puff.position, pi * 1.6 - 1.6, pi * 0.3, 0);
        cg.add(puff);
      }
      setVec(cg.position, -30 + ci * 16, 13 + ci, -14 + ci * 3);
      scene.add(cg);
      clouds.push({ group: cg, speed: 0.4 + ci * 0.12 });
    }
    /* NPC: thân + đầu + tay (tay vẫy được). */
    var npcs = [];
    NPCS.forEach(function (n) {
      var g = new THREE.Group();
      g.add(box(0.9, 1.1, 0.5, n.color, 0, 1.05, 0));
      var head = new THREE.Mesh(geoHead, mat(0xfde68a));
      setVec(head.position, 0, 1.95, 0);
      g.add(head);
      var armL = box(0.22, 0.7, 0.22, n.color, -0.58, 1.05, 0);
      var armR = box(0.22, 0.7, 0.22, n.color, 0.58, 1.05, 0);
      g.add(armL); g.add(armR);
      setVec(g.position, n.x, 0, n.z);
      scene.add(g);
      var blob = new THREE.Mesh(geoDisc, mat(0x1f2937));
      blob.rotation.x = -Math.PI / 2;
      blob.scale.x = 0.8; blob.scale.y = 0.8;
      setVec(blob.position, n.x, 0.05, n.z);
      scene.add(blob);
      npcs.push({ id: n.id, name: n.name, building: n.building, color: n.color, homeX: n.x, homeZ: n.z, x: n.x, z: n.z, group: g, armR: armR, blob: blob, waving: false });
    });
    /* Hoa theo tiến bộ (mọc dọc hai bên đường khi XP tăng). */
    var flowers = [];
    for (var fl = 0; fl < 12; fl++) {
      var f = new THREE.Mesh(geoHead, mat([0xef4444, 0xf59e0b, 0xec4899, 0x8b5cf6][fl % 4]));
      f.scale.x = 0.35; f.scale.y = 0.35; f.scale.z = 0.35;
      var fx = (fl % 2 === 0 ? -3.8 : 3.8), fz = 10 - Math.floor(fl / 2) * 4;
      setVec(f.position, fx, 0.35, fz);
      f.visible = false;
      scene.add(f);
      flowers.push(f);
    }
    /* Nhãn từ nổi: sprite chữ gắn trên vật/người trong phố (bấm để nghe). */
    var labels = [];
    function makeLabel(text) {
      var cv = document.createElement("canvas");
      cv.width = 256; cv.height = 96;
      var c2 = cv.getContext("2d");
      c2.fillStyle = "rgba(255,247,232,0.95)";
      c2.strokeStyle = "#92400e"; c2.lineWidth = 4;
      c2.beginPath(); c2.rect(4, 14, 248, 68); c2.fill(); c2.stroke();
      c2.fillStyle = "#1e1b4b"; c2.font = "bold 40px sans-serif";
      c2.textAlign = "center"; c2.textBaseline = "middle";
      c2.fillText(String(text).slice(0, 14), 128, 50);
      var tex = new THREE.CanvasTexture(cv);
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
      sp.scale.x = 2.4; sp.scale.y = 0.9;
      return sp;
    }
    return { scene: scene, camera: camera, buildings: buildings, chest: chest, chestLid: lid, chestRing: chestRing,
      board: board, trees: trees, lamps: lamps, flags: flags, clouds: clouds, npcs: npcs, flowers: flowers,
      dashes: dashes, labels: labels, makeLabel: makeLabel, setVec: setVec };
  }

  /* ---------- Mở thị trấn ---------- */
  var running = null; /* phiên đang chạy (cho probe kiểm tra) */

  function rollLastWord(wod) {
    try {
      var t = townState(), ds = todayStr();
      if (t.todayWord && t.todayWord.date && t.todayWord.date !== ds) t.lastWord = t.todayWord;
      if (wod) t.todayWord = { w: wod.w, vi: wod.vi, date: ds };
      saveTown();
    } catch (e) {}
  }

  function start() {
    if (typeof G71 === "undefined" || !G71.openStage) { try { toast("Chưa tải được khung game."); } catch (e) {} return; }
    var pool = realPool();
    var wod = wordOfDay(pool, todayStr());
    rollLastWord(wod);
    var tasks = buildDailyTasks();
    var tgt = nextTarget();
    var evt = dayEvent(todayStr());
    var growth = growthLevel();
    var tk = trackKey();

    var helpText = "Đi dạo trong phố bằng phím mũi tên/WASD, kéo để nhìn quanh, hoặc bấm đất để đi tới. " +
      "Tòa nhà nào cũng là cửa vào bài học thật: đứng gần rồi bấm nút vào. " +
      "Nhặt từ bay để nghe phát âm (+XP), chào NPC để xong việc hôm nay, mở rương quà bằng câu trả lời đúng. " +
      "Nghỉ ngày nào cũng không bị phạt. Thoát bằng nút ✕ Thoát hoặc phím Esc là web hiện lại như cũ.";
    var stg = G71.openStage("🏘️ Thị trấn 3D — " + (tk === "zh" ? "Tiếng Trung" : tk === "tp" ? "Tiếng Hàn" : tk === "tc" ? "TOEIC" : "Tiếng Anh"),
      function () { stopSession(); },
      helpText);
    var wrap = stg.wrap;
    var cv2d = stg.canvas, ctx2d = stg.ctx;

    var S = {
      stg: stg, wrap: wrap, pool: pool, wod: wod, tasks: tasks, target: tgt, event: evt,
      growth: growth, track: tk, mode: "2d", three: null, world: null, renderer: null,
      px: 0, pz: 13, yaw: 0, keys: {}, tx: null, tz: null, moving: false,
      raf: 0, lastT: 0, idleMs: 0, dragged: false, bubbleNpc: null, nearBuilding: null,
      nearChest: false, labels: [], fps: 0, fpsN: 0, fpsT: 0, stopped: false,
      npcApproach: null, chestOpen: false, greetedToday: false
    };
    running = S;
    window.G71Town._st = S;

    /* Ghi dấu hộ chiếu: đã vào phố của nước (track) này. */
    try {
      var tt = townState();
      tt.visited["country:" + tk] = todayStr();
      tt.stamps["country:" + tk] = todayStr();
      saveTown();
    } catch (e) {}

    /* ----- HUD: chỉ 4 thứ như khung đầu đã xác nhận ----- */
    var ov = document.createElement("div");
    ov.id = "townHud";
    ov.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:5;font-family:inherit;";
    ov.innerHTML =
      '<div style="position:absolute;top:10px;left:10px;pointer-events:auto;background:rgba(255,247,232,.95);border:2px solid #92400e;border-radius:14px;padding:6px 12px;font-weight:700;">⭐ <span id="townXp">' + ((typeof state !== "undefined" && state.xp) || 0) + '</span> XP</div>'
      + '<div style="position:absolute;top:10px;right:10px;display:flex;gap:8px;pointer-events:auto;">'
      + '<button class="btn" id="townPlacesBtn" style="background:rgba(255,247,232,.95);">🗺️ Địa điểm</button>'
      + '<button class="btn" id="townMenuBtn" style="background:rgba(255,247,232,.95);">☰</button></div>'
      + '<div id="townBanner" style="position:absolute;top:56px;left:50%;transform:translateX(-50%);max-width:92%;background:#1e1b4b;color:#fff;border-radius:999px;padding:7px 16px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:auto;">Tiếp theo: ' + esc(tgt.title || "Bài học tiếp theo") + ' →</div>'
      + '<div id="townEvent" style="position:absolute;top:100px;left:50%;transform:translateX(-50%);max-width:92%;background:rgba(255,247,232,.95);border:1px solid #f59e0b;border-radius:999px;padding:4px 12px;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:auto;">' + esc(evt) + '</div>'
      + '<div id="townHint" style="position:absolute;bottom:14px;left:50%;transform:translateX(-50%);background:rgba(30,27,75,.85);color:#fff;border-radius:999px;padding:6px 14px;font-size:13px;pointer-events:none;">👆 Kéo để nhìn quanh · bấm đất để đi tới</div>'
      + '<div id="townJoy" style="position:absolute;left:14px;bottom:14px;width:96px;height:96px;border-radius:50%;background:rgba(255,255,255,.25);border:2px solid rgba(255,255,255,.6);pointer-events:auto;touch-action:none;"><div id="townJoyKnob" style="position:absolute;left:28px;top:28px;width:40px;height:40px;border-radius:50%;background:rgba(255,247,232,.95);border:2px solid #92400e;"></div></div>'
      + '<div id="townBubble" style="display:none;position:absolute;left:50%;bottom:120px;transform:translateX(-50%);width:min(92%,480px);background:#fff;border:3px solid #92400e;border-radius:18px;padding:12px 14px;pointer-events:auto;box-shadow:0 8px 30px rgba(0,0,0,.2);"></div>'
      + '<div id="townAction" style="display:none;position:absolute;left:50%;bottom:120px;transform:translateX(-50%);background:#fff;border:2px solid #f59e0b;border-radius:999px;padding:8px 10px;pointer-events:auto;white-space:nowrap;"></div>'
      + '<div id="townPanel" style="display:none;position:absolute;top:0;right:0;bottom:0;width:min(92%,380px);background:#fff7e8;border-left:3px solid #92400e;overflow-y:auto;padding:14px;pointer-events:auto;z-index:6;"></div>'
      + '<div id="town2dBar" style="display:none;position:absolute;left:0;right:0;bottom:0;background:rgba(255,247,232,.96);border-top:2px solid #f3d9a4;padding:8px;overflow-x:auto;white-space:nowrap;pointer-events:auto;"></div>';
    wrap.appendChild(ov);
    if (cv2d) cv2d.style.display = "none"; /* canvas 2D của sân khấu ẩn đi khi 3D lên; bản 2D dùng lại nó */
    /* HUD một dòng của sân khấu: từ của ngày (bảng quảng cáo). */
    try {
      stg.hud.innerHTML = wod
        ? "<span>📋 Từ của ngày: <b>" + esc(wod.w) + "</b> — " + esc(wod.vi) + "</span><span style='flex:1'></span><span>Nhặt từ bay: +" + XP_WORD + " XP/từ</span>"
        : "<span>📋 Chưa có từ vựng cho track này.</span>";
    } catch (e) {}

    function $(id) { return ov.querySelector("#" + id); }
    function refreshXp() {
      var el = $("townXp");
      if (el) el.textContent = String((typeof state !== "undefined" && state.xp) || 0);
    }
    function hideHint() {
      if (S.dragged) return;
      S.dragged = true;
      var h = $("townHint");
      if (h) h.style.display = "none";
    }
    function closePanel() { var p = $("townPanel"); if (p) p.style.display = "none"; }
    function closeBubble() { var b = $("townBubble"); if (b) b.style.display = "none"; S.bubbleNpc = null; }

    /* ----- Bảng Việc hôm nay / Hộ chiếu / Bản đồ thế giới ----- */
    function tasksHTML() {
      var ts = buildDailyTasks();
      var h = "<h3 style='margin:0 0 8px;'>✅ Việc hôm nay</h3>"
        + "<p style='margin:0 0 8px;font-size:13px;color:#57534e;'>" + esc(evt) + "</p>";
      ts.forEach(function (t) {
        h += "<div style='background:#fff;border:1px solid #f3d9a4;border-radius:12px;padding:10px;margin-bottom:8px;'>"
          + "<div style='font-weight:700;'>" + (t.done ? "✅ " : "☐ ") + esc(t.title) + "</div>"
          + "<div style='font-size:13px;color:#57534e;'>" + esc(t.detail) + "</div>"
          + (t.done ? "" : "<button class='btn btn-primary' data-town-task='" + t.id + "' style='margin-top:6px;'>Làm ngay →</button>")
          + "</div>";
      });
      h += "<p style='font-size:13px;color:#57534e;'>Nghỉ ngày nào cũng không bị phạt. Làm đủ 3 việc được +" + XP_ALL_TASKS + " XP.</p>";
      return h;
    }
    function passportHTML() {
      var t = townState();
      var stamps = Object.keys(t.stamps || {});
      var h = "<h3 style='margin:0 0 8px;'>🛂 Hộ chiếu</h3>";
      h += "<p style='font-size:13px;'>Đã đóng dấu: <b>" + stamps.length + "</b></p>";
      if (!stamps.length) h += "<p style='font-size:13px;color:#57534e;'>Chưa có dấu nào — vào một tòa nhà hoặc đổi nước là có dấu.</p>";
      stamps.forEach(function (k) {
        h += "<div style='font-size:13px;'>📍 " + esc(k.replace("place:", "").replace("country:", "")) + " — " + esc(String(t.stamps[k] || "")) + "</div>";
      });
      var g = growthLevel();
      h += "<p style='font-size:13px;margin-top:10px;'>🌸 Thị trấn lớn dần: " + g.flowers + " hoa · đèn " + (g.lampsOn ? "đã sáng (chuỗi " + g.streak + " ngày)" : "chưa sáng (cần chuỗi 3 ngày)") + " · " + g.stalls + " sạp mới.</p>";
      return h;
    }
    function mapHTML() {
      var h = "<h3 style='margin:0 0 8 “px;'>🗺️ Bản đồ thế giới</h3>";
      h += "<p style='font-size:13px;'>Chọn một nước để chuyển phố sang nước đó (đổi track học của web):</p>";
      COUNTRIES.forEach(function (c) {
        h += "<button class='btn' data-town-country='" + c.track + "' style='display:block;width:100%;text-align:left;margin-bottom:8px;'>" + c.flag + " " + esc(c.name) + " — " + esc(c.label) + (S.track === c.track ? " ✓ đang ở đây" : "") + "</button>";
      });
      h += "<h3 style='margin:12px 0 8px;'>🏘️ Các nơi trong phố</h3>";
      BUILDINGS.forEach(function (b) {
        h += "<button class='btn' data-town-building='" + b.id + "' style='display:block;width:100%;text-align:left;margin-bottom:6px;'>" + esc(b.name) + " — " + esc(b.npc) + "</button>";
      });
      return h;
    }
    function openPanel(kind) {
      var p = $("townPanel");
      if (!p) return;
      var h = "<div style='text-align:right;'><button class='btn' id='townPanelClose'>✕ Đóng</button></div>";
      if (kind === "tasks") h += tasksHTML();
      else if (kind === "passport") h += passportHTML();
      else if (kind === "map") h += mapHTML();
      else h += "<h3 style='margin:0 0 8px;'>☰ Thị trấn</h3>"
        + "<button class='btn' data-town-panel='tasks' style='display:block;width:100%;text-align:left;margin-bottom:8px;'>✅ Việc hôm nay</button>"
        + "<button class='btn' data-town-panel='passport' style='display:block;width:100%;text-align:left;margin-bottom:8px;'>🛂 Hộ chiếu</button>"
        + "<button class='btn' data-town-panel='map' style='display:block;width:100%;text-align:left;margin-bottom:8px;'>🗺️ Bản đồ thế giới</button>"
        + "<button class='btn' data-town-panel='exit2d' style='display:block;width:100%;text-align:left;'>🗺️ Về bản đồ 2D (Thế giới cấp độ)</button>"
        + "<p style='font-size:13px;color:#57534e;margin-top:10px;'>Thị trấn là bản đồ và nơi bắt đầu/quay về — bài học vẫn mở ở màn 2D quen thuộc. NPC trong phố là bot giả lập, không phải người thật.</p>";
      p.innerHTML = h;
      p.style.display = "block";
      var c = p.querySelector("#townPanelClose");
      if (c) c.onclick = closePanel;
      p.querySelectorAll("[data-town-panel]").forEach(function (b) {
        b.onclick = function () {
          var k = b.getAttribute("data-town-panel");
          if (k === "exit2d") { stg.close(); try { go("roadmap"); } catch (e) {} return; }
          openPanel(k);
        };
      });
      p.querySelectorAll("[data-town-country]").forEach(function (b) {
        b.onclick = function () { switchCountry(b.getAttribute("data-town-country"), function () { stg.close(); }); };
      });
      p.querySelectorAll("[data-town-building]").forEach(function (b) {
        b.onclick = function () {
          var bd = null;
          BUILDINGS.forEach(function (x) { if (x.id === b.getAttribute("data-town-building")) bd = x; });
          if (bd) openBuildingTarget(bd, function () { stg.close(); });
        };
      });
      p.querySelectorAll("[data-town-task]").forEach(function (b) {
        b.onclick = function () { doTask(b.getAttribute("data-town-task")); };
      });
    }
    function doTask(id) {
      if (id === "review") { stg.close(); try { go("review"); } catch (e) {} }
      else if (id === "learn") {
        markTaskDone("learn");
        stg.close();
        try { openSessionTarget(sessionTarget()); } catch (e) { try { go("roadmap"); } catch (e2) {} }
      } else if (id === "greet") {
        closePanel();
        var npc = NPCS[0];
        openNpcBubble(npc);
      }
    }

    /* ----- Bong bóng thoại NPC ----- */
    function npcLine(npc) {
      var pool = S.pool;
      var c = greetSentence(pool);
      if (c && c.ex) return { text: c.ex, word: c };
      if (c) return { text: (c.w || "") + " — " + (c.vi || ""), word: c };
      return { text: "Chào bạn! Mình là " + npc.name + " (bot).", word: null };
    }
    function openNpcBubble(npc) {
      var b = $("townBubble");
      if (!b) return;
      S.bubbleNpc = npc;
      var line = npcLine(npc);
      var yw = yesterdayWord();
      b.innerHTML = "<div style='font-weight:700;'>💬 " + esc(npc.name) + " <span style='font-weight:400;font-size:12px;color:#57534e;'>(bot — người bản xứ giả lập)</span></div>"
        + "<div style='margin:6px 0;line-height:1.5;'>“" + esc(line.text) + "”</div>"
        + "<div style='display:flex;gap:6px;flex-wrap:wrap;'>"
        + "<button class='btn btn-primary' data-npc-act='speak'>🔊 Nghe lại</button>"
        + "<button class='btn' data-npc-act='greet'>👋 Chào lại</button>"
        + (yw ? "<button class='btn' data-npc-act='yesterday'>❓ Hỏi từ hôm qua</button>" : "")
        + "<button class='btn' data-npc-act='close'>Đóng</button></div>";
      b.style.display = "block";
      b.querySelectorAll("[data-npc-act]").forEach(function (btn) {
        btn.onclick = function () {
          var a = btn.getAttribute("data-npc-act");
          if (a === "speak") speakLine(line.text);
          else if (a === "greet") {
            speakLine(line.text);
            if (markTaskDone("greet")) awardTownXp(XP_GREET);
            refreshXp();
            btn.textContent = "👋 Đã chào ✓";
          } else if (a === "yesterday") openYesterdayQuiz(yw);
          else if (a === "close") closeBubble();
        };
      });
      try {
        var t = townState();
        t.npc.id = npc.id; t.npc.lastDate = todayStr(); t.npc.lastWord = line.word ? line.word.w : "";
        saveTown();
      } catch (e) {}
    }
    /* NPC hỏi lại từ hôm qua: chọn đúng nghĩa trong 4 đáp án thật. */
    function openYesterdayQuiz(yw) {
      if (!yw) return;
      var opts = shuffle(S.pool.filter(function (c) { return c && c.vi && c.vi !== yw.vi; })).slice(0, 3).map(function (c) { return c.vi; });
      opts.push(yw.vi);
      opts = shuffle(opts);
      var b = $("townBubble");
      if (!b) return;
      var h = "<div style='font-weight:700;'>❓ Từ hôm qua: <b>" + esc(yw.w) + "</b> nghĩa là gì?</div><div style='display:flex;flex-direction:column;gap:6px;margin-top:8px;'>";
      opts.forEach(function (o) {
        h += "<button class='btn' data-yw='" + esc(o) + "' style='text-align:left;'>" + esc(o) + "</button>";
      });
      h += "</div>";
      b.innerHTML = h;
      b.style.display = "block";
      b.querySelectorAll("[data-yw]").forEach(function (btn) {
        btn.onclick = function () {
          var ok = btn.getAttribute("data-yw") === yw.vi;
          if (ok) { awardTownXp(XP_GREET); refreshXp(); b.innerHTML = "<div style='font-weight:700;'>🎉 Đúng rồi! +" + XP_GREET + " XP</div><div>“" + esc(yw.w) + "” nghĩa là “" + esc(yw.vi) + "”. NPC nhớ bạn đấy!</div><div style='margin-top:8px;'><button class='btn btn-primary' id='ywClose'>Đóng</button></div>"; }
          else b.innerHTML = "<div style='font-weight:700;'>💛 Chưa đúng — không sao, thử lại nhé!</div><div>“" + esc(yw.w) + "” nghĩa là “" + esc(yw.vi) + "”. Gõ lại lần sau sẽ nhớ hơn.</div><div style='margin-top:8px;'><button class='btn btn-primary' id='ywClose'>Đóng</button></div>";
          var c = b.querySelector("#ywClose");
          if (c) c.onclick = closeBubble;
        };
      });
    }
    /* ----- Rương quà: mở bằng câu trả lời đúng ----- */
    function openChestQuiz() {
      var pool = S.pool;
      if (!pool.length) return;
      var q = pool[Math.floor(Math.random() * pool.length)];
      var opts = shuffle(pool.filter(function (c) { return c && c.vi && c.vi !== q.vi; })).slice(0, 3).map(function (c) { return c.vi; });
      opts.push(q.vi);
      opts = shuffle(opts);
      var b = $("townBubble");
      if (!b) return;
      var h = "<div style='font-weight:700;'>🎁 Rương quà — trả lời đúng để mở rương!</div><div style='margin:6px 0;'>“<b>" + esc(q.w) + "</b>” nghĩa là gì?</div><div style='display:flex;flex-direction:column;gap:6px;'>";
      opts.forEach(function (o) { h += "<button class='btn' data-ch='" + esc(o) + "' style='text-align:left;'>" + esc(o) + "</button>"; });
      h += "</div>";
      b.innerHTML = h;
      b.style.display = "block";
      b.querySelectorAll("[data-ch]").forEach(function (btn) {
        btn.onclick = function () {
          var ok = btn.getAttribute("data-ch") === q.vi;
          if (ok) {
            awardTownXp(XP_CHEST);
            refreshXp();
            S.chestOpen = true;
            try {
              var t = townState();
              t.chestOpened[todayStr()] = true;
              t.stamps["chest:" + todayStr()] = todayStr();
              saveTown();
            } catch (e) {}
            b.innerHTML = "<div style='font-weight:700;'>🎉 Rương mở rồi! +" + XP_CHEST + " XP</div><div>“" + esc(q.w) + "” = “" + esc(q.vi) + "”. Hộ chiếu đã đóng dấu rương hôm nay.</div><div style='margin-top:8px;'><button class='btn btn-primary' id='chClose'>Đóng</button></div>";
          } else {
            b.innerHTML = "<div style='font-weight:700;'>💛 Chưa đúng — rương vẫn khóa, thử lại nhé!</div><div>Đáp án đúng: “" + esc(q.vi) + "”. Không trừ XP đâu.</div><div style='margin-top:8px;'><button class='btn btn-primary' id='chClose'>Đóng</button></div>";
          }
          var c = b.querySelector("#chClose");
          if (c) c.onclick = closeBubble;
        };
      });
    }
    /* ----- Nút HUD ----- */
    $("townPlacesBtn").onclick = function () { openPanel("map"); };
    $("townMenuBtn").onclick = function () { openPanel("menu"); };
    $("townBanner").onclick = function () { doTask("learn"); };
    $("townEvent").onclick = function () { openPanel("tasks"); };
    /* Cần gạt dưới-trái: kéo để đi. */
    (function wireJoystick() {
      var joy = $("townJoy"), knob = $("townJoyKnob");
      if (!joy || !knob) return;
      var active = null;
      function setKnob(dx, dy) { knob.style.left = (28 + dx) + "px"; knob.style.top = (28 + dy) + "px"; }
      function move(e) {
        var r = joy.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2);
        var len = Math.sqrt(dx * dx + dy * dy);
        if (len > 1) { dx /= len; dy /= len; }
        setKnob(dx * 24, dy * 24);
        S.joyX = dx; S.joyY = dy;
        S.idleMs = 0;
      }
      joy.addEventListener("pointerdown", function (e) { active = e.pointerId; try { joy.setPointerCapture(e.pointerId); } catch (err) {} move(e); });
      joy.addEventListener("pointermove", function (e) { if (active === e.pointerId) move(e); });
      function end(e) { if (active === e.pointerId) { active = null; S.joyX = 0; S.joyY = 0; setKnob(0, 0); } }
      joy.addEventListener("pointerup", end);
      joy.addEventListener("pointercancel", end);
    })();
    S.ui = { refreshXp: refreshXp, hideHint: hideHint, closePanel: closePanel, closeBubble: closeBubble,
      openPanel: openPanel, openNpcBubble: openNpcBubble, openChestQuiz: openChestQuiz, doTask: doTask };

    /* ----- Bản 2D chạy ngay (nền), 3D nâng cấp khi vendor về ----- */
    draw2D();
    wire2DBar();
    loadThreeVendor().then(function (THREE) {
      if (S.stopped) return;
      try {
        var gl = document.createElement("canvas");
        var testCtx = gl.getContext("webgl") || gl.getContext("experimental-webgl");
        if (!testCtx) throw new Error("không có WebGL");
        start3D(THREE);
      } catch (e) { show3DNote("Không bật được 3D (" + (e && e.message ? e.message : "lỗi WebGL") + ") — đang dùng bản 2D cùng dữ liệu. Bấm “Địa điểm” để đi lại."); }
    }).catch(function (e) {
      if (S.stopped) return;
      show3DNote("Không tải được Three.js vendor (" + (e && e.message ? e.message : "lỗi tải") + ") — đang dùng bản 2D cùng dữ liệu. Bấm “Địa điểm” để đi lại, hoặc về bản đồ 2D.");
    });

    function show3DNote(msg) {
      try {
        var h = $("townHint");
        if (h) { h.style.display = "block"; h.textContent = "ℹ️ " + msg; }
      } catch (e) {}
    }

    /* ----- Bản 2D (fallback + nền chờ 3D) ----- */
    function draw2D() {
      if (!ctx2d || !cv2d) return;
      try {
        var W = cv2d.width || 800, H = cv2d.height || 500;
        if (cv2d.clientWidth) { W = cv2d.clientWidth; H = cv2d.clientHeight; }
        cv2d.style.display = "block";
        ctx2d.clearRect(0, 0, W, H);
        ctx2d.fillStyle = "#cfe8f5"; ctx2d.fillRect(0, 0, W, H * 0.42); /* trời nhạt ~40% */
        ctx2d.fillStyle = "#fff";
        [[0.15, 0.1], [0.6, 0.06], [0.8, 0.16]].forEach(function (p) {
          ctx2d.beginPath(); ctx2d.ellipse(W * p[0], H * p[1], 46, 16, 0, 0, Math.PI * 2); ctx2d.fill();
        });
        ctx2d.fillStyle = "#86c06c"; ctx2d.fillRect(0, H * 0.42, W, H * 0.58);
        ctx2d.fillStyle = "#9aa0a6";
        ctx2d.beginPath(); ctx2d.moveTo(W * 0.42, H); ctx2d.lineTo(W * 0.47, H * 0.42); ctx2d.lineTo(W * 0.53, H * 0.42); ctx2d.lineTo(W * 0.58, H); ctx2d.closePath(); ctx2d.fill();
        ctx2d.fillStyle = "#f59e0b";
        for (var i = 0; i < 6; i++) { var y = H * (0.9 - i * 0.08); ctx2d.fillRect(W * 0.49, y, W * 0.02, H * 0.03); }
        var cols = ["#8b5cf6", "#f59e0b", "#ef4444", "#22c55e", "#10b981", "#ec4899", "#3b82f6"];
        BUILDINGS.forEach(function (b, i) {
          var left = i % 2 === 0, x = left ? W * 0.06 : W * 0.74, y = H * (0.44 + Math.floor(i / 2) * 0.13);
          ctx2d.fillStyle = cols[i % cols.length];
          ctx2d.fillRect(x, y, W * 0.2, H * 0.11);
          ctx2d.fillStyle = "#92400e";
          ctx2d.beginPath(); ctx2d.moveTo(x, y); ctx2d.lineTo(x + W * 0.1, y - H * 0.04); ctx2d.lineTo(x + W * 0.2, y); ctx2d.closePath(); ctx2d.fill();
          ctx2d.fillStyle = "#fff"; ctx2d.font = "bold 13px sans-serif"; ctx2d.textAlign = "center";
          ctx2d.fillText(b.name, x + W * 0.1, y + H * 0.07);
        });
        ctx2d.fillStyle = "#8b5a2b"; ctx2d.fillRect(W * 0.62, H * 0.86, 34, 24);
        ctx2d.fillStyle = "#d97706"; ctx2d.fillRect(W * 0.62, H * 0.83, 34, 12);
        ctx2d.fillStyle = "#1e1b4b"; ctx2d.font = "bold 12px sans-serif"; ctx2d.textAlign = "left";
        ctx2d.fillText("🎁 Rương quà ở đây →", W * 0.62, H * 0.8);
        if (wod) { ctx2d.fillStyle = "#fff7e8"; ctx2d.fillRect(W * 0.06, H * 0.82, 220, 44); ctx2d.fillStyle = "#1e1b4b"; ctx2d.fillText("📋 Từ của ngày: " + wod.w, W * 0.08, H * 0.86); ctx2d.fillText(wod.vi, W * 0.08, H * 0.9); }
      } catch (e) {}
    }
    function wire2DBar() {
      var bar = $("town2dBar");
      if (!bar) return;
      var h = "";
      BUILDINGS.forEach(function (b) { h += "<button class='btn' data-town2d-building='" + b.id + "' style='margin-right:6px;'>" + esc(b.name) + "</button>"; });
      h += "<button class='btn' data-town2d-building='__chest' style='margin-right:6px;'>🎁 Rương quà</button>";
      h += "<button class='btn' data-town2d-building='__npc'>💬 Gặp NPC</button>";
      bar.innerHTML = h;
      bar.style.display = "block";
      bar.querySelectorAll("[data-town2d-building]").forEach(function (btn) {
        btn.onclick = function () {
          var id = btn.getAttribute("data-town2d-building");
          if (id === "__chest") { openChestQuiz(); return; }
          if (id === "__npc") { openNpcBubble(NPCS[0]); return; }
          var bd = null;
          BUILDINGS.forEach(function (x) { if (x.id === id) bd = x; });
          if (bd) openBuildingTarget(bd, function () { stg.close(); });
        };
      });
    }

    /* ----- 3D thật (khi vendor + WebGL sẵn sàng) ----- */
    function start3D(THREE) {
      S.three = THREE;
      S.mode = "3d";
      var glCanvas = document.createElement("canvas");
      glCanvas.id = "townGlCanvas";
      glCanvas.style.cssText = "display:block;width:100%;height:100%;touch-action:none;";
      wrap.insertBefore(glCanvas, ov);
      if (cv2d) cv2d.style.display = "none";
      var bar = $("town2dBar");
      if (bar) bar.style.display = "none";
      var renderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: false, powerPreference: "low-power" });
      } catch (e) { show3DNote("Không bật được WebGL — đang dùng bản 2D cùng dữ liệu."); S.mode = "2d"; if (cv2d) cv2d.style.display = "block"; return; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, TOWN_PIXEL_CAP));
      renderer.shadowMap.enabled = false;
      S.renderer = renderer;
      var W = buildWorld(THREE);
      S.world = W;
      /* Nhãn từ nổi: 4 từ thật bay trên vật trong phố. */
      var labelWords = shuffle(S.pool.filter(function (c) { return c && c.w && c.w.length <= 12; })).slice(0, 4);
      var labelSpots = [{ x: -11, y: 3.2, z: 2 }, { x: 11, y: 3.2, z: -8 }, { x: -4.2, y: 3.4, z: -8 }, { x: 4.2, y: 3.4, z: -16 }];
      labelWords.forEach(function (w, i) {
        var sp = W.makeLabel(w.w);
        var p = labelSpots[i % labelSpots.length];
        W.setVec(sp.position, p.x, p.y, p.z);
        W.scene.add(sp);
        W.labels.push(sp);
        S.labels.push({ sprite: sp, word: w, baseY: p.y, phase: i * 1.3 });
      });
      /* Hoa theo tiến bộ thật. */
      var g = growthLevel();
      W.flowers.forEach(function (f, i) { f.visible = i < g.flowers; });
      W.lamps.forEach(function (l) { try { l.head.material = l.head.material.clone(); l.head.material.color = new THREE.Color(g.lampsOn ? 0xfde047 : 0x9ca3af); } catch (e) {} });

      function sizeGl() {
        try {
          var r = wrap.getBoundingClientRect();
          var w = Math.max(50, r.width), h = Math.max(50, r.height);
          renderer.setSize(w, h, false);
          W.camera.aspect = w / h;
          W.camera.updateProjectionMatrix();
        } catch (e) {}
      }
      sizeGl();
      S._sizeGl = sizeGl;
      window.addEventListener("resize", sizeGl);

      /* Nhập: WASD/mũi tên + kéo nhìn + bấm đất đi tới + cần gạt. */
      function onKey(e) {
        var k = (e.key || "").toLowerCase();
        if (k === "arrowup" || k === "w") S.keys.up = true;
        else if (k === "arrowdown" || k === "s") S.keys.down = true;
        else if (k === "arrowleft" || k === "a") S.keys.left = true;
        else if (k === "arrowright" || k === "d") S.keys.right = true;
        else return;
        S.idleMs = 0;
        if (e.preventDefault) e.preventDefault();
      }
      function onKeyUp(e) {
        var k = (e.key || "").toLowerCase();
        if (k === "arrowup" || k === "w") S.keys.up = false;
        else if (k === "arrowdown" || k === "s") S.keys.down = false;
        else if (k === "arrowleft" || k === "a") S.keys.left = false;
        else if (k === "arrowright" || k === "d") S.keys.right = false;
      }
      window.addEventListener("keydown", onKey);
      window.addEventListener("keyup", onKeyUp);
      S._onKey = onKey; S._onKeyUp = onKeyUp;
      var drag = null, downPos = null;
      glCanvas.addEventListener("pointerdown", function (e) {
        drag = { x: e.clientX, y: e.clientY, yaw: S.yaw, moved: 0 };
        downPos = { x: e.clientX, y: e.clientY };
        S.idleMs = 0;
      });
      glCanvas.addEventListener("pointermove", function (e) {
        if (!drag) return;
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        drag.moved += Math.abs(dx) + Math.abs(dy);
        S.yaw = drag.yaw - dx * 0.005;
        drag.x = e.clientX; drag.y = e.clientY;
        if (drag.moved > 8) hideHint();
        S.idleMs = 0;
      });
      glCanvas.addEventListener("pointerup", function (e) {
        if (drag && drag.moved <= 8 && downPos) tapAt(e);
        drag = null; downPos = null;
      });
      function tapAt(e) {
        try {
          var r = glCanvas.getBoundingClientRect();
          var nx = ((e.clientX - r.left) / r.width) * 2 - 1;
          var ny = -((e.clientY - r.top) / r.height) * 2 + 1;
          var rc = new THREE.Raycaster();
          rc.setFromCamera({ x: nx, y: ny }, W.camera);
          var hits = rc.intersectObjects(S.labels.map(function (l) { return l.sprite; }));
          if (hits.length) {
            var lab = null;
            S.labels.forEach(function (l) { if (l.sprite === hits[0].object) lab = l; });
            if (lab) { collectWord(lab.word); return; }
          }
          var t = -rc.ray.origin.y / rc.ray.direction.y;
          if (t > 0) {
            var p = rc.ray.origin.clone().add(rc.ray.direction.clone().multiplyScalar(t));
            S.tx = Math.max(-11, Math.min(11, p.x));
            S.tz = Math.max(-24, Math.min(15, p.z));
            S.idleMs = 0;
          }
        } catch (err) {}
      }
      function collectWord(w) {
        if (!w) return;
        speakLine(w.w);
        try {
          var t = townState(), ds = todayStr();
          if (!t.collected[ds]) t.collected[ds] = {};
          if (t.collected[ds][w.w]) {
            showToast("“" + w.w + "” — " + w.vi + " (đã nhặt hôm nay rồi)");
            return;
          }
          t.collected[ds][w.w] = true;
          saveTown();
        } catch (e) {}
        awardTownXp(XP_WORD);
        refreshXp();
        showToast("🔊 “" + w.w + "” — " + w.vi + " · +" + XP_WORD + " XP");
      }
      function showToast(msg) {
        var h = $("townHint");
        if (!h) return;
        h.style.display = "block";
        h.textContent = msg;
        setTimeout(function () { if (S.dragged) h.style.display = "none"; else h.textContent = "👆 Kéo để nhìn quanh · bấm đất để đi tới"; }, 4000);
      }
      S._collectWord = collectWord;

      /* Vòng lặp: đi bộ + camera thứ nhất + NPC + nhãn bay. */
      function near(x1, z1, x2, z2, r) { var dx = x1 - x2, dz = z1 - z2; return dx * dx + dz * dz <= r * r; }
      function collide(nx, nz) {
        var ok = nx >= -11 && nx <= 11 && nz >= -24 && nz <= 15;
        if (!ok) return false;
        for (var i = 0; i < BUILDINGS.length; i++) {
          var b = BUILDINGS[i];
          var rr = b.id === "school" ? 4.6 : 4.2;
          if (near(nx, nz, b.x, b.z, rr)) return false;
        }
        if (near(nx, nz, CHEST_POS.x, CHEST_POS.z, 1.2)) return false;
        return true;
      }
      function frame(now) {
        if (S.stopped) return;
        S.raf = requestAnimationFrame(frame);
        var dt = Math.min(100, now - (S.lastT || now)) / 1000 || 0.016;
        S.lastT = now;
        S.idleMs += dt * 1000;
        var mx = 0, mz = 0;
        var fx = -Math.sin(S.yaw), fz = -Math.cos(S.yaw);
        var rx = Math.cos(S.yaw), rz = -Math.sin(S.yaw);
        if (S.keys.up) { mx += fx; mz += fz; }
        if (S.keys.down) { mx -= fx; mz -= fz; }
        if (S.keys.left) { mx -= rx; mz -= rz; }
        if (S.keys.right) { mx += rx; mz += rz; }
        if (S.joyX || S.joyY) { mx += rx * S.joyX + fx * (-S.joyY); mz += rz * S.joyX + fz * (-S.joyY); }
        if (S.tx !== null && S.tz !== null) {
          var dx = S.tx - S.px, dz = S.tz - S.pz;
          var dd = Math.sqrt(dx * dx + dz * dz);
          if (dd < 0.3) { S.tx = null; S.tz = null; }
          else { mx += dx / dd; mz += dz / dd; }
        }
        var len = Math.sqrt(mx * mx + mz * mz);
        S.moving = len > 0.01;
        if (S.moving) {
          mx /= len; mz /= len;
          var nx = S.px + mx * TOWN_SPEED * dt, nz = S.pz + mz * TOWN_SPEED * dt;
          if (collide(nx, S.pz)) S.px = nx;
          if (collide(S.px, nz)) S.pz = nz;
          S.idleMs = 0;
        }
        /* Camera thứ nhất: mắt người, hơi ngẩng để trời ~40% khung. */
        var cam = W.camera;
        W.setVec(cam.position, S.px, 1.7, S.pz);
        cam.rotation.order = "YXZ";
        cam.rotation.y = S.yaw;
        cam.rotation.x = 0.12;
        /* NPC tự tới chào khi người chơi đứng yên 20 giây (một NPC mỗi lần). */
        if (S.idleMs > 20000 && !S.bubbleNpc && !S.npcApproach) {
          var npc = W.npcs[Math.floor(Math.random() * W.npcs.length)];
          S.npcApproach = npc;
          S.idleMs = 0;
        }
        var t = now / 1000;
        W.npcs.forEach(function (n) {
          var approaching = S.npcApproach === n;
          if (approaching) {
            var dx2 = S.px - n.x, dz2 = S.pz - n.z;
            var d2 = Math.sqrt(dx2 * dx2 + dz2 * dz2);
            if (d2 > 2.5) {
              n.x += dx2 / d2 * 2.2 * dt;
              n.z += dz2 / d2 * 2.2 * dt;
              W.setVec(n.group.position, n.x, 0, n.z);
              W.setVec(n.blob.position, n.x, 0.05, n.z);
            } else {
              n.waving = true;
              S.npcApproach = null;
              openNpcBubble(NPCS.filter(function (x) { return x.id === n.id; })[0] || NPCS[0]);
            }
          } else if (!n.waving) {
            /* NPC đứng yên, vẫy nhẹ khi người chơi tới gần. */
            n.waving = near(S.px, S.pz, n.x, n.z, TOWN_NEAR);
          }
          n.armR.rotation.z = n.waving ? Math.sin(t * 6) * 0.7 - 0.5 : Math.sin(t * 2.2) * 0.05;
          if (!approaching && !near(S.px, S.pz, n.x, n.z, TOWN_NEAR + 1)) n.waving = false;
        });
        /* Nhãn từ bay lên xuống nhẹ. */
        S.labels.forEach(function (l) {
          W.setVec(l.sprite.position, l.sprite.position.x, l.baseY + Math.sin(t * 1.5 + l.phase) * 0.15, l.sprite.position.z);
        });
        /* Ô cam dẫn đường: giữ nguyên dãy ô cam tới Trường học (không đổi trong vòng lặp). */
        W.clouds.forEach(function (c) {
          c.group.position.x += c.speed * dt;
          if (c.group.position.x > 40) c.group.position.x = -40;
        });
        W.trees.forEach(function (tr) { tr.foliage.rotation.z = Math.sin(t * 1.5 + tr.phase) * 0.06; });
        /* Vòng sáng khi đứng gần tòa nhà / rương. */
        var nearB = null;
        W.buildings.forEach(function (b) {
          var isNear = near(S.px, S.pz, b.x, b.z, TOWN_NEAR + 1.5);
          b.ring.visible = isNear;
          if (isNear) nearB = b;
        });
        S.nearChest = near(S.px, S.pz, CHEST_POS.x, CHEST_POS.z, TOWN_NEAR);
        W.chestRing.visible = S.nearChest;
        if (S.chestOpen) W.chestLid.rotation.x = -0.9;
        /* Thanh hành động khi đứng gần. */
        var act = $("townAction");
        if (act) {
          if (nearB && !S.bubbleNpc) {
            act.style.display = "block";
            act.innerHTML = "<b>" + esc(nearB.name) + "</b> · " + esc(nearB.npc) + " &nbsp;<button class='btn btn-primary' id='townEnterBtn'>" + esc(nearB.actLabel) + " →</button>";
            var eb = act.querySelector("#townEnterBtn");
            if (eb) eb.onclick = function () {
              var bd = null;
              BUILDINGS.forEach(function (x) { if (x.id === nearB.id) bd = x; });
              if (bd) openBuildingTarget(bd, function () { stg.close(); });
            };
          } else if (S.nearChest && !S.bubbleNpc) {
            act.style.display = "block";
            act.innerHTML = "<b>🎁 Rương quà</b> &nbsp;<button class='btn btn-primary' id='townChestBtn'>Mở rương →</button>";
            var cb = act.querySelector("#townChestBtn");
            if (cb) cb.onclick = openChestQuiz;
          } else {
            act.style.display = "none";
          }
        }
        S.nearBuilding = nearB;
        /* FPS nội bộ (không hiển thị ồn ào — chỉ để probe/debug). */
        S.fpsN++;
        if (now - S.fpsT > 1000) { S.fps = S.fpsN; S.fpsN = 0; S.fpsT = now; }
        try { renderer.render(W.scene, W.camera); } catch (e) {}
      }
      S.lastT = 0;
      S.fpsT = 0;
      S.raf = requestAnimationFrame(frame);
      S._frame = frame;
    }

    function stopSession() {
      S.stopped = true;
      try { if (S.raf) cancelAnimationFrame(S.raf); } catch (e) {}
      try { if (S._onKey) window.removeEventListener("keydown", S._onKey); } catch (e) {}
      try { if (S._onKeyUp) window.removeEventListener("keyup", S._onKeyUp); } catch (e) {}
      try { if (S._sizeGl) window.removeEventListener("resize", S._sizeGl); } catch (e) {}
      try {
        if (S.renderer) { S.renderer.dispose(); }
      } catch (e) {}
      try { var c = document.getElementById("townGlCanvas"); if (c && c.parentNode) c.parentNode.removeChild(c); } catch (e) {}
      if (running === S) running = null;
    }
  }

  window.G71Town = {
    start: start,
    normTown: normTown,
    freshTown: freshTown,
    wordOfDay: wordOfDay,
    buildDailyTasks: buildDailyTasks,
    markTaskDone: markTaskDone,
    yesterdayWord: yesterdayWord,
    dayEvent: dayEvent,
    growthLevel: growthLevel,
    buildings: BUILDINGS,
    npcs: NPCS,
    countries: COUNTRIES,
    chestPos: CHEST_POS,
    logic: {
      wordOfDay: wordOfDay, buildDailyTasks: buildDailyTasks, normTown: normTown,
      dayEvent: dayEvent, growthLevel: growthLevel, dueTotal: dueTotal,
      XP_WORD: XP_WORD, XP_GREET: XP_GREET, XP_CHEST: XP_CHEST
    }
  };
})();
