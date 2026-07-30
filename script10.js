const NEXT_PAGE = "index11.html";

/* ============================================================
   Shared ambience: falling hearts, custom cursor
   ============================================================ */
const heartsBg = document.getElementById("heartsBg");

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

/* ============================================================
   Proposal flow
   ============================================================ */
const proposalTitle = document.getElementById("proposalTitle");
const proposalMessage = document.getElementById("proposalMessage");
const proposalGif = document.getElementById("proposalGif");
const proposalActions = document.getElementById("proposalActions");
const noBtn = document.getElementById("noBtn");
const yesBtn = document.getElementById("yesBtn");
const surpriseBtn = document.getElementById("surpriseBtn");

/* Swap these GIF URLs for whichever ones you like */
const GIFS = {
  start: "proposal.gif",
  angry: "no-1.gif",
  sad: "no-2.gif",
  yay: "yes.gif"
};

let noClickCount = 0;
let answered = false;

/* two alternating "no" stages after the first click */
const NO_STAGES = [
  {
    title: "How could you?! 😡",
    message: "Wrong answer! Try again before I cry...",
    gif: GIFS.angry
  },
  {
    title: "Really? Again?! 🐻",
    message: "You're breaking my heart... 💔",
    gif: GIFS.sad
  }
];

function updateTitle(text) {
  proposalTitle.style.opacity = 0;
  setTimeout(() => {
    proposalTitle.textContent = text;
    proposalTitle.style.opacity = 1;
  }, 150);
}

noBtn.addEventListener("click", () => {
  noClickCount += 1;

  const stage = NO_STAGES[(noClickCount - 1) % NO_STAGES.length];
  updateTitle(stage.title);
  proposalMessage.textContent = stage.message;
  proposalGif.src = stage.gif;

  if (noClickCount === 1) {
    yesBtn.textContent = "Okay, Yes";
    yesBtn.classList.add("grow");
    noBtn.classList.add("shrink");
  }
});

yesBtn.addEventListener("click", () => {
  if (answered) return;
  answered = true;

  updateTitle("Yayyyyyy!");
  proposalMessage.textContent = "I knew you'd say yes! I love you! ❤️";
  proposalGif.src = GIFS.yay;

  proposalActions.style.display = "none";
  surpriseBtn.classList.add("visible");
});

surpriseBtn.addEventListener("click", () => {
  window.location.href = NEXT_PAGE;
});