/* ============================================================
   CONFIG — change these two lines to make it yours
   ============================================================ */
const SECRET_CODE = "04062025";          // digits only, e.g. "1402" = 14 Feb
const NEXT_PAGE = "index2.html";       // the page to redirect to once unlocked
/* ============================================================ */

const dotsRow = document.getElementById("dotsRow");
const keypad = document.getElementById("keypad");
const passcodeBox = document.getElementById("passcodeBox");
const hint = document.getElementById("hint");
const petalsLayer = document.getElementById("petalsLayer");
const particlesLayer = document.getElementById("particlesLayer");
const curtainLeft = document.getElementById("curtainLeft");
const curtainRight = document.getElementById("curtainRight");
const popupOverlay = document.getElementById("popupOverlay");

let entered = "";
let locked = false;

/* ---------- Build the password dots ---------- */
function renderDots() {
  dotsRow.innerHTML = "";
  for (let i = 0; i < SECRET_CODE.length; i++) {
    const dot = document.createElement("span");
    dot.className = "dot" + (i < entered.length ? " filled" : "");
    dotsRow.appendChild(dot);
  }
}
renderDots();

/* ---------- Ambient rose petals ---------- */
const PETAL_EMOJIS = ["🌸", "🌸", "🌸", "💮"];
const MAX_PETALS = 9;
function spawnPetal() {
  if (petalsLayer.childElementCount >= MAX_PETALS) return;
  const petal = document.createElement("span");
  petal.className = "petal";
  petal.textContent = PETAL_EMOJIS[Math.floor(Math.random() * PETAL_EMOJIS.length)];
  petal.style.left = Math.random() * 100 + "vw";
  petal.style.fontSize = 14 + Math.random() * 14 + "px";
  const duration = 10 + Math.random() * 6;
  petal.style.animationDuration = duration + "s";
  petalsLayer.appendChild(petal);
  setTimeout(() => petal.remove(), duration * 1000);
}
setInterval(spawnPetal, 1400);
for (let i = 0; i < 5; i++) setTimeout(spawnPetal, i * 500);

/* ---------- Ambient glow particles ---------- */
const MAX_PARTICLES = 12;
function spawnParticle() {
  if (particlesLayer.childElementCount >= MAX_PARTICLES) return;
  const particle = document.createElement("span");
  particle.className = "particle";
  particle.style.left = Math.random() * 100 + "vw";
  const duration = 7 + Math.random() * 5;
  particle.style.animationDuration = duration + "s";
  particlesLayer.appendChild(particle);
  setTimeout(() => particle.remove(), duration * 1000);
}
setInterval(spawnParticle, 700);
for (let i = 0; i < 6; i++) setTimeout(spawnParticle, i * 300);

/* ---------- Ripple effect on key press ---------- */
function addRipple(button, event) {
  const rect = button.getBoundingClientRect();
  const ripple = document.createElement("span");
  const size = Math.max(rect.width, rect.height);
  ripple.className = "ripple";
  ripple.style.width = ripple.style.height = size + "px";

  const x = (event.clientX ?? rect.left + rect.width / 2) - rect.left - size / 2;
  const y = (event.clientY ?? rect.top + rect.height / 2) - rect.top - size / 2;
  ripple.style.left = x + "px";
  ripple.style.top = y + "px";

  button.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
}

function addGlow(button) {
  button.classList.remove("glow");
  // force reflow so the animation can restart on rapid repeated taps
  void button.offsetWidth;
  button.classList.add("glow");
  setTimeout(() => button.classList.remove("glow"), 500);
}

/* ---------- Sound: soft chime (Web Audio, no file needed) ---------- */
let audioCtx = null;
function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function playChime() {
  const ctx = getAudioCtx();
  const notes = [659.25, 783.99, 987.77]; // E5, G5, B5 — a soft major arpeggio
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    const start = ctx.currentTime + i * 0.14;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.18, start + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 1);
  });
}

function playErrorTone() {
  const ctx = getAudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = 220;
  gain.gain.setValueAtTime(0.15, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.35);
}

/* ---------- Input handling ---------- */
keypad.addEventListener("click", (e) => {
  const btn = e.target.closest(".key");
  if (!btn || locked) return;
  addRipple(btn, e);
  addGlow(btn);

  const key = btn.dataset.key;

  if (key === "clear") {
    entered = entered.slice(0, -1);
    renderDots();
    return;
  }

  if (key === "enter") {
    checkCode();
    return;
  }

  if (entered.length >= SECRET_CODE.length) return;
  entered += key;
  renderDots();

  if (entered.length === SECRET_CODE.length) {
    checkCode();
  }
});

function checkCode() {
  if (entered === SECRET_CODE) {
    unlock();
  } else if (entered.length > 0) {
    fail();
  }
}

function fail() {
  locked = true;
  playErrorTone();
  hint.textContent = "that's not quite the date… try again";
  hint.classList.add("error");
  passcodeBox.classList.add("locking");

  setTimeout(() => {
    passcodeBox.classList.remove("locking");
    entered = "";
    renderDots();
    hint.classList.remove("error");
    hint.textContent = "hint: the day it all began";
    locked = false;
  }, 550);
}

function unlock() {
  locked = true;
  playChime();
  passcodeBox.classList.add("success");
  hint.textContent = "";

  setTimeout(() => {
    popupOverlay.classList.add("show");
  }, 300);

  setTimeout(() => {
    popupOverlay.classList.remove("show");
    curtainLeft.classList.add("close");
    curtainRight.classList.add("close");
  }, 2000);

  setTimeout(() => {
    window.location.href = NEXT_PAGE;
  }, 2950);
}