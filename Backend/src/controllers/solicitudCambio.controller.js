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

// Obtener solicitudes de cambio para un evento (cliente/admin)
export const obtenerSolicitudesCambiosPorEvento = async (req, res) => {
    try {
        const { id_evento } = req.params;
        const id_cliente = req.usuario?.id;

        if (!id_evento) {
            return res.status(400).json({
                mensaje: "Falta el id_evento"
            });
        }

        // Si es cliente, verificar que el evento le pertenece
        if (req.usuario?.rol !== "admin") {
            const [eventos] = await conexion.query(
                `SELECT id_evento FROM eventos WHERE id_evento = ? AND id_cliente = ?`,
                [id_evento, id_cliente]
            );

            if (eventos.length === 0) {
                return res.status(403).json({
                    mensaje: "No tienes permiso para ver estas solicitudes"
                });
            }
        }

        const sql = `
            SELECT sc.*, e.fecha_evento, CONCAT(c.nombre, ' ', c.apellidos) AS cliente FROM solicitudes_cambios sc INNER JOIN eventos e ON sc.id_evento = e.id_evento
            INNER JOIN clientes c ON sc.id_cliente = c.id_cliente WHERE sc.id_evento = ? ORDER BY sc.fecha_solicitud DESC
        `;

        const [resultado] = await conexion.query(sql, [id_evento]);

        return res.status(200).json(resultado);
    } catch (error) {
        console.error("Error obteniendo solicitudes de cambio por evento:", error);
        return res.status(500).json({
            mensaje: "Error al obtener solicitudes de cambio"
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

        // Validar estado
        const estadosPermitidos = ["pendiente", "aprobada", "rechazada"];

        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: "Estado no válido."
            });
        }

        // Verificar que exista la solicitud
        const [solicitud] = await conexion.query(
            `
            SELECT id_solicitud_cambio
            FROM solicitudes_cambios
            WHERE id_solicitud_cambio = ?
            `,
            [id]
        );

        if (solicitud.length === 0) {
            return res.status(404).json({
                mensaje: "La solicitud de cambio no existe."
            });
        }

        // Actualizar estado
        await conexion.query(
            `
            UPDATE solicitudes_cambios
            SET estado = ?,
                fecha_respuesta = NOW()
            WHERE id_solicitud_cambio = ?
            `,
            [estado, id]
        );

        return res.json({
            mensaje: "Estado actualizado correctamente."
        });

    } catch (error) {
        console.error("Error cambiando estado:", error);

        return res.status(500).json({
            mensaje: "Error al cambiar estado.",
            error: error.message
        });
    }
};