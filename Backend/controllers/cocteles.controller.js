import conexion from "../config/database.js";

//GET: Ver cocteles
export const getCocteles = async (req, res) => {
    try {

        const sql = "SELECT * FROM cocteles";
        const [resultado] = await conexion.query(sql);
        return res.status(200).json(resultado);

    } catch (error) {
        console.error(error)
        return res.status(500).json({
            mensaje: "Error internoo del sistema"
        })
    };
};

//GET ID: Ver un solo coctel por su id
export const getCoctelesById = async (req, res) => {
    try {

        const { id } = req.params;
        const sql = "SELECT * FROM cocteles WHERE id_coctel"
        const [resultado] = await conexion.query(sql, [id]);

        if (resultado.length === 0) {
            return res.status(404).json({
                mensaje: "Coctel no encontrado"
            });
        };

        return res.status(200).json(resultado[0]);

    } catch (error) {
        console.error(error)
        return res.status(500).json({
            mesnaje: "Error interno del sistema"
        });
    };
};

//POST: Crea el coctel
export const createCocteles = async (req, res) => {
    try {
        const { nombre_coctel, descripcion, imagen, disponibilidad } = req.body;
        const sql = `
            INSERT INTO cocteles
            (nombre_coctel, descripcion, imagen, disponibilidad)
            VALUES (?, ?, ?, ?)`;
        const [resultado] = await conexion.query(sql, [
            nombre_coctel, descripcion, imagen, disponibilidad
        ]);

        return res.status(201).json({
            mensaje: "Coctel creado correctamente",
            id: resultado.insertId
        });

    } catch (error) {
        console.error(error)
        return res.status(500).json({
            mensaje: "Error interno del sistema"
        })
    }
}

//PUT ID: Se actualiza el coctel mediante id
export const updateCocteles = async (req, res) => {
    try{
        const {id} = req.params;
        const {nombre_coctel, descripcion, imagen, disponibilidad} = req.body;
        const sql = `UPDATE cocteles
        SET 
            nombre_coctel = ?,
            descripcion = ?,
            imagen = ?,
            disponibilidad = ?
        WHERE id_coctel = ?`;
        const [resultado] = await conexion.query(sql, [
            nombre_coctel,
            descripcion,
            imagen,
            disponibilidad,
            id])

            if (resultado.affectedRows === 0){
                return res.status(404).json({
                    mensaje: "conctel no encontrado"
                });
            };

            return res.status(200).json({
                mensaje: "coctel actualizado correctamente"
            });

    }catch(error){
        console.error(error)
        return res.status(500).json({
            mensaje: "Error imterno del sistema"
        })
    };
};

//DELETE ID: El coctel se elimina mesiante el id 
export const deleteCocteles = async (req, res) => {
    try{
        const {id} = req.params;
        const sql = `DELETE FROM cocteles
            WHERE id_coctel = ?`
        const [resultado] = await conexion.query(sql, [id]);

        if(resultado.affectedRows === 0 ){
            return res.status(404).json({
                mensaje: "Coctel no encontrado" 
            });
        }
        return res.status(200).json({
            mensaje: "Coctel eliminado correctamente"
        })

    }catch(error){
        console.error(error)
        return res.status(500).json({
            mensaje: "Error interno en el sistema" 
        })

    }
}