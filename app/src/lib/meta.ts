import { useEffect } from "react";

type Meta = { title: string; description?: string; canonical?: string; jsonLd?: object; robots?: string };

function upsert(selector: string, create: () => HTMLElement) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  return el;
}

/** Actualiza título, descripción, canonical y JSON-LD de la página actual. */
export function useMeta({ title, description, canonical, jsonLd, robots }: Meta) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : "";
  useEffect(() => {
    document.title = title;
  }, [title]);
  useEffect(() => {
    if (description === undefined) return;
    const el = upsert('meta[name="description"]', () => {
      const m = document.createElement("meta");
      m.setAttribute("name", "description");
      return m;
    });
    el.setAttribute("content", description);
  }, [description]);
  useEffect(() => {
    if (!canonical) return;
    const el = upsert('link[rel="canonical"]', () => {
      const l = document.createElement("link");
      l.setAttribute("rel", "canonical");
      return l;
    });
    el.setAttribute("href", canonical);
  }, [canonical]);
  useEffect(() => {
    if (!robots) return;
    const el = upsert('meta[name="robots"]', () => {
      const m = document.createElement("meta");
      m.setAttribute("name", "robots");
      return m;
    });
    el.setAttribute("content", robots);
    return () => el.remove();
  }, [robots]);
  useEffect(() => {
    if (!ld) return;
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.id = "ld-page";
    el.textContent = ld;
    document.head.appendChild(el);
    return () => el.remove();
  }, [ld]);
}
