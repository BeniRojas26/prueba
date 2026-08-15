import conexion from "../config/database.js";
import bcrypt from "bcrypt";

// GET: Clientes para el panel de administración (con conteos y totales)
export const getClientes = async (req, res) => {
    try {
        const sql = `
            SELECT
                c.id_cliente,
                c.nombre,
                c.apellidos,
                c.correo,
                c.telefono,
                c.usuario,
                c.fecha_registro,
                c.estado_cliente,
                c.rol,
                COUNT(DISTINCT e.id_evento) AS total_eventos,
                IFNULL(SUM(p.monto), 0) AS pagoActual,
                IFNULL(MAX(co.total), 0) AS pagoTotal
            FROM clientes c
            LEFT JOIN eventos e ON c.id_cliente = e.id_cliente
            LEFT JOIN pagos p ON e.id_evento = p.id_evento
            LEFT JOIN cotizaciones co ON e.id_evento = co.id_evento
            WHERE c.rol = 'cliente'
            GROUP BY c.id_cliente
            ORDER BY c.id_cliente DESC
        `;

        const [resultado] = await conexion.query(sql);

        return res.status(200).json(resultado);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};

// GET: Obtener cliente por ID
export const getClienteById = async (req, res) => {
    try {
        const { id } = req.params;
        const sql = "SELECT * FROM clientes WHERE id_cliente = ?";

        const [resultado] = await conexion.query(sql, [id]);

        if (resultado.length === 0) {
            return res.status(404).json({
                mensaje: "Cliente no encontrado"
            });
        }

        return res.status(200).json(resultado[0]);
    } catch (error) {
        console.error(error);
        
        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};

// POST: Crear un nuevo cliente
export const createCliente = async (req, res) => {
    try {
        const {
            nombre,
            apellidos,
            correo,
            telefono,
            usuario,
            contraseña,
            rol
        } = req.body;

        const [existe] = await conexion.query(
            "SELECT id_cliente FROM clientes WHERE correo = ?",
            [correo]
        );

        if (existe.length > 0) {
            return res.status(400).json({
                mensaje: "El correo ya está registrado"
            });
        }

        const passwordHash = await bcrypt.hash(contraseña, 10);

        const sql = `
            INSERT INTO clientes
            (
                nombre,
                apellidos,
                correo,
                telefono,
                usuario,
                contraseña,
                rol
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

        const [resultado] = await conexion.query(
            sql,
            [
                nombre,
                apellidos,
                correo,
                telefono,
                usuario,
                passwordHash,
                rol || "cliente"
            ]
        );

        return res.status(201).json({
            mensaje: "Cliente creado correctamente",
            id_cliente: resultado.insertId
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};

// PUT: Actualizar un cliente existente
export const updateCliente = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, apellidos, correo, telefono, usuario, rol } = req.body;
        
        const sql = `
            UPDATE clientes
            SET
                nombre = ?,
                apellidos = ?,
                correo = ?,
                telefono = ?,
                usuario = ?,
                rol = ?
            WHERE id_cliente = ?
        `;
        
        const [resultado] = await conexion.query(sql,
            [nombre, apellidos, correo, telefono, usuario, rol, id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Cliente no encontrado"
            });
        }

        return res.status(200).json({
            mensaje: "Cliente actualizado correctamente"
        });
    } catch (error) {
        console.error(error);
        
        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};

// DELETE: Eliminar un cliente
export const deleteCliente = async (req, res) => {
    try {
        const { id } = req.params;
        const sql = `
            DELETE FROM clientes
            WHERE id_cliente = ?
        `;
        const [resultado] = await conexion.query(sql, [id]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Cliente no encontrado"
            });
        }

        return res.status(200).json({
            mensaje: "Cliente eliminado correctamente"
        });

    } catch (error) {
        console.error(error);
        
        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};

// GET: Buscar cliente por correo
export const getClienteByCorreo = async (req, res) => {
    try {
        const { correo } = req.params;
        const sql = "SELECT * FROM clientes WHERE correo = ?";

        const [resultado] = await conexion.query(sql, [correo]);

        if (resultado.length === 0) {
            return res.status(404).json({
                encontrado: false,
                mensaje: "Cliente no encontrado con ese correo"
            });
        }

        return res.status(200).json({
            encontrado: true,
            cliente: resultado[0]
        });
    } catch (error) {
        console.error(error);
        
        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};

// PATCH: Cambiar estado del cliente
export const cambiarEstadoCliente = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado_cliente } = req.body;

        if (!["Activo", "Inactivo"].includes(estado_cliente)) {
            return res.status(400).json({
                mensaje: "Estado no válido"
            });
        }

        const [resultado] = await conexion.query(
            `UPDATE clientes
             SET estado_cliente = ?
             WHERE id_cliente = ?`,
            [estado_cliente, id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Cliente no encontrado"
            });
        }

        return res.status(200).json({
            mensaje: `Cliente ${estado_cliente.toLowerCase()} correctamente`
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};