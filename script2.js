/* ============================================================
   CONFIG — change if your anniversary date is ever different
   ============================================================ */
const START_DATE = new Date("2025-06-04T00:00:00");
/* ============================================================ */

const tDays = document.getElementById("tDays");
const tHours = document.getElementById("tHours");
const tMinutes = document.getElementById("tMinutes");
const tSeconds = document.getElementById("tSeconds");

function updateTimer() {
  const now = new Date();
  let diff = Math.max(0, now - START_DATE); // milliseconds

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  diff -= days * (1000 * 60 * 60 * 24);

  const hours = Math.floor(diff / (1000 * 60 * 60));
  diff -= hours * (1000 * 60 * 60);

  const minutes = Math.floor(diff / (1000 * 60));
  diff -= minutes * (1000 * 60);

  const seconds = Math.floor(diff / 1000);

  tDays.textContent = days;
  tHours.textContent = String(hours).padStart(2, "0");
  tMinutes.textContent = String(minutes).padStart(2, "0");
  tSeconds.textContent = String(seconds).padStart(2, "0");
}

updateTimer();
setInterval(updateTimer, 1000);

/* ---------- Custom heart cursor + sparkle trail ---------- */
const isFineMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

/* ---------- Shower me with love: hearts rain from the button ---------- */
const showerBtn = document.getElementById("showerBtn");
const heartsRain = document.getElementById("heartsRain");
const HEART_CHARS = ["❤", "💕", "💗", "💖"];

showerBtn.addEventListener("click", () => {
  const rect = showerBtn.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;
  const count = 22;

  for (let i = 0; i < count; i++) {
    setTimeout(() => spawnHeart(originX, originY), i * 25);
  }
});

function spawnHeart(x, y) {
  const heart = document.createElement("span");
  heart.className = "heart-rain-piece";
  heart.textContent = HEART_CHARS[Math.floor(Math.random() * HEART_CHARS.length)];

  const dx = (Math.random() * 220 - 110) + "px";
  const size = 14 + Math.random() * 16;
  const duration = 1.3 + Math.random() * 0.9;

  heart.style.setProperty("--dx", dx);
  heart.style.left = x + "px";
  heart.style.top = y + "px";
  heart.style.fontSize = size + "px";
  heart.style.animationDuration = duration + "s";

  heartsRain.appendChild(heart);
  setTimeout(() => heart.remove(), duration * 1000);
}

/* ---------- Background love song ---------- */
const bgMusic = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");
bgMusic.volume = 0.5;

// Try to autoplay; if the browser blocks it, start on the first tap/click instead
bgMusic.play().catch(() => {
  const startOnInteraction = () => {
    bgMusic.play().catch(() => {});
    document.removeEventListener("click", startOnInteraction);
    document.removeEventListener("touchstart", startOnInteraction);
  };
  document.addEventListener("click", startOnInteraction);
  document.addEventListener("touchstart", startOnInteraction);
});

musicToggle.addEventListener("click", () => {
  if (bgMusic.paused) {
    bgMusic.play().catch(() => {});
    musicToggle.classList.remove("muted");
  } else {
    bgMusic.pause();
    musicToggle.classList.add("muted");
  }
});

/* ---------- Next page ---------- */
const NEXT_PAGE = "index3.html";
const SAVED_MUSIC_KEY = "loveSiteMusicState";

function saveMusicState() {
  localStorage.setItem(
    SAVED_MUSIC_KEY,
    JSON.stringify({ time: bgMusic.currentTime, paused: bgMusic.paused })
  );
}
window.addEventListener("beforeunload", saveMusicState);

document.getElementById("nextBtn").addEventListener("click", () => {
  saveMusicState();
  window.location.href = NEXT_PAGE;
});