const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

function drawScene() {
  const { width, height } = canvas;

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#4ea8de");
  sky.addColorStop(0.6, "#90dbf4");
  sky.addColorStop(1, "#e0f7ff");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Soft clouds
  drawCloud(180, 120, 1.0);
  drawCloud(760, 100, 1.2);
  drawCloud(500, 170, 0.8);

  // Floating sky island (rock base)
  ctx.fillStyle = "#8d6e63";
  ctx.beginPath();
  ctx.moveTo(290, 320);
  ctx.lineTo(670, 320);
  ctx.lineTo(590, 425);
  ctx.lineTo(480, 460);
  ctx.lineTo(370, 415);
  ctx.closePath();
  ctx.fill();

  // Rock shading
  ctx.fillStyle = "#6d4c41";
  ctx.beginPath();
  ctx.moveTo(480, 320);
  ctx.lineTo(670, 320);
  ctx.lineTo(590, 425);
  ctx.lineTo(480, 460);
  ctx.closePath();
  ctx.fill();

  // Grass top
  ctx.fillStyle = "#52b788";
  ctx.beginPath();
  ctx.roundRect(275, 298, 410, 34, 16);
  ctx.fill();

  ctx.fillStyle = "#74c69d";
  ctx.beginPath();
  ctx.roundRect(285, 298, 390, 14, 10);
  ctx.fill();

  // Title text on canvas
  ctx.fillStyle = "#102a43";
  ctx.font = "700 28px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Sky Island 2D", width / 2, 235);

  ctx.font = "500 16px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "#243b53";
  ctx.fillText("Project initialized and running in the browser", width / 2, 265);
}

function drawCloud(x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.arc(28, -10, 32, 0, Math.PI * 2);
  ctx.arc(62, 0, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

drawScene();
