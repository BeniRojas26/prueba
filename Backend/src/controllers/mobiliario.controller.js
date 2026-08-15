import conexion from "../config/database_mobiliario.js";

// ==========================================================
// 1. GET - Obtener todo el mobiliario
// ==========================================================
export const getMobiliario = async (req, res) => {
    try {
        const sql = `
            SELECT
                id_mobiliario,
                titulo AS nombre,
                disponibilidad,
                descripcion,
                capacidad_personas,
                imagen,
                costo AS precio_extra
            FROM landing_mobiliario
            ORDER BY id_mobiliario ASC
        `;

        const [resultado] = await conexion.query(sql);

        return res.status(200).json(resultado);

    } catch (error) {
        console.error("Error en getMobiliario:", error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor",
            error: error.message,
            sql: error.sql
        });
    }
};


// ==========================================================
// 2. GET POR ID
// ==========================================================
export const getMobiliarioById = async (req, res) => {
    try {
        const { id } = req.params;

        const sql = `
            SELECT
                id_mobiliario,
                titulo AS nombre,
                disponibilidad,
                descripcion,
                capacidad_personas,
                imagen,
                costo AS precio_extra
            FROM landing_mobiliario
            WHERE id_mobiliario = ?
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
            mensaje: "Error interno en el servidor",
            error: error.message,
            sql: error.sql
        });
    }
};


// ==========================================================
// 3. POST - Crear nuevo mobiliario
// ==========================================================
export const createMobiliario = async (req, res) => {
    try {
        const {
            nombre,
            descripcion,
            disponibilidad,
            capacidad_personas,
            precio_extra
        } = req.body;

        const imagen = req.file
            ? `/uploads/${req.file.filename}`
            : null;

        const sql = `
            INSERT INTO landing_mobiliario
            (
                titulo,
                descripcion,
                imagen,
                capacidad_personas,
                costo,
                disponibilidad,
                estado
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

        const [resultado] = await conexion.query(sql, [
            nombre,
            descripcion,
            imagen,
            capacidad_personas,
            precio_extra || 0.00,
            disponibilidad || "SUJETO A DISPONIBILIDAD",
            "activo"
        ]);

        return res.status(201).json({
            mensaje: "Mobiliario creado correctamente",
            id_mobiliario: resultado.insertId
        });

    } catch (error) {
        console.error("Error en createMobiliario:", error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor",
            error: error.message,
            sql: error.sql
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
            disponibilidad,
            capacidad_personas,
            precio_extra
        } = req.body;

        const imagen = req.file
            ? `/uploads/${req.file.filename}`
            : req.body.imagen;

        const sql = `
            UPDATE landing_mobiliario
            SET
                titulo = ?,
                descripcion = ?,
                imagen = ?,
                capacidad_personas = ?,
                costo = ?,
                disponibilidad = ?
            WHERE id_mobiliario = ?
        `;

        const [resultado] = await conexion.query(sql, [
            nombre,
            descripcion,
            imagen,
            capacidad_personas,
            precio_extra || 0,
            disponibilidad,
            id
        ]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Mobiliario no encontrado"
            });
        }

        return res.status(200).json({
            mensaje: "Mobiliario actualizado correctamente",
            imagen
        });

    } catch (error) {
        console.error("Error en updateMobiliario:", error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor",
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
            DELETE FROM landing_mobiliario
            WHERE id_mobiliario = ?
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
            mensaje: "Error interno en el servidor",
            error: error.message,
            sql: error.sql
        });
    }
};