class SkyEnvironment {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.time = 0;

    this.farClouds = [
      { x: 100, y: 165, scale: 0.55, speed: 6 },
      { x: 420, y: 145, scale: 0.65, speed: 5 },
      { x: 740, y: 175, scale: 0.5, speed: 7 }
    ];

    this.nearClouds = [
      { x: 140, y: 95, scale: 1.0, speed: 14 },
      { x: 520, y: 72, scale: 0.85, speed: 10 },
      { x: 830, y: 118, scale: 1.1, speed: 12 }
    ];

    this.distantIslands = [
      { x: 145, y: 315, w: 120, h: 48, phase: 0.4, speed: 0.9 },
      { x: 350, y: 270, w: 85, h: 36, phase: 1.7, speed: 1.1 },
      { x: 640, y: 285, w: 110, h: 44, phase: 2.9, speed: 0.85 },
      { x: 865, y: 325, w: 95, h: 40, phase: 4.1, speed: 1.0 }
    ];

    this.sparkles = Array.from({ length: 18 }, (_, i) => ({
      x: (i * 57) % width,
      y: 80 + ((i * 73) % (height - 180)),
      radius: 1.5 + (i % 3) * 0.8,
      speed: 8 + (i % 5) * 3,
      phase: i * 0.9
    }));
  }

  update(dt) {
    this.time += dt;

    for (const cloud of this.farClouds) {
      cloud.x += cloud.speed * dt;
      if (cloud.x > this.width + 120) cloud.x = -120;
    }

    for (const cloud of this.nearClouds) {
      cloud.x += cloud.speed * dt;
      if (cloud.x > this.width + 140) cloud.x = -140;
    }

    for (const s of this.sparkles) {
      s.y -= s.speed * dt;
      if (s.y < 30) {
        s.y = this.height - 80;
        s.x = (s.x + 137) % this.width;
      }
    }
  }

  render(ctx, palette) {
    this._drawSky(ctx, palette);
    this._drawSun(ctx, palette);
    this._drawClouds(ctx, this.farClouds, "rgba(255, 255, 255, 0.52)");
    this._drawDistantIslands(ctx, palette);
    this._drawClouds(ctx, this.nearClouds, "rgba(255, 255, 255, 0.9)");
    this._drawSparkles(ctx);
    this._drawForegroundIslands(ctx);
  }

  _drawSky(ctx, palette) {
    const sky = ctx.createLinearGradient(0, 0, 0, this.height);
    sky.addColorStop(0, palette.skyTop);
    sky.addColorStop(0.55, palette.skyMid);
    sky.addColorStop(1, palette.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  _drawSun(ctx, palette) {
    const sx = 795;
    const sy = 96;

    // Outer halo
    const glow = ctx.createRadialGradient(sx, sy, 20, sx, sy, 145);
    glow.addColorStop(0, palette.sunGlow);
    glow.addColorStop(0.45, "rgba(255, 240, 175, 0.35)");
    glow.addColorStop(1, "rgba(255, 240, 175, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, sy, 145, 0, Math.PI * 2);
    ctx.fill();

    // Cartoon sun core
    ctx.fillStyle = "#fff6b8";
    ctx.beginPath();
    ctx.arc(sx, sy, 38, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffdf6b";
    ctx.beginPath();
    ctx.arc(sx, sy, 30, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawClouds(ctx, list, color) {
    ctx.fillStyle = color;
    for (const c of list) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale);
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.arc(28, -12, 34, 0, Math.PI * 2);
      ctx.arc(62, -2, 26, 0, Math.PI * 2);
      ctx.arc(30, 8, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawDistantIslands(ctx, palette) {
    for (const isl of this.distantIslands) {
      const bob = Math.sin(this.time * isl.speed + isl.phase) * 4;
      ctx.save();
      ctx.translate(isl.x, isl.y + bob);

      // Soft hazy rock underside
      ctx.fillStyle = palette.distantRock;
      ctx.beginPath();
      ctx.moveTo(-isl.w * 0.48, 0);
      ctx.lineTo(isl.w * 0.48, 0);
      ctx.lineTo(isl.w * 0.24, isl.h * 0.72);
      ctx.lineTo(0, isl.h);
      ctx.lineTo(-isl.w * 0.28, isl.h * 0.65);
      ctx.closePath();
      ctx.fill();

      // Hazy grass cap
      ctx.fillStyle = palette.distantGrass;
      ctx.beginPath();
      ctx.roundRect(-isl.w * 0.52, -10, isl.w * 1.04, 16, 8);
      ctx.fill();

      // Tiny silhouette hill/tree
      ctx.beginPath();
      ctx.arc(-isl.w * 0.16, -12, 10, Math.PI, 0);
      ctx.arc(isl.w * 0.12, -12, 13, Math.PI, 0);
      ctx.fill();

      ctx.restore();
    }
  }

  _drawSparkles(ctx) {
    for (const s of this.sparkles) {
      const alpha = 0.25 + 0.5 * Math.sin(this.time * 2.4 + s.phase);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawForegroundIslands(ctx) {
    const bobLeft = Math.sin(this.time * 1.7 + 1.2) * 7;
    const bobRight = Math.sin(this.time * 1.4 + 2.5) * 6;
    const bobMain = Math.sin(this.time * 1.3) * 5;

    this._drawCartoonIsland(ctx, 155, 405 + bobLeft, 175, 76, false);
    this._drawCartoonIsland(ctx, 810, 380 + bobRight, 195, 84, true);
    this._drawCartoonIsland(ctx, 480, 425 + bobMain, 390, 122, true);
  }

  _drawCartoonIsland(ctx, x, y, width, height, withTree) {
    ctx.save();
    ctx.translate(x, y);

    // Subtle cartoon outline
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(45, 58, 74, 0.28)";

    // Rock base
    ctx.fillStyle = "#9c7564";
    ctx.beginPath();
    ctx.moveTo(-width * 0.48, 0);
    ctx.lineTo(width * 0.48, 0);
    ctx.lineTo(width * 0.3, height * 0.66);
    ctx.lineTo(0, height);
    ctx.lineTo(-width * 0.32, height * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right rock shade
    ctx.fillStyle = "#7a584a";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(width * 0.48, 0);
    ctx.lineTo(width * 0.3, height * 0.66);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // Grass top
    ctx.fillStyle = "#48b97f";
    ctx.beginPath();
    ctx.roundRect(-width * 0.52, -16, width * 1.04, 30, 14);
    ctx.fill();
    ctx.stroke();

    // Grass highlight strip
    ctx.fillStyle = "#74d49e";
    ctx.beginPath();
    ctx.roundRect(-width * 0.48, -14, width * 0.96, 12, 8);
    ctx.fill();

    // Little flowers
    const flowerColors = ["#ffdf6b", "#ff8fab", "#ffffff"];
    for (let i = 0; i < 3; i++) {
      const fx = -width * 0.28 + i * (width * 0.26);
      ctx.fillStyle = flowerColors[i % flowerColors.length];
      ctx.beginPath();
      ctx.arc(fx, -14, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Optional cartoon tree
    if (withTree) {
      const tx = width > 250 ? width * 0.28 : -width * 0.22;
      ctx.fillStyle = "#7c5138";
      ctx.beginPath();
      ctx.roundRect(tx - 6, -54, 12, 42, 4);
      ctx.fill();

      ctx.fillStyle = "#3ca870";
      ctx.beginPath();
      ctx.arc(tx, -64, 24, 0, Math.PI * 2);
      ctx.arc(tx - 15, -54, 16, 0, Math.PI * 2);
      ctx.arc(tx + 15, -54, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#68cf93";
      ctx.beginPath();
      ctx.arc(tx - 4, -70, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

window.SkyEnvironment = SkyEnvironment;
