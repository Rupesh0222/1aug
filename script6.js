const NEXT_PAGE = "index7.html";

const heartsBg = document.getElementById("heartsBg");
const bgMusic = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");
const nextBtn = document.getElementById("nextBtn");
const feelBtn = document.getElementById("feelBtn");
const messageText = document.getElementById("messageText");
const messageBox = document.getElementById("messageBox");
const confettiLayer = document.getElementById("confettiLayer");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isFineMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ---------- Custom heart cursor + sparkle trail ---------- */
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

/* ---------- Falling hearts, behind the content ---------- */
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

/* ---------- Messages that cycle every time the button is clicked ---------- */
const MESSAGES = [
  "I love you because you understand me even when I don\u2019t explain properly",
  "I love you because you make even the simplest moments feel meaningful. Your presence brings calm to my chaos, warmth to my heart, and a smile to my face without any effort.",
  "I love you for the way you understand me, support me, and stand by me. With you, I feel safe, heard, and truly valued\u2014something I never want to lose."
];
let messageIndex = 0;

function showNextMessage() {
  messageText.classList.add("fade");
  setTimeout(() => {
    messageIndex = (messageIndex + 1) % MESSAGES.length;
    messageText.textContent = MESSAGES[messageIndex];
    messageText.classList.remove("fade");
  }, 320);
}

/* ---------- Premium red confetti shower, bursts from the button up onto the message ---------- */
const CONFETTI_COLORS = ["#c81d3c", "#e14a63", "#f6c9d2", "#ffffff", "#d8a13d"];
const CONFETTI_COUNT = 46;

function fireConfetti() {
  if (reduceMotion) return;

  const btnRect = feelBtn.getBoundingClientRect();
  const boxRect = messageBox.getBoundingClientRect();
  const originX = btnRect.left + btnRect.width / 2;
  const originY = btnRect.top + btnRect.height / 2;
  const targetY = boxRect.top + boxRect.height / 2;
  const riseDistance = originY - targetY;

  for (let i = 0; i < CONFETTI_COUNT; i++) {
    const piece = document.createElement("span");
    const isCircle = Math.random() > 0.5;
    const size = 6 + Math.random() * 7;

    piece.style.position = "fixed";
    piece.style.left = originX + "px";
    piece.style.top = originY + "px";
    piece.style.width = size + "px";
    piece.style.height = isCircle ? size + "px" : size * 0.55 + "px";
    piece.style.background = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    piece.style.borderRadius = isCircle ? "50%" : "2px";
    piece.style.opacity = "0";
    piece.style.pointerEvents = "none";
    piece.style.zIndex = "30";
    piece.style.willChange = "transform, opacity";

    confettiLayer.appendChild(piece);

    const spreadX = (Math.random() - 0.5) * boxRect.width * 0.9;
    const upX = spreadX * 0.35;
    const rotateAmount = 260 + Math.random() * 400 * (Math.random() < 0.5 ? -1 : 1);
    const riseHeight = riseDistance * (0.55 + Math.random() * 0.5);
    const fallHeight = 90 + Math.random() * 140;

    const animation = piece.animate(
      [
        { transform: "translate(0px, 0px) rotate(0deg)", opacity: 0, offset: 0 },
        { transform: `translate(${upX}px, ${-riseHeight}px) rotate(${rotateAmount * 0.4}deg)`, opacity: 1, offset: 0.4 },
        { transform: `translate(${spreadX}px, ${-riseHeight + fallHeight * 0.4}px) rotate(${rotateAmount * 0.75}deg)`, opacity: 1, offset: 0.72 },
        { transform: `translate(${spreadX * 1.15}px, ${-riseHeight + fallHeight}px) rotate(${rotateAmount}deg)`, opacity: 0, offset: 1 }
      ],
      {
        duration: 1500 + Math.random() * 700,
        delay: Math.random() * 160,
        easing: "cubic-bezier(0.25, 0.1, 0.3, 1)",
        fill: "forwards"
      }
    );

    animation.onfinish = () => piece.remove();
  }
}

feelBtn.addEventListener("click", () => {
  fireConfetti();
  setTimeout(showNextMessage, 260);
});

/* ---------- Next page ---------- */
nextBtn.addEventListener("click", () => {
  saveMusicState();
  window.location.href = NEXT_PAGE;
});