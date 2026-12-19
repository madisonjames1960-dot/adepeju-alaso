import type { Look } from "@/lib/data";
import PatternDef from "./PatternDef";

/**
 * One look on the runway. With a cut-out photo it shows the photo.
 * Until the photo arrives it shows a dress form wearing the look's fabric
 * (a stand-in: the cut-out replaces it, no layout change).
 */
const BODY: Record<string, string> = {
  bubu: "M76 82 C50 88 24 144 14 204 L58 210 L50 478 Q100 492 150 478 L142 210 L186 204 C176 144 150 88 124 82 Q100 94 76 82 Z",
  batwing: "M78 82 C44 92 10 150 4 214 L52 222 L48 480 Q100 494 152 480 L148 222 L196 214 C190 150 156 92 122 82 Q100 94 78 82 Z",
  gown: "M82 84 C80 114 86 144 88 182 C80 222 78 262 82 302 C86 362 92 402 86 450 C76 472 62 488 52 502 L148 502 C138 488 124 472 114 450 C108 402 114 362 118 302 C122 262 120 222 112 182 C114 144 120 114 118 84 Q100 94 82 84 Z",
  mermaid: "M70 96 L130 96 C124 130 120 154 114 184 C122 224 122 264 118 304 C114 362 108 402 114 446 C128 468 152 486 166 506 L34 506 C48 486 72 468 86 446 C92 402 86 362 82 304 C78 264 78 224 86 184 C80 154 76 130 70 96 Z",
  shirtdress: "M76 82 C62 86 58 106 62 124 L80 120 L84 196 C76 262 66 342 58 420 L142 420 C134 342 124 262 116 196 L120 120 L138 124 C142 106 138 86 124 82 Q100 92 76 82 Z",
  twopiece: "M76 82 C60 86 56 110 62 126 L80 122 L82 178 L118 178 L120 122 L138 126 C144 110 140 86 124 82 Q100 92 76 82 Z M84 190 L116 190 C122 270 138 390 146 482 L108 482 L100 300 L92 482 L54 482 C62 390 78 270 84 190 Z",
  iro: "M78 82 C62 88 48 132 44 172 L68 178 L78 146 L80 236 L120 236 L122 146 L132 178 L156 172 C152 132 138 88 122 82 Q100 92 78 82 Z M80 232 L122 232 C124 322 128 430 132 494 L68 494 C72 430 76 322 80 232 Z",
};

const BOTTOM: Record<string, number> = {
  bubu: 486, batwing: 488, gown: 502, mermaid: 506, shirtdress: 420, twopiece: 482, iro: 494,
};

export default function Figure({ look, eager = false }: { look: Look; eager?: boolean }) {
  if (look.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className={`fig-img${look.photoBg === "light" ? " fig-img--light" : ""}`}
        src={look.image}
        alt={look.name}
        draggable={false}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
      />
    );
  }
  const f = look.figure;
  if (!f) {
    return (
      <span className="fig-empty" role="img" aria-label={`${look.name}, photo coming`}>
        Photo coming
      </span>
    );
  }
  const pid = `pat-${look.id}`;
  const sid = `shawl-${look.id}`;
  const bottom = BOTTOM[f.dress];
  return (
    <svg
      className="fig-form"
      viewBox="0 0 200 560"
      preserveAspectRatio="xMidYMax meet"
      role="img"
      aria-label={`${look.name}, shown on a dress form until the photo arrives`}
    >
      <defs>
        <PatternDef id={pid} p={f.pattern} scale={1} />
        {f.shawl && <PatternDef id={sid} p={f.shawl} scale={1} />}
        <linearGradient id={`shade-${look.id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="var(--form-lit)" />
          <stop offset="0.45" stopColor="var(--form-clear)" />
          <stop offset="1" stopColor="var(--form-shade)" />
        </linearGradient>
      </defs>
      {/* stand and base */}
      <rect x="98" y={bottom - 6} width="4" height={548 - bottom} fill="var(--form-pole)" />
      <path d="M100 548 L72 556 M100 548 L128 556 M100 548 L100 556" stroke="var(--form-pole)" strokeWidth="3" strokeLinecap="round" />
      {/* the form */}
      <path d="M92 40 h16 v30 h-16 z" fill="var(--form-linen)" />
      <ellipse cx="100" cy="40" rx="11" ry="4" fill="var(--form-pole)" />
      <path d="M74 80 C66 120 78 160 82 192 C74 232 72 262 82 296 L118 296 C128 262 126 232 118 192 C122 160 134 120 126 80 Q100 66 74 80 Z" fill="var(--form-linen)" />
      {/* the look */}
      <path d={BODY[f.dress]} fill={`url(#${pid})`} />
      <path d={BODY[f.dress]} fill={`url(#shade-${look.id})`} />
      {f.dress === "shirtdress" && <rect x="83" y="190" width="34" height="8" fill={f.accent} />}
      {f.dress === "mermaid" && <rect x="64" y="92" width="72" height="12" rx="6" fill={`url(#${pid})`} />}
      {f.shawl && <path d="M120 82 L134 90 L86 262 L70 254 Z" fill={`url(#${sid})`} />}
      {f.accent && f.dress !== "shirtdress" && (
        <path d="M86 86 Q100 104 114 86" fill="none" stroke={f.accent} strokeWidth="2.5" strokeLinecap="round" />
      )}
    </svg>
  );
}
