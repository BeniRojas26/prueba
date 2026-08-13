import conexion from "../config/database.js";
import bcrypt from "bcrypt";
import {
    enviarCredenciales,
    enviarCuentaActivada
} from "../utils/enviarCorreo.js";
import {
    mensajeCredencialesWhatsapp,
    mensajeClienteExistenteWhatsapp
} from "../utils/enviarWats.js";

// Muestra todas las solicitudes
export const getSolicitudes = async (req, res) => {
    try {
        const sql = `
            SELECT 
                s.*, 
                p.nombre_paquete,
                a.nombre AS asesor_nombre, 
                a.apellidos AS asesor_apellidos
            FROM solicitudes s
            LEFT JOIN paquetes p ON s.id_paquete = p.id_paquete
            LEFT JOIN clientes a ON s.id_admin = a.id_cliente
            ORDER BY s.id_solicitud DESC
        `;
        const [resultado] = await conexion.query(sql);
        return res.status(200).json(resultado);
    } catch (error) {
        console.error("❌ ERROR EN GET /solicitudes:", error);
        return res.status(500).json({
            mensaje: "Error interno del servidor",
            detalle: error.message,
            sqlMessage: error.sqlMessage
        });
    }
};
// Buscar solicitud por ID
export const getSolicitudesById = async (req, res) => {
    try {
        const { id } = req.params;
        const sql = `
            SELECT s.*, p.nombre_paquete,
                a.nombre AS asesor_nombre, a.apellidos AS asesor_apellidos
            FROM solicitudes s
            LEFT JOIN paquetes p ON s.id_paquete = p.id_paquete
            LEFT JOIN clientes a ON s.id_admin = a.id_cliente
            WHERE s.id_solicitud = ?
        `;
        const [resultado] = await conexion.query(sql, [id]);
        if (resultado.length === 0) {
            return res.status(404).json({
                mensaje: "Solicitud no encontrada"
            });
        }
        return res.status(200).json(resultado[0]);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensaje: "Error interno del sistema"
        });
    }
};

// Asignar asesor a una solicitud
export const asignarSolicitud = async (req, res) => {
    try {
        const { id } = req.params;
        const id_admin = req.usuario.id;

        // 1. Validar que el usuario sea administrador
        if (req.usuario.rol !== "admin") {
            return res.status(403).json({ mensaje: "Acceso denegado. Rol no autorizado." });
        }

        // 2. Verificar que la solicitud existe
        const [solicitud] = await conexion.query("SELECT * FROM solicitudes WHERE id_solicitud = ?", [id]);
        if (solicitud.length === 0) {
            return res.status(404).json({ mensaje: "Solicitud no encontrada." });
        }

        const sol = solicitud[0];

        // 3. Reglas de Asignación: Si ya tiene asesor, no reemplazarlo automáticamente
        if (sol.id_admin) {
            if (sol.id_admin === id_admin) {
                return res.status(200).json({ mensaje: "Ya eres el asesor asignado a esta cotización." });
            }
            const [adminDb] = await conexion.query("SELECT nombre, apellidos FROM clientes WHERE id_cliente = ?", [sol.id_admin]);
            const nombreAdmin = adminDb.length > 0 ? `${adminDb[0].nombre} ${adminDb[0].apellidos || ""}`.trim() : "Otro asesor";
            return res.status(400).json({ mensaje: `Esta cotización ya tiene un asesor asignado: ${nombreAdmin}.` });
        }

        // 4. Asignar el administrador
        await conexion.query("UPDATE solicitudes SET id_admin = ? WHERE id_solicitud = ?", [id_admin, id]);

        // Obtener nombre del administrador asignado
        const [adminInfo] = await conexion.query("SELECT nombre, apellidos FROM clientes WHERE id_cliente = ?", [id_admin]);
        const nombreCompleto = adminInfo.length > 0 ? `${adminInfo[0].nombre} ${adminInfo[0].apellidos || ""}`.trim() : "Administrador";

        return res.status(200).json({
            mensaje: "Te has asignado correctamente como asesor de esta cotización.",
            asesor: {
                id_admin,
                nombre: nombreCompleto
            }
        });
    } catch (error) {
        console.error("[asignarSolicitud] Error:", error);
        return res.status(500).json({ mensaje: "Error interno del servidor al asignar asesor." });
    }
};
// Crear solicitud desde el cotizador (Ajustado exactamente a las columnas reales de MySQL)
export const createSolicitud = async (req, res) => {
    try {
        let {
            id_cliente,
            nombre,
            apellidos,
            correo,
            telefono,
            id_paquete,
            id_ciudad,
            id_modalidad,
            id_mobiliario,
            horas,
            cantidad_personas,
            fecha_evento,
            tipo_evento,
            total_estimado
        } = req.body;

        // Buscar automáticamente si ya existe un cliente con ese correo
        if (!id_cliente && correo) {
            const [cliente] = await conexion.query(
                "SELECT id_cliente FROM clientes WHERE correo = ?",
                [correo]
            );

            if (cliente.length > 0) {
                id_cliente = cliente[0].id_cliente;
            }
        }

        const sql = `
            INSERT INTO solicitudes (
                id_cliente,
                nombre,
                apellidos,
                correo,
                telefono,
                id_paquete,
                id_ciudad,
                id_modalidad,
                id_mobiliario,
                horas,
                cantidad_personas,
                fecha_evento,
                tipo_evento,
                total_estimado
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const [resultado] = await conexion.query(sql, [
            id_cliente ?? null,
            nombre,
            apellidos,
            correo,
            telefono,
            id_paquete ?? null,
            id_ciudad ?? null,
            id_modalidad ?? null,
            id_mobiliario ?? null,
            horas ?? null,
            cantidad_personas ?? 0,
            fecha_evento ?? null,
            tipo_evento ?? null,
            total_estimado ?? null
        ]);

        return res.status(201).json({
            mensaje: "Solicitud creada correctamente",
            id_solicitud: resultado.insertId
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensaje: "Error interno del servidor"
        });
    }
};
// Actualizar solicitud
export const updateSolicitud = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            nombre,
            apellidos,
            correo,
            telefono,
            id_paquete,
            id_ciudad,
            id_modalidad,
            id_mobiliario,
            horas,
            cantidad_personas,
            fecha_evento,
            tipo_evento,
            total_estimado,
            estado
        } = req.body;
        const sql = `
            UPDATE solicitudes
            SET
                nombre = ?,
                apellidos = ?,
                correo = ?,
                telefono = ?,
                id_paquete = ?,
                id_ciudad = ?,
                id_modalidad = ?,
                id_mobiliario = ?,
                horas= ?,
                cantidad_personas = ?,
                fecha_evento = ?,
                tipo_evento = ?,
                total_estimado = ?,
                estado = ?
            WHERE id_solicitud = ?
        `;
        const [resultado] = await conexion.query(sql, [
            nombre,
            apellidos,
            correo,
            telefono,
            id_paquete,
            id_ciudad,
            id_modalidad,
            id_mobiliario,
            horas,
            cantidad_personas,
            fecha_evento,
            tipo_evento,
            total_estimado,
            estado,
            id
        ]);
        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Solicitud no encontrada"
            });
        }
        return res.status(200).json({
            mensaje: "Solicitud actualizada correctamente"
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensaje: "Error interno del sistema"
        });
    }
};
// Eliminar solicitud
export const deleteSolicitud = async (req, res) => {
    try {
        const { id } = req.params;
        const sql = "DELETE FROM solicitudes WHERE id_solicitud = ?";
        const [resultado] = await conexion.query(sql, [id]);
        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Solicitud no encontrada"
            });
        }
        return res.status(200).json({
            mensaje: "Solicitud eliminada correctamente"
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensaje: "Error interno del sistema"
        });
    }
};
// Aprobar solicitud, crear cliente y evento (Ajustado exactamente a tus tablas reales 'clientes' y 'eventos')
// Aprobar solicitud, crear cliente, evento y cotización
export const aprobarSolicitud = async (req, res) => {
    console.log("=== aprobarSolicitud ejecutándose ===");

    try {
        const { enviarCorreo, enviarWhatsapp } = req.body;
        const { id } = req.params;

        // =========================================================
        // 1. OBTENER SOLICITUD
        // =========================================================

        const [respuesta] = await conexion.query(
            "SELECT * FROM solicitudes WHERE id_solicitud = ?",
            [id]
        );

        if (respuesta.length === 0) {
            return res.status(404).json({
                mensaje: "Solicitud no encontrada"
            });
        }

        const solicitud = respuesta[0];

        console.log("Solicitud encontrada:", solicitud);

        // =========================================================
        // 2. VALIDAR PAQUETE
        // =========================================================

        if (!solicitud.id_paquete) {
            return res.status(400).json({
                mensaje: "La solicitud no tiene un paquete seleccionado."
            });
        }

        // =========================================================
        // 3. GENERAR USUARIO
        // =========================================================

        const nombre = (solicitud.nombre || "")
            .toLowerCase()
            .replace(/\s+/g, "");

        const apellidos = (solicitud.apellidos || "")
            .toLowerCase()
            .replace(/\s+/g, "");

        const usuario = `${nombre}.${apellidos}`;

        // =========================================================
        // 4. BUSCAR CLIENTE EXISTENTE
        // =========================================================

        const [clienteExiste] = await conexion.query(
            `
            SELECT *
            FROM clientes
            WHERE correo = ?
                OR telefono = ?
                OR usuario = ?
            LIMIT 1
            `,
            [
                solicitud.correo,
                solicitud.telefono,
                usuario
            ]
        );

        console.log("Cliente encontrado:", clienteExiste);

        let id_cliente = null;
        let contraseña = null;
        let mensajeWhatsapp = null;

        // =========================================================
        // 5. SI EL CLIENTE YA EXISTE
        // =========================================================

        if (clienteExiste.length > 0) {

            id_cliente = clienteExiste[0].id_cliente;

            console.log(
                "Cliente existente. ID:",
                id_cliente
            );

            // Si el cliente ya existe y está inactivo,
            // lo activamos.
            await conexion.query(
                `
                UPDATE clientes
                SET estado_cliente = 'Activo'
                WHERE id_cliente = ?
                `,
                [id_cliente]
            );

            // Si el administrador pidió WhatsApp,
            // utilizamos el mensaje para cliente existente.
            if (enviarWhatsapp) {

                mensajeWhatsapp = mensajeClienteExistenteWhatsapp({
                    nombre: clienteExiste[0].nombre
                });
            }

            // Si quieres avisar por correo al cliente existente,
            // utilizamos la función correspondiente.
            if (enviarCorreo) {

                await enviarCuentaActivada({
                    correo: clienteExiste[0].correo,
                    nombre: clienteExiste[0].nombre
                });
            }

        } else {

            // =====================================================
            // 6. CREAR NUEVO CLIENTE
            // =====================================================

            const numero = Math.floor(
                1000 + Math.random() * 9000
            );

            contraseña = `Barfest${numero}`;

            const passwordHash = await bcrypt.hash(
                contraseña,
                10
            );

            const [nuevoCliente] = await conexion.query(
                `
                INSERT INTO clientes (
                    nombre,
                    apellidos,
                    correo,
                    telefono,
                    usuario,
                    contraseña,
                    estado_cliente,
                    rol
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                `,
                [
                    solicitud.nombre,
                    solicitud.apellidos,
                    solicitud.correo,
                    solicitud.telefono,
                    usuario,
                    passwordHash,
                    "Activo",
                    "cliente"
                ]
            );

            id_cliente = nuevoCliente.insertId;

            console.log(
                "Nuevo cliente creado. ID:",
                id_cliente
            );

            // =====================================================
            // 7. CORREO DE CREDENCIALES
            // =====================================================

            if (enviarCorreo) {

                await enviarCredenciales({
                    correo: solicitud.correo,
                    nombre: solicitud.nombre,
                    usuario,
                    password: contraseña
                });

                console.log("Correo de credenciales enviado");
            }

            // =====================================================
            // 8. WHATSAPP DE CREDENCIALES
            // =====================================================

            if (enviarWhatsapp) {

                mensajeWhatsapp = mensajeCredencialesWhatsapp({
                    nombre: solicitud.nombre,
                    usuario,
                    password: contraseña
                });

                console.log("Mensaje de WhatsApp preparado");
            }
        }

        // =========================================================
        // 9. VALIDAR ID DEL CLIENTE
        // =========================================================

        if (!id_cliente) {
            throw new Error(
                "No se pudo obtener el id_cliente para aprobar la solicitud."
            );
        }

        console.log("ID CLIENTE FINAL:", id_cliente);

        // =========================================================
        // 10. ACTUALIZAR SOLICITUD
        // =========================================================

        await conexion.query(
            `
            UPDATE solicitudes
            SET
                estado = 'Aprobada',
                id_cliente = ?
            WHERE id_solicitud = ?
            `,
            [
                id_cliente,
                id
            ]
        );

        console.log("Solicitud actualizada correctamente");

        // =========================================================
        // 11. CREAR EVENTO
        // =========================================================

        const totalEstimado = Number(
            solicitud.total_estimado || 0
        );

        const subtotal = totalEstimado / 1.16;

        const iva = totalEstimado - subtotal;

        const [nuevoEvento] = await conexion.query(
            `
            INSERT INTO eventos (
                id_cliente,
                id_paquete,
                fecha_evento,
                ubicacion,
                numero_personas,
                horas_servicio,
                estado_evento,
                anticipo_pagado
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `,
            [
                id_cliente,
                solicitud.id_paquete,
                solicitud.fecha_evento || new Date(),
                "Por definir",
                solicitud.cantidad_personas || 50,
                solicitud.horas || null,
                "Próximo",
                0.00
            ]
        );

        console.log(
            "Evento creado. ID:",
            nuevoEvento.insertId
        );

        // =========================================================
        // 12. CREAR COTIZACIÓN
        // =========================================================

        const [nuevaCotizacion] = await conexion.query(
            `
            INSERT INTO cotizaciones (
                id_solicitud,
                id_cliente,
                id_paquete,
                id_evento,
                subtotal,
                costo_transporte,
                total,
                fecha_cotizacion,
                iva,
                estado
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?)
            `,
            [
                id,
                id_cliente,
                solicitud.id_paquete,
                nuevoEvento.insertId,
                subtotal,
                0,
                totalEstimado,
                iva,
                "Aprobada"
            ]
        );

        console.log(
            "Cotización creada. ID:",
            nuevaCotizacion.insertId
        );

        // =========================================================
        // 13. RESPUESTA
        // =========================================================

        return res.status(200).json({
            mensaje: "Solicitud aprobada correctamente",
            id_cliente,
            id_evento: nuevoEvento.insertId,
            id_cotizacion: nuevaCotizacion.insertId,
            whatsapp: mensajeWhatsapp
        });

    } catch (error) {

        console.error(
            "❌ ERROR AL APROBAR SOLICITUD:",
            error
        );

        console.error(
            "❌ Mensaje MySQL:",
            error.sqlMessage
        );

        console.error(
            "❌ Código MySQL:",
            error.code
        );

        return res.status(500).json({
            mensaje: "Error interno del sistema",
            detalle: error.message,
            sqlMessage: error.sqlMessage,
            code: error.code
        });
    }
};



export const cambiarEstadoSolicitud = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;

        const [resultado] = await conexion.query(
            `
            UPDATE solicitudes
            SET estado = ?
            WHERE id_solicitud = ?
            `,
            [estado, id]
        );

        console.log("ID recibido:", id);
        console.log("Estado recibido:", estado);
        console.log("Resultado UPDATE:", resultado);

        res.json({
            mensaje: "Estado actualizado correctamente"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: "Error al cambiar estado"
        });
    }
};