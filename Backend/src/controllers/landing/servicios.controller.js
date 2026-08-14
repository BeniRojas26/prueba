import db from "../../config/database.js";

const ensureServiciosTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS landing_servicios (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      image_url LONGTEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
};

export const getServicios = async (req, res) => {
  try {
    await ensureServiciosTable();
    const [rows] = await db.query("SELECT * FROM landing_servicios ORDER BY id DESC");
    res.status(200).json(rows);
  } catch (error) {
    console.error("Error obteniendo servicios:", error);
    res.status(500).json({ message: "Error del servidor", error: error.message });
  }
};

export const createServicio = async (req, res) => {
  const { title, image_url } = req.body;
  try {
    if (typeof image_url === "string" && image_url.startsWith("blob:")) {
      return res.status(400).json({
        message: "La imagen temporal no se puede guardar. Selecciona la imagen de nuevo."
      });
    }

    await ensureServiciosTable();
    const [result] = await db.query(
      "INSERT INTO landing_servicios (title, image_url) VALUES (?, ?)",
      [title, image_url || null]
    );
    const [rows] = await db.query("SELECT * FROM landing_servicios WHERE id = ?", [result.insertId]);
    res.status(201).json({ message: "Servicio creado", data: rows[0] });
  } catch (error) {
    console.error("Error creando servicio:", error);
    res.status(500).json({ message: "Error del servidor", error: error.message });
  }
};

export const updateServicio = async (req, res) => {
  const { id } = req.params;
  const { title, image_url } = req.body;
  try {
    if (typeof image_url === "string" && image_url.startsWith("blob:")) {
      return res.status(400).json({
        message: "La imagen temporal no se puede guardar. Selecciona la imagen de nuevo."
      });
    }

    await ensureServiciosTable();
    await db.query(
      "UPDATE landing_servicios SET title = COALESCE(?, title), image_url = COALESCE(?, image_url) WHERE id = ?",
      [title, image_url, id]
    );
    const [rows] = await db.query("SELECT * FROM landing_servicios WHERE id = ?", [id]);
    res.status(200).json({ message: "Servicio actualizado", data: rows[0] });
  } catch (error) {
    console.error("Error actualizando servicio:", error);
    res.status(500).json({ message: "Error del servidor", error: error.message });
  }
};

export const deleteServicio = async (req, res) => {
  const { id } = req.params;
  try {
    await ensureServiciosTable();
    await db.query("DELETE FROM landing_servicios WHERE id = ?", [id]);
    res.status(200).json({ message: "Servicio eliminado" });
  } catch (error) {
    console.error("Error eliminando servicio:", error);
    res.status(500).json({ message: "Error del servidor", error: error.message });
  }
};
