import Navbar from "./components/Navbar";
import ReferenceStorefrontHero from "./components/home/ReferenceStorefrontHero";
import CuratedCollections from "./components/home/CuratedCollections";
import TopRatedVendors from "./components/home/TopRatedVendors";
import NewArrivals from "./components/home/NewArrivals";
import RecentlyViewedProducts from "./components/home/RecentlyViewedProducts";
import JoinSustainable from "./components/home/JoinSustainable";
import FlashSalesSection from "./components/home/FlashSalesSection";
import Footer from "./components/layout/Footer";


export default function Page() {
  return (
    <>
      <Navbar />
      <ReferenceStorefrontHero />
      <CuratedCollections />
      <FlashSalesSection />
      <TopRatedVendors />
      <NewArrivals />
      <RecentlyViewedProducts />
      <JoinSustainable />
      <Footer />
    </>
  );
}
