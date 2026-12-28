import multer from 'multer';
import crypto from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import HttpError from '../utils/httpError.js';

export const UPLOAD_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public/uploads');

// Detect the type from the file's first bytes; the client's filename and MIME type can be faked.
const SIGNATURES = [
    { ext: '.jpg', bytes: [0xff, 0xd8, 0xff] },
    { ext: '.png', bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
    { ext: '.gif', bytes: [0x47, 0x49, 0x46, 0x38] },
];

const parse = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024, files: 1, fields: 30 },
});

export const uploadImage = (field) => [
    parse.single(field),
    (req, res, next) => {
        if (req.file) {
            const type = SIGNATURES.find(({ bytes }) => bytes.every((b, i) => req.file.buffer[i] === b));
            if (!type) throw new HttpError(400, 'Only JPEG, PNG and GIF images are allowed');
            req.file.filename = crypto.randomUUID() + type.ext;
        }
        next();
    },
];

// Called by controllers only after all other checks pass, so rejected requests leave no files.
export const saveImage = async (file) => {
    if (!file) return '';
    await mkdir(UPLOAD_DIR, { recursive: true });
    await writeFile(path.join(UPLOAD_DIR, file.filename), file.buffer);
    return file.filename;
};
