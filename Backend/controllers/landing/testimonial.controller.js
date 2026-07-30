import db from "../../config/database.js";

// GET /api/landing/testimonials
export const getTestimonials = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM landing_testimonials");
        res.status(200).json(rows);
    } catch (error) {
        console.error("Error obteniendo testimonials:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};

// PUT /api/landing/testimonials/:id
export const updateTestimonial = async (req, res) => {
    const { id } = req.params;
    const { client_name, comment, rating, avatar_url } = req.body;

    try {
        const [result] = await db.query(
            `UPDATE landing_testimonials 
             SET client_name = COALESCE(?, client_name), 
                 comment = COALESCE(?, comment), 
                 rating = COALESCE(?, rating), 
                 avatar_url = COALESCE(?, avatar_url) 
             WHERE id = ?`,
            [client_name, comment, rating, avatar_url, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Testimonio no encontrado" });
        }

        res.status(200).json({ message: "Testimonio actualizado correctamente" });
    } catch (error) {
        console.error("Error actualizando testimonio:", error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
};