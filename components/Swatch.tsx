import type { Fabric } from "@/lib/data";
import PatternDef from "./PatternDef";

export default function Swatch({ fabric, scale = 2.2, className = "" }: { fabric: Fabric; scale?: number; className?: string }) {
  if (fabric.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={`swatch swatch--photo ${className}`} src={fabric.image} alt={`${fabric.name}, ${fabric.type}`} loading="lazy" />;
  }
  if (!fabric.pattern) return null;
  const id = `sw-${fabric.id}-${className.replace(/\W/g, "")}`;
  return (
    <svg className={`swatch ${className}`} viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${fabric.name}, ${fabric.type}`}>
      <defs>
        <PatternDef id={id} p={fabric.pattern} scale={scale} />
      </defs>
      <rect width="400" height="500" fill={`url(#${id})`} />
    </svg>
  );
}
