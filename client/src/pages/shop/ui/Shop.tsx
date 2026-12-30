import { useState } from "react";
import { Collection } from "@/widgets/catalog";
import { useCatalog } from "@/entities/product";
import { useMotion } from "@/shared/lib/useMotion";
import Announcement from "./Announcement";
import FieldNotes from "./FieldNotes";
import Hero from "./Hero";
import ShopDialog, { type ShopPanel } from "./ShopDialog";
import ShopFooter from "./ShopFooter";
import ShopHeader from "./ShopHeader";
import Studio from "./Studio";

export default function Shop() {
  const catalog = useCatalog();
  const { paused, toggleMotion } = useMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [panel, setPanel] = useState<ShopPanel | null>(null);

  function openPanel(next: ShopPanel) {
    setMenuOpen(false);
    setPanel(next);
  }

  return (
    <div className="site" id="top" data-paused={paused}>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Announcement paused={paused} onToggleMotion={toggleMotion} />
      <ShopHeader
        menuOpen={menuOpen}
        onMenuChange={setMenuOpen}
        onOpen={openPanel}
      />
      <main id="main" onClick={() => setMenuOpen(false)}>
        <Hero paused={paused} products={catalog.products} onSelect={openPanel} />
        <Collection
          catalog={catalog}
          onSelect={openPanel}
          onAdded={() => openPanel("basket")}
        />
        <Studio />
        <FieldNotes />
      </main>
      <ShopFooter />
      {panel && (
        <ShopDialog
          panel={panel}
          catalog={catalog}
          onOpen={openPanel}
          onClose={() => setPanel(null)}
        />
      )}
    </div>
  );
}
