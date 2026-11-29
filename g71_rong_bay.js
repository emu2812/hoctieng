/* G71 — Rồng Bay Trên Mây (v83: bay liên tục, thời gian thực).
   Bùi phán 18:21 05/11: cách chơi cũ vẫn là trả bài (chọn đúng mây mới
   đi tiếp). Cách chơi mới: rồng bay về phía trước KHÔNG DỪNG, mây mang
   từ trôi từ phải sang trái; chuyển làn ↑/↓ (phím/chạm) để bay vào
   đúng mây khớp nghĩa cho trước và NÉ mây giông. Bay vào mây sai hoặc
   đâm phải mây giông thì mất tim — thua vì né dở/chậm tay, không phải
   vì trả lời sai. Mây vàng +30, vòng tốc độ ×2, combo tới ×3, vật phẩm
   sao/khiên/chậm giữ nguyên v79. Giữ luật lõi v71: đúng +10, 10 vòng,
   3 tim, thắng = hết 10 vòng còn tim, sao 1–3 + điểm cao nhất.
   Hình v83: rồng to hơn, nhãn chủ đề có nền để không đè lên mây.
   Logic thuần (không cần canvas) để probe kiểm tra được. */
(function () {
  "use strict";

  var PRAISES = ["CHUẨN!", "TUYỆT VỜI!", "ĐỈNH QUÁ!", "HAY QUÁ!", "XUẤT SẮC!", "BAY ĐẸP QUÁ!"];
  var ITEM_ICON = { star: "⭐", shield: "🛡️", slow: "🐢" };
  var BEST_KEY = "g71_rongbay_best";

  /* v115: ảnh rồng/mây thật (AI, assets/rongbay/) — vẽ bằng drawImage khi
     ảnh sẵn; GIỮ FALLBACK vẽ code khi ảnh chưa tải (máy offline/mạng chậm).
     Tải lười như rlLoadForest() ở Rồng Lửa: gọi rbLoadAll() khi mở game. */
  var RB_ART = "assets/rongbay/";
  var RB_IMGS = { dragon: "rong-bay.png", cloud: "may-trang.png", golden: "may-vang.png", storm: "may-giong.png" };
  var rbImg = {};
  function rbLoadImg(name) {
    var rec = { img: null, ok: false };
    try {
      var im = new Image();
      im.onload = function () { rec.ok = !!(im.naturalWidth && im.naturalHeight); };
      im.onerror = function () { rec.ok = false; };
      im.src = RB_ART + RB_IMGS[name];
      rec.img = im;
    } catch (e) { rec.ok = false; }
    rbImg[name] = rec;
  }
  function rbLoadAll() { Object.keys(RB_IMGS).forEach(function (n) { if (!rbImg[n]) rbLoadImg(n); }); }
  function rbReady(name) {
    var r = rbImg[name];
    return !!(r && r.img && r.ok && r.img.complete && r.img.naturalWidth > 0);
  }

  /* Vòng theo chủ đề: mỗi vòng lấy đáp án đúng từ một chủ đề khác nhau
     (du lịch, thời tiết, cảm xúc...), đáp án nhiễu lấy từ kho chung.
     Thiếu chủ đề thì về lại buildRounds cũ. */
  function buildThemedRounds(n, dist) {
    var p = G71.pool();
    var byTheme = {};
    p.forEach(function (w) {
      var t = w.theme || "";
      if (t) (byTheme[t] = byTheme[t] || []).push(w);
    });
    var themes = G71.shuffle(Object.keys(byTheme));
    if (themes.length < 2 || p.length < n + dist) return G71.buildRounds(n, dist);
    var used = {};
    var rounds = [];
    var ti = 0, guard = 0;
    while (rounds.length < n && guard++ < 300) {
      var theme = themes[ti % themes.length]; ti++;
      var cands = G71.shuffle(byTheme[theme].slice()).filter(function (w) { return !used[w.w] && !G71.isSingleLetter(w); });
      if (!cands.length) continue;
      var t = cands[0];
      var ds = [];
      var rest = G71.shuffle(p.slice());
      for (var j = 0; j < rest.length && ds.length < dist; j++) {
        var d = rest[j];
        /* v266 W4 (TC#12): nhu buildRounds — loai dap an nhieu cung nghia
           chuan hoa hoac chi khac mao tu. */
        if (!G71.isSingleLetter(d) && d.w !== t.w && G71.normVi(d.vi) !== G71.normVi(t.vi) && G71.bareW(d.w) !== G71.bareW(t.w) && ds.every(function (x) { return x.w !== d.w && G71.normVi(x.vi) !== G71.normVi(d.vi) && G71.bareW(x.w) !== G71.bareW(d.w); })) ds.push(d);
      }
      if (ds.length < dist) continue;
      used[t.w] = true;
      /* v105: ban do hien thi cua moi lua chon (vd "banh mi" -> "bánh
         mì"); so sanh dap an van dung chuoi goc. */
      var dm = {};
      dm[t.w] = G71.displayWord(t);
      ds.forEach(function (d) { dm[d.w] = G71.displayWord(d); });
      rounds.push({ vi: t.vi, correct: t.w, options: G71.shuffle([t.w].concat(ds.map(function (d) { return d.w; }))), theme: theme, disp: dm });
    }
    return rounds.length >= 3 ? rounds : G71.buildRounds(n, dist);
  }
  /* Tên chủ đề gọn để hiện trên sân: bỏ phần tiếng Anh sau dấu " - ". */
  function themeShort(theme) {
    return String(theme || "").split(" - ")[0];
  }

  var LOGIC = {
    createState: function (rounds) {
      return {
        rounds: rounds, round: 0, hearts: 3, score: 0, picked: null, over: null,
        streak: 0, bestStreak: 0,
        items: { star: 0, shield: 0, slow: 0 },
        starActive: false, slowUntil: 0,
        goldenLane: rounds.map(function (rd) { return (typeof rd.goldenLane === "number") ? rd.goldenLane : -1; }),
        speed: rounds.map(function (_, i) { return (i + 1) % 3 === 0; }),
        clouds: [], waveLive: false
      };
    },
    /* ---- Bay liên tục v83: mây trôi từ phải sang trái, rồng bay vào mây. ---- */
    dragonX: 0.16,
    cloudSpeed: function (st, now) {
      var base = 0.16 + st.round * 0.012;
      return base * (st.speed[st.round] ? 1.8 : 1) * (LOGIC.slowActive(st, now) ? 0.5 : 1);
    },
    /* Một đợt mây = 1 vòng: 3 mây từ (mỗi làn 1 mây, tới rồng lệch nhau
       chút để người chơi kịp chuyển làn đón mây đúng) + thỉnh thoảng
       1 mây giông ở làn ngẫu nhiên (không từ — chỉ né). */
    spawnWave: function (st) {
      if (st.over || st.round >= st.rounds.length) return false;
      var rd = st.rounds[st.round];
      st.clouds = [];
      for (var li = 0; li < 3; li++) {
        st.clouds.push({ lane: li, x: 1.18 + li * 0.05, kind: "word",
          word: rd.options[li], disp: (rd.disp && rd.disp[rd.options[li]]) || rd.options[li], golden: li === st.goldenLane[st.round] });
      }
      if (Math.random() < 0.35) {
        st.clouds.push({ lane: Math.floor(Math.random() * 3), x: 1.45, kind: "storm" });
      }
      st.waveLive = true;
      return true;
    },
    /* Mất tim vì đâm mây giông: khiên chặn 1 lần, không thì trừ tim. */
    loseHeartRB: function (st) {
      if (st.items.shield > 0) { st.items.shield--; return { blocked: true }; }
      st.hearts--;
      st.streak = 0; st.starActive = false;
      if (st.hearts <= 0) st.over = "lose";
      return { blocked: false };
    },
    /* Trôi mây + va chạm với rồng (lane = làn rồng đang bay). Trả về
       danh sách sự kiện để tầng vẽ hiện biểu ngữ/pháo/rung. Mây từ
       chạm rồng thì gọi pick() cũ (luật điểm/combo/vật phẩm giữ nguyên);
       mây ở làn khác trôi qua không sao. */
    tickClouds: function (st, dt, now, lane) {
      if (st.over || !st.waveLive) return [];
      var events = [];
      var spd = LOGIC.cloudSpeed(st, now);
      var dx = LOGIC.dragonX;
      for (var i = st.clouds.length - 1; i >= 0; i--) {
        var c = st.clouds[i];
        c.x -= spd * dt;
        if (c.x < -0.18) { st.clouds.splice(i, 1); continue; }
        if (c.x > dx + 0.03 || c.hit) continue;
        c.hit = true;
        if (c.lane !== lane) continue;
        if (c.kind === "storm") {
          var r = LOGIC.loseHeartRB(st);
          events.push({ type: r.blocked ? "stormBlocked" : "stormHit" });
          if (st.over) { st.clouds = []; st.waveLive = false; break; }
        } else {
          var res = LOGIC.pick(st, c.lane);
          if (res) events.push({ type: res.correct ? "correct" : (res.blocked ? "blocked" : "wrong"), res: res });
          st.clouds = [];
          st.waveLive = false;
          break; /* đợt kết thúc khi bay vào một mây từ — dừng vòng lặp
            ngay (clouds đã rỗng, đọc tiếp sẽ lỗi). */
        }
      }
      return events;
    },
    comboMult: function (streak) { return streak >= 5 ? 3 : (streak >= 3 ? 2 : 1); },
    starsFor: function (score, win) {
      if (!win) return 0;
      return score >= 150 ? 3 : (score >= 90 ? 2 : 1);
    },
    /* Vật phẩm kiếm bằng chuỗi: chuỗi 3 → sao, chuỗi 5 → khiên, chuỗi 7
       → chậm (mỗi mốc chỉ cho 1 món; chuỗi dài hơn lặp lại các mốc). */
    earnForStreak: function (streak) {
      if (streak > 0 && streak % 3 === 0) return "star";
      if (streak > 0 && streak % 5 === 0) return "shield";
      if (streak > 0 && streak % 7 === 0) return "slow";
      return null;
    },
    useItem: function (st, kind, now) {
      if (st.over) return false;
      if (kind === "star") {
        if (st.items.star > 0 && !st.starActive) { st.items.star--; st.starActive = true; return true; }
        return false;
      }
      if (kind === "slow") {
        if (st.items.slow > 0) { st.items.slow--; st.slowUntil = (now || 0) + 5000; return true; }
        return false;
      }
      return false; /* khiên bị động: tự chặn khi chọn sai, không bấm dùng */
    },
    slowActive: function (st, now) { return !!st.slowUntil && (now || 0) < st.slowUntil; },
    pick: function (st, laneIdx) {
      if (st.over || st.picked !== null) return null;
      var rd = st.rounds[st.round];
      if (!rd) return null;
      var correct = rd.options[laneIdx] === rd.correct;
      st.picked = laneIdx;
      var res = { correct: correct, correctWord: rd.correct, points: 0, streak: st.streak, mult: 1,
        golden: laneIdx === st.goldenLane[st.round], speed: !!st.speed[st.round], earned: null, blocked: false };
      if (correct) {
        st.streak++;
        if (st.streak > st.bestStreak) st.bestStreak = st.streak;
        var mult = LOGIC.comboMult(st.streak);
        var base = res.golden ? 30 : 10;
        var pts = base * mult * (res.speed ? 2 : 1) * (st.starActive ? 2 : 1);
        st.score += 10; /* +10 gốc mỗi lần đúng (luật lõi v71; probe v74 bắt đúng chuỗi này) */
        if (pts > 10) st.score += (pts - 10); /* thưởng thêm: combo / mây vàng / vòng tốc độ / sao */
        res.points = pts; res.mult = mult; res.streak = st.streak;
        st.starActive = false;
        var earned = LOGIC.earnForStreak(st.streak);
        if (earned) {
          var cap = earned === "star" ? 3 : 2;
          if (st.items[earned] < cap) st.items[earned]++;
          res.earned = earned;
        }
      } else {
        if (st.items.shield > 0) {
          st.items.shield--;
          res.blocked = true;
        } else {
          st.hearts--;
          if (st.hearts <= 0) { st.over = "lose"; st.streak = 0; return res; }
        }
        st.streak = 0;
        st.starActive = false;
      }
      st.round++;
      st.picked = null;
      if (st.round >= st.rounds.length) st.over = "win";
      return res;
    }
  };

  function bestScore() {
    try { return parseInt(window.localStorage.getItem(BEST_KEY) || "0", 10) || 0; } catch (e) { return 0; }
  }
  function saveBest(v) {
    try { window.localStorage.setItem(BEST_KEY, String(v)); } catch (e) {}
  }

  function start() {
    rbLoadAll(); /* v115: bắt đầu tải ảnh rồng/mây ngay khi mở game */
    var rounds = buildThemedRounds(10, 2);
    if (rounds.length < 3) { try { toast("Chưa đủ từ vựng để chơi."); } catch (e) {} return; }
    /* Mây vàng: mỗi vòng ~40% có một đám mây vàng ở làn ngẫu nhiên (làn
       vàng không liên quan đáp án đúng — chọn đúng vào mây vàng mới +30).
       Đảm bảo ít nhất 2 vòng có mây vàng trong một lượt chơi. */
    var goldenCount = 0;
    rounds.forEach(function (rd) {
      if (Math.random() < 0.4) { rd.goldenLane = Math.floor(Math.random() * 3); goldenCount++; }
    });
    if (goldenCount < 2) {
      var idxs = G71.shuffle(rounds.map(function (_, i) { return i; }));
      for (var gi = 0; gi < idxs.length && goldenCount < 2; gi++) {
        if (typeof rounds[idxs[gi]].goldenLane !== "number") {
          rounds[idxs[gi]].goldenLane = Math.floor(Math.random() * 3);
          goldenCount++;
        }
      }
    }
    var st = LOGIC.createState(rounds);
    var running = true;
    var lane = 1; /* 0 = trên, 1 = giữa, 2 = dưới */
    var waveGapUntil = 0; /* tới lúc thả đợt mây tiếp theo */
    var banner = "";
    var bannerUntil = 0; /* v267 S-2: banner chỉ sống 1200ms, đợt mới thì xóa ngay */
    var bannerOk = true;
    var notice = "";
    var noticeUntil = 0;
    var lastPraise = "";
    var particles = [];
    var shakeUntil = 0;
    var celebrateUntil = 0;
    var dragonY = 0;
    var stg = G71.openStage("🐉 Rồng Bay Trên Mây", function () { running = false; },
      "Rồng bay về phía trước không dừng, mây mang từ trôi từ phải sang trái. Chuyển làn ↑/↓ (phím/chạm) để bay vào đúng mây khớp nghĩa cho trước và né mây giông. Bay vào mây sai hoặc đâm phải mây giông thì mất tim. Mây vàng +30, vòng tốc độ ×2, combo tới ×3.");
    /* Tiêu đề hiện đủ tên trên màn hẹp: nút Thoát chỉ còn icon ✕. */
    var exitBtn = stg.el.querySelector("#g71Exit");
    if (exitBtn) { exitBtn.textContent = "✕"; exitBtn.title = "Thoát"; }
    var cv = stg.canvas, ctx = stg.ctx;
    /* Nút vật phẩm nổi góc phải sân (tạo một lần, hud() chỉ cập nhật). */
    var itemBar = document.createElement("div");
    itemBar.id = "g71Items";
    /* v267 C-2: cụm vật phẩm xuống hàng riêng DƯỚI pill chủ đề (top:42px,
       pill ở y 8–34) nên không bao giờ đè lên pill nữa; pill được dùng
       hết chiều rộng sân. */
    itemBar.style.cssText = "position:absolute;top:42px;right:10px;z-index:4;display:flex;gap:6px;align-items:center;";
    itemBar.innerHTML = '<button type="button" id="g71ItemStar" class="btn" title="Sao: vòng sau điểm gấp đôi" style="flex:none;padding:3px 6px;font-size:13px;">⭐×0</button>'
      + '<span id="g71ItemShield" title="Khiên: tự chặn 1 lần chọn sai" style="flex:none;background:#fff;border:2px solid #FDE68A;border-radius:12px;padding:3px 6px;font-weight:700;font-size:13px;">🛡️×0</span>'
      + '<button type="button" id="g71ItemSlow" class="btn" title="Chậm: mây chậm lại 5 giây" style="flex:none;padding:3px 6px;font-size:13px;">🐢×0</button>';
    stg.wrap.appendChild(itemBar);
    var starBtn = itemBar.querySelector("#g71ItemStar");
    var shieldBadge = itemBar.querySelector("#g71ItemShield");
    var slowBtn = itemBar.querySelector("#g71ItemSlow");
    if (starBtn) starBtn.onclick = function () { if (LOGIC.useItem(st, "star", performance.now())) hud(); };
    if (slowBtn) slowBtn.onclick = function () { if (LOGIC.useItem(st, "slow", performance.now())) hud(); };

    function hud() {
      var rd = st.rounds[Math.min(st.round, st.rounds.length - 1)];
      /* v267 S-1: nghĩa RỜI HUD — vẽ thành pill ngay trên đầu rồng trong
         frame() (20px/800, theo rồng bay). HUD chỉ giữ Tim / Vòng / Điểm
         / Combo. (Trước đây nghĩa 13px ở HUD, xa rồng gần nửa màn hình.) */
      stg.hud.style.fontSize = "14px";
      stg.hud.innerHTML = "<span style=\"flex:none\">" + G71.hearts(st.hearts) + "</span>"
        + "<span style=\"flex:none\">Vòng " + (Math.min(st.round + 1, st.rounds.length)) + "/" + st.rounds.length + "</span>"
        + "<span style=\"flex:none\">" + Math.round(st.round / st.rounds.length * 100) + "%</span>"
        + "<span style=\"flex:none\">Điểm " + st.score + "</span>"
        + (st.streak >= 2 ? "<span style=\"flex:none;color:#B45309\">🔥×" + LOGIC.comboMult(st.streak) + "</span>" : "");
      if (starBtn) { starBtn.textContent = "⭐×" + st.items.star; starBtn.disabled = st.items.star <= 0 || st.starActive || !!st.over; }
      if (shieldBadge) shieldBadge.textContent = "🛡️×" + st.items.shield;
      if (slowBtn) { slowBtn.textContent = "🐢×" + st.items.slow; slowBtn.disabled = st.items.slow <= 0 || LOGIC.slowActive(st, performance.now()) || !!st.over; }
    }
    hud();
    if (!ctx) { stg.hud.insertAdjacentHTML("beforeend", "<p>Trình duyệt này chưa hỗ trợ canvas.</p>"); return; } /* v113-fix: giu HUD (Vong/Diem/Nghia) khi khong co canvas — chi them dong bao, khong xoa HUD nhu S12 (lam mat HUD o jsdom + may khong canvas). */

    function onKey(e) {
      if (e.key === "ArrowUp") { lane = Math.max(0, lane - 1); e.preventDefault(); }
      else if (e.key === "ArrowDown") { lane = Math.min(2, lane + 1); e.preventDefault(); }
      else if (e.key === "1") { if (LOGIC.useItem(st, "star", performance.now())) hud(); }
      else if (e.key === "2") { if (LOGIC.useItem(st, "slow", performance.now())) hud(); }
    }
    document.addEventListener("keydown", onKey);
    cv.addEventListener("click", function (e) {
      var r = cv.getBoundingClientRect();
      var py = (e.clientY - r.top) / r.height;
      lane = py < 0.34 ? 0 : (py < 0.60 ? 1 : 2); /* v113 S12: mốc bấm theo điểm giữa các làn mới. */
    });

    var ended = false;
    function maybeEnd() {
      if (ended || !st.over) return;
      ended = true;
      running = false;
      document.removeEventListener("keydown", onKey);
      var best = Math.max(bestScore(), st.score);
      saveBest(best);
      if (st.over === "win") {
        var stars = LOGIC.starsFor(st.score, true);
        G71.endScreen(stg, true, "🎉 Thắng rồi!",
          ["Sao: " + "★".repeat(stars) + "☆".repeat(3 - stars) + ".",
           "Điểm: " + st.score + " · Điểm cao nhất: " + best + " · Chuỗi dài nhất: " + st.bestStreak + "."],
          start);
      } else {
        G71.endScreen(stg, false, "Hết tim rồi!",
          ["Điểm: " + st.score + " · Điểm cao nhất: " + best + ".",
           "Chuỗi dài nhất: " + st.bestStreak + "."],
          start);
      }
    }

    var last = performance.now();
    /* Pháo hạt khi chọn đúng: CHỈ màu trong bảng ART_DIRECTION (hổ phách + teal + chàm nhạt + trắng). */
    function burst(x, y) {
      var colors = ["#F59E0B", "#0D9488", "#FBBF24", "#A5B4FC", "#ffffff"];
      for (var i = 0; i < 42; i++) {
        particles.push({ x: x, y: y, vx: (Math.random() - 0.5) * 360, vy: -Math.random() * 260 - 40,
          g: 520, life: 0.9 + Math.random() * 0.4, t: 0, c: colors[i % colors.length], r: 2 + Math.random() * 3.5 });
      }
    }
    function frame(now) {
      if (!running) return;
      /* v117 P3b: tam dung khi hop thoai "?" dang mo. */
      if (stg.paused) { last = now; requestAnimationFrame(frame); return; }
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      var W = cv.width, H = cv.height;
      if (!W || !H) { requestAnimationFrame(frame); return; }
      var rdIdx = Math.min(st.round, st.rounds.length - 1);
      var rd = st.rounds[rdIdx];
      var laneYs = [H * 0.20, H * 0.48, H * 0.72]; /* v113 S12: siết làn — làn dưới lên 0.72H để mây làn dưới hiện trọn, lề dưới ~0.28H (ảnh Bùi 06:14: mây cuối bị cắt ở mép dưới màn hình dọc). */
      var speedRound = !!st.speed[rdIdx];
      var slowNow = LOGIC.slowActive(st, now);
      var cg = G71.cloudGeom(W, H);
      var bob = Math.sin(now / 260) * 8;

      /* Thả đợt mây mới sau khoảng nghỉ ngắn giữa các đợt. */
      if (!st.waveLive && !st.over && now >= waveGapUntil) {
        if (LOGIC.spawnWave(st)) {
          banner = ""; /* v267 S-2: đợt mới bắt đầu là banner cũ phải biến mất ngay, không chờ hết hạn */
          if (st.speed[st.round]) {
            notice = "⚡ VÒNG TỐC ĐỘ — ĐIỂM ×2!";
            noticeUntil = now + 1400;
          }
        }
      }
      /* Trôi mây + va chạm: mây từ gọi pick() cũ, mây giông trừ tim. */
      var evs = LOGIC.tickClouds(st, dt, now, lane);
      evs.forEach(function (ev) {
        var res = ev.res;
        if (ev.type === "correct") {
          var praise = PRAISES[Math.floor(Math.random() * PRAISES.length)];
          if (praise === lastPraise) praise = PRAISES[(PRAISES.indexOf(praise) + 1) % PRAISES.length];
          lastPraise = praise;
          banner = (res.golden ? "☀️ MÂY VÀNG! " : "") + praise + " +" + res.points
            + (res.earned ? " · Nhận " + ITEM_ICON[res.earned] + "!" : "");
          bannerOk = true;
          bannerUntil = now + 1200; /* v267 S-2 */
          celebrateUntil = now + 600;
          burst(W * LOGIC.dragonX, laneYs[lane]);
          waveGapUntil = now + 1000;
        } else if (ev.type === "blocked") {
          banner = "🛡️ Khiên đã chặn! Đáp án: " + res.correctWord;
          bannerOk = true;
          bannerUntil = now + 1200; /* v267 S-2 */
          shakeUntil = now + 250;
          waveGapUntil = now + 1000;
          /* v103 P2.8: chon sai (du duoc khien chan) thi tu do vao hang doi on. */
          try { if (typeof recordGameMiss === "function") recordGameMiss(res.correctWord, "rong-bay"); } catch (e) {}
        } else if (ev.type === "wrong") {
          banner = "Sai rồi! Đáp án: " + res.correctWord;
          bannerOk = false;
          bannerUntil = now + 1200; /* v267 S-2 */
          shakeUntil = now + 300;
          waveGapUntil = now + 1000;
          /* v103 P2.8: chon sai thi tu do vao hang doi on. */
          try { if (typeof recordGameMiss === "function") recordGameMiss(res.correctWord, "rong-bay"); } catch (e) {}
        } else if (ev.type === "stormHit") {
          banner = "⛈️ Mây giông! Đâm phải mất 1 tim — né sang làn khác!";
          bannerOk = false;
          bannerUntil = now + 1200; /* v267 S-2 */
          shakeUntil = now + 300;
        } else if (ev.type === "stormBlocked") {
          banner = "🛡️ Khiên đã chặn mây giông!";
          bannerOk = true;
          bannerUntil = now + 1200; /* v267 S-2 */
          shakeUntil = now + 250;
        }
        hud();
      });

      var shaking = now < shakeUntil;
      if (shaking) { ctx.save(); ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8); }
      ctx.clearRect(0, 0, W, H);
      G71.paintSky(ctx, W, H, now);
      /* Mây xa trôi ngang tốc độ khác nhau (parallax) + chim bay qua. */
      for (var f = 0; f < 3; f++) {
        var fw = W + 240;
        var fx = (((f * 260 - now * (0.012 + f * 0.008)) % fw) + fw) % fw - 120;
        ctx.globalAlpha = 0.42 - f * 0.09;
        G71.drawCloudWide(ctx, fx, H * (0.07 + f * 0.07), 42 - f * 7, 18 - f * 2);
      }
      ctx.globalAlpha = 1;
      var birdX = ((now * 0.03) % (W + 240)) - 120;
      var birdY = H * 0.13;
      var flap = Math.sin(now / 120) * 4;
      ctx.strokeStyle = "rgba(31,36,48,.55)"; ctx.lineWidth = 2; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(birdX - 9, birdY + flap); ctx.quadraticCurveTo(birdX, birdY - 5 - flap, birdX + 9, birdY + flap);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.7)";
      ctx.lineWidth = 3;
      ctx.setLineDash([14, 12]);
      laneYs.forEach(function (ly) {
        ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(W, ly); ctx.stroke();
      });
      ctx.setLineDash([]);
      /* Mây trôi từ phải sang trái (v83): mỗi mây ở vị trí logic của nó;
         mây từ trắng mang chữ, mây giông xám đậm có tia chớp — nhìn là
         biết phải né. Mây đã qua rồng thì trôi tiếp ra khỏi sân. */
      st.clouds.forEach(function (c) {
        var cx = c.x * W;
        var cy = laneYs[c.lane];
        if (cx < -cg.hw - 20 || cx > W + cg.hw + 20) return;
        if (c.kind === "storm") {
          ctx.save();
          ctx.fillStyle = "rgba(15,23,42,0.12)";
          ctx.beginPath();
          ctx.ellipse(cx, cy + cg.hh * 0.62, cg.hw * 0.9, cg.hh * 0.32, 0, 0, Math.PI * 2);
          ctx.fill();
          /* v115: mây giông ảnh thật (may-giong.png) khi đã tải; chưa tải
             thì vẽ code cũ (mây chàm + tia chớp hổ phách). */
          if (rbReady("storm")) {
            var sim = rbImg.storm.img;
            var sw = cg.hw * 2.7, sh = sw * sim.naturalHeight / sim.naturalWidth;
            ctx.drawImage(sim, cx - sw / 2, cy - sh / 2, sw, sh);
          } else {
            ctx.fillStyle = "#312E81"; /* v114: mây giông chàm đậm (ART_DIRECTION), không xám ngoài bảng. */
            ctx.beginPath();
            ctx.ellipse(cx - cg.hw * 0.55, cy + cg.hh * 0.08, cg.hw * 0.45, cg.hh * 0.62, 0, 0, Math.PI * 2);
            ctx.ellipse(cx, cy - cg.hh * 0.18, cg.hw * 0.6, cg.hh * 0.72, 0, 0, Math.PI * 2);
            ctx.ellipse(cx + cg.hw * 0.55, cy + cg.hh * 0.08, cg.hw * 0.45, cg.hh * 0.62, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(cx - cg.hw, cy + cg.hh * 0.02, cg.hw * 2, cg.hh * 0.5);
            ctx.fillStyle = "#FBBF24"; /* v114: tia chớp hổ phách nhạt (ART_DIRECTION). */
            ctx.beginPath();
            ctx.moveTo(cx + 4, cy - 4); ctx.lineTo(cx - 6, cy + 12); ctx.lineTo(cx, cy + 12);
            ctx.lineTo(cx - 4, cy + 26); ctx.lineTo(cx + 8, cy + 8); ctx.lineTo(cx + 2, cy + 8);
            ctx.closePath(); ctx.fill();
          }
          ctx.restore();
          return;
        }
        /* v115: mây từ ảnh thật (may-trang.png / may-vang.png) khi đã tải;
           chưa tải thì vẽ code cũ. Sao ★ của mây vàng giữ nguyên, vị trí
           theo mép mây (ảnh rộng hơn nên tính theo cỡ ảnh). */
        var cname = c.golden ? "golden" : "cloud";
        var cw = 0, ch = 0;
        if (rbReady(cname)) {
          var cim = rbImg[cname].img;
          cw = cg.hw * 2.7; ch = cw * cim.naturalHeight / cim.naturalWidth;
          ctx.drawImage(cim, cx - cw / 2, cy - ch / 2, cw, ch);
        } else {
          G71.drawCloudWide(ctx, cx, cy, cg.hw, cg.hh);
          if (c.golden) {
            ctx.strokeStyle = "#F59E0B"; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.ellipse(cx, cy, cg.hw + 6, cg.hh + 6, 0, 0, Math.PI * 2); ctx.stroke();
          }
        }
        if (c.golden) {
          ctx.fillStyle = "#B45309";
          var starX = cw ? cx + cw / 2 - 8 : cx + cg.hw - 6;
          var starY = ch ? cy - ch / 2 - 2 : cy - cg.hh - 4;
          G71.drawFitText(ctx, "★", starX, starY, 22, 15, 11, 1, "800");
        }
        ctx.fillStyle = "#1F2430";
        /* v113 S12 (luật trọng tâm, lệnh Bùi): từ mục tiêu — mây khớp nghĩa
           cho trước — TO nhất và NÉT nhất màn: 24px/800 + halo trắng để chữ
           tách khỏi nền mây/trời. Các mây khác giữ 18px/700. */
        var isTarget = rd && (c.word === rd.correct);
        if (isTarget) G71.drawFitText(ctx, c.disp || c.word, cx, cy, cg.hw * 2 - 24, 24, 13, 2, "800", "#FFFFFF");
        else G71.drawFitText(ctx, c.disp || c.word, cx, cy, cg.hw * 2 - 24, 18, 11, 2, "700");
      });
      /* Chủ đề vòng (góc trái trên): nền trắng đặc để chữ không đè lên
         mây trôi phía sau (sửa xấu 18:11). */
      if (rd && rd.theme) {
        /* v113 S12: pill 1 dòng duy nhất, rộng đo theo chữ thật (lệnh Bùi:
           mọi chữ hiện đủ). Trước đây rộng cố định min(W*0.42,180) mà nhãn
           thật "Chủ đề: Quản lý dự án (3)" đã ~182px ở 14px nên drawFitText
           ngắt 2 dòng nhét trong pill cao 26px — dòng 2 tràn khỏi pill.
           v267 C-2: cụm vật phẩm đã xuống hàng riêng (top:42px) nên pill
           dùng hết chiều rộng sân (W-16), không chừa 160px nữa. */
        var label = "Chủ đề: " + themeShort(rd.theme) + (speedRound ? " · ⚡×2" : "");
        ctx.font = "700 14px system-ui, sans-serif";
        var pillW = Math.min(Math.ceil(ctx.measureText(label).width) + 20, W - 16);
        if (pillW < 80) pillW = 80;
        /* v113 S12b: nhãn quá dài thì rút gọn theo bậc (vẫn 1 dòng, đủ chữ,
           không cắt bằng …, không thu xuống 6-7px): bỏ hậu tố tốc độ trước
           (băng-rôn đã báo vòng tốc độ), rồi bỏ phụ đề sau ": " (chỉ còn
           tên bộ, vd "Native Chunks 3"). Nhãn dài nhất trong kho
           ("...Native Chunks 3: Polite and Social Phrases · ⚡×2", 56 ký
           tự) cũng vừa sau 2 bước rút gọn. */
        function pillFits(txt, size) {
          ctx.font = "700 " + size + "px system-ui, sans-serif";
          return ctx.measureText(txt).width <= pillW - 16;
        }
        if (!pillFits(label, 9)) {
          var shortLabel = "Chủ đề: " + themeShort(rd.theme);
          if (pillFits(shortLabel, 9)) label = shortLabel;
          else {
            var headLabel = "Chủ đề: " + themeShort(rd.theme).split(": ")[0];
            if (pillFits(headLabel, 9)) label = headLabel;
          }
        }
        ctx.fillStyle = "rgba(255,255,255,.92)";
        G71.rr(ctx, 8, 8, pillW, 26, 13); ctx.fill();
        ctx.strokeStyle = "rgba(31,36,48,.25)"; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = "rgba(31,36,48,.85)";
        G71.drawFitText(ctx, label, 8 + pillW / 2, 21, pillW - 16, 14, 9, 1, "700");
      }
      /* Rồng: bổng theo nhịp thở, nghiêng khi đổi làn, nhảy mừng khi đúng,
         rung nhẹ khi sai. */
      var joy = now < celebrateUntil ? -Math.abs(Math.sin(now / 90)) * 12 : 0;
      var dj = now < shakeUntil ? (Math.random() - 0.5) * 8 : 0;
      var dy = laneYs[lane] + bob + joy;
      var tilt = Math.max(-0.22, Math.min(0.22, (dy - dragonY) * 0.004));
      dragonY = dy;
      ctx.save();
      /* v114: rồng TO hơn (38 → 52) + quầng hổ phách sau lưng — trọng tâm
         TO và NÉT nhất màn. Dịch phải thêm 34px để đuôi không chạm mép
         trái màn dọc (đuôi dài 2,2×52px). */
      ctx.translate(W * LOGIC.dragonX + 34 + dj, dy);
      ctx.rotate(tilt);
      /* v115: rồng ảnh thật (rong-bay.png 800×600) khi đã tải; quầng to
         theo (ảnh rồng rộng hơn rồng vẽ code). Chưa tải thì vẽ code cũ. */
      if (rbReady("dragon")) {
        var dim = rbImg.dragon.img;
        var dw = 220, dh = dw * dim.naturalHeight / dim.naturalWidth;
        ctx.fillStyle = "rgba(245,158,11,.20)";
        ctx.beginPath(); ctx.ellipse(0, 0, 125, 88, 0, 0, Math.PI * 2); ctx.fill();
        ctx.drawImage(dim, -dw / 2, -dh / 2, dw, dh);
      } else {
        ctx.fillStyle = "rgba(245,158,11,.20)";
        ctx.beginPath(); ctx.ellipse(0, 0, 78, 52, 0, 0, Math.PI * 2); ctx.fill();
        G71.drawDragon(ctx, 0, 0, 52);
      }
      ctx.restore();
      /* v267 S-1: nghĩa nằm trong pill hổ phách nhạt NGAY TRÊN ĐẦU RỒNG
         (theo rồng bay), 20px/800, tối đa 2 dòng — không còn ở HUD.
         Pill kẹp trong màn (tâm x kẹp mép, đỉnh không cao hơn y=38 để
         không đè lên pill chủ đề ở hàng trên; ở làn trên cùng pill đè
         lên phần đầu rồng nhưng nền đặc nên vẫn đọc được).
         v267 S-10: giữa các đợt (chưa có mây) hiện "Đợt N — chuẩn bị!"
         thay cho nghĩa, không để màn hình trống 1 giây. */
      if (!st.over && rd) {
        var __pillTxt = (!st.waveLive) ? ("Đợt " + (st.round + 1) + " — chuẩn bị!") : ("Nghĩa: " + rd.vi);
        ctx.font = "800 20px system-ui, sans-serif";
        var __pillW = Math.min(W - 16, Math.ceil(ctx.measureText(__pillTxt).width) + 28);
        var __pillH = (ctx.measureText(__pillTxt).width > W - 32) ? 58 : 34;
        var __pillCx = Math.max(__pillW / 2 + 4, Math.min(W - __pillW / 2 - 4, W * LOGIC.dragonX + 34));
        var __pillCy = dy - 78;
        if (__pillCy - __pillH / 2 < 38) __pillCy = 38 + __pillH / 2;
        ctx.fillStyle = "rgba(254,243,199,.95)";
        G71.rr(ctx, __pillCx - __pillW / 2, __pillCy - __pillH / 2, __pillW, __pillH, 16); ctx.fill();
        ctx.strokeStyle = "#F59E0B"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#92400E";
        G71.drawFitText(ctx, __pillTxt, __pillCx, __pillCy, __pillW - 16, 20, 13, 2, "800");
      }
      G71.drawSnake(ctx, W * 0.08, H - 44, 20, false);
      /* Hạt nổ khi chọn đúng. */
      for (var pi = particles.length - 1; pi >= 0; pi--) {
        var p = particles[pi];
        p.t += dt;
        if (p.t >= p.life) { particles.splice(pi, 1); continue; }
        p.vy += p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.globalAlpha = 1 - p.t / p.life;
        ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (notice && now < noticeUntil) {
        ctx.fillStyle = "#B45309";
        G71.drawFitText(ctx, notice, W / 2, H * 0.12, W - 32, 22, 13, 2, "800");
      } else if (banner && now < bannerUntil) { /* v267 S-2: banner hết hạn thì không vẽ nữa */
        ctx.fillStyle = bannerOk ? "#0D9488" : "#92400E"; /* v114: đúng = teal, sai = hổ phách đậm — CHỈ màu trong bảng ART_DIRECTION (§1), không xanh lá/đỏ ngoài bảng. */
        G71.drawFitText(ctx, banner, W / 2, H * 0.12, W - 32, 30, 15, 2, "800");
      }
      if (shaking) ctx.restore();
      maybeEnd();
      if (running) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  window.G71RongBay = { start: start, logic: LOGIC, buildThemedRounds: buildThemedRounds, themeShort: themeShort, praises: PRAISES };
})();
