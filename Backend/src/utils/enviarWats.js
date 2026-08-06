export const mensajeCredencialesWhatsapp = ({
    nombre,
    usuario,
    password
}) => {
    return `
Hola ${nombre} 👋

Tu cuenta de Barfest Mixology ha sido creada correctamente.

Datos de acceso:

Usuario: ${usuario}
Contraseña temporal: ${password}

Puedes ingresar a tu panel de cliente.

Saludos 🍸
`;
};


export const mensajeClienteExistenteWhatsapp = ({
    nombre
}) => {
    return `
Hola ${nombre} 👋

Tu cuenta de Barfest Mixology fue activada correctamente.

Ya puedes ingresar a tu panel de cliente para consultar la información de tu evento.

Saludos 🍸
`;
};