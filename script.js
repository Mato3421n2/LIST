const openButton = document.getElementById("openLetter");
const closeButton = document.getElementById("closeLetter");
const intro = document.getElementById("intro");
const heroHeader = document.getElementById("heroHeader");
const scrollCue = document.getElementById("scrollCue");
const bottomReveal = document.getElementById("bottomReveal");
const letterScene = document.getElementById("letterScene");
const letter = document.getElementById("letter");
const envelope = document.getElementById("envelope");
const openHint = document.getElementById("openHint");
const soundToggle = document.getElementById("soundToggle");
const soundLabel = document.getElementById("soundLabel");
const snowContainer = document.getElementById("snowContainer");

/* --- Continuous non-resetting snowfall --- */
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const flakes = [];
const flakeCount = window.innerWidth < 520 ? 38 : 65;

function createFlake(randomInitialY = true) {
  const el = document.createElement("span");
  el.className = "snowflake";
  const size = 2 + Math.random() * 3.2;
  const opacity = 0.35 + Math.random() * 0.55;
  el.style.width = `${size.toFixed(1)}px`;
  el.style.height = `${size.toFixed(1)}px`;
  el.style.opacity = opacity.toFixed(2);
  snowContainer.appendChild(el);

  return {
    el,
    x: Math.random() * window.innerWidth,
    y: randomInitialY ? Math.random() * window.innerHeight : -12,
    vy: 18 + Math.random() * 28,
    driftAmp: 8 + Math.random() * 18,
    driftFreq: 0.7 + Math.random() * 1.1,
    phase: Math.random() * Math.PI * 2
  };
}

if (!prefersReducedMotion && snowContainer) {
  for (let i = 0; i < flakeCount; i += 1) {
    flakes.push(createFlake(true));
  }

  let lastTime = performance.now();
  function animateSnow(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const width = window.innerWidth;
    const height = window.innerHeight;

    for (let i = 0; i < flakes.length; i += 1) {
      const f = flakes[i];
      f.y += f.vy * dt;
      const swayX = Math.sin(now / 1000 * f.driftFreq + f.phase) * f.driftAmp;
      let drawX = f.x + swayX;

      if (drawX < -10) drawX += width + 20;
      if (drawX > width + 10) drawX -= width + 20;

      if (f.y > height + 12) {
        f.y = -12;
        f.x = Math.random() * width;
        drawX = f.x;
      }

      f.el.style.transform = `translate3d(${drawX.toFixed(1)}px, ${f.y.toFixed(1)}px, 0)`;
    }

    requestAnimationFrame(animateSnow);
  }

  requestAnimationFrame(animateSnow);
}

/* --- Subtle golden sparkles when opening the envelope --- */
function spawnLetterSparkles(originEl) {
  if (prefersReducedMotion) return;

  const rect = originEl ? originEl.getBoundingClientRect() : null;
  const centerX = rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.5;
  const centerY = rect ? rect.top + rect.height * 0.45 : window.innerHeight * 0.46;

  const burst = document.createElement("div");
  burst.className = "sparkle-burst";
  burst.setAttribute("aria-hidden", "true");

  const glyphs = ["✦", "✧", "✳", "·"];
  const count = 14;

  for (let i = 0; i < count; i += 1) {
    const star = document.createElement("span");
    const angle = ((i / count) * Math.PI * 2) + (Math.random() - 0.5) * 0.35;
    const distance = 55 + Math.random() * 115;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - 24;
    const size = 12 + Math.random() * 11;
    const dur = (0.8 + Math.random() * 0.4).toFixed(2);
    const delay = (Math.random() * 0.08).toFixed(2);

    star.className = "sparkle-star";
    star.textContent = glyphs[i % glyphs.length];
    star.style.left = `${centerX}px`;
    star.style.top = `${centerY}px`;
    star.style.fontSize = `${size.toFixed(0)}px`;
    star.style.setProperty("--sp-dx", `${dx.toFixed(0)}px`);
    star.style.setProperty("--sp-dy", `${dy.toFixed(0)}px`);
    star.style.setProperty("--sp-dur", `${dur}s`);
    star.style.setProperty("--sp-delay", `${delay}s`);
    burst.appendChild(star);
  }

  document.body.appendChild(burst);
  window.setTimeout(() => {
    burst.remove();
  }, 1500);
}

/* --- Scroll transition --- */
let scrollTicking = false;
let baseCenterY = null;
let canOpenEnvelope = false;

function measureBaseCenterY() {
  if (!openButton || document.body.classList.contains("opened")) return;
  const prevTransform = openButton.style.transform;
  openButton.style.transform = "translate3d(0, 0, 0)";
  const rect = openButton.getBoundingClientRect();
  baseCenterY = rect.top + window.scrollY + rect.height / 2;
  openButton.style.transform = prevTransform;
}

function resetScrollStyles() {
  canOpenEnvelope = true;
  document.documentElement.style.setProperty("--scroll-p", "1");
  if (heroHeader) {
    heroHeader.style.transform = "";
    heroHeader.style.opacity = "";
    heroHeader.style.filter = "";
  }
  if (scrollCue) {
    scrollCue.style.opacity = "";
  }
  if (openButton) {
    openButton.style.transform = "";
  }
  if (bottomReveal) {
    bottomReveal.classList.remove("visible-end");
  }
}

function updateScrollTransition() {
  scrollTicking = false;
  if (prefersReducedMotion || document.body.classList.contains("opened")) {
    resetScrollStyles();
    return;
  }

  if (baseCenterY === null) {
    measureBaseCenterY();
  }

  const maxScroll = Math.max(window.innerHeight * 0.45, 240);
  const scrollY = window.scrollY;
  const progress = Math.min(Math.max(scrollY / maxScroll, 0), 1);
  const eased = progress * progress * (3 - 2 * progress);
  const atCompleteEnd = eased >= 0.999;
  canOpenEnvelope = atCompleteEnd;

  document.documentElement.style.setProperty("--scroll-p", eased.toFixed(3));

  if (heroHeader) {
    const headerScale = 1 - eased * 0.1;
    const headerLift = -eased * 56;
    const headerOpacity = Math.max(1 - eased * 1.15, 0);
    const headerBlur = eased * 6;
    heroHeader.style.transform = `translate3d(0, ${headerLift.toFixed(1)}px, 0) scale(${headerScale.toFixed(3)})`;
    heroHeader.style.opacity = headerOpacity.toFixed(3);
    heroHeader.style.filter = `blur(${headerBlur.toFixed(1)}px)`;
  }

  if (scrollCue) {
    scrollCue.style.opacity = Math.max(1 - eased * 1.8, 0).toFixed(3);
  }

  if (openButton && baseCenterY !== null) {
    const topbarHeight = window.innerWidth <= 520 ? 74 : 88;
    const targetViewportCenterY = topbarHeight + (window.innerHeight - topbarHeight) * 0.46;
    const naturalViewportCenterY = baseCenterY - scrollY;
    const fullCenterShift = targetViewportCenterY - naturalViewportCenterY;
    const shiftY = fullCenterShift * eased;
    openButton.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
  }

  if (bottomReveal) {
    bottomReveal.classList.toggle("visible-end", atCompleteEnd);
  }
}

window.addEventListener("scroll", () => {
  if (!scrollTicking) {
    scrollTicking = true;
    window.requestAnimationFrame(updateScrollTransition);
  }
}, { passive: true });

window.addEventListener("resize", () => {
  baseCenterY = null;
  measureBaseCenterY();
  updateScrollTransition();
}, { passive: true });

window.addEventListener("load", () => {
  baseCenterY = null;
  measureBaseCenterY();
  updateScrollTransition();
});

measureBaseCenterY();
updateScrollTransition();

/* --- "Jingle Bells" music-box loop (ON by default) --- */
const NOTE_FREQ = {
  G4: 392.00,
  A4: 440.00,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99
};

const JINGLE_BELLS = [
  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5],
  ["E5", 4],

  ["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", 0.5],
  ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
  ["E5", 1], ["D5", 1], ["D5", 1], ["E5", 1],
  ["D5", 2], ["G5", 2],

  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5],
  ["E5", 4],

  ["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", 0.5],
  ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
  ["G5", 1], ["G5", 1], ["F5", 1], ["D5", 1],
  ["C5", 3], [null, 1]
];

const BEAT_SECONDS = 0.36;
let audioContext = null;
let melodyTimer = null;
let noteIndex = 0;
let soundEnabled = true;

function ensureAudioContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioContext) {
    audioContext = new AudioCtx();
  }
  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {});
  }
  return audioContext;
}

function playMusicBoxNote(freq, durationSec) {
  const ctx = ensureAudioContext();
  if (!ctx || ctx.state !== "running") return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const overtone = ctx.createOscillator();
  const gain = ctx.createGain();
  const overtoneGain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);

  overtone.type = "triangle";
  overtone.frequency.setValueAtTime(freq * 2, now);

  const noteLen = Math.max(durationSec * 0.92, 0.14);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.05, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + noteLen);

  overtoneGain.gain.setValueAtTime(0.0001, now);
  overtoneGain.gain.exponentialRampToValueAtTime(0.012, now + 0.01);
  overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + noteLen * 0.65);

  osc.connect(gain);
  overtone.connect(overtoneGain);
  gain.connect(ctx.destination);
  overtoneGain.connect(ctx.destination);

  osc.start(now);
  overtone.start(now);
  osc.stop(now + noteLen + 0.02);
  overtone.stop(now + noteLen + 0.02);
}

/* --- Paper rustle only when opening the envelope --- */
function playEnvelopeOpenSound() {
  if (!soundEnabled) return;
  const ctx = ensureAudioContext();
  if (!ctx || ctx.state !== "running") return;

  const now = ctx.currentTime;
  const rustleDuration = 0.42;
  const sampleCount = Math.floor(ctx.sampleRate * rustleDuration);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < sampleCount; i += 1) {
    const t = i / sampleCount;
    const env = Math.sin(Math.PI * Math.pow(t, 0.65));
    data[i] = (Math.random() * 2 - 1) * env;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.setValueAtTime(1450, now);
  bandpass.frequency.exponentialRampToValueAtTime(2600, now + rustleDuration * 0.75);
  bandpass.Q.setValueAtTime(1.4, now);

  const rustleGain = ctx.createGain();
  rustleGain.gain.setValueAtTime(0.0001, now);
  rustleGain.gain.linearRampToValueAtTime(0.09, now + 0.06);
  rustleGain.gain.exponentialRampToValueAtTime(0.0001, now + rustleDuration);

  noise.connect(bandpass);
  bandpass.connect(rustleGain);
  rustleGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + rustleDuration + 0.02);
}

function scheduleNextNote() {
  window.clearTimeout(melodyTimer);
  if (!soundEnabled) return;

  const [noteName, beats] = JINGLE_BELLS[noteIndex];
  const durationSec = beats * BEAT_SECONDS;

  if (noteName && NOTE_FREQ[noteName]) {
    playMusicBoxNote(NOTE_FREQ[noteName], durationSec);
  }

  noteIndex = (noteIndex + 1) % JINGLE_BELLS.length;
  melodyTimer = window.setTimeout(scheduleNextNote, durationSec * 1000);
}

function startMelody() {
  if (!soundEnabled) return;
  const ctx = ensureAudioContext();
  if (ctx && ctx.state === "running") {
    scheduleNextNote();
  }
}

function stopMelody() {
  window.clearTimeout(melodyTimer);
  melodyTimer = null;
}

function updateSoundButton() {
  soundToggle.setAttribute("aria-pressed", String(soundEnabled));
  soundLabel.textContent = soundEnabled ? "Zvuk zapnutý" : "Zvuk vypnutý";
  soundToggle.classList.toggle("is-on", soundEnabled);
}

updateSoundButton();
startMelody();

function handleFirstInteraction() {
  if (!soundEnabled) return;
  const ctx = ensureAudioContext();
  if (ctx) {
    ctx.resume().then(() => {
      if (soundEnabled && !melodyTimer) {
        scheduleNextNote();
      }
    }).catch(() => {});
  }
}

document.addEventListener("pointerdown", handleFirstInteraction, { once: true });
document.addEventListener("keydown", handleFirstInteraction, { once: true });

soundToggle.addEventListener("click", async (event) => {
  event.stopPropagation();
  soundEnabled = !soundEnabled;
  updateSoundButton();

  if (soundEnabled) {
    const ctx = ensureAudioContext();
    if (ctx && ctx.state === "suspended") {
      await ctx.resume();
    }
    scheduleNextNote();
  } else {
    stopMelody();
  }
});

openButton.addEventListener("click", () => {
  if (document.body.classList.contains("opened")) return;
  if (!canOpenEnvelope && !prefersReducedMotion) return;

  if (soundEnabled && !melodyTimer) {
    scheduleNextNote();
  }
  playEnvelopeOpenSound();
  spawnLetterSparkles(envelope);

  envelope.classList.add("opening");

  envelope.querySelector(".envelope-flap").style.transform = "rotateX(180deg)";
  envelope.querySelector(".envelope-flap").style.zIndex = "1";
  envelope.querySelector(".wax-seal").style.opacity = "0";
  envelope.querySelector(".wax-seal").style.transform = "translate(-50%,-50%) scale(.55)";

  window.setTimeout(() => {
    document.body.classList.add("opened");
    window.scrollTo({ top: 0, behavior: "instant" });
    updateScrollTransition();
    intro.setAttribute("aria-hidden", "true");
    letterScene.classList.add("visible");
    letterScene.setAttribute("aria-hidden", "false");
    window.setTimeout(() => letter.classList.add("revealed"), 80);
    closeButton.focus({ preventScroll: true });
  }, 650);
});

closeButton.addEventListener("click", () => {
  letter.classList.remove("revealed");
  letterScene.classList.remove("visible");
  letterScene.setAttribute("aria-hidden", "true");
  document.body.classList.remove("opened");
  intro.setAttribute("aria-hidden", "false");
  envelope.querySelector(".envelope-flap").style.transform = "";
  envelope.querySelector(".envelope-flap").style.zIndex = "";
  envelope.querySelector(".wax-seal").style.opacity = "";
  envelope.querySelector(".wax-seal").style.transform = "";
  if (openHint) {
    openHint.textContent = "Klikni na obálku a otvor list";
  }
  baseCenterY = null;
  measureBaseCenterY();
  updateScrollTransition();
  openButton.focus({ preventScroll: true });
});