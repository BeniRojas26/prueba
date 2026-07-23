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
            "SELECT * FROM hero_banner WHERE id = 1"
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "No existe configuración del banner"
            });
        }

        const hero = rows[0];

        // Parseamos los campos JSON si tu base de datos los guarda como texto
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
    const {
        title,
        subtitle,
        button_text,
        button_link,
        highlights,
        stats
    } = req.body;

    try {
        const [current] = await db.query(
            "SELECT * FROM hero_banner WHERE id = 1"
        );

        if (current.length === 0) {
            return res.status(404).json({ message: "No existe configuración del banner" });
        }

        const heroActual = current[0];

        // Determinamos la URL de la imagen de forma segura
        let bg_image_url = heroActual.bg_image_url;

        if (req.file) {
            bg_image_url = `http://localhost:4000/uploads/${req.file.filename}`;
        } else if (req.body.bg_image_url) {
            bg_image_url = req.body.bg_image_url;
        }

        // Convertimos los arrays a JSON string si tu columna es de tipo TEXT o JSON en MySQL
        // Convertimos correctamente los JSON recibidos desde FormData

        const highlightsParsed = highlights
            ? highlights
            : heroActual.highlights;


        const statsParsed = stats
            ? stats
            : heroActual.stats;

        const [result] = await db.query(
            `
            UPDATE hero_banner
            SET 
            title = ?,
            subtitle = ?,
            button_text = ?,
            button_link = ?,
            bg_image_url = ?,
            highlights = ?,
            stats = ?
            WHERE id = 1
            `,
            [
                title ?? heroActual.title,
                subtitle ?? heroActual.subtitle,
                button_text ?? heroActual.button_text,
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

        res.status(200).json({
            message: "Hero actualizado correctamente",
            data: {
                title: title ?? heroActual.title,
                subtitle: subtitle ?? heroActual.subtitle,
                button_text: button_text ?? heroActual.button_text,
                button_link: button_link ?? heroActual.button_link,
                bg_image_url: bg_image_url,
                highlights: highlights
                    ? JSON.parse(highlights)
                    : JSON.parse(heroActual.highlights || "[]"),

                stats: stats
                    ? JSON.parse(stats)
                    : JSON.parse(heroActual.stats || "[]")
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