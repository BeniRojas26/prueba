import conexion from "../../config/database.js";

// ==========================================================
// 1. GET - Obtener todo el mobiliario
// ==========================================================
export const getMobiliario = async (req, res) => {
    try {
        const sql = `
            SELECT
                id AS id_mobiliario,
                name AS nombre,
                description AS descripcion,
                image_url AS imagen
            FROM landing_furniture
            ORDER BY id ASC
        `;

        const [resultado] = await conexion.query(sql);

        return res.status(200).json(resultado);

    } catch (error) {
        console.error("Error en getMobiliario:", error);

        return res.status(500).json({
            mensaje: "Error al obtener mobiliario",
            error: error.message
        });
    }
};


// ==========================================================
// 2. GET - Obtener mobiliario por ID
// ==========================================================
export const getMobiliarioById = async (req, res) => {
    try {
        const { id } = req.params;

        const sql = `
            SELECT
                id AS id_mobiliario,
                name AS nombre,
                description AS descripcion,
                image_url AS imagen
            FROM landing_furniture
            WHERE id = ?
        `;

        const [resultado] = await conexion.query(sql, [id]);

        if (resultado.length === 0) {
            return res.status(404).json({
                mensaje: "Mobiliario no encontrado"
            });
        }

        return res.status(200).json(resultado[0]);

    } catch (error) {
        console.error("Error en getMobiliarioById:", error);

        return res.status(500).json({
            mensaje: "Error al obtener mobiliario",
            error: error.message
        });
    }
};


// ==========================================================
// 3. POST - Crear mobiliario
// ==========================================================
export const createMobiliario = async (req, res) => {
    try {
        const {
            nombre,
            descripcion,
            imagen
        } = req.body;

        const sql = `
            INSERT INTO landing_furniture
            (
                name,
                description,
                image_url
            )
            VALUES (?, ?, ?)
        `;

        const [resultado] = await conexion.query(sql, [
            nombre,
            descripcion,
            imagen
        ]);

        return res.status(201).json({
            mensaje: "Mobiliario creado correctamente",
            id_mobiliario: resultado.insertId
        });

    } catch (error) {
        console.error("Error en createMobiliario:", error);

        return res.status(500).json({
            mensaje: "Error al crear mobiliario",
            error: error.message
        });
    }
};


// ==========================================================
// 4. PUT - Actualizar mobiliario
// ==========================================================
export const updateMobiliario = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            nombre,
            descripcion,
            imagen
        } = req.body;

        const sql = `
            UPDATE landing_furniture
            SET
                name = COALESCE(?, name),
                description = COALESCE(?, description),
                image_url = COALESCE(?, image_url)
            WHERE id = ?
        `;

        const [resultado] = await conexion.query(sql, [
            nombre,
            descripcion,
            imagen,
            id
        ]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Mobiliario no encontrado"
            });
        }

        return res.status(200).json({
            mensaje: "Mobiliario actualizado correctamente"
        });

    } catch (error) {
        console.error("Error en updateMobiliario:", error);

        return res.status(500).json({
            mensaje: "Error al actualizar mobiliario",
            error: error.message
        });
    }
};


// ==========================================================
// 5. DELETE - Eliminar mobiliario
// ==========================================================
export const deleteMobiliario = async (req, res) => {
    try {
        const { id } = req.params;

        const sql = `
            DELETE FROM landing_furniture
            WHERE id = ?
        `;

        const [resultado] = await conexion.query(sql, [id]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Mobiliario no encontrado"
            });
        }

        return res.status(200).json({
            mensaje: "Mobiliario eliminado correctamente"
        });

    } catch (error) {
        console.error("Error en deleteMobiliario:", error);

        return res.status(500).json({
            mensaje: "Error al eliminar mobiliario",
            error: error.message
        });
    }
};
