"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "@/components/ui/brand";
import { useCart } from "@/components/cart/cart-context";
import { MobileMenu } from "./mobile-menu";
import { SearchOverlay } from "./search-overlay";

/* Icônes au trait épais, dessinées pour le header (même graisse partout). */
const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.9,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function BurgerIcon({ className }: { className?: string }) {
  return (
    <svg {...iconProps} className={className}>
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  );
}
function AccountIcon({ className }: { className?: string }) {
  return (
    <svg {...iconProps} className={className}>
      <circle cx="12" cy="7.5" r="4" />
      <path d="M4 21v-1.5A4.5 4.5 0 0 1 8.5 15h7a4.5 4.5 0 0 1 4.5 4.5V21Z" />
    </svg>
  );
}
function SearchIcon({ className }: { className?: string }) {
  return (
    <svg {...iconProps} className={className}>
      <circle cx="11" cy="11" r="7.5" />
      <path d="m21 21-4.5-4.5" />
    </svg>
  );
}
function BagIcon({ className }: { className?: string }) {
  return (
    <svg {...iconProps} className={className}>
      <path d="M3.5 8h17v13h-17Z" />
      <path d="M8 8V6.5a4 4 0 0 1 8 0V8" />
    </svg>
  );
}

/** Header : menu à gauche, logo centré, compte / recherche / panier à droite. */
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

  const iconBtn = "grid size-11 place-items-center md:size-12";
  const iconSize = "size-[22px] md:size-[27px]";

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 bg-clay-50 text-ink transition-transform duration-500 ease-[var(--ease-out-soft)]",
          hidden && !menuOpen && !searchOpen ? "-translate-y-full" : "translate-y-0",
        )}
      >
        <div className="grid h-16 grid-cols-[1fr_auto_1fr] items-center px-1.5 md:h-[100px] md:px-3">
          <div className="flex items-center">
            <button
              type="button"
              className={iconBtn}
              onClick={() => setMenuOpen(true)}
              aria-label="Ouvrir le menu"
              aria-expanded={menuOpen}
            >
              <BurgerIcon className="size-6 md:size-[30px]" />
            </button>
          </div>

          <Link href="/" aria-label="KIRA Paris — accueil" className="block">
            <Logo className="h-[24px] md:h-[40px]" />
          </Link>

          <div className="flex items-center justify-end md:gap-4">
            <Link href="/compte" className={cn(iconBtn, "hidden md:grid")} aria-label="Mon compte">
              <AccountIcon className={iconSize} />
            </Link>
            <button type="button" onClick={() => setSearchOpen(true)} className={iconBtn} aria-label="Rechercher">
              <SearchIcon className={iconSize} />
            </button>
            <button
              type="button"
              onClick={openCart}
              className={cn(iconBtn, "relative")}
              aria-label={`Ouvrir le panier, ${count} article${count > 1 ? "s" : ""}`}
            >
              <BagIcon className={iconSize} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[10px] font-bold text-clay-50 md:right-0.5 md:top-1.5"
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
