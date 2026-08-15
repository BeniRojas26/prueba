import conexion from "../config/database.js";

// GET
export const getEventos = async (req, res) => {
    try {
        const sql = `
SELECT 
    e.id_evento,
    e.fecha_evento,
    e.ubicacion,
    e.numero_personas,
    e.horas_servicio,
    e.estado_evento,
    e.anticipo_pagado,
    e.tipo_evento,

    c.id_cliente,
    c.nombre,
    c.apellidos,
    c.telefono,
    c.correo,

    p.nombre_paquete,
    l.link_maps

FROM eventos e

INNER JOIN clientes c 
ON e.id_cliente = c.id_cliente

LEFT JOIN paquetes p
ON e.id_paquete = p.id_paquete

LEFT JOIN logistica l
ON e.id_evento = l.id_evento

ORDER BY e.fecha_evento ASC
`;

        const [resultado] = await conexion.query(sql);

        return res.status(200).json(resultado);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};

// GET EVENTOS PARA ADMIN CON DETALLES
export const getEventosAdmin = async (req, res) => {
    try {

        const sql = `
            SELECT
                e.id_evento,
                e.id_cliente,
                e.id_paquete,

                e.fecha_evento,
                e.ubicacion,
                e.numero_personas,
                e.horas_servicio,
                e.estado_evento,
                e.fecha_registro,
                e.anticipo_pagado,

                c.nombre,
                c.apellidos,
                c.correo,
                c.telefono,

                p.nombre_paquete,
                p.nombre_paquete AS paquete_nombre

            FROM eventos e

            INNER JOIN clientes c
            ON e.id_cliente = c.id_cliente

            INNER JOIN paquetes p
            ON e.id_paquete = p.id_paquete

            ORDER BY e.id_evento DESC
        `;


        const [resultado] = await conexion.query(sql);


        return res.status(200).json(resultado);


    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error al obtener eventos del admin"
        });

    }
};

// GET EVENTOS POR CLIENTE
export const getEventosByCliente = async (req, res) => {
    try {

        const { id } = req.params;

        const sql = `
            SELECT
                e.id_evento,
                e.id_paquete,
                e.fecha_evento,
                e.ubicacion,
                e.numero_personas,
                e.estado_evento,
                e.anticipo_pagado,

                p.nombre_paquete,
                p.nombre_paquete AS paquete_nombre

            FROM eventos e

            LEFT JOIN paquetes p
            ON e.id_paquete = p.id_paquete

            WHERE e.id_cliente = ?

            ORDER BY e.fecha_evento DESC
        `;


        const [resultado] = await conexion.query(sql, [id]);


        return res.status(200).json(resultado);


    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error al obtener eventos del cliente"
        });

    }
};

// GET POR ID
export const getEventoById = async (req, res) => {

    try {

        const { id } = req.params;

        const sql = `
            SELECT *
            FROM eventos
            WHERE id_evento = ?
        `;

        const [resultado] = await conexion.query(sql, [id]);

        if (resultado.length === 0) {

            return res.status(404).json({
                mensaje: "Evento no encontrado"
            });

        }

        return res.status(200).json(resultado[0]);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};

// POST
export const createEvento = async (req, res) => {

    try {

        const {
            id_cliente,
            id_paquete,
            fecha_evento,
            ubicacion,
            numero_personas,
            horas_servicio,
            estado_evento,
            anticipo_pagado
        } = req.body;

        const sql = `
        INSERT INTO eventos
        (
            id_cliente,
            id_paquete,
            fecha_evento,
            ubicacion,
            numero_personas,
            horas_servicio,
            estado_evento,
            anticipo_pagado
        )
        VALUES (?,?,?,?,?,?,?,?)
        `;

        const [resultado] = await conexion.query(sql, [
            id_cliente,
            id_paquete,
            fecha_evento,
            ubicacion,
            numero_personas,
            horas_servicio,
            estado_evento,
            anticipo_pagado
        ]);

        return res.status(201).json({
            mensaje: "Evento creado correctamente",
            id: resultado.insertId
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};

// PUT
export const updateEvento = async (req, res) => {

    try {

        const { id } = req.params;

        const {
            id_cliente,
            id_paquete,
            fecha_evento,
            ubicacion,
            numero_personas,
            horas_servicio,
            estado_evento,
            anticipo_pagado
        } = req.body;

        const sql = `
        UPDATE eventos
        SET
            id_cliente=?,
            id_paquete=?,
            fecha_evento=?,
            ubicacion=?,
            numero_personas=?,
            horas_servicio=?,
            estado_evento=?,
            anticipo_pagado=?
        WHERE id_evento=?
        `;

        const [resultado] = await conexion.query(sql, [
            id_cliente,
            id_paquete,
            fecha_evento,
            ubicacion,
            numero_personas,
            horas_servicio,
            estado_evento,
            anticipo_pagado,
            id
        ]);

        if (resultado.affectedRows === 0) {

            return res.status(404).json({
                mensaje: "Evento no encontrado"
            });

        }

        return res.status(200).json({
            mensaje: "Evento actualizado correctamente"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};

// DELETE
export const deleteEvento = async (req, res) => {

    try {

        const { id } = req.params;

        const sql = `
        DELETE FROM eventos
        WHERE id_evento=?
        `;

        const [resultado] = await conexion.query(sql, [id]);

        if (resultado.affectedRows === 0) {

            return res.status(404).json({
                mensaje: "Evento no encontrado"
            });

        }

        return res.status(200).json({
            mensaje: "Evento eliminado correctamente"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error interno en el servidor"
        });

    }

};

// Habilitar encuesta de un evento realizado
export const habilitarEncuesta = async (req, res) => {
    try {
        const { id } = req.params;

        // 1. Obtener datos del evento
        const [eventRows] = await conexion.query("SELECT * FROM eventos WHERE id_evento = ?", [id]);
        if (eventRows.length === 0) {
            return res.status(404).json({
                mensaje: "Evento no encontrado"
            });
        }

        const evento = eventRows[0];

        // 2. Normalizar y verificar estado del evento (debe estar finalizado/realizado)
        const estadoKey = String(evento.estado_evento || "").trim().toLowerCase();
        if (estadoKey !== "realizado" && estadoKey !== "completado" && estadoKey !== "finalizado") {
            return res.status(400).json({
                mensaje: "La encuesta solamente puede habilitarse después de que el evento haya sido realizado."
            });
        }

        // 3. Habilitar la encuesta
        await conexion.query("UPDATE eventos SET encuesta_habilitada = 1 WHERE id_evento = ?", [id]);

        return res.status(200).json({
            mensaje: "Encuesta habilitada correctamente para este evento."
        });

    } catch (error) {
        console.error("[habilitarEncuesta] Error:", error);
        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};

// GET /api/eventos/:id/cocteles (Obtener los cocteles de un evento)
// GET /api/eventos/:id/cocteles
// Obtener los cócteles seleccionados de un evento
export const getCoctelesByEvento = async (req, res) => {
    try {
        const { id } = req.params;

        const id_cliente = req.usuario?.id;
        const rol = req.usuario?.rol;

        console.log("=================================");
        console.log("[getCoctelesByEvento]");
        console.log("ID evento:", id);
        console.log("ID usuario:", id_cliente);
        console.log("Rol:", rol);
        console.log("=================================");

        if (!id) {
            return res.status(400).json({
                mensaje: "El ID del evento es obligatorio"
            });
        }

        // ============================================
        // 1. BUSCAR EVENTO
        // ============================================

        const [eventRows] = await conexion.query(
            `
            SELECT 
                id_evento,
                id_cliente
            FROM eventos
            WHERE id_evento = ?
            `,
            [id]
        );

        if (eventRows.length === 0) {
            return res.status(404).json({
                mensaje: "Evento no encontrado"
            });
        }

        const evento = eventRows[0];

        // ============================================
        // 2. VALIDAR PROPIETARIO
        // ============================================

        if (rol !== "admin") {

            if (!id_cliente) {
                return res.status(401).json({
                    mensaje: "Usuario no autenticado"
                });
            }

            if (
                Number(evento.id_cliente) !==
                Number(id_cliente)
            ) {
                return res.status(403).json({
                    mensaje:
                        "No tienes permiso para ver los cócteles de este evento"
                });
            }
        }

        // ============================================
        // 3. OBTENER CÓCTELES
        // ============================================

        const sql = `
            SELECT
                ec.id_evento_coctel,
                ec.id_evento,
                ec.id_coctel,

                c.nombre_coctel,
                c.descripcion,
                c.imagen,

                ec.sabor,
                ec.es_adicional,
                ec.precio_adicional

            FROM evento_coctel ec

            INNER JOIN cocteles c
                ON ec.id_coctel = c.id_coctel

            WHERE ec.id_evento = ?

            ORDER BY ec.id_evento_coctel ASC
        `;

        console.log(
            "[getCoctelesByEvento] Ejecutando consulta para evento:",
            id
        );

        const [cocteles] = await conexion.query(
            sql,
            [id]
        );

        console.log(
            "[getCoctelesByEvento] Cócteles encontrados:",
            cocteles.length
        );

        return res.status(200).json(cocteles);

    } catch (error) {

        console.error(
            "================================="
        );

        console.error(
            "[getCoctelesByEvento] ERROR COMPLETO:"
        );

        console.error(error);

        console.error(
            "================================="
        );

        return res.status(500).json({
            mensaje: "Error interno al obtener los cócteles del evento",
            error: error.message
        });
    }
};

// PUT /api/eventos/:id/cocteles
// Confirma la selección de cócteles directamente en evento_coctel
// Protegido: sólo el cliente propietario puede modificar su evento
export const guardarCoctelesByEvento = async (req, res) => {
    const { id } = req.params;
    const { coctelIds } = req.body;
    const id_cliente_autenticado = req.usuario?.id;
    const rol = req.usuario?.rol;

    try {
        // 1. Validar que coctelIds sea un array
        if (!Array.isArray(coctelIds)) {
            return res.status(400).json({
                mensaje: "coctelIds debe ser un array de IDs."
            });
        }

        // 2. Verificar que el evento existe
        const [eventRows] = await conexion.query(
            "SELECT id_evento, id_cliente FROM eventos WHERE id_evento = ?",
            [id]
        );

        if (eventRows.length === 0) {
            return res.status(404).json({ mensaje: "Evento no encontrado." });
        }

        const evento = eventRows[0];

        // 3. Verificar propiedad (clientes sólo pueden editar su propio evento)
        if (rol !== "admin") {
            if (Number(evento.id_cliente) !== Number(id_cliente_autenticado)) {
                return res.status(403).json({
                    mensaje: "No tienes permiso para modificar este evento."
                });
            }
        }

        // 4. Determinar máximo permitido
        //    Base: 4. Si existe una solicitud de aumento aprobada, usar cantidad_solicitada.
        let maxPermitidos = 4;

        const [solicitudesAprobadas] = await conexion.query(
            `SELECT datos_nuevos
             FROM solicitudes_cambios
             WHERE id_evento = ?
               AND tipo_cambio = 'cocteles'
               AND estado = 'Aprobada'
             ORDER BY fecha_respuesta DESC`,
            [id]
        );

        for (const sol of solicitudesAprobadas) {
            try {
                const datos =
                    typeof sol.datos_nuevos === "string"
                        ? JSON.parse(sol.datos_nuevos)
                        : sol.datos_nuevos;

                // Es solicitud de cantidad si datos_nuevos es objeto con cantidad_solicitada
                if (
                    datos &&
                    !Array.isArray(datos) &&
                    typeof datos.cantidad_solicitada === "number"
                ) {
                    maxPermitidos = Math.max(maxPermitidos, datos.cantidad_solicitada);
                    break; // Tomar la más reciente aprobada
                }
            } catch {
                // Si el JSON no parsea, ignorar y seguir con el default
            }
        }

        // 5. Validar cantidad enviada
        if (coctelIds.length > maxPermitidos) {
            return res.status(400).json({
                mensaje: `Solo puedes guardar hasta ${maxPermitidos} cóctel(es). Enviaste ${coctelIds.length}.`,
                maxPermitidos,
                enviados: coctelIds.length
            });
        }

        // 6. Eliminar duplicados y convertir a número
        const uniqueIds = [...new Set(coctelIds.map(Number))].filter(
            (n) => Number.isFinite(n) && n > 0
        );

        if (uniqueIds.length !== coctelIds.length) {
            return res.status(400).json({
                mensaje: "La lista contiene IDs duplicados o inválidos."
            });
        }

        // 7. Transacción: reemplazar cócteles del evento
        await conexion.query("START TRANSACTION");

        try {
            // Eliminar relaciones actuales
            await conexion.query(
                "DELETE FROM evento_coctel WHERE id_evento = ?",
                [id]
            );

            // Insertar nuevas relaciones
            if (uniqueIds.length > 0) {
                const values = uniqueIds.map((idCoctel) => [Number(id), idCoctel]);
                await conexion.query(
                    "INSERT INTO evento_coctel (id_evento, id_coctel) VALUES ?",
                    [values]
                );
            }

            await conexion.query("COMMIT");

            console.log(
                `[guardarCoctelesByEvento] Evento ${id}: guardados ${uniqueIds.length} cócteles.`
            );

            return res.status(200).json({
                mensaje: "Selección de cócteles confirmada correctamente.",
                coctelesGuardados: uniqueIds.length,
                maxPermitidos
            });
        } catch (txError) {
            await conexion.query("ROLLBACK");
            throw txError;
        }
    } catch (error) {
        console.error("[guardarCoctelesByEvento] Error:", error);
        return res.status(500).json({
            mensaje: "Error interno al guardar la selección de cócteles.",
            error: error.message
        });
    }
};
