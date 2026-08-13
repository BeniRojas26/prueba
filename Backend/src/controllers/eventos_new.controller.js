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
      selectedCocktailIds,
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
    const total = parseFloat(cotizacion.total || 0);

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
        estado_evento,
        tipo_evento
      )
      VALUES (?, ?, ?, ?, ?, ?, 'Confirmado', ?)`,
      [
        id_cliente,
        evento.id_paquete,
        evento.fecha_evento,
        evento.ubicacion || "",
        evento.numero_personas,
        evento.horas_servicio,
        evento.tipo_evento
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

    // 5. Registrar múltiples cócteles si fueron seleccionados
    if (Array.isArray(selectedCocktailIds) && selectedCocktailIds.length > 0) {
      const values = selectedCocktailIds.map((id_coctel) => [id_evento, id_coctel]);
      await connection.query(
        "INSERT INTO evento_coctel (id_evento, id_coctel) VALUES ?",
        [values]
      );
      console.log(`[CrearEvento-New] Asociados ${selectedCocktailIds.length} cócteles.`);
    }

    // 6. Crear cotización
    await connection.query(
      `INSERT INTO cotizaciones (id_solicitud, id_cliente, id_paquete, id_evento, id_modalidad, subtotal, costo_transporte, iva, costo_extra_coctel, costo_extra_mobiliario, total, estado)
       VALUES (?, ?, ?, ?, ?, ?, 0.00, ?, ?, ?, ?, 'Aprobada')`,
      [
        id_solicitud,
        id_cliente,
        evento.id_paquete,
        id_evento,
        cotizacion.id_modalidad,
        cotizacion.subtotal,
        cotizacion.iva,
        cotizacion.costo_extra_coctel,
        cotizacion.costo_extra_mobiliario,
        cotizacion.total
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

// GET /api/eventos-new/detalle/:id
export const getEventoDetalleNew = async (req, res) => {
  const { id } = req.params;
  try {
    // 1. Obtener datos del evento y su cliente
    const [eventRows] = await conexionBarfestNew.query(
      `SELECT 
         e.id_evento, e.id_cliente, e.id_paquete, e.fecha_evento, e.ubicacion, 
         e.numero_personas, e.horas_servicio, e.tipo_evento, e.estado_evento,
         c.nombre, c.apellidos, c.correo, c.telefono, c.usuario,
         p.nombre_paquete,
         m.title AS nombre_modalidad,
         l.link_maps
       FROM eventos e
       INNER JOIN clientes c ON e.id_cliente = c.id_cliente
       LEFT JOIN paquetes p ON e.id_paquete = p.id_paquete
       LEFT JOIN cotizaciones cot ON e.id_evento = cot.id_evento
       LEFT JOIN landing_modalities m ON cot.id_modalidad = m.id
       LEFT JOIN logistica l ON e.id_evento = l.id_evento
       WHERE e.id_evento = ?`,
      [id]
    );

    if (eventRows.length === 0) {
      return res.status(404).json({ mensaje: "Evento no encontrado" });
    }

    const eventData = eventRows[0];

    // 2. Obtener cotización
    const [cotizationRows] = await conexionBarfestNew.query(
      `SELECT subtotal, iva, costo_extra_coctel, costo_extra_mobiliario, total, id_modalidad 
       FROM cotizaciones 
       WHERE id_evento = ?`,
      [id]
    );
    const cotizacion = cotizationRows[0] || null;

    // 3. Obtener mobiliarios seleccionados con nombres
    const [mobiliarioRows] = await conexionBarfestNew.query(
      `SELECT em.id_mobiliario, lm.titulo AS nombre 
       FROM evento_mobiliario em
       INNER JOIN landing_mobiliario lm ON em.id_mobiliario = lm.id_mobiliario
       WHERE em.id_evento = ?`,
      [id]
    );
    const selectedMobiliarioIds = mobiliarioRows.map(r => r.id_mobiliario);
    const selectedMobiliarios = mobiliarioRows.map(r => ({ id: r.id_mobiliario, nombre: r.nombre }));

    // 4. Obtener cocteles seleccionados con nombres
    const [coctelesRows] = await conexionBarfestNew.query(
      `SELECT ec.id_coctel, c.nombre_coctel 
       FROM evento_coctel ec
       INNER JOIN cocteles c ON ec.id_coctel = c.id_coctel
       WHERE ec.id_evento = ?`,
      [id]
    );
    const selectedCocktailIds = coctelesRows.map(r => r.id_coctel);
    const selectedCocteles = coctelesRows.map(r => ({ id: r.id_coctel, nombre: r.nombre_coctel }));

    return res.status(200).json({
      id_evento: eventData.id_evento,
      cliente: {
        id_cliente: eventData.id_cliente,
        nombre: eventData.nombre,
        apellidos: eventData.apellidos,
        correo: eventData.correo,
        telefono: eventData.telefono,
        usuario: eventData.usuario
      },
      evento: {
        id_paquete: eventData.id_paquete,
        nombre_paquete: eventData.nombre_paquete || "No registrado",
        nombre_modalidad: eventData.nombre_modalidad || "No registrada",
        link_maps: eventData.link_maps || null,
        fecha_evento: eventData.fecha_evento,
        tipo_evento: eventData.tipo_evento,
        numero_personas: eventData.numero_personas,
        horas_servicio: eventData.horas_servicio,
        ubicacion: eventData.ubicacion
      },
      selectedMobiliarioIds,
      selectedMobiliarios,
      selectedCocktailIds,
      selectedCocteles,
      cotizacion
    });

  } catch (error) {
    console.error("Error en getEventoDetalleNew:", error);
    return res.status(500).json({
      mensaje: "Error al obtener los detalles del evento",
      error: error.message
    });
  }
};

// PUT /api/eventos-new/actualizar/:id
export const actualizarEventoNew = async (req, res) => {
  const { id } = req.params;
  const {
    cliente,
    evento,
    selectedMobiliarioIds,
    selectedCocktailIds,
    cotizacion
  } = req.body;

  const connection = conexionBarfestNew;
  try {
    // Iniciar transacción
    await connection.query("START TRANSACTION");

    // 1. Obtener id_cliente actual asociado al evento
    const [eventCheck] = await connection.query(
      "SELECT id_cliente FROM eventos WHERE id_evento = ?",
      [id]
    );

    if (eventCheck.length === 0) {
      await connection.query("ROLLBACK");
      return res.status(404).json({ mensaje: "Evento no encontrado" });
    }

    const { id_cliente } = eventCheck[0];

    // 2. Actualizar datos del cliente
    let clientUpdateQuery = `
      UPDATE clientes 
      SET nombre = ?, apellidos = ?, correo = ?, telefono = ?, usuario = ?
    `;
    const clientUpdateParams = [
      cliente.nombre,
      cliente.apellidos,
      cliente.correo,
      cliente.telefono,
      cliente.usuario
    ];

    if (cliente.password && cliente.password.trim() !== "") {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(cliente.password, salt);
      clientUpdateQuery += `, contraseña = ?`;
      clientUpdateParams.push(hashedPassword);
    }

    clientUpdateQuery += ` WHERE id_cliente = ?`;
    clientUpdateParams.push(id_cliente);

    await connection.query(clientUpdateQuery, clientUpdateParams);

    // 3. Actualizar datos del evento
    await connection.query(
      `UPDATE eventos 
       SET id_paquete = ?, fecha_evento = ?, tipo_evento = ?, numero_personas = ?, horas_servicio = ?, ubicacion = ?
       WHERE id_evento = ?`,
      [
        evento.id_paquete,
        evento.fecha_evento,
        evento.tipo_evento,
        evento.numero_personas,
        evento.horas_servicio,
        evento.ubicacion,
        id
      ]
    );

    // 4. Actualizar mobiliarios (Eliminar y Volver a Insertar)
    await connection.query("DELETE FROM evento_mobiliario WHERE id_evento = ?", [id]);
    if (Array.isArray(selectedMobiliarioIds) && selectedMobiliarioIds.length > 0) {
      const values = selectedMobiliarioIds.map(mobId => [id, mobId]);
      await connection.query(
        "INSERT INTO evento_mobiliario (id_evento, id_mobiliario) VALUES ?",
        [values]
      );
    }

    // 5. Actualizar cócteles (Eliminar y Volver a Insertar)
    await connection.query("DELETE FROM evento_coctel WHERE id_evento = ?", [id]);
    if (Array.isArray(selectedCocktailIds) && selectedCocktailIds.length > 0) {
      const values = selectedCocktailIds.map(coctelId => [id, coctelId]);
      await connection.query(
        "INSERT INTO evento_coctel (id_evento, id_coctel) VALUES ?",
        [values]
      );
    }

    // 6. Actualizar cotización
    const [cotCheck] = await connection.query(
      "SELECT id_cotizacion FROM cotizaciones WHERE id_evento = ?",
      [id]
    );

    if (cotCheck.length > 0) {
      await connection.query(
        `UPDATE cotizaciones 
         SET id_paquete = ?, id_modalidad = ?, subtotal = ?, iva = ?, costo_extra_coctel = ?, costo_extra_mobiliario = ?, total = ?
         WHERE id_evento = ?`,
        [
          evento.id_paquete,
          cotizacion.id_modalidad,
          cotizacion.subtotal,
          cotizacion.iva,
          cotizacion.costo_extra_coctel,
          cotizacion.costo_extra_mobiliario,
          cotizacion.total,
          id
        ]
      );
    } else {
      // Intentar obtener una solicitud válida asociada al cliente para mantener la FK
      const [solCheck] = await connection.query(
        "SELECT id_solicitud FROM solicitudes WHERE id_cliente = ? LIMIT 1",
        [id_cliente]
      );
      let id_solicitud = null;
      if (solCheck.length > 0) {
        id_solicitud = solCheck[0].id_solicitud;
      } else {
        // Crear una solicitud ficticia para mantener la integridad de FK
        const [solInsert] = await connection.query(
          `INSERT INTO solicitudes (id_cliente, id_paquete, fecha_evento, cantidad_personas, estado) 
           VALUES (?, ?, ?, ?, 'Aprobada')`,
          [id_cliente, evento.id_paquete, evento.fecha_evento, evento.numero_personas]
        );
        id_solicitud = solInsert.insertId;
      }

      await connection.query(
        `INSERT INTO cotizaciones (id_solicitud, id_cliente, id_paquete, id_evento, id_modalidad, subtotal, costo_transporte, iva, costo_extra_coctel, costo_extra_mobiliario, total, estado)
         VALUES (?, ?, ?, ?, ?, ?, 0.00, ?, ?, ?, ?, 'Aprobada')`,
        [
          id_solicitud,
          id_cliente,
          evento.id_paquete,
          id,
          cotizacion.id_modalidad,
          cotizacion.subtotal,
          cotizacion.iva,
          cotizacion.costo_extra_coctel,
          cotizacion.costo_extra_mobiliario,
          cotizacion.total
        ]
      );
    }

    // Confirmar transacción
    await connection.query("COMMIT");
    return res.status(200).json({ mensaje: "Evento actualizado exitosamente en barfest_new" });

  } catch (error) {
    console.error("Error en actualizarEventoNew:", error);
    try {
      await connection.query("ROLLBACK");
    } catch (e) {
      console.error("Error en ROLLBACK de actualizarEventoNew:", e);
    }
    return res.status(500).json({
      mensaje: "Error interno al actualizar el evento",
      error: error.message
    });
  }
};
