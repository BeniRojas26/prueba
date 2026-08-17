    import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const conexionBarfestNew = await mysql.createConnection(
    process.env.DATABASE_URL
);

console.log("Conectado a la base de datos MySQL (barfest_new)");

export default conexionBarfestNew;

