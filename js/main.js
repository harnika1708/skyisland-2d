const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const menuScreen = document.getElementById("menu-screen");
const levelsScreen = document.getElementById("levels-screen");
const instructionsScreen = document.getElementById("instructions-screen");
const gameHud = document.getElementById("game-hud");
const hudLevelLabel = document.getElementById("hud-level-label");

const btnPlay = document.getElementById("btn-play");
const btnLevels = document.getElementById("btn-levels");
const btnInstructions = document.getElementById("btn-instructions");
const btnLevelsBack = document.getElementById("btn-levels-back");
const btnInstructionsBack = document.getElementById("btn-instructions-back");
const btnHudMenu = document.getElementById("btn-hud-menu");
const levelCards = document.querySelectorAll(".level-card");

const LEVELS = {
  1: { name: "Cloud Meadow", skyTop: "#3d9be0", skyMid: "#8ad7f7", skyBot: "#e6f8ff" },
  2: { name: "Wind Bridge", skyTop: "#4f86c6", skyMid: "#99c2f2", skyBot: "#e8f2ff" },
  3: { name: "Crystal Peak", skyTop: "#5c5fa8", skyMid: "#9da2e0", skyBot: "#ecebff" }
};

let currentState = "menu"; // "menu" | "levels" | "instructions" | "playing"
let selectedLevel = 1;
let time = 0;

const clouds = [
  { x: 140, y: 110, scale: 1.0, speed: 0.22 },
  { x: 480, y: 80, scale: 0.85, speed: 0.16 },
  { x: 780, y: 130, scale: 1.15, speed: 0.2 },
  { x: 260, y: 240, scale: 0.7, speed: 0.12 },
  { x: 860, y: 280, scale: 0.8, speed: 0.15 }
];

function showScreen(screen) {
  currentState = screen;
  menuScreen.classList.toggle("active", screen === "menu");
  levelsScreen.classList.toggle("active", screen === "levels");
  instructionsScreen.classList.toggle("active", screen === "instructions");
  gameHud.classList.toggle("active", screen === "playing");
}

function startLevel(levelNumber) {
  selectedLevel = levelNumber;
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
btnHudMenu.addEventListener("click", () => showScreen("menu"));

levelCards.forEach((card) => {
  card.addEventListener("click", () => {
    const levelNum = Number(card.dataset.level) || 1;
    startLevel(levelNum);
  });
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && currentState !== "menu") {
    showScreen("menu");
  }
});

// Drawing helpers
function drawCloud(x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "rgba(255, 255, 255, 0.86)";
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.arc(28, -12, 34, 0, Math.PI * 2);
  ctx.arc(64, 0, 24, 0, Math.PI * 2);
  ctx.arc(30, 6, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawIsland(x, y, width, height) {
  ctx.save();
  ctx.translate(x, y);

  // Rock body
  ctx.fillStyle = "#8d6e63";
  ctx.beginPath();
  ctx.moveTo(-width * 0.48, 0);
  ctx.lineTo(width * 0.48, 0);
  ctx.lineTo(width * 0.3, height * 0.65);
  ctx.lineTo(0, height);
  ctx.lineTo(-width * 0.32, height * 0.62);
  ctx.closePath();
  ctx.fill();

  // Rock shadow half
  ctx.fillStyle = "#6d4c41";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width * 0.48, 0);
  ctx.lineTo(width * 0.3, height * 0.65);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // Grass top
  ctx.fillStyle = "#52b788";
  ctx.beginPath();
  ctx.roundRect(-width * 0.52, -16, width * 1.04, 30, 14);
  ctx.fill();

  ctx.fillStyle = "#74c69d";
  ctx.beginPath();
  ctx.roundRect(-width * 0.48, -16, width * 0.96, 12, 8);
  ctx.fill();

  ctx.restore();
}

function update(dt) {
  time += dt;

  for (const cloud of clouds) {
    cloud.x += cloud.speed * 60 * dt;
    if (cloud.x > canvas.width + 100) {
      cloud.x = -120;
    }
  }
}

function render(ctx, engine) {
  const { width, height } = canvas;
  const levelInfo = LEVELS[selectedLevel] || LEVELS[1];

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, levelInfo.skyTop);
  sky.addColorStop(0.6, levelInfo.skyMid);
  sky.addColorStop(1, levelInfo.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Sun glow
  const sunGlow = ctx.createRadialGradient(800, 95, 16, 800, 95, 130);
  sunGlow.addColorStop(0, "rgba(255, 248, 200, 0.95)");
  sunGlow.addColorStop(0.4, "rgba(255, 238, 150, 0.45)");
  sunGlow.addColorStop(1, "rgba(255, 238, 150, 0)");
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(800, 95, 130, 0, Math.PI * 2);
  ctx.fill();

  // Clouds
  for (const cloud of clouds) {
    drawCloud(cloud.x, cloud.y, cloud.scale);
  }

  // Gently floating islands
  const bobMain = Math.sin(time * 1.5) * 6;
  const bobLeft = Math.sin(time * 1.8 + 1.4) * 8;
  const bobRight = Math.sin(time * 1.3 + 2.7) * 7;

  drawIsland(160, 390 + bobLeft, 170, 72);
  drawIsland(805, 365 + bobRight, 190, 80);
  drawIsland(480, 420 + bobMain, 380, 120);

  if (currentState === "playing") {
    ctx.fillStyle = "rgba(16, 42, 67, 0.8)";
    ctx.font = "700 22px 'Trebuchet MS', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`Playing ${levelInfo.name}`, width / 2, 230);

    ctx.font = "500 15px 'Trebuchet MS', system-ui, sans-serif";
    ctx.fillStyle = "rgba(36, 59, 83, 0.85)";
    ctx.fillText("Press Esc or click Main Menu to return", width / 2, 260);

    // Subtle FPS indicator when playing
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
