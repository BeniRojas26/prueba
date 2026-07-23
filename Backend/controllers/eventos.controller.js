import conexion from "../config/database.js";

// GET
export const getEventos = async (req, res) => {
    try {
        const sql = "SELECT * FROM eventos";

        const [resultado] = await conexion.query(sql);

        return res.status(200).json(resultado);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: "Error interno en el servidor"
        });
    }
};

// GET POR ID
export const getEventoById = async (req, res) => {

    try {

        const { id } = req.params;

        const sql = `
            SELECT *
            FROM eventos
            WHERE id_evento = ?
        `;

        const [resultado] = await conexion.query(sql,[id]);

        if(resultado.length === 0){

            return res.status(404).json({
                mensaje:"Evento no encontrado"
            });

        }

        return res.status(200).json(resultado[0]);

    } catch(error){

        console.error(error);

        res.status(500).json({
            mensaje:"Error interno en el servidor"
        });

    }

};

// POST
export const createEvento = async (req,res)=>{

    try{

        const{
            id_cliente,
            id_paquete,
            fecha_evento,
            ubicacion,
            numero_personas,
            horas_servicio,
            estado_evento,
            anticipo_pagado
        }=req.body;

        const sql=`
        INSERT INTO eventos
        (
            id_cliente,
            id_paquete,
            fecha_evento,
            ubicacion,
            numero_personas,
            horas_servicio,
            estado_evento,
            anticipo_pagado
        )
        VALUES (?,?,?,?,?,?,?,?)
        `;

        const [resultado]=await conexion.query(sql,[
            id_cliente,
            id_paquete,
            fecha_evento,
            ubicacion,
            numero_personas,
            horas_servicio,
            estado_evento,
            anticipo_pagado
        ]);

        return res.status(201).json({
            mensaje:"Evento creado correctamente",
            id:resultado.insertId
        });

    }catch(error){

        console.error(error);

        res.status(500).json({
            mensaje:"Error interno en el servidor"
        });

    }

};

// PUT
export const updateEvento = async(req,res)=>{

    try{

        const{id}=req.params;

        const{
            id_cliente,
            id_paquete,
            fecha_evento,
            ubicacion,
            numero_personas,
            horas_servicio,
            estado_evento,
            anticipo_pagado
        }=req.body;

        const sql=`
        UPDATE eventos
        SET
            id_cliente=?,
            id_paquete=?,
            fecha_evento=?,
            ubicacion=?,
            numero_personas=?,
            horas_servicio=?,
            estado_evento=?,
            anticipo_pagado=?
        WHERE id_evento=?
        `;

        const[resultado]=await conexion.query(sql,[
            id_cliente,
            id_paquete,
            fecha_evento,
            ubicacion,
            numero_personas,
            horas_servicio,
            estado_evento,
            anticipo_pagado,
            id
        ]);

        if(resultado.affectedRows===0){

            return res.status(404).json({
                mensaje:"Evento no encontrado"
            });

        }

        return res.status(200).json({
            mensaje:"Evento actualizado correctamente"
        });

    }catch(error){

        console.error(error);

        res.status(500).json({
            mensaje:"Error interno en el servidor"
        });

    }

};

// DELETE
export const deleteEvento = async(req,res)=>{

    try{

        const{id}=req.params;

        const sql=`
        DELETE FROM eventos
        WHERE id_evento=?
        `;

        const[resultado]=await conexion.query(sql,[id]);

        if(resultado.affectedRows===0){

            return res.status(404).json({
                mensaje:"Evento no encontrado"
            });

        }

        return res.status(200).json({
            mensaje:"Evento eliminado correctamente"
        });

    }catch(error){

        console.error(error);

        res.status(500).json({
            mensaje:"Error interno en el servidor"
        });

    }

};