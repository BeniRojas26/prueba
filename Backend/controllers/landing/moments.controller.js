import db from "../../config/database.js";

// GET /api/landing/moments
export const getMoments = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM landing_moments");
        res.status(200).json(rows);
    } catch (error) {
        console.error("Error obteniendo moments:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};

// PUT /api/landing/moments/:id
export const updateMoment = async (req, res) => {
    const { id } = req.params;
    const { title, description, image_url } = req.body;

    try {
        const [result] = await db.query(
            `UPDATE landing_moments 
             SET title = COALESCE(?, title), 
                 description = COALESCE(?, description), 
                 image_url = COALESCE(?, image_url) 
             WHERE id = ?`,
            [title, description, image_url, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Momento no encontrado" });
        }

        res.status(200).json({ message: "Momento actualizado correctamente" });
    } catch (error) {
        console.error("Error actualizando momento:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};