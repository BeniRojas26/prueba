import conexion from "../config/database.js";
import multer from "multer";
import path from "path";

// Configuración de Multer para guardar imágenes en la carpeta /uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

export const upload = multer({ storage });

// ==========================================================
// 1. GET - Obtener todos los paquetes activos
// ==========================================================
export const getPaquetes = async (req, res) => {
    try {
        const [resultado] = await conexion.query(
            `SELECT * 
             FROM paquetes 
             WHERE estado = 'Activo'
             ORDER BY id_paquete ASC`
        );

        return res.status(200).json(resultado);

    } catch (error) {
        console.error("Error en getPaquetes:", error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};


// ==========================================================
// 2. GET - Obtener paquete por ID
// ==========================================================
export const getPaqueteById = async (req, res) => {
    try {
        const { id } = req.params;

        const [resultado] = await conexion.query(
            "SELECT * FROM paquetes WHERE id_paquete = ?",
            [id]
        );

        if (resultado.length === 0) {
            return res.status(404).json({
                mensaje: "Paquete no encontrado"
            });
        }

        return res.status(200).json(resultado[0]);

    } catch (error) {
        console.error("Error en getPaqueteById:", error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};


// ==========================================================
// 3. POST - Crear nuevo paquete y tarifas automáticas
// ==========================================================
export const createPaquete = async (req, res) => {
    try {
        const {
            nombre_paquete,
            descripcion,
            color,
            precio_bienvenida,
            precio_4_horas,
            precio_6_horas,
            precio_hora_extra,
            popular,
            estado
        } = req.body;

        const imagen = req.file ? `/uploads/${req.file.filename}` : null;

        const precioBienvenida = Number(precio_bienvenida) || 0;
        const precio4 = Number(precio_4_horas) || 0;
        const precio6 = Number(precio_6_horas) || 0;
        const precioExtra = Number(precio_hora_extra) || 0;

        // Crear paquete
        const [resultado] = await conexion.query(
            `
            INSERT INTO paquetes
            (
                nombre_paquete,
                descripcion,
                precio_bienvenida,
                precio_4_horas,
                precio_6_horas,
                precio_hora_extra,
                imagen,
                color,
                popular,
                estado
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `,
            [
                nombre_paquete || "Básico",
                descripcion || "",
                color || "#ffffff",
                precioBienvenida,
                precio4,
                precio6,
                precioExtra,
                imagen,
                popular !== undefined ? Number(popular) : 0,
                estado || "Activo"
            ]
        );

        const id_paquete = resultado.insertId;

        // Crear tarifas automáticas 1 - 10 horas
        const tarifas = [];

        for (let hora = 1; hora <= 10; hora++) {
            let precio = 0;

            if (hora === 4) {
                precio = precio4;
            }

            if (hora === 6) {
                precio = precio6;
            }

            tarifas.push([
                id_paquete,
                hora,
                precio
            ]);
        }

        await conexion.query(
            `
            INSERT INTO tarifas_paquetes
            (
                id_paquete,
                horas,
                precio
            )
            VALUES ?
            `,
            [tarifas]
        );

        return res.status(201).json({
            mensaje: "Paquete creado correctamente",
            id: id_paquete
        });

    } catch (error) {
        console.error("Error al crear paquete:", error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};


// ==========================================================
// 4. PUT - Actualizar paquete
// ==========================================================
export const updatePaquete = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            nombre_paquete,
            descripcion,
            color,
            precio_bienvenida,
            precio_4_horas,
            precio_6_horas,
            precio_hora_extra,
            popular,
            estado
        } = req.body;

        let queryParams = [
            nombre_paquete || "Básico",
            descripcion || "",
            color || "#ccebc5",
            precio_bienvenida !== "" && precio_bienvenida !== undefined ? Number(precio_bienvenida) : 0,
            precio_4_horas !== "" && precio_4_horas !== undefined ? Number(precio_4_horas) : 0,
            precio_6_horas !== "" && precio_6_horas !== undefined ? Number(precio_6_horas) : 0,
            precio_hora_extra !== "" && precio_hora_extra !== undefined ? Number(precio_hora_extra) : 0,
            popular !== undefined ? Number(popular) : 0,
            estado || "Activo"
        ];

        let imagenSql = "";
        if (req.file) {
            imagenSql = ", imagen = ?";
            queryParams.push(`/uploads/${req.file.filename}`);
        }

        queryParams.push(id);

        const [resultado] = await conexion.query(
            `UPDATE paquetes
             SET
                 nombre_paquete = ?,
                 descripcion = ?,
                 color = ?,
                 precio_bienvenida = ?,
                 precio_4_horas = ?,
                 precio_6_horas = ?,
                 precio_hora_extra = ?,
                 popular = ?,
                 estado = ?
                 ${imagenSql}
             WHERE id_paquete = ?`,
            queryParams
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Paquete no encontrado"
            });
        }

        return res.status(200).json({
            mensaje: "Paquete actualizado correctamente"
        });

    } catch (error) {
        console.error("Error al actualizar paquete:", error);

        return res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};


// ==========================================================
// 5. DELETE - Desactivar paquete (Soft Delete)
// ==========================================================
export const deletePaquete = async (req, res) => {
    try {
        const { id } = req.params;

        const [resultado] = await conexion.query(
            "UPDATE paquetes SET estado = 'Inactivo' WHERE id_paquete = ?",
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Paquete no encontrado"
            });
        }

        return res.status(200).json({
            mensaje: "Paquete desactivado correctamente"
        });

    } catch (error) {
        console.error("Error al desactivar paquete:", error);

        return res.status(500).json({
            mensaje: error.message
        });
    }
};