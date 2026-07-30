const NEXT_PAGE = "index4.html";

const heartsBg = document.getElementById("heartsBg");
const envelopeWrap = document.getElementById("envelopeWrap");
const letterOverlay = document.getElementById("letterOverlay");
const bgMusic = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");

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

/* ---------- Falling hearts kept out of the center column ---------- */
const HEART_CHARS = ["❤", "💕", "💗"];
const MAX_HEARTS = 14;

function spawnFallingHeart() {
  if (heartsBg.childElementCount >= MAX_HEARTS) return;
  const heart = document.createElement("span");
  heart.className = "heart-fall-piece";
  heart.textContent = HEART_CHARS[Math.floor(Math.random() * HEART_CHARS.length)];
  heart.style.fontSize = 14 + Math.random() * 14 + "px";

  // Left column (0–26vw) or right column (74–100vw) only — leaves the center clear
  const onLeft = Math.random() < 0.5;
  const leftPos = onLeft ? Math.random() * 26 : 74 + Math.random() * 26;
  heart.style.left = leftPos + "vw";

  const duration = 9 + Math.random() * 6;
  heart.style.animationDuration = duration + "s";

  heartsBg.appendChild(heart);
  setTimeout(() => heart.remove(), duration * 1000);
}
setInterval(spawnFallingHeart, 900);
for (let i = 0; i < 6; i++) setTimeout(spawnFallingHeart, i * 400);

/* ---------- Envelope open sequence ---------- */
envelopeWrap.addEventListener("click", () => {
  if (envelopeWrap.classList.contains("opened")) return;
  envelopeWrap.classList.add("opened");

  setTimeout(() => {
    letterOverlay.classList.add("show");
  }, 650);
});

/* ---------- Continue the love song from the last page ---------- */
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

musicToggle.addEventListener("click", () => {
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
document.getElementById("nextBtnLetter").addEventListener("click", () => {
  saveMusicState();
  window.location.href = NEXT_PAGE;
});