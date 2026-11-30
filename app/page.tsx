
import Header from "@/components/layout/Header";
import Hero from "@/components/sections/hero/Hero";
import Drones from "@/components/sections/drones/Drones";
import Agritech from "@/components/sections/agritech/Agritech";
import Crops from "@/components/sections/crops/Crops";
import ExportSupply from "@/components/sections/export/ExportSupply";
import Vision from "@/components/sections/vision/Vision";

export default function Home() {
  return (
    <main className="relative bg-adc-ivory">
      <Header />

      <Hero />

      <Drones />

      <Agritech />

      <Crops />

      <ExportSupply />

      <Vision />
    </main>
  );
}
