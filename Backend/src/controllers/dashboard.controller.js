import conexion from "../config/database.js";

export const getDashboard = async (req, res) => {

    try {

        const { actual, comparar } = req.query;

        const anioActual = Number(actual) || new Date().getFullYear();
        const anioComparar = Number(comparar) || anioActual - 1;

        // CLIENTES
        const [clientes] = await conexion.query(`
            SELECT COUNT(*) AS total
            FROM clientes
            WHERE rol = 'cliente'
        `);


        // INGRESOS TOTALES
        const [ingresosAnual] = await conexion.query(`
            SELECT IFNULL(SUM(monto),0) AS total
            FROM pagos
            WHERE estado_pago = 'Confirmado'
        `);


        // INGRESOS DEL MES
        const [ingresosMensual] = await conexion.query(`
            SELECT IFNULL(SUM(monto),0) AS total
            FROM pagos
            WHERE estado_pago = 'Confirmado'
            AND MONTH(fecha_pago)=MONTH(CURDATE())
            AND YEAR(fecha_pago)=YEAR(CURDATE())
        `);



        // EVENTOS PRÓXIMOS
        const [eventos] = await conexion.query(`
            SELECT
                e.id_evento,
                CONCAT(c.nombre,' ',c.apellidos) AS cliente,
                e.fecha_evento AS fecha,
                p.nombre_paquete AS paquete,
                e.estado_evento AS estado

            FROM eventos e

            INNER JOIN clientes c
            ON e.id_cliente=c.id_cliente

            LEFT JOIN paquetes p
            ON e.id_paquete=p.id_paquete

            WHERE e.fecha_evento >= CURDATE()

            ORDER BY e.fecha_evento ASC

            LIMIT 4
        `);



        // COTIZACIONES RECIENTES
        const [cotizaciones] = await conexion.query(`
            SELECT
                co.id_cotizacion,
                CONCAT(c.nombre,' ',c.apellidos) AS cliente,
                c.telefono,
                co.total AS monto,
                co.estado,
                co.fecha_cotizacion AS fecha

            FROM cotizaciones co

            INNER JOIN clientes c
            ON co.id_cliente=c.id_cliente

            ORDER BY co.fecha_cotizacion DESC

            LIMIT 4
        `);

        // INGRESOS POR MES PARA GRÁFICA
        await conexion.query("SET lc_time_names = 'es_ES'");
        const [ingresosGrafica] = await conexion.query(`

SELECT
    meses.numero_mes,
    meses.mes,

    IFNULL(SUM(
        CASE
            WHEN YEAR(p.fecha_pago) = ?
            THEN p.monto
            ELSE 0
        END
    ),0) AS comparar,


    IFNULL(SUM(
        CASE
            WHEN YEAR(p.fecha_pago) = ?
            THEN p.monto
            ELSE 0
        END
    ),0) AS actual


FROM (

    SELECT 1 AS numero_mes, 'enero' AS mes
    UNION ALL SELECT 2, 'febrero'
    UNION ALL SELECT 3, 'marzo'
    UNION ALL SELECT 4, 'abril'
    UNION ALL SELECT 5, 'mayo'
    UNION ALL SELECT 6, 'junio'
    UNION ALL SELECT 7, 'julio'
    UNION ALL SELECT 8, 'agosto'
    UNION ALL SELECT 9, 'septiembre'
    UNION ALL SELECT 10, 'octubre'
    UNION ALL SELECT 11, 'noviembre'
    UNION ALL SELECT 12, 'diciembre'

) AS meses


LEFT JOIN pagos p
ON MONTH(p.fecha_pago)=meses.numero_mes
AND p.estado_pago='Confirmado'


GROUP BY meses.numero_mes, meses.mes


ORDER BY meses.numero_mes

`, [
            anioComparar,
            anioActual
        ]);

        return res.status(200).json({

            metrics: {
                clientes: clientes[0].total,

                ingresosAnual:
                    Number(ingresosAnual[0].total),

                ingresosMensual:
                    Number(ingresosMensual[0].total),

                satisfaccion: 0,

                tendenciaClientes: 0,
                tendenciaAnual: 0,
                tendenciaMensual: 0,
                tendenciaSatisfaccion: 0
            },


            eventos,

            cotizaciones,


            ingresos: ingresosGrafica,

            años: {
                actual: anioActual,
                comparar: anioComparar
            }

        });


    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error al cargar dashboard"
        });

    }

};

// GET /api/dashboard/cliente?id_evento=
export const getDashboardCliente = async (req, res) => {
    try {
        // An admin may inspect a specific customer's panel; customers stay scoped to their token.
        const requestedClientId = Number(req.query.id_cliente);
        const id_cliente = req.usuario.rol === "admin" && Number.isInteger(requestedClientId) && requestedClientId > 0
            ? requestedClientId
            : req.usuario.id;
        const requestedEventId = req.query.id_evento ? parseInt(req.query.id_evento, 10) : null;

        // 1. Obtener información básica del cliente
        const [clienteRows] = await conexion.query(
            "SELECT id_cliente, nombre, apellidos, correo, telefono, usuario, rol FROM clientes WHERE id_cliente = ?",
            [id_cliente]
        );

        if (clienteRows.length === 0) {
            return res.status(404).json({
                mensaje: "Cliente no encontrado"
            });
        }

        const clienteDb = clienteRows[0];
        const cliente = {
            id: clienteDb.id_cliente,
            nombre: clienteDb.nombre,
            apellidos: clienteDb.apellidos,
            usuario: clienteDb.usuario,
            correo: clienteDb.correo,
            telefono: clienteDb.telefono,
            rol: clienteDb.rol
        };

        // 2. Obtener TODOS los eventos activos del cliente (excluyendo cancelados)
        const [eventosRows] = await conexion.query(
            `SELECT e.*, p.nombre_paquete AS paquete_nombre,
                    a.nombre AS asesor_nombre_db, a.apellidos AS asesor_apellidos_db,
                    a.correo AS asesor_correo, a.telefono AS asesor_telefono
             FROM eventos e
             LEFT JOIN paquetes p ON e.id_paquete = p.id_paquete
             LEFT JOIN clientes a ON e.id_admin = a.id_cliente
             WHERE e.id_cliente = ? AND e.estado_evento != 'Cancelado'
             ORDER BY e.id_evento DESC`,
            [id_cliente]
        );

        const totalEventos = eventosRows.length;
        const eventos = eventosRows.map(ev => ({
            id_evento: ev.id_evento,
            paquete: ev.paquete_nombre || "Especial",
            fecha_evento: ev.fecha_evento,
            ubicacion: ev.ubicacion || "Por definir"
        }));

        // 3. Determinar el evento seleccionado (el solicitado, o el más reciente por defecto)
        let ev = null;
        if (totalEventos > 0) {
            if (requestedEventId) {
                ev = eventosRows.find(e => e.id_evento === requestedEventId) || eventosRows[0];
            } else {
                ev = eventosRows[0];
            }
        }

        let eventoSeleccionado = null;
        let pagos = {
            totalEvento: 98500,
            pagado: 0,
            pendiente: 98500,
            porcentaje: 0,
            historial: [],
            pagos: {
                anticipo: { pagado: false, monto: 49250, descripcion: "50% del total contratado para confirmar la fecha del evento.", nota: "Pago pendiente." },
                liquidacion: { pagado: false, monto: 49250, descripcion: "50% restante a liquidar antes de la fecha del evento.", nota: "Pago pendiente." }
            }
        };

        // Estados del Timeline desacoplados. Estructura y estados permitidos: pending, current, completed
        let timeline = {
            cotizacion: "completed", // Cotización completada ya que el evento existe
            anticipo: "pending",     // A integrar con Pagos
            planeacion: "pending",   // A integrar con Logística/Planeación
            logistica: "pending",    // A integrar con Logística
            montaje: "pending",
            evento: "pending"
        };

        // Estados del Resumen desacoplados. Estados permitidos: pending, completed
        let eventSummaryState = {
            detallesEvento: "completed",
            contactoPrincipal: "completed",
            mobiliario: "pending",
            cocteles: "pending",
            logistica: "pending",
            pagos: "pending",
            encuesta: "pending"
        };

        let ubicacion = {
            direccion: "Por definir",
            referencias: "Sin referencias registradas",
            linkMaps: "",
            coordenadas: null
        };

        // Estado del estado de módulos para futuras fases
        let modules = {
            logistica: false,
            pagos: false,
            cocteles: false,
            mobiliario: false,
            encuesta: false
        };

        // 4. Si el cliente tiene un evento activo, realizar los cálculos y consultas basados en el id_evento
        if (ev) {
            const id_evento = ev.id_evento;

// 4. Si el cliente tiene un evento activo, realizar los cálculos y consultas basados en el id_evento
if (ev) {
    const id_evento = ev.id_evento;

    // Consultar si ya existe una respuesta de encuesta para este evento
    const [encuestaRows] = await conexion.query(
        "SELECT COUNT(*) AS total FROM encuestas_satisfaccion WHERE id_evento = ?",
        [id_evento]
    );

    const encuestaRespondida = encuestaRows[0].total > 0;
    const encuestaHabilitada = ev.encuesta_habilitada === 1;

    // Determinar estado dinámico de la encuesta
    let estadoEncuesta = "pending";

    if (encuestaHabilitada) {
        estadoEncuesta = encuestaRespondida ? "completed" : "current";
    }

    eventSummaryState.encuesta = estadoEncuesta;
    modules.encuesta = encuestaHabilitada && !encuestaRespondida;

    // Buscar la cotización aprobada relacionada al evento para obtener el total real
    const [cotizacionRows] = await conexion.query(
        `SELECT total FROM cotizaciones
         WHERE id_evento = ? AND estado = 'Aprobada'
         ORDER BY id_cotizacion DESC LIMIT 1`,
        [id_evento]
    );

    let totalEvento = 98500;

    if (cotizacionRows.length > 0) {
        totalEvento = parseFloat(cotizacionRows[0].total || totalEvento);
    } else {
        // Si no existe cotización aprobada, buscar el total estimado en solicitudes
        const [solicitudRows] = await conexion.query(
            `SELECT total_estimado FROM solicitudes
             WHERE id_cliente = ?
             AND estado = 'Aprobada'
             AND fecha_evento = ?
             AND id_paquete = ?
             ORDER BY id_solicitud DESC LIMIT 1`,
            [id_cliente, ev.fecha_evento, ev.id_paquete]
        );

        if (solicitudRows.length > 0) {
            totalEvento = parseFloat(
                solicitudRows[0].total_estimado || totalEvento
            );
        } else {
            // Último respaldo: buscar cualquier solicitud aprobada del cliente
            const [fallbackSolicitud] = await conexion.query(
                `SELECT total_estimado
                 FROM solicitudes
                 WHERE id_cliente = ?
                 AND estado = 'Aprobada'
                 ORDER BY id_solicitud DESC LIMIT 1`,
                [id_cliente]
            );

            if (fallbackSolicitud.length > 0) {
                totalEvento = parseFloat(
                    fallbackSolicitud[0].total_estimado || totalEvento
                );
            }
        }
    }


            let totalEvento = 98500;
            if (cotizacionRows.length > 0) {
                totalEvento = parseFloat(cotizacionRows[0].total || totalEvento);
            } else {
                const [solicitudRows] = await conexion.query(
                    `SELECT total_estimado FROM solicitudes  WHERE id_cliente = ? AND estado = 'Aprobada' AND fecha_evento = ? AND id_paquete = ? ORDER BY id_solicitud DESC LIMIT 1`,
                    [id_cliente, ev.fecha_evento, ev.id_paquete]
                );
                if (solicitudRows.length > 0) {
                    totalEvento = parseFloat(solicitudRows[0].total_estimado || totalEvento);
                } else {
                    const [fallbackSolicitud] = await conexion.query(
                        "SELECT total_estimado FROM solicitudes WHERE id_cliente = ? AND estado = 'Aprobada' ORDER BY id_solicitud DESC LIMIT 1",
                        [id_cliente]
                    );
                    if (fallbackSolicitud.length > 0) {
                        totalEvento = parseFloat(fallbackSolicitud[0].total_estimado || totalEvento);
                    }
                }
            }

            const [pagosAcumuladosRows] = await conexion.query(
                `SELECT IFNULL(SUM(CASE WHEN LOWER(COALESCE(estado_pago, '')) IN ('confirmado', 'confirmada', 'approved', 'aprobado', 'pagado', 'paid') THEN monto ELSE 0 END), 0) AS pagado
                 FROM pagos
                 WHERE id_evento = ?`,
                [id_evento]
            );

            const pagadoDb = parseFloat(pagosAcumuladosRows[0]?.pagado || 0);
            const pagado = Math.min(totalEvento, Math.max(0, pagadoDb || (ev.anticipo_pagado ? parseFloat(ev.anticipo_pagado) : 0)));
            const pendiente = Math.max(0, totalEvento - pagado);
            const porcentaje = totalEvento > 0 ? Math.min(100, Math.round((pagado / totalEvento) * 100)) : 0;

            const anticipoMonto = totalEvento * 0.5;
            const liquidacionMonto = totalEvento * 0.5;
            const anticipoPagado = pagado >= anticipoMonto;
            const liquidacionPagada = pagado >= totalEvento;

            // Actualizar el estado del timeline según los pagos
            timeline.anticipo = anticipoPagado ? "completed" : "current";
            timeline.planeacion = anticipoPagado ? "current" : "pending";
            eventSummaryState.pagos = anticipoPagado ? "completed" : "pending";

            // Obtener el historial de pagos asociados al id_evento
            const [pagosDb] = await conexion.query(
                "SELECT * FROM pagos WHERE id_evento = ? ORDER BY id_pago DESC",
                [id_evento]
            );

            const historial = pagosDb.map(p => {
                const estadoPago = String(p.estado_pago || "").toLowerCase();
                return ({
                id: p.id_pago,
                concepto: p.concepto || "Abono / Pago realizado",
                estado: ["confirmado", "approved", "pagado", "paid"].includes(estadoPago) ? "paid" :
                    ["procesando", "processing"].includes(estadoPago) ? "processing" :
                    ["rechazado", "failed", "cancelado"].includes(estadoPago) ? "failed" : "pending",
                fecha: p.fecha_pago ? new Date(p.fecha_pago).toLocaleDateString("es-ES", { day: 'numeric', month: 'long', year: 'numeric' }) : "Reciente",
                referencia: p.referencia_pago || `REF-${p.id_pago}`,
                metodo: p.metodo_pago || "Transferencia",
                monto: parseFloat(p.monto)
                });
            });

            pagos = {
                totalEvento,
                pagado,
                pendiente,
                porcentaje,
                historial: historial.length > 0 ? historial : [
                    {
                        id: 1,
                        concepto: "Anticipo (50%)",
                        estado: anticipoPagado ? "paid" : "pending",
                        fecha: pagado > 0 ? "Reciente" : "Por definir",
                        referencia: "REF-001",
                        metodo: "Mercado Pago",
                        monto: anticipoMonto
                    },
                    {
                        id: 2,
                        concepto: "Liquidación (50%)",
                        estado: liquidacionPagada ? "paid" : "pending",
                        fecha: pagado >= totalEvento ? "Reciente" : "Por definir",
                        referencia: "REF-002",
                        metodo: "Por definir",
                        monto: liquidacionMonto
                    }
                ],
                pagos: {
                    anticipo: {
                        pagado: anticipoPagado,
                        monto: anticipoMonto,
                        descripcion: "50% del total contratado para confirmar la fecha del evento.",
                        nota: anticipoPagado ? "Pago acreditado exitosamente." : "Pago pendiente."
                    },
                    liquidacion: {
                        pagado: liquidacionPagada,
                        monto: liquidacionMonto,
                        descripcion: "50% restante a liquidar antes de la fecha del evento.",
                        nota: liquidacionPagada ? "Pago acreditado exitosamente." : "Plazo límite: 10 días antes del evento."
                    }
                }
            };

             eventoSeleccionado = {
                id_evento: ev.id_evento,
                id_paquete: ev.id_paquete,
                fecha_evento: ev.fecha_evento,
                ubicacion: ev.ubicacion || "Por definir",
                numero_personas: ev.numero_personas || 0,
                horas_servicio: ev.horas_servicio || 0,
                paquete: ev.paquete_nombre || "Especial",
                estado_evento: ev.estado_evento,
                asesor_nombre: ev.asesor_nombre_db ? `${ev.asesor_nombre_db} ${ev.asesor_apellidos_db || ""}`.trim() : null,
                asesor_correo: ev.asesor_correo || null,
                asesor_telefono: ev.asesor_telefono || null
            };

            ubicacion = {
                direccion: ev.ubicacion || "Por definir",
                referencias: "Frente al lugar del evento principal.",
                linkMaps: "",
                coordenadas: null
            };
        }

        return res.status(200).json({
            cliente,
            totalEventos,
            eventos,
            eventoSeleccionado,
            pagos,
            timeline,
            eventSummaryState,
            ubicacion,
            modules
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};
