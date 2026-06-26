/**
 * HeartNote Premium Engine - Master Client Script
 * Implements high-fidelity, high-performance interactions and animations.
 * Completely driven by config.js or dashboard preview config.
 */

let CONFIG = null;

// Global instances for canvases
let atmosphereCtx = null;
let fireworksCtx = null;
let petalArray = [];
let fireworkArray = [];
let particlesArray = [];
let soundHelixActive = false;

async function loadConfig() {
  const params = new URLSearchParams(window.location.search);

  if (params.get("preview") === "generated") {
    const projectId = params.get("projectId");
    if (projectId) {
      try {
        const { loadProjectForPreview } = await import("./studio-storage.js");
        const preview = await loadProjectForPreview(projectId);
        if (preview) return preview.config;
      } catch (error) {
        console.warn("Generated preview failed, falling back to defaults.", error);
      }
    }
  }

  if (params.get("preview") === "1") {
    const stored = localStorage.getItem("heartnote-config");
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (error) {
        console.warn("Invalid stored config, falling back to defaults.", error);
      }
    }
  }

  const module = await import("./config.js");
  return module.default;
}

// Page initialization
document.addEventListener("DOMContentLoaded", async () => {
  CONFIG = await loadConfig();

  // 1. Setup Theme Style Variables
  setupTheme();

  // 2. Hydrate Static Content
  hydrateContent();

  // 3. Initialize Interactive Components
  initLoader();
  initIntro();
  initMusicPlayer();
  initEnvelope();
  initCounter();
  initVideoMemories();
  initGiftBox();
  initProposal();
  initGalleryLightbox();

  // 4. Start Atmospheres (Petals/Wind)
  initAtmosphere();

  // 5. Setup Scroll Observers for reveal animations
  initScrollReveals();

  // 6. Setup Vector Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }
});

/* ==========================================================================
   THEME & INITIAL CONTENT SETUP
   ========================================================================== */

function setupTheme() {
  const root = document.documentElement;
  const colors = CONFIG.customColors;

  // Set CSS Variables from config dynamically
  root.style.setProperty("--accent", colors.accent);
  root.style.setProperty("--primary", colors.primary);
  root.style.setProperty("--secondary", colors.secondary);
  root.style.setProperty("--gold", colors.gold);
  root.style.setProperty("--glass-bg", `rgba(${hexToRgb(colors.secondary)}, 0.45)`);
  root.style.setProperty("--glass-border", `rgba(${hexToRgb(colors.accent)}, 0.35)`);
  root.style.setProperty("--glass-shadow", `rgba(${hexToRgb(colors.primary)}, 0.08)`);
}

function hexToRgb(hex) {
  // Expand shorthand form (e.g. "03F") to full form (e.g. "0033FF")
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  const fullHex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex);
  return result
    ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
    : "255, 255, 255";
}

function hydrateContent() {
  // --- Loader Screen ---
  document.getElementById("loader-title").textContent = CONFIG.loader.title;
  document.getElementById("loader-subtitle").textContent = CONFIG.loader.subtitle;

  // --- Intro Screen ---
  document.getElementById("intro-title").textContent = CONFIG.intro.title;
  document.getElementById("intro-subtitle").textContent = CONFIG.intro.subtitle;
  document.getElementById("intro-warning").textContent = CONFIG.intro.warningText;
  document.getElementById("intro-btn-text").textContent = CONFIG.intro.enterButtonText;
  document.getElementById("intro-bg-video").src = CONFIG.intro.backgroundVideo;

  // --- Hero Section ---
  document.getElementById("hero-relation-tag").textContent = CONFIG.relationType;
  document.getElementById("hero-title").textContent = CONFIG.hero.title;
  document.getElementById("hero-subtitle").textContent = CONFIG.hero.subtitle;
  document.getElementById("hero-backdrop").style.backgroundImage = `url('${CONFIG.hero.bgImage}')`;

  // --- Music Section ---
  document.getElementById("player-cover").src = CONFIG.musicPlayer.coverUrl;
  document.getElementById("player-title").textContent = CONFIG.musicPlayer.title;
  document.getElementById("player-artist").textContent = CONFIG.musicPlayer.artist;
  document.getElementById("player-album").textContent = CONFIG.musicPlayer.album;
  document.getElementById("love-audio").src = CONFIG.musicPlayer.audioUrl;

  // --- Envelope Section ---
  document.getElementById("env-outside-title").textContent = CONFIG.envelope.outsideTitle;
  document.getElementById("env-outside-subtitle").textContent = CONFIG.envelope.outsideSubtitle;
  document.getElementById("wax-seal").style.background = `radial-gradient(circle, ${CONFIG.envelope.waxSealColor} 0%, #7F2020 100%)`;
  document.getElementById("seal-initials").textContent = CONFIG.envelope.sealInitials;
  document.getElementById("letter-date").textContent = CONFIG.envelope.letter.date;
  document.getElementById("letter-greeting").textContent = CONFIG.envelope.letter.greeting;
  document.getElementById("letter-closing").textContent = CONFIG.envelope.letter.closing;
  document.getElementById("letter-signature").textContent = CONFIG.envelope.letter.signature;

  // --- Counter Section ---
  document.getElementById("counter-title").textContent = CONFIG.counter.title;
  document.getElementById("counter-subtitle").textContent = CONFIG.counter.subtitle;
  document.getElementById("counter-milestone").textContent = CONFIG.counter.milestoneMessage;
  document.getElementById("label-years").textContent = CONFIG.counter.labels.years;
  document.getElementById("label-months").textContent = CONFIG.counter.labels.months;
  document.getElementById("label-days").textContent = CONFIG.counter.labels.days;
  document.getElementById("label-hours").textContent = CONFIG.counter.labels.hours;
  document.getElementById("label-minutes").textContent = CONFIG.counter.labels.minutes;
  document.getElementById("label-seconds").textContent = CONFIG.counter.labels.seconds;

  // --- Timeline Section ---
  document.getElementById("timeline-title").textContent = CONFIG.timeline.title;
  document.getElementById("timeline-subtitle").textContent = CONFIG.timeline.subtitle;
  const timelineNodesContainer = document.getElementById("timeline-nodes-container");
  CONFIG.timeline.milestones.forEach((item) => {
    const node = document.createElement("div");
    node.className = "timeline-node";
    node.innerHTML = `
      <div class="timeline-dot"></div>
      <div class="timeline-content-card">
        <img src="${item.image}" alt="${item.title}" class="timeline-photo" loading="lazy" />
        <div class="timeline-body">
          <span class="timeline-node-date font-mono uppercase">${item.date}</span>
          <h3 class="timeline-node-title">${item.title}</h3>
          <p class="timeline-node-desc">${item.description}</p>
        </div>
      </div>
    `;
    timelineNodesContainer.appendChild(node);
  });

  // --- Gallery Section ---
  document.getElementById("gallery-title").textContent = CONFIG.gallery.title;
  document.getElementById("gallery-subtitle").textContent = CONFIG.gallery.subtitle;
  const galleryPhotosContainer = document.getElementById("gallery-photos-container");
  CONFIG.gallery.photos.forEach((photo, index) => {
    const photoCard = document.createElement("div");
    photoCard.className = "gallery-item";
    photoCard.setAttribute("data-index", index);
    photoCard.innerHTML = `
      <img src="${photo.url}" alt="${photo.caption}" class="gallery-img" loading="lazy" />
      <div class="gallery-overlay">
        <p class="gallery-caption">${photo.caption}</p>
      </div>
    `;
    galleryPhotosContainer.appendChild(photoCard);
  });

  // --- Video Section ---
  document.getElementById("video-title").textContent = CONFIG.videoMemories.title;
  document.getElementById("video-subtitle").textContent = CONFIG.videoMemories.subtitle;
  document.getElementById("memories-video").src = CONFIG.videoMemories.videoUrl;
  document.getElementById("video-quote").textContent = CONFIG.videoMemories.quote;
  document.getElementById("video-author").textContent = CONFIG.videoMemories.author;

  // --- Reasons Section ---
  document.getElementById("reasons-title").textContent = CONFIG.reasons.title;
  document.getElementById("reasons-subtitle").textContent = CONFIG.reasons.subtitle;
  const reasonsCardsContainer = document.getElementById("reasons-cards-container");
  CONFIG.reasons.cards.forEach((card) => {
    const cardEl = document.createElement("div");
    cardEl.className = "reason-card-wrapper";
    cardEl.innerHTML = `
      <div class="reason-card-inner">
        <div class="reason-card-front">
          <span class="reason-num">${card.number}</span>
          <h3 class="reason-title">${card.title}</h3>
          <div class="reason-hint">Tap to Reveal <i data-lucide="sparkles" class="inline" style="width:12px;height:12px;color:var(--gold);"></i></div>
        </div>
        <div class="reason-card-back">
          <span class="reason-num">${card.number}</span>
          <p class="reason-desc">${card.description}</p>
          <div class="reason-hint">Tap to Flip back</div>
        </div>
      </div>
    `;
    cardEl.addEventListener("click", () => {
      cardEl.classList.toggle("flipped");
    });
    reasonsCardsContainer.appendChild(cardEl);
  });

  // --- Gift Box Section ---
  document.getElementById("gift-outside-text").textContent = CONFIG.giftBox.outsideText;
  document.getElementById("gift-unwind-hint").textContent = CONFIG.giftBox.clickToOpenText;
  document.getElementById("gift-image").src = CONFIG.giftBox.giftImage;
  document.getElementById("gift-title").textContent = CONFIG.giftBox.giftTitle;
  document.getElementById("gift-description").textContent = CONFIG.giftBox.giftDescription;

  // --- Proposal Ending ---
  document.getElementById("proposal-question").textContent = CONFIG.proposal.question;
  document.getElementById("proposal-yes-btn").textContent = CONFIG.proposal.yesButtonText;
  document.getElementById("proposal-no-btn").textContent = CONFIG.proposal.noButtonText;

  // --- Thank-You Screen ---
  document.getElementById("thank-you-title").textContent = CONFIG.thankYou.title;
  document.getElementById("thank-you-subtitle").textContent = CONFIG.thankYou.subtitle;
  document.getElementById("thank-you-quote").textContent = CONFIG.thankYou.bottomQuote;
  document.getElementById("thank-you-footer").textContent = CONFIG.thankYou.footerText;
}

/* ==========================================================================
   CINEMATIC LOADER
   ========================================================================== */

function initLoader() {
  const loaderScreen = document.getElementById("loader-screen");
  const progressFill = document.getElementById("loader-progress");
  const statusText = document.getElementById("loader-status");

  const duration = CONFIG.loader.durationMs;
  const intervalTime = 80;
  const totalSteps = duration / intervalTime;
  let currentStep = 0;

  const texts = CONFIG.loader.loadingTexts;
  const textStepSize = Math.ceil(totalSteps / texts.length);

  const loaderInterval = setInterval(() => {
    currentStep++;
    const progressPercent = Math.min((currentStep / totalSteps) * 100, 100);
    progressFill.style.width = `${progressPercent}%`;

    // Rotate loader text descriptions
    const textIndex = Math.min(Math.floor(currentStep / textStepSize), texts.length - 1);
    statusText.textContent = texts[textIndex];

    if (currentStep >= totalSteps) {
      clearInterval(loaderInterval);
      setTimeout(() => {
        // Transition from Loader to Intro Screen
        loaderScreen.classList.remove("active");
        document.getElementById("intro-screen").classList.add("active");
      }, 500);
    }
  }, intervalTime);
}

/* ==========================================================================
   MOVIE INTRO
   ========================================================================== */

function initIntro() {
  const introScreen = document.getElementById("intro-screen");
  const enterBtn = document.getElementById("enter-experience-btn");
  const expContainer = document.getElementById("experience-container");
  const loveAudio = document.getElementById("love-audio");

  enterBtn.addEventListener("click", () => {
    // 1. Play audio immediately to secure permission inside modern browser policy
    loveAudio.play()
      .then(() => {
        soundHelixActive = true;
        document.getElementById("play-pause-btn").classList.add("playing");
        document.getElementById("play-icon").setAttribute("data-lucide", "pause");
        document.getElementById("vinyl-disc").classList.add("playing");
        if (window.lucide) window.lucide.createIcons();
      })
      .catch((e) => {
        console.log("Audio autoplay block overridden, waiting for manual trigger in player widget.", e);
      });

    // 2. Beautiful Fade & Scale Out Transition
    introScreen.style.transform = "scale(1.05)";
    introScreen.classList.remove("active");

    // 3. Reveal and Fade In Main Experience container
    expContainer.style.display = "block";
    setTimeout(() => {
      expContainer.style.opacity = "1";
      // Force scroll observer activation for initially loaded top elements
      window.dispatchEvent(new Event("scroll"));
    }, 100);
  });
}

/* ==========================================================================
   SPOTIFY-STYLE MUSIC PLAYER & FLOATING MINI PLAYER
   ========================================================================== */

function initMusicPlayer() {
  const loveAudio = document.getElementById("love-audio");
  const playPauseBtn = document.getElementById("play-pause-btn");
  const playIcon = document.getElementById("play-icon");
  const progressBar = document.getElementById("progress-bar");
  const currentTimeLabel = document.getElementById("current-time");
  const durationLabel = document.getElementById("duration-time");
  const vinylDisc = document.getElementById("vinyl-disc");
  const volumeSlider = document.getElementById("volume-slider");
  const liveLyrics = document.getElementById("live-lyrics");
  const lyricsWindow = document.getElementById("lyrics-window");
  const equalizer = document.getElementById("audio-equalizer");
  
  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");

  const miniPlayer = document.getElementById("floating-mini-player");
  const miniPlayPauseBtn = document.getElementById("mini-play-pause-btn");
  const miniPlayIcon = document.getElementById("mini-play-icon");
  const miniPlayerCover = document.getElementById("mini-player-cover");

  const lyrics = CONFIG.musicPlayer.lyrics;

  // Hydrate mini player static elements
  miniPlayerCover.src = CONFIG.musicPlayer.coverUrl;
  document.getElementById("mini-player-title").textContent = CONFIG.musicPlayer.title;
  document.getElementById("mini-player-artist").textContent = CONFIG.musicPlayer.artist;

  // Master Playback UI Sync Function
  function syncPlaybackUI(isPlaying) {
    if (isPlaying) {
      playPauseBtn.classList.add("playing");
      vinylDisc.classList.add("playing");
      playIcon.setAttribute("data-lucide", "pause");
      if (equalizer) equalizer.classList.add("playing");
      
      miniPlayIcon.setAttribute("data-lucide", "pause");
      miniPlayerCover.classList.add("playing");
    } else {
      playPauseBtn.classList.remove("playing");
      vinylDisc.classList.remove("playing");
      playIcon.setAttribute("data-lucide", "play");
      if (equalizer) equalizer.classList.remove("playing");
      
      miniPlayIcon.setAttribute("data-lucide", "play");
      miniPlayerCover.classList.remove("playing");
    }
    if (window.lucide) window.lucide.createIcons();
  }

  // Monitor native audio states for robust synchronization
  loveAudio.addEventListener("play", () => {
    syncPlaybackUI(true);
  });

  loveAudio.addEventListener("pause", () => {
    syncPlaybackUI(false);
  });

  // Toggle Play/Pause - Main Player
  playPauseBtn.addEventListener("click", () => {
    if (loveAudio.paused) {
      loveAudio.play().catch(err => console.log("Playback failed:", err));
    } else {
      loveAudio.pause();
    }
  });

  // Toggle Play/Pause - Floating Mini Player
  miniPlayPauseBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (loveAudio.paused) {
      loveAudio.play().catch(err => console.log("Playback failed:", err));
    } else {
      loveAudio.pause();
    }
  });

  // Equalizer Tap toggles playback as well
  if (equalizer) {
    equalizer.addEventListener("click", () => {
      if (loveAudio.paused) {
        loveAudio.play().catch(err => console.log("Playback failed:", err));
      } else {
        loveAudio.pause();
      }
    });
  }

  // Scroll observer to slide-up/slide-down the mini player
  const musicSection = document.getElementById("music-section");
  window.addEventListener("scroll", () => {
    if (!musicSection) return;
    const rect = musicSection.getBoundingClientRect();
    // If user scrolled past the bottom of the music player section, show the mini player
    if (rect.bottom < 0) {
      miniPlayer.classList.add("show-mini");
    } else {
      miniPlayer.classList.remove("show-mini");
    }
  }, { passive: true });

  // Track buttons skip
  prevBtn.addEventListener("click", () => {
    loveAudio.currentTime = Math.max(0, loveAudio.currentTime - 10);
  });
  
  nextBtn.addEventListener("click", () => {
    loveAudio.currentTime = Math.min(loveAudio.duration || 1000, loveAudio.currentTime + 10);
  });

  // Volume control
  volumeSlider.addEventListener("input", (e) => {
    loveAudio.volume = e.target.value;
  });

  // Audio metadata loaded
  loveAudio.addEventListener("loadedmetadata", () => {
    durationLabel.textContent = formatTime(loveAudio.duration);
  });

  // Update Progress & Lyrics
  loveAudio.addEventListener("timeupdate", () => {
    const curTime = loveAudio.currentTime;
    const duration = loveAudio.duration || 1;
    
    // Update bar
    progressBar.value = (curTime / duration) * 100;
    
    // Update labels
    currentTimeLabel.textContent = formatTime(curTime);
    if (loveAudio.duration) {
      durationLabel.textContent = formatTime(loveAudio.duration);
    }

    // Dynamic Synced Lyrics Highlighting
    let activeLyricText = "♫";
    for (let i = 0; i < lyrics.length; i++) {
      if (curTime >= lyrics[i].time) {
        activeLyricText = lyrics[i].text;
      }
    }

    if (liveLyrics.textContent !== activeLyricText) {
      // micro fade-out and fade-in
      lyricsWindow.classList.add("pulse-lyrics");
      setTimeout(() => {
        liveLyrics.textContent = activeLyricText;
        lyricsWindow.classList.remove("pulse-lyrics");
      }, 150);
    }
  });

  // Drag Seek
  progressBar.addEventListener("input", (e) => {
    const duration = loveAudio.duration || 0;
    loveAudio.currentTime = (e.target.value / 100) * duration;
  });

  function formatTime(secs) {
    if (isNaN(secs)) return "0:00";
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  }
}

/* ==========================================================================
   INTERACTIVE ENVELOPE & TYPEWRITER LETTER
   ========================================================================== */

function initEnvelope() {
  const envelope = document.getElementById("interactive-envelope");
  const waxSeal = document.getElementById("wax-seal");
  let envelopeOpened = false;

  waxSeal.addEventListener("click", (e) => {
    e.stopPropagation(); // Stop bubbling to envelope tap
    if (envelopeOpened) return;

    envelopeOpened = true;
    envelope.classList.add("open");

    // Phase 1: Fold flap open (CSS transitions 0.5s)
    // Phase 2: Slide paper halfway out (0.7s)
    // Phase 3: Transition to full screen overlay paper (1.2s total delay)
    setTimeout(() => {
      envelope.classList.add("open-large");
      startTypewriter();
    }, 1200);
  });

  // Tap anywhere on expanded paper to close letter and return to screen
  const letterPaper = document.getElementById("letter-paper");
  letterPaper.addEventListener("click", (e) => {
    if (!envelope.classList.contains("open-large")) return;
    
    // If the user clicked interactive buttons or paragraphs let them select text.
    // Otherwise, close on clicking borders/padding.
    if (e.target === letterPaper || e.target.classList.contains("letter-content-inner")) {
      envelope.classList.remove("open-large");
      // keep it slide-opened slightly so they can re-click
    }
  });
}

function startTypewriter() {
  const container = document.getElementById("letter-paragraphs-container");
  if (container.children.length > 0) return; // Already typed out

  const paragraphs = CONFIG.envelope.letter.paragraphs;
  let paragraphIndex = 0;
  let charIndex = 0;

  // Insert a flashing cursor wrapper
  const activeParagraph = document.createElement("p");
  activeParagraph.className = "letter-paragraph";
  container.appendChild(activeParagraph);

  function typeChar() {
    if (paragraphIndex < paragraphs.length) {
      const currentText = paragraphs[paragraphIndex];
      
      if (charIndex < currentText.length) {
        activeParagraph.textContent += currentText[charIndex];
        charIndex++;
        setTimeout(typeChar, 25); // Luxurious fluid typing speed
      } else {
        // Line break, move to next paragraph
        paragraphIndex++;
        charIndex = 0;
        
        if (paragraphIndex < paragraphs.length) {
          const nextParagraph = document.createElement("p");
          nextParagraph.className = "letter-paragraph mt-4";
          container.appendChild(nextParagraph);
          // Update pointer to active
          activeParagraph.classList.remove("char-cursor");
          nextParagraph.classList.add("char-cursor");
          
          // Small breathing pause between lines
          setTimeout(typeChar, 400);
        } else {
          // Finished typewriter sequence. Draw signature
          activeParagraph.classList.remove("char-cursor");
          const signatureEl = document.getElementById("letter-signature");
          const closingEl = document.getElementById("letter-closing");
          closingEl.style.opacity = "1";
          signatureEl.style.opacity = "1";
          signatureEl.style.transform = "rotate(-3deg) scale(1.05)";
        }
      }
    }
  }

  activeParagraph.classList.add("char-cursor");
  typeChar();
}

/* ==========================================================================
   LIVE RELATIONSHIP COUNTER
   ========================================================================== */

function initCounter() {
  const startDateStr = CONFIG.counter.startDate;
  const startDate = new Date(startDateStr);

  function updateTimer() {
    const now = new Date();
    const diffMs = now - startDate;

    if (diffMs < 0) {
      // Future date set fallback
      return;
    }

    // Precise date math
    let years = now.getFullYear() - startDate.getFullYear();
    let months = now.getMonth() - startDate.getMonth();
    let days = now.getDate() - startDate.getDate();

    if (days < 0) {
      months--;
      // Get days in previous month
      const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      days += prevMonth.getDate();
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    // Calculate hours, mins, secs remaining
    const hours = now.getHours() - startDate.getHours();
    let displayHours = hours;
    if (displayHours < 0) displayHours += 24;

    const minutes = now.getMinutes() - startDate.getMinutes();
    let displayMinutes = minutes;
    if (displayMinutes < 0) displayMinutes += 60;

    const seconds = now.getSeconds() - startDate.getSeconds();
    let displaySeconds = seconds;
    if (displaySeconds < 0) displaySeconds += 60;

    // Direct DOM hydration
    document.getElementById("count-years").textContent = padNum(years);
    document.getElementById("count-months").textContent = padNum(months);
    document.getElementById("count-days").textContent = padNum(days);
    document.getElementById("count-hours").textContent = padNum(displayHours);
    document.getElementById("count-minutes").textContent = padNum(displayMinutes);
    document.getElementById("count-seconds").textContent = padNum(displaySeconds);
  }

  function padNum(num) {
    return num < 10 ? "0" + num : num;
  }

  // Initial call, then run at intervals
  updateTimer();
  setInterval(updateTimer, 1000);
}

/* ==========================================================================
   VIDEO MEMORIES CONTROLLER
   ========================================================================== */

function initVideoMemories() {
  const video = document.getElementById("memories-video");
  const soundBtn = document.getElementById("video-sound-toggle");
  const soundIcon = document.getElementById("video-sound-icon");

  soundBtn.addEventListener("click", () => {
    if (video.muted) {
      video.muted = false;
      soundIcon.setAttribute("data-lucide", "volume-2");
    } else {
      video.muted = true;
      soundIcon.setAttribute("data-lucide", "volume-x");
    }
    if (window.lucide) window.lucide.createIcons();
  });
}

/* ==========================================================================
   INTERACTIVE GIFT BOX
   ========================================================================== */

function initGiftBox() {
  const giftInteractive = document.getElementById("gift-container-interactive");
  const giftBox = document.getElementById("physical-gift-box");
  const giftRevealCard = document.getElementById("gift-reveal-card");
  let giftOpened = false;

  giftInteractive.addEventListener("click", () => {
    if (giftOpened) return;
    giftOpened = true;

    // Play visual lid flip
    giftBox.classList.add("box-open");

    // Launch glitter sparks
    triggerGlitterExplosion();

    // Fade reveal content after lid animations
    setTimeout(() => {
      giftRevealCard.classList.remove("hidden-card");
      setTimeout(() => {
        giftRevealCard.classList.add("show-card");
      }, 50);
    }, 600);
  });
}

function triggerGlitterExplosion() {
  // Spawn 60 vibrant glitter particles inside the particles canvas
  for (let i = 0; i < 60; i++) {
    particlesArray.push(new SparkleParticle());
  }
}

class SparkleParticle {
  constructor() {
    this.x = window.innerWidth / 2;
    this.y = window.innerHeight / 2 + 100; // rough location of gift box
    this.size = Math.random() * 6 + 2;
    this.speedX = Math.random() * 12 - 6;
    this.speedY = Math.random() * -14 - 3;
    this.color = Math.random() > 0.5 ? CONFIG.customColors.accent : CONFIG.customColors.gold;
    this.gravity = 0.25;
    this.life = 1;
    this.decay = Math.random() * 0.015 + 0.01;
  }

  update() {
    this.speedY += this.gravity;
    this.x += this.speedX;
    this.y += this.speedY;
    this.life -= this.decay;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.life;
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 10;
    ctx.shadowColor = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/* ==========================================================================
   PROPOSAL INTERACTIVE ENDING
   ========================================================================== */

function initProposal() {
  const yesBtn = document.getElementById("proposal-yes-btn");
  const noBtn = document.getElementById("proposal-no-btn");
  const thankYouSec = document.getElementById("thank-you-section");
  const mainProposalSec = document.getElementById("proposal-section");

  let noClickCount = 0;
  let yesScale = 1.0;

  // No button persuasive logic
  noBtn.addEventListener("click", () => {
    const responses = CONFIG.proposal.noButtonResponses;
    noBtn.textContent = responses[noClickCount % responses.length];
    noClickCount++;

    // Grow the Yes button to create a funny, heartwarming psychological nudge
    yesScale += 0.18;
    yesBtn.style.transform = `scale(${yesScale})`;
    yesBtn.style.boxShadow = `0 15px 40px rgba(226, 164, 164, ${0.15 + (yesScale - 1) * 0.25})`;

    // Slide "No" button slightly away randomly
    const randomX = Math.random() * 120 - 60;
    const randomY = Math.random() * 50 - 25;
    noBtn.style.transform = `translate(${randomX}px, ${randomY}px)`;
  });

  // Yes button acceptance sequence
  yesBtn.addEventListener("click", () => {
    // 1. Hide proposal section smoothly
    mainProposalSec.style.opacity = "0";
    setTimeout(() => {
      mainProposalSec.style.display = "none";

      // 2. Reveal and scroll to ultimate Thank You celebration card
      thankYouSec.classList.add("show-final");
      setTimeout(() => {
        thankYouSec.scrollIntoView({ behavior: "smooth" });
      }, 100);

      // 3. Launch heavy celebratory fireworks continuous loop
      launchFireworksShow();
    }, 600);
  });
}

/* ==========================================================================
   FALLING PETALS & ATMOSPHERE ENGINE
   ========================================================================== */

function initAtmosphere() {
  const canvas = document.getElementById("atmosphere-canvas");
  atmosphereCtx = canvas.getContext("2d");

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  // Seed initial petals from config
  if (CONFIG.atmosphere.enableFlowerPetals) {
    const petalCount = CONFIG.atmosphere.petalCount;
    for (let i = 0; i < petalCount; i++) {
      petalArray.push(new FlowerPetal(canvas.width, canvas.height));
    }
  }

  // Animation Loop for atmospheric canvas
  function animateAtmosphere() {
    atmosphereCtx.clearRect(0, 0, canvas.width, canvas.height);

    // Update & draw flower petals
    petalArray.forEach((petal) => {
      petal.update(canvas.width, canvas.height);
      petal.draw(atmosphereCtx);
    });

    // Update & draw dynamic sparkles (gift box / glitter particles)
    particlesArray.forEach((particle, index) => {
      particle.update();
      particle.draw(atmosphereCtx);
      if (particle.life <= 0) {
        particlesArray.splice(index, 1);
      }
    });

    requestAnimationFrame(animateAtmosphere);
  }

  requestAnimationFrame(animateAtmosphere);
}

class FlowerPetal {
  constructor(canvasWidth, canvasHeight) {
    this.x = Math.random() * canvasWidth;
    this.y = Math.random() * canvasHeight - canvasHeight;
    this.size = Math.random() * 12 + 6;
    this.speedX = Math.random() * 1.5 - 0.75;
    this.speedY = Math.random() * (CONFIG.atmosphere.petalSpeedRange[1] - CONFIG.atmosphere.petalSpeedRange[0]) + CONFIG.atmosphere.petalSpeedRange[0];
    this.rotation = Math.random() * 360;
    this.rotationSpeed = Math.random() * 2 - 1;
    this.opacity = Math.random() * 0.4 + 0.4;
    this.windFrequency = Math.random() * 0.02 + 0.005;
    this.windAmplitude = Math.random() * 1.5 + 0.5;
  }

  update(canvasWidth, canvasHeight) {
    this.y += this.speedY;
    // Apply sine-wave sway to mimic natural wind
    this.x += this.speedX + Math.sin(this.y * this.windFrequency) * this.windAmplitude;
    this.rotation += this.rotationSpeed;

    // Reset loop if off screen
    if (this.y > canvasHeight + 20) {
      this.y = -20;
      this.x = Math.random() * canvasWidth;
      this.opacity = Math.random() * 0.4 + 0.4;
    }
    if (this.x > canvasWidth + 20) {
      this.x = -20;
    } else if (this.x < -20) {
      this.x = canvasWidth + 20;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.opacity;
    ctx.translate(this.x, this.y);
    ctx.rotate((this.rotation * Math.PI) / 180);
    
    // Draw an organic 2D soft pink rose petal using quadratic curves
    ctx.fillStyle = CONFIG.customColors.accent;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-this.size, -this.size / 2, -this.size, this.size / 2);
    ctx.quadraticCurveTo(-this.size / 2, this.size, 0, this.size);
    ctx.quadraticCurveTo(this.size / 2, this.size, this.size, this.size / 2);
    ctx.quadraticCurveTo(this.size, -this.size / 2, 0, 0);
    ctx.closePath();
    ctx.fill();
    
    // Subtle accent leaf line for realistic detail
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(0, this.size / 2, 0, this.size);
    ctx.stroke();
    
    ctx.restore();
  }
}

/* ==========================================================================
   CELEBRATORY FIREWORKS SYSTEM
   ========================================================================== */

function launchFireworksShow() {
  const canvas = document.getElementById("fireworks-canvas");
  fireworksCtx = canvas.getContext("2d");

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  // Start continuous automatic random launch interval
  setInterval(() => {
    const startX = Math.random() * canvas.width;
    const targetX = Math.random() * (canvas.width * 0.8) + (canvas.width * 0.1);
    const targetY = Math.random() * (canvas.height * 0.4) + (canvas.height * 0.1);
    fireworkArray.push(new FireworkShell(startX, canvas.height, targetX, targetY));
  }, 750);

  function animateFireworks() {
    // Soft transparent trail fill for luxurious glowing paths
    fireworksCtx.fillStyle = "rgba(28, 25, 23, 0.15)";
    fireworksCtx.fillRect(0, 0, canvas.width, canvas.height);

    // Update & draw active shells rising
    fireworkArray.forEach((shell, index) => {
      shell.update();
      shell.draw(fireworksCtx);
      if (shell.exploded) {
        fireworkArray.splice(index, 1);
      }
    });

    // Update & draw exploding stars falling
    fireworkArray.forEach((shell) => {
      shell.stars.forEach((star, sIdx) => {
        star.update();
        star.draw(fireworksCtx);
        if (star.alpha <= 0) {
          shell.stars.splice(sIdx, 1);
        }
      });
    });

    requestAnimationFrame(animateFireworks);
  }

  requestAnimationFrame(animateFireworks);
}

class FireworkShell {
  constructor(startX, startY, targetX, targetY) {
    this.x = startX;
    this.y = startY;
    this.targetX = targetX;
    this.targetY = targetY;
    
    // Speed math
    this.distanceToTarget = calculateDistance(startX, startY, targetX, targetY);
    this.distanceTraveled = 0;
    this.angle = Math.atan2(targetY - startY, targetX - startX);
    this.speed = 12;
    this.exploded = false;
    this.color = Math.random() > 0.5 ? CONFIG.customColors.accent : CONFIG.customColors.gold;
    this.stars = [];
    this.coordinates = [];
    this.coordinateCount = 3;
    while (this.coordinateCount--) {
      this.coordinates.push([this.x, this.y]);
    }
  }

  update() {
    this.coordinates.pop();
    this.coordinates.unshift([this.x, this.y]);

    const vx = Math.cos(this.angle) * this.speed;
    const vy = Math.sin(this.angle) * this.speed;

    this.x += vx;
    this.y += vy;

    this.distanceTraveled = calculateDistance(this.targetX, this.targetY, this.x, this.y);
    if (this.distanceTraveled < 15 || this.y <= this.targetY) {
      this.explode();
    }
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.moveTo(this.coordinates[this.coordinates.length - 1][0], this.coordinates[this.coordinates.length - 1][1]);
    ctx.lineTo(this.x, this.y);
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  explode() {
    this.exploded = true;
    const starCount = 80;
    for (let i = 0; i < starCount; i++) {
      this.stars.push(new FireworkStar(this.targetX, this.targetY, this.color));
    }
  }
}

class FireworkStar {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.angle = Math.random() * Math.PI * 2;
    this.speed = Math.random() * 8 + 1;
    this.gravity = 0.12;
    this.friction = 0.96;
    this.alpha = 1;
    this.decay = Math.random() * 0.018 + 0.008;
    this.coordinates = [];
    this.coordinateCount = 5;
    while (this.coordinateCount--) {
      this.coordinates.push([this.x, this.y]);
    }
  }

  update() {
    this.coordinates.pop();
    this.coordinates.unshift([this.x, this.y]);

    this.speed *= this.friction;
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed + this.gravity;
    this.alpha -= this.decay;
  }

  draw(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(this.coordinates[this.coordinates.length - 1][0], this.coordinates[this.coordinates.length - 1][1]);
    ctx.lineTo(this.x, this.y);
    ctx.strokeStyle = this.color;
    ctx.globalAlpha = this.alpha;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
}

function calculateDistance(x1, y1, x2, y2) {
  const xDiff = x1 - x2;
  const yDiff = y1 - y2;
  return Math.sqrt(xDiff * xDiff + yDiff * yDiff);
}

/* ==========================================================================
   SCROLL OBSERVERS & REVEAL SYSTEM
   ========================================================================== */

function initScrollReveals() {
  const revealElements = document.querySelectorAll(".scroll-reveal");

  // Elegant reveal options
  const observerOptions = {
    root: null, // Viewport
    rootMargin: "0px",
    threshold: 0.12 // Element enters 12% in
  };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("reveal-active");
        observer.unobserve(entry.target); // Reveal only once for stable frame performance
      }
    });
  }, observerOptions);

  revealElements.forEach((el) => {
    observer.observe(el);
  });

  // Smooth background parallax scroll observer
  const heroBackdrop = document.getElementById("hero-backdrop");
  if (CONFIG.atmosphere.enableParallax) {
    window.addEventListener("scroll", () => {
      const scrolled = window.pageYOffset;
      if (scrolled < window.innerHeight) {
        // Translate visual backdrop slightly slower for depth simulation
        heroBackdrop.style.transform = `translateY(${scrolled * 0.35}px) scale(1.05)`;
      }
    });
  }
}

/* ==========================================================================
   FULLSCREEN GALLERY LIGHTBOX
   ========================================================================== */

function initGalleryLightbox() {
  const lightbox = document.getElementById("lightbox-overlay");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const closeBtn = document.getElementById("lightbox-close");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");

  if (!lightbox || !lightboxImg) return;

  const photos = CONFIG.gallery.photos;
  let currentIndex = 0;

  function openLightbox(index) {
    currentIndex = index;
    updateLightboxContent();
    lightbox.classList.add("active");
  }

  function closeLightbox() {
    lightbox.classList.remove("active");
  }

  function updateLightboxContent() {
    if (currentIndex < 0) currentIndex = photos.length - 1;
    if (currentIndex >= photos.length) currentIndex = 0;

    const photo = photos[currentIndex];
    
    // Smooth transition between image swapping
    lightboxImg.style.opacity = "0";
    setTimeout(() => {
      lightboxImg.src = photo.url;
      lightboxCaption.textContent = photo.caption;
      lightboxImg.style.opacity = "1";
    }, 200);
  }

  // Bind click event to gallery items
  const galleryItems = document.querySelectorAll(".gallery-item");
  galleryItems.forEach((item) => {
    item.addEventListener("click", () => {
      const index = parseInt(item.getAttribute("data-index") || "0", 10);
      openLightbox(index);
    });
  });

  // Controls
  closeBtn.addEventListener("click", closeLightbox);
  prevBtn.addEventListener("click", () => {
    openLightbox(currentIndex - 1);
  });
  nextBtn.addEventListener("click", () => {
    openLightbox(currentIndex + 1);
  });

  // Close lightbox if clicking black backdrop
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox || e.target.classList.contains("lightbox-content")) {
      closeLightbox();
    }
  });

  // Keyboard navigation for power-users
  window.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("active")) return;
    
    if (e.key === "Escape") {
      closeLightbox();
    } else if (e.key === "ArrowLeft") {
      openLightbox(currentIndex - 1);
    } else if (e.key === "ArrowRight") {
      openLightbox(currentIndex + 1);
    }
  });
}
