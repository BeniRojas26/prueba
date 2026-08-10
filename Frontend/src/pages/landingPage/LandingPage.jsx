import { useNavigate } from "react-router-dom";

import Hero from "../../features/hero/hero.jsx";
import Packages from "../../features/package/Packages.jsx";
import CocktailModes from "../../features/CocktailModes/CocktailModes.jsx";
import CocktailCatalog from "../../features/CocktailCatalog/CocktailCatalog.jsx";
import FurnitureAndIncludes from "../../features/FurnitureAndIncludes/FurnitureAndIncludes.jsx";
import Testimonials from "../../features/testimonials/testimonials.jsx"
import ClientsAndFooter from "../../features/ClientsAndFooter/ClientsAndFooter.jsx";


export default function LandingPage() {
    const navigate = useNavigate();

    return (
        <>
            <Hero
                onLogin={() => navigate("/login")}
                onNavigate={(ruta) => navigate(ruta)}
            />

            <Packages />

            <CocktailModes />

            <CocktailCatalog />

            <FurnitureAndIncludes />

            <Testimonials />

            <ClientsAndFooter />
        </>
    );
}