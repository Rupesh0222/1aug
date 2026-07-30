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
   Chime sound (Web Audio API — no file needed)
   ============================================================ */
let audioCtx = null;

function playChime() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6

    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = now + i * 0.12;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.22, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.9);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + 0.95);
    });
  } catch (e) {
    /* audio not available, fail silently */
  }
}

/* ============================================================
   Confetti burst (canvas)
   ============================================================ */
const confettiCanvas = document.getElementById("confettiCanvas");
const ctx = confettiCanvas.getContext("2d");
let confettiPieces = [];
let confettiAnimId = null;

function resizeCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

const CONFETTI_COLORS = ["#c81d3c", "#f4c542", "#e9c3d0", "#9a4c62", "#ff7a90", "#fffdf8"];

function burstConfetti(originX, originY, count = 140) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3 + Math.random() * 7;
    confettiPieces.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed * (Math.random() * 0.6 + 0.4),
      vy: Math.sin(angle) * speed - 4,
      size: 4 + Math.random() * 5,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 12,
      shape: Math.random() > 0.5 ? "rect" : "circle",
      life: 0,
      maxLife: 130 + Math.random() * 50
    });
  }
  if (!confettiAnimId) animateConfetti();
}

function animateConfetti() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  confettiPieces.forEach((p) => {
    p.vy += 0.12; // gravity
    p.vx *= 0.995;
    p.x += p.vx;
    p.y += p.vy;
    p.rotation += p.rotationSpeed;
    p.life++;

    const fade = 1 - Math.max(0, (p.life - p.maxLife * 0.7) / (p.maxLife * 0.3));
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.globalAlpha = Math.max(0, Math.min(1, fade));
    ctx.fillStyle = p.color;
    if (p.shape === "rect") {
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });

  confettiPieces = confettiPieces.filter((p) => p.life < p.maxLife && p.y < confettiCanvas.height + 40);

  if (confettiPieces.length > 0) {
    confettiAnimId = requestAnimationFrame(animateConfetti);
  } else {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiAnimId = null;
  }
}

/* ============================================================
   Ring box interaction
   ============================================================ */
const ringBox = document.getElementById("ringBox");
const surpriseHint = document.getElementById("surpriseHint");
const proposalFinal = document.getElementById("proposalFinal");
const finalYesBtn = document.getElementById("finalYesBtn");

let boxOpened = false;

ringBox.addEventListener("click", () => {
  if (boxOpened) return;
  boxOpened = true;

  ringBox.classList.add("opened");
  surpriseHint.classList.add("hidden");
  playChime();

  const rect = ringBox.getBoundingClientRect();
  burstConfetti(rect.left + rect.width / 2, rect.top + 20, 150);

  setTimeout(() => {
    proposalFinal.classList.add("visible");
  }, 500);
});

finalYesBtn.addEventListener("click", () => {
  const rect = finalYesBtn.getBoundingClientRect();
  burstConfetti(rect.left + rect.width / 2, rect.top, 180);
  playChime();
});