import { useNavigate } from "react-router-dom";

import Hero from "../../features/hero/hero.jsx";
import Packages from "../../features/package/Packages.jsx";
import CocktailModes from "../../features/CocktailModes/CocktailModes.jsx";
import CocktailCatalog from "../../features/CocktailCatalog/CocktailCatalog.jsx";
import FurnitureAndIncludes from "../../features/FurnitureAndIncludes/FurnitureAndIncludes.jsx";
import Testimonials from "../../features/testimonials/testimonials.jsx";
import ClientsAndFooter from "../../features/ClientsAndFooter/ClientsAndFooter.jsx";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <>
      {/* ========================================================= */}
      {/* INICIO                                                    */}
      {/* ========================================================= */}

      <Hero
        onLogin={() => navigate("/login")}
        onNavigate={(ruta) => navigate(ruta)}
      />


      {/* ========================================================= */}
      {/* CALIDADES                                                 */}
      {/* ========================================================= */}

      <section id="calidades" className="landing-section-anchor">
        <Packages />
      </section>


      {/* ========================================================= */}
      {/* MODALIDADES                                               */}
      {/* ========================================================= */}

      <section id="modalidades" className="landing-section-anchor">
        <CocktailModes />
      </section>


      {/* ========================================================= */}
      {/* CÓCTELES                                                  */}
      {/* ========================================================= */}

      <section id="cocteles" className="landing-section-anchor">
        <CocktailCatalog />
      </section>


      {/* ========================================================= */}
      {/* MOBILIARIO                                                */}
      {/* ========================================================= */}

      <section id="mobiliario" className="landing-section-anchor">
        <FurnitureAndIncludes />
      </section>


      {/* ========================================================= */}
      {/* EVENTOS                                                   */}
      {/* ========================================================= */}

      <section id="eventos" className="landing-section-anchor">
        <Testimonials />
      </section>


      {/* ========================================================= */}
      {/* CONTACTO                                                  */}
      {/* ========================================================= */}

      <section id="contacto" className="landing-section-anchor">
        <ClientsAndFooter />
      </section>
    </>
  );
}