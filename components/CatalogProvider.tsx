"use client";

import { createContext, useContext } from "react";
import type { Catalog } from "@/lib/data";

const Ctx = createContext<Catalog | null>(null);

export function CatalogProvider({ value, children }: { value: Catalog; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCatalog() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCatalog must sit inside CatalogProvider");
  return c;
}
