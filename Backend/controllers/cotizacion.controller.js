import conexion from "../config/database.js";

export const generarCotizacion = async (req, res) => {
    try{

        const { id } = req.params;

        const sqlSolicitud = `
            SELECT * FROM solicitudes
            WHERE id_solicitudes
            `;

            const [resultado] = await conexion.query(sqlSolicitud, [id]);

            if (resultado.length === 0){
                return res.status(404).json({
                    mensaje: "solicitud no encontrada"
                });
            }
            const solicitud = resultado[0];

            if (solicitud.estado !== "Aprobada"){
                return req.status(404).json({
                    mensaje: "La solicitud aun no ha sido aprobada"
                });
            }

            const [cotizacionExiste] = await conexion.query(
                `SELECT * FROM cotizaciones
                WHERE id_solicitud = ?`
            );

            if (cotizacionExiste.length > 0){
                return res.status(400).json({
                    mensaje: "Esta solicitud ya tiene una cotizacion"
                })
            }

    }catch(error){

    }
} 