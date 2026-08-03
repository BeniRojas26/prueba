import { useState, useEffect } from "react";
import "./CocktailCatalog.css";
import api from "../../api/axios.js"

export default function CocktailCatalog() {
  const [categories, setCategories] = useState([]);
  const [cocktails, setCocktails] = useState([]);
  const [activeCategory, setActiveCategory] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  // 1. Cargar categorías y cócteles desde el backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resCat, resCocteles] = await Promise.all([
          api.get("/categorias").catch(() => ({ data: [] })),
          api.get("/cocteles").catch(() => ({ data: [] }))
        ]);

        const cats = Array.isArray(resCat.data)
          ? resCat.data.filter((c) => !c.estado || c.estado === "Activo" || c.estado === 1 || c.estado === "1")
          : [];

        const coctels = Array.isArray(resCocteles.data)
          ? resCocteles.data
              .filter((c) => !c.estado || c.estado === "Activo" || c.estado === 1 || c.estado === "1")
              .map((c) => ({
                ...c,
                id: c.id ?? c.id_coctel,
                nombre: c.nombre ?? c.nombre_coctel ?? "Sin nombre",
                descripcion: c.descripcion ?? "",
                ingredientes: c.ingredientes ?? "",
                categoria: c.categoria ?? c.categoria_nombre ?? "General",
                imagen: c.imagen ?? "",
              }))
          : [];

        setCategories(cats);
        setCocktails(coctels);

        if (cats.length > 0) {
          setActiveCategory(cats[0].nombre ?? cats[0].nombre_categoria ?? "");
        }
      } catch (error) {
        console.error("Error al cargar el catálogo:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filtrar cócteles según la categoría seleccionada
  const filteredCocktails = cocktails.filter(
    (drink) => !activeCategory || drink.categoria === activeCategory
  );

  // Reiniciar el índice del carrusel al cambiar de categoría
  useEffect(() => {
    setCurrentIndex(0);
  }, [activeCategory]);

  const prev = () => {
    if (filteredCocktails.length === 0) return;
    setCurrentIndex((prev) => (prev === 0 ? filteredCocktails.length - 1 : prev - 1));
  };

  const next = () => {
    if (filteredCocktails.length === 0) return;
    setCurrentIndex((prev) => (prev === filteredCocktails.length - 1 ? 0 : prev + 1));
  };

  // Cálculo circular para asegurar que siempre haya tarjetas visibles en el Coverflow
  const getCardPosition = (index) => {
    const total = filteredCocktails.length;
    if (total === 0) return "card hidden";
    
    let diff = (index - currentIndex) % total;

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

  if (loading) {
    return (
      <section className="catalog" style={{ textAlign: "center", padding: "80px 0" }}>
        <p style={{ color: "#a1a1aa" }}>Cargando catálogo...</p>
      </section>
    );
  }

  return (
    <section className="catalog">
      <div className="header">
        <h2>NUESTROS COCTELES</h2>
        <span className="subtitle">catálogo</span>
      </div>

      {/* Filtros de Categorías Dinámicos */}
      <div className="filters">
        {categories.map((cat) => {
          const categoryName = cat.nombre ?? cat.nombre_categoria ?? "General";
          return (
            <button
              key={cat.id || cat.id_categoria || categoryName}
              className={`filter-btn ${activeCategory === categoryName ? "active" : ""}`}
              onClick={() => setActiveCategory(categoryName)}
            >
              {categoryName}
            </button>
          );
        })}
      </div>

      {filteredCocktails.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0", color: "#a1a1aa" }}>
          <p>No hay cócteles disponibles en esta categoría.</p>
        </div>
      ) : (
        <>
          {/* Carrusel 3D / Coverflow */}
          <div className="slider-container">
            <button className="arrow left" onClick={prev}>
              ❮
            </button>

            <div className="cards-wrapper">
              {filteredCocktails.map((drink, index) => (
                <div key={drink.id} className={getCardPosition(index)}>
                  <div className="img-container">
                    <img 
                      src={drink.imagen || "https://placehold.co/300x400"} 
                      alt={drink.nombre} 
                    />
                  </div>

                  <div className="card-content">
                    <p className="ingredients">{drink.ingredientes}</p>
                    <h3>{drink.nombre}</h3>
                    <p className="description">{drink.descripcion}</p>

                    <div className="tags">
                      <span className="tag premium">
                        {drink.categoria || "PREMIUM"}
                      </span>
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
            {filteredCocktails.map((_, index) => (
              <span
                key={index}
                className={`dot ${currentIndex === index ? "active" : ""}`}
                onClick={() => setCurrentIndex(index)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}