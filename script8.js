const NEXT_PAGE = "index9.html";

/* ============================================================
   Shared ambience: falling hearts, custom cursor, music
   ============================================================ */
const heartsBg = document.getElementById("heartsBg");
const bgMusic = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");
const nextBtn = document.getElementById("nextBtn");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isFineMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (isFineMouse && !reduceMotion) {
  const customCursor = document.getElementById("customCursor");
  const sparkleLayer = document.getElementById("sparkleLayer");
  const SPARKLE_CHARS = ["✦", "✧", "❋"];
  let lastSparkle = 0;

  document.addEventListener("mousemove", (e) => {
    customCursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
    const now = performance.now();
    if (now - lastSparkle > 60) {
      lastSparkle = now;
      spawnSparkle(e.clientX, e.clientY);
    }
  });

  function spawnSparkle(x, y) {
    const sparkle = document.createElement("span");
    sparkle.className = "sparkle";
    sparkle.textContent = SPARKLE_CHARS[Math.floor(Math.random() * SPARKLE_CHARS.length)];
    sparkle.style.left = x + (Math.random() * 12 - 6) + "px";
    sparkle.style.top = y + (Math.random() * 12 - 6) + "px";
    sparkleLayer.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 700);
  }
}

const HEART_CHARS = ["❤", "💕", "💗"];
const MAX_HEARTS = 16;

function spawnFallingHeart() {
  if (heartsBg.childElementCount >= MAX_HEARTS) return;
  const heart = document.createElement("span");
  heart.className = "heart-fall-piece";
  heart.textContent = HEART_CHARS[Math.floor(Math.random() * HEART_CHARS.length)];
  heart.style.fontSize = 14 + Math.random() * 14 + "px";
  heart.style.left = Math.random() * 100 + "vw";
  const duration = 9 + Math.random() * 6;
  heart.style.animationDuration = duration + "s";
  heartsBg.appendChild(heart);
  setTimeout(() => heart.remove(), duration * 1000);
}
setInterval(spawnFallingHeart, 800);
for (let i = 0; i < 8; i++) setTimeout(spawnFallingHeart, i * 350);

const SAVED_MUSIC_KEY = "loveSiteMusicState";
bgMusic.volume = 0.5;
const savedMusic = JSON.parse(localStorage.getItem(SAVED_MUSIC_KEY) || "null");
if (savedMusic && typeof savedMusic.time === "number") {
  bgMusic.currentTime = savedMusic.time;
}
const startPaused = savedMusic ? savedMusic.paused : false;

if (!startPaused) {
  bgMusic.play().catch(() => {
    const startOnInteraction = () => {
      bgMusic.play().catch(() => {});
      document.removeEventListener("click", startOnInteraction);
      document.removeEventListener("touchstart", startOnInteraction);
    };
    document.addEventListener("click", startOnInteraction);
    document.addEventListener("touchstart", startOnInteraction);
  });
} else {
  musicToggle.classList.add("muted");
}

musicToggle.addEventListener("click", (e) => {
  e.stopPropagation();
  if (bgMusic.paused) {
    bgMusic.play().catch(() => {});
    musicToggle.classList.remove("muted");
  } else {
    bgMusic.pause();
    musicToggle.classList.add("muted");
  }
});

function saveMusicState() {
  localStorage.setItem(
    SAVED_MUSIC_KEY,
    JSON.stringify({ time: bgMusic.currentTime, paused: bgMusic.paused })
  );
}
window.addEventListener("beforeunload", saveMusicState);

nextBtn.addEventListener("click", () => {
  saveMusicState();
  stopCameraStream();
  window.location.href = NEXT_PAGE;
});

/* ============================================================
   Love Booth
   ============================================================ */
const modeBoxes = document.querySelectorAll(".mode-box");
const boothScreen = document.getElementById("boothScreen");
const videoPreview = document.getElementById("videoPreview");
const galleryPreview = document.getElementById("galleryPreview");
const stickerOverlay = document.getElementById("stickerOverlay");
const countdownDisplay = document.getElementById("countdownDisplay");
const galleryPrompt = document.getElementById("galleryPrompt");
const cameraError = document.getElementById("cameraError");
const galleryInput = document.getElementById("galleryInput");
const filterSelect = document.getElementById("filterSelect");
const stickerSelect = document.getElementById("stickerSelect");
const captureBtn = document.getElementById("captureBtn");
const retakeBtn = document.getElementById("retakeBtn");
const resultArea = document.getElementById("resultArea");
const workCanvas = document.getElementById("workCanvas");

const FILTER_CSS = {
  none: "none",
  "soft-pink": "saturate(1.35) brightness(1.06) sepia(0.16) hue-rotate(-10deg)",
  "dreamy-glow": "brightness(1.18) contrast(0.92) saturate(1.12) blur(0.4px)",
  "vintage-love": "sepia(0.5) contrast(0.92) brightness(0.96) saturate(1.2)",
  "warm-sunset": "sepia(0.32) saturate(1.45) hue-rotate(-20deg) brightness(1.05)",
  bw: "grayscale(1)"
};

const STICKER_EMOJI = {
  none: null,
  heart: "❤️",
  rose: "🌹",
  teddy: "🧸",
  letter: "💌",
  sparkles: "✨",
  moon: "🌙",
  stars: "⭐"
};

let currentMode = "single";
let cameraStream = null;
let cameraReady = false;
let galleryImage = null; // HTMLImageElement chosen from gallery
let capturing = false;

/* ---------- Filter / sticker live preview ---------- */
function applyFilterClass(el) {
  Object.keys(FILTER_CSS).forEach((key) => el.classList.remove("filter-" + key));
  const val = filterSelect.value;
  if (val !== "none") el.classList.add("filter-" + val);
}

function getBorderPositions(width, height, spacing) {
  const positions = [];
  for (let x = spacing / 2; x < width; x += spacing) positions.push({ x, y: spacing / 2 });
  for (let x = spacing / 2; x < width; x += spacing) positions.push({ x, y: height - spacing / 2 });
  for (let y = spacing / 2; y < height; y += spacing) positions.push({ x: spacing / 2, y });
  for (let y = spacing / 2; y < height; y += spacing) positions.push({ x: width - spacing / 2, y });
  return positions;
}

function renderStickerOverlayPreview() {
  stickerOverlay.innerHTML = "";
  const emoji = STICKER_EMOJI[stickerSelect.value];
  if (!emoji) return;
  const rect = boothScreen.getBoundingClientRect();
  const spacing = Math.max(38, rect.width / 9);
  const positions = getBorderPositions(rect.width, rect.height, spacing);
  positions.forEach((p) => {
    const span = document.createElement("span");
    span.textContent = emoji;
    span.style.left = p.x + "px";
    span.style.top = p.y + "px";
    stickerOverlay.appendChild(span);
  });
}

filterSelect.addEventListener("change", () => {
  applyFilterClass(videoPreview);
  applyFilterClass(galleryPreview);
});
stickerSelect.addEventListener("change", renderStickerOverlayPreview);
window.addEventListener("resize", renderStickerOverlayPreview);

/* ---------- Camera ---------- */
async function startCamera() {
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
    videoPreview.srcObject = cameraStream;
    cameraReady = true;
    cameraError.classList.remove("visible");
  } catch (err) {
    cameraReady = false;
    cameraError.classList.add("visible");
  }
}

function stopCameraStream() {
  if (cameraStream) {
    cameraStream.getTracks().forEach((t) => t.stop());
  }
}

/* ---------- Mode switching ---------- */
function setMode(mode) {
  currentMode = mode;
  modeBoxes.forEach((b) => b.classList.toggle("active", b.dataset.mode === mode));
  resultArea.innerHTML = "";
  countdownDisplay.classList.remove("visible");
  retakeBtn.disabled = true;

  if (mode === "gallery") {
    videoPreview.style.display = "none";
    galleryPreview.style.display = galleryImage ? "block" : "none";
    galleryPrompt.classList.toggle("visible", !galleryImage);
    cameraError.classList.remove("visible");
    captureBtn.textContent = "Save as Polaroid";
    captureBtn.disabled = !galleryImage;
  } else {
    galleryPreview.style.display = "none";
    galleryPrompt.classList.remove("visible");
    videoPreview.style.display = "block";
    captureBtn.textContent = "Capture the Moment";
    if (!cameraStream) startCamera();
    else cameraError.classList.remove("visible");
    captureBtn.disabled = false;
  }
  renderStickerOverlayPreview();
}

modeBoxes.forEach((box) => {
  box.addEventListener("click", () => setMode(box.dataset.mode));
});

/* ---------- Gallery upload ---------- */
galleryPrompt.addEventListener("click", () => galleryInput.click());

galleryInput.addEventListener("change", () => {
  const file = galleryInput.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      galleryImage = img;
      galleryPreview.src = e.target.result;
      galleryPreview.style.display = "block";
      galleryPrompt.classList.remove("visible");
      applyFilterClass(galleryPreview);
      captureBtn.disabled = false;
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
});

/* ---------- Countdown ---------- */
function runCountdown() {
  return new Promise((resolve) => {
    let count = 3;
    countdownDisplay.textContent = count;
    countdownDisplay.classList.add("visible");
    const timer = setInterval(() => {
      count -= 1;
      if (count > 0) {
        countdownDisplay.textContent = count;
      } else {
        clearInterval(timer);
        countdownDisplay.classList.remove("visible");
        resolve();
      }
    }, 1000);
  });
}

/* ---------- Drawing helpers ---------- */
function drawStickersOnCanvas(ctx, w, h) {
  const emoji = STICKER_EMOJI[stickerSelect.value];
  if (!emoji) return;
  const spacing = Math.max(w / 9, 40);
  const positions = getBorderPositions(w, h, spacing);
  ctx.font = `${Math.round(w / 13)}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  positions.forEach((p) => ctx.fillText(emoji, p.x, p.y));
}

function capturePhotoFromVideo() {
  const w = 480;
  const h = 360;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  ctx.filter = FILTER_CSS[filterSelect.value] || "none";
  ctx.save();
  ctx.translate(w, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(videoPreview, 0, 0, w, h);
  ctx.restore();

  ctx.filter = "none";
  drawStickersOnCanvas(ctx, w, h);

  return canvas;
}

function capturePhotoFromGallery() {
  const w = 480;
  const h = Math.round((galleryImage.naturalHeight / galleryImage.naturalWidth) * w) || 360;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  ctx.filter = FILTER_CSS[filterSelect.value] || "none";
  ctx.drawImage(galleryImage, 0, 0, w, h);

  ctx.filter = "none";
  drawStickersOnCanvas(ctx, w, h);

  return canvas;
}

function buildSinglePolaroid(photoCanvas) {
  const pad = 22;
  const bottom = 84;
  const canvas = document.createElement("canvas");
  canvas.width = photoCanvas.width + pad * 2;
  canvas.height = photoCanvas.height + pad + bottom;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fffdf8";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(photoCanvas, pad, pad);
  return canvas;
}

function buildStripPolaroid(photoCanvases) {
  const pad = 20;
  const sep = 14;
  const bottom = 90;
  const w = photoCanvases[0].width + pad * 2;
  const photoH = photoCanvases[0].height;
  const h = pad + photoH * 3 + sep * 2 + bottom;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fffdf8";
  ctx.fillRect(0, 0, w, h);
  photoCanvases.forEach((pc, i) => {
    const y = pad + i * (photoH + sep);
    ctx.drawImage(pc, pad, y);
  });
  return canvas;
}

function showResult(finalCanvas, isStrip) {
  resultArea.innerHTML = "";
  const frame = document.createElement("div");
  frame.className = "polaroid-frame" + (isStrip ? " strip" : "");
  frame.appendChild(finalCanvas);
  resultArea.appendChild(frame);

  const caption = document.createElement("p");
  caption.className = "result-caption";
  caption.textContent = "a memory worth keeping 💕";
  resultArea.appendChild(caption);

  const dlBtn = document.createElement("button");
  dlBtn.className = "download-btn";
  dlBtn.textContent = "Download Photo";
  dlBtn.addEventListener("click", () => downloadCanvas(finalCanvas));
  resultArea.appendChild(dlBtn);
}

function downloadCanvas(canvas) {
  canvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "photo.png";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }, "image/png");
}

/* ---------- Capture flow ---------- */
captureBtn.addEventListener("click", async () => {
  if (capturing) return;

  if (currentMode === "gallery") {
    if (!galleryImage) return;
    capturing = true;
    const photo = capturePhotoFromGallery();
    const finalCanvas = buildSinglePolaroid(photo);
    showResult(finalCanvas, false);
    captureBtn.disabled = true;
    retakeBtn.disabled = false;
    capturing = false;
    return;
  }

  if (!cameraReady) return;
  capturing = true;
  captureBtn.disabled = true;

  if (currentMode === "single") {
    await runCountdown();
    const photo = capturePhotoFromVideo();
    const finalCanvas = buildSinglePolaroid(photo);
    showResult(finalCanvas, false);
  } else if (currentMode === "strip") {
    const shots = [];
    for (let i = 0; i < 3; i++) {
      await runCountdown();
      shots.push(capturePhotoFromVideo());
    }
    const finalCanvas = buildStripPolaroid(shots);
    showResult(finalCanvas, true);
  }

  retakeBtn.disabled = false;
  capturing = false;
});

retakeBtn.addEventListener("click", () => {
  resultArea.innerHTML = "";
  retakeBtn.disabled = true;

  if (currentMode === "gallery") {
    galleryImage = null;
    galleryPreview.src = "";
    galleryPreview.style.display = "none";
    galleryPrompt.classList.add("visible");
    galleryInput.value = "";
    captureBtn.disabled = true;
  } else {
    captureBtn.disabled = false;
  }
});

/* ---------- Init ---------- */
setMode("single");