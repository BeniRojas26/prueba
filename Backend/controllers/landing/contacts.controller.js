import db from "../../config/database.js";

export const getContactInfo = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM landing_contacts WHERE id = 1");

        if (rows.length === 0) {
            return res.status(404).json({ message: "Información de contacto no encontrada" });
        }

        res.status(200).json(rows[0]);
    } catch (error) {
        console.error("Error obteniendo contacto:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};

// ==========================================
// ACTUALIZAR INFORMACIÓN DE CONTACTO
// PUT /api/landing/contact
// ==========================================

export const updateContactInfo = async (req, res) => {
    const {
        whatsapp,
        email,
        instagram_url,
        facebook_url,
        tiktok_url,
        schedule
    } = req.body;

    try {
        const [current] = await db.query("SELECT * FROM landing_contacts WHERE id = 1");

        if (current.length === 0) {
            return res.status(404).json({ message: "No existe registro de contacto" });
        }

        const actual = current[0];

        const [result] = await db.query(
            `UPDATE landing_contacts 
             SET whatsapp = COALESCE(?, whatsapp), 
                 email = COALESCE(?, email), 
                 instagram_url = COALESCE(?, instagram_url), 
                 facebook_url = COALESCE(?, facebook_url), 
                 tiktok_url = COALESCE(?, tiktok_url), 
                 schedule = COALESCE(?, schedule) 
             WHERE id = 1`,
            [
                whatsapp ?? actual.whatsapp,
                email ?? actual.email,
                instagram_url ?? actual.instagram_url,
                facebook_url ?? actual.facebook_url,
                tiktok_url ?? actual.tiktok_url,
                schedule ?? actual.schedule
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "No se pudo actualizar la información de contacto" });
        }

        res.status(200).json({
            message: "Información de contacto actualizada correctamente",
            data: {
                whatsapp: whatsapp ?? actual.whatsapp,
                email: email ?? actual.email,
                instagram_url: instagram_url ?? actual.instagram_url,
                facebook_url: facebook_url ?? actual.facebook_url,
                tiktok_url: tiktok_url ?? actual.tiktok_url,
                schedule: schedule ?? actual.schedule
            }
        });

    } catch (error) {
        console.error("Error actualizando contacto:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};