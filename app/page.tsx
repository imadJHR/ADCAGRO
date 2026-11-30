import Header from "@/components/layout/Header";
import Hero from "@/components/sections/hero/Hero";
import Drones from "@/components/sections/drones/Drones";
import Agritech from "@/components/sections/agritech/Agritech";
import Crops from "@/components/sections/crops/Crops";
import ExportSupply from "@/components/sections/export/ExportSupply";
import Vision from "@/components/sections/vision/Vision";
import Contact from "@/components/sections/contact/Contact";
import Footer from "@/components/layout/Footer";

export default function Home() {
  return (
    <>
      <Header />
      <main className="relative bg-adc-ivory">
        <Hero />
        <Drones />
        <Agritech />
        <Crops />
        <ExportSupply />
        <Vision />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
