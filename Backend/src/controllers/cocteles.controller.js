import conexion from "../config/database.js";

// GET: Ver todos los cocteles (Mapeado de campos para React)
export const getCocteles = async (req, res) => {
    try {
        const sql = `
      SELECT 
        id_coctel AS id,
        nombre_coctel AS nombre,
        descripcion,
        ingredientes,
        categoria,
        imagen,
        disponibilidad AS estado
      FROM cocteles
    `;
        const [resultado] = await conexion.query(sql);
        return res.status(200).json(resultado);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ mensaje: "Error interno del sistema" });
    }
};

// GET ID: Obtener cóctel por ID
export const getCoctelesById = async (req, res) => {
    try {
        const { id } = req.params;
        // CORREGIDO: Se agregó '= ?' que faltaba
        const sql = `
      SELECT 
        id_coctel AS id,
        nombre_coctel AS nombre,
        descripcion,
        ingredientes,
        categoria,
        imagen,
        disponibilidad AS estado
      FROM cocteles 
      WHERE id_coctel = ?
    `;
        const [resultado] = await conexion.query(sql, [id]);

        if (resultado.length === 0) {
            return res.status(404).json({ mensaje: "Coctel no encontrado" });
        }

        return res.status(200).json(resultado[0]);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ mensaje: "Error interno del sistema" });
    }
};

// POST: Crear coctel
export const createCocteles = async (req, res) => {
    try {
        // Extraer propiedades directamente como las envía React
        const { nombre, descripcion, ingredientes, categoria, imagen, estado } = req.body;

        const sql = `
      INSERT INTO cocteles
      (nombre_coctel, descripcion, ingredientes, categoria, imagen, disponibilidad)
      VALUES (?, ?, ?, ?, ?, ?)`;

        const [resultado] = await conexion.query(sql, [
            nombre,
            descripcion || "",
            ingredientes || "",
            categoria || "General",
            imagen || "",
            estado || "Activo"
        ]);

        return res.status(201).json({
            mensaje: "Coctel creado correctamente",
            id: resultado.insertId
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ mensaje: "Error interno del sistema" });
    }
};

// PUT ID: Actualizar coctel por ID
export const updateCocteles = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, descripcion, ingredientes, categoria, imagen, estado } = req.body;

        const sql = `
      UPDATE cocteles
      SET 
        nombre_coctel = ?,
        descripcion = ?,
        ingredientes = ?,
        categoria = ?,
        imagen = ?,
        disponibilidad = ?
      WHERE id_coctel = ?
    `;

        const [resultado] = await conexion.query(sql, [
            nombre,
            descripcion,
            ingredientes,
            categoria,
            imagen,
            estado,
            id
        ]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: "Coctel no encontrado" });
        }

        return res.status(200).json({ mensaje: "Coctel actualizado correctamente" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ mensaje: "Error interno del sistema" });
    }
};

// DELETE ID: Eliminar coctel por ID
export const deleteCocteles = async (req, res) => {
    try {
        const { id } = req.params;
        const sql = `DELETE FROM cocteles WHERE id_coctel = ?`;
        const [resultado] = await conexion.query(sql, [id]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: "Coctel no encontrado" });
        }

        return res.status(200).json({ mensaje: "Coctel eliminado correctamente" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ mensaje: "Error interno del sistema" });
    }
};