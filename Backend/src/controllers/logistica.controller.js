import conexion from "../config/database.js";

// =========================================================
// INICIALIZAR TABLA LOGÍSTICA
// =========================================================

const inicializarTablaLogistica = async () => {
    try {
        const sql = `
            CREATE TABLE IF NOT EXISTS logistica (
                id_logistica INT(11) NOT NULL AUTO_INCREMENT,
                id_evento INT(11) NOT NULL,

                direccion_exacta VARCHAR(255) NOT NULL,
                referencias TEXT NULL,
                link_maps VARCHAR(255) DEFAULT NULL,
                hora_inicio VARCHAR(20) NOT NULL,
                hora_montaje VARCHAR(20) NOT NULL,
                contacto_nombre VARCHAR(100) NOT NULL,
                contacto_telefono VARCHAR(15) NOT NULL,

                piso VARCHAR(30) NOT NULL DEFAULT 'Planta baja',

                tiene_elevador ENUM('si', 'no', 'no_aplica')
                    NOT NULL DEFAULT 'no_aplica',

                tiene_estacionamiento ENUM('si', 'no')
                    NOT NULL DEFAULT 'si',

                comentarios TEXT NULL,
                fecha_registro TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,

                PRIMARY KEY (id_logistica),
                UNIQUE KEY unique_evento (id_evento),

                CONSTRAINT fk_logistica_evento
                    FOREIGN KEY (id_evento)
                    REFERENCES eventos(id_evento)
                    ON DELETE CASCADE
                    ON UPDATE CASCADE

            ) ENGINE=InnoDB
            DEFAULT CHARSET=utf8mb4
            COLLATE=utf8mb4_general_ci;
        `;

        await conexion.query(sql);

        console.log(
            "Tabla 'logistica' verificada/creada exitosamente."
        );

    } catch (error) {

        console.error(
            "Error al verificar/crear tabla 'logistica':",
            error
        );

    }
};

inicializarTablaLogistica();


// =========================================================
// GET /api/logistica/:id_evento
// =========================================================

export const getLogisticaByEvento = async (req, res) => {

    try {

        const { id_evento } = req.params;

        /*
        =====================================================
        DETERMINAR QUIÉN ESTÁ CONSULTANDO
        =====================================================

        Cliente:
            /api/logistica/37

        Admin viendo cliente:
            /api/logistica/37?id_cliente=15
        */

        const esAdmin =
            req.usuario?.rol === "admin";

        const id_cliente_query =
            req.query.id_cliente;

        let id_cliente;

        if (esAdmin && id_cliente_query) {

            id_cliente = id_cliente_query;

        } else {

            id_cliente = req.usuario?.id;

        }

        if (!id_cliente) {

            return res.status(400).json({
                mensaje: "No se pudo determinar el cliente."
            });

        }


        // =====================================================
        // BUSCAR EVENTO
        // =====================================================

        const [eventoRows] = await conexion.query(
            `
            SELECT
                e.*,
                c.nombre,
                c.apellidos,
                c.telefono
            FROM eventos e
            INNER JOIN clientes c
                ON e.id_cliente = c.id_cliente
            WHERE
                e.id_evento = ?
                AND e.id_cliente = ?
            `,
            [
                id_evento,
                id_cliente
            ]
        );


        if (eventoRows.length === 0) {

            return res.status(404).json({
                mensaje:
                    "El evento no existe o no pertenece a este cliente."
            });

        }


        const ev = eventoRows[0];


        // =====================================================
        // CALCULAR SI SE PUEDE EDITAR
        // =====================================================

        const fechaEvento =
            new Date(ev.fecha_evento);

        const hoy =
            new Date();

        const diferenciaMs =
            fechaEvento.getTime() -
            hoy.getTime();

        const diferenciaDias =
            diferenciaMs /
            (1000 * 60 * 60 * 24);

        const isEditable =
            diferenciaDias > 3;


        // =====================================================
        // BUSCAR INFORMACIÓN LOGÍSTICA
        // =====================================================

        const [logisticaRows] =
            await conexion.query(
                `
                SELECT *
                FROM logistica
                WHERE id_evento = ?
                `,
                [id_evento]
            );


        // =====================================================
        // SI YA EXISTE
        // =====================================================

        if (logisticaRows.length > 0) {

            return res.status(200).json({

                existe: true,

                logistica:
                    logisticaRows[0],

                isEditable

            });

        }


        // =====================================================
        // SI TODAVÍA NO EXISTE
        // =====================================================

        const defaultLogistica = {

            id_evento:
                parseInt(id_evento, 10),

            direccion_exacta: "",

            referencias: "",

            link_maps: "",

            hora_inicio: "",

            hora_montaje: "",

            contacto_nombre: "",

            contacto_telefono: "",

            piso: "",

            tiene_elevador:
                "no_aplica",

            tiene_estacionamiento:
                "si",

            comentarios: ""

        };


        return res.status(200).json({

            existe: false,

            logistica:
                defaultLogistica,

            isEditable

        });

    } catch (error) {

        console.error(
            "[getLogisticaByEvento]",
            error
        );

        return res.status(500).json({
            mensaje:
                "Error al cargar la información logística"
        });

    }

};


// =========================================================
// POST /api/logistica/:id_evento
// =========================================================

export const saveLogistica = async (req, res) => {

    try {

        const { id_evento } =
            req.params;


        // =====================================================
        // DETERMINAR CLIENTE
        // =====================================================

        const esAdmin =
            req.usuario?.rol === "admin";

        const id_cliente_query =
            req.query.id_cliente;

        let id_cliente;

        if (esAdmin && id_cliente_query) {

            id_cliente =
                id_cliente_query;

        } else {

            id_cliente =
                req.usuario?.id;

        }


        if (!id_cliente) {

            return res.status(400).json({
                mensaje:
                    "No se pudo determinar el cliente."
            });

        }


        // =====================================================
        // DATOS
        // =====================================================

        const {
            direccion_exacta,
            referencias,
            link_maps,
            hora_inicio,
            hora_montaje,
            contacto_nombre,
            contacto_telefono,
            piso,
            tiene_elevador,
            tiene_estacionamiento,
            comentarios
        } = req.body;


        // =====================================================
        // VERIFICAR EVENTO
        // =====================================================

        const [eventoRows] =
            await conexion.query(
                `
                SELECT *
                FROM eventos
                WHERE
                    id_evento = ?
                    AND id_cliente = ?
                `,
                [
                    id_evento,
                    id_cliente
                ]
            );


        if (eventoRows.length === 0) {

            return res.status(404).json({
                mensaje:
                    "El evento no existe o no pertenece a este cliente."
            });

        }


        const ev =
            eventoRows[0];


        // =====================================================
        // VALIDAR FECHA
        // =====================================================

        const fechaEvento =
            new Date(ev.fecha_evento);

        const hoy =
            new Date();

        const diferenciaMs =
            fechaEvento.getTime() -
            hoy.getTime();

        const diferenciaDias =
            diferenciaMs /
            (1000 * 60 * 60 * 24);


        if (diferenciaDias <= 3) {

            return res.status(400).json({
                mensaje:
                    "Las modificaciones de logística han sido bloqueadas ya que faltan 3 días o menos para el evento."
            });

        }


        // =====================================================
        // VALIDACIONES
        // =====================================================

        if (
            !direccion_exacta ||
            !direccion_exacta.trim()
        ) {

            return res.status(400).json({
                mensaje:
                    "La dirección exacta es requerida."
            });

        }


        if (
            !contacto_nombre ||
            !contacto_nombre.trim()
        ) {

            return res.status(400).json({
                mensaje:
                    "El nombre del contacto principal es requerido."
            });

        }


        if (
            !contacto_telefono ||
            contacto_telefono
                .replace(/\s+/g, "")
                .length !== 10
        ) {

            return res.status(400).json({
                mensaje:
                    "El teléfono debe contener exactamente 10 dígitos numéricos."
            });

        }


        // =====================================================
        // BUSCAR LOGÍSTICA EXISTENTE
        // =====================================================

        const [logisticaRows] =
            await conexion.query(
                `
                SELECT id_logistica
                FROM logistica
                WHERE id_evento = ?
                `,
                [id_evento]
            );


        // =====================================================
        // ACTUALIZAR
        // =====================================================

        if (logisticaRows.length > 0) {

            const sqlUpdate = `
                UPDATE logistica SET

                    direccion_exacta = ?,
                    referencias = ?,
                    link_maps = ?,
                    hora_inicio = ?,
                    hora_montaje = ?,
                    contacto_nombre = ?,
                    contacto_telefono = ?,
                    piso = ?,
                    tiene_elevador = ?,
                    tiene_estacionamiento = ?,
                    comentarios = ?

                WHERE id_evento = ?
            `;


            await conexion.query(
                sqlUpdate,
                [

                    direccion_exacta.trim(),

                    referencias
                        ? referencias.trim()
                        : "",

                    link_maps
                        ? link_maps.trim()
                        : "",

                    hora_inicio,

                    hora_montaje,

                    contacto_nombre.trim(),

                    contacto_telefono
                        .replace(/\s+/g, ""),

                    piso ||
                    "Planta baja",

                    tiene_elevador ||
                    "no_aplica",

                    tiene_estacionamiento ||
                    "si",

                    comentarios
                        ? comentarios.trim()
                        : "",

                    id_evento

                ]
            );


        } else {


            // =================================================
            // CREAR
            // =================================================

            const sqlInsert = `
                INSERT INTO logistica (

                    id_evento,
                    direccion_exacta,
                    referencias,
                    link_maps,
                    hora_inicio,
                    hora_montaje,
                    contacto_nombre,
                    contacto_telefono,
                    piso,
                    tiene_elevador,
                    tiene_estacionamiento,
                    comentarios

                )

                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;


            await conexion.query(
                sqlInsert,
                [

                    id_evento,

                    direccion_exacta.trim(),

                    referencias
                        ? referencias.trim()
                        : "",

                    link_maps
                        ? link_maps.trim()
                        : "",

                    hora_inicio,

                    hora_montaje,

                    contacto_nombre.trim(),

                    contacto_telefono
                        .replace(/\s+/g, ""),

                    piso ||
                    "Planta baja",

                    tiene_elevador ||
                    "no_aplica",

                    tiene_estacionamiento ||
                    "si",

                    comentarios
                        ? comentarios.trim()
                        : ""

                ]
            );

        }


        return res.status(200).json({
            mensaje:
                "Información logística guardada correctamente."
        });


    } catch (error) {

        console.error(
            "[saveLogistica]",
            error
        );

        return res.status(500).json({
            mensaje:
                "Error interno al guardar la información logística"
        });

    }

};