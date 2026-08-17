import conexion from "../config/database.js";

const tarifaEsValida = (tarifa) =>
    Number.isInteger(Number(tarifa?.id_modalidad)) &&
    Number.isInteger(Number(tarifa?.horas)) &&
    Number.isFinite(Number(tarifa?.precio));

const guardarTarifas = async (idPaquete, tarifas) => {
    for (const tarifa of tarifas) {
        const idModalidad = Number(tarifa.id_modalidad);
        const horas = Number(tarifa.horas);
        const precio = Number(tarifa.precio);

        // No depende de ON DUPLICATE KEY UPDATE: instalaciones antiguas
        // pueden no tener la llave única compuesta.
        const [actualizacion] = await conexion.query(
            `UPDATE tarifas_paquetes
             SET precio = ?
             WHERE id_paquete = ? AND id_modalidad = ? AND horas = ?`,
            [precio, idPaquete, idModalidad, horas]
        );

        if (actualizacion.affectedRows === 0) {
            await conexion.query(
                `INSERT INTO tarifas_paquetes (id_paquete, id_modalidad, horas, precio)
                 VALUES (?, ?, ?, ?)`,
                [idPaquete, idModalidad, horas, precio]
            );
        }
    }
};

const validarEntrada = (idPaquete, tarifas, res) => {
    if (!Number.isInteger(idPaquete) || idPaquete <= 0) {
        res.status(400).json({ mensaje: "El id del paquete no es válido" });
        return false;
    }
    if (!Array.isArray(tarifas) || tarifas.length === 0 || tarifas.some((tarifa) => !tarifaEsValida(tarifa))) {
        res.status(400).json({ mensaje: "Cada tarifa debe incluir modalidad, horas y un precio numérico válido." });
        return false;
    }
    return true;
};

export const crearTarifas = async (req, res) => {
    const idPaquete = Number(req.params.id_paquete);
    const tarifas = req.body;
    if (!validarEntrada(idPaquete, tarifas, res)) return;

    try {
        await conexion.query("START TRANSACTION");
        await guardarTarifas(idPaquete, tarifas);
        await conexion.query("COMMIT");
        return res.status(201).json({ mensaje: "Tarifas creadas correctamente" });
    } catch (error) {
        await conexion.query("ROLLBACK").catch(() => {});
        console.error("Error al crear tarifas:", error);
        return res.status(500).json({ mensaje: "No se pudieron crear las tarifas.", detalle: error.message });
    }
};

export const actualizarTarifas = async (req, res) => {
    const idPaquete = Number(req.params.id_paquete);
    const tarifas = req.body;
    if (!validarEntrada(idPaquete, tarifas, res)) return;

    try {
        await conexion.query("START TRANSACTION");
        await guardarTarifas(idPaquete, tarifas);
        await conexion.query("COMMIT");
        return res.status(200).json({ mensaje: "Tarifas actualizadas correctamente" });
    } catch (error) {
        await conexion.query("ROLLBACK").catch(() => {});
        console.error("Error al actualizar tarifas:", error);
        return res.status(500).json({ mensaje: "No se pudieron actualizar las tarifas.", detalle: error.message });
    }
};

export const getTarifasPorPaquete = async (req, res) => {
    const idPaquete = Number(req.params.id_paquete);
    if (!Number.isInteger(idPaquete) || idPaquete <= 0) {
        return res.status(400).json({ mensaje: "El id del paquete no es válido" });
    }

    try {
        const [resultado] = await conexion.query(
            `SELECT * FROM tarifas_paquetes
             WHERE id_paquete = ?
             ORDER BY id_modalidad ASC, horas ASC`,
            [idPaquete]
        );
        return res.status(200).json(resultado);
    } catch (error) {
        console.error("Error al obtener tarifas:", error);
        return res.status(500).json({ mensaje: "No se pudieron obtener las tarifas." });
    }
};
