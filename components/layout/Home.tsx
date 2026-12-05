import Header from "@/components/layout/Header";
import Hero from "@/components/sections/hero/Hero";
import Drones from "@/components/sections/drones/Drones";
import Agritech from "@/components/sections/agritech/Agritech";
import Crops from "@/components/sections/crops/Crops";
import ExportSupply from "@/components/sections/export/ExportSupply";
import Vision from "@/components/sections/vision/Vision";
import Contact from "@/components/sections/contact/Contact";
import Footer from "@/components/layout/Footer";

import type { Locale } from "@/lib/i18n";
import "./home.css";

export default function Home({ locale }: { locale: Locale }) {
  return (
    <>
      <Header locale={locale} />
      <main className="relative bg-adc-ivory">
        <Hero locale={locale} />
        <Drones locale={locale} />
        <Agritech locale={locale} />
        <Crops locale={locale} />
        <ExportSupply locale={locale} />
        <Vision locale={locale} />
        <Contact locale={locale} />
      </main>
      <Footer locale={locale} />
    </>
  );
}
