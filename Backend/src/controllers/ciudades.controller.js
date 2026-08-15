import conexion from "../config/database.js";

// GET: Obtener todas las ciudades
export const getCiudades = async (req, res) => {
    try {
        const sql = `
            SELECT
                id_ciudad,
                nombre_ciudad,
                costo_transporte,
                estado
            FROM ciudades
        `;

        const [resultado] = await conexion.query(sql);

        return res.status(200).json(resultado);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
}; 

// GET: Obtener una ciudad por ID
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

// POST: Crear una nueva ciudad
export const createCiudad = async (req, res) => {
    try {
        const {
            nombre_ciudad,
            costo_transporte,
            estado
        } = req.body;

        const estadoFinal = estado !== undefined && estado !== null ? estado : 1;

        const sql = `
            INSERT INTO ciudades
            (
                nombre_ciudad,
                costo_transporte,
                estado
            )
            VALUES (?, ?, ?)
        `;

        const [resultado] = await conexion.query(sql, [
            nombre_ciudad,
            costo_transporte,
            estadoFinal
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

// PUT: Actualizar una ciudad existente
export const updateCiudad = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            nombre_ciudad,
            costo_transporte,
            estado
        } = req.body;

        const sql = `
            UPDATE ciudades
            SET
                nombre_ciudad = ?,
                costo_transporte = ?,
                estado = ?
            WHERE id_ciudad = ?
        `;

        const [resultado] = await conexion.query(sql, [
            nombre_ciudad,
            costo_transporte,
            estado,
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

// DELETE: Eliminar una ciudad
export const deleteCiudad = async (req, res) => {
    try {
        const { id } = req.params;
        const sql = `
            SELECT * FROM ciudades WHERE id_ciudad = ?
        `;
        const [resultado] = await conexion.query(
            "DELETE FROM ciudades WHERE id_ciudad = ?", 
            [id]
        );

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