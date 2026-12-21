import dynamic from "next/dynamic";
import Navbar from "./components/Navbar";
import ReferenceStorefrontHero from "./components/home/ReferenceStorefrontHero";
import ReferenceHomeSections from "./components/home/ReferenceHomeSections";
import Footer from "./components/layout/Footer";

// Below-the-fold newsletter section: split out of the initial bundle so the
// hero and product sections become interactive sooner.
const JoinSustainable = dynamic(() => import("./components/home/JoinSustainable"));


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
