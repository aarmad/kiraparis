const message = "Drop Athletics : deux ensembles et un maillot, disponibles maintenant — livraison offerte dès 70 €";

/** Bande grise défilante sous le header (accueil). */
export function PromoStrip() {
  const row = Array.from({ length: 4 }, () => message);
  return (
    <div className="group/p overflow-hidden bg-clay-100" aria-label={message}>
      <div className="flex h-10 w-max animate-marquee items-center group-hover/p:[animation-play-state:paused] md:h-[52px]" aria-hidden>
        {[0, 1].map((k) => (
          <div key={k} className="flex">
            {row.map((t, i) => (
              <span key={`${k}-${i}`} className="px-10 text-[12px] uppercase tracking-[0.06em] text-ink md:px-11 md:text-[15px]">
                {t}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
