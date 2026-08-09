import express from "express";


import {
    obtenerPaquetes,
    obtenerCiudades,
    obtenerModalidades,
    obtenerMobiliario,
    calcularCotizacion
} from "../controllers/cotizador.controller.js";
import { getCocteles } from "../controllers/cocteles.controller.js";


const router = express.Router();


router.get("/paquetes", obtenerPaquetes);

router.get("/ciudades", obtenerCiudades);

router.get("/modalidades", obtenerModalidades);

router.get("/mobiliario", obtenerMobiliario);

router.get("/cocteles", getCocteles);

router.post("/calcular", calcularCotizacion);

export default router;