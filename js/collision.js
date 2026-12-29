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

function createLevelObstacles(levelNumber) {
  if (levelNumber === 2) {
    return [
      new SkyObstacle({ x: 300, y: 265, radius: 17, phase: 0.4 }),
      new SkyObstacle({ x: 645, y: 245, radius: 18, phase: 1.8 })
    ];
  }
  if (levelNumber === 3) {
    return [
      new SkyObstacle({ x: 255, y: 265, radius: 17, phase: 0.2 }),
      new SkyObstacle({ x: 585, y: 215, radius: 19, phase: 1.3 }),
      new SkyObstacle({ x: 760, y: 185, radius: 17, phase: 2.5 })
    ];
  }
  // Level 1: Cloud Meadow
  return [
    new SkyObstacle({ x: 530, y: 250, radius: 16, phase: 0.6 })
  ];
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
window.createLevelObstacles = createLevelObstacles;
window.checkObstacleCollision = checkObstacleCollision;
