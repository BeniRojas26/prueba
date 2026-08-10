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

    c.id_cliente,
    c.nombre,
    c.apellidos,
    c.telefono,
    c.correo,

    p.nombre_paquete

FROM eventos e

INNER JOIN clientes c 
ON e.id_cliente = c.id_cliente

LEFT JOIN paquetes p
ON e.id_paquete = p.id_paquete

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
