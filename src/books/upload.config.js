import { UnprocessableEntityException } from '@nestjs/common';
import { existsSync, mkdirSync, unlinkSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { diskStorage } from 'multer';

export const COVER_DIR = 'uploads/covers';
mkdirSync(COVER_DIR, { recursive: true });
export function resolveCoverPath(path) { return path ? resolve('uploads', path) : null; }
export function removeCover(path) { const file = resolveCoverPath(path); if (file && existsSync(file)) unlinkSync(file); }
export function coverOptions() {
  return {
    storage: diskStorage({ destination: COVER_DIR, filename: (_req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${extname(file.originalname).toLowerCase()}`) }),
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (!['.jpg', '.jpeg', '.png'].includes(extname(file.originalname).toLowerCase())) return cb(new UnprocessableEntityException({ message: 'Sampul harus jpg, jpeg, atau png', errors: { cover: ['Format sampul tidak valid'] } }), false);
      cb(null, true);
    },
  };
}
