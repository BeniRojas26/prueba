import db from "../../config/database.js";

const ensureLandingMobiliarioTable = async () => {
    await db.query(`
        CREATE TABLE IF NOT EXISTS landing_mobiliario (
            id INT AUTO_INCREMENT PRIMARY KEY,
            titulo VARCHAR(255) NOT NULL,
            descripcion TEXT,
            imagen VARCHAR(500),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
};

// GET /api/landing/mobiliario
export const getMobiliario = async (req, res) => {
    try {
        await ensureLandingMobiliarioTable();
        const [rows] = await db.query("SELECT * FROM landing_mobiliario ORDER BY id DESC");
        res.status(200).json(rows);
    } catch (error) {
        console.error("Error obteniendo el mobiliario:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};

// POST /api/landing/mobiliario
export const createMobiliario = async (req, res) => {
    const { titulo, descripcion } = req.body;

    try {
        await ensureLandingMobiliarioTable();

        const imagen = req.file ? `/uploads/${req.file.filename}` : "https://via.placeholder.com/150";

        const [result] = await db.query(
            `INSERT INTO landing_mobiliario (titulo, descripcion, imagen) VALUES (?, ?, ?)`,
            [titulo, descripcion, imagen]
        );

        const [newRecord] = await db.query("SELECT * FROM landing_mobiliario WHERE id = ?", [result.insertId]);

        res.status(201).json({
            message: "Mobiliario creado exitosamente",
            data: newRecord[0]
        });
    } catch (error) {
        console.error("Error creando el mobiliario:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};

// PUT /api/landing/mobiliario/:id
export const updateMobiliario = async (req, res) => {
    const { id } = req.params;
    const { titulo, descripcion } = req.body;

    try {
        await ensureLandingMobiliarioTable();

        const [existing] = await db.query("SELECT imagen FROM landing_mobiliario WHERE id = ?", [id]);
        if (existing.length === 0) {
            return res.status(404).json({ message: "Elemento de mobiliario no encontrado" });
        }

        const imagen = req.file ? `/uploads/${req.file.filename}` : existing[0].imagen;

        await db.query(
            `UPDATE landing_mobiliario 
             SET titulo = COALESCE(?, titulo), 
                 descripcion = COALESCE(?, descripcion), 
                 imagen = COALESCE(?, imagen) 
             WHERE id = ?`,
            [titulo, descripcion, imagen, id]
        );

        const [updatedRecord] = await db.query("SELECT * FROM landing_mobiliario WHERE id = ?", [id]);

        res.status(200).json({
            message: "Mobiliario actualizado correctamente",
            data: updatedRecord[0]
        });
    } catch (error) {
        console.error("Error actualizando el mobiliario:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};

// DELETE /api/landing/mobiliario/:id
export const deleteMobiliario = async (req, res) => {
    const { id } = req.params;

    try {
        await ensureLandingMobiliarioTable();
        const [result] = await db.query("DELETE FROM landing_mobiliario WHERE id = ?", [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Elemento de mobiliario no encontrado" });
        }

        res.status(200).json({ message: "Mobiliario eliminado correctamente" });
    } catch (error) {
        console.error("Error eliminando el mobiliario:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};