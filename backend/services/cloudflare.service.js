const { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const mime = require('mime-types');

// ─── Credential validation ──────────────────────────────────────────────────
function isR2Configured() {
  const accountId = (process.env.CLOUDFLARE_R2_ACCOUNT_ID || '').trim();
  const accessKey = (process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || '').trim();
  const secret    = (process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || '').trim();
  const bucket    = (process.env.CLOUDFLARE_R2_BUCKET_NAME || '').trim();
  return !!(accountId && accessKey && secret && bucket);
}

// Build S3 client for Cloudflare R2 (S3-compatible API)
let _s3 = null;
function getS3() {
  if (_s3) return _s3;
  const accountId = process.env.CLOUDFLARE_R2_ACCOUNT_ID.trim();
  _s3 = new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID.trim(),
      secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY.trim(),
    },
  });
  return _s3;
}

function getBucket() {
  return process.env.CLOUDFLARE_R2_BUCKET_NAME.trim();
}

function getPublicUrl() {
  // The public URL for your R2 bucket (custom domain or r2.dev URL)
  return (process.env.CLOUDFLARE_R2_PUBLIC_URL || '').trim().replace(/\/$/, '');
}

// Log config status once at startup
if (isR2Configured()) {
  console.log(`[Cloudflare R2] Configured — bucket: ${process.env.CLOUDFLARE_R2_BUCKET_NAME.trim()}`);
  if (!getPublicUrl()) {
    console.warn('[Cloudflare R2] CLOUDFLARE_R2_PUBLIC_URL not set — files will be uploaded but URLs will use local fallback format');
  }
} else {
  console.warn('[Cloudflare R2] Credentials missing — using local file storage fallback');
}

// ─── Local storage fallback ─────────────────────────────────────────────────
const UPLOADS_DIR = path.join(__dirname, '../uploads');

function ensureDir(subDir) {
  const dir = path.join(UPLOADS_DIR, subDir);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function saveLocally(file, folder = 'misc') {
  const subDir = folder.replace(/^coursio\/?/, '') || 'misc';
  const dir = ensureDir(subDir);
  const ext = path.extname(file.originalname || 'file.bin');
  const filename = `${uuidv4()}${ext}`;
  fs.writeFileSync(path.join(dir, filename), file.buffer);
  const base = (process.env.CLIENT_URL || 'http://localhost:3000').replace(':3000', ':5000');
  return {
    secure_url: `${base}/uploads/${subDir}/${filename}`,
    public_id:  `local/${subDir}/${filename}`,
    bytes:      file.buffer.length,
    duration:   0,
  };
}

function deleteLocally(publicId) {
  try {
    const rel = publicId.replace('local/', '');
    const filePath = path.join(UPLOADS_DIR, rel);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch { /* ignore */ }
}

// ─── Service class ──────────────────────────────────────────────────────────
class CloudflareStorageService {
  /**
   * Upload a multer file object (has .buffer and .originalname).
   * options.folder determines the key prefix in the bucket.
   * Falls back to local storage when R2 is not configured.
   */
  async uploadFile(file, options = {}) {
    if (!file || !file.buffer) {
      throw new Error('No file buffer provided to uploadFile');
    }

    if (!isR2Configured()) {
      return saveLocally(file, options.folder);
    }

    const folder = (options.folder || 'coursio').replace(/\/$/, '');
    const ext = path.extname(file.originalname || 'file.bin');
    const key = `${folder}/${uuidv4()}${ext}`;
    const contentType = file.mimetype || mime.lookup(file.originalname) || 'application/octet-stream';

    try {
      await getS3().send(new PutObjectCommand({
        Bucket: getBucket(),
        Key: key,
        Body: file.buffer,
        ContentType: contentType,
      }));

      const publicUrl = getPublicUrl();
      const secure_url = publicUrl ? `${publicUrl}/${key}` : key;

      return {
        secure_url,
        public_id: key,
        bytes: file.buffer.length,
        duration: 0,
      };
    } catch (err) {
      console.error(`[Cloudflare R2] Upload failed — falling back to local storage. Reason: ${err.message}`);
      return saveLocally(file, options.folder);
    }
  }

  /**
   * Upload a raw Buffer (used by certificate service for PDFs).
   */
  async uploadBuffer(buffer, options = {}) {
    if (!isR2Configured()) {
      return saveLocally({ buffer, originalname: 'file.png' }, options.folder || 'misc');
    }

    const folder = (options.folder || 'coursio').replace(/\/$/, '');
    const publicId = options.public_id || uuidv4();
    const ext = options.resource_type === 'raw' ? '.pdf' : '.png';
    const key = `${folder}/${publicId}${ext}`;
    const contentType = options.resource_type === 'raw' ? 'application/pdf' : 'image/png';

    try {
      await getS3().send(new PutObjectCommand({
        Bucket: getBucket(),
        Key: key,
        Body: buffer,
        ContentType: contentType,
      }));

      const publicUrl = getPublicUrl();
      const secure_url = publicUrl ? `${publicUrl}/${key}` : key;

      return {
        secure_url,
        public_id: key,
        bytes: buffer.length,
        duration: 0,
      };
    } catch (err) {
      console.error('[Cloudflare R2] Buffer upload failed — falling back to local storage:', err.message);
      return saveLocally({ buffer, originalname: `${publicId}${ext}` }, options.folder || 'misc');
    }
  }

  /**
   * Delete a file from R2 by its key (public_id).
   */
  async deleteFile(publicId) {
    if (!publicId) return;
    if (publicId.startsWith('local/')) {
      deleteLocally(publicId);
      return;
    }
    if (!isR2Configured()) return;

    try {
      await getS3().send(new DeleteObjectCommand({
        Bucket: getBucket(),
        Key: publicId,
      }));
    } catch (err) {
      console.error('[Cloudflare R2] Delete failed:', err.message);
    }
  }

  /** Returns true when R2 is active, false when using local fallback */
  get isConfigured() {
    return isR2Configured();
  }

  /**
   * Turn a stored public R2 URL into a short-lived SIGNED url so only the
   * authorized viewer can stream it. Returns the url unchanged when:
   *   - signing is disabled (R2_SIGNED_URLS !== 'true'),
   *   - R2 isn't configured (local dev fallback), or
   *   - the url isn't an R2 object (e.g. local /uploads path).
   * Never throws — falls back to the original url so playback can't break.
   */
  async signUrl(url, ttlSeconds = 7200) {
    try {
      if (!url || process.env.R2_SIGNED_URLS !== 'true' || !isR2Configured()) return url;
      const base = getPublicUrl();
      if (!base || !url.startsWith(base + '/')) return url; // not an R2 object we own
      const key = decodeURIComponent(url.slice(base.length + 1).split('?')[0]);
      return await getSignedUrl(
        getS3(),
        new GetObjectCommand({ Bucket: getBucket(), Key: key }),
        { expiresIn: ttlSeconds }
      );
    } catch (err) {
      console.error('[R2] signUrl failed, serving original url:', err.message);
      return url;
    }
  }
}

module.exports = new CloudflareStorageService();
