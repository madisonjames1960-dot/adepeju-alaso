import type { Metadata, Viewport } from "next";
import "@fontsource/noto-serif-display/300.css";
import "@fontsource/noto-serif-display/400.css";
import "@fontsource/hanken-grotesk/400.css";
import "./site.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BagProvider } from "@/components/BagProvider";
import { CatalogProvider } from "@/components/CatalogProvider";
import { getPublicCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Adépẹ̀jú Aláṣọ | Bubus, gowns, sets and fabric by the yard",
  description:
    "Ready-to-wear bubus, gowns, dresses and sets by Adépẹ̀jú Aláṣọ. Pick your size and wear it, or ask for a custom fit. Ankara, àdìrẹ, aṣọ-òkè and lace by the yard. Order on WhatsApp.",
};

export const viewport: Viewport = { themeColor: "#efe9df" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const catalog = await getPublicCatalog();
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <link rel="icon" href="/mark.svg" type="image/svg+xml" />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <CatalogProvider value={catalog}>
          <BagProvider>
            <Nav />
            {children}
            <Footer />
          </BagProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
