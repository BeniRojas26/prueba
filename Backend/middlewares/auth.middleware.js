// Importar la libreria jsonwebtoken
import jwt from "jsonwebtoken";

//Exportar la funcion de verificacion de token
export const verificarToken = (req, res, next) => {
    //usar el try catch para manejar errores
    try{
        // Obtener el token del encabezado de autorizacion
        const authHeader = req.headers.authorization;

        // Verificar si el token existe
        if (!authHeader){
            return res.status(401).json({
                mensaje: "Acceso denegado. No se proporcion un token"
            });
        }

        //El token se encuentra en el encabezado de autorizacion, separado por un espacio
        const token = authHeader.split(" ")[1];

        // Verificar si el token es valido
        if (!token){
            return res.status(401).json({
                mensaje: "Token invalido"
            });
        }

        // Verificar el token usando la clave secreta
        const usuario = jwt.verify(token, process.env.JWT_SECRET);
        // Agregar el usuario al objeto de solicitud para que pueda ser utilizado en las rutas protegidas
        req.usuario = usuario;
        // Llamar a la siguiente funcion de middleware
        next();
    //el catch maneja cualquier error que ocurra durante la verificacion del token 
    }catch (error){
        // Imprimir el error en la consola
        console.error(error);
        // Enviar una respuesta de error al cliente
        return res.status(401).json({
            mensaje: "Token invalido o expirado"
        })
    }
}