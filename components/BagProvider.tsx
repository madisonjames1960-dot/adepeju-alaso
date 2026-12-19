"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { LIMITS, itemKey, type BagItem } from "@/lib/order";

const KEY = "adepeju-bag-v1";

type Ctx = {
  items: BagItem[];
  ready: boolean;
  add: (i: BagItem) => void;
  setCount: (key: string, n: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  count: number;
};

const BagCtx = createContext<Ctx | null>(null);

function read(): BagItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function write(items: BagItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* storage can be off: the bag still works for this visit */
  }
}

export function BagProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<BagItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(read());
    setReady(true);
    const onStorage = (e: StorageEvent) => e.key === KEY && setItems(read());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const update = useCallback((fn: (prev: BagItem[]) => BagItem[]) => {
    setItems((prev) => {
      const next = fn(prev);
      write(next);
      return next;
    });
  }, []);

  const add = useCallback(
    (i: BagItem) =>
      update((prev) => {
        const k = itemKey(i);
        const found = prev.find((p) => itemKey(p) === k);
        if (!found) return [...prev, i].slice(0, LIMITS.items);
        return prev.map((p) => {
          if (itemKey(p) !== k) return p;
          if (p.kind === "look" && i.kind === "look") return { ...p, qty: Math.min(LIMITS.qty, p.qty + i.qty) };
          if (p.kind === "fabric" && i.kind === "fabric") return { ...p, yards: Math.min(LIMITS.yards, p.yards + i.yards) };
          return p;
        });
      }),
    [update]
  );

  const setCount = useCallback(
    (key: string, n: number) =>
      update((prev) =>
        prev.map((p) => {
          if (itemKey(p) !== key) return p;
          return p.kind === "look"
            ? { ...p, qty: Math.max(1, Math.min(LIMITS.qty, n)) }
            : { ...p, yards: Math.max(1, Math.min(LIMITS.yards, n)) };
        })
      ),
    [update]
  );

  const remove = useCallback((key: string) => update((prev) => prev.filter((p) => itemKey(p) !== key)), [update]);
  const clear = useCallback(() => update(() => []), [update]);

  const value = useMemo(
    () => ({ items, ready, add, setCount, remove, clear, count: items.reduce((n, i) => n + (i.kind === "look" ? i.qty : 1), 0) }),
    [items, ready, add, setCount, remove, clear]
  );
  return <BagCtx.Provider value={value}>{children}</BagCtx.Provider>;
}

export function useBag() {
  const c = useContext(BagCtx);
  if (!c) throw new Error("useBag must sit inside BagProvider");
  return c;
}
