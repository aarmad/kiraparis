import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Mon compte",
  alternates: { canonical: "/compte" },
  robots: { index: false },
};

/**
 * Espace client.
 * Prototype : en production, ce lien pointera vers les comptes clients Shopify (commandes, adresses, retours).
 */
export default function AccountPage() {
  return (
    <div className="mx-auto max-w-xl px-4 pb-24 pt-12 md:pt-20">
      <h1 className="font-display text-[26px] md:text-[32px]">Mon compte</h1>
      <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
        L&apos;espace client (historique de commandes, adresses, retours) sera disponible dès que la boutique sera reliée à Shopify.
      </p>
      <p className="mt-2 text-[13px] text-muted">Prototype : connexion non disponible pour l&apos;instant.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/suivre-ma-commande" className={buttonClass("ink")}>
          Suivre ma commande
        </Link>
        <Link href="/contact" className={buttonClass("outline")}>
          Nous contacter
        </Link>
      </div>
    </div>
  );
}
