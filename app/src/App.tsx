import { Route, Routes } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SkipLink } from "@/components/SkipLink";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import Home from "@/pages/Home";
import Catalogo from "@/pages/Catalogo";
import Privacidad from "@/pages/Privacidad";
import NotFound from "@/pages/NotFound";

export default function App() {
  return (
    <>
      <SkipLink />
      <Header />
      <div id="contenido">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catalogo" element={<Catalogo />} />
          <Route path="/privacidad" element={<Privacidad />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
