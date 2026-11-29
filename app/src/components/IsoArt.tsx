import { memo, useId, useMemo } from "react";
import type { Family, Linea } from "@/data/types";
import { ISO_VIEWBOX, renderIso } from "@/lib/iso";

/**
 * Ilustración isométrica referencial (no es foto del producto).
 * Con `title` es `role="img"`; sin él, decorativa (`aria-hidden`).
 */
export const IsoArt = memo(function IsoArt({
  family,
  linea,
  className,
  title,
  size = "sm",
}: {
  family: Family;
  linea: Linea;
  className?: string;
  title?: string;
  size?: "sm" | "lg";
}) {
  const rid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const html = useMemo(() => renderIso(family, linea, size).split("__ID__").join(rid), [family, linea, size, rid]);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={ISO_VIEWBOX}
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      {title ? <title>{title}</title> : null}
      <g dangerouslySetInnerHTML={{ __html: html }} />
    </svg>
  );
});
