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

        // =====================================================
        // NORMALIZAR ESTADO
        // =====================================================

        const estadoNormalizado = String(estado || "")
            .trim()
            .toLowerCase();

        const estadosPermitidos = {
            pendiente: "Pendiente",
            aprobada: "Aprobada",
            rechazada: "Rechazada"
        };

        if (!estadosPermitidos[estadoNormalizado]) {
            return res.status(400).json({
                mensaje: "Estado no válido."
            });
        }

        const estadoBD = estadosPermitidos[estadoNormalizado];

        console.log("=================================");
        console.log("CAMBIANDO SOLICITUD");
        console.log("ID:", id);
        console.log("Estado:", estadoBD);
        console.log("=================================");

        // =====================================================
        // OBTENER SOLICITUD
        // =====================================================

        const [solicitudes] = await conexion.query(
            `
            SELECT
                id_solicitud_cambio,
                id_evento,
                id_cliente,
                tipo_cambio,
                datos_anteriores,
                datos_nuevos,
                estado
            FROM solicitudes_cambios
            WHERE id_solicitud_cambio = ?
            `,
            [id]
        );

        if (solicitudes.length === 0) {
            return res.status(404).json({
                mensaje: "La solicitud de cambio no existe."
            });
        }

        const solicitud = solicitudes[0];

        console.log("SOLICITUD ENCONTRADA:", solicitud);

        // =====================================================
        // SI SE APRUEBA UNA SOLICITUD DE CÓCTELES
        // =====================================================

        if (
            estadoBD === "Aprobada" &&
            solicitud.tipo_cambio === "cocteles"
        ) {
            let datosNuevos = solicitud.datos_nuevos;

            // Convertir JSON
            if (typeof datosNuevos === "string") {
                try {
                    datosNuevos = JSON.parse(datosNuevos);
                } catch (error) {
                    return res.status(400).json({
                        mensaje:
                            "Los datos de la solicitud de cócteles no tienen un formato válido."
                    });
                }
            }

            // =================================================
            // CASO 1: SELECCIÓN NORMAL DE CÓCTELES
            // =================================================

            if (Array.isArray(datosNuevos)) {

                const idsCocteles = datosNuevos
                    .map(coctel =>
                        Number(
                            coctel.id ||
                            coctel.id_coctel
                        )
                    )
                    .filter(idCoctel =>
                        Number.isInteger(idCoctel) &&
                        idCoctel > 0
                    );

                console.log(
                    "CÓCTELES SELECCIONADOS:",
                    idsCocteles
                );

                // Actualizar cantidad
                await conexion.query(
                    `
                    UPDATE eventos
                    SET cantidad_cocteles = ?
                    WHERE id_evento = ?
                    `,
                    [
                        idsCocteles.length,
                        solicitud.id_evento
                    ]
                );
            }

            // =================================================
            // CASO 2: SOLICITUD DE MÁS CÓCTELES
            // =================================================

            else if (
                datosNuevos &&
                typeof datosNuevos === "object"
            ) {

                const cantidadSolicitada =
                    Number(
                        datosNuevos.cantidad_solicitada
                    );

                console.log(
                    "CANTIDAD SOLICITADA:",
                    cantidadSolicitada
                );

                if (
                    Number.isFinite(
                        cantidadSolicitada
                    )
                ) {
                    await conexion.query(
                        `
                        UPDATE eventos
                        SET cantidad_cocteles = ?
                        WHERE id_evento = ?
                        `,
                        [
                            cantidadSolicitada,
                            solicitud.id_evento
                        ]
                    );
                }
            }
        }

        // =====================================================
        // ACTUALIZAR ESTADO DE SOLICITUD
        // =====================================================

        await conexion.query(
            `
            UPDATE solicitudes_cambios
            SET
                estado = ?,
                fecha_respuesta = NOW()
            WHERE id_solicitud_cambio = ?
            `,
            [
                estadoBD,
                id
            ]
        );

        // =====================================================
        // RESPUESTA
        // =====================================================

        return res.json({
            mensaje:
                estadoBD === "Aprobada"
                    ? "Solicitud aprobada y cambios aplicados correctamente."
                    : "Estado actualizado correctamente.",
            estado: estadoBD
        });

    } catch (error) {

        console.error(
            "Error cambiando estado de solicitud:",
            error
        );

        return res.status(500).json({
            mensaje:
                "Error al cambiar estado de la solicitud.",
            error: error.message
        });
    }
};