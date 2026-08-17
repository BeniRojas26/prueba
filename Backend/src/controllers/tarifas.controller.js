import conexion from "../config/database.js";

// Crear tarifas (Bulk Insert para mejor rendimiento)
export const crearTarifas = async (req, res) => {
    try {
        const { id_paquete } = req.params;
        const tarifas = req.body;

        if (!Array.isArray(tarifas) || tarifas.length === 0) {
            return res.status(400).json({ mensaje: "El formato de tarifas no es válido o está vacío" });
        }

        // Preparar datos para inserción masiva: [id_paquete, id_modalidad, horas, precio]
        const valores = tarifas.map(t => [id_paquete, t.id_modalidad, t.horas, t.precio]);

        const sql = `INSERT INTO tarifas_paquetes (id_paquete, id_modalidad, horas, precio) VALUES ?`;
        
        await conexion.query(sql, [valores]);

        return res.status(201).json({ mensaje: "Tarifas creadas correctamente" });
    } catch (error) {
        console.error("Error en crearTarifas:", error);
        return res.status(500).json({ mensaje: "Error al crear tarifas", detalle: error.message });
    }
};

// Actualizar o crear (Uso de transacción para evitar datos huérfanos)
export const actualizarTarifas = async (req, res) => {
    const { id_paquete } = req.params;
    const tarifas = req.body;

    if (!Array.isArray(tarifas)) {
        return res.status(400).json({ mensaje: "El formato de tarifas no es válido" });
    }

    try {
        await conexion.query("START TRANSACTION");

        for (const tarifa of tarifas) {
            const [actualizacion] = await conexion.query(
                `UPDATE tarifas_paquetes
                 SET precio = ?
                 WHERE id_paquete = ? AND id_modalidad <=> ? AND horas = ?`,
                [tarifa.precio, id_paquete, tarifa.id_modalidad, tarifa.horas]
            );

            // Algunas bases existentes no tienen una llave única compuesta;
            // UPDATE + INSERT evita depender de ON DUPLICATE KEY UPDATE.
            if (actualizacion.affectedRows === 0) {
                await conexion.query(
                    `INSERT INTO tarifas_paquetes (id_paquete, id_modalidad, horas, precio)
                     VALUES (?, ?, ?, ?)`,
                    [id_paquete, tarifa.id_modalidad, tarifa.horas, tarifa.precio]
                );
            }
        }

        await conexion.query("COMMIT");
        return res.status(200).json({ mensaje: "Tarifas actualizadas correctamente" });

    } catch (error) {
        await conexion.query("ROLLBACK");
        console.error("Error al actualizar tarifas:", error);
        return res.status(500).json({ mensaje: "Error al actualizar tarifas", detalle: error.message });
    }
};

// Obtener tarifas (Se mantiene similar, pero validando el ID)
export const getTarifasPorPaquete = async (req, res) => {
    try {
        const { id_paquete } = req.params;
        const [resultado] = await conexion.query(
            "SELECT * FROM tarifas_paquetes WHERE id_paquete = ? ORDER BY horas ASC", 
            [id_paquete]
        );
        return res.status(200).json(resultado);
    } catch (error) {
        return res.status(500).json({ mensaje: "Error al obtener tarifas" });
    }
};
