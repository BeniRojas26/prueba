import db from "../../config/database.js";

const ensureMomentsTable = async () => {
    await db.query(`
        CREATE TABLE IF NOT EXISTS landing_moments (
            id INT AUTO_INCREMENT PRIMARY KEY,
            titulo VARCHAR(255) NOT NULL,
            imagen VARCHAR(500),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
};

// GET /api/landing/moments
export const getMoments = async (req, res) => {
    try {
        await ensureMomentsTable();
        const [rows] = await db.query("SELECT * FROM landing_moments ORDER BY id DESC");
        res.status(200).json(rows);
    } catch (error) {
        console.error("Error obteniendo moments:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};

// POST /api/landing/moments
export const createMoment = async (req, res) => {
    const { titulo, imagen } = req.body;
    try {
        await ensureMomentsTable();
        const [result] = await db.query(
            "INSERT INTO landing_moments (titulo, imagen) VALUES (?, ?)",
            [titulo, imagen || null]
        );
        const [rows] = await db.query("SELECT * FROM landing_moments WHERE id = ?", [result.insertId]);
        res.status(201).json({ message: "Momento creado", data: rows[0] });
    } catch (error) {
        console.error("Error creando momento:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};

// PUT /api/landing/moments/:id
export const updateMoment = async (req, res) => {
    const { id } = req.params;
    const { titulo, imagen } = req.body;

    try {
        await ensureMomentsTable();
        const [result] = await db.query(
            `UPDATE landing_moments 
             SET titulo = COALESCE(?, titulo), 
                 imagen = COALESCE(?, imagen) 
             WHERE id = ?`,
            [titulo, imagen, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Momento no encontrado" });
        }

        const [rows] = await db.query("SELECT * FROM landing_moments WHERE id = ?", [id]);
        res.status(200).json({ message: "Momento actualizado correctamente", data: rows[0] });
    } catch (error) {
        console.error("Error actualizando momento:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};

// DELETE /api/landing/moments/:id
export const deleteMoment = async (req, res) => {
    const { id } = req.params;
    try {
        await ensureMomentsTable();
        const [result] = await db.query("DELETE FROM landing_moments WHERE id = ?", [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Momento no encontrado" });
        }
        res.status(200).json({ message: "Momento eliminado" });
    } catch (error) {
        console.error("Error eliminando momento:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};