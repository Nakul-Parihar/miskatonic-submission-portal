/* Cursed procedural pixel art renderer */
(function () {
  function prep(canvas) {
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    return ctx;
  }

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function phaseAccent(phase) {
    if (phase === 1) return "#ffb000";
    if (phase === 2) return "#ff4e33";
    if (phase === 3) return "#ff1744";
    return "#58ff6d";
  }

  function drawMiniSeal(canvas, phase) {
    if (!canvas) return;
    const ctx = prep(canvas);
    ctx.clearRect(0, 0, 16, 16);
    const acc = phaseAccent(phase);

    // Shield outline
    px(ctx, 2, 1, 12, 9, "#f2ead8");
    px(ctx, 3, 10, 10, 3, "#f2ead8");
    px(ctx, 5, 13, 6, 2, "#f2ead8");
    px(ctx, 3, 2, 10, 8, "#181020");
    px(ctx, 4, 10, 8, 2, "#181020");
    px(ctx, 6, 12, 4, 2, "#181020");

    // Skull/face
    px(ctx, 5, 4, 6, 5, "#dcd2c0");
    px(ctx, 6, 9, 4, 2, "#dcd2c0");
    px(ctx, 6, 5, 2, 2, acc);
    px(ctx, 9, 5, 2, 2, acc);
    px(ctx, 7, 8, 1, 1, "#181020");
    px(ctx, 9, 8, 1, 1, "#181020");
  }

  function drawUniversityCrest(canvas, phase, tick) {
    if (!canvas) return;
    const ctx = prep(canvas);
    ctx.clearRect(0, 0, 48, 48);
    const acc = phaseAccent(phase);
    const pulse = Math.sin(tick * 0.14) > 0;

    // Background glow
    px(ctx, 0, 0, 48, 48, "#0f0915");
    if (phase >= 2) {
      px(ctx, 2, 2, 44, 44, pulse ? "#1d0710" : "#120614");
    }

    // Corner runes
    const runeColor = phase >= 2 ? "#ff2147" : "#4b3b59";
    px(ctx, 3, 3, 4, 1, runeColor);
    px(ctx, 3, 3, 1, 4, runeColor);
    px(ctx, 41, 3, 4, 1, runeColor);
    px(ctx, 44, 3, 1, 4, runeColor);
    px(ctx, 3, 44, 4, 1, runeColor);
    px(ctx, 3, 41, 1, 4, runeColor);
    px(ctx, 41, 44, 4, 1, runeColor);
    px(ctx, 44, 41, 1, 4, runeColor);

    // Shield frame
    px(ctx, 8, 10, 32, 22, "#d8cfbc");
    px(ctx, 10, 32, 28, 6, "#d8cfbc");
    px(ctx, 14, 38, 20, 4, "#d8cfbc");
    px(ctx, 19, 42, 10, 2, "#d8cfbc");

    // Shield inner
    px(ctx, 10, 12, 28, 19, "#1c1324");
    px(ctx, 12, 31, 24, 6, "#1c1324");
    px(ctx, 16, 37, 16, 3, "#1c1324");
    px(ctx, 21, 40, 6, 2, "#1c1324");

    // Mortarboard graduation cap
    px(ctx, 10, 11, 28, 3, "#2f2538");
    px(ctx, 16, 8, 16, 3, "#2f2538");
    px(ctx, 19, 6, 10, 2, "#463752");
    px(ctx, 13, 12, 22, 1, "#5c4a6b");
    // Tassel
    const tasselSwing = phase >= 2 && pulse ? 1 : 0;
    px(ctx, 36 + tasselSwing, 12, 2, 10, acc);
    px(ctx, 35 + tasselSwing, 22, 4, 3, acc);

    // Cracked pixel skull
    px(ctx, 16, 16, 16, 13, "#e9e0cc");
    px(ctx, 18, 14, 12, 2, "#e9e0cc");
    px(ctx, 18, 29, 12, 5, "#e9e0cc");
    // Shading
    px(ctx, 29, 17, 3, 12, "#bcae96");
    px(ctx, 26, 29, 4, 5, "#bcae96");
    // Crack
    px(ctx, 22, 15, 1, 3, "#1c1324");
    px(ctx, 23, 18, 1, 2, "#1c1324");
    px(ctx, 22, 20, 1, 2, "#1c1324");

    // Eye sockets
    px(ctx, 18, 20, 5, 5, "#0b0610");
    px(ctx, 25, 20, 5, 5, "#0b0610");

    // Glowing cursed pupils
    const eyeShift = phase >= 3 ? (tick % 3 === 0 ? 1 : -1) : 0;
    px(ctx, 20 + eyeShift, 22, 2, 2, acc);
    px(ctx, 27 + eyeShift, 22, 2, 2, acc);
    if (phase >= 2) {
      // Crying phosphor/blood tears
      px(ctx, 20, 25, 1, 3 + (tick % 3), acc);
      px(ctx, 27, 25, 1, 2 + ((tick + 1) % 4), acc);
    }

    // Nose & teeth
    px(ctx, 23, 25, 2, 2, "#1c1324");
    px(ctx, 19, 31, 2, 3, "#1c1324");
    px(ctx, 23, 31, 2, 3, "#1c1324");
    px(ctx, 27, 31, 2, 3, "#1c1324");

    // Glitch slice inside canvas
    if (phase >= 1 && (tick % 19 === 0 || (phase >= 3 && tick % 5 === 0))) {
      const sy = (tick * 7) % 36;
      const slice = ctx.getImageData(0, sy, 48, 4);
      ctx.putImageData(slice, phase >= 3 ? -3 : 2, sy);
    }
  }

  function drawHourglass(canvas, progress, phase, tick) {
    if (!canvas) return;
    const ctx = prep(canvas);
    ctx.clearRect(0, 0, 24, 32);
    const acc = phaseAccent(phase);

    // Frame caps
    px(ctx, 3, 1, 18, 3, "#8b7258");
    px(ctx, 4, 1, 16, 1, "#c7ad8d");
    px(ctx, 3, 28, 18, 3, "#8b7258");
    px(ctx, 4, 28, 16, 1, "#c7ad8d");

    // Side pillars
    px(ctx, 4, 4, 2, 24, "#5c4938");
    px(ctx, 18, 4, 2, 24, "#5c4938");

    // Glass body outline
    px(ctx, 6, 4, 12, 7, "#cfc6b8");
    px(ctx, 8, 11, 8, 3, "#cfc6b8");
    px(ctx, 10, 14, 4, 4, "#cfc6b8");
    px(ctx, 8, 18, 8, 3, "#cfc6b8");
    px(ctx, 6, 21, 12, 7, "#cfc6b8");

    // Hollow inside
    px(ctx, 7, 5, 10, 6, "#140e1a");
    px(ctx, 9, 11, 6, 3, "#140e1a");
    px(ctx, 11, 14, 2, 4, "#140e1a");
    px(ctx, 9, 18, 6, 3, "#140e1a");
    px(ctx, 7, 21, 10, 6, "#140e1a");

    // Top sand
    const clamped = Math.max(0, Math.min(1, progress));
    const topRows = Math.round(clamped * 7);
    if (topRows > 0) {
      const startY = 12 - topRows;
      for (let r = 0; r < topRows; r++) {
        const y = startY + r;
        if (y < 11) {
          px(ctx, 7, y, 10, 1, acc);
        } else {
          px(ctx, 9, y, 6, 1, acc);
        }
      }
      // Subtle top sparkle
      if (topRows >= 2) {
        px(ctx, 8, Math.max(5, startY), 2, 1, "#fff6d8");
      }
    }

    // Falling stream
    if (clamped > 0.01) {
      const dir = phase >= 3 && tick % 4 === 0 ? -1 : 1;
      for (let y = 14; y < 27; y += 2) {
        if ((y + tick * dir) % 3 !== 0) {
          px(ctx, 11, y, 2, 1, acc);
        }
      }
    }

    // Bottom mound
    const botRows = Math.round((1 - clamped) * 7);
    for (let r = 0; r < botRows; r++) {
      const y = 26 - r;
      const half = Math.max(1, 5 - Math.floor(r * 0.7));
      px(ctx, 12 - half, y, half * 2, 1, acc);
    }

    // Cursed drip leaking out the bottom
    if (phase >= 2) {
      const dripY = 29 + (tick % 4);
      if (dripY < 32) px(ctx, 11, dripY, 2, 2, "#ff1744");
    }
  }

  function drawDropIcon(canvas, phase, hovered, tick) {
    if (!canvas) return;
    const ctx = prep(canvas);
    ctx.clearRect(0, 0, 32, 32);
    const acc = phaseAccent(phase);

    // Floppy / cursed archive portal
    px(ctx, 5, 4, 22, 24, "#140f19");
    px(ctx, 6, 5, 20, 22, hovered ? "#352645" : "#261b33");
    px(ctx, 6, 5, 17, 1, "#7c6794");
    px(ctx, 6, 5, 1, 22, "#7c6794");

    // Corner cut
    px(ctx, 24, 5, 3, 3, "#17111f");
    // Metal shutter
    px(ctx, 10, 5, 12, 8, "#bdb4a4");
    px(ctx, 12, 7, 3, 4, "#17111f");
    px(ctx, 17, 6, 4, 5, "#dfd7c8");

    // Label area becomes a mouth/arrow on hover
    px(ctx, 8, 15, 16, 10, "#e6decb");
    if (hovered) {
      // Hungry teeth portal
      px(ctx, 9, 16, 14, 8, "#0f0612");
      for (let x = 10; x < 22; x += 3) {
        px(ctx, x, 16, 2, 2, "#f5efe0");
        px(ctx, x + 1, 22, 2, 2, "#f5efe0");
      }
      px(ctx, 14, 19, 4, 2, acc);
    } else {
      // Up arrow in cursed phosphor
      const bob = Math.sin(tick * 0.2) > 0 ? 0 : 1;
      px(ctx, 15, 17 + bob, 2, 6, "#140f19");
      px(ctx, 13, 19 + bob, 6, 2, "#140f19");
      px(ctx, 14, 18 + bob, 4, 1, acc);
      px(ctx, 15, 17 + bob, 2, 1, acc);
    }
  }

  function drawProctorEye(canvas, normX, normY, phase, blinkAmount, tick) {
    if (!canvas) return;
    const ctx = prep(canvas);
    ctx.clearRect(0, 0, 64, 40);
    const acc = phaseAccent(phase);

    // Dark CRT backdrop
    px(ctx, 0, 0, 64, 40, "#0a060e");
    // Scanline hum
    for (let y = 0; y < 40; y += 3) {
      px(ctx, 0, y, 64, 1, "rgba(255,255,255,0.03)");
    }

    // Back tendrils when phase >= 2
    if (phase >= 1) {
      const len = phase * 3;
      px(ctx, 4 - (tick % 2), 19, 8 + len, 2, "#4b1829");
      px(ctx, 52 - len, 19, 8 + len, 2, "#4b1829");
      px(ctx, 12, 8, 2, 4, "#4b1829");
      px(ctx, 50, 28, 2, 4, "#4b1829");
    }

    // Outer eyelids (almond shape)
    const openH = Math.max(2, Math.round((1 - blinkAmount) * 14));
    const midY = 20;
    const scleraCol = phase >= 2 ? "#e8d2d2" : "#dfd7c7";

    for (let x = 8; x < 56; x++) {
      const t = (x - 32) / 24;
      const curve = Math.max(0, 1 - t * t);
      const halfH = Math.round(curve * openH);
      if (halfH > 0) {
        px(ctx, x, midY - halfH, 1, halfH * 2, scleraCol);
        px(ctx, x, midY - halfH, 1, 2, "#2f1b2e");
        px(ctx, x, midY + halfH - 2, 1, 2, "#2f1b2e");
      }
    }

    // Eyelid closed seam
    if (openH <= 3) {
      px(ctx, 8, midY - 1, 48, 2, "#3a1e33");
      px(ctx, 20, midY, 24, 1, acc);
      return;
    }

    // Bloodshot veins
    if (phase >= 1) {
      const veinCol = phase >= 3 ? "#ff1744" : "#b83048";
      px(ctx, 14, midY - 1, 7, 1, veinCol);
      px(ctx, 19, midY - 3, 4, 1, veinCol);
      px(ctx, 43, midY + 1, 7, 1, veinCol);
      px(ctx, 41, midY + 3, 4, 1, veinCol);
      if (phase >= 2) {
        px(ctx, 16, midY + 4, 8, 1, veinCol);
        px(ctx, 40, midY - 4, 8, 1, veinCol);
      }
    }

    // Iris + pupil tracking pointer
    const lookX = Math.max(-10, Math.min(10, Math.round(normX * 11)));
    const lookY = Math.max(-4, Math.min(4, Math.round(normY * 4)));
    const ix = 32 + lookX;
    const iy = midY + lookY;

    // Clip vertically roughly inside eye
    const irisR = phase >= 3 ? 7 : 6;
    for (let dy = -irisR; dy <= irisR; dy++) {
      for (let dx = -irisR; dx <= irisR; dx++) {
        if (dx * dx + dy * dy <= irisR * irisR) {
          const py = iy + dy;
          if (Math.abs(py - midY) < openH - 2) {
            px(ctx, ix + dx, py, 1, 1, dx * dx + dy * dy > 18 ? "#22101c" : acc);
          }
        }
      }
    }

    // Vertical slit pupil in high phase
    const slitW = phase >= 2 ? 2 : 4;
    const slitH = phase >= 2 ? 6 : 4;
    px(ctx, ix - Math.floor(slitW / 2), iy - Math.floor(slitH / 2), slitW, slitH, "#09040c");
    // Highlight pixel
    px(ctx, ix - 3, iy - 3, 2, 2, "#fffdf5");

    // Static tear on eye monitor
    if (phase >= 2 && tick % 11 === 0) {
      const gy = (tick * 5) % 36;
      px(ctx, 0, gy, 64, 2, "rgba(0, 240, 255, 0.25)");
    }
  }

  function drawFileIcon(canvas, kind, haunted) {
    if (!canvas) return;
    const ctx = prep(canvas);
    ctx.clearRect(0, 0, 16, 16);

    // Page base
    px(ctx, 2, 1, 10, 14, "#140f19");
    px(ctx, 3, 2, 8, 12, haunted ? "#f4dce0" : "#f2ead8");
    // Folded corner
    px(ctx, 9, 1, 3, 3, "#140f19");
    px(ctx, 9, 2, 2, 2, "#b5aa97");

    let tagColor = "#4e4159";
    if (kind === "pdf") tagColor = "#d92140";
    else if (kind === "zip") tagColor = "#c98500";
    else if (kind === "img") tagColor = "#138f55";
    else if (kind === "txt") tagColor = "#2a569e";

    px(ctx, 1, 8, 12, 5, "#140f19");
    px(ctx, 2, 9, 10, 3, tagColor);

    // Tiny text lines or haunted eyes
    if (haunted) {
      px(ctx, 5, 4, 2, 2, "#ff1744");
      px(ctx, 8, 4, 2, 2, "#ff1744");
    } else {
      px(ctx, 4, 4, 4, 1, "#6f6378");
      px(ctx, 4, 6, 6, 1, "#6f6378");
    }
  }

  function drawSkullIcon(canvas, phase) {
    if (!canvas) return;
    const ctx = prep(canvas);
    ctx.clearRect(0, 0, 24, 24);
    const acc = phaseAccent(phase);

    px(ctx, 6, 3, 12, 12, "#f2ead8");
    px(ctx, 4, 5, 16, 8, "#f2ead8");
    px(ctx, 7, 15, 10, 5, "#e0d6c2");
    px(ctx, 7, 8, 4, 4, "#140f19");
    px(ctx, 13, 8, 4, 4, "#140f19");
    px(ctx, 8, 9, 2, 2, acc);
    px(ctx, 14, 9, 2, 2, acc);
    px(ctx, 11, 12, 2, 3, "#140f19");
    px(ctx, 9, 17, 1, 3, "#140f19");
    px(ctx, 12, 17, 1, 3, "#140f19");
    px(ctx, 15, 17, 1, 3, "#140f19");
  }

  function drawTxScene(canvas, pct, tick) {
    if (!canvas) return;
    const ctx = prep(canvas);
    ctx.clearRect(0, 0, 64, 24);
    px(ctx, 0, 0, 64, 24, "#0b0610");

    // Student PC
    px(ctx, 4, 6, 11, 9, "#c8bfa9");
    px(ctx, 5, 7, 9, 7, "#112214");
    px(ctx, 6, 8, 5, 1, "#58ff6d");
    px(ctx, 6, 10, 7, 1, "#58ff6d");
    px(ctx, 3, 16, 13, 2, "#8f8470");

    // Server gargoyle
    px(ctx, 47, 3, 13, 17, "#2f2238");
    px(ctx, 48, 4, 11, 15, "#191020");
    px(ctx, 50, 6, 2, 2, "#ff1744");
    px(ctx, 55, 6, 2, 2, "#ff1744");
    const jawOpen = (tick % 6 < 3) ? 2 : 0;
    px(ctx, 49, 12, 9, 3 + jawOpen, "#070309");
    px(ctx, 50, 12, 2, 1, "#e9e0cc");
    px(ctx, 55, 12, 2, 1, "#e9e0cc");
    // Blinking drive lights
    px(ctx, 49, 17, 2, 1, tick % 2 === 0 ? "#58ff6d" : "#224a28");
    px(ctx, 53, 17, 2, 1, tick % 3 === 0 ? "#ffb000" : "#4a3309");

    // Jagged cable
    for (let x = 16; x < 47; x += 2) {
      const y = 11 + Math.round(Math.sin(x * 0.45 + tick * 0.4) * 1.4);
      px(ctx, x, y, 2, 1, "#4b3859");
    }

    // Traveling glowing packet
    const pCount = 3;
    for (let i = 0; i < pCount; i++) {
      const phase = ((tick * 1.6 + i * 10) % 30) / 30;
      const x = 16 + Math.round(phase * 30);
      const y = 10 + Math.round(Math.sin(x * 0.45 + tick * 0.4) * 1.4);
      px(ctx, x, y - 1, 3, 3, pct > 80 ? "#58ff6d" : i === 1 ? "#ff1744" : "#ffb000");
    }
  }

  function drawStamp(canvas, text, color, seed) {
    if (!canvas) return;
    const ctx = prep(canvas);
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Double distressed border
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, w - 6, h - 6);
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let fontSize = 14;
    const maxTextWidth = w - 28;
    while (fontSize > 7) {
      ctx.font = `bold ${fontSize}px "Press Start 2P", "Courier New", monospace`;
      if (ctx.measureText(text).width <= maxTextWidth) break;
      fontSize -= 1;
    }
    ctx.fillText(text, w / 2, h / 2 + 1);

    // Gritty ink dropout specks
    let s = seed || 1337;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    ctx.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 65; i++) {
      const rx = Math.floor(rand() * w);
      const ry = Math.floor(rand() * h);
      ctx.fillRect(rx, ry, rand() > 0.7 ? 3 : 2, rand() > 0.8 ? 2 : 1);
    }
    ctx.globalCompositeOperation = "source-over";
  }

  /* Fullscreen subtle pixel bugs, drips, and glitch blocks */
  class FXOverlay {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = prep(canvas);
      this.w = 0;
      this.h = 0;
      this.bugs = [];
      this.drips = [];
      this.pointer = { x: -999, y: -999 };
      this.resize();
      this.seedBugs();
      this.seedDrips();
    }

    resize() {
      this.w = Math.max(320, window.innerWidth);
      this.h = Math.max(240, window.innerHeight);
      // Use chunky pixel grid scaling (1:2)
      this.canvas.width = Math.ceil(this.w / 2);
      this.canvas.height = Math.ceil(this.h / 2);
      this.ctx.imageSmoothingEnabled = false;
    }

    seedBugs() {
      this.bugs = [];
      for (let i = 0; i < 7; i++) {
        this.bugs.push({
          x: Math.random() * this.canvas.width,
          y: Math.random() * this.canvas.height,
          vx: (Math.random() - 0.5) * 0.9,
          vy: (Math.random() - 0.5) * 0.9,
          jitter: Math.random() * 6,
          size: i % 3 === 0 ? 3 : 2,
        });
      }
    }

    seedDrips() {
      this.drips = [];
      for (let i = 0; i < 24; i++) {
        this.drips.push({
          x: Math.floor(Math.random() * this.canvas.width),
          len: 0,
          maxLen: 8 + Math.random() * 44,
          speed: 0.1 + Math.random() * 0.35,
          active: Math.random() < 0.5,
        });
      }
    }

    setPointer(x, y) {
      this.pointer.x = x / 2;
      this.pointer.y = y / 2;
    }

    render(phase, instabilityMul, tick) {
      const ctx = this.ctx;
      const cw = this.canvas.width;
      const ch = this.canvas.height;
      ctx.clearRect(0, 0, cw, ch);

      // Wandering pixel bugs (more appear as decay rises)
      const bugCount = Math.min(this.bugs.length, Math.max(2, Math.round((phase + 1) * 1.6 * instabilityMul)));
      for (let i = 0; i < bugCount; i++) {
        const b = this.bugs[i];
        // Flee cursor
        const dx = b.x - this.pointer.x;
        const dy = b.y - this.pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 42 && dist > 0.1) {
          b.vx += (dx / dist) * 0.55;
          b.vy += (dy / dist) * 0.55;
        } else if (Math.random() < 0.08) {
          b.vx += (Math.random() - 0.5) * 0.6;
          b.vy += (Math.random() - 0.5) * 0.6;
        }

        const speed = Math.hypot(b.vx, b.vy);
        const maxSpd = dist < 42 ? 2.8 : 0.75 + phase * 0.25;
        if (speed > maxSpd) {
          b.vx = (b.vx / speed) * maxSpd;
          b.vy = (b.vy / speed) * maxSpd;
        }

        b.x = (b.x + b.vx + cw) % cw;
        b.y = (b.y + b.vy + ch) % ch;

        // Draw chunky little bug
        const legOff = Math.floor(tick / 3 + i) % 2 === 0 ? 1 : 0;
        const bodyCol = phase >= 3 ? "#ff2147" : "#120916";
        const glowCol = phase >= 2 ? "#ff2147" : "#58ff6d";
        px(ctx, b.x - 1, b.y - 1, b.size + 1, b.size, bodyCol);
        px(ctx, b.x, b.y, 1, 1, glowCol);
        px(ctx, b.x - 2, b.y - legOff, 1, 1, "#2a1628");
        px(ctx, b.x + b.size, b.y + legOff, 1, 1, "#2a1628");
      }

      // Melting pixel drips from top bar in phase 2+
      if (phase >= 2) {
        const dripCol = phase >= 3 ? "rgba(255, 23, 68, 0.78)" : "rgba(255, 78, 51, 0.55)";
        for (const d of this.drips) {
          if (!d.active && Math.random() < 0.008 * phase) d.active = true;
          if (!d.active) continue;
          d.len += d.speed * (phase === 3 ? 1.8 : 0.9);
          if (d.len > d.maxLen) {
            d.len = 0;
            d.x = Math.floor(Math.random() * cw);
            d.active = phase === 3;
          }
          px(ctx, d.x, 18, 2, d.len, dripCol);
          px(ctx, d.x, 18 + d.len, 2, 2, "#ff8ca0");
        }
      }

      // Random stray corrupted pixel blocks
      const burstChance = (0.04 + phase * 0.08) * instabilityMul;
      if (Math.random() < burstChance) {
        const blocks = 1 + Math.floor(Math.random() * (phase + 2));
        for (let i = 0; i < blocks; i++) {
          const rx = Math.random() * cw;
          const ry = Math.random() * ch;
          const rw = 4 + Math.random() * 28;
          const rh = 1 + Math.random() * 4;
          const cols = ["rgba(255,0,170,0.45)", "rgba(0,240,255,0.4)", "rgba(88,255,109,0.35)", "rgba(255,23,68,0.45)"];
          px(ctx, rx, ry, rw, rh, cols[Math.floor(Math.random() * cols.length)]);
        }
      }
    }
  }

  function drawProfessorEruption(canvas, elapsedMs, tick) {
    if (!canvas) return;
    const ctx = prep(canvas);
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Dark crimson void backdrop with pixel grid
    px(ctx, 0, 0, w, h, "#14040a");
    for (let y = 0; y < h; y += 4) {
      px(ctx, 0, y, w, 1, "rgba(255, 23, 68, 0.14)");
    }

    const cx = Math.floor(w / 2);
    const cy = Math.floor(h / 2) + 4;
    const t = Math.max(0, elapsedMs);

    // Stage 1: Giant bloodshot eye splits open fast (0 -> 350ms)
    const eyeGrow = Math.min(1, t / 350);
    const eyeW = Math.round(68 + eyeGrow * 64);
    const eyeH = Math.round(20 + eyeGrow * 22);
    const shakeX = t > 950 && t < 1500 ? ((tick % 2 === 0 ? 1 : -1) * 3) : 0;

    // Red tentacles around giant eye
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const ty = cy - 18 + i * 7 + ((tick + i) % 3);
      px(ctx, cx + side * (eyeW / 2 - 6) + shakeX, ty, side * (14 + (tick % 4)), 2, "#b80d30");
    }

    // Giant sclera
    for (let dx = -Math.floor(eyeW / 2); dx <= Math.floor(eyeW / 2); dx++) {
      const nx = dx / (eyeW / 2);
      const half = Math.max(2, Math.round((1 - nx * nx) * eyeH));
      px(ctx, cx + dx + shakeX, cy - half, 1, half * 2, "#f2dce0");
      px(ctx, cx + dx + shakeX, cy - half, 1, 2, "#4a0a1a");
      px(ctx, cx + dx + shakeX, cy + half - 2, 1, 2, "#4a0a1a");
    }

    // Blood veins
    px(ctx, cx - 44 + shakeX, cy - 6, 18, 2, "#ff1744");
    px(ctx, cx + 26 + shakeX, cy + 5, 18, 2, "#ff1744");
    px(ctx, cx - 32 + shakeX, cy + 9, 14, 1, "#d10f35");

    // Dark gaping pupil portal
    const pupilR = Math.round(14 + eyeGrow * 14);
    for (let dy = -pupilR; dy <= pupilR; dy++) {
      for (let dx = -pupilR; dx <= pupilR; dx++) {
        if (dx * dx + dy * dy <= pupilR * pupilR) {
          px(ctx, cx + dx + shakeX, cy + dy, 1, 1, "#090205");
        }
      }
    }

    // Stage 2: Chunky, unmistakable Pixelated Professor climbing out of the eye (from 200ms)
    if (t >= 200) {
      const emerge = Math.min(1, (t - 200) / 600);
      const scale = 0.7 + emerge * 0.65;
      const py = Math.round(cy + 14 - emerge * 16);

      ctx.save();
      ctx.translate(cx + shakeX, py);
      ctx.scale(scale, scale);

      // Academic robe & shoulders
      px(ctx, -24, 8, 48, 26, "#1f1529");
      px(ctx, -22, 8, 44, 4, "#3b294d");
      px(ctx, -7, 8, 14, 6, "#f5efe0");
      px(ctx, -2, 10, 4, 18, "#ff1744");

      // Chunky pixel head
      px(ctx, -14, -18, 28, 26, "#f0cbb6");
      px(ctx, -14, -18, 28, 3, "#d6a48b");
      // Ears
      px(ctx, -17, -10, 3, 7, "#e0b39b");
      px(ctx, 14, -10, 3, 7, "#e0b39b");

      // Wild spiky professor hair
      px(ctx, -17, -23, 34, 7, "#e2dde6");
      px(ctx, -18, -18, 4, 11, "#c4bdc9");
      px(ctx, 14, -18, 4, 11, "#c4bdc9");
      px(ctx, -12, -26, 7, 3, "#ffffff");
      px(ctx, 5, -26, 7, 3, "#ffffff");

      // Angry V-shaped eyebrows
      px(ctx, -11, -12, 7, 2, "#1c0e18");
      px(ctx, -6, -10, 4, 2, "#1c0e18");
      px(ctx, 4, -12, 7, 2, "#1c0e18");
      px(ctx, 2, -10, 4, 2, "#1c0e18");

      // Pixel glasses + glowing furious red eyes
      px(ctx, -12, -8, 10, 7, "#140a16");
      px(ctx, 2, -8, 10, 7, "#140a16");
      px(ctx, -2, -6, 4, 2, "#140a16");
      px(ctx, -10, -6, 6, 4, "#ff1744");
      px(ctx, 4, -6, 6, 4, "#ff1744");
      px(ctx, -8, -5, 2, 2, "#ffffff");
      px(ctx, 6, -5, 2, 2, "#ffffff");

      // Angry mustache + shouting mouth
      px(ctx, -8, 0, 16, 2, "#c4bdc9");
      px(ctx, -7, 2, 14, 6, "#140408");
      px(ctx, -5, 2, 10, 1, "#fff6eb");
      px(ctx, -5, 7, 10, 1, "#fff6eb");

      ctx.restore();
    }

    // Stage 3: Giant Pixel Hand ENLARGES toward the screen and SLAPS! (from 950ms)
    if (t >= 950) {
      const slapProg = Math.min(1, (t - 950) / 260);
      const handScale = 0.85 + slapProg * 1.75; // enlarges massively toward the viewer!
      const handX = Math.round(w - 14 - slapProg * (w / 2 + 4));
      const handY = Math.round(cy - 6 + Math.sin(slapProg * Math.PI) * -10);

      ctx.save();
      ctx.translate(handX, handY);
      ctx.scale(handScale, handScale);

      // Robe sleeve + enlarging giant pixel palm + fingers
      px(ctx, 14, -4, 48, 14, "#1f1529");
      px(ctx, -10, -10, 26, 24, "#f0cbb6");
      px(ctx, -22, -11, 14, 4, "#f0cbb6");
      px(ctx, -25, -6, 16, 4, "#f0cbb6");
      px(ctx, -24, 0, 15, 4, "#f0cbb6");
      px(ctx, -20, 6, 13, 4, "#f0cbb6");
      px(ctx, -2, -18, 6, 10, "#f0cbb6");

      // Impact star when slap lands
      if (slapProg >= 0.82) {
        const starCol = tick % 2 === 0 ? "#ffe600" : "#ff1744";
        px(ctx, -30, -14, 8, 8, starCol);
        px(ctx, -36, -2, 12, 6, "#ffffff");
        px(ctx, -26, 10, 8, 8, starCol);
      }

      ctx.restore();
    }
  }

  function drawHandprint(canvas) {
    if (!canvas) return;
    const ctx = prep(canvas);
    ctx.clearRect(0, 0, 96, 96);
    const red = "rgba(255, 23, 68, 0.85)";
    const dark = "rgba(155, 0, 28, 0.9)";

    // Palm
    px(ctx, 28, 42, 40, 36, red);
    px(ctx, 32, 46, 32, 28, dark);
    px(ctx, 34, 78, 28, 8, red);
    // Four fingers
    px(ctx, 26, 16, 7, 26, red);
    px(ctx, 37, 10, 7, 32, red);
    px(ctx, 49, 12, 7, 30, red);
    px(ctx, 60, 20, 7, 24, red);
    // Thumb
    px(ctx, 14, 46, 14, 8, red);
    px(ctx, 18, 40, 10, 8, red);
    // Blood drips
    px(ctx, 32, 86, 3, 8, dark);
    px(ctx, 56, 84, 3, 10, dark);
  }

  window.PixelArt = {
    drawMiniSeal,
    drawUniversityCrest,
    drawHourglass,
    drawDropIcon,
    drawProctorEye,
    drawProfessorEruption,
    drawHandprint,
    drawFileIcon,
    drawSkullIcon,
    drawTxScene,
    drawStamp,
    FXOverlay,
  };
})();
