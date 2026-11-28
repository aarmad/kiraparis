"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Search, ShoppingBag } from "lucide-react";
import { Logo } from "@/components/ui/brand";
import { useCart } from "@/components/cart/cart-context";
import { MobileMenu } from "./mobile-menu";
import { SearchOverlay } from "./search-overlay";

/** Header « catalogue » : menu à gauche, logo centré, recherche et panier à droite (mobile comme desktop). */
export function Header() {
  const pathname = usePathname();
  const { count, open: openCart } = useCart();

  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 320 && y > lastY.current + 4);
      if (y < lastY.current - 4) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Ferme les panneaux à chaque navigation (ajustement d'état pendant le rendu).
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMenuOpen(false);
    setSearchOpen(false);
  }

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 border-b border-clay-200 bg-clay-50 text-ink transition-transform duration-500 ease-[var(--ease-out-soft)]",
          hidden && !menuOpen && !searchOpen ? "-translate-y-full" : "translate-y-0",
        )}
      >
        <div className="grid h-14 grid-cols-[1fr_auto_1fr] items-center px-2 md:h-16 md:px-3">
          <div className="flex items-center">
            <button
              type="button"
              className="grid size-11 place-items-center"
              onClick={() => setMenuOpen(true)}
              aria-label="Ouvrir le menu"
              aria-expanded={menuOpen}
            >
              <Menu className="size-[22px]" strokeWidth={1.6} />
            </button>
          </div>

          <Link href="/" aria-label="KIRA Paris — accueil" className="block">
            <Logo className="h-[20px] md:h-[24px]" />
          </Link>

          <div className="flex items-center justify-end">
            <button type="button" onClick={() => setSearchOpen(true)} className="grid size-11 place-items-center" aria-label="Rechercher">
              <Search className="size-5" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              onClick={openCart}
              className="relative grid size-11 place-items-center"
              aria-label={`Ouvrir le panier, ${count} article${count > 1 ? "s" : ""}`}
            >
              <ShoppingBag className="size-5" strokeWidth={1.7} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    className="absolute right-1 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[10px] font-bold text-clay-50"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onSearch={() => {
          setMenuOpen(false);
          setSearchOpen(true);
        }}
      />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
