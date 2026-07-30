import db from "../../config/database.js";

// GET /api/landing/furniture
export const getFurniture = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM landing_furniture");
        res.status(200).json(rows);
    } catch (error) {
        console.error("Error obteniendo furniture:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};

// PUT /api/landing/furniture/:id
export const updateFurniture = async (req, res) => {
    const { id } = req.params;
    const { name, description, image_url } = req.body;

    try {
        const [result] = await db.query(
            `UPDATE landing_furniture 
             SET name = COALESCE(?, name), 
                 description = COALESCE(?, description), 
                 image_url = COALESCE(?, image_url) 
             WHERE id = ?`,
            [name, description, image_url, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Mobiliario no encontrado" });
        }

        res.status(200).json({ message: "Mobiliario actualizado correctamente" });
    } catch (error) {
        console.error("Error actualizando mobiliario:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};