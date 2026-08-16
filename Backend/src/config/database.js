import mysql from "mysql2/promise";

const conexion = mysql.createPool({
    host: "127.0.0.1",
    user: "root",
    password: "",
    database: "barfest_pruebas",
    port: 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

console.log("✅ MYSQL CONECTADO CORRECTAMENTE");

export default conexion;