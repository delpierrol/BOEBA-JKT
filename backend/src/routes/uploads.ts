import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.resolve(process.cwd(), 'uploads');
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIMES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

function ensureUploadDir() {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

function cleanupOldMaintenanceFiles(keepFilename?: string) {
  ensureUploadDir();
  const files = fs.readdirSync(UPLOAD_DIR);
  for (const file of files) {
    if (file.startsWith('maintenance-') && file !== keepFilename) {
      try {
        fs.unlinkSync(path.join(UPLOAD_DIR, file));
      } catch {
        // Ignore cleanup errors
      }
    }
  }
}

const uploadSchema = z.object({
  dataUrl: z.string().min(1),
});

router.post('/maintenance', requireAuth, requireAdmin, (req, res) => {
  const parsed = uploadSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid upload payload' });
  }

  const match = parsed.data.dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    return res.status(400).json({ error: 'File must be a valid base64 image data URL' });
  }

  const mime = match[1].toLowerCase();
  const ext = ALLOWED_MIMES[mime];
  if (!ext) {
    return res.status(400).json({ error: 'Only JPG, PNG, and WebP images are allowed' });
  }

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > MAX_FILE_BYTES) {
    return res.status(400).json({ error: 'Image size must be 5 MB or less' });
  }

  ensureUploadDir();
  const filename = `maintenance-${Date.now()}.${ext}`;
  const dest = path.join(UPLOAD_DIR, filename);
  fs.writeFileSync(dest, buffer);
  cleanupOldMaintenanceFiles(filename);

  return res.status(201).json({
    url: `/api/uploads/${filename}`,
    filename,
    size: buffer.length,
  });
});

router.delete('/maintenance', requireAuth, requireAdmin, (_req, res) => {
  cleanupOldMaintenanceFiles();
  return res.json({ success: true });
});

router.get('/:filename', (req, res) => {
  const rawName = String(req.params.filename || '');
  const safeName = path.basename(rawName);
  if (!safeName || safeName !== rawName || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
    return res.status(400).json({ error: 'Invalid filename' });
  }

  const filePath = path.join(UPLOAD_DIR, safeName);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'File not found' });
  }

  res.setHeader('Cache-Control', 'public, max-age=86400');
  return res.sendFile(filePath);
});

export default router;
