import conexion from "../config/database.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const login = async (req, res) => {
    try{
        console.log(req.body)
        const {usuario, contraseña} = req.body;

        //valida los campos requeridos
        if(!usuario || !contraseña){
            return res.status(400).json({
                mensaje: "Usuario y contraseña son requeridos"
            })
        }

        //Busca los usuarios en la base de datos
        const sql = "SELECT * FROM clientes WHERE usuario = ?";
        const [resultado] = await conexion.query(sql, [usuario]);

        if (resultado.length === 0){
            return res.status(401).json({
                mensaje: "Usuario no encontrado"
            })
        }

        //obtiene el usuario encontrado
        const cliente = resultado[0];

        //Compara la contraseña
        const coincide = await bcrypt.compare(
            contraseña,
            cliente.contraseña
        );

        if (!coincide){
            return res.status(401).json({
                mensaje: "contraseña incorrecta"
            });
        };

        //generar tokens
        const token = jwt.sign(
            {
                id: cliente.id_cliente,
                usuario: cliente.usuario,
                rol: cliente.rol
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "8h"
            }
        );

        //respuesta
        return res.status(200).json({
            mensaje: "Inicio de sesion correctamente",
            token,
            usuario: {
                id: cliente.id_cliente,
                nombre: cliente.nombre,
                usuario: cliente.usuario,
                rol: cliente.rol
            }
        });
    }catch (error){
        console.error(error);

        res.status(500).json({
            mensaje: "Error interno en el servidor"
        })
    }
}