import db from "../config/database.js";


// Obtener paquetes disponibles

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


// Obtener ciudades disponibles
export const obtenerCiudades = async (req, res) => {

    const sql = `
        SELECT
            id_ciudad,
            nombre,
            costo_transporte
        FROM ciudades
        WHERE disponible = 1
    `;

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


// Obtener modalidades disponibles 

export const obtenerModalidades = async (req, res) => {

    const sql = `
        SELECT
            id_modalidad,
            nombre,
            descripcion,
            imagen
        FROM modalidades
        WHERE disponibilidad = 1
    `;

    try {

        const [resultado] = await db.query(sql);

        res.json(resultado);

    } catch (error) {

        res.status(500).json({
            mensaje: "Error al obtener modalidades",
            error: error.message
        });

    }

};



// Obtener mobiliario

export const obtenerMobiliario = async (req, res) => {

    const sql = `
        SELECT
            id_mobiliario,
            nombre,
            descripcion,
            precio_extra,
            imagen,
            capacidad_personas
        FROM mobiliario
        WHERE disponibilidad <> 'No disponible'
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

// Calcular cotización 
export const calcularCotizacion = async (req, res) => {

    const {
        id_ciudad,
        id_paquete,
        id_modalidad,
        horas,
        cantidad_invitados,
        id_mobiliario
    } = req.body;

    try {

        let sql;
        let parametros;


        // Buscar precio según modalidad
        if (id_modalidad == 1) {

            sql = `
                SELECT precio
                FROM precios_modalidades
                WHERE id_paquete = ?
                AND id_modalidad = ?
            `;

            parametros = [id_paquete, id_modalidad];

        } else {

            sql = `
                SELECT precio
                FROM precios_modalidades
                WHERE id_paquete = ?
                AND id_modalidad = ?
                AND horas = ?
            `;

            parametros = [id_paquete, id_modalidad, horas];

        }


        const [resultado] = await db.query(sql, parametros);


        if (resultado.length === 0) {

            return res.status(404).json({
                mensaje: "No se encontró un precio para la combinación seleccionada."
            });

        }

        // Buscar información del paquete
        const sqlPaquete = `
            SELECT nombre_paquete
            FROM paquetes
            WHERE id_paquete = ?
        `;

        const [paquete] = await db.query(sqlPaquete, [id_paquete]);


        if (paquete.length === 0) {

            return res.status(404).json({
                mensaje: "Paquete no encontrado."
            });

        }



        // Buscar información de la modalidad
        const sqlModalidad = `
            SELECT nombre
            FROM modalidades
            WHERE id_modalidad = ?
        `;

        const [modalidad] = await db.query(sqlModalidad, [id_modalidad]);


        if (modalidad.length === 0) {

            return res.status(404).json({
                mensaje: "Modalidad no encontrada."
            });

        }


        // Precio por persona
        const precioPersona = Number(resultado[0].precio);


        // Costo de bebidas / modalidad
        const subtotalBebidas = precioPersona * cantidad_invitados;



        // Buscar costo de transporte
        const sqlCiudad = `
            SELECT 
                nombre,
                costo_transporte
            FROM ciudades
            WHERE id_ciudad = ?
        `;


        const [ciudad] = await db.query(sqlCiudad, [id_ciudad]);



        if (ciudad.length === 0) {

            return res.status(404).json({
                mensaje: "Ciudad no encontrada."
            });

        }



        const costoTransporte = Number(ciudad[0].costo_transporte);

        //Buscar costo de mobiliario
        const sqlMobiliario = `
            SELECT
                nombre,
                precio_extra
            FROM mobiliario
            WHERE id_mobiliario = ?
        `;


        const [mobiliario] = await db.query(sqlMobiliario, [id_mobiliario]);


        if (mobiliario.length === 0) {

            return res.status(404).json({
                mensaje: "Mobiliario no encontrado."
            });

        }


        const costoMobiliario = Number(mobiliario[0].precio_extra);




        // Mensaje para mostrar en resumen
        let mensajeTransporte;


        if (costoTransporte === 0) {

            mensajeTransporte = "Transporte incluido";

        } else {

            mensajeTransporte = "El transporte se incluyó a la cuenta";

        }



        // Total sin IVA
        const subtotal = subtotalBebidas + costoTransporte + costoMobiliario;

        //IVA
        const iva = subtotal * 0.16;

        //Total con IVA

        const total = subtotal + iva;



        res.json({

            evento: {

                ciudad: ciudad[0].nombre,

                cantidad_invitados

            },


            servicio: {

                paquete: paquete[0].nombre_paquete,

                modalidad: modalidad[0].nombre,

                horas: horas || "No aplica",

                precio_persona: precioPersona

            },


            extras: {

                transporte: {



                    mensaje: mensajeTransporte

                },


                mobiliario: {

                    nombre: mobiliario[0].nombre,

                    costo: costoMobiliario

                }

            },


            totales: {

                subtotal: subtotal,

                iva: iva,

                total: total

            }


        });



    } catch (error) {

        res.status(500).json({

            mensaje: "Error al calcular la cotización.",
            error: error.message

        });

    }

};