import conexion from "../config/database.js";
import { saveImage } from "../utils/imageStorage.js";

// GET: Ver todos los cócteles
export const getCocteles = async (req, res) => {
    try {
        const idPaquete = Number(req.query.id_paquete);
        const limiteSolicitado = Number(req.query.limite);
        const filtros = [];
        const parametros = [];

        if (Number.isInteger(idPaquete) && idPaquete > 0) {
            filtros.push("cp.id_paquete = ?");
            parametros.push(idPaquete);
        }

        const sql = `
            SELECT 
                c.id_coctel AS id,
                c.nombre_coctel AS nombre,
                c.descripcion,
                c.ingredientes,
                c.categoria,
                c.imagen,
                c.disponibilidad AS estado,
                c.sabores,
                GROUP_CONCAT(cp.id_paquete) AS paquetes_ids
            FROM cocteles c
            LEFT JOIN cocteles_paquetes cp 
                ON c.id_coctel = cp.id_coctel
            ${filtros.length ? `WHERE ${filtros.join(" AND ")}` : ""}
            GROUP BY c.id_coctel
            ORDER BY c.id_coctel DESC
            ${Number.isInteger(limiteSolicitado) && limiteSolicitado > 0 ? "LIMIT ?" : ""}
        `;

        if (Number.isInteger(limiteSolicitado) && limiteSolicitado > 0) {
            parametros.push(Math.min(limiteSolicitado, 9));
        }

        const [resultado] = await conexion.query(sql, parametros);

        const cocteles = resultado.map(c => ({
            ...c,
            paquetes_ids: c.paquetes_ids
                ? c.paquetes_ids.split(",").map(Number)
                : []
        }));

        return res.status(200).json(cocteles);
    } catch (error) {
        console.error("Error al crear coctel:", error);

        return res.status(500).json({
            mensaje: error.message || "Error interno del sistema"
        });
    }
};

// GET ID: Obtener cóctel por ID
export const getCoctelesById = async (req, res) => {
    try {
        const { id } = req.params;

        const sql = `
            SELECT 
                c.id_coctel AS id,
                c.nombre_coctel AS nombre,
                c.descripcion,
                c.ingredientes,
                c.categoria,
                c.imagen,
                c.disponibilidad AS estado,
                c.sabores,
                GROUP_CONCAT(cp.id_paquete) AS paquetes_ids
            FROM cocteles c
            LEFT JOIN cocteles_paquetes cp
            ON c.id_coctel = cp.id_coctel
            WHERE c.id_coctel = ?
            GROUP BY c.id_coctel
        `;

        const [resultado] = await conexion.query(sql, [id]);

        if (resultado.length === 0) {
            return res.status(404).json({
                mensaje: "Coctel no encontrado"
            });
        }

        const coctel = {
            ...resultado[0],
            paquetes_ids: resultado[0].paquetes_ids
                ? resultado[0].paquetes_ids.split(",").map(Number)
                : []
        };

        return res.status(200).json(coctel);
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno del sistema"
        });
    }
};

// POST: Crear cóctel
export const createCocteles = async (req, res) => {
    try {
        const {
            nombre,
            descripcion,
            ingredientes,
            categoria,
            estado,
            sabores
        } = req.body;

        let { paquetes_ids } = req.body;
        if (typeof paquetes_ids === "string") {
            try {
                paquetes_ids = JSON.parse(paquetes_ids);
            } catch (e) {
                paquetes_ids = [];
            }
        }

        const imagen = req.file
            ? await saveImage(req.file, "cocteles")
            : "";

        // La base de datos usa TINYINT (1/0), mientras que el formulario usa "Activo" / "Inactivo"
        const disponibilidad = estado === "Activo" || estado === "1" || estado === 1 || estado === true ? 1 : 0;

        const sql = `
            INSERT INTO cocteles
            (nombre_coctel, descripcion, ingredientes, categoria, imagen, disponibilidad, sabores)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

        const [resultado] = await conexion.query(sql, [
            nombre,
            descripcion || "",
            ingredientes || "",
            categoria || "General",
            imagen || "",
            disponibilidad,
            sabores || ""
        ]);

        const idCoctel = resultado.insertId;

        if (Array.isArray(paquetes_ids) && paquetes_ids.length > 0) {
            for (const idPaquete of paquetes_ids) {
                await conexion.query(
                    "INSERT INTO cocteles_paquetes (id_coctel, id_paquete) VALUES (?, ?)",
                    [idCoctel, idPaquete]
                );
            }
        }

        return res.status(201).json({
            mensaje: "Coctel creado correctamente",
            id: idCoctel
        });
    } catch (error) {
        console.error("Error al crear coctel:", error);

        return res.status(500).json({
            mensaje: error.message || "No se pudo crear el cóctel."
        });
    }
};

// PUT ID: Actualizar cóctel por ID
export const updateCocteles = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            nombre,
            descripcion,
            ingredientes,
            categoria,
            estado,
            sabores
        } = req.body;

        let { paquetes_ids } = req.body;
        if (typeof paquetes_ids === "string") {
            try {
                paquetes_ids = JSON.parse(paquetes_ids);
            } catch (e) {
                paquetes_ids = [];
            }
        }

        // Si no se sube un archivo nuevo, conservar la imagen que ya existe.
        // Nunca aceptar URLs blob/data del navegador como imágenes persistentes.
        const [existingRows] = await conexion.query(
            "SELECT imagen FROM cocteles WHERE id_coctel = ?",
            [id]
        );

        if (existingRows.length === 0) {
            return res.status(404).json({
                mensaje: "Coctel no encontrado"
            });
        }

        const imagen = req.file
            ? await saveImage(req.file, "cocteles")
            : existingRows[0].imagen || "";

        // Evita enviar el texto "Activo" a la columna TINYINT de MySQL
        const disponibilidad = estado === "Activo" || estado === "1" || estado === 1 || estado === true ? 1 : 0;

        const sql = `
            UPDATE cocteles
            SET
                nombre_coctel = ?,
                descripcion = ?,
                ingredientes = ?,
                categoria = ?,
                imagen = ?,
                disponibilidad = ?,
                sabores = ?
            WHERE id_coctel = ?
        `;

        const [resultado] = await conexion.query(sql, [
            nombre,
            descripcion,
            ingredientes,
            categoria,
            imagen,
            disponibilidad,
            sabores || "",
            id
        ]);

        await conexion.query(
            "DELETE FROM cocteles_paquetes WHERE id_coctel = ?",
            [id]
        );

        if (Array.isArray(paquetes_ids) && paquetes_ids.length > 0) {
            const valores = paquetes_ids.map(idPaquete => [
                id,
                idPaquete
            ]);

            await conexion.query(
                `INSERT INTO cocteles_paquetes (id_coctel, id_paquete) VALUES ?`,
                [valores]
            );
        }

        return res.status(200).json({
            mensaje: "Coctel actualizado correctamente"
        });
    } catch (error) {
        console.error("Error al actualizar coctel:", error);

        return res.status(500).json({
            mensaje: error.message || "No se pudo actualizar el coctel. Verifica los paquetes seleccionados e intenta nuevamente."
        });
    }
};

// DELETE ID: Eliminar cóctel por ID
export const deleteCocteles = async (req, res) => {
    try {
        const { id } = req.params;

        await conexion.query(
            "DELETE FROM cocteles_paquetes WHERE id_coctel = ?",
            [id]
        );

        const sql = `DELETE FROM cocteles WHERE id_coctel = ?`;
        const [resultado] = await conexion.query(sql, [id]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "Coctel no encontrado"
            });
        }

        return res.status(200).json({
            mensaje: "Coctel eliminado correctamente"
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno del sistema"
        });
    }
};
