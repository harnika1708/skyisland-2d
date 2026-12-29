class Player {
  constructor(x, y) {
    this.spawnX = x;
    this.spawnY = y;
    this.x = x;
    this.y = y;
    this.width = 30;
    this.height = 42;

    this.vx = 0;
    this.vy = 0;
    this.speed = 230;
    this.jumpForce = -390;
    this.flyLift = -125;
    this.gravity = 920;

    this.facing = 1; // 1 right, -1 left
    this.grounded = false;
    this.airCurrentActive = false;
    this.state = "idle"; // "idle" | "walk" | "fly"
    this.animTime = 0;
    this.blinkTimer = 2.6;
    this.standingIsland = null;
    this.lastIslandY = null;
  }

  reset(x = this.spawnX, y = this.spawnY) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.grounded = false;
    this.airCurrentActive = false;
    this.state = "idle";
    this.standingIsland = null;
    this.lastIslandY = null;
  }

  update(dt, engine, islands, worldWidth, worldHeight) {
    this.animTime += dt;
    this.blinkTimer -= dt;
    if (this.blinkTimer < -0.14) {
      this.blinkTimer = 2.4 + Math.random() * 1.8;
    }

    // Move along with bobbing island when grounded
    if (this.grounded && this.standingIsland) {
      if (this.lastIslandY !== null) {
        this.y += this.standingIsland.y - this.lastIslandY;
      }
      this.lastIslandY = this.standingIsland.y;
    } else {
      this.lastIslandY = null;
    }

    const moveLeft = engine.isKeyDown("ArrowLeft") || engine.isKeyDown("KeyA");
    const moveRight = engine.isKeyDown("ArrowRight") || engine.isKeyDown("KeyD");
    const jumpPressed = engine.isKeyDown("ArrowUp") || engine.isKeyDown("KeyW");
    const airCurrentPressed = engine.isKeyDown("Space");

    // Horizontal movement
    if (moveLeft && !moveRight) {
      this.vx = -this.speed;
      this.facing = -1;
    } else if (moveRight && !moveLeft) {
      this.vx = this.speed;
      this.facing = 1;
    } else {
      this.vx *= Math.pow(0.001, dt);
      if (Math.abs(this.vx) < 4) this.vx = 0;
    }

    // Jump on ArrowUp / W
    if (jumpPressed && this.grounded) {
      this.vy = this.jumpForce;
      this.grounded = false;
      this.standingIsland = null;
    }

    // Air-current activation on Space
    this.airCurrentActive = airCurrentPressed;
    if (airCurrentPressed) {
      if (this.grounded) {
        this.vy = this.jumpForce * 0.85;
        this.grounded = false;
        this.standingIsland = null;
      } else if (this.vy > -240) {
        this.vy += this.flyLift * dt * 12;
      }
    }

    // Gravity
    this.vy += this.gravity * dt;
    if (this.vy > 520) this.vy = 520;

    const prevBottom = this.y + this.height;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Horizontal screen boundaries
    const halfW = this.width * 0.5;
    if (this.x < halfW) {
      this.x = halfW;
      this.vx = 0;
    } else if (this.x > worldWidth - halfW) {
      this.x = worldWidth - halfW;
      this.vx = 0;
    }

    // Platform collision
    const landed = resolvePlatformCollision(this, islands, prevBottom);
    this.standingIsland = landed;
    if (landed) {
      this.lastIslandY = landed.y;
    }

    // Animation state
    if (!this.grounded) {
      this.state = "fly";
    } else if (Math.abs(this.vx) > 20) {
      this.state = "walk";
    } else {
      this.state = "idle";
    }

    // Respawn if player falls below canvas
    if (this.y > worldHeight + 80) {
      this.reset();
    }
  }

  render(ctx) {
    const cx = this.x;
    const cy = this.y + this.height * 0.5;

    ctx.save();
    ctx.translate(cx, cy);

    // Visual air-current swirl beneath player when Space is held
    if (this.airCurrentActive) {
      const pulse = 0.7 + 0.3 * Math.sin(this.animTime * 20);
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.75 * pulse).toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 22, 18 * pulse, 6, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(173, 232, 255, ${(0.8 * pulse).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 32, 12 * pulse, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.scale(this.facing, 1);

    const idleBob = this.state === "idle" ? Math.sin(this.animTime * 3.5) * 1.8 : 0;
    const walkBob = this.state === "walk" ? Math.abs(Math.sin(this.animTime * 11)) * -3.5 : 0;
    const flyTilt = this.state === "fly" ? Math.max(-0.2, Math.min(0.2, this.vy * 0.0005)) : 0;

    ctx.translate(0, idleBob + walkBob);
    ctx.rotate(flyTilt);

    // Cute wing behind body
    const wingFlap =
      this.state === "fly"
        ? Math.sin(this.animTime * 22) * 0.65
        : this.state === "walk"
          ? Math.sin(this.animTime * 10) * 0.12
          : Math.sin(this.animTime * 3) * 0.06;

    ctx.save();
    ctx.translate(-8, -2);
    ctx.rotate(-0.4 + wingFlap);
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#8ab4d6";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-9, 0, 11, 6, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Flowing scarf
    const scarfWave = Math.sin(this.animTime * (this.state === "idle" ? 4 : 12)) * 3;
    ctx.fillStyle = "#ff7b54";
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.quadraticCurveTo(-15, 4 + scarfWave, -22, 8 - scarfWave);
    ctx.lineTo(-19, 14 - scarfWave);
    ctx.quadraticCurveTo(-11, 10 + scarfWave, -2, 8);
    ctx.closePath();
    ctx.fill();

    // Legs / feet
    const stride =
      this.state === "walk" ? Math.sin(this.animTime * 11) * 6 : this.state === "fly" ? -3 : 0;

    ctx.fillStyle = "#4d3e3e";
    // Back leg
    ctx.beginPath();
    ctx.roundRect(-7 - stride * 0.6, 13, 8, 8, 4);
    ctx.fill();
    // Front leg
    ctx.beginPath();
    ctx.roundRect(1 + stride * 0.6, 13, 8, 8, 4);
    ctx.fill();

    // Body / sky tunic
    ctx.fillStyle = "#3a86ff";
    ctx.strokeStyle = "#1d4e89";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-11, 0, 22, 16, 8);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = "#ffe0c2";
    ctx.strokeStyle = "#c99570";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -9, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute hair puff / cap
    ctx.fillStyle = "#ff7b54";
    ctx.beginPath();
    ctx.arc(-1, -12, 13, Math.PI * 0.98, Math.PI * 2.02);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-4, -22, 5, 0, Math.PI * 2);
    ctx.fill();

    // Rosy cheek
    ctx.fillStyle = "rgba(255, 130, 150, 0.55)";
    ctx.beginPath();
    ctx.ellipse(6, -5, 3.2, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye (with blinking)
    const isBlinking = this.blinkTimer < 0;
    ctx.fillStyle = "#2b2d42";
    if (isBlinking) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#2b2d42";
      ctx.beginPath();
      ctx.moveTo(2, -9);
      ctx.lineTo(7, -9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(5, -9, 2.6, 0, Math.PI * 2);
      ctx.fill();
      // Eye shine
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(6, -10, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Little smile
    ctx.strokeStyle = "#7a4b3a";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(4, -5.5, 3, 0.15, Math.PI * 0.72);
    ctx.stroke();

    ctx.restore();
  }
}

window.Player = Player;
