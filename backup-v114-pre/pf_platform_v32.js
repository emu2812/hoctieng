/* DOT V32 PLATFORMER 01/11: ban do game Di canh nhat sao (canvas that).
   6 cong, moi cong 3 be tru cao tu mat dat (phai nhay len be moi chon
   duoc) + khung cong chan cuoi vung (khong nhay vot qua cong khi chua
   tra loi dung); ho giua cac vung; sao mang tu vung cua track; co cuoi
   man. Nhan vat/do hoa tu ve bang code, KHONG dung tai san Mario/Nintendo. */
function pfBuildLevel(track) {
  var gates = gamePoolRounds(track, 6);
  var pool = gameShuffle(gamePoolWords(track));
  var ci = 0;
  var nextCoin = function () { var c = pool[ci % pool.length]; ci++; return c; };
  var GY = 300;
  var grounds = [], plats = [], coins = [], gateList = [];
  var pitW = [70, 80, 90, 100, 110, 120];
  var x = 60;
  gates.forEach(function (g, gi) {
    var zs = x;
    grounds.push({ x0: zs, x1: zs + 420 });
    for (var k = 0; k < 3; k++) { var c0 = nextCoin(); coins.push({ x: zs + 90 + k * 110, y: GY - 70 - (k === 1 ? 30 : 0), w: c0.w, vi: c0.vi, taken: false }); }
    plats.push({ x: zs + 180, y: GY - 120, w: 120, h: 20 });
    var c1 = nextCoin(); coins.push({ x: zs + 240, y: GY - 150, w: c1.w, vi: c1.vi, taken: false });
    x = zs + 420;
    var pw = pitW[gi];
    var c2 = nextCoin(); coins.push({ x: x + pw / 2, y: GY - 90, w: c2.w, vi: c2.vi, taken: false });
    x += pw;
    var gx = x;
    grounds.push({ x0: gx, x1: gx + 430 });
    var blocks = g.opts.map(function (o, bi) { return { x: gx + 40 + bi * 130, w: 110, top: GY - 90, opt: o, correct: bi === g.a, disabled: false }; });
    gateList.push({ x0: gx, vi: g.vi, blocks: blocks, done: false, round: g });
    var c3 = nextCoin(); coins.push({ x: gx + 420, y: GY - 70, w: c3.w, vi: c3.vi, taken: false });
    x = gx + 430;
  });
  grounds.push({ x0: x, x1: x + 300 });
  return { GY: GY, grounds: grounds, plats: plats, coins: coins, gates: gateList, flagX: x + 200, worldW: x + 300 };
}
  if (l.gameId === "platform") {
    /* DOT V32 PLATFORMER 01/11: thay quiz chon dap an bang game chay-nhay
       canvas that (chay, nhay, ho, sao, cong, co). Khong goi render()
       giua van — HUD cap nhat truc tiep qua DOM; chi finish()/back moi
       render lai (khi do phai huy loop + listener truoc). Nhan vat/do hoa
       tu ve bang code, KHONG dung tai san Mario/Nintendo. */
    if (l.pfCleanup) { try { l.pfCleanup(); } catch (e) {} l.pfCleanup = null; }
    var LV = l.pfLevel || (l.pfLevel = pfBuildLevel(l.gameTrack));
    var P = l.pfPlayer || (l.pfPlayer = { x: 80, y: LV.GY, vy: 0, onGround: true, face: 1, run: 0 });
    var keys = l.pfKeys || (l.pfKeys = { left: false, right: false, jump: false });
    var ST = l.pfState || (l.pfState = { lives: 3, stars: 0, gates: 0, paused: false, msg: "Chạy, nhảy, nhặt sao, nhảy lên đúng bệ ở mỗi cổng!", t: 0 });
    var W = 720, H = 360, GY = LV.GY;
    var hud = function () {
      var h = document.getElementById("pfHud");
      if (h) h.textContent = "Điểm: " + l.score + " · ⭐ " + ST.stars + " sao · ❤️ " + ST.lives + " mạng · Cổng: " + ST.gates + "/6";
      var m = document.getElementById("pfMsg");
      if (m) m.textContent = ST.msg;
      var pm = document.getElementById("pfPauseMsg");
      if (pm) pm.style.display = ST.paused ? "block" : "none";
    };
    var curGateIdx = function () { for (var i = 0; i < LV.gates.length; i++) if (!LV.gates[i].done) return i; return LV.gates.length; };
    var checkpointX = function () { var gi = curGateIdx(); if (gi >= LV.gates.length) return LV.flagX - 100; return gi === 0 ? 80 : LV.gates[gi].x0 - 150; };
    var pfCleanup = function () {
      l.pfRunning = false;
      if (l.pfRAF) { try { (window.cancelAnimationFrame || clearTimeout)(l.pfRAF); } catch (e) {} l.pfRAF = null; }
      try { window.removeEventListener("keydown", onKeyDown); window.removeEventListener("keyup", onKeyUp); } catch (e) {}
    };
    var die = function (why) {
      ST.lives--;
      if (ST.lives <= 0) {
        ST.msg = why + " Hết 3 mạng — ván kết thúc.";
        pfCleanup();
        finish(l.score, ST.gates >= 6 ? 3 : (ST.gates >= 4 ? 2 : (ST.gates > 0 ? 1 : 0)), "Đi cảnh: qua " + ST.gates + "/6 cổng · nhặt " + ST.stars + " sao.");
        return;
      }
      ST.msg = why + " Mất 1 mạng — chơi lại từ đầu cổng này.";
      P.x = checkpointX(); P.y = GY; P.vy = 0; P.onGround = true;
    };
    var chooseBlock = function (gate, blk) {
      if (gate.done || blk.disabled) return;
      if (blk.correct) {
        gate.done = true; ST.gates++; l.score += 20;
        ST.msg = "✓ Đúng! " + blk.opt + " — " + gate.vi + ". Cổng mở, chạy tiếp!";
      } else {
        blk.disabled = true;
        ST.msg = "✗ Sai rồi — " + blk.opt + " không phải nghĩa của " + gate.vi + ".";
        try { gameRecordWrong(l, "platform", curGateIdx(), gate.round); } catch (e) {}
        die("Vấp ở cổng rồi.");
      }
    };
    var draw = function () {
      var cv = document.getElementById("pfCanvas"); if (!cv) return;
      var ctx = cv.getContext && cv.getContext("2d"); if (!ctx) return;
      var cam = Math.max(0, Math.min(LV.worldW - W, P.x - 200));
      var grd = ctx.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, "#7ec8f7"); grd.addColorStop(1, "#dff3ff");
      ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#ffd94d"; ctx.beginPath(); ctx.arc(W - 80, 50, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      for (var ci2 = 0; ci2 < 6; ci2++) {
        var cx = ((ci2 * 320 - cam * 0.3) % (W + 300) + W + 300) % (W + 300) - 150;
        var cy = 40 + (ci2 % 3) * 45;
        ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.arc(cx + 22, cy - 8, 26, 0, Math.PI * 2); ctx.arc(cx + 48, cy, 20, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#8fd0a0";
      for (var hi = 0; hi < 8; hi++) {
        var hx = ((hi * 400 - cam * 0.5) % (W + 400) + W + 400) % (W + 400) - 200;
        ctx.beginPath(); ctx.arc(hx, GY + 10, 150, Math.PI, 0); ctx.fill();
      }
      LV.grounds.forEach(function (g) {
        var sx = g.x0 - cam, ex = g.x1 - cam;
        if (ex < 0 || sx > W) return;
        ctx.fillStyle = "#8a5a2b"; ctx.fillRect(sx, GY, ex - sx, H - GY);
        ctx.fillStyle = "#58b368"; ctx.fillRect(sx, GY, ex - sx, 14);
      });
      LV.plats.forEach(function (p) {
        var sx = p.x - cam; if (sx + p.w < 0 || sx > W) return;
        ctx.fillStyle = "#8a5a2b"; ctx.fillRect(sx, p.y, p.w, p.h);
        ctx.fillStyle = "#58b368"; ctx.fillRect(sx, p.y, p.w, 6);
      });
      LV.coins.forEach(function (c) {
        if (c.taken) return;
        var sx = c.x - cam; if (sx < -20 || sx > W + 20) return;
        var sc = Math.abs(Math.cos(ST.t * 0.08)) * 0.7 + 0.3;
        ctx.save(); ctx.translate(sx, c.y); ctx.scale(sc, 1);
        ctx.fillStyle = "#ffd94d"; ctx.strokeStyle = "#d9a400"; ctx.lineWidth = 2;
        ctx.beginPath();
        for (var si2 = 0; si2 < 5; si2++) {
          var a1 = -Math.PI / 2 + si2 * 2 * Math.PI / 5, a2 = a1 + Math.PI / 5;
          var px1 = Math.cos(a1) * 14, py1 = Math.sin(a1) * 14, px2 = Math.cos(a2) * 6, py2 = Math.sin(a2) * 6;
          if (si2 === 0) ctx.moveTo(px1, py1); else ctx.lineTo(px1, py1);
          ctx.lineTo(px2, py2);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      });
      LV.gates.forEach(function (gate) {
        var bx = gate.x0 + 10 - cam;
        if (bx > -200 && bx < W + 200) {
          ctx.fillStyle = "#5b4636"; ctx.fillRect(bx, GY - 190, 6, 100);
          ctx.fillStyle = "#fff7d6"; ctx.strokeStyle = "#5b4636"; ctx.lineWidth = 2;
          ctx.fillRect(bx - 10, GY - 190, 60, 44); ctx.strokeRect(bx - 10, GY - 190, 60, 44);
          ctx.fillStyle = "#222"; ctx.font = "bold 26px sans-serif"; ctx.textAlign = "center";
          ctx.fillText("?", bx + 20, GY - 158);
          ctx.textAlign = "left";
        }
        gate.blocks.forEach(function (blk) {
          var sx = blk.x - cam; if (sx + blk.w < 0 || sx > W) return;
          ctx.fillStyle = gate.done ? "#58b368" : (blk.disabled ? "#9aa0a6" : "#f2b705");
          ctx.fillRect(sx, blk.top, blk.w, GY - blk.top);
          ctx.fillStyle = gate.done ? "#ffffff" : (blk.disabled ? "#555555" : "#6b4e12");
          ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center";
          ctx.fillText(blk.opt, sx + blk.w / 2, blk.top + 20);
          ctx.textAlign = "left";
          if (gate.done) { ctx.fillStyle = "#fff"; ctx.font = "bold 18px sans-serif"; ctx.textAlign = "center"; ctx.fillText("✓", sx + blk.w / 2, blk.top + 45); ctx.textAlign = "left"; }
        });
        var fx = gate.x0 + 415 - cam;
        if (!gate.done && fx > -30 && fx < W + 30) {
          ctx.fillStyle = "#b03a2e"; ctx.fillRect(fx, 0, 15, GY);
          ctx.fillStyle = "#7c241c"; ctx.fillRect(fx, 0, 15, 10);
        }
      });
      var flx = LV.flagX - cam;
      if (flx > -40 && flx < W + 40) {
        ctx.fillStyle = "#5b4636"; ctx.fillRect(flx, GY - 120, 5, 120);
        ctx.fillStyle = "#2f9e44";
        ctx.beginPath(); ctx.moveTo(flx + 5, GY - 120); ctx.lineTo(flx + 55, GY - 105); ctx.lineTo(flx + 5, GY - 90); ctx.closePath(); ctx.fill();
      }
      var px = P.x - cam, py = P.y;
      var legSwing = P.onGround && (keys.left || keys.right) ? Math.sin(P.run) * 6 : 0;
      var air = !P.onGround;
      ctx.fillStyle = "#1f3a5f";
      ctx.fillRect(px - 8, py - 20, 7, air ? 14 : 20 + (legSwing > 0 ? legSwing * 0.4 : 0));
      ctx.fillRect(px + 1, py - 20, 7, air ? 14 : 20 + (legSwing < 0 ? -legSwing * 0.4 : 0));
      ctx.fillStyle = "#17a2a2";
      ctx.fillRect(px - 10, py - 44, 20, 24);
      ctx.fillStyle = "#f2c79b";
      ctx.beginPath(); ctx.arc(px + (P.face >= 0 ? 2 : -2), py - 52, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffd94d";
      ctx.fillRect(px - 10, py - 60, 20, 4);
      if (air) { ctx.fillStyle = "#17a2a2"; ctx.fillRect(px - 14, py - 40, 6, 14); ctx.fillRect(px + 8, py - 40, 6, 14); }
      if (ST.paused) { ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#fff"; ctx.font = "bold 28px sans-serif"; ctx.textAlign = "center"; ctx.fillText("⏸ TẠM DỪNG", W / 2, H / 2); ctx.textAlign = "left"; }
    };
    var step = function () {
      ST.t++;
      if (ST.paused) { draw(); hud(); return; }
      var vx = 0;
      if (keys.left) vx = -3.4;
      if (keys.right) vx = 3.4;
      P.face = vx < 0 ? -1 : (vx > 0 ? 1 : P.face);
      if (vx !== 0) P.run += 0.35; else P.run = 0;
      if (keys.jump && P.onGround) { P.vy = -12.5; P.onGround = false; }
      keys.jump = false;
      P.vy = Math.min(14, P.vy + 0.6);
      var nx = P.x + vx, ny = P.y + P.vy;
      var half = 14;
      LV.gates.forEach(function (gate) {
        if (gate.done) return;
        gate.blocks.forEach(function (blk) {
          if (nx + half > blk.x && nx - half < blk.x + blk.w && ny > blk.top + 4 && ny - 44 < GY) {
            if (vx > 0) nx = blk.x - half;
            else if (vx < 0) nx = blk.x + blk.w + half;
          }
        });
        var fx0 = gate.x0 + 415;
        if (nx + half > fx0 && nx - half < fx0 + 15 && ny - 44 < GY) {
          if (vx > 0) nx = fx0 - half;
          else if (vx < 0) nx = fx0 + 15 + half;
        }
      });
      if (nx < half) nx = half;
      if (nx > LV.worldW - half) nx = LV.worldW - half;
      P.x = nx;
      var landed = null;
      if (P.vy >= 0) {
        var prevY = P.y;
        var surfaces = [];
        LV.grounds.forEach(function (g) { surfaces.push({ top: GY, x0: g.x0, x1: g.x1, kind: "ground" }); });
        LV.plats.forEach(function (p) { surfaces.push({ top: p.y, x0: p.x, x1: p.x + p.w, kind: "plat" }); });
        LV.gates.forEach(function (gate) {
          if (gate.done) return;
          gate.blocks.forEach(function (blk) { surfaces.push({ top: blk.top, x0: blk.x, x1: blk.x + blk.w, kind: "block", gate: gate, blk: blk }); });
        });
        for (var si = 0; si < surfaces.length; si++) {
          var s = surfaces[si];
          if (P.x + 10 >= s.x0 && P.x - 10 <= s.x1 && prevY <= s.top && ny >= s.top) { landed = s; break; }
        }
      }
      if (landed) {
        P.y = landed.top; P.vy = 0; P.onGround = true;
        if (landed.kind === "block") chooseBlock(landed.gate, landed.blk);
      } else {
        P.y = ny;
        if (P.onGround) {
          var under = false;
          LV.grounds.forEach(function (g) { if (P.x + 10 >= g.x0 && P.x - 10 <= g.x1 && Math.abs(P.y - GY) < 1) under = true; });
          if (!under) LV.plats.forEach(function (p) { if (P.x + 10 >= p.x && P.x - 10 <= p.x + p.w && Math.abs(P.y - p.y) < 1) under = true; });
          if (!under) LV.gates.forEach(function (gate) { if (gate.done) return; gate.blocks.forEach(function (blk) { if (P.x + 10 >= blk.x && P.x - 10 <= blk.x + blk.w && Math.abs(P.y - blk.top) < 1) under = true; }); });
          if (!under) P.onGround = false;
        }
      }
      LV.coins.forEach(function (c) {
        if (c.taken) return;
        if (Math.abs(P.x - c.x) < 30 && Math.abs((P.y - 22) - c.y) < 34) { c.taken = true; ST.stars++; l.score += 10; ST.msg = "⭐ Nhặt sao: " + c.w + " — " + c.vi + "."; }
      });
      if (P.y > H + 60) { die("Rơi xuống hố rồi."); hud(); draw(); return; }
      if (P.x >= LV.flagX) {
        l.pfRunning = false; pfCleanup();
        finish(l.score, (ST.lives === 3 && ST.gates === 6) ? 3 : (ST.gates >= 4 ? 2 : 1), "Đi cảnh: qua " + ST.gates + "/6 cổng · nhặt " + ST.stars + " sao.");
        return;
      }
      var gi = curGateIdx();
      if (gi < LV.gates.length) {
        var g = LV.gates[gi];
        if (P.x > g.x0 - 260 && P.x < g.x0 + 430) ST.msg = "Cổng: từ nào nghĩa là \"" + g.vi + "\"? Nhảy lên đúng bệ!";
      }
      draw(); hud();
    };
    l.pfStep = step;
    var onKeyDown = function (e) {
      if (!l.pfRunning || !document.getElementById("pfCanvas")) return;
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") { keys.left = true; e.preventDefault(); }
      else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") { keys.right = true; e.preventDefault(); }
      else if (e.key === " " || e.key === "k" || e.key === "K" || e.key === "w" || e.key === "W") { keys.jump = true; e.preventDefault(); }
      else if (e.key === "p" || e.key === "P" || e.key === "Escape") { ST.paused = !ST.paused; hud(); }
    };
    var onKeyUp = function (e) {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
      else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    l.pfCleanup = pfCleanup;
    app.innerHTML = html + '<div class="qblock"><p id="pfHud"></p><canvas id="pfCanvas" width="720" height="360" style="width:100%;max-width:720px;height:auto;background:#bfe8ff;border:2px solid #333;border-radius:8px;display:block"></canvas><p id="pfMsg" class="mut"></p><p id="pfPauseMsg" class="mut" style="display:none">⏸ Đang tạm dừng — bấm nút ⏸ hoặc phím P để chơi tiếp.</p><div class="row" style="margin-top:8px"><button class="btn" data-pfctl="left" style="min-width:64px;min-height:56px;font-size:22px">◀</button><button class="btn" data-pfctl="right" style="min-width:64px;min-height:56px;font-size:22px">▶</button><button class="btn btn-primary" data-pfctl="jump" style="min-width:84px;min-height:56px;font-size:20px">A · Nhảy</button><button class="btn" data-pfctl="pause" style="min-height:56px">⏸ Tạm dừng</button></div><p class="mut">Máy tính: ←/→ hoặc A/D di chuyển, Space/K/W nhảy, P/Esc tạm dừng. Điện thoại: bấm giữ ◀ ▶ để chạy, bấm A để nhảy.</p></div>';
    wireBack();
    var bb = document.getElementById("btnBack");
    if (bb) { var oldBack = bb.onclick; bb.onclick = function () { pfCleanup(); if (oldBack) oldBack(); }; }
    $$("[data-pfctl]").forEach(function (b) {
      var act = b.dataset.pfctl;
      var dn = function (e) { if (e) e.preventDefault(); if (act === "left") keys.left = true; else if (act === "right") keys.right = true; else if (act === "jump") keys.jump = true; else if (act === "pause") { ST.paused = !ST.paused; hud(); } };
      var up = function (e) { if (e) e.preventDefault(); if (act === "left") keys.left = false; else if (act === "right") keys.right = false; };
      b.addEventListener("pointerdown", dn);
      b.addEventListener("pointerup", up);
      b.addEventListener("pointercancel", up);
      b.addEventListener("pointerleave", up);
      b.addEventListener("touchstart", dn, { passive: false });
      b.addEventListener("touchend", up);
    });
    var raf = window.requestAnimationFrame || function (cb) { return setTimeout(cb, 16); };
    var loop = function () {
      if (!l.pfRunning || !document.getElementById("pfCanvas")) { if (l.pfRunning) pfCleanup(); return; }
      step();
      l.pfRAF = raf(loop);
    };
    l.pfRunning = true;
    draw(); hud();
    l.pfRAF = raf(loop);
    return;
  }
