import conexion from "../config/database.js";

// Obtener todas las encuestas
export const getEncuestas = async (req, res) => {

    try {

        const sql = `
            SELECT *
            FROM encuestas_satisfaccion
        `;

        const [resultado] = await conexion.query(sql);

        return res.status(200).json(resultado);

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno del servidor"
        });

    }

};
// POST
export const createEncuesta = async (req, res) => {

    try {

        const {
            id_evento,
            calificacion,
            comentario
        } = req.body;


        const sql = `
            INSERT INTO encuestas_satisfaccion
            (
                id_evento,
                calificacion,
                comentario
            )
            VALUES (?,?,?)
        `;


        const [resultado] = await conexion.query(sql, [
            id_evento,
            calificacion,
            comentario
        ]);


        return res.status(201).json({
            mensaje: "Encuesta creada correctamente",
            id: resultado.insertId
        });


    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};
// GET POR ID
export const getEncuestaById = async (req, res) => {

    try {

        const { id } = req.params;

        const sql = `
            SELECT *
            FROM encuestas_satisfaccion
            WHERE id_encuesta = ?
        `;

        const [resultado] = await conexion.query(sql, [id]);

        if (resultado.length === 0) {

            return res.status(404).json({
                mensaje: "Encuesta no encontrada"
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
// PUT
export const updateEncuesta = async (req, res) => {

    try {

        const { id } = req.params;

        const {
            calificacion,
            comentario
        } = req.body;


        const sql = `
            UPDATE encuestas_satisfaccion
            SET
                calificacion = ?,
                comentario = ?
            WHERE id_encuesta = ?
        `;


        const [resultado] = await conexion.query(sql, [
            calificacion,
            comentario,
            id
        ]);


        if (resultado.affectedRows === 0) {

            return res.status(404).json({
                mensaje: "Encuesta no encontrada"
            });

        }


        return res.status(200).json({
            mensaje: "Encuesta actualizada correctamente"
        });


    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};
// DELETE
export const deleteEncuesta = async (req, res) => {

    try {

        const { id } = req.params;

        const sql = `
            DELETE FROM encuestas_satisfaccion
            WHERE id_encuesta = ?
        `;


        const [resultado] = await conexion.query(sql, [id]);


        if (resultado.affectedRows === 0) {

            return res.status(404).json({
                mensaje: "Encuesta no encontrada"
            });

        }


        return res.status(200).json({
            mensaje: "Encuesta eliminada correctamente"
        });


    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};