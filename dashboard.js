/**
 * HeartNote Studio — Dashboard Controller
 * Apple-style builder for personalized apology websites.
 */

import DEFAULT_CONFIG from "./config.js";
import { initProduction, syncProjectFromForm, renderProjectsList, getActiveProjectId } from "./studio-production.js";
import { exportProjectBundle } from "./studio-storage.js";
import { downloadBlob } from "./studio-generator.js";

const STORAGE_KEY = "heartnote-config";
const PROJECT_KEY = "heartnote-project-title";

const THEME_PRESETS = {
  "rose-gold": {
    accent: "#E2A4A4",
    primary: "#1C1917",
    secondary: "#FDFBF7",
    gold: "#D4AF37",
  },
  champagne: {
    accent: "#C9A87C",
    primary: "#2A2520",
    secondary: "#FAF6F0",
    gold: "#E8D5B5",
  },
  "midnight-crimson": {
    accent: "#C41E3A",
    primary: "#0D0D0D",
    secondary: "#F5F0F0",
    gold: "#8B0000",
  },
  "emerald-velvet": {
    accent: "#2D6A4F",
    primary: "#1B1B1B",
    secondary: "#F0F7F4",
    gold: "#95D5B2",
  },
};

let currentConfig = structuredClone(DEFAULT_CONFIG);
let saveTimeout = null;

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initThemePresets();
  initButtons();
  initAutoSave();
  loadStoredConfig();
  populateForm();
  updateProjectName();
  updateThemePreview();
  refreshIcons();
  initProduction({
    getConfig: () => currentConfig,
    setConfig: (config) => {
      currentConfig = structuredClone(config);
    },
    readFormIntoConfig,
    populateForm,
    updateProjectName,
    updateThemePreview,
    scheduleSave,
    showToast,
    refreshIcons,
  });
});

/* --------------------------------------------------------------------------
   Navigation
   -------------------------------------------------------------------------- */

function initNavigation() {
  const navItems = document.querySelectorAll(".nav-item");
  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      const section = item.dataset.section;
      navItems.forEach((n) => n.classList.remove("active"));
      item.classList.add("active");
      document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
      document.getElementById(`panel-${section}`)?.classList.add("active");
    });
  });
}

/* --------------------------------------------------------------------------
   Config persistence
   -------------------------------------------------------------------------- */

function loadStoredConfig() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      currentConfig = JSON.parse(stored);
    } catch {
      currentConfig = structuredClone(DEFAULT_CONFIG);
    }
  }
}

function saveConfig() {
  readFormIntoConfig();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(currentConfig));
  syncProjectFromForm();
  renderProjectsList();
  markSaved();
}

function scheduleSave() {
  markUnsaved();
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(saveConfig, 400);
}

function markSaved() {
  const indicator = document.getElementById("save-indicator");
  indicator?.classList.remove("unsaved");
  indicator.querySelector(".save-text").textContent = "All changes saved";
}

function markUnsaved() {
  const indicator = document.getElementById("save-indicator");
  indicator?.classList.add("unsaved");
  indicator.querySelector(".save-text").textContent = "Saving…";
}

/* --------------------------------------------------------------------------
   Form ↔ Config mapping
   -------------------------------------------------------------------------- */

function populateForm() {
  const c = currentConfig;

  setValue("sender", c.sender);
  setValue("receiver", c.receiver);
  setValue("relationType", c.relationType);
  setValue("project-title", localStorage.getItem(PROJECT_KEY) || `Apology for ${c.receiver}`);

  setValue("loader-title", c.loader.title);
  setValue("loader-subtitle", c.loader.subtitle);

  setValue("intro-title", c.intro.title);
  setValue("intro-subtitle", c.intro.subtitle);
  setValue("intro-warning", c.intro.warningText);
  setValue("intro-btn-text", c.intro.enterButtonText);
  setValue("intro-bg-video", c.intro.backgroundVideo);

  setValue("hero-title", c.hero.title);
  setValue("hero-subtitle", c.hero.subtitle);
  setValue("hero-bg-image", c.hero.bgImage);

  setValue("music-title", c.musicPlayer.title);
  setValue("music-artist", c.musicPlayer.artist);
  setValue("music-album", c.musicPlayer.album);
  setValue("music-cover", c.musicPlayer.coverUrl);
  setValue("music-audio", c.musicPlayer.audioUrl);
  setValue(
    "music-lyrics",
    c.musicPlayer.lyrics.map((l) => `${l.time}|${l.text}`).join("\n")
  );

  setValue("env-outside-title", c.envelope.outsideTitle);
  setValue("env-outside-subtitle", c.envelope.outsideSubtitle);
  setValue("seal-initials", c.envelope.sealInitials);
  setValue("wax-seal-color", c.envelope.waxSealColor);
  setValue("letter-date", c.envelope.letter.date);
  setValue("letter-greeting", c.envelope.letter.greeting);
  setValue("letter-paragraphs", c.envelope.letter.paragraphs.join("\n\n"));
  setValue("letter-closing", c.envelope.letter.closing);
  setValue("letter-signature", c.envelope.letter.signature);

  setValue("counter-start-date", toDatetimeLocal(c.counter.startDate));
  setValue("counter-title", c.counter.title);
  setValue("counter-subtitle", c.counter.subtitle);
  setValue("counter-milestone", c.counter.milestoneMessage);

  setValue("timeline-title", c.timeline.title);
  setValue("timeline-subtitle", c.timeline.subtitle);
  renderMilestones(c.timeline.milestones);

  setValue("gallery-title", c.gallery.title);
  setValue("gallery-subtitle", c.gallery.subtitle);
  renderPhotos(c.gallery.photos);

  setValue("video-title", c.videoMemories.title);
  setValue("video-subtitle", c.videoMemories.subtitle);
  setValue("video-url", c.videoMemories.videoUrl);
  setValue("video-quote", c.videoMemories.quote);
  setValue("video-author", c.videoMemories.author);

  setValue("reasons-title", c.reasons.title);
  setValue("reasons-subtitle", c.reasons.subtitle);
  renderReasons(c.reasons.cards);

  setValue("gift-outside-text", c.giftBox.outsideText);
  setValue("gift-click-text", c.giftBox.clickToOpenText);
  setValue("gift-image", c.giftBox.giftImage);
  setValue("gift-title", c.giftBox.giftTitle);
  setValue("gift-description", c.giftBox.giftDescription);

  setValue("proposal-question", c.proposal.question);
  setValue("proposal-yes", c.proposal.yesButtonText);
  setValue("proposal-no", c.proposal.noButtonText);
  setValue("proposal-no-responses", c.proposal.noButtonResponses.join("\n"));

  setValue("thank-you-title", c.thankYou.title);
  setValue("thank-you-subtitle", c.thankYou.subtitle);
  setValue("thank-you-quote", c.thankYou.bottomQuote);
  setValue("thank-you-footer", c.thankYou.footerText);

  setChecked("enableFlowerPetals", c.atmosphere.enableFlowerPetals);
  setChecked("enableParallax", c.atmosphere.enableParallax);

  setValue("color-accent", c.customColors.accent);
  setValue("color-primary", c.customColors.primary);
  setValue("color-secondary", c.customColors.secondary);
  setValue("color-gold", c.customColors.gold);

  highlightActivePreset(c.themePreset);
}

function readFormIntoConfig() {
  const c = currentConfig;

  c.sender = getValue("sender") || c.sender;
  c.receiver = getValue("receiver") || c.receiver;
  c.relationType = getValue("relationType") || c.relationType;

  const projectTitle = getValue("project-title");
  localStorage.setItem(PROJECT_KEY, projectTitle);

  c.loader.title = getValue("loader-title");
  c.loader.subtitle = getValue("loader-subtitle");

  c.intro.title = getValue("intro-title");
  c.intro.subtitle = getValue("intro-subtitle");
  c.intro.warningText = getValue("intro-warning");
  c.intro.enterButtonText = getValue("intro-btn-text");
  c.intro.backgroundVideo = getValue("intro-bg-video");

  c.hero.title = getValue("hero-title");
  c.hero.subtitle = getValue("hero-subtitle");
  c.hero.bgImage = getValue("hero-bg-image");

  c.musicPlayer.title = getValue("music-title");
  c.musicPlayer.artist = getValue("music-artist");
  c.musicPlayer.album = getValue("music-album");
  c.musicPlayer.coverUrl = getValue("music-cover");
  c.musicPlayer.audioUrl = getValue("music-audio");
  c.musicPlayer.lyrics = parseLyrics(getValue("music-lyrics"));

  c.envelope.outsideTitle = getValue("env-outside-title");
  c.envelope.outsideSubtitle = getValue("env-outside-subtitle");
  c.envelope.sealInitials = getValue("seal-initials");
  c.envelope.waxSealColor = getValue("wax-seal-color");
  c.envelope.letter.date = getValue("letter-date");
  c.envelope.letter.greeting = getValue("letter-greeting");
  c.envelope.letter.paragraphs = getValue("letter-paragraphs")
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  c.envelope.letter.closing = getValue("letter-closing");
  c.envelope.letter.signature = getValue("letter-signature");

  c.counter.startDate = fromDatetimeLocal(getValue("counter-start-date")) || c.counter.startDate;
  c.counter.title = getValue("counter-title");
  c.counter.subtitle = getValue("counter-subtitle");
  c.counter.milestoneMessage = getValue("counter-milestone");

  c.timeline.title = getValue("timeline-title");
  c.timeline.subtitle = getValue("timeline-subtitle");
  c.timeline.milestones = readMilestones();

  c.gallery.title = getValue("gallery-title");
  c.gallery.subtitle = getValue("gallery-subtitle");
  c.gallery.photos = readPhotos();

  c.videoMemories.title = getValue("video-title");
  c.videoMemories.subtitle = getValue("video-subtitle");
  c.videoMemories.videoUrl = getValue("video-url");
  c.videoMemories.quote = getValue("video-quote");
  c.videoMemories.author = getValue("video-author");

  c.reasons.title = getValue("reasons-title");
  c.reasons.subtitle = getValue("reasons-subtitle");
  c.reasons.cards = readReasons();

  c.giftBox.outsideText = getValue("gift-outside-text");
  c.giftBox.clickToOpenText = getValue("gift-click-text");
  c.giftBox.giftImage = getValue("gift-image");
  c.giftBox.giftTitle = getValue("gift-title");
  c.giftBox.giftDescription = getValue("gift-description");

  c.proposal.question = getValue("proposal-question");
  c.proposal.yesButtonText = getValue("proposal-yes");
  c.proposal.noButtonText = getValue("proposal-no");
  c.proposal.noButtonResponses = getValue("proposal-no-responses")
    .split("\n")
    .map((r) => r.trim())
    .filter(Boolean);

  c.thankYou.title = getValue("thank-you-title");
  c.thankYou.subtitle = getValue("thank-you-subtitle");
  c.thankYou.bottomQuote = getValue("thank-you-quote");
  c.thankYou.footerText = getValue("thank-you-footer");

  c.atmosphere.enableFlowerPetals = getChecked("enableFlowerPetals");
  c.atmosphere.enableParallax = getChecked("enableParallax");

  c.customColors.accent = getValue("color-accent");
  c.customColors.primary = getValue("color-primary");
  c.customColors.secondary = getValue("color-secondary");
  c.customColors.gold = getValue("color-gold");
  c.customColors.sparkleColor = `rgba(${hexToRgb(c.customColors.accent)}, 0.4)`;

  updateProjectName();
  updateThemePreview();
}

function updateProjectName() {
  const name = getValue("project-title") || `Apology for ${currentConfig.receiver}`;
  document.getElementById("project-name").textContent = name;
}

/* --------------------------------------------------------------------------
   Dynamic lists
   -------------------------------------------------------------------------- */

function renderMilestones(milestones) {
  const container = document.getElementById("milestones-list");
  container.innerHTML = "";
  milestones.forEach((m, i) => {
    container.appendChild(createMilestoneItem(m, i));
  });
}

function createMilestoneItem(data, index) {
  const el = document.createElement("div");
  el.className = "dynamic-item";
  el.dataset.index = index;
  el.innerHTML = `
    <div class="dynamic-item-header">
      <span>Milestone ${index + 1}</span>
      <button type="button" class="btn-remove" data-action="remove-milestone" aria-label="Remove">
        <i data-lucide="x"></i>
      </button>
    </div>
    <div class="form-row">
      <div class="field">
        <label>Date</label>
        <input type="text" data-field="date" value="${escapeAttr(data.date)}" />
      </div>
      <div class="field">
        <label>Title</label>
        <input type="text" data-field="title" value="${escapeAttr(data.title)}" />
      </div>
    </div>
    <div class="field">
      <label>Description</label>
      <textarea data-field="description" rows="2">${escapeHtml(data.description)}</textarea>
    </div>
    <div class="field">
      <label>Image URL</label>
      <input type="url" data-field="image" value="${escapeAttr(data.image)}" />
    </div>
  `;
  el.querySelector(".btn-remove").addEventListener("click", () => {
    el.remove();
    scheduleSave();
  });
  el.querySelectorAll("input, textarea").forEach((input) => {
    input.addEventListener("input", scheduleSave);
  });
  return el;
}

function readMilestones() {
  const items = document.querySelectorAll("#milestones-list .dynamic-item");
  return Array.from(items).map((el) => ({
    date: el.querySelector('[data-field="date"]')?.value || "",
    title: el.querySelector('[data-field="title"]')?.value || "",
    description: el.querySelector('[data-field="description"]')?.value || "",
    image: el.querySelector('[data-field="image"]')?.value || "",
  }));
}

function renderPhotos(photos) {
  const container = document.getElementById("photos-list");
  container.innerHTML = "";
  photos.forEach((p, i) => {
    container.appendChild(createPhotoItem(p, i));
  });
}

function createPhotoItem(data, index) {
  const el = document.createElement("div");
  el.className = "dynamic-item";
  el.innerHTML = `
    <div class="dynamic-item-header">
      <span>Photo ${index + 1}</span>
      <button type="button" class="btn-remove" aria-label="Remove">
        <i data-lucide="x"></i>
      </button>
    </div>
    <div class="field">
      <label>Image URL</label>
      <input type="url" data-field="url" value="${escapeAttr(data.url)}" />
    </div>
    <div class="field">
      <label>Caption</label>
      <input type="text" data-field="caption" value="${escapeAttr(data.caption)}" />
    </div>
  `;
  el.querySelector(".btn-remove").addEventListener("click", () => {
    el.remove();
    scheduleSave();
  });
  el.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", scheduleSave);
  });
  return el;
}

function readPhotos() {
  const items = document.querySelectorAll("#photos-list .dynamic-item");
  return Array.from(items).map((el) => ({
    url: el.querySelector('[data-field="url"]')?.value || "",
    caption: el.querySelector('[data-field="caption"]')?.value || "",
  }));
}

function renderReasons(cards) {
  const container = document.getElementById("reasons-list");
  container.innerHTML = "";
  cards.forEach((card, i) => {
    container.appendChild(createReasonItem(card, i));
  });
}

function createReasonItem(data, index) {
  const el = document.createElement("div");
  el.className = "dynamic-item";
  el.innerHTML = `
    <div class="dynamic-item-header">
      <span>Reason ${data.number || String(index + 1).padStart(2, "0")}</span>
      <button type="button" class="btn-remove" aria-label="Remove">
        <i data-lucide="x"></i>
      </button>
    </div>
    <div class="form-row">
      <div class="field">
        <label>Number</label>
        <input type="text" data-field="number" value="${escapeAttr(data.number)}" />
      </div>
      <div class="field">
        <label>Title</label>
        <input type="text" data-field="title" value="${escapeAttr(data.title)}" />
      </div>
    </div>
    <div class="field">
      <label>Description</label>
      <textarea data-field="description" rows="2">${escapeHtml(data.description)}</textarea>
    </div>
  `;
  el.querySelector(".btn-remove").addEventListener("click", () => {
    el.remove();
    scheduleSave();
  });
  el.querySelectorAll("input, textarea").forEach((input) => {
    input.addEventListener("input", scheduleSave);
  });
  return el;
}

function readReasons() {
  const items = document.querySelectorAll("#reasons-list .dynamic-item");
  return Array.from(items).map((el, i) => ({
    number: el.querySelector('[data-field="number"]')?.value || String(i + 1).padStart(2, "0"),
    title: el.querySelector('[data-field="title"]')?.value || "",
    description: el.querySelector('[data-field="description"]')?.value || "",
  }));
}

/* --------------------------------------------------------------------------
   Theme presets
   -------------------------------------------------------------------------- */

function initThemePresets() {
  document.querySelectorAll(".preset-card").forEach((card) => {
    card.addEventListener("click", () => {
      const preset = card.dataset.preset;
      applyThemePreset(preset);
      highlightActivePreset(preset);
      scheduleSave();
    });
  });

  ["color-accent", "color-primary", "color-secondary", "color-gold"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", () => {
      currentConfig.themePreset = "custom";
      document.querySelectorAll(".preset-card").forEach((c) => c.classList.remove("active"));
      updateThemePreview();
      scheduleSave();
    });
  });
}

function applyThemePreset(preset) {
  const colors = THEME_PRESETS[preset];
  if (!colors) return;

  currentConfig.themePreset = preset;
  currentConfig.customColors = { ...currentConfig.customColors, ...colors };

  setValue("color-accent", colors.accent);
  setValue("color-primary", colors.primary);
  setValue("color-secondary", colors.secondary);
  setValue("color-gold", colors.gold);
  updateThemePreview();
}

function highlightActivePreset(preset) {
  document.querySelectorAll(".preset-card").forEach((c) => {
    c.classList.toggle("active", c.dataset.preset === preset);
  });
}

function updateThemePreview() {
  const preview = document.getElementById("theme-preview");
  if (!preview) return;
  preview.style.setProperty("--preview-accent", getValue("color-accent"));
  preview.style.setProperty("--preview-primary", getValue("color-primary"));
  preview.style.setProperty("--preview-secondary", getValue("color-secondary"));
  preview.style.setProperty("--preview-gold", getValue("color-gold"));
}

/* --------------------------------------------------------------------------
   Buttons & actions
   -------------------------------------------------------------------------- */

function initButtons() {
  document.getElementById("btn-preview")?.addEventListener("click", () => {
    saveConfig();
    window.open("index.html?preview=1", "_blank");
  });

  document.getElementById("btn-export")?.addEventListener("click", () => {
    saveConfig();
    document.getElementById("export-modal")?.classList.add("active");
  });

  document.getElementById("modal-close")?.addEventListener("click", closeModal);
  document.getElementById("export-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "export-modal") closeModal();
  });

  document.getElementById("export-config")?.addEventListener("click", downloadConfigJs);
  document.getElementById("export-json")?.addEventListener("click", downloadJson);
  document.getElementById("export-project-bundle")?.addEventListener("click", exportCurrentProject);
  document.getElementById("export-link")?.addEventListener("click", showShareLink);
  document.getElementById("copy-link")?.addEventListener("click", copyShareLink);

  document.getElementById("btn-reset")?.addEventListener("click", () => {
    if (confirm("Reset all fields to the default template? This cannot be undone.")) {
      currentConfig = structuredClone(DEFAULT_CONFIG);
      localStorage.removeItem(STORAGE_KEY);
      populateForm();
      saveConfig();
      showToast("Reset to defaults");
    }
  });

  document.getElementById("btn-add-milestone")?.addEventListener("click", () => {
    const list = document.getElementById("milestones-list");
    const item = createMilestoneItem(
      { date: "", title: "", description: "", image: "" },
      list.children.length
    );
    list.appendChild(item);
    if (window.lucide) window.lucide.createIcons();
    scheduleSave();
  });

  document.getElementById("btn-add-photo")?.addEventListener("click", () => {
    const list = document.getElementById("photos-list");
    list.appendChild(createPhotoItem({ url: "", caption: "" }, list.children.length));
    if (window.lucide) window.lucide.createIcons();
    scheduleSave();
  });

  document.getElementById("btn-add-reason")?.addEventListener("click", () => {
    const list = document.getElementById("reasons-list");
    const num = String(list.children.length + 1).padStart(2, "0");
    list.appendChild(createReasonItem({ number: num, title: "", description: "" }, list.children.length));
    if (window.lucide) window.lucide.createIcons();
    scheduleSave();
  });
}

function closeModal() {
  document.getElementById("export-modal")?.classList.remove("active");
  document.getElementById("link-result")?.classList.add("hidden");
}

function downloadConfigJs() {
  readFormIntoConfig();
  const content = generateConfigJs(currentConfig);
  downloadFile("config.js", content, "application/javascript");
  showToast("config.js downloaded");
  closeModal();
}

function downloadJson() {
  readFormIntoConfig();
  downloadFile("heartnote-config.json", JSON.stringify(currentConfig, null, 2), "application/json");
  showToast("JSON backup downloaded");
  closeModal();
}

async function exportCurrentProject() {
  syncProjectFromForm();
  const projectId = getActiveProjectId();
  const { getProject } = await import("./studio-storage.js");
  const project = getProject(projectId);
  if (!project) {
    showToast("No project to export");
    return;
  }
  const bundle = await exportProjectBundle(project);
  downloadBlob(
    new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" }),
    `${project.customerName}_project.json`
  );
  showToast("Full project exported");
  closeModal();
}

function showShareLink() {
  saveConfig();
  const base = window.location.href.replace(/dashboard\.html.*$/, "index.html");
  const link = `${base}?preview=1`;
  document.getElementById("share-link").value = link;
  document.getElementById("link-result").classList.remove("hidden");
  showToast("Link ready — config is saved in this browser");
}

function copyShareLink() {
  const input = document.getElementById("share-link");
  navigator.clipboard.writeText(input.value).then(() => {
    showToast("Link copied to clipboard");
  });
}

function generateConfigJs(config) {
  return `/**
 * HeartNote Premium Engine - Master Configuration
 * Generated by HeartNote Studio
 */

const CONFIG = ${JSON.stringify(config, null, 2)};

export default CONFIG;
`;
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/* --------------------------------------------------------------------------
   Auto-save on input
   -------------------------------------------------------------------------- */

function initAutoSave() {
  const main = document.querySelector(".studio-main");
  main?.addEventListener("input", (e) => {
    if (e.target.matches("input, textarea, select")) {
      scheduleSave();
    }
  });
  main?.addEventListener("change", (e) => {
    if (e.target.matches('input[type="checkbox"], input[type="color"], input[type="datetime-local"]')) {
      scheduleSave();
    }
  });
}

/* --------------------------------------------------------------------------
   Utilities
   -------------------------------------------------------------------------- */

function getValue(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : "";
}

function setValue(id, value) {
  const el = document.getElementById(id);
  if (el) el.value = value ?? "";
}

function getChecked(id) {
  return document.getElementById(id)?.checked ?? false;
}

function setChecked(id, value) {
  const el = document.getElementById(id);
  if (el) el.checked = Boolean(value);
}

function parseLyrics(text) {
  if (!text.trim()) return [];
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const pipe = line.indexOf("|");
      if (pipe === -1) return { time: 0, text: line };
      return {
        time: parseFloat(line.slice(0, pipe)) || 0,
        text: line.slice(pipe + 1).trim(),
      };
    });
}

function toDatetimeLocal(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromDatetimeLocal(value) {
  if (!value) return null;
  return new Date(value).toISOString().slice(0, 19);
}

function hexToRgb(hex) {
  const shorthand = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  const full = hex.replace(shorthand, (_, r, g, b) => r + r + g + g + b + b);
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(full);
  return result
    ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
    : "255, 255, 255";
}

function escapeAttr(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2800);
}

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}
