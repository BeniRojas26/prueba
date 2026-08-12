import mysql from "mysql2/promise";

const conexion = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
<<<<<<< HEAD
    database: "barfest_nueva",
=======
    database: "barfest",
>>>>>>> 95fcdd2 (Implementa mejoras en crear evento administrador)
    port: 3306
});

console.log("Conectado a la base de datos MySQL");

export default conexion;
