import conexion from "../config/database.js";
import bcrypt from "bcrypt";

// Muestra todos
export const getSolicitudes = async (req, res) => {
    try {
        const sql = "SELECT * FROM solicitudes";
        const [resultado] = await conexion.query(sql);
        return res.status(200).json(resultado);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensaje: "Error interno del servidor"
        });
    }
};

// Buscar por id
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

// Crea las solicitudes
export const createSolicitud = async (req, res) => {
    try {
        const {
            id_cliente,
            nombre,
            apellidos,
            correo,
            telefono,
            id_paquete,
            cantidad_personas,
            fecha_evento
        } = req.body;

        const sql = `
        INSERT INTO solicitudes
        (
            id_cliente,
            nombre,
            apellidos,
            correo,
            telefono,
            id_paquete,
            cantidad_personas,
            fecha_evento
        )
        VALUES
        (?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const [resultado] = await conexion.query(sql, [
            id_cliente ?? null,
            nombre,
            apellidos,
            correo,
            telefono,
            id_paquete,
            cantidad_personas,
            fecha_evento
        ]);

        return res.status(201).json({
            mensaje: "Solicitud creada correctamente",
            id_solicitud: resultado.insertId
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};

export const updateSolicitud = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            nombre,
            apellidos,
            correo,
            telefono,
            cantidad_personas,
            fecha_evento,
            estado
        } = req.body;

        const sql = `
            UPDATE solicitudes 
            SET
                nombre = ?,
                apellidos = ?,
                correo = ?,
                telefono = ?,
                cantidad_personas = ?,
                fecha_evento = ?,
                estado = ?
            WHERE id_solicitud = ?
        `;

        const [resultado] = await conexion.query(sql, [
            nombre,
            apellidos,
            correo,
            telefono,
            cantidad_personas,
            fecha_evento,
            estado,
            id
        ]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Solicitud no encontrada"
            });
        }

        return res.status(200).json({
            mensaje: "Solicitud actualizada correctamente" // Corregido de 'mesnaje'
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensaje: "Error interno del sistema"
        });
    }
};

export const deleteSolicitud = async (req, res) => {
    try {
        const { id } = req.params;

        const sql = `
            DELETE FROM solicitudes
            WHERE id_solicitud = ?
        `;

        const [resultado] = await conexion.query(sql, [id]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Solicitud no encontrada"
            });
        }

        return res.status(200).json({
            mensaje: "Solicitud eliminada correctamente" // Corregido de 'liminada'
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensaje: "Error interno del sistema"
        });
    }
};

// Aprobar las solicitudes y gestionar cuenta de cliente
export const aprobarSolicitud = async (req, res) => {
    try {
        const { id } = req.params;

        const sql = `
            SELECT * FROM solicitudes
            WHERE id_solicitud = ?
        `;

        const [respuesta] = await conexion.query(sql, [id]);

        if (respuesta.length === 0) {
            return res.status(404).json({
                mensaje: "Solicitud no encontrada" // Corregido de 'encontro'
            });
        }

        const solicitud = respuesta[0];

        // Verifica si el cliente ya existe
        const [clienteExiste] = await conexion.query(
            "SELECT * FROM clientes WHERE correo = ?",
            [solicitud.correo]
        );

        let id_cliente;

        if (clienteExiste.length > 0) {
            id_cliente = clienteExiste[0].id_cliente;
        } else {
            // Si no existe, se crea la cuenta automáticamente
            const usuario =
                solicitud.nombre.toLowerCase() +
                "." +
                solicitud.apellidos.toLowerCase();

            const contraseña = "basrfest2026";
            const passwordHash = await bcrypt.hash(contraseña, 10);

            const sqlCliente = `
                INSERT INTO clientes(
                    nombre, 
                    apellidos, 
                    correo, 
                    telefono, 
                    usuario,
                    contraseña,
                    rol
                )
                VALUES(?, ?, ?, ?, ?, ?, ?)
            `;

            const [nuevoCliente] = await conexion.query(sqlCliente, [
                solicitud.nombre,
                solicitud.apellidos,
                solicitud.correo,
                solicitud.telefono,
                usuario,
                passwordHash,
                "cliente"
            ]);

            id_cliente = nuevoCliente.insertId;
        }

        // Actualizar solicitud a aprobada y asociar el id_cliente
        await conexion.query(
            `
            UPDATE solicitudes
            SET estado = 'Aprobada',
                id_cliente = ?
            WHERE id_solicitud = ?
            `,
            [
                id_cliente,
                id
            ]
        );

        return res.status(200).json({
            mensaje: "Solicitud aprobada correctamente", // Corregido de 'mensjae'
            solicitud
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensaje: "Error interno del sistema"
        });
    }
};