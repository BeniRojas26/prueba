import mysql from "mysql2/promise";

const conexion = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "barfest_db",
    port: 3306

    
});

console.log("Conectado a la base de datos MySQL");

export default conexion;

