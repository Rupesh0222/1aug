const NEXT_PAGE = "index6.html";

const heartsBg = document.getElementById("heartsBg");
const bgMusic = document.getElementById("bgMusic");
const flipSound = document.getElementById("flipSound");
const musicToggle = document.getElementById("musicToggle");
const nextBtn = document.getElementById("nextBtn");
const polaroids = document.querySelectorAll(".polaroid");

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

/* ---------- Falling hearts, behind the polaroids so reading is never disturbed ---------- */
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

/* ---------- Polaroid flip: page-flip sound + touch support ---------- */
polaroids.forEach((card) => {
  let flipped = false;

  const playFlip = () => {
    flipSound.currentTime = 0;
    flipSound.play().catch(() => {});
  };

  // Desktop: hover triggers the CSS flip; fire the sound alongside it
  card.addEventListener("mouseenter", playFlip);

  // Touch devices: tap to flip, tap again to flip back
  card.addEventListener("click", () => {
    flipped = !flipped;
    card.querySelector(".polaroid-inner").style.transform = flipped
      ? "rotateY(180deg)"
      : "rotateY(0deg)";
    playFlip();
  });

  // Keyboard accessibility
  card.addEventListener("focus", playFlip);
});

/* ---------- Continue the love song from the previous page ---------- */
const SAVED_MUSIC_KEY = "loveSiteMusicState";
bgMusic.volume = 0.5;

const saved = JSON.parse(localStorage.getItem(SAVED_MUSIC_KEY) || "null");
if (saved && typeof saved.time === "number") {
  bgMusic.currentTime = saved.time;
}
const startPaused = saved ? saved.paused : false;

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

/* ---------- Next page ---------- */
nextBtn.addEventListener("click", () => {
  saveMusicState();
  window.location.href = NEXT_PAGE;
});