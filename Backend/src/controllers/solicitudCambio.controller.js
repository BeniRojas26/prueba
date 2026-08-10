import conexion from "../config/database.js";
import { enviarNotificacionCambio } from "../utils/enviarCorreo.js";

// Crear solicitud de cambio (cliente)
export const crearSolicitudCambio = async (req, res) => {
    try {
        const {
            id_evento,
            id_cliente: requestedClientId,
            tipo_cambio,
            descripcion,
            datos_anteriores,
            datos_nuevos
        } = req.body;

        const id_cliente = req.usuario?.id || requestedClientId;

        if (!id_cliente || !id_evento) {
            return res.status(400).json({
                mensaje: "Evento y cliente son obligatorios."
            });
        }

        const sql = `
            INSERT INTO solicitudes_cambios
            (
                id_evento,
                id_cliente,
                tipo_cambio,
                descripcion,
                datos_anteriores,
                datos_nuevos
            )
            VALUES (?, ?, ?, ?, ?, ?)
        `;

        const [resultado] = await conexion.query(sql, [
            id_evento,
            id_cliente,
            tipo_cambio,
            descripcion,
            datos_anteriores,
            datos_nuevos
        ]);

        // Obtener nombre del cliente
        const [clientes] = await conexion.query(
            `
            SELECT nombre, apellidos
            FROM clientes
            WHERE id_cliente = ?
            `,
            [id_cliente]
        );

        const nombreCliente = clientes.length
            ? `${clientes[0].nombre} ${clientes[0].apellidos || ""}`.trim()
            : "Cliente";

        // Enviar correo al administrador
        await enviarNotificacionCambio({
            nombreCliente,
            tipoCambio: tipo_cambio,
            descripcion: descripcion || "El cliente realizó un cambio.",
            fecha: new Date().toLocaleString("es-MX")
        });

        res.json({
            mensaje: "Solicitud de cambio creada correctamente",
            id: resultado.insertId
        });

    } catch (error) {
        console.error("Error creando solicitud de cambio:", error);

        res.status(500).json({
            mensaje: "Error al crear solicitud de cambio"
        });
    }
};


// Obtener solicitudes de cambio (admin)
export const obtenerSolicitudesCambios = async (req, res) => {
    try {
        const sql = `
            SELECT 
                sc.*,
                CONCAT(c.nombre, ' ', c.apellidos) AS cliente,
                e.fecha_evento
            FROM solicitudes_cambios sc
            INNER JOIN clientes c
                ON sc.id_cliente = c.id_cliente
            INNER JOIN eventos e
                ON sc.id_evento = e.id_evento
            ORDER BY sc.fecha_solicitud DESC
        `;

        const [resultado] = await conexion.query(sql);

        res.json(resultado);

    } catch (error) {
        console.error("Error obteniendo solicitudes de cambio:", error);

        res.status(500).json({
            mensaje: "Error al obtener solicitudes"
        });
    }
};


// Cambiar estado (aprobar/rechazar)
export const cambiarEstadoSolicitud = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;

        const sql = `
            UPDATE solicitudes_cambios
            SET estado = ?,
                fecha_respuesta = NOW()
            WHERE id_solicitud_cambio = ?
        `;

        await conexion.query(sql, [
            estado,
            id
        ]);

        res.json({
            mensaje: "Estado actualizado correctamente"
        });

    } catch (error) {
        console.error("Error cambiando estado:", error);

        res.status(500).json({
            mensaje: "Error al cambiar estado"
        });
    }
};