import conexion from "../config/database.js";


// GET - Obtener todas las modalidades
export const getModalidades = async (req, res) => {

    try {

        const sql = "SELECT * FROM modalidades";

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
export const getModalidadById = async (req, res) => {

    try {

        const { id } = req.params;

        const sql = `
            SELECT *
            FROM modalidades
            WHERE id_modalidad = ?
        `;

        const [resultado] = await conexion.query(sql, [id]);


        if (resultado.length === 0) {

            return res.status(404).json({
                mensaje: "Modalidad no encontrada"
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


// POST - Crear modalidad
export const createModalidad = async (req, res) => {

    try {

        const {
            nombre,
            descripcion,
            imagen,
            precio_extra,
            disponibilidad
        } = req.body;


        const sql = `
            INSERT INTO modalidades
            (
                nombre,
                descripcion,
                imagen,
                precio_extra,
                disponibilidad
            )
            VALUES (?,?,?,?,?)
        `;


        const [resultado] = await conexion.query(sql, [
            nombre,
            descripcion,
            imagen,
            precio_extra,
            disponibilidad
        ]);


        return res.status(201).json({
            mensaje: "Modalidad creada correctamente",
            id: resultado.insertId
        });


    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};


// PUT - Actualizar modalidad
export const updateModalidad = async (req, res) => {

    try {

        const { id } = req.params;


        const {
            nombre,
            descripcion,
            imagen,
            precio_extra,
            disponibilidad
        } = req.body;


        const sql = `
            UPDATE modalidades
            SET
                nombre = ?,
                descripcion = ?,
                imagen = ?,
                precio_extra = ?,
                disponibilidad = ?
            WHERE id_modalidad = ?
        `;


        const [resultado] = await conexion.query(sql, [
            nombre,
            descripcion,
            imagen,
            precio_extra,
            disponibilidad,
            id
        ]);


        if (resultado.affectedRows === 0) {

            return res.status(404).json({
                mensaje: "Modalidad no encontrada"
            });

        }


        return res.status(200).json({
            mensaje: "Modalidad actualizada correctamente"
        });


    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};


// DELETE - Eliminar modalidad
export const deleteModalidad = async (req, res) => {

    try {

        const { id } = req.params;


        const sql = `
            DELETE FROM modalidades
            WHERE id_modalidad = ?
        `;


        const [resultado] = await conexion.query(sql, [id]);


        if (resultado.affectedRows === 0) {

            return res.status(404).json({
                mensaje: "Modalidad no encontrada"
            });

        }


        return res.status(200).json({
            mensaje: "Modalidad eliminada correctamente"
        });


    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};