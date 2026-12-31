(() => {
  let CFG = null; // được giải mã từ js/secret.js sau khi nhập đúng mật khẩu
  const S = window.Sprites;
  const A = window.Audio8;
  const params = new URLSearchParams(location.search);
  const AUTO = params.has("auto"); // tự chạy hết hội thoại (để thử)
  const SKIP = params.get("skip"); // "letter" = vào thẳng lá thư

  const $ = (q) => document.querySelector(q);
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  function rng(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function layer(w, h) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    return c;
  }

  // ------------------------------------------------------------------ canvas
  const cvs = $("#game");
  const ctx = cvs.getContext("2d");
  let W = 0, H = 0, SCALE = 1, groundY = 0;
  let skyLayer, landLayer;
  let time = 0;

  const stars = [];
  const fireflies = [];
  const particles = [];
  const rockets = [];
  const floaters = [];
  const flashes = [];
  const tweens = [];
  let shooting = null;
  let fireworks = { on: false, every: 1.2, t: 0, quiet: false };

  const boy = { x: -20, walking: false, step: false, animT: 0, pose: "stand", blink: 0, blinkT: 2, emote: null, arrived: false, visible: false };
  const girl = { x: 0, blink: 0, blinkT: 1, emote: null };
  const letter = { visible: false, x: 0, y: 0 };
  let speaker = null;

  // Nền vẽ ở độ phân giải W x H; nhân vật vẽ chi tiết gấp HD lần (canvas thật = W*HD x H*HD)
  const HD = 2;
  const boyTarget = () => girl.x - 13;
  const boyTop = () => groundY - S.boyStand.height / HD;
  const girlTop = () => groundY - S.girlStand.height / HD;

  function resize() {
    const vw = window.innerWidth, vh = window.innerHeight;
    SCALE = Math.max(2, Math.floor(vh > vw ? vw / 72 : vh / 90));
    W = Math.ceil(vw / SCALE);
    H = Math.ceil(vh / SCALE);
    cvs.width = W * HD; cvs.height = H * HD;
    cvs.style.width = W * SCALE + "px";
    cvs.style.height = H * SCALE + "px";
    ctx.imageSmoothingEnabled = false;
    groundY = Math.round(H * (H < 140 ? 0.68 : 0.72));
    girl.x = Math.max(44, Math.round(W * 0.6));
    if (boy.arrived) boy.x = boyTarget();
    buildSky();
    buildLand();
  }

  // ------------------------------------------------------------- background
  function buildSky() {
    skyLayer = layer(W, H);
    const c = skyLayer.getContext("2d");
    const bands = ["#0a0820", "#100c2e", "#18123f", "#22174f", "#2f1c5e", "#41226b", "#572a75", "#6e3279"];
    const bh = groundY / bands.length;
    for (let y = 0; y < H; y++) {
      const i = Math.min(bands.length - 1, Math.floor(y / bh));
      const inBand = y - i * bh;
      for (let x = 0; x < W; x++) {
        let col = bands[i];
        if (i < bands.length - 1 && inBand > bh - 3 && (x + y) % 2 === 0) col = bands[i + 1];
        c.fillStyle = col;
        c.fillRect(x, y, 1, 1);
      }
    }
    // moon
    const mx = Math.round(W * 0.18), my = Math.round(H * 0.15), r = 7;
    for (let y = -r - 4; y <= r + 4; y++) {
      for (let x = -r - 4; x <= r + 4; x++) {
        const d = Math.sqrt(x * x + y * y);
        if (d <= r) {
          c.fillStyle = "#fff2c4";
        } else if (d <= r + 4 && (x + y) % 2 === 0) {
          c.fillStyle = "rgba(255,240,200,0.18)";
        } else continue;
        c.fillRect(mx + x, my + y, 1, 1);
      }
    }
    c.fillStyle = "#eadb9f";
    [[-3, -2, 2], [2, 1, 3], [-1, 3, 2], [3, -4, 1]].forEach(([x, y, s]) => c.fillRect(mx + x, my + y, s, s - (s > 1 ? 1 : 0) || 1));

    stars.length = 0;
    const R = rng(11);
    const n = Math.round((W * groundY) / 140);
    for (let i = 0; i < n; i++) {
      stars.push({ x: (R() * W) | 0, y: (R() * groundY * 0.85) | 0, p: R() * 6.28, sp: 1 + R() * 2, big: R() < 0.1 });
    }
  }

  function buildLand() {
    landLayer = layer(W, H);
    const c = landLayer.getContext("2d");
    const R = rng(7);
    // far skyline
    for (const [col, win, minH, maxH, seed] of [
      ["#1a1238", "#8f7440", 10, H * 0.22, 3],
      ["#110b28", "#d6ad55", 5, H * 0.12, 5],
    ]) {
      const r2 = rng(seed);
      let x = -2;
      while (x < W) {
        const bw = 6 + ((r2() * 10) | 0);
        const bh = Math.round(minH + r2() * (maxH - minH));
        c.fillStyle = col;
        c.fillRect(x, groundY - bh, bw, bh);
        if (r2() < 0.3) c.fillRect(x + (bw >> 1), groundY - bh - 3, 1, 3); // antenna
        for (let wy = groundY - bh + 2; wy < groundY - 2; wy += 3) {
          for (let wx = x + 1; wx < x + bw - 1; wx += 2) {
            if (r2() < 0.22) { c.fillStyle = win; c.fillRect(wx, wy, 1, 1); c.fillStyle = col; }
          }
        }
        x += bw + (r2() < 0.3 ? 2 : 0);
      }
    }
    // ground
    c.fillStyle = "#24503a";
    c.fillRect(0, groundY, W, H - groundY);
    c.fillStyle = "#4c8a55";
    c.fillRect(0, groundY, W, 1);
    c.fillStyle = "#3b734a";
    c.fillRect(0, groundY + 1, W, 1);
    for (let i = 0; i < W * 0.6; i++) {
      const x = (R() * W) | 0;
      c.fillStyle = "#4c8a55";
      c.fillRect(x, groundY - 1, 1, 1);
      c.fillStyle = "#1b3d2c";
      c.fillRect((R() * W) | 0, groundY + 2 + ((R() * (H - groundY)) | 0), 1, 1);
    }
    // path where they stand
    c.fillStyle = "#3d3352";
    c.fillRect(0, groundY + 3, W, 4);
    c.fillStyle = "#4a3f61";
    for (let x = 0; x < W; x += 6) c.fillRect(x, groundY + 3, 4, 1);
    // flowers
    for (let i = 0; i < W / 10; i++) {
      const x = (R() * W) | 0, y = groundY + 9 + ((R() * (H - groundY - 10)) | 0);
      c.fillStyle = pick(["#ff8fb6", "#fff2c4", "#ffd84a", "#b9a6ff"]);
      c.fillRect(x, y, 1, 1);
      c.fillStyle = "#4c8a55";
      c.fillRect(x, y + 1, 1, 1);
    }
    // street lamp
    const lx = girl.x + 22;
    if (lx < W - 3) {
      const top = groundY - 34;
      for (let y = -14; y <= 14; y++) {
        for (let x = -14; x <= 14; x++) {
          const d = Math.sqrt(x * x + y * y);
          if (d < 14 && (x + y) % 2 === 0) {
            c.fillStyle = `rgba(255,227,138,${d < 8 ? 0.16 : 0.08})`;
            c.fillRect(lx + 1 + x, top + 3 + y, 1, 1);
          }
        }
      }
      for (let x = -12; x <= 12; x++) {
        for (let y = 0; y < 3; y++) {
          if ((x + y) % 2 === 0 && Math.abs(x) < 12 - y * 3) {
            c.fillStyle = "rgba(255,227,138,0.18)";
            c.fillRect(lx + x, groundY + y, 1, 1);
          }
        }
      }
      c.fillStyle = "#1b1325";
      c.fillRect(lx, top, 2, 34);
      c.fillRect(lx - 1, groundY - 2, 4, 2);
      c.fillRect(lx - 2, top - 1, 6, 1);
      c.fillRect(lx - 2, top + 3, 6, 1);
      c.fillRect(lx - 2, top, 1, 3);
      c.fillRect(lx + 3, top, 1, 3);
      c.fillStyle = "#ffe38a";
      c.fillRect(lx - 1, top, 4, 3);
      c.fillStyle = "#fff8d6";
      c.fillRect(lx, top + 1, 2, 1);
    }
    fireflies.length = 0;
    for (let i = 0; i < 7; i++) {
      fireflies.push({ x: R() * W, y: groundY - 4 - R() * 22, p: R() * 6.28 });
    }
  }

  // -------------------------------------------------------------- fireworks
  const FW_COLORS = [
    ["#ff5d7a", "#ffc2cf"],
    ["#ffd84a", "#fff6c2"],
    ["#6ee7ff", "#d6faff"],
    ["#b98cff", "#ece0ff"],
    ["#7dff9a", "#dcffe3"],
  ];
  function launch() {
    rockets.push({
      x: rand(W * 0.1, W * 0.9) | 0,
      y: groundY - 10,
      vy: -rand(70, 95),
      ty: rand(H * 0.06, groundY * 0.45),
      col: pick(FW_COLORS),
    });
    if (!fireworks.quiet) A.fx.whoosh();
  }
  function explode(x, y, col) {
    const n = 34 + ((Math.random() * 16) | 0);
    const sp = rand(22, 34);
    const heart = Math.random() < 0.3;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      let vx, vy;
      if (heart) {
        // heart curve
        const hx = 16 * Math.pow(Math.sin(a), 3);
        const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
        vx = hx * 1.8; vy = hy * 1.8;
      } else {
        const s = sp * rand(0.85, 1.05);
        vx = Math.cos(a) * s; vy = Math.sin(a) * s;
        // inner ring
        const l2 = rand(0.8, 1.2);
        particles.push({ x, y, vx: vx * 0.5, vy: vy * 0.5, life: l2, max: l2, col: [col[1], "#ffffff"], drag: 0.965 });
      }
      const life = rand(1.1, 1.6);
      particles.push({ x, y, vx, vy, life, max: life, col, drag: heart ? 0.94 : 0.965 });
    }
    flashes.push({ x, y, life: 0.15 });
    if (!fireworks.quiet) A.fx.boom();
  }

  // ------------------------------------------------------------------ update
  const waiters = [];
  const until = (cond) => new Promise((res) => waiters.push({ cond, res }));
  const tween = (dur, fn) => new Promise((res) => tweens.push({ t: 0, dur, fn, res }));

  function updateChar(ch, dt) {
    ch.blinkT -= dt;
    if (ch.blinkT < 0) {
      ch.blink = 0.13;
      ch.blinkT = rand(2, 4.5);
    }
    if (ch.blink > 0) ch.blink -= dt;
  }

  function update(dt) {
    time += dt;
    updateChar(boy, dt);
    updateChar(girl, dt);

    if (boy.walking) {
      const tx = boyTarget();
      const dir = Math.sign(tx - boy.x);
      boy.x += dir * 24 * dt;
      boy.animT += dt;
      if (boy.animT > 0.17) {
        boy.animT = 0;
        boy.step = !boy.step;
        A.fx.step();
      }
      if ((dir > 0 && boy.x >= tx) || (dir < 0 && boy.x <= tx) || dir === 0) {
        boy.x = tx;
        boy.walking = false;
        boy.step = false;
        boy.arrived = true;
        boy.onArrive && boy.onArrive();
      }
    }

    for (let i = tweens.length - 1; i >= 0; i--) {
      const tw = tweens[i];
      tw.t += dt;
      const k = Math.min(1, tw.t / tw.dur);
      tw.fn(k);
      if (k >= 1) { tweens.splice(i, 1); tw.res(); }
    }
    for (let i = waiters.length - 1; i >= 0; i--) {
      if (waiters[i].cond()) { waiters[i].res(); waiters.splice(i, 1); }
    }

    if (fireworks.on) {
      fireworks.t -= dt;
      if (fireworks.t <= 0) {
        launch();
        fireworks.t = fireworks.every * rand(0.6, 1.4);
      }
    }
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.y += r.vy * dt;
      if (Math.random() < 0.8) particles.push({ x: r.x, y: r.y + 1, vx: rand(-2, 2), vy: rand(4, 10), life: 0.35, max: 0.35, col: ["#ffb36b", "#ffe1b8"], drag: 0.9 });
      if (r.y <= r.ty) { explode(r.x, r.y, r.col); rockets.splice(i, 1); }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.drag, dt * 60);
      p.vy += 14 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      f.y -= f.vy * dt;
      f.x += Math.sin(time * 3 + f.p) * 6 * dt;
      f.life -= dt;
      if (f.life <= 0) floaters.splice(i, 1);
    }

    if (!shooting && Math.random() < dt / 7) {
      shooting = { x: rand(W * 0.3, W), y: rand(0, groundY * 0.3), life: 0.7 };
    }
    if (shooting) {
      shooting.x -= 110 * dt;
      shooting.y += 45 * dt;
      shooting.life -= dt;
      if (shooting.life <= 0) shooting = null;
    }
  }

  // -------------------------------------------------------------------- draw
  function drawEmote(sprite, cx, top) {
    if (!sprite) return;
    const bounce = Math.floor(time * 4) % 2;
    ctx.drawImage(sprite, Math.round(cx - sprite.width / 2), top - sprite.height - 2 - bounce);
  }

  // vẽ sprite nhân vật ở độ phân giải cao; (wx, wy) theo toạ độ nền
  function drawHD(sprite, wx, wy) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(sprite, Math.round(wx * HD), Math.round(wy * HD));
    ctx.setTransform(HD, 0, 0, HD, 0, 0);
  }

  function draw() {
    ctx.setTransform(HD, 0, 0, HD, 0, 0);
    ctx.drawImage(skyLayer, 0, 0);

    for (const s of stars) {
      const b = 0.5 + 0.5 * Math.sin(time * s.sp + s.p);
      if (b < 0.25) continue;
      ctx.fillStyle = `rgba(255,250,230,${0.35 + b * 0.65})`;
      ctx.fillRect(s.x, s.y, 1, 1);
      if (s.big && b > 0.8) {
        ctx.fillStyle = "rgba(255,250,230,0.5)";
        ctx.fillRect(s.x - 1, s.y, 1, 1); ctx.fillRect(s.x + 1, s.y, 1, 1);
        ctx.fillRect(s.x, s.y - 1, 1, 1); ctx.fillRect(s.x, s.y + 1, 1, 1);
      }
    }
    if (shooting) {
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = `rgba(255,255,255,${(1 - i / 6) * shooting.life})`;
        ctx.fillRect(Math.round(shooting.x + i * 2), Math.round(shooting.y - i), 1, 1);
      }
    }

    for (const p of particles) {
      const k = p.life / p.max;
      if (k < 0.3 && Math.random() < 0.4) continue; // twinkle when fading
      ctx.globalAlpha = Math.min(1, k * 1.5);
      ctx.fillStyle = k > 0.7 ? p.col[1] : p.col[0];
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
    }
    ctx.globalAlpha = 1;
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i];
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      ctx.fillRect(Math.round(f.x) - 1, Math.round(f.y) - 1, 3, 3);
      ctx.fillStyle = "rgba(255,255,255,0.3)";
      ctx.fillRect(Math.round(f.x) - 2, Math.round(f.y) - 2, 5, 5);
      f.life -= 1 / 60;
      if (f.life <= 0) flashes.splice(i, 1);
    }
    for (const r of rockets) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(Math.round(r.x), Math.round(r.y), 1, 2);
    }

    ctx.drawImage(landLayer, 0, 0);

    for (const f of fireflies) {
      const b = Math.sin(time * 2 + f.p);
      if (b < 0) continue;
      ctx.fillStyle = `rgba(220,255,140,${b})`;
      ctx.fillRect(Math.round(f.x + Math.sin(time * 0.7 + f.p) * 6), Math.round(f.y + Math.cos(time * 0.9 + f.p) * 3), 1, 1);
    }

    const talkBob = (ch) => (speaker === ch && Math.floor(time * 7) % 2 ? -0.5 : 0);

    // girl
    const gs = girl.blink > 0 ? S.girlBlink : S.girlStand;
    const gy = girlTop() + talkBob(girl);
    drawHD(gs, girl.x, gy);
    drawEmote(girl.emote, girl.x + 6, girlTop());

    // boy
    if (boy.visible) {
      let bs = S.boyStand;
      if (boy.pose === "give") bs = S.boyGive;
      else if (boy.walking) bs = boy.step ? S.boyStep : S.boyStand;
      else if (boy.blink > 0) bs = S.boyBlink;
      const bob = boy.walking && !boy.step ? -0.5 : 0;
      drawHD(bs, boy.x, boyTop() + bob + talkBob(boy));
      drawEmote(boy.emote, Math.round(boy.x) + 6, boyTop());
    }

    if (letter.visible) ctx.drawImage(S.letter, Math.round(letter.x), Math.round(letter.y));

    for (const f of floaters) {
      if (f.life < 0.5 && Math.floor(time * 12) % 2) continue;
      ctx.drawImage(f.sprite, Math.round(f.x), Math.round(f.y));
    }
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    if (AUTO) setTimeout(() => frame(performance.now()), 16); // headless test mode
    else requestAnimationFrame(frame);
  }

  // ------------------------------------------------------------------- input
  let tapHandler = null;
  document.addEventListener("click", (e) => {
    if (e.target.closest("#mute") || e.target.closest("#replay")) return;
    A.init();
    if (tapHandler) tapHandler(e);
  });
  const waitTap = () =>
    new Promise((res) => {
      tapHandler = () => { tapHandler = null; res(); };
      if (AUTO) setTimeout(() => tapHandler && tapHandler(), 400);
    });

  const muteBtn = $("#mute");
  muteBtn.addEventListener("click", () => {
    A.init();
    const m = A.toggleMute();
    muteBtn.textContent = m ? "♪ tắt" : "♪ bật";
  });

  // ------------------------------------------------------------------ dialog
  const dlg = $("#dialog");
  const dlgName = dlg.querySelector(".name");
  const dlgText = dlg.querySelector(".text");

  function say({ who, text }) {
    return new Promise((res) => {
      const ch = who === "boy" ? boy : girl;
      dlg.classList.remove("hidden", "done");
      dlg.dataset.who = who;
      dlgName.textContent = who === "boy" ? CFG.boyName : CFG.girlName;
      dlgText.textContent = "";
      speaker = ch;
      const chars = [...text];
      let i = 0, typing = true;
      const iv = setInterval(() => {
        i++;
        dlgText.textContent = chars.slice(0, i).join("");
        if (i % 2 === 0 && chars[i - 1] !== " ") A.fx.blip();
        if (i >= chars.length) finish();
      }, 40);
      function finish() {
        clearInterval(iv);
        typing = false;
        speaker = null;
        dlgText.textContent = text;
        dlg.classList.add("done");
        if (AUTO) setTimeout(() => tapHandler && tapHandler(), 500);
      }
      tapHandler = () => {
        if (typing) return finish();
        tapHandler = null;
        res();
      };
    });
  }
  async function sayAll(lines) {
    for (const l of lines || []) await say(l);
    dlg.classList.add("hidden");
  }

  // ------------------------------------------------------------------- scene
  function heartBurst(cx, cy, n = 6) {
    for (let i = 0; i < n; i++) {
      floaters.push({ x: cx + rand(-10, 6), y: cy + rand(-4, 4), vy: rand(8, 16), life: rand(1.5, 2.6), p: rand(0, 6), sprite: S.heart });
    }
  }

  async function playScene() {
    // title
    $("#title-year").textContent = CFG.year;
    $("#title-sub").textContent = CFG.subtitle;
    $("#title-start").textContent = CFG.startHint;
    fireworks = { on: true, every: 2.2, t: 0.5, quiet: true };
    await waitTap();
    A.init();
    A.startMusic();
    A.fx.sparkle();
    $("#title").classList.add("hidden");
    muteBtn.classList.remove("hidden");
    fireworks.on = false;
    fireworks.quiet = false;
    await wait(900);

    await sayAll(CFG.dialogue.opening);
    await wait(300);

    // boy walks in
    boy.visible = true;
    boy.x = -16;
    boy.walking = true;
    const arrived = new Promise((r) => (boy.onArrive = r));
    await until(() => boy.x > girl.x - 50);
    girl.emote = S.bubbleBang;
    A.fx.bang();
    await wait(900);
    girl.emote = null;
    await arrived;
    await wait(500);

    await sayAll(CFG.dialogue.arrive);

    // give the letter
    boy.pose = "give";
    letter.visible = true;
    const from = { x: Math.round(boy.x) + 9, y: Math.round(boyTop()) + 11 };
    const to = { x: girl.x - 4, y: Math.round(girlTop()) + 9 };
    letter.x = from.x; letter.y = from.y;
    A.fx.sparkle();
    await wait(700);
    await tween(0.9, (k) => {
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      letter.x = from.x + (to.x - from.x) * e;
      letter.y = from.y + (to.y - from.y) * e - Math.sin(Math.PI * k) * 8;
    });
    A.fx.pop();
    boy.pose = "stand";
    heartBurst(girl.x - 2, girlTop() - 2, 8);
    girl.emote = S.bubbleHeart;
    boy.emote = S.bubbleHeart;
    fireworks = { on: true, every: 0.9, t: 0, quiet: false };
    await wait(1600);
    girl.emote = null;
    boy.emote = null;

    await sayAll(CFG.dialogue.afterGive);
    await wait(500);
    showLetterScreen();
  }

  // ------------------------------------------------------------ letter view
  const EW = 40, EH = 28, TIP = 17;
  function drawEnvelope() {
    const cx = (EW - 1) / 2;
    const line = (x) => Math.round(TIP * (1 - Math.abs(x - cx) / cx));
    const P = S.PAL;

    const back = $(".env-back"), front = $(".env-front"), flap = $(".env-flap");
    for (const c of [back, front, flap]) { c.width = EW; c.height = EH; }
    const b = back.getContext("2d"), f = front.getContext("2d"), fl = flap.getContext("2d");

    b.fillStyle = "#c99b7a"; b.fillRect(0, 0, EW, EH);
    b.fillStyle = "#b5876a"; b.fillRect(1, 1, EW - 2, 4);
    b.fillStyle = P.k;
    b.fillRect(0, 0, EW, 1); b.fillRect(0, EH - 1, EW, 1); b.fillRect(0, 0, 1, EH); b.fillRect(EW - 1, 0, 1, EH);

    for (let x = 0; x < EW; x++) {
      const ly = line(x);
      for (let y = 0; y < EH; y++) {
        if (y > ly) { f.fillStyle = "#fbeee0"; f.fillRect(x, y, 1, 1); }
        else if (y === ly) { f.fillStyle = "#b98d6e"; f.fillRect(x, y, 1, 1); }
        if (y <= ly) { fl.fillStyle = y === ly ? P.k : y < 2 ? "#f9e6d3" : "#f1d6bd"; fl.fillRect(x, y, 1, 1); }
      }
    }
    // bottom fold lines
    f.fillStyle = "#ead2bb";
    for (let x = 1; x < 14; x++) {
      const y = EH - 2 - Math.round(x * 0.7);
      f.fillRect(x, y, 1, 1);
      f.fillRect(EW - 1 - x, y, 1, 1);
    }
    f.fillStyle = P.k;
    f.fillRect(0, EH - 1, EW, 1); f.fillRect(0, 0, 1, EH); f.fillRect(EW - 1, 0, 1, EH);
    fl.fillStyle = P.k; fl.fillRect(0, 0, EW, 1);
    // wax heart seal on the flap tip
    fl.drawImage(S.heart, Math.round(cx) - 3, TIP - 5);
  }

  function heartDataURL() {
    const c = layer(S.heart.width, S.heart.height);
    c.getContext("2d").drawImage(S.heart, 0, 0);
    return c.toDataURL();
  }

  function spawnFloatingHearts() {
    const url = heartDataURL();
    const box = $("#floaties");
    setInterval(() => {
      if (document.hidden) return;
      const el = document.createElement("span");
      el.className = "floaty";
      el.style.backgroundImage = `url(${url})`;
      el.style.left = rand(0, 100) + "vw";
      const size = pick([14, 21, 28]);
      el.style.width = size + "px";
      el.style.height = (size * 6) / 7 + "px";
      el.style.animationDuration = rand(6, 11) + "s";
      box.appendChild(el);
      setTimeout(() => el.remove(), 12000);
    }, 700);
  }

  function sizeEnvelope() {
    const u = Math.max(4, Math.min(9, Math.floor(Math.min((innerWidth * 0.8) / EW, (innerHeight * 0.42) / EH))));
    document.documentElement.style.setProperty("--u", u + "px");
  }

  function showLetterScreen() {
    const scr = $("#letter-screen");
    $("#title").classList.add("hidden");
    dlg.classList.add("hidden");
    muteBtn.classList.remove("hidden");
    fireworks = { on: true, every: 1.6, t: 0.3, quiet: fireworks.quiet };
    drawEnvelope();
    sizeEnvelope();
    $("#open-hint").textContent = CFG.openHint;
    scr.classList.remove("hidden");
    requestAnimationFrame(() => scr.classList.add("show"));
    spawnFloatingHearts();

    const env = $("#envelope");
    let opened = false;
    const open = async () => {
      if (opened) return;
      opened = true;
      tapHandler = null;
      A.init();
      A.startMusic();
      fireworks.quiet = false;
      $("#open-hint").classList.add("gone");
      env.classList.add("shake");
      A.fx.pop();
      await wait(450);
      env.classList.remove("shake");
      env.classList.add("open");
      A.fx.paper();
      await wait(320);
      env.classList.add("flap-back");
      await wait(450);
      env.classList.add("rise");
      A.fx.sparkle();
      await wait(1100);
      env.parentElement.classList.add("away");
      await wait(350);
      const card = $("#letter-card");
      card.classList.remove("hidden");
      requestAnimationFrame(() => card.classList.add("show"));
      await wait(500);
      await typeLetter();
    };
    tapHandler = open;
    if (AUTO) setTimeout(open, 800);
  }

  async function typeLetter() {
    const L = CFG.letter;
    const card = $("#letter-card");
    const body = card.querySelector(".body");
    body.innerHTML = "";
    const parts = [[card.querySelector(".greeting"), L.greeting]];
    for (const p of L.paragraphs || []) {
      const el = document.createElement("p");
      body.appendChild(el);
      parts.push([el, p]);
    }
    parts.push([card.querySelector(".closing"), L.closing]);
    parts.push([card.querySelector(".signature"), L.signature]);
    parts.push([card.querySelector(".date"), L.date]);

    let skip = false;
    tapHandler = () => (skip = true);
    for (const [el, text] of parts) {
      if (!text) continue;
      const chars = [...text];
      el.classList.add("typing");
      for (let i = 1; i <= chars.length && !skip; i++) {
        el.textContent = chars.slice(0, i).join("");
        if (i % 3 === 0) A.fx.blip();
        if (i % 8 === 0) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
        await wait(chars[i - 1] === "." || chars[i - 1] === "," ? 160 : 34);
      }
      el.textContent = text;
      el.classList.remove("typing");
      if (!skip) await wait(250);
    }
    tapHandler = null;
    const rp = $("#replay");
    rp.textContent = CFG.replayText;
    rp.classList.remove("hidden");
    A.fx.sparkle();
    heartBurst(W / 2, H / 2, 10);
  }

  // "Xem lại": nhớ mật khẩu đúng 1 lần cho lần tải kế tiếp, để không phải nhập lại
  let unlockedPw = null;
  $("#replay").addEventListener("click", () => {
    try { if (unlockedPw) sessionStorage.setItem("gift-replay", unlockedPw); } catch (e) {}
    location.href = location.pathname;
  });

  // ------------------------------------------------------------------- boot
  window.addEventListener("resize", () => {
    resize();
    sizeEnvelope();
  });
  resize();
  if (AUTO) setTimeout(() => frame(performance.now()), 0);
  else requestAnimationFrame(frame);

  // ------------------------------------------------------------------- lock
  function showLock() {
    return new Promise((resolve) => {
      const lock = $("#lock"), form = $("#lock-form"), input = $("#lock-input");
      const btn = $("#lock-btn"), err = $("#lock-error");
      let busy = false;

      async function attempt(pw, silent) {
        busy = true;
        btn.disabled = true;
        err.textContent = "Đang mở...";
        try {
          const cfg = await window.GiftLock.open(pw);
          unlockedPw = pw;
          lock.classList.add("hidden");
          if (!silent) A.fx.sparkle();
          resolve(cfg);
        } catch (e) {
          lock.classList.remove("hidden");
          if (silent) { err.textContent = ""; }
          else {
            err.textContent = "Sai mật khẩu rồi, thử lại nhé!";
            A.fx.error();
            form.classList.remove("shake");
            void form.offsetWidth;
            form.classList.add("shake");
            input.select();
          }
        } finally {
          busy = false;
          btn.disabled = false;
        }
      }

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        A.init();
        const pw = input.value.trim();
        if (pw && !busy) attempt(pw, false);
      });

      let saved = null;
      try {
        saved = sessionStorage.getItem("gift-replay"); // chỉ có khi vừa bấm "Xem lại"
        sessionStorage.removeItem("gift-replay");
        sessionStorage.removeItem("gift-pw"); // dọn dữ liệu của bản cũ
      } catch (e) {}
      const auto = AUTO && params.get("pw");
      if (auto || saved) attempt(auto || saved, true);
      else {
        lock.classList.remove("hidden");
        setTimeout(() => input.focus(), 200);
      }
    });
  }

  const go = async () => {
    fireworks = { on: true, every: 2.4, t: 1, quiet: true };
    CFG = await showLock();
    $("#title").classList.remove("hidden");
    if (SKIP === "letter") {
      fireworks.quiet = true;
      showLetterScreen();
    } else {
      playScene();
    }
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
  else go();
})();
