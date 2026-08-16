import conexion from "../config/database.js";

// GET: Obtener todas las cotizaciones con sus relaciones
export const obtenerCotizaciones = async (req, res) => {
    try {
        const sql = `
            SELECT
                c.id_cotizacion,
                c.id_solicitud,
                c.id_evento,
                c.id_cliente,
                c.id_paquete,
                c.subtotal,
                c.iva,
                c.costo_transporte,
                c.total,
                c.fecha_cotizacion,
                c.estado,
                s.nombre,
                s.apellidos,
                s.correo,
                s.telefono,
                s.cantidad_personas,
                s.fecha_evento,
                p.nombre_paquete
            FROM cotizaciones c
            LEFT JOIN solicitudes s
                ON c.id_solicitud = s.id_solicitud
            LEFT JOIN paquetes p
                ON c.id_paquete = p.id_paquete
            ORDER BY c.id_cotizacion DESC
        `;

        const [resultado] = await conexion.query(sql);

        return res.status(200).json(resultado);

    } catch (error) {
        console.error("❌ Error obteniendo cotizaciones:", error);

        return res.status(500).json({
            mensaje: "Error al obtener cotizaciones",
            error: error.message
        });
    }
};

// POST: Generar una nueva cotización a partir de una solicitud aprobada
export const generarCotizacion = async (req, res) => {
    try {
        const { id } = req.params;

        // Buscar solicitud
        const sqlSolicitud = `
            SELECT *
            FROM solicitudes
            WHERE id_solicitud = ?
        `;

        const [resultado] = await conexion.query(sqlSolicitud, [id]);

        if (resultado.length === 0) {
            return res.status(404).json({
                mensaje: "Solicitud no encontrada"
            });
        }

        const solicitud = resultado[0];

        // Validar que la solicitud esté aprobada
        if (solicitud.estado !== "Aprobada") {
            return res.status(400).json({
                mensaje: "La solicitud aún no ha sido aprobada"
            });
        }

        // Verificar si ya existe una cotización
        const [cotizacionExiste] = await conexion.query(
            `
            SELECT *
            FROM cotizaciones
            WHERE id_solicitud = ?
            `,
            [id]
        );

        if (cotizacionExiste.length > 0) {
            return res.status(400).json({
                mensaje: "Esta solicitud ya tiene una cotización"
            });
        }

        // Valores iniciales de cotización
        const subtotal = 0;
        const iva = 0;
        const costo_transporte = 0;
        const total = 0;

        // Crear cotización
        const sqlCotizacion = `
            INSERT INTO cotizaciones
            (
                id_solicitud,
                id_cliente,
                id_paquete,
                subtotal,
                iva,
                costo_transporte,
                total,
                estado
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const [nuevaCotizacion] = await conexion.query(
            sqlCotizacion,
            [
                solicitud.id_solicitud,
                solicitud.id_cliente,
                solicitud.id_paquete,
                subtotal,
                iva,
                costo_transporte,
                total,
                "Pendiente"
            ]
        );

        return res.status(201).json({
            mensaje: "Cotización generada correctamente",
            id_cotizacion: nuevaCotizacion.insertId
        });

    } catch (error) {
        console.error("Error al generar cotización:", error);

        return res.status(500).json({
            mensaje: "Error interno del servidor"
        });
    }
};
