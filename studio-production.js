/**
 * HeartNote Studio — Commercial production features
 */

import {
  createProjectId,
  sanitizeCustomerName,
  getProjectHistory,
  getCurrentProjectId,
  setCurrentProjectId,
  getProject,
  upsertProject,
  deleteProject,
  saveAsset,
  listProjectAssets,
  duplicateProjectAssets,
  exportProjectBundle,
  importProjectBundle,
  convertImageToJpeg,
} from "./studio-storage.js";

import {
  buildProductionConfig,
  generateWebsiteBundle,
  downloadBlob,
} from "./studio-generator.js";

const MAX_PHOTOS = 20;
const MUSIC_PATH = "assets/music/song.mp3";

let currentProjectId = null;
let callbacks = {};

export function initProduction(deps) {
  callbacks = deps;
  ensureCurrentProject();
  callbacks.populateForm();
  callbacks.updateProjectName();
  callbacks.updateThemePreview();
  initUploads();
  initProductionButtons();
  renderProjectsList();
  refreshProductionUI();
}

function ensureCurrentProject() {
  currentProjectId = getCurrentProjectId();
  if (currentProjectId && getProject(currentProjectId)) {
    const project = getProject(currentProjectId);
    callbacks.setConfig(project.config);
    localStorage.setItem("heartnote-config", JSON.stringify(project.config));
    localStorage.setItem("heartnote-project-title", project.projectTitle);
    return;
  }

  currentProjectId = createProjectId();
  setCurrentProjectId(currentProjectId);
  const config = callbacks.getConfig();
  const receiver = config.receiver || "Customer";
  upsertProject({
    id: currentProjectId,
    customerName: sanitizeCustomerName(receiver),
    projectTitle: localStorage.getItem("heartnote-project-title") || `Apology for ${receiver}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    config,
    photoCount: 0,
    hasMusic: false,
  });
}

export function getActiveProjectId() {
  return currentProjectId;
}

export function syncProjectFromForm() {
  callbacks.readFormIntoConfig();
  const config = callbacks.getConfig();
  const project = getProject(currentProjectId) || {};
  upsertProject({
    ...project,
    id: currentProjectId,
    customerName: sanitizeCustomerName(getValue("receiver") || project.customerName),
    projectTitle: getValue("project-title") || project.projectTitle,
    config,
    photoCount: project.photoCount || 0,
    hasMusic: project.hasMusic || false,
  });
}

function initUploads() {
  document.getElementById("photo-upload-input")?.addEventListener("change", handlePhotoUpload);
  document.getElementById("music-upload-input")?.addEventListener("change", handleMusicUpload);
  document.getElementById("btn-photo-upload")?.addEventListener("click", () => {
    document.getElementById("photo-upload-input")?.click();
  });
  document.getElementById("btn-music-upload")?.addEventListener("click", () => {
    document.getElementById("music-upload-input")?.click();
  });
  document.getElementById("btn-clear-photos")?.addEventListener("click", clearPhotos);
  document.getElementById("btn-remove-music")?.addEventListener("click", removeMusic);
}

async function handlePhotoUpload(event) {
  const files = Array.from(event.target.files || []);
  if (!files.length) return;

  syncProjectFromForm();
  const project = getProject(currentProjectId);
  let nextIndex = (project?.photoCount || 0) + 1;
  const remaining = MAX_PHOTOS - (project?.photoCount || 0);

  if (remaining <= 0) {
    callbacks.showToast(`Maximum ${MAX_PHOTOS} photos allowed`);
    event.target.value = "";
    return;
  }

  const toUpload = files.slice(0, remaining);
  if (files.length > remaining) {
    callbacks.showToast(`Only ${remaining} more photo(s) can be added`);
  }

  try {
    for (const file of toUpload) {
      const jpegBlob = await convertImageToJpeg(file);
      await saveAsset(currentProjectId, `assets/images/photo${nextIndex}.jpg`, jpegBlob);
      nextIndex += 1;
    }

    upsertProject({
      ...getProject(currentProjectId),
      photoCount: nextIndex - 1,
      updatedAt: new Date().toISOString(),
    });
    await renderPhotoPreviews();
    callbacks.showToast(`${toUpload.length} photo(s) uploaded`);
  } catch (error) {
    callbacks.showToast(error.message || "Photo upload failed");
  }

  event.target.value = "";
}

async function handleMusicUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!file.type.includes("audio") && !file.name.toLowerCase().endsWith(".mp3")) {
    callbacks.showToast("Please upload an MP3 file");
    event.target.value = "";
    return;
  }

  syncProjectFromForm();

  try {
    await saveAsset(currentProjectId, MUSIC_PATH, file);
    const project = getProject(currentProjectId);
    upsertProject({ ...project, hasMusic: true });
    renderMusicPreview(file.name);
    setValue("music-audio", MUSIC_PATH);
    callbacks.scheduleSave();
    callbacks.showToast("Music uploaded as song.mp3");
  } catch {
    callbacks.showToast("Music upload failed");
  }

  event.target.value = "";
}

async function clearPhotos() {
  if (!confirm("Remove all uploaded photos from this project?")) return;

  const assets = await listProjectAssets(currentProjectId);
  const db = await openDbDirect();
  const tx = db.transaction("assets", "readwrite");
  const store = tx.objectStore("assets");
  assets.filter((a) => a.path.startsWith("assets/images/")).forEach((a) => store.delete(a.id));
  await waitTx(tx);

  upsertProject({ ...getProject(currentProjectId), photoCount: 0 });
  await renderPhotoPreviews();
  callbacks.showToast("Photos cleared");
}

async function removeMusic() {
  const db = await openDbDirect();
  const tx = db.transaction("assets", "readwrite");
  tx.objectStore("assets").delete(`${currentProjectId}:${MUSIC_PATH}`);
  await waitTx(tx);

  upsertProject({ ...getProject(currentProjectId), hasMusic: false });
  renderMusicPreview(null);
  callbacks.showToast("Music removed");
}

async function openDbDirect() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("heartnote-studio", 1);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function waitTx(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onerror = reject;
  });
}

async function renderPhotoPreviews() {
  const container = document.getElementById("photo-preview-grid");
  const countLabel = document.getElementById("photo-count-label");
  if (!container) return;

  const project = getProject(currentProjectId);
  const count = project?.photoCount || 0;
  if (countLabel) countLabel.textContent = `${count} / ${MAX_PHOTOS} photos`;

  container.innerHTML = "";
  const assets = await listProjectAssets(currentProjectId);
  const photos = assets
    .filter((a) => a.path.startsWith("assets/images/"))
    .sort((a, b) => a.path.localeCompare(b.path));

  photos.forEach((photo) => {
    const tile = document.createElement("div");
    tile.className = "upload-preview-tile";
    const img = document.createElement("img");
    img.src = URL.createObjectURL(photo.blob);
    img.alt = photo.path;
    const label = document.createElement("span");
    label.textContent = photo.path.split("/").pop();
    tile.appendChild(img);
    tile.appendChild(label);
    container.appendChild(tile);
  });
}

function renderMusicPreview(filename) {
  const preview = document.getElementById("music-upload-preview");
  if (!preview) return;
  preview.textContent = filename
    ? `Uploaded: assets/music/song.mp3 (${filename})`
    : "No music uploaded yet";
}

function initProductionButtons() {
  document.getElementById("btn-generate")?.addEventListener("click", handleGenerateWebsite);
  document.getElementById("btn-preview-generated")?.addEventListener("click", handleGeneratedPreview);
  document.getElementById("btn-import-project")?.addEventListener("click", () => {
    document.getElementById("import-project-input")?.click();
  });
  document.getElementById("import-project-input")?.addEventListener("change", handleImportProject);
  document.getElementById("projects-list")?.addEventListener("click", handleProjectAction);
}

async function handleGenerateWebsite() {
  const btn = document.getElementById("btn-generate");
  const original = btn.innerHTML;
  btn.disabled = true;
  btn.textContent = "Generating…";

  try {
    syncProjectFromForm();
    const config = callbacks.getConfig();
    const project = getProject(currentProjectId);
    const customerName = sanitizeCustomerName(getValue("receiver") || project.customerName);
    const assets = await listProjectAssets(currentProjectId);

    const productionConfig = buildProductionConfig(
      config,
      project.photoCount || 0,
      project.hasMusic
    );

    const updatedProject = {
      ...project,
      customerName,
      config: productionConfig,
      updatedAt: new Date().toISOString(),
    };
    upsertProject(updatedProject);

    const { blob, zipFileName } = await generateWebsiteBundle({
      customerName,
      config: productionConfig,
      assets,
      project: updatedProject,
    });

    downloadBlob(blob, zipFileName);
    callbacks.showToast(`${zipFileName} downloaded`);
    renderProjectsList();
  } catch (error) {
    callbacks.showToast(error.message || "Generation failed");
  } finally {
    btn.disabled = false;
    btn.innerHTML = original;
    callbacks.refreshIcons();
  }
}

async function handleGeneratedPreview() {
  try {
    syncProjectFromForm();
    const project = getProject(currentProjectId);
    const productionConfig = buildProductionConfig(
      callbacks.getConfig(),
      project.photoCount || 0,
      project.hasMusic
    );

    upsertProject({
      ...project,
      config: productionConfig,
      customerName: sanitizeCustomerName(getValue("receiver") || project.customerName),
    });

    window.open(`index.html?preview=generated&projectId=${currentProjectId}`, "_blank");
  } catch (error) {
    callbacks.showToast(error.message || "Preview failed");
  }
}

async function handleImportProject(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  try {
    const bundle = JSON.parse(await file.text());
    const project = await importProjectBundle(bundle);
    await switchToProject(project.id);
    callbacks.showToast("Project imported");
  } catch {
    callbacks.showToast("Invalid project file");
  }

  event.target.value = "";
}

async function handleProjectAction(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const { action, id } = button.dataset;
  if (!id) return;

  if (action === "open") {
    await switchToProject(id);
    callbacks.showToast("Project opened");
  }

  if (action === "duplicate") {
    await duplicateProject(id);
    callbacks.showToast("Project duplicated");
  }

  if (action === "delete") {
    if (confirm("Delete this project permanently?")) {
      await deleteProject(id);
      if (currentProjectId === id) {
        currentProjectId = createProjectId();
        setCurrentProjectId(currentProjectId);
        ensureCurrentProject();
        callbacks.populateForm();
      }
      renderProjectsList();
      callbacks.showToast("Project deleted");
    }
  }

  if (action === "export") {
    const project = getProject(id);
    if (!project) return;
    const bundle = await exportProjectBundle(project);
    downloadBlob(
      new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" }),
      `${project.customerName}_project.json`
    );
    callbacks.showToast("Project exported");
  }
}

async function duplicateProject(sourceId) {
  const source = getProject(sourceId);
  if (!source) return;

  const newId = createProjectId();
  upsertProject({
    ...structuredClone(source),
    id: newId,
    customerName: `${source.customerName}_copy`,
    projectTitle: `${source.projectTitle} (Copy)`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
  await duplicateProjectAssets(sourceId, newId);
  renderProjectsList();
}

async function switchToProject(projectId) {
  const project = getProject(projectId);
  if (!project) return;

  currentProjectId = projectId;
  setCurrentProjectId(projectId);
  callbacks.setConfig(project.config);
  localStorage.setItem("heartnote-config", JSON.stringify(project.config));
  localStorage.setItem("heartnote-project-title", project.projectTitle);
  callbacks.populateForm();
  callbacks.updateProjectName();
  callbacks.updateThemePreview();
  await renderPhotoPreviews();
  renderMusicPreview(project.hasMusic ? "song.mp3" : null);
  renderProjectsList();
}

export async function refreshProductionUI() {
  await renderPhotoPreviews();
  const project = getProject(currentProjectId);
  renderMusicPreview(project?.hasMusic ? "song.mp3" : null);
}

export function renderProjectsList() {
  const container = document.getElementById("projects-list");
  if (!container) return;

  const projects = getProjectHistory();
  if (!projects.length) {
    container.innerHTML = '<p class="empty-state">No projects yet. Generate a website to save one.</p>';
    return;
  }

  container.innerHTML = projects
    .map(
      (project) => `
    <div class="project-row ${project.id === currentProjectId ? "active" : ""}">
      <div class="project-row-main">
        <strong>${escapeHtml(project.customerName)}</strong>
        <span>${escapeHtml(project.projectTitle)}</span>
        <small>${new Date(project.updatedAt).toLocaleString()} · ${project.photoCount || 0} photos${project.hasMusic ? " · music" : ""}</small>
      </div>
      <div class="project-row-actions">
        <button type="button" class="btn btn-small btn-secondary" data-action="open" data-id="${project.id}">Open</button>
        <button type="button" class="btn btn-small btn-ghost" data-action="duplicate" data-id="${project.id}">Duplicate</button>
        <button type="button" class="btn btn-small btn-ghost" data-action="export" data-id="${project.id}">Export</button>
        <button type="button" class="btn btn-small btn-ghost" data-action="delete" data-id="${project.id}">Delete</button>
      </div>
    </div>
  `
    )
    .join("");
}

function getValue(id) {
  return document.getElementById(id)?.value.trim() || "";
}

function setValue(id, value) {
  const el = document.getElementById(id);
  if (el) el.value = value ?? "";
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
