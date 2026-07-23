import { useState } from "react";
import "./CocktailCatalog.css";

const categories = [
  "Tequila",
  "Ginebra",
  "Ron",
  "Mezcal",
  "Whisky",
  "Vodka",
];

const cocktails = [
  {
    id: 1,
    name: "PINNEAPLE SOUL",
    ingredients: "TEQUILA, PIÑA, CLARA DE HUEVO Y LIMÓN",
    description: "Mezcla fresca y tropical con cilantro y piña natural. Una bebida equilibrada y deliciosa.",
    image: "https://placehold.co/300x400",
    tags: ["PREMIUM"],
    category: "Tequila"
  },
  {
    id: 2,
    name: "TANITTO",
    ingredients: "TEQUILA, NARANJA, JUGO DE CHILE Y LIMÓN",
    description: "Cóctel cítrico y complejo con chile y especias, sabor intenso con un sutil toque de chile.",
    image: "https://placehold.co/300x400",
    tags: ["MEDIUM", "PREMIUM"],
    category: "Ginebra"
  },
  {
    id: 3,
    name: "NOCHE DE JALISCO",
    ingredients: "TEQUILA, TORONJA, LIMÓN Y JARABE NATURAL",
    description: "Sofisticado y enérgico. Tequila y toronja con notas cítricas de toronja activa, un clásico vibrante con estilo.",
    image: "https://placehold.co/300x400",
    tags: ["MEDIUM", "PREMIUM"],
    category: "Ginebra"
  },
  {
    id: 4,
    name: "PARAÍSO TROPICAL",
    ingredients: "TEQUILA, MANGO, MARACUYÁ Y PIÑA",
    description: "Exótico y refrescante con jalapeño que equilibra el dulzor de la fruta del mango, maracuyá y piña fresca.",
    image: "https://placehold.co/300x400",
    tags: ["MEDIUM", "PREMIUM"],
    category: "Ginebra"
  },
  {
    id: 5,
    name: "MEXICAN MADRAS",
    ingredients: "TEQUILA, MARACUYÁ, JARABE Y LIMÓN",
    description: "La mezcla perfecta entre dulce y ácido. La frescura del maracuyá con el carácter de la mandarina.",
    image: "https://placehold.co/300x400",
    tags: ["PREMIUM"],
    category: "Vodka"
  },
];

export default function CocktailCatalog() {
  const [activeCategory, setActiveCategory] = useState("Ginebra");
  const [currentIndex, setCurrentIndex] = useState(2); // Inicia en el centro (índice 2)

  const prev = () => {
    setCurrentIndex((prev) => (prev === 0 ? cocktails.length - 1 : prev - 1));
  };

  const next = () => {
    setCurrentIndex((prev) => (prev === cocktails.length - 1 ? 0 : prev + 1));
  };

  // Cálculo circular para asegurar que siempre haya exactamente 5 tarjetas visibles
  const getCardPosition = (index) => {
    const total = cocktails.length;
    let diff = (index - currentIndex) % total;

    // Normalizar la distancia para movimiento circular en ambos sentidos
    if (diff < -Math.floor(total / 2)) {
      diff += total;
    } else if (diff > Math.floor(total / 2)) {
      diff -= total;
    }

    if (diff === 0) return "card center";
    if (diff === -1) return "card left-1";
    if (diff === 1) return "card right-1";
    if (diff === -2) return "card left-2";
    if (diff === 2) return "card right-2";

    return "card hidden";
  };

  return (
    <section className="catalog">
      <div className="header">
        <h2>NUESTROS COCTELES</h2>
        <span className="subtitle">catálogo</span>
      </div>

      {/* Filtros de Categorías */}
      <div className="filters">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`filter-btn ${activeCategory === cat ? "active" : ""}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Carrusel 3D / Coverflow */}
      <div className="slider-container">
        <button className="arrow left" onClick={prev}>
          ❮
        </button>

        <div className="cards-wrapper">
          {cocktails.map((drink, index) => (
            <div key={drink.id} className={getCardPosition(index)}>
              <div className="img-container">
                <img src={drink.image} alt={drink.name} />
              </div>

              <div className="card-content">
                <p className="ingredients">{drink.ingredients}</p>
                <h3>{drink.name}</h3>
                <p className="description">{drink.description}</p>

                <div className="tags">
                  {drink.tags.map((tag) => (
                    <span key={tag} className={`tag ${tag.toLowerCase()}`}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        <button className="arrow right" onClick={next}>
          ❯
        </button>
      </div>

      {/* Indicadores / Dots */}
      <div className="dots">
        {cocktails.map((_, index) => (
          <span
            key={index}
            className={`dot ${currentIndex === index ? "active" : ""}`}
            onClick={() => setCurrentIndex(index)}
          />
        ))}
      </div>
    </section>
  );
}