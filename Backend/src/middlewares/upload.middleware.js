import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Sube desde middlewares hasta Backend/uploads
const uploadPath = path.join(__dirname, "../../uploads");

if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
    console.log("Carpeta uploads creada:", uploadPath);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${ext}`;
        cb(null, uniqueName);
    },
});

// Filtro opcional para aceptar solo imágenes (ajustable según tus necesidades)
const fileFilter = (req, file, cb) => {
    const allowedExtensions = new Set([".jpeg", ".jpg", ".png", ".webp"]);
    const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
    const extname = allowedExtensions.has(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedMimeTypes.has(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    } else {
        cb(new Error("Solo se permiten imágenes PNG, JPG, JPEG o WEBP."));
    }
};

const upload = multer({ 
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // Límite de 5MB
    fileFilter
});

// Vercel Functions no conservan archivos escritos en disco entre ejecuciones.
export const uploadPersistentImage = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 4 * 1024 * 1024 },
    fileFilter,
});

export default upload;
