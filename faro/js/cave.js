(function () {
  "use strict";

  /* ============================================================
     WORKS DATA — all 19 pieces
     Canvas is 4x viewport width, 3x viewport height.
     ============================================================ */
  const CAVE_WORKS = [
    { file: "pretty-headed.jpg", title: "pretty headed", slug: "pretty-headed" },
    { file: "lying-on-whats-left-of-a-side.jpg", title: "lying on what's left of a side", slug: "lying-on-whats-left-of-a-side" },
    { file: "cafard.jpg", title: "cafard", slug: "cafard" },
    { file: "prey.jpg", title: "prey", slug: "prey" },
    { file: "scratching-the-right-spot.jpg", title: "scratching the right spot", slug: "scratching-the-right-spot" },
    { file: "see-for-me.jpg", title: "see for me", slug: "see-for-me" },
    { file: "shattering-with-her-world.jpg", title: "shattering with her world", slug: "shattering-with-her-world" },
    { file: "le-coeur-sur-la-main.jpg", title: "le cœur sur la main", slug: "le-coeur-sur-la-main" },
    { file: "was-it-you.jpg", title: "was it you ?", slug: "was-it-you" },
    { file: "eye-contact.jpg", title: "eye contact", slug: "eye-contact" },
    { file: "friend.jpg", title: "friend", slug: "friend" },
    { file: "stoic-grace.jpg", title: "stoic grace", slug: "stoic-grace" },
    { file: "knights-best-friend.jpg", title: "knight's best friend", slug: "knights-best-friend" },
    { file: "ryo.jpg", title: "ryo", slug: "ryo" },
    { file: "knight.jpg", title: "knight", slug: "knight" },
    { file: "as-one.jpg", title: "as one", slug: "as-one" },
    { file: "une-belle-brochette.jpg", title: "une belle brochette", slug: "une-belle-brochette" },
    { file: "portrait.jpg", title: "portrait", slug: "portrait" },
    { file: "faith.jpg", title: "faith", slug: "faith" }
  ];

  const caveContent = document.getElementById("cave-content");
  const caveViewportEl = document.getElementById("cave-viewport");
  let CAVE_WIDTH = 0;
  let CAVE_HEIGHT = 0;
  let caveBuilt = false;
  let caveNodes = []; // cached { node, frame, label, glimpse } — read every frame

  /* ---------- shared page-transition veil (same fade as main.js) ---------- */
  function transitionTo(href) {
    let veil = document.querySelector(".page-veil");
    if (!veil) {
      veil = document.createElement("div");
      veil.className = "page-veil";
      document.body.appendChild(veil);
    }
    veil.classList.add("veil-in");
    setTimeout(() => {
      window.location.href = href;
    }, 300);
  }

  // built lazily (on first cave entry) so window dimensions are
  // guaranteed to be real by then, never 0 from an early script eval
  function buildCave() {
    if (caveBuilt || !caveContent) return;
    caveBuilt = true;

    const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;

    // mobile gets its own canvas scale, grid, node size and clearance —
    // a smaller viewport needs a proportionally bigger multiplier and
    // finer-grained zones for the spread to actually read as spread
    const GRID_COLS = isTouchPrimary ? 4 : 7;
    const GRID_ROWS = isTouchPrimary ? 6 : 3; // desktop 7x3 = 21 zones, mobile 4x6 = 24 zones.
    // Zones overlapping the first screen are kept free for the 3
    // "glimpse" works (see below); the other 16 fill the remaining zones.
    CAVE_WIDTH = Math.round(vw * (isTouchPrimary ? 5 : 4));
    CAVE_HEIGHT = Math.round(vh * (isTouchPrimary ? 4 : 3));

    caveContent.style.width = CAVE_WIDTH + "px";
    caveContent.style.height = CAVE_HEIGHT + "px";

    // node footprint — matches the CSS width for .work-node/.frame at
    // this breakpoint (see the `(pointer: coarse)` rule in style.css)
    const NODE_W = isTouchPrimary ? 160 : 220;
    const NODE_H = isTouchPrimary ? 250 : 320;
    const PAD = 20; // minimum clearance from the canvas edge
    const MARGIN = isTouchPrimary ? 20 : 30; // minimum clearance from a
    // zone's own edge, so two nodes in adjacent zones both pushed toward
    // their shared border are still guaranteed MARGIN + MARGIN apart —
    // 40px on mobile, 60px on desktop
    const JITTER = isTouchPrimary ? 20 : 30; // max random offset from zone center, in px

    const usableW = CAVE_WIDTH - PAD * 2;
    const usableH = CAVE_HEIGHT - PAD * 2;
    const zoneW = usableW / GRID_COLS;
    const zoneH = usableH / GRID_ROWS;

    // the first screen, in cave coordinates (centerCaveScroll lands here)
    const view = {
      left: (CAVE_WIDTH - vw) / 2,
      top: (CAVE_HEIGHT - vh) / 2,
      right: (CAVE_WIDTH + vw) / 2,
      bottom: (CAVE_HEIGHT + vh) / 2
    };

    // 3 works, picked fresh each visit, already half-lit on arrival —
    // as if someone passed through before. Placed inside the first screen.
    const shuffled = CAVE_WORKS.slice().sort(() => Math.random() - 0.5);
    const glimpses = shuffled.slice(0, 3);
    const rest = CAVE_WORKS.filter((w) => !glimpses.includes(w));

    // node centers as fractions of the first screen (no overlaps)
    const GLIMPSE_SPOTS = isTouchPrimary
      ? [[0.27, 0.22], [0.73, 0.47], [0.3, 0.76]]
      : [[0.22, 0.32], [0.52, 0.66], [0.8, 0.3]];
    const GJ = isTouchPrimary ? 8 : 18; // small jitter so it never looks laid out on a grid

    glimpses.forEach((work, i) => {
      const cx = view.left + GLIMPSE_SPOTS[i][0] * vw + (Math.random() * 2 - 1) * GJ;
      const cy = view.top + GLIMPSE_SPOTS[i][1] * vh + (Math.random() * 2 - 1) * GJ;
      const node = addNode(work, cx - NODE_W / 2, cy - NODE_H / 2);
      node.classList.add("glimpse");
    });

    // zones that touch the first screen stay empty of grid works
    const freeZones = [];
    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const zx = PAD + col * zoneW;
        const zy = PAD + row * zoneH;
        const touchesView = zx < view.right && zx + zoneW > view.left && zy < view.bottom && zy + zoneH > view.top;
        if (!touchesView) freeZones.push({ col, row });
      }
    }

    rest.forEach((work, i) => {
      const zone = freeZones[i % freeZones.length];
      const col = zone.col;
      const row = zone.row;
      const zoneX = PAD + col * zoneW;
      const zoneY = PAD + row * zoneH;
      const centerX = zoneX + zoneW / 2;
      const centerY = zoneY + zoneH / 2;

      const jitterX = (Math.random() * 2 - 1) * JITTER;
      const jitterY = (Math.random() * 2 - 1) * JITTER;

      const minLeft = zoneX + MARGIN;
      const maxLeft = zoneX + zoneW - NODE_W - MARGIN;
      const minTop = zoneY + MARGIN;
      const maxTop = zoneY + zoneH - NODE_H - MARGIN;

      let left = centerX + jitterX - NODE_W / 2;
      let top = centerY + jitterY - NODE_H / 2;
      // clamp — if a zone is too small for the full margin (very narrow
      // viewport), fall back to the zone's own bounds rather than break
      left = Math.max(minLeft, Math.min(left, Math.max(minLeft, maxLeft)));
      top = Math.max(minTop, Math.min(top, Math.max(minTop, maxTop)));

      addNode(work, left, top);
    });

    caveNodes = Array.from(caveContent.querySelectorAll(".work-node")).map((node) => ({
      node,
      frame: node.querySelector(".frame"),
      label: node.querySelector(".label"),
      glimpse: node.classList.contains("glimpse")
    }));
  }

  function addNode(work, left, top) {
      const node = document.createElement("a");
      node.className = "work-node";
      node.href = `work-${work.slug}.html`;
      node.style.top = Math.round(top) + "px";
      node.style.left = Math.round(left) + "px";

      const frame = document.createElement("div");
      frame.className = "frame";
      frame.style.backgroundImage = `url("assets/works/${work.file}")`;

      const label = document.createElement("div");
      label.className = "label";
      label.textContent = work.title;

      node.appendChild(frame);
      node.appendChild(label);
      node.addEventListener("click", (e) => {
        e.preventDefault();
        transitionTo(node.getAttribute("href"));
      });
      caveContent.appendChild(node);
      return node;
  }

  function centerCaveScroll() {
    if (!caveViewportEl) return;
    caveViewportEl.scrollLeft = (CAVE_WIDTH - window.innerWidth) / 2;
    caveViewportEl.scrollTop = (CAVE_HEIGHT - window.innerHeight) / 2;
  }

  /* ============================================================
     HEARTBEAT — Web Audio API
     ============================================================ */
  const Heartbeat = {
    ctx: null,
    master: null,
    schedulerId: null,
    nextBeatTime: 0,
    visualStartTime: null, // performance.now() anchor, drives the ambient heart visual
    cycleLength: 1.035, // ~58 BPM
    dubOffset: 0.25,
    started: false,
    muted: readMuted(),
    out: null, // mute stage, between the heartbeat and the speakers

    // must be called synchronously from within the "enter." click
    // handler — never before, never in a setTimeout. iOS Safari only
    // grants audio output to an AudioContext that is both created AND
    // resumed inside the actual gesture's call stack; creating it later
    // (even a tick later) leaves it permanently silent on iOS.
    unlock() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
        if (this.ctx.state === "suspended") {
          this.ctx.resume();
        }
      } catch (err) {
        this.ctx = null;
      }
    },

    // begins the actual lub-dub scheduling. Safe to call after a delay —
    // the context itself was already created + resumed inside the gesture
    // by unlock(), so starting playback later doesn't re-trigger autoplay
    // restrictions, it just uses the already-unlocked context.
    start() {
      this.visualStartTime = this.visualStartTime || performance.now();
      if (!this.ctx || this.started) return;
      this.started = true;
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }

      this.out = this.ctx.createGain();
      this.out.gain.value = this.muted ? 0 : 1;
      this.out.connect(this.ctx.destination);

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.18;
      this.master.connect(this.out);

      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 0.05;
      lfo.type = "sine";
      const lfoDepth = this.ctx.createGain();
      lfoDepth.gain.value = 0.02;
      lfo.connect(lfoDepth);
      lfoDepth.connect(this.master.gain);
      lfo.start();

      this.nextBeatTime = this.ctx.currentTime + 0.1;
      this.schedulerId = setInterval(() => this._schedule(), 200);
    },

    _thud(time, peakGain) {
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(55, time);
      osc.frequency.exponentialRampToValueAtTime(40, time + 0.2);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(peakGain, time + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.2);

      osc.connect(gain);
      gain.connect(this.master);
      osc.start(time);
      osc.stop(time + 0.25);
    },

    _schedule() {
      while (this.nextBeatTime < this.ctx.currentTime + 0.5) {
        this._thud(this.nextBeatTime, 1.0);
        this._thud(this.nextBeatTime + this.dubOffset, 0.7);
        this.nextBeatTime += this.cycleLength;
      }
    },

    setMuted(muted) {
      this.muted = muted;
      try { localStorage.setItem("faro_muted", muted ? "1" : "0"); } catch (err) { /* private mode */ }
      if (this.ctx && this.out) {
        const t = this.ctx.currentTime;
        this.out.gain.cancelScheduledValues(t);
        this.out.gain.setTargetAtTime(muted ? 0 : 1, t, 0.08); // soft, no click
      }
      if (!muted && this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    },

    // 0..1 envelope value driving the ambient heart's scale/opacity,
    // built from the same lub-dub timing as the audio so they read as
    // one pulse — derived from wall-clock, not the audio graph itself
    getVisualPulse(nowMs) {
      if (!this.visualStartTime) return 0;
      const t = ((nowMs - this.visualStartTime) / 1000) % this.cycleLength;
      const lub = pulseEnvelope(t, 0);
      const dub = pulseEnvelope(t, this.dubOffset) * 0.7;
      return Math.max(lub, dub);
    }
  };

  function readMuted() {
    try { return localStorage.getItem("faro_muted") === "1"; } catch (err) { return false; }
  }

  function pulseEnvelope(t, onset) {
    const dt = t - onset;
    if (dt < 0 || dt > 0.4) return 0;
    if (dt < 0.02) return dt / 0.02;
    return Math.max(0, 1 - (dt - 0.02) / 0.35);
  }

  /* ============================================================
     TORCH CANVAS
     ============================================================ */
  const canvas = document.getElementById("torch-canvas");
  const caveViewport = document.getElementById("cave-viewport");
  let ctx, dpr;

  // touch is the primary pointer — no mouse, no hover; drives every
  // mobile-specific branch below (torch size, panning source, hint copy)
  const isTouchPrimary = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;

  let torchX = window.innerWidth / 2;
  let torchY = window.innerHeight / 2;
  // torch radius: 240px (was 180px). Mobile keeps the same 4:3 ratio
  // on its larger base light. It swells a touch when drawn to a work.
  const RADIUS_REST = isTouchPrimary ? 293 : 240;
  const RADIUS_DRAWN = isTouchPrimary ? 310 : 254;
  const MAGNET_RANGE = 150; // px between the cursor and a work's edge where the pull begins
  let litX = torchX; // where the light actually is (lags behind the pointer)
  let litY = torchY;
  let radiusNow = RADIUS_REST;
  let lastPointerTime = 0;
  let running = false;
  let startTime = 0;

  // parallax pan — the whole cave layer drifts opposite the torch as it
  // moves away from center, smoothly lerped for a subtle depth effect.
  // Follows the torch's effective position (including auto-wander), so
  // the cave keeps gently breathing even when the mouse sits still.
  // On touch devices the same lerp is reused, but the drive signal is
  // gyroscope tilt instead — the torch stays put at screen center and
  // the world tilts around it (with a plain touch-drag fallback, which
  // needs no extra code: it's native scroll on #cave-viewport).
  const PARALLAX_FACTOR = 0.3;
  const PARALLAX_LERP = 0.08;
  let parallaxX = 0;
  let parallaxY = 0;

  let gyroActive = false;
  let gyroBaseline = null;
  let gyroTargetX = 0;
  let gyroTargetY = 0;

  function handleOrientation(e) {
    if (e.gamma === null || e.beta === null) return;
    if (!gyroBaseline) {
      gyroBaseline = { gamma: e.gamma, beta: e.beta };
    }
    gyroActive = true;
    const dGamma = e.gamma - gyroBaseline.gamma; // left/right tilt
    const dBeta = e.beta - gyroBaseline.beta; // forward/back tilt
    const SENS = 16; // px of pan per degree of tilt from the calibrated baseline
    const MAX_TILT_PAN = 280;
    gyroTargetX = Math.max(-MAX_TILT_PAN, Math.min(MAX_TILT_PAN, -dGamma * SENS));
    gyroTargetY = Math.max(-MAX_TILT_PAN, Math.min(MAX_TILT_PAN, -dBeta * SENS));
  }

  // must be called from within a user gesture on iOS 13+, which is why
  // this is invoked from the "enter." click handler, not on page load
  function enableGyro() {
    if (!isTouchPrimary || typeof DeviceOrientationEvent === "undefined") return;
    if (typeof DeviceOrientationEvent.requestPermission === "function") {
      DeviceOrientationEvent.requestPermission()
        .then((result) => {
          if (result === "granted") {
            window.addEventListener("deviceorientation", handleOrientation);
          }
          // denied — silently fall back to touch-drag (native scroll)
        })
        .catch(() => {
          /* not supported / dismissed — fall back to touch-drag */
        });
    } else {
      // Android and other browsers that don't gate orientation behind a prompt
      window.addEventListener("deviceorientation", handleOrientation);
    }
  }

  // ambient heart — a real cut-out photograph, fixed and centered behind
  // the cave, pulsing in sync with the audio heartbeat. Pure CSS transform
  // driven every frame off the same envelope the audio scheduler uses.
  const caveHeart = document.getElementById("cave-heart");

  function updateAmbientHeart(now) {
    if (!caveHeart) return;
    const pulse = Heartbeat.getVisualPulse(now); // 0..1
    const pulseScale = 1 + pulse * 0.04; // 1.0 → 1.04
    caveHeart.style.transform = `translate(-50%, -50%) scale(${pulseScale.toFixed(4)})`;
  }

  function resizeCanvas() {
    if (!canvas) return;
    dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function autoWanderPosition(t) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cx = w / 2;
    const cy = h / 2;
    const rx = w * 0.28;
    const ry = h * 0.22;
    const angle = t * 0.00025;
    return {
      x: cx + Math.cos(angle) * rx,
      y: cy + Math.sin(angle * 1.3) * ry
    };
  }

  // closest-point distance from the torch to a node's bounding box,
  // so illumination reads correctly against the larger 220px frames
  function distToRect(px, py, rect) {
    const cx = Math.max(rect.left, Math.min(px, rect.right));
    const cy = Math.max(rect.top, Math.min(py, rect.bottom));
    return Math.hypot(px - cx, py - cy);
  }

  // the first-screen works keep a faint warm glow of their own,
  // independent of the torch — the trace of an earlier visitor
  const GLIMPSE_RADIUS = 300;
  const GLIMPSE_REVEAL = 0.15; // how much of the darkness is lifted
  const GLIMPSE_GLOW = "rgba(255,170,80,0.15)"; // warm amber

  function drawFrame(now) {
    if (!running) return;
    const w = window.innerWidth;
    const h = window.innerHeight;

    updateAmbientHeart(now);

    // on touch, the torch stays put at screen center — the world moves
    // around it instead (gyro tilt or a plain drag)
    let px, py;
    if (isTouchPrimary) {
      px = w / 2;
      py = h / 2;
    } else {
      px = torchX;
      py = torchY;
      const idleFor = now - lastPointerTime;
      if (idleFor > 2000) {
        const pos = autoWanderPosition(now - startTime);
        px = pos.x;
        py = pos.y;
      }
    }

    // read node positions once per frame
    const rects = caveNodes.map((n) => n.frame.getBoundingClientRect());

    // magnetism: when the cursor comes within 150px of a work (measured
    // to the work's edge, not its center), the light leans toward it
    let pull = 0; // 0 = free, 1 = right on a work
    let pullX = 0;
    let pullY = 0;
    let nearest = Infinity;
    rects.forEach((r) => {
      const d = distToRect(px, py, r);
      if (d < nearest) {
        nearest = d;
        pullX = r.left + r.width / 2;
        pullY = r.top + r.height / 2;
      }
    });
    if (nearest < MAGNET_RANGE) {
      const k = 1 - nearest / MAGNET_RANGE;
      pull = k * k * (3 - 2 * k); // smoothstep, no hard edge
    }

    if (isTouchPrimary) {
      litX = px;
      litY = py;
    } else {
      // the light follows the pointer, but slows near a work and leans
      // slightly toward its center — as if it were drawn to it
      const targetX = px + (pullX - px) * 0.18 * pull;
      const targetY = py + (pullY - py) * 0.18 * pull;
      const follow = 0.32 - 0.24 * pull; // 0.32 free → 0.08 near a work
      litX += (targetX - litX) * follow;
      litY += (targetY - litY) * follow;
    }
    const radiusTarget = RADIUS_REST + (RADIUS_DRAWN - RADIUS_REST) * pull;
    radiusNow += (radiusTarget - radiusNow) * 0.06;

    // parallax: content shifts opposite the torch's offset from center,
    // lerped toward its target each frame — never snaps, always smooth.
    if (caveContent) {
      let targetX, targetY;
      if (isTouchPrimary && gyroActive) {
        targetX = gyroTargetX;
        targetY = gyroTargetY;
      } else {
        targetX = -(litX - w / 2) * PARALLAX_FACTOR;
        targetY = -(litY - h / 2) * PARALLAX_FACTOR;
      }
      parallaxX += (targetX - parallaxX) * PARALLAX_LERP;
      parallaxY += (targetY - parallaxY) * PARALLAX_LERP;
      caveContent.style.transform = `translate(${parallaxX.toFixed(2)}px, ${parallaxY.toFixed(2)}px)`;
    }

    const flicker = Math.sin(now * 0.006) * 8 + Math.sin(now * 0.013) * 4;
    const radius = radiusNow + flicker;
    const lx = litX;
    const ly = litY;

    ctx.clearRect(0, 0, w, h);

    // darkness layer — fully opaque, so only the holes reveal anything
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "rgb(8,8,8)";
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = "destination-out";

    // the glimpses: a faint, steady opening around each first-screen work
    caveNodes.forEach((n, i) => {
      if (!n.glimpse) return;
      const r = rects[i];
      const gx = r.left + r.width / 2;
      const gy = r.top + r.height / 2;
      if (gx < -GLIMPSE_RADIUS || gx > w + GLIMPSE_RADIUS || gy < -GLIMPSE_RADIUS || gy > h + GLIMPSE_RADIUS) return;
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, GLIMPSE_RADIUS);
      g.addColorStop(0, `rgba(0,0,0,${GLIMPSE_REVEAL})`);
      g.addColorStop(0.55, `rgba(0,0,0,${GLIMPSE_REVEAL * 0.8})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(gx - GLIMPSE_RADIUS, gy - GLIMPSE_RADIUS, GLIMPSE_RADIUS * 2, GLIMPSE_RADIUS * 2);
    });

    // punch the torch hole
    const holeGrad = ctx.createRadialGradient(lx, ly, 0, lx, ly, radius);
    holeGrad.addColorStop(0, "rgba(0,0,0,1)");
    holeGrad.addColorStop(0.35, "rgba(0,0,0,0.9)");
    holeGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = holeGrad;
    ctx.beginPath();
    ctx.arc(lx, ly, radius, 0, Math.PI * 2);
    ctx.fill();

    // warm glows: the torch's, and the glimpses' amber halo
    ctx.globalCompositeOperation = "lighter";
    const glowGrad = ctx.createRadialGradient(lx, ly, 0, lx, ly, radius * 0.8);
    glowGrad.addColorStop(0, "rgba(255,200,130,0.10)");
    glowGrad.addColorStop(1, "rgba(255,200,130,0)");
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(lx, ly, radius * 0.8, 0, Math.PI * 2);
    ctx.fill();

    caveNodes.forEach((n, i) => {
      if (!n.glimpse) return;
      const r = rects[i];
      const gx = r.left + r.width / 2;
      const gy = r.top + r.height / 2;
      if (gx < -GLIMPSE_RADIUS || gx > w + GLIMPSE_RADIUS || gy < -GLIMPSE_RADIUS || gy > h + GLIMPSE_RADIUS) return;
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, GLIMPSE_RADIUS);
      g.addColorStop(0, GLIMPSE_GLOW);
      g.addColorStop(1, "rgba(255,170,80,0)");
      ctx.fillStyle = g;
      ctx.fillRect(gx - GLIMPSE_RADIUS, gy - GLIMPSE_RADIUS, GLIMPSE_RADIUS * 2, GLIMPSE_RADIUS * 2);
    });

    ctx.globalCompositeOperation = "source-over";

    // light the work nodes near the torch, and only show the
    // pointer cursor where the torch actually reveals a piece
    caveNodes.forEach((n, i) => {
      const lit = distToRect(lx, ly, rects[i]) < radius * 1.1;
      if (lit === n.lit) return; // only touch styles when the state flips
      n.lit = lit;
      if (lit) {
        n.frame.style.boxShadow = "0 0 22px 4px rgba(255,190,120,0.35)";
        n.frame.style.borderColor = "rgba(255,200,130,0.45)";
        n.label.style.opacity = "0.9";
        n.node.style.cursor = "pointer";
      } else {
        n.frame.style.boxShadow = "none";
        n.frame.style.borderColor = "rgba(232,221,208,0.1)";
        n.label.style.opacity = "0.4";
        n.node.style.cursor = "none";
      }
    });

    requestAnimationFrame(drawFrame);
  }

  function startTorch() {
    if (running) return;
    running = true;
    startTime = performance.now();
    lastPointerTime = performance.now() - 2001; // start in auto-wander
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    if (!isTouchPrimary) {
      window.addEventListener("mousemove", (e) => {
        torchX = e.clientX;
        torchY = e.clientY;
        lastPointerTime = performance.now();
      });
    }
    // no touch listeners for torch position — on touch devices the torch
    // stays fixed at screen center (see drawFrame) while the cave itself
    // moves via gyro tilt or native drag-scroll on #cave-viewport

    requestAnimationFrame(drawFrame);
  }

  /* ============================================================
     ENTRY SEQUENCE — the image tears open, hands pulling flesh
     apart, revealing the void that swallows the screen
     ============================================================ */
  const entryScreen = document.getElementById("entry-screen");
  const caveExit = document.getElementById("cave-exit");
  const soundToggle = document.getElementById("sound-toggle");
  const caveMenu = document.getElementById("cave-menu");

  /* ---------- sound toggle: heart = on, crossed heart = off ---------- */
  function renderSoundToggle() {
    if (!soundToggle) return;
    // no audio yet (a return trip skips the entry click) reads as silent
    const silent = Heartbeat.muted || !Heartbeat.ctx;
    soundToggle.classList.toggle("is-muted", silent);
    soundToggle.setAttribute("aria-label", silent ? "sound off" : "sound on");
    soundToggle.setAttribute("aria-pressed", silent ? "true" : "false");
  }
  if (soundToggle) {
    renderSoundToggle();
    soundToggle.addEventListener("click", () => {
      // a returning visitor skipped the entry click, so the audio may not
      // exist yet — this click is a real gesture, so it can be born here
      if (!Heartbeat.ctx) {
        Heartbeat.unlock();
        Heartbeat.setMuted(false);
        Heartbeat.start();
      } else {
        Heartbeat.setMuted(!Heartbeat.muted);
      }
      renderSoundToggle();
    });
  }

  /* ---------- the single way out: "works", after 8 seconds ---------- */
  let exitTimer = null;
  function scheduleCaveExit() {
    if (!caveExit || exitTimer) return;
    exitTimer = setTimeout(() => caveExit.classList.add("visible"), 8000);
  }
  if (caveExit) {
    caveExit.addEventListener("click", (e) => {
      e.preventDefault();
      transitionTo(caveExit.getAttribute("href"));
    });
  }
  if (caveMenu) {
    caveMenu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        transitionTo(a.getAttribute("href"));
      });
    });
  }

  function startCavePhase() {
    buildCave();
    document.body.classList.add("cave-active");
    if (caveViewport) caveViewport.style.display = "block";
    if (canvas) canvas.style.display = "block";
    if (caveHeart) caveHeart.style.display = "block";
    if (soundToggle) soundToggle.classList.add("visible");
    if (caveMenu) caveMenu.classList.add("visible");
    renderSoundToggle();
    centerCaveScroll();
    startTorch();
    scheduleCaveExit();
    // the cave is now visible — this is the moment the heartbeat begins,
    // never earlier, so nothing plays during the entry screen or tear
    try {
      Heartbeat.start();
    } catch (err) {
      /* autoplay blocked without a fresh gesture — silently skip */
    }
  }

  // returning to the cave via nav — skip the entry ritual
  if (entryScreen && sessionStorage.getItem("faro_entered") === "1") {
    entryScreen.style.display = "none";
    startCavePhase();
  }

  function enterCave() {
    sessionStorage.setItem("faro_entered", "1");
    if (!entryScreen) return;

    // create + resume the AudioContext synchronously, right here in the
    // click handler — this is the only place iOS Safari will allow it.
    // The lub-dub scheduling itself still waits for the cave to become
    // visible (see startCavePhase / Heartbeat.start), but the context
    // itself must be born inside this exact gesture or it stays silent.
    Heartbeat.unlock();

    // request gyroscope access now — this click is the user gesture
    // iOS requires for DeviceOrientationEvent.requestPermission()
    enableGyro();

    // heartbeat playback is intentionally NOT started here — it must
    // stay silent through the entire entry screen and tear, and only
    // begin once the cave itself is visible. See startCavePhase().
    entryScreen.classList.add("tearing");

    setTimeout(() => {
      entryScreen.classList.add("exiting");
      startCavePhase();
      setTimeout(() => {
        entryScreen.style.display = "none";
      }, 800);
    }, 1200);
  }

  if (entryScreen) {
    entryScreen.addEventListener("click", enterCave, { once: true });
    entryScreen.addEventListener(
      "touchend",
      (e) => {
        e.preventDefault();
        enterCave();
      },
      { once: true }
    );
  }
})();
