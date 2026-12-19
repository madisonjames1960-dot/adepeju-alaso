import { FABRIC_PRICES_PER_YARD, LOOK_PRICES } from "./prices";

// All shop content lives here. Phase 4 moves this into the admin dashboard + database.

export const CONTACT = {
  whatsapp: "2349034560165", // 0903 456 0165
  whatsappDisplay: "0903 456 0165",
  phone: "+2348139954415",
  phoneDisplay: "0813 995 4415",
  instagram: "apparelsbyadepeju",
};

export function naira(n: number) {
  return "₦" + n.toLocaleString("en-NG");
}

export const MEASUREMENTS = ["Bust", "Waist", "Hips", "Shoulder", "Sleeve", "Full length"] as const;


export function waLink(message: string) {
  return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
}

export type PatternKind =
  | "circles"
  | "diamond"
  | "lace"
  | "adire"
  | "asooke"
  | "beaded"
  | "leaf";

export type Pattern = { kind: PatternKind; base: string; c1: string; c2: string };

export type DressType =
  | "bubu"
  | "batwing"
  | "gown"
  | "mermaid"
  | "twopiece"
  | "shirtdress"
  | "iro";

export type HeadType = "gele" | "tallgele" | "bun" | "afro" | "ponytail" | "short" | "wrap" | "updo";

export type FigureSpec = {
  dress: DressType;
  pattern: Pattern;
  head: HeadType;
  headColor?: string;
  shoe?: string;
  accent?: string; // beads / jewellery / belt
  shawl?: Pattern;
};

export type Style = "Bubu" | "Gowns" | "Dresses" | "Sets";
export type Occasion = "Owambe" | "Wedding" | "Dinner" | "Church" | "Casual";

export type Look = {
  id: string;
  name: string;
  style: Style;
  occasions: Occasion[];
  pieces: string[];
  sizes: string[];
  price?: number; // naira, for the whole look; empty until she sets it
  figure?: FigureSpec; // drawn stand-in until a photo is added
  image?: string; // transparent cut-out; stand-in figure until it arrives
  wide?: boolean; // a group shot (several pieces side by side) takes more room on the runway
  photoBg?: "clear" | "light"; // clear: cut-out; light: shot on a light wall, blended into the page
  hidden?: boolean; // kept in the admin, not shown on the site
};

const SIZES = ["8", "10", "12", "14", "16", "18", "Custom"];

export const LOOKS: Look[] = [
  {
    id: "oba-gold",
    name: "Gold dust bubu with gele",
    style: "Bubu",
    occasions: ["Owambe"],
    pieces: [
      "Gold dust Ankara bubu",
      "Matching gele",
    ],
    sizes: ["Free size", "Custom"],
    image: "/looks/oba-gold.webp",
    figure: {
      dress: "bubu",
      pattern: { kind: "circles", base: "#111111", c1: "#c9a227", c2: "#f3e2a9" },
      head: "gele",
      headColor: "#c9a227",
      accent: "#d4af37",
    },
  },
  {
    id: "emerald-lace",
    name: "Emerald lace bubu",
    style: "Bubu",
    occasions: ["Owambe", "Wedding"],
    pieces: ["Emerald lace bubu with gold neckline"],
    sizes: ["Free size", "Custom"],
    figure: {
      dress: "bubu",
      pattern: { kind: "lace", base: "#0f5a3f", c1: "#bfe3cf", c2: "#d4af37" },
      head: "bun",
      accent: "#e2553a",
    },
  },
  {
    id: "night-gold",
    name: "Beaded night gown",
    style: "Gowns",
    occasions: ["Dinner"],
    pieces: ["Black gown with gold beadwork"],
    sizes: SIZES,
    figure: {
      dress: "gown",
      pattern: { kind: "beaded", base: "#0c0c0c", c1: "#d4af37", c2: "#8a6d1f" },
      head: "short",
      shoe: "#d4af37",
      accent: "#d4af37",
    },
  },
  {
    id: "sunset-set",
    name: "Sunset two-piece",
    style: "Sets",
    occasions: ["Casual"],
    pieces: [
      "Puff-sleeve crop top",
      "Wide-leg trousers",
    ],
    sizes: SIZES,
    image: "/looks/sunset-set.webp",
    figure: {
      dress: "twopiece",
      pattern: { kind: "diamond", base: "#d4622a", c1: "#1d3f8f", c2: "#f4d8a8" },
      head: "ponytail",
      shoe: "#b07a4a",
    },
  },
  {
    id: "wine-mermaid",
    name: "Wine off-shoulder mermaid",
    style: "Gowns",
    occasions: ["Wedding", "Owambe"],
    pieces: ["Off-shoulder Ankara mermaid gown"],
    sizes: SIZES,
    figure: {
      dress: "mermaid",
      pattern: { kind: "leaf", base: "#5e0f1f", c1: "#c9a227", c2: "#a3263b" },
      head: "updo",
      accent: "#d4af37",
    },
  },
  {
    id: "ivory-iro",
    name: "Ivory aṣọ-òkè iro and buba",
    style: "Sets",
    occasions: ["Wedding"],
    pieces: [
      "Lace buba",
      "Aṣọ-òkè iro",
      "Ìpèlé shawl",
      "Gele",
    ],
    sizes: SIZES,
    figure: {
      dress: "iro",
      pattern: { kind: "asooke", base: "#f1e8d6", c1: "#c9a227", c2: "#e6d3a3" },
      head: "tallgele",
      headColor: "#e9dcbd",
      accent: "#d4af37",
      shawl: { kind: "asooke", base: "#e9dcbd", c1: "#b8902a", c2: "#f6efe0" },
    },
  },
  {
    id: "mustard-shirt",
    name: "Mustard shirt dress",
    style: "Dresses",
    occasions: ["Church", "Casual"],
    pieces: ["Belted Ankara shirt dress"],
    sizes: SIZES,
    image: "/looks/mustard-shirt.webp",
    figure: {
      dress: "shirtdress",
      pattern: { kind: "circles", base: "#d9a520", c1: "#0f6b6b", c2: "#fff3cf" },
      head: "afro",
      shoe: "#c99a7a",
      accent: "#3b2a1a",
    },
  },
  {
    id: "indigo-adire",
    name: "Indigo àdìrẹ bubu",
    style: "Bubu",
    occasions: ["Casual", "Church"],
    pieces: [
      "Àdìrẹ batwing bubu",
      "Matching head wrap",
    ],
    sizes: ["Free size", "Custom"],
    image: "/looks/indigo-adire.webp",
    figure: {
      dress: "batwing",
      pattern: { kind: "adire", base: "#1f3a8a", c1: "#e8eefc", c2: "#2c4fae" },
      head: "wrap",
      headColor: "#1f3a8a",
    },
  },
  {
    id: "black-mudcloth-kaftan",
    name: "Black mudcloth kaftan",
    style: "Bubu",
    occasions: ["Casual", "Church"],
    pieces: ["Kaftan with side slits, in a V, split or keyhole neckline"],
    sizes: SIZES,
    image: "/looks/black-kaftan.webp",
    wide: true,
    figure: {
      dress: "bubu",
      pattern: { kind: "diamond", base: "#111111", c1: "#e9e4da", c2: "#111111" },
      head: "short",
    },
  },
  {
    id: "navy-mudcloth-kaftan",
    name: "Navy mudcloth kaftan",
    style: "Bubu",
    occasions: ["Casual", "Church"],
    pieces: ["Kaftan with side slits, in a V, split or keyhole neckline"],
    sizes: SIZES,
    image: "/looks/navy-kaftan.webp",
    wide: true,
    figure: {
      dress: "bubu",
      pattern: { kind: "diamond", base: "#1e2a5a", c1: "#e8eefc", c2: "#1e2a5a" },
      head: "short",
    },
  },
];

for (const l of LOOKS) if (LOOK_PRICES[l.id] > 0) l.price = LOOK_PRICES[l.id];

export const STYLES: ("All" | Style)[] = ["All", "Bubu", "Gowns", "Dresses", "Sets"];
export const OCCASIONS: ("Every occasion" | Occasion)[] = [
  "Every occasion",
  "Owambe",
  "Wedding",
  "Dinner",
  "Church",
  "Casual",
];


export type Fabric = {
  id: string;
  name: string;
  type: string;
  pattern?: Pattern; // drawn sample until a photo of the cloth is added
  note: string;
  pricePerYard?: number; // naira; empty until she sets it
  image?: string; // a photo of the real cloth; the drawn pattern shows until one is added
  hidden?: boolean;
};

export type Catalog = { looks: Look[]; fabrics: Fabric[]; updatedAt?: string };

/** The starting catalogue, used until she saves her own from the admin page. */
export function seedCatalog(): Catalog {
  return JSON.parse(JSON.stringify({ looks: LOOKS, fabrics: FABRICS }));
}

export function lookIn(cat: Catalog, id: string) {
  return cat.looks.find((l) => l.id === id);
}
export function fabricIn(cat: Catalog, id: string) {
  return cat.fabrics.find((f) => f.id === id);
}

export const FABRICS: Fabric[] = [
  {
    id: "f-gold-dust",
    name: "Gold Dust",
    type: "Ankara wax print",
    pattern: { kind: "circles", base: "#111111", c1: "#c9a227", c2: "#f3e2a9" },
    note: "Wax print with a gold motif on black.",
  },
  {
    id: "f-indigo",
    name: "Indigo River",
    type: "Àdìrẹ",
    pattern: { kind: "adire", base: "#1f3a8a", c1: "#e8eefc", c2: "#2c4fae" },
    note: "Indigo àdìrẹ with river lines and dots.",
  },
  {
    id: "f-ivory",
    name: "Ivory Crown",
    type: "Aṣọ-òkè",
    pattern: { kind: "asooke", base: "#f1e8d6", c1: "#c9a227", c2: "#e6d3a3" },
    note: "Ivory aṣọ-òkè with gold stripes.",
  },
  {
    id: "f-sunset",
    name: "Sunset Grid",
    type: "Ankara wax print",
    pattern: { kind: "diamond", base: "#d4622a", c1: "#1d3f8f", c2: "#f4d8a8" },
    note: "Orange and cobalt diamonds, for sets.",
  },
  {
    id: "f-emerald",
    name: "Emerald Cord",
    type: "Lace",
    pattern: { kind: "lace", base: "#0f5a3f", c1: "#bfe3cf", c2: "#d4af37" },
    note: "Green cord lace with gold thread.",
  },
];

for (const f of FABRICS) if (FABRIC_PRICES_PER_YARD[f.id] > 0) f.pricePerYard = FABRIC_PRICES_PER_YARD[f.id];
