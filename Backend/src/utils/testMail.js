import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
    path: path.resolve(__dirname, "../../.env")
});

const { default: transporter } = await import("../config/mail.js");

console.log("EMAIL:", process.env.EMAIL_USER);
console.log("PASS tiene longitud:", process.env.EMAIL_PASS?.length);

const enviarPrueba = async () => {
    try {
        await transporter.sendMail({
            from: `"Barfest Mixology" <${process.env.EMAIL_USER}>`,
            to: "solocode.blog@gmail.com",
            subject: "Prueba de correo Barfest",
            text: "El sistema de correos funciona correctamente."
        });

        console.log("Correo enviado correctamente");
    } catch (error) {
        console.log("Error enviando correo:", error);
    }
};

enviarPrueba();