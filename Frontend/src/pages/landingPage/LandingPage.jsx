import Hero from "../../components/hero/hero.jsx";
import Packages from "../../components/package/Packages.jsx";
import CocktailModes from "../../components/CocktailModes/CocktailModes.jsx";
import CocktailCatalog from "../../components/CocktailCatalog/CocktailCatalog.jsx";
import FurnitureAndIncludes from "../../components/FurnitureAndIncludes/FurnitureAndIncludes.jsx";
import ClientsAndFooter from "../../components/ClientsAndFooter/ClientsAndFooter.jsx";

export default function LandingPage() {
    return (
    <>
    
        <Hero />
        <Packages />
        <CocktailModes />
        <CocktailCatalog />
        <FurnitureAndIncludes />
        <ClientsAndFooter />

    
    </>
    );
}