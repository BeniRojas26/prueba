import conexionBarfestNew from "../config/database_barfest_new.js";
import bcrypt from "bcrypt";

/* =========================================================
   OBTENER PAQUETES
========================================================= */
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


/* =========================================================
   OBTENER CÓCTELES
========================================================= */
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

      LEFT JOIN cocteles_paquetes cp
        ON c.id_coctel = cp.id_coctel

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


/* =========================================================
   CREAR EVENTO COMPLETO
========================================================= */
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

    console.log("====================================");
    console.log("BODY RECIBIDO:");
    console.log(JSON.stringify(req.body, null, 2));
    console.log("MOBILIARIOS:", selectedMobiliarioIds);
    console.log("COCTELES:", selectedCocktailIds);
    console.log("====================================");

    /* -----------------------------------------------------
       VALIDAR DATOS
    ----------------------------------------------------- */

    if (!cliente || !evento || !cotizacion) {

      return res.status(400).json({
        mensaje: "Datos del formulario incompletos"
      });

    }


    /* -----------------------------------------------------
       INICIAR TRANSACCIÓN
    ----------------------------------------------------- */

    await connection.query("START TRANSACTION");


    /* -----------------------------------------------------
       1. BUSCAR O CREAR CLIENTE
    ----------------------------------------------------- */

    let id_cliente = null;

    const [clienteExistente] = await connection.query(
      `SELECT id_cliente
       FROM clientes
       WHERE usuario = ? OR correo = ?
       LIMIT 1`,
      [
        cliente.usuario,
        cliente.correo
      ]
    );


    if (clienteExistente.length > 0) {

      id_cliente = clienteExistente[0].id_cliente;

      console.log(
        `[CrearEvento-New] Reutilizando cliente existente ID: ${id_cliente}`
      );

    } else {

      const hashContrasena = await bcrypt.hash(
        cliente.password,
        10
      );


      const [nuevoCliente] = await connection.query(
        `INSERT INTO clientes
        (
          nombre,
          apellidos,
          correo,
          telefono,
          usuario,
          contraseña,
          rol,
          estado_cliente
        )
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

      console.log(
        `[CrearEvento-New] Nuevo cliente creado ID: ${id_cliente}`
      );
    }


    /* -----------------------------------------------------
       2. CALCULAR DATOS DE COTIZACIÓN
    ----------------------------------------------------- */

    const subtotal = parseFloat(
      cotizacion.subtotal || 0
    );

    const costoTransporte = parseFloat(
      cotizacion.costo_transporte || 0
    );

    const iva = parseFloat(
      cotizacion.iva || 0
    );

    const costoExtraCoctel = parseFloat(
      cotizacion.costo_extra_coctel || 0
    );

    const costoExtraMobiliario = parseFloat(
      cotizacion.costo_extra_mobiliario || 0
    );

    const total = parseFloat(
      cotizacion.total || 0
    );

    const idCiudad =
      cotizacion.id_ciudad || null;

    const idModalidad =
      cotizacion.id_modalidad || null;

    const horasExtra =
      parseInt(cotizacion.horas_extra || 0);


    /* -----------------------------------------------------
       3. CREAR SOLICITUD
       Necesaria porque cotizaciones.id_solicitud
       es NOT NULL
    ----------------------------------------------------- */

    const [nuevaSolicitud] = await connection.query(
      `INSERT INTO solicitudes
      (
        id_cliente,
        nombre,
        apellidos,
        correo,
        telefono,
        id_paquete,
        cantidad_personas,
        fecha_evento,
        tipo_evento,
        estado,
        id_modalidad,
        horas,
        total_estimado
      )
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
        idModalidad,
        evento.horas_servicio,
        total
      ]
    );


    const id_solicitud =
      nuevaSolicitud.insertId;


    console.log(
      `[CrearEvento-New] Solicitud generada ID: ${id_solicitud}`
    );


    /* -----------------------------------------------------
       4. CANTIDAD DE CÓCTELES
    ----------------------------------------------------- */

    const cantidadCocteles =
      Array.isArray(selectedCocktailIds)
        ? selectedCocktailIds.length
        : 0;


    /* -----------------------------------------------------
       5. CREAR EVENTO
    ----------------------------------------------------- */

    const [nuevoEvento] = await connection.query(
      `INSERT INTO eventos
      (
        id_cliente,
        id_paquete,
        fecha_evento,
        ubicacion,
        numero_personas,
        cantidad_cocteles,
        horas_servicio,
        estado_evento,
        tipo_evento
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, 'Confirmado', ?)`,
      [
        id_cliente,
        evento.id_paquete,
        evento.fecha_evento,
        evento.ubicacion || "",
        evento.numero_personas,
        cantidadCocteles,
        evento.horas_servicio,
        evento.tipo_evento
      ]
    );


    const id_evento =
      nuevoEvento.insertId;


    console.log(
      `[CrearEvento-New] Evento creado ID: ${id_evento}`
    );


    /* -----------------------------------------------------
       6. GUARDAR MOBILIARIO
    ----------------------------------------------------- */

    if (
      Array.isArray(selectedMobiliarioIds) &&
      selectedMobiliarioIds.length > 0
    ) {

      const values =
        selectedMobiliarioIds.map(id_mob => [
          id_evento,
          id_mob
        ]);


      await connection.query(
        `INSERT INTO evento_mobiliario
        (
          id_evento,
          id_mobiliario
        )
        VALUES ?`,
        [values]
      );


      console.log(
        `[CrearEvento-New] Asociados ${selectedMobiliarioIds.length} mobiliarios`
      );
    }


    /* -----------------------------------------------------
       7. GUARDAR CÓCTELES
    ----------------------------------------------------- */

    if (
      Array.isArray(selectedCocktailIds) &&
      selectedCocktailIds.length > 0
    ) {

      const values =
        selectedCocktailIds.map(id_coctel => [
          id_evento,
          id_coctel
        ]);


      await connection.query(
        `INSERT INTO evento_coctel
        (
          id_evento,
          id_coctel
        )
        VALUES ?`,
        [values]
      );


      console.log(
        `[CrearEvento-New] Asociados ${selectedCocktailIds.length} cócteles`
      );
    }


    /* -----------------------------------------------------
       8. CREAR COTIZACIÓN
    ----------------------------------------------------- */

    await connection.query(
      `INSERT INTO cotizaciones
      (
        id_solicitud,
        id_cliente,
        id_paquete,
        id_ciudad,
        id_modalidad,
        id_mobiliario,
        horas_extra,
        id_evento,
        subtotal,
        costo_transporte,
        iva,
        costo_extra_coctel,
        costo_extra_mobiliario,
        total,
        estado
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Aprobada')`,
      [
        id_solicitud,
        id_cliente,
        evento.id_paquete,
        idCiudad,
        idModalidad,
        null,
        horasExtra,
        id_evento,
        subtotal,
        costoTransporte,
        iva,
        costoExtraCoctel,
        costoExtraMobiliario,
        total
      ]
    );


    console.log(
      "[CrearEvento-New] Cotización guardada."
    );


    /* -----------------------------------------------------
       9. CONFIRMAR
    ----------------------------------------------------- */

    await connection.query("COMMIT");


    console.log(
      "[CrearEvento-New] Transacción finalizada con COMMIT."
    );


    return res.status(201).json({

      mensaje:
        "Evento creado exitosamente en barfest_new",

      id_evento,

      id_cliente

    });


  } catch (error) {

    console.error(
      "[CrearEvento-New] Error detectado:",
      error
    );


    try {

      await connection.query("ROLLBACK");

    } catch (rollbackError) {

      console.error(
        "[CrearEvento-New] Error en ROLLBACK:",
        rollbackError
      );

    }


    return res.status(500).json({

      mensaje:
        "Error interno al crear el evento y guardar la información",

      error:
        error.message

    });

  }
};


/* =========================================================
   OBTENER TODOS LOS EVENTOS
========================================================= */

export const getEventosNew = async (req, res) => {

  try {

    const [eventos] =
      await conexionBarfestNew.query(`

      SELECT

        e.id_evento,
        e.id_cliente,
        e.id_paquete,
        e.fecha_evento,
        e.tipo_evento,
        e.ubicacion,
        e.numero_personas,
        e.horas_servicio,
        e.cantidad_cocteles,
        e.estado_evento,
        e.fecha_registro,
        e.anticipo_pagado,

        c.nombre,
        c.apellidos,
        c.correo,
        c.telefono,
        c.usuario,

        p.nombre_paquete,

        co.total,
        co.subtotal,
        co.iva,
        co.costo_transporte,
        co.costo_extra_coctel,
        co.costo_extra_mobiliario,
        co.horas_extra,
        co.id_ciudad,
        co.id_modalidad

      FROM eventos e

      INNER JOIN clientes c
        ON e.id_cliente = c.id_cliente

      LEFT JOIN paquetes p
        ON e.id_paquete = p.id_paquete

      LEFT JOIN cotizaciones co
        ON e.id_evento = co.id_evento

      ORDER BY e.fecha_registro DESC

    `);


    const resultado =
      eventos.map(evento => ({

        id_evento:
          evento.id_evento,

        id_cliente:
          evento.id_cliente,


        cliente: {

          nombre:
            evento.nombre,

          apellidos:
            evento.apellidos,

          correo:
            evento.correo,

          telefono:
            evento.telefono,

          usuario:
            evento.usuario

        },


        evento: {

          id_paquete:
            evento.id_paquete,

          paquete:
            evento.nombre_paquete,

          fecha_evento:
            evento.fecha_evento,

          tipo_evento:
            evento.tipo_evento,

          ubicacion:
            evento.ubicacion,

          numero_personas:
            evento.numero_personas,

          horas_servicio:
            evento.horas_servicio,

          cantidad_cocteles:
            evento.cantidad_cocteles,

          estado_evento:
            evento.estado_evento,

          fecha_registro:
            evento.fecha_registro,

          anticipo_pagado:
            evento.anticipo_pagado

        },


        cotizacion: {

          subtotal:
            evento.subtotal,

          iva:
            evento.iva,

          total:
            evento.total,

          costo_transporte:
            evento.costo_transporte,

          costo_extra_coctel:
            evento.costo_extra_coctel,

          costo_extra_mobiliario:
            evento.costo_extra_mobiliario,

          horas_extra:
            evento.horas_extra,

          id_ciudad:
            evento.id_ciudad,

          id_modalidad:
            evento.id_modalidad

        }

      }));


    return res.status(200).json(resultado);


  } catch (error) {

    console.error(
      "Error en getEventosNew:",
      error

    );


    return res.status(500).json({

      mensaje:
        "Error al obtener los eventos",

      error:
        error.message

    });

  }
};


/* =========================================================
   BUSCAR CLIENTE
========================================================= */

export const buscarClienteNew = async (req, res) => {

  try {

    const {
      correo,
      telefono
    } = req.query;


    if (!correo && !telefono) {

      return res.status(400).json({

        mensaje:
          "Debes proporcionar correo o teléfono"

      });

    }


    let cliente = null;


    /* -----------------------------------------------------
       BUSCAR POR CORREO
    ----------------------------------------------------- */

    if (correo) {

      const [resultado] =
        await conexionBarfestNew.query(
          `SELECT
            id_cliente,
            nombre,
            apellidos,
            correo,
            telefono,
            usuario

           FROM clientes

           WHERE correo = ?

           LIMIT 1`,
          [correo.trim()]
        );


      if (resultado.length > 0) {

        cliente =
          resultado[0];

      }

    }


    /* -----------------------------------------------------
       BUSCAR POR TELÉFONO
    ----------------------------------------------------- */

    if (!cliente && telefono) {

      const [resultado] =
        await conexionBarfestNew.query(
          `SELECT
            id_cliente,
            nombre,
            apellidos,
            correo,
            telefono,
            usuario

           FROM clientes

           WHERE telefono = ?

           LIMIT 1`,
          [telefono.trim()]
        );


      if (resultado.length > 0) {

        cliente =
          resultado[0];

      }

    }


    if (!cliente) {

      return res.status(404).json({

        existe: false,

        mensaje:
          "Cliente no encontrado"

      });

    }


    return res.status(200).json({

      existe: true,

      cliente


    });


  } catch (error) {

    console.error(
      "Error en buscarClienteNew:",
      error
    );


    return res.status(500).json({

      mensaje:
        "Error al buscar cliente",

      error:
        error.message

    });

  }

};


/* =========================================================
   OBTENER DETALLE DE EVENTO
========================================================= */

export const getEventoDetalleNew = async (req, res) => {

  const { id } =
    req.params;


  try {

    /* -----------------------------------------------------
       1. EVENTO + CLIENTE
    ----------------------------------------------------- */

    const [eventRows] =
      await conexionBarfestNew.query(
        `SELECT

          e.id_evento,
          e.id_cliente,
          e.id_paquete,
          e.fecha_evento,
          e.ubicacion,
          e.numero_personas,
          e.horas_servicio,
          e.tipo_evento,
          e.estado_evento,
          e.cantidad_cocteles,
          e.fecha_registro,
          e.anticipo_pagado,

          c.nombre,
          c.apellidos,
          c.correo,
          c.telefono,
          c.usuario

         FROM eventos e

         INNER JOIN clientes c
           ON e.id_cliente = c.id_cliente

         WHERE e.id_evento = ?`,
        [id]
      );


    if (eventRows.length === 0) {

      return res.status(404).json({

        mensaje:
          "Evento no encontrado"

      });

    }


    const eventData =
      eventRows[0];


    /* -----------------------------------------------------
       2. COTIZACIÓN
    ----------------------------------------------------- */

    const [cotizationRows] =
      await conexionBarfestNew.query(
        `SELECT

          id_cotizacion,
          id_solicitud,
          id_cliente,
          id_paquete,
          id_ciudad,
          id_modalidad,
          id_mobiliario,
          horas_extra,
          id_evento,
          subtotal,
          costo_transporte,
          iva,
          costo_extra_coctel,
          costo_extra_mobiliario,
          total,
          fecha_cotizacion,
          estado

         FROM cotizaciones

         WHERE id_evento = ?

         ORDER BY id_cotizacion DESC

         LIMIT 1`,
        [id]
      );


    const cotizacion =
      cotizationRows[0] || null;


    /* -----------------------------------------------------
       3. MOBILIARIO
    ----------------------------------------------------- */

    const [mobiliarioRows] =
      await conexionBarfestNew.query(
        `SELECT id_mobiliario

         FROM evento_mobiliario

         WHERE id_evento = ?`,
        [id]
      );


    const selectedMobiliarioIds =
      mobiliarioRows.map(
        r => r.id_mobiliario
      );


    /* -----------------------------------------------------
       4. CÓCTELES
    ----------------------------------------------------- */

    const [coctelesRows] =
      await conexionBarfestNew.query(
        `SELECT id_coctel

         FROM evento_coctel

         WHERE id_evento = ?`,
        [id]
      );


    const selectedCocktailIds =
      coctelesRows.map(
        r => r.id_coctel
      );


    /* -----------------------------------------------------
       RESPUESTA
    ----------------------------------------------------- */

    return res.status(200).json({

      id_evento:
        eventData.id_evento,


      cliente: {

        id_cliente:
          eventData.id_cliente,

        nombre:
          eventData.nombre,

        apellidos:
          eventData.apellidos,

        correo:
          eventData.correo,

        telefono:
          eventData.telefono,

        usuario:
          eventData.usuario

      },


      evento: {

        id_paquete:
          eventData.id_paquete,

        fecha_evento:
          eventData.fecha_evento,

        tipo_evento:
          eventData.tipo_evento,

        numero_personas:
          eventData.numero_personas,

        horas_servicio:
          eventData.horas_servicio,

        ubicacion:
          eventData.ubicacion,

        cantidad_cocteles:
          eventData.cantidad_cocteles,

        estado_evento:
          eventData.estado_evento,

        fecha_registro:
          eventData.fecha_registro,

        anticipo_pagado:
          eventData.anticipo_pagado

      },


      selectedMobiliarioIds,

      selectedCocktailIds,

      cotizacion

    });


  } catch (error) {

    console.error(
      "Error en getEventoDetalleNew:",
      error
    );


    return res.status(500).json({

      mensaje:
        "Error al obtener los detalles del evento",

      error:
        error.message

    });

  }

};


/* =========================================================
   ACTUALIZAR EVENTO
========================================================= */

export const actualizarEventoNew = async (req, res) => {

  const { id } =
    req.params;


  const {
    cliente,
    evento,
    selectedMobiliarioIds,
    selectedCocktailIds,
    cotizacion
  } = req.body;


  const connection =
    conexionBarfestNew;


  try {

    /* -----------------------------------------------------
       VALIDAR DATOS
    ----------------------------------------------------- */

    if (!cliente || !evento || !cotizacion) {

      return res.status(400).json({

        mensaje:
          "Datos incompletos para actualizar el evento"

      });

    }


    /* -----------------------------------------------------
       INICIAR TRANSACCIÓN
    ----------------------------------------------------- */

    await connection.query(
      "START TRANSACTION"
    );


    /* -----------------------------------------------------
       1. OBTENER CLIENTE DEL EVENTO
    ----------------------------------------------------- */

    const [eventCheck] =
      await connection.query(
        `SELECT
          id_cliente

         FROM eventos

         WHERE id_evento = ?

         LIMIT 1`,
        [id]
      );


    if (eventCheck.length === 0) {

      await connection.query(
        "ROLLBACK"
      );


      return res.status(404).json({

        mensaje:
          "Evento no encontrado"

      });

    }


    const id_cliente =
      eventCheck[0].id_cliente;


    /* -----------------------------------------------------
       2. ACTUALIZAR CLIENTE
    ----------------------------------------------------- */

    let clientUpdateQuery = `
      UPDATE clientes

      SET
        nombre = ?,
        apellidos = ?,
        correo = ?,
        telefono = ?,
        usuario = ?
    `;


    const clientUpdateParams = [

      cliente.nombre,

      cliente.apellidos,

      cliente.correo,

      cliente.telefono,

      cliente.usuario

    ];


    if (
      cliente.password &&
      cliente.password.trim() !== ""
    ) {

      const hashedPassword =
        await bcrypt.hash(
          cliente.password,
          10
        );


      clientUpdateQuery +=
        `, contraseña = ?`;


      clientUpdateParams.push(
        hashedPassword
      );

    }


    clientUpdateQuery +=
      ` WHERE id_cliente = ?`;


    clientUpdateParams.push(
      id_cliente
    );


    await connection.query(
      clientUpdateQuery,
      clientUpdateParams
    );


    /* -----------------------------------------------------
       3. ACTUALIZAR EVENTO
       ESTA PARTE FALTABA
    ----------------------------------------------------- */

    const cantidadCocteles =
      Array.isArray(selectedCocktailIds)
        ? selectedCocktailIds.length
        : 0;


    await connection.query(
      `UPDATE eventos

       SET
         id_paquete = ?,
         fecha_evento = ?,
         ubicacion = ?,
         numero_personas = ?,
         cantidad_cocteles = ?,
         horas_servicio = ?,
         tipo_evento = ?

       WHERE id_evento = ?`,
      [

        evento.id_paquete,

        evento.fecha_evento,

        evento.ubicacion || "",

        evento.numero_personas,

        cantidadCocteles,

        evento.horas_servicio,

        evento.tipo_evento,

        id

      ]
    );


    /* -----------------------------------------------------
       4. ACTUALIZAR COTIZACIÓN
    ----------------------------------------------------- */

    const subtotal =
      parseFloat(
        cotizacion.subtotal || 0
      );


    const costoTransporte =
      parseFloat(
        cotizacion.costo_transporte || 0
      );


    const iva =
      parseFloat(
        cotizacion.iva || 0
      );


    const costoExtraCoctel =
      parseFloat(
        cotizacion.costo_extra_coctel || 0
      );


    const costoExtraMobiliario =
      parseFloat(
        cotizacion.costo_extra_mobiliario || 0
      );


    const total =
      parseFloat(
        cotizacion.total || 0
      );


    const horasExtra =
      parseInt(
        cotizacion.horas_extra || 0
      );


    const idCiudad =
      cotizacion.id_ciudad || null;


    const idModalidad =
      cotizacion.id_modalidad || null;


    const [cotCheck] =
      await connection.query(
        `SELECT
          id_cotizacion

         FROM cotizaciones

         WHERE id_evento = ?

         LIMIT 1`,
        [id]
      );


    if (cotCheck.length > 0) {

      /* ---------------------------------------------------
         ACTUALIZAR COTIZACIÓN EXISTENTE
      --------------------------------------------------- */

      await connection.query(
        `UPDATE cotizaciones

         SET
           id_paquete = ?,
           id_ciudad = ?,
           id_modalidad = ?,
           horas_extra = ?,
           subtotal = ?,
           costo_transporte = ?,
           iva = ?,
           costo_extra_coctel = ?,
           costo_extra_mobiliario = ?,
           total = ?

         WHERE id_evento = ?`,
        [

          evento.id_paquete,

          idCiudad,

          idModalidad,

          horasExtra,

          subtotal,

          costoTransporte,

          iva,

          costoExtraCoctel,

          costoExtraMobiliario,

          total,

          id

        ]
      );

    } else {

      /* ---------------------------------------------------
         SI NO EXISTE COTIZACIÓN, CREARLA
      --------------------------------------------------- */

      const [solCheck] =
        await connection.query(
          `SELECT
            id_solicitud

           FROM solicitudes

           WHERE id_cliente = ?

           ORDER BY id_solicitud DESC

           LIMIT 1`,
          [id_cliente]
        );


      let id_solicitud;


      if (solCheck.length > 0) {

        id_solicitud =
          solCheck[0].id_solicitud;

      } else {

        const [solInsert] =
          await connection.query(
            `INSERT INTO solicitudes
            (
              id_cliente,
              id_paquete,
              fecha_evento,
              cantidad_personas,
              estado
            )

            VALUES
            (?, ?, ?, ?, 'Aprobada')`,
            [

              id_cliente,

              evento.id_paquete,

              evento.fecha_evento,

              evento.numero_personas

            ]
          );


        id_solicitud =
          solInsert.insertId;

      }


      await connection.query(
        `INSERT INTO cotizaciones
        (
          id_solicitud,
          id_cliente,
          id_paquete,
          id_ciudad,
          id_modalidad,
          horas_extra,
          id_evento,
          subtotal,
          costo_transporte,
          iva,
          costo_extra_coctel,
          costo_extra_mobiliario,
          total,
          estado
        )

        VALUES
        (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Aprobada')`,
        [

          id_solicitud,

          id_cliente,

          evento.id_paquete,

          idCiudad,

          idModalidad,

          horasExtra,

          id,

          subtotal,

          costoTransporte,

          iva,

          costoExtraCoctel,

          costoExtraMobiliario,

          total

        ]
      );

    }


    /* -----------------------------------------------------
       5. ACTUALIZAR MOBILIARIO
    ----------------------------------------------------- */

    await connection.query(
      `DELETE FROM evento_mobiliario
       WHERE id_evento = ?`,
      [id]
    );


    if (
      Array.isArray(selectedMobiliarioIds) &&
      selectedMobiliarioIds.length > 0
    ) {

      const values =
        selectedMobiliarioIds.map(
          mobId => [
            id,
            mobId
          ]
        );


      await connection.query(
        `INSERT INTO evento_mobiliario
        (
          id_evento,
          id_mobiliario
        )

        VALUES ?`,
        [values]
      );

    }


    /* -----------------------------------------------------
       6. ACTUALIZAR CÓCTELES
    ----------------------------------------------------- */

    await connection.query(
      `DELETE FROM evento_coctel
       WHERE id_evento = ?`,
      [id]
    );


    if (
      Array.isArray(selectedCocktailIds) &&
      selectedCocktailIds.length > 0
    ) {

      const values =
        selectedCocktailIds.map(
          coctelId => [
            id,
            coctelId
          ]
        );


      await connection.query(
        `INSERT INTO evento_coctel
        (
          id_evento,
          id_coctel
        )

        VALUES ?`,
        [values]
      );

    }


    /* -----------------------------------------------------
       7. COMMIT
    ----------------------------------------------------- */

    await connection.query(
      "COMMIT"
    );


    console.log(
      `[ActualizarEvento-New] Evento ${id} actualizado correctamente`
    );


    return res.status(200).json({

      mensaje:
        "Evento actualizado exitosamente en barfest_new",

      id_evento:
        id

    });


  } catch (error) {

    console.error(
      "Error en actualizarEventoNew:",
      error
    );


    try {

      await connection.query(
        "ROLLBACK"
      );

    } catch (rollbackError) {

      console.error(
        "Error en ROLLBACK:",
        rollbackError
      );

    }


    return res.status(500).json({

      mensaje:
        "Error interno al actualizar el evento",

      error:
        error.message

    });

  }

};