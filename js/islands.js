class FloatingIsland {
  constructor({ x, y, width, height, bobAmp = 4, bobSpeed = 1.2, phase = 0, tree = false, isDestination = false }) {
    this.baseX = x;
    this.baseY = y;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.bobAmp = bobAmp;
    this.bobSpeed = bobSpeed;
    this.phase = phase;
    this.tree = tree;
    this.isDestination = isDestination;
    this.visited = false;
    this.surfaceOffset = 14;

    this.flowers = this._createFlowers();
    this.butterflies = this._createButterflies();
  }

  _createFlowers() {
    const count = Math.max(2, Math.floor(this.width / 48));
    const colors = ["#ffdf6b", "#ff8fab", "#ffffff", "#a8e6ff"];
    const list = [];
    for (let i = 0; i < count; i++) {
      const ratio = (i + 0.5) / count;
      list.push({
        offsetX: (ratio - 0.5) * (this.width * 0.82),
        color: colors[(i + Math.floor(this.baseX)) % colors.length],
        stemH: 7 + (i % 3) * 3
      });
    }
    return list;
  }

  _createButterflies() {
    const count = this.width >= 180 ? 2 : 1;
    const colors = ["#ffafcc", "#ffd166", "#a2d2ff", "#cdb4db"];
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push({
        offsetX: (i === 0 ? -0.2 : 0.22) * this.width,
        baseHeight: 34 + i * 16,
        color: colors[(i + Math.floor(this.baseY)) % colors.length],
        speed: 1.8 + i * 0.5,
        phase: this.phase + i * 2.1,
        wingPhase: i * 1.4
      });
    }
    return list;
  }

  getBounds() {
    return {
      left: this.x - this.width * 0.5,
      right: this.x + this.width * 0.5,
      top: this.y - this.surfaceOffset,
      bottom: this.y + this.height
    };
  }

  update(dt, time) {
    this.y = this.baseY + Math.sin(time * this.bobSpeed + this.phase) * this.bobAmp;
    for (const b of this.butterflies) {
      b.wingPhase += dt * 16;
    }
  }

  render(ctx, time) {
    ctx.save();
    ctx.translate(this.x, this.y);

    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(45, 58, 74, 0.28)";

    // Rock underside
    ctx.fillStyle = "#9c7564";
    ctx.beginPath();
    ctx.moveTo(-this.width * 0.48, 0);
    ctx.lineTo(this.width * 0.48, 0);
    ctx.lineTo(this.width * 0.3, this.height * 0.66);
    ctx.lineTo(0, this.height);
    ctx.lineTo(-this.width * 0.32, this.height * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right shadow half
    ctx.fillStyle = "#7a584a";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(this.width * 0.48, 0);
    ctx.lineTo(this.width * 0.3, this.height * 0.66);
    ctx.lineTo(0, this.height);
    ctx.closePath();
    ctx.fill();

    // Optional tree behind flowers
    if (this.tree) {
      const tx = this.width * 0.26;
      ctx.fillStyle = "#7c5138";
      ctx.beginPath();
      ctx.roundRect(tx - 6, -52, 12, 42, 4);
      ctx.fill();

      ctx.fillStyle = "#3ca870";
      ctx.beginPath();
      ctx.arc(tx, -62, 22, 0, Math.PI * 2);
      ctx.arc(tx - 14, -52, 15, 0, Math.PI * 2);
      ctx.arc(tx + 14, -52, 15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#68cf93";
      ctx.beginPath();
      ctx.arc(tx - 4, -68, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    // Grass surface platform
    ctx.fillStyle = "#48b97f";
    ctx.beginPath();
    ctx.roundRect(-this.width * 0.52, -this.surfaceOffset, this.width * 1.04, 28, 13);
    ctx.fill();
    ctx.stroke();

    // Highlight strip on top edge
    ctx.fillStyle = this.visited ? "#a7f3d0" : "#74d49e";
    ctx.beginPath();
    ctx.roundRect(-this.width * 0.48, -this.surfaceOffset + 2, this.width * 0.96, 11, 7);
    ctx.fill();

    // Destination portal beacon on the final island
    if (this.isDestination) {
      const pulse = 0.88 + 0.12 * Math.sin(time * 4.5);
      ctx.save();
      ctx.translate(0, -this.surfaceOffset - 34);
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 34 * pulse);
      glow.addColorStop(0, "rgba(255, 243, 176, 0.95)");
      glow.addColorStop(0.55, "rgba(114, 239, 221, 0.5)");
      glow.addColorStop(1, "rgba(114, 239, 221, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 34 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.fillStyle = "rgba(72, 202, 228, 0.65)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fff3b0";
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (this.visited) {
      // Small golden visited indicator
      ctx.fillStyle = "#ffd166";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -this.surfaceOffset - 22, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Flowers over grass
    for (const f of this.flowers) {
      const sway = Math.sin(time * 2.2 + f.offsetX * 0.05) * 1.5;
      ctx.strokeStyle = "#2d8a5b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(f.offsetX, -this.surfaceOffset + 2);
      ctx.lineTo(f.offsetX + sway, -this.surfaceOffset - f.stemH);
      ctx.stroke();

      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(f.offsetX + sway, -this.surfaceOffset - f.stemH, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fff3b0";
      ctx.beginPath();
      ctx.arc(f.offsetX + sway, -this.surfaceOffset - f.stemH, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Butterflies fluttering over the grass
    for (const b of this.butterflies) {
      const bx = b.offsetX + Math.sin(time * b.speed + b.phase) * 26;
      const by = -this.surfaceOffset - b.baseHeight + Math.cos(time * (b.speed * 1.4) + b.phase) * 10;
      const flap = 0.45 + Math.abs(Math.sin(b.wingPhase)) * 0.7;

      ctx.save();
      ctx.translate(bx, by);
      ctx.fillStyle = b.color;
      // Left wing
      ctx.beginPath();
      ctx.ellipse(-4 * flap, 0, 5 * flap, 3.5, -0.35, 0, Math.PI * 2);
      ctx.fill();
      // Right wing
      ctx.beginPath();
      ctx.ellipse(4 * flap, 0, 5 * flap, 3.5, 0.35, 0, Math.PI * 2);
      ctx.fill();
      // Tiny body
      ctx.fillStyle = "#3d3d5c";
      ctx.beginPath();
      ctx.ellipse(0, 0, 1.3, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }
}

function resolvePlatformCollision(entity, islands, prevBottom) {
  entity.grounded = false;
  const halfW = (entity.width || 28) * 0.5;
  const entityLeft = entity.x - halfW;
  const entityRight = entity.x + halfW;
  const entityBottom = entity.y + (entity.height || 36);

  for (const island of islands) {
    const bounds = island.getBounds();
    const overlapsX = entityRight > bounds.left && entityLeft < bounds.right;
    const fallingOntoTop = entity.vy >= 0 && prevBottom <= bounds.top + 10 && entityBottom >= bounds.top;

    if (overlapsX && fallingOntoTop) {
      entity.y = bounds.top - (entity.height || 36);
      entity.vy = 0;
      entity.grounded = true;
      return island;
    }
  }
  return null;
}

function createLevelIslands(levelNumber) {
  if (levelNumber === 2) {
    return [
      new FloatingIsland({ x: 140, y: 420, width: 190, height: 68, phase: 0.2, tree: true }),
      new FloatingIsland({ x: 375, y: 360, width: 120, height: 52, phase: 1.1 }),
      new FloatingIsland({ x: 565, y: 320, width: 135, height: 56, phase: 2.0 }),
      new FloatingIsland({ x: 790, y: 365, width: 205, height: 74, phase: 2.8, tree: true, isDestination: true })
    ];
  }
  if (levelNumber === 3) {
    return [
      new FloatingIsland({ x: 125, y: 435, width: 165, height: 66, phase: 0.5 }),
      new FloatingIsland({ x: 330, y: 350, width: 110, height: 48, phase: 1.4 }),
      new FloatingIsland({ x: 500, y: 270, width: 115, height: 48, phase: 2.2 }),
      new FloatingIsland({ x: 675, y: 330, width: 120, height: 52, phase: 3.1 }),
      new FloatingIsland({ x: 845, y: 245, width: 155, height: 62, phase: 3.9, tree: true, isDestination: true })
    ];
  }
  // Level 1: Cloud Meadow
  return [
    new FloatingIsland({ x: 185, y: 420, width: 240, height: 78, phase: 0.0, tree: true }),
    new FloatingIsland({ x: 470, y: 370, width: 175, height: 64, phase: 1.3 }),
    new FloatingIsland({ x: 760, y: 335, width: 220, height: 74, phase: 2.4, tree: true, isDestination: true })
  ];
}

window.FloatingIsland = FloatingIsland;
window.resolvePlatformCollision = resolvePlatformCollision;
window.createLevelIslands = createLevelIslands;
