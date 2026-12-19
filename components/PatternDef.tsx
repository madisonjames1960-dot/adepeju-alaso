import type { Pattern } from "@/lib/data";

/** SVG <pattern> for Ankara, lace, àdìrẹ, aṣọ-òkè and beaded fabrics. */
export default function PatternDef({ id, p, scale = 1 }: { id: string; p: Pattern; scale?: number }) {
  const t = `scale(${scale})`;
  switch (p.kind) {
    case "circles":
      return (
        <pattern id={id} width="22" height="22" patternUnits="userSpaceOnUse" patternTransform={t}>
          <rect width="22" height="22" fill={p.base} />
          <circle cx="11" cy="11" r="7" fill="none" stroke={p.c1} strokeWidth="2.4" />
          <circle cx="11" cy="11" r="2.6" fill={p.c2} />
          <circle cx="0" cy="0" r="2" fill={p.c1} />
          <circle cx="22" cy="0" r="2" fill={p.c1} />
          <circle cx="0" cy="22" r="2" fill={p.c1} />
          <circle cx="22" cy="22" r="2" fill={p.c1} />
        </pattern>
      );
    case "diamond":
      return (
        <pattern id={id} width="20" height="20" patternUnits="userSpaceOnUse" patternTransform={t}>
          <rect width="20" height="20" fill={p.base} />
          <path d="M10 1 L19 10 L10 19 L1 10Z" fill={p.c1} />
          <path d="M10 6 L14 10 L10 14 L6 10Z" fill={p.c2} />
        </pattern>
      );
    case "lace":
      return (
        <pattern id={id} width="18" height="18" patternUnits="userSpaceOnUse" patternTransform={t}>
          <rect width="18" height="18" fill={p.base} />
          <g fill="none" stroke={p.c1} strokeWidth="0.9" opacity="0.75">
            <circle cx="9" cy="9" r="4.5" />
            <circle cx="9" cy="4.5" r="2" />
            <circle cx="9" cy="13.5" r="2" />
            <circle cx="4.5" cy="9" r="2" />
            <circle cx="13.5" cy="9" r="2" />
          </g>
          <circle cx="9" cy="9" r="1" fill={p.c2} />
          <circle cx="0" cy="0" r="1" fill={p.c2} />
          <circle cx="18" cy="18" r="1" fill={p.c2} />
        </pattern>
      );
    case "adire":
      return (
        <pattern id={id} width="26" height="26" patternUnits="userSpaceOnUse" patternTransform={t}>
          <rect width="26" height="26" fill={p.base} />
          <path d="M0 6 Q6.5 0 13 6 T26 6" fill="none" stroke={p.c1} strokeWidth="1.6" opacity="0.9" />
          <path d="M0 19 Q6.5 13 13 19 T26 19" fill="none" stroke={p.c1} strokeWidth="1.6" opacity="0.9" />
          <circle cx="6.5" cy="12.5" r="1.6" fill={p.c1} />
          <circle cx="19.5" cy="12.5" r="1.6" fill={p.c1} />
          <rect x="0" y="24" width="26" height="2" fill={p.c2} opacity="0.6" />
        </pattern>
      );
    case "asooke":
      return (
        <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform={t}>
          <rect width="14" height="14" fill={p.base} />
          <rect x="0" width="2" height="14" fill={p.c1} />
          <rect x="5" width="1" height="14" fill={p.c2} />
          <rect x="9" width="1" height="14" fill={p.c1} opacity="0.6" />
          <rect y="6" width="14" height="0.6" fill={p.c2} opacity="0.7" />
        </pattern>
      );
    case "beaded":
      return (
        <pattern id={id} width="16" height="16" patternUnits="userSpaceOnUse" patternTransform={t}>
          <rect width="16" height="16" fill={p.base} />
          <circle cx="4" cy="5" r="0.9" fill={p.c1} />
          <circle cx="12" cy="3" r="0.6" fill={p.c1} />
          <circle cx="9" cy="11" r="1.1" fill={p.c1} />
          <circle cx="2" cy="13" r="0.5" fill={p.c2} />
          <circle cx="14" cy="14" r="0.7" fill={p.c2} />
        </pattern>
      );
    case "leaf":
      return (
        <pattern id={id} width="28" height="28" patternUnits="userSpaceOnUse" patternTransform={t}>
          <rect width="28" height="28" fill={p.base} />
          <path d="M4 22 C 6 10, 14 6, 22 4 C 20 12, 14 20, 4 22Z" fill={p.c2} />
          <path d="M4 22 C 10 16, 15 11, 22 4" fill="none" stroke={p.c1} strokeWidth="1.2" />
          <circle cx="22" cy="22" r="2.2" fill={p.c1} />
        </pattern>
      );
  }
}
