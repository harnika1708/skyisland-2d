const canvas = document.getElementById("game-canvas");

const menuScreen = document.getElementById("menu-screen");
const levelsScreen = document.getElementById("levels-screen");
const instructionsScreen = document.getElementById("instructions-screen");
const pauseScreen = document.getElementById("pause-screen");
const gameHud = document.getElementById("game-hud");
const hudLevelLabel = document.getElementById("hud-level-label");

const btnPlay = document.getElementById("btn-play");
const btnLevels = document.getElementById("btn-levels");
const btnInstructions = document.getElementById("btn-instructions");
const btnLevelsBack = document.getElementById("btn-levels-back");
const btnInstructionsBack = document.getElementById("btn-instructions-back");
const btnResume = document.getElementById("btn-resume");
const btnRestart = document.getElementById("btn-restart");
const btnPauseMenu = document.getElementById("btn-pause-menu");
const btnHudMenu = document.getElementById("btn-hud-menu");
const levelCards = document.querySelectorAll(".level-card");

const LEVELS = {
  1: {
    name: "Cloud Meadow",
    skyTop: "#3399e6",
    skyMid: "#82d8ff",
    skyBot: "#eaf9ff",
    sunGlow: "rgba(255, 248, 196, 0.95)",
    distantRock: "rgba(118, 152, 184, 0.48)",
    distantGrass: "rgba(114, 196, 178, 0.58)"
  },
  2: {
    name: "Wind Bridge",
    skyTop: "#4f7ec9",
    skyMid: "#99c0f5",
    skyBot: "#ffeede",
    sunGlow: "rgba(255, 232, 186, 0.95)",
    distantRock: "rgba(128, 146, 184, 0.5)",
    distantGrass: "rgba(130, 190, 188, 0.56)"
  },
  3: {
    name: "Crystal Peak",
    skyTop: "#5a5ca8",
    skyMid: "#a29fe0",
    skyBot: "#f5e9ff",
    sunGlow: "rgba(255, 236, 224, 0.95)",
    distantRock: "rgba(122, 118, 168, 0.52)",
    distantGrass: "rgba(136, 178, 212, 0.56)"
  }
};

let currentState = "menu"; // "menu" | "levels" | "instructions" | "playing"
let selectedLevel = 1;
let levelIslands = createLevelIslands(selectedLevel);
let levelAirCurrents = createLevelAirCurrents(selectedLevel);
const player = new Player(levelIslands[0].x, levelIslands[0].y - 80);

const environment = new SkyEnvironment(canvas.width, canvas.height);

function showScreen(screen) {
  currentState = screen;
  menuScreen.classList.toggle("active", screen === "menu");
  levelsScreen.classList.toggle("active", screen === "levels");
  instructionsScreen.classList.toggle("active", screen === "instructions");
  pauseScreen.classList.toggle("active", screen === "paused");
  gameHud.classList.toggle("active", screen === "playing" || screen === "paused");
}

function startLevel(levelNumber) {
  selectedLevel = levelNumber;
  levelIslands = createLevelIslands(levelNumber);
  levelAirCurrents = createLevelAirCurrents(levelNumber);
  const firstIsland = levelIslands[0];
  player.spawnX = firstIsland.x;
  player.spawnY = firstIsland.y - 80;
  player.reset();
  const levelInfo = LEVELS[levelNumber] || LEVELS[1];
  hudLevelLabel.textContent = `Level ${levelNumber}: ${levelInfo.name}`;
  showScreen("playing");
}

// Button handlers
btnPlay.addEventListener("click", () => startLevel(selectedLevel));
btnLevels.addEventListener("click", () => showScreen("levels"));
btnInstructions.addEventListener("click", () => showScreen("instructions"));
btnLevelsBack.addEventListener("click", () => showScreen("menu"));
btnInstructionsBack.addEventListener("click", () => showScreen("menu"));
btnResume.addEventListener("click", () => showScreen("playing"));
btnRestart.addEventListener("click", () => startLevel(selectedLevel));
btnPauseMenu.addEventListener("click", () => showScreen("menu"));
btnHudMenu.addEventListener("click", () => showScreen("menu"));

levelCards.forEach((card) => {
  card.addEventListener("click", () => {
    const levelNum = Number(card.dataset.level) || 1;
    startLevel(levelNum);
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
    for (const current of levelAirCurrents) {
      current.update(dt);
      current.applyForce(player, dt, player.airCurrentActive);
    }
    for (const island of levelIslands) {
      island.update(dt, engine.elapsedTime);
    }
    player.update(dt, engine, levelIslands, canvas.width, canvas.height);
  }
}

function render(ctx, engine) {
  const { width, height } = canvas;
  const levelInfo = LEVELS[selectedLevel] || LEVELS[1];

  environment.render(ctx, levelInfo);

  if (currentState === "playing" || currentState === "paused") {
    for (const current of levelAirCurrents) {
      current.render(ctx, player.airCurrentActive);
    }
    for (const island of levelIslands) {
      island.render(ctx, engine.elapsedTime);
    }
    player.render(ctx);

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
