import conexionBarfestNew from "../config/database_barfest_new.js";
import bcrypt from "bcrypt";

export const getPaquetesNew = async (req, res) => {
  try {
    const [resultado] = await conexionBarfestNew.query(
      `SELECT * 
       FROM paquetes 
       WHERE estado = 'Activo'
       ORDER BY id_paquete ASC`
    );
    return res.status(200).json(resultado);
  } catch (error) {
    console.error("Error en getPaquetesNew:", error);
    return res.status(500).json({
      mensaje: "Error al obtener paquetes de barfest_new"
    });
  }
};

export const getCoctelesNew = async (req, res) => {
  try {
    const sql = `
      SELECT 
        c.id_coctel,
        c.nombre_coctel,
        c.descripcion,
        c.ingredientes,
        c.imagen,
        c.disponibilidad,
        c.categoria,
        c.sabores,
        GROUP_CONCAT(cp.id_paquete) AS paquetes_ids
      FROM cocteles c
      LEFT JOIN cocteles_paquetes cp ON c.id_coctel = cp.id_coctel
      GROUP BY c.id_coctel
    `;
    const [resultado] = await conexionBarfestNew.query(sql);

    const formatted = resultado.map(item => ({
      ...item,
      paquetes_ids: item.paquetes_ids
        ? item.paquetes_ids.split(",").map(Number)
        : []
    }));

    return res.status(200).json(formatted);
  } catch (error) {
    console.error("Error en getCoctelesNew:", error);
    return res.status(500).json({
      mensaje: "Error al obtener los cócteles de barfest_new"
    });
  }
};

export const crearEventoCompleto = async (req, res) => {
  const connection = conexionBarfestNew;

  try {
    const {
      cliente,
      evento,
      selectedMobiliarioIds,
      cotizacion
    } = req.body;

    if (!cliente || !evento || !cotizacion) {
      return res.status(400).json({ mensaje: "Datos del formulario incompletos" });
    }

    // Iniciar la transacción MySQL contra barfest_new
    await connection.query("START TRANSACTION");

    // 1. Buscar o crear cliente
    let id_cliente = null;
    const [clienteExistente] = await connection.query(
      "SELECT id_cliente FROM clientes WHERE usuario = ? OR correo = ?",
      [cliente.usuario, cliente.correo]
    );

    if (clienteExistente.length > 0) {
      id_cliente = clienteExistente[0].id_cliente;
      console.log(`[CrearEvento-New] Reutilizando cliente existente ID: ${id_cliente}`);
    } else {
      // Cifrar contraseña con bcrypt
      const saltRounds = 10;
      const hashContrasena = await bcrypt.hash(cliente.password, saltRounds);

      const [nuevoCliente] = await connection.query(
        `INSERT INTO clientes (nombre, apellidos, correo, telefono, usuario, contraseña, rol, estado_cliente)
         VALUES (?, ?, ?, ?, ?, ?, 'cliente', 'Activo')`,
        [
          cliente.nombre,
          cliente.apellidos,
          cliente.correo,
          cliente.telefono,
          cliente.usuario,
          hashContrasena
        ]
      );
      id_cliente = nuevoCliente.insertId;
      console.log(`[CrearEvento-New] Nuevo cliente creado ID: ${id_cliente}`);
    }

    // Calcular montos y validar total
    const subtotal = parseFloat(cotizacion.subtotal || 0);
    const iva = parseFloat(cotizacion.iva || 0);
    const total = subtotal + iva;

    // 2. Crear solicitud dummy de aprobación para cotizaciones.id_solicitud (NOT NULL)
    const [nuevaSolicitud] = await connection.query(
      `INSERT INTO solicitudes 
       (id_cliente, nombre, apellidos, correo, telefono, id_paquete, cantidad_personas, fecha_evento, tipo_evento, estado, id_modalidad, horas, total_estimado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Aprobada', ?, ?, ?)`,
      [
        id_cliente,
        cliente.nombre,
        cliente.apellidos,
        cliente.correo,
        cliente.telefono,
        evento.id_paquete,
        evento.numero_personas,
        evento.fecha_evento,
        evento.tipo_evento,
        cotizacion.id_modalidad,
        evento.horas_servicio,
        total
      ]
    );
    const id_solicitud = nuevaSolicitud.insertId;
    console.log(`[CrearEvento-New] Solicitud generada ID: ${id_solicitud}`);

    // 3. Crear evento
    const [nuevoEvento] = await connection.query(
      `INSERT INTO eventos (
    id_cliente,
    id_paquete,
    fecha_evento,
    ubicacion,
    numero_personas,
    horas_servicio,
    estado_evento
  )
  VALUES (?, ?, ?, ?, ?, ?, 'Confirmado')`,
      [
        id_cliente,
        evento.id_paquete,
        evento.fecha_evento,
        "Por definir",
        evento.numero_personas,
        evento.horas_servicio
      ]
    );
    const id_evento = nuevoEvento.insertId;
    console.log(`[CrearEvento-New] Evento creado ID: ${id_evento}`);

    // 4. Registrar múltiples mobiliarios si fueron seleccionados
    if (Array.isArray(selectedMobiliarioIds) && selectedMobiliarioIds.length > 0) {
      const values = selectedMobiliarioIds.map((id_mob) => [id_evento, id_mob]);
      await connection.query(
        "INSERT INTO evento_mobiliario (id_evento, id_mobiliario) VALUES ?",
        [values]
      );
      console.log(`[CrearEvento-New] Asociados ${selectedMobiliarioIds.length} mobiliarios.`);
    }

    // 5. Crear cotización
    await connection.query(
      `INSERT INTO cotizaciones (id_solicitud, id_cliente, id_paquete, id_evento, id_modalidad, subtotal, costo_transporte, iva, total, estado)
       VALUES (?, ?, ?, ?, ?, ?, 0.00, ?, ?, 'Aprobada')`,
      [
        id_solicitud,
        id_cliente,
        evento.id_paquete,
        id_evento,
        cotizacion.id_modalidad,
        subtotal,
        iva,
        total
      ]
    );
    console.log("[CrearEvento-New] Cotización guardada.");

    // COMMIT de la transacción
    await connection.query("COMMIT");
    console.log("[CrearEvento-New] Transacción finalizada con COMMIT.");

    return res.status(201).json({
      mensaje: "Evento creado exitosamente en barfest_new",
      id_evento,
      id_cliente
    });

  } catch (error) {
    console.error("[CrearEvento-New] Error detectado, ejecutando ROLLBACK:", error);
    try {
      await connection.query("ROLLBACK");
    } catch (rollbackError) {
      console.error("[CrearEvento-New] Error al ejecutar ROLLBACK:", rollbackError);
    }
    return res.status(500).json({
      mensaje: "Error interno al crear el evento y guardar la información",
      error: error.message
    });
  }
};
