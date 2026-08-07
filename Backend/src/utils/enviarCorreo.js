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