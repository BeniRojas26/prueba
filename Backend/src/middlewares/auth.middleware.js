import jwt from "jsonwebtoken";

//Exportar la funcion de verificacion de token
export const verificarToken = (req, res, next) => {

    //usar el try catch para manejar errores
    try{
        
        // Obtener el token del encabezado de autorizacion
        const authHeader = req.headers.authorization;

        // Verificar que el token existe
        if (!authHeader){
            return res.status(401).json({
                mensaje: "Acceso denegado. No se proporciono un token"
            });
        }

        //verific el formato
        if (!authHeader.startsWith("Bearer ")){
            return res.status(401).json({
                mensaje: "Formato de token invalido"
            })
        }

        // Obtiene el token
        const token = authHeader.split(" ")[1];

        // Verificar si el token es valido
        if (!token){
            return res.status(401).json({
                mensaje: "Token invalido"
            });
        }

        // Verificar pos clave secreta
        const usuario = jwt.verify(token, process.env.JWT_SECRET);

        // Agregar el usuario 
        req.usuario = usuario;

        // Llamar a la siguiente funcion de middleware
        next();
        
    }catch (error){

        // Imprimir el error en la consola
        console.error(error);

        // Enviar una respuesta de error al cliente     
        return res.status(401).json({
            mensaje: "Token invalido o expirado"
        })
    }
}