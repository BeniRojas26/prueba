import db from "../config/database.js";

// ============================================================
// Obtener paquetes disponibles
// ============================================================

export const obtenerPaquetes = async (req, res) => {
    const sql = `
        SELECT
            id_paquete,
            nombre_paquete,
            descripcion,
            precio_bienvenida,
            precio_4_horas,
            precio_6_horas,
            precio_hora_extra,
            imagen,
            popular
        FROM paquetes
        WHERE estado = 'Activo'
    `;

    try {
        const [resultado] = await db.query(sql);
        res.json(resultado);
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al obtener paquetes",
            error: error.message
        });
    }
};

// ============================================================
// Obtener ciudades disponibles
// ============================================================

export const obtenerCiudades = async (req, res) => {
    const sql = `
        SELECT
            id_ciudad,
            nombre_ciudad,
            costo_transporte
        FROM ciudades
        WHERE estado = 'Activo' `;
    try {
        const [resultado] = await db.query(sql);
        res.json(resultado);
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al obtener ciudades",
            error: error.message
        });
    }
};

// ============================================================
// Obtener modalidades disponibles
// ============================================================

export const obtenerModalidades = async (req, res) => {
    const sql = `
        SELECT
            id,
            title,
            description,
            image_url
        FROM landing_modalities
        ORDER BY sort_order ASC`;
    try {
        const [resultado] = await db.query(sql);
        // Mantenemos los nombres que espera el frontend
        const modalidades = resultado.map(modalidad => ({
            id_modalidad: modalidad.id,
            nombre: modalidad.title,
            descripcion: modalidad.description,
            imagen: modalidad.image_url
        }));
        res.json(modalidades);
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al obtener modalidades",
            error: error.message
        });
    }
};

// ============================================================
// Obtener mobiliario
// ============================================================

export const obtenerMobiliario = async (req, res) => {
    const sql = `
        SELECT
            id_mobiliario,
            titulo,
            descripcion,
            imagen,
            capacidad_personas,
            costo,
            disponibilidad
        FROM landing_mobiliario
        WHERE estado = 'Activo'
    `;

    try {
        const [resultado] = await db.query(sql);
        res.json(resultado);
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al obtener mobiliario",
            error: error.message
        });
    }
};

// ============================================================
// Calcular cotización
// ============================================================

export const calcularCotizacion = async (req, res) => {
    const {
        id_ciudad,
        id_paquete,
        id_modalidad,
        horas,
        cantidad_invitados,
        id_mobiliario
    } = req.body;

    console.log("========== DATOS RECIBIDOS ==========");
    console.log({
        id_ciudad,
        id_paquete,
        id_modalidad,
        horas,
        cantidad_invitados,
        id_mobiliario
    });
    console.log("=====================================");

    try {
        // ------------------------------------------------------------
        // Validaciones básicas
        // ------------------------------------------------------------

        if (!id_ciudad || !id_paquete || !id_modalidad || !cantidad_invitados || !id_mobiliario) {
            console.log("❌ FALLÓ VALIDACIÓN INICIAL");

            return res.status(400).json({
                mensaje: "Faltan datos para calcular la cotización.",
                datos_recibidos: {
                    id_ciudad,
                    id_paquete,
                    id_modalidad,
                    horas,
                    cantidad_invitados,
                    id_mobiliario
                }
            });
        }

        // ------------------------------------------------------------
        // Obtener modalidad y determinar las horas
        // ------------------------------------------------------------

        const [modalidad] = await db.query(
            `
                SELECT id, title, description
                FROM landing_modalities
                WHERE id = ?
            `,
            [id_modalidad]
        );

        if (modalidad.length === 0) {
            return res.status(404).json({
                mensaje: "Modalidad no encontrada."
            });
        }

        const nombreModalidad = modalidad[0].title
            .trim()
            .toLowerCase();

        let horasBusqueda;

        if (nombreModalidad.includes("bienvenida")) {
            horasBusqueda = 0;
        } else if (
            nombreModalidad.includes("coctelería") &&
            nombreModalidad.includes("ilimitadas")
        ) {
            if (!horas || Number(horas) < 3 || Number(horas) > 10) {
                console.log("❌ FALLÓ VALIDACIÓN DE HORAS");
                console.log("Horas recibidas:", horas);

                return res.status(400).json({
                    mensaje: "Para esta modalidad debes seleccionar entre 3 y 10 horas."
                });
            }

            horasBusqueda = Number(horas);
        } else {
            return res.status(400).json({
                mensaje: "La modalidad seleccionada no puede cotizarse automáticamente."
            });
        }

        console.log("✅ HORAS PARA BUSCAR TARIFA:", horasBusqueda);

        // ------------------------------------------------------------
        // Buscar tarifa del paquete
        // ------------------------------------------------------------

        const sqlTarifa = `
            SELECT
                precio
            FROM tarifas_paquetes
            WHERE id_paquete = ?
            AND id_modalidad = ?
            AND horas = ?
        `;

        const [tarifa] = await db.query(sqlTarifa, [
            id_paquete,
            id_modalidad,
            horasBusqueda
        ]);
        console.log("🔎 RESULTADO TARIFA:", tarifa);

        if (tarifa.length === 0) {
            console.log("❌ NO SE ENCONTRÓ TARIFA");

            return res.status(404).json({
                mensaje: "No se encontró una tarifa para el paquete, modalidad y horas seleccionadas."
            });
        }

        // ------------------------------------------------------------
        // Precio por persona y cálculo según modalidad
        // ------------------------------------------------------------

        const precioPersona = Number(tarifa[0].precio);
        const cantidadInvitados = Number(cantidad_invitados);

        const esBienvenida = nombreModalidad.includes("bienvenida");

        const cantidadCobrada = esBienvenida
          ? Math.max(50, cantidadInvitados)
          : cantidadInvitados;

        const subtotalBebidas = precioPersona * cantidadCobrada;

        // ------------------------------------------------------------
        // Buscar información del paquete
        // ------------------------------------------------------------

        const sqlPaquete = `
            SELECT
                nombre_paquete
            FROM paquetes
            WHERE id_paquete = ?
        `;

        const [paquete] = await db.query(sqlPaquete, [id_paquete]);

        if (paquete.length === 0) {
            return res.status(404).json({
                mensaje: "Paquete no encontrado."
            });
        }

        // ------------------------------------------------------------
        // Buscar ciudad y transporte
        // ------------------------------------------------------------

        const sqlCiudad = `
            SELECT
                nombre_ciudad,
                costo_transporte
            FROM ciudades
            WHERE id_ciudad = ?
            AND estado = 'Activo'
        `;

        const [ciudad] = await db.query(sqlCiudad, [id_ciudad]);

        if (ciudad.length === 0) {
            return res.status(404).json({
                mensaje: "Ciudad no encontrada o no disponible."
            });
        }

        const costoTransporte = Number(ciudad[0].costo_transporte);

        // ------------------------------------------------------------
        // Buscar mobiliario
        // ------------------------------------------------------------

        const sqlMobiliario = `
            SELECT
                id_mobiliario,
                titulo,
                costo,
                capacidad_personas,
                disponibilidad
            FROM landing_mobiliario
            WHERE id_mobiliario = ?
            AND estado = 'Activo'
        `;

        const [mobiliario] = await db.query(
            sqlMobiliario,
            [id_mobiliario]
        );

        if (mobiliario.length === 0) {
            return res.status(404).json({
                mensaje: "Mobiliario no encontrado o no disponible."
            });
        }

        const datosMobiliario = mobiliario[0];
        const costoMobiliario = Number(datosMobiliario.costo);

        // ------------------------------------------------------------
        // Mensaje de transporte
        // ------------------------------------------------------------

        let mensajeTransporte;

        const esOtraCiudad = ciudad[0].nombre_ciudad.trim().toLowerCase() === "otro";

        if (esOtraCiudad) {
            mensajeTransporte = "El transporte no está considerado. Contáctanos para confirmar cobertura y costo.";
        } else if (costoTransporte === 0) {
            mensajeTransporte = "Transporte incluido";
        } else {
            mensajeTransporte = "El transporte se incluyó a la cuenta";
        }

        // ------------------------------------------------------------
        // Totales
        // ------------------------------------------------------------

        const subtotal =
            subtotalBebidas +
            costoTransporte +
            costoMobiliario;

        const iva = subtotal * 0.16;
        const total = subtotal + iva;

        // ------------------------------------------------------------
        // Respuesta
        // ------------------------------------------------------------

        res.json({
            evento: {
                ciudad: ciudad[0].nombre_ciudad,
                cantidad_invitados: cantidadInvitados
            },
            servicio: {
                paquete: paquete[0].nombre_paquete,
                modalidad: modalidad[0].title,
                horas: esBienvenida ? "No aplica" : horasBusqueda,
                precio_persona: precioPersona,
                cantidad_cobrada: cantidadCobrada
            },
            extras: {
                transporte: {
                    mensaje: mensajeTransporte,
                    costo: esOtraCiudad ? null : costoTransporte,
                    por_confirmar: esOtraCiudad
                },
                mobiliario: {
                    nombre: datosMobiliario.titulo,
                    capacidad_personas: datosMobiliario.capacidad_personas,
                    costo: costoMobiliario,
                    disponibilidad: datosMobiliario.disponibilidad
                }
            },
            totales: {
                subtotal: Number(subtotal.toFixed(2)),
                iva: Number(iva.toFixed(2)),
                total: Number(total.toFixed(2))
            }
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al calcular la cotización.",
            error: error.message
        });
    }
};
