const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const UPLOAD_DIR = path.resolve(__dirname, "..", "uploads");
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = Object.freeze({
  png: { mime: "image/png", signature: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) },
  jpg: { mime: "image/jpeg", signature: Buffer.from([0xff, 0xd8, 0xff]) },
  gif: { mime: "image/gif", signature: Buffer.from("GIF87a") },
  webp: { mime: "image/webp", signature: Buffer.from("RIFF") },
});
const ALLOWED_MIMES = new Set(Object.values(IMAGE_TYPES).map((type) => type.mime));
const ALLOWED_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp"]);
const SAFE_UPLOAD_NAME = /^[A-Za-z0-9-]+\.(?:png|jpg|jpeg|gif|webp)$/;
const KNOWN_LOCAL_IMAGES = new Set([
  "/default-avatar.jpg",
  "/default-news-image.jpg",
  "/images/default-avatar.jpg",
]);

function parsePositiveInt(value, max = Number.MAX_SAFE_INTEGER) {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const text = String(value);
  if (!/^\d+$/.test(text)) return null;
  const number = Number(text);
  if (!Number.isSafeInteger(number) || number < 1 || number > max) return null;
  return number;
}

function validateEmail(value) {
  return typeof value === "string" && value.length <= 100 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function validatePhone(value) {
  return value === null || value === "" || (typeof value === "string" && /^[0-9+()\-\s]{1,15}$/.test(value.trim()));
}

function validateDate(value) {
  if (value === null || value === "") return true;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validateSearchQuery(value, maxLength = 100) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLength) return null;
  if (trimmed.includes("%") || trimmed.includes("_")) return null;
  return trimmed;
}

function validateImageUrl(value, options = {}) {
  if (value === null || value === undefined || value === "") return true;
  if (typeof value !== "string") return false;
  const text = value.trim();
  if (!text || text.length > (options.maxLength || 255)) return false;

  if (text.startsWith("/")) {
    if (text.startsWith("//") || text.includes("\\") || text.includes("..")) return false;
    if (KNOWN_LOCAL_IMAGES.has(text)) return true;
    const name = text.startsWith("/uploads/") ? text.slice("/uploads/".length) : "";
    return SAFE_UPLOAD_NAME.test(name);
  }

  if (text.toLowerCase().startsWith("data:")) {
    if (options.allowData === false) return false;
    const match = /^data:image\/(png|jpeg|gif|webp);base64,([A-Za-z0-9+/=]+)$/i.exec(text);
    if (!match) return false;
    const declaredExt = match[1].toLowerCase() === "jpeg" ? "jpg" : match[1].toLowerCase();
    const bytes = Buffer.from(match[2], "base64");
    return detectImageType(bytes) === declaredExt;
  }

  let parsed;
  try {
    parsed = new URL(text);
  } catch (_) {
    return false;
  }
  if (!["http:", "https:"].includes(parsed.protocol)) return false;
  if (parsed.username || parsed.password) return false;
  if (!parsed.hostname || parsed.hostname.includes("..")) return false;
  return true;
}

function detectImageType(buffer) {
  if (!Buffer.isBuffer(buffer)) return null;
  for (const [extension, definition] of Object.entries(IMAGE_TYPES)) {
    if (buffer.length < definition.signature.length) continue;
    if (buffer.subarray(0, definition.signature.length).equals(definition.signature)) {
      if (extension === "webp") {
        if (buffer.length < 12 || buffer.toString("ascii", 8, 12) !== "WEBP") continue;
      }
      return extension;
    }
  }
  if (buffer.length >= 6) {
    const header = buffer.subarray(0, 6).toString("ascii");
    if (header === "GIF89a") return "gif";
  }
  return null;
}

function uploadFileFilter(req, file, cb) {
  const extension = path.extname(file.originalname || "").toLowerCase();
  if (!ALLOWED_MIMES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(extension)) {
    const error = new Error("Unsupported image type");
    error.status = 400;
    error.code = "INVALID_IMAGE_TYPE";
    return cb(error);
  }
  return cb(null, true);
}

async function validateAndStoreImage(req, res, next) {
  if (!req.file || !req.file.buffer) return next();

  const extension = path.extname(req.file.originalname || "").toLowerCase().replace(/^\./, "");
  const detected = detectImageType(req.file.buffer);
  const declared = extension === "jpeg" ? "jpg" : extension;
  const mimeType = IMAGE_TYPES[detected]?.mime;

  if (!detected || detected !== declared || mimeType !== req.file.mimetype) {
    const error = new Error("Image signature does not match declared type");
    error.status = 400;
    error.code = "INVALID_IMAGE_SIGNATURE";
    return next(error);
  }

  try {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    const filename = `${crypto.randomUUID()}.${detected}`;
    const absolutePath = path.join(UPLOAD_DIR, filename);
    await fs.promises.writeFile(absolutePath, req.file.buffer, { flag: "wx", mode: 0o644 });
    req.file.filename = filename;
    req.file.path = absolutePath;
    req.file.mimetype = mimeType;
    req.file.size = req.file.buffer.length;
    return next();
  } catch (error) {
    return next(error);
  }
}

async function removeUploadedFile(file) {
  if (!file || !file.path) return;
  try {
    await fs.promises.unlink(file.path);
  } catch (_) {
    // Ignore cleanup errors; never mask the original response.
  }
}

function isSafeUploadedName(name) {
  return SAFE_UPLOAD_NAME.test(name || "");
}

function safeErrorContext(error) {
  if (!error || typeof error !== "object") return "InternalError";
  return error.code || error.name || "InternalError";
}

module.exports = {
  UPLOAD_DIR,
  MAX_UPLOAD_BYTES,
  IMAGE_TYPES,
  ALLOWED_MIMES,
  ALLOWED_EXTENSIONS,
  parsePositiveInt,
  validateEmail,
  validatePhone,
  validateDate,
  validateSearchQuery,
  validateImageUrl,
  detectImageType,
  uploadFileFilter,
  validateAndStoreImage,
  removeUploadedFile,
  isSafeUploadedName,
  safeErrorContext,
};
