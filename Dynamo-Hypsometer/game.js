const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 600;

canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

function drawBackdrop() {
  // Deep navy and charcoal turbine-pit gradient
  const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  bg.addColorStop(0, "#121c29");
  bg.addColorStop(0.55, "#0d1520");
  bg.addColorStop(1, "#080c12");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Subtle radial dynamo glow behind the turbine casing
  const glow = ctx.createRadialGradient(
    CANVAS_WIDTH / 2,
    CANVAS_HEIGHT * 0.48,
    30,
    CANVAS_WIDTH / 2,
    CANVAS_HEIGHT * 0.48,
    340
  );
  glow.addColorStop(0, "rgba(48, 152, 255, 0.22)");
  glow.addColorStop(0.45, "rgba(30, 102, 185, 0.08)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

function drawIndustrialDetails() {
  // Subtle structural grid
  ctx.strokeStyle = "rgba(110, 155, 200, 0.05)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= CANVAS_WIDTH; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, CANVAS_HEIGHT);
    ctx.stroke();
  }
  for (let y = 0; y <= CANVAS_HEIGHT; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }

  // Left and right turbine-pit concrete/steel pillars
  ctx.fillStyle = "#111924";
  ctx.fillRect(0, 0, 68, CANVAS_HEIGHT);
  ctx.fillRect(CANVAS_WIDTH - 68, 0, 68, CANVAS_HEIGHT);

  ctx.strokeStyle = "#2b3b4f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(68, 0);
  ctx.lineTo(68, CANVAS_HEIGHT);
  ctx.moveTo(CANVAS_WIDTH - 68, 0);
  ctx.lineTo(CANVAS_WIDTH - 68, CANVAS_HEIGHT);
  ctx.stroke();

  // Horizontal steel beams / rivets along pillars
  ctx.fillStyle = "#3b4f66";
  for (let y = 40; y < CANVAS_HEIGHT; y += 80) {
    ctx.fillRect(10, y, 48, 3);
    ctx.fillRect(CANVAS_WIDTH - 58, y, 48, 3);
  }

  // Subtle recessed turbine casing rings in the center
  const cx = CANVAS_WIDTH / 2;
  const cy = CANVAS_HEIGHT * 0.5;
  const ringRadii = [210, 165, 118];

  ringRadii.forEach((radius, index) => {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle =
      index === 1
        ? "rgba(70, 175, 255, 0.2)"
        : "rgba(95, 125, 155, 0.14)";
    ctx.lineWidth = index === 0 ? 4 : 2;
    ctx.stroke();
  });

  // Top and bottom industrial catwalk bands
  ctx.fillStyle = "rgba(20, 30, 44, 0.85)";
  ctx.fillRect(68, 0, CANVAS_WIDTH - 136, 42);
  ctx.fillRect(68, CANVAS_HEIGHT - 36, CANVAS_WIDTH - 136, 36);

  ctx.strokeStyle = "rgba(70, 165, 255, 0.28)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(68, 42);
  ctx.lineTo(CANVAS_WIDTH - 68, 42);
  ctx.moveTo(68, CANVAS_HEIGHT - 36);
  ctx.lineTo(CANVAS_WIDTH - 68, CANVAS_HEIGHT - 36);
  ctx.stroke();
}

function drawFrameAndLabel() {
  // Subtle inner metallic border
  ctx.strokeStyle = "#3d536b";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, CANVAS_WIDTH - 2, CANVAS_HEIGHT - 2);

  // Small title label
  ctx.save();
  ctx.font = '600 13px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillStyle = "rgba(180, 218, 255, 0.85)";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText("DYNAMO HYPSOMETER", 86, 21);
  ctx.restore();
}

function render() {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawBackdrop();
  drawIndustrialDetails();
  drawFrameAndLabel();
}

function handleResize() {
  if (canvas.width !== CANVAS_WIDTH || canvas.height !== CANVAS_HEIGHT) {
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
  }
  render();
}

window.addEventListener("resize", handleResize);
render();
