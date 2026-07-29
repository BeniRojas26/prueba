import db from "../config/database.js";


// Obtener paquetes disponibles
export const obtenerPaquetes = async (req, res) => {

    const sql = `
        SELECT
            id_paquete,
            nombre_paquete,
            descripcion,
            precio_base,
            cantidad_bebidas,
            horas_incluidas,
            precio_hora_extra
        FROM paquetes
    `;

    try {
        const [resultado] = await db.query(sql);
        res.json(resultado);
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al obtener paquetes",
            error: error.message
        });
    }
};


// Obtener ciudades disponibles
export const obtenerCiudades = async (req, res) => {

    const sql = `
        SELECT
            id_ciudad,
            nombre,
            costo_transporte
        FROM ciudades
        WHERE disponible = 1
    `;

    try {
        const [resultado] = await db.query(sql);
        res.json(resultado);
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al obtener ciudades",
            error: error.message
        });
    }
};


// Obtener modalidades disponibles
export const obtenerModalidades = async (req, res) => {

    const sql = `
        SELECT
            id_modalidad,
            nombre,
            descripcion,
            precio_extra,
            imagen
        FROM modalidades
        WHERE disponibilidad = 1
    `;

    try {
        const [resultado] = await db.query(sql);
        res.json(resultado);
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al obtener modalidades",
            error: error.message
        });
    }
};


// Obtener mobiliario disponible
export const obtenerMobiliario = async (req, res) => {

    const sql = `
        SELECT
            id_mobiliario,
            nombre,
            descripcion,
            precio_extra,
            imagen,
            capacidad_personas
        FROM mobiliario
        WHERE disponibilidad != 'No disponible'
    `;

    try {
        const [resultado] = await db.query(sql);
        res.json(resultado);
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al obtener mobiliario",
            error: error.message
        });
    }
};