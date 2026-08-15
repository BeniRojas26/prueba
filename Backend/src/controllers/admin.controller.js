import pool from "../config/database.js";
import bcrypt from "bcrypt";

/**
 * Obtener todos los administradores
 */
export const obtenerAdmins = async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT id_admin, nombre, correo, usuario, rol FROM administradores"
        );
        return res.status(200).json(rows);
    } catch (error) {
        return res.status(500).json({ 
            message: "Error al obtener administradores", 
            error: error.message 
        });
    }
};

/**
 * Crear un nuevo administrador
 */
export const crearAdmin = async (req, res) => {
    try {
        const { nombre, correo, usuario, contrasena, rol } = req.body;
        
        // Encriptar contraseña por seguridad
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(contrasena, salt);

        const query = `
            INSERT INTO administradores (nombre, correo, usuario, contraseña, rol) 
            VALUES (?, ?, ?, ?, ?)
        `;
        const [result] = await pool.query(query, [
            nombre, 
            correo, 
            usuario, 
            passwordHash, 
            rol || 'admin'
        ]);

        return res.status(201).json({ 
            message: "Administrador creado con éxito", 
            id: result.insertId 
        });

    } catch (error) {
        // Manejo de duplicados en MySQL
        if (error.code === 'ER_DUP_ENTRY') {
            let duplicateField = 'usuario o correo';
            if (error.sqlMessage?.includes('usuario')) duplicateField = 'usuario';
            if (error.sqlMessage?.includes('correo')) duplicateField = 'correo';
            
            return res.status(409).json({
                message: `Ya existe un administrador con ese ${duplicateField}.`,
            });
        }
        
        return res.status(500).json({ 
            message: "Error al crear administrador", 
            error: error.message 
        });
    }
};

/**
 * Actualizar administrador
 */
export const actualizarAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, correo, usuario, rol } = req.body;

        const query = `
            UPDATE administradores 
            SET nombre = ?, correo = ?, usuario = ?, rol = ? 
            WHERE id_admin = ?
        `;
        const [result] = await pool.query(query, [nombre, correo, usuario, rol, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Administrador no encontrado" });
        }

        return res.status(200).json({ message: "Administrador actualizado correctamente" });
    } catch (error) {
        return res.status(500).json({ 
            message: "Error al actualizar administrador", 
            error: error.message 
        });
    }
};

/**
 * Eliminar administrador
 */
export const eliminarAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query("DELETE FROM administradores WHERE id_admin = ?", [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Administrador no encontrado" });
        }

        return res.status(200).json({ message: "Administrador eliminado correctamente" });
    } catch (error) {
        return res.status(500).json({ 
            message: "Error al eliminar administrador", 
            error: error.message 
        });
    }
};