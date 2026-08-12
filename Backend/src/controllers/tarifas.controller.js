import conexion from "../config/database.js";

// Crear tarifas de un paquete
export const crearTarifas = async (req, res) => {
    try {
        const tarifas = req.body;

        if (!Array.isArray(tarifas)) {
            return res.status(400).json({
                mensaje: "El formato de tarifas no es válido"
            });
        }

        for (const tarifa of tarifas) {
            // Validar que cada tarifa tenga los campos requeridos
            if (
                !tarifa.id_modalidad ||
                tarifa.horas === undefined ||
                tarifa.precio === undefined
            ) {
                return res.status(400).json({
                    mensaje: "Cada tarifa requiere id_modalidad, horas y precio."
                });
            }

            const sql = `
                INSERT INTO tarifas_paquetes
                (id_paquete, id_modalidad, horas, precio)
                VALUES (?, ?, ?, ?)
            `;

            await conexion.query(sql, [
                tarifa.id_paquete,
                tarifa.id_modalidad,
                tarifa.horas,
                tarifa.precio
            ]);
        }

        return res.status(201).json({
            mensaje: "Tarifas creadas correctamente"
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensaje: "Error al crear tarifas"
        });
    }
};

// Obtener tarifas por paquete
export const getTarifasPorPaquete = async (req, res) => {
    try {
        const { id_paquete } = req.params;

        const sql = `
            SELECT *
            FROM tarifas_paquetes
            WHERE id_paquete = ?
            ORDER BY horas ASC
        `;

        const [resultado] = await conexion.query(sql, [id_paquete]);

        return res.status(200).json(resultado);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensaje: "Error al obtener tarifas"
        });
    }
};

// Actualizar o crear tarifas de un paquete
export const actualizarTarifas = async (req, res) => {
    try {
        const { id_paquete } = req.params;
        const tarifas = req.body;

        if (!Array.isArray(tarifas)) {
            return res.status(400).json({
                mensaje: "El formato de tarifas no es válido"
            });
        }

        for (const tarifa of tarifas) {
            // Validar que cada tarifa tenga los campos requeridos
            if (
                !tarifa.id_modalidad ||
                tarifa.horas === undefined ||
                tarifa.precio === undefined
            ) {
                return res.status(400).json({
                    mensaje: "Cada tarifa requiere id_modalidad, horas y precio."
                });
            }

            const sql = `
                INSERT INTO tarifas_paquetes
                (id_paquete, id_modalidad, horas, precio)
                VALUES (?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                  precio = VALUES(precio)
            `;

            await conexion.query(sql, [
                id_paquete,
                tarifa.id_modalidad,
                tarifa.horas,
                tarifa.precio
            ]);
        }

        return res.status(200).json({
            mensaje: "Tarifas actualizadas correctamente"
        });

    } catch (error) {
        console.error("Error al actualizar tarifas:", error);
        return res.status(500).json({
            mensaje: "Error al actualizar tarifas",
            error: error.message
        });
    }
};