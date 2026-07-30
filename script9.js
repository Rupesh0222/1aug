/* ============================================================
   CONFIG
   ============================================================ */
const START_DATE = new Date("2025-06-04T00:00:00");
/* ============================================================ */

const cdDays = document.getElementById("cdDays");
const cdHours = document.getElementById("cdHours");
const cdMinutes = document.getElementById("cdMinutes");
const cdSeconds = document.getElementById("cdSeconds");

const statYears = document.getElementById("statYears");
const statMonths = document.getElementById("statMonths");
const statDays = document.getElementById("statDays");
const statNights = document.getElementById("statNights");
const statWeekends = document.getElementById("statWeekends");
const statHours = document.getElementById("statHours");

/* ---------- Top live countdown (days / hh / mm / ss elapsed) ---------- */
function updateCountdown() {
  const now = new Date();
  let diff = Math.max(0, now - START_DATE);

  const days = Math.floor(diff / 86400000);
  diff -= days * 86400000;

  const hours = Math.floor(diff / 3600000);
  diff -= hours * 3600000;

  const minutes = Math.floor(diff / 60000);
  diff -= minutes * 60000;

  const seconds = Math.floor(diff / 1000);

  cdDays.textContent = days;
  cdHours.textContent = String(hours).padStart(2, "0");
  cdMinutes.textContent = String(minutes).padStart(2, "0");
  cdSeconds.textContent = String(seconds).padStart(2, "0");
}

/* ---------- Relationship stats ---------- */
function yearsBetween(start, now) {
  let years = now.getFullYear() - start.getFullYear();
  const hadAnniversary =
    now.getMonth() > start.getMonth() ||
    (now.getMonth() === start.getMonth() && now.getDate() >= start.getDate());
  if (!hadAnniversary) years--;
  return Math.max(0, years);
}

function monthsBetween(start, now) {
  let months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
  if (now.getDate() < start.getDate()) months--;
  return Math.max(0, months);
}

function weekendDaysBetween(start, now) {
  let count = 0;
  const d = new Date(start);
  d.setHours(0, 0, 0, 0);
  const end = new Date(now);
  end.setHours(0, 0, 0, 0);
  while (d <= end) {
    const day = d.getDay();
    if (day === 0 || day === 6) count++;
    d.setDate(d.getDate() + 1);
  }
  return count;
}

function updateStats() {
  const now = new Date();
  const diffMs = now - START_DATE;
  const totalDays = Math.floor(diffMs / 86400000);
  const totalHours = Math.floor(diffMs / 3600000);

  statYears.textContent = yearsBetween(START_DATE, now);
  statMonths.textContent = monthsBetween(START_DATE, now);
  statDays.textContent = totalDays.toLocaleString();
  statNights.textContent = totalDays.toLocaleString();
  statWeekends.textContent = weekendDaysBetween(START_DATE, now).toLocaleString();
  statHours.textContent = totalHours.toLocaleString();
}

updateCountdown();
updateStats();
setInterval(updateCountdown, 1000);
setInterval(updateStats, 60000);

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