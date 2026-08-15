import jwt from "jsonwebtoken";

/**
 * Middleware para verificar la validez de un JSON Web Token (JWT)
 */
export const verificarToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        // Validar existencia del encabezado y formato 'Bearer <token>'
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                mensaje: "Acceso denegado. Token no proporcionado o formato inválido"
            });
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                mensaje: "Acceso denegado. Token no encontrado"
            });
        }

        // Verificar la firma y vigencia del token con el secreto del entorno
        const usuario = jwt.verify(token, process.env.JWT_SECRET);

        // Adjuntar el payload del usuario a la solicitud
        req.usuario = usuario;

        return next();
    } catch (error) {
        // Distinguir entre error de expiración y firma inválida
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                mensaje: "El token ha expirado. Por favor, inicia sesión nuevamente.",
                code: "TOKEN_EXPIRED"
            });
        }

        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({
                mensaje: "Token inválido o alterado.",
                code: "TOKEN_INVALID"
            });
        }

        console.error("Error no controlado en verificarToken:", error);
        return res.status(500).json({
            mensaje: "Error interno al procesar la autenticación"
        });
    }
};