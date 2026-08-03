import conexion from "../config/database.js";
import bcrypt from "bcrypt";


//GET
export const getClientes = async (req, res) => {
    try {
        const sql = "SELECT * FROM clientes";

        const [resultado] = await conexion.query(sql);

        return res.status(200).json(resultado);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};

//Get id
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
        res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    };
};

//POST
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

//PUT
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
            [nombre, apellidos, correo, telefono, usuario, rol, id])

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Cliente no encontrado"
            })
        }

        return res.status(200).json({
            mensaje: "Cliente actualizado correctamente"
        })
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error interno en el servidor"
        })

    };
};


//DELETE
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
        })

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error interno en el servidor"
        })

    }
};


// GET por Correo (Útil para verificar si ya existe antes de cotizar o aprobar)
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