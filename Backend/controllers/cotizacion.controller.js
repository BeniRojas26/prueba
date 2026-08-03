import conexion from "../config/database.js";


export const generarCotizacion = async (req, res) => {

    try {

        const { id } = req.params;


        // Buscar solicitud
        const [solicitudes] = await conexion.query(
            `
            SELECT *
            FROM solicitudes
            WHERE id_solicitud = ?
            `,
            [id]
        );


        if (solicitudes.length === 0) {

            return res.status(404).json({
                mensaje: "Solicitud no encontrada"
            });

        }


        const solicitud = solicitudes[0];

        // Buscar evento creado para esta solicitud
        const [evento] = await conexion.query(
            `
            SELECT id_evento
            FROM eventos
            WHERE id_cliente = ?
            AND id_paquete = ?
            ORDER BY id_evento DESC
            LIMIT 1
            `,
            [
               solicitud.id_cliente,
               solicitud.id_paquete
            ]
        );


        if (evento.length === 0) {

           return res.status(404).json({
               mensaje: "No se encontró el evento asociado"
            });

        }


        const id_evento = evento[0].id_evento;


        // Validar aprobación

        if (solicitud.estado !== "Aprobada") {

            return res.status(400).json({
                mensaje: "La solicitud aún no ha sido aprobada"
            });

        }



        // Verificar si ya existe cotización

        const [cotizacionExiste] = await conexion.query(
            `
            SELECT *
            FROM cotizaciones
            WHERE id_solicitud = ?
            `,
            [id]
        );


        if (cotizacionExiste.length > 0) {

            return res.status(400).json({
                mensaje: "Esta solicitud ya tiene una cotización"
            });

        }



        // Obtener precio modalidad

        let sqlPrecio;
        let parametros;


        if (solicitud.id_modalidad == 1) {

            sqlPrecio = `
                SELECT precio
                FROM precios_modalidades
                WHERE id_paquete = ?
                AND id_modalidad = ?
            `;

            parametros = [
                solicitud.id_paquete,
                solicitud.id_modalidad
            ];


        } else {


            sqlPrecio = `
                SELECT precio
                FROM precios_modalidades
                WHERE id_paquete = ?
                AND id_modalidad = ?
                AND horas = ?
            `;


            parametros = [
                solicitud.id_paquete,
                solicitud.id_modalidad,
                solicitud.horas
            ];

        }



        const [precio] = await conexion.query(
            sqlPrecio,
            parametros
        );



        if (precio.length === 0) {

            return res.status(404).json({
                mensaje: "No existe precio para esta combinación"
            });

        }



        const precioPersona = Number(precio[0].precio);



        // Obtener transporte

        const [ciudad] = await conexion.query(
            `
            SELECT costo_transporte
            FROM ciudades
            WHERE id_ciudad = ?
            `,
            [solicitud.id_ciudad]
        );


        const costoTransporte = Number(
            ciudad[0].costo_transporte
        );



        // Obtener mobiliario

        const [mobiliario] = await conexion.query(
            `
            SELECT precio_extra
            FROM mobiliario
            WHERE id_mobiliario = ?
            `,
            [solicitud.id_mobiliario]
        );


        const costoMobiliario = Number(
            mobiliario[0].precio_extra
        );



        // Calculos

        const subtotalServicio =
            precioPersona * solicitud.cantidad_personas;


        const subtotal =
            subtotalServicio +
            costoTransporte +
            costoMobiliario;


        const iva =
            subtotal * 0.16;


        const total =
            subtotal + iva;



        // Guardar cotización

        const [resultado] = await conexion.query(
            `
            INSERT INTO cotizaciones
            (
                id_solicitud,
                id_cliente,
                id_paquete,
                id_ciudad,
                id_modalidad,
                id_mobiliario,
                horas,
                id_evento,
                subtotal,
                iva,
                costo_transporte,
                total
            )
            VALUES
            (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `,
            [

                solicitud.id_solicitud,
                solicitud.id_cliente,
                solicitud.id_paquete,
                solicitud.id_ciudad,
                solicitud.id_modalidad,
                solicitud.id_mobiliario,
                solicitud.horas,
                id_evento,
                subtotal,
                iva,
                costoTransporte,
                total

            ]
        );



        return res.status(201).json({

            mensaje:
            "Cotización generada correctamente",

            id_cotizacion:
            resultado.insertId,


            resumen: {

                subtotal,
                iva,
                total

            }

        });



    } catch(error) {

        console.error(error);

        return res.status(500).json({

            mensaje:
            "Error al generar cotización",

            error:
            error.message

        });

    }

};