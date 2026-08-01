import db from "../../config/database.js";

// GET /api/landing/mobiliario
export const getMobiliario = async (req, res) => {
    try {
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
    
    // Si se sube archivo por multer, se usa esa ruta; de lo contrario, una imagen por defecto
    const imagen = req.file ? `/uploads/${req.file.filename}` : "https://via.placeholder.com/150";

    try {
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
        // Consultar la imagen actual por si no se envía una nueva archivo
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