import conexionBarfestNew from "../config/database_barfest_new.js";
import bcrypt from "bcrypt";


/* =========================================================
   OBTENER PAQUETES
========================================================= */

export const getPaquetesNew = async (req, res) => {

  try {

    const [resultado] = await conexionBarfestNew.query(`
      SELECT *
      FROM paquetes
      WHERE estado = 'Activo'
      ORDER BY id_paquete ASC
    `);

    return res.status(200).json(resultado);

  } catch (error) {

    console.error(
      "Error en getPaquetesNew:",
      error
    );

    return res.status(500).json({
      mensaje: "Error al obtener paquetes de barfest_new",
      error: error.message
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

        GROUP_CONCAT(
          DISTINCT cp.id_paquete
          ORDER BY cp.id_paquete
        ) AS paquetes_ids

      FROM cocteles c

      LEFT JOIN cocteles_paquetes cp
        ON c.id_coctel = cp.id_coctel

      GROUP BY
        c.id_coctel,
        c.nombre_coctel,
        c.descripcion,
        c.ingredientes,
        c.imagen,
        c.disponibilidad,
        c.categoria,
        c.sabores

      ORDER BY c.id_coctel ASC
    `;

    const [resultado] =
      await conexionBarfestNew.query(sql);

    const formatted =
      resultado.map(item => ({

        ...item,

        paquetes_ids:
          item.paquetes_ids
            ? item.paquetes_ids
              .split(",")
              .map(Number)
            : []

      }));

    return res.status(200).json(formatted);

  } catch (error) {

    console.error(
      "Error en getCoctelesNew:",
      error
    );

    return res.status(500).json({

      mensaje:
        "Error al obtener los cócteles de barfest_new",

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
          `
          SELECT
            id_cliente,
            nombre,
            apellidos,
            correo,
            telefono,
            usuario,
            rol,
            estado_cliente

          FROM clientes

          WHERE correo = ?

          LIMIT 1
          `,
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
          `
          SELECT
            id_cliente,
            nombre,
            apellidos,
            correo,
            telefono,
            usuario,
            rol,
            estado_cliente

          FROM clientes

          WHERE telefono = ?

          LIMIT 1
          `,
          [telefono.trim()]
        );


      if (resultado.length > 0) {

        cliente =
          resultado[0];

      }

    }


    /* -----------------------------------------------------
       CLIENTE NO ENCONTRADO
    ----------------------------------------------------- */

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
   CREAR EVENTO COMPLETO
========================================================= */

export const crearEventoCompleto = async (req, res) => {

  const connection =
    conexionBarfestNew;


  try {

    const {

      cliente,

      evento,

      selectedMobiliarioIds,

      selectedCocktailIds,

      cotizacion

    } = req.body;


    console.log(
      "===================================="
    );

    console.log(
      "CREAR EVENTO - BODY RECIBIDO:"
    );

    console.log(
      JSON.stringify(
        req.body,
        null,
        2
      )
    );

    console.log(
      "===================================="
    );


    /* =====================================================
       VALIDAR DATOS PRINCIPALES
    ===================================================== */

    if (
      !cliente ||
      !evento ||
      !cotizacion
    ) {

      return res.status(400).json({

        mensaje:
          "Datos del formulario incompletos"

      });

    }


    if (
      !cliente.nombre ||
      !cliente.correo ||
      !cliente.usuario
    ) {

      return res.status(400).json({

        mensaje:
          "Los datos del cliente son obligatorios"

      });

    }


    if (
      !evento.id_paquete ||
      !evento.fecha_evento ||
      !evento.numero_personas
    ) {

      return res.status(400).json({

        mensaje:
          "Los datos principales del evento son obligatorios"

      });

    }

    const valCopeo = String(evento.copeo_cuba !== undefined ? evento.copeo_cuba : (evento.copeoCuba !== undefined ? evento.copeoCuba : "no agregado")).trim().toLowerCase();
    if (valCopeo !== "agregado" && valCopeo !== "no agregado") {
      return res.status(400).json({ mensaje: "El valor de copeo_cuba debe ser 'agregado' o 'no agregado'." });
    }

    const linkAnticipo = evento.link_anticipo !== undefined ? evento.link_anticipo : (evento.linkAnticipo !== undefined ? evento.linkAnticipo : null);
    const linkLiquidacion = evento.link_liquidacion !== undefined ? evento.link_liquidacion : (evento.linkLiquidacion !== undefined ? evento.linkLiquidacion : null);

    const isValidUrl = (urlStr) => {
      if (!urlStr || urlStr.trim() === "") return true;
      try {
        new URL(urlStr);
        return true;
      } catch {
        return false;
      }
    };

    if (linkAnticipo && !isValidUrl(linkAnticipo)) {
      return res.status(400).json({ mensaje: "El enlace de anticipo no es una URL válida." });
    }
    if (linkLiquidacion && !isValidUrl(linkLiquidacion)) {
      return res.status(400).json({ mensaje: "El enlace de liquidación no es una URL válida." });
    }


    if (
      cotizacion.total === undefined ||
      cotizacion.total === null ||
      cotizacion.total === ""
    ) {

      return res.status(400).json({

        mensaje:
          "El total de la cotización es obligatorio"

      });

    }


    /* =====================================================
       INICIAR TRANSACCIÓN
    ===================================================== */

    await connection.query(
      "START TRANSACTION"
    );


    /* =====================================================
       1. BUSCAR O CREAR CLIENTE
    ===================================================== */

    let id_cliente = null;


    /*
      IMPORTANTE:

      Aquí solamente buscamos al cliente.

      NO actualizamos sus datos.

      Si existe por correo o teléfono,
      reutilizamos su id_cliente.
    */

    const [
      clienteExistente
    ] =
      await connection.query(
        `
        SELECT
          id_cliente,
          nombre,
          apellidos,
          correo,
          telefono,
          usuario

        FROM clientes

        WHERE
          correo = ?
          OR telefono = ?

        LIMIT 1
        `,
        [
          cliente.correo.trim(),
          cliente.telefono
            ? cliente.telefono.trim()
            : ""
        ]
      );


    /* =====================================================
       CLIENTE EXISTENTE
    ===================================================== */

    if (
      clienteExistente.length > 0
    ) {

      id_cliente =
        clienteExistente[0].id_cliente;


      console.log(
        `[CrearEvento-New] Cliente existente ID: ${id_cliente}`
      );


      console.log(
        "[CrearEvento-New] Se reutilizará el cliente sin modificar sus datos"
      );

    }


    /* =====================================================
       CLIENTE NUEVO
    ===================================================== */

    else {

      /*
        Antes de crear el cliente comprobamos
        que el usuario tampoco esté ocupado.
      */

      const [
        usuarioExistente
      ] =
        await connection.query(
          `
          SELECT
            id_cliente

          FROM clientes

          WHERE usuario = ?

          LIMIT 1
          `,
          [
            cliente.usuario.trim()
          ]
        );


      if (
        usuarioExistente.length > 0
      ) {

        await connection.query(
          "ROLLBACK"
        );


        return res.status(409).json({

          mensaje:
            "El nombre de usuario ya está registrado"

        });

      }


      /*
        Para un cliente nuevo sí necesitamos contraseña.
      */

      if (
        !cliente.password ||
        cliente.password.trim() === ""
      ) {

        await connection.query(
          "ROLLBACK"
        );


        return res.status(400).json({

          mensaje:
            "La contraseña es obligatoria para crear un cliente nuevo"

        });

      }


      /*
        Encriptar contraseña.
      */

      const hashContrasena =
        await bcrypt.hash(
          cliente.password,
          10
        );


      /*
        Crear cliente.
      */

      const [
        nuevoCliente
      ] =
        await connection.query(
          `
          INSERT INTO clientes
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

          VALUES
          (
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            'cliente',
            'Activo'
          )
          `,
          [
            cliente.nombre,
            cliente.apellidos || "",
            cliente.correo.trim(),
            cliente.telefono
              ? cliente.telefono.trim()
              : "",
            cliente.usuario.trim(),
            hashContrasena
          ]
        );


      id_cliente =
        nuevoCliente.insertId;


      console.log(
        `[CrearEvento-New] Nuevo cliente creado ID: ${id_cliente}`
      );

    }


    /* =====================================================
       2. DATOS DE COTIZACIÓN
    ===================================================== */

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


    const idCiudad =
      cotizacion.id_ciudad ||
      null;


    const idModalidad =
      cotizacion.id_modalidad ||
      null;


    const horasExtra =
      parseInt(
        cotizacion.horas_extra || 0,
        10
      );


    /* =====================================================
       3. CANTIDAD REAL DE CÓCTELES
    ===================================================== */

    const cantidadCocteles =
      parseInt(
        evento.cantidad_cocteles || 0,
        10
      );


    /* =====================================================
       4. CREAR SOLICITUD
    ===================================================== */

    const [
      nuevaSolicitud
    ] =
      await connection.query(
        `
        INSERT INTO solicitudes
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

        VALUES
        (
          ?,
          ?,
          ?,
          ?,
          ?,
          ?,
          ?,
          ?,
          ?,
          'Aprobada',
          ?,
          ?,
          ?
        )
        `,
        [
          id_cliente,
          cliente.nombre,
          cliente.apellidos || "",
          cliente.correo,
          cliente.telefono || "",
          evento.id_paquete,
          evento.numero_personas,
          evento.fecha_evento,
          evento.tipo_evento || "",
          idModalidad,
          evento.horas_servicio || 0,
          total
        ]
      );


    const id_solicitud =
      nuevaSolicitud.insertId;


    console.log(
      `[CrearEvento-New] Solicitud creada ID: ${id_solicitud}`
    );


    /* =====================================================
       5. CREAR EVENTO
    ===================================================== */

    const [
      nuevoEvento
    ] =
      await connection.query(
        `
        INSERT INTO eventos
        (
          id_cliente,
          id_paquete,
          fecha_evento,
          ubicacion,
          numero_personas,
          cantidad_cocteles,
          horas_servicio,
          estado_evento,
          tipo_evento,
          copeo_cuba,
          link_anticipo,
          link_liquidacion
        )

        VALUES
        (
          ?,
          ?,
          ?,
          ?,
          ?,
          ?,
          ?,
          'Confirmado',
          ?,
          ?,
          ?,
          ?
        )
        `,
        [
          id_cliente,
          evento.id_paquete,
          evento.fecha_evento,
          evento.ubicacion || "",
          evento.numero_personas,
          cantidadCocteles,
          evento.horas_servicio || 0,
          evento.tipo_evento || "",
          valCopeo,
          linkAnticipo || null,
          linkLiquidacion || null
        ]
      );


    const id_evento =
      nuevoEvento.insertId;


    console.log(
      `[CrearEvento-New] Evento creado ID: ${id_evento}`
    );


    /* =====================================================
       6. GUARDAR MOBILIARIO
    ===================================================== */

    if (
      Array.isArray(
        selectedMobiliarioIds
      ) &&
      selectedMobiliarioIds.length > 0
    ) {

      const values =
        selectedMobiliarioIds.map(
          id_mobiliario => [
            id_evento,
            id_mobiliario
          ]
        );


      await connection.query(
        `
        INSERT INTO evento_mobiliario
        (
          id_evento,
          id_mobiliario
        )

        VALUES ?
        `,
        [values]
      );


      console.log(
        `[CrearEvento-New] ${selectedMobiliarioIds.length} mobiliarios asociados`
      );

    }


    /* =====================================================
       7. GUARDAR CÓCTELES
    ===================================================== */

    if (
      Array.isArray(
        selectedCocktailIds
      ) &&
      selectedCocktailIds.length > 0
    ) {

      const values =
        selectedCocktailIds.map(
          id_coctel => [
            id_evento,
            id_coctel
          ]
        );


      await connection.query(
        `
        INSERT INTO evento_coctel
        (
          id_evento,
          id_coctel
        )

        VALUES ?
        `,
        [values]
      );


      console.log(
        `[CrearEvento-New] ${selectedCocktailIds.length} cócteles asociados`
      );

    }


    /* =====================================================
       8. CREAR COTIZACIÓN
    ===================================================== */

    await connection.query(
      `
      INSERT INTO cotizaciones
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

      VALUES
      (
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        'Aprobada'
      )
      `,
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
      `[CrearEvento-New] Cotización creada para evento ${id_evento}`
    );


    /* =====================================================
       9. COMMIT
    ===================================================== */

    await connection.query(
      "COMMIT"
    );


    console.log(
      "[CrearEvento-New] TRANSACCIÓN COMPLETADA"
    );


    return res.status(201).json({

      mensaje:
        "Evento creado exitosamente en barfest_new",

      id_evento,

      id_cliente,

      id_solicitud

    });


  } catch (error) {

    console.error(
      "[CrearEvento-New] ERROR:",
      error
    );


    try {

      await connection.query(
        "ROLLBACK"
      );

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
          e.copeo_cuba,
          e.link_anticipo,
          e.link_liquidacion,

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

        ORDER BY
          e.fecha_registro DESC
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
            evento.anticipo_pagado,

          copeo_cuba:
            evento.copeo_cuba,

          link_anticipo:
            evento.link_anticipo,

          link_liquidacion:
            evento.link_liquidacion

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


    return res.status(200).json(
      resultado
    );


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
   OBTENER DETALLE DE EVENTO
========================================================= */

export const getEventoDetalleNew = async (
  req,
  res
) => {

  const { id } =
    req.params;


  try {

    /* =====================================================
       1. EVENTO + CLIENTE
    ===================================================== */

    const [
      eventRows
    ] =
      await conexionBarfestNew.query(
        `
        SELECT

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
          e.copeo_cuba,
          e.link_anticipo,
          e.link_liquidacion,

          c.nombre,
          c.apellidos,
          c.correo,
          c.telefono,
          c.usuario

        FROM eventos e

        INNER JOIN clientes c
          ON e.id_cliente = c.id_cliente

        WHERE e.id_evento = ?

        LIMIT 1
        `,
        [id]
      );


    if (
      eventRows.length === 0
    ) {

      return res.status(404).json({

        mensaje:
          "Evento no encontrado"

      });

    }


    const eventData =
      eventRows[0];


    /* =====================================================
       2. COTIZACIÓN
    ===================================================== */

    const [
      cotizationRows
    ] =
      await conexionBarfestNew.query(
        `
        SELECT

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

        ORDER BY
          id_cotizacion DESC

        LIMIT 1
        `,
        [id]
      );


    const cotizacion =
      cotizationRows[0] ||
      null;


    /* =====================================================
       3. MOBILIARIO
    ===================================================== */

    const [
      mobiliarioRows
    ] =
      await conexionBarfestNew.query(
        `
        SELECT
          id_mobiliario

        FROM evento_mobiliario

        WHERE id_evento = ?
        `,
        [id]
      );


    const selectedMobiliarioIds =
      mobiliarioRows.map(
        item =>
          item.id_mobiliario
      );


    /* =====================================================
       4. CÓCTELES
    ===================================================== */

    const [
      coctelesRows
    ] =
      await conexionBarfestNew.query(
        `
        SELECT
          id_coctel

        FROM evento_coctel

        WHERE id_evento = ?
        `,
        [id]
      );


    const selectedCocktailIds =
      coctelesRows.map(
        item =>
          item.id_coctel
      );


    /* =====================================================
       5. RESPUESTA
    ===================================================== */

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
          eventData.anticipo_pagado,

        copeo_cuba:
          eventData.copeo_cuba,

        link_anticipo:
          eventData.link_anticipo,

        link_liquidacion:
          eventData.link_liquidacion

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

export const actualizarEventoNew = async (
  req,
  res
) => {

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

    /* =====================================================
       VALIDACIÓN
    ===================================================== */

    if (
      !cliente ||
      !evento ||
      !cotizacion
    ) {

      return res.status(400).json({

        mensaje:
          "Datos incompletos para actualizar el evento"

      });

    }

    const valCopeo = String(evento.copeo_cuba !== undefined ? evento.copeo_cuba : (evento.copeoCuba !== undefined ? evento.copeoCuba : "no agregado")).trim().toLowerCase();
    if (valCopeo !== "agregado" && valCopeo !== "no agregado") {
      return res.status(400).json({ mensaje: "El valor de copeo_cuba debe ser 'agregado' o 'no agregado'." });
    }

    const linkAnticipo = evento.link_anticipo !== undefined ? evento.link_anticipo : (evento.linkAnticipo !== undefined ? evento.linkAnticipo : null);
    const linkLiquidacion = evento.link_liquidacion !== undefined ? evento.link_liquidacion : (evento.linkLiquidacion !== undefined ? evento.linkLiquidacion : null);

    const isValidUrl = (urlStr) => {
      if (!urlStr || urlStr.trim() === "") return true;
      try {
        new URL(urlStr);
        return true;
      } catch {
        return false;
      }
    };

    if (linkAnticipo && !isValidUrl(linkAnticipo)) {
      return res.status(400).json({ mensaje: "El enlace de anticipo no es una URL válida." });
    }
    if (linkLiquidacion && !isValidUrl(linkLiquidacion)) {
      return res.status(400).json({ mensaje: "El enlace de liquidación no es una URL válida." });
    }


    /* =====================================================
       TRANSACCIÓN
    ===================================================== */

    await connection.query(
      "START TRANSACTION"
    );


    /* =====================================================
       1. BUSCAR EVENTO
    ===================================================== */

    const [
      eventCheck
    ] =
      await connection.query(
        `
        SELECT
          id_cliente

        FROM eventos

        WHERE id_evento = ?

        LIMIT 1
        `,
        [id]
      );


    if (
      eventCheck.length === 0
    ) {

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


    /*
      IMPORTANTE:

      NO actualizamos clientes aquí.

      El cliente es una entidad independiente
      de los eventos.

      Solamente actualizamos la información
      propia del evento.
    */


    /* =====================================================
       2. CANTIDAD DE CÓCTELES
    ===================================================== */

    const cantidadCocteles =
      parseInt(
        evento.cantidad_cocteles || 0,
        10
      );


    /* =====================================================
       3. ACTUALIZAR EVENTO
    ===================================================== */

    await connection.query(
      `
      UPDATE eventos

      SET
        id_paquete = ?,
        fecha_evento = ?,
        ubicacion = ?,
        numero_personas = ?,
        cantidad_cocteles = ?,
        horas_servicio = ?,
        tipo_evento = ?,
        copeo_cuba = ?,
        link_anticipo = ?,
        link_liquidacion = ?

      WHERE id_evento = ?
      `,
      [

        evento.id_paquete,

        evento.fecha_evento,

        evento.ubicacion || "",

        evento.numero_personas,

        cantidadCocteles,

        evento.horas_servicio || 0,

        evento.tipo_evento || "",

        valCopeo,

        linkAnticipo || null,

        linkLiquidacion || null,

        id

      ]
    );


    /* =====================================================
       4. DATOS COTIZACIÓN
    ===================================================== */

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
        cotizacion.horas_extra || 0,
        10
      );


    const idCiudad =
      cotizacion.id_ciudad ||
      null;


    const idModalidad =
      cotizacion.id_modalidad ||
      null;


    /* =====================================================
       5. BUSCAR COTIZACIÓN
    ===================================================== */

    const [
      cotCheck
    ] =
      await connection.query(
        `
        SELECT
          id_cotizacion

        FROM cotizaciones

        WHERE id_evento = ?

        LIMIT 1
        `,
        [id]
      );


    if (
      cotCheck.length > 0
    ) {

      /* ---------------------------------------------------
         ACTUALIZAR COTIZACIÓN
      --------------------------------------------------- */

      await connection.query(
        `
        UPDATE cotizaciones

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

        WHERE id_evento = ?
        `,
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

    }

    else {

      /* ---------------------------------------------------
         BUSCAR SOLICITUD
      --------------------------------------------------- */

      const [
        solCheck
      ] =
        await connection.query(
          `
          SELECT
            id_solicitud

          FROM solicitudes

          WHERE id_cliente = ?

          ORDER BY
            id_solicitud DESC

          LIMIT 1
          `,
          [id_cliente]
        );


      let id_solicitud;


      if (
        solCheck.length > 0
      ) {

        id_solicitud =
          solCheck[0].id_solicitud;

      }

      else {

        /* -----------------------------------------------
           CREAR SOLICITUD DE RESPALDO
        ----------------------------------------------- */

        const [
          solInsert
        ] =
          await connection.query(
            `
            INSERT INTO solicitudes
            (
              id_cliente,
              id_paquete,
              fecha_evento,
              cantidad_personas,
              estado
            )

            VALUES
            (
              ?,
              ?,
              ?,
              ?,
              'Aprobada'
            )
            `,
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


      /* -----------------------------------------------
         CREAR COTIZACIÓN
      ----------------------------------------------- */

      await connection.query(
        `
        INSERT INTO cotizaciones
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
        (
          ?,
          ?,
          ?,
          ?,
          ?,
          ?,
          ?,
          ?,
          ?,
          ?,
          ?,
          ?,
          ?,
          'Aprobada'
        )
        `,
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


    /* =====================================================
       6. ACTUALIZAR MOBILIARIO
    ===================================================== */

    await connection.query(
      `
      DELETE FROM evento_mobiliario

      WHERE id_evento = ?
      `,
      [id]
    );


    if (
      Array.isArray(
        selectedMobiliarioIds
      ) &&
      selectedMobiliarioIds.length > 0
    ) {

      const values =
        selectedMobiliarioIds.map(
          id_mobiliario => [
            id,
            id_mobiliario
          ]
        );


      await connection.query(
        `
        INSERT INTO evento_mobiliario
        (
          id_evento,
          id_mobiliario
        )

        VALUES ?
        `,
        [values]
      );

    }


    /* =====================================================
       7. ACTUALIZAR CÓCTELES
    ===================================================== */

    await connection.query(
      `
      DELETE FROM evento_coctel

      WHERE id_evento = ?
      `,
      [id]
    );


    if (
      Array.isArray(
        selectedCocktailIds
      ) &&
      selectedCocktailIds.length > 0
    ) {

      const values =
        selectedCocktailIds.map(
          id_coctel => [
            id,
            id_coctel
          ]
        );


      await connection.query(
        `
        INSERT INTO evento_coctel
        (
          id_evento,
          id_coctel
        )

        VALUES ?
        `,
        [values]
      );

    }


    /* =====================================================
       8. COMMIT
    ===================================================== */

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

/* =========================================================
   OBTENER EVENTO POR CLIENTE
========================================================= */

export const getEventoPorClienteNew = async (req, res) => {

  const { id_cliente } = req.params;

  try {

    if (!id_cliente) {
      return res.status(400).json({
        mensaje: "El id_cliente es obligatorio"
      });
    }

    /* =====================================================
       1. EVENTO + CLIENTE + PAQUETE
    ===================================================== */

    const [eventRows] = await conexionBarfestNew.query(
      `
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

        p.nombre_paquete

      FROM eventos e

      INNER JOIN clientes c
        ON e.id_cliente = c.id_cliente

      LEFT JOIN paquetes p
        ON e.id_paquete = p.id_paquete

      WHERE e.id_cliente = ?

      ORDER BY e.fecha_registro DESC

      LIMIT 1
      `,
      [id_cliente]
    );

    /* =====================================================
       2. SI NO TIENE EVENTOS
    ===================================================== */

    if (eventRows.length === 0) {

      return res.status(404).json({
        existe: false,
        mensaje: "Este cliente no tiene eventos registrados"
      });

    }

    const eventData = eventRows[0];

    const id_evento = eventData.id_evento;

    /* =====================================================
       3. OBTENER COTIZACIÓN
    ===================================================== */

    const [cotizacionRows] =
      await conexionBarfestNew.query(
        `
        SELECT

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

        LIMIT 1
        `,
        [id_evento]
      );

    const cotizacion =
      cotizacionRows.length > 0
        ? cotizacionRows[0]
        : null;

    /* =====================================================
       4. OBTENER MOBILIARIO
    ===================================================== */

    const [mobiliarioRows] =
      await conexionBarfestNew.query(
        `
        SELECT
          id_mobiliario

        FROM evento_mobiliario

        WHERE id_evento = ?
        `,
        [id_evento]
      );

    const selectedMobiliarioIds =
      mobiliarioRows.map(
        item => item.id_mobiliario
      );

    /* =====================================================
       5. OBTENER CÓCTELES
    ===================================================== */

    const [coctelesRows] =
      await conexionBarfestNew.query(
        `
        SELECT
          id_coctel

        FROM evento_coctel

        WHERE id_evento = ?
        `,
        [id_evento]
      );

    const selectedCocktailIds =
      coctelesRows.map(
        item => item.id_coctel
      );

    /* =====================================================
       6. RESPUESTA
    ===================================================== */

    return res.status(200).json({

      existe: true,

      id_evento,

      id_cliente:
        eventData.id_cliente,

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

        id_evento:
          eventData.id_evento,

        id_paquete:
          eventData.id_paquete,

        paquete:
          eventData.nombre_paquete,

        fecha_evento:
          eventData.fecha_evento,

        tipo_evento:
          eventData.tipo_evento,

        ubicacion:
          eventData.ubicacion,

        numero_personas:
          eventData.numero_personas,

        horas_servicio:
          eventData.horas_servicio,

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
      "[getEventoPorClienteNew] ERROR:",
      error
    );

    return res.status(500).json({

      mensaje:
        "Error al obtener el evento del cliente",

      error:
        error.message

    });

  }

};