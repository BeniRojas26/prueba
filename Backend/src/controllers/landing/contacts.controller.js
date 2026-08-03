import db from "../../config/database.js";

const ensureContactTable = async () => {
    await db.query(`
        CREATE TABLE IF NOT EXISTS landing_contacts (
            id INT AUTO_INCREMENT PRIMARY KEY,
            whatsapp VARCHAR(255),
            email VARCHAR(255),
            instagram_url VARCHAR(500),
            facebook_url VARCHAR(500),
            tiktok_url VARCHAR(500),
            schedule VARCHAR(500),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
};

export const getContactInfo = async (req, res) => {
    try {
        await ensureContactTable();
        const [rows] = await db.query("SELECT * FROM landing_contacts WHERE id = 1");

        if (rows.length === 0) {
            await db.query(`INSERT INTO landing_contacts (whatsapp, email, instagram_url, facebook_url, tiktok_url, schedule)
                VALUES (?, ?, ?, ?, ?, ?)`, [
                "+52 222 000 0000",
                "barfestmixology@gmail.com",
                "https://www.instagram.com/barfest.mixology",
                "https://www.facebook.com/barfest.mixology",
                "https://www.tiktok.com/@barfest.mixology",
                "Lunes a Domingo 10:00 AM - 10:00 PM"
            ]);
            const [createdRows] = await db.query("SELECT * FROM landing_contacts WHERE id = 1");
            return res.status(200).json(createdRows[0]);
        }

        res.status(200).json(rows[0]);
    } catch (error) {
        console.error("Error obteniendo contacto:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};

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
        await ensureContactTable();
        const [current] = await db.query("SELECT * FROM landing_contacts WHERE id = 1");

        if (current.length === 0) {
            await db.query(`INSERT INTO landing_contacts (whatsapp, email, instagram_url, facebook_url, tiktok_url, schedule)
                VALUES (?, ?, ?, ?, ?, ?)`, [
                whatsapp || null,
                email || null,
                instagram_url || null,
                facebook_url || null,
                tiktok_url || null,
                schedule || null
            ]);
            const [createdRows] = await db.query("SELECT * FROM landing_contacts WHERE id = 1");
            return res.status(200).json({ message: "Información de contacto actualizada correctamente", data: createdRows[0] });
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

        const [rows] = await db.query("SELECT * FROM landing_contacts WHERE id = 1");

        res.status(200).json({
            message: "Información de contacto actualizada correctamente",
            data: rows[0]
        });

    } catch (error) {
        console.error("Error actualizando contacto:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};