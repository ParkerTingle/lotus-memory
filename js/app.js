// 1. Your secret word (always keep this lowercase, no extra spaces)
const SECRET_WORD = "05/10/2026";

// 2. Grab our HTML elements once
const stageLock = document.getElementById("stage-lock");
const stageEnvelope = document.getElementById("stage-envelope");
const stageStory = document.getElementById("stage-story");

const unlockForm = document.getElementById("unlock-form");
const passwordInput = document.getElementById("password-input");
const errorMsg = document.getElementById("error-msg");
const hintToggle = document.getElementById("hint-toggle");
const hintText = document.getElementById("hint-text");
const lockCard = stageLock.querySelector(".card");
const envelopeBtn = document.getElementById("envelope-btn");
const surpriseBtn = document.getElementById("surprise-btn");
const surpriseMsg = document.getElementById("surprise-msg");
const gardenLayer = document.getElementById("garden-layer");
const petalsLayer = document.getElementById("petals-layer");

let isUnlocked = false;
const gardenFlowers = [];

function showStage(fromStage, toStage) {
  fromStage.classList.remove("active");
  setTimeout(() => {
    toStage.classList.add("active");
  }, 350);
}

// Reusable 6-petal purple flower SVG builder
function buildFlowerSVG(id) {
  const angles = [30, 90, 150, 210, 270, 330];
  const petals = angles
    .map(
      (deg) => `
        <path
          d="M50 50 C44 36, 26 24, 31 12 C36 3, 64 3, 69 12 C74 24, 56 36, 50 50 Z"
          fill="url(#petalGrad-${id})"
          stroke="#8a5624"
          stroke-width="1.3"
          transform="rotate(${deg} 50 50)"
        />`
    )
    .join("");

  return `
    <svg class="flower-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="petalGrad-${id}" cx="50%" cy="68%" r="65%">
          <stop offset="0%" stop-color="#f57cff" />
          <stop offset="55%" stop-color="#c026d3" />
          <stop offset="100%" stop-color="#7e0f99" />
        </radialGradient>
        <radialGradient id="centerGrad-${id}" cx="35%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="40%" stop-color="#ffff8a" />
          <stop offset="100%" stop-color="#f7ea52" />
        </radialGradient>
      </defs>
      ${petals}
      <circle
        cx="50"
        cy="50"
        r="13.5"
        fill="url(#centerGrad-${id})"
        stroke="#b89b2d"
        stroke-width="1.2"
      />
    </svg>
  `;
}

// 3. Stage 1: Lush static flower garden
function createStaticGarden() {
  const cols = window.innerWidth < 600 ? 8 : 15;
  const rows = window.innerWidth < 600 ? 13 : 9;
  let idCounter = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const el = document.createElement("div");
      el.className = "garden-flower";

      const xPct = ((c + 0.5) / cols) * 100 + (Math.random() - 0.5) * 5;
      const yPct = ((r + 0.5) / rows) * 100 + (Math.random() - 0.5) * 5;
      const size = 24 + Math.random() * 16;
      const baseRot = Math.floor(Math.random() * 60);

      el.style.left = `${xPct}%`;
      el.style.top = `${yPct}%`;
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.transform = `translate(-50%, -50%) scale(1) rotate(${baseRot}deg)`;
      el.innerHTML = buildFlowerSVG(`g-${idCounter++}`);

      gardenLayer.appendChild(el);
      gardenFlowers.push({ el, xPct, yPct, baseRot });
    }
  }
}

function bloomNear(clientX, clientY) {
  if (isUnlocked) return;
  const radius = 145;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  for (const item of gardenFlowers) {
    const cx = (item.xPct / 100) * vw;
    const cy = (item.yPct / 100) * vh;
    const dist = Math.hypot(clientX - cx, clientY - cy);

    if (dist < radius) {
      const strength = 1 - dist / radius;
      const scale = 1 + strength * 1.15;
      const rot = item.baseRot + strength * 35;
      item.el.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(2)}) rotate(${rot.toFixed(1)}deg)`;
      item.el.style.opacity = (0.45 + strength * 0.55).toFixed(2);
      item.el.style.filter = `drop-shadow(0 6px 12px rgba(126, 15, 153, ${(strength * 0.35).toFixed(2)}))`;
    } else {
      item.el.style.transform = `translate(-50%, -50%) scale(1) rotate(${item.baseRot}deg)`;
      item.el.style.opacity = "0.45";
      item.el.style.filter = "none";
    }
  }
}

window.addEventListener("pointermove", (e) => bloomNear(e.clientX, e.clientY));
window.addEventListener(
  "touchmove",
  (e) => {
    if (e.touches[0]) bloomNear(e.touches[0].clientX, e.touches[0].clientY);
  },
  { passive: true }
);

// 4. Stages 2 & 3: Abundant gentle falling flowers once unlocked
function startFallingFlowers(count = 32) {
  for (let i = 0; i < count; i++) {
    const wrap = document.createElement("div");
    wrap.className = "flower-wrap";

    const size = 20 + Math.random() * 20;
    const duration = 9 + Math.random() * 9;
    wrap.style.width = `${size}px`;
    wrap.style.height = `${size}px`;
    wrap.style.left = `${Math.random() * 98}%`;
    wrap.style.animationDuration = `${duration}s`;
    wrap.style.animationDelay = `${-Math.random() * duration}s`;

    wrap.innerHTML = buildFlowerSVG(`f-${i}`);
    const svg = wrap.querySelector(".flower-svg");
    svg.style.animationDuration = `${2.6 + Math.random() * 2.4}s`;

    petalsLayer.appendChild(wrap);
  }
  petalsLayer.classList.add("visible");
}

// 5. Hint toggle on Lock Screen
hintToggle.addEventListener("click", () => {
  hintText.hidden = !hintText.hidden;
  hintToggle.textContent = hintText.hidden ? "Need a hint?" : "Hide hint";
});

// 6. Stage 1 -> Stage 2: Check secret word & swap backgrounds
unlockForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const entered = passwordInput.value.trim().toLowerCase();

  if (entered === SECRET_WORD) {
    isUnlocked = true;
    errorMsg.textContent = "";
    passwordInput.blur();

    gardenLayer.classList.add("fade-out");
    startFallingFlowers();
    showStage(stageLock, stageEnvelope);
  } else {
    errorMsg.textContent = "Not quite — try our secret word again.";
    lockCard.classList.remove("shake");
    void lockCard.offsetWidth;
    lockCard.classList.add("shake");
    passwordInput.select();
  }
});

// 7. Stage 2 -> Stage 3: Tap wax-sealed envelope to open
envelopeBtn.addEventListener("click", () => {
  if (envelopeBtn.classList.contains("open")) return;

  envelopeBtn.classList.add("open");

  setTimeout(() => {
    showStage(stageEnvelope, stageStory);
  }, 900);
});

// 8. Final surprise button: burst hearts & blossoms + reveal hidden line
function spawnHeartBurst(x, y) {
  const symbols = ["♥", "✿", "❀", "♥"];
  const colors = ["#9c343d", "#c026d3", "#6f4a63", "#d946ef"];

  for (let i = 0; i < 18; i++) {
    const p = document.createElement("span");
    p.className = "burst-particle";
    p.textContent = symbols[i % symbols.length];
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.style.color = colors[i % colors.length];

    const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.3;
    const dist = 55 + Math.random() * 85;
    p.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    p.style.setProperty("--dy", `${Math.sin(angle) * dist - 35}px`);

    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1150);
  }
}

surpriseBtn.addEventListener("click", () => {
  const rect = surpriseBtn.getBoundingClientRect();
  spawnHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);

  surpriseMsg.hidden = false;
  surpriseBtn.textContent = "Forever yours ♥";
});

// Initialize Stage 1 static interactive garden
createStaticGarden();