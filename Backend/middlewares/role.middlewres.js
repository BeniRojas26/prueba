export const verificarRol = (rolPermitido) => {

    return (req, res, next) => {

        if(req.usuario.rol !== rolPermitido){
            return res.status(403).json({
                mensaje: "No tienes permiso para acceder a este recurso"
            })
        }

        next();
    }
}