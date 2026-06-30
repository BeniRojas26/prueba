import conexion from "../config/database.js";

//GET
export const getClientes = (req, res) => {

    conexion.query("SELECT * FROM clientes", (error, resultado) => {
        
        if(error){
            return res.status(500).json(error);
        }

        res.json(resultado);
    });
    
};

//POST
export const createCliente = (req, res) => {

    const {nombre, apellidos, correo, telefono, usuario, contraseña} = req.body;

    const sql = `
        INSERT INTO clientes
        (nombre, apellidos, correo, telefono, usuario, contraseña)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    conexion.query(sql,
        [nombre, apellidos, correo, telefono, usuario, contraseña],
        (error, resultado) => {

            if(error){
                return res.status(500).json(error);
            }

            res.json({
                mensaje: "Cliente creado correctamente",
                id: resultado.insertId
            });
        }
    );
};