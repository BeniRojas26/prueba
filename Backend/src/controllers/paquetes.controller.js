import conexion from "../config/database.js";

// GET
export const getPaquetes = async (req, res) => {
    try {
        const sql = "SELECT * FROM paquetes";

        const [resultado] = await conexion.query(sql);

        return res.status(200).json(resultado);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};

// GET POR ID
export const getPaqueteById = async (req, res) => {

    try {

        const { id } = req.params;

        const sql = `
            SELECT *
            FROM paquetes
            WHERE id_paquete = ?
        `;

        const [resultado] = await conexion.query(sql, [id]);

        if (resultado.length === 0) {
            return res.status(404).json({
                mensaje: "Paquete no encontrado"
            });
        }

        return res.status(200).json(resultado[0]);

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};

// POST
export const createPaquete = async (req, res) => {

    try {

        const {
            nombre_paquete,
            descripcion,
            precio_base,
            cantidad_bebidas,
            horas_incluidas,
            precio_hora_extra
        } = req.body;

        const sql = `
            INSERT INTO paquetes
            (
                nombre_paquete,
                descripcion,
                precio_base,
                cantidad_bebidas,
                horas_incluidas,
                precio_hora_extra
            )
            VALUES (?, ?, ?, ?, ?, ?)
        `;

        const [resultado] = await conexion.query(sql, [
            nombre_paquete,
            descripcion,
            precio_base,
            cantidad_bebidas,
            horas_incluidas,
            precio_hora_extra
        ]);

        return res.status(201).json({
            mensaje: "Paquete creado correctamente",
            id: resultado.insertId
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};

// PUT
export const updatePaquete = async (req, res) => {

    try {

        const { id } = req.params;

        const {
            nombre_paquete,
            descripcion,
            precio_base,
            cantidad_bebidas,
            horas_incluidas,
            precio_hora_extra
        } = req.body;

        const sql = `
            UPDATE paquetes
            SET
                nombre_paquete = ?,
                descripcion = ?,
                precio_base = ?,
                cantidad_bebidas = ?,
                horas_incluidas = ?,
                precio_hora_extra = ?
            WHERE id_paquete = ?
        `;

        const [resultado] = await conexion.query(sql, [
            nombre_paquete,
            descripcion,
            precio_base,
            cantidad_bebidas,
            horas_incluidas,
            precio_hora_extra,
            id
        ]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Paquete no encontrado"
            });
        }

        return res.status(200).json({
            mensaje: "Paquete actualizado correctamente"
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};

// DELETE
export const deletePaquete = async (req, res) => {

    try {

        const { id } = req.params;

        const sql = `
            DELETE FROM paquetes
            WHERE id_paquete = ?
        `;

        const [resultado] = await conexion.query(sql, [id]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Paquete no encontrado"
            });
        }

        return res.status(200).json({
            mensaje: "Paquete eliminado correctamente"
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};