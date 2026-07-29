import express from "express";

import {
    obtenerPaquetes,
    obtenerCiudades,
    obtenerModalidades,
    obtenerMobiliario
} from "../controllers/cotizador.controller.js";


const router = express.Router();


router.get("/paquetes", obtenerPaquetes);

router.get("/ciudades", obtenerCiudades);

router.get("/modalidades", obtenerModalidades);

router.get("/mobiliario", obtenerMobiliario);


export default router;