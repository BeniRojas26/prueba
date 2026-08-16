import db from "../../config/database.js";
import path from "path";
import fs from "fs";

// ==========================================
// OBTENER HERO BANNER
// GET /api/landing/hero
// ==========================================

export const getHeroBanner = async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM landing_heroes WHERE id = 1"
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "No existe configuración del banner"
            });
        }

        const hero = rows[0];

        // Parseamos los campos JSON si la base de datos los devuelve como texto
        const responseData = {
            ...hero,
            highlights: typeof hero.highlights === "string" ? JSON.parse(hero.highlights || "[]") : (hero.highlights || []),
            stats: typeof hero.stats === "string" ? JSON.parse(hero.stats || "[]") : (hero.stats || [])
        };

        res.status(200).json(responseData);

    } catch (error) {
        console.error("Error obteniendo hero:", error);

        res.status(500).json({
            message: "Error del servidor",
            error: error.message
        });
    }
};

// ==========================================
// ACTUALIZAR HERO BANNER
// PUT /api/landing/hero
// ==========================================

export const updateHeroBanner = async (req, res) => {
    // 1. Extraemos TODOS los campos necesarios de req.body
    const {
        tagline,
        title,
        subtitle,
        button_text,
        button_text_2,
        button_link,
        highlights,
        stats
    } = req.body;

    try {
        const [current] = await db.query(
            "SELECT * FROM landing_heroes WHERE id = 1"
        );

        if (current.length === 0) {
            return res.status(404).json({ message: "No existe configuración del banner" });
        }

        const heroActual = current[0];

        // Determinamos la URL de la imagen de forma segura
        let bg_image_url = heroActual.bg_image_url;

        if (req.file) {
            bg_image_url = `https://barfest-backend-production.up.railway.app/uploads/${req.file.filename}`;
        } else if (req.body.bg_image_url) {
            bg_image_url = req.body.bg_image_url;
        }

        // 2. Procesamos highlights y stats (si vienen como string JSON desde FormData, los parseamos si es necesario)
        let highlightsParsed = heroActual.highlights;
        if (highlights) {
            highlightsParsed = typeof highlights === "string" ? highlights : JSON.stringify(highlights);
        }

        let statsParsed = heroActual.stats;
        if (stats) {
            statsParsed = typeof stats === "string" ? stats : JSON.stringify(stats);
        }

        // 3. Ejecutamos la consulta UPDATE incluyendo tagline y button_text_2
        const [result] = await db.query(
            `
            UPDATE landing_heroes
            SET 
            tagline = ?,
            title = ?,
            subtitle = ?,
            button_text = ?,
            button_text_2 = ?,
            button_link = ?,
            bg_image_url = ?,
            highlights = ?,
            stats = ?
            WHERE id = 1
            `,
            [
                tagline ?? heroActual.tagline,
                title ?? heroActual.title,
                subtitle ?? heroActual.subtitle,
                button_text ?? heroActual.button_text,
                button_text_2 ?? heroActual.button_text_2,
                button_link ?? heroActual.button_link,
                bg_image_url,
                highlightsParsed,
                statsParsed
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "No se pudo actualizar el banner"
            });
        }

        // 4. Devolvemos la respuesta formateada
        res.status(200).json({
            message: "Hero actualizado correctamente",
            data: {
                tagline: tagline ?? heroActual.tagline,
                title: title ?? heroActual.title,
                subtitle: subtitle ?? heroActual.subtitle,
                button_text: button_text ?? heroActual.button_text,
                button_text_2: button_text_2 ?? heroActual.button_text_2,
                button_link: button_link ?? heroActual.button_link,
                bg_image_url: bg_image_url,
                highlights: highlights
                    ? (typeof highlights === "string" ? JSON.parse(highlights) : highlights)
                    : (typeof heroActual.highlights === "string" ? JSON.parse(heroActual.highlights || "[]") : (heroActual.highlights || [])),

                stats: stats
                    ? (typeof stats === "string" ? JSON.parse(stats) : stats)
                    : (typeof heroActual.stats === "string" ? JSON.parse(heroActual.stats || "[]") : (heroActual.stats || []))
            }
        });

    } catch (error) {
        console.error("Error actualizando hero:", error);

        res.status(500).json({
            message: "Error del servidor",
            error: error.message
        });
    }
};