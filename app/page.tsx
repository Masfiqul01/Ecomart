import Navbar from "./components/Navbar";
import ReferenceStorefrontHero from "./components/home/ReferenceStorefrontHero";
import JoinSustainable from "./components/home/JoinSustainable";
import ReferenceHomeSections from "./components/home/ReferenceHomeSections";
import Footer from "./components/layout/Footer";


export default function Page() {
  return (
    <>
      <Navbar />
      <ReferenceStorefrontHero />
      <ReferenceHomeSections />
      <JoinSustainable />
      <Footer />
    </>
  );
}
