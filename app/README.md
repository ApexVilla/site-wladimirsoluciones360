# Wladimir Soluciones 360 — fuente

App Vite + React + TypeScript + Tailwind.

## Desarrollo

```bash
cd /root/apexvilla/sites/wladimirsoluciones360/app
npm install
npm run dev
```

## Build → artefacto de producción

```bash
npm run build
# copiar dist al root do site (script sugerido):
rsync -a --delete dist/assets/ ../assets/
cp dist/index.html ../index.html
cp dist/favicon.png dist/og-image.jpg dist/robots.txt dist/sitemap.xml dist/googlefb49393c2fe5f1d8.html ../
# projects/ permanece no root (não vem do dist se já existir)
rsync -a dist/projects/ ../projects/
```

Nginx nega `/app/` para não expor a fonte.
