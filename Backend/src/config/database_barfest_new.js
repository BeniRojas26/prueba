import mysql from "mysql2/promise";

const conexionBarfestNew = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "barfest_pruebas",
    port: 3306
});

console.log("Conectado a la base de datos MySQL (barfest_new)");

export default conexionBarfestNew;


