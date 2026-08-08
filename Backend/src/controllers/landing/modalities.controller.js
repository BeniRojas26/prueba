import db from "../../config/database.js";

// 1. Función que crea la tabla
const ensureLandingModalitiesTable = async () => {
    await db.query(`
        CREATE TABLE IF NOT EXISTS landing_modalities (
            id INT AUTO_INCREMENT PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            description TEXT,
            image_url VARCHAR(255),
            sort_order INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
};

// 2. Función GET /api/landing/modalidades
export const getModalidades = async (req, res) => {
    try {
        await ensureLandingModalitiesTable();
        const [rows] = await db.query("SELECT * FROM landing_modalities ORDER BY id DESC");
        res.status(200).json(rows);
    } catch (error) {
        console.error("Error obteniendo las modalidades:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};

// 3. Función POST /api/landing/modalidades
export const createModalidad = async (req, res) => {
    const { title, description, sort_order } = req.body;

    try {
        await ensureLandingModalitiesTable();

        const image_url = req.file ? `/uploads/${req.file.filename}` : "https://via.placeholder.com/150";

        const [result] = await db.query(
            `INSERT INTO landing_modalities (title, description, image_url, sort_order) VALUES (?, ?, ?, ?)`,
            [title, description, image_url, sort_order || 0]
        );

        const [newRecord] = await db.query("SELECT * FROM landing_modalities WHERE id = ?", [result.insertId]);

        res.status(201).json({
            message: "Modalidad creada exitosamente",
            data: newRecord[0]
        });
    } catch (error) {
        console.error("Error creando la modalidad:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};

// 4. Función PUT /api/landing/modalidades/:id
export const updateModalidad = async (req, res) => {
    const { id } = req.params;
    const { title, description, sort_order } = req.body;

    try {
        await ensureLandingModalitiesTable();

        const [existing] = await db.query("SELECT image_url FROM landing_modalities WHERE id = ?", [id]);
        if (existing.length === 0) {
            return res.status(404).json({ message: "Elemento de modalidad no encontrado" });
        }

        const image_url = req.file ? `/uploads/${req.file.filename}` : existing[0].image_url;

        await db.query(
            `UPDATE landing_modalities 
             SET title = COALESCE(?, title), 
                 description = COALESCE(?, description), 
                 image_url = COALESCE(?, image_url),
                 sort_order = COALESCE(?, sort_order)
             WHERE id = ?`,
            [title, description, image_url, sort_order, id]
        );

        const [updatedRecord] = await db.query("SELECT * FROM landing_modalities WHERE id = ?", [id]);

        res.status(200).json({
            message: "Modalidad actualizada correctamente",
            data: updatedRecord[0]
        });
    } catch (error) {
        console.error("Error actualizando la modalidad:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};

// 5. Función DELETE /api/landing/modalidades/:id
export const deleteModalidad = async (req, res) => {
    const { id } = req.params;

    try {
        await ensureLandingModalitiesTable();
        const [result] = await db.query("DELETE FROM landing_modalities WHERE id = ?", [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Elemento de modalidad no encontrado" });
        }

        res.status(200).json({ message: "Modalidad eliminada correctamente" });
    } catch (error) {
        console.error("Error eliminando la modalidad:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};