import conexion from "../config/database.js";


// GET - Obtener todo el mobiliario
export const getMobiliario = async (req, res) => {

    try {

        const sql = "SELECT * FROM mobiliario";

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
export const getMobiliarioById = async (req, res) => {

    try {

        const { id } = req.params;

        const sql = `
            SELECT *
            FROM mobiliario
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

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};


// POST - Crear mobiliario
export const createMobiliario = async (req, res) => {

    try {

        const {
            nombre,
            descripcion,
            imagen,
            disponibilidad,
            capacidad_personas,
            precio_extra
        } = req.body;


        const sql = `
            INSERT INTO mobiliario
            (
                nombre,
                descripcion,
                imagen,
                disponibilidad,
                capacidad_personas,
                precio_extra
            )
            VALUES (?,?,?,?,?,?)
        `;


        const [resultado] = await conexion.query(sql, [
            nombre,
            descripcion,
            imagen,
            disponibilidad,
            capacidad_personas,
            precio_extra
        ]);


        return res.status(201).json({
            mensaje: "Mobiliario creado correctamente",
            id: resultado.insertId
        });


    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};


// PUT - Actualizar mobiliario
export const updateMobiliario = async (req, res) => {

    try {

        const { id } = req.params;


        const {
            nombre,
            descripcion,
            imagen,
            disponibilidad,
            capacidad_personas,
            precio_extra
        } = req.body;


        const sql = `
            UPDATE mobiliario
            SET
                nombre = ?,
                descripcion = ?,
                imagen = ?,
                disponibilidad = ?,
                capacidad_personas = ?,
                precio_extra = ?
            WHERE id_mobiliario = ?
        `;


        const [resultado] = await conexion.query(sql, [
            nombre,
            descripcion,
            imagen,
            disponibilidad,
            capacidad_personas,
            precio_extra,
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

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};


// DELETE - Eliminar mobiliario
export const deleteMobiliario = async (req, res) => {

    try {

        const { id } = req.params;


        const sql = `
            DELETE FROM mobiliario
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

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};