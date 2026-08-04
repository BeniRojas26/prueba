import cocktailMock01 from '../../../../assets/cocteles/mock/cocktail-mock-01.jpg';
import cocktailMock02 from '../../../../assets/cocteles/mock/cocktail-mock-02.jpg';
import cocktailMock03 from '../../../../assets/cocteles/mock/cocktail-mock-03.jpg';

// TEMPORAL:
// Estas imágenes se utilizan únicamente para visualizar el frontend.
// Las imágenes definitivas serán proporcionadas por el backend
// según los cócteles registrados desde el Panel del Administrador.
export const cocteles = [
  {
    id: 1,
    nombre: "Mojito Clásico",
    tipoDescripcion: "RON BLANCO, MENTA, LIMÓN Y SABOR A ELEGIR",
    descripcion: "Refrescante combinación de ron, menta, azúcar y limón.",
    ingredientes: ["Ron Blanco", "Hojas de menta", "Azúcar", "Limón", "Agua mineral"],
    paquetesIncluidos: ["basico", "medium", "premium", "diamante"],
    requiereSabor: true,
    sabores: ["Tradicional", "Fresa", "Mango", "Frutos Rojos"],
    alcohol: true,
    precioAdicional: 2500,
    imagen: cocktailMock01,
    baseAlcoholica: "Ron"
  },
  {
    id: 2,
    nombre: "Margarita",
    tipoDescripcion: "TEQUILA, TRIPLE SECO, LIMÓN Y SABOR A ELEGIR",
    descripcion: "Cóctel mexicano clásico con tequila, triple seco y jugo de limón.",
    ingredientes: ["Tequila", "Triple seco", "Jugo de limón", "Sal"],
    // TEMPORALMENTE se agrega "basico" para tener 4 cócteles en el primer carrusel
    paquetesIncluidos: ["basico", "medium", "premium", "diamante"],
    requiereSabor: true,
    sabores: ["Tradicional", "Tamarindo", "Mango", "Fresa"],
    alcohol: true,
    precioAdicional: 2800,
    imagen: cocktailMock02,
    baseAlcoholica: "Tequila"
  },
  {
    id: 3,
    nombre: "Piña Colada",
    tipoDescripcion: "RON, CREMA DE COCO Y JUGO DE PIÑA",
    descripcion: "Deliciosa bebida dulce con ron, crema de coco y jugo de piña.",
    ingredientes: ["Ron", "Crema de coco", "Jugo de piña", "Hielo"],
    paquetesIncluidos: ["basico", "medium", "premium", "diamante"],
    requiereSabor: false,
    alcohol: true,
    precioAdicional: 2500,
    imagen: cocktailMock03,
    baseAlcoholica: "Ron"
  },
  {
    id: 4,
    nombre: "Mojito Mocktail",
    tipoDescripcion: "MENTA, LIMÓN Y SODA (SIN ALCOHOL)",
    descripcion: "Versión refrescante sin alcohol del clásico Mojito.",
    ingredientes: ["Hojas de menta", "Azúcar de caña", "Jugo de limón", "Soda de limón"],
    paquetesIncluidos: ["basico", "medium", "premium", "diamante"],
    requiereSabor: false,
    alcohol: false,
    precioAdicional: 2000,
    imagen: cocktailMock01,
    baseAlcoholica: null
  },
  {
    id: 5,
    nombre: "Gin Tonic Premium",
    tipoDescripcion: "GINEBRA PREMIUM Y AGUA TÓNICA BOTÁNICA",
    descripcion: "Ginebra premium acompañada de agua tónica y un toque botánico.",
    ingredientes: ["Ginebra Premium", "Agua tónica", "Rodaja de limón", "Bayas de enebro"],
    paquetesIncluidos: ["premium", "diamante"],
    requiereSabor: false,
    alcohol: true,
    precioAdicional: 3500,
    imagen: cocktailMock02,
    baseAlcoholica: "Ginebra"
  },
  {
    id: 6,
    nombre: "Carajillo",
    tipoDescripcion: "CAFÉ ESPRESSO Y LICOR 43",
    descripcion: "Bebida digestiva clásica de café espresso y Licor 43.",
    ingredientes: ["Licor 43", "Café espresso", "Hielo"],
    paquetesIncluidos: ["diamante"],
    requiereSabor: false,
    alcohol: true,
    precioAdicional: 4000,
    imagen: cocktailMock03,
    baseAlcoholica: null
  },
  {
    id: 7,
    nombre: "Paloma",
    tipoDescripcion: "TEQUILA, TORONJA Y LIMÓN",
    descripcion: "Combinación refrescante y cítrica a base de tequila y refresco de toronja.",
    ingredientes: ["Tequila", "Refresco de toronja", "Jugo de limón", "Sal"],
    paquetesIncluidos: ["medium", "premium", "diamante"],
    requiereSabor: false,
    sabores: [],
    alcohol: true,
    precioAdicional: 2500,
    imagen: cocktailMock01,
    baseAlcoholica: "Tequila"
  },
  {
    id: 8,
    nombre: "Moscow Mule",
    tipoDescripcion: "VODKA, JENGIBRE Y LIMÓN",
    descripcion: "Bebida especiada y burbujeante de vodka con cerveza de jengibre y limón.",
    ingredientes: ["Vodka", "Cerveza de jengibre", "Jugo de limón", "Menta"],
    paquetesIncluidos: ["premium", "diamante"],
    requiereSabor: false,
    sabores: [],
    alcohol: true,
    precioAdicional: 3000,
    imagen: cocktailMock02,
    baseAlcoholica: "Vodka"
  },
  {
    id: 9,
    nombre: "Negroni",
    tipoDescripcion: "GINEBRA, VERMUT Y BITTER",
    descripcion: "Cóctel italiano clásico y sofisticado con notas amargas y cítricas.",
    ingredientes: ["Ginebra", "Vermut rojo", "Campari", "Piel de naranja"],
    paquetesIncluidos: ["premium", "diamante"],
    requiereSabor: false,
    sabores: [],
    alcohol: true,
    precioAdicional: 3000,
    imagen: cocktailMock03,
    baseAlcoholica: "Ginebra"
  },
  {
    id: 10,
    nombre: "Mezcalita",
    tipoDescripcion: "MEZCAL, CÍTRICOS Y SABOR A ELEGIR",
    descripcion: "Exótica mezcla de mezcal artesanal con jugos cítricos y sabores frutales.",
    ingredientes: ["Mezcal", "Jugo de naranja", "Jugo de limón", "Sal de gusano"],
    paquetesIncluidos: ["medium", "premium", "diamante"],
    requiereSabor: true,
    sabores: ["Fresa", "Mango", "Maracuyá", "Tamarindo"],
    alcohol: true,
    precioAdicional: 2800,
    imagen: cocktailMock01,
    baseAlcoholica: "Mezcal"
  },
  {
    id: 11,
    nombre: "Whisky Sour",
    tipoDescripcion: "WHISKY, LIMÓN Y JARABE",
    descripcion: "Perfecto equilibrio agridulce con whisky, jugo de limón y jarabe simple.",
    ingredientes: ["Whisky", "Jugo de limón", "Jarabe simple", "Clara de huevo"],
    paquetesIncluidos: ["premium", "diamante"],
    requiereSabor: false,
    sabores: [],
    alcohol: true,
    precioAdicional: 3200,
    imagen: cocktailMock02,
    baseAlcoholica: "Whisky"
  },
  {
    id: 12,
    nombre: "Daiquiri",
    tipoDescripcion: "RON, LIMÓN Y JARABE",
    descripcion: "Cóctel cubano tradicional, ligero y balanceado con ron y limón.",
    ingredientes: ["Ron", "Jugo de limón", "Jarabe simple"],
    paquetesIncluidos: ["medium", "premium", "diamante"],
    requiereSabor: false,
    sabores: [],
    alcohol: true,
    precioAdicional: 2500,
    imagen: cocktailMock03,
    baseAlcoholica: "Ron"
  }
];
