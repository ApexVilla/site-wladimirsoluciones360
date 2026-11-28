export const SITE = {
  name: "Wladimir Cova Soluciones Integrales 360 F.P.",
  shortName: "Wladimir Soluciones 360",
  url: "https://wladimirsoluciones360.com",
  email: "wladimircova41@gmail.com",
  /** Principal — WhatsApp de contacto / formulario */
  phoneDisplay: "+58 414 854 2470",
  phoneTel: "+584148542470",
  whatsapp: "584148542470",
  /** Segundo contacto */
  phone2Display: "+58 414 894 9911",
  phone2Tel: "+584148949911",
  whatsapp2: "584148949911",
  country: "Venezuela",
} as const;

export function waLink(text: string, line: "primary" | "secondary" = "primary") {
  const num = line === "secondary" ? SITE.whatsapp2 : SITE.whatsapp;
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
}
