import Link from "next/link";
import { formatPrice, site } from "@/lib/site";

/** Bandeau d'annonce noir : icône, message, lien souligné. */
export function AnnouncementBar() {
  return (
    <div className="relative z-50 flex min-h-9 items-center justify-center bg-ink px-4 py-2 text-clay-50 md:min-h-[46px]">
      <p className="flex items-center justify-center gap-x-2.5 md:gap-x-3 text-center text-[11px] font-semibold uppercase tracking-[0.06em] md:text-[13px]">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5 shrink-0 md:size-4" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M21 3 10 14" />
          <path d="M21 3 14.5 21l-4.5-7-7-4.5L21 3Z" />
        </svg>
        <span>
          <span className="hidden md:inline">Drop 03 Kira Athletics · </span>Livraison offerte dès{" "}
          {formatPrice(site.freeShippingThreshold).replace(",00", "")}
        </span>
        <Link href="/collections/athletics" className="underline underline-offset-[3px] hover:text-sand">
          Voir le drop
        </Link>
      </p>
    </div>
  );
}
