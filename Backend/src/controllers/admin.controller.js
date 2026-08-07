import pool from "../config/database.js"; 
import bcrypt from "bcrypt"; 

// 1. Obtener todos los administradores
export const obtenerAdmins = async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT id_admin, nombre, correo, usuario, rol FROM administradores");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: "Error al obtener administradores", error });
    }
};

// 2. Crear un nuevo administrador
export const crearAdmin = async (req, res) => {
    try {
        const { nombre, correo, usuario, contrasena, rol } = req.body;
        
        // Encriptar contraseña por seguridad
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(contrasena, salt);

        const query = "INSERT INTO administradores (`nombre`, `correo`, `usuario`, `contraseña`, `rol`) VALUES (?, ?, ?, ?, ?)";
        const [result] = await pool.query(query, [nombre, correo, usuario, passwordHash, rol || 'admin']);

        res.status(201).json({ message: "Administrador creado con éxito", id: result.insertId });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            let duplicateField = 'usuario o correo';
            if (error.sqlMessage?.includes('usuario')) duplicateField = 'usuario';
            if (error.sqlMessage?.includes('correo')) duplicateField = 'correo';
            return res.status(409).json({
                message: `Ya existe un administrador con ese ${duplicateField}.`,
                error,
            });
        }
        res.status(500).json({ message: "Error al crear administrador", error });
    }
};

// 3. Actualizar administrador
export const actualizarAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, correo, usuario, rol } = req.body;

        const query = "UPDATE administradores SET nombre = ?, correo = ?, usuario = ?, rol = ? WHERE id_admin = ?";
        await pool.query(query, [nombre, correo, usuario, rol, id]);

        res.json({ message: "Administrador actualizado correctamente" });
    } catch (error) {
        res.status(500).json({ message: "Error al actualizar administrador", error });
    }
};

// 4. Eliminar administrador
export const eliminarAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query("DELETE FROM administradores WHERE id_admin = ?", [id]);
        res.json({ message: "Administrador eliminado correctamente" });
    } catch (error) {
        res.status(500).json({ message: "Error al eliminar administrador", error });
    }
};