import mysql from "mysql2/promise";

const conexion = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "barfest_nueva",
    port: 3307

    
});

console.log("Conectado a la base de datos MySQL");

export default conexion;

