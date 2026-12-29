class AirCurrent {
  constructor({ x, y, width = 76, height = 140, angle = 0, strength = 1 }) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = angle; // radians; 0 points straight up
    this.strength = strength;
    this.time = Math.random() * 10;

    this.particles = Array.from({ length: 12 }, (_, i) => ({
      offsetX: ((i / 12) - 0.5) * (width * 0.78),
      progress: i / 12,
      speed: 0.65 + (i % 4) * 0.14,
      length: 14 + (i % 3) * 8,
      alpha: 0.4 + (i % 3) * 0.18
    }));
  }

  update(dt) {
    this.time += dt;
    for (const p of this.particles) {
      p.progress += p.speed * dt;
      if (p.progress > 1) {
        p.progress -= 1;
      }
    }
  }

  render(ctx, playerActive = false) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    const halfW = this.width * 0.5;
    const halfH = this.height * 0.5;
    const glowBoost = playerActive ? 0.18 : 0;

    // Soft glowing stream column
    const grad = ctx.createLinearGradient(0, halfH, 0, -halfH);
    grad.addColorStop(0, "rgba(255, 255, 255, 0)");
    grad.addColorStop(0.3, `rgba(210, 246, 255, ${(0.2 + glowBoost).toFixed(2)})`);
    grad.addColorStop(0.7, `rgba(255, 255, 255, ${(0.24 + glowBoost).toFixed(2)})`);
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(-halfW, -halfH, this.width, this.height, halfW * 0.6);
    ctx.fill();

    // Animated directional chevron arrows moving upward
    const arrowCount = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let i = 0; i < arrowCount; i++) {
      const progress = ((this.time * 0.55 + i / arrowCount) % 1);
      const ay = halfH - progress * this.height;
      const fade = Math.sin(progress * Math.PI);
      const alpha = (0.55 + (playerActive ? 0.25 : 0)) * fade;

      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
      ctx.lineWidth = playerActive ? 3.5 : 2.8;
      ctx.beginPath();
      ctx.moveTo(-13, ay + 7);
      ctx.lineTo(0, ay - 6);
      ctx.lineTo(13, ay + 7);
      ctx.stroke();
    }

    // Flowing wind streak particles
    for (const p of this.particles) {
      const py = halfH - p.progress * this.height;
      const fade = Math.sin(p.progress * Math.PI);
      const waveX = p.offsetX + Math.sin(this.time * 3.5 + p.offsetX * 0.1) * 4;

      ctx.strokeStyle = `rgba(235, 252, 255, ${(p.alpha * fade + glowBoost * fade).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(waveX, py + p.length * 0.5);
      ctx.lineTo(waveX, py - p.length * 0.5);
      ctx.stroke();
    }

    ctx.restore();
  }
}

function createLevelAirCurrents(levelNumber) {
  if (levelNumber === 2) {
    return [
      new AirCurrent({ x: 270, y: 375, width: 70, height: 150, angle: 0.22 }),
      new AirCurrent({ x: 472, y: 330, width: 68, height: 140, angle: 0.18 }),
      new AirCurrent({ x: 662, y: 328, width: 70, height: 145, angle: 0.14 })
    ];
  }
  if (levelNumber === 3) {
    return [
      new AirCurrent({ x: 235, y: 380, width: 68, height: 150, angle: 0.2 }),
      new AirCurrent({ x: 418, y: 300, width: 66, height: 145, angle: 0.22 }),
      new AirCurrent({ x: 590, y: 290, width: 66, height: 140, angle: -0.1 }),
      new AirCurrent({ x: 758, y: 278, width: 72, height: 155, angle: 0.26 })
    ];
  }
  // Level 1: Cloud Meadow
  return [
    new AirCurrent({ x: 342, y: 378, width: 78, height: 155, angle: 0.16 }),
    new AirCurrent({ x: 615, y: 338, width: 78, height: 155, angle: 0.14 })
  ];
}

window.AirCurrent = AirCurrent;
window.createLevelAirCurrents = createLevelAirCurrents;
