import conexion from "../config/database.js";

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
            SELECT
                s.*,
                p.nombre_paquete,
                ci.nombre_ciudad,
                co.subtotal AS cotizacion_subtotal,
                co.iva AS cotizacion_iva,
                co.costo_extra_coctel AS cotizacion_costo_extra_coctel,
                co.costo_extra_mobiliario AS cotizacion_costo_extra_mobiliario,
                co.total AS cotizacion_total,
                a.nombre AS asesor_nombre,
                a.apellidos AS asesor_apellidos
            FROM solicitudes s
            LEFT JOIN paquetes p ON s.id_paquete = p.id_paquete
            LEFT JOIN ciudades ci ON s.id_ciudad = ci.id_ciudad
            LEFT JOIN cotizaciones co ON co.id_cotizacion = (
                SELECT c2.id_cotizacion
                FROM cotizaciones c2
                WHERE c2.id_solicitud = s.id_solicitud
                ORDER BY c2.id_cotizacion DESC
                LIMIT 1
            )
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
        const { id } = req.params;

        const [resultado] = await conexion.query(
            `
            SELECT *
            FROM solicitudes
            WHERE id_solicitud = ?
            `,
            [id]
        );

        if (resultado.length === 0) {
            return res.status(404).json({
                mensaje: "Solicitud no encontrada"
            });
        }

        const solicitud = resultado[0];

        if (!solicitud.id_paquete) {
            return res.status(400).json({
                mensaje: "La solicitud no tiene un paquete seleccionado."
            });
        }

        // SOLO aprobamos la solicitud
        await conexion.query(
            `
            UPDATE solicitudes
            SET estado = 'Aprobada'
            WHERE id_solicitud = ?
            `,
            [id]
        );

        return res.status(200).json({
            mensaje: "Solicitud aprobada correctamente.",
            id_solicitud: solicitud.id_solicitud,

            // Datos que CrearEvento debe cargar
            solicitud: {
                id_solicitud: solicitud.id_solicitud,
                id_cliente: solicitud.id_cliente,
                nombre: solicitud.nombre,
                apellidos: solicitud.apellidos,
                correo: solicitud.correo,
                telefono: solicitud.telefono,
                id_paquete: solicitud.id_paquete,
                id_ciudad: solicitud.id_ciudad,
                id_modalidad: solicitud.id_modalidad,
                id_mobiliario: solicitud.id_mobiliario,
                horas: solicitud.horas,
                cantidad_personas: solicitud.cantidad_personas,
                fecha_evento: solicitud.fecha_evento,
                tipo_evento: solicitud.tipo_evento,
                total_estimado: solicitud.total_estimado
            }
        });

    } catch (error) {
        console.error("❌ ERROR AL APROBAR SOLICITUD:", error);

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

export const getSolicitudParaEvento = async (req, res) => {
    try {
        const { id } = req.params;

        const [resultado] = await conexion.query(
            `
            SELECT
                s.*,
                p.nombre_paquete
            FROM solicitudes s
            LEFT JOIN paquetes p
                ON s.id_paquete = p.id_paquete
            WHERE s.id_solicitud = ?
            LIMIT 1
            `,
            [id]
        );

        if (resultado.length === 0) {
            return res.status(404).json({
                mensaje: "Solicitud no encontrada"
            });
        }

        return res.status(200).json(resultado[0]);

    } catch (error) {

        console.error(
            "[getSolicitudParaEvento] ERROR:",
            error
        );

        return res.status(500).json({
            mensaje: "Error al obtener la solicitud",
            error: error.message
        });
    }
};
