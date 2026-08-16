import db from "../../config/database.js";

// ==========================================
// OBTENER HIGHLIGHTS
// GET /api/landing/highlights
// ==========================================

export const getHighlights = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM landing_highlights ORDER BY sort_order ASC");
        res.status(200).json(rows);
    } catch (error) {
        console.error("Error obteniendo highlights:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};

// ==========================================
// ACTUALIZAR HIGHLIGHT
// PUT /api/landing/highlights/:id
// ==========================================

export const updateHighlight = async (req, res) => {
    const { id } = req.params;
    const { title, sort_order } = req.body;

    try {
        // Determinamos la URL de la imagen de forma segura (si suben archivo con multer o mandan string)
        let image_url = req.body.image_url;

        if (req.file) {
            image_url = `https://barfest-backend-production.up.railway.app/uploads/${req.file.filename}`;
        }

        const [result] = await db.query(
            `UPDATE landing_highlights 
             SET title = COALESCE(?, title), 
                 image_url = COALESCE(?, image_url), 
                 sort_order = COALESCE(?, sort_order) 
             WHERE id = ?`,
            [title, image_url, sort_order, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Highlight no encontrado" });
        }

        res.status(200).json({ 
            message: "Highlight actualizado correctamente",
            data: { id, title, image_url, sort_order }
        });
    } catch (error) {
        console.error("Error actualizando highlight:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};