const canvas = document.getElementById("game-canvas");

const menuScreen = document.getElementById("menu-screen");
const levelsScreen = document.getElementById("levels-screen");
const instructionsScreen = document.getElementById("instructions-screen");
const pauseScreen = document.getElementById("pause-screen");
const levelCompleteScreen = document.getElementById("level-complete-screen");
const completeTitle = document.getElementById("complete-title");
const completeSummary = document.getElementById("complete-summary");
const completeRequirement = document.getElementById("complete-requirement");
const gameOverScreen = document.getElementById("game-over-screen");
const gameOverReason = document.getElementById("gameover-reason");
const gameHud = document.getElementById("game-hud");
const hudLevelLabel = document.getElementById("hud-level-label");
const hudScoreLabel = document.getElementById("hud-score-label");
const hudHighScoreLabel = document.getElementById("hud-highscore-label");
const hudTimeLabel = document.getElementById("hud-time-label");
const hudProgressLabel = document.getElementById("hud-progress-label");
const energyBarFill = document.getElementById("energy-bar-fill");
const energyText = document.getElementById("energy-text");

const btnPlay = document.getElementById("btn-play");
const btnLevels = document.getElementById("btn-levels");
const btnInstructions = document.getElementById("btn-instructions");
const btnLevelsBack = document.getElementById("btn-levels-back");
const btnStartSelected = document.getElementById("btn-start-selected");
const btnInstructionsBack = document.getElementById("btn-instructions-back");
const btnResume = document.getElementById("btn-resume");
const btnRestart = document.getElementById("btn-restart");
const btnPauseMenu = document.getElementById("btn-pause-menu");
const btnNextLevel = document.getElementById("btn-next-level");
const btnReplayLevel = document.getElementById("btn-replay-level");
const btnCompleteMenu = document.getElementById("btn-complete-menu");
const btnGameOverRetry = document.getElementById("btn-gameover-retry");
const btnGameOverMenu = document.getElementById("btn-gameover-menu");
const btnHudMute = document.getElementById("btn-hud-mute");
const btnHudPause = document.getElementById("btn-hud-pause");
const btnHudRestart = document.getElementById("btn-hud-restart");
const btnHudMenu = document.getElementById("btn-hud-menu");
const levelCards = document.querySelectorAll(".level-card");

const LEVELS = {
  1: {
    name: "Training Island",
    skyTop: "#3399e6",
    skyMid: "#82d8ff",
    skyBot: "#eaf9ff",
    sunGlow: "rgba(255, 248, 196, 0.95)",
    distantRock: "rgba(118, 152, 184, 0.48)",
    distantGrass: "rgba(114, 196, 178, 0.58)"
  },
  2: {
    name: "Sky Island Escape",
    skyTop: "#4f7ec9",
    skyMid: "#99c0f5",
    skyBot: "#ffeede",
    sunGlow: "rgba(255, 232, 186, 0.95)",
    distantRock: "rgba(128, 146, 184, 0.5)",
    distantGrass: "rgba(130, 190, 188, 0.56)"
  },
  3: {
    name: "Sky Island Challenge",
    skyTop: "#3c2f6e",
    skyMid: "#8c5fa8",
    skyBot: "#ffb8a6",
    sunGlow: "rgba(255, 206, 178, 0.95)",
    distantRock: "rgba(92, 68, 128, 0.52)",
    distantGrass: "rgba(176, 128, 170, 0.55)"
  }
};

let currentState = "menu"; // "menu" | "levels" | "instructions" | "playing"
let selectedLevel = 1;
let unlockedLevel = Number(localStorage.getItem("skyIslandUnlockedLevel")) || 1;
const scoring = new ScoringSystem();
const audio = new AudioManager();
let landingPuffs = [];
let wasPlayerGrounded = false;
let levelTime = 0;
let levelTimeLimit = null; // null = untimed (Level 1), number = countdown seconds
let levelIslands = createLevelIslands(selectedLevel);
let levelAirCurrents = createLevelAirCurrents(selectedLevel);
let levelObstacles = createLevelObstacles(selectedLevel);
let energyOrbs = createEnergyOrbs(levelIslands);
const player = new Player(levelIslands[0].x, levelIslands[0].y - 80);

function createEnergyOrbs(islands) {
  // Place glowing recharge orbs above islands after the first one
  return islands.slice(1).map((isl, index) => ({
    x: isl.x,
    y: isl.baseY - 58,
    radius: 10,
    amount: 45,
    phase: index * 1.3,
    respawnTimer: 0
  }));
}

function updateEnergyMeter() {
  const pct = Math.round((player.energy / player.maxEnergy) * 100);
  energyBarFill.style.width = `${pct}%`;
  energyText.textContent = `${pct}%`;
  energyBarFill.classList.toggle("low", pct > 0 && pct <= 35);
  energyBarFill.classList.toggle("empty", pct === 0);
}

const environment = new SkyEnvironment(canvas.width, canvas.height);

function updateLevelCards() {
  levelCards.forEach((card) => {
    const levelNum = Number(card.dataset.level) || 1;
    const isUnlocked = levelNum <= unlockedLevel;
    card.classList.toggle("locked", !isUnlocked);
    card.classList.toggle("selected", isUnlocked && levelNum === selectedLevel);
    card.disabled = !isUnlocked;

    const statusEl = card.querySelector(".level-lock-state");
    if (statusEl) {
      statusEl.textContent = isUnlocked ? "Unlocked" : "Locked";
    }
  });
  btnStartSelected.textContent = `Start Level ${selectedLevel}`;
}

function formatTime(seconds) {
  const total = Math.floor(seconds);
  const mins = String(Math.floor(total / 60)).padStart(2, "0");
  const secs = String(total % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function updateStatsHud() {
  hudScoreLabel.textContent = `Score: ${scoring.score}`;
  hudHighScoreLabel.textContent = `Best: ${scoring.highScore}`;
  if (levelTimeLimit !== null) {
    const remaining = Math.max(0, levelTimeLimit - levelTime);
    hudTimeLabel.textContent = `Time: ${formatTime(remaining)}`;
  } else {
    hudTimeLabel.textContent = `Time: ${formatTime(levelTime)}`;
  }
}

function updateProgressHud() {
  const visitedCount = levelIslands.filter((island) => island.visited).length;
  hudProgressLabel.textContent = `Islands: ${visitedCount}/${levelIslands.length}`;
}

function spawnLandingPuffs(x, y) {
  for (let i = 0; i < 6; i++) {
    landingPuffs.push({
      x: x + (Math.random() - 0.5) * 20,
      y,
      vx: (Math.random() - 0.5) * 90,
      vy: -25 - Math.random() * 45,
      radius: 4 + Math.random() * 4,
      life: 0.35 + Math.random() * 0.2,
      maxLife: 0.55
    });
  }
}

function showGameOver(reason) {
  audio.stopMusic();
  audio.playGameOver();
  gameOverReason.textContent = `${reason} • Score: ${scoring.score} (Best: ${scoring.highScore})`;
  showScreen("gameover");
}

function showScreen(screen) {
  currentState = screen;
  menuScreen.classList.toggle("active", screen === "menu");
  levelsScreen.classList.toggle("active", screen === "levels");
  instructionsScreen.classList.toggle("active", screen === "instructions");
  pauseScreen.classList.toggle("active", screen === "paused");
  levelCompleteScreen.classList.toggle("active", screen === "complete");
  gameOverScreen.classList.toggle("active", screen === "gameover");
  gameHud.classList.toggle(
    "active",
    screen === "playing" || screen === "paused" || screen === "complete" || screen === "gameover"
  );
  if (btnHudPause) {
    btnHudPause.textContent = screen === "paused" ? "Resume" : "Pause";
  }
  if (screen === "menu" || screen === "paused" || screen === "gameover" || screen === "complete") {
    audio.stopMusic();
  } else if (screen === "playing") {
    audio.startMusic(selectedLevel);
  }
}

function startLevel(levelNumber) {
  selectedLevel = levelNumber;
  scoring.reset();
  levelTime = 0;
  // Level 1 is untimed; harder levels use countdown timers
  levelTimeLimit = levelNumber === 2 ? 60 : levelNumber === 3 ? 45 : null;
  levelIslands = createLevelIslands(levelNumber);
  levelAirCurrents = createLevelAirCurrents(levelNumber);
  levelObstacles = createLevelObstacles(levelNumber);
  energyOrbs = createEnergyOrbs(levelIslands);
  const firstIsland = levelIslands[0];
  player.spawnX = firstIsland.x;
  player.spawnY = firstIsland.y - 80;
  // Tighter energy balance for harder levels
  if (levelNumber === 2) {
    player.maxEnergy = 80;
    player.energyDrainRate = 46;
    player.groundRechargeRate = 12;
  } else if (levelNumber === 3) {
    player.maxEnergy = 75;
    player.energyDrainRate = 48;
    player.groundRechargeRate = 10;
  } else {
    player.maxEnergy = 100;
    player.energyDrainRate = 38;
    player.groundRechargeRate = 18;
  }
  player.reset();
  landingPuffs = [];
  wasPlayerGrounded = false;
  audio.startMusic(levelNumber);
  updateEnergyMeter();
  updateProgressHud();
  updateStatsHud();
  const levelInfo = LEVELS[levelNumber] || LEVELS[1];
  hudLevelLabel.textContent = `Level ${levelNumber}: ${levelInfo.name}`;
  showScreen("playing");
}

// Button handlers
btnPlay.addEventListener("click", () => startLevel(selectedLevel));
btnLevels.addEventListener("click", () => {
  updateLevelCards();
  showScreen("levels");
});
btnStartSelected.addEventListener("click", () => startLevel(selectedLevel));
btnInstructions.addEventListener("click", () => showScreen("instructions"));
btnLevelsBack.addEventListener("click", () => showScreen("menu"));
btnInstructionsBack.addEventListener("click", () => showScreen("menu"));
btnResume.addEventListener("click", () => showScreen("playing"));
btnRestart.addEventListener("click", () => startLevel(selectedLevel));
btnPauseMenu.addEventListener("click", () => showScreen("menu"));
btnNextLevel.addEventListener("click", () => {
  const next = selectedLevel < 3 ? selectedLevel + 1 : 1;
  startLevel(next);
});
btnReplayLevel.addEventListener("click", () => startLevel(selectedLevel));
btnCompleteMenu.addEventListener("click", () => showScreen("menu"));
btnGameOverRetry.addEventListener("click", () => startLevel(selectedLevel));
btnGameOverMenu.addEventListener("click", () => showScreen("menu"));
btnHudMute.textContent = audio.muted ? "Muted" : "Sound On";
btnHudMute.addEventListener("click", () => {
  const muted = audio.toggleMute();
  btnHudMute.textContent = muted ? "Muted" : "Sound On";
});
btnHudPause.addEventListener("click", () => {
  if (currentState === "playing") {
    showScreen("paused");
  } else if (currentState === "paused") {
    showScreen("playing");
  }
});
btnHudRestart.addEventListener("click", () => startLevel(selectedLevel));
btnHudMenu.addEventListener("click", () => showScreen("menu"));

levelCards.forEach((card) => {
  card.addEventListener("click", () => {
    const levelNum = Number(card.dataset.level) || 1;
    if (levelNum > unlockedLevel) return;
    selectedLevel = levelNum;
    updateLevelCards();
  });
});

window.addEventListener("keydown", (event) => {
  // Prevent page scroll for game keys while playing
  if (
    currentState === "playing" &&
    ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(event.code)
  ) {
    event.preventDefault();
  }

  if (event.key === "Escape") {
    if (currentState === "playing") {
      showScreen("paused");
    } else if (currentState === "paused") {
      showScreen("playing");
    } else if (currentState === "levels" || currentState === "instructions") {
      showScreen("menu");
    }
  } else if (
    (event.code === "KeyR" || event.key === "r" || event.key === "R") &&
    (currentState === "playing" || currentState === "paused")
  ) {
    startLevel(selectedLevel);
  }
});

function update(dt, engine) {
  environment.update(dt);
  if (currentState === "playing") {
    levelTime += dt;
    if (levelTimeLimit !== null && levelTime >= levelTimeLimit) {
      showGameOver("Time's up!");
      return;
    }
    for (const current of levelAirCurrents) {
      current.update(dt);
      current.applyForce(player, dt, player.airCurrentActive);
    }
    for (const island of levelIslands) {
      island.update(dt, engine.elapsedTime);
    }
    for (const obstacle of levelObstacles) {
      obstacle.update(engine.elapsedTime);
    }
    // Update & collect energy recharge orbs
    for (const orb of energyOrbs) {
      if (orb.respawnTimer > 0) {
        orb.respawnTimer = Math.max(0, orb.respawnTimer - dt);
        continue;
      }
      const dx = player.x - orb.x;
      const dy = player.y + player.height * 0.5 - orb.y;
      if (Math.hypot(dx, dy) < orb.radius + 20) {
        player.energy = Math.min(player.maxEnergy, player.energy + orb.amount);
        scoring.addOrbCollect();
        audio.playOrb();
        orb.respawnTimer = 4.5;
      }
    }
    player.update(dt, engine, levelIslands, canvas.width, canvas.height);
    resolveWorldBoundaries(player, canvas.width);

    // Landing cloud puff effect & sound
    if (player.grounded && !wasPlayerGrounded) {
      spawnLandingPuffs(player.x, player.y + player.height);
      audio.playLand();
    }
    wasPlayerGrounded = player.grounded;

    // Update landing puffs
    for (let i = landingPuffs.length - 1; i >= 0; i--) {
      const p = landingPuffs[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) landingPuffs.splice(i, 1);
    }

    // Island landing & progression tracking
    if (player.standingIsland) {
      if (!player.standingIsland.visited) {
        player.standingIsland.visited = true;
        scoring.addIslandVisit();
        updateProgressHud();
      }
      if (player.standingIsland.isDestination) {
        const bonus = scoring.addLevelComplete(
          player.energy / player.maxEnergy,
          levelTime
        );
        const minScoreForNext = selectedLevel === 1 ? 200 : 250;
        const canAdvance = selectedLevel < 3 && scoring.score >= minScoreForNext;
        if (canAdvance && unlockedLevel < selectedLevel + 1) {
          unlockedLevel = selectedLevel + 1;
          localStorage.setItem("skyIslandUnlockedLevel", String(unlockedLevel));
          updateLevelCards();
        }
        const visitedCount = levelIslands.filter((i) => i.visited).length;
        const levelInfo = LEVELS[selectedLevel] || LEVELS[1];
        const isFinalLevel = selectedLevel === 3;

        completeTitle.textContent = isFinalLevel ? "Game Won!" : "Level Complete!";
        completeSummary.textContent = `Cleared ${levelInfo.name} • Score: ${scoring.score} (Best: ${scoring.highScore}) • Wind Bonus: +${bonus.windEfficiencyBonus} • Time: ${formatTime(levelTime)} • Islands: ${visitedCount}/${levelIslands.length}`;

        if (isFinalLevel) {
          completeRequirement.textContent = "Congratulations! You conquered all Sky Islands!";
          btnNextLevel.textContent = "Play Again";
          btnNextLevel.disabled = false;
        } else if (canAdvance) {
          completeRequirement.textContent = "Next level unlocked!";
          btnNextLevel.textContent = "Next Level";
          btnNextLevel.disabled = false;
        } else {
          completeRequirement.textContent = `Score at least ${minScoreForNext} to unlock the next level.`;
          btnNextLevel.textContent = "Next Level (Locked)";
          btnNextLevel.disabled = true;
        }

        updateStatsHud();
        audio.stopMusic();
        audio.playWin();
        showScreen("complete");
      }
    }

    // Obstacle collision or falling detection
    if (checkObstacleCollision(player, levelObstacles)) {
      showGameOver("You hit an obstacle!");
    } else if (checkFallOut(player, canvas.height)) {
      showGameOver("You fell into the clouds!");
    }
    updateEnergyMeter();
    updateStatsHud();
  }
}

function drawTutorialHint(ctx, x, y, text) {
  ctx.save();
  ctx.font = "700 13px 'Trebuchet MS', system-ui, sans-serif";
  const paddingX = 12;
  const textW = ctx.measureText(text).width;
  const boxW = textW + paddingX * 2;
  const boxH = 26;

  ctx.fillStyle = "rgba(255, 255, 255, 0.86)";
  ctx.strokeStyle = "rgba(22, 78, 122, 0.25)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - boxW * 0.5, y - boxH * 0.5, boxW, boxH, 999);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#164e7a";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

function render(ctx, engine) {
  const { width, height } = canvas;
  const levelInfo = LEVELS[selectedLevel] || LEVELS[1];

  environment.render(ctx, levelInfo);

  if (currentState === "playing" || currentState === "paused" || currentState === "complete") {
    for (const current of levelAirCurrents) {
      current.render(ctx, player.airCurrentActive);
    }
    for (const island of levelIslands) {
      island.render(ctx, engine.elapsedTime);
    }
    for (const obstacle of levelObstacles) {
      obstacle.render(ctx);
    }

    // In-world tutorial hints for Level 1 (Training Island)
    if (selectedLevel === 1) {
      drawTutorialHint(ctx, 185, 312, "← → Move  •  ↑ Jump");
      drawTutorialHint(ctx, 342, 268, "Hold Space in wind");
      drawTutorialHint(ctx, 760, 232, "Reach the portal!");
    }
    // Render glowing energy recharge orbs
    for (const orb of energyOrbs) {
      if (orb.respawnTimer > 0) continue;
      const bob = Math.sin(engine.elapsedTime * 3 + orb.phase) * 5;
      const oy = orb.y + bob;
      const glow = ctx.createRadialGradient(orb.x, oy, 2, orb.x, oy, orb.radius * 2.2);
      glow.addColorStop(0, "rgba(180, 245, 255, 0.95)");
      glow.addColorStop(0.5, "rgba(0, 180, 216, 0.45)");
      glow.addColorStop(1, "rgba(0, 180, 216, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(orb.x, oy, orb.radius * 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#90e0ef";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(orb.x, oy, orb.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    player.render(ctx);

    // Render landing dust/cloud puffs
    for (const p of landingPuffs) {
      const alpha = Math.max(0, p.life / p.maxLife) * 0.75;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = "600 12px monospace";
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(16, 42, 67, 0.55)";
    ctx.fillText(`FPS: ${engine.fps}`, width - 16, height - 12);
  }
}

const engine = new GameEngine(canvas, {
  onUpdate: update,
  onRender: render
});

engine.init();
engine.start();
