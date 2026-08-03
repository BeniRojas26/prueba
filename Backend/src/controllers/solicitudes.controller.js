import conexion from "../config/database.js";
import bcrypt from "bcrypt";
// Muestra todas las solicitudes
export const getSolicitudes = async (req, res) => {
    try {
        const sql = "SELECT * FROM solicitudes ORDER BY id_solicitud DESC";
        const [resultado] = await conexion.query(sql);
        return res.status(200).json(resultado);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensaje: "Error interno del servidor"
        });
    }
};
// Buscar solicitud por ID
export const getSolicitudesById = async (req, res) => {
    try {
        const { id } = req.params;
        const sql = "SELECT * FROM solicitudes WHERE id_solicitud = ?";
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
            horas_extra,
            cantidad_personas,
            fecha_evento,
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
                horas_extra,
                cantidad_personas,
                fecha_evento,
                total_estimado
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
            horas_extra ?? 0,
            cantidad_personas ?? 0,
            fecha_evento ?? null,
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
            horas_extra,
            cantidad_personas,
            fecha_evento,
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
                horas_extra = ?,
                cantidad_personas = ?,
                fecha_evento = ?,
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
            horas_extra,
            cantidad_personas,
            fecha_evento,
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
export const aprobarSolicitud = async (req, res) => {
    try {
        const { id } = req.params;
        // 1. Obtener datos de la solicitud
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
        let id_cliente = solicitud.id_cliente;
        // 2. Buscar o crear el cliente
        if (!id_cliente) {
            const [clienteExiste] = await conexion.query(
                "SELECT * FROM clientes WHERE correo = ?",
                [solicitud.correo]
            );
            if (clienteExiste.length > 0) {
                id_cliente = clienteExiste[0].id_cliente;
            } else {
                const usuario = (
                    solicitud.nombre.toLowerCase().replace(/\s+/g, '') +
                    "." +
                    solicitud.apellidos.toLowerCase().replace(/\s+/g, '')
                );
                const contraseña = "barfest2026";
                const passwordHash = await bcrypt.hash(contraseña, 10);
                const [nuevoCliente] = await conexion.query(
                    `
                    INSERT INTO clientes (
                        nombre,
                        apellidos,
                        correo,
                        telefono,
                        usuario,
                        contraseña,
                        rol
                    ) VALUES (?, ?, ?, ?, ?, ?, ?)
                    `,
                    [
                        solicitud.nombre,
                        solicitud.apellidos,
                        solicitud.correo,
                        solicitud.telefono,
                        usuario,
                        passwordHash,
                        "cliente"
                    ]
                );
                id_cliente = nuevoCliente.insertId;
            }
        }
        // 3. Actualizar la solicitud a estado 'Aprobada' y asociar id_cliente
        await conexion.query(
            "UPDATE solicitudes SET estado = 'Aprobada', id_cliente = ? WHERE id_solicitud = ?",
            [id_cliente, id]
        );
        // 4. Determinar id_paquete válido (Si es null en solicitud, asignar paquete predeterminado ID 12 Premium)
        const idPaqueteValido = solicitud.id_paquete || 12;
        // 5. Crear el Evento en la tabla 'eventos'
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
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `,
            [
                id_cliente,
                idPaqueteValido,
                solicitud.fecha_evento || new Date(),
                "Por definir",
                solicitud.cantidad_personas || 50,
                solicitud.horas_extra ? (4 + solicitud.horas_extra) : 5,
                "Próximo",
                0.00
            ]
        );
        return res.status(200).json({
            mensaje: "Solicitud aprobada correctamente",
            id_cliente,
            id_evento: nuevoEvento.insertId
        });
    } catch (error) {
        console.error("Error al aprobar solicitud:", error);
        return res.status(500).json({
            mensaje: "Error interno del sistema",
            detalle: error.message
        });
    }
};


export const cambiarEstadoSolicitud = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;

        console.log("ID:", id);
        console.log("ESTADO:", estado);

        const [resultado] = await conexion.query(
            `
            UPDATE solicitudes
            SET estado = ?
            WHERE id_solicitud = ?
            `,
            [estado, id]
        );

        console.log(resultado);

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