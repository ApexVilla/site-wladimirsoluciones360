# scripts

## enriquecer_catalogo.py

Genera `src/data/generated/catalogo.json` y `src/data/generated/resumen.json` (contrato en `src/data/types.ts`).

```bash
cd app
python3 -I scripts/enriquecer_catalogo.py
```

- Python 3 estándar, sin dependencias. Lee solo `src/data/catalogo.ts` y `src/data/catalogo-supricom.ts` (sin precios). No lee planillas ni `supricom-raw.json`.
- Marca, título, tipo, specs y chips salen únicamente del texto de la lista; si el texto no lo dice, el campo queda vacío.
- Al terminar valida que ningún campo tenga patrón de precio (`$`, `USD 12`, `Bs`, `precio`, decimales de 2 cifras sueltos). Si encuentra alguno, aborta con código 1 y no escribe nada.
- Es determinista: los `id` (slug del SKU, sufijo `-2`, `-3` si se repite) no cambian entre ejecuciones mientras no cambie el orden de las fuentes.
- `review: true` marca ítems sin marca en el texto, SKU duplicado, typo corregido o tipo no identificado. No editar los JSON a mano: corregir la fuente (`.ts`) o el diccionario del script y volver a ejecutarlo.
- Para añadir una marca nueva, agregarla a `BRANDS`; un tipo nuevo, a `TIPOS` y `TIPO_RULES`.

Además escribe `public/sitemap.xml` (páginas fijas, una URL por línea y por tipo, y una por producto `/catalogo/<id>`). Después de regenerar: `npm run build` y copiar `dist/sitemap.xml` a la raíz del sitio junto con el resto del artefacto.
