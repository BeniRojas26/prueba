import mysql from "mysql2";

const conexion = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "barfest"
});

conexion.connect((error) => {
    if (error){
        console.log("error al conectar");
        console.log(error);
        return;
    }
    console.log( "conectado a mysql");
    
});

export default conexion;
