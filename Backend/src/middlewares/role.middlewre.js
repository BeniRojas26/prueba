/**
 * Middleware para verificar si el usuario tiene al menos uno de los roles permitidos
 * @param {string|string[]} roles - Un rol o un array de roles permitidos
 */
export const verificarRol = (roles) => {
    return (req, res, next) => {
        // 1. Verificación básica de autenticación (debe ejecutarse después de verificarToken)
        if (!req.usuario) {
            return res.status(401).json({ mensaje: "Usuario no autenticado" });
        }

        // 2. Normalizar a array si se recibe un solo string
        const rolesPermitidos = Array.isArray(roles) ? roles : [roles];

        // 3. Verificar si el rol del usuario está incluido en los permitidos
        if (!rolesPermitidos.includes(req.usuario.rol)) {
            return res.status(403).json({
                mensaje: "No tienes permiso para acceder a este recurso",
                rolRequerido: rolesPermitidos,
                rolActual: req.usuario.rol
            });
        }

        // 4. Continuar si el rol es válido
        next();
    };
};