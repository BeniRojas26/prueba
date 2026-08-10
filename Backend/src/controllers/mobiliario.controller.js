import conexion from "../config/database.js";

// ==========================================================
// 1. GET - Obtener todo el mobiliario (formateado para React)
// ==========================================================
export const getMobiliario = async (req, res) => {
    try {
        const sql = `
            SELECT
                id AS id_mobiliario,
                name AS nombre,
                tag AS disponibilidad,
                description AS descripcion,
                capacity AS capacidad_personas,
                image_url AS imagen,
                costo AS costo
            FROM landing_furniture
            ORDER BY sort_order ASC, id ASC
        `;
        const [resultado] = await conexion.query(sql);
        return res.status(200).json(resultado);
    } catch (error) {
        console.error("Error en getMobiliario:", error);
        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};


// ==========================================================
// 2. GET POR ID - Obtener un elemento específico por ID
// ==========================================================
export const getMobiliarioById = async (req, res) => {
    try {
        const { id } = req.params;
        const sql = `
            SELECT
                id AS id_mobiliario,
                name AS nombre,
                tag AS disponibilidad,
                description AS descripcion,
                capacity AS capacidad_personas,
                image_url AS imagen,
                costo AS costo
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
            mensaje: "Error interno en el servidor"
        });
    }
};


// ==========================================================
// 3. POST - Crear nuevo mobiliario
// ==========================================================
// ==========================================================
// 3. POST - Crear nuevo mobiliario
// ==========================================================
export const createMobiliario = async (req, res) => {
    try {
        const {
            nombre,
            descripcion,
            imagen,
            disponibilidad,
            capacidad_personas,
            costo
        } = req.body;

        const sql = `
            INSERT INTO landing_furniture
            (
                name,
                tag,
                description,
                capacity,
                image_url,
                costo,
                sort_order
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

        const [resultado] = await conexion.query(sql, [
            nombre,
            disponibilidad || "SUJETO A DISPONIBILIDAD",
            descripcion,
            capacidad_personas,
            imagen,
            costo || 0.00,
            0
        ]);

        return res.status(201).json({
            mensaje: "Mobiliario creado correctamente",
            id_mobiliario: resultado.insertId
        });

    } catch (error) {
        console.error("Error en createMobiliario:", error);
        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};


// ==========================================================
// 4. PUT - Actualizar un mobiliario existente
// ==========================================================
export const updateMobiliario = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            nombre,
            descripcion,
            imagen,
            disponibilidad,
            capacidad_personas,
            costo
        } = req.body;

        const sql = `
            UPDATE landing_furniture
            SET
                name = ?,
                tag = ?,
                description = ?,
                capacity = ?,
                image_url = ?,
                costo = ?
            WHERE id = ?
        `;

        const [resultado] = await conexion.query(sql, [
            nombre,
            disponibilidad,
            descripcion,
            capacidad_personas,
            imagen,
            costo || 0.00,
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
            mensaje: "Error interno en el servidor"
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
            mensaje: "Error interno en el servidor"
        });
    }
};