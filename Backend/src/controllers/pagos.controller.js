import conexion from "../config/database.js";

// ==========================================================
// 1. GET - Obtener todos los pagos
// ==========================================================
export const getPagos = async (req, res) => {
    try {
        const sql = "SELECT * FROM pagos";

        const [resultado] = await conexion.query(sql);

        return res.status(200).json(resultado);

    } catch (error) {
        console.error("Error en getPagos:", error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};


// ==========================================================
// 2. GET - Obtener pago por ID
// ==========================================================
export const getPagoById = async (req, res) => {
    try {
        const { id } = req.params;

        const sql = `
            SELECT *
            FROM pagos
            WHERE id_pago = ?
        `;

        const [resultado] = await conexion.query(sql, [id]);

        if (resultado.length === 0) {
            return res.status(404).json({
                mensaje: "Pago no encontrado"
            });
        }

        return res.status(200).json(resultado[0]);

    } catch (error) {
        console.error("Error en getPagoById:", error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};


// ==========================================================
// 3. GET - Obtener pagos por evento
// ==========================================================
export const getPagosByEvento = async (req, res) => {
    try {
        const { id } = req.params;

        const sql = `
            SELECT *
            FROM pagos
            WHERE id_evento = ?
            ORDER BY fecha_pago DESC
        `;

        const [resultado] = await conexion.query(sql, [id]);

        return res.status(200).json(resultado);

    } catch (error) {
        console.error("Error en getPagosByEvento:", error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};


// ==========================================================
// 4. GET - Obtener pagos por cliente
// ==========================================================
export const getPagosByCliente = async (req, res) => {
    try {
        const { id } = req.params;

        const sql = `
            SELECT 
                p.id_pago,
                p.id_evento,
                p.monto,
                p.metodo_pago,
                p.concepto,
                p.referencia_pago,
                p.fecha_pago,
                p.estado_pago
            FROM pagos p
            INNER JOIN eventos e
            ON p.id_evento = e.id_evento
            WHERE e.id_cliente = ?
            ORDER BY p.fecha_pago DESC
        `;

        const [resultado] = await conexion.query(sql, [id]);

        return res.status(200).json(resultado);

    } catch (error) {
        console.error("Error en getPagosByCliente:", error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};


// ==========================================================
// 5. POST - Crear nuevo pago
// ==========================================================
export const createPago = async (req, res) => {
    try {
        const {
            id_evento,
            monto,
            metodo_pago,
            concepto,
            referencia_pago,
            estado_pago
        } = req.body;

        const montoPago = Number(monto || 0);
        const estadoNormalizado = String(estado_pago || "").trim().toLowerCase();
        const esConfirmado = ["confirmado", "confirmada", "approved", "aprobado", "pagado", "paid"].includes(estadoNormalizado);

        // Verificar que exista el evento
        const [eventoRows] = await conexion.query(
            `
            SELECT id_evento, id_cliente, id_paquete, fecha_evento, anticipo_pagado
            FROM eventos
            WHERE id_evento = ?
            `,
            [id_evento]
        );

        if (eventoRows.length === 0) {
            return res.status(404).json({
                mensaje: "El evento no existe"
            });
        }

        const evento = eventoRows[0];

        // Obtener el total estimado del evento a partir de la solicitud aprobada del cliente
        const [solicitudRows] = await conexion.query(
            `SELECT total_estimado FROM solicitudes
             WHERE id_cliente = ? AND estado = 'Aprobada' AND fecha_evento = ? AND id_paquete = ?
             ORDER BY id_solicitud DESC LIMIT 1`,
            [evento.id_cliente, evento.fecha_evento, evento.id_paquete]
        );

        let totalEvento = 0;
        if (solicitudRows.length > 0) {
            totalEvento = parseFloat(solicitudRows[0].total_estimado || totalEvento);
        } else {
            const [fallbackSolicitud] = await conexion.query(
                "SELECT total_estimado FROM solicitudes WHERE id_cliente = ? AND estado = 'Aprobada' ORDER BY id_solicitud DESC LIMIT 1",
                [evento.id_cliente]
            );
            if (fallbackSolicitud.length > 0) {
                totalEvento = parseFloat(fallbackSolicitud[0].total_estimado || totalEvento);
            }
        }

        const pagadoActual = Number(evento.anticipo_pagado || 0);
        const nuevoPagado = esConfirmado ? Math.min(totalEvento, pagadoActual + montoPago) : pagadoActual;

        // Registrar el pago
        const sql = `
            INSERT INTO pagos
            (
                id_evento,
                monto,
                metodo_pago,
                concepto,
                referencia_pago,
                estado_pago
            )
            VALUES (?, ?, ?, ?, ?, ?)
        `;

        const [resultado] = await conexion.query(sql, [
            id_evento,
            montoPago,
            metodo_pago,
            concepto,
            referencia_pago,
            estado_pago
        ]);

        // Actualizar el acumulado del evento solo cuando el pago está confirmado/aprobado
        if (esConfirmado) {
            await conexion.query(
                `
                UPDATE eventos
                SET anticipo_pagado = ?
                WHERE id_evento = ?
                `,
                [
                    nuevoPagado,
                    id_evento
                ]
            );
        }

        return res.status(201).json({
            mensaje: "Pago registrado correctamente",
            id_pago: resultado.insertId,
            pago: {
                id_evento,
                monto: montoPago,
                metodo_pago,
                concepto,
                estado_pago
            }
        });

    } catch (error) {
        console.error("Error en createPago:", error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};


// ==========================================================
// 6. PUT - Actualizar pago
// ==========================================================
export const updatePago = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            monto,
            metodo_pago,
            concepto,
            referencia_pago,
            estado_pago
        } = req.body;

        const sql = `
            UPDATE pagos
            SET
                monto = ?,
                metodo_pago = ?,
                concepto = ?,
                referencia_pago = ?,
                estado_pago = ?
            WHERE id_pago = ?
        `;

        const [resultado] = await conexion.query(sql, [
            monto,
            metodo_pago,
            concepto,
            referencia_pago,
            estado_pago,
            id
        ]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Pago no encontrado"
            });
        }

        return res.status(200).json({
            mensaje: "Pago actualizado correctamente"
        });

    } catch (error) {
        console.error("Error en updatePago:", error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};


// ==========================================================
// 7. DELETE - Eliminar pago
// ==========================================================
export const deletePago = async (req, res) => {
    try {
        const { id } = req.params;

        const sql = `
            DELETE FROM pagos
            WHERE id_pago = ?
        `;

        const [resultado] = await conexion.query(sql, [id]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Pago no encontrado"
            });
        }

        return res.status(200).json({
            mensaje: "Pago eliminado correctamente"
        });

    } catch (error) {
        console.error("Error en deletePago:", error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};