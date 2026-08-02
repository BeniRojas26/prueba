import conexion from "../config/database.js";
import bcrypt from "bcrypt";


// Muestra todas las solicitudes
export const getSolicitudes = async (req, res) => {
    try {

        const sql = "SELECT * FROM solicitudes";

        const [resultado] = await conexion.query(sql);

        return res.status(200).json(resultado);

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno del servidor"
        });

    }
};



// Buscar solicitud por ID
export const getSolicitudesById = async (req, res) => {

    try {

        const { id } = req.params;

        const sql = `
            SELECT *
            FROM solicitudes
            WHERE id_solicitud = ?
        `;


        const [resultado] = await conexion.query(sql, [id]);


        if (resultado.length === 0) {

            return res.status(404).json({
                mensaje: "Solicitud no encontrada"
            });

        }


        return res.status(200).json(resultado[0]);


    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno del sistema"
        });

    }

};




// Crear solicitud desde cotizador
export const createSolicitud = async (req, res) => {

    try {

        const {

            id_cliente,
            nombre,
            apellidos,
            correo,
            telefono,

            id_paquete,
            id_ciudad,
            id_modalidad,
            id_mobiliario,

            horas,
            cantidad_personas,

            fecha_evento,
            tipo_evento

        } = req.body;



        const sql = `

        INSERT INTO solicitudes

        (

            id_cliente,
            nombre,
            apellidos,
            correo,
            telefono,

            id_paquete,
            id_ciudad,
            id_modalidad,
            id_mobiliario,

            horas,
            cantidad_personas,

            fecha_evento,
            tipo_evento

        )

        VALUES

        (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)

        `;



        const [resultado] = await conexion.query(sql,[

            id_cliente ?? null,

            nombre,
            apellidos,
            correo,
            telefono,

            id_paquete,
            id_ciudad,
            id_modalidad,
            id_mobiliario,

            horas ?? null,
            cantidad_personas,

            fecha_evento,
            tipo_evento

        ]);



        return res.status(201).json({

            mensaje: "Solicitud creada correctamente",

            id_solicitud: resultado.insertId

        });



    } catch(error){


        console.error(error);


        return res.status(500).json({

            mensaje:"Error interno en el servidor"

        });


    }

};





// Actualizar solicitud
export const updateSolicitud = async (req,res)=>{

    try{


        const {id}=req.params;



        const {

            nombre,
            apellidos,
            correo,
            telefono,

            id_ciudad,
            id_modalidad,
            id_mobiliario,

            horas,

            cantidad_personas,

            fecha_evento,

            tipo_evento,

            estado


        }=req.body;




        const sql=`

        UPDATE solicitudes

        SET

            nombre=?,
            apellidos=?,
            correo=?,
            telefono=?,

            id_ciudad=?,
            id_modalidad=?,
            id_mobiliario=?,

            horas=?,

            cantidad_personas=?,

            fecha_evento=?,

            tipo_evento=?,

            estado=?

        WHERE id_solicitud=?

        `;



        const [resultado]=await conexion.query(sql,[


            nombre,
            apellidos,
            correo,
            telefono,

            id_ciudad,
            id_modalidad,
            id_mobiliario,

            horas,

            cantidad_personas,

            fecha_evento,

            tipo_evento,

            estado,

            id


        ]);




        if(resultado.affectedRows===0){

            return res.status(404).json({

                mensaje:"Solicitud no encontrada"

            });

        }



        return res.status(200).json({

            mensaje:"Solicitud actualizada correctamente"

        });



    }catch(error){


        console.error(error);


        return res.status(500).json({

            mensaje:"Error interno del sistema"

        });


    }

};





// Eliminar solicitud
export const deleteSolicitud = async(req,res)=>{


    try{


        const {id}=req.params;


        const sql=`

        DELETE FROM solicitudes

        WHERE id_solicitud=?

        `;



        const [resultado]=await conexion.query(sql,[id]);



        if(resultado.affectedRows===0){

            return res.status(404).json({

                mensaje:"Solicitud no encontrada"

            });

        }



        return res.status(200).json({

            mensaje:"Solicitud eliminada correctamente"

        });



    }catch(error){


        console.error(error);


        return res.status(500).json({

            mensaje:"Error interno del sistema"

        });

    }

};





// Aprobar solicitud, crear cliente y evento
export const aprobarSolicitud = async(req,res)=>{


    try{


        const {id}=req.params;



        const [respuesta]=await conexion.query(

            `

            SELECT *

            FROM solicitudes

            WHERE id_solicitud=?

            `,

            [id]

        );



        if(respuesta.length===0){


            return res.status(404).json({

                mensaje:"Solicitud no encontrada"

            });


        }




        const solicitud=respuesta[0];



        let id_cliente;



        // Buscar cliente existente

        const [clienteExiste]=await conexion.query(

            `

            SELECT *

            FROM clientes

            WHERE correo=?

            `,

            [solicitud.correo]

        );




        if(clienteExiste.length>0){


            id_cliente=clienteExiste[0].id_cliente;



        }else{



            const usuario=

            solicitud.nombre.toLowerCase()

            +

            "."

            +

            solicitud.apellidos.toLowerCase();



            const contraseña="barfest2026";


            const passwordHash=

            await bcrypt.hash(contraseña,10);




            const [nuevoCliente]=await conexion.query(

                `

                INSERT INTO clientes

                (

                    nombre,

                    apellidos,

                    correo,

                    telefono,

                    usuario,

                    contraseña,

                    rol

                )

                VALUES(?,?,?,?,?,?,?)

                `,

                [

                    solicitud.nombre,

                    solicitud.apellidos,

                    solicitud.correo,

                    solicitud.telefono,

                    usuario,

                    passwordHash,

                    "cliente"

                ]

            );



            id_cliente=nuevoCliente.insertId;



        }





        // Actualizar solicitud

        await conexion.query(

            `

            UPDATE solicitudes

            SET

            estado='Aprobada',

            id_cliente=?

            WHERE id_solicitud=?

            `,

            [

                id_cliente,

                id

            ]

        );





        // Obtener nombre ciudad

        const [ciudad]=await conexion.query(

            `

            SELECT nombre

            FROM ciudades

            WHERE id_ciudad=?

            `,

            [

                solicitud.id_ciudad

            ]

        );





        // Crear evento

        const [nuevoEvento]=await conexion.query(

            `

            INSERT INTO eventos

            (

                id_cliente,

                id_paquete,

                fecha_evento,

                ubicacion,

                numero_personas,

                horas_servicio,

                tipo_evento

            )

            VALUES(?,?,?,?,?,?,?)

            `,


            [

                id_cliente,

                solicitud.id_paquete,

                solicitud.fecha_evento,

                ciudad[0].nombre,

                solicitud.cantidad_personas,

                solicitud.horas,

                solicitud.tipo_evento

            ]

        );





        return res.status(200).json({

            mensaje:"Solicitud aprobada correctamente",

            id_cliente,

            id_evento:nuevoEvento.insertId

        });



    }catch(error){


        console.error(error);


        return res.status(500).json({

            mensaje:"Error interno del sistema"

        });


    }


};