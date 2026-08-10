import transporter from "../config/mail.js";

export const enviarCredenciales = async ({
    correo,
    nombre,
    usuario,
    password
}) => {
    try {
        await transporter.sendMail({
            from: `"Barfest Mixology" <${process.env.EMAIL_USER}>`,
            to: correo,
            subject: "Bienvenido a Barfest Mixology",
            html: `
                <h2>Hola ${nombre}</h2>

                <p>Tu cuenta de cliente ha sido creada correctamente.</p>

                <p><strong>Datos de acceso:</strong></p>

                <p>
                    Usuario: ${usuario}<br>
                    Contraseña temporal: ${password}
                </p>

                <p>
                    Ingresa al sistema para consultar los detalles de tu evento.
                </p>

                <br>

                <p>
                    Barfest Mixology 🍸
                </p>
            `
        });

        console.log("Correo de credenciales enviado a:", correo);

    } catch (error) {
        console.error("Error enviando credenciales:", error);
        throw error;
    }
};

export const enviarCuentaActivada = async ({
    correo,
    nombre,
    usuario
}) => {
    try {
        await transporter.sendMail({
            from: `"Barfest Mixology" <${process.env.EMAIL_USER}>`,
            to: correo,
            subject: "Tu cuenta de Barfest Mixology está activa",
            html: `
                <h2>Hola ${nombre}</h2>

                <p>
                    Tu cuenta de Barfest Mixology fue activada correctamente.
                </p>

                <p>
                    Usuario: ${usuario}
                </p>

                <p>
                    Ya puedes ingresar al sistema para consultar los detalles de tu evento.
                </p>

                <br>

                <p>
                    Barfest Mixology 🍸
                </p>
            `
        });

        console.log("Correo de activación enviado a:", correo);

    } catch (error) {
        console.error("Error enviando activación:", error);
        throw error;
    }
};

export const enviarNotificacionCambio = async ({
    nombreCliente,
    tipoCambio,
    descripcion,
    fecha
}) => {
    try {
        await transporter.sendMail({
            from: `"Barfest Mixology" <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_USER,
            subject: `🔔 Nueva solicitud de cambio - ${nombreCliente}`,
            html: `
                <h2>Nueva solicitud de cambio</h2>

                <p><strong>Cliente:</strong> ${nombreCliente}</p>

                <p>
                    <strong>Tipo de cambio:</strong>
                    ${tipoCambio}
                </p>

                <p>
                    <strong>Descripción:</strong>
                    ${descripcion}
                </p>

                <p>
                    <strong>Fecha:</strong>
                    ${fecha}
                </p>

                <hr>

                <p>
                    Hay una nueva solicitud pendiente de revisión
                    en el panel de administración.
                </p>

                <p>Barfest Mixology 🍸</p>
            `
        });

        console.log(
            "Correo de notificación enviado al administrador"
        );

    } catch (error) {
        console.error(
            "Error enviando notificación de cambio:",
            error
        );

        // Importante:
        // No hacemos throw aquí para que un fallo del correo
        // no impida guardar la solicitud en la BD.
    }
};