import db from "../../config/database.js";

const ensureClientesTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS landing_clientes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      titulo VARCHAR(255) NOT NULL,
      imagen LONGTEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
};

export const getClientes = async (req, res) => {
  try {
    await ensureClientesTable();

    const [rows] = await db.query(
      "SELECT * FROM landing_clientes ORDER BY id DESC"
    );

    res.status(200).json(rows);
  } catch (error) {
    console.error("Error obteniendo clientes:", error);

    res.status(500).json({
      message: "Error del servidor",
      error: error.message
    });
  }
};

export const createCliente = async (req, res) => {
  const { titulo, imagen } = req.body;

  try {
    await ensureClientesTable();

    const [result] = await db.query(
      "INSERT INTO landing_clientes (titulo, imagen) VALUES (?, ?)",
      [titulo, imagen || null]
    );

    const [rows] = await db.query(
      "SELECT * FROM landing_clientes WHERE id = ?",
      [result.insertId]
    );

    res.status(201).json({
      message: "Cliente creado",
      data: rows[0]
    });
  } catch (error) {
    console.error("Error creando cliente:", error);

    res.status(500).json({
      message: "Error del servidor",
      error: error.message
    });
  }
};

export const updateCliente = async (req, res) => {
  const { id } = req.params;
  const { titulo, imagen } = req.body;

  try {
    await ensureClientesTable();

    await db.query(
      `UPDATE landing_clientes
       SET titulo = COALESCE(?, titulo),
           imagen = COALESCE(?, imagen)
       WHERE id = ?`,
      [titulo, imagen, id]
    );

    const [rows] = await db.query(
      "SELECT * FROM landing_clientes WHERE id = ?",
      [id]
    );

    res.status(200).json({
      message: "Cliente actualizado",
      data: rows[0]
    });
  } catch (error) {
    console.error("Error actualizando cliente:", error);

    res.status(500).json({
      message: "Error del servidor",
      error: error.message
    });
  }
};

export const deleteCliente = async (req, res) => {
  const { id } = req.params;

  try {
    await ensureClientesTable();

    await db.query(
      "DELETE FROM landing_clientes WHERE id = ?",
      [id]
    );

    res.status(200).json({
      message: "Cliente eliminado"
    });
  } catch (error) {
    console.error("Error eliminando cliente:", error);

    res.status(500).json({
      message: "Error del servidor",
      error: error.message
    });
  }
};