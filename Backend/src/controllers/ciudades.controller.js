import conexion from "../config/database.js";

// GET
export const getCiudades = async (req, res) => {

    try {

        const sql = "SELECT * FROM ciudades";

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
export const getCiudadById = async (req, res) => {

    try {

        const { id } = req.params;

        const sql = `
            SELECT *
            FROM ciudades
            WHERE id_ciudad = ?
        `;

        const [resultado] = await conexion.query(sql, [id]);

        if (resultado.length === 0) {

            return res.status(404).json({
                mensaje: "Ciudad no encontrada"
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
export const createCiudad = async (req, res) => {

    try {

        const {
            nombre_ciudad,
            costo_transporte,
            estado
        } = req.body;

        const sql = `
            INSERT INTO ciudades
            (
                nombre,
                costo_transporte,
                disponible
            )
            VALUES (?,?,?)
        `;

        const [resultado] = await conexion.query(sql, [
            nombre,
            costo_transporte,
            disponible
        ]);

        return res.status(201).json({
            mensaje: "Ciudad creada correctamente",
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
export const updateCiudad = async (req, res) => {

    try {

        const { id } = req.params;

        const {
            nombre,
            costo_transporte,
            disponible
        } = req.body;

        const sql = `
            UPDATE ciudades
            SET
                nombre = ?,
                costo_transporte = ?,
                disponible = ?
            WHERE id_ciudad = ?
        `;

        const [resultado] = await conexion.query(sql, [
            nombre,
            costo_transporte,
            disponible,
            id
        ]);

        if (resultado.affectedRows === 0) {

            return res.status(404).json({
                mensaje: "Ciudad no encontrada"
            });

        }

        return res.status(200).json({
            mensaje: "Ciudad actualizada correctamente"
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};

// DELETE
export const deleteCiudad = async (req, res) => {

    try {

        const { id } = req.params;

        const sql = `
            DELETE FROM ciudades
            WHERE id_ciudad = ?
        `;

        const [resultado] = await conexion.query(sql, [id]);

        if (resultado.affectedRows === 0) {

            return res.status(404).json({
                mensaje: "Ciudad no encontrada"
            });

        }

        return res.status(200).json({
            mensaje: "Ciudad eliminada correctamente"
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};