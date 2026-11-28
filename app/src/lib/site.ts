export const SITE = {
  name: "Wladimir Cova Soluciones Integrales 360 F.P.",
  shortName: "Wladimir Soluciones 360",
  url: "https://wladimirsoluciones360.com",
  email: "wladimircova41@gmail.com",
  phoneDisplay: "+58 414 854 2470",
  phoneTel: "+584148542470",
  whatsapp: "584148542470",
  country: "Venezuela",
} as const;

export function waLink(text: string) {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
}
