import conexion from "../config/database.js";

export const getDashboard = async (req, res) => {

    try {

        const { actual, comparar } = req.query;

        const anioActual = Number(actual) || new Date().getFullYear();
        const anioComparar = Number(comparar) || anioActual - 1;

        // CLIENTES
        const [clientes] = await conexion.query(`
            SELECT COUNT(*) AS total
            FROM clientes
            WHERE rol = 'cliente'
        `);


        // INGRESOS TOTALES
        const [ingresosAnual] = await conexion.query(`
            SELECT IFNULL(SUM(monto),0) AS total
            FROM pagos
            WHERE estado_pago = 'Confirmado'
        `);


        // INGRESOS DEL MES
        const [ingresosMensual] = await conexion.query(`
            SELECT IFNULL(SUM(monto),0) AS total
            FROM pagos
            WHERE estado_pago = 'Confirmado'
            AND MONTH(fecha_pago)=MONTH(CURDATE())
            AND YEAR(fecha_pago)=YEAR(CURDATE())
        `);



        // EVENTOS PRÓXIMOS
        const [eventos] = await conexion.query(`
            SELECT
                e.id_evento,
                CONCAT(c.nombre,' ',c.apellidos) AS cliente,
                e.fecha_evento AS fecha,
                p.nombre_paquete AS paquete,
                e.estado_evento AS estado

            FROM eventos e

            INNER JOIN clientes c
            ON e.id_cliente=c.id_cliente

            LEFT JOIN paquetes p
            ON e.id_paquete=p.id_paquete

            WHERE e.fecha_evento >= CURDATE()

            ORDER BY e.fecha_evento ASC

            LIMIT 4
        `);



        // COTIZACIONES RECIENTES
        const [cotizaciones] = await conexion.query(`
            SELECT
                co.id_cotizacion,
                CONCAT(c.nombre,' ',c.apellidos) AS cliente,
                c.telefono,
                co.total AS monto,
                co.estado,
                co.fecha_cotizacion AS fecha

            FROM cotizaciones co

            INNER JOIN clientes c
            ON co.id_cliente=c.id_cliente

            ORDER BY co.fecha_cotizacion DESC

            LIMIT 4
        `);

        // INGRESOS POR MES PARA GRÁFICA
        await conexion.query("SET lc_time_names = 'es_ES'");
        const [ingresosGrafica] = await conexion.query(`

SELECT 
    meses.numero_mes,
    meses.mes,

    IFNULL(SUM(
        CASE 
            WHEN YEAR(p.fecha_pago) = ?
            THEN p.monto
            ELSE 0
        END
    ),0) AS comparar,


    IFNULL(SUM(
        CASE 
            WHEN YEAR(p.fecha_pago) = ?
            THEN p.monto
            ELSE 0
        END
    ),0) AS actual


FROM (

    SELECT 1 AS numero_mes, 'enero' AS mes
    UNION ALL SELECT 2, 'febrero'
    UNION ALL SELECT 3, 'marzo'
    UNION ALL SELECT 4, 'abril'
    UNION ALL SELECT 5, 'mayo'
    UNION ALL SELECT 6, 'junio'
    UNION ALL SELECT 7, 'julio'
    UNION ALL SELECT 8, 'agosto'
    UNION ALL SELECT 9, 'septiembre'
    UNION ALL SELECT 10, 'octubre'
    UNION ALL SELECT 11, 'noviembre'
    UNION ALL SELECT 12, 'diciembre'

) AS meses


LEFT JOIN pagos p
ON MONTH(p.fecha_pago)=meses.numero_mes
AND p.estado_pago='Confirmado'


GROUP BY meses.numero_mes, meses.mes


ORDER BY meses.numero_mes

`, [
            anioComparar,
            anioActual
        ]);

        return res.status(200).json({

            metrics: {
                clientes: clientes[0].total,

                ingresosAnual:
                    Number(ingresosAnual[0].total),

                ingresosMensual:
                    Number(ingresosMensual[0].total),

                satisfaccion: 0,

                tendenciaClientes: 0,
                tendenciaAnual: 0,
                tendenciaMensual: 0,
                tendenciaSatisfaccion: 0
            },


            eventos,

            cotizaciones,


            ingresos: ingresosGrafica,

            años: {
                actual: anioActual,
                comparar: anioComparar
            }

        });


    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error al cargar dashboard"
        });

    }

};