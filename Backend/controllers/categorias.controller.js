import conexion from "../config/database.js";

// GET: Ver categorías
export const getCategorias = async (req, res) => {
    try {
        const sql = "SELECT * FROM categorias";
        const [resultado] = await conexion.query(sql);
        return res.status(200).json(resultado);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ mensaje: "Error interno del sistema" });
    }
};

// POST: Crear categoría
export const createCategorias = async (req, res) => {
    try {
        const { nombre, estado } = req.body;
        const sql = "INSERT INTO categorias (nombre, estado) VALUES (?, ?)";
        const [resultado] = await conexion.query(sql, [nombre, estado || "Activo"]);

        return res.status(201).json({
            mensaje: "Categoría creada correctamente",
            id: resultado.insertId
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ mensaje: "Error interno del sistema" });
    }
};