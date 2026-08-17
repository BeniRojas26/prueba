import { put } from "@vercel/blob";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const localUploadsDirectory = path.join(__dirname, "../../uploads");

const safeFileName = (name = "imagen") =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-");

/** Guarda la imagen en Blob en producción o en disco durante el desarrollo. */
export const saveImage = async (file, folder) => {
  if (!file) return "";

  const fileName = `${Date.now()}-${crypto.randomUUID()}-${safeFileName(file.originalname)}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`${folder}/${fileName}`, file.buffer, {
      access: "public",
      addRandomSuffix: false,
      contentType: file.mimetype,
    });
    return blob.url;
  }

  if (process.env.VERCEL) {
    throw new Error("El almacenamiento de imágenes no está configurado. Define BLOB_READ_WRITE_TOKEN en Vercel.");
  }

  await fs.mkdir(localUploadsDirectory, { recursive: true });
  await fs.writeFile(path.join(localUploadsDirectory, fileName), file.buffer);
  return `/uploads/${fileName}`;
};
