import conexion from "../config/conexion.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const login = async (req, res) => {
    try{
        const {usuario, contraseña} = req.body;
        const sql = "SELECT * FROM clientes WHERE usuario = ?";
        const [resultado] = await conexion.query(sql, [usuario]);

        if (resultado.length === 0){
            return res.status(404).json({
                mensaje: "Ussuario no encontrado"
            })
        }

        const token = jwt.sign(
            {
                id: cliente.is_cliente,
                usuario: cliente.usuario
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "8h"
            }
        );

        return res.status(200).json({
            mensaje: "Inicio de sesion correctamente",
            token,
            usuario: {
                id: cliente.id_cliente,
                nombre: cliente.nombre,
                usuario: cliente.usuario
            }
        });
    }catch (error){
        console.error(error);

        res.status(500).json({
            mensaje: "Error interno en el servidor"
        })
    }
}