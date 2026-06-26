/**
 * HeartNote Studio — IndexedDB & project history storage
 */

const DB_NAME = "heartnote-studio";
const DB_VERSION = 1;
const ASSET_STORE = "assets";
const HISTORY_KEY = "heartnote-project-history";
const CURRENT_PROJECT_KEY = "heartnote-current-project-id";

let dbPromise = null;

function openDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(ASSET_STORE)) {
          db.createObjectStore(ASSET_STORE, { keyPath: "id" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  return dbPromise;
}

const MUSIC_PATH = "assets/music/song.mp3";

export function createProjectId() {
  return `proj_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function sanitizeCustomerName(name) {
  const cleaned = String(name || "Customer")
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
  return cleaned || "Customer";
}

export function getProjectHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveProjectHistory(projects) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(projects));
}

export function getCurrentProjectId() {
  return localStorage.getItem(CURRENT_PROJECT_KEY);
}

export function setCurrentProjectId(id) {
  localStorage.setItem(CURRENT_PROJECT_KEY, id);
}

export function getProject(projectId) {
  return getProjectHistory().find((p) => p.id === projectId) || null;
}

export function upsertProject(project) {
  const projects = getProjectHistory();
  const index = projects.findIndex((p) => p.id === project.id);
  const entry = { ...project, updatedAt: new Date().toISOString() };
  if (index >= 0) {
    projects[index] = entry;
  } else {
    projects.unshift(entry);
  }
  saveProjectHistory(projects);
  return entry;
}

export function deleteProject(projectId) {
  const projects = getProjectHistory().filter((p) => p.id !== projectId);
  saveProjectHistory(projects);
  return deleteProjectAssets(projectId);
}

export async function saveAsset(projectId, path, blob) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(ASSET_STORE, "readwrite");
    tx.objectStore(ASSET_STORE).put({
      id: `${projectId}:${path}`,
      projectId,
      path,
      blob,
      mimeType: blob.type,
      updatedAt: Date.now(),
    });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAsset(projectId, path) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(ASSET_STORE, "readonly");
    const request = tx.objectStore(ASSET_STORE).get(`${projectId}:${path}`);
    request.onsuccess = () => resolve(request.result?.blob || null);
    request.onerror = () => reject(request.error);
  });
}

export async function listProjectAssets(projectId) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(ASSET_STORE, "readonly");
    const request = tx.objectStore(ASSET_STORE).getAll();
    request.onsuccess = () => {
      const assets = request.result.filter((a) => a.projectId === projectId);
      resolve(assets);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function deleteProjectAssets(projectId) {
  const assets = await listProjectAssets(projectId);
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(ASSET_STORE, "readwrite");
    const store = tx.objectStore(ASSET_STORE);
    assets.forEach((asset) => store.delete(asset.id));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function duplicateProjectAssets(sourceId, targetId) {
  const assets = await listProjectAssets(sourceId);
  for (const asset of assets) {
    await saveAsset(targetId, asset.path, asset.blob);
  }
}

export async function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function base64ToBlob(base64, mimeType) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

export async function exportProjectBundle(project) {
  const assets = await listProjectAssets(project.id);
  const assetPayload = {};

  for (const asset of assets) {
    assetPayload[asset.path] = {
      mimeType: asset.mimeType || asset.blob.type,
      data: await blobToBase64(asset.blob),
    };
  }

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    customerName: project.customerName,
    projectTitle: project.projectTitle,
    config: project.config,
    assets: assetPayload,
  };
}

export async function importProjectBundle(bundle) {
  const projectId = createProjectId();
  const customerName = sanitizeCustomerName(bundle.customerName || bundle.config?.receiver);
  const project = {
    id: projectId,
    customerName,
    projectTitle: bundle.projectTitle || `Apology for ${bundle.config?.receiver || customerName}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    config: bundle.config,
    photoCount: 0,
    hasMusic: false,
  };

  if (bundle.assets) {
    for (const [path, payload] of Object.entries(bundle.assets)) {
      const blob = await base64ToBlob(payload.data, payload.mimeType);
      await saveAsset(projectId, path, blob);
    }
    project.photoCount = Object.keys(bundle.assets).filter((p) =>
      p.startsWith("assets/images/")
    ).length;
    project.hasMusic = Boolean(bundle.assets["assets/music/song.mp3"]);
  }

  upsertProject(project);
  return project;
}

export async function loadProjectForPreview(projectId) {
  const project = getProject(projectId);
  if (!project) return null;

  const assets = await listProjectAssets(projectId);
  const assetMap = {};
  assets.forEach((asset) => {
    assetMap[asset.path] = URL.createObjectURL(asset.blob);
  });

  const config = applyAssetPaths(project.config, assetMap);
  return { project, config, assetMap };
}

export function applyAssetPaths(value, assetMap) {
  if (typeof value === "string" && value.startsWith("assets/") && assetMap[value]) {
    return assetMap[value];
  }
  if (Array.isArray(value)) {
    return value.map((item) => applyAssetPaths(item, assetMap));
  }
  if (value && typeof value === "object") {
    const result = {};
    for (const [key, nested] of Object.entries(value)) {
      result[key] = applyAssetPaths(nested, assetMap);
    }
    return result;
  }
  return value;
}

export async function convertImageToJpeg(file) {
  if (file.type === "image/jpeg") return file;

  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(url);
          if (blob) resolve(blob);
          else reject(new Error("Image conversion failed"));
        },
        "image/jpeg",
        0.92
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Invalid image file"));
    };
    img.src = url;
  });
}
