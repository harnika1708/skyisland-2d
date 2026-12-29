function checkAABBCollision(a, b) {
  return (
    a.left < b.right &&
    a.right > b.left &&
    a.top < b.bottom &&
    a.bottom > b.top
  );
}

function getPlayerBounds(player) {
  const halfW = player.width * 0.5;
  return {
    left: player.x - halfW,
    right: player.x + halfW,
    top: player.y,
    bottom: player.y + player.height
  };
}

function resolveWorldBoundaries(player, worldWidth) {
  const halfW = player.width * 0.5;

  if (player.x < halfW) {
    player.x = halfW;
    player.vx = 0;
  } else if (player.x > worldWidth - halfW) {
    player.x = worldWidth - halfW;
    player.vx = 0;
  }

  // Ceiling boundary
  if (player.y < 12) {
    player.y = 12;
    if (player.vy < 0) {
      player.vy = 0;
    }
  }
}

function checkFallOut(player, worldHeight) {
  return player.y > worldHeight + 60;
}

class SkyObstacle {
  constructor({ x, y, radius = 18, bobAmp = 8, bobSpeed = 1.6, phase = 0 }) {
    this.baseX = x;
    this.baseY = y;
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.bobAmp = bobAmp;
    this.bobSpeed = bobSpeed;
    this.phase = phase;
  }

  getBounds() {
    const r = this.radius * 0.85;
    return {
      left: this.x - r,
      right: this.x + r,
      top: this.y - r,
      bottom: this.y + r
    };
  }

  update(time) {
    this.y = this.baseY + Math.sin(time * this.bobSpeed + this.phase) * this.bobAmp;
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Subtle warning glow
    ctx.fillStyle = "rgba(230, 57, 70, 0.18)";
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + 7, 0, Math.PI * 2);
    ctx.fill();

    // Spiky cartoon rock obstacle
    ctx.fillStyle = "#5c4d7d";
    ctx.strokeStyle = "#322947";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const spikes = 8;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? this.radius : this.radius * 0.68;
      const angle = (i / (spikes * 2)) * Math.PI * 2;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cute glowing core
    ctx.fillStyle = "#ff595e";
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.32, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

class MovingBlocker {
  constructor({ x, y, width = 52, height = 22, axis = "horizontal", range = 70, speed = 1.6, phase = 0 }) {
    this.baseX = x;
    this.baseY = y;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.axis = axis; // "horizontal" | "vertical"
    this.range = range;
    this.speed = speed;
    this.phase = phase;
  }

  getBounds() {
    const halfW = this.width * 0.5;
    const halfH = this.height * 0.5;
    return {
      left: this.x - halfW,
      right: this.x + halfW,
      top: this.y - halfH,
      bottom: this.y + halfH
    };
  }

  update(time) {
    const offset = Math.sin(time * this.speed + this.phase) * this.range;
    if (this.axis === "horizontal") {
      this.x = this.baseX + offset;
      this.y = this.baseY;
    } else {
      this.x = this.baseX;
      this.y = this.baseY + offset;
    }
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    const halfW = this.width * 0.5;
    const halfH = this.height * 0.5;

    // Subtle warning glow
    ctx.fillStyle = "rgba(255, 107, 107, 0.16)";
    ctx.beginPath();
    ctx.roundRect(-halfW - 5, -halfH - 5, this.width + 10, this.height + 10, 10);
    ctx.fill();

    // Main blocker body
    ctx.fillStyle = "#4a4e69";
    ctx.strokeStyle = "#22223b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-halfW, -halfH, this.width, this.height, 7);
    ctx.fill();
    ctx.stroke();

    // Warning stripe bar
    ctx.fillStyle = "#ff7b54";
    ctx.beginPath();
    ctx.roundRect(-halfW + 6, -3, this.width - 12, 6, 3);
    ctx.fill();

    // End indicator dots
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(-halfW + 9, 0, 2.5, 0, Math.PI * 2);
    ctx.arc(halfW - 9, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

function createLevelObstacles(levelNumber) {
  if (levelNumber === 2) {
    return [
      new SkyObstacle({ x: 300, y: 265, radius: 17, phase: 0.4 }),
      new MovingBlocker({ x: 472, y: 248, width: 54, height: 22, axis: "horizontal", range: 62, speed: 1.9, phase: 0.0 }),
      new MovingBlocker({ x: 645, y: 248, width: 22, height: 50, axis: "vertical", range: 48, speed: 1.8, phase: 1.2 })
    ];
  }
  if (levelNumber === 3) {
    return [
      new SkyObstacle({ x: 255, y: 265, radius: 17, phase: 0.2 }),
      new MovingBlocker({ x: 418, y: 220, width: 22, height: 54, axis: "vertical", range: 56, speed: 2.2, phase: 0.5 }),
      new MovingBlocker({ x: 590, y: 185, width: 58, height: 22, axis: "horizontal", range: 68, speed: 2.3, phase: 1.4 }),
      new MovingBlocker({ x: 755, y: 190, width: 22, height: 52, axis: "vertical", range: 48, speed: 2.1, phase: 2.5 })
    ];
  }
  // Level 1: Training Island (no obstacles or moving blockers)
  return [];
}

function checkObstacleCollision(player, obstacles) {
  const playerBounds = getPlayerBounds(player);
  for (const obstacle of obstacles) {
    if (checkAABBCollision(playerBounds, obstacle.getBounds())) {
      return obstacle;
    }
  }
  return null;
}

window.checkAABBCollision = checkAABBCollision;
window.getPlayerBounds = getPlayerBounds;
window.resolveWorldBoundaries = resolveWorldBoundaries;
window.checkFallOut = checkFallOut;
window.SkyObstacle = SkyObstacle;
window.MovingBlocker = MovingBlocker;
window.createLevelObstacles = createLevelObstacles;
window.checkObstacleCollision = checkObstacleCollision;
