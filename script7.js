const NEXT_PAGE = "index8.html";

const heartsBg = document.getElementById("heartsBg");
const bgMusic = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");
const nextBtn = document.getElementById("nextBtn");
const postcards = document.querySelectorAll(".postcard");
const letterOverlay = document.getElementById("letterOverlay");
const letterPaper = document.getElementById("letterPaper");
const letterContent = document.getElementById("letterContent");
const letterClose = document.getElementById("letterClose");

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

/* ---------- Falling hearts ---------- */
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

/* ---------- Vintage letters ---------- */
const LETTERS = [
  {
    heading: "Open when you miss me",
    body: "Remember that I am always with you in spirit. Close your eyes and feel my hug. I love you! ❤️"
  },
  {
    heading: "Open when you're sad",
    body: "It's okay to be sad sometimes. I'm here for you. Take a deep breath, and know that this too shall pass. You are strong and loved."
  },
  {
    heading: "Open when you're happy",
    body: "Yay! I'm so happy that you're happy! Keep smiling, it looks beautiful on you. 😊"
  },
  {
    heading: "Open when you can't sleep",
    body: "Count our memories instead of sheep. Think of our best dates and how much fun we have. Sweet dreams my love. 🌙"
  }
];

function openLetter(index) {
  const letter = LETTERS[index];
  letterContent.innerHTML = `
    <p class="letter-salutation">My Dearest Manya❤️,</p>
    <p class="letter-heading">${letter.heading}</p>
    <p class="letter-body">${letter.body}</p>
    <div class="letter-sign">
      <p class="with-love">With all my love,</p>
      <p class="forever">Yours Forever, Daivik ❤️</p>
    </div>
  `;
  letterOverlay.classList.add("visible");
  letterPaper.scrollTop = 0;
}

function closeLetter() {
  letterOverlay.classList.remove("visible");
}

postcards.forEach((card) => {
  card.addEventListener("click", () => {
    const index = parseInt(card.dataset.letter, 10);
    openLetter(index);
  });
});

letterClose.addEventListener("click", closeLetter);

letterOverlay.addEventListener("click", (e) => {
  if (e.target === letterOverlay) closeLetter();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLetter();
});

/* ---------- Next page ---------- */
nextBtn.addEventListener("click", () => {
  saveMusicState();
  window.location.href = NEXT_PAGE;
});