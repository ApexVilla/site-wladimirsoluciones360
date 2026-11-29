import { Suspense, lazy, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SkipLink } from "@/components/SkipLink";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { QuoteDrawer } from "@/components/QuoteDrawer";
import Home from "@/pages/Home";
import Catalogo from "@/pages/Catalogo";
import NotFound from "@/pages/NotFound";

const Producto = lazy(() => import("@/pages/Producto"));
const Privacidad = lazy(() => import("@/pages/Privacidad"));

/** Sube al inicio al cambiar de ruta (no al cambiar solo la query) y respeta #hash. */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      let tries = 0;
      const go = () => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView();
        } else if (tries++ < 10) {
          window.setTimeout(go, 50);
        }
      };
      go();
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <>
      <SkipLink />
      <ScrollManager />
      <Header />
      <div id="contenido" className="pt-[61px] lg:pt-[61px]">
        <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalogo" element={<Catalogo />} />
            <Route path="/catalogo/:id" element={<Producto />} />
            <Route path="/privacidad" element={<Privacidad />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </div>
      <Footer />
      <QuoteDrawer />
      <WhatsAppFloat />
    </>
  );
}
