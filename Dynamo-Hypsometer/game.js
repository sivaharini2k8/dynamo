const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const titleScreen = document.getElementById("titleScreen");
const instructionsScreen = document.getElementById("instructionsScreen");
const levelIntroScreen = document.getElementById("levelIntroScreen");
const levelSelectScreen = document.getElementById("levelSelectScreen");
const level2IntroScreen = document.getElementById("level2IntroScreen");
const level2CompleteScreen = document.getElementById("level2CompleteScreen");
const levelCompleteScreen = document.getElementById("levelCompleteScreen");
const level2ScoreText = document.getElementById("level2ScoreText");
const level2ContinueBtn = document.getElementById("level2ContinueBtn");
const level2RestartBtn = document.getElementById("level2RestartBtn");
const level2MenuBtn = document.getElementById("level2MenuBtn");
const musicToggleBtn = document.getElementById("musicToggleBtn");
const sfxToggleBtn = document.getElementById("sfxToggleBtn");
const pauseScreen = document.getElementById("pauseScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const gameOverReason = document.getElementById("gameOverReason");
const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");
const pauseRestartBtn = document.getElementById("pauseRestartBtn");
const pauseLevelSelectBtn = document.getElementById("pauseLevelSelectBtn");
const pauseMenuBtn = document.getElementById("pauseMenuBtn");
const gameOverRestartBtn = document.getElementById("gameOverRestartBtn");
const gameOverLevelSelectBtn = document.getElementById("gameOverLevelSelectBtn");
const volumeSlider = document.getElementById("volumeSlider");
const startBtn = document.getElementById("startBtn");
const levelSelectBtn = document.getElementById("levelSelectBtn");
const instructionsBtn = document.getElementById("instructionsBtn");
const backBtn = document.getElementById("backBtn");
const playLevelBtn = document.getElementById("playLevelBtn");
const levelBackBtn = document.getElementById("levelBackBtn");
const levelSelectBackBtn = document.getElementById("levelSelectBackBtn");
const selectLevel1Btn = document.getElementById("selectLevel1Btn");
const selectLevel2Btn = document.getElementById("selectLevel2Btn");
const level1Card = document.getElementById("level1Card");
const level2Card = document.getElementById("level2Card");
const level1StatusBadge = document.getElementById("level1StatusBadge");
const level2StatusBadge = document.getElementById("level2StatusBadge");
const progressSummary = document.getElementById("progressSummary");
const level2BackBtn = document.getElementById("level2BackBtn");
const playLevel2Btn = document.getElementById("playLevel2Btn");
const continueBtn = document.getElementById("continueBtn");
const replayLevelBtn = document.getElementById("replayLevelBtn");
const mainMenuBtn = document.getElementById("mainMenuBtn");
const completedElevationText = document.getElementById("completedElevationText");

const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 600;
const WATER_LEVEL = 472;

canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const GAME_STATE = {
  TITLE: "title",
  INSTRUCTIONS: "instructions",
  LEVEL_SELECT: "level_select",
  LEVEL_INTRO: "level_intro",
  LEVEL_2_INTRO: "level_2_intro",
  LEVEL_2_COMPLETE: "level_2_complete",
  PAUSED: "paused",
  GAME_OVER: "game_over",
  STARTED: "started",
  LEVEL_COMPLETE: "level_complete",
};

let currentState = GAME_STATE.TITLE;
let selectedMenuIndex = 0;
const titleButtons = [startBtn, levelSelectBtn, instructionsBtn];
let animationFrameId = null;

// Phase 7 input & movement state
const BLOCK_SPEED = 5.0;
let selectedBlockType = "positive";
let switchFlashTimer = 0;
const keysPressed = new Set();
let isDragging = false;
let dragOffsetX = 0;
let dragOffsetY = 0;

// Phase 8 collision state & solid obstacles
let collisionDetected = false;
let blockToBlockTouching = false;
let collisionFlashTimer = 0;

// Phase 9 polarity matching & energy bridge state
const BRIDGE_MAX_DISTANCE = 280;
let matchDetected = false;
let bridgeActive = false;
let bridgeActivationProgress = 0;
let bridgeFlashTimer = 0;
let bridgeDistance = 0;

const bridgeParticles = Array.from({ length: 12 }, (_, i) => ({
  t: i / 12,
  speed: 0.008 + (i % 3) * 0.004,
  offset: (i % 2 === 0 ? 1 : -1) * (4 + (i % 4) * 3),
  size: 1.6 + (i % 3) * 0.8,
  direction: i % 2 === 0 ? 1 : -1,
}));

// Active level tracker (1 = Turbine Training, 2 = Split-Lane Challenge)
let activeLevel = 1;

// Phase 13 Level 2 split-lane targets & elevation tracking
const LEFT_LANE_TARGET = {
  x: 196,
  y: 126,
  width: 100,
  height: 36,
  targetMeters: 12.0,
};

const RIGHT_LANE_TARGET = {
  x: 604,
  y: 126,
  width: 100,
  height: 36,
  targetMeters: 14.0,
};

let leftLaneElevation = 0;
let rightLaneElevation = 0;

// Phase 14 Level 2 dual-lane independent polarity blocks & bridge states
const LANE_BRIDGE_MAX_DISTANCE = 300;
const LEFT_LANE_MIN_X = 84;
const LEFT_LANE_MAX_X = CANVAS_WIDTH / 2 - 6;
const RIGHT_LANE_MIN_X = CANVAS_WIDTH / 2 + 6;
const RIGHT_LANE_MAX_X = CANVAS_WIDTH - 84;

const level2Blocks = [
  {
    id: "L+",
    lane: "left",
    polarity: "+",
    type: "positive",
    x: 112,
    y: 300,
    size: 56,
    floatAmplitude: 5,
    floatSpeed: 0.0022,
    floatPhase: 0,
    primaryColor: "#38c8ff",
    glowColor: "rgba(56, 200, 255, 0.7)",
    fillTop: "#1c4a73",
    fillBottom: "#0e243b",
    borderColor: "#78e0ff",
    symbolColor: "#e6faff",
  },
  {
    id: "L-",
    lane: "left",
    polarity: "\u2212",
    type: "negative",
    x: 342,
    y: 300,
    size: 56,
    floatAmplitude: 5,
    floatSpeed: 0.0022,
    floatPhase: Math.PI * 0.5,
    primaryColor: "#ff6d3a",
    glowColor: "rgba(255, 105, 52, 0.7)",
    fillTop: "#6b2919",
    fillBottom: "#38140d",
    borderColor: "#ff9e73",
    symbolColor: "#fff1e8",
  },
  {
    id: "R+",
    lane: "right",
    polarity: "+",
    type: "positive",
    x: 502,
    y: 300,
    size: 56,
    floatAmplitude: 5,
    floatSpeed: 0.0022,
    floatPhase: Math.PI,
    primaryColor: "#38c8ff",
    glowColor: "rgba(56, 200, 255, 0.7)",
    fillTop: "#1c4a73",
    fillBottom: "#0e243b",
    borderColor: "#78e0ff",
    symbolColor: "#e6faff",
  },
  {
    id: "R-",
    lane: "right",
    polarity: "\u2212",
    type: "negative",
    x: 732,
    y: 300,
    size: 56,
    floatAmplitude: 5,
    floatSpeed: 0.0022,
    floatPhase: Math.PI * 1.5,
    primaryColor: "#ff6d3a",
    glowColor: "rgba(255, 105, 52, 0.7)",
    fillTop: "#6b2919",
    fillBottom: "#38140d",
    borderColor: "#ff9e73",
    symbolColor: "#fff1e8",
  },
];

let selectedLevel2BlockIndex = 0;
let leftBridgeActive = false;
let rightBridgeActive = false;
let leftBridgeProgress = 0;
let rightBridgeProgress = 0;
let leftBridgeFlash = 0;
let rightBridgeFlash = 0;

// Phase 15 Level 2 backspin, timing & completion state
let level2Complete = false;
let level2ElapsedFrames = 0;
let level2TimerActive = false;
let level2FinalScore = 0;
let backspinCycleTimer = 0;
let backspinState = "normal"; // "normal" | "warning" | "active"
const BACKSPIN_NORMAL_FRAMES = 360;  // 6s at 60fps
const BACKSPIN_WARNING_FRAMES = 120; // 2s warning
const BACKSPIN_ACTIVE_FRAMES = 120;  // 2s controlled backspin

// Phase 17 Web Audio API engine & preferences
const AUDIO_STORAGE_KEY = "dynamoHypsometerAudio";
const audioPrefs = {
  musicEnabled: true,
  sfxEnabled: true,
  volume: 0.5,
};
try {
  const savedAudio = window.localStorage.getItem(AUDIO_STORAGE_KEY);
  if (savedAudio) {
    const parsed = JSON.parse(savedAudio);
    if (typeof parsed.musicEnabled === "boolean") audioPrefs.musicEnabled = parsed.musicEnabled;
    if (typeof parsed.sfxEnabled === "boolean") audioPrefs.sfxEnabled = parsed.sfxEnabled;
    if (typeof parsed.volume === "number") audioPrefs.volume = Math.max(0, Math.min(1, parsed.volume));
  }
} catch (err) {
  // Ignore storage errors
}

let audioCtx = null;
let musicGainNode = null;
let musicOscA = null;
let musicOscB = null;
let musicStarted = false;

function saveAudioPrefs() {
  try {
    window.localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(audioPrefs));
  } catch (err) {
    // Ignore storage errors
  }
}

function updateAudioUI() {
  if (musicToggleBtn) {
    musicToggleBtn.textContent = audioPrefs.musicEnabled ? "MUSIC: ON" : "MUSIC: OFF";
    musicToggleBtn.classList.toggle("is-off", !audioPrefs.musicEnabled);
  }
  if (sfxToggleBtn) {
    sfxToggleBtn.textContent = audioPrefs.sfxEnabled ? "SFX: ON" : "SFX: OFF";
    sfxToggleBtn.classList.toggle("is-off", !audioPrefs.sfxEnabled);
  }
  if (volumeSlider) {
    volumeSlider.value = String(Math.round(audioPrefs.volume * 100));
  }
}

function ensureAudioContext() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  if (!musicStarted && audioCtx) {
    musicGainNode = audioCtx.createGain();
    musicGainNode.gain.value = audioPrefs.musicEnabled ? audioPrefs.volume * 0.08 : 0;
    musicGainNode.connect(audioCtx.destination);

    musicOscA = audioCtx.createOscillator();
    musicOscA.type = "sine";
    musicOscA.frequency.value = 110; // Calm low A2 drone

    musicOscB = audioCtx.createOscillator();
    musicOscB.type = "triangle";
    musicOscB.frequency.value = 164.81; // Soft E3 fifth

    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 280;

    musicOscA.connect(filter);
    musicOscB.connect(filter);
    filter.connect(musicGainNode);
    musicOscA.start();
    musicOscB.start();
    musicStarted = true;
  }
  if (musicGainNode && audioCtx) {
    musicGainNode.gain.setTargetAtTime(
      audioPrefs.musicEnabled ? audioPrefs.volume * 0.08 : 0,
      audioCtx.currentTime,
      0.15
    );
  }
  return audioCtx;
}

function playSfx(type) {
  if (!audioPrefs.sfxEnabled || audioPrefs.volume <= 0) return;
  const ctxAudio = ensureAudioContext();
  if (!ctxAudio) return;

  const now = ctxAudio.currentTime;
  const osc = ctxAudio.createOscillator();
  const gain = ctxAudio.createGain();
  osc.connect(gain);
  gain.connect(ctxAudio.destination);

  const vol = audioPrefs.volume * 0.14;
  if (type === "click") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.06);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.start(now);
    osc.stop(now + 0.08);
  } else if (type === "select") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.08);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === "bridgeOn") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(330, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.22);
    gain.gain.setValueAtTime(vol * 1.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.start(now);
    osc.stop(now + 0.3);
  } else if (type === "bridgeOff") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.18);
    gain.gain.setValueAtTime(vol * 0.9, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.start(now);
    osc.stop(now + 0.24);
  } else if (type === "warning") {
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.setValueAtTime(200, now + 0.12);
    gain.gain.setValueAtTime(vol * 0.65, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.start(now);
    osc.stop(now + 0.28);
  } else if (type === "complete") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(392, now);
    osc.frequency.setValueAtTime(523.25, now + 0.12);
    osc.frequency.setValueAtTime(659.25, now + 0.24);
    gain.gain.setValueAtTime(vol * 1.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.start(now);
    osc.stop(now + 0.48);
  }
}

if (musicToggleBtn) {
  musicToggleBtn.addEventListener("click", () => {
    audioPrefs.musicEnabled = !audioPrefs.musicEnabled;
    ensureAudioContext();
    saveAudioPrefs();
    updateAudioUI();
  });
}

if (sfxToggleBtn) {
  sfxToggleBtn.addEventListener("click", () => {
    audioPrefs.sfxEnabled = !audioPrefs.sfxEnabled;
    saveAudioPrefs();
    updateAudioUI();
    if (audioPrefs.sfxEnabled) playSfx("click");
  });
}

if (volumeSlider) {
  volumeSlider.addEventListener("input", () => {
    audioPrefs.volume = Number(volumeSlider.value) / 100;
    ensureAudioContext();
    saveAudioPrefs();
  });
}

updateAudioUI();

// Floating water droplet particles along the water channel surface
const waterDroplets = Array.from({ length: 14 }, (_, i) => ({
  x: 110 + ((i * 51) % (CANVAS_WIDTH - 220)),
  y: WATER_LEVEL - 4 - (i % 4) * 6,
  vy: 0.22 + (i % 3) * 0.12,
  life: (i % 10) / 10,
  size: 1.4 + (i % 2) * 0.9,
}));

// Phase 16 flywheel rotation physics, torque & spark effects
let flywheelAngle = 0;
let flywheelAngularVelocity = 0.016;
let torqueIntensity = 0.25; // 0..1 normalized
const torqueSparks = Array.from({ length: 10 }, (_, i) => ({
  angle: (i * Math.PI * 2) / 10,
  radius: 106,
  life: 0,
  speed: 1.5 + (i % 3) * 0.8,
  color: i % 2 === 0 ? "#ffe07d" : "#ff8b4d",
}));

// Phase 18 live score & timer tracking
let level1ElapsedFrames = 0;
let level1Score = 0;
let level1MatchAwarded = false;
let level1BridgeAwarded = false;
let level2Score = 0;
let level2LeftBridgeAwarded = false;
let level2RightBridgeAwarded = false;

function formatTimeMMSS(frames) {
  const totalSeconds = Math.floor(frames / 60);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

// Phase 10 & 11 progress persistence
const PROGRESS_STORAGE_KEY = "dynamoHypsometerProgress";
const LEVEL2_UNLOCK_KEY = "dynamoHypsometerLevel2Unlocked";

function loadProgress() {
  const defaults = {
    level1Completed: false,
    level2Unlocked: false,
    level2Completed: false,
    bestElevation: 0,
    bestScoreLevel1: 0,
    bestScoreLevel2: 0,
    totalCompletedLevels: 0,
  };
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        level1Completed: Boolean(parsed.level1Completed),
        level2Unlocked: Boolean(parsed.level2Unlocked),
        level2Completed: Boolean(parsed.level2Completed),
        bestElevation: Number(parsed.bestElevation) || 0,
        bestScoreLevel1: Number(parsed.bestScoreLevel1) || 0,
        bestScoreLevel2: Number(parsed.bestScoreLevel2) || 0,
        totalCompletedLevels: Number(parsed.totalCompletedLevels) || 0,
      };
    }
    // Preserve prior Phase 10 unlock flag if present
    if (window.localStorage.getItem(LEVEL2_UNLOCK_KEY) === "true") {
      return {
        level1Completed: true,
        level2Unlocked: true,
        level2Completed: false,
        bestElevation: 12.0,
        totalCompletedLevels: 1,
      };
    }
  } catch (err) {
    return defaults;
  }
  return defaults;
}

const gameProgress = loadProgress();
let level2Unlocked = gameProgress.level2Unlocked;

function saveProgress() {
  gameProgress.totalCompletedLevels =
    (gameProgress.level1Completed ? 1 : 0) +
    (gameProgress.level2Completed ? 1 : 0);
  level2Unlocked = gameProgress.level2Unlocked;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(gameProgress));
    window.localStorage.setItem(LEVEL2_UNLOCK_KEY, String(gameProgress.level2Unlocked));
  } catch (err) {
    // Ignore storage errors in restricted contexts
  }
}

function updateLevelSelectUI() {
  if (!progressSummary) return;
  progressSummary.textContent = `Completed: ${gameProgress.totalCompletedLevels} / 2 \u2022 Best Elevation: ${gameProgress.bestElevation.toFixed(1)} m`;

  // Level 1 card
  level1Card.classList.remove("completed", "unlocked", "locked");
  level1StatusBadge.classList.remove("status-completed", "status-unlocked", "status-locked");
  if (gameProgress.level1Completed) {
    level1Card.classList.add("completed");
    level1StatusBadge.classList.add("status-completed");
    level1StatusBadge.textContent = "COMPLETED";
    selectLevel1Btn.textContent = "REPLAY";
  } else {
    level1Card.classList.add("unlocked");
    level1StatusBadge.classList.add("status-unlocked");
    level1StatusBadge.textContent = "UNLOCKED";
    selectLevel1Btn.textContent = "PLAY";
  }

  // Level 2 card
  level2Card.classList.remove("completed", "unlocked", "locked");
  level2StatusBadge.classList.remove("status-completed", "status-unlocked", "status-locked");
  if (gameProgress.level2Completed) {
    level2Card.classList.add("completed");
    level2StatusBadge.classList.add("status-completed");
    level2StatusBadge.textContent = "COMPLETED";
    selectLevel2Btn.disabled = false;
    selectLevel2Btn.textContent = "REPLAY";
    selectLevel2Btn.classList.remove("secondary-btn");
    selectLevel2Btn.classList.add("primary-btn");
  } else if (gameProgress.level2Unlocked) {
    level2Card.classList.add("unlocked");
    level2StatusBadge.classList.add("status-unlocked");
    level2StatusBadge.textContent = "UNLOCKED";
    selectLevel2Btn.disabled = false;
    selectLevel2Btn.textContent = "ENTER LEVEL";
    selectLevel2Btn.classList.remove("secondary-btn");
    selectLevel2Btn.classList.add("primary-btn");
  } else {
    level2Card.classList.add("locked");
    level2StatusBadge.classList.add("status-locked");
    level2StatusBadge.textContent = "LOCKED";
    selectLevel2Btn.disabled = true;
    selectLevel2Btn.textContent = "LOCKED";
    selectLevel2Btn.classList.remove("primary-btn");
    selectLevel2Btn.classList.add("secondary-btn");
  }
}
let hasSelectedPositive = false;
let hasSelectedNegative = false;
let hasMovedPositive = false;
let hasMovedNegative = false;
let elevationProgress = 0; // 0 to 1
let elevationMeters = 0;
let levelCompleteTimer = 0;
let level1Complete = false;

const celebrationParticles = Array.from({ length: 32 }, (_, i) => ({
  x: 160 + ((i * 53) % (CANVAS_WIDTH - 320)),
  y: 120 + ((i * 41) % 340),
  vx: Math.cos(i * 1.1) * (0.8 + (i % 3) * 0.4),
  vy: -0.6 - (i % 4) * 0.35,
  radius: 2 + (i % 3) * 1.1,
  color: i % 3 === 0 ? "#6effc4" : i % 3 === 1 ? "#62e2ff" : "#ffb066",
}));

const START_PLATFORM_Y = 378;
const ELEVATION_TARGET = {
  x: CANVAS_WIDTH / 2 - 46,
  y: 112,
  width: 92,
  height: 36,
  targetMeters: 12.0,
};

const TUTORIAL_STEPS = [
  "Step 1: Select the positive block.",
  "Step 2: Select the negative block.",
  "Step 3: Position both blocks.",
  "Step 4: Activate the energy bridge.",
  "Step 5: Reach the elevation target.",
];

const solidPlatforms = [
  { x: 82, y: 224, width: 152, height: 16, kind: "platform" },
  { x: CANVAS_WIDTH - 234, y: 224, width: 152, height: 16, kind: "platform" },
  { x: 82, y: 378, width: 186, height: 16, kind: "platform" },
  { x: CANVAS_WIDTH - 268, y: 378, width: 186, height: 16, kind: "platform" },
];

const turbineObstacle = {
  x: CANVAS_WIDTH / 2 - 96,
  y: 278 - 96,
  width: 192,
  height: 192,
  kind: "turbine",
};

const solidObstacles = [...solidPlatforms, turbineObstacle];

// Ambient glowing particles floating inside the turbine chamber
const particles = Array.from({ length: 28 }, (_, i) => ({
  x: 95 + ((i * 73) % (CANVAS_WIDTH - 190)),
  y: 70 + ((i * 59) % (WATER_LEVEL - 80)),
  radius: 1.2 + (i % 3) * 0.9,
  speedY: 0.14 + (i % 4) * 0.06,
  driftPhase: i * 0.85,
  alpha: 0.25 + (i % 5) * 0.12,
}));

// Energy particles orbiting the flywheel-coil assembly
const assemblyParticles = Array.from({ length: 14 }, (_, i) => ({
  angle: (i * Math.PI * 2) / 14,
  radius: 142 + (i % 3) * 14,
  speed: (i % 2 === 0 ? 1 : -1) * (0.00055 + (i % 4) * 0.00018),
  size: 1.6 + (i % 3) * 0.7,
  isOrange: i % 2 === 1,
}));

// Polarity block definitions (Phase 6 visual showcase)
const positiveBlock = {
  polarity: "+",
  type: "positive",
  x: 148,
  y: 296,
  size: 64,
  floatAmplitude: 6,
  floatSpeed: 0.0022,
  floatPhase: 0,
  primaryColor: "#38c8ff",
  glowColor: "rgba(56, 200, 255, 0.7)",
  fillTop: "#1c4a73",
  fillBottom: "#0e243b",
  borderColor: "#78e0ff",
  symbolColor: "#e6faff",
};

const negativeBlock = {
  polarity: "\u2212",
  type: "negative",
  x: 688,
  y: 296,
  size: 64,
  floatAmplitude: 6,
  floatSpeed: 0.0022,
  floatPhase: Math.PI,
  primaryColor: "#ff6d3a",
  glowColor: "rgba(255, 105, 52, 0.7)",
  fillTop: "#6b2919",
  fillBottom: "#38140d",
  borderColor: "#ff9e73",
  symbolColor: "#fff1e8",
};

function updateMenuSelection() {
  titleButtons.forEach((btn, idx) => {
    btn.classList.toggle(
      "is-selected",
      currentState === GAME_STATE.TITLE && idx === selectedMenuIndex
    );
  });
  backBtn.classList.toggle(
    "is-selected",
    currentState === GAME_STATE.INSTRUCTIONS
  );
}

function resetLevel1() {
  activeLevel = 1;
  positiveBlock.x = 148;
  positiveBlock.y = 296;
  negativeBlock.x = 688;
  negativeBlock.y = 296;

  selectedBlockType = "positive";
  hasSelectedPositive = false;
  hasSelectedNegative = false;
  hasMovedPositive = false;
  hasMovedNegative = false;
  matchDetected = false;
  bridgeActive = false;
  bridgeActivationProgress = 0;
  bridgeFlashTimer = 0;
  collisionDetected = false;
  blockToBlockTouching = false;
  collisionFlashTimer = 0;
  elevationProgress = 0;
  elevationMeters = 0;
  levelCompleteTimer = 0;
  level1Complete = false;
  level1ElapsedFrames = 0;
  level1Score = 0;
  level1MatchAwarded = false;
  level1BridgeAwarded = false;
  keysPressed.clear();
  isDragging = false;
}

function resetLevel2() {
  activeLevel = 2;
  level2Blocks[0].x = 112;
  level2Blocks[0].y = 300;
  level2Blocks[1].x = 342;
  level2Blocks[1].y = 300;
  level2Blocks[2].x = 502;
  level2Blocks[2].y = 300;
  level2Blocks[3].x = 732;
  level2Blocks[3].y = 300;

  selectedLevel2BlockIndex = 0;
  selectedBlockType = "positive";
  matchDetected = false;
  bridgeActive = false;
  bridgeActivationProgress = 0;
  bridgeFlashTimer = 0;
  leftBridgeActive = false;
  rightBridgeActive = false;
  leftBridgeProgress = 0;
  rightBridgeProgress = 0;
  leftBridgeFlash = 0;
  rightBridgeFlash = 0;
  collisionDetected = false;
  blockToBlockTouching = false;
  collisionFlashTimer = 0;
  leftLaneElevation = 0;
  rightLaneElevation = 0;
  level2Complete = false;
  level2ElapsedFrames = 0;
  level2TimerActive = true;
  level2FinalScore = 0;
  level2Score = 0;
  level2LeftBridgeAwarded = false;
  level2RightBridgeAwarded = false;
  backspinCycleTimer = 0;
  backspinState = "normal";
  keysPressed.clear();
  isDragging = false;
}

function setState(nextState) {
  currentState = nextState;

  if (currentState !== GAME_STATE.STARTED) {
    keysPressed.clear();
    isDragging = false;
    canvas.style.cursor = "default";
  }

  const showTitle = currentState === GAME_STATE.TITLE;
  const showInstructions = currentState === GAME_STATE.INSTRUCTIONS;
  const showLevelSelect = currentState === GAME_STATE.LEVEL_SELECT;
  const showLevelIntro = currentState === GAME_STATE.LEVEL_INTRO;
  const showLevel2Intro = currentState === GAME_STATE.LEVEL_2_INTRO;
  const showLevel2Complete = currentState === GAME_STATE.LEVEL_2_COMPLETE;
  const showPaused = currentState === GAME_STATE.PAUSED;
  const showGameOver = currentState === GAME_STATE.GAME_OVER;
  const showLevelComplete = currentState === GAME_STATE.LEVEL_COMPLETE;

  if (pauseBtn) {
    const canPause = currentState === GAME_STATE.STARTED || currentState === GAME_STATE.PAUSED;
    pauseBtn.hidden = !canPause;
    pauseBtn.textContent = currentState === GAME_STATE.PAUSED ? "RESUME" : "PAUSE";
  }

  titleScreen.hidden = !showTitle;
  titleScreen.style.display = showTitle ? "flex" : "none";
  titleScreen.classList.toggle("active", showTitle);

  instructionsScreen.hidden = !showInstructions;
  instructionsScreen.style.display = showInstructions ? "flex" : "none";
  instructionsScreen.classList.toggle("active", showInstructions);

  if (levelSelectScreen) {
    levelSelectScreen.hidden = !showLevelSelect;
    levelSelectScreen.style.display = showLevelSelect ? "flex" : "none";
    levelSelectScreen.classList.toggle("active", showLevelSelect);
  }

  levelIntroScreen.hidden = !showLevelIntro;
  levelIntroScreen.style.display = showLevelIntro ? "flex" : "none";
  levelIntroScreen.classList.toggle("active", showLevelIntro);

  if (level2IntroScreen) {
    level2IntroScreen.hidden = !showLevel2Intro;
    level2IntroScreen.style.display = showLevel2Intro ? "flex" : "none";
    level2IntroScreen.classList.toggle("active", showLevel2Intro);
  }

  if (level2CompleteScreen) {
    level2CompleteScreen.hidden = !showLevel2Complete;
    level2CompleteScreen.style.display = showLevel2Complete ? "flex" : "none";
    level2CompleteScreen.classList.toggle("active", showLevel2Complete);
  }

  if (pauseScreen) {
    pauseScreen.hidden = !showPaused;
    pauseScreen.style.display = showPaused ? "flex" : "none";
    pauseScreen.classList.toggle("active", showPaused);
  }

  if (gameOverScreen) {
    gameOverScreen.hidden = !showGameOver;
    gameOverScreen.style.display = showGameOver ? "flex" : "none";
    gameOverScreen.classList.toggle("active", showGameOver);
  }

  levelCompleteScreen.hidden = !showLevelComplete;
  levelCompleteScreen.style.display = showLevelComplete ? "flex" : "none";
  levelCompleteScreen.classList.toggle("active", showLevelComplete);

  if (showTitle) {
    selectedMenuIndex = 0;
    titleButtons[selectedMenuIndex].focus();
  } else if (showInstructions) {
    backBtn.focus();
  } else if (showLevelSelect) {
    updateLevelSelectUI();
    selectLevel1Btn.focus();
  } else if (showLevelIntro) {
    playLevelBtn.focus();
  } else if (showLevel2Intro) {
    level2BackBtn.focus();
  } else if (showLevel2Complete) {
    if (level2ScoreText) {
      level2ScoreText.textContent = `Final Score: ${level2FinalScore}`;
    }
    if (level2ContinueBtn) level2ContinueBtn.focus();
  } else if (showLevelComplete) {
    completedElevationText.textContent = `Elevation Target: ${ELEVATION_TARGET.targetMeters.toFixed(1)} m`;
    continueBtn.focus();
  } else {
    startBtn.blur();
    if (levelSelectBtn) levelSelectBtn.blur();
    instructionsBtn.blur();
    backBtn.blur();
    playLevelBtn.blur();
    levelBackBtn.blur();
    if (levelSelectBackBtn) levelSelectBackBtn.blur();
    if (selectLevel1Btn) selectLevel1Btn.blur();
    if (selectLevel2Btn) selectLevel2Btn.blur();
    if (level2BackBtn) level2BackBtn.blur();
    continueBtn.blur();
    replayLevelBtn.blur();
    if (mainMenuBtn) mainMenuBtn.blur();
  }

  updateMenuSelection();
}

startBtn.addEventListener("click", () => {
  setState(GAME_STATE.LEVEL_INTRO);
});

if (levelSelectBtn) {
  levelSelectBtn.addEventListener("click", () => {
    setState(GAME_STATE.LEVEL_SELECT);
  });
}

if (levelSelectBackBtn) {
  levelSelectBackBtn.addEventListener("click", () => {
    setState(GAME_STATE.TITLE);
  });
}

if (selectLevel1Btn) {
  selectLevel1Btn.addEventListener("click", () => {
    resetLevel1();
    setState(GAME_STATE.LEVEL_INTRO);
  });
}

if (selectLevel2Btn) {
  selectLevel2Btn.addEventListener("click", () => {
    if (!gameProgress.level2Unlocked) return;
    setState(GAME_STATE.LEVEL_2_INTRO);
  });
}

if (level2BackBtn) {
  level2BackBtn.addEventListener("click", () => {
    setState(GAME_STATE.LEVEL_SELECT);
  });
}

if (playLevel2Btn) {
  playLevel2Btn.addEventListener("click", () => {
    if (!gameProgress.level2Unlocked) return;
    resetLevel2();
    setState(GAME_STATE.STARTED);
  });
}

if (level2ContinueBtn) {
  level2ContinueBtn.addEventListener("click", () => {
    setState(GAME_STATE.LEVEL_SELECT);
  });
}

if (level2RestartBtn) {
  level2RestartBtn.addEventListener("click", () => {
    resetLevel2();
    setState(GAME_STATE.STARTED);
  });
}

function togglePause() {
  if (currentState === GAME_STATE.STARTED) {
    playSfx("click");
    setState(GAME_STATE.PAUSED);
  } else if (currentState === GAME_STATE.PAUSED) {
    playSfx("click");
    setState(GAME_STATE.STARTED);
  }
}

function restartActiveLevel() {
  playSfx("click");
  if (activeLevel === 2) {
    resetLevel2();
  } else {
    resetLevel1();
  }
  setState(GAME_STATE.STARTED);
}

if (pauseBtn) pauseBtn.addEventListener("click", togglePause);
if (resumeBtn) resumeBtn.addEventListener("click", togglePause);
if (pauseRestartBtn) pauseRestartBtn.addEventListener("click", restartActiveLevel);
if (pauseLevelSelectBtn) {
  pauseLevelSelectBtn.addEventListener("click", () => {
    playSfx("click");
    setState(GAME_STATE.LEVEL_SELECT);
  });
}
if (pauseMenuBtn) {
  pauseMenuBtn.addEventListener("click", () => {
    playSfx("click");
    setState(GAME_STATE.TITLE);
  });
}
if (gameOverRestartBtn) gameOverRestartBtn.addEventListener("click", restartActiveLevel);
if (gameOverLevelSelectBtn) {
  gameOverLevelSelectBtn.addEventListener("click", () => {
    playSfx("click");
    setState(GAME_STATE.LEVEL_SELECT);
  });
}

if (level2MenuBtn) {
  level2MenuBtn.addEventListener("click", () => {
    setState(GAME_STATE.TITLE);
  });
}

instructionsBtn.addEventListener("click", () => {
  setState(GAME_STATE.INSTRUCTIONS);
});

backBtn.addEventListener("click", () => {
  setState(GAME_STATE.TITLE);
});

playLevelBtn.addEventListener("click", () => {
  resetLevel1();
  setState(GAME_STATE.STARTED);
});

levelBackBtn.addEventListener("click", () => {
  setState(GAME_STATE.TITLE);
});

continueBtn.addEventListener("click", () => {
  setState(GAME_STATE.LEVEL_SELECT);
});

replayLevelBtn.addEventListener("click", () => {
  resetLevel1();
  setState(GAME_STATE.STARTED);
});

if (mainMenuBtn) {
  mainMenuBtn.addEventListener("click", () => {
    setState(GAME_STATE.TITLE);
  });
}

titleButtons.forEach((btn, idx) => {
  btn.addEventListener("mouseenter", () => {
    selectedMenuIndex = idx;
    updateMenuSelection();
  });
});

function getSelectedBlock() {
  if (activeLevel === 2) {
    return level2Blocks[selectedLevel2BlockIndex];
  }
  return selectedBlockType === "positive" ? positiveBlock : negativeBlock;
}

function switchSelectedBlock() {
  if (activeLevel === 2) {
    selectedLevel2BlockIndex =
      (selectedLevel2BlockIndex + 1) % level2Blocks.length;
    selectedBlockType = level2Blocks[selectedLevel2BlockIndex].type;
    switchFlashTimer = 18;
    return;
  }
  selectedBlockType =
    selectedBlockType === "positive" ? "negative" : "positive";
  if (selectedBlockType === "positive") hasSelectedPositive = true;
  if (selectedBlockType === "negative") hasSelectedNegative = true;
  switchFlashTimer = 18;
}

function clampBlockToBounds(block) {
  let minX = 84;
  let maxX = CANVAS_WIDTH - 84 - block.size;
  if (activeLevel === 2 && block.lane === "left") {
    minX = LEFT_LANE_MIN_X;
    maxX = LEFT_LANE_MAX_X - block.size;
  } else if (activeLevel === 2 && block.lane === "right") {
    minX = RIGHT_LANE_MIN_X;
    maxX = RIGHT_LANE_MAX_X - block.size;
  }
  const minY = 46;
  const maxY = WATER_LEVEL - block.size - 2;

  block.x = Math.max(minX, Math.min(maxX, block.x));
  block.y = Math.max(minY, Math.min(maxY, block.y));
}

function getBlockRect(block) {
  return {
    x: block.x,
    y: block.y,
    width: block.size,
    height: block.size,
  };
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function resolveRectCollision(block, obstacle) {
  const rect = getBlockRect(block);
  if (!rectsOverlap(rect, obstacle)) return false;

  const overlapLeft = rect.x + rect.width - obstacle.x;
  const overlapRight = obstacle.x + obstacle.width - rect.x;
  const overlapTop = rect.y + rect.height - obstacle.y;
  const overlapBottom = obstacle.y + obstacle.height - rect.y;

  const minOverlapX = Math.min(overlapLeft, overlapRight);
  const minOverlapY = Math.min(overlapTop, overlapBottom);

  if (minOverlapX < minOverlapY) {
    if (overlapLeft < overlapRight) {
      block.x = obstacle.x - block.size;
    } else {
      block.x = obstacle.x + obstacle.width;
    }
  } else {
    if (overlapTop < overlapBottom) {
      block.y = obstacle.y - block.size;
    } else {
      block.y = obstacle.y + obstacle.height;
    }
  }
  return true;
}

function resolveBlockCollisions(activeBlock) {
  let hitAny = false;

  // Solid platforms & central turbine structure (Level 2 lanes remain open vertically to reach lane targets)
  const obstaclesToCheck = activeLevel === 2 ? [] : solidObstacles;
  obstaclesToCheck.forEach((obs) => {
    if (resolveRectCollision(activeBlock, obs)) {
      hitAny = true;
      collisionFlashTimer = 12;
    }
  });

  if (activeLevel === 2) {
    // Check collisions against other Level 2 blocks only
    let touchingAny = false;
    level2Blocks.forEach((otherBlock) => {
      if (otherBlock === activeBlock) return;
      const otherRect = getBlockRect(otherBlock);
      if (resolveRectCollision(activeBlock, otherRect)) {
        hitAny = true;
        touchingAny = true;
        collisionFlashTimer = 14;
      } else {
        const a = getBlockRect(activeBlock);
        const expanded = {
          x: otherRect.x - 2,
          y: otherRect.y - 2,
          width: otherRect.width + 4,
          height: otherRect.height + 4,
        };
        if (rectsOverlap(a, expanded)) touchingAny = true;
      }
    });
    blockToBlockTouching = touchingAny;
  } else {
    // Level 1: other polarity block
    const otherBlock =
      activeBlock === positiveBlock ? negativeBlock : positiveBlock;
    const otherRect = getBlockRect(otherBlock);
    if (resolveRectCollision(activeBlock, otherRect)) {
      hitAny = true;
      blockToBlockTouching = true;
      collisionFlashTimer = 14;
    } else {
      // Also detect touching within 2px for visual glow
      const a = getBlockRect(activeBlock);
      const expanded = {
        x: otherRect.x - 2,
        y: otherRect.y - 2,
        width: otherRect.width + 4,
        height: otherRect.height + 4,
      };
      blockToBlockTouching = rectsOverlap(a, expanded);
    }
  }

  // Clamp to canvas chamber boundaries
  const beforeX = activeBlock.x;
  const beforeY = activeBlock.y;
  clampBlockToBounds(activeBlock);
  if (activeBlock.x !== beforeX || activeBlock.y !== beforeY) {
    hitAny = true;
  }

  if (hitAny || blockToBlockTouching) {
    collisionDetected = true;
  }
}

function areOppositePolarities(blockA, blockB) {
  if (!blockA || !blockB || blockA.type === blockB.type) return false;
  return (
    (blockA.type === "positive" && blockB.type === "negative") ||
    (blockA.type === "negative" && blockB.type === "positive")
  );
}

function getBlockCenter(block, useRenderY = false) {
  const by =
    useRenderY && typeof block.renderY === "number" ? block.renderY : block.y;
  return {
    x: block.x + block.size / 2,
    y: by + block.size / 2,
  };
}

function updatePolarityBridge() {
  const isOpposite = areOppositePolarities(positiveBlock, negativeBlock);
  const posCenter = getBlockCenter(positiveBlock, false);
  const negCenter = getBlockCenter(negativeBlock, false);

  const dx = negCenter.x - posCenter.x;
  const dy = negCenter.y - posCenter.y;
  bridgeDistance = Math.hypot(dx, dy);

  const wasActive = bridgeActive;
  const keepLockedForCompletion =
    activeLevel === 1 && (level1Complete || levelCompleteTimer > 0) && wasActive;
  const validMatch =
    keepLockedForCompletion ||
    (isOpposite && bridgeDistance <= BRIDGE_MAX_DISTANCE);

  matchDetected = validMatch;
  bridgeActive = validMatch;

  if (bridgeActive) {
    if (!wasActive) {
      bridgeFlashTimer = 28;
      bridgeActivationProgress = 0.05;
    } else if (bridgeActivationProgress < 1) {
      bridgeActivationProgress = Math.min(1, bridgeActivationProgress + 0.045);
    }
  } else {
    bridgeActivationProgress = Math.max(0, bridgeActivationProgress - 0.12);
    if (bridgeFlashTimer > 0) {
      bridgeFlashTimer = 0;
    }
  }

  if (bridgeFlashTimer > 0) {
    bridgeFlashTimer -= 1;
  }
}

function getCurrentTutorialStep() {
  if (!hasSelectedPositive) return 0;
  if (!hasSelectedNegative) return 1;
  if (!(hasMovedPositive && hasMovedNegative)) return 2;
  if (!bridgeActive) return 3;
  return 4;
}

function pointToSegmentDistance(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function triggerLevel1Complete() {
  if (level1Complete) return;
  level1Complete = true;
  playSfx("complete");
  elevationProgress = 1;
  elevationMeters = ELEVATION_TARGET.targetMeters;
  matchDetected = true;
  bridgeActive = true;
  bridgeActivationProgress = 1;
  level1Score += 500;
  gameProgress.level1Completed = true;
  gameProgress.level2Unlocked = true;
  gameProgress.bestElevation = Math.max(
    gameProgress.bestElevation,
    ELEVATION_TARGET.targetMeters
  );
  gameProgress.bestScoreLevel1 = Math.max(
    gameProgress.bestScoreLevel1 || 0,
    level1Score
  );
  saveProgress();
  updateLevelSelectUI();
  setState(GAME_STATE.LEVEL_COMPLETE);
}

function updateLevel1Elevation() {
  if (level1Complete) return;
  level1ElapsedFrames += 1;

  if (matchDetected && !level1MatchAwarded) {
    level1MatchAwarded = true;
    level1Score += 100;
  }
  if (bridgeActive && !level1BridgeAwarded) {
    level1BridgeAwarded = true;
    level1Score += 200;
  }

  const p = getBlockCenter(positiveBlock, false);
  const n = getBlockCenter(negativeBlock, false);
  const targetCy = ELEVATION_TARGET.y + ELEVATION_TARGET.height / 2;

  const highestY = Math.min(p.y, n.y);
  const rawProgress = (START_PLATFORM_Y - highestY) / (START_PLATFORM_Y - targetCy);
  elevationProgress = Math.max(0, Math.min(1, rawProgress));
  elevationMeters = elevationProgress * ELEVATION_TARGET.targetMeters;

  const targetReached =
    elevationMeters >= ELEVATION_TARGET.targetMeters - 0.001 ||
    elevationProgress >= 0.999;

  if (targetReached) {
    elevationProgress = 1;
    elevationMeters = ELEVATION_TARGET.targetMeters;
    matchDetected = true;
    bridgeActive = true;
    bridgeActivationProgress = 1;
    levelCompleteTimer += 1;
    if (levelCompleteTimer >= 6) {
      triggerLevel1Complete();
    }
  } else {
    levelCompleteTimer = 0;
  }
}

function updateSelectedBlockMovement() {
  if (currentState !== GAME_STATE.STARTED) return;

  if (switchFlashTimer > 0) {
    switchFlashTimer -= 1;
  }
  if (collisionFlashTimer > 0) {
    collisionFlashTimer -= 1;
  }

  collisionDetected = false;

  const block = getSelectedBlock();
  const prevX = block.x;
  const prevY = block.y;

  if (!isDragging) {
    let dx = 0;
    let dy = 0;

    if (keysPressed.has("ArrowLeft")) dx -= 1;
    if (keysPressed.has("ArrowRight")) dx += 1;
    if (keysPressed.has("ArrowUp")) dy -= 1;
    if (keysPressed.has("ArrowDown")) dy += 1;

    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
    }

    if (dx !== 0 || dy !== 0) {
      block.x += dx * BLOCK_SPEED;
      block.y += dy * BLOCK_SPEED;
    }
  }

  resolveBlockCollisions(block);

  if (Math.abs(block.x - prevX) > 0.2 || Math.abs(block.y - prevY) > 0.2) {
    if (block.type === "positive") hasMovedPositive = true;
    if (block.type === "negative") hasMovedNegative = true;
  }

function updateLevel2DualBridges() {
  const lPos = level2Blocks[0];
  const lNeg = level2Blocks[1];
  const rPos = level2Blocks[2];
  const rNeg = level2Blocks[3];

  const lDist = Math.hypot(
    lNeg.x + lNeg.size / 2 - (lPos.x + lPos.size / 2),
    lNeg.y + lNeg.size / 2 - (lPos.y + lPos.size / 2)
  );
  const rDist = Math.hypot(
    rNeg.x + rNeg.size / 2 - (rPos.x + rPos.size / 2),
    rNeg.y + rNeg.size / 2 - (rPos.y + rPos.size / 2)
  );

  const wasLeftActive = leftBridgeActive;
  const wasRightActive = rightBridgeActive;

  leftBridgeActive =
    areOppositePolarities(lPos, lNeg) && lDist <= LANE_BRIDGE_MAX_DISTANCE;
  rightBridgeActive =
    areOppositePolarities(rPos, rNeg) && rDist <= LANE_BRIDGE_MAX_DISTANCE;

  if (leftBridgeActive) {
    if (!wasLeftActive) {
      leftBridgeFlash = 24;
      leftBridgeProgress = 0.08;
    } else {
      leftBridgeProgress = Math.min(1, leftBridgeProgress + 0.06);
    }
  } else {
    leftBridgeProgress = Math.max(0, leftBridgeProgress - 0.12);
    leftBridgeFlash = 0;
  }

  if (rightBridgeActive) {
    if (!wasRightActive) {
      rightBridgeFlash = 24;
      rightBridgeProgress = 0.08;
    } else {
      rightBridgeProgress = Math.min(1, rightBridgeProgress + 0.06);
    }
  } else {
    rightBridgeProgress = Math.max(0, rightBridgeProgress - 0.12);
    rightBridgeFlash = 0;
  }

  if (leftBridgeFlash > 0) leftBridgeFlash -= 1;
  if (rightBridgeFlash > 0) rightBridgeFlash -= 1;

  const leftTargetCy = LEFT_LANE_TARGET.y + LEFT_LANE_TARGET.height / 2;
  const rightTargetCy = RIGHT_LANE_TARGET.y + RIGHT_LANE_TARGET.height / 2;
  const leftHighY = Math.min(lPos.y + lPos.size / 2, lNeg.y + lNeg.size / 2);
  const rightHighY = Math.min(rPos.y + rPos.size / 2, rNeg.y + rNeg.size / 2);

  leftLaneElevation =
    Math.max(0, Math.min(1, (START_PLATFORM_Y - leftHighY) / (START_PLATFORM_Y - leftTargetCy))) *
    LEFT_LANE_TARGET.targetMeters;
  rightLaneElevation =
    Math.max(0, Math.min(1, (START_PLATFORM_Y - rightHighY) / (START_PLATFORM_Y - rightTargetCy))) *
    RIGHT_LANE_TARGET.targetMeters;

  // Phase 15 timing & controlled backspin cycle
  if (level2TimerActive && !level2Complete) {
    level2ElapsedFrames += 1;

    const totalCycle =
      BACKSPIN_NORMAL_FRAMES +
      BACKSPIN_WARNING_FRAMES +
      BACKSPIN_ACTIVE_FRAMES;
    backspinCycleTimer = (backspinCycleTimer + 1) % totalCycle;

    if (backspinCycleTimer < BACKSPIN_NORMAL_FRAMES) {
      backspinState = "normal";
    } else if (
      backspinCycleTimer <
      BACKSPIN_NORMAL_FRAMES + BACKSPIN_WARNING_FRAMES
    ) {
      backspinState = "warning";
    } else {
      backspinState = "active";
      // Gentle, fair backspin sway that never disconnects matched bridges
      const activeBlk = level2Blocks[selectedLevel2BlockIndex];
      if (!isDragging && activeBlk) {
        const sway = Math.sin(backspinCycleTimer * 0.16) * 0.45;
        activeBlk.x += sway;
        clampBlockToBounds(activeBlk);
      }
    }
  }

  if (leftBridgeActive && !level2LeftBridgeAwarded) {
    level2LeftBridgeAwarded = true;
    level2Score += 200;
  }
  if (rightBridgeActive && !level2RightBridgeAwarded) {
    level2RightBridgeAwarded = true;
    level2Score += 200;
  }

  // Phase 15 Level 2 Completion condition: both targets reached & both bridges active
  const leftTargetMet = leftLaneElevation >= LEFT_LANE_TARGET.targetMeters - 0.1;
  const rightTargetMet = rightLaneElevation >= RIGHT_LANE_TARGET.targetMeters - 0.1;
  if (
    !level2Complete &&
    leftTargetMet &&
    rightTargetMet &&
    leftBridgeActive &&
    rightBridgeActive
  ) {
    level2Complete = true;
    level2TimerActive = false;
    backspinState = "normal";
    playSfx("complete");
    const elapsedSeconds = Math.floor(level2ElapsedFrames / 60);
    level2FinalScore = Math.max(
      100,
      level2Score + 600 - elapsedSeconds * 2
    );
    gameProgress.level2Completed = true;
    gameProgress.bestElevation = Math.max(
      gameProgress.bestElevation,
      RIGHT_LANE_TARGET.targetMeters
    );
    gameProgress.bestScoreLevel2 = Math.max(
      gameProgress.bestScoreLevel2 || 0,
      level2FinalScore
    );
    saveProgress();
    updateLevelSelectUI();
    setState(GAME_STATE.LEVEL_2_COMPLETE);
  }
}

  updatePolarityBridge();
  if (activeLevel === 1) {
    updateLevel1Elevation();
  } else if (activeLevel === 2) {
    updateLevel2DualBridges();
  }
}

function getCanvasPointerPos(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = CANVAS_WIDTH / rect.width;
  const scaleY = CANVAS_HEIGHT / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function isPointInBlock(px, py, block) {
  const by = typeof block.renderY === "number" ? block.renderY : block.y;
  const pad = 6;
  return (
    px >= block.x - pad &&
    px <= block.x + block.size + pad &&
    py >= by - pad &&
    py <= by + block.size + pad
  );
}

function handleMouseDown(event) {
  if (currentState !== GAME_STATE.STARTED || event.button !== 0) return;

  const pos = getCanvasPointerPos(event);

  if (activeLevel === 2) {
    for (let i = level2Blocks.length - 1; i >= 0; i--) {
      const blk = level2Blocks[i];
      if (isPointInBlock(pos.x, pos.y, blk)) {
        selectedLevel2BlockIndex = i;
        selectedBlockType = blk.type;
        switchFlashTimer = 14;
        isDragging = true;
        dragOffsetX = pos.x - blk.x;
        dragOffsetY = pos.y - blk.y;
        canvas.style.cursor = "grabbing";
        return;
      }
    }
    return;
  }

  const hitNegative = isPointInBlock(pos.x, pos.y, negativeBlock);
  const hitPositive = isPointInBlock(pos.x, pos.y, positiveBlock);

  let target = null;
  if (hitNegative && hitPositive) {
    target = selectedBlockType === "positive" ? negativeBlock : positiveBlock;
  } else if (hitPositive) {
    target = positiveBlock;
  } else if (hitNegative) {
    target = negativeBlock;
  }

  if (target) {
    if (selectedBlockType !== target.type) {
      selectedBlockType = target.type;
      switchFlashTimer = 14;
    }
    if (target.type === "positive") hasSelectedPositive = true;
    if (target.type === "negative") hasSelectedNegative = true;
    isDragging = true;
    dragOffsetX = pos.x - target.x;
    dragOffsetY = pos.y - target.y;
    canvas.style.cursor = "grabbing";
  }
}

function handleMouseMove(event) {
  if (currentState !== GAME_STATE.STARTED) return;

  const pos = getCanvasPointerPos(event);

  if (isDragging) {
    const block = getSelectedBlock();
    block.x = pos.x - dragOffsetX;
    block.y = pos.y - dragOffsetY;
    resolveBlockCollisions(block);
    return;
  }

  const hoveringBlock =
    activeLevel === 2
      ? level2Blocks.some((blk) => isPointInBlock(pos.x, pos.y, blk))
      : isPointInBlock(pos.x, pos.y, positiveBlock) ||
        isPointInBlock(pos.x, pos.y, negativeBlock);
  canvas.style.cursor = hoveringBlock ? "grab" : "default";
}

function handleMouseUp() {
  if (isDragging) {
    isDragging = false;
    canvas.style.cursor = "grab";
  }
}

function handleKeyDown(event) {
  const isEscape =
    event.key === "Escape" || event.key === "Esc" || event.code === "Escape";

  const isPauseKey =
    (event.key === "p" || event.key === "P" || event.code === "KeyP") &&
    !event.repeat;

  if (
    isPauseKey &&
    (currentState === GAME_STATE.STARTED || currentState === GAME_STATE.PAUSED)
  ) {
    event.preventDefault();
    togglePause();
    return;
  }

  if (isEscape && currentState !== GAME_STATE.TITLE) {
    event.preventDefault();
    event.stopPropagation();
    setState(GAME_STATE.TITLE);
    return;
  }

  if (currentState === GAME_STATE.TITLE) {
    if (event.key === "ArrowUp" || event.key === "w" || event.key === "W") {
      event.preventDefault();
      selectedMenuIndex =
        (selectedMenuIndex - 1 + titleButtons.length) % titleButtons.length;
      titleButtons[selectedMenuIndex].focus();
      updateMenuSelection();
    } else if (
      event.key === "ArrowDown" ||
      event.key === "s" ||
      event.key === "S"
    ) {
      event.preventDefault();
      selectedMenuIndex = (selectedMenuIndex + 1) % titleButtons.length;
      titleButtons[selectedMenuIndex].focus();
      updateMenuSelection();
    } else if (event.key === "Enter") {
      event.preventDefault();
      titleButtons[selectedMenuIndex].click();
    }
  } else if (currentState === GAME_STATE.INSTRUCTIONS) {
    if (event.key === "Enter" || event.key === "Backspace") {
      event.preventDefault();
      setState(GAME_STATE.TITLE);
    }
  } else if (currentState === GAME_STATE.STARTED) {
    const arrowKey =
      event.key === "ArrowLeft" ||
      event.key === "ArrowRight" ||
      event.key === "ArrowUp" ||
      event.key === "ArrowDown"
        ? event.key
        : event.code === "ArrowLeft" ||
          event.code === "ArrowRight" ||
          event.code === "ArrowUp" ||
          event.code === "ArrowDown"
        ? event.code
        : null;

    if (arrowKey) {
      event.preventDefault();
      if (!keysPressed.has(arrowKey) && !isDragging) {
        const block = getSelectedBlock();
        if (arrowKey === "ArrowLeft") block.x -= BLOCK_SPEED;
        if (arrowKey === "ArrowRight") block.x += BLOCK_SPEED;
        if (arrowKey === "ArrowUp") block.y -= BLOCK_SPEED;
        if (arrowKey === "ArrowDown") block.y += BLOCK_SPEED;
        clampBlockToBounds(block);
      }
      keysPressed.add(arrowKey);
    } else if (event.code === "Space" || event.key === " ") {
      event.preventDefault();
      if (!event.repeat) {
        switchSelectedBlock();
      }
    }
  }
}

function handleKeyUp(event) {
  const arrowKey =
    event.key === "ArrowLeft" ||
    event.key === "ArrowRight" ||
    event.key === "ArrowUp" ||
    event.key === "ArrowDown"
      ? event.key
      : event.code === "ArrowLeft" ||
        event.code === "ArrowRight" ||
        event.code === "ArrowUp" ||
        event.code === "ArrowDown"
      ? event.code
      : null;

  if (arrowKey) {
    keysPressed.delete(arrowKey);
  }
}

window.addEventListener("blur", () => {
  keysPressed.clear();
  isDragging = false;
});

window.removeEventListener("keydown", handleKeyDown, true);
window.addEventListener("keydown", handleKeyDown, true);
window.removeEventListener("keyup", handleKeyUp, true);
window.addEventListener("keyup", handleKeyUp, true);

canvas.addEventListener("mousedown", handleMouseDown);
window.addEventListener("mousemove", handleMouseMove);
window.addEventListener("mouseup", handleMouseUp);

function drawBackdrop(time) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 0.0012);

  const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  bg.addColorStop(0, "#0d1624");
  bg.addColorStop(0.45, "#0a1320");
  bg.addColorStop(0.78, "#07111e");
  bg.addColorStop(1, "#040a13");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.strokeStyle = "rgba(100, 145, 190, 0.06)";
  ctx.lineWidth = 1;
  for (let x = 90; x < CANVAS_WIDTH - 90; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 42);
    ctx.lineTo(x, WATER_LEVEL);
    ctx.stroke();
  }
  for (let y = 70; y < WATER_LEVEL; y += 54) {
    ctx.beginPath();
    ctx.moveTo(80, y);
    ctx.lineTo(CANVAS_WIDTH - 80, y);
    ctx.stroke();
  }

  const coreGlow = ctx.createRadialGradient(
    CANVAS_WIDTH / 2,
    275,
    24,
    CANVAS_WIDTH / 2,
    275,
    290
  );
  coreGlow.addColorStop(0, `rgba(48, 190, 255, ${0.18 + pulse * 0.07})`);
  coreGlow.addColorStop(0.45, `rgba(22, 110, 195, ${0.09 + pulse * 0.03})`);
  coreGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = coreGlow;
  ctx.fillRect(0, 0, CANVAS_WIDTH, WATER_LEVEL + 40);
}

function drawAtmosphericLighting(time) {
  const flicker = 0.92 + 0.08 * Math.sin(time * 0.0021);
  const fixtures = [210, 450, 690];

  fixtures.forEach((fx) => {
    const cone = ctx.createLinearGradient(fx, 42, fx, 340);
    cone.addColorStop(0, `rgba(110, 210, 255, ${0.14 * flicker})`);
    cone.addColorStop(0.5, `rgba(60, 160, 235, ${0.045 * flicker})`);
    cone.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(fx - 26, 42);
    ctx.lineTo(fx + 26, 42);
    ctx.lineTo(fx + 115, 340);
    ctx.lineTo(fx - 115, 340);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#1c2838";
    ctx.fillRect(fx - 28, 36, 56, 10);
    ctx.fillStyle = `rgba(145, 230, 255, ${0.85 * flicker})`;
    ctx.fillRect(fx - 22, 43, 44, 3);
  });
}

function drawTurbineMachinery(time) {
  const cx = CANVAS_WIDTH / 2;
  const cy = 278;
  const pulse = 0.5 + 0.5 * Math.sin(time * 0.0018);

  const shaftGrad = ctx.createLinearGradient(0, cy - 34, 0, cy + 34);
  shaftGrad.addColorStop(0, "#354659");
  shaftGrad.addColorStop(0.45, "#233040");
  shaftGrad.addColorStop(1, "#121a24");
  ctx.fillStyle = shaftGrad;
  ctx.fillRect(100, cy - 30, CANVAS_WIDTH - 200, 60);

  ctx.strokeStyle = "#4d637d";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(100, cy - 30, CANVAS_WIDTH - 200, 60);

  const colGrad = ctx.createLinearGradient(cx - 72, 0, cx + 72, 0);
  colGrad.addColorStop(0, "#141d29");
  colGrad.addColorStop(0.5, "#263547");
  colGrad.addColorStop(1, "#141d29");
  ctx.fillStyle = colGrad;
  ctx.fillRect(cx - 64, cy + 120, 128, WATER_LEVEL - (cy + 110));

  ctx.beginPath();
  ctx.arc(cx, cy, 168, 0, Math.PI * 2);
  const outerRingGrad = ctx.createRadialGradient(cx, cy, 120, cx, cy, 172);
  outerRingGrad.addColorStop(0, "#182331");
  outerRingGrad.addColorStop(0.65, "#2b3b4e");
  outerRingGrad.addColorStop(1, "#141d28");
  ctx.fillStyle = outerRingGrad;
  ctx.fill();
  ctx.strokeStyle = "#4c647e";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 132, 0, Math.PI * 2);
  ctx.fillStyle = "#0a111a";
  ctx.fill();
  ctx.strokeStyle = `rgba(62, 190, 255, ${0.32 + pulse * 0.16})`;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(time * 0.00035);

  const bladeCount = 12;
  for (let i = 0; i < bladeCount; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / bladeCount);

    const bladeGrad = ctx.createLinearGradient(0, -18, 0, 18);
    bladeGrad.addColorStop(0, "#3e536b");
    bladeGrad.addColorStop(0.5, "#263648");
    bladeGrad.addColorStop(1, "#18222e");
    ctx.fillStyle = bladeGrad;

    ctx.beginPath();
    ctx.moveTo(34, -10);
    ctx.lineTo(124, -16);
    ctx.lineTo(126, 8);
    ctx.lineTo(34, 10);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(110, 175, 220, 0.25)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  const hubGrad = ctx.createRadialGradient(cx - 10, cy - 10, 6, cx, cy, 44);
  hubGrad.addColorStop(0, "#4c647f");
  hubGrad.addColorStop(0.6, "#243344");
  hubGrad.addColorStop(1, "#121a24");
  ctx.fillStyle = hubGrad;
  ctx.fill();
  ctx.strokeStyle = "#6282a3";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(65, 205, 255, ${0.42 + pulse * 0.25})`;
  ctx.fill();
  ctx.strokeStyle = "#a8e6ff";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#5c748f";
  for (let i = 0; i < 16; i++) {
    const angle = (i * Math.PI * 2) / 16;
    const bx = cx + Math.cos(angle) * 150;
    const by = cy + Math.sin(angle) * 150;
    ctx.beginPath();
    ctx.arc(bx, by, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPipesAndCables() {
  const drawVerticalPipe = (x, width) => {
    const grad = ctx.createLinearGradient(x, 0, x + width, 0);
    grad.addColorStop(0, "#18222e");
    grad.addColorStop(0.35, "#3b4f66");
    grad.addColorStop(0.7, "#243242");
    grad.addColorStop(1, "#111822");
    ctx.fillStyle = grad;
    ctx.fillRect(x, 42, width, WATER_LEVEL - 22);

    ctx.fillStyle = "#2c3d50";
    ctx.strokeStyle = "#506780";
    ctx.lineWidth = 1;
    for (let y = 96; y < WATER_LEVEL; y += 92) {
      ctx.fillRect(x - 4, y, width + 8, 10);
      ctx.strokeRect(x - 4, y, width + 8, 10);
    }
  };

  drawVerticalPipe(98, 28);
  drawVerticalPipe(138, 16);
  drawVerticalPipe(CANVAS_WIDTH - 126, 28);
  drawVerticalPipe(CANVAS_WIDTH - 154, 16);

  const hPipe = ctx.createLinearGradient(0, 62, 0, 82);
  hPipe.addColorStop(0, "#3b5066");
  hPipe.addColorStop(0.5, "#233242");
  hPipe.addColorStop(1, "#121a24");
  ctx.fillStyle = hPipe;
  ctx.fillRect(76, 62, CANVAS_WIDTH - 152, 20);
  ctx.strokeStyle = "#48607a";
  ctx.lineWidth = 1;
  ctx.strokeRect(76, 62, CANVAS_WIDTH - 152, 20);

  ctx.strokeStyle = "#111924";
  ctx.lineWidth = 3;
  const drawCable = (x1, y1, cx, cy, x2, y2) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.stroke();
  };

  drawCable(80, 92, 210, 148, 340, 84);
  drawCable(560, 84, 690, 148, 820, 92);
  drawCable(80, 102, 210, 164, 340, 90);
}

function drawWallsAndPlatforms(time) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 0.0025);

  const leftWall = ctx.createLinearGradient(0, 0, 82, 0);
  leftWall.addColorStop(0, "#0d131c");
  leftWall.addColorStop(0.75, "#1a2432");
  leftWall.addColorStop(1, "#2a394c");
  ctx.fillStyle = leftWall;
  ctx.fillRect(0, 0, 82, CANVAS_HEIGHT);

  const rightWall = ctx.createLinearGradient(CANVAS_WIDTH - 82, 0, CANVAS_WIDTH, 0);
  rightWall.addColorStop(0, "#2a394c");
  rightWall.addColorStop(0.25, "#1a2432");
  rightWall.addColorStop(1, "#0d131c");
  ctx.fillStyle = rightWall;
  ctx.fillRect(CANVAS_WIDTH - 82, 0, 82, CANVAS_HEIGHT);

  for (let y = 48; y < CANVAS_HEIGHT; y += 72) {
    ctx.fillStyle = "#243242";
    ctx.fillRect(12, y, 58, 10);
    ctx.fillRect(CANVAS_WIDTH - 70, y, 58, 10);

    ctx.fillStyle = "#485f78";
    ctx.fillRect(14, y + 1, 54, 2);
    ctx.fillRect(CANVAS_WIDTH - 68, y + 1, 54, 2);
  }

  const lightPositions = [180, 320, 440];
  lightPositions.forEach((ly, i) => {
    const glowAlpha = i === 1 ? 0.5 + pulse * 0.45 : 0.65;
    ctx.fillStyle = `rgba(60, 200, 255, ${glowAlpha})`;
    ctx.fillRect(68, ly, 4, 18);
    ctx.fillRect(CANVAS_WIDTH - 72, ly, 4, 18);
  });

  const drawPlatform = (x, y, w) => {
    const pGrad = ctx.createLinearGradient(0, y, 0, y + 16);
    pGrad.addColorStop(0, "#465d75");
    pGrad.addColorStop(0.35, "#2b3b4e");
    pGrad.addColorStop(1, "#16202c");
    ctx.fillStyle = pGrad;
    ctx.fillRect(x, y, w, 16);

    ctx.strokeStyle = "#6282a3";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y + 0.5);
    ctx.lineTo(x + w, y + 0.5);
    ctx.stroke();

    ctx.strokeStyle = "rgba(72, 96, 122, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let bx = x + 6; bx < x + w - 12; bx += 28) {
      ctx.moveTo(bx, y + 16);
      ctx.lineTo(bx + 14, y + 28);
      ctx.lineTo(bx + 28, y + 16);
    }
    ctx.stroke();

    ctx.strokeStyle = "rgba(110, 145, 180, 0.5)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y - 22);
    ctx.lineTo(x + w, y - 22);
    for (let rx = x; rx <= x + w; rx += 32) {
      ctx.moveTo(rx, y);
      ctx.lineTo(rx, y - 22);
    }
    ctx.stroke();
  };

  drawPlatform(82, 224, 152);
  drawPlatform(CANVAS_WIDTH - 234, 224, 152);
  drawPlatform(82, 378, 186);
  drawPlatform(CANVAS_WIDTH - 268, 378, 186);

  const ceilingGrad = ctx.createLinearGradient(0, 0, 0, 42);
  ceilingGrad.addColorStop(0, "#101722");
  ceilingGrad.addColorStop(1, "#223040");
  ctx.fillStyle = ceilingGrad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 42);

  ctx.strokeStyle = "#48617d";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 42);
  ctx.lineTo(CANVAS_WIDTH, 42);
  ctx.stroke();
}

function drawWaterChannel(time) {
  const t = time * 0.0016;

  const waterGrad = ctx.createLinearGradient(0, WATER_LEVEL, 0, CANVAS_HEIGHT);
  waterGrad.addColorStop(0, "rgba(28, 125, 195, 0.92)");
  waterGrad.addColorStop(0.28, "rgba(14, 72, 132, 0.95)");
  waterGrad.addColorStop(0.7, "rgba(8, 38, 82, 0.98)");
  waterGrad.addColorStop(1, "rgba(4, 18, 42, 1)");

  ctx.beginPath();
  ctx.moveTo(0, CANVAS_HEIGHT);
  for (let x = 0; x <= CANVAS_WIDTH; x += 15) {
    const waveY =
      WATER_LEVEL +
      Math.sin(x * 0.018 + t * 2.1) * 3.5 +
      Math.cos(x * 0.033 - t * 1.4) * 2;
    ctx.lineTo(x, waveY);
  }
  ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.closePath();
  ctx.fillStyle = waterGrad;
  ctx.fill();

  ctx.beginPath();
  for (let x = 0; x <= CANVAS_WIDTH; x += 15) {
    const waveY =
      WATER_LEVEL +
      Math.sin(x * 0.018 + t * 2.1) * 3.5 +
      Math.cos(x * 0.033 - t * 1.4) * 2;
    if (x === 0) ctx.moveTo(x, waveY);
    else ctx.lineTo(x, waveY);
  }
  ctx.strokeStyle = "rgba(110, 225, 255, 0.72)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  for (let i = 0; i < 9; i++) {
    const ry = WATER_LEVEL + 18 + i * 12;
    const width = 95 + (i % 3) * 55;
    const offset = Math.sin(t * 1.3 + i * 0.9) * 26;
    const alpha = Math.max(0.05, 0.24 - i * 0.022);

    ctx.fillStyle = `rgba(95, 215, 255, ${alpha})`;
    ctx.fillRect(CANVAS_WIDTH / 2 - width / 2 + offset, ry, width, 2);
  }

  ctx.fillStyle = "rgba(75, 195, 255, 0.14)";
  for (let i = 0; i < 4; i++) {
    const ry = WATER_LEVEL + 26 + i * 24;
    const shift = Math.cos(t * 1.5 + i) * 14;
    ctx.fillRect(110 + shift, ry, 86, 2);
    ctx.fillRect(CANVAS_WIDTH - 196 - shift, ry, 86, 2);
  }
}

function drawFlywheelCoilAssembly(time) {
  const cx = CANVAS_WIDTH / 2;
  const cy = 278;
  const pulse = 0.5 + 0.5 * Math.sin(time * 0.0024);

  // Mechanical support A-frame anchored down to the water channel
  ctx.save();
  const supportGrad = ctx.createLinearGradient(cx - 120, cy, cx + 120, cy);
  supportGrad.addColorStop(0, "#1c2836");
  supportGrad.addColorStop(0.5, "#34475c");
  supportGrad.addColorStop(1, "#1c2836");

  ctx.fillStyle = supportGrad;
  ctx.strokeStyle = "#526b87";
  ctx.lineWidth = 1.5;

  // Left & right angled struts
  ctx.beginPath();
  ctx.moveTo(cx - 120, cy + 44);
  ctx.lineTo(cx - 94, cy + 44);
  ctx.lineTo(cx - 142, WATER_LEVEL + 6);
  ctx.lineTo(cx - 172, WATER_LEVEL + 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 120, cy + 44);
  ctx.lineTo(cx + 94, cy + 44);
  ctx.lineTo(cx + 142, WATER_LEVEL + 6);
  ctx.lineTo(cx + 172, WATER_LEVEL + 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Horizontal connecting stabilizer pipes from coils to outer chamber walls
  const drawConduitPipe = (x, y, w, h) => {
    const pGrad = ctx.createLinearGradient(0, y, 0, y + h);
    pGrad.addColorStop(0, "#465c75");
    pGrad.addColorStop(0.5, "#253445");
    pGrad.addColorStop(1, "#121a24");
    ctx.fillStyle = pGrad;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#58728f";
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
  };

  drawConduitPipe(82, cy - 10, cx - 238, 20);
  drawConduitPipe(cx + 156, cy - 10, CANVAS_WIDTH - 82 - (cx + 156), 20);

  // Subtle electromagnetic field halo
  const fieldGlow = ctx.createRadialGradient(cx, cy, 90, cx, cy, 188);
  fieldGlow.addColorStop(0, "rgba(0, 0, 0, 0)");
  fieldGlow.addColorStop(0.65, `rgba(48, 192, 255, ${0.11 + pulse * 0.08})`);
  fieldGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = fieldGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, 188, 0, Math.PI * 2);
  ctx.fill();

  // Electromagnetic coil banks positioned around the flywheel
  const drawCoilBank = (angle, isOrange) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    const glowColor = isOrange
      ? `rgba(255, 142, 48, ${0.55 + pulse * 0.4})`
      : `rgba(56, 208, 255, ${0.55 + pulse * 0.4})`;
    const coreColor = isOrange ? "#ff9d42" : "#64deff";

    // Steel mounting bracket / yoke
    ctx.fillStyle = "#223041";
    ctx.strokeStyle = "#587391";
    ctx.lineWidth = 1.5;
    ctx.fillRect(114, -36, 44, 72);
    ctx.strokeRect(114, -36, 44, 72);

    // Copper coil spool
    const copperGrad = ctx.createLinearGradient(120, -28, 152, 28);
    copperGrad.addColorStop(0, "#7c3f1d");
    copperGrad.addColorStop(0.35, "#c96f32");
    copperGrad.addColorStop(0.65, "#9c4f21");
    copperGrad.addColorStop(1, "#5c2c12");
    ctx.fillStyle = copperGrad;
    ctx.fillRect(120, -28, 30, 56);

    // Copper winding lines
    ctx.strokeStyle = "rgba(255, 200, 145, 0.42)";
    ctx.lineWidth = 1.2;
    for (let wy = -23; wy <= 23; wy += 6) {
      ctx.beginPath();
      ctx.moveTo(120, wy);
      ctx.lineTo(150, wy);
      ctx.stroke();
    }

    // Inner magnetic pole shoe facing the flywheel
    ctx.fillStyle = "#3c526a";
    ctx.fillRect(108, -22, 12, 44);
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(108, -20);
    ctx.lineTo(108, 20);
    ctx.stroke();

    // Glowing energy indicator strip on outer coil housing
    ctx.fillStyle = coreColor;
    ctx.shadowColor = coreColor;
    ctx.shadowBlur = 10;
    ctx.fillRect(152, -16, 4, 32);
    ctx.shadowBlur = 0;

    // Subtle energy pulse arc toward flywheel rim
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(108, 0, 10 + pulse * 6, Math.PI * 0.65, Math.PI * 1.35);
    ctx.stroke();

    ctx.restore();
  };

  drawCoilBank(0, true);              // Right - Orange (-)
  drawCoilBank(Math.PI, false);       // Left  - Blue (+)
  drawCoilBank(-Math.PI / 2, false);  // Top   - Blue (+)
  drawCoilBank(Math.PI / 2, true);    // Bottom - Orange (-)

  // Subtle mechanical vibration during high torque / backspin
  const vibAmp =
    currentState === GAME_STATE.STARTED && torqueIntensity > 0.62
      ? (torqueIntensity - 0.6) * 3.0
      : 0;
  const vibX = vibAmp ? Math.sin(time * 0.07) * vibAmp : 0;
  const vibY = vibAmp ? Math.cos(time * 0.09) * vibAmp : 0;

  // Rotating metallic flywheel assembly
  ctx.save();
  ctx.translate(cx + vibX, cy + vibY);
  ctx.rotate(flywheelAngle);

  // Heavy outer metallic rim
  ctx.beginPath();
  ctx.arc(0, 0, 102, 0, Math.PI * 2);
  ctx.strokeStyle = "#2b3b4e";
  ctx.lineWidth = 18;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 111, 0, Math.PI * 2);
  ctx.strokeStyle = "#627f9c";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 93, 0, Math.PI * 2);
  ctx.strokeStyle = "#47607a";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Metallic flywheel spokes
  const spokeCount = 6;
  for (let i = 0; i < spokeCount; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / spokeCount);

    const spokeGrad = ctx.createLinearGradient(-10, 0, 10, 0);
    spokeGrad.addColorStop(0, "#1d2938");
    spokeGrad.addColorStop(0.5, "#4a637d");
    spokeGrad.addColorStop(1, "#1d2938");
    ctx.fillStyle = spokeGrad;

    ctx.beginPath();
    ctx.moveTo(-10, -24);
    ctx.lineTo(10, -24);
    ctx.lineTo(7, -94);
    ctx.lineTo(-7, -94);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#6e8eab";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Rim counterweight bolt
    ctx.fillStyle = "#88a6c2";
    ctx.beginPath();
    ctx.arc(0, -102, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Central rotating axle hub
  const axleGrad = ctx.createRadialGradient(-6, -6, 4, 0, 0, 32);
  axleGrad.addColorStop(0, "#6d8ba8");
  axleGrad.addColorStop(0.55, "#2d3f54");
  axleGrad.addColorStop(1, "#121b26");
  ctx.fillStyle = axleGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#7da2c4";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Axle keyway notch marks to emphasize rotation
  ctx.fillStyle = "#162230";
  ctx.fillRect(-4, -22, 8, 9);
  ctx.fillRect(-4, 13, 8, 9);

  // Inner glowing axle core
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(72, 214, 255, ${0.55 + pulse * 0.35})`;
  ctx.fill();
  ctx.strokeStyle = "#d2f4ff";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.restore();

  // Orbiting glowing energy particles around the assembly
  assemblyParticles.forEach((p) => {
    const a = p.angle + time * p.speed;
    const px = cx + Math.cos(a) * p.radius;
    const py = cy + Math.sin(a) * p.radius;
    ctx.beginPath();
    ctx.arc(px, py, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.isOrange
      ? `rgba(255, 160, 72, ${0.45 + pulse * 0.35})`
      : `rgba(92, 220, 255, ${0.45 + pulse * 0.35})`;
    ctx.fill();
  });

  // High-torque sparks flying off the flywheel rim
  torqueSparks.forEach((sp) => {
    if (sp.life <= 0) return;
    const sx = cx + Math.cos(sp.angle) * sp.radius;
    const sy = cy + Math.sin(sp.angle) * sp.radius;
    ctx.save();
    ctx.globalAlpha = Math.max(0, sp.life);
    ctx.fillStyle = sp.color;
    ctx.beginPath();
    ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  ctx.restore();
}

function drawPolarityBlock(block, time) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 0.003 + block.floatPhase);
  const floatOffset =
    Math.sin(time * block.floatSpeed + block.floatPhase) * block.floatAmplitude;
  const bx = block.x;
  const by = block.y + floatOffset;
  block.renderY = by;
  const s = block.size;
  const cx = bx + s / 2;
  const cy = by + s / 2;

  ctx.save();

  // Ambient pulsing energy aura behind the block
  const aura = ctx.createRadialGradient(cx, cy, s * 0.2, cx, cy, s * 0.92);
  aura.addColorStop(
    0,
    block.type === "positive"
      ? `rgba(56, 200, 255, ${0.26 + pulse * 0.16})`
      : `rgba(255, 102, 48, ${0.26 + pulse * 0.16})`
  );
  aura.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.92, 0, Math.PI * 2);
  ctx.fill();

  // Subtle orbiting energy particles around the block
  for (let i = 0; i < 6; i++) {
    const angle = time * 0.0012 + block.floatPhase + (i * Math.PI * 2) / 6;
    const dist = s * 0.62 + Math.sin(time * 0.002 + i) * 5;
    const px = cx + Math.cos(angle) * dist;
    const py = cy + Math.sin(angle) * dist;
    ctx.beginPath();
    ctx.arc(px, py, 1.8 + (i % 2) * 0.7, 0, Math.PI * 2);
    ctx.fillStyle =
      block.type === "positive"
        ? `rgba(120, 225, 255, ${0.45 + pulse * 0.35})`
        : `rgba(255, 155, 105, ${0.45 + pulse * 0.35})`;
    ctx.fill();
  }

  // Outer metallic casing
  ctx.shadowColor = block.glowColor;
  ctx.shadowBlur = 12 + pulse * 8;
  const bodyGrad = ctx.createLinearGradient(bx, by, bx, by + s);
  bodyGrad.addColorStop(0, block.fillTop);
  bodyGrad.addColorStop(1, block.fillBottom);
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(bx, by, s, s);

  ctx.strokeStyle = block.borderColor;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(bx, by, s, s);
  ctx.shadowBlur = 0;

  // Inner metallic plate (visually distinct between positive and negative)
  if (block.type === "positive") {
    ctx.strokeStyle = "rgba(130, 225, 255, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx + 7, by + 7, s - 14, s - 14);
  } else {
    // Chamfered inner frame for negative block
    const m = 8;
    const c = 8;
    ctx.strokeStyle = "rgba(255, 165, 120, 0.5)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(bx + m + c, by + m);
    ctx.lineTo(bx + s - m - c, by + m);
    ctx.lineTo(bx + s - m, by + m + c);
    ctx.lineTo(bx + s - m, by + s - m - c);
    ctx.lineTo(bx + s - m - c, by + s - m);
    ctx.lineTo(bx + m + c, by + s - m);
    ctx.lineTo(bx + m, by + s - m - c);
    ctx.lineTo(bx + m, by + m + c);
    ctx.closePath();
    ctx.stroke();
  }

  // Corner rivets
  ctx.fillStyle = block.type === "positive" ? "#8adfff" : "#ffb088";
  const rivetInset = 5;
  [
    [bx + rivetInset, by + rivetInset],
    [bx + s - rivetInset, by + rivetInset],
    [bx + rivetInset, by + s - rivetInset],
    [bx + s - rivetInset, by + s - rivetInset],
  ].forEach(([rx, ry]) => {
    ctx.beginPath();
    ctx.arc(rx, ry, 2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Glowing selection outline & corner brackets when active
  if (currentState === GAME_STATE.STARTED && selectedBlockType === block.type) {
    const flashBoost = switchFlashTimer > 0 ? switchFlashTimer / 18 : 0;
    const pad = 6 + flashBoost * 4;
    const bLen = 12;

    ctx.strokeStyle =
      block.type === "positive"
        ? `rgba(140, 238, 255, ${0.85 + flashBoost * 0.15})`
        : `rgba(255, 190, 145, ${0.85 + flashBoost * 0.15})`;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = block.primaryColor;
    ctx.shadowBlur = 14 + flashBoost * 10;

    ctx.beginPath();
    // Top-left
    ctx.moveTo(bx - pad, by - pad + bLen);
    ctx.lineTo(bx - pad, by - pad);
    ctx.lineTo(bx - pad + bLen, by - pad);
    // Top-right
    ctx.moveTo(bx + s + pad - bLen, by - pad);
    ctx.lineTo(bx + s + pad, by - pad);
    ctx.lineTo(bx + s + pad, by - pad + bLen);
    // Bottom-right
    ctx.moveTo(bx + s + pad, by + s + pad - bLen);
    ctx.lineTo(bx + s + pad, by + s + pad);
    ctx.lineTo(bx + s + pad - bLen, by + s + pad);
    // Bottom-left
    ctx.moveTo(bx - pad + bLen, by + s + pad);
    ctx.lineTo(bx - pad, by + s + pad);
    ctx.lineTo(bx - pad, by + s + pad - bLen);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // Glowing polarity symbol (+ or −)
  ctx.fillStyle = block.symbolColor;
  ctx.shadowColor = block.primaryColor;
  ctx.shadowBlur = 12 + pulse * 6;
  ctx.font = '800 38px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(block.polarity, cx, cy + 2);
  ctx.shadowBlur = 0;

  ctx.restore();
}

function drawEnergyBridge(time) {
  if (
    (currentState !== GAME_STATE.STARTED &&
      currentState !== GAME_STATE.LEVEL_COMPLETE) ||
    bridgeActivationProgress <= 0.01
  ) {
    return;
  }

  const p = getBlockCenter(positiveBlock, true);
  const n = getBlockCenter(negativeBlock, true);
  const dx = n.x - p.x;
  const dy = n.y - p.y;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;

  const angle = Math.atan2(dy, dx);
  const pulse = 0.5 + 0.5 * Math.sin(time * 0.008);
  const prog = bridgeActivationProgress;
  const flash = bridgeFlashTimer / 28;

  // Draw expanding beam centered between the two blocks during activation
  const midX = (p.x + n.x) / 2;
  const midY = (p.y + n.y) / 2;
  const halfSpan = (len / 2) * prog;

  ctx.save();
  ctx.translate(midX, midY);
  ctx.rotate(angle);

  // Outer energy field glow
  const fieldGrad = ctx.createLinearGradient(0, -24, 0, 24);
  fieldGrad.addColorStop(0, "rgba(0, 180, 255, 0)");
  fieldGrad.addColorStop(0.5, `rgba(48, 208, 255, ${(0.28 + pulse * 0.14 + flash * 0.35) * prog})`);
  fieldGrad.addColorStop(1, "rgba(0, 180, 255, 0)");
  ctx.fillStyle = fieldGrad;
  ctx.fillRect(-halfSpan, -24, halfSpan * 2, 48);

  // Solid energy bridge deck / rails
  ctx.fillStyle = `rgba(18, 92, 152, ${(0.58 + flash * 0.3) * prog})`;
  ctx.fillRect(-halfSpan, -10, halfSpan * 2, 20);

  ctx.strokeStyle = `rgba(110, 232, 255, ${(0.85 + pulse * 0.15) * prog})`;
  ctx.lineWidth = 2;
  ctx.shadowColor = "#38d6ff";
  ctx.shadowBlur = 12 + pulse * 8 + flash * 16;

  // Upper & lower energy containment rails
  ctx.beginPath();
  ctx.moveTo(-halfSpan, -10);
  ctx.lineTo(halfSpan, -10);
  ctx.moveTo(-halfSpan, 10);
  ctx.lineTo(halfSpan, 10);
  ctx.stroke();

  // Central bright core beam
  ctx.strokeStyle = `rgba(225, 250, 255, ${(0.82 + flash * 0.18) * prog})`;
  ctx.lineWidth = 3 + pulse * 1.5;
  ctx.beginPath();
  ctx.moveTo(-halfSpan, 0);
  ctx.lineTo(halfSpan, 0);
  ctx.stroke();

  // Electrical pulses traveling along the bridge
  ctx.strokeStyle = `rgba(120, 240, 255, ${0.78 * prog})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  const segments = Math.max(6, Math.floor((halfSpan * 2) / 18));
  for (let i = 0; i <= segments; i++) {
    const x = -halfSpan + (i / segments) * (halfSpan * 2);
    const wave =
      i === 0 || i === segments
        ? 0
        : Math.sin(time * 0.018 + i * 1.7) * (5 + pulse * 2);
    if (i === 0) ctx.moveTo(x, wave);
    else ctx.lineTo(x, wave);
  }
  ctx.stroke();

  // Flowing glowing particles along the bridge
  ctx.shadowBlur = 8;
  bridgeParticles.forEach((bp) => {
    bp.t = (bp.t + bp.speed * bp.direction + 1) % 1;
    const px = -halfSpan + bp.t * (halfSpan * 2);
    const py = bp.offset * Math.sin(time * 0.006 + bp.t * Math.PI * 2);
    ctx.beginPath();
    ctx.arc(px, py, bp.size, 0, Math.PI * 2);
    ctx.fillStyle =
      bp.direction > 0
        ? `rgba(145, 238, 255, ${0.85 * prog})`
        : `rgba(255, 178, 120, ${0.78 * prog})`;
    ctx.fill();
  });

  // Activation flash ring at bridge center
  if (flash > 0.02) {
    const radius = 18 + (1 - flash) * 58;
    ctx.strokeStyle = `rgba(195, 248, 255, ${flash * 0.9})`;
    ctx.lineWidth = 3 * flash;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.shadowBlur = 0;
  ctx.restore();

  // Anchor glow nodes where the bridge attaches to each block
  if (prog > 0.4) {
    [
      { pt: p, color: "#6ce3ff" },
      { pt: n, color: "#ff9d66" },
    ].forEach(({ pt, color }) => {
      ctx.save();
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4 + pulse * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }
}

function drawElevationTarget(time) {
  if (currentState !== GAME_STATE.STARTED) return;

  const t = ELEVATION_TARGET;
  const cx = t.x + t.width / 2;
  const cy = t.y + t.height / 2;
  const pulse = 0.5 + 0.5 * Math.sin(time * 0.004);
  const reached = levelCompleteTimer > 0 || level1Complete;

  ctx.save();

  // Subtle vertical shaft guide line below target
  ctx.strokeStyle = reached
    ? "rgba(95, 255, 185, 0.45)"
    : "rgba(90, 210, 255, 0.22)";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(cx, t.y + t.height);
  ctx.lineTo(cx, START_PLATFORM_Y);
  ctx.stroke();
  ctx.setLineDash([]);

  // Pulsing glow halo
  const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 56);
  halo.addColorStop(
    0,
    reached
      ? `rgba(88, 255, 180, ${0.38 + pulse * 0.2})`
      : `rgba(68, 215, 255, ${0.22 + pulse * 0.14})`
  );
  halo.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.fill();

  // Target beacon box
  ctx.fillStyle = reached ? "rgba(18, 68, 48, 0.88)" : "rgba(12, 32, 54, 0.86)";
  ctx.strokeStyle = reached ? "#75ffbe" : "#62dcff";
  ctx.lineWidth = 2;
  ctx.shadowColor = reached ? "#4fffad" : "#38cfff";
  ctx.shadowBlur = 10 + pulse * 8;
  ctx.fillRect(t.x, t.y, t.width, t.height);
  ctx.strokeRect(t.x, t.y, t.width, t.height);
  ctx.shadowBlur = 0;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '800 10px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillStyle = reached ? "#b8ffe0" : "#b8eeff";
  ctx.fillText("TARGET", cx, cy - 6);
  ctx.font = '700 11px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillStyle = reached ? "#6cffbc" : "#56dcff";
  ctx.fillText(`${t.targetMeters.toFixed(1)} m`, cx, cy + 8);

  ctx.restore();
}

function drawLevel2SplitLaneEnvironment(time) {
  if (currentState !== GAME_STATE.STARTED || activeLevel !== 2) return;

  const pulse = 0.5 + 0.5 * Math.sin(time * 0.0035);
  ctx.save();

  // Subtle lane color tints to distinguish Left Lane (cyan) and Right Lane (orange)
  ctx.fillStyle = "rgba(32, 130, 210, 0.07)";
  ctx.fillRect(82, 108, CANVAS_WIDTH / 2 - 86, WATER_LEVEL - 108);

  ctx.fillStyle = "rgba(215, 105, 42, 0.07)";
  ctx.fillRect(CANVAS_WIDTH / 2 + 4, 108, CANVAS_WIDTH / 2 - 86, WATER_LEVEL - 108);

  // Illuminated vertical split-lane center divider (behind flywheel hub)
  ctx.strokeStyle = `rgba(110, 215, 255, ${0.28 + pulse * 0.16})`;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(CANVAS_WIDTH / 2, 108);
  ctx.lineTo(CANVAS_WIDTH / 2, 180);
  ctx.moveTo(CANVAS_WIDTH / 2, 376);
  ctx.lineTo(CANVAS_WIDTH / 2, WATER_LEVEL - 6);
  ctx.stroke();
  ctx.setLineDash([]);

  // Lane labels
  ctx.font = '800 11px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(115, 220, 255, 0.85)";
  ctx.fillText("LEFT LANE", 246, 114);
  ctx.fillStyle = "rgba(255, 175, 110, 0.85)";
  ctx.fillText("RIGHT LANE", 654, 114);

  // Draw lane elevation indicators & target beacons
  const drawLaneBeacon = (target, label, color, glowRgba) => {
    const cx = target.x + target.width / 2;
    const cy = target.y + target.height / 2;

    ctx.strokeStyle = glowRgba;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(cx, target.y + target.height);
    ctx.lineTo(cx, START_PLATFORM_Y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "rgba(10, 24, 42, 0.88)";
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.shadowColor = color;
    ctx.shadowBlur = 8 + pulse * 6;
    ctx.fillRect(target.x, target.y, target.width, target.height);
    ctx.strokeRect(target.x, target.y, target.width, target.height);
    ctx.shadowBlur = 0;

    ctx.fillStyle = color;
    ctx.font = '800 9px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillText(label, cx, cy - 6);
    ctx.font = '700 11px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillText(`${target.targetMeters.toFixed(1)} m`, cx, cy + 8);
  };

  drawLaneBeacon(LEFT_LANE_TARGET, "LEFT TARGET", "#62dcff", "rgba(98, 220, 255, 0.25)");
  drawLaneBeacon(RIGHT_LANE_TARGET, "RIGHT TARGET", "#ff9d5c", "rgba(255, 157, 92, 0.25)");

  ctx.restore();
}

function drawLaneBridge(blockA, blockB, progress, flash, time) {
  if (progress <= 0.01) return;

  const p = getBlockCenter(blockA, true);
  const n = getBlockCenter(blockB, true);
  const dx = n.x - p.x;
  const dy = n.y - p.y;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;

  const angle = Math.atan2(dy, dx);
  const midX = (p.x + n.x) / 2;
  const midY = (p.y + n.y) / 2;
  const halfSpan = (len / 2) * progress;
  const pulse = 0.5 + 0.5 * Math.sin(time * 0.008);

  ctx.save();
  ctx.translate(midX, midY);
  ctx.rotate(angle);

  ctx.fillStyle = `rgba(18, 92, 152, ${(0.58 + (flash / 24) * 0.3) * progress})`;
  ctx.fillRect(-halfSpan, -9, halfSpan * 2, 18);

  ctx.strokeStyle = `rgba(110, 232, 255, ${(0.85 + pulse * 0.15) * progress})`;
  ctx.lineWidth = 2;
  ctx.shadowColor = "#38d6ff";
  ctx.shadowBlur = 10 + pulse * 6;
  ctx.beginPath();
  ctx.moveTo(-halfSpan, -9);
  ctx.lineTo(halfSpan, -9);
  ctx.moveTo(-halfSpan, 9);
  ctx.lineTo(halfSpan, 9);
  ctx.stroke();

  ctx.strokeStyle = `rgba(225, 250, 255, ${0.85 * progress})`;
  ctx.lineWidth = 2.5 + pulse;
  ctx.beginPath();
  ctx.moveTo(-halfSpan, 0);
  ctx.lineTo(halfSpan, 0);
  ctx.stroke();

  ctx.restore();
}

function drawPolarityBlocks(time) {
  if (activeLevel === 1) {
    drawElevationTarget(time);
  } else if (activeLevel === 2) {
    drawLevel2SplitLaneEnvironment(time);
    drawLaneBridge(level2Blocks[0], level2Blocks[1], leftBridgeProgress, leftBridgeFlash, time);
    drawLaneBridge(level2Blocks[2], level2Blocks[3], rightBridgeProgress, rightBridgeFlash, time);
    level2Blocks.forEach((blk, idx) => {
      drawPolarityBlock(blk, time);
      if (currentState === GAME_STATE.STARTED && idx === selectedLevel2BlockIndex) {
        const by = blk.renderY ?? blk.y;
        ctx.save();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.strokeRect(blk.x - 4, by - 4, blk.size + 8, blk.size + 8);
        ctx.restore();
      }
    });
    return;
  }

  // Subtle contact glow when positive and negative blocks touch
  if (currentState === GAME_STATE.STARTED && blockToBlockTouching) {
    const px = positiveBlock.x + positiveBlock.size / 2;
    const py = (positiveBlock.renderY ?? positiveBlock.y) + positiveBlock.size / 2;
    const nx = negativeBlock.x + negativeBlock.size / 2;
    const ny = (negativeBlock.renderY ?? negativeBlock.y) + negativeBlock.size / 2;
    const midX = (px + nx) / 2;
    const midY = (py + ny) / 2;

    const glow = ctx.createRadialGradient(midX, midY, 4, midX, midY, 54);
    glow.addColorStop(0, "rgba(210, 245, 255, 0.72)");
    glow.addColorStop(0.45, "rgba(95, 200, 255, 0.35)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(midX, midY, 54, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw the glowing energy bridge behind the blocks so nodes attach cleanly
  drawEnergyBridge(time);

  drawPolarityBlock(positiveBlock, time);
  drawPolarityBlock(negativeBlock, time);
}

function drawGlowingParticles(time) {
  particles.forEach((p) => {
    p.y -= p.speedY;
    if (p.y < 52) {
      p.y = WATER_LEVEL - 8;
    }

    const px = p.x + Math.sin(time * 0.001 + p.driftPhase) * 10;
    const twinkle = 0.65 + 0.35 * Math.sin(time * 0.003 + p.driftPhase);

    ctx.beginPath();
    ctx.arc(px, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(110, 225, 255, ${p.alpha * twinkle})`;
    ctx.fill();
  });

  // Floating water droplets above the water channel surface
  waterDroplets.forEach((d) => {
    d.y -= d.vy;
    d.life += 0.012;
    if (d.life >= 1 || d.y < WATER_LEVEL - 46) {
      d.life = 0;
      d.y = WATER_LEVEL - 2;
      d.x = 100 + Math.random() * (CANVAS_WIDTH - 200);
    }
    const alpha = Math.sin(d.life * Math.PI) * 0.55;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(120, 232, 255, ${alpha})`;
    ctx.fill();
  });

  if (currentState === GAME_STATE.LEVEL_COMPLETE || currentState === GAME_STATE.LEVEL_2_COMPLETE) {
    celebrationParticles.forEach((cp) => {
      cp.x += cp.vx;
      cp.y += cp.vy;
      if (cp.y < 48 || cp.x < 84 || cp.x > CANVAS_WIDTH - 84) {
        cp.x = 180 + Math.random() * (CANVAS_WIDTH - 360);
        cp.y = WATER_LEVEL - 24;
      }
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, cp.radius, 0, Math.PI * 2);
      ctx.fillStyle = cp.color;
      ctx.fill();
    });
  }
}

function drawFrameAndLabel() {
  ctx.strokeStyle = "#3f5772";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, CANVAS_WIDTH - 2, CANVAS_HEIGHT - 2);

  ctx.save();
  ctx.font = '600 13px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillStyle = "rgba(195, 232, 255, 0.9)";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText("DYNAMO HYPSOMETER", 92, 21);

  ctx.beginPath();
  ctx.arc(80, 21, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = "#52d1ff";
  ctx.fill();

  if (currentState === GAME_STATE.STARTED) {
    // Selected polarity HUD in top center
    const isPos = selectedBlockType === "positive";
    ctx.textAlign = "center";
    ctx.font = '700 12px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillStyle = isPos ? "#70dbff" : "#ff9a68";
    ctx.fillText(
      `SELECTED: ${isPos ? "POSITIVE (+)" : "NEGATIVE (\u2212)"}`,
      CANVAS_WIDTH / 2,
      21
    );

    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(155, 212, 245, 0.78)";
    ctx.font = '500 12px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillText("ESC: TITLE MENU", CANVAS_WIDTH - 90, 21);

    // Phase 9 Polarity, Match & Bridge Status HUD bar
    ctx.fillStyle = "rgba(8, 16, 28, 0.78)";
    ctx.strokeStyle = bridgeActive
      ? "rgba(82, 224, 255, 0.7)"
      : "rgba(70, 115, 155, 0.45)";
    ctx.lineWidth = 1;
    const hudX = 96;
    const hudY = 48;
    const hudW = CANVAS_WIDTH - 192;
    const hudH = 26;
    ctx.fillRect(hudX, hudY, hudW, hudH);
    ctx.strokeRect(hudX, hudY, hudW, hudH);

    ctx.font = '700 11px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.textBaseline = "middle";

    // Positive polarity status
    ctx.textAlign = "left";
    ctx.fillStyle = matchDetected ? "#7aeaff" : "#56bfe8";
    ctx.fillText(
      `+ POS: ${matchDetected ? "MATCHED" : "READY"}`,
      hudX + 12,
      hudY + hudH / 2
    );

    // Negative polarity status
    ctx.fillStyle = matchDetected ? "#ffb17a" : "#e88656";
    ctx.fillText(
      `\u2212 NEG: ${matchDetected ? "MATCHED" : "READY"}`,
      hudX + 146,
      hudY + hudH / 2
    );

    // Matching status
    ctx.textAlign = "center";
    ctx.fillStyle = matchDetected ? "#6ef5b8" : "rgba(180, 212, 238, 0.82)";
    ctx.fillText(
      matchDetected
        ? "MATCH DETECTED"
        : `TOO FAR APART (${Math.round(bridgeDistance)}px)`,
      CANVAS_WIDTH / 2 + 40,
      hudY + hudH / 2
    );

    // Bridge status
    ctx.textAlign = "right";
    ctx.fillStyle = bridgeActive ? "#5ceeff" : "rgba(165, 192, 214, 0.75)";
    ctx.fillText(
      `BRIDGE: ${bridgeActive ? "ACTIVE" : "INACTIVE"}`,
      hudX + hudW - 12,
      hudY + hudH / 2
    );

    // Short activation / active feedback banner
    if (bridgeActive) {
      const bannerAlpha = bridgeFlashTimer > 0 ? 0.96 : 0.86;
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = '800 12px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.fillStyle = `rgba(110, 245, 255, ${bannerAlpha})`;
      ctx.shadowColor = "#2cc8ff";
      ctx.shadowBlur = bridgeFlashTimer > 0 ? 14 : 6;
      ctx.fillText("BRIDGE ACTIVATED", CANVAS_WIDTH / 2, CANVAS_HEIGHT - 36);
      ctx.restore();
    } else if (collisionDetected || collisionFlashTimer > 0) {
      ctx.save();
      ctx.fillStyle = "rgba(255, 195, 90, 0.92)";
      ctx.font = '700 11px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("COLLISION DETECTED", CANVAS_WIDTH / 2, CANVAS_HEIGHT - 36);
      ctx.restore();
    }

    if (activeLevel === 1) {
      // Phase 10 & 12 Guided Tutorial Step & Elevation Progress bar
      const stepIndex = getCurrentTutorialStep();
      const totalSteps = TUTORIAL_STEPS.length;
      ctx.fillStyle = "rgba(8, 16, 28, 0.84)";
      ctx.strokeStyle =
        levelCompleteTimer > 0
          ? "rgba(95, 255, 185, 0.72)"
          : "rgba(70, 155, 205, 0.5)";
      ctx.lineWidth = 1;
      ctx.fillRect(96, 80, CANVAS_WIDTH - 192, 24);
      ctx.strokeRect(96, 80, CANVAS_WIDTH - 192, 24);

      // Compact tutorial step indicator pips (completed = green, active = cyan)
      for (let i = 0; i < totalSteps; i++) {
        const pipX = 108 + i * 11;
        const pipY = 92;
        ctx.beginPath();
        ctx.arc(pipX, pipY, 3.2, 0, Math.PI * 2);
        if (i < stepIndex || level1Complete) {
          ctx.fillStyle = "#6cffbc";
        } else if (i === stepIndex) {
          ctx.fillStyle = "#5ee4ff";
        } else {
          ctx.fillStyle = "rgba(100, 132, 162, 0.45)";
        }
        ctx.fill();
      }

      ctx.textBaseline = "middle";
      ctx.font = '700 10px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.textAlign = "left";
      ctx.fillStyle = "#79e4ff";
      ctx.fillText(`(${stepIndex + 1}/${totalSteps})`, 166, 92);

      ctx.font = '600 11px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.fillStyle = "#d8f2ff";
      ctx.fillText(TUTORIAL_STEPS[stepIndex], 200, 92);

      // Slim elevation progress bar + numeric readout
      const barW = 92;
      const barH = 5;
      const barX = CANVAS_WIDTH - 108 - barW - 144;
      const barY = 90;
      ctx.fillStyle = "rgba(26, 48, 72, 0.9)";
      ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = levelCompleteTimer > 0 ? "#6cffbc" : "#56dcff";
      ctx.fillRect(barX, barY, barW * elevationProgress, barH);

      ctx.textAlign = "right";
      ctx.fillStyle = levelCompleteTimer > 0 ? "#75ffbe" : "#6edaff";
      ctx.fillText(
        `ELEVATION: ${elevationMeters.toFixed(1)} / ${ELEVATION_TARGET.targetMeters.toFixed(1)} m`,
        CANVAS_WIDTH - 108,
        92
      );
    } else {
      // Phase 13 & 14 Level 2 HUD bar
      ctx.fillStyle = "rgba(8, 16, 28, 0.84)";
      ctx.strokeStyle =
        leftBridgeActive && rightBridgeActive
          ? "rgba(95, 255, 185, 0.78)"
          : "rgba(95, 200, 255, 0.55)";
      ctx.lineWidth = 1;
      ctx.fillRect(96, 80, CANVAS_WIDTH - 192, 24);
      ctx.strokeRect(96, 80, CANVAS_WIDTH - 192, 24);

      ctx.textBaseline = "middle";
      ctx.font = '700 10px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.textAlign = "left";
      ctx.fillStyle = leftBridgeActive ? "#6cffbc" : "#79e0ff";
      ctx.fillText(
        `LEFT BRIDGE: ${leftBridgeActive ? "ACTIVE" : "INACTIVE"}  (${leftLaneElevation.toFixed(1)}/${LEFT_LANE_TARGET.targetMeters.toFixed(1)}m)`,
        108,
        92
      );

      ctx.textAlign = "right";
      ctx.fillStyle = rightBridgeActive ? "#6cffbc" : "#ffb074";
      ctx.fillText(
        `RIGHT BRIDGE: ${rightBridgeActive ? "ACTIVE" : "INACTIVE"}  (${rightLaneElevation.toFixed(1)}/${RIGHT_LANE_TARGET.targetMeters.toFixed(1)}m)`,
        CANVAS_WIDTH - 108,
        92
      );

      if (backspinState === "warning") {
        ctx.save();
        ctx.textAlign = "center";
        ctx.font = '800 12px system-ui, -apple-system, "Segoe UI", sans-serif';
        ctx.fillStyle = "#ffcb66";
        ctx.shadowColor = "#ff9922";
        ctx.shadowBlur = 10;
        ctx.fillText("WARNING: BACKSPIN INCOMING", CANVAS_WIDTH / 2, CANVAS_HEIGHT - 36);
        ctx.restore();
      } else if (backspinState === "active") {
        ctx.save();
        ctx.textAlign = "center";
        ctx.font = '800 12px system-ui, -apple-system, "Segoe UI", sans-serif';
        ctx.fillStyle = "#ff8559";
        ctx.shadowColor = "#ff5522";
        ctx.shadowBlur = 12;
        ctx.fillText("BACKSPIN ACTIVE \u2014 HOLD POSITION", CANVAS_WIDTH / 2, CANVAS_HEIGHT - 36);
        ctx.restore();
      } else if (leftBridgeActive && rightBridgeActive) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.font = '800 13px system-ui, -apple-system, "Segoe UI", sans-serif';
        ctx.fillStyle = "#7dffbe";
        ctx.shadowColor = "#3bffa6";
        ctx.shadowBlur = 12;
        ctx.fillText("BOTH BRIDGES ACTIVE", CANVAS_WIDTH / 2, CANVAS_HEIGHT - 36);
        ctx.restore();
      }

      // Overall progress & timer readout centered in the top Level 2 bar
      const overallPct = Math.round(
        ((leftLaneElevation / LEFT_LANE_TARGET.targetMeters) * 0.5 +
          (rightLaneElevation / RIGHT_LANE_TARGET.targetMeters) * 0.5) *
          100
      );
      const secs = Math.floor(level2ElapsedFrames / 60);
      ctx.textAlign = "center";
      ctx.font = '700 10px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.fillStyle = "#c8ecff";
      ctx.fillText(`PROGRESS: ${overallPct}%  |  TIME: ${secs}s`, CANVAS_WIDTH / 2, 92);
    }

    // Phase 16 compact torque indicator bar in top HUD
    const torquePct = Math.round(torqueIntensity * 100);
    const tBarX = 96;
    const tBarY = CANVAS_HEIGHT - 22;
    const tBarW = 78;
    const tBarH = 6;
    ctx.textAlign = "left";
    ctx.font = '700 10px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillStyle = torqueIntensity > 0.65 ? "#ff9d5c" : "#74dfff";
    ctx.fillText(`TORQUE: ${torquePct}%`, tBarX, tBarY - 6);
    ctx.fillStyle = "rgba(18, 34, 54, 0.85)";
    ctx.fillRect(tBarX, tBarY, tBarW, tBarH);
    ctx.fillStyle = torqueIntensity > 0.65 ? "#ff7b3b" : "#44d4ff";
    ctx.fillRect(tBarX, tBarY, tBarW * torqueIntensity, tBarH);

    // Phase 18 bottom-right live score, best score & MM:SS timer readout
    const curScore = activeLevel === 1 ? level1Score : level2Score;
    const bestScore =
      activeLevel === 1
        ? gameProgress.bestScoreLevel1 || 0
        : gameProgress.bestScoreLevel2 || 0;
    const elapsedStr = formatTimeMMSS(
      activeLevel === 1 ? level1ElapsedFrames : level2ElapsedFrames
    );
    ctx.textAlign = "right";
    ctx.font = '700 10px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillStyle = "#9be8ff";
    ctx.fillText(
      `LVL ${activeLevel}  |  SCORE: ${curScore}  |  BEST: ${bestScore}  |  ${elapsedStr}`,
      CANVAS_WIDTH - 96,
      CANVAS_HEIGHT - 16
    );

    // Subtle bottom controls hint bar inside the water channel edge
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(185, 224, 248, 0.75)";
    ctx.font = '500 11px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillText(
      "ARROWS / DRAG: MOVE  \u2022  SPACE: SWITCH BLOCK  \u2022  ESC: TITLE",
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT - 16
    );
  }
  ctx.restore();
}

function render(time = 0) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawBackdrop(time);
  drawTurbineMachinery(time);
  drawPipesAndCables();
  drawAtmosphericLighting(time);
  drawWallsAndPlatforms(time);
  drawFlywheelCoilAssembly(time);
  drawPolarityBlocks(time);
  drawWaterChannel(time);
  drawGlowingParticles(time);
  drawFrameAndLabel();
}

function updateFlywheelPhysics() {
  const isLevelCompleted =
    currentState === GAME_STATE.LEVEL_COMPLETE ||
    currentState === GAME_STATE.LEVEL_2_COMPLETE;

  let targetVelocity = 0.016;
  let targetTorque = 0.22;

  if (isLevelCompleted) {
    targetVelocity = 0.004;
    targetTorque = 0.08;
  } else if (activeLevel === 2 && currentState === GAME_STATE.STARTED) {
    if (backspinState === "warning") {
      targetVelocity = 0.028;
      targetTorque = 0.68;
    } else if (backspinState === "active") {
      targetVelocity = -0.042;
      targetTorque = 0.95;
    } else if (leftBridgeActive && rightBridgeActive) {
      targetVelocity = 0.032;
      targetTorque = 0.58;
    } else if (leftBridgeActive || rightBridgeActive) {
      targetVelocity = 0.024;
      targetTorque = 0.42;
    }
  } else if (activeLevel === 1 && currentState === GAME_STATE.STARTED) {
    if (bridgeActive) {
      targetVelocity = 0.028;
      targetTorque = 0.52;
    }
  }

  // Smooth acceleration/deceleration without visual jumps
  flywheelAngularVelocity += (targetVelocity - flywheelAngularVelocity) * 0.05;
  torqueIntensity += (targetTorque - torqueIntensity) * 0.06;
  flywheelAngle += flywheelAngularVelocity;

  // Lightweight spark bursts during high-torque moments
  torqueSparks.forEach((sp, i) => {
    if (sp.life > 0) {
      sp.radius += sp.speed;
      sp.life -= 0.05;
    } else if (torqueIntensity > 0.62 && Math.random() < 0.04) {
      sp.angle = flywheelAngle + (i * Math.PI * 2) / torqueSparks.length;
      sp.radius = 104;
      sp.life = 1;
    }
  });
}

function animate(time) {
  if (currentState !== GAME_STATE.PAUSED) {
    updateSelectedBlockMovement();
    updateFlywheelPhysics();
  }
  render(time);
  animationFrameId = window.requestAnimationFrame(animate);
}

function handleResize() {
  if (canvas.width !== CANVAS_WIDTH || canvas.height !== CANVAS_HEIGHT) {
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
  }
  render(performance.now());
}

window.addEventListener("resize", handleResize);
updateMenuSelection();
animationFrameId = window.requestAnimationFrame(animate);
