import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const conexion = mysql.createPool(process.env.DATABASE_URL);

console.log("✅ MYSQL CONECTADO CORRECTAMENTE");

export default conexion;